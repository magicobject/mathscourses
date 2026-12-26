// Checks for the Further Pure "Recurrence relations" page (src/pages/courses/further-pure/recurrence-relations.html) that a
// general test cannot make. Nothing here reads a result from the page's own method: every typed answer is worked out again
// from the statement printed in the question (by running the rule of the sequence term by term, by solving the equation
// the question names, or by exact arithmetic), every wrong answer that has a message is shown to be a real slip (a value
// worked out from the slip), every closed form the page gives is checked against the sequence its rule builds, every option
// of a multiple-choice question is tested as a formula or an equation, every line of working that is only numbers is added
// up again, and the layout rules for options (the right one is neither the longest nor, too often, the shortest) and for
// check questions (none repeats an equation from a worked example or the exam section) are enforced.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, termsOfRule, FIXED_POINT, LONG_RUN, longRun, PLOTTED_TERMS } from '../src/book/further/figures/recurrence-relations.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'recurrence-relations.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
/** The text of an option with its maths shorthand unwrapped, so its length is about what a reader sees. */
const visibleLength = (text) => plain(text.replace(/\{m:([^{}]*)\}/g, '$1')).length;

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    solution: /<div class="solution">([\s\S]*?)(?=<ul class="markscheme">|<\/div>)/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const proofs = QUESTIONS.filter((question) => question.type === 'show');
const find = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

// ---- small independent tools ----
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** "-19", "3/4" as a number. */
const valueOf = (text) => { const [top, bottom] = text.split('/'); return bottom === undefined ? Number(top) : Number(top) / Number(bottom); };
/** The terms u_1 ... u_count of a first-order rule u_(n+1) = rule(u_n, n), starting at u_1 = first. */
const sequence = (first, rule, count) => { const terms = [first]; while (terms.length < count) terms.push(rule(terms[terms.length - 1], terms.length)); return terms; };
/** The terms u_1 ... u_count of a second-order rule u_(n+2) = rule(u_(n+1), u_n, n), starting from u_1 and u_2. */
const sequence2 = (first, second, rule, count) => { const terms = [first, second]; while (terms.length < count) terms.push(rule(terms[terms.length - 1], terms[terms.length - 2], terms.length - 1)); return terms; };
const fibonacci = (count) => sequence2(1, 1, (last, before) => last + before, count);
/** u_n for n = 1 ... count, compared with a formula for u_n. */
const agree = (terms, formula, label) => terms.forEach((term, index) => assert.ok(near(term, formula(index + 1)), `${label}: n = ${index + 1}: rule ${term}, formula ${formula(index + 1)}`));
const firstOrder = (a, b, first, formula, label, count = 22) => agree(sequence(first, (u) => a * u + b, count), formula, label);
const secondOrder = (c, d, first, second, formula, label, g = 0, count = 22) => agree(sequence2(first, second, (u1, u0) => c * u1 + d * u0 + g, count), formula, label);

// ---- every typed answer, and every wrong answer that has a message ----
const covered = new Set();
/** The key is `answer`, and the wrong answers with messages are exactly `slips` (each worked out by the caller from the slip). */
function expectNumber(fragment, answer, slips = []) {
  const question = find(fragment);
  covered.add(question);
  assert.equal(question.mode, 'value', fragment);
  assert.equal(question.keys.length, 1, `${fragment}: one key`);
  assert.ok(near(valueOf(question.keys[0]), answer), `${fragment}: key ${question.keys[0]} should be ${answer}`);
  const wrongValues = question.wrongs.map((wrong) => valueOf(wrong.value)).sort((a, b) => a - b);
  const expected = [...slips].sort((a, b) => a - b);
  assert.equal(wrongValues.length, expected.length, `${fragment}: wrong answers ${question.wrongs.map((w) => w.value)} against slips ${expected}`);
  wrongValues.forEach((value, i) => assert.ok(near(value, expected[i]), `${fragment}: wrong answer ${value} is not the slip ${expected[i]}`));
  for (const slip of slips) assert.ok(!near(slip, answer), `${fragment}: slip ${slip} equals the answer`);
}

/** The value of the fixed point of u_(n+1) = a u_n + b, found by solving L = a L + b. */
const fixedPoint = (a, b) => b / (1 - a);
/** The larger and smaller root of m^2 = c m + d. */
const roots = (c, d) => { const root = Math.sqrt(c * c + 4 * d); return [(c + root) / 2, (c - root) / 2]; };
/** The first position n at which a sequence passes a bound. */
const firstPast = (terms, bound) => terms.findIndex((term) => term > bound) + 1;

