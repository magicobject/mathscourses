// The Mean and variance of a continuous random variable topic page
// (src/pages/courses/further-statistics/continuous-mean-variance.html): every answer key, wrong-answer value, faded
// blank and printed number is recomputed here from the density in the question, by Simpson's rule on the density
// (not read back from the page, and not by the antiderivatives the page prints). Every density is checked to have
// total area 1, every median is found by bisection on the area so far, and the order of the three averages is checked
// for each skewed density (docs/further-statistics-plan.md, section 8, the maths accuracy gate).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, balanceDensity, BALANCE_MEAN, skewDensity, SKEW_MODE, SKEW_MEDIAN, SKEW_MEAN, foldingDensity, twoStepDensity, TWO_STEP_MEAN } from '../src/book/fstats/figures/continuous-mean-variance.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/continuous-mean-variance.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/continuous-mean-variance.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'continuous-mean-variance.html'), 'utf8');

// ---- independent tools ------------------------------------------------------------------------------------------
/** Simpson's rule with 4000 strips. */
const simpson = (f, a, b, strips = 4000) => {
  const h = (b - a) / strips;
  let total = f(a) + f(b);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * f(a + i * h);
  return (total * h) / 3;
};
/** The integral of f from a to b, split at every join in between so a jump in the density is not integrated across. */
const integral = (f, a, b, joins = []) => {
  const cuts = [a, ...joins.filter((j) => j > a && j < b), b];
  return cuts.slice(1).reduce((sum, cut, i) => sum + simpson(f, cuts[i] + 1e-11, cut - 1e-11), 0);
};
/** A density on [from, to] (with any joins): its area, mean, E(X^2), variance and standard deviation, by integrating. */
const describe = ({ f, from, to, joins = [] }) => {
  const mean = integral((x) => x * f(x), from, to, joins);
  const meanOfSquare = integral((x) => x * x * f(x), from, to, joins);
  const variance = meanOfSquare - mean * mean;
  return { area: integral(f, from, to, joins), mean, meanOfSquare, variance, sd: Math.sqrt(variance) };
};
/** The mean of g(X) for a density. */
const meanOf = (density, g) => integral((x) => g(x) * density.f(x), density.from, density.to, density.joins);
/** The x in [from, to] where the area so far reaches `target`, by bisection: no algebra. */
const solveArea = (density, target) => {
  let low = density.from;
  let high = density.to;
  for (let i = 0; i < 100; i += 1) {
    const mid = (low + high) / 2;
    if (integral(density.f, density.from, mid, density.joins) < target) low = mid; else high = mid;
  }
  return (low + high) / 2;
};
const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));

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

// ---- the densities on the page ------------------------------------------------------------------------------------
const polynomial = (scale, power, from, to) => ({ f: (x) => (x < from || x > to ? 0 : scale * x ** power), from, to });
const balance = { f: balanceDensity, from: 0, to: 2 };
const cubic8 = polynomial(3 / 8, 2, 0, 2);
const linear4 = { f: (x) => (x < 0 || x > 2 ? 0 : (x + 1) / 4), from: 0, to: 2 };
const quad64 = polynomial(3 / 64, 2, 0, 4);
const quartic81 = polynomial(4 / 81, 3, 0, 3);
const sixth = { f: (x) => (x < 0 || x > 2 ? 0 : (2 * x + 1) / 6), from: 0, to: 2 };
const falling25 = { f: (x) => (x < 0 || x > 5 ? 0 : (10 - 2 * x) / 25), from: 0, to: 5 };
const ninth = polynomial(2 / 9, 1, 0, 3);
const eighthLinear = polynomial(1 / 8, 1, 3, 5);
const quad125 = polynomial(3 / 125, 2, 0, 5);
const eighteenth = polynomial(1 / 18, 1, 0, 6);
const tenth = polynomial(1 / 10, 1, 4, 6);
const seventyTwo = polynomial(1 / 72, 2, 0, 6);
const eighthFalling = { f: (x) => (x < 0 || x > 4 ? 0 : (4 - x) / 8), from: 0, to: 4 };
const fourth = polynomial(1 / 4, 1, 1, 3);
const plusThree = { f: (x) => (x < 1 || x > 3 ? 0 : (x + 3) / 10), from: 1, to: 3 };
const quintic = polynomial(5 / 243, 4, 0, 3);
const coating = { f: (x) => (x < 0 || x > 3 ? 0 : (2 / 15) * (x + 1)), from: 0, to: 3 };
const fallingTo16 = { f: (x) => (x < 0 || x > 16 ? 0 : (16 - x) / 128), from: 0, to: 16 };
const cubic512 = polynomial(3 / 512, 2, 0, 8);
const call = { f: (x) => (x < 0 || x > 4 ? 0 : (3 * x * (4 - x)) / 32), from: 0, to: 4 };
const skew = { f: skewDensity, from: 0, to: 6, joins: [1] };
const triangle = { f: (x) => (x < 0 || x > 6 ? 0 : x <= 3 ? x / 9 : (6 - x) / 9), from: 0, to: 6, joins: [3] };
const stepsQuarter = { f: (x) => (x < 0 || x > 6 ? 0 : x <= 2 ? 0.25 : 0.125), from: 0, to: 6, joins: [2] };
const stepsFaded = { f: (x) => (x < 0 || x > 6 ? 0 : x <= 1 ? 0.5 : 0.1), from: 0, to: 6, joins: [1] };
const stepsCheck = { f: (x) => (x < 0 || x > 6 ? 0 : x <= 2 ? 0.3 : 0.1), from: 0, to: 6, joins: [2] };
const stepsDee = { f: (x) => (x < 0 || x > 6 ? 0 : x <= 2 ? 0.2 : 0.15), from: 0, to: 6, joins: [2] };
const waiting = { f: (x) => (x < 0 || x > 7 ? 0 : x <= 2 ? 0.2 : 0.12), from: 0, to: 7, joins: [2] };
const x8 = polynomial(1 / 8, 1, 0, 4);

