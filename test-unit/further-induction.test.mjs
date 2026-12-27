// Checks for the Further Pure "Proof by induction" page (src/pages/courses/further-pure/induction.html) that a general test
// cannot make. Nothing here reads a result from the page's own method: every typed answer is worked out again from the
// statement printed in the question (by adding terms one at a time, multiplying matrices out, or running the rule of a
// sequence), every wrong answer that has a message is shown to be a real slip (a value worked out from the slip, or a
// constant that fails the identity it claims to satisfy), every result the page proves is checked for many values of n, and
// every plain-number sum in a hint, message, solution or mark scheme is added up again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES } from '../src/book/further/figures/induction.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'induction.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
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
const sumTo = (high, term, low = 1) => { let total = 0; for (let r = low; r <= high; r += 1) total += term(r); return total; };
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** "-19", "3/4", "0.5" as a number. */
const valueOf = (text) => { const [top, bottom] = text.split('/'); return bottom === undefined ? Number(top) : Number(top) / Number(bottom); };
const mul = (a, b) => a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0)));
const matrixPower = (matrix, n) => { let result = matrix; for (let step = 1; step < n; step += 1) result = mul(result, matrix); return result; };
const keyMatrix = (key) => key.split('|').map((row) => row.split(',').map((entry) => valueOf(entry.trim())));
const sameMatrix = (a, b) => a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((x, j) => near(x, b[i][j])));
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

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
/**
 * "Find the constant c" questions: the identity `gap(c, k)` is 0 for the right c at many k, and not 0 for each slip.
 * The slips are written by the caller as the value a student gets from the named slip.
 */
function expectConstant(fragment, gap, answer, slips = []) {
  const question = find(fragment);
  covered.add(question);
  assert.ok(near(valueOf(question.keys[0]), answer), `${fragment}: key`);
  for (const k of range(1, 15)) assert.ok(Math.abs(gap(answer, k)) < 1e-9, `${fragment}: ${answer} fails at ${k}`);
  for (const slip of slips) assert.ok(range(1, 15).some((k) => Math.abs(gap(slip, k)) > 1e-9), `${fragment}: slip ${slip} would be right`);
  const wrongValues = question.wrongs.map((wrong) => valueOf(wrong.value)).sort((a, b) => a - b);
  assert.deepEqual(wrongValues, [...slips].sort((a, b) => a - b), `${fragment}: wrong answers`);
}
function expectMatrix(fragment, answer, slipMatrices = []) {
  const question = find(fragment);
  covered.add(question);
  assert.equal(question.mode, 'matrix', fragment);
  assert.ok(sameMatrix(keyMatrix(question.keys[0]), answer), `${fragment}: key ${question.keys[0]} against ${JSON.stringify(answer)}`);
  const wrongMatrices = question.wrongs.map((wrong) => keyMatrix(wrong.value));
  assert.equal(wrongMatrices.length, slipMatrices.length, `${fragment}: wrong answers`);
  slipMatrices.forEach((slip, i) => assert.ok(sameMatrix(wrongMatrices[i], slip), `${fragment}: wrong matrix ${question.wrongs[i].value} is not the slip ${JSON.stringify(slip)}`));
  for (const slip of slipMatrices) assert.ok(!sameMatrix(slip, answer), `${fragment}: slip equals the answer`);
}

const sequence = (rule, first, count) => { const terms = [first]; while (terms.length < count) terms.push(rule(terms[terms.length - 1], terms.length)); return terms; };
const SQUARE = (r) => r * r;
const CUBE = (r) => r ** 3;

