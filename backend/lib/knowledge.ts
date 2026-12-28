import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isConfigured } from '@/lib/confluence';
import { readAllDocs } from '@/lib/resume';

/**
 * The system prompt is the behaviour rules plus everything Akshat has written
 * about his own work — the PDFs in data/docs, in full. He is asked the same
 * things a candidate is asked in an interview, and a candidate does not go and
 * look up their own history before answering. Tools add what memory cannot:
 * the code on GitHub, and what a company the visitor names actually does.
 */

// A deployment is immutable, so caching these files is free there. In dev it is
// the opposite of free: the prompt is the thing you iterate on, and a cache that
// outlives the edit makes it look like your change had no effect.
const cache = new Map<string, string>();
const CACHE_READS = process.env.NODE_ENV === 'production';

function readData(file: string): string {
  const hit = cache.get(file);
  if (hit !== undefined) return hit;
  const text = readFileSync(join(process.cwd(), 'data', file), 'utf8');
  if (CACHE_READS) cache.set(file, text);
  return text;
}

/** The behaviour rules on their own, for checking that a reply does not recite them. */
export function rulesText(): string {
  return `${readData('system-prompt.md')}\n${readData('final-check.md')}`;
}

export async function buildSystemInstruction(): Promise<string> {
  const today = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const parts: string[] = [
    readData('system-prompt.md'),
    '',
    '## Today',
    '',
    `Today is ${today}.`,
  ];

  // The repo is public, so facts like pay live in the environment and never in a file.
  const privateFacts = process.env.PRIVATE_FACTS?.trim();
  if (privateFacts) {
    parts.push('', '## Private facts', '', privateFacts.replace(/\\n/g, '\n'));
  }

  parts.push(
    '',
    '## My knowledge base',
    '',
    'This is the newest source, written in the third person but about me, and it wins whenever any document below disagrees.',
    '',
    readData('about-me.md'),
    '',
    '## My documents',
    '',
    'These are older exports with more detail.',
    '',
    await readAllDocs(),
    '',
    // Last on purpose. The rules at the top sit far above the question once the
    // documents are in between, and claims that weren't true slipped through.
    readData('final-check.md'),
  );

  return parts.join('\n');
}

/** Surfaced by /api/health so a deploy problem is visible without a chat turn. */
export function knowledgeStatus() {
  const live = isConfigured();
  return {
    mode: live ? 'live-confluence' : 'static-fallback',
    systemPromptChars: readData('system-prompt.md').length,
    knowledgeBaseChars: readData('about-me.md').length,
    privateFactsConfigured: Boolean(process.env.PRIVATE_FACTS?.trim()),
  };
}
