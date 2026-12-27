// The Probability generating functions topic page (src/pages/courses/further-statistics/probability-generating-functions.html):
// every answer key, wrong-answer value, faded blank and printed number is recomputed here, and never read back from the
// page. Each generating function is built independently, from its table or as a long sum of P(X = x) t^x, and every
// mean and variance is found twice: exactly, by differentiating the polynomial term by term, and numerically, by
// central differences of G(t) at t = 1. The algebraic keys (in t) are run through the page's own answer checker, which
// must accept the equivalent forms and refuse the slips (docs/further-statistics-plan.md, "Algebraic keys in x"), and
// each key and slip is evaluated as a function of t and compared with the function it should (or should not) be.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, FOUR_VALUE_TABLE } from '../src/book/fstats/figures/probability-generating-functions.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/probability-generating-functions.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/probability-generating-functions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'probability-generating-functions.html'), 'utf8');

// ---- independent tools ------------------------------------------------------------------------------------------
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
const choose = (n, r) => { let c = 1; for (let i = 1; i <= r; i += 1) c = (c * (n - r + i)) / i; return c; };
const poissonPmf = (x, lambda) => (Math.exp(-lambda) * lambda ** x) / factorial(x);
const binomialPmf = (x, n, p) => choose(n, x) * p ** x * (1 - p) ** (n - x);
const nbPmf = (x, r, p) => (x < r ? 0 : choose(x - 1, r - 1) * p ** r * (1 - p) ** (x - r));
const LONG = 400;

/** A polynomial as its coefficients: coefficients[x] = P(X = x). */
const evaluatePoly = (coefficients) => (t) => coefficients.reduce((sum, c, x) => sum + c * t ** x, 0);
const differentiatePoly = (coefficients) => coefficients.slice(1).map((c, i) => c * (i + 1));
const multiplyPoly = (a, b) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; };
const fromTable = (pairs) => { const out = Array(Math.max(...pairs.map(([x]) => x)) + 1).fill(0); for (const [x, p] of pairs) out[x] += p; return out; };
/** Exact mean and variance from G'(1) and G''(1) of a polynomial. */
const polyMoments = (coefficients) => {
  const first = evaluatePoly(differentiatePoly(coefficients))(1);
  const second = evaluatePoly(differentiatePoly(differentiatePoly(coefficients)))(1);
  return { first, second, mean: first, variance: second + first - first ** 2 };
};
/** A generating function as a long sum of P(X = x) t^x, from a probability function. */
const seriesOf = (pmf) => (t) => { let sum = 0; for (let x = 0; x <= LONG; x += 1) sum += pmf(x) * t ** x; return sum; };
/** G'(1) and G''(1) by central differences at t = 1, each improved by one Richardson step, for any G. */
const firstDifference = (G, h) => (G(1 + h) - G(1 - h)) / (2 * h);
const secondDifference = (G, h) => (G(1 + h) - 2 * G(1) + G(1 - h)) / h ** 2;
const numericFirst = (G) => (4 * firstDifference(G, 1e-4) - firstDifference(G, 2e-4)) / 3;
const numericSecond = (G) => (16 * secondDifference(G, 1e-4) - secondDifference(G, 2e-4)) / 15;
const numericVariance = (G) => numericSecond(G) + numericFirst(G) - numericFirst(G) ** 2;
const close = (a, b, tolerance = 1e-9) => Math.abs(a - b) < tolerance;
const exactText = (value) => String(Number(value.toFixed(9)));
const sig = (value, figures) => String(Number(value.toPrecision(figures)));
const fixed = (value, places) => value.toFixed(places);

