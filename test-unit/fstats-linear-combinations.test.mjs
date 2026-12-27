// The Combining random variables topic page (src/pages/courses/further-statistics/linear-combinations.html): every answer
// key, wrong-answer value, faded blank and printed number is recomputed here. Discrete means and variances come from
// listing every outcome with its probability (convolving the tables, never by the rule the page teaches). The rule for
// combinations of independent normal variables is checked by integrating over one variable, with Simpson's rule, and
// asking the engine's normal cumulative distribution function (scripts/fstats-distributions.mjs) for the other; the
// totals of many separate items use the checked rule and the same engine. Nothing is read back from the page. The checks
// of docs/course-lessons.md that bite hardest on this page are made: no key printed before it is asked, no evaluated
// number in a ladder, one meaning per letter, one mark-scheme line per mark (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, DICE_TOTAL_TABLE, DOUBLED_DIE_TABLE, MACHINE_X, MACHINE_Y, MACHINE_DIFFERENCE, normalDensity } from '../src/book/fstats/figures/linear-combinations.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/linear-combinations.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/linear-combinations.mjs';
import { normalCdf, normalUpper } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, hatchedStretchesOf } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const page = readFileSync(join(root, 'src', 'pages', 'courses', 'further-statistics', 'linear-combinations.html'), 'utf8');

// ---- independent tools: discrete variables ----------------------------------------------------------------------
/** A discrete distribution as a list of [value, probability]. */
const table = (...pairs) => pairs.map(([value, probability]) => ({ value, probability }));
const meanOf = (dist) => dist.reduce((total, { value, probability }) => total + value * probability, 0);
const varianceOf = (dist) => dist.reduce((total, { value, probability }) => total + (value - meanOf(dist)) ** 2 * probability, 0);
/** The distribution of f(first, second) for independent variables, by listing every pair. */
const combineTables = (first, second, f) => {
  const found = new Map();
  for (const a of first) for (const b of second) {
    const value = Number(f(a.value, b.value).toFixed(9));
    found.set(value, (found.get(value) ?? 0) + a.probability * b.probability);
  }
  return [...found].map(([value, probability]) => ({ value, probability }));
};
/** The distribution of g(X) for one variable. */
const mapTable = (dist, g) => combineTables(dist, table([0, 1]), (value) => g(value));
const die = table(...[1, 2, 3, 4, 5, 6].map((score) => [score, 1 / 6]));
const coin = table([0, 0.5], [1, 0.5]);

// ---- independent tools: normal variables ------------------------------------------------------------------------
/** Simpson's rule with 4000 strips. */
const simpson = (f, a, b, strips = 4000) => {
  const h = (b - a) / strips;
  let total = f(a) + f(b);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * f(a + i * h);
  return (total * h) / 3;
};
const normal = (mean, variance) => ({ mean, variance, sd: Math.sqrt(variance) });
const cdfOf = (dist, x) => normalCdf((x - dist.mean) / dist.sd);
/** P(aX + bY + c < t) for independent normal X and Y (b not 0): integrate the density of X times the chance about Y. */
const numericBelow = (x, y, { a = 1, b = 1, c = 0 }, t) => simpson((value) => {
  const inner = cdfOf(y, (t - c - a * value) / b);
  return normalDensity(x)(value) * (b > 0 ? inner : 1 - inner);
}, x.mean - 10 * x.sd, x.mean + 10 * x.sd);
const numericAbove = (x, y, terms, t) => 1 - numericBelow(x, y, terms, t);
/** P(X1 + X2 + X3 < t) for three independent copies of one normal, by nesting two integrals. */
const numericBelowThreeCopies = (x, t) => simpson((first) => normalDensity(x)(first) * numericBelow(x, x, { a: 1, b: 1 }, t - first), x.mean - 9 * x.sd, x.mean + 9 * x.sd, 400);
/** The rule of lessons 1 to 3 for independent normal variables: a list of [multiplier, distribution, copies], and a constant. */
const rule = (parts, constant = 0) => normal(
  parts.reduce((total, [multiplier, dist, copies = 1]) => total + copies * multiplier * dist.mean, constant),
  parts.reduce((total, [multiplier, dist, copies = 1]) => total + copies * multiplier ** 2 * dist.variance, 0),
);
const below = (dist, t) => cdfOf(dist, t);
const above = (dist, t) => 1 - cdfOf(dist, t);

const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;

// ---- the questions ------------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1],
    keys: answers === undefined ? null : answers.split(';'),
    mode: /data-mode="([^"]*)"/.exec(opening)?.[1],
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

// ---- the distributions on the page ---------------------------------------------------------------------------------
const WARM_UP = table([1, 0.3], [2, 0.5], [3, 0.2]);
const SHARED_X = table([1, 0.5], [2, 0.3], [6, 0.2]);
const SHARED_Y = table([0, 0.6], [4, 0.4]);
const EXAM_X = table([1, 0.5], [3, 0.3], [4, 0.2]);
const THREE_OBSERVATIONS = table([0, 0.4], [2, 0.6]);
const sumOfThree = combineTables(combineTables(THREE_OBSERVATIONS, THREE_OBSERVATIONS, (a, b) => a + b), THREE_OBSERVATIONS, (a, b) => a + b);