test('every typed number answer is worked out again from the question, and each wrong answer is a real slip', () => {
  // warm-up and recap
  expectNumber('Work out {m:sum(r=1, 4)r^2}.', sumTo(4, SQUARE), [sumTo(4, (r) => r), 4 * 4]);
  expectConstant('{m:3^(k+1)=c*3^k}', (c, k) => 3 ** (k + 1) - c * 3 ** k, 3, [1]);
  expectNumber('Work out {m:A^2=A*A}', mul([[1, 1], [0, 1]], [[1, 1], [0, 1]])[0][1], [1 * 1]);
  expectNumber('Work out {m:frac(7^3-1, 6)}', (7 ** 3 - 1) / 6, [7 ** 3 - 1]);
  expectConstant('{m:k(k+1)+3(k+1)=(k+1)(k+c)}', (c, k) => k * (k + 1) + 3 * (k + 1) - (k + 1) * (k + c), 3, [4]);
  expectConstant('{m:(k+1)^2-k^2=2k+c}', (c, k) => (k + 1) ** 2 - k ** 2 - (2 * k + c), 1);
  // lesson 1
  expectNumber('Work out the left side when {m:n=3}', sumTo(3, (r) => 2 * r - 1), [2 * 3 - 1]);
  expectNumber('Work out this term when {m:k=6}', 7 ** 3, [6 ** 3, 7 ** 2]);
  expectNumber('{m:sum(r=1, n)3r=frac(3n(n+1), 2)}. Work out the right side', (3 * 1 * 2) / 2, [3 * 1 * 2]);
  expectNumber('{m:sum(r=1, n)r(r+1)=frac(n(n+1)(n+2), 3)}. Work out the right side', (1 * 2 * 3) / 3, [1 * 2 * 3]);
  expectNumber('How many of', range(4, 10).length, [10 - 4, 10]);
  // lesson 2
  assert.equal(sumTo(5, SQUARE), 55);
  expectNumber('as 55. Work out the sum of the first 6 squares', sumTo(6, SQUARE), [55 + 5 ** 2, 55 + 6]);
  expectNumber('{m:sum(r=1, n)r^3=frac(n^2(n+1)^2, 4)}. Work out the right side when {m:n=5}', sumTo(5, CUBE), [25 * 36, sumTo(4, CUBE)]);
  expectNumber('the next term is {m:(k+1)(k+2)}', 4 * 5, [3 * 4, 4 * 4]);
  expectConstant('{m:frac(k(k+3), 2)+(k+2)=frac((k+1)(k+c), 2)}', (c, k) => (k * (k + 3)) / 2 + (k + 2) - ((k + 1) * (k + c)) / 2, 4, [5]);
  assert.equal(sumTo(5, (r) => 2 ** r), 62);
  expectNumber('as 62. Work out the sum of the first 6 terms', sumTo(6, (r) => 2 ** r), [62 + 2 ** 5, 62 + 6]);
  // lesson 3
  expectNumber('(n-1)2^(n+1)+2}. Work out the right side when {m:n=4}', sumTo(4, (r) => r * 2 ** r), [(4 - 1) * 2 ** 4 + 2, 4 * 2 ** 5 + 2]);
  expectNumber('the next term is {m:(k+1)2^(k+1)}', 4 * 2 ** 4, [3 * 2 ** 3, 4 * 2 ** 3]);
  expectNumber('Work out {m:frac(1, 1*2)+frac(1, 2*3)+frac(1, 3*4)}', sumTo(3, (r) => 1 / (r * (r + 1))), [1 / 12, 1 / 2 + 1 / 3 + 1 / 4]);
  expectNumber('{m:frac(3, 4)+frac(1, 20)}', 3 / 4 + 1 / 20, [(3 + 1) / (4 + 20)]);
  expectNumber('{m:sum(r=1, n)3^(r-1)=frac(3^n-1, 2)}. Work out', sumTo(5, (r) => 3 ** (r - 1)), [243 / 2, 243 / 2 - 1]);
  expectConstant('{m:(2k-1)+(k+1)=ck}', (c, k) => (2 * k - 1) + (k + 1) - c * k, 3, [2, 1]);
  // lesson 4
  expectNumber('Work out {m:frac(f(2), 6)}', (7 ** 2 - 1) / 6, [7 ** 2 - 1]);
  expectConstant('{m:9^(k+1)-9^k=c*9^k}', (c, k) => 9 ** (k + 1) - 9 ** k - c * 9 ** k, 8, [9, 1]);
  expectConstant('{m:6^(k+1)+4=6(6^k+4)-c}', (c, k) => 6 ** (k + 1) + 4 - (6 * (6 ** k + 4) - c), 20, [6 * 4, 4]);
  expectNumber('Work out {m:frac(9^3-1, 8)}', (9 ** 3 - 1) / 8, [9 ** 3 / 8]);
  expectConstant('{m:8^(k+1)-1=8(8^k-1)+c}', (c, k) => 8 ** (k + 1) - 1 - (8 * (8 ** k - 1) + c), 7, [8 + 1, -7]);
  expectConstant('{m:f(k+1)-f(k)=3k^2+3k+c}', (c, k) => ((k + 1) ** 3 + 2 * (k + 1)) - (k ** 3 + 2 * k) - (3 * k ** 2 + 3 * k + c), 3, [1]);
  // lesson 5
  const M34 = [[3, -4], [1, -1]];
  const MG = [[2, 1], [-1, 0]];
  const MH = [[3, -1], [4, -1]];
  const MJ2 = [[2, 3], [1, -1]];
  expectMatrix('Use the formula to write {m:M^3}', matrixPower(MG, 3), [matrixPower(MG, 2), MG.map((row) => row.map((x) => x ** 3))]);
  expectNumber('top right entry of {m:mat(1, 3k; 0, 1)mat(1, 3; 0, 1)} when {m:k=6}', mul([[1, 18], [0, 1]], [[1, 3], [0, 1]])[0][1], [18]);
  expectNumber('bottom left entry of {m:mat(1, 0; 5k, 1)mat(1, 0; 5, 1)} when {m:k=7}', mul([[1, 0], [35, 1]], [[1, 0], [5, 1]])[1][0], [35]);
  expectNumber('bottom right entry of {m:M^4}', matrixPower([[2, 0], [0, 3]], 4)[1][1], [3 * 4, 2 ** 4]);
  expectNumber('bottom right entry of {m:M^12}', matrixPower(MH, 12)[1][1], [-matrixPower(MH, 12)[1][1], matrixPower(MH, 12)[0][0]]);
  expectNumber('top left entry of {m:M^2=M*M}', mul(MJ2, MJ2)[0][0], [2 ** 2, mul(MJ2, MJ2)[0][1]]);
  // lesson 6
  const double = sequence((u) => 2 * u + 1, 1, 8);
  expectNumber('{m:u_(n+1)=2u_n+1} and {m:u_1=1}. Work out {m:u_6}', double[5], [2 ** 5, double[4]]);
  const threeFoldPlusTwo = sequence((u) => 3 * u + 2, 1, 8);
  assert.equal(threeFoldPlusTwo[4], 161);
  expectNumber('Use the rule to work out {m:u_6}', threeFoldPlusTwo[5], [3 * 161, 161 + 2]);
  assert.equal(double[6], 127);
  const triple = sequence((u) => 3 * u - 2, 2, 8);
  expectNumber('{m:u_(n+1)=3u_n-2} and {m:u_1=2}. Work out {m:u_4}', triple[3], [3 ** 3, 3 ** 4 + 1]);
  expectConstant('{m:3(3^(k-1)+1)-2=3^k+c}', (c, k) => 3 * (3 ** (k - 1) + 1) - 2 - (3 ** k + c), 1, [3 * 1]);
  const addFourN = sequence((u, n) => u + 4 * n, 2, 10);
  expectNumber('{m:u_(n+1)=u_n+4n} and {m:u_1=2}. Work out {m:u_7}', addFourN[6], [addFourN[5], addFourN[7]]);
  addFourN.forEach((u, i) => assert.equal(u, 2 * (i + 1) ** 2 - 2 * (i + 1) + 2, 'u_n = 2n^2 - 2n + 2'));
  expectNumber('Work out its value when {m:k=9}', 9 * 8 + 2 * 9, [9 * 8, 9 ** 2]);
  // lesson 7
  const firstComposite = range(1, 100).find((n) => !isPrime(n * n + n + 41));
  assert.deepEqual(range(1, 39).filter((n) => !isPrime(n * n + n + 41)), []);
  assert.equal(firstComposite, 40, 'the first failure is n = 40');
  assert.ok(!isPrime(41 * 41 + 41 + 41), 'n = 41 is composite too');
  expectConstant('{m:41^2+41+41=41c}', (c) => 41 * 41 + 41 + 41 - 41 * c, 43, [41, 42]);
  expectNumber('{m:P(n)}: {m:sum(r=1, n)r=frac(n(n+1), 2)+1}. Work out the right side', (1 * 2) / 2 + 1, [sumTo(1, (r) => r)]);
  expectConstant('{m:7^k-1=6m}', (c, m) => 7 * 6 * m + 6 - 6 * (7 * m + c), 1, [6]);
  // flip it
  const rValue = (a) => (n) => (n * (n + 1) * (2 * n + a)) / 6 - sumTo(n, (r) => r * (r + 2));
  assert.ok(range(1, 20).every((n) => near(rValue(7)(n), 0)));
  assert.ok(range(1, 20).some((n) => !near(rValue(9)(n), 0)));
  expectNumber('Find {m:a}. Type only the number.', 7, [9]);
  expectNumber('{m:sum(r=1, n)r*2^(r-1)=(n-1)2^n+c}', 1, [0]);
  assert.ok(range(1, 20).every((n) => near((n - 1) * 2 ** n + 1, sumTo(n, (r) => r * 2 ** (r - 1)))));
  const smallestA = range(1, 30).find((a) => range(1, 12).every((n) => (11 ** n + a) % 10 === 0));
  assert.ok([10, 19].every((a) => a !== smallestA));
  assert.ok(range(1, 12).every((n) => (11 ** n + 19) % 10 === 0), 'a = 19 also works, but is not the smallest');
  assert.ok(!range(1, 12).every((n) => (11 ** n + 10) % 10 === 0), 'a = 10 does not work');
  expectNumber('Work out the smallest positive whole number {m:a}', smallestA, [10, 19]);
  const MF = [[0, 1], [-1, 2]];
  expectMatrix('{m:M^n=mat(1-n, n; -n, 1+n)}. Find {m:M}.', MF, [[[1, 0], [0, 1]], matrixPower(MF, 2)]);
  const doublingFormula = (n) => 2 ** n + 3;
  expectNumber('{m:u_(n+1)-2u_n} has the same value', doublingFormula(6) - 2 * doublingFormula(5), [doublingFormula(6) - doublingFormula(6), 3]);
  expectNumber('Find the 10th term. Type only the number.', 10 * 12 - 9 * 11, [10 * 12, 9 * 11]);
  expectNumber('Work out that formula when {m:k=5}', (6 ** 2 * 7 ** 2) / 4, [(5 ** 2 * 6 ** 2) / 4]);
  // mixed review
  assert.equal(sumTo(7, SQUARE), 140);
  expectNumber('as 140. Work out the sum of the first 8 squares', sumTo(8, SQUARE), [140 + 7 ** 2, 140 + 8]);
  expectNumber('Work out {m:frac(6^3-1, 5)}', (6 ** 3 - 1) / 5, [6 ** 3 / 5]);
  expectNumber('bottom right entry of {m:M^3}', matrixPower([[2, 0], [0, 5]], 3)[1][1], [5 * 3, 2 ** 3]);
  const fourSeq = sequence((u) => 4 * u - 3, 2, 6);
  expectNumber('The formula is {m:u_n=4^(n-1)+1}. Work out', fourSeq[3], [4 ** 3, 4 ** 4 + 1]);
  expectNumber('the next term is {m:(k+1)(k+2)(k+3)}', 4 * 5 * 6, [3 * 4 * 5]);
  expectConstant('{m:4^(k+1)-1=4(4^k-1)+c}', (c, k) => 4 ** (k + 1) - 1 - (4 * (4 ** k - 1) + c), 3, [4, -3]);
  const MJ = [[2, 1], [0, 2]];
  expectMatrix('Use the formula to write {m:M^4}', matrixPower(MJ, 4), [matrixPower(MJ, 3)]);
  expectNumber('Work out the right side when {m:n=9}', 9 / 10, [1 / 10, 1 / (9 * 10)]);
  expectNumber('Work out {m:frac(5^3+2*5, 3)}', (5 ** 3 + 2 * 5) / 3, [5 ** 3 + 2 * 5]);
  // exam style
  const exam = (n) => sumTo(n, (r) => r * (r + 3));
  expectNumber('frac(n(n+1)(n+5), 3)}. Work out the right side when', exam(1), [(1 * 2 * 6)]);
  assert.equal(exam(4), 60);
  expectNumber('as 60. Use it to work out the sum of the first 5 terms', exam(5), [60 + 4 * 7, 60 + 8]);
  const f = (n) => 4 ** n + 6 * n - 1;
  expectNumber('Work out {m:frac(f(4), 9)}', f(4) / 9, [f(4)]);
  const ME = [[4, -9], [1, -2]];
  expectMatrix('{m:M=mat(4, -9; 1, -2)}. Work out {m:M^2}.', matrixPower(ME, 2), [ME.map((row) => row.map((x) => x ** 2))]);
  expectNumber('Work out the bottom right entry of {m:M^9}', matrixPower(ME, 9)[1][1], [-matrixPower(ME, 9)[1][1], matrixPower(ME, 9)[0][1]]);
  expectNumber('{m:u_(n+1)=2u_n+3} and {m:u_1=1}. Work out {m:u_5}', sequence((u) => 2 * u + 3, 1, 5)[4], [2 * 29, 29 + 3]);
  expectNumber('Work out the sum of the first 5 terms as a fraction', sumTo(5, (r) => 1 / ((2 * r - 1) * (2 * r + 1))), [1 / 99, 5 / 9]);

  const left = typed.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 70));
  assert.deepEqual(left, [], 'typed questions not recomputed above');
});