// the symmetric density of the lesson 5 multiple-choice question, and its two rivals
const folded = { f: (x) => (x < 0 || x > 2 ? 0 : (3 * x * (2 - x)) / 4), from: 0, to: 2 };
const risingRival = polynomial(3 / 8, 2, 0, 2);
const fallingRival = { f: (x) => (x < 0 || x > 2 ? 0 : (3 * (2 - x) ** 2) / 8), from: 0, to: 2 };
const ALL = { folded, risingRival, fallingRival, quad125, eighteenth, tenth, seventyTwo, balance, cubic8, linear4, quad64, quartic81, sixth, falling25, ninth, eighthLinear, eighthFalling, fourth, plusThree, quintic, coating, fallingTo16, cubic512, call, skew, triangle, stepsQuarter, stepsFaded, stepsCheck, stepsDee, waiting, x8 };

// the discrete variable of the warm-up
const DISCRETE = [[1, 0.1], [2, 0.6], [3, 0.3]];
const discreteMean = DISCRETE.reduce((sum, [value, probability]) => sum + value * probability, 0);
const discreteMeanOfSquare = DISCRETE.reduce((sum, [value, probability]) => sum + value * value * probability, 0);

const CASES = [
  // warm-up and recap
  { q: 'int(0, 3) x^2 dx', keys: [exact(integral((x) => x * x, 0, 3))], wrongs: [exact(3 ** 3)] },
  { q: 'probabilities 0.1, 0.6 and 0.3. Find {m:E(X)}', keys: [exact(discreteMean)], wrongs: ['2'] },
  { q: 'the mean is 2.2. Find {m:Var(X)}', keys: [exact(discreteMeanOfSquare - discreteMean ** 2)], wrongs: [exact(discreteMeanOfSquare)] },
  { q: 'int(1, 4) 2x dx', keys: [exact(integral((x) => 2 * x, 1, 4))], wrongs: [exact(4 ** 2)] },
  // lesson 1
  { q: 'frac(4x^3, 81)} for {m:x} from 0 to 3. Find {m:E(X)}', keys: [exact(describe(quartic81).mean), '12/5'], wrongs: [exact((quartic81.from + quartic81.to) / 2)] },
  { q: 'frac(2x+1, 6)', keys: [sf(describe(sixth).mean, 3)], wrongs: [exact(describe(sixth).area)], figures: 3, value: describe(sixth).mean },
  { q: 'frac(10-2x, 25)', keys: [sf(describe(falling25).mean, 3)], wrongs: [exact((falling25.from + falling25.to) / 2)], figures: 3, value: describe(falling25).mean },
  // lesson 2
  { q: 'frac(2x, 9)} for {m:x} from 0 to 3. Find {m:Var(X)}', keys: [exact(describe(ninth).variance), '1/2'], wrongs: [exact(describe(ninth).meanOfSquare)] },
  { q: 'Find the standard deviation of {m:X}', keys: [sf(describe(eighthLinear).sd, 3)], wrongs: roundedWrongForms(describe(eighthLinear).variance, { fraction: '47/144' }), figures: 3, value: describe(eighthLinear).sd },
  { q: '{m:E(X)=3.2}', keys: [exact(11.5 - 3.2 ** 2)], wrongs: [exact(11.5 - 3.2)] },
  { q: 'frac(4-x, 8)} for {m:x} from 0 to 4. Find {m:Var(X)}', keys: [sf(describe(eighthFalling).variance, 3), '8/9'], wrongs: roundedWrongForms(describe(eighthFalling).meanOfSquare, { fraction: '8/3' }), figures: 3, value: describe(eighthFalling).variance },
  // lesson 3
  { q: 'frac(3x^2, 125)', keys: [exact(meanOf(quad125, (x) => 1 / x)), '3/10'], wrongs: roundedWrongForms(1 / describe(quad125).mean, { fraction: '4/15' }) },
  { q: 'Find {m:E(X^3)}', keys: [exact(meanOf(eighteenth, (x) => x ** 3))], wrongs: [exact(describe(eighteenth).mean ** 3)] },
  { q: 'mean area of the tile', keys: [exact(meanOf(tenth, (x) => x * x))], wrongs: roundedWrongForms(describe(tenth).mean ** 2, { fraction: '5776/225' }) },
  // lesson 4
  { q: 'Find {m:Var(4X-9)}', keys: [exact(16 * 3.5)], wrongs: [exact(4 * 3.5)] },
  { q: 'Find {m:E(5X-7)}', keys: [exact(5 * 8.4 - 7)], wrongs: [exact(5 * 8.4)] },
  { q: 'Find {m:Var(1-5X)}', keys: [exact(25 * 0.8)], wrongs: [exact(-5 * 0.8)] },
  { q: 'standard deviation of {m:4-2X}', keys: [exact(Math.sqrt(4 * 1.5 ** 2))], wrongs: [exact(-2 * 1.5)] },
  // lesson 5
  { q: 'from 3 to 11', keys: [exact((3 + 11) / 2)], wrongs: [] },
  { q: 'f(x)=0.3} for', keys: [exact(describe(stepsCheck).mean), '11/5'], wrongs: [exact(integral((x) => 0.3 * x, 0, 2) + integral((x) => 0.1 * x, 0, 6)), '12/5'] },
  { q: 'frac(3x(4-x), 32)', keys: [exact(describe(call).variance), '4/5'], wrongs: [exact(describe(call).meanOfSquare), '24/5'] },
  // lesson 6
  { q: '[Edexcel] {m:X} has density', keys: [sf(describe(fallingTo16).mean, 3)], wrongs: [exact((fallingTo16.from + fallingTo16.to) / 2)], figures: 3, value: describe(fallingTo16).mean },
  { q: 'For the density in the last question', keys: [sf(solveArea(fallingTo16, 0.5), 3)], wrongs: roundedWrongForms(16 + Math.sqrt(128)), figures: 3, value: solveArea(fallingTo16, 0.5) },
  // flip it
  { q: '{m:E(X)=3.6}', keys: [exact(3.6 * 5 / 4), '9/2'], wrongs: [exact(3.6 * 4 / 5), '72/25'] },
  { q: 'Find {m:v}, as an exact value', keys: [exact(3 / 32), '3/32'], wrongs: [exact(1 / 16), '1/16'] },
  { q: '{m:E(X)=7.5}. Find {m:k}', keys: [exact(7.5 * 6 / 5)], wrongs: [exact(7.5 * 5 / 6), '25/4'] },
  // mixed review
  { q: 'frac(x+3, 10)} for {m:x} from 1 to 3. Find {m:E(X)}', keys: [sf(describe(plusThree).mean, 3)], wrongs: [exact((plusThree.from + plusThree.to) / 2)], figures: 3, value: describe(plusThree).mean },
  { q: 'frac(5x^4, 243)', keys: [sf(describe(quintic).variance, 3)], wrongs: roundedWrongForms(describe(quintic).meanOfSquare, { fraction: '45/7' }), figures: 3, value: describe(quintic).variance },
  { q: 'A charge is {m:12X-5}', keys: [exact(12 * 5.3 - 5), '293/5'], wrongs: [exact(12 * 5.3), '318/5'] },
  { q: 'frac(x^2, 72)', keys: [exact(meanOf(seventyTwo, (x) => 1 / x)), '1/4'], wrongs: roundedWrongForms(1 / describe(seventyTwo).mean, { fraction: '2/9' }) },
  // exam style
  { q: 'Find {m:E(X)}, as an exact value. Type the answer', keys: [exact(describe(coating).mean), '9/5'], wrongs: [exact((coating.from + coating.to) / 2)] },
  { q: 'Find {m:Var(X)}, as an exact value. Type the answer', keys: [exact(describe(coating).variance), '33/50'], wrongs: [exact(describe(coating).meanOfSquare), '39/10'] },
  { q: 'Find the mean waiting time', keys: [exact(describe(waiting).mean), '31/10'], wrongs: [exact((waiting.from + waiting.to) / 2), '7/2'] },
  { q: 'waits longer than the mean', keys: [exact(integral(waiting.f, describe(waiting).mean, 7, [2])), '117/250'], wrongs: [exact(integral(waiting.f, 0, describe(waiting).mean, [2])), '133/250'] },
  { q: 'Find the variance of {m:X}, to 3 significant figures', keys: [sf(describe(waiting).variance, 3)], wrongs: roundedWrongForms(describe(waiting).meanOfSquare), figures: 3, value: describe(waiting).variance },
  { q: '[2 marks] [Edexcel] Find {m:E(X)}', keys: [exact(describe(cubic512).mean)], wrongs: [exact((cubic512.from + cubic512.to) / 2)] },
  { q: '[2 marks] [Edexcel] Find the median of {m:X}', keys: [sf(solveArea(cubic512, 0.5), 3)], wrongs: [exact(0.5 * 512)], figures: 3, value: solveArea(cubic512, 0.5) },
];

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
      assert.ok(Math.abs((testCase.value * scale) % 1 - 0.5) > 1e-6, `${testCase.value} is near a rounding boundary`);
    }
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

