// Checks for the Further Pure "Induction beyond the three standard contexts" page
// (src/pages/courses/further-pure/induction-further.html) that a general test cannot make. Nothing here reads a result from
// the page's own method: every typed answer is worked out again from the statement printed in the question (adding terms
// one at a time, running the rule of a sequence, differentiating with a small exact engine, trying values of n), every wrong
// answer that has a message is shown to be a real slip (a value worked out from the slip, or a constant that fails the
// identity it claims to satisfy), every result the page proves is checked for many values of n (with exact BigInt
// arithmetic where factorials grow), every line of each step is checked for many values of k, and every plain-number sum in
// a hint, message, solution or mark scheme is added up again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES, BASIS, powerOfBracket, lineBelow, CROSSING_X } from '../src/book/further/figures/induction-further.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'induction-further.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const sumTo = (high, term, low = 1) => { let total = 0; for (let r = low; r <= high; r += 1) total += term(r); return total; };
/** "-19", "3/4", "0.5" as a number. */
const valueOf = (text) => { const [top, bottom] = text.split('/'); return bottom === undefined ? Number(top) : Number(top) / Number(bottom); };
const factorial = (n) => { let product = 1; for (let i = 2; i <= n; i += 1) product *= i; return product; };
const bigFactorial = (n) => { let product = 1n; for (let i = 2n; i <= BigInt(n); i += 1n) product *= i; return product; };
const bigSum = (high, term) => { let total = 0n; for (let r = 1; r <= high; r += 1) total += term(BigInt(r)); return total; };
/** The terms u_1 ... u_count of a sequence with the given first term and rule u_(n+1) = rule(u_n, n). */
const sequence = (first, rule, count) => { const terms = [first]; while (terms.length < count) terms.push(rule(terms[terms.length - 1], terms.length)); return terms; };

/**
 * A derivative engine for p(x) e^(a x), p a polynomial given by its coefficients [c0, c1, ...]:
 * d/dx (p e^(ax)) = (p' + a p) e^(ax). With a = 0 it differentiates a plain polynomial.
 */
const differentiateTimesExponential = (coefficients, a) => {
  const result = coefficients.map((c) => a * c);
  coefficients.forEach((c, power) => { if (power > 0) result[power - 1] += power * c; });
  return result;
};
const nthDerivative = (coefficients, a, n) => { let current = coefficients; for (let i = 0; i < n; i += 1) current = differentiateTimesExponential(current, a); return current; };
const sameCoefficients = (a, b) => { const length = Math.max(a.length, b.length); return range(0, length - 1).every((i) => near(a[i] ?? 0, b[i] ?? 0)); };
/** The nth derivative of ln x as a single term c x^p, by repeated differentiation of x^(-1) (the first derivative). */
const lnDerivative = (n) => { let c = 1; let p = -1; for (let i = 1; i < n; i += 1) { c *= p; p -= 1; } return { c, p }; };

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

