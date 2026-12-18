// The code cracker puzzle (games/code-cracker.html): a secret code of different digits, and clues that are guesses marked
// "right and in the right place" or "right but in the wrong place". The generator adds clues until only one code is left.
import { seededRandom, shuffled } from './puzzle-common.mjs';

export const LEVEL_SETTINGS = /** @type {const} */ ({
  easy: { length: 3, sample: 1 },
  medium: { length: 4, sample: 2 },
  hard: { length: 5, sample: 4 },
});

/** @typedef {{ guess: number[], placed: number, misplaced: number }} CodeClue */
/** @typedef {{ level: keyof typeof LEVEL_SETTINGS, seed: number, length: number, code: number[], clues: CodeClue[] }} CodeCracker */

/** How a guess is marked against the code (both have different digits). @param {readonly number[]} code @param {readonly number[]} guess */
export function mark(code, guess) {
  let placed = 0;
  let misplaced = 0;
  guess.forEach((digit, place) => {
    if (code[place] === digit) placed += 1;
    else if (code.includes(digit)) misplaced += 1;
  });
  return { placed, misplaced };
}

/** Every code of this many different digits. @param {number} length @returns {number[][]} */
export function allCodes(length) {
  /** @type {number[][]} */
  let found = [[]];
  for (let place = 0; place < length; place += 1) found = found.flatMap((start) => Array.from({ length: 10 }, (_, digit) => digit).filter((digit) => !start.includes(digit)).map((digit) => [...start, digit]));
  return found;
}

/** The clue in words. @param {CodeClue} clue */
export function clueText({ placed, misplaced }) {
  if (placed === 0 && misplaced === 0) return 'None of these digits is in the code.';
  const part = (/** @type {number} */ n, /** @type {string} */ where) => `${n} ${n === 1 ? 'digit is' : 'digits are'} right ${where}`;
  const parts = [];
  if (placed) parts.push(part(placed, 'and in the right place'));
  if (misplaced) parts.push(part(misplaced, 'but in the wrong place'));
  return `${parts.join(', and ')}.`;
}

/** The codes that give a clue's marks for its guess. @param {readonly number[][]} codes @param {CodeClue} clue */
export function codesFitting(codes, clue) {
  return codes.filter((code) => { const m = mark(code, clue.guess); return m.placed === clue.placed && m.misplaced === clue.misplaced; });
}

/** @param {keyof typeof LEVEL_SETTINGS} level @param {number} seed @returns {CodeCracker} */
export function makeCodeCracker(level, seed) {
  const { length, sample } = LEVEL_SETTINGS[level];
  const random = seededRandom(seed);
  const everyCode = allCodes(length);
  const digits = Array.from({ length: 10 }, (_, digit) => digit);
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const code = shuffled(digits, random).slice(0, length);
    let fitting = everyCode;
    /** @type {CodeClue[]} */
    const clues = [];
    while (fitting.length > 1 && clues.length < 8) {
      // Try a few guesses and keep the one that rules out the most (more tries: fewer, harder clues).
      /** @type {{ clue: CodeClue, left: number[][] } | null} */
      let best = null;
      for (let t = 0; t < sample; t += 1) {
        const guess = shuffled(digits, random).slice(0, length);
        if (guess.join() === code.join() || clues.some((clue) => clue.guess.join() === guess.join())) continue;
        const clue = { guess, ...mark(code, guess) };
        const left = codesFitting(fitting, clue);
        if (left.length < fitting.length && (!best || left.length < best.left.length)) best = { clue, left };
      }
      if (!best) continue;
      clues.push(best.clue);
      fitting = best.left;
    }
    if (fitting.length === 1 && clues.length >= 3) return { level, seed, length, code, clues };
  }
  throw new Error('code-cracker: no puzzle found');
}

/** Which digits of the code are right? @param {CodeCracker} puzzle @param {readonly string[]} typed */
export const codeRight = (puzzle, typed) => puzzle.code.map((digit, place) => typed[place].trim() === String(digit));
