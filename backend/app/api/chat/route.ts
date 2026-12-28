import {
  FinishReason,
  ThinkingLevel,
  type Content,
  type GenerateContentConfig,
  type Part,
} from '@google/genai';
import { MODEL, genai } from '@/lib/gemini';
import { isReachable } from '@/lib/confluence';
import { buildSystemInstruction, rulesText } from '@/lib/knowledge';
import { corsHeaders, isAllowedOrigin } from '@/lib/cors';
import { HOLDBACK_CHARS, createLeakWatch } from '@/lib/guard';
import { clientKey, rateLimit } from '@/lib/ratelimit';
import { recall, remember } from '@/lib/recall';
import { OFF_TOPIC_NOTE, attackRefusal, refusal, routeMessage } from '@/lib/router';
import { availableTools, execute } from '@/lib/tools';

// Node runtime: the tools read PDFs and the prompt from disk.
export const runtime = 'nodejs';
// Tool rounds mean several sequential model calls, so allow more wall clock
// than a single-shot completion would need.
export const maxDuration = 120;

const RATE_LIMIT = Number(process.env.RATE_LIMIT_PER_MINUTE ?? 20);

// Bound on the agent loop. Each round is a model call plus its tool calls, so
// this caps both latency and spend if the model ever fails to converge.
const MAX_TOOL_ROUNDS = 4;
// Stop offering tools once this much wall clock has passed. Nobody waits a minute
// for a chat reply, and two or three files are enough to explain any of my code.
const TOOL_BUDGET_MS = 20_000;

// On 3.x models thinking tokens come out of the same budget, so a small one
// cuts the visible answer.
const MAX_OUTPUT_TOKENS = 16_000;

// Guardrails on what a client may send. The browser holds conversation history
// in IndexedDB and replays it on every request, so these caps also bound how
// much a long-running conversation can grow.
// The client replays its last 10 exchanges (20 messages) plus the new question,
// so this must clear 21 with room to spare — otherwise the cap the client is
// respecting is still the cap that rejects it.
const MAX_MESSAGES = 24;
// What a visitor may type — an abuse guard on the one field they control. Roomy
// enough to paste a whole job description in front of a question.
const MAX_CHARS_PER_MESSAGE = 8_000;
// Assistant turns are this API's own prior output being replayed, so holding them
// to the visitor's limit rejects a conversation for the crime of having answered
// well: one long reply and every following request 400s.
const MAX_CHARS_PER_REPLY = 24_000;
// Never stream more than MAX_CHARS_PER_REPLY minus 500 characters, so a reply
// can always be replayed as history.
const MAX_STREAM_CHARS = MAX_CHARS_PER_REPLY - 500;

const THINKING_BY_DEPTH = {
  quick: ThinkingLevel.LOW,
  normal: ThinkingLevel.LOW,
  // HIGH took 17-48 s per answer in testing, too long to wait in a chat.
  deep: ThinkingLevel.MEDIUM,
} as const;

type ChatMessage = { role: 'user' | 'assistant'; content: string };

/**
 * The conversation with every tool call and tool result rewritten as plain text.
 * Used for the final forced answer: with no function parts left and no tools
 * declared, the model has nothing to call and has to write. Switching calling
 * off with toolConfig mode NONE is not enough — gemini-3.8-flash still answers a
 * tool-heavy history with a function call and an empty text part.
 */
function flattenToolTurns(contents: Content[]): Content[] {
  return contents.map((content) => {
    const parts = (content.parts ?? []).flatMap((part): Part[] => {
      if (part.thought) return [];
      if (part.functionCall) {
        return [{ text: `[I looked up ${part.functionCall.name} ${JSON.stringify(part.functionCall.args ?? {})}]` }];
      }
      if (part.functionResponse) {
        return [{ text: `[Result of ${part.functionResponse.name}]\n${JSON.stringify(part.functionResponse.response ?? {})}` }];
      }
      if (part.text) return [{ text: part.text }];
      return [];
    });
    return { role: content.role, parts: parts.length ? parts : [{ text: '…' }] };
  });
}

function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