test('every density on the page has total area 1', () => {
  for (const [name, density] of Object.entries(ALL)) assert.ok(Math.abs(describe(density).area - 1) < 1e-9, `${name} has area ${describe(density).area}`);
});

test('the means, variances and medians printed in the lessons and worked examples are the recomputed ones', () => {
  const { mean: balanceMean, meanOfSquare: balanceSquare, variance: balanceVariance } = describe(balance);
  assert.ok(Math.abs(balanceMean - 4 / 3) < 1e-9 && Math.abs(balanceSquare - 2) < 1e-9 && Math.abs(balanceVariance - 2 / 9) < 1e-9);
  assert.ok(Math.abs(meanOf(balance, (x) => x ** 3) - 3.2) < 1e-9);
  // the coding example: Y = 3X + 1 on that density
  assert.ok(Math.abs(3 * balanceMean + 1 - 5) < 1e-9 && Math.abs(9 * balanceVariance - 2) < 1e-9);
  // worked examples of lessons 1 and 2
  assert.ok(Math.abs(describe(cubic8).mean - 1.5) < 1e-9 && Math.abs(describe(cubic8).meanOfSquare - 2.4) < 1e-9 && Math.abs(describe(cubic8).variance - 0.15) < 1e-9);
  assert.ok(Math.abs(describe(linear4).mean - 7 / 6) < 1e-9 && Math.abs(describe(linear4).meanOfSquare - 5 / 3) < 1e-9 && Math.abs(describe(linear4).variance - 11 / 36) < 1e-9);
  assert.equal(sf(describe(linear4).sd, 3), '0.553');
  assert.ok(Math.abs(describe(quad64).mean - 3) < 1e-9 && Math.abs(describe(quad64).meanOfSquare - 9.6) < 1e-9 && Math.abs(describe(quad64).variance - 0.6) < 1e-9);
  // lesson 3: E(1/X) against 1/E(X) for x/4 from 1 to 3, the cost X^2 + 2X, and the faded E(1/X)
  assert.ok(Math.abs(meanOf(fourth, (x) => 1 / x) - 0.5) < 1e-9 && Math.abs(describe(fourth).mean - 13 / 6) < 1e-9 && Math.abs(6 / 13 - 0.4615) < 1e-4);
  assert.ok(Math.abs(meanOf(linear4, (x) => x * x + 2 * x) - 4) < 1e-9 && Math.abs(5 / 3 + 2 * (7 / 6) - 4) < 1e-9);
  assert.ok(Math.abs(meanOf(quad64, (x) => 1 / x) - 0.375) < 1e-6);
  // lesson 4: C = 10X + 50, Y = 2 - 3X, Y = 2X + 5
  assert.equal((10 * describe(linear4).mean + 50).toFixed(2), '61.67');
  assert.equal((100 * describe(linear4).variance).toFixed(2), '30.56');
  assert.ok(Math.abs(2 - 3 * 1.5 + 2.5) < 1e-12 && Math.abs(9 * 0.15 - 1.35) < 1e-12 && 2 * 3 + 5 === 11 && Math.abs(4 * 0.6 - 2.4) < 1e-12);
  // lesson 5: the triangle in two pieces, its two integrals, and the symmetry; the steps; the faded pieces
  assert.ok(Math.abs(integral((x) => (x * x) / 9, 0, 3) - 1) < 1e-9 && Math.abs(integral((x) => (x * (6 - x)) / 9, 3, 6) - 2) < 1e-9 && Math.abs(describe(triangle).mean - 3) < 1e-9);
  for (const x of [0.4, 1.1, 2.6]) assert.ok(Math.abs(triangle.f(3 - x) - triangle.f(3 + x)) < 1e-12, 'the triangle folds at 3');
  assert.ok(Math.abs(integral((x) => 0.25 * x, 0, 2) - 0.5) < 1e-9 && Math.abs(integral((x) => 0.125 * x, 2, 6) - 2) < 1e-9 && Math.abs(describe(stepsQuarter).mean - 2.5) < 1e-9);
  assert.ok(Math.abs(integral((x) => 0.5 * x, 0, 1) - 0.25) < 1e-9 && Math.abs(integral((x) => 0.1 * x, 1, 6) - 1.75) < 1e-9 && Math.abs(describe(stepsFaded).mean - 2) < 1e-9);
  // the check-set solutions of lessons 5 and 1 to 4
  assert.ok(Math.abs(integral((x) => 0.3 * x, 0, 2) - 0.6) < 1e-9 && Math.abs(integral((x) => 0.1 * x, 2, 6) - 1.6) < 1e-9);
  assert.ok(Math.abs(describe(call).mean - 2) < 1e-9 && Math.abs(describe(call).meanOfSquare - 4.8) < 1e-9);
  for (const x of [0.5, 1.3, 1.9]) assert.ok(Math.abs(call.f(2 - x) - call.f(2 + x)) < 1e-12, 'the call density folds at 2');
  assert.ok(Math.abs(describe(ninth).mean - 2) < 1e-9 && Math.abs(describe(ninth).meanOfSquare - 4.5) < 1e-9);
  assert.ok(Math.abs(describe(eighthLinear).mean - 49 / 12) < 1e-9 && Math.abs(describe(eighthLinear).meanOfSquare - 17) < 1e-9 && Math.abs(describe(eighthLinear).variance - 47 / 144) < 1e-9);
  assert.ok(Math.abs(describe(quartic81).meanOfSquare - 6) < 1e-9 && Math.abs(describe(quartic81).variance - 0.24) < 1e-9);
  assert.ok(Math.abs(describe(eighthFalling).mean - 4 / 3) < 1e-9 && Math.abs(describe(eighthFalling).meanOfSquare - 8 / 3) < 1e-9);
  assert.ok(Math.abs(describe(plusThree).mean - 31 / 15) < 1e-9 && Math.abs(describe(quintic).mean - 2.5) < 1e-9 && Math.abs(describe(quintic).meanOfSquare - 45 / 7) < 1e-9 && Math.abs(describe(quintic).variance - 5 / 28) < 1e-9);
  assert.ok(Math.abs(meanOf(ninth, (x) => 1 / x) - 2 / 3) < 1e-6);
  // Dee's slip: the second piece integrated from 0 to 6, and the right answer
  assert.ok(Math.abs(integral((x) => 0.15 * x, 2, 6) - 2.4) < 1e-9 && Math.abs(describe(stepsDee).mean - 2.8) < 1e-9);
  // Ali and Bea: x/8 from 0 to 4 has area 1, so integrating f gives 1; E(X^2) is 8, E(X) is 8/3, and Var(X) is 8/9
  assert.ok(Math.abs(describe(x8).meanOfSquare - 8) < 1e-9 && Math.abs(describe(x8).mean - 8 / 3) < 1e-9 && Math.abs(describe(x8).variance - 8 / 9) < 1e-9);
});

