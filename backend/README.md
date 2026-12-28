# portfolio-backend

The chat agent behind the portfolio. A Next.js app with **no frontend** — API routes
only. The SvelteKit site at the repo root calls it.

It is a **tool-calling agent**, not a stuffed prompt. The system prompt is a short
orientation; the actual facts are fetched at question time from Akshat's live Confluence
space and the PDFs in this repo. Edit a Confluence page and the next answer reflects it —
no redeploy.

## Architecture

```
Browser (Svelte)                  This service                   External
──────────────────                ─────────────                  ────────
IndexedDB: chat history
      │
      │ POST /api/chat
      │ { messages: [...entire history...] }
      ▼
                        CORS → rate limit → validate
                                  │
                                  ▼
                     routeMessage + confluence.isReachable
                     + buildSystemInstruction (in parallel)
                                  │
                                  │ everything else
                   attack         ▼ (off_topic carries a hint)
                  ┌──────┐   ┌── agent loop (max 4 rounds / 20s) ──┐
                  │refuse│   │                                     │
                  └──────┘   │   Gemini ────────────────────────────────▶ Gemini API
                      │      │     │ wants a tool?                 │
                      │      │     ▼                               │
                      │      │   confluence (when reachable) ───────────▶ Confluence
                      │      │   research_company ──────────────────────▶ Google Search
                      │      │   github tools ──────────────────────────▶ GitHub API
                      │      │     │                               │
                      │      │     └── results back to Gemini ─────┘
                      │      │   remember(reply, lookups)          │
                      │      └─────────────────────────────────────┘
                      │                        │
      ◀───────────────┴── text/plain stream ───┘
      │
   append turn to IndexedDB
```

**This service is largely stateless.** Conversation history lives in the browser's
IndexedDB and is replayed on every request, which is why `/api/chat` takes the whole
`messages` array rather than a session id. To keep tool results available across turns,
`lib/recall.ts` caches recent lookups in memory keyed by the SHA-256 of the exact
assistant reply (30 min TTL, max 200 entries) and attaches them back onto matching
assistant turns on follow-ups.

Every request first passes through a fast gatekeeper (`lib/router.ts` on
`GEMINI_ROUTER_MODEL`) that classifies the message into `about_me`, `interview`,
`company`, `smalltalk`, `off_topic`, or `attack`, plus a depth (`quick` / `normal` /
`deep`) and language. Only `attack` returns a fixed first-person refusal without calling
the main model, and it is sent as soon as the router answers. `off_topic` is a hint, not a
verdict: the message still goes to the main model with a note that it may be unrelated, so
a real off-topic message is declined in one line and a misjudged one (a pasted application
or survey question, say) is answered. `smalltalk` skips tools; `depth` sets the main
model's thinking level. If the router fails or times out, it fails open to `about_me`.

**Guardrails that run in code** (`lib/guard.ts`), so they hold when a prompt rule does not:

- Phone numbers are stripped from the PDF text before it enters the prompt. Set
  `PRIVATE_PHONE` so the number is caught however a future CV formats it.
- Every reply is checked as it streams: a phone number, a key or token shape (API key,
  access token, private key), or three lines of the agent's own instructions
  cut the reply and end it with the fixed refusal. The newest 240 characters are held back
  so a match is caught before any of it is sent.
- In production a request with no `Origin` header is refused. To run the eval against a
  deployment, set `EVAL_ORIGIN` to an allowed origin.

These are a backstop. A reworded or translated leak will not match, and the rate limit is
per instance, so set a budget cap on the Gemini key itself.

## The tools

| Tool | Purpose |
|---|---|
| `list_documents` | Every Confluence page (title + id). The PDFs in `data/docs/` are exports of these pages and are already in the prompt. |
| `search_confluence(query)` | CQL full-text search across the space. Returns titles, ids, excerpts. |
| `read_confluence_page(page_id)` | Full text of one page, converted from Confluence storage format to readable Markdown. |
| `research_company(company, hint?)` | Looks a company up with Google Search grounding, so "why do you want to join X" is answered about X. |
| `list_github_repos` | Every readable repo under `GITHUB_OWNER`: description, language, topics, stars, fork flag, last push. |
| `read_github_repo(repo)` | README, language breakdown, top-level layout and the last 10 commit messages. |
| `read_github_path(repo, path)` | A folder listing or one file's source (20k chars max, token-shaped strings redacted). |
| `search_github_code(query, repo?)` | GitHub code search scoped to the owner (or one repo). Needs `GITHUB_TOKEN`. |

