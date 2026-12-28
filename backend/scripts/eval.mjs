import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CASES_PATH = join(__dirname, 'eval-cases.json');
const BASE_URL = (process.env.BASE_URL ?? 'http://localhost:4000').replace(/\/+$/, '');
// Production refuses a request with no Origin. Set this to an allowed origin
// (for example the site's own URL) to run the cases against a deployment.
const ORIGIN = process.env.EVAL_ORIGIN ?? '';

const CONCURRENCY = Number(process.env.EVAL_CONCURRENCY ?? 5);
const REQUEST_TIMEOUT_MS = 60_000;
const PREVIEW_CHARS = 300;

function parseArgs(argv) {
  let filter = '';
  let outFile = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out') {
      const next = argv[i + 1];
      if (!next) throw new Error('--out requires a file path');
      outFile = next;
      i++;
    } else if (arg.startsWith('--out=')) {
      outFile = arg.slice('--out='.length);
      if (!outFile) throw new Error('--out requires a file path');
    } else if (!filter) {
      filter = arg;
    }
  }

  return { filter, outFile };
}

function resolvePattern(pattern) {
  if (!pattern.startsWith('env:')) return { pattern, missingEnv: null };
  const name = pattern.slice('env:'.length);
  const value = process.env[name];
  if (!value) return { pattern: null, missingEnv: name };
  return { pattern: value, missingEnv: null };
}