/** A typed expression in t, as a function: "12(2+3t)^3" becomes 12*(2+3*t)**3. */
const expression = (typedForm) => {
  const js = typedForm.replace(/e\^/g, 'E^').replace(/\^/g, '**').replace(/(\d)(t|\()/g, '$1*$2').replace(/\)(\(|t)/g, ')*$1').replace(/t\(/g, 't*(').replace(/E\*\*/g, 'Math.E**');
  return new Function('t', `return ${js};`);
};
const SAMPLE_T = [0, 0.3, 0.7, 1, 1.05];
const sameFunction = (f, g) => SAMPLE_T.every((t) => close(f(t), g(t), 1e-7 * Math.max(1, Math.abs(g(t)))));

test('the tools agree: series against the standard forms, and numerical against exact differentiation', () => {
  for (const t of [0.2, 0.8, 1, 1.05]) {
    assert.ok(close(seriesOf((x) => binomialPmf(x, 6, 0.15) * (x <= 6))(t), (0.85 + 0.15 * t) ** 6), 'binomial');
    assert.ok(close(seriesOf((x) => poissonPmf(x, 5.3))(t), Math.exp(5.3 * (t - 1)), 1e-9), 'Poisson');
    assert.ok(close(seriesOf((x) => nbPmf(x, 2, 0.2))(t), ((0.2 * t) / (1 - 0.8 * t)) ** 2, 1e-9), 'negative binomial');
    assert.ok(close(seriesOf((x) => (x >= 1 ? 0.55 ** (x - 1) * 0.45 : 0))(t), (0.45 * t) / (1 - 0.55 * t), 1e-9), 'geometric');
  }
  const four = fromTable(FOUR_VALUE_TABLE);
  assert.ok(close(numericFirst(evaluatePoly(four)), polyMoments(four).mean, 1e-7));
  assert.ok(close(numericVariance(evaluatePoly(four)), polyMoments(four).variance, 1e-5));
  const poisson = (t) => Math.exp(3.4 * (t - 1));
  assert.ok(close(numericFirst(poisson), 3.4, 1e-6) && close(numericVariance(poisson), 3.4, 1e-5), 'Poisson mean and variance are both lambda');
});

// ---- the questions --------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, ''),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

// the functions of the questions, built from their tables or as sums
const L2_C = (1 - 0.35 - 0.25) / 2;
const variancePoly = fromTable([[0, 0.5], [2, 0.3], [3, 0.2]]);
const shiftedPoly = fromTable([[2, 0.4], [3, 0.6]]);
const chainG = (t) => (1 + 4 * t) ** 2 / 25;
const scaledPoisson = (t) => t ** 4 * seriesOf((x) => poissonPmf(x, 1.35))(t ** 3);
const flipNb = seriesOf((x) => nbPmf(x, 2, 0.2));
const examOne = fromTable([[2, 0.1], [3, 0.5], [4, 0.4]]);
const quizScore = (t) => t ** 3 * seriesOf((x) => binomialPmf(x, 6, 0.45) * (x <= 6))(t ** 2);
const examNb = seriesOf((x) => nbPmf(x, 4, 0.35));
const bakery = fromTable([[0, 0.2], [1, 0.5], [2, 0.3]]);
const bakeryTotal = multiplyPoly(bakery, bakery);
const reviewOne = fromTable([[0, 0.12], [2, 0.28], [5, 0.4], [6, 0.2]]);
const reviewThree = fromTable([[2, 0.3], [3, 0.5], [7, 0.2]]);
const reviewFour = fromTable([[0, 0.6], [1, 0.1], [4, 0.3]]);
const reviewMixedOne = fromTable([[1, 0.15], [2, 1 - 0.15 - 0.35], [3, 0.35]]);
const productXY = multiplyPoly(fromTable([[0, 0.4], [1, 0.6]]), fromTable([[0, 0.25], [2, 0.75]]));

/** dp: decimal places the key is written to (null: exact). algebra: the function every key must equal, and each slip must not. */
const CASES = [
  // warm-up and recap
  { q: 'Differentiate (2+3t)^4', algebra: (t) => numericFirst((s) => (2 + 3 * (s - 1 + t)) ** 4), keys: ['12(2+3t)^3', '12(3t+2)^3'], wrongs: ['4(2+3t)^3'] },
  { q: 'takes the values 0, 1 and 2', dp: null, keys: [polyMoments(fromTable([[0, 0.3], [1, 0.45], [2, 0.25]])).mean], wrongs: [(0 + 1 + 2) / 3] },
  { q: 'coefficient of t^2', dp: null, keys: [multiplyPoly(multiplyPoly([0.4, 0.6], [0.4, 0.6]), [0.4, 0.6])[2]], wrongs: [0.4 * 0.6 ** 2] },
  { q: 'E(X^2)=5.5', dp: null, keys: [5.5 - 2 ** 2], wrongs: [5.5 - 2] },
  { q: '"Po"(3.7). Find P(X=2)', dp: 4, keys: [poissonPmf(2, 3.7)], wrongs: [3.7 ** 2 * Math.exp(-3.7)] },
  // lesson 1
  { q: '0.05+0.6t+0.35t^3', dp: null, keys: [1 - evaluatePoly([0.05, 0.6, 0, 0.35])(0)], wrongs: [0.6] },
  { q: 'takes the values 0, 2 and 3', algebra: evaluatePoly(fromTable([[0, 0.25], [2, 0.45], [3, 0.3]])), keys: ['0.25+0.45t^2+0.3t^3', '0.3t^3+0.45t^2+0.25'], wrongs: ['0.25t+0.45t^2+0.3t^3'] },
  // lesson 2
  { q: 'k(2+5t+3t^3)', dp: null, keys: [1 / (2 + 5 + 3)], wrongs: [1 / 2] },
  { q: '0.35+ct+0.25t^2+ct^4', dp: null, keys: [0.25 + L2_C], wrongs: [1 - 0.35], check: () => assert.ok(close(evaluatePoly([0.35, L2_C, 0.25, 0, L2_C])(1), 1)) },
  // lesson 3
  { q: '0.2t+0.45t^2+0.35t^5', dp: null, keys: [polyMoments(fromTable([[1, 0.2], [2, 0.45], [5, 0.35]])).mean], wrongs: [1], check: () => assert.ok(close(numericFirst(evaluatePoly(fromTable([[1, 0.2], [2, 0.45], [5, 0.35]]))), 2.85, 1e-7)) },
  { q: 'frac((1+4t)^2, 25)', dp: null, keys: [Number(numericFirst(chainG).toFixed(6))], wrongs: [(2 * 5) / 25], check: () => assert.ok(close(polyMoments([1 / 25, 8 / 25, 16 / 25]).mean, 1.6) && close(chainG(1), 1)) },
  // lesson 4
  { q: '0.5+0.3t^2+0.2t^3', dp: null, keys: [polyMoments(variancePoly).variance], wrongs: [polyMoments(variancePoly).second - polyMoments(variancePoly).first ** 2, polyMoments(variancePoly).second + polyMoments(variancePoly).first], check: () => assert.ok(close(numericVariance(evaluatePoly(variancePoly)), 1.56, 1e-5)) },
  { q: '0.4t^2+0.6t^3', dp: null, keys: [polyMoments(shiftedPoly).variance], wrongs: [polyMoments(shiftedPoly).second - polyMoments(shiftedPoly).first ** 2, polyMoments(shiftedPoly).second], check: () => assert.ok(close(numericVariance(evaluatePoly(shiftedPoly)), 0.24, 1e-5)) },
  // lesson 5
  { q: '"Po"(5.3). Write down', algebra: seriesOf((x) => poissonPmf(x, 5.3)), keys: ['e^(5.3(t-1))', 'e^(5.3t-5.3)', 'e^(-5.3+5.3t)'], wrongs: ['e^(5.3(1-t))', 'e^(5.3t)'] },
  { q: 'B(6, 0.15). Write down', algebra: seriesOf((x) => binomialPmf(x, 6, 0.15) * (x <= 6)), keys: ['(0.85+0.15t)^6', '(0.15t+0.85)^6'], wrongs: ['(0.15+0.85t)^6'] },
  // lesson 6
  { q: '"Po"(0.65) and Y sim "Po"(2.95)', algebra: (t) => seriesOf((x) => poissonPmf(x, 0.65))(t) * seriesOf((x) => poissonPmf(x, 2.95))(t), keys: ['e^(3.6(t-1))', 'e^(3.6t-3.6)', 'e^(-3.6+3.6t)'], wrongs: ['e^(0.65(t-1))+e^(2.95(t-1))'] },
  { q: 'G_Y(t)=0.25+0.75t^2. Find P(X+Y=2)', dp: null, keys: [productXY[2]], wrongs: [0.75] },
  // lesson 7
  { q: 'W=3X. Find G_W(t)', algebra: (t) => evaluatePoly(fromTable([[0, 0.2], [2, 0.8]]))(t ** 3), keys: ['0.2+0.8t^6', '0.8t^6+0.2', '0.2+0.8(t^3)^2'], wrongs: ['0.6+2.4t^2', '0.2t^3+0.8t^5'] },
  { q: '"Po"(1.35)', dp: null, keys: [Number(numericFirst(scaledPoisson).toFixed(6))], wrongs: [1.35 + 4, 3 * 1.35], check: () => assert.ok(close(3 * 1.35 + 4, 8.05)) },
  // flip it
  { q: 'e^(5.6(t-1)). Find P(X=3)', dp: 4, keys: [poissonPmf(3, 5.6)], wrongs: [(Math.exp(-5.6) * 5.6 ** 3) / 3], check: () => assert.ok(sameFunction(seriesOf((x) => poissonPmf(x, 5.6)), (t) => Math.exp(5.6 * (t - 1)))) },
  { q: 'frac(t, 5-4t))^2', dp: null, keys: [Number(numericVariance(flipNb).toFixed(4))], wrongs: [Number(numericFirst(flipNb).toFixed(6)), (2 * 0.8) / 0.2], check: () => { assert.ok(sameFunction(flipNb, (t) => (t / (5 - 4 * t)) ** 2)); assert.ok(close((2 * 0.8) / 0.04, 40)); } },
  // exam style
  { q: 'Find k. Type the answer', dp: null, keys: [1 / ((1 + 1) * (1 + 4))], wrongs: [1 / (1 + 4)], check: () => assert.ok(close(evaluatePoly(examOne)(1), 1) && sameFunction(evaluatePoly(examOne), (t) => 0.1 * t ** 2 * (1 + t) * (1 + 4 * t))) },
  { q: 'Use G_X(t) to find E(X)', dp: null, keys: [polyMoments(examOne).mean], wrongs: [1], check: () => assert.ok(close(numericFirst(evaluatePoly(examOne)), 3.3, 1e-7)) },
  { q: 'Use G_X(t) to find Var(X)', dp: null, keys: [polyMoments(examOne).variance], wrongs: [polyMoments(examOne).second - polyMoments(examOne).mean ** 2], check: () => assert.ok(close(numericVariance(evaluatePoly(examOne)), 0.41, 1e-5)) },
  { q: 'Use G_W(t) to find E(W)', dp: null, keys: [Number(numericFirst(quizScore).toFixed(6))], wrongs: [3 + 6 * 0.45, 6 * 0.45 * 2], check: () => assert.ok(close(2 * 6 * 0.45 + 3, 8.4)) },
  { q: 'Find P(X=6)', dp: 4, keys: [nbPmf(6, 4, 0.35)], wrongs: [choose(6, 3) * 0.35 ** 4 * 0.65 ** 2] },
  { q: 'Find Var(X). Type the answer to 3 significant figures', dp: null, keys: [sig(numericVariance(examNb), 3)], wrongs: [sig((4 * 0.65) / 0.35, 3), sig(numericFirst(examNb), 3)], check: () => assert.ok(close(numericVariance(examNb), (4 * 0.65) / 0.35 ** 2, 1e-4)) },
  { q: 'Find P(T=2)', dp: null, keys: [bakeryTotal[2]], wrongs: [0.5 ** 2] },
  { q: 'Find Var(T)', dp: null, keys: [polyMoments(bakeryTotal).variance], wrongs: [4 * polyMoments(bakery).variance], check: () => assert.ok(close(polyMoments(bakeryTotal).variance, 2 * polyMoments(bakery).variance)) },
  // review fixes: the fourth question of each check set, and the mixed review
  { q: 'G_X(t)=0.12+0.28t^2+0.4t^5+0.2t^6', dp: null, keys: [reviewOne[5] + reviewOne[6]], wrongs: [reviewOne[5]] },
  { q: 'k(t+t^2+3t^3)', dp: null, keys: [3 / (1 + 1 + 3)], wrongs: [3] },
  { q: '0.3t^2+0.5t^3+0.2t^7', dp: null, keys: [polyMoments(reviewThree).mean], wrongs: [(2 + 3 + 7) / 3], check: () => assert.ok(close(numericFirst(evaluatePoly(reviewThree)), 3.5, 1e-7)) },
  { q: '0.6+0.1t+0.3t^4', dp: null, keys: [polyMoments(reviewFour).variance], wrongs: [polyMoments(reviewFour).second - polyMoments(reviewFour).first ** 2, polyMoments(reviewFour).second], check: () => assert.ok(close(numericVariance(evaluatePoly(reviewFour)), 3.21, 1e-5)) },
  { q: 'B(15, 0.2)', algebra: seriesOf((x) => binomialPmf(x, 15, 0.2) * (x <= 15)), keys: ['(0.8+0.2t)^15', '(0.2t+0.8)^15'], wrongs: ['(0.2+0.8t)^15'] },
  { q: 'G_X(t)=0.3+0.7t^2', dp: null, keys: [multiplyPoly(fromTable([[0, 0.3], [2, 0.7]]), fromTable([[0, 0.6], [3, 0.4]]))[5]], wrongs: [0.7 + 0.4] },
  { q: 'G_W(t)=t^5 G_X(t^2)', dp: null, keys: [2 ** 2 * 1.3], wrongs: [2 * 1.3, 1.3 + 5] },
  { q: '(0.45+0.55t)^8', dp: null, keys: [Number((8 * 0.55 * 0.45).toFixed(9))], wrongs: [8 * 0.55], check: () => assert.ok(close(numericVariance((t) => (0.45 + 0.55 * t) ** 8), 1.98, 1e-4)) },
  { q: '0.15t+kt^2+0.35t^3', dp: null, keys: [polyMoments(reviewMixedOne).mean], wrongs: [0.15 + 3 * 0.35], check: () => assert.ok(close(evaluatePoly(reviewMixedOne)(1), 1)) },
  { q: 'Find P(X+Y=1)', dp: 4, keys: [poissonPmf(1, 1.7 + 2.6)], wrongs: [poissonPmf(1, 1.7) + poissonPmf(1, 2.6)] },
  { q: 'B(9, 0.4)', dp: null, keys: [2 * 9 * 0.4 + 3], wrongs: [9 * 0.4 + 3] },
];

// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) {
    const found = taught.filter((q) => q.text.includes(testCase.q));
    assert.equal(found.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${found.length}`);
  }
});

const written = (value, dp) => (typeof value === 'string' ? value : dp === null || dp === undefined ? exactText(value) : fixed(value, dp));
for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    testCase.check?.();
    if (testCase.algebra) {
      assert.deepEqual(question.keys, testCase.keys, 'the keys');
      assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer forms');
      for (const key of question.keys) assert.ok(sameFunction(expression(key), testCase.algebra), `key ${key} is the right function`);
      for (const wrong of question.wrongs) assert.ok(!sameFunction(expression(wrong), testCase.algebra), `slip ${wrong} is a different function`);
    } else {
      assert.deepEqual(question.keys, [...new Set(testCase.keys.map((value) => written(value, testCase.dp)))], 'the keys');
      for (const value of testCase.keys) {
        if (typeof value === 'string' || !testCase.dp) continue;
        const scaled = Math.abs(value) * 10 ** testCase.dp;
        assert.ok(Math.abs((scaled - Math.floor(scaled)) - 0.5) / 10 ** testCase.dp > 1e-6, `${value} is near a rounding boundary`);
      }
      for (const value of testCase.keys) if (typeof value === 'number' && !testCase.dp) assert.ok(Math.abs(Number(exactText(value)) - value) < 1e-6, `${value} is exact as written`);
      assert.deepEqual(question.wrongs, testCase.wrongs.map((value) => written(value, testCase.dp)), 'the wrong-answer values');
      for (const key of question.keys) assert.ok(!/\.\d*0$/.test(key), `${key} has a trailing zero`);
      assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
    }
    // the page's own checker marks every key right and every slip wrong, and each slip is caught by its own message
    for (const key of question.keys) assert.ok(matches(key, question.keys, 'value'), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
      assert.ok(!matches(wrong, question.keys, 'value'), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, 'value'), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('the algebraic keys in t: the checker accepts the other ways of writing them and refuses the slips', () => {
  const keysOf = (text) => typed.find((q) => q.text.includes(text)).keys;
  const accepted = {
    'Differentiate (2+3t)^4': ['12(2+3t)^3', '12(3t+2)^3', '12*(2+3t)^3', '12 (2+3t)^3'],
    'takes the values 0, 2 and 3': ['0.25+0.45t^2+0.3t^3', '0.45t^2+0.3t^3+0.25', 'G(t)=0.25+0.45t^2+0.3t^3', '0.25+0.45*t^2+0.3*t^3'],
    '"Po"(5.3). Write down': ['e^(5.3(t-1))', 'e^(5.3t-5.3)', 'e^(-5.3+5.3t)'],
    'B(6, 0.15). Write down': ['(0.85+0.15t)^6', '(0.15t+0.85)^6'],
    '"Po"(0.65) and Y sim "Po"(2.95)': ['e^(3.6(t-1))', 'e^(3.6t-3.6)', 'e^(-3.6+3.6t)'],
    'W=3X. Find G_W(t)': ['0.2+0.8t^6', '0.8t^6+0.2', '0.2+0.8*t^6', '0.2+0.8(t^3)^2'],
  };
  const refused = {
    'Differentiate (2+3t)^4': ['4(2+3t)^3', '12(2+3t)^4', '3(2+3t)^3', '36(2+3t)^3'],
    'takes the values 0, 2 and 3': ['0.25t+0.45t^2+0.3t^3', '0.25+0.45t+0.3t^2', '0.25+0.45t^2+0.3t^2'],
    '"Po"(5.3). Write down': ['e^(5.3(1-t))', 'e^(5.3t)', 'e^(5.3(t+1))', 'e^(t-5.3)'],
    'B(6, 0.15). Write down': ['(0.15+0.85t)^6', '(0.85+0.15t)^5', '(0.85t+0.15)^6'],
    '"Po"(0.65) and Y sim "Po"(2.95)': ['e^(0.65(t-1))+e^(2.95(t-1))', 'e^(1.9175(t-1))', 'e^(3.6t)'],
    'W=3X. Find G_W(t)': ['0.6+2.4t^2', '0.2t^3+0.8t^5', '0.2+0.8t^5', '0.2+7.2t^2'],
  };
  for (const [text, forms] of Object.entries(accepted)) for (const form of forms) assert.ok(matches(form, keysOf(text), 'value'), `${text}: ${form}`);
  for (const [text, forms] of Object.entries(refused)) for (const form of forms) assert.ok(!matches(form, keysOf(text), 'value'), `${text}: ${form}`);
  // no "Type it like" sample is the answer, or equal to it as a function
  for (const q of typed.filter((question) => /<span class="typed">/.test(question.block))) {
    const sample = /<span class="typed">([^<]*)<\/span>/.exec(q.block)[1];
    assert.ok(!matches(sample, q.keys, 'value'), `the sample ${sample} is not the answer`);
    assert.ok(!sameFunction(expression(sample), expression(q.keys[0])), `the sample ${sample} is not the answer's function`);
  }
});