test('the lesson 5 multiple-choice densities: only the one that folds at 1 has mean 1', () => {
  assert.ok(Math.abs(describe(folded).mean - 1) < 1e-9);
  assert.ok(describe(risingRival).mean > 1.4 && describe(fallingRival).mean < 0.6);
  for (const x of [0.2, 0.7, 0.95]) assert.ok(Math.abs(folded.f(1 - x) - folded.f(1 + x)) < 1e-12);
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(blanks, [
    [String(256), exact(describe(quad64).mean)],
    [exact(describe(quad64).meanOfSquare), exact(describe(quad64).variance)],
    [String(128), exact(meanOf(quad64, (x) => 1 / x))],
    [String(2 * 3 + 5), exact(2 ** 2 * 0.6)],
    [exact(integral((x) => 0.5 * x, 0, 1)), exact(describe(stepsFaded).mean)],
    [exact(6.4 - 5.9), exact(5.9 - 5.1)],
    [String(3 * 4), String((3 * 4) / 2)],
  ]);
});

test('the skewed densities: the order of the mode, median and mean gives the skew, and the figure draws it', () => {
  // the triangle: the peak is at 1, the median has half the area above it, the mean is 7/3
  const skewMean = describe(skew).mean;
  const skewMedian = solveArea(skew, 0.5);
  assert.ok(Math.abs(skewMean - SKEW_MEAN) < 1e-9 && Math.abs(skewMedian - SKEW_MEDIAN) < 1e-9);
  assert.ok(skew.f(SKEW_MODE) > skew.f(SKEW_MODE - 0.01) && skew.f(SKEW_MODE) > skew.f(SKEW_MODE + 0.01));
  assert.ok(SKEW_MODE < skewMedian && skewMedian < skewMean, 'positive skew: mode < median < mean');
  assert.equal(skewMedian.toFixed(3), '2.127');
  assert.equal(skewMean.toFixed(3), '2.333');
  assert.ok(Math.abs(integral(skew.f, 0, 1, [1]) - 1 / 6) < 1e-9, 'the first piece holds an area of 1/6, so the median is in the second');
  // x + 1 over 4: the density rises all the way (mode 2); the median is -1 + sqrt(5); the mean is 7/6
  const risingMedian = solveArea(linear4, 0.5);
  assert.ok(Math.abs(risingMedian - (-1 + Math.sqrt(5))) < 1e-9);
  assert.ok(describe(linear4).mean < risingMedian && risingMedian < 2, 'negative skew: mean < median < mode');
  assert.equal(risingMedian.toFixed(3), '1.236');
  // (16 - x)/128: the density falls all the way (mode 0); the median is 16 - sqrt(128), the mean is 16/3
  const fallingMedian = solveArea(fallingTo16, 0.5);
  assert.ok(Math.abs(fallingMedian - (16 - Math.sqrt(128))) < 1e-9 && Math.abs(describe(fallingTo16).mean - 16 / 3) < 1e-9);
  assert.ok(0 < fallingMedian && fallingMedian < describe(fallingTo16).mean, 'positive skew: mode < median < mean');
  assert.equal(fallingMedian.toFixed(2), '4.69');
  assert.equal(describe(fallingTo16).mean.toFixed(2), '5.33');
  // 3x^2/512: the density rises all the way (mode 8): negative skew
  assert.ok(describe(cubic512).mean < solveArea(cubic512, 0.5) && solveArea(cubic512, 0.5) < 8);
  assert.ok(Math.abs(solveArea(cubic512, 0.5) - 8 / Math.cbrt(2)) < 1e-9);
  // the faded example and the multiple-choice orders
  assert.ok(6.4 > 5.9 && 5.9 > 5.1 && 3.1 < 3.4 && 3.4 < 3.9);
  // the figures
  const balanceFigure = FIGURES['continuous-mean-variance-balance']();
  assert.match(balanceFigure, new RegExp(`data-mark="${BALANCE_MEAN.toFixed(3)}`));
  assert.ok(Math.abs(describe(balance).mean - BALANCE_MEAN) < 1e-9);
  const skewFigure = FIGURES['continuous-mean-variance-skew']();
  for (const mark of [SKEW_MODE, SKEW_MEDIAN, SKEW_MEAN]) assert.match(skewFigure, new RegExp(`data-mark="${Number(mark.toFixed(3))}`));
  assert.equal([...skewFigure.matchAll(/data-mark=/g)].length, 3);
  // the median and mean labels sit on either side of their lines, so they do not run together
  assert.match(skewFigure, /text-anchor="end">median</);
  assert.match(skewFigure, /text-anchor="start">mean</);
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('the flip-it examples: the unknowns found are the ones that give the stated mean', () => {
  // u + vx on 0..2: u = 0.2, v = 0.3, area 1, mean 1.2
  const linear = { f: (x) => (x < 0 || x > 2 ? 0 : 0.2 + 0.3 * x), from: 0, to: 2 };
  assert.ok(Math.abs(describe(linear).area - 1) < 1e-9 && Math.abs(describe(linear).mean - 1.2) < 1e-9);
  // 3x^2/k^3 on 0..k has mean 3k/4: k = 8 gives 6, and k = 3.6 gives 2.7
  for (const [k, mean] of [[8, 6], [3.6, 2.7]]) {
    const density = polynomial(3 / k ** 3, 2, 0, k);
    assert.ok(Math.abs(describe(density).area - 1) < 1e-9 && Math.abs(describe(density).mean - mean) < 1e-9, `k = ${k}`);
  }
  // 2x/k^2 on 0..k has mean 2k/3: k = 6 gives 4, and k = 7.5 gives 5
  for (const [k, mean] of [[6, 4], [7.5, 5]]) {
    const density = polynomial(2 / k ** 2, 1, 0, k);
    assert.ok(Math.abs(describe(density).area - 1) < 1e-9 && Math.abs(describe(density).mean - mean) < 1e-9, `k = ${k}`);
  }
  // u + vx on 0..4 with mean 2.5: v = 3/32 and u = 1/16
  const second = { f: (x) => (x < 0 || x > 4 ? 0 : 1 / 16 + (3 / 32) * x), from: 0, to: 4 };
  assert.ok(Math.abs(describe(second).area - 1) < 1e-9 && Math.abs(describe(second).mean - 2.5) < 1e-9);
});

test('the exam questions: the part marks add up to the question totals, one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 9);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [9, 8, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  // question 1 uses the density constant from the earlier topic: k = 2/15 makes the area 1
  assert.ok(Math.abs(describe(coating).area - 1) < 1e-9 && Math.abs(7.5 * (2 / 15) - 1) < 1e-12);
  assert.ok(Math.abs(describe(coating).meanOfSquare - 3.9) < 1e-9 && Math.abs(describe(waiting).meanOfSquare - 13.9333333) < 1e-6);
  assert.ok(Math.abs(integral((x) => 0.2 * x * x, 0, 2) - 1.6 / 3) < 1e-9 && Math.abs(integral((x) => 0.12 * x * x, 2, 7) - 13.4) < 1e-9);
  assert.ok(Math.abs(describe(waiting).mean - 3.1) < 1e-9 && 3.1 > 2, 'the mean is in the second piece, so the area above it is a rectangle');
});

test('no answer is printed in a Key idea above its question', () => {
  for (const q of typed) {
    const before = page.slice(0, page.indexOf(q.block));
    const keyIdeas = [...before.matchAll(/<div class="key">([\s\S]*?)<\/div>/g)].map((m) => m[1]).join(' ');
    for (const key of q.keys) {
      if (/x/.test(key) || (Math.abs(Number(key)) < 2 && !key.includes('.'))) continue;
      assert.doesNotMatch(keyIdeas, new RegExp(`(?<![\\d.])${key.replace(/[.^/()]/g, '\\$&')}(?![\\d])`), `${key} is printed in a Key idea above "${q.text.slice(0, 50)}"`);
    }
  }
});

test('no typed key is printed earlier as the result of a worked or faded example', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/details>|<div class="worked">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0] }));
  for (const q of typed) {
    const earlier = workedBlocks.filter((b) => b.at < page.indexOf(q.block)).map((b) => b.text).join(' ');
    const key = q.keys[0];
    if (!/^-?\d/.test(key) || key.replace(/^-?0*\.?0*/, '').replace('.', '').length < 3) continue;
    const results = [...earlier.matchAll(/=(-?[\d.]+)\}/g), ...earlier.matchAll(/data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.ok(!results.includes(key), `${key} is an earlier example's result, above "${q.text.slice(0, 50)}"`);
  }
});