test('the 4-term sequence slips are the numbers the message names', () => {
  // 4u - 3 from 2: 2, 5, 17, 65; 4^3 = 64 is the formula without its +1, and 4^4 + 1 = 257 puts n in the power
  assert.deepEqual(sequence((u) => 4 * u - 3, 2, 4), [2, 5, 17, 65]);
  assert.deepEqual([4 ** 3, 4 ** 4 + 1], [64, 257]);
});

test('no wrong answer with its own message is also a right answer, and every message says something', () => {
  const clashes = [];
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      if (matches(wrong.value, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong.value}" is also right for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 25, `message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(clashes, []);
  const withMessages = typed.filter((question) => question.wrongs.length > 0).length;
  assert.ok(withMessages >= typed.length - 4, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('every accepted answer is accepted by the checker in its own mode, and the modes are only value or matrix', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))].sort(), ['matrix', 'value']);
  for (const question of typed.filter((entry) => entry.mode === 'matrix')) assert.doesNotMatch(plain(question.text), /order|defined/i, 'a grid never shows the size of an answer the question asks about');
});

// ---- the multiple-choice questions ----
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const mathOf = (optionText) => /^It is \{m:([^{}]+)\}$/.exec(optionText)?.[1];

test('the formula options of the multiple-choice questions are true or false for every k, as the question says', () => {
  const rightAndWrong = (fragment, truth, formulas) => {
    const question = choices.find((entry) => plain(entry.text).includes(plain(fragment)));
    assert.ok(question, fragment);
    const options = optionsOf(question);
    assert.equal(options.length, formulas.length, fragment);
    options.forEach((option, i) => {
      const everywhere = range(1, 12).every((k) => near(formulas[i](k), truth(k)));
      assert.equal(everywhere, option.correct, `${fragment}: option ${i + 1} (${mathOf(option.text)}) should ${option.correct ? '' : 'not '}equal the truth`);
    });
  };
  // the formula frac(n(n+1), 2) with n = k + 1 (the other two options put k, or only one k + 1, in)
  rightAndWrong('which expression must the working finish with', (k) => (k + 1) * (2 * (k + 1) + 1), [(k) => (k + 1) * (2 * k + 3), (k) => k * (2 * k + 1), (k) => (k + 1) * (2 * k + 1)]);
  // (5^k - 1)/4 + 5^k
  rightAndWrong('Which is equal to {m:frac(5^k-1, 4)+5^k}?', (k) => (5 ** k - 1) / 4 + 5 ** k, [(k) => (5 * 5 ** k - 1) / 4, (k) => (4 * 5 ** k - 1) / 4, (k) => (5 ** (2 * k) - 1) / 4]);
  // 3^(k+1) * 3k
  rightAndWrong('Which is equal to {m:3^(k+1)*3k}?', (k) => 3 ** (k + 1) * 3 * k, [(k) => k * 3 ** (k + 2), (k) => k * 3 ** (k + 1), (k) => k * 3 ** (2 * k + 2)]);
});