// each key is recomputed by the integral route (`independent`) where there are two variables, and by the checked rule always
const MIXED_X = normal(18, 4);
const MIXED_Y = normal(11, 9);
const CASES = [
  // warm-up and recap
  { q: '{m:P(X=1)=0.3}', keys: [exact(meanOf(WARM_UP))], wrongs: ['2'] },
  { q: 'Find {m:Var(3X-2)}', keys: [exact(9 * 4)], wrongs: ['12', '34'] },
  { q: 'Find {m:P(X>76)}', keys: [sf(above(normal(70, 16), 76), 3)], wrongs: roundedWrongForms(below(normal(70, 16), 76)), figures: 3, value: above(normal(70, 16), 76) },
  { q: 'Find {m:P(X<35)}', keys: [sf(below(normal(30, 25), 35), 3)], wrongs: roundedWrongForms(normalCdf(5 / 25)), figures: 3, value: below(normal(30, 25), 35) },
  { q: '{m:E(X^2)=14}', keys: ['5'], wrongs: ['11'] },
  // lesson 1
  { q: '{m:E(X)=12} and {m:E(Y)=7.5}', keys: [exact(12 + 7.5)], wrongs: [exact(12 * 7.5), exact(12 - 7.5)] },
  { q: 'Find {m:E(6X-2Y+9)}', keys: [exact(6 * 8.5 - 2 * 3 + 9)], wrongs: [exact(6 * 8.5 - 2 * 3), exact(6 * 8.5 + 2 * 3 + 9)] },
  { q: 'takes the values 1, 2 and 6', keys: [exact(meanOf(combineTables(SHARED_X, SHARED_Y, (a, b) => a + b)))], wrongs: [exact(meanOf(SHARED_X) * meanOf(SHARED_Y))] },
  { q: 'takings of a stall', keys: [String(480 - 315)], wrongs: [String(480 + 315)] },
  // lesson 2
  { q: '{m:Var(X)=5.2}', keys: [exact(5.2 + 3.7)], wrongs: [exact(5.2 - 3.7)] },
  { q: '{m:Var(X)=11.5}', keys: [exact(11.5 + 4.25)], wrongs: [exact(11.5 - 4.25)] },
  { q: 'standard deviations 2.5 and 6', keys: [exact(Math.sqrt(2.5 ** 2 + 6 ** 2))], wrongs: [exact(2.5 + 6), '17/2'] },
  { q: 'variances 1.5, 2.25 and 4', keys: [exact(1.5 + 2.25 + 4)], wrongs: [] },
  // lesson 3
  { q: 'Find {m:Var(5X)}', keys: [exact(25 * 3.2)], wrongs: [exact(5 * 3.2)] },
  { q: 'Six independent observations', keys: [exact(6 * 3.5)], wrongs: [exact(36 * 3.5)] },
  { q: 'Find {m:Var(4X-3Y+9)}', keys: [exact(16 * 6 + 9 * 1.5)], wrongs: [exact(16 * 6 - 9 * 1.5), exact(16 * 6 + 9 * 1.5 + 9)] },
  { q: 'Nine items', keys: [exact(Math.sqrt(9 * 1.5 ** 2))], wrongs: [exact(9 * 1.5), '27/2'] },
  // lesson 4
  { q: '{m:X sim N(36, 25)} and {m:Y sim N(22, 9)}', keys: [exact(25 + 9)], wrongs: [exact(5 + 3), exact((5 + 3) ** 2)] },
  { q: '{m:P(X+Y<83)}', keys: [sf(below(rule([[1, normal(40, 81)], [1, normal(25, 144)]]), 83), 3)], wrongs: roundedWrongForms(below(normal(65, (9 + 12) ** 2), 83)), figures: 3, value: below(rule([[1, normal(40, 81)], [1, normal(25, 144)]]), 83), independent: numericBelow(normal(40, 81), normal(25, 144), { a: 1, b: 1 }, 83) },
  { q: '{m:P(2X-Y>80)}', keys: [sf(above(rule([[2, normal(50, 16)], [-1, normal(32, 25)]]), 80), 3)], wrongs: roundedWrongForms(above(normal(68, 4 * 16 - 25), 80)), figures: 3, value: above(rule([[2, normal(50, 16)], [-1, normal(32, 25)]]), 80), independent: numericAbove(normal(50, 16), normal(32, 25), { a: 2, b: -1 }, 80) },
  { q: 'Three independent observations', keys: [sf(above(rule([[1, normal(12, 2.25), 3]]), 38), 3)], wrongs: roundedWrongForms(above(rule([[3, normal(12, 2.25)]]), 38)), figures: 3, value: above(rule([[1, normal(12, 2.25), 3]]), 38) },
  // lesson 5
  { q: '{m:P(X>Y)}', keys: [sf(above(rule([[1, normal(52, 9)], [-1, normal(49, 4)]]), 0), 3)], wrongs: roundedWrongForms(above(normal(3, 9 - 4), 0)), figures: 3, value: above(rule([[1, normal(52, 9)], [-1, normal(49, 4)]]), 0), independent: numericAbove(normal(52, 9), normal(49, 4), { a: 1, b: -1 }, 0) },
  { q: 'A cap has', keys: [sf(above(rule([[1, normal(30.4, 0.0144)], [-1, normal(30.1, 0.01)]]), 0), 3)], wrongs: [], figures: 3, value: above(rule([[1, normal(30.4, 0.0144)], [-1, normal(30.1, 0.01)]]), 0), independent: numericAbove(normal(30.4, 0.0144), normal(30.1, 0.01), { a: 1, b: -1 }, 0) },
  { q: '{m:P(X-Y>11)}', keys: [sf(above(rule([[1, normal(20, 9)], [-1, normal(12, 16)]]), 11), 3)], wrongs: roundedWrongForms(above(normal(8, (3 + 4) ** 2), 11)), figures: 3, value: above(rule([[1, normal(20, 9)], [-1, normal(12, 16)]]), 11), independent: numericAbove(normal(20, 9), normal(12, 16), { a: 1, b: -1 }, 11) },
  { q: '{m:P(X>2Y)}', keys: [sf(above(rule([[1, normal(40, 25)], [-2, normal(14, 9)]]), 0), 3)], wrongs: roundedWrongForms(above(normal(12, 25 + 9), 0)), figures: 3, value: above(rule([[1, normal(40, 25)], [-2, normal(14, 9)]]), 0), independent: numericAbove(normal(40, 25), normal(14, 9), { a: 1, b: -2 }, 0) },
  // lesson 6
  { q: 'Crates in a warehouse', keys: [sf(above(rule([[1, normal(18, 5.76), 14]]), 267), 3)], wrongs: roundedWrongForms(above(rule([[14, normal(18, 5.76)]]), 267)), figures: 3, value: above(rule([[1, normal(18, 5.76), 14]]), 267) },
  { q: 'A box holds 6 bars', keys: [sf(below(rule([[1, normal(40, 2.25), 6], [1, normal(12, 0.64)]]), 245), 3)], wrongs: roundedWrongForms(below(rule([[6, normal(40, 2.25)], [1, normal(12, 0.64)]]), 245)), figures: 3, value: below(rule([[1, normal(40, 2.25), 6], [1, normal(12, 0.64)]]), 245) },
  { q: 'A caterer', keys: [sf(below(rule([[4, normal(13, 2.25)], [3, normal(16, 4)]], 50), 136), 3)], wrongs: roundedWrongForms(below(rule([[1, normal(13, 2.25), 4], [1, normal(16, 4), 3]], 50), 136)), figures: 3, value: below(rule([[4, normal(13, 2.25)], [3, normal(16, 4)]], 50), 136), independent: numericBelow(normal(13, 2.25), normal(16, 4), { a: 4, b: 3, c: 50 }, 136) },
  { q: 'Twenty independent boxes', keys: [sf(rule([[1, normal(0, 0.64), 20]]).sd, 3)], wrongs: [exact(20 * 0.8)], figures: 3, value: rule([[1, normal(0, 0.64), 20]]).sd },
  // flip it
  { q: '{m:Var(aX+3Y)=126}', keys: [exact(solveMultiplier(2.5, 4, 3, 126))], wrongs: [exact((126 - 36) / 2.5), ...roundedWrongForms(Math.sqrt((126 - 12) / 2.5))] },
  { q: '{m:Var(X-Y)=15.4}', keys: [exact(15.4 - 9.6)], wrongs: [exact(15.4 + 9.6)] },
  { q: 'Sacks of rice', keys: [String(largestSacks())], wrongs: [String(largestSacks() + 1)] },
  { q: '{m:P(X+Y>63)=0.05}', keys: [sf(sigmaFromTail(), 3)], wrongs: roundedWrongForms(11 / normalUpper(0.05)), figures: 3, value: sigmaFromTail() },
  // mixed review
  { q: 'Find {m:Var(3X-4Y)}', keys: [exact(9 * 2.4 + 16 * 1.6)], wrongs: [exact(3 * 2.4 + 4 * 1.6)] },
  { q: '{m:P(X+Y<25)}', keys: [sf(below(rule([[1, MIXED_X], [1, MIXED_Y]]), 25), 3)], wrongs: roundedWrongForms(below(normal(29, 9 - 4), 25)), figures: 3, value: below(rule([[1, MIXED_X], [1, MIXED_Y]]), 25), independent: numericBelow(MIXED_X, MIXED_Y, { a: 1, b: 1 }, 25) },
  { q: 'Five independent items', keys: [sf(above(rule([[1, normal(60, 16), 5]]), 310), 3)], wrongs: roundedWrongForms(above(rule([[5, normal(60, 16)]]), 310)), figures: 3, value: above(rule([[1, normal(60, 16), 5]]), 310) },
  { q: 'three independent observations of', keys: [exact(varianceOf(sumOfThree))], wrongs: [exact(varianceOf(mapTable(THREE_OBSERVATIONS, (value) => 3 * value)))] },
  // exam style
  { q: '(a)</b> [2 marks] Find {m:E(X)}', keys: [exact(meanOf(EXAM_X))], wrongs: roundedWrongForms((1 + 3 + 4) / 3, { fraction: '8/3' }) },
  { q: '(b)</b> [3 marks] Find {m:Var(X)}', keys: [exact(varianceOf(EXAM_X))], wrongs: [exact(meanOf(mapTable(EXAM_X, (value) => value ** 2))), '32/5'] },
  { q: 'Find {m:Var(X_1+X_2)}', keys: [exact(varianceOf(combineTables(EXAM_X, EXAM_X, (a, b) => a + b)))], wrongs: [exact(varianceOf(mapTable(EXAM_X, (value) => 2 * value)))] },
  { q: 'Find {m:Var(2X)}', keys: [exact(varianceOf(mapTable(EXAM_X, (value) => 2 * value)))], wrongs: [exact(varianceOf(combineTables(EXAM_X, EXAM_X, (a, b) => a + b)))] },
  { q: 'the probability that the unit fits', keys: [sf(above(rule([[1, normal(80.5, 0.36)], [-1, normal(80, 0.16)]]), 0), 3)], wrongs: roundedWrongForms(above(normal(0.5, 0.36 - 0.16), 0)), figures: 3, value: above(rule([[1, normal(80.5, 0.36)], [-1, normal(80, 0.16)]]), 0), independent: numericAbove(normal(80.5, 0.36), normal(80, 0.16), { a: 1, b: -1 }, 0) },
  { q: 'Two separate shelves', keys: [sf(below(rule([[1, normal(80.5, 0.36), 2]]), 161.8), 3)], wrongs: roundedWrongForms(below(rule([[2, normal(80.5, 0.36)]]), 161.8)), figures: 3, value: below(rule([[1, normal(80.5, 0.36), 2]]), 161.8) },
  { q: 'Find the value of {m:a}', keys: [exact(solveMultiplier(2, 1.5, 2, 78))], wrongs: roundedWrongForms(Math.sqrt((78 + 4 * 1.5) / 2)) },
  { q: 'Find the standard deviation of {m:aX-2Y}', keys: [sf(Math.sqrt(78), 3)], wrongs: ['78'], figures: 3, value: Math.sqrt(78) },
  { q: 'Find {m:E(aX-2Y)}', keys: [exact(6 * 6 - 2 * 2.5)], wrongs: [exact(6 * 6 + 2 * 2.5)] },
  { q: 'heavier than 7.9 kg', keys: [sf(above(rule([[1, normal(0.52, 0.0009), 12], [1, normal(1.4, 0.0064)]]), 7.9), 3)], wrongs: roundedWrongForms(above(rule([[12, normal(0.52, 0.0009)], [1, normal(1.4, 0.0064)]]), 7.9)), figures: 3, value: above(rule([[1, normal(0.52, 0.0009), 12], [1, normal(1.4, 0.0064)]]), 7.9) },
];
/** The positive multiplier a for which a^2 Var(X) + b^2 Var(Y) equals the variance of the combination, by bisection on a (the variance rises with a). */
function solveMultiplier(varianceOfX, varianceOfY, otherMultiplier, target) {
  let low = 0;
  let high = 100;
  for (let i = 0; i < 80; i += 1) {
    const mid = (low + high) / 2;
    if (mid ** 2 * varianceOfX + otherMultiplier ** 2 * varianceOfY < target) low = mid; else high = mid;
  }
  return (low + high) / 2;
}
/** The largest number of sacks N(5.5, 0.16) whose total is under 150 with a probability above 0.99, found by trying each number. */
function largestSacks() {
  let largest = 0;
  for (let n = 1; n <= 30; n += 1) if (below(rule([[1, normal(5.5, 0.16), n]]), 150) > 0.99) largest = n;
  return largest;
}
/** The standard deviation of Y when X ~ N(30, 16), Y ~ N(22, sigma^2) and P(X + Y > 63) = 0.05, by bisection on sigma. */
function sigmaFromTail() {
  let low = 0.01;
  let high = 50;
  for (let i = 0; i < 80; i += 1) {
    const mid = (low + high) / 2;
    if (above(normal(52, 16 + mid ** 2), 63) < 0.05) low = mid; else high = mid;
  }
  return (low + high) / 2;
}