test('the 3 significant figure key is not within 0.001 of a rounding boundary, and has no trailing zero', () => {
  const value = numericVariance(examNb);
  const step = 10 ** (Math.floor(Math.log10(value)) - 3 + 1);
  assert.ok(Math.abs(((value / step) % 1) - 0.5) * step > 0.001, `${value} is near a rounding boundary`);
  assert.doesNotMatch(sig(value, 3), /\.\d*0$/);
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
const lessonOneFaded = [0.2, 0, 0, 0.7, 0.1];
const lessonThreeFaded = [0.15, 0.25, 0, 0.6];
const binomialTwelve = (t) => (0.65 + 0.35 * t) ** 12;
const sumOfBinomials = (t) => seriesOf((x) => binomialPmf(x, 4, 0.15) * (x <= 4))(t) * seriesOf((x) => binomialPmf(x, 9, 0.15) * (x <= 9))(t);
const lessonSevenX = [0.5, 0.2, 0.3];
const lessonSevenW = (t) => t ** 3 * evaluatePoly(lessonSevenX)(t ** 2);
const EXPECTED_BLANKS = [
  [String(lessonOneFaded.length - 1), String(lessonOneFaded[1]), exactText(lessonOneFaded[3] + lessonOneFaded[4])],
  [exactText(1 / 16), exactText(6 / 16)],
  [exactText(differentiatePoly(lessonThreeFaded)[2]), exactText(polyMoments(lessonThreeFaded).mean)],
  [exactText(differentiatePoly(differentiatePoly(lessonThreeFaded))[1]), exactText(polyMoments(lessonThreeFaded).variance)],
  ['0.65', exactText(Number(numericFirst(binomialTwelve).toFixed(6)))],
  ['13', exactText(Number(numericFirst(sumOfBinomials).toFixed(6)))],
  ['7', exactText(lessonSevenX[1]), exactText(Number(numericFirst(lessonSevenW).toFixed(6)))],
  ['0.85', exactText(nbPmf(2, 1, 0.85))],
];
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, EXPECTED_BLANKS);
  assert.ok(close(evaluatePoly([1, 6, 9])(1) / 16, 1), 'k(1 + 3t)^2 with k = 1/16 has G(1) = 1');
  assert.ok(sameFunction(sumOfBinomials, (t) => (0.85 + 0.15 * t) ** 13), 'B(4, 0.15) + B(9, 0.15) is B(13, 0.15)');
  assert.ok(close(numericFirst(binomialTwelve), 12 * 0.35, 1e-7) && close(polyMoments(lessonSevenX).mean, 0.8));
  assert.ok(sameFunction(seriesOf((x) => (x >= 1 ? 0.15 ** (x - 1) * 0.85 : 0)), (t) => (0.85 * t) / (1 - 0.15 * t)), 'the flip-it faded function is Geo(0.85)');
});

