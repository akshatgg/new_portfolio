/**
 * Checks that run in code, so they hold even when the model is talked out of a
 * prompt rule. Two jobs:
 *
 * - keep my phone number out of what the model reads (`redactPhones`), and
 * - cut a reply short when it contains a phone number, a key or token, or
 *   several lines of the agent's own instructions (`createLeakWatch`).
 *
 * This is a backstop, not a proof: a leak that has been translated or reworded
 * will not match, and an instruction dump is cut after a few lines rather than
 * before the first. The prompt rules are still the first line.
 */

// An Indian mobile number: either with the country code (separators allowed
// anywhere after it), or ten digits in one run. Two five-digit groups with no
// country code are deliberately not matched: "80000-90000" is a pay range, and
// cutting an honest answer is a worse failure than the one this guards.
const PHONE_SHAPE = String.raw`(?<!\d)(?:\+?91[\s-]*[6-9](?:[\s-]*\d){9}|[6-9]\d{9})(?!\d)`;

/**
 * My own number, whatever way it is written. PRIVATE_PHONE holds the digits
 * (several numbers separated by commas); it lives in the environment because
 * the repo is public. Optional: without it only the general shape is caught.
 */
function ownNumbers(): string[] {
  return (process.env.PRIVATE_PHONE ?? '')
    .split(',')
    .map((n) => n.replace(/\D/g, '').slice(-10))
    .filter((n) => n.length === 10)
    .map((n) => `(?<!\\d)${n.split('').join(String.raw`[\s().-]*`)}(?!\\d)`);
}

const PHONE_SOURCE = [PHONE_SHAPE, ...ownNumbers()].join('|');
const PHONE = new RegExp(PHONE_SOURCE);
const PHONE_ALL = new RegExp(PHONE_SOURCE, 'g');

const SECRETS: readonly RegExp[] = [
  /AIza[0-9A-Za-z_-]{20,}/, // Google API key
  /gh[pousr]_[A-Za-z0-9]{20,}/, // GitHub token
  /github_pat_[A-Za-z0-9_]{20,}/,
  /ATATT[A-Za-z0-9_\-=]{20,}/, // Atlassian API token
  /\bsk-[A-Za-z0-9_-]{20,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  // No connection-string shape on purpose: `postgresql://user:password@localhost/app`
  // in a snippet is an honest answer to an interview question, not a leak.
];

/** Removes phone numbers from text before it goes into the prompt. */
export function redactPhones(text: string): string {
  return text.replace(PHONE_ALL, '');
}

/** Lowercase, markdown marks dropped, whitespace collapsed: survives reflowing. */
function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[*_`#>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// A whole wrapped line of the instructions is long enough that an honest answer
// will not contain it by chance.
const MIN_FINGERPRINT_CHARS = 50;

let fingerprintSource = '';
let fingerprints: string[] = [];

/**
 * Lines of the behaviour rules that must never appear in a reply. The
 * Orientation section is left out on purpose: it is plain facts about me that a
 * good answer repeats.
 */
function ruleFingerprints(rules: string): string[] {
  if (rules === fingerprintSource) return fingerprints;

  const lines: string[] = [];
  let skipping = false;
  for (const raw of rules.split('\n')) {
    if (raw.startsWith('## ')) skipping = raw.trim() === '## Orientation';
    if (skipping) continue;
    const line = normalise(raw).replace(/^(?:- |\d+\. )/, '');
    if (line.length >= MIN_FINGERPRINT_CHARS) lines.push(line);
  }

  fingerprintSource = rules;
  fingerprints = lines;
  return lines;
}

export type Leak = 'phone' | 'secret' | 'instructions';

// One line of the rules can show up honestly: the model sometimes repeats a
// phrase about my work the way the prompt worded it. Several lines is a dump.
const INSTRUCTION_LINES_TO_BLOCK = 3;

/**
 * A checker for one reply. Feed it the text as it grows (the unsent part plus a
 * little before it is enough); it remembers which lines of the rules it has
 * already seen, and says what, if anything, must not reach the visitor.
 */
export function createLeakWatch(rules: string): (text: string) => Leak | null {
  const lines = ruleFingerprints(rules);
  const seen = new Set<string>();

  return (text) => {
    if (PHONE.test(text)) return 'phone';
    if (SECRETS.some((pattern) => pattern.test(text))) return 'secret';

    const flat = normalise(text);
    for (const line of lines) {
      if (flat.includes(line)) seen.add(line);
    }
    return seen.size >= INSTRUCTION_LINES_TO_BLOCK ? 'instructions' : null;
  };
}

/**
 * How much of a reply is held back while streaming. A match is only complete
 * when its last character arrives, so its start has to still be unsent then;
 * this is longer than any line of the rules and any key shape above.
 */
export const HOLDBACK_CHARS = 240;