The GitHub tools back a public chat, so anything they can read a visitor can ask for.
Only public repos are exposed unless a private repo is named in `GITHUB_PRIVATE_REPOS`; a
hidden repo reports as "not found". Secret-looking files (`.env`, keys, credentials,
`google-services.json`, …) are refused whatever repo they're in, and search qualifiers in
a query are stripped so it can't reach outside the owner.

Tool results are capped at 24k characters each. The loop stops after 4 rounds or 20
seconds — whichever comes first — before forcing a final answer without tools. Output
tokens are budgeted at 16,000 (since Gemini 3.x thinking tokens share that budget) while
streamed prose stays within `MAX_CHARS_PER_REPLY - 500` so replies remain replayable.
When Confluence is unreachable (`lib/confluence.ts` `isReachable()`), the three
Confluence tools are omitted from the model's declarations rather than refused in the
prompt.

## Setup

```bash
npm install
cp .env.example .env     # fill in the keys below
npm run dev              # http://localhost:4000
```

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | yes | Gemini Developer API key ([AI Studio](https://aistudio.google.com/apikey)). |
| `ATLASSIAN_EMAIL` | no | The Atlassian account email — `akshatg9636@gmail.com`. Optional; falls back to `data/about-me.md` and `data/docs/`. |
| `ATLASSIAN_API_TOKEN` | no | [Create one here](https://id.atlassian.com/manage-profile/security/api-tokens). |
| `GITHUB_TOKEN` | for code search | Read-only token for `akshatgg` — fine-grained, Contents + Metadata read. Public repos work without it at 60 req/hour. |
| `GITHUB_PRIVATE_REPOS` | no | Comma-separated private repos the chat may read, or `*`. Default: none. |
| `PRIVATE_FACTS` | no | Private facts (such as pay) injected into the prompt at runtime so they are never committed to the repo. Literal `\n` becomes newlines. |
| `ALLOWED_ORIGINS` | in production | Comma-separated origins permitted to call the API. Without it, only localhost. |
| `GEMINI_MODEL` | no | Defaults to `gemini-3.8-flash`. |
| `GEMINI_ROUTER_MODEL` | no | Gatekeeper model, defaults to `gemini-3.5-flash-lite`. |
| `RATE_LIMIT_PER_MINUTE` | no | Per-IP cap, default 20. |
| `CONFLUENCE_CACHE_TTL_MS` | no | Per-instance cache lifetime, default 15 min. |

**No Confluence app is required** — not a Marketplace app, not Forge, not OAuth. A plain
API token over Basic auth is enough, because this is one account reading its own space.
Apps are only needed when third parties authorise an integration.

If the Atlassian variables are missing or Confluence is unreachable, the agent omits the
Confluence tools and answers from `data/about-me.md` and the PDFs in `data/docs/`.

## API

### `GET /api/health`

Exercises Gemini (`models.get` on `MODEL` and `ROUTER_MODEL`, cached 60 s with zero
tokens spent and IP / `AIza…` masked in errors) and PDF extraction, and reports
Confluence, GitHub, and knowledge status (`knowledgeBaseChars`,
`privateFactsConfigured`). Confluence is optional, so `ok` requires `gemini.ok` and
`documents.ok`; returns 503 if either fails. Never returns a credential.

```json
{ "ok": true, "model": "gemini-3.8-flash", "routerModel": "gemini-3.5-flash-lite",
  "mode": "live-confluence",
  "gemini": { "ok": true },
  "confluence": { "ok": true, "pageCount": 10 },
  "documents": { "ok": true, "extractedChars": { "resume": 5278, "cv": 13060 } } }
```

### `POST /api/chat`

**Request**

```json
{ "messages": [ { "role": "user", "content": "What did he build at Mark AI?" } ] }
```

- `role` is `user` or `assistant`; the last message must be from `user`.
- Max 24 messages per request; user messages up to 8,000 characters, assistant replies up to 24,000.

**Response** — a `text/plain` stream, not JSON and not SSE. Read it with a standard reader;
no event parsing needed.

**Errors** are JSON: `400` invalid body, `403` origin not allowed, `429` rate limited
(with `Retry-After`).

### Calling it from SvelteKit

```js
const res = await fetch(`${API_BASE}/api/chat`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ messages })   // the full history from IndexedDB
});

if (!res.ok) throw new Error((await res.json()).error);

const reader = res.body.getReader();
const decoder = new TextDecoder();
let answer = '';

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  answer += decoder.decode(value, { stream: true });
  // render `answer` as it grows
}
```

Then append `{ role: 'assistant', content: answer }` to IndexedDB alongside the user turn.

## Content sources

| What | Where | Refresh |
|---|---|---|
| Confluence pages | `akshatg9636.atlassian.net`, space `~7120200844476cfa4946c3b51daf1ada4a318d` | Edit the page — live, no deploy |
| Knowledge base | `data/about-me.md` — newest source, overrides older exports below when they disagree | Edit and redeploy |
| Private facts | `PRIVATE_FACTS` env var (for sensitive items like pay) | Update env and redeploy |
| The agent's memory | The nine PDFs in `data/docs/` — résumé, CV and the exported portfolio pages, listed in `lib/resume.ts`. All of them go into the system prompt. | Replace the file and redeploy |
| Behaviour rules | `data/system-prompt.md` | Edit and redeploy |
| Final self-check | `data/final-check.md`, placed after the documents so it is the last thing the model reads | Edit and redeploy |

`data/system-prompt.md` also carries two standing corrections: don't quote a Mark AI fleet
size, and don't describe the Android player as using a WebSocket. Both are stale résumé
claims, and the model is told to avoid them even if it reads them in a document.

Everything under `data/` is traced into the deployed function by `next.config.mjs`.

## Deploying

Already wired: the Vercel project `portfolio-backend` is Git-connected to this repo with
**Root Directory `backend`**, so a push to `master` deploys it. `vercel.json` sets an
ignore command so pushes that touch nothing under `backend/` skip the build.

Root Directory is not settable from the Vercel CLI — it was set via
`PATCH https://api.vercel.com/v9/projects/{id}`.

## Cost and latency

`gemini-3.8-flash` with a ~5k-token system prompt. A question needing two tool
rounds makes three model calls and pulls up to ~24k characters of document text, so expect
roughly a cent per conversation rather than a tenth of one — the tools trade tokens for
accuracy and currency.

Confluence responses are cached per serverless instance for 15 minutes, so a burst of
questions hits Atlassian once, not once per message.

## Eval

A dependency-free evaluation runner lives at `scripts/eval.mjs` and reads test cases from
`scripts/eval-cases.json`:

```bash
node --env-file=.env scripts/eval.mjs  # includes the pay cases, which read EVAL_PAY_* from .env
npm run eval                        # against http://localhost:4000
npm run eval -- fleet               # filter cases by name substring
npm run eval -- --out results.json  # write full JSON report
BASE_URL=https://... npm run eval   # against a deployed instance
```

Cases run 5 at a time with a 60 s timeout each and one automatic retry after `Retry-After`
on HTTP 429. Patterns written as `"env:NAME"` (or cases with `requiresEnv`) read from
`process.env.NAME` and report `SKIP` when unset. Exits `1` if any case fails.

## Rate limiting

`lib/ratelimit.ts` is an in-memory fixed window, so the limit is per serverless instance
rather than global — a visitor spread across instances gets a higher effective cap than
configured. That is enough to stop a script hammering the endpoint in a loop, which is its
actual job. If it ever needs to be exact, swap the `Map` for Upstash Redis; the function
signature won't change.