/** Returns the validated messages, or an error string explaining the rejection. */
function parseMessages(input: unknown): ChatMessage[] | string {
  if (!Array.isArray(input)) return 'Body must include a "messages" array.';
  if (input.length === 0) return 'At least one message is required.';
  if (input.length > MAX_MESSAGES) {
    return `Too many messages — send at most the last ${MAX_MESSAGES}.`;
  }

  const messages: ChatMessage[] = [];

  for (const raw of input) {
    if (typeof raw !== 'object' || raw === null) return 'Each message must be an object.';
    const { role, content } = raw as Record<string, unknown>;

    if (role !== 'user' && role !== 'assistant') {
      return 'Each message needs a role of "user" or "assistant".';
    }
    if (typeof content !== 'string' || content.trim() === '') {
      return 'Each message needs non-empty string content.';
    }
    const limit = role === 'user' ? MAX_CHARS_PER_MESSAGE : MAX_CHARS_PER_REPLY;
    if (content.length > limit) {
      return `Messages are limited to ${limit} characters.`;
    }

    messages.push({ role, content });
  }

  if (messages[messages.length - 1].role !== 'user') {
    return 'The last message must come from the user.';
  }

  return messages;
}

export async function OPTIONS(request: Request) {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(request.headers.get('origin')),
  });
}