test('the first lines of a step are true or false for the claim made about them', () => {
  // sum of squares: the (k+1)th term is (k+1)^2, not k^2 and not k+1
  for (const k of range(1, 12)) {
    assert.equal(sumTo(k + 1, SQUARE), sumTo(k, SQUARE) + (k + 1) ** 2);
    assert.notEqual(sumTo(k + 1, SQUARE), sumTo(k, SQUARE) + k ** 2);
    assert.notEqual(sumTo(k + 1, SQUARE), sumTo(k, SQUARE) + (k + 1));
  }
  // sequence 2u + 1: u_(k+1) = 2u_k + 1 with u_k = 2^k - 1 gives 2^(k+1) - 1; u_k + 1 does not
  for (const k of range(1, 12)) {
    assert.equal(2 * (2 ** k - 1) + 1, 2 ** (k + 1) - 1);
    assert.notEqual((2 ** k - 1) + 1, 2 ** (k + 1) - 1);
  }
  // matrix powers: M^k M is M^(k+1); M^k + M and M^k M^k are not (for M = mat(3, -4; 1, -1)), and for the diagonal matrix in the mixed review
  const formulaM = (n) => [[1 + 2 * n, -4 * n], [n, 1 - 2 * n]];
  const diagonal = (n) => [[2 ** n, 0], [0, 5 ** n]];
  const sum = (a, b) => a.map((row, i) => row.map((x, j) => x + b[i][j]));
  // M^k M^k is M^(2k), which is M^(k+1) only for k = 1, so the message about it holds from k = 2
  for (const k of range(2, 10)) assert.ok(!sameMatrix(mul(formulaM(k), formulaM(k)), formulaM(k + 1)), `k=${k}`);
  for (const k of range(1, 10)) {
    assert.ok(sameMatrix(mul(formulaM(k), [[3, -4], [1, -1]]), formulaM(k + 1)));
    assert.ok(!sameMatrix(sum(formulaM(k), [[3, -4], [1, -1]]), formulaM(k + 1)));
    assert.ok(sameMatrix(mul(diagonal(k), [[2, 0], [0, 5]]), diagonal(k + 1)));
    assert.ok(!sameMatrix(sum(diagonal(k), [[2, 0], [0, 5]]), diagonal(k + 1)));
  }
  // the divisibility step: 7(7^k - 1) is 7^(k+1) - 7, so the 6 must be added; 7 is not a multiple of 6
  for (const k of range(1, 12)) {
    assert.equal(7 ** (k + 1) - 1, 7 * (7 ** k - 1) + 6);
    assert.notEqual(7 ** (k + 1) - 1, 7 * (7 ** k - 1));
  }
  assert.equal(7 * (7 - 1), 42);
  assert.equal(7 ** 2 - 1, 48);
  assert.equal(7 % 6, 1);
});

