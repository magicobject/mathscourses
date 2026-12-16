// The Target Number game (starters/games/target-number.html): dealing the numbers and the target, checking a
// player's working, scoring, and finding the best answer there is. Plain functions with no page in them, so the unit tests
// can run them. Nothing here uses eval: the working is read by a small parser that only knows whole numbers, + - × ÷ and brackets.

export const LARGE_NUMBERS = /** @type {const} */ ([25, 50, 75, 100]);
export const SMALL_NUMBERS = /** @type {const} */ ([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10]);
export const NUMBER_COUNT = 6;
export const LOWEST_TARGET = 101;
export const HIGHEST_TARGET = 999;

/** A shuffled copy (Fisher-Yates). @template T @param {readonly T[]} items @param {() => number} random a number in [0, 1) */
export function shuffled(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Six numbers: `largeCount` from 25, 50, 75, 100 (each once), the rest from two each of 1 to 10. @param {number} largeCount 0 to 4 */
export function dealNumbers(largeCount, random = Math.random) {
  if (!Number.isInteger(largeCount) || largeCount < 0 || largeCount > LARGE_NUMBERS.length) throw new RangeError('largeCount must be 0 to 4');
  const large = shuffled(LARGE_NUMBERS, random).slice(0, largeCount);
  const small = shuffled(SMALL_NUMBERS, random).slice(0, NUMBER_COUNT - largeCount);
  return [...large, ...small];
}

/** A target from 101 to 999. */
export function dealTarget(random = Math.random) {
  return LOWEST_TARGET + Math.floor(random() * (HIGHEST_TARGET - LOWEST_TARGET + 1));
}

/** @typedef {{ ok: true, value: number } | { ok: false, reason: string }} Evaluation */

const SYMBOL_FOR = /** @type {Record<string, string>} */ ({ '+': '+', '-': '-', '−': '-', '–': '-', '×': '*', x: '*', X: '*', '*': '*', '÷': '/', '/': '/', '(': '(', ')': ')' });

/**
 * Reads the player's working, such as "(100 + 6) × 4 - 7", and says what it comes to. The rules: every
 * number comes from the six on the board and is used at most once, and each step must give a positive whole number (so no
 * fractions and nothing below one along the way).
 * @param {string} text @param {readonly number[]} numbers the six numbers dealt
 * @returns {Evaluation}
 */
export function evaluateWorking(text, numbers) {
  const tokens = [];
  const source = text.trim();
  if (source === '') return { ok: false, reason: 'Type your working first.' };
  for (let i = 0; i < source.length;) {
    const character = source[i];
    if (/\s/.test(character)) { i += 1; continue; }
    if (/[0-9]/.test(character)) {
      let end = i;
      while (end < source.length && /[0-9]/.test(source[end])) end += 1;
      tokens.push({ kind: 'number', value: Number(source.slice(i, end)) });
      i = end;
      continue;
    }
    const symbol = SYMBOL_FOR[character];
    if (symbol === undefined) return { ok: false, reason: `“${character}” is not allowed. Use only the numbers, + − × ÷ and brackets.` };
    tokens.push({ kind: 'symbol', value: symbol });
    i += 1;
  }

  const available = [...numbers];
  let position = 0;
  /** @type {string | null} */
  let failure = null;
  const fail = (/** @type {string} */ reason) => { failure ??= reason; return 0; };
  const peek = () => tokens[position];

  const readTerm = (/** @type {number} */ depth) => {
    let left = readFactor(depth);
    while (failure === null && peek()?.kind === 'symbol' && (peek().value === '*' || peek().value === '/')) {
      const operator = tokens[position].value;
      position += 1;
      const right = readFactor(depth);
      if (failure !== null) break;
      if (operator === '*') left *= right;
      else if (right === 0 || left % right !== 0) return fail(`${left} ÷ ${right} is not a whole number, and every step must be.`);
      else left /= right;
    }
    return left;
  };
  const readSum = (/** @type {number} */ depth) => {
    let left = readTerm(depth);
    while (failure === null && peek()?.kind === 'symbol' && (peek().value === '+' || peek().value === '-')) {
      const operator = tokens[position].value;
      position += 1;
      const right = readTerm(depth);
      if (failure !== null) break;
      if (operator === '+') left += right;
      else if (left - right < 1) return fail(`${left} − ${right} is not above zero, and every step must be.`);
      else left -= right;
    }
    return left;
  };
  const readFactor = (/** @type {number} */ depth) => {
    const token = peek();
    if (token === undefined) return fail('The working stops too soon: something is missing at the end.');
    position += 1;
    if (token.kind === 'number') {
      const found = available.indexOf(token.value);
      if (found === -1) return fail(numbers.includes(token.value) ? `You have already used ${token.value} as many times as it is on the board.` : `${token.value} is not one of your six numbers.`);
      available.splice(found, 1);
      return token.value;
    }
    if (token.value === '(') {
      if (depth > 6) return fail('Too many brackets inside brackets.');
      const inside = readSum(depth + 1);
      if (failure !== null) return 0;
      if (peek()?.kind === 'symbol' && peek().value === ')') position += 1;
      else return fail('A bracket is not closed.');
      return inside;
    }
    return fail(`“${token.value === '*' ? '×' : token.value === '/' ? '÷' : token.value}” is in the wrong place: a number or a bracket should come here.`);
  };

  const value = readSum(0);
  if (failure === null && position < tokens.length) fail('There is something left over after the sum: check for a missing sign.');
  return failure === null ? { ok: true, value } : { ok: false, reason: failure };
}

/** The game's scoring: 10 for the target, 7 within 5 of it, 5 within 10, otherwise nothing. @param {number} value @param {number} target */
export function scoreFor(value, target) {
  const difference = Math.abs(value - target);
  if (difference === 0) return 10;
  if (difference <= 5) return 7;
  if (difference <= 10) return 5;
  return 0;
}

/**
 * The best answer that can be made: the value nearest the target and a working that makes it, stopping early on an exact hit.
 * Every step stays a positive whole number, as the rules say.
 * @param {readonly number[]} numbers @param {number} target
 * @returns {{ value: number, working: string, difference: number }}
 */
export function bestAnswer(numbers, target) {
  /** @type {{ value: number, working: string, difference: number }} */
  let best = { value: numbers[0], working: String(numbers[0]), difference: Math.abs(numbers[0] - target) };
  let done = false;

  /** @param {{ value: number, text: string, atom: boolean }[]} pool */
  const search = (pool) => {
    for (const item of pool) {
      const difference = Math.abs(item.value - target);
      if (difference < best.difference) best = { value: item.value, working: item.text, difference };
      if (difference === 0) { done = true; return; }
    }
    for (let a = 0; a < pool.length && !done; a += 1) {
      for (let b = a + 1; b < pool.length && !done; b += 1) {
        const first = pool[a];
        const second = pool[b];
        const rest = pool.filter((_, index) => index !== a && index !== b);
        const wrap = (/** @type {typeof first} */ item) => (item.atom ? item.text : `(${item.text})`);
        const [high, low] = first.value >= second.value ? [first, second] : [second, first];
        const options = [
          { value: first.value + second.value, text: `${wrap(first)} + ${wrap(second)}` },
          { value: first.value * second.value, text: `${wrap(first)} × ${wrap(second)}` },
        ];
        if (high.value - low.value >= 1) options.push({ value: high.value - low.value, text: `${wrap(high)} - ${wrap(low)}` });
        if (low.value !== 0 && high.value % low.value === 0) options.push({ value: high.value / low.value, text: `${wrap(high)} ÷ ${wrap(low)}` });
        for (const option of options) {
          search([...rest, { value: option.value, text: option.text, atom: false }]);
          if (done) return;
        }
      }
    }
  };
  search(numbers.map((value) => ({ value, text: String(value), atom: true })));
  return best;
}
