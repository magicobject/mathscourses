// The words the starters' word search hides, and what each means. Every word is a one-word term from the site's GCSE
// glossary (src/book/glossary.mjs, the single source of definitions), so the meaning a pupil sees, and the glossary entry it
// links to, are the book's own. The build writes this bank into the word-search page (scripts/build-starters.mjs).
import { GLOSSARY } from '../book/glossary.mjs';
import { mathToLinear } from '../../scripts/book-math.mjs';

/** The glossary's six strands, gathered into the four topics a pupil can choose. */
const TOPIC_FOR_STRAND = /** @type {Record<string, string>} */ ({ n: 'number', r: 'number', a: 'algebra', g: 'shape', p: 'data', s: 'data' });
export const TOPIC_LABELS = /** @type {const} */ ({
  number: 'Number, ratio and money',
  algebra: 'Algebra and graphs',
  shape: 'Shape and space',
  data: 'Probability and statistics',
});

/** Glossary terms that are not good to hunt for: instructions in exam questions, and words that are not maths in themselves. */
const LEFT_OUT = new Set(['Explain', 'Hence', 'Deduce', 'Justify', 'Evaluate', 'Sketch', 'Prove', 'Describe', 'Calculate', 'Wage', 'Salary', 'Pence', 'Raffle', 'Plan', 'Image', 'Cancel', 'Period', 'Difference', 'Face', 'Edge', 'Hemisphere']);

/**
 * @typedef {{ word: string, term: string, id: string, topic: keyof typeof TOPIC_LABELS, definition: string }} BankWord
 * One entry per word: the capital letters hidden in the grid, the glossary term and id, its topic and its definition (plain
 * text with HTML character references, as the glossary stores it).
 */

/** @returns {BankWord[]} */
export function buildWordBank() {
  /** @type {BankWord[]} */
  const bank = [];
  for (const entry of GLOSSARY) {
    if (!/^[A-Za-z]{4,13}$/.test(entry.term) || LEFT_OUT.has(entry.term)) continue;
    const topic = TOPIC_FOR_STRAND[entry.strand];
    if (!topic) throw new Error(`word-bank: the glossary strand "${entry.strand}" has no word-search topic`);
    bank.push({ word: entry.term.toUpperCase(), term: entry.term, id: entry.id, topic: /** @type {keyof typeof TOPIC_LABELS} */ (topic), definition: mathToLinear(entry.def) });
  }
  return bank;
}