test('no typed question shares three or more numbers with an earlier worked example\'s set-up', () => {
  const numbersOver1 = (html) => new Set((html.replace(/<[^>]+>/g, ' ').replace(/\^\d/g, '').match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 1));
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 15);
  for (const q of typed) {
    const at = page.indexOf(q.block);
    const qNumbers = numbersOver1(q.text);
    for (const block of workedBlocks.filter((b) => b.at < at)) {
      const common = [...qNumbers].filter((n) => numbersOver1(block.setup).has(n));
      assert.ok(common.length < 3, `"${q.text.slice(0, 60)}" shares ${common.join(', ')} with an earlier worked example`);
    }
  }
});

test('the board line names all four boards, and the Edexcel lesson and every question that needs it say who they are for', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the Statistics major only\)/);
  assert.match(page, /<h2>6\. Mean, median, mode and skewness \[Edexcel\]<\/h2>\s*<p>This lesson is for Edexcel\. The other boards do not list/);
  const lessonSix = page.indexOf('<h2>6. Mean, median');
  const flip = page.indexOf('<section class="flip-section">');
  for (const q of questions.filter((x) => page.indexOf(x.block) > lessonSix && page.indexOf(x.block) < flip)) assert.match(q.text, /\[Edexcel\]/);
  const questionThree = page.slice(page.indexOf('<h3>Question 3'));
  for (const q of questions.filter((x) => page.indexOf(x.block) > page.indexOf('<h3>Question 3') && !isInPushIt(page, x.block))) assert.match(q.text, /\[Edexcel\]/);
  assert.match(questionThree, /^<h3>Question 3 \(6 marks\) \[Edexcel\]/);
  // MEI excludes improper integrals: every density on the page lives on a finite interval
  assert.doesNotMatch(page, /infinity/);
});

