// What every puzzle page under /games/ shares (docs/starters.md, "Puzzles"): small maths helpers for making puzzles from a
// seed, and the page wiring (level, new puzzle, check, hint, show the answer, print, and the puzzle code in the address).
// A puzzle's code is its level and a number, such as "medium-48213", so a teacher can make the same puzzle again.
// Nothing is stored or sent anywhere.
import { celebrate, clearCelebration } from './celebrate.mjs';
export { seededRandom } from './word-search-logic.mjs';

export const LEVEL_IDS = /** @type {const} */ (['easy', 'medium', 'hard']);
/** @typedef {typeof LEVEL_IDS[number]} Level */
const SEED_LIMIT = 1_000_000;

/** A whole number from low to high, both included. @param {() => number} random @param {number} low @param {number} high */
export const randomInt = (random, low, high) => low + Math.floor(random() * (high - low + 1));

/** One item of a list. @template T @param {() => number} random @param {readonly T[]} items @returns {T} */
export const pick = (random, items) => items[Math.floor(random() * items.length)];

/** A shuffled copy (Fisher-Yates). @template T @param {readonly T[]} items @param {() => number} random */
export function shuffled(items, random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const gcd = (/** @type {number} */ a, /** @type {number} */ b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a * b) / gcd(a, b);

/** @param {number} n */
export function isPrime(n) {
  if (n < 2) return false;
  for (let divisor = 2; divisor * divisor <= n; divisor += 1) if (n % divisor === 0) return false;
  return true;
}

/**
 * The rank of a list of equations (each a row of whole-number coefficients): how many unknowns they pin down. A puzzle with
 * as many independent clues as unknowns has exactly one answer, so the generators use this to promise a single solution.
 * @param {readonly (readonly number[])[]} rows
 */
export function rankOf(rows) {
  const work = rows.map((row) => [...row]);
  const columns = work[0]?.length ?? 0;
  let rank = 0;
  for (let column = 0; column < columns && rank < work.length; column += 1) {
    const pivot = work.findIndex((row, index) => index >= rank && row[column] !== 0);
    if (pivot === -1) continue;
    [work[rank], work[pivot]] = [work[pivot], work[rank]];
    for (let index = 0; index < work.length; index += 1) {
      if (index === rank || work[index][column] === 0) continue;
      const factor = work[index][column];
      const pivotValue = work[rank][column];
      work[index] = work[index].map((value, c) => value * pivotValue - work[rank][c] * factor);
      const divisor = work[index].reduce((total, value) => gcd(total, value), 0);
      if (divisor > 1) work[index] = work[index].map((value) => value / divisor);
    }
    rank += 1;
  }
  return rank;
}

/** The code that names a puzzle, and its reverse. @param {Level} level @param {number} seed */
export const levelCode = (level, seed) => `${level}-${seed}`;

/** @param {string} code @returns {{ level: Level, seed: number } | null} */
export function parseLevelCode(code) {
  const match = /^(easy|medium|hard)-(\d{1,9})$/.exec(code);
  return match ? { level: /** @type {Level} */ (match[1]), seed: Number(match[2]) } : null;
}

/** @param {number} n an ordinal such as 1st, 2nd, 3rd, 4th, 11th, 21st */
export function ordinal(n) {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' })[/** @type {1 | 2 | 3} */ (n % 10)] ?? 'th'}`;
}

/** @template {Element} T @param {ParentNode} root @param {string} selector @returns {T} */
export function need(root, selector) {
  const found = /** @type {T | null} */ (root.querySelector(selector));
  if (!found) throw new Error(`puzzle: missing ${selector}`);
  return found;
}

/**
 * @template P
 * @typedef {object} PuzzleHandlers
 * @property {(level: Level, seed: number) => P} build makes the puzzle for a level and seed
 * @property {(puzzle: P, ui: PuzzleUi) => void} show draws it in the sheet (the sheet is empty when this is called)
 * @property {(puzzle: P, ui: PuzzleUi) => string} [check] marks what is wrong and returns the message to show
 * @property {(puzzle: P, ui: PuzzleUi) => string} [hint] gives one hint and returns the message to show
 * @property {(puzzle: P, ui: PuzzleUi) => string} reveal shows the answer and returns the message to show
 */
/** @typedef {{ game: Element, sheet: HTMLElement, say: (text: string) => void, celebrate: (message: string) => void }} PuzzleUi */

/**
 * Wires a puzzle page: the level menu, New puzzle, Check, Hint, Show the answer and Print buttons, the status line and the
 * code in the address. A button the puzzle has no handler for is hidden.
 * @template P @param {PuzzleHandlers<P>} handlers
 */
export function setUpPuzzlePage(handlers) {
  const game = document.querySelector('[data-puzzle]');
  if (!game) return;
  const levelSelect = /** @type {HTMLSelectElement} */ (need(game, 'select[name="level"]'));
  const sheet = /** @type {HTMLElement} */ (need(game, '.pz-body'));
  const status = need(game, '.pz-status');
  const codeBox = need(game, '.pz-code');
  /** @type {PuzzleUi} */
  let soundOn = true;
  let answerShown = false; // a revealed answer is not worth a celebration
  const ui = {
    game, sheet,
    say: (text) => { status.textContent = text; },
    celebrate: (message) => { if (!answerShown) celebrate({ host: sheet.parentElement ?? sheet, message, soundOn }); },
  };
  const soundButton = game.querySelector('.pz-sound');
  soundButton?.addEventListener('click', () => {
    soundOn = !soundOn;
    soundButton.setAttribute('aria-pressed', String(!soundOn));
    soundButton.textContent = soundOn ? 'Sound on' : 'Sound off';
  });
  /** @type {P | null} */ let puzzle = null;
  /** @type {{ level: Level, seed: number } | null} */ let current = null;

  const open = (/** @type {Level} */ level, /** @type {number} */ seed) => {
    current = { level, seed };
    puzzle = handlers.build(level, seed);
    answerShown = false;
    clearCelebration(sheet.parentElement ?? sheet);
    sheet.replaceChildren();
    handlers.show(puzzle, ui);
    levelSelect.value = level;
    codeBox.textContent = `Puzzle code: ${levelCode(level, seed)}. Put this after the # in the page address to make the same puzzle again.`;
    ui.say('');
  };
  const make = () => {
    const level = /** @type {Level} */ (levelSelect.value);
    const seed = Math.floor(Math.random() * SEED_LIMIT);
    history.replaceState(null, '', `#${levelCode(level, seed)}`);
    open(level, seed);
  };

  const wire = (/** @type {string} */ selector, /** @type {((p: P, u: PuzzleUi) => string) | undefined} */ handler) => {
    const button = need(game, selector);
    if (!handler) { button.setAttribute('hidden', ''); return; }
    button.addEventListener('click', () => { if (puzzle) ui.say(handler(puzzle, ui)); });
  };
  wire('.pz-check', handlers.check);
  wire('.pz-hint', handlers.hint);
  wire('.pz-reveal', handlers.reveal && ((p, u) => { answerShown = true; return handlers.reveal(p, u); }));
  need(game, '.pz-new').addEventListener('click', make);
  game.querySelector('.pz-print')?.addEventListener('click', () => window.print());
  levelSelect.addEventListener('change', make);
  game.removeAttribute('hidden');

  // Pasting a different puzzle code into the address of the open page makes that puzzle.
  window.addEventListener('hashchange', () => {
    const changed = parseLevelCode(location.hash.slice(1));
    if (changed && (changed.level !== current?.level || changed.seed !== current?.seed)) open(changed.level, changed.seed);
  });
  const fromAddress = parseLevelCode(location.hash.slice(1));
  if (fromAddress) open(fromAddress.level, fromAddress.seed);
  else make();
  return current;
}