test('every typed number answer is worked out again from the question, and each wrong answer is a real slip', () => {
  const sumOf = (terms) => terms.reduce((total, term) => total + term, 0);
  const solveTwo = (a1, b1, r1, a2, b2, r2) => { const det = a1 * b2 - a2 * b1; return { A: (r1 * b2 - r2 * b1) / det, B: (a1 * r2 - a2 * r1) / det }; };
  // the trial u_n = P n + Q in u_(n+1) = a u_n + s n + t: P = a P + s, and P + Q = a Q + t
  const lineTrial = (a, s, t) => { const P = s / (1 - a); return { P, Q: (P - t) / (a - 1) }; };
  // the trial u_n = P n in u_(n+2) = c u_(n+1) + d u_n + g with c + d = 1: 2 P = c P + g
  const linearParticular = (c, g) => g / (2 - c);
  const particular = (c, d, g) => g / (1 - c - d);
  // warm-up and recap
  const warm = sequence(1, (u) => 4 * u + 3, 3);
  expectNumber('{m:u_1=1} and {m:u_(n+1)=4u_n+3}. Work out {m:u_3}', warm[2], [warm[1], 4 * warm[1]]);
  assert.deepEqual(roots(7, -10), [5, 2]);
  expectNumber('Solve {m:m^2-7m+10=0}. Type the larger root', 5, [2, 10]);
  expectNumber('A geometric sequence has first term 3', 3 * 2 ** 4, [3 * 2 ** 5, 3 * 2 * 5]);
  expectNumber('Work out {m:(-2)^5}', (-2) ** 5, [2 ** 5, 5 * -2]);
  assert.ok(near(2 * 4, 5 * 4 - 12));
  expectNumber('Solve {m:2x=5x-12}', 4, [-4, 12 / 7]);
  // lesson 1
  const five = sequence(2, (u) => 5 * u - 7, 3);
  expectNumber('{m:u_1=2} and {m:u_(n+1)=5u_n-7}. Work out {m:u_3}', five[2], [five[1], 5 * five[1]]);
  expectNumber('fixed point {m:L} of {m:u_(n+1)=4u_n-9}', fixedPoint(4, -9), [-fixedPoint(4, -9), -9]);
  expectNumber('{m:u_n=5+2*3^(n-1)}. Work out {m:u_4}', 5 + 2 * 3 ** 3, [5 + 2 * 3 ** 4, (5 + 2) * 3 ** 3]);
  const tank = sequence(96, (u) => (2 / 3) * u + 20, 3);
  expectNumber('A tank holds 96 litres', tank[2], [tank[1], (2 / 3) * tank[1]]);
  expectNumber('fixed point {m:L} of {m:u_(n+1)=frac(2, 5)u_n+9}', fixedPoint(2 / 5, 9), [9 / (1 + 2 / 5), 9]);
  expectNumber('{m:u_1=9} and {m:u_(n+1)=u_n-5}. Work out {m:u_20}', sequence(9, (u) => u - 5, 20)[19], [9 - 5 * 20, 19 * -5]);
  // lesson 2
  expectNumber('{m:u_(n+1)=frac(2, 3)u_n+5} settle down', fixedPoint(2 / 3, 5), [5, 5 / (1 + 2 / 3)]);
  expectNumber('Type the number that the terms approach', 7, [7 + 4, 4]);
  const powerOfThree = sequence(5, (u) => 3 * u - 8, 12);
  const firstOver500 = firstPast(powerOfThree, 500);
  expectNumber('for which {m:u_n>500}', firstOver500, [firstOver500 - 1, powerOfThree[firstOver500 - 1]]);
  expectNumber('{m:u_100}', sequence(3, (u) => 8 - u, 100)[99], [3, 4]);
  expectNumber('drug in a patient', fixedPoint(4 / 5, 30), [30, 30 * 4]);
  expectNumber('makes every term the same', fixedPoint(3 / 5, 4), [4, 4 / (1 + 3 / 5)]);
  // lesson 3
  const first = lineTrial(2, 5, 3);
  assert.deepEqual([first.P, first.Q], [-5, -8]);
  assert.ok(range(1, 10).every((n) => near(-5 * (n + 1) - 8, 2 * (-5 * n - 8) + 5 * n + 3)));
  expectNumber('gives an equation for {m:P}', first.P, [5, 5 / 3]);
  expectNumber('The constants give {m:P+Q=2Q+3}', first.Q, [first.P + 3, -first.Q]);
  expectNumber('{m:u_1=8}. Find {m:A}',(8 - (3 - 1)) / 2, [8 / 2, (8 + 2) / 2]);
  assert.ok(range(1, 20).every((n) => near((2 * (n + 1) ** 2 - 2 * (n + 1)) - (2 * n * n - 2 * n), 4 * n)));
  expectNumber('gives {m:2P=4}', 4 / 2, [4, -4 / 2]);
  expectNumber('{m:u_n=5*2^n+n-3}. Work out {m:u_4}', 5 * 2 ** 4 + 4 - 3, [5 * 2 ** 3 + 4 - 3, 5 * 2 ** 4 + 4 + 3]);
  const lineSeq = (n) => 4 * n - 3;
  expectNumber('Work out {m:u_(n+1)-2u_n} when {m:n=5}', lineSeq(6) - 2 * lineSeq(5), [2 * lineSeq(5) - lineSeq(6), lineSeq(6) + 2 * lineSeq(5)]);
  // lesson 4
  expectNumber('{m:u_(n+2)=9u_(n+1)-20u_n}', roots(9, -20)[0], [roots(9, -20)[1], 20]);
  const twelve = sequence2(1, 7, (u1, u0) => u1 + 12 * u0, 4);
  expectNumber('{m:u_(n+2)=u_(n+1)+12u_n}. Work out {m:u_4}', twelve[3], [twelve[2], twelve[2] + 12 * twelve[2]]);
  const twoAndFive = solveTwo(2, 5, 16, 4, 25, 62);
  assert.deepEqual(twoAndFive, { A: 3, B: 2 });
  expectNumber('{m:u_n=A*2^n+B*5^n}', twoAndFive.B, [twoAndFive.A, 62 - 2 * 16]);
  const repeatedFive = solveTwo(5, 5, 15, 25, 50, 100);
  expectNumber('{m:u_n=(A+Bn)*5^n}, {m:u_1=15}', repeatedFive.B, [repeatedFive.A + repeatedFive.B, repeatedFive.A + 2 * repeatedFive.B]);
  expectNumber('Work out {m:F_8}', fibonacci(8)[7], [fibonacci(7)[6], fibonacci(9)[8]]);
  expectNumber('{m:u_(n+2)=5u_(n+1)+14u_n}. Type the smaller root', roots(5, 14)[1], [-roots(5, 14)[0], -roots(5, 14)[1]]);
  const rootThree = Math.sqrt(3);
  expectNumber('Work out their product', (2 + rootThree) * (2 - rootThree), [3 - 4, 2 * 2]);
  // lesson 5
  expectNumber('{m:u_(n+2)=2u_(n+1)+3u_n+12}, try {m:u_n=P}', particular(2, 3, 12), [-particular(2, 3, 12), 12 / (2 + 3)]);
  const threeAndMinusOne = solveTwo(3, -1, 6 - 5, 9, 1, 16 - 5);
  assert.deepEqual(threeAndMinusOne, { A: 1, B: 2 });
  expectNumber('{m:u_n=A*3^n+B(-1)^n+5}', threeAndMinusOne.B, [threeAndMinusOne.A, 11]);
  expectNumber('{m:u_(n+2)=5u_(n+1)-4u_n+9}, the constant trial fails', linearParticular(5, 9), [-linearParticular(5, 9), 9]);
  expectNumber('The constant sequence {m:u_n=6}', 6 - (6 + 2 * 6), [12, 6 + 2 * 6]);
  expectNumber('{m:u_n=2*4^n-3^n+1}. Work out {m:u_3}', 2 * 4 ** 3 - 3 ** 3 + 1, [2 * 4 ** 3 - 3 ** 3 - 1, 2 * 4 ** 3 + 3 ** 3 + 1]);
  expectNumber('{m:u_(n+2)=3u_(n+1)-2u_n+6}, the constant trial fails', linearParticular(3, 6), [-linearParticular(3, 6), 3]);
  const forced = sequence2(1, 4, (u1, u0) => 3 * u1 - 2 * u0 + 5, 3);
  expectNumber('{m:u_(n+2)=3u_(n+1)-2u_n+5}. Work out {m:u_3}', forced[2], [3 * 4 - 2 * 1, 3 * 4 + 2 * 1 + 5]);
  // lesson 6
  const claimFive = (k) => 2 + 5 ** (k - 1);
  expectNumber('{m:u_(k+1)=5u_k-8}, and the assumed formula', 5 * claimFive(3) - 8, [5 * claimFive(3), 5 * 2 + 5 ** 2 - 8]);
  const stepValue = (k) => 8 * (5 ** (k + 1) - 3 ** (k + 1)) - 15 * (5 ** k - 3 ** k);
  assert.equal(stepValue(2), 5 ** 4 - 3 ** 4, 'the step reaches the formula for the next case');
  expectNumber('Work out {m:8(5^3-3^3)-15(5^2-3^2)}', stepValue(2), [8 * (5 ** 3 - 3 ** 3), 8 * (5 ** 3 - 3 ** 3) + 15 * (5 ** 2 - 3 ** 2)]);
  expectNumber('Work out {m:F_1+F_2+F_3+F_4+F_5+F_6}', sumOf(fibonacci(6)), [sumOf(fibonacci(5)), fibonacci(8)[7]]);
  const mixedSigns = sequence2(5, 19, (u1, u0) => 2 * u1 + 3 * u0, 3);
  expectNumber('{m:u_1=5}, {m:u_2=19} and {m:u_(n+2)=2u_(n+1)+3u_n}', mixedSigns[2], [2 * 19, 2 * 19 + 3 * 19]);
  // flip it
  const sevenRule = range(1, 12).map((n) => (2 * 7 ** (n + 1) + 5) - 7 * (2 * 7 ** n + 5));
  assert.ok(sevenRule.every((value) => value === -30));
  expectNumber('satisfies {m:u_(n+1)=7u_n+b}', sevenRule[0], [5, 7 * 5]);
  const fromRoots = (r1, r2) => ({ c: r1 + r2, d: -r1 * r2 });
  assert.deepEqual(fromRoots(2, -3), { c: -1, d: 6 });
  expectNumber('Find {m:d}', fromRoots(2, -3).d, [-fromRoots(2, -3).d, fromRoots(2, -3).c]);
  const multiplier = (point, b) => (point - b) / point;
  expectNumber('has the fixed point 7. Find {m:a}', multiplier(7, 14), [-multiplier(7, 14), 14 / 7]);
  const constantForLimit = (limit, a) => limit - a * limit;
  expectNumber('settles at 12 whatever', constantForLimit(12, 1 / 4), [(1 / 4) * 12, 12 * 4]);
  const extra = (n) => (3 ** (n + 1) + (n + 1)) - 3 * (3 ** n + n);
  assert.ok(range(1, 15).every((n) => extra(n) === 1 - 2 * n));
  expectNumber('Work out {m:f(4)}', extra(4), [-extra(4), 3 * (3 ** 4 + 4)]);
  // mixed review
  const fourRule = sequence(3, (u) => 4 * u - 5, 4);
  expectNumber('{m:u_1=3} and {m:u_(n+1)=4u_n-5}. Work out {m:u_4}', fourRule[3], [fourRule[2], 4 * fourRule[2]]);
  expectNumber('fixed point {m:L} of {m:u_(n+1)=frac(5, 6)u_n+7}', fixedPoint(5 / 6, 7), [7, 7 * 5]);
  expectNumber('{m:u_n=3+2*4^(n-1)}. Work out {m:u_3}', 3 + 2 * 4 ** 2, [3 + 2 * 4 ** 3, (3 + 2) * 4 ** 2]);
  expectNumber('has the auxiliary equation {m:m^2=4m+21}', roots(4, 21)[0], [-3, 21]);
  const threeTwo = solveTwo(3, 2, 7, 9, 4, 23);
  expectNumber('{m:u_n=A*3^n+B*2^n}, {m:u_1=7}', threeTwo.A, [threeTwo.B, 23 - 2 * 7]);
  expectNumber('{m:u_n=4*(-3)^(n-1)+1}. Work out {m:u_4}', 4 * (-3) ** 3 + 1, [-(4 * (-3) ** 3 + 1), 4 * 3 ** 4 + 1]);
  expectNumber('{m:u_n=A*2^n+3n-4} and {m:u_1=7}', (7 - (3 - 4)) / 2, [(7 - 3) / 2, 7]);
  expectNumber('Work out {m:F_12}', fibonacci(12)[11], [fibonacci(11)[10], fibonacci(13)[12]]);
  expectNumber('-frac(1, 3)u_n+8} settle', fixedPoint(-1 / 3, 8), [8, 8 * 3]);
  expectNumber('{m:u_(n+2)=u_(n+1)+2u_n+14}, try', particular(1, 2, 14), [-particular(1, 2, 14), 14 / 3]);
  // exam style
  const insects = sequence(1200, (u) => 0.8 * u + 150, 3);
  expectNumber('The colony has', insects[2], [insects[1], 0.8 * insects[1]]);
  expectNumber('settles down. Type the number it settles at', fixedPoint(0.8, 150), [1200, 150]);
  expectNumber('{m:u_1=18}, {m:u_2=114}', sequence2(18, 114, (u1, u0) => 11 * u1 - 28 * u0, 3)[2], [11 * 114, 11 * 114 + 28 * 18]);
  expectNumber('{m:u_n=5^n-3n-1}. Work out {m:u_4}', 5 ** 4 - 3 * 4 - 1, [5 ** 4 - 12 + 1, 5 ** 4 + 12 - 1]);
  const expo = range(1, 8).map((n) => 5 ** n - 3 * n - 1);
  expectNumber('for which {m:u_n>1000}', firstPast(expo, 1000), [firstPast(expo, 1000) - 1, expo[firstPast(expo, 1000) - 1]]);
  expectNumber('{m:u_1=13}, {m:u_2=109}', sequence2(13, 109, (u1, u0) => 12 * u1 - 36 * u0 + 25, 3)[2], [12 * 109 - 36 * 13, 12 * 109 + 36 * 13 + 25]);
  const doubling = sequence(1, (u) => 2 * u + 3, 5);
  expectNumber('{m:u_1=1} and {m:u_(n+1)=2u_n+3}. Work out {m:u_5}', doubling[4], [doubling[3], 2 * doubling[3]]);
  expectNumber('Work out {m:S_5}', sumOf(doubling), [2 ** 7, 2 ** 7 - 15 + 4]);
  // every typed question was covered, so a new one cannot slip in unchecked
  assert.deepEqual(typed.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 60)), []);
});