export async function POST(request: Request) {
  const startedAt = Date.now();
  const origin = request.headers.get('origin');
  const headers = corsHeaders(origin);

  if (!isAllowedOrigin(origin)) {
    return json({ error: 'Origin not allowed.' }, 403, headers);
  }

  const limit = rateLimit(clientKey(request.headers), RATE_LIMIT);
  if (!limit.allowed) {
    return json({ error: 'Too many requests. Try again shortly.' }, 429, {
      ...headers,
      'Retry-After': String(limit.retryAfterSeconds),
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Body must be valid JSON.' }, 400, headers);
  }

  const parsed = parseMessages((body as Record<string, unknown>)?.messages);
  if (typeof parsed === 'string') {
    return json({ error: parsed }, 400, headers);
  }

  const streamHeaders = {
    ...headers,
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Accel-Buffering': 'no',
  };

  // All three start together, but a refusal only needs the router: it should not
  // sit behind nine PDFs being parsed on a cold instance.
  const routing = routeMessage(parsed);
  const context = Promise.all([isReachable(), buildSystemInstruction()]);
  // If the request is refused, nobody awaits this; a failure must not surface as
  // an unhandled rejection.
  context.catch(() => {});

  const route = await routing;
  console.log(`[router] ${route.scope}/${route.depth}`);

  const refused = refusal(route);
  if (refused !== null) {
    return new Response(refused, { status: 200, headers: streamHeaders });
  }

  const [confluenceUp, knowledge] = await context;
  // The router's off-topic guess is passed on as a hint; the main model decides.
  const systemInstruction =
    route.scope === 'off_topic' ? `${knowledge}\n\n${OFF_TOPIC_NOTE}` : knowledge;
  const leakIn = createLeakWatch(rulesText());

  // Gemini calls the assistant turn "model"; attach any recalled tool lookups so
  // the model keeps context from prior turns without the client storing them.
  const contents: Content[] = parsed.map((message) => {
    if (message.role === 'assistant') {
      const parts: Part[] = [{ text: message.content }];
      const remembered = recall(message.content);
      if (remembered) parts.push({ text: remembered });
      return { role: 'model', parts };
    }
    return { role: 'user', parts: [{ text: message.content }] };
  });

  const tools = route.scope === 'smalltalk' ? [] : availableTools({ confluence: confluenceUp });
  const config: GenerateContentConfig = {
    systemInstruction,
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    thinkingConfig: { thinkingLevel: THINKING_BY_DEPTH[route.depth] },
    ...(tools.length > 0 ? { tools: [{ functionDeclarations: tools }] } : {}),
  };

  const encoder = new TextEncoder();

  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      // Every byte the client gets goes through here, which makes this the one
      // place that can tell whether it got anything at all.
      let sent = 0;
      let fullReply = '';
      let truncated = false;
      const emit = (text: string) => {
        if (truncated || !text) return;
        const remaining = MAX_STREAM_CHARS - sent;
        if (remaining <= 0) {
          truncated = true;
          return;
        }
        const slice = text.length > remaining ? text.slice(0, remaining) : text;
        sent += slice.length;
        fullReply += slice;
        controller.enqueue(encoder.encode(slice));
        if (text.length > remaining) truncated = true;
      };

      // Model text goes through `send`, which checks it before it leaves. The
      // newest characters are held back so that a phone number, a credential or
      // a line of the instructions is caught whole, before any of it is sent.
      let held = '';
      let blocked = false;
      const send = (text: string) => {
        if (blocked || truncated || !text) return;
        held += text;
        const leak = leakIn(fullReply.slice(-2 * HOLDBACK_CHARS) + held);
        if (leak !== null) {
          blocked = true;
          held = '';
          console.error(`[guard] reply cut: ${leak}`);
          emit((sent > 0 ? '\n\n' : '') + attackRefusal(route.language));
          return;
        }
        if (held.length > HOLDBACK_CHARS) {
          let cut = held.length - HOLDBACK_CHARS;
          // Never cut between the two halves of an emoji: each half alone is
          // encoded as a replacement character.
          const code = held.charCodeAt(cut);
          if (code >= 0xdc00 && code <= 0xdfff) cut -= 1;
          emit(held.slice(0, cut));
          held = held.slice(cut);
        }
      };
      const flush = () => {
        if (!blocked && held) emit(held);
        held = '';
      };

      const lookups: Array<{ name: string; args: unknown; result: unknown }> = [];

      try {
        let answered = false;

        for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
          if (Date.now() - startedAt >= TOOL_BUDGET_MS) break;

          const stream = await genai().models.generateContentStream({
            model: MODEL,
            contents,
            config,
          });

          // Accumulate the model's parts (including thoughts and thought
          // signatures) so the turn can be replayed cleanly, while streaming
          // only visible prose to the client.
          const modelParts: Part[] = [];
          const calls: Array<{ name: string; args: Record<string, unknown> }> = [];

          for await (const chunk of stream) {
            const candidate = chunk.candidates?.[0];
            if (candidate?.finishReason === FinishReason.MAX_TOKENS) {
              console.warn('[chat] finishReason=MAX_TOKENS');
            }
            for (const part of candidate?.content?.parts ?? []) {
              modelParts.push(part);
              if (!part.thought && part.text) send(part.text);
              if (part.functionCall?.name) {
                calls.push({
                  name: part.functionCall.name,
                  args: (part.functionCall.args ?? {}) as Record<string, unknown>,
                });
              }
            }
          }

          // No tool calls means this was the answer. A cut reply is final too.
          if (calls.length === 0 || blocked) {
            answered = true;
            break;
          }

          contents.push({ role: 'model', parts: modelParts });
          // Names only, never arguments: enough to see why a reply was slow.
          console.log(`[chat] round ${round + 1} tools: ${calls.map((c) => c.name).join(', ')}`);

          // Independent lookups — run them together rather than serially.
          const executed = await Promise.all(
            calls.map(async (call) => ({
              call,
              response: await execute(call.name, call.args),
            })),
          );

          for (const { call, response } of executed) {
            lookups.push({ name: call.name, args: call.args, result: response });
          }

          const responses = executed.map(({ call, response }) => ({
            functionResponse: {
              name: call.name,
              response,
            },
          }));

          contents.push({ role: 'user', parts: responses as Part[] });
        }

        if (!answered && !truncated) {
          // Out of rounds or time and still reaching for tools. Ask once more
          // with no tools available so it commits to an answer from what it has.
          const forced = await genai().models.generateContentStream({
            model: MODEL,
            contents: flattenToolTurns(contents),
            config: {
              systemInstruction:
                systemInstruction +
                '\n\nYou have gathered enough. Answer now from what you have retrieved. ' +
                'Do not request anything further.',
              maxOutputTokens: MAX_OUTPUT_TOKENS,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });

          for await (const chunk of forced) {
            const candidate = chunk.candidates?.[0];
            if (candidate?.finishReason === FinishReason.MAX_TOKENS) {
              console.warn('[chat] forced answer finishReason=MAX_TOKENS');
            }
            for (const part of candidate?.content?.parts ?? []) {
              if (!part.thought && part.text) send(part.text);
            }
          }
        }

        flush();
        if (fullReply.trim() && !blocked) {
          remember(fullReply, lookups);
        }
      } catch (error) {
        console.error('[chat] failed:', error);
        flush();
        if (sent === 0) {
          emit(
            "Sorry — something broke on my end while putting that together. Try again in a moment, or email me at akshatg9636@gmail.com.",
          );
        } else {
          // Headers are already sent, so the status cannot change; surface the
          // failure in the body rather than truncating silently.
          emit('\n\n[The assistant hit an error and could not finish this answer.]');
        }
      } finally {
        flush();
        // Nothing streamed and nothing thrown. The forced pass answers with a
        // tool call it was no longer offered often enough to matter, and a round
        // can return neither prose nor a call; both land here having sent zero
        // bytes. An empty 200 renders as a silent, broken chat, so say something
        // rather than nothing.
        if (sent === 0) {
          console.error('[chat] produced no output');
          emit(
            "Sorry — I went looking for that and couldn't pull it together. Ask me " +
              'again, or narrow it down a little and I will answer straight.',
          );
        }
        controller.close();
      }
    },
  });

  return new Response(readable, { headers: streamHeaders });
}