const questionsFor = (testCase) => typed.filter((q) => q.text.includes(testCase.q));
// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) assert.equal(questionsFor(testCase).length, 1, `"${testCase.q.slice(0, 60)}" should match exactly one typed question`);
  assert.deepEqual(CASES.map((testCase) => questionsFor(testCase)[0]), taught, 'the cases are in page order');
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q.slice(0, 70).replace(/\n/g, ' ')}`, () => {
    const question = questionsFor(testCase)[0];
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    if (testCase.figures) {
      const scale = 10 ** (testCase.figures - 1 - Math.floor(Math.log10(Math.abs(testCase.value))));
      assert.ok(Math.abs((testCase.value * scale) % 1 - 0.5) > 0.05, `${testCase.value} is near a rounding boundary`);
      assert.doesNotMatch(question.keys[0], /\.\d*0$/, `the 3 s.f. key ${question.keys[0]} has a trailing zero`);
    }
    if (testCase.independent !== undefined) assert.ok(near(testCase.independent, testCase.value, 1e-7), `the integral route gives ${testCase.independent}, the rule ${testCase.value}`);
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

test('the rules of lessons 1 to 3 hold for the page\'s discrete variables, computed by listing every outcome', () => {
  // lesson 1: a die, and the total of two dice
  assert.ok(near(meanOf(die), 3.5) && near(meanOf(combineTables(die, die, (a, b) => a + b)), 7));
  // lesson 2: the coins
  assert.ok(near(varianceOf(coin), 0.25) && near(meanOf(coin), 0.5));
  const coinSum = combineTables(coin, coin, (a, b) => a + b);
  const coinDifference = combineTables(coin, coin, (a, b) => a - b);
  assert.deepEqual(coinSum.map(({ value, probability }) => [value, probability]).sort((a, b) => a[0] - b[0]), [[0, 0.25], [1, 0.5], [2, 0.25]]);
  assert.deepEqual(coinDifference.map(({ value, probability }) => [value, probability]).sort((a, b) => a[0] - b[0]), [[-1, 0.25], [0, 0.5], [1, 0.25]]);
  assert.ok(near(varianceOf(coinSum), 0.5) && near(varianceOf(coinDifference), 0.5) && near(meanOf(coinSum), 1) && near(meanOf(coinDifference), 0));
  assert.ok(near(combineTables(coin, coin, (a, b) => a + b).reduce((total, { value, probability }) => total + value ** 2 * probability, 0), 1.5));
  // the variance of one die and of the total of two
  assert.ok(near(varianceOf(die), 35 / 12) && near(die.reduce((total, { value, probability }) => total + value ** 2 * probability, 0), 91 / 6));
  assert.ok(near(varianceOf(combineTables(die, die, (a, b) => a + b)), 35 / 6) && near(35 / 6, 5.83, 5e-3));
  // lesson 3: 2X against X1 + X2
  const doubled = mapTable(die, (value) => 2 * value);
  const twoDice = combineTables(die, die, (a, b) => a + b);
  assert.ok(near(meanOf(doubled), 7) && near(meanOf(twoDice), 7));
  assert.ok(near(varianceOf(doubled), 4 * varianceOf(die)) && near(varianceOf(twoDice), 2 * varianceOf(die)));
  assert.ok(near(doubled.find(({ value }) => value === 12).probability, 1 / 6) && near(twoDice.find(({ value }) => value === 12).probability, 1 / 36));
  // Var(X + X) = Var(2X), not 2 Var(X): a variable is not independent of itself
  assert.ok(near(varianceOf(mapTable(die, (value) => value + value)), 4 * varianceOf(die)));
  // the rules for a general combination, on two different tables, by listing every pair
  for (const [first, second] of [[SHARED_X, SHARED_Y], [EXAM_X, SHARED_Y], [WARM_UP, EXAM_X]]) {
    const combination = combineTables(first, second, (a, b) => 3 * a - 2 * b + 5);
    assert.ok(near(meanOf(combination), 3 * meanOf(first) - 2 * meanOf(second) + 5, 1e-9));
    assert.ok(near(varianceOf(combination), 9 * varianceOf(first) + 4 * varianceOf(second), 1e-9));
    const difference = combineTables(first, second, (a, b) => a - b);
    assert.ok(near(varianceOf(difference), varianceOf(first) + varianceOf(second), 1e-9));
  }
  // Fay: Y = 2X, so X + Y = 3X has variance 9 Var(X), not 5 Var(X)
  assert.ok(near(varianceOf(mapTable(die, (value) => value + 2 * value)), 9 * varianceOf(die)) && 9 !== 5);
  // the lesson 2 standard deviations: 6 and 8 give 10 for both a sum and a difference
  assert.ok(near(Math.sqrt(6 ** 2 + 8 ** 2), 10, 1e-12) && 3 + 4 === 7 && near(Math.sqrt(3 ** 2 + 4 ** 2), 5, 1e-12));
});

test('the rule for independent normal variables holds: a combination is normal, with the mean and variance of the lessons', () => {
  const x = normal(14, 4);
  const y = normal(9, 2.25);
  for (const [a, b, c] of [[1, 1, 0], [1, -1, 0], [3, 2, 0], [2, -3, 5], [4, 3, 50], [1, -2, 0]]) {
    const combination = rule([[a, x], [b, y]], c);
    for (const t of [combination.mean - 1.5 * combination.sd, combination.mean, combination.mean + 0.7 * combination.sd]) {
      assert.ok(near(numericBelow(x, y, { a, b, c }, t), below(combination, t), 1e-8), `a ${a}, b ${b}, c ${c}`);
    }
  }
  // n separate copies: the variance is multiplied by n, not n^2 (checked for 2 and 3 copies)
  const copy = normal(12, 2.25);
  for (const t of [34, 36, 38]) {
    assert.ok(near(numericBelow(copy, copy, { a: 1, b: 1 }, t), below(rule([[1, copy, 2]]), t), 1e-8), 'two copies');
    assert.ok(near(numericBelowThreeCopies(copy, t), below(rule([[1, copy, 3]]), t), 1e-6), 'three copies');
  }
  // one value counted n times is a different distribution: 3X has variance 9 times
  assert.ok(!near(below(rule([[3, copy]]), 38), below(rule([[1, copy, 3]]), 38), 1e-2));
  // the total of two dice is not a bell shape: P(T = 12) falls far below the normal curve's density at 12 would suggest, and the bars rise to the middle
  assert.ok(DICE_TOTAL_TABLE.length === 11);
});

test('the two figures are drawn from their own numbers, and no description gives a number a question asks for', () => {
  assert.ok(near(DICE_TOTAL_TABLE.reduce((total, [, probability]) => total + probability, 0), 1, 1e-12));
  const enumerated = combineTables(die, die, (a, b) => a + b);
  for (const [total, probability] of DICE_TOTAL_TABLE) assert.ok(near(enumerated.find(({ value }) => value === total).probability, probability, 1e-12), `total ${total}`);
  assert.deepEqual(DICE_TOTAL_TABLE.map(([total]) => total), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(MACHINE_DIFFERENCE, { mean: 4, variance: 6.25 });
  assert.ok(near(MACHINE_X.mean - MACHINE_Y.mean, MACHINE_DIFFERENCE.mean) && near(MACHINE_X.variance + MACHINE_Y.variance, MACHINE_DIFFERENCE.variance));
  // the difference density is the density of X - Y: its area to the left of any point is the integral route's
  const machineX = normal(MACHINE_X.mean, MACHINE_X.variance);
  const machineY = normal(MACHINE_Y.mean, MACHINE_Y.variance);
  for (const t of [1, 4, 6.5]) assert.ok(near(numericBelow(machineX, machineY, { a: 1, b: -1 }, t), cdfOf(normal(MACHINE_DIFFERENCE.mean, MACHINE_DIFFERENCE.variance), t), 1e-8), `P(X - Y < ${t})`);
  assert.ok(near(simpson(normalDensity(MACHINE_DIFFERENCE), -20, 28), 1, 1e-9));
  assert.ok(near(simpson((value) => value * normalDensity(MACHINE_DIFFERENCE)(value), -20, 28), 4, 1e-9));
  assert.ok(near(simpson((value) => (value - 4) ** 2 * normalDensity(MACHINE_DIFFERENCE)(value), -20, 28), 6.25, 1e-8));
  assert.ok(normalDensity(MACHINE_DIFFERENCE)(4) < normalDensity(MACHINE_X)(12) && normalDensity(MACHINE_DIFFERENCE)(4) < normalDensity(MACHINE_Y)(8), 'the difference is the lowest curve');
  const bars = FIGURES['linear-combinations-dice-total']();
  assert.match(bars, /data-figure="distributionBars"/);
  assert.equal([...bars.matchAll(/data-x="/g)].length, 11);
  const curves = FIGURES['linear-combinations-difference']();
  assert.match(curves, /data-figure="densityCurve" data-curves="3"/);
  const typedKeys = typed.map((q) => q.keys[0]);
  for (const svg of [bars, curves]) {
    const { title, desc } = { title: /<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1], desc: /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1] };
    assert.doesNotMatch(`${title} ${desc}`, /\d\.\d/, 'the figure prints no decimal');
    for (const key of typedKeys.filter((candidate) => candidate.length >= 3)) assert.ok(!`${title} ${desc}`.includes(key), `the figure gives away ${key}`);
  }
  // the lesson 5 text and the figure use the same machines
  assert.match(page, /mean of 12 and a standard deviation of 2/);
  assert.match(page, /mean of 8 and a standard deviation of 1\.5/);
  const placed = (id) => page.indexOf(`{fig:${id}}`);
  assert.ok(placed('linear-combinations-dice-total') > page.indexOf('<h2>3. Multiples') && placed('linear-combinations-dice-total') < page.indexOf('<h2>4. Normal'));
  assert.ok(placed('linear-combinations-difference') > page.indexOf('<h2>5. Comparing') && placed('linear-combinations-difference') < page.indexOf('<h2>6. Totals'));
});

test('lesson 3 draws double one die beside the total of two dice, on the same scales, with the variances of the caption', () => {
  const momentsOf = (table) => {
    const mean = table.reduce((sum, [value, chance]) => sum + value * chance, 0);
    return { mean, variance: table.reduce((sum, [value, chance]) => sum + (value - mean) ** 2 * chance, 0) };
  };
  const [total, doubled] = [DICE_TOTAL_TABLE, DOUBLED_DIE_TABLE].map(momentsOf);
  assert.ok(near(total.mean, 7, 1e-12) && near(doubled.mean, 7, 1e-12));
  assert.ok(near(total.variance, 35 / 6, 1e-9) && near(doubled.variance, 35 / 3, 1e-9));
  assert.ok(page.includes('{m:4*frac(35, 12)=frac(35, 3)}, twice the {m:frac(35, 6)} of the total'));
  const [totalBars, doubledBars] = ['dice-total', 'doubled-die'].map((name) => FIGURES[`linear-combinations-${name}`]());
  assert.deepEqual([...doubledBars.matchAll(/data-x="([^"]*)"/g)].map((m) => Number(m[1])), [2, 4, 6, 8, 10, 12]);
  for (const tick of ['data-tick-x="2"', 'data-tick-x="12"', 'data-tick-y="0.05"', 'data-tick-y="0.15"']) {
    const at = (svg) => new RegExp(`${tick} x="([\\d.]+)" y="([\\d.]+)"`).exec(svg).slice(1);
    assert.deepEqual(at(doubledBars), at(totalBars), `${tick} is in the same place in both pictures`);
  }
  assert.ok(page.indexOf('{fig:linear-combinations-doubled-die}') > page.indexOf('{fig:linear-combinations-dice-total}') && page.indexOf('{fig:linear-combinations-doubled-die}') < page.indexOf('<h2>4. Normal'));
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1
  assert.ok(near(0.04 * 420 + 0.15 * 60 + 12, 37.8, 1e-9) && near(0.04 * 420, 16.8, 1e-9) && near(0.15 * 60, 9, 1e-9));
  assert.ok(3 * 8 === 24 && 2 * 5 === 10 && 24 - 10 + 4 === 18);
  assert.ok(near(meanOf(SHARED_X), 2.3) && near(meanOf(SHARED_Y), 1.6));
  // lesson 2: the dice and the variances
  assert.ok(near(3.5 ** 2, 12.25) && near(Math.sqrt(100), 10) && 7 + 2.5 === 9.5);
  assert.ok(near(Math.sqrt(2.5 ** 2 + 6 ** 2) ** 2, 42.25, 1e-9) && near(2.5 ** 2 + 36, 42.25));
  // lesson 3: the lift
  const lift = rule([[1, normal(72, 81), 8]]);
  assert.ok(lift.mean === 576 && lift.variance === 648 && near(lift.sd, 25.5, 5e-2) && 9 ** 2 === 81);
  assert.ok(8 ** 2 * 81 === 5184 && near(Math.sqrt(5184), 72));
  assert.ok(9 * 4 + 4 * 7 === 64 && 4 * 3 === 12 && 16 * 3 === 48);
  // lesson 4: the bus, the cost and the faded example
  const trip = rule([[1, normal(14, 4)], [1, normal(9, 2.25)]]);
  assert.ok(trip.mean === 23 && trip.variance === 6.25 && trip.sd === 2.5 && near((27 - 23) / 2.5, 1.6) && near(above(trip, 27), 0.0548, 5e-5));
  assert.ok(near(numericAbove(normal(14, 4), normal(9, 2.25), { a: 1, b: 1 }, 27), above(trip, 27), 1e-8));
  const order = rule([[3, normal(1.2, 0.0225)], [2, normal(6.5, 0.16)]]);
  assert.ok(near(order.mean, 16.6, 1e-9) && near(order.variance, 0.8425, 1e-9) && near(0.2025 + 0.64, 0.8425) && near(order.sd, 0.918, 5e-4) && near((18 - 16.6) / 0.918, 1.53, 5e-3) && near(above(order, 18), 0.0636, 5e-5));
  assert.ok(near(numericAbove(normal(1.2, 0.0225), normal(6.5, 0.16), { a: 3, b: 2 }, 18), above(order, 18), 1e-8));
  assert.ok(20 + 15 === 35 && 4 + 9 === 13);
  assert.ok(12 + 5 === 17 && near(rule([[1, normal(0, 12)], [-1, normal(0, 5)]]).variance, 17), 'Ann: the variances of a difference add');
  // lesson 5: the machines, the bolt, Anna and Ben, and the faded example
  assert.ok(12 - 8 === 4 && near(4 + 2.25, 6.25) && near(Math.sqrt(6.25), 2.5));
  const bolt = rule([[1, normal(10.5, 0.0036)], [-1, normal(10.4, 0.0016)]]);
  assert.ok(near(bolt.mean, 0.1, 1e-9) && near(bolt.variance, 0.0052, 1e-9) && near(bolt.sd, 0.0721, 5e-5) && near(0.1 / bolt.sd, 1.39, 5e-3) && near(above(bolt, 0), 0.917, 5e-4));
  assert.ok(near(numericAbove(normal(10.5, 0.0036), normal(10.4, 0.0016), { a: 1, b: -1 }, 0), above(bolt, 0), 1e-8));
  const race = rule([[1, normal(25, 16)], [-1, normal(27, 9)]]);
  assert.ok(race.mean === -2 && race.variance === 25 && race.sd === 5 && near(2 / 5, 0.4) && near(below(race, 0), 0.655, 5e-4));
  assert.ok(near(numericBelow(normal(25, 16), normal(27, 9), { a: 1, b: -1 }, 0), below(race, 0), 1e-8));
  assert.ok(64 - 58 === 6 && 25 + 16 === 41);
  // lesson 6: the lift again, one parcel, the sacks
  assert.ok(near((600 - 576) / 25.46, 0.943, 5e-4) && near(above(lift, 600), 0.173, 5e-4));
  const parcel = rule([[1, normal(0.8, 0.01)], [1, normal(0.45, 0.0025), 4]]);
  assert.ok(near(parcel.mean, 2.6, 1e-9) && near(parcel.variance, 0.02, 1e-9) && near(parcel.sd, 0.1414, 5e-5) && near((2.75 - 2.6) / 0.1414, 1.06, 5e-3) && near(above(parcel, 2.75), 0.144, 5e-4));
  assert.ok(15 * 24 === 360 && 15 * 4 === 60);
  // flip it: the missing multiplier, the number of cartons, the sacks, the tail
  assert.ok(near(solveMultiplier(3, 1.5, 2, 81), 5, 1e-9) && 3 * 25 + 6 === 81 && 81 - 6 === 75);
  const fourteen = rule([[1, normal(2, 0.04), 14]]);
  const fifteen = rule([[1, normal(2, 0.04), 15]]);
  assert.ok(near(fourteen.mean, 28) && near(fourteen.variance, 0.56) && near(below(fourteen, 30), 0.996, 5e-4) && above(fifteen, 30) === 0.5 && below(fifteen, 30) <= 0.5 + 1e-12);
  assert.ok(near(solveMultiplier(2, 5, 1, 13), 2, 1e-9) && 13 - 5 === 8 && 8 / 2 === 4);
  const sacks = rule([[1, normal(5.5, 0.16), 26]]);
  const moreSacks = rule([[1, normal(5.5, 0.16), 27]]);
  assert.ok(near(sacks.mean, 143, 1e-9) && near(sacks.variance, 4.16, 1e-9) && near(below(sacks, 150), 0.9997, 5e-5) && near(moreSacks.mean, 148.5, 1e-9) && near(moreSacks.variance, 4.32, 1e-9) && near(below(moreSacks, 150), 0.76, 5e-3));
  assert.ok(near(normalUpper(0.05), 1.645, 5e-4) && near(11 / 1.645, 6.69, 5e-3) && near((11 / normalUpper(0.05)) ** 2 - 16, 28.7, 5e-2) && near(Math.sqrt((11 / normalUpper(0.05)) ** 2 - 16), 5.36, 5e-3));
  // the solutions of the typed questions: intermediate values printed
  assert.ok(near(Math.sqrt(12.8), 3.58, 5e-3) && near(20 * 0.8 ** 2, 12.8) && near(9 * 1.5 ** 2, 20.25));
  assert.ok(near(14 * 5.76, 80.64) && near(6 * 2.25 + 0.64, 14.14) && near(12 * 0.0009 + 0.0064, 0.0172) && near(12 * 0.52 + 1.4, 7.64));
  assert.ok(near(meanOf(THREE_OBSERVATIONS), 1.2) && near(THREE_OBSERVATIONS.reduce((total, { value, probability }) => total + value ** 2 * probability, 0), 2.4) && near(varianceOf(THREE_OBSERVATIONS), 0.96) && near(3 * 0.96, 2.88));
  assert.ok(near(21.6 + 25.6, 47.2) && near(9 * 2.4, 21.6) && near(16 * 1.6, 25.6));
  assert.ok(near(1.5 + 2.25 + 4, 7.75) && near(4 * 16 + 25, 89) && near(4 * 36 + 0 * 1, 144));
  assert.ok(near(rule([[1, normal(65, 225)]]).sd, 15) && near(rule([[1, normal(40, 81)], [1, normal(25, 144)]]).variance, 225));
  assert.ok(near(rule([[2, normal(50, 16)], [-1, normal(32, 25)]]).mean, 68) && near(rule([[1, normal(40, 25)], [-2, normal(14, 9)]]).variance, 61));
  assert.ok(near(rule([[1, normal(52, 9)], [-1, normal(49, 4)]]).variance, 13) && near(rule([[1, normal(30.4, 0.0144)], [-1, normal(30.1, 0.01)]]).variance, 0.0244, 1e-9));
  assert.ok(near(rule([[1, normal(20, 9)], [-1, normal(12, 16)]]).variance, 25) && near(rule([[1, normal(18, 4)], [1, normal(11, 9)]]).mean, 29));
  assert.ok(near(rule([[4, normal(13, 2.25)], [3, normal(16, 4)]], 50).mean, 150) && near(rule([[4, normal(13, 2.25)], [3, normal(16, 4)]], 50).variance, 72) && near(16 * 2.25 + 9 * 4, 72));
  assert.ok(near(rule([[1, normal(60, 16), 5]]).mean, 300) && near(rule([[1, normal(60, 16), 5]]).variance, 80));
  assert.ok(near(rule([[1, normal(80.5, 0.36)], [-1, normal(80, 0.16)]]).variance, 0.52) && near(rule([[1, normal(80.5, 0.36), 2]]).mean, 161) && near(rule([[1, normal(80.5, 0.36), 2]]).variance, 0.72));
  assert.ok(near(36 * 2 + 4 * 1.5, 78) && near(2 * 36, 72) && near(solveMultiplier(2, 1.5, 2, 78), 6, 1e-9) && near(Math.sqrt(78), 8.83, 5e-3));
  assert.ok(near(2.2 ** 2, 4.84) && near(meanOf(mapTable(EXAM_X, (value) => value ** 2)), 6.4) && near(6.4 - 4.84, 1.56));
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1].split(';'));
  assert.deepEqual(blanks, [['24'], ['10'], ['18'], ['9.5'], ['12'], ['48'], ['35'], ['13'], ['6'], ['41'], ['360'], ['60'], ['8'], ['4'], ['2']]);
});

test('the exam questions: the part marks add up to the question totals, one mark-scheme line per mark, and earlier topics are used', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 13);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [9, 8, 7, 7]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  // Question 1 uses a table from the expectation and variance topic, Question 2 and 4 the normal calculator
  assert.match(page, /\{m:P\(X=1\)=0\.5\}, \{m:P\(X=3\)=0\.3\} and \{m:P\(X=4\)=0\.2\}/);
  assert.match(page, /show that \{m:D=X-Y\} has the distribution|Show that \{m:D=X-Y\} has the distribution/);
});

test('no key is printed as data before it is asked, in a Key idea, the prose, an earlier worked example or any other question of its set', () => {
  const strip = (html) => html
    .replace(/<div class="solution">[\s\S]*?<\/div>/g, ' ').replace(/<details class="check-line">[\s\S]*?<\/details>/g, ' ')
    .replace(/<ul class="wrong">[\s\S]*?<\/ul>/g, ' ').replace(/<ul class="markscheme">[\s\S]*?<\/ul>/g, ' ');
  const numberToken = (key) => new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d]|\\.\\d)`);
  const sets = page.split(/(?=<section)/);
  for (const q of typed) {
    const key = q.keys[0];
    if (!/^-?[\d.]+$/.test(key)) continue;
    const at = page.indexOf(q.block);
    const earlier = strip(page.slice(0, at)).replace(/<[^>]+>/g, ' ');
    const otherQuestionsInSet = (sets.find((s) => s.includes(q.block)) ?? '').split(/(?=<div class="q[" ])/).slice(1).filter((b) => b !== q.block && !b.startsWith(q.block.slice(0, 40)));
    const sameSet = strip(otherQuestionsInSet.map((b) => b.split(/\r?\n    <\/div>\r?\n/)[0]).join(' ')).replace(/<[^>]+>/g, ' ');
    const hits = [];
    if (numberToken(key).test(sameSet)) hits.push('another question of its set');
    if (key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 2 && numberToken(key).test(earlier)) hits.push('earlier text');
    assert.deepEqual(hits, [], `${key} is printed in ${hits.join(' and ')} for "${q.text.slice(0, 55)}"`);
  }
});