test('the letters keep one meaning each, the course is not called a book, and the banned words are absent', () => {
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(top|bottom)\b/i, 'numerator and denominator, lower and upper limit');
  assert.doesNotMatch(page, /\{table-/);
  assert.doesNotMatch(page, /\b(just|simply|easy|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\r/, 'LF line endings');
  assert.doesNotMatch(page, /\d!/, 'no factorials are needed on this page');
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /\b(often|commonly|can)\b/);
});

test('the page links back to its prerequisites and to the topic before it, and the sheet\'s forward topics are unlocked by it', () => {
  for (const back of ['continuous-random-variables', 'cumulative-distribution-functions', 'expectation-variance']) assert.match(page, new RegExp(`<a href="${back}\\.html">`), back);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), ['continuous-random-variables', 'cumulative-distribution-functions', 'expectation-variance']);
  assert.match(readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'fstats', 'topics.mjs'), 'utf8'), /t\('continuous-mean-variance'[^\n]*\['continuous-random-variables', 'cumulative-distribution-functions', 'expectation-variance'\]/);
  const topicsSource = readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'fstats', 'topics.mjs'), 'utf8');
  for (const forward of ['continuous-uniform', 'exponential-distribution']) {
    assert.match(topicsSource, new RegExp(`t\\('${forward}'[^\\n]*'continuous-mean-variance'`), `${forward} needs this topic`);
  }
});

