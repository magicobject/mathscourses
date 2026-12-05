// Answer checking for complex numbers in Cartesian form (data-mode="complex"). Pure functions with no DOM access.
// Design: docs/further-pure-engine-design.md ("Answer equivalence").
//
// This is a separate mode on purpose. book-answer.mjs matches() only calls in here when a question says
// data-mode="complex"; it never decides that an answer is complex because it contains an "i" (A-level vector
// answers use i for a unit vector). Typed text is never run as code: a small parser reads numbers, i, sqrt, + - * /, brackets and small
// whole-number powers, and nothing else.
//
// Accepted: at most one real term and one imaginary term, in either order: 3-2i, -2i+3, z = 3 - 2i, 5, -3i, i, 1/2+sqrt(3)/2 i.
// A coefficient is a whole number, decimal, fraction or surd; 2i/3 and 2/3 i both mean two thirds of i.
// Refused as ambiguous, with a message: 2/3i (2/(3i)?) and i2 (2i?).
// Right value in the wrong form ("nearly"): 2+3i+1, (1+i)^2, i^2+3i.
// Several answers (roots) are a list, in any order: "1+2i, 1-2i", "1-2i and 1+2i"; "1 +/- 2i" (or the plus-minus sign) is both roots.
// The two parts are compared with the book's own close() (passed in, so this file needs no import).

const MAX_LENGTH = 200;
const MAX_DEPTH = 24;
const MAX_POWER = 9;

/** Typed text made plain: lower case, minus signs, times and divide signs, root signs and superscripts as ASCII. */
function plain(raw) {
  return String(raw).slice(0, MAX_LENGTH + 1)
    .trim()
    .toLowerCase()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[\u00d7\u00b7]/g, '*')
    .replace(/\u00f7/g, '/')
    .replace(/\u221a/g, 'sqrt')
    .replace(/\u00b2/g, '^2')
    .replace(/\u00b3/g, '^3')
    .replace(/\u00bd/g, '(1/2)')
    .replace(/\u00bc/g, '(1/4)')
    .replace(/\u00be/g, '(3/4)')
    .replace(/\+\s*\/\s*-/g, '\u00b1');
}

/** True when `char` is a digit. */
const isDigit = (char) => char >= '0' && char <= '9';

/** Thrown inside the parser; read() turns it into a reason. */
class Unreadable extends Error {
  constructor(reason) { super(reason); this.reason = reason; }
}

/**
 * The value of an expression as { re, im }. Throws Unreadable. `text` has no spaces. Left to right,
 * standard precedence, and a number, i, sqrt or bracket straight after another factor multiplies it (2i, 2sqrt(3), (1+i)(1-i)).
 */