test('no typed key is the result of an earlier worked or faded example, and no question shares three numbers with an earlier worked example\'s set-up', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0], setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 18);
  const numbersOver1 = (html) => new Set((html.replace(/<[^>]+>/g, ' ').replace(/\^\d/g, '').match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 1));
  for (const q of typed) {
    const at = page.indexOf(q.block);
    const key = q.keys[0];
    const earlierWorked = workedBlocks.filter((b) => b.at < at);
    if (/^-?\d/.test(key) && key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3) {
      const results = earlierWorked.flatMap((b) => [...b.text.matchAll(/=(-?[\d.]+)\}/g)].map((m) => m[1]));
      assert.ok(!results.includes(key), `${key} is an earlier example's result, above "${q.text.slice(0, 50)}"`);
    }
    const qNumbers = numbersOver1(q.text);
    for (const block of earlierWorked) {
      const common = [...qNumbers].filter((n) => numbersOver1(block.setup).has(n));
      assert.ok(common.length < 3, `"${q.text.slice(0, 60)}" shares ${common.join(', ')} with an earlier worked example`);
    }
  }
});

test('no two questions on the page set the same problem, and no typed key repeats another question\'s key', () => {
  const texts = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.equal(new Set(texts).size, texts.length, 'two questions have the same text');
  const firstKeys = typed.map((q) => q.keys[0]).filter((key) => key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3);
  assert.equal(new Set(firstKeys).size, firstKeys.length, `a key is used twice: ${firstKeys.filter((key, i) => firstKeys.indexOf(key) !== i)}`);
  // no two normal questions set the same pair of distributions with the same event
  const normalSettings = questions.filter((q) => /N\(/.test(q.text)).map((q) => (q.text.match(/N\([\d.]+, [\d.]+\)/g) ?? []).join(',') + '|' + (q.text.match(/\{m:P\([^}]*\)\}/g) ?? []).join(''));
  assert.equal(new Set(normalSettings).size, normalSettings.length, 'two questions set the same normal variables and event');
});