test('the spot-the-mistake claims are true: each wrong line fails a test value, and each right line holds', () => {
  const half = (k) => (k * (k + 1)) / 2;
  // Cara: half(k) + (k+1) is (k+1)(k+2)/2, and not (k+1)(k+1)/2; at k = 1 they are 3 and 2
  assert.deepEqual([half(1) + 2, (2 * 2) / 2], [3, 2]);
  for (const k of range(1, 12)) { assert.equal(half(k) + (k + 1), ((k + 1) * (k + 2)) / 2); assert.notEqual(half(k) + (k + 1), ((k + 1) * (k + 1)) / 2); }
  // the worked example and a question: the step works for "sum = half(n) + 1" and the basis fails (1 against 2); false for every n
  for (const k of range(1, 12)) assert.equal(half(k) + 1 + (k + 1), half(k + 1) + 1);
  assert.deepEqual([sumTo(1, (r) => r), half(1) + 1], [1, 2]);
  assert.ok(range(1, 30).every((n) => sumTo(n, (r) => r) !== half(n) + 1));
  // Ben: sum of 2r = n(n+1) + 5: the step works and the basis fails (2 against 7); false for every n
  for (const k of range(1, 12)) assert.equal(k * (k + 1) + 5 + 2 * (k + 1), (k + 1) * (k + 2) + 5);
  assert.deepEqual([sumTo(1, (r) => 2 * r), 1 * 2 + 5], [2, 7]);
  assert.ok(range(1, 30).every((n) => sumTo(n, (r) => 2 * r) !== n * (n + 1) + 5));
  // the exam student: sum of 2r-1 = n^2 + 3: the step works and the basis fails (1 against 4); false for every n
  for (const k of range(1, 12)) assert.equal(k ** 2 + 3 + (2 * k + 1), (k + 1) ** 2 + 3);
  assert.deepEqual([sumTo(1, (r) => 2 * r - 1), 1 ** 2 + 3], [1, 4]);
  assert.ok(range(1, 30).every((n) => sumTo(n, (r) => 2 * r - 1) !== n * n + 3));
  // Eve: for M = mat(1, 1; 0, 1), M^2 + M has 2 on its diagonal and M^3 has 1
  const M = [[1, 1], [0, 1]];
  assert.deepEqual(mul(M, M).map((row, i) => row.map((x, j) => x + M[i][j])), [[2, 3], [0, 2]]);
  assert.deepEqual(matrixPower(M, 3), [[1, 3], [0, 1]]);
  // Faye: adding k^3 at k = 2 gives 17, but the sum to 3 terms is 36 (and the right line gives 9 + 27)
  assert.deepEqual([sumTo(2, CUBE) + 2 ** 3, sumTo(3, CUBE), sumTo(2, CUBE) + 3 ** 3], [17, 36, 36]);
  // Gus: 39 cases are not a proof
  assert.ok(range(1, 39).every((n) => isPrime(n * n + n + 41)) && !isPrime(40 * 40 + 40 + 41));
  assert.equal(40 * 40 + 40 + 41, 41 * 41);
});

// ---- every result the page proves, and the working in each step ----
test('every result proved on the page is true for n = 1 to 25, and each line of its step holds for k = 1 to 15', () => {
  for (const n of range(1, 25)) {
    assert.equal(sumTo(n, (r) => r), (n * (n + 1)) / 2);
    assert.equal(sumTo(n, (r) => 2 * r - 1), n * n);
    assert.equal(sumTo(n, SQUARE), (n * (n + 1) * (2 * n + 1)) / 6);
    assert.equal(sumTo(n, CUBE), (n * n * (n + 1) * (n + 1)) / 4);
    assert.equal(sumTo(n, (r) => 2 * r), n * (n + 1));
    assert.equal(sumTo(n, (r) => 3 * r - 2), (n * (3 * n - 1)) / 2);
    assert.equal(sumTo(n, (r) => 4 * r - 1), n * (2 * n + 1));
    assert.equal(sumTo(n, (r) => r + 1), (n * (n + 3)) / 2);
    assert.equal(sumTo(n, (r) => r * (3 * r - 1)), n * n * (n + 1));
    assert.ok(near(sumTo(n, (r) => 1 / ((2 * r - 1) * (2 * r + 1))), n / (2 * n + 1)));
    assert.equal(sumTo(n, (r) => r * 2 ** r), (n - 1) * 2 ** (n + 1) + 2);
    assert.ok(near(sumTo(n, (r) => 1 / (r * (r + 1))), n / (n + 1)));
    assert.equal(sumTo(n, (r) => 3 ** (r - 1)), (3 ** n - 1) / 2);
    assert.equal(sumTo(n, (r) => r * (r + 3)), (n * (n + 1) * (n + 5)) / 3);
    assert.equal(sumTo(n, (r) => r * (r + 1)), (n * (n + 1) * (n + 2)) / 3);
    assert.equal(sumTo(n, (r) => r * (r + 1) * (r + 2)), (n * (n + 1) * (n + 2) * (n + 3)) / 4);
    assert.equal(sumTo(n, (r) => r * (r + 2)), (n * (n + 1) * (2 * n + 7)) / 6);
    assert.equal(sumTo(n, (r) => r * 2 ** (r - 1)), (n - 1) * 2 ** n + 1);
    assert.equal(sumTo(n, (r) => r * (r + 1)) + 0, (n * (n + 1) * (n + 2)) / 3);
  }
  for (const k of range(1, 15)) {
    const sumSquares = (n) => (n * (n + 1) * (2 * n + 1)) / 6;
    assert.equal(sumSquares(k) + (k + 1) ** 2, ((k + 1) * (k + 2) * (2 * k + 3)) / 6);
    assert.equal(2 * k ** 2 + 7 * k + 6, (k + 2) * (2 * k + 3));
    assert.equal(sumSquares(k) + (k + 1) ** 2, ((k + 1) * (2 * k ** 2 + 7 * k + 6)) / 6);
    assert.equal((k * k * (k + 1) ** 2) / 4 + (k + 1) ** 3, ((k + 1) ** 2 * (k + 2) ** 2) / 4);
    assert.equal(k ** 2 + 4 * (k + 1), (k + 2) ** 2);
    assert.equal((k * (3 * k - 1)) / 2 + 3 * (k + 1) - 2, ((k + 1) * (3 * k + 2)) / 2);
    assert.equal((k - 1) * 2 ** (k + 1) + 2 + (k + 1) * 2 ** (k + 1), k * 2 ** (k + 2) + 2);
    assert.equal((2 ** (k + 1)) * 2 * k, k * 2 ** (k + 2));
    assert.ok(near(k / (k + 1) + 1 / ((k + 1) * (k + 2)), (k + 1) / (k + 2)));
    assert.equal(k * (k + 2) + 1, (k + 1) ** 2);
    assert.ok(near(k / (2 * k + 1) + 1 / ((2 * k + 1) * (2 * k + 3)), (k + 1) / (2 * k + 3)));
    assert.equal(k * (2 * k + 3) + 1, (2 * k + 1) * (k + 1));
    assert.equal((k * (k + 3)) / 2 + (k + 2), ((k + 1) * (k + 4)) / 2);
    assert.equal(k * (k + 3) + 2 * (k + 2), (k + 1) * (k + 4));
    assert.equal((k * (3 * k - 1)) / 2 + 0, (k * (3 * k - 1)) / 2);
    assert.equal((5 ** k - 1) / 4 + 5 ** k, (5 ** (k + 1) - 1) / 4);
    assert.equal((3 ** k - 1) / 2 + 3 ** k, (3 ** (k + 1) - 1) / 2);
    assert.equal((k * (k + 1) * (k + 5)) / 3 + (k + 1) * (k + 4), ((k + 1) * (k + 2) * (k + 6)) / 3);
    assert.equal(k * (k + 5) + 3 * (k + 4), k ** 2 + 8 * k + 12);
    assert.equal(k ** 2 + 8 * k + 12, (k + 2) * (k + 6));
    assert.equal(k * (k - 1) + 2 * k, k * (k + 1));
    assert.equal(k ** 2 + 2 * k + 1, (k + 1) ** 2);
  }
});