test('every typed number answer is worked out again from the question, and each wrong answer is a real slip', () => {
  // warm-up and recap
  expectNumber('Work out {m:5!}.', factorial(5), [5 ** 2, 5 + 4 + 3 + 2 + 1]);
  expectNumber('Work out {m:frac(7!, 5!)}', factorial(7) / factorial(5), [7 - 5, 7]);
  const gradientOfXTimesExponential = (x) => { const h = 1e-6; const f = (t) => t * Math.exp(t); return (f(x + h) - f(x - h)) / (2 * h); };
  assert.ok(near(Math.round(gradientOfXTimesExponential(0) * 1e6) / 1e6, 1));
  expectNumber('{m:y=xe^x}. Work out the value of', Math.round(gradientOfXTimesExponential(0)), [0 * Math.exp(0)]);
  expectNumber('Work out {m:2^6-6^2}.', 2 ** 6 - 6 ** 2, [2 * 6 - 6 ** 2]);
  expectNumber('Work out {m:(k+1)^2-(2k+1)} when {m:k=6}', (6 + 1) ** 2 - (2 * 6 + 1), [(6 + 1) ** 2]);
  // lesson 1
  expectNumber('Work out {m:2^n-n^2} when {m:n=8}', 2 ** 8 - 8 ** 2, [2 ** 8, 2 * 8 - 8 ** 2]);
  expectNumber('{m:2^k=64}. Work out', 2 * 64, [64 + 1]);
  expectNumber('Work out {m:2k^2-(k+1)^2} when {m:k=5}', 2 * 5 ** 2 - 6 ** 2, [(2 * 5) ** 2 - 6 ** 2, 5 ** 2 - 6 ** 2]);
  const smallestStart = (holds) => range(1, 60).find((n) => holds(n) && range(n, 80).every(holds));
  const worksFrom = (holds, slips) => slips.forEach((n) => assert.ok(!holds(n) || !range(n, 80).every(holds), `n = ${n} is not a true start`));
  const quadraticClaim = (n) => n * n > 4 * n + 1;
  worksFrom(quadraticClaim, [4, 1]);
  expectNumber('{m:n^2>4n+1} is false for', smallestStart(quadraticClaim), [4, 1]);
  expectNumber('Work out {m:4k+2} when {m:k=5}', 4 * 5 + 2, [4 * 5]);
  // lesson 2
  expectNumber('Work out {m:8!}.', factorial(8), [factorial(7) + 8, factorial(7) + 1]);
  expectNumber('{m:1*1!+2*2!+3*3!}', sumTo(3, (r) => r * factorial(r)), [sumTo(3, factorial), 3 * factorial(3)]);
  expectNumber('Work out its value when {m:k=4}', 5 * factorial(5), [5 * 5, 4 * factorial(5)]);
  const factorialBeatsTwoPower = (n) => factorial(n) > 2 ** n;
  const factorialBeatsSquare = (n) => factorial(n) > n * n;
  worksFrom(factorialBeatsSquare, [3, 1]);
  expectNumber('{m:n!>n^2} is false for {m:n=1}. Type the smallest', smallestStart(factorialBeatsSquare), [3, 1]);
  expectNumber('Work out {m:6*2^5}', 6 * 2 ** 5, [2 ** 6, 6 * 2]);
  expectNumber('Work out {m:(n+1)!-1} when {m:n=5}', factorial(6) - 1, [factorial(6), factorial(5) - 1]);
  // lesson 3: values from the derivative engine
  const xTimesExponentialDerivative = (n) => nthDerivative([0, 1], 1, n);
  expectNumber('Work out the 4th derivative when {m:x=0}', xTimesExponentialDerivative(4)[0], [0, Math.exp(0)]);
  expectNumber('Work out its value when {m:k=5}', nthDerivative([0, 0, 0, 0, 0, 1], 0, 1)[4] * 2 ** 4, [5 * 2 ** 5, 5 * 2]);
  const derivativeOfXPlusFour = differentiateTimesExponential([4, 1], 1);
  assert.deepEqual(derivativeOfXPlusFour, [5, 1]);
  expectNumber('{m:frac(d, dx)((x+4)e^x)=(x+c)e^x}', derivativeOfXPlusFour[0], [1, 4]);
  const fourthLn = lnDerivative(4);
  expectNumber('Work out the 4th derivative when {m:x=1}', fourthLn.c * 1 ** fourthLn.p, [-fourthLn.c, -factorial(4)]);
  expectNumber('in the 6th derivative', nthDerivative([1], 2, 6)[0], [2 * 6, 2 ** 5]);
  expectNumber('Work out {m:(-1)^(k-1)(-k)} when {m:k=6}', (-1) ** 5 * -6, [(-1) ** 5 * 6]);
  // lesson 4
  expectNumber('Work out {m:(1+x)^n-(1+nx)} when', (1 + 3) ** 3 - (1 + 3 * 3), [(1 + 3) ** 3, 1 + 3 * 3]);
  const productOfBrackets = (k) => { const first = [1, 1]; const second = [1, k]; const out = [0, 0, 0]; first.forEach((a, i) => second.forEach((b, j) => { out[i + j] += a * b; })); return out; };
  assert.deepEqual(productOfBrackets(5), [1, 6, 5]);
  expectNumber('=1+(k+1)x+cx^2}', productOfBrackets(5)[2], [productOfBrackets(5)[1], 1]);
  expectNumber('Work out the bound when {m:n=4}', 2 - 1 / 4, [1 / 4, 2 - 1 / 2]);
  expectNumber('Work out {m:frac(1, k)-frac(1, k+1)} when {m:k=3}', 1 / 3 - 1 / 4, [1 / (3 - 4)]);
  expectNumber('Work out {m:(1+x)^4} when', (1 + -0.5) ** 4, [(1 + -0.5) ** 3, 1 + -0.5]);
  expectNumber('Work out {m:2-frac(1, n)-sum', 2 - 1 / 3 - sumTo(3, (r) => 1 / r ** 2), [2 - 1 / 3, sumTo(3, (r) => 1 / r ** 2)]);
  // lesson 5
  assert.ok(near(sumTo(4, (r) => r / factorial(r + 1)), 119 / 120));
  expectNumber('Work out {m:S_5=S_4+frac(5, 6!)}', sumTo(5, (r) => r / factorial(r + 1)), [119 / 120 + 5 / 6, 5 / factorial(6)]);
  expectNumber('{m:u_1=4} and {m:u_(n+1)=2u_n-3}', sequence(4, (u) => 2 * u - 3, 4)[3], [sequence(4, (u) => 2 * u - 3, 4)[2]]);
  expectNumber('{m:u_n=2*3^(n-1)-1}. Work out {m:u_5}', 2 * 3 ** 4 - 1, [2 * 3 ** 4, 2 * 3 ** 5 - 1]);
  expectNumber('Work out this when {m:k=5}', 3 * (2 * 3 ** 4 - 1) + 2, [3 * (2 * 3 ** 4 - 1)]);
  expectNumber('Work out {m:S_6}', 1 - 1 / factorial(7), [1 / factorial(7), 1 - 1 / factorial(6)]);
  expectNumber('{m:u_(n+1)=u_n+2n+2}. Work out {m:u_5}', sequence(2, (u, n) => u + 2 * n + 2, 5)[4], [sequence(2, (u, n) => u + 2 * n + 2, 5)[3]]);
  // lesson 6
  const factorialBeatsSixPower = (n) => factorial(n) > 6 ** n;
  worksFrom(factorialBeatsSixPower, [13, 6]);
  assert.deepEqual([factorial(13), 6 ** 13, factorial(14), 6 ** 14], [6227020800, 13060694016, 87178291200, 78364164096]);
  expectNumber('{m:n!>6^n} is false for', smallestStart(factorialBeatsSixPower), [13, 6]);
  expectNumber('Work out {m:2k^2-(k+1)^2} when {m:k=4}', 2 * 4 ** 2 - 5 ** 2, [5 ** 2 - 2 * 4 ** 2]);
  const doubleSquareBeatsBracket = (k) => 2 * k * k >= (k + 2) ** 2;
  worksFrom(doubleSquareBeatsBracket, [4, 3]);
  expectNumber('for which {m:2k^2>=(k+2)^2} is true', smallestStart(doubleSquareBeatsBracket), [4, 3]);
  const twoPowerBeatsSquare = (n) => 2 ** n > n * n;
  const brokenClaimRight = (n) => n * n + n + 3;
  const evenSum = (n) => sumTo(n, (r) => 2 * r);
  expectNumber('Work out the right side minus the left side when {m:n=1}', brokenClaimRight(1) - evenSum(1), [brokenClaimRight(1), brokenClaimRight(1) + evenSum(1)]);
  expectNumber('For how many whole numbers {m:n} from 1 to 10', range(1, 10).filter(twoPowerBeatsSquare).length, [range(5, 10).length, 10]);
  // flip it
  const twoPowerBeatsCube = (n) => 2 ** n > n ** 3;
  assert.deepEqual(range(1, 12).filter((n) => !twoPowerBeatsCube(n)), range(2, 9));
  worksFrom(twoPowerBeatsCube, [9, 1]);
  expectNumber('{m:2^n>n^3} is true for {m:n=1}', smallestStart(twoPowerBeatsCube), [9, 1]);
  assert.equal(range(1, 8).filter((a) => a ** 5 === 32).length, 1);
  expectNumber('5th derivative {m:32e^(ax)}', range(1, 8).find((a) => a ** 5 === 32), [32 / 5]);
  const smallestUnknownInFactorialBound = range(0, 6).filter((a) => near(1 - 1 / factorial(1 + a), 1 / 2));
  assert.deepEqual(smallestUnknownInFactorialBound, [1]);
  const constantInPowerSum = 2 - sumTo(1, (r) => r * 2 ** r) + 2;
  assert.ok(range(1, 12).every((n) => sumTo(n, (r) => r * 2 ** r) === (n - 1) * 2 ** (n + 1) + constantInPowerSum));
  expectNumber('{m:sum(r=1, n)r*2^r=(n-1)2^(n+1)+c}', constantInPowerSum, [-2]);
  const quadrupleRule = (c) => range(1, 10).every((n) => (4 ** n + 1) === 4 * (4 ** (n - 1) + 1) + c);
  assert.ok(quadrupleRule(-3) && !quadrupleRule(3) && !quadrupleRule(1));
  expectNumber('{m:u_n=4^(n-1)+1}. It follows', -3, [3, 1]);
  const factorialBeatsFivePower = (n) => factorial(n) > 5 ** n;
  worksFrom(factorialBeatsFivePower, [11, 5]);
  expectNumber('{m:n!>5^n} is false for', smallestStart(factorialBeatsFivePower), [11, 5]);
  // mixed review
  expectNumber('from 1 to 8', range(1, 8).filter(factorialBeatsTwoPower).length, [8 - 4, 8]);
  expectNumber('Work out {m:3^n-(2n+1)} when', 3 ** 5 - (2 * 5 + 1), [3 ** 5, 2 * 5 + 1]);
  expectNumber('in the 3rd derivative', nthDerivative([1], 5, 3)[0], [5 * 3, 3 ** 5]);
  const fifthLn = lnDerivative(5);
  expectNumber('Work out the 5th derivative when {m:x=1}', fifthLn.c * 1 ** fifthLn.p, [factorial(5), -fifthLn.c]);
  expectNumber('{m:u_1=2} and {m:u_(n+1)=2u_n+1}', sequence(2, (u) => 2 * u + 1, 4)[3], [sequence(2, (u) => 2 * u + 1, 4)[2]]);
  expectNumber('Work out {m:u_6} from the formula', 3 * 2 ** 5 - 1, [3 * 2 ** 5, 3 * 2 ** 6 - 1]);
  expectNumber('Work out {m:(2-frac(1, n))-sum', 2 - 1 / 2 - sumTo(2, (r) => 1 / r ** 2), [2 - 1 / 2, sumTo(2, (r) => 1 / r ** 2)]);
  expectNumber('Work out {m:frac((k+1)!, k!)} when', factorial(10) / factorial(9), [9, 1]);
  expectNumber('Work out {m:2^n-n^2} when {m:n=7}', 2 ** 7 - 7 ** 2, [2 ** 7, 2 * 7 - 7 ** 2]);
  // exam style
  expectNumber('Work out {m:2^n-(2n+1)} when {m:n=5}', 2 ** 5 - (2 * 5 + 1), [2 ** 5, 2 ** 5 - 2 * 5]);
  expectNumber('{m:2*1!+5*2!+10*3!}', sumTo(3, (r) => (r * r + 1) * factorial(r)), [10 * factorial(3), 2 * 1 + 5 * 2]);
  expectNumber('Work out {m:2^(n-1)(2x+n)} when', 2 ** 2 * (2 * 0 + 3), [2 * 0 + 3, 2 ** 3 * 3]);
  expectNumber('Work out {m:3^n-n^3} when', 3 ** 4 - 4 ** 3, [3 ** 4, 3 * 4 - 4 ** 3]);
  expectNumber('{m:u_1=3} and {m:u_(n+1)=2u_n-1}', sequence(3, (u) => 2 * u - 1, 5)[4], [sequence(3, (u) => 2 * u - 1, 5)[3]]);
  // every typed question was covered, so a new one cannot slip in unchecked
  assert.deepEqual(typed.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 60)), []);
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