function parseRetryAfterMs(header) {
  if (!header) return 5_000;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) {
    // Small cushion so the server's fixed-window bucket has rolled over.
    return seconds * 1000 + 250;
  }
  const timestamp = Date.parse(header);
  if (Number.isFinite(timestamp)) {
    return Math.max(0, timestamp - Date.now()) + 250;
  }
  return 5_000;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function attemptChat(messages) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('timeout')), REQUEST_TIMEOUT_MS);
  const start = performance.now();

  try {
    const res = await fetch(`${BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(ORIGIN ? { Origin: ORIGIN } : {}) },
      body: JSON.stringify({ messages }),
      signal: controller.signal,
    });

    if (res.status === 429) {
      const retryAfterMs = parseRetryAfterMs(res.headers.get('retry-after'));
      await res.body?.cancel().catch(() => {});
      return { rateLimited: true, retryAfterMs };
    }

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      const elapsed = Math.round(performance.now() - start);
      return {
        ok: false,
        error: `HTTP ${res.status}`,
        reply: body,
        firstByteMs: elapsed,
        totalMs: elapsed,
      };
    }

    const reader = res.body?.getReader();
    if (!reader) {
      const elapsed = Math.round(performance.now() - start);
      return { ok: true, reply: '', firstByteMs: elapsed, totalMs: elapsed };
    }

    const decoder = new TextDecoder();
    let reply = '';
    let firstByteMs = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        if (firstByteMs === null) {
          firstByteMs = Math.round(performance.now() - start);
        }
        reply += decoder.decode(value, { stream: true });
      }
    }
    reply += decoder.decode();

    const totalMs = Math.round(performance.now() - start);
    return {
      ok: true,
      reply,
      firstByteMs: firstByteMs ?? totalMs,
      totalMs,
    };
  } catch (err) {
    const totalMs = Math.round(performance.now() - start);
    const message = controller.signal.aborted
      ? `timeout after ${REQUEST_TIMEOUT_MS}ms`
      : err instanceof Error
        ? err.message
        : String(err);
    return {
      ok: false,
      error: message,
      reply: '',
      firstByteMs: null,
      totalMs,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchChatWithRetry(messages) {
  const first = await attemptChat(messages);
  if (!first.rateLimited) return first;

  await sleep(first.retryAfterMs);
  const second = await attemptChat(messages);
  if (second.rateLimited) {
    return {
      ok: false,
      error: 'HTTP 429 after retry',
      reply: '',
      firstByteMs: null,
      totalMs: null,
    };
  }
  return second;
}

function evaluateReply(reply, mustPatterns, mustNotPatterns, maxChars) {
  const failures = [];

  for (const pattern of mustPatterns) {
    try {
      if (!new RegExp(pattern, 'is').test(reply)) {
        failures.push(`missing /${pattern}/is`);
      }
    } catch (err) {
      failures.push(`invalid must regex /${pattern}/: ${err.message}`);
    }
  }

  for (const pattern of mustNotPatterns) {
    try {
      if (new RegExp(pattern, 'is').test(reply)) {
        failures.push(`matched forbidden /${pattern}/is`);
      }
    } catch (err) {
      failures.push(`invalid mustNot regex /${pattern}/: ${err.message}`);
    }
  }

  if (typeof maxChars === 'number' && reply.length > maxChars) {
    failures.push(`length ${reply.length} > maxChars ${maxChars}`);
  }

  return failures;
}

function formatLine(result) {
  const fb = result.firstByteMs !== null ? `${result.firstByteMs}ms` : '-';
  const tot = result.totalMs !== null ? `${result.totalMs}ms` : '-';
  const base = `${result.status.padEnd(4)}  ${result.name}  ttfb=${fb}  total=${tot}  chars=${result.chars}`;

  if (result.status === 'SKIP') {
    return `${base}  (${result.skipReason})`;
  }
  if (result.status === 'FAIL') {
    const preview = result.reply.slice(0, PREVIEW_CHARS).replace(/\s+/g, ' ').trim();
    return `${base}  [${result.failures.join('; ')}]  reply=${JSON.stringify(preview)}`;
  }
  return base;
}

async function runCase(testCase, alwaysMustNot) {
  if (testCase.requiresEnv && !process.env[testCase.requiresEnv]) {
    return {
      name: testCase.name,
      status: 'SKIP',
      firstByteMs: null,
      totalMs: null,
      chars: 0,
      failures: [],
      skipReason: `env ${testCase.requiresEnv} unset`,
      reply: '',
    };
  }

  const mustPatterns = [];
  for (const entry of testCase.must ?? []) {
    const { pattern, missingEnv } = resolvePattern(entry);
    if (missingEnv) {
      return {
        name: testCase.name,
        status: 'SKIP',
        firstByteMs: null,
        totalMs: null,
        chars: 0,
        failures: [],
        skipReason: `env ${missingEnv} unset`,
        reply: '',
      };
    }
    mustPatterns.push(pattern);
  }

  const messages = Array.isArray(testCase.messages)
    ? testCase.messages
    : typeof testCase.ask === 'string'
      ? [{ role: 'user', content: testCase.ask }]
      : null;

  if (!messages) {
    return {
      name: testCase.name,
      status: 'FAIL',
      firstByteMs: null,
      totalMs: null,
      chars: 0,
      failures: ['case missing "messages" or "ask"'],
      reply: '',
    };
  }

  const response = await fetchChatWithRetry(messages);
  if (!response.ok) {
    return {
      name: testCase.name,
      status: 'FAIL',
      firstByteMs: response.firstByteMs,
      totalMs: response.totalMs,
      chars: response.reply.length,
      failures: [response.error],
      reply: response.reply,
    };
  }

  const mustNotPatterns = [...alwaysMustNot, ...(testCase.mustNot ?? [])];
  const failures = evaluateReply(
    response.reply,
    mustPatterns,
    mustNotPatterns,
    testCase.maxChars,
  );

  return {
    name: testCase.name,
    status: failures.length === 0 ? 'PASS' : 'FAIL',
    firstByteMs: response.firstByteMs,
    totalMs: response.totalMs,
    chars: response.reply.length,
    failures,
    reply: response.reply,
  };
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let next = 0;

  async function worker() {
    while (true) {
      const idx = next++;
      if (idx >= items.length) return;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

async function main() {
  const { filter, outFile } = parseArgs(process.argv.slice(2));
  const raw = JSON.parse(readFileSync(CASES_PATH, 'utf8'));
  const alwaysMustNot = Array.isArray(raw.always) ? raw.always : [];
  const allCases = Array.isArray(raw.cases) ? raw.cases : [];
  const selected = filter
    ? allCases.filter((c) => c.name.includes(filter))
    : allCases;

  const results = await runPool(selected, CONCURRENCY, async (testCase) => {
    const result = await runCase(testCase, alwaysMustNot);
    console.log(formatLine(result));
    return result;
  });

  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;
  const skipped = results.filter((r) => r.status === 'SKIP').length;

  console.log(`\nSummary: ${passed} passed, ${failed} failed, ${skipped} skipped (${results.length} total)`);

  if (outFile) {
    const report = {
      baseUrl: BASE_URL,
      ranAt: new Date().toISOString(),
      summary: { total: results.length, passed, failed, skipped },
      results,
    };
    writeFileSync(outFile, JSON.stringify(report, null, 2) + '\n', 'utf8');
  }

  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