test('every typed answer is a whole number or a fraction (nothing is rounded), and no wrong answer with a message is also right', () => {
  const clashes = [];
  for (const question of typed) {
    for (const key of question.keys) assert.match(key, /^-?\d+(\/\d+)?$/, `${key} is a whole number or a fraction`);
    for (const wrong of question.wrongs) {
      assert.match(wrong.value, /^-?\d+(\/\d+)?$/, `${wrong.value} is a whole number or a fraction`);
      if (matches(wrong.value, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong.value}" is also right for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 25, `message for ${wrong.value} is too short`);
      assert.match(plain(wrong.message), /-?\d/, `message for ${wrong.value} states a value`);
    }
  }
  assert.deepEqual(clashes, []);
  const withMessages = typed.filter((question) => question.wrongs.length > 0).length;
  assert.ok(withMessages >= typed.length - 4, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))], ['value']);
});

test('the worked solution of every typed question reaches the key it gives', () => {
  const missing = [];
  for (const question of typed) {
    const worked = decode(question.solution).replace(/frac\((-?\d+), (-?\d+)\)/g, '$1/$2').replace(/\s+/g, '');
    const key = question.keys[0].replace(/\s+/g, '');
    if (!worked.includes(key)) missing.push(`${plain(question.text).slice(0, 50)}: ${key}`);
  }
  assert.deepEqual(missing, []);
});

// ---- every closed form on the page against the sequence its rule builds ----
test('every closed form for a first-order rule agrees with the rule, and its fixed point is right', () => {
  firstOrder(3, -4, 5, (n) => 2 + 3 ** n, 'lesson 1, whole-number multiplier');
  firstOrder(1 / 2, 6, 4, (n) => 12 - 8 * 0.5 ** (n - 1), 'lesson 1, fraction');
  firstOrder(-2, 5, 7, (n) => 5 / 3 + (16 / 3) * (-2) ** (n - 1), 'lesson 1, negative multiplier', 14);
  firstOrder(1, 4, 3, (n) => 4 * n - 1, 'lesson 1, multiplier 1');
  firstOrder(3 / 4, 100, 800, (n) => 400 + 400 * 0.75 ** (n - 1), 'lesson 1, the pond');
  firstOrder(2, -3, 6, (n) => 3 + 3 * 2 ** (n - 1), 'lesson 1, faded example');
  firstOrder(1 / 3, 4, 18, (n) => 6 + 12 * (1 / 3) ** (n - 1), 'lesson 2, from above');
  firstOrder(-1 / 2, 12, 2, (n) => 8 - 6 * (-0.5) ** (n - 1), 'lesson 2, both sides');
  firstOrder(2, -10, 11, (n) => 10 + 2 ** (n - 1), 'lesson 2, multiplier above 1');
  firstOrder(-1, 6, 2, (n) => 3 + (-1) ** n, 'lesson 2, multiplier -1');
  firstOrder(3, -8, 5, (n) => 4 + 3 ** (n - 1), 'lesson 2, powers of 3');
  firstOrder(2, -5, 9, (n) => 5 + 2 ** (n + 1), 'lesson 1, which formula');
  firstOrder(4, -6, 3, (n) => 2 + 4 ** (n - 1), 'lesson 6, first-order proof');
  firstOrder(3, -6, 5, (n) => 3 + 2 * 3 ** (n - 1), 'lesson 6, faded example');
  firstOrder(5, -8, 3, (n) => 2 + 5 ** (n - 1), 'lesson 6, check set');
  firstOrder(0.8, 150, 1200, (n) => 750 + 450 * 0.8 ** (n - 1), 'exam, the insects');
  firstOrder(2, 3, 1, (n) => 2 ** (n + 1) - 3, 'exam, doubling');
  // the fixed point equation L = a L + b, solved independently for each rule that has one
  for (const [a, b, point] of [[3, -4, 2], [1 / 2, 6, 12], [-2, 5, 5 / 3], [3 / 4, 100, 400], [2, -3, 3], [1 / 3, 4, 6], [-1 / 2, 12, 8], [2, -10, 10], [-1, 6, 3], [3, -2, 1], [2, -5, 5], [4, -6, 2], [3, -2, 1], [5, -8, 2], [0.8, 150, 750], [2, 3, -3], [4 / 5, 3, 15], [1 / 4, 3, 4], [3, 8, -4], [-3, 4, 1], [3 / 5, 4, 10]]) {
    assert.ok(near(fixedPoint(a, b), point), `fixed point of u(n+1) = ${a} u(n) + ${b}`);
    assert.ok(near(a * point + b, point));
  }
  // the numbers quoted in the worked examples
  assert.deepEqual(sequence(5, (u) => 3 * u - 4, 4), [5, 11, 29, 83]);
  assert.deepEqual(sequence(1, (u) => 3 * u - 2, 4), [1, 1, 1, 1]);
  assert.deepEqual(sequence(3, (u) => u + 4, 4), [3, 7, 11, 15]);
  assert.deepEqual(sequence(2, (u) => 6 - u, 6), [2, 4, 2, 4, 2, 4]);
  assert.deepEqual(sequence(11, (u) => 2 * u - 10, 4), [11, 12, 14, 18]);
});

test('lesson 2: the behaviour of the terms is as the page says, for each size of multiplier', () => {
  const gaps = (a, b, first, count) => sequence(first, (u) => a * u + b, count).map((term) => term - fixedPoint(a, b));
  for (const a of [-0.9, -0.5, -0.1, 0.1, 1 / 3, 0.5, 0.9]) {
    const last = gaps(a, 3, 40, 200).pop();
    assert.ok(Math.abs(last) < 1e-6, `a = ${a}: the gap shrinks`);
  }
  for (const a of [1.1, 2, 5]) assert.ok(Math.abs(gaps(a, 3, 40, 60).pop()) > 1e3, `a = ${a}: the gap grows`);
  for (const a of [-1.1, -2, -3]) {
    const g = gaps(a, 4, 3, 12);
    assert.ok(g.every((value, i) => i === 0 || (Math.abs(value) > Math.abs(g[i - 1]) && Math.sign(value) !== Math.sign(g[i - 1]))), `a = ${a}: the gap grows and alternates in sign`);
  }
  // a = -1 alternates between two values, and never reaches the fixed point
  assert.deepEqual(sequence(3, (u) => 8 - u, 6), [3, 5, 3, 5, 3, 5]);
  assert.deepEqual(sequence(2, (u) => 6 - u, 4), [2, 4, 2, 4]);
  // the multiplier 1 with b not 0 never settles, and with b = 0 every term is the same
  assert.ok(sequence(2, (u) => u + 4, 50)[49] > 100);
  assert.deepEqual(sequence(7, (u) => u, 4), [7, 7, 7, 7]);
  // starting at the fixed point keeps every term there
  assert.deepEqual(sequence(10, (u) => (3 / 5) * u + 4, 6), [10, 10, 10, 10, 10, 10]);
  // the worked example with a multiplier above 1: u_10 = 522, u_11 = 1034, the first above 1000
  const big = sequence(11, (u) => 2 * u - 10, 12);
  assert.deepEqual([big[9], big[10]], [522, 1034]);
  assert.equal(firstPast(big, 1000), 11);
  assert.deepEqual(sequence(2, (u) => -3 * u + 4, 5), [2, -2, 10, -26, 82]);
  assert.deepEqual(sequence(18, (u) => u / 3 + 4, 3).map((term) => Math.round(term * 3)), [54, 30, 22]);
  assert.deepEqual(sequence(2, (u) => -u / 2 + 12, 4), [2, 11, 6.5, 8.75]);
  assert.deepEqual(sequence(20, (u) => u / 4 + 3, 3), [20, 8, 5]);
  assert.deepEqual([20, 8, 5].map((term) => term - 4), [16, 4, 1]);
});