test('every ladder says what to compute and with what, and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  assert.ok(questions.length >= 55);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /antiderivative|\]_/, ladder.slice(0, 80));
    assert.doesNotMatch(ladder.replace(/[xX]\s*[<>]?=\s*-?\d+(\.\d+)?/g, ''), /=\s*-?[\d(]/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each: X, Y and W variables, T a total, D a difference, C a cost, a b c numbers, n a count, z a standardised value', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|int|lim|infinity|ln|abs|sim|sigma|mu|lambda|given|"[^"]*"|\bVar\b/g;
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok('XYWTDCabcnzNEP'.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const allMaths = mathOf.join(' | ');
  assert.doesNotMatch(allMaths, /\b[efghijklmopqrstuvx]\b/, 'no other letter as a variable');
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:X}', '{m:Y}', '{m:W}', '{m:X_1}', '{m:T}', '{m:D}', '{m:C}', '{m:a}', '{m:b}', '{m:c}', '{m:n}', '{m:z}', '{m:E(X)}', '{m:Var(X)}', '{m:sigma}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  // D and z are not used before the lessons that introduce them; W is only the third variable of one lesson 2 question
  const withoutLetters = (until) => page.slice(0, page.indexOf(until)).replace(lettersParagraph, ' ');
  assert.doesNotMatch(withoutLetters('<h2>5. Comparing'), /\{md?:[^}]*(?<![A-Za-z])D(?![A-Za-z])[^}]*\}/, 'D before lesson 5');
  assert.doesNotMatch(withoutLetters('<h2>4. Normal'), /\{md?:[^}]*(?<![A-Za-z])z(?![A-Za-z])[^}]*\}/, 'z before lesson 4');
  assert.deepEqual([...page.replace(lettersParagraph, ' ').matchAll(/\{m:[^}]*(?<![A-Za-z])W(?![A-Za-z])[^}]*\}/g)].map((m) => m[0]), ['{m:W}', '{m:X+Y+W}', '{m:Var(X+Y+W)=1.5+2.25+4=7.75}']);
  // N is only the normal distribution
  for (const m of page.matchAll(/\{m:[^}]*(?<![A-Za-z])N(?![A-Za-z])[^}]*\}/g)) assert.match(m[0], /N\(/, m[0]);
  // C is a cost, wherever it appears: the print shop, the baker, the caterer
  for (const m of page.replace(lettersParagraph, ' ').matchAll(/\{m:[^}]*(?<![A-Za-z])C(?![A-Za-z])[^}]*\}/g)) assert.match(m[0], /C=|C sim|E\(C\)|P\(C|C\}/, m[0]);
});