test('every divisibility result is true, and each rewriting of f(k+1) in a step is exact', () => {
  // up to 15 only: larger powers are not exact whole numbers in floating point
  for (const n of range(1, 15)) {
    assert.equal((7 ** n - 1) % 6, 0);
    assert.equal((5 ** n + 3) % 4, 0);
    assert.equal((4 ** n - 1) % 3, 0);
    assert.equal((4 ** n + 6 * n - 1) % 9, 0);
    assert.equal((n ** 3 + 2 * n) % 3, 0);
    assert.equal((9 ** n - 1) % 8, 0);
    assert.equal((8 ** n - 1) % 7, 0);
    assert.equal((7 ** n + 5) % 6, 0);
    assert.equal((11 ** n + 9) % 10, 0);
    assert.equal((6 ** n - 1) % 5, 0);
  }
  for (const k of range(1, 15)) {
    assert.equal(7 ** (k + 1) - 7 ** k, 6 * 7 ** k);
    assert.equal(5 ** (k + 1) + 3, 5 * (5 ** k + 3) - 12);
    assert.equal(6 ** (k + 1) + 4, 6 * (6 ** k + 4) - 20);
    assert.equal(9 ** (k + 1) - 9 ** k, 8 * 9 ** k);
    for (const m of range(1, 6)) assert.equal(5 ** (k + 1) + 3 - 12 + 12, 5 * (5 ** k + 3) - 12, `m=${m}`);
    assert.equal(4 ** (k + 1) - 1, 4 * (4 ** k - 1) + 3);
    const f = (n) => 4 ** n + 6 * n - 1;
    assert.equal(f(k + 1), 4 * f(k) - 9 * (2 * k - 1));
    assert.equal(f(k + 1) - 4 * f(k), -18 * k + 9);
    assert.equal((k + 1) ** 3 + 2 * (k + 1) - (k ** 3 + 2 * k), 3 * (k ** 2 + k + 1));
    assert.equal(8 ** (k + 1) - 1, 8 * (8 ** k - 1) + 7);
    for (const m of range(1, 8)) assert.equal(7 * 6 * m + 6, 6 * (7 * m + 1));
    // with 5^k + 3 = 4m, 5^(k+1) + 3 = 4(5m - 3)
    for (const m of range(1, 8)) assert.equal(5 * 4 * m - 12, 4 * (5 * m - 3));
  }
  // the worked examples' first cases and the faded numbers
  assert.deepEqual([7 - 1, 5 + 3, 4 - 1, 4 + 6 - 1], [6, 8, 3, 9]);
  assert.deepEqual([4 ** 2 - 1, 4 ** 3 - 1, 4 * 15 + 3, 63 / 3], [15, 63, 63, 21]);
  assert.deepEqual([7 + 5, 49 + 5, 343 + 5, 12 / 6, 54 / 6, 348 / 6], [12, 54, 348, 2, 9, 58]);
});

