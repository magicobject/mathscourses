// Shared by test-unit/beyond-papers.test.mjs and each paper's own test (test-unit/beyond-paper-<id>.test.mjs): read a
// practice paper's source and its questions, so a paper's test can recompute every option from the question's own numbers.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { questionsOfPaper } from '../../scripts/beyond-papers.mjs';

export const ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const paperSource = (id) => readFileSync(join(ROOT, 'src', 'pages', 'courses', 'beyond', 'papers', `${id}.html`), 'utf8');

/** Plain text of a fragment: tags and shorthand braces dropped, the minus and other entities made plain. */
export const plain = (html) => html
  .replace(/<[^>]+>/g, ' ')
  .replace(/\{md?:([^{}]*)\}/g, ' $1 ')
  .replace(/&minus;/g, '-')
  .replace(/&[a-z]+;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

/** The number an option shows ("&minus;7" is -7), or NaN when the option is not a plain number. */
export const optionNumber = (html) => Number(plain(html).replace(/\s/g, ''));

/**
 * The questions of a paper: text, type, and for multiple choice each option with its letter, plain text, number,
 * whether it is the correct one and its "why".
 */
export function paperQuestions(id) {
  return questionsOfPaper(paperSource(id)).map((q) => ({
    ...q,
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(q.block)?.[1] ?? ''),
    options: q.options?.map((option, i) => ({ ...option, letter: 'ABCDEFGH'[i], text: plain(option.html), value: optionNumber(option.html) })) ?? null,
  }));
}

/** The one question whose text contains `fragment`. */
export function questionWith(questions, fragment) {
  const found = questions.filter((q) => q.text.includes(fragment));
  if (found.length !== 1) throw new Error(`${found.length} questions contain "${fragment}"`);
  return found[0];
}