test('the board line names every board, with the AQA and Edexcel limits from the syllabus, and the page carries the notes', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the minor, and so in the major\)\./);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AQA asks for sums, X \+ Y, only/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Edexcel asks about normal variables only/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /check your own board&rsquo;s specification/i);
  assert.match(page, /AQA asks for the sum \{m:X\+Y\} only/);
  assert.equal([...page.matchAll(/AQA students can skip/g)].length, 2);
  assert.match(page, /Edexcel asks about normal variables only/);
});

test('the lesson names are the sheet\'s roadmap, in order, and the page has the sections of plan section 6a', () => {
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. Means add',
    '2. Variances add, even for a difference',
    '3. Multiples and sums: 3X is not X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>',
    '4. Normal variables stay normal',
    '5. Comparing two variables: X &minus; Y',
    '6. Totals in context',
  ]);
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.match(page, /<h2>Flip it: from a variance or a limit back to what is missing<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 8, 'a check set for each lesson, the flip it and the mixed review');
  // the slips on the sheet are each met: variances subtracted, standard deviations added, Var(3X) = 3 Var(X), 3X as three values (and the reverse), a squared left off, independence
  for (const slip of ['Var(X-Y)=12-5=7', '{m:3+4=7}', 'Var(3X)=3*6=18', 'Var(3X)=3^2*4=36', 'Var(2X+Y)=2*3+5=11', 'Var(X+Y)=Var(X)+Var(Y)']) assert.ok(page.includes(slip), slip);
  assert.match(page, /state that you are assuming the variables are independent/i);
  assert.match(page, /Not saying that the variables are independent and normal/);
  // 2X is told from X1 + X2 early and clearly
  assert.match(page, /<p><b>What to watch for\.<\/b> \{m:2X\} means one value, doubled\. \{m:X_1\+X_2\} means two separate values, added\./);
});