// ---- the numbers in the teaching text and the solutions ----------------------------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const four = fromTable(FOUR_VALUE_TABLE);
  const fourMoments = polyMoments(four);
  const coins = [0.25, 0.5, 0.25];
  const chainWorked = multiplyPoly([0.3, 0, 0.7], [0.3, 0, 0.7]);
  const ana = polyMoments([0.4, 0.35, 0, 0.25]);
  const poissonWorked = (t) => t ** 2 * seriesOf((x) => poissonPmf(x, 0.85))(t ** 3);
  const printed = [
    `{m:G'(1)=1}`.replace('1}', `${polyMoments(coins).mean}}`), `{m:G''(1)+G'(1)-(G'(1))^2=0.5+1-1=${exactText(polyMoments(coins).variance)}}`,
    `{m:E(X)=0*0.3+1*0.45+2*0.25=0.45+0.5=0.95}`, `{m:nCr(3, 2)*0.4*0.6^2=3*0.4*0.36=${exactText(choose(3, 2) * 0.4 * 0.36)}}`, `{m:Var(X)=5.5-2^2=5.5-4=1.5}`,
    `{m:P(X=2)=frac(e^(-3.7)*3.7^2, 2)=frac(${fixed(Math.exp(-3.7), 6)}*13.69, 2)=${fixed(poissonPmf(2, 3.7), 6)}}`,
    `{m:P(X>=2)=P(X=2)+P(X=5)=0.35+0.5=0.85}`, `{m:G(1)=k(3+1+4)=8k=1}, so {m:k=${exactText(1 / 8)}}`, `{m:4k=4*0.125=${exactText(4 / 8)}}`,
    `{m:G(1)=0.1+c+0.3+2c=0.4+3c=1}, so {m:c=${exactText(0.6 / 3)}}`, `{m:P(X=3)=2c=${exactText(1.2 / 3)}}`,
    `{m:E(X)=G'(1)=0.1+0.8+0.9+0.8=${exactText(fourMoments.mean)}}`, `{m:1*0.1+2*0.4+3*0.3+4*0.2=${exactText(fourMoments.mean)}}`,
    `{m:E(X)=G'(1)=2*1*1.4=${exactText(numericFirst((t) => (0.3 + 0.7 * t * t) ** 2))}}`.replace(/=([\d.]+)\}$/, (m, v) => `=${exactText(Number(Number(v).toFixed(6)))}}`),
    `{m:G(t)=0.09+0.42t^2+0.49t^4}, and {m:2*0.42+4*0.49=${exactText(polyMoments(chainWorked).mean)}}`,
    `{m:G''(1)=${exactText(fourMoments.second)}}`, `{m:Var(X)=5+2.6-2.6^2=7.6-6.76=${exactText(fourMoments.variance)}}`, `{m:E(X^2)=0.1+1.6+2.7+3.2=${exactText(fourMoments.second + fourMoments.first)}}`,
    `{m:G''(1)=3.6}, and {m:Var(X)=3.6+2.05-4.2025=1.4475}`,
    `{m:G'(t)=0.6t+0.6t^2}, so {m:G'(1)=${exactText(polyMoments(variancePoly).first)}}`, `so {m:G''(1)=${exactText(polyMoments(variancePoly).second)}}`,
    `{m:G'(t)=0.8t+1.8t^2}, so {m:G'(1)=${exactText(polyMoments(shiftedPoly).first)}}`, `so {m:G''(1)=${exactText(polyMoments(shiftedPoly).second)}}`,
    `{m:E(X)=12*0.35=4.2}`, `{m:13*0.15=1.95}`,
    `{m:(0.4+0.6t)(0.25+0.75t^2)=${productXY.map((c, x) => `${exactText(c)}${x === 0 ? '' : x === 1 ? 't' : `t^${x}`}`).join('+')}}`,
    `{m:E(W)=2+2.55=${exactText(Number(numericFirst(poissonWorked).toFixed(6)))}}`, `{m:E(W)=2*0.8+3=4.6}`,
    `{m:E(W)=3*1.35+4=8.05}`, `=frac(0.0036979*175.616, 6)=${fixed(poissonPmf(3, 5.6), 6)}}`, `{m:Var(X)=frac(2*0.8, 0.2^2)=frac(1.6, 0.04)=40}`,
    `{m:P(X=2)=0.15*0.85=0.1275}`,
    `{m:Var(X)=1.5-1.1^2=0.29}`, `{m:G'(1)=${exactText(ana.first)}}, {m:G''(1)=${exactText(ana.second)}}`, `=1.5+1.1-1.21=${exactText(ana.variance)}}`,
    `{m:0.42+0.28t+0.18t^3+0.12t^4}`, `{m:4*2.2=8.8}`,
    `{m:G_X(1)=k*1*2*5=10k=1}, so {m:k=${exactText(1 / 10)}}`, `{m:E(X)=G'(1)=0.1*33=${exactText(polyMoments(examOne).mean)}}`, `{m:G''(1)=${exactText(polyMoments(examOne).second)}}`, `{m:Var(X)=8+3.3-3.3^2=${exactText(polyMoments(examOne).variance)}}`,
    `{m:P(X>=5)=P(X=5)+P(X=6)=0.4+0.2=${exactText(reviewOne[5] + reviewOne[6])}}`, `{m:G(1)=k(1+1+3)=5k=1}, so {m:k=0.2} and {m:P(X=3)=3k=${exactText(3 / 5)}}`,
    `{m:G'(t)=0.6t+1.5t^2+1.4t^6}, so {m:E(X)=G'(1)=0.6+1.5+1.4=${exactText(polyMoments(reviewThree).mean)}}`, `{m:G'(1)=0.1+4*0.3=${exactText(polyMoments(reviewFour).first)}} and {m:G''(1)=12*0.3=${exactText(polyMoments(reviewFour).second)}}, so {m:Var(X)=3.6+1.3-1.3^2=${exactText(polyMoments(reviewFour).variance)}}`,
    `and the only way to make {m:t^5} is {m:0.7t^2*0.4t^3=${exactText(0.7 * 0.4)}t^5}`, `{m:W=2X+5}, so {m:Var(W)=2^2*1.3=${exactText(4 * 1.3)}}`, `so {m:Var(X)=8*0.55*0.45=${exactText(8 * 0.55 * 0.45)}}`.replace(/=([\d.]+)\}$/, (m, v) => `=${exactText(Number(Number(v).toFixed(9)))}}`),
    `{m:G(1)=0.15+k+0.35=1}, so {m:k=0.5}. {m:G'(1)=0.15+2*0.5+3*0.35=${exactText(polyMoments(reviewMixedOne).mean)}}`, `{m:P(X+Y=1)=4.3e^(-4.3)=${fixed(poissonPmf(1, 4.3), 6)}}`, `{m:E(W)=2*3.6+3=${exactText(2 * 9 * 0.4 + 3)}}`,
    `{m:E(W)=3+5.4=8.4}`, `=10*0.015006*0.4225=${fixed(nbPmf(6, 4, 0.35), 6)}}`, `=frac(2.6, 0.1225)=${fixed((4 * 0.65) / 0.35 ** 2, 3)}}`,
    `{m:0.2*0.3+0.5^2+0.3*0.2=0.06+0.25+0.06=${exactText(bakeryTotal[2])}}`, `{m:Var(X)=0.6+1.1-1.21=${exactText(polyMoments(bakery).variance)}}`, `{m:Var(T)=2*0.49=${exactText(polyMoments(bakeryTotal).variance)}}`,
  ];
  assert.ok(sameFunction(evaluatePoly(multiplyPoly([0.6, 0.4], [0.7, 0, 0, 0.3])), evaluatePoly([0.42, 0.28, 0, 0.18, 0.12])), 'Ben: the product');
  assert.ok(sameFunction(evaluatePoly(coins), (t) => (0.5 + 0.5 * t) ** 2), 'the coins are B(2, 0.5)');
  assert.ok(sameFunction(seriesOf((x) => nbPmf(x, 2, 0.65)), (t) => (0.4225 * t * t) / (1 - 0.35 * t) ** 2), 'flip worked example (c) is NB(2, 0.65)');
  assert.ok(sameFunction(seriesOf((x) => nbPmf(x, 4, 0.55)), (t) => ((0.55 * t) / (1 - 0.45 * t)) ** 4), 'four Geo(0.55) waits make NB(4, 0.55)');
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'every recomputed number is printed on the page');
});

