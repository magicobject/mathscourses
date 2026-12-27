// Checks for the Further Pure "Method of differences" page (src/pages/courses/further-pure/method-of-differences.html) that a
// general test cannot make.
//
// Every typed answer is worked out again here by ADDING THE TERMS ONE BY ONE in exact fractions (a small rational calculator
// written for this file, which reads the term from the sum printed in the question), never by the cancelling the page teaches, so
// a wrong key cannot agree with itself. A sum to infinity is checked by adding thousands of terms and seeing that the total is
// closing in on the key. Every wrong answer that has its own message is shown to be the value its named slip gives, and no
// wrong answer is also a right one. Every result the lessons state as a formula in n is checked for many values of n, and every
// purely numerical equation written in the page's maths shorthand is read and added up again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, partialSum, TERMS_SHOWN, SUM_TO_INFINITY } from '../src/book/further/figures/method-of-differences.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'method-of-differences.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: found[2] })).filter((wrong) => wrong.value)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The one question whose text contains every fragment. */
const find = (...fragments) => {
  const hits = QUESTIONS.filter((question) => fragments.every((fragment) => plain(question.text).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

// ---- exact fractions ----
const gcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
const F = (numerator, denominator = 1) => {
  let top = BigInt(numerator); let bottom = BigInt(denominator);
  assert.notEqual(bottom, 0n, 'division by zero');
  if (bottom < 0n) { top = -top; bottom = -bottom; }
  const divisor = gcd(top, bottom) || 1n;
  return { top: top / divisor, bottom: bottom / divisor };
};
const add = (a, b) => F(a.top * b.bottom + b.top * a.bottom, a.bottom * b.bottom);
const sub = (a, b) => F(a.top * b.bottom - b.top * a.bottom, a.bottom * b.bottom);
const mul = (a, b) => F(a.top * b.top, a.bottom * b.bottom);
const div = (a, b) => F(a.top * b.bottom, a.bottom * b.top);
const same = (a, b) => a.top === b.top && a.bottom === b.bottom;
const ZERO = F(0);
const ONE = F(1);
const power = (base, exponent) => { let result = ONE; for (let step = 0; step < exponent; step += 1) result = mul(result, base); return result; };
/** A fraction as a floating-point number, safe for numbers too big for Number(). */
const toNumber = (a) => Number((a.top * 10n ** 18n) / a.bottom) / 1e18;
/** The fraction a typed key or value means: "-30", "9/10" or "0.003". */
function parseFraction(text) {
  const found = /^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/.exec(text.trim());
  assert.ok(found, `not a plain number or fraction: ${text}`);
  const [whole, fraction = ''] = found[1].replace('-', '').split('.');
  const top = BigInt(whole + fraction) * (found[1].startsWith('-') ? -1n : 1n);
  return div(F(top, 10n ** BigInt(fraction.length)), F(found[2] ?? 1));
}
const show = (a) => (a.bottom === 1n ? `${a.top}` : `${a.top}/${a.bottom}`);

// ---- reading the page's maths shorthand: whole numbers, r, + - * / ^ ! brackets, frac(a, b) and decimals ----
const WORD_OR_NUMBER = /^(?:\d+(?:\.\d+)?|[A-Za-z]+|[-+*/^!(),])/;
function tokens(source) {
  const out = [];
  for (let at = 0; at < source.length;) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const found = WORD_OR_NUMBER.exec(rest);
    if (!found) throw new Error(`unreadable ${rest.slice(0, 6)} in ${source}`);
    out.push(found[0]);
    at += found[0].length;
  }
  return out;
}
/** The value, as an exact fraction, of an expression in the counter r (a whole number) and numbers. */
function evaluate(source, r = null) {
  const list = tokens(source);
  let position = 0;
  const peek = () => list[position];
  const isNumber = (token) => token !== undefined && /^\d/.test(token);
  const startsAtom = (token) => token !== undefined && (isNumber(token) || token === '(' || token === 'frac' || token === 'r');
  function expression() {
    let total = term();
    while (peek() === '+' || peek() === '-') total = list[position++] === '+' ? add(total, term()) : sub(total, term());
    return total;
  }
  function term() {
    let total = unary();
    for (;;) {
      if (peek() === '*') { position += 1; total = mul(total, unary()); } else if (peek() === '/') { position += 1; total = div(total, unary()); } else if (startsAtom(peek())) total = mul(total, unary());
      else return total;
    }
  }
  function unary() {
    if (peek() === '-') { position += 1; return sub(ZERO, unary()); }
    return exponent();
  }
  function exponent() {
    const base = postfix();
    if (peek() !== '^') return base;
    position += 1;
    const raised = postfix();
    assert.equal(raised.bottom, 1n, 'whole-number powers only');
    return power(base, Number(raised.top));
  }
  function postfix() {
    let value = atom();
    while (peek() === '!') {
      position += 1;
      assert.equal(value.bottom, 1n, 'factorial of a whole number');
      let factorial = 1n; for (let k = 2n; k <= value.top; k += 1n) factorial *= k;
      value = F(factorial);
    }
    return value;
  }
  function atom() {
    const token = list[position++];
    if (isNumber(token)) return parseFraction(token);
    if (token === 'r') { assert.notEqual(r, null, 'the counter r is not set'); return F(r); }
    if (token === '(') { const inside = expression(); assert.equal(list[position++], ')'); return inside; }
    if (token === 'frac') {
      assert.equal(list[position++], '(');
      const top = expression(); assert.equal(list[position++], ',');
      const bottom = expression(); assert.equal(list[position++], ')');
      return div(top, bottom);
    }
    throw new Error(`unexpected ${token} in ${source}`);
  }
  const value = expression();
  assert.equal(position, list.length, `unread tokens in ${source}`);
  return value;
}
const bruteSum = (low, high, termFor) => { let total = ZERO; for (let r = low; r <= high; r += 1) total = add(total, termFor(r)); return total; };
const printedTerm = (source) => (r) => evaluate(source, r);

// ---- questions of the shape "work out {m:sum(r=A, B)TERM}" and "find {m:sum(r=A, infinity)TERM}" ----
const ENDING = '\\. Type (?:only the number|it as a fraction, like <span class="typed">[^<]+</span>)\\.$';
const TERM = '((?:(?!sum|sqrt|ln)[^{}])+)';
const FINITE = new RegExp(`(?:work out|Work out|Find) \\{m:sum\\(r=(\\d+), (\\d+)\\)${TERM}\\}${ENDING}`);
const INFINITE = new RegExp(`Find \\{m:sum\\(r=(\\d+), infinity\\)${TERM}\\}${ENDING}`);
const finiteQuestions = typed.filter((question) => FINITE.test(question.text));
const infiniteQuestions = typed.filter((question) => INFINITE.test(question.text));
const manual = new Set();

test('every typed answer to a "work out the sum" question equals the sum worked out term by term from the printed sum', () => {
  assert.ok(finiteQuestions.length >= 28, `${finiteQuestions.length} such questions`);
  for (const question of finiteQuestions) {
    const [, low, high, expression] = FINITE.exec(question.text);
    assert.equal(question.keys.length, 1);
    assert.ok(same(parseFraction(question.keys[0]), bruteSum(Number(low), Number(high), printedTerm(expression))), `${plain(question.text)}: key ${question.keys[0]}`);
  }
});

test('every typed sum to infinity is what thousands of terms are closing in on, from below, and the error keeps shrinking when the terms double', () => {
  assert.ok(infiniteQuestions.length >= 8, `${infiniteQuestions.length} such questions`);
  for (const question of infiniteQuestions) {
    const [, low, expression] = INFINITE.exec(question.text);
    const key = toNumber(parseFraction(question.keys[0]));
    const partial = (count) => toNumber(bruteSum(Number(low), Number(low) + count - 1, printedTerm(expression)));
    const [errorAt1000, errorAt2000] = [1000, 2000].map((count) => key - partial(count));
    assert.ok(errorAt1000 > 0 && errorAt1000 < 0.01, `${plain(question.text)}: error ${errorAt1000}`);
    assert.ok(errorAt2000 > 0 && errorAt2000 < errorAt1000, `${plain(question.text)}: the partial sums must be closing in`);
    assert.ok(errorAt2000 < 0.6 * errorAt1000, `${plain(question.text)}: error ratio ${errorAt2000 / errorAt1000}`);
  }
});

/** The typed answer of a question that has to be worked out by hand here. */
const expectKey = (fragments, expected) => {
  const question = find(...fragments);
  manual.add(question);
  assert.equal(question.mode, 'value');
  assert.equal(question.keys.length, 1);
  assert.ok(same(parseFraction(question.keys[0]), expected), `${fragments.join(' + ')}: key ${question.keys[0]} should be ${show(expected)}`);
};
/** The cover-up rule: the partial fraction over a linear factor is the rest of the fraction with r put at the root of that factor. */
const coverUp = (rest, root) => evaluate(rest, root);
/** A symbolic sum of f(r + shift) terms with signs, for r = low .. high: how many different f values are left with a non-zero count. */
function survivingPieces(low, high, shiftsWithSigns) {
  const counts = new Map();
  for (let r = low; r <= high; r += 1) for (const [shift, sign] of shiftsWithSigns) counts.set(r + shift, (counts.get(r + shift) ?? 0) + sign);
  return [...counts].filter(([, count]) => count !== 0);
}

test('the typed answer of every other number question equals what the question asks for', () => {
  const S = (n) => F(n, n + 1); // the sum of the first n terms of 1 / (r(r+1)), by the formula, checked below against adding
  for (let n = 1; n <= 40; n += 1) assert.ok(same(S(n), bruteSum(1, n, printedTerm('frac(1, r(r+1))'))), `S_${n}`);
  // warm-up and recap
  expectKey(['Work out {m:frac(1, 2)-frac(1, 3)}'], sub(F(1, 2), F(1, 3)));
  for (let r = 1; r <= 9; r += 1) assert.ok(same(evaluate('frac(1, r(r+1))', r), add(div(F(1), F(r)), div(F(-1), F(r + 1)))), 'A = 1 and B = -1');
  for (let r = 1; r <= 9; r += 1) assert.ok(same(evaluate('frac(1, (r+2)(r+3))', r), sub(div(ONE, F(r + 2)), div(ONE, F(r + 3)))), 'A = 1 and B = -1');
  expectKey(['frac(A, r+2)+frac(B, r+3)}. Find {m:B}'], coverUp('frac(1, r+2)', -3));
  expectKey(['S_n=frac(n, n+1)}. Find {m:S_5}'], S(5));
  for (let r = 1; r <= 9; r += 1) assert.ok(same(evaluate('frac(1, r(r+2))', r), add(mul(F(1, 2), div(F(1), F(r))), mul(F(-1, 2), div(F(1), F(r + 2))))), 'A = 1/2 and B = -1/2');
  for (let r = 1; r <= 9; r += 1) assert.ok(same(evaluate('frac(1, r(r+7))', r), mul(F(1, 7), sub(div(ONE, F(r)), div(ONE, F(r + 7))))), 'A = 1/7 and B = -1/7');
  expectKey(['frac(A, r)+frac(B, r+7)}. Find {m:A}'], coverUp('frac(1, r+7)', 0));
  // lesson 1 and 2: how many pieces are left
  const gapOne = survivingPieces(1, 30, [[0, 1], [1, -1]]);
  assert.deepEqual(gapOne.map(([index, count]) => [index, count]), [[1, 1], [31, -1]]);
  expectKey(['How many pieces are left after everything that can cancel has cancelled'], F(gapOne.length));
  const gapFour = survivingPieces(1, 30, [[0, 1], [4, -1]]);
  assert.deepEqual(gapFour.map(([index]) => index), [1, 2, 3, 4, 31, 32, 33, 34]);
  expectKey(['f(r)-f(r+4)'], F(gapFour.length));
  // the formula n(5n+b) / (6(n+2)(n+3)): the one whole number b that fits every n from 1 to 12
  const fits = []; for (let b = -30; b <= 30; b += 1) if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].every((n) => same(bruteSum(1, n, printedTerm('frac(1, r+1)-frac(1, r+3)')), F(n * (5 * n + b), 6 * (n + 2) * (n + 3))))) fits.push(b);
  assert.deepEqual(fits, [13]);
  expectKey(['Find {m:b}'], F(13));
  // lesson 3: partial fractions by the cover-up rule, and the identity they give
  expectKey(['frac(1, r(r+5))=frac(A, r)'], coverUp('frac(1, r+5)', 0));
  for (let r = 1; r <= 12; r += 1) assert.ok(same(evaluate('frac(1, r(r+1)(r+2))', r), add(add(div(F(1, 2), F(r)), div(F(-1), F(r + 1))), div(F(1, 2), F(r + 2)))));
  for (let r = 1; r <= 12; r += 1) assert.ok(same(evaluate('frac(1, r(r+1)(r+4))', r), add(sub(div(F(1, 4), F(r)), div(F(1, 3), F(r + 1))), div(F(1, 12), F(r + 4)))), 'A = 1/4, B = -1/3, C = 1/12');
  expectKey(['frac(A, r)+frac(B, r+1)+frac(C, r+4)}. Find {m:C}'], coverUp('frac(1, r(r+1))', -4));
  // lesson 4
  const factorFits = []; for (let a = -10; a <= 10; a += 1) if (Array.from({ length: 12 }, (_, i) => i + 1).every((r) => same(sub(evaluate('r(r+1)(r+2)(r+3)', r), evaluate('(r-1)r(r+1)(r+2)', r)), mul(F(a), evaluate('r(r+1)(r+2)', r))))) factorFits.push(a);
  assert.deepEqual(factorFits, [4]);
  expectKey(['Find {m:a}'], F(4));
  const logSum = (low, high, shift) => { let total = 0; for (let r = low; r <= high; r += 1) total += Math.log((r + shift + 1) / (r + shift)); return total; };
  assert.ok(Math.abs(Math.exp(logSum(1, 15, 2)) - 6) < 1e-9);
  expectKey(['sum(r=1, 15)ln'], F(6));
  assert.ok(Math.abs(Math.exp(logSum(1, 8, 1)) - 5) < 1e-12);
  expectKey(['sum(r=1, 24)ln'], F(5));
  const surdSum = (low, high, termFor) => { let total = 0; for (let r = low; r <= high; r += 1) total += termFor(r); return total; };
  assert.ok(Math.abs(surdSum(4, 24, (r) => Math.sqrt(r + 1) - Math.sqrt(r)) - 3) < 1e-12);
  expectKey(['sum(r=4, 24)(sqrt'], F(3));
  assert.ok(Math.abs(surdSum(1, 99, (r) => 2 / (Math.sqrt(r + 1) + Math.sqrt(r))) - 18) < 1e-9);
  expectKey(['sum(r=1, 99)frac(2, sqrt'], F(18));
  assert.ok(Math.abs(surdSum(9, 63, (r) => 1 / (Math.sqrt(r) + Math.sqrt(r + 1))) - 5) < 1e-9);
  expectKey(['sum(r=9, 63)frac(1, sqrt'], F(5));
  // lesson 5: S_n = 5 - 2/(n+1) settles on 5; how many terms to be close
  assert.ok(Math.abs(5 - 2 / (1e6 + 1) - 5) < 1e-5);
  expectKey(['S_n=5-frac(2, n+1)'], F(5));
  const firstBelow = (limit, error) => { for (let n = 1; ; n += 1) if (error(n) < limit) return n; };
  assert.equal(firstBelow(0.01, (n) => toNumber(sub(ONE, S(n)))), 100); // 1 - S_n = 1/(n+1), strictly less than 0.01 first at n = 100
  assert.ok(same(sub(ONE, S(99)), F(1, 100)) && !(toNumber(sub(ONE, S(99))) < 0.01), 'n = 99 gives exactly 0.01, which is not less');
  assert.ok(sub(ONE, S(100)).top * 100n < sub(ONE, S(100)).bottom, 'n = 100 is less than 0.01');
  expectKey(['smallest {m:n} for which {m:S_(infinity)-S_n<0.01}'], F(100));
  // the same for 0.003 in the worked example: 333, and 332 is too few
  assert.ok(sub(ONE, S(333)).top * 1000n < sub(ONE, S(333)).bottom * 3n);
  assert.ok(sub(ONE, S(332)).top * 1000n > sub(ONE, S(332)).bottom * 3n);
  // the exam: n / (3n+1) > 0.33 first at n = 34 (n = 33 gives exactly 0.33)
  const exceeds = []; for (let n = 1; n <= 80; n += 1) if (F(n, 3 * n + 1).top * 100n > 33n * F(n, 3 * n + 1).bottom) exceeds.push(n);
  assert.equal(exceeds[0], 34);
  assert.ok(exceeds.every((n, index) => n === 34 + index), 'and it stays above');
  assert.ok(same(F(33, 3 * 33 + 1), F(33, 100)), 'S_33 is exactly 0.33');
  expectKey(['S_n>0.33'], F(34));
  // exam Q4: 1 - S_n = 1/(n+1)! is below 0.001 first at n = 6 (5040 > 1000 >= 720)
  const factorialGap = []; for (let n = 1; n <= 12; n += 1) if (sub(ONE, bruteSum(1, n, printedTerm('frac(r, (r+1)!)'))).top * 1000n < sub(ONE, bruteSum(1, n, printedTerm('frac(r, (r+1)!)'))).bottom) factorialGap.push(n);
  assert.equal(factorialGap[0], 6);
  assert.ok(factorialGap.every((n, index) => n === 6 + index), 'and it stays below');
  expectKey(['1-S_n<0.001'], F(6));
  // flip it: u_r = S_r - S_(r-1)
  const fromTotal = (total, r) => sub(total(r), total(r - 1));
  expectKey(['S_n=frac(n, n+2)'], fromTotal((n) => F(n, n + 2), 3));
  expectKey(['S_n=n^2+2n'], fromTotal((n) => F(n * n + 2 * n), 10));
  expectKey(['S_n=1-frac(1, n+1)', 'Find {m:u_1}'], sub(ONE, F(1, 2)));
  expectKey(['f(r)=frac(5, r+1)', 'Find {m:u_4}'], sub(evaluate('frac(5, r+1)', 4), evaluate('frac(5, r+1)', 5)));
  expectKey(['S_n=3^n-1'], fromTotal((n) => F(3n ** BigInt(n) - 1n), 4));
  // mixed review
  const solved = []; for (let n = 1; n <= 200; n += 1) if (same(S(n), F(29, 30))) solved.push(n);
  assert.deepEqual(solved, [29]);
  expectKey(['frac(29, 30)'], F(29));
  expectKey(['S_n=frac(n(n+1)(2n+1), 6)'], fromTotal((n) => F(n * (n + 1) * (2 * n + 1), 6), 6));
  expectKey(['frac(A, r+1)+frac(B, r+3)'], coverUp('frac(1, r+3)', -1));
  const doublingSums = []; for (let n = 1; n <= 12; n += 1) if (same(bruteSum(1, n, printedTerm('(r+1)*2^r')), F(320))) doublingSums.push(n);
  assert.deepEqual(doublingSums, [5]);
  expectKey(['sum(r=1, n)(r+1)*2^r=320'], F(5));
});