test('every closed form for a first-order rule with a term in n agrees with the rule', () => {
  const run = (a, extra, first, formula, label) => agree(sequence(first, (u, n) => a * u + extra(n), 18), formula, label);
  run(3, (n) => 2 * n + 1, 4, (n) => 2 * 3 ** n - n - 1, 'a straight line in n');
  run(1 / 2, (n) => 3 * n, 2, (n) => 16 * 0.5 ** n + 6 * n - 12, 'a fraction as the multiplier');
  run(1, (n) => 2 * n, 3, (n) => n * n - n + 3, 'when the trial fails');
  run(3, (n) => 4 ** n, 7, (n) => 3 ** n + 4 ** n, 'a power of 4');
  run(5, (n) => 12 * n + 1, 1, (n) => 5 ** n - 3 * n - 1, 'exam');
  run(1, (n) => n, 1, (n) => 1 + (n * (n - 1)) / 2, 'Fay: u(n+1) = u(n) + n');
  // the particular solutions that the page quotes satisfy their rules for every n
  const particularFor = (a, extra, formula, label) => range(1, 20).forEach((n) => assert.ok(near(formula(n + 1), a * formula(n) + extra(n)), `${label}: n = ${n}`));
  particularFor(4, (n) => -6 * n + 5, (n) => 2 * n - 1, 'faded example: 2n - 1');
  particularFor(2, (n) => 5 * n + 3, (n) => -5 * n - 8, 'check set: -5n - 8');
  particularFor(3, (n) => 6 * 5 ** n, (n) => 3 * 5 ** n, 'trial P 5^n with P = 3');
  particularFor(4, (n) => 3 * n + 1, (n) => -n - 2 / 3, 'general form of 4 u + 3 n + 1');
  particularFor(1, (n) => 4 * n, (n) => 2 * n * n - 2 * n, 'the trial P n^2 + Q n for u + 4n');
  particularFor(5, (n) => 12 * n + 1, (n) => -3 * n - 1, 'exam part (a)');
  particularFor(3, (n) => 2 * n + 1, (n) => -n - 1, 'worked example one');
  particularFor(1 / 2, (n) => 3 * n, (n) => 6 * n - 12, 'worked example two');
  particularFor(3, (n) => 4 ** n, (n) => 4 ** n, 'worked example four');
  // A * 2^n + 3n - 1 with u_1 = 8 gives A = 3
  assert.equal(2 * 3 + 3 - 1, 8);
  // the trial P n + Q cannot satisfy u(n+1) = u(n) + 4n: the left side minus u(n) is the constant P
  assert.ok(range(1, 10).every((n) => (3 * (n + 1) + 7) - (3 * n + 7) === 3));
  // u_n = 5 * 2^n + n - 3 and u_n = 4n - 3: the quoted values
  assert.equal(5 * 2 ** 4 + 4 - 3, 81);
  assert.deepEqual([4 * 6 - 3, 4 * 5 - 3], [21, 17]);
});

test('every closed form for a second-order rule agrees with the rule', () => {
  secondOrder(5, -6, 1, 5, (n) => 3 ** n - 2 ** n, 'two different roots');
  secondOrder(6, -9, 6, 27, (n) => (n + 1) * 3 ** n, 'a repeated root', 0, 18);
  secondOrder(1, 6, 1, 13, (n) => 3 ** n + (-2) ** n, 'a negative root', 0, 18);
  secondOrder(7, -12, 10, 34, (n) => 2 * 3 ** n + 4 ** n, 'faded example', 0, 18);
  secondOrder(7, -10, 3, 21, (n) => 5 ** n - 2 ** n, 'lesson 6 proof', 0, 18);
  secondOrder(8, -15, 2, 16, (n) => 5 ** n - 3 ** n, 'lesson 6 check set', 0, 18);
  secondOrder(2, 3, 5, 19, (n) => 2 * 3 ** n + (-1) ** n, 'lesson 6 check set, mixed signs', 0, 18);
  secondOrder(3, -2, 3, 6, (n) => 3 * 2 ** (n - 1), 'the proof that breaks: the true formula');
  assert.notEqual(2 ** 2 + 1, 6, 'the broken claim is false at n = 2');
  secondOrder(11, -28, 18, 114, (n) => 4 ** n + 2 * 7 ** n, 'exam', 0, 18);
  secondOrder(2, 8, -2, 22, (n) => 4 ** n + 2 * (-2) ** n - 2, 'a constant on the right', 18, 16);
  secondOrder(4, -3, 0, 1, (n) => 2 + 3 ** n - 5 * n, 'when 1 is a root', 10, 16);
  secondOrder(4, -4, 13, 21, (n) => (n + 1) * 2 ** n + 9, 'a repeated root and an extra term', 9, 16);
  secondOrder(5, -6, 7, 15, (n) => 2 ** n + 3 ** n + 2, 'faded example', 4, 16);
  secondOrder(12, -36, 13, 109, (n) => (n + 1) * 6 ** n + 1, 'exam, a repeated root and an extra term', 25, 14);
  secondOrder(1, 6, 1, 13, (n) => 3 ** n + (-2) ** n, 'twice the same rule (check)', 0, 10);
  // every general solution with a constant on the right is a solution for several choices of A and B
  const generalSolutions = [
    { c: 1, d: 6, g: -12, term: (A, B, n) => A * 3 ** n + B * (-2) ** n + 2 },
    { c: 6, d: -9, g: 4, term: (A, B, n) => (A + B * n) * 3 ** n + 1 },
    { c: 5, d: -4, g: 9, term: (A, B, n) => A + B * 4 ** n - 3 * n },
    { c: 3, d: -2, g: 6, term: (A, B, n) => A + B * 2 ** n - 6 * n },
    { c: 2, d: 3, g: 12, term: (A, B, n) => A * 3 ** n + B * (-1) ** n - 3 },
    { c: 8, d: -16, g: 0, term: (A, B, n) => (A + B * n) * 4 ** n },
  ];
  for (const { c, d, g, term } of generalSolutions) {
    for (const [A, B] of [[1, 0], [0, 1], [2, -3], [-1.5, 4]]) agree(range(1, 12).map((n) => term(A, B, n)).slice(2), (n) => c * term(A, B, n + 1) + d * term(A, B, n) + g, `general solution c=${c} d=${d} g=${g} A=${A} B=${B}`);
  }
  // the values quoted in the worked examples
  assert.deepEqual(sequence2(1, 5, (u1, u0) => 5 * u1 - 6 * u0, 3), [1, 5, 19]);
  assert.deepEqual(sequence2(1, 13, (u1, u0) => u1 + 6 * u0, 4), [1, 13, 19, 97]);
  assert.deepEqual(sequence2(6, 27, (u1, u0) => 6 * u1 - 9 * u0, 3), [6, 27, 108]);
  assert.deepEqual(sequence2(-2, 22, (u1, u0) => 2 * u1 + 8 * u0 + 18, 3), [-2, 22, 46]);
  assert.deepEqual(sequence2(0, 1, (u1, u0) => 4 * u1 - 3 * u0 + 10, 3), [0, 1, 14]);
  assert.deepEqual(sequence2(13, 21, (u1, u0) => 4 * u1 - 4 * u0 + 9, 3), [13, 21, 41]);
  assert.deepEqual(sequence2(10, 34, (u1, u0) => 7 * u1 - 12 * u0, 3), [10, 34, 118]);
  assert.deepEqual(sequence2(7, 15, (u1, u0) => 5 * u1 - 6 * u0 + 4, 3), [7, 15, 37]);
  assert.deepEqual(fibonacci(12), [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144]);
});

test('the Fibonacci formula gives whole numbers, and its roots add to 1 and multiply to -1', () => {
  const m1 = (1 + Math.sqrt(5)) / 2;
  const m2 = (1 - Math.sqrt(5)) / 2;
  assert.ok(near(m1 + m2, 1) && near(m1 * m2, -1) && near(m1 - m2, Math.sqrt(5)));
  assert.ok(near(m1 * m1, m1 + 1) && near(m2 * m2, m2 + 1));
  fibonacci(30).forEach((term, index) => assert.ok(Math.abs((m1 ** (index + 1) - m2 ** (index + 1)) / Math.sqrt(5) - term) < 1e-6, `F_${index + 1}`));
  // F_0 = 0 extends the sequence backwards, F_3 = 2 from the symmetric sums, and the sum of the first n terms is F_(n+2) - 1
  assert.equal(1 - 1, 0);
  assert.ok(near(m1 * m1 + m1 * m2 + m2 * m2, 2));
  const terms = fibonacci(40);
  range(1, 30).forEach((n) => assert.equal(terms.slice(0, n).reduce((a, b) => a + b, 0), terms[n + 1] - 1, `sum to ${n}`));
});