test('every matrix power on the page is true, and the entries of each step product are exact', () => {
  const formulas = [
    [[[1, 1], [0, 1]], (n) => [[1, n], [0, 1]]],
    [[[3, -4], [1, -1]], (n) => [[1 + 2 * n, -4 * n], [n, 1 - 2 * n]]],
    [[[1, 0], [2, 1]], (n) => [[1, 0], [2 * n, 1]]],
    [[[2, 0], [0, 3]], (n) => [[2 ** n, 0], [0, 3 ** n]]],
    [[[2, 0], [0, 5]], (n) => [[2 ** n, 0], [0, 5 ** n]]],
    [[[2, 1], [0, 2]], (n) => [[2 ** n, n * 2 ** (n - 1)], [0, 2 ** n]]],
    [[[2, -1], [1, 0]], (n) => [[n + 1, -n], [n, 1 - n]]],
    [[[4, -9], [1, -2]], (n) => [[1 + 3 * n, -9 * n], [n, 1 - 3 * n]]],
    [[[0, 1], [-1, 2]], (n) => [[1 - n, n], [-n, 1 + n]]],
    [[[2, 1], [-1, 0]], (n) => [[1 + n, n], [-n, 1 - n]]],
    [[[3, -1], [4, -1]], (n) => [[1 + 2 * n, -n], [4 * n, 1 - 2 * n]]],
    [[[1, 2], [0, 1]], (n) => [[1, 2 * n], [0, 1]]],
  ];
  for (const [matrix, formula] of formulas) for (const n of range(1, 14)) assert.ok(sameMatrix(matrixPower(matrix, n), formula(n)), `${JSON.stringify(matrix)} to the power ${n}`);
  for (const k of range(1, 15)) {
    // M = mat(3, -4; 1, -1): the four entries of M^k M, as the page writes them
    assert.deepEqual(mul([[1 + 2 * k, -4 * k], [k, 1 - 2 * k]], [[3, -4], [1, -1]]), [[3 + 2 * k, -4 - 4 * k], [k + 1, -1 - 2 * k]]);
    assert.deepEqual([3 * (1 + 2 * k) - 4 * k, -4 * (1 + 2 * k) + 4 * k, 3 * k + 1 - 2 * k, -4 * k - (1 - 2 * k)], [3 + 2 * k, -4 - 4 * k, k + 1, -1 - 2 * k]);
    // M = mat(2, -1; 1, 0)
    assert.deepEqual(mul([[k + 1, -k], [k, 1 - k]], [[2, -1], [1, 0]]), [[k + 2, -(k + 1)], [k + 1, -k]]);
    assert.deepEqual([2 * (k + 1) - k, 2 * k + 1 - k], [k + 2, k + 1]);
    // M = mat(4, -9; 1, -2), the exam matrix
    assert.deepEqual(mul([[1 + 3 * k, -9 * k], [k, 1 - 3 * k]], [[4, -9], [1, -2]]), [[3 * k + 4, -9 * (k + 1)], [k + 1, -(3 * k + 2)]]);
    assert.deepEqual([4 * (1 + 3 * k) - 9 * k, -9 * (1 + 3 * k) + 18 * k, 4 * k + 1 - 3 * k, -9 * k - 2 * (1 - 3 * k)], [3 * k + 4, -9 * (k + 1), k + 1, -(3 * k + 2)]);
    // the step products of the check questions
    assert.deepEqual(mul([[1, 3 * k], [0, 1]], [[1, 3], [0, 1]]), [[1, 3 * k + 3], [0, 1]]);
    assert.deepEqual(mul([[1, 0], [5 * k, 1]], [[1, 0], [5, 1]]), [[1, 0], [5 * k + 5, 1]]);
    // the faded example, and the first worked example
    assert.deepEqual(mul([[1, 0], [2 * k, 1]], [[1, 0], [2, 1]]), [[1, 0], [2 * k + 2, 1]]);
    assert.deepEqual(mul([[1, k], [0, 1]], [[1, 1], [0, 1]]), [[1, k + 1], [0, 1]]);
  }
  assert.deepEqual([2 * 4, 8 * 1 + 1 * 2, 2 * 5], [8, 10, 10]);
});

test('every sequence formula on the page is true, and each rewriting in a step is exact', () => {
  const doubling = sequence((u) => 2 * u + 1, 1, 20);
  const tripling = sequence((u) => 3 * u - 2, 2, 20);
  const growing = sequence((u, n) => u + 2 * n, 0, 20);
  const quadrupling = sequence((u) => 4 * u - 3, 2, 12);
  doubling.forEach((u, i) => assert.equal(u, 2 ** (i + 1) - 1));
  tripling.forEach((u, i) => assert.equal(u, 3 ** i + 1));
  growing.forEach((u, i) => assert.equal(u, (i + 1) * i));
  quadrupling.forEach((u, i) => assert.equal(u, 4 ** i + 1));
  for (const k of range(1, 15)) {
    assert.equal(2 * (2 ** k - 1) + 1, 2 ** (k + 1) - 1);
    assert.equal(3 * (3 ** (k - 1) + 1) - 2, 3 ** k + 1);
    assert.equal(3 ** ((k + 1) - 1) + 1, 3 ** k + 1);
    assert.equal(3 * 3 ** (k - 1), 3 ** k);
  }
  assert.deepEqual(tripling.slice(0, 5), [2, 4, 10, 28, 82]);
  const doublingAndThree = sequence((u) => 2 * u + 3, 1, 20);
  doublingAndThree.forEach((u, i) => assert.equal(u, 2 ** (i + 2) - 3));
  assert.deepEqual(doublingAndThree.slice(0, 5), [1, 5, 13, 29, 61]);
  const fiveFold = sequence((u) => 5 * u + 4, 4, 12);
  fiveFold.forEach((u, i) => assert.equal(u, 5 ** (i + 1) - 1));
  for (const k of range(1, 12)) {
    assert.equal(2 * (2 ** (k + 1) - 3) + 3, 2 ** (k + 2) - 3);
    assert.equal(5 * (5 ** k - 1) + 4, 5 ** (k + 1) - 1);
    assert.equal(2 * (2 ** (k - 1) + 3) - 3, 2 ** k + 3);
    assert.equal(3 ** (k + 1) + 6 - 6, 3 ** (k + 1));
    assert.equal((2 ** (k + 1) + 3) - 2 * (2 ** k + 3), -3);
  }
  assert.deepEqual(growing.slice(0, 8), [0, 2, 6, 12, 20, 30, 42, 56]);
  assert.deepEqual(doubling.slice(0, 8), [1, 3, 7, 15, 31, 63, 127, 255]);
  // the rule from the formula in the flip-it section: u_n = 3^n + 2 gives u_(n+1) = 3u_n - 4
  for (const n of range(1, 15)) assert.equal(3 ** (n + 1) + 2, 3 * (3 ** n + 2) - 4);
  assert.deepEqual([3 ** 1 + 2, 3 ** 2 + 2, 3 * 5 - 4], [5, 11, 11]);
  // S_n = n(n+2): the 10th term
  assert.equal(10 * 12 - 9 * 11, 21);
  assert.deepEqual(matrixPower([[2, -1], [1, 0]], 1), [[2, -1], [1, 0]]);
});

test('the worked example in the flip-it section finds a = 2, and the matrix and sum are consistent', () => {
  for (const n of range(1, 15)) assert.equal(sumTo(n, (r) => r * (r + 1)), (n * (n + 1) * (n + 2)) / 3);
  for (const n of range(1, 15)) assert.equal(sumTo(n, (r) => r * (3 * r - 1)), n * n * (n + 1));
  assert.equal(sumTo(1, (r) => r * (3 * r - 1)), 2);
  assert.equal(sumTo(2, (r) => r * (3 * r - 1)), 12);
  assert.equal(2 ** 2 * 3, 12);
  assert.deepEqual(matrixPower([[2, -1], [1, 0]], 2), [[3, -2], [2, -1]]);
});