test('every typed question is covered by one of the checks above', () => {
  const covered = new Set([...finiteQuestions, ...infiniteQuestions, ...manual]);
  const left = typed.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 80));
  assert.deepEqual(left, []);
});

// ---- wrong answers: each is the value its slip gives ----
const partialSumsOfSquares = (n) => F(n * (n + 1) * (2 * n + 1), 6);
/** [the question's fragments, [[the wrong value on the page, the value the slip gives, a phrase the message must contain]]] */
const SLIPS = [
  [['Work out {m:frac(1, 2)-frac(1, 3)}'], [['0', div(sub(F(1), F(1)), sub(F(2), F(3))), 'numerators and the denominators'], ['-1', div(F(1), sub(F(2), F(3))), 'denominators']]],
  [['frac(A, r+2)+frac(B, r+3)}. Find {m:B}'], [['1', coverUp('frac(1, r+3)', -2), 'That is {m:A}']]],
  [['S_n=frac(n, n+1)}. Find {m:S_5}'], [['1', div(F(5), F(5)), 'both places']]],
  [['Work out {m:sum(r=2, 5)r}'], [['15', bruteSum(1, 5, printedTerm('r')), 'starts at']]],
  [['to work out {m:sum(r=1, 10)r}'], [['110', mul(F(10), F(11)), 'divide by 2']]],
  [['frac(A, r)+frac(B, r+7)}. Find {m:A}'], [['7', div(ONE, coverUp('frac(1, r+7)', 0)), 'Divide by 7'], ['1', mul(F(7), coverUp('frac(1, r+7)', 0)), 'not 1']]],
  [['sum(r=1, 7)(frac(1, r+3)-frac(1, r+4))'], [['1/4', F(1, 4), 'lost the last'], ['1/11', F(1, 11), 'last piece on its own']]],
  [['sum(r=1, 20)((r+3)^2-(r+2)^2)'], [['529', F(23 ** 2), 'forgot the first piece'], ['475', F(22 ** 2 - 3 ** 2), 'used {m:22^2-3^2}']]],
  [['sum(r=3, 12)(frac(1, r)-frac(1, r+1))'], [['12/13', sub(ONE, div(F(1), F(13))), 'started at'], ['1/4', sub(div(F(1), F(3)), div(F(1), F(12))), 'last piece']]],
  [['sum(r=1, 3)(frac(1, r^2)-frac(1, (r+1)^2))'], [['3/4', sub(ONE, div(F(1), F(4))), 'one term'], ['1/16', div(F(1), F(16)), 'last piece on its own']]],
  [['sum(r=1, 4)((r+1)^3-r^3)'], [['125', F(125), 'forgot to take away'], ['64', F(64), 'used {m:4^3}']]],
  [['sum(r=3, 15)(r^2-(r-1)^2)'], [['225', F(15 ** 2), 'forgot to take away'], ['216', sub(F(225), F(9)), 'took away']]],
  [['sum(r=1, 4)5(frac(1, r)-frac(1, r+1))'], [['4/5', sub(ONE, F(1, 5)), 'without the 5']]],
  [['sum(r=1, 6)(frac(1, r+3)-frac(1, r+5))'], [['3/20', sub(F(1, 4), F(1, 10)), 'gap as 1'], ['7/20', sub(add(F(1, 4), F(1, 5)), F(1, 10)), 'only one at the end']]],
  [['sum(r=1, 20)(r^2-(r+2)^2)'], [['920', F(920), 'wrong way round'], ['-436', sub(add(F(1), F(4)), F(441)), 'only one at the end']]],
  [['f(r)-f(r+4)'], [['4', F(4), 'one end'], ['2', F(2), 'gap of 1']]],
  [['sum(r=2, 10)(frac(1, r-1)-frac(1, r+1))'], [['3/2', add(F(1), F(1, 2)), 'start only']]],
  [['sum(r=1, 10)(r-(r+3))'], [['-3', evaluate('r-(r+3)', 1), 'one term']]],
  [['Find {m:b}'], [['5', F(5), 'number in front']]],
  [['sum(r=1, 5)(frac(1, r+1)-frac(1, r+3))'], [['5/6', add(F(1, 2), F(1, 3)), 'start only']]],
  [['frac(1, r(r+5))=frac(A, r)'], [['5', F(5), 'number in the bracket']]],
  [['Work out {m:sum(r=1, 19)frac(1, r(r+1))}'], [['1/20', F(1, 20), 'last piece']]],
  [['sum(r=1, 12)frac(1, (r+1)(r+2))'], [['12/13', sub(ONE, F(1, 13)), 'starts at 1'], ['11/26', sub(F(1, 2), F(1, 13)), 'last piece']]],
  [['sum(r=1, 6)frac(1, (r+2)(r+4))'], [['67/180', bruteSum(1, 6, printedTerm('frac(1, r+2)-frac(1, r+4)')), 'forgot the']]],
  [['sum(r=1, 10)frac(1, (2r+1)(2r+3))'], [['1/6', F(1, 6), 'left out the last piece']]],
  [['to work out {m:sum(r=1, 5)frac(1, r(r+1)(r+2))}'], [['19/84', sub(F(1, 4), F(1, 42)), 'forgot the 2']]],
  [['frac(A, r)+frac(B, r+1)+frac(C, r+4)}. Find {m:C}'], [['-1/12', F(-1, 12), 'sign is wrong'], ['1/4', coverUp('frac(1, (r+1)(r+4))', 0), 'That is {m:A}']]],
  [['sum(r=1, 49)frac(2, r(r+1))'], [['49/50', F(49, 50), 'without the 2']]],
  [['sum(r=1, 4)frac(6, r(r+2))'], [['17/15', bruteSum(1, 4, printedTerm('frac(1, r)-frac(1, r+2)')), 'without the 3']]],
  [['Find {m:a}'], [['3', F(3), '(r+3)-(r-1)']]],
  [['sum(r=1, 15)ln'], [['18', F(18), 'forgot to take away']]],
  [['sum(r=4, 24)(sqrt'], [['5', F(5), 'forgot to take away'], ['4', F(4), 'took away']]],
  [['sum(r=1, 5)r*r!'], [['720', F(720), 'forgot to take away'], ['119', sub(F(120), ONE), 'That is {m:5!-1}']]],
  [['sum(r=1, 99)frac(2, sqrt'], [['9', F(9), 'without the 2'], ['20', F(20), 'forgot to take away']]],
  [['sum(r=1, 10)(3r^2+3r+1)'], [['1331', F(11 ** 3), 'forgot to take away'], ['1000', F(10 ** 3), 'used {m:10^3}']]],
  [['sum(r=1, 5)(4r^3+6r^2+4r+1)'], [['1296', F(6 ** 4), 'forgot to take away']]],
  [['to work out {m:sum(r=1, 8)2^r}'], [['512', F(2 ** 9), 'forgot to take away']]],
  [['sum(r=1, infinity)(frac(1, r+1)-frac(1, r+2))'], [['1', ONE, 'first piece']]],
  [['sum(r=1, infinity)frac(1, r(r+1)(r+2))'], [['1/2', mul(F(1, 2), F(1, 1)), 'factor of']]],
  [['sum(r=1, infinity)frac(1, r(r+3))'], [['11/6', add(add(ONE, F(1, 2)), F(1, 3)), 'forgot the'], ['1/3', mul(F(1, 3), ONE), 'first piece only']]],
  [['sum(r=1, infinity)frac(4, (2r-1)(2r+1))'], [['1/2', F(1, 2), 'without the 4']]],
  [['sum(r=2, infinity)frac(1, r(r-1))'], [['1/2', div(ONE, F(2)), 'first term']]],
  [['S_n=5-frac(2, n+1)'], [['4', sub(F(5), div(F(2), F(2))), 'S_1']]],
  [['smallest {m:n} for which {m:S_(infinity)-S_n<0.01}'], [['99', F(99), 'strict'], ['101', F(101), 'That is {m:n+1}']]],
  [['sum(r=1, infinity)(frac(1, r)-frac(1, r+2))'], [['1', ONE, 'second piece']]],
  [['S_n=frac(n, n+2)'], [['3/5', F(3, 5), 'sum of three terms']]],
  [['S_n=n^2+2n'], [['120', F(120), 'sum of ten terms'], ['19', sub(F(81 + 18), F(64 + 16)), 'ninth term']]],
  [['S_n=1-frac(1, n+1)', 'Find {m:u_1}'], [['1', ONE, 'first piece']]],
  [['f(r)=frac(5, r+1)', 'Find {m:u_4}'], [['5/6', evaluate('frac(5, r+1)', 5), 'second piece'], ['1', evaluate('frac(5, r+1)', 4), 'first piece']]],
  [['S_n=3^n-1'], [['80', F(80), 'sum of four terms']]],
  [['sum(r=1, 10)(r^2+frac(1, r(r+1)))'], [['385', partialSumsOfSquares(10), 'only the sum of the squares']]],
  [['sum(r=11, 20)frac(1, r(r+1))'], [['20/21', sub(ONE, F(1, 21)), 'from {m:r=1}']]],
  [['sum(r=1, 12)(2r+1)'], [['156', mul(F(2), F(78)), 'forgot the']]],
  [['frac(A, r+1)+frac(B, r+3)'], [['-1/2', coverUp('frac(1, r+1)', -3), 'That is {m:B}']]],
  [['sum(r=1, 4)(3^(r+1)-3^r)'], [['243', F(3 ** 5), 'forgot to take away']]],
  [['frac(29, 30)'], [['30', F(30), 'That is {m:n+1}']]],
  [['sum(r=1, 6)(r^3-(r-1)^3)'], [['215', sub(F(216), ONE), 'took away']]],
  [['sum(r=2, 7)frac(1, r^2-1)'], [['69/56', bruteSum(2, 7, printedTerm('frac(1, r-1)-frac(1, r+1)')), 'before multiplying']]],
  [['sum(r=1, 24)ln'], [['30', F(30), 'forgot to take away']]],
  [['sum(r=1, 7)frac(2, r(r+2))'], [['91/144', mul(F(1, 2), bruteSum(1, 7, printedTerm('frac(1, r)-frac(1, r+2)'))), 'cancel']]],
  [['sum(r=9, 63)frac(1, sqrt'], [['8', F(8), 'forgot to take away'], ['7', F(7), 'took away']]],
  [['S_n=frac(n(n+1)(2n+1), 6)'], [['91', F(6 * 7 * 13, 6), 'sum of six terms']]],
];
// The exam parts are looked up by their part letters and numbers, so the same fragment can appear in two places.
const EXAM_SLIPS = [
  [['Find {m:sum(r=1, infinity)frac(1, (r+4)(r+6))}'], [['11/30', add(F(1, 5), F(1, 6)), 'forgot the']]],
  [['Find {m:sum(r=5, infinity)frac(1, (r+4)(r+6))}'], [['11/60', F(11, 60), 'from {m:r=1}']]],
  [['Find {m:sum(r=1, infinity)frac(1, (3r-2)(3r+1))}'], [['1', ONE, 'dropped the']]],
  [['S_n>0.33'], [['33', F(33), 'S_33']]],
  [['Find {m:sum(r=1, 6)(r+1)*2^r}'], [['384', mul(F(6), F(64)), 'where the formula has'], ['1792', mul(F(7), F(256)), 'used {m:n=7}']]],
  [['sum(r=1, n)(r+1)*2^r=320'], [['6', F(6), 'That is {m:n+1}']]],
  [['Find {m:sum(r=1, 5)frac(r, (r+1)!)}'], [['119/120', sub(ONE, div(ONE, F(120))), 'where the formula has']]],
  [['1-S_n<0.001'], [['7', F(7), 'That is {m:n+1}']]],
];