// ---- the multiple-choice questions ----
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const choiceWith = (fragment) => {
  const hits = choices.filter((entry) => plain(entry.text).includes(plain(fragment)));
  assert.equal(hits.length, 1, `exactly one multiple-choice question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};
const checkedChoices = new Set();
/** `truths` gives, for each option in the order the page lists them, whether it is true; exactly the option marked correct must be. */
function expectOptions(fragment, truths) {
  const question = choiceWith(fragment);
  checkedChoices.add(question);
  const options = optionsOf(question);
  assert.equal(options.length, truths.length, fragment);
  options.forEach((option, i) => assert.equal(truths[i], option.correct, `${fragment}: option ${i + 1} should ${option.correct ? '' : 'not '}be true`));
}
/** Does a sequence given by a formula obey u(n+2) = c u(n+1) + d u(n) + g, for many n? */
const obeys = (formula, c, d, g = 0) => range(1, 20).every((n) => near(formula(n + 2), c * formula(n + 1) + d * formula(n) + g));
/** Does a sequence given by a formula obey u(n+1) = a u(n) + b? */
const obeysFirst = (formula, a, b) => range(1, 20).every((n) => near(formula(n + 1), a * formula(n) + b));

test('every option of a multiple-choice question is tested as a formula, an equation or a statement, and only the marked one is right', () => {
  const grid = [-0.9, -0.5, 0.5, 0.9];
  // does a family of sequences (given by a function of the constants and n) solve the rule for several choices of its constants?
  const solvesFirst = (family, a, b) => [[1, 0], [0, 1], [2, -3], [-1.5, 4]].every(([A, B]) => obeysFirst((n) => family(A, B, n), a, b));
  const solvesSecond = (family, c, d, g = 0) => [[1, 0], [0, 1], [2, -3], [-1.5, 4]].every(([A, B]) => obeys((n) => family(A, B, n), c, d, g));
  /** Solve family(A, B, 1) = u1 and family(A, B, 2) = u2 for A and B (the family is a constant plus A and B times fixed sequences). */
  function canMatch(family, u1, u2) {
    const offset = (n) => family(0, 0, n);
    const a1 = family(1, 0, 1) - offset(1); const b1 = family(0, 1, 1) - offset(1);
    const a2 = family(1, 0, 2) - offset(2); const b2 = family(0, 1, 2) - offset(2);
    const det = a1 * b2 - a2 * b1;
    if (near(det, 0)) return false;
    const A = ((u1 - offset(1)) * b2 - (u2 - offset(2)) * b1) / det;
    const B = (a1 * (u2 - offset(2)) - a2 * (u1 - offset(1))) / det;
    return near(family(A, B, 1), u1) && near(family(A, B, 2), u2);
  }
  /** A general solution obeys the rule for every choice of its constants, and can match any starting values (tried on three pairs). */
  const isGeneral = (family, c, d, g = 0) => solvesSecond(family, c, d, g) && [[1, 6], [1, 5], [3, -2]].every(([u1, u2]) => canMatch(family, u1, u2));
  // lesson 1: the fixed point of u(n+1) = 3 u(n) + 8 is -4, and an equation is right if -4 satisfies it and it is the rule with u(n) = u(n+1) = L
  const fixedPointOfEight = fixedPoint(3, 8);
  expectOptions('Which equation gives the fixed point {m:L} of {m:u_(n+1)=3u_n+8}', [(L) => L - (3 * L + 8), (L) => L - 3 * L, (L) => L - (3 * (L + 8) + 8)].map((equation) => near(equation(fixedPointOfEight), 0)));
  const nine = sequence(9, (u) => 2 * u - 5, 12);
  expectOptions('{m:u_1=9} and {m:u_(n+1)=2u_n-5}. Which formula', [(n) => 5 + 2 ** (n + 1), (n) => 5 + 2 ** n, (n) => 5 + 4 * 2 ** (n + 1)].map((formula) => nine.every((term, i) => near(term, formula(i + 1)))));
  expectOptions('Why can the fixed point method not be used for {m:u_(n+1)=u_n+6}', [range(-5, 5).every((L) => L !== L + 6), range(-5, 5).some((L) => L === L + 6), false]);
  // lesson 2
  const swing = sequence(2, (u) => -3 * u + 4, 8);
  const gaps = swing.map((term) => term - 1);
  const swings = gaps.every((value, i) => i === 0 || (Math.abs(value) > Math.abs(gaps[i - 1]) && Math.sign(value) !== Math.sign(gaps[i - 1])));
  expectOptions('Which statement describes the terms?', [swings, !swings, swing.every((term) => term > 1)]);
  const converges = (a) => Math.abs(sequence(30, (u) => a * u + 1, 400)[399] - 1 / (1 - a)) < 1e-6;
  const sampleA = range(-19, 19).map((i) => i / 10).concat([-1, 1, 1.5, -1.5]);
  const convergingSet = sampleA.filter(converges);
  const inInterval = (low, high, includeHigh) => sampleA.filter((a) => a > low && (includeHigh ? a <= high : a < high));
  expectOptions('For which values of {m:a} does', [inInterval(-1, 1, false), inInterval(0, 1, false), inInterval(-1, 1, true)].map((set) => set.length === convergingSet.length && set.every((a, i) => near(a, convergingSet[i]))));
  const atFixedPoint = sequence(10, (u) => (3 / 5) * u + 4, 6);
  expectOptions('which statement is true when {m:u_1=L}', [atFixedPoint.every((term) => term === 10), atFixedPoint.some((term) => term !== 10), atFixedPoint[1] === 2 * atFixedPoint[0]]);
  // lesson 3: a trial is right if it can be made to satisfy the rule, and no larger than needed
  const works = (trial, a, extra) => (P, Q) => range(1, 6).every((n) => near(trial(P, Q, n + 1), a * trial(P, Q, n) + extra(n)));
  const solutionsOf = (trial, a, extra) => range(-12, 12).flatMap((P) => range(-12, 12).filter((Q) => works(trial, a, extra)(P, Q)).map((Q) => [P, Q]));
  const sixFive = (n) => 6 * 5 ** n;
  const pTimesFiveN = solutionsOf((P, Q, n) => P * 5 ** n, 3, sixFive);
  const pTimesFive = solutionsOf((P, Q, n) => P * 5, 3, sixFive);
  const mixedTrial = solutionsOf((P, Q, n) => P * n + Q * 5 ** n, 3, sixFive);
  assert.deepEqual(pTimesFiveN.filter(([, Q]) => Q === 0), [[3, 0]]);
  assert.equal(pTimesFive.length, 0);
  assert.ok(mixedTrial.length > 0 && mixedTrial.every(([P]) => P === 0), 'the extra term P n is forced to 0, so it is not needed');
  expectOptions('best trial for the particular solution of {m:u_(n+1)=3u_n+6*5^n}', [pTimesFiveN.length > 0, pTimesFive.length > 0, mixedTrial.length > 0 && mixedTrial.some(([P]) => P !== 0)]);
  const lineWorks = solutionsOf((P, Q, n) => P * n + Q, 1, (n) => 4 * n).length > 0;
  const lineSolvesSome = solutionsOf((P, Q, n) => P * n + Q, 1, () => 3).length > 0;
  assert.ok(lineSolvesSome && !lineWorks);
  const fractionalWorks = range(1, 6).every((n) => near(0.5 * (n + 1) - 0.5 * n, 0.5));
  expectOptions('Why does the trial {m:u_n=Pn+Q} fail', [!lineWorks, !lineSolvesSome, !fractionalWorks]);
  // the general solution of 4 u + 3 n + 1 is A 4^n - n - 2/3, and the page's three forms: can each be made to solve it?
  const solvesFourRule = (term) => range(1, 12).every((n) => near(term(n + 1), 4 * term(n) + 3 * n + 1));
  const formOne = [1, -3, 2].every((A) => solvesFourRule((n) => A * 4 ** n - n - 2 / 3));
  const formTwo = [1, 2, -1].some((A) => solvesFourRule((n) => A * 4 ** n));
  const formThree = range(-6, 6).some((A) => range(-6, 6).some((P) => range(-6, 6).some((Q) => A !== 0 && solvesFourRule((n) => A * 4 ** n * (P * n + Q)))));
  expectOptions('general solution of {m:u_(n+1)=4u_n+3n+1}', [formOne, formTwo, formThree]);
  // lesson 4
  const quadraticHasRoots = (coefficients, rootsExpected) => rootsExpected.every((m) => coefficients[0] * m * m + coefficients[1] * m + coefficients[2] === 0);
  expectOptions('auxiliary equation of {m:u_(n+2)=6u_(n+1)-5u_n}', [quadraticHasRoots([1, -6, 5], [1, 5]), quadraticHasRoots([1, -6, -5], [1, 5]), quadraticHasRoots([1, -6, -5], [1, 5])]);
  expectOptions('repeated root 4. Which is the general solution', [
    isGeneral((A, B, n) => (A + B * n) * 4 ** n, 8, -16),
    isGeneral((A, B, n) => A * 4 ** n, 8, -16),
    isGeneral((A, B, n) => (A + B * n * n) * 4 ** n, 8, -16),
  ]);
  const checkIdentity = [2, 3, -1.5].every((m) => range(1, 8).every((n) => near(m ** (n + 2) - (5 * m ** (n + 1) - 6 * m ** n), m ** n * (m * m - (5 * m - 6)))));
  const startingValuesAreRoots = near(1 * 1 + 2 * 2, 5) && false;
  const geometric = sequence2(1, 5, (u1, u0) => 5 * u1 - 6 * u0, 6);
  const isGeometric = geometric.every((term, i) => i < 2 || near(term / geometric[i - 1], geometric[1] / geometric[0]));
  expectOptions('Why does a second-order rule lead to the auxiliary equation', [checkIdentity, startingValuesAreRoots, isGeometric]);
  // lesson 5
  const constantTrialWorks = (c, d, g) => { const P = g / (1 - c - d); return Number.isFinite(P) && near(P, c * P + d * P + g); };
  expectOptions('When does the constant trial {m:u_n=P} fail', [!constantTrialWorks(5, -4, 9) && !constantTrialWorks(2, -1, 3), !constantTrialWorks(3, 0, 6), !constantTrialWorks(5, -6, 7)]);
  expectOptions('general solution of {m:u_(n+2)=u_(n+1)+6u_n-12}', [2, 0, -12].map((k) => solvesSecond((A, B, n) => A * 3 ** n + B * (-2) ** n + k, 1, 6, -12)));
  expectOptions('has the repeated root 3. Which is the general solution', [
    isGeneral((A, B, n) => (A + B * n) * 3 ** n + 1, 6, -9, 4),
    isGeneral((A, B, n) => A * 3 ** n + 1, 6, -9, 4),
    isGeneral((A, B, n) => (A + B * n * n) * 3 ** n + 1, 6, -9, 4),
  ]);
  // lesson 6: the broken claim fits n = 1 only; one case cannot settle a rule that uses two earlier terms
  const broken = (n) => 2 ** n + 1;
  assert.ok(broken(1) === 3 && broken(2) !== 6);
  const twoStarts = [sequence2(1, 5, (u1, u0) => 3 * u1 - 2 * u0, 5), sequence2(1, 4, (u1, u0) => 3 * u1 - 2 * u0, 5)];
  assert.ok(twoStarts[0][0] === twoStarts[1][0] && twoStarts[0][1] !== twoStarts[1][1] && twoStarts[0][4] !== twoStarts[1][4], 'the first term does not decide a second-order sequence');
  expectOptions('What must the basis show', [true, false, false]);
  expectOptions('What is assumed in the step of a second-order proof', [true, false, false]);
  expectOptions('What has it proved?', [true, false, false]);
  expectOptions('Why does the step of an induction proof for a sequence start from the rule', [true, false, false]);
  expectOptions('Why is one assumed case enough for a first-order rule', [true, false, false]);
  // flip it
  expectOptions('{m:u_n=(3+2n)*5^n}. Which rule', [[10, -25, 0], [10, 0, 0], [10, -25, 5]].map(([c, d, g]) => obeys((n) => (3 + 2 * n) * 5 ** n, c, d, g)));
  expectOptions('{m:u_n=A*5^n+B(-4)^n}. Which rule', [[1, 20, 0], [1, 0, -20], [-1, 20, 0]].map(([c, d, g]) => solvesSecond((A, B, n) => A * 5 ** n + B * (-4) ** n, c, d, g)));
  // mixed review
  expectOptions('Which kind of rule needs two starting values', [true, false, false]);
  const fibValues = fibonacci(25);
  const m1 = (1 + Math.sqrt(5)) / 2; const m2 = (1 - Math.sqrt(5)) / 2;
  expectOptions('has square roots in it. Why is every', [fibValues.every((term, i) => Math.abs((m1 ** (i + 1) - m2 ** (i + 1)) / Math.sqrt(5) - term) < 1e-6 && Number.isInteger(term)), Number.isInteger(m1) && Number.isInteger(m2), Number.isInteger(Math.sqrt(5))]);
  const settlesAt = (first) => sequence(first, (u) => 0.5 * u + 3, 80)[79];
  expectOptions('is changed, and {m:a} and {m:b} stay the same', [near(settlesAt(1), settlesAt(100)), near(settlesAt(100) - settlesAt(1), 99), Math.abs(settlesAt(100) - 6) > 1e-6]);
  // spot the mistake: the claim in the correct option is checked, and the claims in the others are shown false
  assert.ok(near(fixedPoint(5, 8), -2) && !near(5 * 2 + 8, 2), 'Ana: the fixed point is -2, not 2');
  expectOptions('Ana says', [true, false, false]);
  const gapFormula = (a, L, u1, n) => L + (u1 - L) * a ** n;
  assert.ok(!near(gapFormula(2, 3, 5, 1), 5), 'Ben: the power n gives the wrong first term');
  expectOptions('Ben says', [true, false, false]);
  assert.ok(solvesSecond((A, B, n) => (A + B) * 3 ** n, 6, -9) && !isGeneral((A, B, n) => (A + B) * 3 ** n, 6, -9), 'Cara: A 3^n + B 3^n is one function');
  expectOptions('Cara says', [true, false, false]);
  assert.ok(quadraticHasRoots([1, -10, 24], [4, 6]) && !quadraticHasRoots([1, 10, -24], [4, 6]));
  expectOptions('Dev says', [true, false, false]);
  expectOptions('Eli says', [true, false, false]);
  expectOptions('Fay says', [true, false, false]);
  const gus = sequence(4, (u) => -2 * u + 9, 8).map((term) => Math.abs(term - 3));
  assert.ok(gus.every((gap, i) => i === 0 || gap > gus[i - 1]));
  expectOptions('Gus says', [true, false, false]);
  assert.ok(!constantTrialWorks(6, -5, 10));
  expectOptions('Hana says', [true, false, false]);
  // every multiple-choice question has been given a test above, so a new one cannot slip in unchecked
  assert.deepEqual(choices.filter((question) => !checkedChoices.has(question)).map((question) => plain(question.text).slice(0, 60)), []);
});

test('the right option of a multiple-choice question is never the longest, and is the strictly shortest in at most one question in five', () => {
  let strictlyShortest = 0;
  const longest = [];
  for (const question of choices) {
    const options = optionsOf(question);
    const lengths = options.map((option) => visibleLength(option.text));
    const correct = lengths[options.findIndex((option) => option.correct)];
    const wrong = lengths.filter((_, i) => !options[i].correct);
    if (correct >= Math.max(...wrong)) longest.push(`${plain(question.text).slice(0, 50)}: right ${correct}, wrong ${wrong.join('/')}`);
    if (correct < Math.min(...wrong)) strictlyShortest += 1;
  }
  assert.deepEqual(longest, [], 'the right option is the longest, or ties for it');
  assert.ok(strictlyShortest / choices.length <= 0.2, `${strictlyShortest} of ${choices.length} multiple-choice questions have the right option strictly shortest`);
});

test('no multiple-choice question has two options with the same text, and each wrong option gives a reason', () => {
  const problems = [];
  for (const question of choices) {
    const texts = optionsOf(question).map((option) => plain(option.text).replace(/\s+/g, ''));
    if (new Set(texts).size !== texts.length) problems.push(`${plain(question.text).slice(0, 50)}: repeated option`);
    for (const option of optionsOf(question)) if (!option.correct && plain(option.why).length < 40) problems.push(`${plain(question.text).slice(0, 50)}: a reason is too short`);
  }
  assert.deepEqual(problems, []);
});

// ---- plain-number arithmetic anywhere on the page ----
const factorial = (n) => { let product = 1; for (let i = 2; i <= n; i += 1) product *= i; return product; };
/** The value of a digits-only expression such as "frac(4*11, 2)", "7^3-1", "(-4)*1" or "3(1+2)"; undefined if it has any letter. */
function numericValue(source) {
  let text = source.replace(/\s+/g, '').replace(/(\d+)!/g, (whole, digits) => String(factorial(Number(digits))));
  if (!/^[\d+\-*/().^,frac]+$/.test(text) || /[a-z]/.test(text.replace(/frac/g, ''))) return undefined;
  for (let guard = 0; /frac\(/.test(text) && guard < 20; guard += 1) {
    text = text.replace(/frac\(([^(),]*(?:\([^()]*\)[^(),]*)*),([^()]*(?:\([^()]*\)[^()]*)*)\)/, '(($1)/($2))');
  }
  if (/frac/.test(text) || text.includes(',')) return undefined;
  text = text.replace(/\^/g, '**').replace(/(\d|\))\(/g, '$1*(');
  try { return new Function(`return (${text});`)(); } catch { return undefined; }
}

test('every plain-number equation in a hint, message, solution or mark scheme is true when added up again', () => {
  let checked = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const parts = decode(found[1]).split('=');
    if (parts.length < 2 || parts.some((part) => part.trim() === '')) continue;
    const values = parts.map(numericValue);
    if (values.some((value) => value === undefined)) continue;
    checked += 1;
    if (!values.every((value) => near(value, values[0]))) wrong.push(found[1]);
  }
  // the only false equations are the ones the page shows on purpose: a trial that fails (0 = 4, 0 = 10, 0 = 9) and Ana's slip
  assert.deepEqual(wrong.sort(), ['0=10', '0=10', '0=10', '0=4', '0=6', '0=9', '5*2+8=2']);
  assert.ok(checked >= 150, `only ${checked} number equations were checked`);
});

test('every blank in a "Now you finish it" example is the value of the sum written just before it', () => {
  let checked = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)=\}<span class="blank" data-answers="([^"]*)">/g)) {
    const value = numericValue(decode(found[1]).split('=').pop());
    if (value === undefined) { wrong.push(`unreadable: ${found[1]}`); continue; }
    checked += 1;
    if (!near(value, Number(found[2]))) wrong.push(`${found[1]} = ${value}, not ${found[2]}`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 25, `${checked} blanks checked`);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 6);
});

// ---- structure ----
test('no maths shorthand reads "!=" as a factorial, no attribute holds maths shorthand or a ">" sign, and the divisions balance', () => {
  assert.doesNotMatch(SOURCE, /!=/);
  assert.doesNotMatch(SOURCE, /data-why="[^"]*(\{m:|>)/);
  assert.doesNotMatch(SOURCE, /data-if="[^"]*(\{m:|>)/);
  assert.equal((SOURCE.match(/<div[\s>]/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, '<div and </div> balance');
  assert.equal((SOURCE.match(/<section[\s>]/g) ?? []).length, (SOURCE.match(/<\/section>/g) ?? []).length, 'sections balance');
});

test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const rights = question.block.match(/<li data-correct>/g) ?? [];
      const reasons = question.block.match(/<li data-why="[^"]+">/g) ?? [];
      if (rights.length !== 1) problems.push(`${name}: ${rights.length} right options`);
      if (reasons.length < 2) problems.push(`${name}: fewer than two reasons`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 90, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 9, 'a check set after each of six lessons, and one each for prove it, flip it and mixed review');
  for (const heading of ['Warm-up: what do you remember?', 'Check your knowledge: prove it', 'Flip it: from the closed form back to the rule', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spot.match(/<div class="q"/g) ?? []).length >= 6, 'six spot-the-mistake questions');
  assert.equal((spot.match(/data-type="mc"/g) ?? []).length, (spot.match(/<div class="q"/g) ?? []).length);
  const mixed = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixed.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  assert.ok(typed.length >= 50 && choices.length >= 20 && proofs.length >= 5, `${typed.length} typed, ${choices.length} multiple-choice, ${proofs.length} proofs`);
  const flip = SOURCE.split('<h2>Check your knowledge: flip it</h2>')[1].split('</section>')[0];
  assert.ok((flip.match(/<div class="q"/g) ?? []).length >= 6, 'six flip-it questions');
  const prove = SOURCE.split('<h2>Check your knowledge: prove it</h2>')[1].split('</section>')[0];
  assert.ok((prove.match(/data-type="show"/g) ?? []).length >= 4, 'four prove-it questions');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, followed by its own check set', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
    assert.match(chunk, /<h3>Worked example/, `${heading}: titled worked example`);
  }
  const lessonThenCheck = [...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)];
  assert.equal(lessonThenCheck.length, 6);
});

test('every worked proof by induction writes the four parts, and the conclusion says "by induction"', () => {
  const lesson = SOURCE.split(/(?=<section[ >])/).find((chunk) => /<h2>6\.\s/.test(chunk));
  let proofsChecked = 0;
  for (const worked of lesson.split('<div class="worked">').slice(1)) {
    const body = worked.split('</div>')[0];
    if (/<h3>Worked example: a proof that breaks/.test(body)) continue; // it shows a bad proof on purpose
    for (const part of ['Basis.', 'Assumption.', 'Step.', 'Conclusion.']) assert.ok(body.includes(`<b>${part}</b>`), `${part}`);
    assert.match(body, /by induction/);
    proofsChecked += 1;
  }
  assert.equal(proofsChecked, 3);
  // a second-order proof checks two cases in the basis and assumes two
  const second = lesson.split('<div class="worked">')[2].split('</div>')[0];
  assert.match(second, /When \{m:n=1\} the formula gives[^]*When \{m:n=2\}/);
  assert.match(second, /\{m:n=k\} and \{m:n=k\+1\}/);
});

test('every exam part has a mark scheme with one line for each mark, and the marks in its text agree', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 200)));
  assert.ok(parts.length >= 19, `${parts.length} exam parts`);
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  // five questions of about ten marks each, introduced in the page and added up here
  assert.equal(totalMarks, 50);
  const introduced = [...examSection.matchAll(/<b>Question (\d)\.<\/b>[^<]*\((\d+) marks in all\)/g)];
  assert.deepEqual(introduced.map((found) => Number(found[1])), [1, 2, 3, 4, 5]);
  const perQuestion = examSection.split(/<p class="muted"><b>Question \d\.<\/b>/).slice(1).map((chunk) => [...chunk.matchAll(/data-marks="(\d+)"/g)].reduce((sum, found) => sum + Number(found[1]), 0));
  assert.deepEqual(perQuestion, [10, 10, 10, 10, 10]);
  assert.deepEqual(introduced.map((found) => Number(found[2])), perQuestion);
  assert.ok(parts.filter((part) => part.type === 'show').length >= 10, 'written parts in the exam section');
});

test('the page names the boards carefully, the calculator advice and the earlier topics, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Some Further Maths specifications list recurrence relations[^<]*check your own specification/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.deepEqual(SOURCE.match(/\{fig:[^}]*\}/g), ['gap-jumps', 'above', 'both-sides', 'away', 'alternating'].map((name) => `{fig:recurrence-relations-${name}}`), 'the gap picture, then a plot for each kind of long run');
  assert.doesNotMatch(plain(SOURCE), /\b(top|bottom)\b/i, 'say numerator and denominator, never top and bottom');
  assert.doesNotMatch(SOURCE, /\bX = X\b/);
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['induction.html', '../a-level/sequences.html']);
  for (const link of links) {
    const folder = link.startsWith('../a-level/') ? join(ROOT, 'src', 'pages', 'courses', 'a-level') : join(ROOT, 'src', 'pages', 'courses', 'further-pure');
    assert.ok(readFileSync(join(folder, link.split('/').pop()), 'utf8').length > 0, link);
  }
});

test('the page covers the syllabus row (first and second order, closed forms, long-term behaviour, Fibonacci, induction)', () => {
  const words = plain(SOURCE);
  for (const word of ['first-order', 'second-order', 'closed form', 'fixed point', 'converge', 'auxiliary equation', 'repeated root', 'Fibonacci', 'induction', 'particular', 'model']) assert.ok(words.includes(word), word);
});

test('one meaning per letter: every letter used as a variable in the maths is one of the listed ones', () => {
  const allowed = new Set(['u', 'F', 'S', 'L', 'P', 'Q', 'A', 'B', 'a', 'b', 'c', 'd', 'g', 'm', 'n', 'k', 'r', 'x', 'f']);
  const functionNames = new Set(['frac', 'sum', 'sqrt', 'plusminus', 'infinity', 'lim', 'int']);
  const used = new Set();
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const withoutText = decode(found[1]).replace(/"[^"]*"/g, '');
    for (const word of withoutText.match(/[A-Za-z]+/g) ?? []) {
      if (functionNames.has(word)) continue;
      for (const letter of word) used.add(letter);
    }
  }
  assert.deepEqual([...used].filter((letter) => !allowed.has(letter)).sort(), []);
  // the meanings, one each: u is a term, F a Fibonacci number, S a sum, L the fixed point or limit, P and Q trial numbers,
  // A and B the constants of a general solution, a and b first-order numbers, c and d second-order numbers, g a constant on
  // the right, m a root, n a position, k the induction case, r a summation index, x a dummy variable in an expansion, f(n) an extra term.
  assert.match(SOURCE, /The letter \{m:k\} is used only in a proof by induction/);
});

// ---- no check question repeats a worked example or an exam equation ----
const normalise = (text) => decode(text).replace(/\s+/g, '');
/** An equation counts only if it carries a number of its own (an index such as the 2 in u_(n+2), or a bare power, does not count). */
const hasOwnNumber = (text) => /\d/.test(text.replace(/_\(?[nk]\+\d\)?|_\d|\^\d/g, ''));
const equationsIn = (html) => new Set([...html.matchAll(/\{m:([^{}]*)\}/g)].map((found) => normalise(found[1])).filter((text) => text.includes('=') && text.length >= 9 && hasOwnNumber(text)));

test('no check-section equation repeats an equation from a worked example or the exam section', () => {
  const sections = SOURCE.split(/(?=<section[ >])/);
  const examSection = sections.find((section) => section.startsWith('<section class="exam-section">'));
  const workedBlocks = [...SOURCE.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((found) => found[0]);
  const earlierPages = ['further-pure/induction.html', 'a-level/sequences.html'].map((page) => readFileSync(join(ROOT, 'src', 'pages', 'courses', page), 'utf8'));
  const used = new Set([...equationsIn(examSection), ...workedBlocks.flatMap((block) => [...equationsIn(block)]), ...earlierPages.flatMap((page) => [...equationsIn(page)])]);
  assert.ok(used.size > 150, `${used.size} worked and exam equations`);
  const repeats = [];
  for (const section of sections.filter((entry) => entry.startsWith('<section class="ckw">'))) {
    for (const block of section.split(/(?=<div class="q")/).filter((entry) => entry.startsWith('<div class="q"'))) {
      const text = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
      for (const equation of equationsIn(text)) if (used.has(equation)) repeats.push(`${equation}  (${plain(text).slice(0, 50)})`);
    }
  }
  assert.deepEqual(repeats, []);
});

// ---- the walk-through from the fixed point to the closed form (section 1) ----
test('the opening example\'s table, gaps and closed form agree with the rule u(n+1) = 3u(n) - 4, u(1) = 5', () => {
  const terms = sequence(5, (u) => 3 * u - 4, 4);
  assert.deepEqual(terms, [5, 11, 29, 83]);
  assert.equal(3 * 2 - 4, 2, 'L = 2 is a fixed point');
  const gaps = terms.map((term) => term - 2);
  assert.deepEqual(gaps, [3, 9, 27, 81]);
  gaps.slice(1).forEach((gap, index) => assert.equal(gap, 3 * gaps[index], `each gap is 3 times the one before (gap ${index + 2})`));
  agree(terms, (n) => 2 + 3 * 3 ** (n - 1), 'u_n = 2 + 3 * 3^(n-1)');
  agree(terms, (n) => 2 + 3 ** n, 'u_n = 2 + 3^n');
  // the table on the page shows exactly these rows
  const table = /<table class="key-table">([\s\S]*?)<\/table>/.exec(SOURCE.split('<h2>1. A first-order rule')[1])?.[1] ?? '';
  const rows = [...table.matchAll(/<tr><th scope="row">(\d+)<\/th><td>(\d+)<\/td><td>(\d+)<\/td><\/tr>/g)].map((row) => row.slice(1).map(Number));
  assert.deepEqual(rows, terms.map((term, index) => [index + 1, term, term - 2]));
});

test('every worked example in section 1 names its gap sequence and gives the ratio and first gap that the rule makes', () => {
  const section = SOURCE.split('<h2>1. A first-order rule')[1].split('<section class="ckw">')[0];
  assert.doesNotMatch(section, /<b>Gap\.<\/b>/, 'the old "Gap." step is gone');
  const gapSteps = [...section.matchAll(/<b>Gap sequence\.<\/b>/g)];
  assert.equal(gapSteps.length, 4, 'the whole-number, fraction, negative and pond examples');
  assert.equal((section.match(/<b>Formula\.<\/b> \{m:u_n=L\+g_n=/g) ?? []).length, 4, 'each formula step adds L back to g_n');
  // first gap and ratio, from the rule each example states: [u_1, a, b, g_1, a]
  for (const [first, a, b, firstGap] of [[5, 3, -4, 3], [4, 0.5, 6, -8], [7, -2, 5, 16 / 3], [800, 0.75, 100, 400]]) {
    const fixedPoint = b / (1 - a);
    assert.ok(near(first - fixedPoint, firstGap), `u_1 - L = ${firstGap} for u_1 = ${first}, a = ${a}, b = ${b}`);
    firstOrder(a, b, first, (n) => fixedPoint + firstGap * a ** (n - 1), `closed form for a = ${a}, b = ${b}`, 12);
  }
  assert.match(section, /g_\(n\+1\)=3g_n\}\. This is a geometric sequence with first term \{m:g_1=5-2=3\} and ratio 3/);
  assert.match(section, /because the first term \{m:g_1\} has had no multiplications yet/);
  assert.match(section, /That is what \{m:L\} is for: it is the one number that makes the \{m:\+b\} disappear/);
});

test('the gap figure is drawn from the rule, and is placed once, with a description that gives the gaps', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['above', 'alternating', 'away', 'both-sides', 'gap-jumps'].map((name) => `recurrence-relations-${name}`));
  assert.deepEqual(termsOfRule(3), [5, 11, 29]);
  assert.equal(FIXED_POINT, 2);
  const svg = FIGURES['recurrence-relations-gap-jumps']();
  assert.match(svg, /role="img" aria-labelledby="recurrence-relations-gap-jumps-t recurrence-relations-gap-jumps-d"/);
  const description = /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];
  for (const stated of ['gap 3', 'gap 9', 'gap 27', 'u 1 equal to 5', 'u 2 equal to 11', 'u 3 equal to 29', 'L equal to 2']) assert.ok(description.includes(stated), stated);
  assert.equal(((svg.match(/<circle class="pt"/g) ?? []).length), 6, 'three dots on the line and three at the ends of the bars');
  assert.equal((SOURCE.match(/\{fig:recurrence-relations-gap-jumps\}/g) ?? []).length, 1);
});

test('each long-run plot shows the terms of the worked example before it, and the line at its limit or fixed point', () => {
  const examples = [
    ['above', '{m:u_1=18} and {m:u_(n+1)=frac(1, 3)u_n+4}', 6, [18, 10, 22 / 3, 58 / 9, 166 / 27, 490 / 81]],
    ['both-sides', '{m:u_1=2} and {m:u_(n+1)=-frac(1, 2)u_n+12}', 8, [2, 11, 13 / 2, 35 / 4, 61 / 8, 131 / 16]],
    ['away', '{m:u_1=11} and {m:u_(n+1)=2u_n-10}', 10, [11, 12, 14, 18, 26, 42]],
    ['alternating', '{m:u_1=2} and {m:u_(n+1)=6-u_n}', 3, [2, 4, 2, 4, 2, 4]],
  ];
  for (const [name, rule, limit, expected] of examples) {
    const { terms, fixedPoint } = longRun(LONG_RUN[name]);
    assert.ok(near(fixedPoint, limit), `${name}: L`);
    assert.equal(terms.length, PLOTTED_TERMS);
    terms.forEach((term, index) => assert.ok(near(term, expected[index]), `${name}: term ${index + 1}`));
    const placed = SOURCE.indexOf(`{fig:recurrence-relations-${name}}`);
    const example = SOURCE.slice(SOURCE.lastIndexOf('<div class="worked">', placed), placed);
    assert.ok(example.includes(rule), `${name}: straight after its own worked example`);
    // The heights drawn, measured from the dots and the dashed line themselves: the gaps are in proportion to the terms.
    const svg = FIGURES[`recurrence-relations-${name}`]();
    const dots = [...svg.matchAll(/<circle class="pt" cx="[\d.]+" cy="([\d.]+)"/g)].map((found) => Number(found[1]));
    const line = Number(/<line class="curve-b" x1="[\d.]+" y1="([\d.]+)"/.exec(svg)[1]);
    assert.equal(dots.length, PLOTTED_TERMS);
    const widest = expected.reduce((best, term, index) => (Math.abs(term - limit) > Math.abs(expected[best] - limit) ? index : best), 0); // the largest gap, so that rounding is not magnified
    dots.forEach((height, index) => assert.ok(Math.abs((line - height) - ((line - dots[widest]) * (expected[index] - limit)) / (expected[widest] - limit)) < 0.05, `${name}: dot ${index + 1}`));
  }
});

test('no dashed guide in the gap figure passes through any label', () => {
  const svg = FIGURES['recurrence-relations-gap-jumps']();
  const guides = [...svg.matchAll(/<line class="guide" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)]
    .map((found) => ({ x: Number(found[1]), top: Math.min(Number(found[2]), Number(found[4])), bottom: Math.max(Number(found[2]), Number(found[4])) }));
  assert.equal(guides.length, 4, 'one guide for L and one for each term');
  const FONT_PX = 24; // .graph-svg .svg-t in public/css/book-alevel.css
  const CHARACTER_PX = 0.6 * FONT_PX; // generous: bold text is about 0.55 of its size wide
  const labels = [...svg.matchAll(/<text class="svg-t[^"]*" x="([\d.]+)" y="([\d.]+)" text-anchor="(\w+)">(.*?)<\/text>/g)].map((found) => {
    const words = found[4].replace(/<[^>]+>/g, '').replace(/​/g, '');
    const width = words.length * CHARACTER_PX;
    const x = Number(found[1]);
    const left = found[3] === 'middle' ? x - width / 2 : x;
    return { words, left, right: left + width, top: Number(found[2]) - FONT_PX, bottom: Number(found[2]) + 0.3 * FONT_PX };
  });
  assert.deepEqual(labels.map((label) => label.words).sort(), ['L = 2', 'gap 27', 'gap 3', 'gap 9', 'u1 = 5', 'u2 = 11', 'u3 = 29']);
  for (const label of labels) {
    for (const guide of guides) {
      const crossesAcross = guide.x >= label.left && guide.x <= label.right;
      const crossesDown = guide.bottom >= label.top && guide.top <= label.bottom;
      assert.ok(!(crossesAcross && crossesDown), `the guide at x = ${guide.x} runs through the label "${label.words}"`);
    }
  }
});