// ---- mark schemes, board line, the page's claims, the figure -------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const totals = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(totals, [6, 6, 5, 7]);
  let at = 0;
  for (const total of totals) {
    let sum = 0;
    while (sum < total) { sum += Number(/data-marks="(\d+)"/.exec(marked[at].block)[1]); at += 1; }
    assert.equal(sum, total);
  }
});

test('the board line follows the syllabus: Edexcel Further Statistics 1 only, in the page and in the facts', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 1 only \(sections 7\.1 to 7\.3\)/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|OCR|MEI/);
  assert.match(page, /This page is for Edexcel Further Statistics 1 only\. AQA, OCR A and OCR MEI do not list it, so students of those boards can skip it\./);
});

test('the page links every page whose ideas it uses, and makes no claim about a next page', () => {
  for (const href of ['poisson.html', 'negative-binomial.html', 'geometric.html', 'discrete-uniform-binomial.html', 'linear-combinations.html', '../a-level/differentiation-rules.html', '../a-level/binomial-general.html']) {
    assert.ok(page.includes(`<a href="${href}">`), `links ${href}`);
  }
  assert.match(page, /<p><b>Enough of the chain rule, the binomial expansion and adding independent variables for this page\.<\/b>/);
  assert.doesNotMatch(page, /\bnext (page|topic)\b/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i);
});