function evaluate(text) {
  let at = 0;
  const peek = () => text[at] ?? '';
  const fail = (reason = 'unreadable') => { throw new Unreadable(reason); };
  const mul = (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
  const div = (a, b) => {
    const size = b.re * b.re + b.im * b.im;
    if (size === 0) fail('divide-by-zero');
    return { re: (a.re * b.re + a.im * b.im) / size, im: (a.im * b.re - a.re * b.im) / size };
  };
  const startsFactor = () => peek() === 'i' || peek() === '(' || text.startsWith('sqrt', at);

  function expression(depth) {
    let value = term(depth);
    while (peek() === '+' || peek() === '-') {
      const sign = text[at] === '-' ? -1 : 1;
      at += 1;
      const next = term(depth);
      value = { re: value.re + sign * next.re, im: value.im + sign * next.im };
    }
    return value;
  }

  function term(depth) {
    let value = unary(depth);
    for (;;) {
      if (peek() === '*') { at += 1; value = mul(value, unary(depth)); } else if (peek() === '/') { at += 1; value = div(value, unary(depth)); } else if (startsFactor()) value = mul(value, power(depth));
      else if (isDigit(peek()) || peek() === '.') fail('unreadable'); // a number straight after a bracket, i or root: "i2", ")2"
      else return value;
    }
  }

  function unary(depth) {
    if (peek() === '-') { at += 1; const v = unary(depth); return { re: -v.re, im: -v.im }; }
    if (peek() === '+') { at += 1; return unary(depth); }
    return power(depth);
  }

  function power(depth) {
    const base = atom(depth);
    if (peek() !== '^') return base;
    at += 1;
    const bracketed = peek() === '(';
    if (bracketed) at += 1;
    const negative = peek() === '-';
    if (negative) at += 1;
    let digits = '';
    while (isDigit(peek())) { digits += text[at]; at += 1; }
    if (bracketed) { if (peek() !== ')') fail(); at += 1; }
    if (digits === '' || digits.length > 1 || Number(digits) > MAX_POWER) fail('power');
    let result = { re: 1, im: 0 };
    for (let n = 0; n < Number(digits); n += 1) result = mul(result, base);
    return negative ? div({ re: 1, im: 0 }, result) : result;
  }

  function number() {
    let digits = '';
    let points = 0;
    while (isDigit(peek()) || peek() === '.') {
      if (peek() === '.') points += 1;
      digits += text[at];
      at += 1;
    }
    if (points > 1 || digits === '.' || digits.length > 25) fail();
    return Number(digits);
  }

  function atom(depth) {
    if (depth > MAX_DEPTH) fail('too-deep');
    const char = peek();
    if (isDigit(char) || char === '.') return { re: number(), im: 0 };
    if (char === 'i') { at += 1; return { re: 0, im: 1 }; }
    if (text.startsWith('sqrt', at)) {
      at += 4;
      const inside = peek() === '(' ? atom(depth + 1) : { re: number(), im: 0 }; // sqrt(3) or sqrt3
      if (inside.im !== 0 || inside.re < 0) fail('root-of-negative'); // the square root of a negative number is written with i
      return { re: Math.sqrt(inside.re), im: 0 };
    }
    if (char === '(') {
      at += 1;
      const inside = expression(depth + 1);
      if (peek() !== ')') fail();
      at += 1;
      return inside;
    }
    return fail();
  }

  const value = expression(0);
  if (at !== text.length) fail();
  if (!Number.isFinite(value.re) || !Number.isFinite(value.im)) fail();
  return value;
}

/** `text` split at every + or - that is not inside a bracket and follows a finished factor, signs kept on their term. */
function signedTerms(text) {
  const terms = [];
  let depth = 0;
  let start = 0;
  for (let at = 0; at < text.length; at += 1) {
    const char = text[at];
    if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if ((char === '+' || char === '-') && depth === 0 && at > start && !'+-*/^('.includes(text[at - 1])) {
      terms.push(text.slice(start, at));
      start = at;
    }
  }
  terms.push(text.slice(start));
  return terms;
}

const NEAR_ZERO = 1e-12;

/**
 * The strict Cartesian form: at most one real term and one imaginary term, each a plain coefficient (no ^, no doubled sign,
 * i appearing once in the imaginary term). Returns { re, im } or null when `text` is not of that shape (a right value may still be
 * in another form: 2+3i+1).
 */
function strictCartesian(text) {
  let re = 0;
  let im = 0;
  let realTerms = 0;
  let imaginaryTerms = 0;
  for (const term of signedTerms(text)) {
    const body = term.replace(/^[+-]/, '');
    if (body === '' || /^[+-]/.test(body) || body.includes('^')) return null;
    const value = evaluate(term);
    if (!body.includes('i')) {
      realTerms += 1;
      re += value.re;
    } else if ((body.match(/i/g) ?? []).length === 1 && Math.abs(value.re) <= NEAR_ZERO) { // a zero i part is fine: 5+0i, 0i+5, 0i
      imaginaryTerms += 1;
      im += value.im;
    } else return null;
  }
  return realTerms <= 1 && imaginaryTerms <= 1 ? { re, im } : null;
}

/** `text` cut at every comma, semicolon, "and" or "or" outside brackets; a "\u00b1" makes two answers from one. */
function splitItems(text) {
  const items = [];
  let depth = 0;
  let start = 0;
  const cut = (end, skip) => { items.push(text.slice(start, end)); start = end + skip; };
  for (let at = 0; at < text.length; at += 1) {
    const char = text[at];
    if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if (depth === 0 && (char === ',' || char === ';')) cut(at, 1);
    else if (depth === 0 && /^(?:and|or)\b/.test(text.slice(at)) && (at === 0 || !/[a-z]/.test(text[at - 1]))) {
      const word = text.startsWith('and', at) ? 3 : 2;
      cut(at, word);
      at += word - 1;
    }
  }
  items.push(text.slice(start));
  return items.map((item) => item.trim()).filter((item) => item !== '');
}

/** "a\u00b1b" as the two answers "a+b" and "a-(b)"; one answer for any other text. Throws Unreadable on two \u00b1. */
function expandPlusMinus(item) {
  const marks = item.split('\u00b1');
  if (marks.length === 1) return [item];
  if (marks.length > 2 || marks[1].trim() === '') throw new Unreadable('unreadable');
  return [`${marks[0]}+(${marks[1]})`, `${marks[0]}-(${marks[1]})`];
}

/** The name before "=" ("z", "z_1", "w2") and the rest. */
const NAME = /^\s*([a-hj-z](?:_?\d+)?)\s*=\s*/;

/** True when the whole of `text` is one bracket pair. */
function wrappedInBrackets(text) {
  if (text[0] !== '(' || text.at(-1) !== ')') return false;
  let depth = 0;
  for (let at = 0; at < text.length - 1; at += 1) {
    if (text[at] === '(') depth += 1;
    else if (text[at] === ')') depth -= 1;
    if (depth === 0) return false;
  }
  return true;
}

/**
 * Read typed or keyed text. Returns
 *   { ok: true, name, values: [{ re, im, strict, text }] }   one value per answer in the text (a list of roots has several)
 *   { ok: false, reason }                                    reason: empty, too-long, ambiguous-fraction, i-then-number,
 *                                                            spaced-digits, unknown-letter, unreadable, divide-by-zero, power, root-of-negative, too-deep
 * `strict` says the value was written as a + bi (see strictCartesian); `text` is that answer as typed.
 */
export function readComplexAnswer(raw) {
  const original = String(raw);
  if (original.length > MAX_LENGTH) return { ok: false, reason: 'too-long' };
  let lowered = plain(original);
  if (lowered === '') return { ok: false, reason: 'empty' };
  // Spaces count only here: 2/3 i is two thirds of i, 2/3i is ambiguous, and "3 4" is not 34.
  if (/\/\s*(?:\d+(?:\.\d+)?(?:i|sqrt)|sqrt\s*\([^()]*\)i|sqrt\s*\d+i)/.test(lowered)) return { ok: false, reason: 'ambiguous-fraction' };
  if (/(?<![a-z])i\s*[\d.]/.test(lowered)) return { ok: false, reason: 'i-then-number' };
  if (/[\d.]\s+[\d.]/.test(lowered)) return { ok: false, reason: 'spaced-digits' };
  let name = '';
  const named = NAME.exec(lowered);
  if (named) { name = named[1]; lowered = lowered.slice(named[0].length); }
  const squashed = lowered.replace(/\s+/g, '');
  if (/[^0-9a-z.+\-*/^(),;\u00b1]/.test(squashed) || /[a-z]/.test(squashed.replaceAll('sqrt', '').replaceAll('and', '').replaceAll('or', '').replace(/i/g, ''))) {
    return { ok: false, reason: 'unknown-letter' };
  }
  try {
    // "and" and "or" separate answers, so they are read from the spaced text before the spaces go.
    const spaced = lowered.trim();
    const source = wrappedInBrackets(squashed) && splitItems(spaced.slice(1, -1)).length > 1 ? spaced.slice(1, -1) : spaced;
    const values = [];
    for (const item of splitItems(source)) {
      for (const one of expandPlusMinus(item)) {
        const body = one.replace(/\s+/g, '');
        const trimmed = wrappedInBrackets(body) ? body.slice(1, -1) : body;
        const strict = strictCartesian(trimmed);
        const value = strict ?? evaluate(trimmed);
        values.push({ re: value.re, im: value.im, strict: strict !== null, text: one.trim() });
      }
    }
    if (values.length === 0) return { ok: false, reason: 'empty' };
    return { ok: true, name, values };
  } catch (error) {
    if (error instanceof Unreadable) return { ok: false, reason: error.reason };
    throw error;
  }
}

/** Throws an Error saying why `key` (a data-answers entry) cannot be a complex answer key: used by the build. */
export function checkComplexKey(key) {
  const read = readComplexAnswer(key);
  if (!read.ok) throw new Error(`complex answer key "${key}" cannot be read (${read.reason})`);
  const loose = read.values.find((value) => !value.strict);
  if (loose) throw new Error(`complex answer key "${key}": "${loose.text}" is not in the form a + bi`);
}

const sameValue = (a, b, close) => close(a.re, b.re) && close(a.im, b.im);

/** True when the two lists hold the same numbers in any order (each key value used once). */
function sameValues(typed, keyValues, close) {
  if (typed.length !== keyValues.length) return false;
  const left = [...keyValues];
  for (const value of typed) {
    const found = left.findIndex((candidate) => sameValue(value, candidate, close));
    if (found < 0) return false;
    left.splice(found, 1);
  }
  return true;
}

/** The keys that can be read, each as one answer (a list of roots is one key). */
const readKeys = (answers) => (Array.isArray(answers) ? answers : [answers]).map(readComplexAnswer).filter((read) => read.ok);

/** Names must agree only when both the typed text and the key have one ("z = 3-2i" for the key "3-2i" is fine). */
const namesAgree = (typed, key) => typed.name === '' || key.name === '' || typed.name === key.name;

/**
 * True when `input` is a complex answer equal to one of `answers` (each a number, or a list of roots), written as a + bi.
 * @param {(a: number, b: number) => boolean} close the book's own number comparison (book-answer.mjs close)
 */
export function matchesComplex(input, answers, close) {
  const typed = readComplexAnswer(input);
  if (!typed.ok || typed.values.some((value) => !value.strict)) return false;
  return readKeys(answers).some((key) => namesAgree(typed, key) && sameValues(typed.values, key.values, close));
}

/**
 * For an answer with the right value that is not written as a + bi (2+3i+1, (1+i)^2, i^2+3i): the "nearly" message. Otherwise null.
 * @param {(a: number, b: number) => boolean} close the book's own number comparison
 */
export function complexNearlyMessage(input, answers, close) {
  const typed = readComplexAnswer(input);
  if (!typed.ok || typed.values.every((value) => value.strict)) return null;
  if (!readKeys(answers).some((key) => namesAgree(typed, key) && sameValues(typed.values, key.values, close))) return null;
  const leftISquared = typed.values.some((value) => /i\^2|i\*i|ii/.test(value.text.replace(/\s+/g, '')));
  return leftISquared
    ? 'Right value! Remember i squared is -1. Replace it, then write the answer as a real part plus an i part, like 3 - 2i.'
    : 'Right value! The question wants it as a real part plus an i part, like 3 - 2i. Collect the like terms.';
}

/**
 * A short nudge for a wrong complex answer, or null. Common slips: the sign of the i part, the real and imaginary parts swapped,
 * the sign of the real part, only one part given, the answer typed as a pair (3, -2), i squared left in, a fraction before i that could be read two ways.
 * @param {(a: number, b: number) => boolean} close the book's own number comparison
 */
export function complexFeedback(input, answers, close) {
  const typed = readComplexAnswer(input);
  if (!typed.ok) {
    return {
      'ambiguous-fraction': 'Write the fraction before i in a way that cannot be misread: 2i/3 or (2/3)i, not 2/3i.',
      'i-then-number': 'Write the number before the i: 2i, not i2.',
      'spaced-digits': 'There is a space between two numbers. Write each number without spaces inside it.',
      'root-of-negative': 'Do not take the square root of a negative number inside sqrt. Write it with i, like 2i.',
    }[typed.reason] ?? 'Write the number as a real part and an i part, like 3 - 2i.';
  }
  const keys = readKeys(answers).filter((key) => namesAgree(typed, key));
  if (keys.length === 0) return null;
  const single = keys.filter((key) => key.values.length === 1).map((key) => key.values[0]);
  // The answer typed as a pair, "(3, -2)" or "3, -2", where one complex number is wanted.
  if (typed.values.length === 2 && single.length > 0 && typed.values.every((value) => value.strict && value.im === 0 && !/i/.test(value.text))) {
    return 'A complex number is written with i, like 3 - 2i, not as a pair of numbers.';
  }
  if (typed.values.length > 1 && single.length === 0 && typed.values.every((value) => value.strict) && !keys.some((key) => sameValues(typed.values, key.values, close))) return 'Not yet. Check each number in your list, and make sure you have given all of them.';
  if (typed.values.length === 1 && single.length === 0 && typed.values[0].strict) return 'Not yet. This question has more than one answer: give them all, in any order.';
  if (typed.values.length !== 1 || single.length === 0) return null;
  const [mine] = typed.values;
  if (!mine.strict) {
    return /i\^2|i\*i|ii/.test(mine.text.replace(/\s+/g, '')) ? 'Remember i squared is -1. Replace it, then collect the real parts and the i parts.' : null;
  }
  for (const key of single) {
    if (sameValue({ re: mine.re, im: -mine.im }, key, close) && mine.im !== 0) return 'Check the sign of the i part.';
    if (sameValue({ re: -mine.re, im: mine.im }, key, close) && mine.re !== 0) return 'Check the sign of the real part.';
    if (sameValue({ re: -mine.re, im: -mine.im }, key, close) && (mine.re !== 0 || mine.im !== 0)) return 'Check both signs: your answer is the negative of the right one.';
    if (sameValue({ re: mine.im, im: mine.re }, key, close) && mine.re !== mine.im) return 'Check which part is real and which has the i: the number with the i is the imaginary part.';
    if (mine.im === 0 && key.im !== 0 && close(mine.re, key.re)) return 'That is only the real part. The answer has an i part as well.';
    if (mine.re === 0 && key.re !== 0 && close(mine.im, key.im)) return 'That is only the i part. The answer has a real part as well.';
  }
  return 'That is in the right form but not the right value. Try the clue.';
}