// ---- plain-number arithmetic anywhere on the page ----
/** The value of a digits-only expression such as "frac(4*11, 2)", "7^3-1", "(-4)*1" or "3(1+2)"; undefined if it has any letter. */
function numericValue(source) {
  let text = source.replace(/\s+/g, '');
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
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 120, `only ${checked} number equations were checked`);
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
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 7);
});

// ---- structure ----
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
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 9);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the result back to the unknown', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spot.match(/<div class="q"/g) ?? []).length >= 6, 'six spot-the-mistake questions');
  assert.equal((spot.match(/data-type="mc"/g) ?? []).length, (spot.match(/<div class="q"/g) ?? []).length);
  const mixed = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixed.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  assert.ok(typed.length >= 55 && choices.length >= 20 && proofs.length >= 5, `${typed.length} typed, ${choices.length} multiple-choice, ${proofs.length} proofs`);
  const flip = SOURCE.split('<h2>Check your knowledge: flip it</h2>')[1].split('</section>')[0];
  assert.ok((flip.match(/<div class="q"/g) ?? []).length >= 6, 'six flip-it questions');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, followed by its own check set', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6', '7']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
    assert.match(chunk, /<h3>Worked example/, `${heading}: titled worked example`);
  }
  const lessonThenCheck = [...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)];
  assert.equal(lessonThenCheck.length, 7);
});

test('every worked proof in a lesson writes the four parts, and the conclusion says "by induction"', () => {
  const lessons = SOURCE.split(/(?=<section[ >])/).filter((chunk) => /<h2>\d+\.\s/.test(chunk));
  for (const lesson of lessons) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(lesson)[1];
    if (/^7\./.test(heading)) continue; // lesson 7 shows bad proofs on purpose
    for (const worked of lesson.split('<div class="worked">').slice(1)) {
      const body = worked.split('</div>')[0];
      for (const part of ['Basis.', 'Assumption.', 'Step.', 'Conclusion.']) assert.ok(body.includes(`<b>${part}</b>`), `${heading}: ${part}`);
      assert.match(body, /by induction/, `${heading}: by induction`);
    }
  }
});

test('every exam part has a mark scheme with one line for each mark, and the marks in its text agree', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 200)));
  assert.ok(parts.length >= 12, `${parts.length} exam parts`);
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.ok(totalMarks >= 35, `${totalMarks} marks in all`);
  const proofParts = parts.filter((part) => part.type === 'show');
  assert.ok(proofParts.length >= 6, `${proofParts.length} written proofs in the exam section`);
  for (const proof of proofParts) {
    const solution = /<div class="solution">([\s\S]*?)<ul class="markscheme">/.exec(proof.block)[1];
    assert.match(plain(solution), /by induction|not a proof|chain of cases never starts/i, 'a written model answer ends properly');
  }
});

test('the page names the boards, the calculator advice and the later topic, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Check your own board&rsquo;s specification/);
  assert.doesNotMatch(SOURCE, /AQA|Edexcel|OCR/, 'no exam board is named: the page cannot vouch for what each board sets');
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.deepEqual([...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]), Object.keys(FIGURES), 'each figure is on the page once, in order');
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/proof-methods.html', 'sums-of-series.html', 'matrices-arithmetic.html']);
  const folders = { '../a-level/': join(ROOT, 'src', 'pages', 'courses', 'a-level') };
  for (const link of links) {
    const folder = link.startsWith('../a-level/') ? folders['../a-level/'] : join(ROOT, 'src', 'pages', 'courses', 'further-pure');
    assert.ok(readFileSync(join(folder, link.split('/').pop()), 'utf8').length > 0, link);
  }
});

test('the page covers the syllabus row (sums, divisibility, matrix powers, and nth terms for OCR MEI) and leaves the later topic alone', () => {
  const words = plain(SOURCE);
  for (const word of ['basis', 'assumption', 'step', 'conclusion', 'divisible', 'matrix', 'sequence', 'sum']) assert.ok(words.includes(word), word);
  // inequalities, derivatives and factorials belong to "Induction beyond the three standard contexts": named once, in the boards note, as the next topic
  const mentions = [...words.matchAll(/(inequalit|derivative|factorial)/gi)];
  assert.ok(mentions.length <= 4, `${mentions.length} mentions of the later topic's contexts`);
  assert.doesNotMatch(SOURCE, /data-answers="[^"]*[<>]/, 'no inequality is the answer to a question');
});

test('the dominoes: the first one falls only when the basis is true, and the arrows are the step', () => {
  const states = (svg) => [...svg.matchAll(/data-domino="([^"]*)" data-state="(\w+)"/g)].map((found) => [found[1], found[2]]);
  const steps = (svg) => [...svg.matchAll(/data-step="(\d),(\d)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  const names = ['P(1)', 'P(2)', 'P(3)', 'P(k)', 'P(k+1)'];
  const [works, fails] = [FIGURES['induction-dominoes'](), FIGURES['induction-no-basis']()];
  assert.deepEqual(states(works), names.map((name, at) => [name, at === 0 ? 'tipping' : 'upright']));
  assert.deepEqual(states(fails), names.map((name) => [name, 'upright']), 'with a false basis no domino falls');
  assert.deepEqual(steps(works), [[4, 5]], 'one arrow, from P(k) to P(k+1)');
  assert.deepEqual(steps(fails), [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], 'every step works');
  assert.ok(works.includes('>P(1) is true</text>') && fails.includes('>P(1) is false</text>'));
  const first = SOURCE.indexOf('{fig:induction-dominoes}');
  assert.ok(SOURCE.indexOf('Every induction proof has four parts') < first && first < SOURCE.indexOf('The basis makes the first domino fall'));
  const second = SOURCE.indexOf('{fig:induction-no-basis}');
  assert.ok(SOURCE.indexOf('The chain needs its first domino') < second && second < SOURCE.indexOf('Worked example: a step that works and a basis that fails'));
});