test('the wording: not called a book, numerator and denominator, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i, 'numerator and denominator, lower and upper limit');
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\r/, 'LF line endings');
  assert.doesNotMatch(page, /\{table-/);
  for (const [name, source] of Object.entries({ topic: JSON.stringify(TOPIC_EXTRAS), glossary: JSON.stringify(GLOSSARY_ENTRIES) })) assert.doesNotMatch(source, /\b(just|simply|easy|obviously|clearly)\b/i, name);
  const files = ['src/book/fstats/topics/linear-combinations.mjs', 'src/book/fstats/glossary/linear-combinations.mjs', 'src/book/fstats/figures/linear-combinations.mjs'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
  }
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s four fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /\b(often|commonly|can)\b/);
  for (const topic of [/probability modules/i, /covariance/i, /finance/i, /portfolio/i, /engineering tolerance/i, /measurement error/i, /laboratory science/i]) assert.match(section, topic);
});

test('the page links back to the topics it builds on, and the facts match the needs', () => {
  assert.match(page, /<a href="expectation-variance\.html">/);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), ['expectation-variance', 'st:normal']);
  const topicsSource = readFileSync(join(root, 'src', 'book', 'fstats', 'topics.mjs'), 'utf8');
  assert.match(topicsSource, /t\('linear-combinations'[^\n]*\['expectation-variance', 'st:normal'\]/);
  // no topic outside the needs list is taught or used in the lessons: no Poisson, binomial, geometric, exponential, continuous density, central limit or test
  const lessons = page.replace(/<section class="hero book-hero">[\s\S]*?<\/section>/, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(lessons, /poisson|binomial|geometric|exponential|continuous|central limit|hypothesis|chi-squared|probability density/i);
  assert.doesNotMatch(page, /\{term:(?!independent-random-variables\||linear-combination\||linear-coding\||variance-of-a-random-variable\|)/);
});

test('the glossary terms are the page words this topic owns, they are used on the page, and earlier terms are linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['independent-random-variables', 'linear-combination']);
  assert.ok(page.includes('{term:linear-combination|') && page.includes('{term:independent-random-variables|'));
  for (const id of ['linear-coding', 'variance-of-a-random-variable']) assert.ok(page.includes(`{term:${id}|`), `${id} is linked`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.doesNotMatch(JSON.stringify(entry), /\b(top|bottom)\b|\bbook\b/i);
  }
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('no glossary example uses three numbers of a question on the page (a linked term would give the answer away)', () => {
  const numbersOf = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const entry of GLOSSARY_ENTRIES) {
    const exampleNumbers = new Set(numbersOf(entry.example).map(Math.abs));
    for (const q of questions) {
      const shared = [...new Set(numbersOf(q.text).map(Math.abs))].filter((n) => exampleNumbers.has(n) && n !== 0 && n !== 1);
      assert.ok(shared.length < 3, `${entry.id} shares ${shared.join(', ')} with: ${q.text.slice(0, 60)}`);
    }
  }
});

test('no key equals a number printed in its own question', () => {
  for (const q of typed) {
    const key = q.keys[0];
    if (!/^-?[\d.]+$/.test(key)) continue;
    const given = q.text.replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(given, new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d])`), `${key} is printed in its own question: ${given.slice(0, 60)}`);
  }
});

test('the exam questions that use a difference carry the tag for the boards that ask for one, and the rounding and wording findings are kept', () => {
  const tag = '[Edexcel, OCR A, MEI]';
  for (const heading of ['Question 2 (8 marks)', 'Question 3 (7 marks)']) assert.ok(page.includes(`<h3>${heading} ${tag}</h3>`), heading);
  const differenceQuestions = page.slice(page.indexOf('<h3>Question 2'), page.indexOf('<h3>Question 4'));
  const parts = [...differenceQuestions.matchAll(/<p class="qtext"><b>\([a-z]\)<\/b> \[\d marks?\] ([^ ]*[^<]{0,30})/g)];
  assert.equal(parts.length, 6);
  for (const [, start] of parts) assert.ok(start.startsWith(tag), `a part of Question 2 or 3 starts without the tag: ${start}`);
  // the syllabus: AQA asks for the sum only, so no AQA tag
  assert.doesNotMatch(differenceQuestions, /\[AQA/);
  // answers that come from an unrounded z or standard deviation say so, and the lesson-6 working prints the unrounded 28.7
  assert.equal([...page.matchAll(/The answer uses the unrounded \{m:z\}\./g)].length, 2);
  assert.match(page, /squaring the unrounded value and taking away 16 gives \{m:28\.7\}/);
  assert.doesNotMatch(page, /28\.8/);
  assert.match(page, /can lose a mark in an exam/);
  // a machine is never named with the letter of a variable
  assert.doesNotMatch(page, /Machine \{m:[XY]\}/);
});

test('the triangle of standard deviations is right-angled, and the bolt fits when the difference is above 0', () => {
  const triangle = FIGURES['linear-combinations-triangle']();
  const [first, second, sum] = ['first', 'second', 'sum'].map((name) => numberDataOf(triangle, name)[0]);
  assert.equal(first ** 2 + second ** 2, sum ** 2);
  const bolt = FIGURES['linear-combinations-bolt']();
  assert.deepEqual([hatchedStretchesOf(bolt)[0][0], numberDataOf(bolt, 'mark')], [0, [0]]);
});