test('every accepted answer is accepted by the checker, and every typed question uses the value mode', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))], ['value']);
});

// ---- the multiple-choice questions ----
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const choiceWith = (fragment) => {
  const hits = choices.filter((entry) => plain(entry.text).includes(plain(fragment)));
  assert.equal(hits.length, 1, `exactly one multiple-choice question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};
/** Each option is a formula in k; exactly the options that equal `truth` for every k must be marked correct. */
function formulaOptions(fragment, truth, formulas, big = false) {
  const options = optionsOf(choiceWith(fragment));
  assert.equal(options.length, formulas.length, fragment);
  options.forEach((option, i) => {
    const everywhere = range(1, 12).every((k) => (big ? formulas[i](BigInt(k)) === truth(BigInt(k)) : near(formulas[i](k), truth(k))));
    assert.equal(everywhere, option.correct, `${fragment}: option ${i + 1} should ${option.correct ? '' : 'not '}equal the truth`);
  });
}

test('the formula options of the multiple-choice questions are true or false for every k, as the question says', () => {
  // (k+2)(k+1)! is (k+2)!, not the sum and not (k+3)!
  formulaOptions('Which is equal to {m:(k+2)(k+1)!}?', (k) => (k + 2n) * bigFactorial(Number(k) + 1), [(k) => bigFactorial(Number(k) + 2), (k) => bigFactorial(Number(k) + 2) + bigFactorial(Number(k) + 1), (k) => bigFactorial(Number(k) + 3)], true);
  // what is left of (k+1)! + (k+1)(k+1)! after taking out (k+1)!
  formulaOptions('has the common factor {m:(k+1)!}', (k) => k + 2, [(k) => 1 + (k + 1), (k) => k + 1, (k) => 1 * (k + 1)]);
  // the first line of the step for 2^(k+1)
  formulaOptions('Which is the correct first line of the step for {m:2^(k+1)>(k+1)^2}', (k) => 2 ** (k + 1), [(k) => 2 * 2 ** k, (k) => 2 ** k + 2, (k) => 2 ** k * 2 ** k]);
  // the first line of the step for (1+x)^(k+1), at several x
  for (const x of [-0.5, 0.3, 2]) {
    const options = optionsOf(choiceWith('Which is the correct first line of the step for {m:(1+x)^(k+1)}?'));
    const lines = [(k) => (1 + x) * (1 + x) ** k, (k) => (1 + x) ** k + x ** (k + 1), (k) => 1 + (k + 1) * x];
    options.forEach((option, i) => {
      const everywhere = range(1, 10).every((k) => near(lines[i](k), (1 + x) ** (k + 1)));
      if (option.correct) assert.ok(everywhere, `option ${i + 1} holds`);
    });
  }
  const bernoulliLines = optionsOf(choiceWith('Which is the correct first line of the step for {m:(1+x)^(k+1)}?'));
  assert.deepEqual(bernoulliLines.map((option) => option.correct), [true, false, false]);
  assert.ok(range(1, 10).some((k) => !near((1 + 2) ** k + 2 ** (k + 1), (1 + 2) ** (k + 1))), 'the sum is not the product');
  assert.ok(range(1, 10).some((k) => !near(1 + (k + 1) * 2, (1 + 2) ** (k + 1))), 'the target is not the left side');
  // which conjecture fits u_n + 1 = 2, 6, 18, 54
  const terms = sequence(1, (u) => 3 * u + 2, 12);
  formulaOptions('Which conjecture for {m:u_n} fits?', (n) => terms[n - 1], [(n) => 2 * 3 ** (n - 1) - 1, (n) => 2 * 3 ** n - 1, (n) => 2 * 3 ** (n - 1)]);
  assert.deepEqual(sequence(1, (u) => 3 * u + 2, 4).map((u) => u + 1), [2, 6, 18, 54]);
});

test('the claims made in the true-or-false multiple-choice and spot-the-mistake questions hold', () => {
  // 2^n > n^2: false for n = 2, 3, 4 (so a basis at 1 cannot carry on), true from 5 (and at 1)
  assert.deepEqual(range(1, 12).filter((n) => !(2 ** n > n * n)), [2, 3, 4]);
  assert.equal(2 ** 2, 4); assert.equal(2 ** 3 < 9, true); assert.equal(2 ** 4, 16);
  // 2k^2 against (k+1)^2: equal to (k-1)^2 - 2 for every k, false for k = 1, 2, true from 3 (and 18 against 16 at k = 3)
  for (const k of range(1, 40)) assert.equal(2 * k * k - (k + 1) ** 2, (k - 1) ** 2 - 2);
  assert.deepEqual(range(1, 12).filter((k) => 2 * k * k < (k + 1) ** 2), [1, 2]);
  assert.deepEqual([2 * 3 * 3, 4 ** 2], [18, 16]);
  // the spot-the-mistake question: 4^n > n^4 is false for n = 2, 3, 4, and 4k^4 >= (k+1)^4 fails for k = 1, 2 (4 < 16, 64 < 81), holds from 3 (324 >= 256)
  assert.deepEqual(range(1, 12).filter((n) => !(4 ** n > n ** 4)), [2, 3, 4]);
  assert.deepEqual(range(1, 40).filter((k) => 4 * k ** 4 < (k + 1) ** 4), [1, 2]);
  assert.deepEqual([4 * 1 ** 4, 2 ** 4, 4 * 2 ** 4, 3 ** 4, 4 * 3 ** 4, 4 ** 4], [4, 16, 64, 81, 324, 256]);
  // the start-of-the-step question: u_1 = 1 and u_(n+1) = 2u_n + 3 give u_n = 2^(n+1) - 3
  assert.deepEqual(sequence(1, (u) => 2 * u + 3, 12), range(1, 12).map((n) => 2 ** (n + 1) - 3));
  assert.ok(range(5, 60).every((k) => (k - 1) ** 2 >= 16 && (k - 1) ** 2 - 2 > 0));
  // you may not subtract inequalities, or multiply by a negative number and keep the sign
  assert.ok(5 > 1 && 4 > 0 && !(5 - 4 > 1 - 0));
  assert.ok(3 > 2 && !(-3 > -2));
  // you may multiply inequalities between positive numbers
  for (const [a, b, c, d] of [[5, 3, 4, 2], [7, 7 - 1, 3, 1], [10, 2, 1.5, 1]]) assert.ok(a > b && b > 0 && c > d && d > 0 && a * c > b * d);
  // Cara: (k+1) 2^k is not 2^(k+1) (k = 4 gives 80 and 32), but is greater for every k >= 2
  assert.deepEqual([5 * 2 ** 4, 2 ** 5], [80, 32]);
  assert.ok(range(2, 40).every((k) => (k + 1) * 2 ** k > 2 ** (k + 1)));
  // Dev: the (k+1)th term of sum r r! is (k+1)(k+1)!, and the sum to k+1 is the sum to k plus it
  for (const k of range(1, 15)) assert.equal(bigSum(k + 1, (r) => r * bigFactorial(Number(r))), bigSum(k, (r) => r * bigFactorial(Number(r))) + BigInt(k + 1) * bigFactorial(k + 1));
  // Eli: the derivative of (x + k) e^x is (x + k + 1) e^x, and not e^x
  for (const k of range(1, 12)) assert.deepEqual(differentiateTimesExponential([k, 1], 1), [k + 1, 1]);
  // Gus: if 1 + x is negative, multiplying (1+x)^k >= 1 + kx by (1+x) turns the sign round; here x = -3, k = 2
  assert.ok((1 + -3) ** 2 >= 1 + 2 * -3 && !((1 + -3) * (1 + -3) ** 2 >= (1 + -3) * (1 + 2 * -3)));
  // Fay: the formula fits u_1 to u_4, which is not a proof, and is also true later
  assert.deepEqual(sequence(1, (u) => 3 * u + 2, 4), [1, 5, 17, 53].map((u, i) => 2 * 3 ** i - 1));
  // the "which needs a basis other than n = 1" question: only the factorial inequality fails at n = 1
  assert.ok(!(factorial(1) > 2 ** 1));
  assert.equal(bigSum(1, (r) => r * bigFactorial(Number(r))), bigFactorial(2) - 1n);
  assert.ok(sameCoefficients(nthDerivative([0, 0, 1], 0, 1), [0, 2]));
  // a proof that starts at 5 proves 5, 6 and 100 and says nothing about 4: the chain of cases from the basis, upwards
  const proved = (value, start) => value >= start;
  assert.deepEqual([4, 5, 6, 100].map((value) => proved(value, 5)), [false, true, true, true]);
  // the broken base case: the step works for 2+4+...+2n = n^2+n+1, the claim is false at every n, and the true sum is n^2+n
  for (const k of range(1, 30)) assert.equal((k * k + k + 1) + 2 * (k + 1), (k + 1) ** 2 + (k + 1) + 1);
  for (const n of range(1, 30)) { assert.equal(sumTo(n, (r) => 2 * r), n * n + n); assert.equal(n * n + n + 1 - sumTo(n, (r) => 2 * r), 1); }
  assert.deepEqual([sumTo(1, (r) => 2 * r), 1 * 1 + 1 + 1], [2, 3]);
  // 3^n > n^3: true at n = 1, 2, false at n = 3 (both sides 27), true from 4
  assert.deepEqual(range(1, 14).filter((n) => !(3 ** n > n ** 3)), [3]);
  // Bernoulli's inequality is the claim for x > -1: it holds for a spread of x and n
  for (const x of [-0.99, -0.5, 0, 0.3, 1, 2, 10]) for (const n of range(1, 25)) assert.ok((1 + x) ** n >= 1 + n * x - 1e-9, `Bernoulli x=${x} n=${n}`);
});

// ---- every result the page proves, and the working in each step ----
test('every result proved on the page is true for many n, and the failing small cases are exactly the ones named', () => {
  for (const n of range(1, 40)) {
    assert.ok(2 ** n >= n + 1);
    if (n >= 3) assert.ok(2 ** n > 2 * n + 1);
    if (n >= 5) assert.ok(2 ** n > n * n);
    if (n >= 10) assert.ok(2 ** n > n ** 3);
    assert.ok(3 ** n >= 1 + 2 * n);
    if (n >= 4) assert.ok(3 ** n > n ** 3);
    if (n >= 3) assert.ok(n * n > 2 * n + 1);
  }
  for (const n of range(1, 25)) {
    assert.ok(bigFactorial(n) >= 2n ** BigInt(n - 1), `n! >= 2^(n-1) at ${n}`);
    if (n >= 4) assert.ok(bigFactorial(n) > 2n ** BigInt(n));
    if (n >= 7) assert.ok(bigFactorial(n) > 3n ** BigInt(n));
    if (n >= 9) assert.ok(bigFactorial(n) > 4n ** BigInt(n));
    if (n >= 12) assert.ok(bigFactorial(n) > 5n ** BigInt(n));
    assert.equal(bigSum(n, (r) => r * bigFactorial(Number(r))), bigFactorial(n + 1) - 1n, `sum r r! at ${n}`);
    assert.equal(bigSum(n, (r) => (r * r + 1n) * bigFactorial(Number(r))), BigInt(n) * bigFactorial(n + 1), `sum (r^2+1) r! at ${n}`);
  }
  assert.deepEqual(range(1, 8).filter((n) => factorial(n) > 4 ** n), []);
  assert.deepEqual(range(1, 11).filter((n) => factorial(n) > 5 ** n), []);
  assert.deepEqual(range(1, 6).filter((n) => factorial(n) > 3 ** n), []);
  assert.deepEqual(range(1, 3).filter((n) => factorial(n) > 2 ** n), []);
  assert.equal(factorial(6) < 3 ** 6, true);
  // sums with fractions
  for (const n of range(1, 150)) assert.ok(sumTo(n, (r) => 1 / (r * r)) <= 2 - 1 / n + 1e-12, `sum 1/r^2 at ${n}`);
  for (const n of range(1, 14)) assert.ok(near(sumTo(n, (r) => r / factorial(r + 1)), 1 - 1 / factorial(n + 1)), `sum r/(r+1)! at ${n}`);
  assert.deepEqual([1, 2, 3, 4].map((n) => sumTo(n, (r) => r / factorial(r + 1))).map((s, i) => [s, [1 / 2, 5 / 6, 23 / 24, 119 / 120][i]]).filter(([a, b]) => !near(a, b)), []);
  // sequences from their rules
  const closedForms = [
    [1, (u) => 3 * u + 2, (n) => 2 * 3 ** (n - 1) - 1],
    [1, (u, n) => u + 2 * n + 1, (n) => n * n],
    [3, (u) => 2 * u - 1, (n) => 2 ** n + 1],
    [2, (u) => 2 * u + 1, (n) => 3 * 2 ** (n - 1) - 1],
    [2, (u) => 4 * u - 3, (n) => 4 ** (n - 1) + 1],
  ];
  for (const [first, rule, formula] of closedForms) sequence(first, rule, 20).forEach((term, i) => assert.equal(term, formula(i + 1)));
  assert.deepEqual(sequence(4, (u) => 2 * u - 3, 4), [4, 5, 7, 11]);
  assert.deepEqual(sequence(3, (u) => 2 * u - 1, 5), [3, 5, 9, 17, 33]);
  assert.deepEqual(sequence(1, (u) => 3 * u + 2, 4).map((u) => u + 1), [2, 6, 18, 54]);
  assert.deepEqual(sequence(3, (u) => 2 * u - 1, 5).map((u) => u - 1), [2, 4, 8, 16, 32]);
  // derivatives: x^n, x e^x, x e^(2x), e^(a x) and ln x, with the formulas on the page
  for (const n of range(1, 12)) {
    const xPower = [...Array(n).fill(0), 1];
    assert.ok(sameCoefficients(nthDerivative(xPower, 0, 1), [...Array(n - 1).fill(0), n]), `d/dx x^${n}`);
    assert.ok(sameCoefficients(nthDerivative([0, 1], 1, n), [n, 1]), `x e^x, n = ${n}`);
    assert.ok(sameCoefficients(nthDerivative([0, 1], 2, n), [n * 2 ** (n - 1), 2 ** n]), `x e^(2x), n = ${n}`);
    for (const a of [2, 3, 5]) assert.ok(sameCoefficients(nthDerivative([1], a, n), [a ** n]), `e^(${a}x), n = ${n}`);
    const ln = lnDerivative(n);
    assert.equal(ln.c, (-1) ** (n - 1) * factorial(n - 1));
    assert.equal(ln.p, -n);
  }
  // the step lines of the derivative proofs
  for (const k of range(1, 12)) {
    assert.deepEqual(differentiateTimesExponential([k, 1], 1), [k + 1, 1]);
    assert.ok(sameCoefficients(differentiateTimesExponential([k * 2 ** (k - 1), 2 ** k], 2), [(k + 1) * 2 ** k, 2 ** (k + 1)]));
    assert.equal(lnDerivative(k + 1).c, (-1) ** (k - 1) * factorial(k - 1) * -k);
    assert.equal((-1) ** (k - 1) * -1, (-1) ** k);
    assert.equal(factorial(k - 1) * k, factorial(k));
  }
});

test('each line of each step holds for k = 1 to 15 (or for k from the starting value)', () => {
  for (const k of range(1, 15)) {
    assert.equal(2 * 2 ** k, 2 ** (k + 1));
    assert.ok(2 * 2 ** k >= 2 * (k + 1) && 2 * (k + 1) >= k + 2);
    assert.equal((k + 1) ** 2, k * k + 2 * k + 1);
    assert.ok(k * k + 2 * k + 1 >= 0 && 4 * k + 2 >= 2 * k + 3 && 2 * (2 * k + 1) === 4 * k + 2 && 4 * k + 2 - (2 * k + 3) === 2 * k - 1);
    assert.equal(bigFactorial(k + 1) + BigInt(k + 1) * bigFactorial(k + 1), bigFactorial(k + 2));
    assert.equal(BigInt(k + 2) * bigFactorial(k + 1), bigFactorial(k + 2));
    assert.equal(BigInt(k) * bigFactorial(k + 1) + BigInt((k + 1) ** 2 + 1) * bigFactorial(k + 1), BigInt(k + 1) * bigFactorial(k + 2));
    assert.equal(k + (k + 1) ** 2 + 1, k * k + 3 * k + 2);
    assert.equal(k * k + 3 * k + 2, (k + 1) * (k + 2));
    assert.equal(1 / k - 1 / (k + 1) > 0, true);
    assert.ok(near(1 / k - 1 / (k + 1), 1 / (k * (k + 1))));
    assert.ok(1 / (k + 1) ** 2 < 1 / (k * (k + 1)));
    assert.ok(near(1 - 1 / factorial(k + 1) + (k + 1) / factorial(k + 2), 1 - 1 / factorial(k + 2)));
    assert.ok(near(1 / factorial(k + 1), (k + 2) / factorial(k + 2)));
    assert.equal(3 * (2 * 3 ** (k - 1) - 1) + 2, 2 * 3 ** k - 1);
    assert.equal(2 * (2 ** k + 1) - 1, 2 ** (k + 1) + 1);
    assert.equal(3 * (1 + 2 * k), 3 + 6 * k);
    assert.ok(3 + 6 * k >= 1 + 2 * (k + 1));
    assert.equal(3 * 3 ** k, 3 ** (k + 1));
    for (const x of [-0.9, 0.5, 3]) assert.ok(near((1 + x) * (1 + k * x), 1 + (k + 1) * x + k * x * x));
    for (const x of [-1.5, 0, 0.7, 2.5]) assert.ok(near(2 ** (k - 1) * (2 + 2 * (2 * x + k)), 2 ** k * (2 * x + k + 1)));
  }
  for (const k of range(3, 60)) assert.ok(2 * k * k >= (k + 1) ** 2);
  for (const k of range(4, 60)) {
    assert.ok(k + 1 <= (5 / 4) * k, `k + 1 <= 5k/4 at ${k}`);
    assert.ok((k + 1) ** 3 <= (125 / 64) * k ** 3 + 1e-9);
    assert.ok((125 / 64) < 2 && 2 * k ** 3 < 3 * k ** 3);
    assert.ok(3 * k ** 3 > (k + 1) ** 3);
  }
  for (const k of range(4, 40)) {
    assert.ok(k + 1 >= 5 && k + 1 > 2);
    assert.ok((k + 1) * 2 ** k > 2 * 2 ** k);
  }
  for (const k of range(7, 40)) {
    assert.ok(k + 1 >= 8 && k + 1 > 3);
    assert.ok(BigInt(k + 1) * 3n ** BigInt(k) > 3n * 3n ** BigInt(k));
  }
  for (const k of range(9, 30)) assert.ok(BigInt(k + 1) * 4n ** BigInt(k) > 4n * 4n ** BigInt(k));
  for (const k of range(1, 15)) assert.ok(BigInt(k + 1) * 2n ** BigInt(k - 1) >= 2n * 2n ** BigInt(k - 1));
  // the faded and worked numbers: 5040, 40320 and powers of 3
  assert.deepEqual([factorial(8), 3 ** 8, 9 * factorial(8), 9 * 3 ** 8, 3 * 3 ** 8, 3 ** 9], [40320, 6561, 362880, 59049, 19683, 19683]);
  assert.deepEqual([factorial(7), 4 ** 7, factorial(8), 4 ** 8, factorial(9), 4 ** 9], [5040, 16384, 40320, 65536, 362880, 262144]);
  assert.deepEqual([factorial(11), 5 ** 11, factorial(12), 5 ** 12], [39916800, 48828125, 479001600, 244140625]);
  assert.deepEqual([factorial(6), 3 ** 6, 2 ** 9, 9 ** 3, 2 ** 10, 10 ** 3], [720, 729, 512, 729, 1024, 1000]);
});

// ---- plain-number arithmetic anywhere on the page ----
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
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 100, `only ${checked} number equations were checked`);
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
  assert.ok(checked >= 20, `${checked} blanks checked`);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 6);
  // the blanks that stand alone after words (not after a sum) are small facts: 4! = 24 and 5! = 5 * 24
  assert.ok(SOURCE.includes('{m:4! =}<span class="blank" data-answers="24">'));
  assert.equal(factorial(4), 24);
});

// ---- structure ----
test('no maths shorthand reads "!=" as a factorial (it would be drawn as "not equal"), and no attribute holds maths shorthand', () => {
  assert.doesNotMatch(SOURCE, /!=/);
  assert.doesNotMatch(SOURCE, /data-why="[^"]*\{m:/);
  assert.doesNotMatch(SOURCE, /data-if="[^"]*\{m:/);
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
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8, 'a check set after each of six lessons, and one each for flip it and mixed review');
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the result back to the unknown', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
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

test('every worked proof in a lesson writes the four parts, and the conclusion says "by induction"', () => {
  const lessons = SOURCE.split(/(?=<section[ >])/).filter((chunk) => /<h2>\d+\.\s/.test(chunk));
  let proofsChecked = 0;
  for (const lesson of lessons) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(lesson)[1];
    for (const worked of lesson.split('<div class="worked">').slice(1)) {
      const body = worked.split('</div>')[0];
      if (/<h3>Worked example: a proof that breaks/.test(body)) continue; // it shows a bad proof on purpose
      for (const part of ['Basis.', 'Assumption.', 'Step.', 'Conclusion.']) assert.ok(body.includes(`<b>${part}</b>`), `${heading}: ${part}`);
      assert.match(body, /by induction/, `${heading}: by induction`);
      proofsChecked += 1;
    }
  }
  assert.ok(proofsChecked >= 11, `${proofsChecked} worked proofs`);
});

test('a worked proof whose claim starts after 1 names the starting value in its basis and its conclusion', () => {
  const startsLater = [['2^n>n^2', 'n=5'], ['n!>2^n', 'n=4'], ['n!>3^n', 'n=7']];
  for (const [claim, start] of startsLater) {
    const worked = SOURCE.split('<div class="worked">').slice(1).find((chunk) => chunk.includes(`Prove by induction that {m:${claim}} for all whole numbers`));
    assert.ok(worked, claim);
    const body = worked.split('</div>')[0];
    assert.ok(body.includes(`When {m:${start}} the left side`), `${claim}: basis at ${start}`);
    assert.ok(body.includes(`for all whole numbers {m:n>=${start.slice(2)}}, by induction`), `${claim}: conclusion from ${start}`);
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

test('the page names the boards carefully, the calculator advice and the earlier topic, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Check your own board&rsquo;s specification for the exact list/);
  assert.match(SOURCE, /The previous topic covered the usual three: sums of series, divisibility and powers of a matrix/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.deepEqual([...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]), Object.keys(FIGURES), 'each figure is on the page once');
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['induction.html', '../a-level/differentiation-rules.html']);
  for (const link of links) {
    const folder = link.startsWith('../a-level/') ? join(ROOT, 'src', 'pages', 'courses', 'a-level') : join(ROOT, 'src', 'pages', 'courses', 'further-pure');
    assert.ok(readFileSync(join(folder, link.split('/').pop()), 'utf8').length > 0, link);
  }
});

test('the page covers the syllabus row (inequalities, derivatives, factorials, conjecture then prove) and the three standard contexts stay in the earlier topic', () => {
  const words = plain(SOURCE);
  for (const word of ['inequalit', 'derivative', 'factorial', 'conjecture', 'basis', 'assumption', 'step', 'conclusion', 'sequence']) assert.ok(words.includes(word), word);
  // the standard three (divisibility, matrix powers, sums of series) are the earlier topic: named once, in the boards note
  assert.ok((words.match(/divisib/gi) ?? []).length <= 2, 'divisibility belongs to the earlier topic');
  assert.ok((words.match(/matrix power/gi) ?? []).length <= 2, 'matrix powers belong to the earlier topic');
  assert.doesNotMatch(SOURCE, /data-answers="[^"]*[<>]/, 'no inequality is the answer to a question');
});

test('the columns are 2^n and n^2, and the picture says where the inequality is not true', () => {
  const svg = FIGURES['induction-further-start']();
  const columns = [...svg.matchAll(/data-kind="(\w+)" data-value="(\d+)"[^>]* height="([\d.]+)"/g)].map((found) => ({ kind: found[1], value: Number(found[2]), height: Number(found[3]) }));
  const wanted = [1, 2, 3, 4, 5, 6].flatMap((n) => [['power', 2 ** n], ['square', n * n]]);
  assert.deepEqual(columns.map(({ kind, value }) => [kind, value]), wanted);
  for (const { value, height } of columns) assert.ok(Math.abs(height / value - columns[0].height / columns[0].value) < 0.06, 'the heights are to one scale');
  const notTrue = [1, 2, 3, 4, 5, 6].filter((n) => 2 ** n <= n * n);
  assert.deepEqual(notTrue, [2, 3, 4]);
  assert.ok(svg.includes(`data-not-true="${notTrue.join(',')}"`));
  assert.equal(BASIS, 5);
  for (let n = BASIS; n <= 40; n += 1) assert.ok(2 ** n > n * n, `true at ${n}`);
  assert.ok(!(2 ** (BASIS - 1) > (BASIS - 1) ** 2), 'and not at the value before');
  const place = SOURCE.indexOf('{fig:induction-further-start}');
  assert.ok(SOURCE.indexOf('and the basis is {m:n=5}') < place && place < SOURCE.indexOf('An induction proof for an inequality has the same four parts'), 'after the values are worked out in the text');
});

test('the curve (1 + x)^3 touches the line 1 + 3x at (0, 1), is on or above it to the right of x = -1, and goes below it further left', () => {
  for (let x = -4; x <= 2; x += 0.05) {
    assert.ok(Math.abs(powerOfBracket(x) - lineBelow(x) - x ** 2 * (x + 3)) < 1e-9, 'the difference is x^2 (x + 3)');
    if (x > -1) assert.ok(powerOfBracket(x) - lineBelow(x) > -1e-9);
    if (x < CROSSING_X - 0.01) assert.ok(powerOfBracket(x) < lineBelow(x));
  }
  assert.deepEqual([powerOfBracket(0), lineBelow(0), powerOfBracket(CROSSING_X), lineBelow(CROSSING_X)], [1, 1, -8, -8]);
  const svg = FIGURES['induction-further-curve-and-line']();
  assert.match(svg, /class="curve"/);
  assert.match(svg, /class="curve-b"/);
  assert.match(svg, /class="guide-dot"/);
  assert.equal((svg.match(/<circle/g) ?? []).length, 1, 'one marked point');
  const place = SOURCE.indexOf('{fig:induction-further-curve-and-line}');
  assert.ok(SOURCE.indexOf('a power of a bracket is compared with a straight line') < place && place < SOURCE.indexOf('Worked example: Bernoulli'));
});
