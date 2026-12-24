import { MODEL, ROUTER_MODEL, genai } from '@/lib/gemini';
import { knowledgeStatus } from '@/lib/knowledge';
import { isConfigured, listPages } from '@/lib/confluence';
import * as github from '@/lib/github';
import { DOC_NAMES, readDoc } from '@/lib/resume';

export const runtime = 'nodejs';

type GeminiCheck = { ok: boolean; error?: string };

const GEMINI_CHECK_TTL_MS = 60_000;
let geminiCache: { value: GeminiCheck; at: number } | null = null;

function sanitizeError(error: unknown): string {
  const raw = error instanceof Error ? error.message : 'unknown error';
  return raw
    .replace(/AIza[0-9A-Za-z_-]+/g, 'AIza***')
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[ip]')
    .replace(/(?:[0-9a-fA-F]{0,4}:){3,}[0-9a-fA-F]{0,4}/g, '[ip]')
    .slice(0, 200);
}

async function checkGemini(): Promise<GeminiCheck> {
  if (geminiCache && Date.now() - geminiCache.at < GEMINI_CHECK_TTL_MS) {
    return geminiCache.value;
  }

  let value: GeminiCheck;
  try {
    await Promise.all([
      genai().models.get({ model: MODEL }),
      genai().models.get({ model: ROUTER_MODEL }),
    ]);
    value = { ok: true };
  } catch (error) {
    value = { ok: false, error: sanitizeError(error) };
  }

  geminiCache = { value, at: Date.now() };
  return value;
}

/**
 * Deploy check. Exercises each dependency the chat route needs — Gemini creds
 * and models, the system prompt, optional Confluence, and PDF extraction —
 * without leaking any credential.
 */
export async function GET() {
  const checks: Record<string, unknown> = {
    model: MODEL,
    routerModel: ROUTER_MODEL,
    geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
    allowedOriginsConfigured: Boolean(process.env.ALLOWED_ORIGINS),
    atlassianConfigured: isConfigured(),
    ...knowledgeStatus(),
  };

  checks.gemini = await checkGemini();

  // Confluence: optional, so it reports but never fails the check.
  if (isConfigured()) {
    try {
      const pages = await listPages();
      checks.confluence = { ok: true, pageCount: pages.length };
    } catch (error) {
      checks.confluence = {
        ok: false,
        error: error instanceof Error ? error.message : 'unknown error',
      };
    }
  } else {
    checks.confluence = { ok: false, error: 'ATLASSIAN_EMAIL / ATLASSIAN_API_TOKEN not set' };
  }

  // GitHub: optional, so it reports but never fails the check. Without a token
  // the tools still read public repos, just under a far smaller rate limit.
  try {
    const repos = await github.listRepos();
    checks.github = {
      ok: true,
      owner: github.owner(),
      tokenConfigured: github.isConfigured(),
      repoCount: repos.length,
      privateRepoCount: repos.filter((r) => r.private).length,
    };
  } catch (error) {
    checks.github = {
      ok: false,
      tokenConfigured: github.isConfigured(),
      error: error instanceof Error ? error.message : 'unknown error',
    };
  }

  // PDFs: does extraction actually work in this runtime?
  try {
    const sizes: Record<string, number> = {};
    for (const name of DOC_NAMES) sizes[name] = (await readDoc(name)).length;
    checks.documents = { ok: true, extractedChars: sizes };
  } catch (error) {
    checks.documents = {
      ok: false,
      error: error instanceof Error ? error.message : 'unknown error',
    };
  }

  const ok =
    (checks.gemini as { ok: boolean }).ok &&
    (checks.documents as { ok: boolean }).ok;

  return Response.json({ ok, ...checks }, { status: ok ? 200 : 503 });
}