test('every factorial outside the maths is written with its value, as "3! = 6"', () => {
  const words = page.replace(/\{m:[^}]*\}/g, ' ');
  const factorials = [...words.matchAll(/(\d)!(.{0,4})/g)];
  assert.ok(factorials.length > 0);
  for (const [whole, n, after] of factorials) assert.ok(after.startsWith(` = ${factorial(Number(n))}`), whole);
});

test('every letter on the page is in the letters paragraph', () => {
  const letters = /<p><b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(page)[1];
  const inMaths = new Set([...page.matchAll(/\{m:([^}]*)\}/g)].flatMap((m) => m[1].replace(/frac|sqrt|nCr|lambda|sim|Var|"[^"]*"|e\^|E\(|P\(|G_?[XYWT(+]?/g, ' ').match(/\b[a-zA-Z]\b/g) ?? []));
  for (const letter of inMaths) assert.ok(letters.includes(`{m:${letter}}`) || letters.includes(`{m:${letter}=`) || letter === 'G' || letter === 'B' || letter === 'E' || letter === 'P' || letter === 'e', `${letter} is in the letters paragraph`);
});

test('the university paragraph is 40 to 80 words, names no institution, has no link and is hedged', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /often/);
});

test('the page words are the glossary ids, in order, and every term is used on the page', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('no ladder prints an evaluated number or derivative: a step says what to do, never a value that earns a mark', () => {
  for (const q of questions) {
    const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)?.[1] ?? '';
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, q.text.slice(0, 50));
    assert.doesNotMatch(ladder, /G'+\(t\)=/, `${q.text.slice(0, 50)}: a ladder prints a derivative`);
  }
});