test('the glossary terms are the page words this topic owns, every term is used on the page, and earlier terms are linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
  for (const id of ['variance-of-a-random-variable', 'standard-deviation-of-a-random-variable', 'linear-coding']) assert.ok(page.includes(`{term:${id}|`), `${id} is linked`);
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
  // the glossary example for the mean: x/32 from 0 to 8 has area 1 and mean 16/3
  const example = { f: (x) => (x < 0 || x > 8 ? 0 : x / 32), from: 0, to: 8 };
  assert.ok(Math.abs(describe(example).area - 1) < 1e-9 && Math.abs(describe(example).mean - 16 / 3) < 1e-9);
});

test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const dp = (value, places) => value.toFixed(places);
  const printed = [
    // lesson 1
    `[frac(x^3, 6)]_0^2=frac(8, 6)=frac(4, 3)}`, `frac(48, 32)=${exact(describe(cubic8).mean)}}`, `frac(1, 4)(frac(8, 3)+2)=frac(7, 6)}`,
    `{m:frac(768, 256)=${exact(describe(quad64).mean)}}`, `frac(1, 25)(125-frac(250, 3))=frac(5, 3)=${dp(describe(falling25).mean, 4)}}`,
    `frac(1, 6)(frac(16, 3)+2)=${dp(describe(sixth).mean, 4)}}`, `frac(972, 405)=${exact(describe(quartic81).mean)}}`,
    // lesson 2
    `[frac(x^4, 8)]_0^2=2}, so {m:Var(X)=2-(frac(4, 3))^2=frac(2, 9)}`, `frac(96, 40)=${exact(describe(cubic8).meanOfSquare)}}`, `{m:Var(X)=2.4-1.5^2=2.4-2.25=${exact(describe(cubic8).variance)}}`,
    `=frac(11, 36)}`, `=${dp(describe(linear4).sd, 4)}}`, `{m:frac(3*1024, 320)=${exact(describe(quad64).meanOfSquare)}}`,
    `frac(47, 144)}, and the standard deviation is {m:sqrt(frac(47, 144))=${dp(describe(eighthLinear).sd, 4)}}`, `{m:Var(X)=11.5-3.2^2=11.5-10.24=${exact(1.26)}}`,
    `=frac(8, 9)=${dp(describe(eighthFalling).variance, 4)}}`,
    // lesson 3
    `=[frac(x, 4)]_1^3=${exact(meanOf(fourth, (x) => 1 / x))}}`, `frac(6, 13)=${dp(6 / 13, 4)}}`, `=frac(5, 3)+frac(7, 3)=4}`, `frac(75, 250)=${exact(meanOf(quad125, (x) => 1 / x))}}`,
    `frac(7776, 90)=${exact(meanOf(eighteenth, (x) => x ** 3))}}`, `frac(1296-256, 40)=${exact(meanOf(tenth, (x) => x * x))}}`, `frac(36, 144)=${exact(meanOf(seventyTwo, (x) => 1 / x))}}`,
    // lesson 4
    `{m:3*frac(4, 3)+1=5}`, `{m:Var(Y)=9*frac(2, 9)=2}`, `=${dp(10 * describe(linear4).mean + 50, 2)}}`, `=${dp(100 * describe(linear4).variance, 2)}}`,
    `{m:E(Y)=2-3*1.5=-2.5}`, `=9*0.15=${exact(1.35)}}`, `{m:E(5X-7)=5*8.4-7=42-7=${exact(5 * 8.4 - 7)}}`, `{m:Var(1-5X)=(-5)^2*0.8=25*0.8=${exact(25 * 0.8)}}`,
    `{m:Var(4X-9)=4^2*3.5=${exact(16 * 3.5)}}`, `{m:Var(4-2X)=4*2.25=9}`,
    // lesson 5
    `[frac(x^3, 27)]_0^3=1}`, `frac(1, 9)(36-18)=2}`, `{m:E(X)=0.5+2=${exact(describe(stepsQuarter).mean)}}`, `=2.25-0.25=2}`, `{m:E(X)=0.25+1.75=`,
    `0.05(36-4)=${exact(integral((x) => 0.1 * x, 2, 6))}`.replace('1.6', '1.6'), `frac(3, 32)*51.2=${exact(describe(call).meanOfSquare)}}`,
    // lesson 6
    `{m:m=6-sqrt(15)=${dp(SKEW_MEDIAN, 3)}}`, `{m:E(X)=frac(21, 9)=frac(7, 3)=${dp(SKEW_MEAN, 3)}}`, `frac(20, 9)}`, `{m:m=-1+sqrt(5)=${dp(solveArea(linear4, 0.5), 3)}}`, `{m:frac(7, 6)=${dp(describe(linear4).mean, 3)}}`,
    `frac(16, 3)=${dp(describe(fallingTo16).mean, 4)}}`, `which is ${dp(solveArea(fallingTo16, 0.5), 4)} or ${dp(16 + Math.sqrt(128), 4)}`, `{m:m=16+-sqrt(128)}`, `{m:m^2-32m+128=0}`,
    // flip it
    `2u+2v=1}`, `{m:v=0.3}`, `{m:u=0.2}`, `frac(3k, 4)=6} gives {m:k=frac(24, 3)=8}`, `{m:k=frac(3.6*5, 4)=${exact(3.6 * 5 / 4)}}`, `v=frac(3, 32)=${exact(3 / 32)}`, `k=frac(7.5*6, 5)=${exact(7.5 * 6 / 5)}}`,
    // mixed review and exam
    `frac(31, 15)=${dp(describe(plusThree).mean, 4)}}`, `frac(5, 28)=${dp(describe(quintic).variance, 5)}}`, `{m:E(12X-5)=12*5.3-5=63.6-5=${exact(12 * 5.3 - 5)}}`,
    `7.5k}. This is 1, so {m:k=frac(1, 7.5)=frac(2, 15)}`, `frac(2, 15)*13.5=${exact(describe(coating).mean)}}`, `frac(2, 15)*29.25=${exact(describe(coating).meanOfSquare)}}`, `{m:Var(X)=3.9-1.8^2=${exact(describe(coating).variance)}}`,
    `{m:E(X)=0.4+2.7=${exact(describe(waiting).mean)}}`, `{m:P(X>3.1)=0.12*(7-3.1)=${exact(integral(waiting.f, 3.1, 7))}}`, `{m:E(X^2)=${dp(describe(waiting).meanOfSquare, 4)}}`, `{m:Var(X)=${dp(describe(waiting).meanOfSquare, 4)}-3.1^2=${dp(describe(waiting).variance, 4)}}`,
    `[frac(3x^4, 2048)]_0^8=${exact(describe(cubic512).mean)}}`, `{m:m^3=256} and {m:m=${dp(solveArea(cubic512, 0.5), 4)}}`, `mean 6 is less than the median 6.35, which is less than the mode 8`,
  ];
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'the page should print each of these');
});

