// The reading scales puzzle (games/reading-scales.html): a number line with equal divisions, labelled only at its two ends,
// and an arrow at one of the marks. What number does the arrow point to? Numbers are kept in thousandths so that decimals
// and negatives stay exact.
import { seededRandom, randomInt, shuffled } from './puzzle-common.mjs';

/** Each scale is [first label, size of one division, number of divisions], all in thousandths (1000 means 1). */
export const LEVEL_SETTINGS = /** @type {const} */ ({
  easy: { questions: 5, scales: [[0, 1000, 10], [0, 2000, 10], [0, 5000, 10], [0, 10000, 10], [10000, 5000, 10], [20000, 10000, 10], [0, 5000, 5], [0, 20000, 5], [100000, 10000, 10]] },
  medium: { questions: 5, scales: [[0, 100, 10], [0, 250, 4], [0, 250, 8], [1000, 500, 10], [0, 2500, 4], [2000, 50, 20], [3000, 100, 10], [0, 50, 10], [10000, 2500, 8]] },
  hard: { questions: 5, scales: [[-5000, 1000, 10], [-1000, 250, 8], [500, 100, 10], [-200, 50, 8], [-2400, 400, 6], [-10000, 4000, 5], [-3000, 500, 8], [-500, 125, 8], [1500, 50, 10], [-100, 25, 8]] },
});

/** @typedef {{ low: number, step: number, divisions: number, mark: number, answer: number }} ScaleQuestion */
/** @typedef {{ level: keyof typeof LEVEL_SETTINGS, seed: number, questions: ScaleQuestion[] }} ReadingScales */

/** A number in thousandths as text: 2500 is "2.5", -50 is "-0.05". @param {number} thousandths */
export function formatThousandths(thousandths) {
  const sign = thousandths < 0 ? '-' : '';
  const absolute = Math.abs(thousandths);
  const whole = Math.floor(absolute / 1000);
  const fraction = String(absolute % 1000).padStart(3, '0').replace(/0+$/, '');
  return `${sign}${whole}${fraction ? `.${fraction}` : ''}`;
}

/** The typed text as thousandths, or null if it is not a plain number. @param {string} text */
export function parseThousandths(text) {
  const cleaned = text.trim().replace(/\u2212/g, '-');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 1000);
}

/** @param {keyof typeof LEVEL_SETTINGS} level @param {number} seed @returns {ReadingScales} */
export function makeReadingScales(level, seed) {
  const random = seededRandom(seed);
  const { questions: count, scales } = LEVEL_SETTINGS[level];
  const questions = shuffled(scales, random).slice(0, count).map(([low, step, divisions]) => {
    const mark = randomInt(random, 1, divisions - 1);
    return { low, step, divisions, mark, answer: low + mark * step };
  });
  return { level, seed, questions };
}

/** Which answers are right? @param {ReadingScales} puzzle @param {readonly string[]} typed */
export const answersRight = (puzzle, typed) => puzzle.questions.map((question, index) => parseThousandths(typed[index]) === question.answer);
