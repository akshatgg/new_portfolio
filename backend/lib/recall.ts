import { createHash } from 'node:crypto';

/**
 * Short-lived server-side recall of tool lookups keyed by the SHA-256 of the
 * assistant reply they produced. The API is stateless and the client replays
 * only plain text, so without this every follow-up turn forgets what was read.
 * Best effort: a cold instance that never saw the original reply returns null.
 */

const TTL_MS = 30 * 60 * 1000;
const MAX_ENTRIES = 200;
const MAX_RESULT_CHARS = 6_000;
const MAX_TOTAL_CHARS = 18_000;

type RecallEntry = {
  text: string;
  at: number;
};

const cache = new Map<string, RecallEntry>();

function hashReply(reply: string): string {
  return createHash('sha256').update(reply.trim()).digest('hex');
}

function hasError(result: unknown): boolean {
  return (
    typeof result === 'object' &&
    result !== null &&
    'error' in result &&
    Boolean((result as Record<string, unknown>).error)
  );
}

export function remember(
  reply: string,
  lookups: { name: string; args: unknown; result: unknown }[],
): void {
  const trimmed = reply.trim();
  if (!trimmed || lookups.length === 0) return;

  const lines: string[] = ['[Looked up while writing that answer]'];
  let totalChars = lines[0].length;

  for (const lookup of lookups) {
    if (hasError(lookup.result)) continue;

    const argsText = JSON.stringify(lookup.args ?? {});
    const rawResult = JSON.stringify(lookup.result ?? {});
    const resultText =
      rawResult.length > MAX_RESULT_CHARS ? rawResult.slice(0, MAX_RESULT_CHARS) : rawResult;

    const entry = `${lookup.name} ${argsText}\n${resultText}`;
    if (totalChars + 1 + entry.length > MAX_TOTAL_CHARS) {
      const remaining = MAX_TOTAL_CHARS - totalChars - 1;
      if (remaining > lookup.name.length + argsText.length + 16) {
        lines.push(entry.slice(0, remaining));
      }
      break;
    }

    lines.push(entry);
    totalChars += 1 + entry.length;
  }

  // Only header means every lookup had an error — nothing useful to keep.
  if (lines.length === 1) return;

  const key = hashReply(trimmed);
  // Delete before set so re-inserting refreshes insertion order for oldest-first eviction.
  cache.delete(key);
  while (cache.size >= MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }

  cache.set(key, { text: lines.join('\n'), at: Date.now() });
}

export function recall(reply: string): string | null {
  const trimmed = reply.trim();
  if (!trimmed) return null;

  const key = hashReply(trimmed);
  const entry = cache.get(key);
  if (!entry) return null;

  if (Date.now() - entry.at >= TTL_MS) {
    cache.delete(key);
    return null;
  }

  return entry.text;
}
