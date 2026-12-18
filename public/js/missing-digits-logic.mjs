// The missing digits puzzle (games/missing-digits.html): column additions with some digits rubbed out. The generator hides
// digits and counts, by trying every number that fits, how many ways there are to finish; it keeps only sums with exactly one.
import { seededRandom, randomInt, shuffled } from './puzzle-common.mjs';

/** Digits in the two numbers added, how many digits are hidden in all, and the most hidden in any one number. */
export const LEVEL_SETTINGS = /** @type {const} */ ({
  easy: { sums: 3, digits: [3, 2], blanks: 3, perNumber: 2 },
  medium: { sums: 3, digits: [3, 3], blanks: 4, perNumber: 3 },
  hard: { sums: 3, digits: [4, 4], blanks: 6, perNumber: 3 },
});

/**
 * rows are the first number, the second number and the answer, as text. hidden says which digits are rubbed out.
 * @typedef {{ rows: [string, string, string], hidden: [boolean[], boolean[], boolean[]] }} DigitSum
 * @typedef {{ level: keyof typeof LEVEL_SETTINGS, seed: number, sums: DigitSum[] }} MissingDigits
 */

/** Every whole number with this many digits (no leading zero) that agrees with the shown digits. @param {string} text @param {boolean[]} hidden */
function candidates(text, hidden) {
  /** @type {number[]} */
  let found = [0];
  for (let place = 0; place < text.length; place += 1) {
    const options = hidden[place] ? Array.from({ length: 10 }, (_, digit) => digit).filter((digit) => place > 0 || digit > 0) : [Number(text[place])];
    found = found.flatMap((start) => options.map((digit) => start * 10 + digit));
  }
  return found;
}

/** How many ways there are to fill in the hidden digits so the addition is right (stops counting at 2). @param {DigitSum} sum */
export function solutionCount(sum) {
  const [first, second, total] = sum.rows;
  const secondOptions = candidates(second, sum.hidden[1]);
  const matchesTotal = (/** @type {number} */ value) => {
    const text = String(value);
    return text.length === total.length && [...text].every((digit, place) => sum.hidden[2][place] || digit === total[place]);
  };
  let count = 0;
  for (const a of candidates(first, sum.hidden[0])) {
    for (const b of secondOptions) {
      if (matchesTotal(a + b)) { count += 1; if (count > 1) return 2; }
    }
  }
  return count;
}

/** @param {() => number} random @param {number} length */
function randomNumber(random, length) {
  let text = String(randomInt(random, 1, 9));
  while (text.length < length) text += String(randomInt(random, 0, 9));
  return Number(text);
}

/** @param {typeof LEVEL_SETTINGS[keyof typeof LEVEL_SETTINGS]} settings @param {() => number} random @returns {DigitSum} */
function makeSum(settings, random) {
  for (let blanks = settings.blanks; blanks >= 2; blanks -= 1) {
    for (let tries = 0; tries < 120; tries += 1) {
      const first = randomNumber(random, settings.digits[0]);
      const second = randomNumber(random, settings.digits[1]);
      const rows = /** @type {[string, string, string]} */ ([String(first), String(second), String(first + second)]);
      const places = rows.flatMap((text, row) => [...text].map((_, column) => ({ row, column })));
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const chosen = shuffled(places, random).slice(0, blanks);
        const hidden = /** @type {[boolean[], boolean[], boolean[]]} */ (rows.map((text) => new Array(text.length).fill(false)));
        for (const { row, column } of chosen) hidden[row][column] = true;
        if (hidden.some((line) => line.filter(Boolean).length > settings.perNumber)) continue;
        const sum = { rows, hidden };
        if (solutionCount(sum) === 1) return sum;
      }
    }
  }
  throw new Error('missing-digits: no sum found');
}

/** @param {keyof typeof LEVEL_SETTINGS} level @param {number} seed @returns {MissingDigits} */
export function makeMissingDigits(level, seed) {
  const random = seededRandom(seed);
  const settings = LEVEL_SETTINGS[level];
  return { level, seed, sums: Array.from({ length: settings.sums }, () => makeSum(settings, random)) };
}

/** Which digits are right? Shown digits always are. @param {MissingDigits} puzzle @param {readonly (readonly (readonly string[])[])[]} typed the text in each box, by sum, row and place */
export const digitsRight = (puzzle, typed) => puzzle.sums.map((sum, s) => sum.rows.map((text, row) => [...text].map((digit, place) => !sum.hidden[row][place] || typed[s][row][place].trim() === digit)));

/** The first digit still to do, reading down the sums. @param {MissingDigits} puzzle @param {readonly (readonly (readonly string[])[])[]} typed */
export function nextHint(puzzle, typed) {
  const right = digitsRight(puzzle, typed);
  for (let s = 0; s < puzzle.sums.length; s += 1) {
    for (let row = 0; row < 3; row += 1) {
      for (let place = 0; place < right[s][row].length; place += 1) if (!right[s][row][place]) return { sum: s, row, place };
    }
  }
  return null;
}