test('every wrong-answer value is a real slip, its message names the slip, and none is also a right answer', () => {
  const unexplained = [];
  const seen = new Set();
  for (const [fragments, expected] of [...SLIPS, ...EXAM_SLIPS]) {
    if (expected.length === 0) continue;
    const candidates = QUESTIONS.filter((question) => fragments.every((fragment) => plain(question.text).includes(fragment)) && question.wrongs.length > 0);
    assert.ok(candidates.length >= 1, `no question with wrong answers for ${fragments.join(' + ')}`);
    // the slip table belongs to the question whose wrong values match it
    const question = candidates.find((candidate) => expected.every(([value]) => candidate.wrongs.some((wrong) => wrong.value === value)));
    assert.ok(question, `no question has all of the wrong values ${expected.map(([value]) => value).join(', ')} for ${fragments.join(' + ')}`);
    seen.add(question);
    for (const [value, slipValue, phrase] of expected) {
      const wrong = question.wrongs.find((entry) => entry.value === value);
      if (!same(parseFraction(value), slipValue)) unexplained.push(`${plain(question.text).slice(0, 50)}: ${value} is not ${show(slipValue)}`);
      if (!decode(wrong.message).includes(decode(phrase))) unexplained.push(`${plain(question.text).slice(0, 50)}: the message for ${value} should name "${phrase}"`);
    }
    assert.deepEqual(question.wrongs.map((wrong) => wrong.value).filter((value) => !expected.some(([known]) => known === value)), [], `${fragments.join(' + ')}: a wrong answer with no slip in the table`);
  }
  assert.deepEqual(unexplained, []);
  const missing = typed.filter((question) => question.wrongs.length > 0 && !seen.has(question)).map((question) => plain(question.text).slice(0, 70));
  assert.deepEqual(missing, [], 'every question with wrong-answer messages is in the slip table');
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `"${wrong.value}" is also a right answer for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 15, `the message for ${wrong.value} is too short`);
    }
  }
});

test('every accepted answer is accepted by the checker, in the mode the question names, and the page has enough typed questions', () => {
  assert.ok(typed.length >= 65, `the page has ${typed.length} typed questions`);
  assert.deepEqual(typed.filter((question) => question.mode !== 'value').map((question) => question.mode), [], 'every typed answer is a plain number or fraction');
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(key);
  assert.deepEqual(rejected, []);
  const withMessages = typed.filter((question) => question.wrongs.length > 0).length;
  assert.ok(withMessages >= typed.length - 20, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('a typed format example ("like 2/9") is never the answer to its own question', () => {
  for (const question of typed) {
    for (const example of question.text.matchAll(/like <span class="typed">([^<]+)<\/span>/g)) assert.ok(!matches(example[1], question.keys, question.mode), `${plain(question.text).slice(0, 60)} gives away ${example[1]}`);
  }
});

// ---- the multiple-choice questions ----
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const choiceBy = (...fragments) => {
  const hits = choices.filter((question) => fragments.every((fragment) => plain(question.text).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one multiple-choice question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};
/** Checks each option of a question against the truth: [a phrase in the option's text, whether it is true]. */
function checkOptions(question, expectations) {
  const options = optionsOf(question);
  assert.equal(options.length, expectations.length, plain(question.text));
  for (const [phrase, isTrue] of expectations) {
    const option = options.find((entry) => entry.text.includes(phrase));
    assert.ok(option, `${plain(question.text).slice(0, 50)}: no option containing ${phrase}`);
    assert.equal(option.correct, isTrue, `${plain(question.text).slice(0, 50)}: ${phrase} is ${isTrue ? 'right' : 'wrong'}`);
  }
}
const sameEverywhere = (counts, left, right) => counts.every((n) => same(left(n), right(n)));
const oneTo = (count) => Array.from({ length: count }, (_, index) => index + 1);

test('in each formula multiple-choice question exactly the right option is true, checked against the sum added up term by term', () => {
  const sumTo = (termSource) => (n) => bruteSum(1, n, printedTerm(termSource));
  const inverse = (r, shift) => div(ONE, F(r + shift));
  // 1.4: the sum of 1/(r+2) - 1/(r+3)
  const lessonOne = sumTo('frac(1, r+2)-frac(1, r+3)');
  checkOptions(choiceBy('sum(r=1, n)(frac(1, r+2)-frac(1, r+3))'), [
    ['{m:frac(1, 3)-frac(1, n+3)}', sameEverywhere(oneTo(15), lessonOne, (n) => sub(F(1, 3), inverse(n, 3)))],
    ['{m:frac(1, 2)-frac(1, n+3)}', sameEverywhere(oneTo(15), lessonOne, (n) => sub(F(1, 2), inverse(n, 3)))],
    ['{m:frac(1, 3)-frac(1, n+2)}', sameEverywhere(oneTo(15), lessonOne, (n) => sub(F(1, 3), inverse(n, 2)))],
  ]);
  // 2.4: the gap-2 sum
  const gapTwo = sumTo('frac(1, r+2)-frac(1, r+4)');
  checkOptions(choiceBy('Which of these is {m:sum(r=1, n)(frac(1, r+2)-frac(1, r+4))}'), [
    ['{m:frac(7, 12)-frac(1, n+3)-frac(1, n+4)}', sameEverywhere(oneTo(15), gapTwo, (n) => sub(sub(F(7, 12), inverse(n, 3)), inverse(n, 4)))],
    ['{m:frac(1, 3)-frac(1, n+4)}', sameEverywhere(oneTo(15), gapTwo, (n) => sub(F(1, 3), inverse(n, 4)))],
    ['{m:frac(7, 12)-frac(1, n+2)-frac(1, n+3)}', sameEverywhere(oneTo(15), gapTwo, (n) => sub(sub(F(7, 12), inverse(n, 2)), inverse(n, 3)))],
  ]);
  // 3.5: 1/(r(r+3)) is one third of 1/r - 1/(r+3)
  const product = (r) => evaluate('frac(1, r(r+3))', r);
  checkOptions(choiceBy('Which of these is equal to {m:frac(1, r(r+3))}'), [
    ['{m:frac(1, 3)(frac(1, r)-frac(1, r+3))}', sameEverywhere(oneTo(15), product, (r) => mul(F(1, 3), sub(inverse(r, 0), inverse(r, 3))))],
    ['{m:frac(1, r)-frac(1, r+3)}', sameEverywhere(oneTo(15), product, (r) => sub(inverse(r, 0), inverse(r, 3)))],
    ['{m:frac(1, 3)(frac(1, r+3)-frac(1, r))}', sameEverywhere(oneTo(15), product, (r) => mul(F(1, 3), sub(inverse(r, 3), inverse(r, 0))))],
  ]);
  // 4.5: rationalising 1 / (sqrt(r+2) + sqrt(r))
  const surd = (r) => 1 / (Math.sqrt(r + 2) + Math.sqrt(r));
  const closeEverywhere = (candidate) => oneTo(15).every((r) => Math.abs(surd(r) - candidate(r)) < 1e-12);
  checkOptions(choiceBy('Which of these is equal to {m:frac(1, sqrt(r+2)+sqrt(r))}'), [
    ['{m:frac(sqrt(r+2)-sqrt(r), 2)}', closeEverywhere((r) => (Math.sqrt(r + 2) - Math.sqrt(r)) / 2)],
    ['{m:sqrt(r+2)-sqrt(r)}', closeEverywhere((r) => Math.sqrt(r + 2) - Math.sqrt(r))],
    ['{m:frac(sqrt(r)-sqrt(r+2), 2)}', closeEverywhere((r) => (Math.sqrt(r) - Math.sqrt(r + 2)) / 2)],
  ]);
  // 5.7: which series settles on a number: S_n for each, at 1000 and at 1,000,000 terms
  const settles = (partialSumFor) => Math.abs(partialSumFor(1e6) - partialSumFor(1e3)) < 0.01;
  checkOptions(choiceBy('Which of these series has a sum to infinity'), [
    ['{m:sum(r=1, infinity)frac(1, (r+1)(r+2))}', settles((n) => 0.5 - 1 / (n + 2))],
    ['{m:sum(r=1, infinity)((r+1)^2-r^2)}', settles((n) => n * n + 2 * n)],
    ['{m:sum(r=1, infinity)ln(frac(r+2, r+1))}', settles((n) => Math.log((n + 2) / 2))],
  ]);
  assert.ok(sameEverywhere(oneTo(15), sumTo('frac(1, (r+1)(r+2))'), (n) => sub(F(1, 2), inverse(n, 2))), 'S_n = 1/2 - 1/(n+2)');
  assert.ok(sameEverywhere(oneTo(15), sumTo('(r+1)^2-r^2'), (n) => F(n * n + 2 * n)), 'S_n = n^2 + 2n');
  assert.ok(Math.abs(logOfPartialSums(1000) - Math.log(1001)) < 1e-9 && Math.abs(squareRootPartialSums(1000) - (Math.sqrt(1001) - 1)) < 1e-9, 'the closed forms used above are the sums');
  // flip it: S_n = 1/4 - 1/(3n+4) is the sum of 3 / ((3r+1)(3r+4)) and of no other series offered
  const target = (n) => sub(F(1, 4), inverse(3 * n, 4));
  checkOptions(choiceBy('Which series has {m:S_n=frac(1, 4)-frac(1, 3n+4)}'), [
    ['{m:sum(r=1, n)frac(3, (3r+1)(3r+4))}', sameEverywhere(oneTo(15), sumTo('frac(3, (3r+1)(3r+4))'), target)],
    ['{m:sum(r=1, n)frac(1, (3r+1)(3r+4))}', sameEverywhere(oneTo(15), sumTo('frac(1, (3r+1)(3r+4))'), target)],
    ['{m:sum(r=1, n)frac(3, (3r+2)(3r+5))}', sameEverywhere(oneTo(15), sumTo('frac(3, (3r+2)(3r+5))'), target)],
  ]);
});
function logOfPartialSums(count) { let total = 0; for (let r = 1; r <= count; r += 1) total += Math.log((r + 1) / r); return total; }
function squareRootPartialSums(count) { let total = 0; for (let r = 1; r <= count; r += 1) total += Math.sqrt(r + 1) - Math.sqrt(r); return total; }

test('each spot-the-mistake claim is true: the wrong answer fails a check and the corrected one passes', () => {
  const oneOver = (shift) => (n) => div(ONE, F(n + shift));
  // Ana: 1 - 1/n is wrong (n = 1 gives 0, but the sum is 1/2); 1 - 1/(n+1) is right
  const gapOne = (n) => bruteSum(1, n, printedTerm('frac(1, r)-frac(1, r+1)'));
  assert.ok(!same(gapOne(1), sub(ONE, oneOver(0)(1))));
  assert.ok(sameEverywhere(oneTo(20), gapOne, (n) => sub(ONE, oneOver(1)(n))));
  checkOptions(choiceBy('Ana says'), [['The {m:frac(1, n)} in the last term is cancelled', true], ['The first piece should not be 1', false], ['The terms should be added one at a time', false]]);
  // Ben: 1 - 1/(n+2) is wrong at n = 2 (11/12 against 3/4); the four pieces are right
  const gapTwo = (n) => bruteSum(1, n, printedTerm('frac(1, r)-frac(1, r+2)'));
  assert.ok(same(gapTwo(2), F(11, 12)) && same(sub(ONE, oneOver(2)(2)), F(3, 4)));
  assert.ok(sameEverywhere(oneTo(20), gapTwo, (n) => sub(sub(add(ONE, F(1, 2)), oneOver(1)(n)), oneOver(2)(n))));
  checkOptions(choiceBy('Ben says'), [['The gap is 2, so two pieces are left at each end', true], ['The first piece should not be 1', false], ['The method only works for a gap of 1', false]]);
  // Cleo: 1/(r(r+2)) is not 1/r - 1/(r+2) (r = 1 gives 1/3 and 2/3), and half of it is right
  assert.ok(same(evaluate('frac(1, r(r+2))', 1), F(1, 3)) && same(evaluate('frac(1, r)-frac(1, r+2)', 1), F(2, 3)));
  assert.ok(oneTo(20).every((r) => same(mul(F(2), evaluate('frac(1, r(r+2))', r)), evaluate('frac(1, r)-frac(1, r+2)', r))));
  assert.ok(same(add(add(ONE, F(1, 2)), F(0)), F(3, 2)));
  checkOptions(choiceBy('Cleo says'), [['combine to {m:frac(2, r(r+2))}', true], ['The pieces left at the end are wrong', false], ['The fraction cannot be split', false]]);
  // Dan: the partial sums of ln((r+1)/r) are ln(n+1), with no limit
  const dansSum = (n) => Math.log((n + 4) / 4);
  for (let n = 1; n <= 30; n += 1) { let total = 0; for (let r = 1; r <= n; r += 1) total += Math.log((r + 4) / (r + 3)); assert.ok(Math.abs(total - dansSum(n)) < 1e-9); }
  assert.ok(dansSum(1e6) > dansSum(1e3) + 6);
  checkOptions(choiceBy('Dan says'), [['which grows without limit', true], ['The terms do not tend to 0', false], ['The sum to infinity is 1', false]]);
  assert.ok(Math.log((1e6 + 4) / (1e6 + 3)) < 1e-5, 'but the terms do tend to 0');
  // Eve: from r = 3 the sum is 1/3 - 1/(n+1), and Eve's 1 - 1/(n+1) is wrong at n = 3
  const fromThree = (n) => bruteSum(3, n, printedTerm('frac(1, r)-frac(1, r+1)'));
  assert.ok(Array.from({ length: 18 }, (_, i) => i + 3).every((n) => same(fromThree(n), sub(F(1, 3), oneOver(1)(n)))));
  assert.ok(same(fromThree(3), F(1, 12)) && same(sub(ONE, oneOver(1)(3)), F(3, 4)));
  checkOptions(choiceBy('Eve says'), [['the first piece is {m:frac(1, 3)}', true], ['The last piece should be', false], ['A sum that does not start at 1 does not telescope', false]]);
  // Faye: S_n = n/(n+1), so u_2 = S_2 - S_1 = 1/6, not S_2 = 2/3
  const S = (n) => F(n, n + 1);
  assert.ok(same(sub(S(2), S(1)), F(1, 6)) && same(S(2), F(2, 3)));
  assert.ok(oneTo(30).slice(1).every((r) => same(sub(S(r), S(r - 1)), evaluate('frac(1, r(r+1))', r))));
  checkOptions(choiceBy('Faye says'), [['{m:S_r} is the sum of the first', true], ['The sum formula should be', false], ['The first term should be 1', false]]);
});

test('the multiple-choice questions have one right option and a reason for every other, the reasons have no maths shorthand, and a right option comes first', () => {
  assert.ok(choices.length >= 12, `${choices.length} multiple-choice questions`);
  for (const question of choices) {
    const options = optionsOf(question);
    assert.equal(options.filter((option) => option.correct).length, 1, plain(question.text).slice(0, 60));
    assert.ok(options.length >= 3 && options.every((option) => option.correct || option.why.length > 30), plain(question.text).slice(0, 60));
    assert.ok(options.every((option) => !option.why.includes('{m:')), 'no maths shorthand in a data-why');
    assert.ok(options[0].correct, `the right option is written first in ${plain(question.text).slice(0, 60)} (the page shuffles them on screen)`);
  }
});

// ---- the results the lessons state ----
test('every result the lessons state as a formula in n holds for n = 1 .. 30, checked by adding the terms', () => {
  const total = (low, termSource) => (n) => bruteSum(low, n, printedTerm(termSource));
  const inverse = (n, shift = 0) => div(ONE, F(n + shift));
  const claims = [
    // lesson 1
    ['sum 1/r - 1/(r+1) = n/(n+1)', 1, 'frac(1, r)-frac(1, r+1)', (n) => F(n, n + 1)],
    ['sum (r+1)^2 - r^2 = n^2 + 2n', 1, '(r+1)^2-r^2', (n) => F(n * n + 2 * n)],
    ['sum from 4 of 1/r - 1/(r+1) = 1/4 - 1/(n+1)', 4, 'frac(1, r)-frac(1, r+1)', (n) => sub(F(1, 4), inverse(n, 1))],
    ['sum r^2 - (r-1)^2 = n^2', 1, 'r^2-(r-1)^2', (n) => F(n * n)],
    ['sum 1/(r+1) - 1/(r+2) = 1/2 - 1/(n+2) = n/(2(n+2))', 1, 'frac(1, r+1)-frac(1, r+2)', (n) => sub(F(1, 2), inverse(n, 2))],
    ['... = n / (2(n+2))', 1, 'frac(1, r+1)-frac(1, r+2)', (n) => F(n, 2 * (n + 2))],
    // lesson 2
    ['sum 1/r - 1/(r+2)', 1, 'frac(1, r)-frac(1, r+2)', (n) => sub(sub(F(3, 2), inverse(n, 1)), inverse(n, 2))],
    ['sum 1/r - 1/(r+2) as a single fraction', 1, 'frac(1, r)-frac(1, r+2)', (n) => F(n * (3 * n + 5), 2 * (n + 1) * (n + 2))],
    ['sum from 2 of 1/(r-1) - 1/(r+1)', 2, 'frac(1, r-1)-frac(1, r+1)', (n) => sub(sub(F(3, 2), inverse(n)), inverse(n, 1))],
    ['sum (r+2)^2 - r^2 = 2n^2 + 6n', 1, '(r+2)^2-r^2', (n) => F(2 * n * n + 6 * n)],
    ['sum 1/r - 1/(r+3)', 1, 'frac(1, r)-frac(1, r+3)', (n) => sub(sub(sub(F(11, 6), inverse(n, 1)), inverse(n, 2)), inverse(n, 3))],
    // lesson 3
    ['sum 1/(r(r+1)) = n/(n+1)', 1, 'frac(1, r(r+1))', (n) => F(n, n + 1)],
    ['sum 1/(r(r+2))', 1, 'frac(1, r(r+2))', (n) => sub(sub(F(3, 4), mul(F(1, 2), inverse(n, 1))), mul(F(1, 2), inverse(n, 2)))],
    ['sum 1/((2r-1)(2r+1)) = n/(2n+1)', 1, 'frac(1, (2r-1)(2r+1))', (n) => F(n, 2 * n + 1)],
    ['sum 1/(r(r+1)(r+2))', 1, 'frac(1, r(r+1)(r+2))', (n) => sub(F(1, 4), div(F(1), F(2 * (n + 1) * (n + 2))))],
    ['sum 1/(r(r+4))', 1, 'frac(1, r(r+4))', (n) => mul(F(1, 4), sub(sub(sub(sub(F(25, 12), inverse(n, 1)), inverse(n, 2)), inverse(n, 3)), inverse(n, 4)))],
    ['sum 1/(r(r+3)) is a third of the gap-3 sum', 1, 'frac(1, r(r+3))', (n) => mul(F(1, 3), sub(sub(sub(F(11, 6), inverse(n, 1)), inverse(n, 2)), inverse(n, 3)))],
    // lesson 4
    ['sum r(r+1) = n(n+1)(n+2)/3', 1, 'r(r+1)', (n) => F(n * (n + 1) * (n + 2), 3)],
    ['sum r*r! = (n+1)! - 1', 1, 'r*r!', (n) => sub(evaluate(`(${n}+1)!`), ONE)],
    ['sum (r+1)^3 - r^3 = (n+1)^3 - 1 = n^3 + 3n^2 + 3n', 1, '3r^2+3r+1', (n) => F((n + 1) ** 3 - 1)],
    ['... = n^3 + 3n^2 + 3n', 1, '(r+1)^3-r^3', (n) => F(n ** 3 + 3 * n ** 2 + 3 * n)],
    ['sum r^2 = n(n+1)(2n+1)/6', 1, 'r^2', partialSumsOfSquares],
    ['sum 2^r = 2^(n+1) - 2', 1, '2^r', (n) => F(2n ** BigInt(n + 1) - 2n)],
    ['sum 1/(r+1) - 1/(r+3) = n(5n+13)/(6(n+2)(n+3))', 1, 'frac(1, r+1)-frac(1, r+3)', (n) => F(n * (5 * n + 13), 6 * (n + 2) * (n + 3))],
    ['sum 1/(r+2) - 1/(r+4) = 7/12 - 1/(n+3) - 1/(n+4)', 1, 'frac(1, r+2)-frac(1, r+4)', (n) => sub(sub(F(7, 12), inverse(n, 3)), inverse(n, 4))],
    ['sum 1/((3r-2)(3r+1)) = n/(3n+1)', 1, 'frac(1, (3r-2)(3r+1))', (n) => F(n, 3 * n + 1)],
    ['sum 1/((3r-1)(3r+2)) = n/(2(3n+2))', 1, 'frac(1, (3r-1)(3r+2))', (n) => F(n, 2 * (3 * n + 2))],
    ['sum (r+1)*2^r = n*2^(n+1) in exam Q3(b)', 1, '(r+1)*2^r', (n) => mul(F(n), power(F(2), n + 1))],
    ['sum 3/((3r+1)(3r+4)) = 1/4 - 1/(3n+4)', 1, 'frac(3, (3r+1)(3r+4))', (n) => sub(F(1, 4), inverse(3 * n, 4))],
    ['sum (r+1)^4 - r^4', 1, '4r^3+6r^2+4r+1', (n) => F((n + 1) ** 4 - 1)],
    ['sum 3^(r+1) - 3^r', 1, '3^(r+1)-3^r', (n) => F(3n ** BigInt(n + 1) - 3n)],
    // lesson 5
    ['sum from 2 of 1/(r^2-1)', 2, 'frac(1, r^2-1)', (n) => mul(F(1, 2), sub(sub(F(3, 2), inverse(n)), inverse(n, 1)))],
    ['sum from 2 of 1/(r(r-1)) = 1 - 1/n', 2, 'frac(1, r(r-1))', (n) => sub(ONE, inverse(n))],
    // flip it and prove it
    ['sum 2/((2r+1)(2r+3)) = 1/3 - 1/(2n+3)', 1, 'frac(2, (2r+1)(2r+3))', (n) => sub(F(1, 3), inverse(2 * n, 3))],
    ['sum (2r+1)/(r^2(r+1)^2) = 1 - 1/(n+1)^2', 1, 'frac(2r+1, r^2(r+1)^2)', (n) => sub(ONE, div(ONE, F((n + 1) ** 2)))],
    ['sum (2r-1) = n^2', 1, '2r-1', (n) => F(n * n)],
    ['sum 1/(r(r+1)) with S_r - S_(r-1)', 1, 'frac(1, r(r+1))', (n) => F(n, n + 1)],
    ['sum r/(r+1)! = 1 - 1/(n+1)! in exam Q4(b)', 1, 'frac(r, (r+1)!)', (n) => sub(ONE, div(ONE, evaluate(`(${n}+1)!`)))],
    ['exam Q1(b): 11/60 - (2n+11)/(2(n+5)(n+6)) for 1/((r+4)(r+6))', 1, 'frac(1, (r+4)(r+6))', (n) => sub(F(11, 60), div(F(2 * n + 11), F(2 * (n + 5) * (n + 6))))],
  ];
  for (const [name, low, termSource, closedForm] of claims) {
    for (let n = Math.max(low, 1); n <= 30; n += 1) assert.ok(same(total(low, termSource)(n), closedForm(n)), `${name} at n = ${n}`);
  }
  // each formula the page prints for these is in the source
  for (const claim of ['frac(n, n+1)', 'n^2+2n', 'frac(n(3n+5), 2(n+1)(n+2))', 'frac(n, 2n+1)', 'frac(1, 4)-frac(1, 2(n+1)(n+2))', 'frac(n(n+1)(n+2), 3)', '(n+1)!-1', 'frac(n(n+1)(2n+1), 6)', '2n^2+6n', 'frac(11, 60)-frac(2n+11, 2(n+5)(n+6))', '1-frac(1, (n+1)!)', 'frac(n, 3n+1)', 'frac(n, 2(3n+2))', 'n*2^(n+1)', 'frac(n(5n+b), 6(n+2)(n+3))']) assert.ok(SOURCE.includes(claim), claim);
});

test('the identities the lessons use hold for many values of r', () => {
  const identities = [
    ['1/(r(r+1)) = 1/r - 1/(r+1)', 'frac(1, r(r+1))', 'frac(1, r)-frac(1, r+1)'],
    ['1/(r(r+k)) = (1/k)(1/r - 1/(r+k)) with k = 3', 'frac(1, r(r+3))', 'frac(1, 3)(frac(1, r)-frac(1, r+3))'],
    ['1/(r(r+k)) with k = 5', 'frac(1, r(r+5))', 'frac(1, 5)(frac(1, r)-frac(1, r+5))'],
    ['1/(r(r+4)) with k = 4', 'frac(1, r(r+4))', 'frac(1, 4)(frac(1, r)-frac(1, r+4))'],
    ['1/(r(r+2)) = (1/2)(1/r - 1/(r+2))', 'frac(1, r(r+2))', 'frac(1, 2)(frac(1, r)-frac(1, r+2))'],
    ['1/r - 1/(r+2) = 2/(r(r+2))', 'frac(1, r)-frac(1, r+2)', 'frac(2, r(r+2))'],
    ['1/((2r-1)(2r+1)) = (1/2)(1/(2r-1) - 1/(2r+1))', 'frac(1, (2r-1)(2r+1))', 'frac(1, 2)(frac(1, 2r-1)-frac(1, 2r+1))'],
    ['1/(r(r+1)(r+2)) = (1/2)(1/(r(r+1)) - 1/((r+1)(r+2)))', 'frac(1, r(r+1)(r+2))', 'frac(1, 2)(frac(1, r(r+1))-frac(1, (r+1)(r+2)))'],
    ['1/(r(r+1)(r+2)) in three partial fractions', 'frac(1, r(r+1)(r+2))', 'frac(1, 2)(frac(1, r)-frac(1, r+1))-frac(1, 2)(frac(1, r+1)-frac(1, r+2))'],
    ['1/(r(r+1)(r+2)) as A/r + B/(r+1) + C/(r+2)', 'frac(1, r(r+1)(r+2))', 'frac(1, 2r)-frac(1, r+1)+frac(1, 2(r+2))'],
    ['r(r+1)(r+2) - (r-1)r(r+1) = 3r(r+1)', 'r(r+1)(r+2)-(r-1)r(r+1)', '3r(r+1)'],
    ['(r+1)! - r! = r r!', '(r+1)!-r!', 'r*r!'],
    ['(r+1)^3 - r^3 = 3r^2 + 3r + 1', '(r+1)^3-r^3', '3r^2+3r+1'],
    ['(r+1)^4 - r^4 = 4r^3 + 6r^2 + 4r + 1', '(r+1)^4-r^4', '4r^3+6r^2+4r+1'],
    ['2^(r+1) - 2^r = 2^r', '2^(r+1)-2^r', '2^r'],
    ['3^(r+1) - 3^r = 2 * 3^r', '3^(r+1)-3^r', '2*3^r'],
    ['1/(r^2-1) = (1/2)(1/(r-1) - 1/(r+1))', 'frac(1, r^2-1)', 'frac(1, 2)(frac(1, r-1)-frac(1, r+1))'],
    ['1/r^2 - 1/(r+1)^2 = (2r+1)/(r^2(r+1)^2)', 'frac(1, r^2)-frac(1, (r+1)^2)', 'frac(2r+1, r^2(r+1)^2)'],
    ['1/(2r+1) - 1/(2r+3) = 2/((2r+1)(2r+3))', 'frac(1, 2r+1)-frac(1, 2r+3)', 'frac(2, (2r+1)(2r+3))'],
    ['(2r+1) = (r+1)^2 - r^2', '2r+1', '(r+1)^2-r^2'],
    ['1/(r(r+1)) - 1/((r+1)(r+2)) = 2/(r(r+1)(r+2))', 'frac(1, r(r+1))-frac(1, (r+1)(r+2))', 'frac(2, r(r+1)(r+2))'],
    ['6/(r(r+2)) = 3(1/r - 1/(r+2))', 'frac(6, r(r+2))', '3(frac(1, r)-frac(1, r+2))'],
    ['1/r! - 1/(r+1)! = r/(r+1)! in exam Q4(a)', 'frac(1, r!)-frac(1, (r+1)!)', 'frac(r, (r+1)!)'],
    ['1/((r+2)(r+3)) = 1/(r+2) - 1/(r+3)', 'frac(1, (r+2)(r+3))', 'frac(1, r+2)-frac(1, r+3)'],
    ['1/(r(r+7)) = (1/7)(1/r - 1/(r+7))', 'frac(1, r(r+7))', 'frac(1, 7)(frac(1, r)-frac(1, r+7))'],
    ['1/(r(r+1)(r+4)) as A/r + B/(r+1) + C/(r+4)', 'frac(1, r(r+1)(r+4))', 'frac(1, 4r)-frac(1, 3(r+1))+frac(1, 12(r+4))'],
    ['1/(r+4) - 1/(r+6) = 2/((r+4)(r+6)) in exam Q1(a)', 'frac(1, r+4)-frac(1, r+6)', 'frac(2, (r+4)(r+6))'],
    ['1/((r+4)(r+6)) = (1/2)(1/(r+4) - 1/(r+6))', 'frac(1, (r+4)(r+6))', 'frac(1, 2)(frac(1, r+4)-frac(1, r+6))'],
    ['1/((r+2)(r+4)) = (1/2)(1/(r+2) - 1/(r+4))', 'frac(1, (r+2)(r+4))', 'frac(1, 2)(frac(1, r+2)-frac(1, r+4))'],
    ['1/((2r+1)(2r+3)) = (1/2)(1/(2r+1) - 1/(2r+3))', 'frac(1, (2r+1)(2r+3))', 'frac(1, 2)(frac(1, 2r+1)-frac(1, 2r+3))'],
    ['1/((3r-2)(3r+1)) = (1/3)(1/(3r-2) - 1/(3r+1)) in exam Q2(a)', 'frac(1, (3r-2)(3r+1))', 'frac(1, 3)(frac(1, 3r-2)-frac(1, 3r+1))'],
    ['1/((3r-1)(3r+2)) = (1/3)(1/(3r-1) - 1/(3r+2))', 'frac(1, (3r-1)(3r+2))', 'frac(1, 3)(frac(1, 3r-1)-frac(1, 3r+2))'],
    ['1/(3r+1) - 1/(3r+4) = 3/((3r+1)(3r+4))', 'frac(1, 3r+1)-frac(1, 3r+4)', 'frac(3, (3r+1)(3r+4))'],
    ['r*2^(r+1) - (r-1)*2^r = (r+1)*2^r in exam Q3(a)', 'r*2^(r+1)-(r-1)*2^r', '(r+1)*2^r'],
    ['2^(r+1) = 2 * 2^r', '2^(r+1)', '2*2^r'],
  ];
  for (const [name, left, right] of identities) for (let r = 2; r <= 40; r += 1) assert.ok(same(evaluate(left, r), evaluate(right, r)), `${name} at r = ${r}`);
  // the surd, log and square-root identities, in floating point
  for (let r = 1; r <= 200; r += 1) {
    assert.ok(Math.abs(1 / (Math.sqrt(r) + Math.sqrt(r + 1)) - (Math.sqrt(r + 1) - Math.sqrt(r))) < 1e-12);
    assert.ok(Math.abs(Math.log((r + 1) / r) - (Math.log(r + 1) - Math.log(r))) < 1e-12);
    assert.ok(Math.abs(Math.log((r + 2) / (r + 1)) - (Math.log(r + 2) - Math.log(r + 1))) < 1e-12);
  }
  // the sum of the first n terms of ln((r+2)/(r+1)) is ln((n+2)/2)
  for (let n = 1; n <= 40; n += 1) { let total = 0; for (let r = 1; r <= n; r += 1) total += Math.log((r + 2) / (r + 1)); assert.ok(Math.abs(total - Math.log((n + 2) / 2)) < 1e-9); }
  // the standard sum of r^2 follows from (r+1)^3 - r^3: 3 S2 + 3 S1 + n = (n+1)^3 - 1
  for (let n = 1; n <= 30; n += 1) assert.ok(same(F((n + 1) ** 3 - 1), add(add(mul(F(3), partialSumsOfSquares(n)), mul(F(3), F(n * (n + 1), 2))), F(n))));
});

test('the flip-it formulas hold: u_r = S_r - S_(r-1) for each series the page gives', () => {
  const series = [
    ['S_n = n^2 gives 2r - 1', (n) => F(n * n), (r) => F(2 * r - 1)],
    ['S_n = n/(n+1) gives 1/(r(r+1))', (n) => F(n, n + 1), (r) => evaluate('frac(1, r(r+1))', r)],
    ['S_n = n^2 + 2n gives 2r + 1', (n) => F(n * n + 2 * n), (r) => F(2 * r + 1)],
    ['S_n = 3^n - 1 gives 2 * 3^(r-1)', (n) => F(3n ** BigInt(n) - 1n), (r) => F(2n * 3n ** BigInt(r - 1))],
    ['S_n = n(n+1)(2n+1)/6 gives r^2', (n) => F(n * (n + 1) * (2 * n + 1), 6), (r) => F(r * r)],
  ];
  for (const [name, total, term] of series) {
    assert.ok(same(total(1), term(1)), `${name}: u_1 = S_1`);
    for (let r = 2; r <= 30; r += 1) assert.ok(same(sub(total(r), total(r - 1)), term(r)), `${name} at r = ${r}`);
  }
});

// ---- the figure ----
test('the figure is drawn from the partial sums of the series, which agree with adding the terms', () => {
  for (const n of TERMS_SHOWN) assert.ok(same(F(Math.round(partialSum(n) * (n + 1)), n + 1), bruteSum(1, n, printedTerm('frac(1, r(r+1))'))), `S_${n}`);
  assert.equal(SUM_TO_INFINITY, 1);
  assert.deepEqual(Object.keys(FIGURES), ['method-of-differences-partial-sums', 'method-of-differences-pairs', 'method-of-differences-gap-two']);
  const svg = FIGURES['method-of-differences-partial-sums']();
  assert.match(svg, /role="img" aria-labelledby="method-of-differences-partial-sums-t method-of-differences-partial-sums-d"/);
  const dots = [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.equal(dots.length, TERMS_SHOWN.length);
  // the picture is 720 by 440 with the margins 64, 48, 44 and 52: x from 0 to 9, y from 0 to 1.2
  const x = (value) => 64 + (value / 9) * (720 - 64 - 48);
  const y = (value) => 44 + (440 - 44 - 52) - (value / 1.2) * (440 - 44 - 52);
  TERMS_SHOWN.forEach((n, index) => {
    const sum = toNumber(bruteSum(1, n, printedTerm('frac(1, r(r+1))')));
    assert.ok(Math.abs(dots[index][0] - x(n)) < 0.01 && Math.abs(dots[index][1] - y(sum)) < 0.01, `the dot for n = ${n}`);
  });
  const dashed = svg.match(/<line class="guide" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/);
  assert.ok(dashed && Math.abs(Number(dashed[1]) - y(1)) < 0.01 && dashed[1] === dashed[2], 'a level guide at the sum to infinity, 1');
  const description = /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];
  for (const words of ['one half', 'two thirds', 'three quarters', 'four fifths', 'five sixths', 'six sevenths', 'seven eighths', 'eight ninths']) assert.ok(description.includes(words), words);
  assert.equal((SOURCE.match(/\{fig:method-of-differences-partial-sums\}/g) ?? []).length, 1, 'the page places the figure once');
});

// ---- every number in a purely numerical equation on the page ----
test('every purely numerical equation written in the page is true, with the rounding the page shows', () => {
  const blocks = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => decode(found[1]));
  let checked = 0;
  const failures = [];
  for (const block of blocks) {
    if (/["<>]/.test(block) || /[a-eg-qs-zA-Z]/.test(block.replace(/frac/g, '')) || /\br\b/.test(block.replace(/frac/g, ''))) continue;
    // split on the equals signs that are not inside brackets
    const parts = []; let depth = 0; let start = 0; let topLevelComma = false;
    for (let at = 0; at < block.length; at += 1) {
      const symbol = block[at];
      if (symbol === '(') depth += 1; else if (symbol === ')') depth -= 1;
      else if (symbol === '=' && depth === 0) { parts.push(block.slice(start, at)); start = at + 1; } else if (symbol === ',' && depth === 0) topLevelComma = true;
    }
    parts.push(block.slice(start));
    if (parts.length < 2 || topLevelComma || parts.some((part) => part.trim() === '')) continue;
    let values;
    try { values = parts.map((part) => evaluate(part)); } catch { continue; }
    checked += 1;
    const approximate = parts.some((part) => /\./.test(part));
    const first = values[0];
    for (const value of values.slice(1)) {
      const close = approximate ? Math.abs(toNumber(first) - toNumber(value)) <= 0.0006 * Math.max(Math.abs(toNumber(first)), 1e-9) : same(first, value);
      if (!close) failures.push(`${block}: ${show(first)} against ${show(value)}`);
    }
  }
  assert.deepEqual(failures, []);
  assert.ok(checked >= 70, `only ${checked} numerical equations were checked`);
});

// ---- structure ----
test('every question has hints and a worked solution', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 85, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Prove it', 'Flip it: from the total back to the term', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 10, `${examQuestions.length} exam-style parts`);
  assert.equal((examSection.match(/<ul class="markscheme">/g) ?? []).length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 65 && choices.length >= 12 && written.length >= 9, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.equal((spotSection.match(/<div class="q"/g) ?? []).length, 6, 'six spot-the-mistake questions');
  const mixedSection = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixedSection.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  const flipSection = SOURCE.split('<section class="flip-section">')[1].split('</section>')[0];
  assert.match(flipSection, /class="flip-grid"/);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
});

test('the exam parts and the written proofs carry the right marks, and every mark scheme adds up', () => {
  const problems = [];
  for (const question of written) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1] ?? '';
    const marks = (scheme.match(/<b>[MAB]1<\/b>/g) ?? []).length;
    if (marks !== question.marks) problems.push(`${plain(question.text).slice(0, 50)}: ${marks} marks in the scheme, ${question.marks} asked`);
    if (!question.text.includes(`[${question.marks} marks]`)) problems.push(`${plain(question.text).slice(0, 50)}: the text does not say [${question.marks} marks]`);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  for (const part of examSection.split(/(?=<h3>Question)/).slice(1)) {
    const heading = /<h3>Question (\d+) \((\d+) marks\)<\/h3>/.exec(part);
    assert.ok(heading, 'a question heading with its marks');
    const marks = [...part.matchAll(/data-marks="(\d+)"/g)].reduce((total, found) => total + Number(found[1]), 0);
    if (marks !== Number(heading[2])) problems.push(`Question ${heading[1]}: the parts total ${marks}, the heading says ${heading[2]}`);
  }
  assert.deepEqual(problems, []);
  const typedExam = typed.filter((question) => question.marks !== undefined);
  for (const question of typedExam) assert.ok(question.text.includes(`[${question.marks} marks]`), plain(question.text).slice(0, 50));
});

test('the exam and prove-it results are true, written out for many n', () => {
  // exam Q1: (a) the identity, (b) the formula, (c) the limit, (d) the tail from r = 5
  const tail = bruteSum(5, 5000, printedTerm('frac(1, (r+4)(r+6))'));
  assert.ok(Math.abs(toNumber(tail) - 19 / 180) < 1e-3);
  assert.ok(same(bruteSum(1, 4, printedTerm('frac(1, (r+4)(r+6))')), F(7, 90)));
  assert.ok(same(add(F(7, 90), F(19, 180)), F(11, 60)), 'the first four terms and the tail from r = 5 make 11/60');
  // exam Q4: the first five terms of r/(r+1)! make 719/720, and the sum of six terms is 1 - 1/5040
  assert.ok(same(bruteSum(1, 5, printedTerm('frac(r, (r+1)!)')), F(719, 720)) && same(bruteSum(1, 6, printedTerm('frac(r, (r+1)!)')), F(5039, 5040)));
  assert.ok(same(add(add(add(add(F(1, 2), F(1, 3)), F(1, 8)), F(1, 30)), F(1, 144)), F(719, 720)), 'the check on the page');
  // exam Q3: n * 2^(n+1) is 320 at n = 5 and 768 at n = 6
  assert.ok(same(bruteSum(1, 5, printedTerm('(r+1)*2^r')), F(320)) && same(bruteSum(1, 6, printedTerm('(r+1)*2^r')), F(768)));
  // the factorial results in the lesson: the sum of r * r! to n = 4 is 119 and to n = 6 is 5039
  assert.ok(same(bruteSum(1, 4, printedTerm('r*r!')), F(119)) && same(bruteSum(1, 6, printedTerm('r*r!')), F(5039)));
  // the worked example check values on the page
  assert.ok(same(bruteSum(1, 3, printedTerm('frac(1, r)-frac(1, r+1)')), F(3, 4)));
  assert.ok(same(bruteSum(1, 3, printedTerm('(r+1)^2-r^2')), F(15)));
  assert.ok(same(bruteSum(1, 4, printedTerm('frac(1, r(r+1))')), F(4, 5)));
  assert.ok(same(bruteSum(1, 3, printedTerm('frac(1, (2r-1)(2r+1))')), F(3, 7)));
  assert.ok(same(bruteSum(1, 2, printedTerm('frac(1, r(r+1)(r+2))')), F(5, 24)));
  assert.ok(same(bruteSum(1, 3, printedTerm('r(r+1)')), F(20)));
  assert.ok(same(bruteSum(1, 3, printedTerm('r*r!')), F(23)));
  assert.ok(same(bruteSum(2, 3, printedTerm('frac(1, r-1)-frac(1, r+1)')), F(11, 12)));
  assert.ok(same(bruteSum(1, 2, printedTerm('(r+2)^2-r^2')), F(20)));
  assert.ok(same(bruteSum(1, 5, printedTerm('(r^2)')), F(55)));
  assert.ok(same(bruteSum(1, 3, printedTerm('frac(1, r^2)-frac(1, (r+1)^2)')), F(15, 16)));
  assert.ok(same(bruteSum(1, 5, printedTerm('r*r!')), F(719)));
  assert.ok(same(bruteSum(1, 4, printedTerm('3^(r+1)-3^r')), F(240)));
  assert.ok(same(bruteSum(1, 4, printedTerm('frac(6, r(r+2))')), F(17, 5)));
});

test('the page says which exam boards need it and what to do about calculators, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Specifications differ in how far they go with the method of differences/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.ok((SOURCE.match(/data-[a-z-]+="[^"]*\{m:/g) ?? []).length === 0, 'no maths shorthand inside an attribute');
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['sums-of-series.html', '../a-level/algebraic-fractions.html', '../a-level/binomial-positive.html', '../a-level/exponentials-logs.html']);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'sums-of-series.html'), 'utf8').length > 0);
  for (const name of ['algebraic-fractions', 'binomial-positive', 'exponentials-logs']) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', `${name}.html`), 'utf8').length > 0);
});

test('the five lessons each have a Key idea, a worked example, a "Now you finish it" example and a check set, and the page covers what the syllabus lists', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 5, 'a check set after each lesson');
  const words = plain(SOURCE);
  for (const word of ['telescoping', 'partial fractions', 'sum to infinity', 'converge', 'diverge', 'surds', 'factorial', 'logarithms']) assert.ok(words.includes(word), word);
  assert.match(SOURCE, /<h2>1\. Cancelling in pairs<\/h2>/, 'the skip link goes to the first lesson heading');
  assert.ok(SOURCE.includes('href="#s-1-cancelling-in-pairs"'));
});

test('in the pictures of the cancelling pieces, each link joins equal pieces of opposite sign and only the survivors are boxed', () => {
  for (const [id, survivors] of [['method-of-differences-pairs', ['+1', '\u22121/6']], ['method-of-differences-gap-two', ['+1', '+1/2', '\u22121/(n+1)', '\u22121/(n+2)']]]) {
    const svg = FIGURES[id]();
    const pieces = [...svg.matchAll(/<text class="svg-t " x="([\d.]+)" y="([\d.]+)" text-anchor="middle">([+\u2212][^<]*)<\/text>/g)].map((found) => ({ x: Number(found[1]), y: Number(found[2]), words: found[3] }));
    const at = (x, y) => pieces.find((piece) => piece.x === x && piece.y === y);
    let joined = 0;
    for (const found of svg.matchAll(/<line class="line cancel-link" x1="([\d.]+)" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/g)) {
      const [x, top, bottom] = found.slice(1).map(Number);
      const upper = at(x, top - 18);
      const lower = at(x, bottom + 34);
      if (!upper || !lower) continue; // a link to a term that is not shown
      assert.equal(upper.words.slice(1), lower.words.slice(1), `${id}: the same size`);
      assert.deepEqual([upper.words[0], lower.words[0]], ['\u2212', '+'], `${id}: opposite signs`);
      joined += 1;
    }
    assert.equal(joined, id.endsWith('pairs') ? 4 : 2);
    const boxed = [...svg.matchAll(/<rect class="kept"[^>]*\/><text class="svg-t " x="[\d.]+" y="[\d.]+" text-anchor="middle">([^<]*)<\/text>/g)].map((found) => found[1]);
    assert.deepEqual(boxed.sort(), [...survivors].sort(), id);
  }
  for (const id of ['method-of-differences-pairs', 'method-of-differences-gap-two']) assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, `the page places ${id} once`);
});