test('no ladder prints an antiderivative or an evaluated integral: it says what to integrate and between which limits', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.ok(ladders.length > 30);
  for (const ladder of ladders) assert.doesNotMatch(ladder, /antiderivative (of|is)|\]_/, ladder.slice(0, 80));
});

test('a and b are only the coding multiplier and constant; limits, joins, the line of symmetry and the density constants have their own letters', () => {
  assert.doesNotMatch(page, /int\(a, [bc]\)|int\(c, b\)/, 'the limits are p and q, the join is j');
  assert.doesNotMatch(page, /x=c\}|E\(X\)=c\}/, 'the line of symmetry is x = s');
  assert.doesNotMatch(page, /f\(x\)=a\+bx/, 'the density constants are u and v');
  assert.doesNotMatch(page, /\{m:E\(C\)|\{m:C=/, 'the cost is T, not C');
  assert.match(page, /\{m:f\(x\)=u\+vx\}/);
  assert.doesNotMatch(page, /shifts the spread nowhere/);
  assert.match(page, /does not change the spread/);
  // the lesson 6 ladder: the second integral of the (6 - x)/... faded question runs from 0 to the end of the interval
  const reciprocal = page.slice(page.indexOf('f(x)=frac(x^2, 72)'));
  assert.match(reciprocal.slice(0, reciprocal.indexOf('</ol>')), /Integrate from 0 to 6\./);
  // the skew question no longer prints the keys of the two questions before it
  const skew = questions.find((q) => q.text.includes('the mode is 0. Use your mean and median'));
  assert.ok(skew && !/4\.69|5\.33/.test(skew.text));
});

test('lesson 5: the folding density matches itself about its mean, and the two-step mean is not in the middle', () => {
  const meanOfDensity = (density) => {
    const width = 6 / 60000;
    let total = 0;
    for (let i = 0; i < 60000; i += 1) total += (i + 0.5) * width * density((i + 0.5) * width) * width;
    return total;
  };
  for (const distance of [0.5, 1, 2, 2.9]) assert.ok(Math.abs(foldingDensity(3 - distance) - foldingDensity(3 + distance)) < 1e-12);
  assert.ok(Math.abs(meanOfDensity(foldingDensity) - 3) < 1e-6);
  assert.ok(Math.abs(meanOfDensity(twoStepDensity) - TWO_STEP_MEAN) < 1e-6);
  const marksOf = (svg) => [...svg.matchAll(/data-mark="([^"]*)"/g)].map((match) => Number(match[1]));
  assert.deepEqual(marksOf(FIGURES['continuous-mean-variance-fold']()), [3]);
  assert.deepEqual(marksOf(FIGURES['continuous-mean-variance-two-steps']()), [TWO_STEP_MEAN, 3]);
});