test('the figure is drawn from the four-value table, and its bars are the coefficients of the polynomial beside it', () => {
  const svg = FIGURES['probability-generating-functions-four-value-bars']();
  const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(bars, FOUR_VALUE_TABLE);
  const polynomial = FOUR_VALUE_TABLE.map(([x, p]) => `${p}t${x === 1 ? '' : `^${x}`}`).join('+');
  assert.ok(page.includes(`{m:G(t)=${polynomial}}`), 'the worked example prints the same polynomial');
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('the page prints no statistical table', () => {
  assert.doesNotMatch(page, /\{table-/);
});

test('every ladder says what to do and with what, and prints no evaluated number or set-up equation with a value in it', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.ok(ladders.length >= 10, 'the page has ladders');
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder, /(?<!G\(1)[)!]\s*=\s*-?\d+(?:\.\d+)?(?=\s*[},]|\.(?!\d))/, `a ladder prints the value of a function or factorial: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder, /\b[a-z]\s*[+*-]\s*[a-z0-9.]+\s*=\s*-?\d/, `a ladder prints an equation with its value in it: ${ladder.slice(0, 90)}`);
  }
});

test('the product grid has every pair of terms, and the two with the same power are joined', () => {
  const svg = FIGURES['probability-generating-functions-product-grid']();
  assert.deepEqual([numberDataOf(svg, 'power'), numberDataOf(svg, 'coefficient')], [[0, 1, 1, 2], [0.25, 0.25, 0.25, 0.25]]);
  assert.match(svg, /total: 0\.25 \+ 0\.5t \+ 0\.25t/);
});
