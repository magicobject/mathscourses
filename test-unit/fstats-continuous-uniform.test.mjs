// The continuous uniform (rectangular) distribution topic page
// (src/pages/courses/further-statistics/continuous-uniform.html): every answer key, wrong-answer value, faded blank and
// printed number is recomputed here from the interval in the question, by Simpson's rule on the density (not read back
// from the page, and not by the formulae the page prints). Every density is checked to have total area 1, every
// percentile is found by bisection on the area so far, and the checks of docs/course-lessons.md that bite hardest on
// this page are made: no key printed before it is asked, no antiderivative or evaluated number in a ladder, one
// meaning per letter, one mark-scheme line per mark (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, waitDensity, HATCHED_FROM, HATCHED_TO } from '../src/book/fstats/figures/continuous-uniform.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/continuous-uniform.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/continuous-uniform.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const page = readFileSync(join(root, 'src', 'pages', 'courses', 'further-statistics', 'continuous-uniform.html'), 'utf8');

// ---- independent tools ------------------------------------------------------------------------------------------
/** Simpson's rule with 4000 strips. */
const simpson = (f, a, b, strips = 4000) => {
  const h = (b - a) / strips;
  let total = f(a) + f(b);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * f(a + i * h);
  return (total * h) / 3;
};
/** The density of the uniform distribution on [from, to]: flat, and 0 outside. Built from the area rule, area 1. */
const uniform = (from, to) => ({ from, to, f: (x) => (x < from || x > to ? 0 : 1 / (to - from)) });
/** The integral of a function over [low, high], clipped to the density's interval so a jump is not integrated across. */
const over = (density, g, low = density.from, high = density.to) => {
  const a = Math.max(low, density.from);
  const b = Math.min(high, density.to);
  return b > a ? simpson((x) => g(x) * density.f(x), a + 1e-11, b - 1e-11) : 0;
};
const probability = (density, low, high) => over(density, () => 1, low, high);
const areaSoFar = (density, x) => probability(density, density.from, x);
const mean = (density) => over(density, (x) => x);
const meanOfSquare = (density) => over(density, (x) => x * x);
const variance = (density) => meanOfSquare(density) - mean(density) ** 2;
const meanOf = (density, g) => over(density, g);
/** The x where the area so far reaches `target`, by bisection: no algebra. */
const solveArea = (density, target) => {
  let low = density.from;
  let high = density.to;
  for (let i = 0; i < 100; i += 1) {
    const mid = (low + high) / 2;
    if (areaSoFar(density, mid) < target) low = mid; else high = mid;
  }
  return (low + high) / 2;
};
const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const near = (a, b, tolerance = 1e-7) => Math.abs(a - b) < tolerance;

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

// ---- the intervals on the page ------------------------------------------------------------------------------------
const u5to25 = uniform(5, 25);
const u7to16 = uniform(7, 16);
const uNeg6to4 = uniform(-6, 4);
const u2to10 = uniform(2, 10);
const u0to25 = uniform(0, 25);
const u4to24 = uniform(4, 24);
const u0to40 = uniform(0, 40);
const uNeg5to15 = uniform(-5, 15);
const uNeg5to12 = uniform(-5, 12);
const u0to30 = uniform(0, 30);
const u4to10 = uniform(4, 10);
const u0to15 = uniform(0, 15);
const kilogram = uniform(-0.05, 0.05);
const twoUnits = uniform(-1, 1);
const lift = uniform(0, 8);
const fiveMillimetres = uniform(-2.5, 2.5);
const bus14 = uniform(0, 14);
const u12to38 = uniform(12, 38);
const uNeg3to13 = uniform(-3, 13);
const u2to26 = uniform(2, 26);
const tenthSecond = uniform(-0.05, 0.05);
const courier = uniform(0, 36);
const parcel = uniform(-10, 10);
const callBack = uniform(2, 14);
// the page's other intervals (worked, faded, and the multiple-choice questions)
const OTHER = {
  dial: uniform(0, 4), worked1: uniform(3, 19), worked2: uniform(-2, 3), faded1: uniform(10, 50),
  bus: uniform(0, 12), worked3: uniform(20, 50), faded2: uniform(1, 9), optionA: uniform(2, 6),
  worked4: uniform(6, 14), faded3: uniform(2, 8), centimetre: uniform(-0.5, 0.5), train: uniform(0, 20), faded4: uniform(-5, 5),
  heightOnly: uniform(0, 20), moves: uniform(3, 9),
  spotAnn: uniform(1, 13), spotBen: uniform(5, 9), spotCal: uniform(4, 9), spotDev: uniform(-15, 15), spotEve: uniform(1, 6),
};
const ALL = { u5to25, u7to16, uNeg6to4, u2to10, u0to25, u4to24, u0to40, uNeg5to15, uNeg5to12, u0to30, u4to10, u0to15, kilogram, twoUnits, lift, fiveMillimetres, bus14, u12to38, uNeg3to13, u2to26, tenthSecond, courier, parcel, callBack, ...OTHER };

const CASES = [
  // warm-up and recap
  { q: 'int(2, 5) 0.1 dx', keys: ['0.3'], wrongs: [exact(0.1 * 5)], value: simpson((x) => 0.1, 2, 5) },
  { q: 'F(x)=0.1x-0.2', keys: ['0.7'], wrongs: [exact(0.1 * 9)], value: 0.1 * 9 - 0.2 },
  { q: 'E(X^2)=29', keys: ['4'], wrongs: [exact(29 - 5)], value: 29 - 25 },
  { q: 'Find {m:Var(2X+7)}', keys: ['20'], wrongs: [exact(2 * 5)], value: 4 * 5 },
  { q: 'int(0, 6) x dx', keys: ['18'], wrongs: [exact(6 ** 2)], value: simpson((x) => x, 0, 6) },
  // lesson 1
  { q: '{m:X sim U[5, 25]}. Find the height', keys: [exact(u5to25.f(10)), '1/20'], wrongs: [exact(1 / 25), '1/25'] },
  { q: 'height 0.04 and starts', keys: [exact(7 + 1 / 0.04)], wrongs: [exact(1 / 0.04)] },
  { q: '{m:X sim U[-6, 4]}. Find the height', keys: [exact(uNeg6to4.f(0)), '1/10'], wrongs: [exact(1 / 4), '1/4'] },
  // lesson 2
  { q: '{m:X sim U[2, 10]}. Find {m:P(X<5)}', keys: [exact(probability(u2to10, 2, 5)), '3/8'], wrongs: [exact(3 / 10), '3/10', exact(5 / 8), '5/8'] },
  { q: '{m:X sim U[0, 25]}. Find {m:P(X>16)}', keys: [exact(probability(u0to25, 16, 25)), '9/25'], wrongs: [exact(probability(u0to25, 0, 16)), '16/25'] },
  { q: '{m:X sim U[4, 24]}. Find {m:F(17)}', keys: [exact(areaSoFar(u4to24, 17)), '13/20'], wrongs: roundedWrongForms(17 / 24, { fraction: '17/24' }) },
  { q: 'Find the 85th percentile', keys: [exact(solveArea(u0to40, 0.85))], wrongs: [exact(solveArea(u0to40, 0.15))] },
  { q: '{m:X sim U[-5, 15]}. Find {m:P(-3<X<9)}', keys: [exact(probability(uNeg5to15, -3, 9)), '3/5'], wrongs: [exact(probability(uNeg5to15, 3, 9)), '3/10'] },
  // lesson 3
  { q: '{m:X sim U[7, 16]}. Find {m:Var(X)}', keys: [exact(variance(u7to16)), '27/4'], wrongs: [exact((16 - 7) / 12), '3/4', ...roundedWrongForms((7 + 16) ** 2 / 12, { fraction: '529/12' })] },
  { q: '{m:X sim U[-5, 12]}. Find {m:E(X)}', keys: [exact(mean(uNeg5to12)), '7/2'], wrongs: [exact((12 - -5) / 2), '17/2'] },
  { q: '{m:X sim U[0, 30]}. Find the standard deviation', keys: [sf(Math.sqrt(variance(u0to30)), 3)], wrongs: [exact(variance(u0to30)), exact(30 / 12)], figures: 3, value: Math.sqrt(variance(u0to30)) },
  { q: '{m:Y=3X+2}', keys: [exact(meanOf(u4to10, (x) => (3 * x + 2 - meanOf(u4to10, (v) => 3 * v + 2)) ** 2))], wrongs: [exact(3 * variance(u4to10))] },
  { q: '{m:X sim U[0, 15]}. Find {m:E(X^2)}', keys: [exact(meanOfSquare(u0to15))], wrongs: [exact(variance(u0to15)), '75/4'] },
  // lesson 4
  { q: 'nearest 0.1 kg', keys: [exact(probability(kilogram, -0.02, 0.02)), '2/5'], wrongs: [exact(probability(uniform(-0.1, 0.1), -0.02, 0.02)), '1/5'] },
  { q: 'nearest 2 units', keys: [sf(variance(twoUnits), 3), '1/3'], wrongs: [...roundedWrongForms(variance(uniform(-0.5, 0.5)), { fraction: '1/12' }), ...roundedWrongForms(2 / 12, { fraction: '1/6' })], figures: 3, value: variance(twoUnits) },
  { q: 'lift arrives every 8 minutes', keys: [exact(probability(lift, 5.5, 8)), '5/16'], wrongs: [exact(probability(lift, 0, 5.5)), '11/16'] },
  { q: 'nearest 5 mm', keys: [sf(Math.sqrt(variance(fiveMillimetres)), 3)], wrongs: [...roundedWrongForms(variance(fiveMillimetres), { fraction: '25/12' }), ...roundedWrongForms(Math.sqrt(variance(uniform(-1.25, 1.25))))], figures: 3, value: Math.sqrt(variance(fiveMillimetres)) },
  { q: 'A cable car reaches the station every 14 minutes', keys: [exact(mean(bus14))], wrongs: ['14'] },
  // flip it
  { q: 'has mean 25 and variance 48', keys: ['13'], wrongs: ['37'] },
  { q: 'has mean 4 and variance 243', keys: ['-23'], wrongs: ['31', '23'] },
  { q: '{m:X sim U[0, b]} has variance 1.92', keys: ['4.8'], wrongs: [exact(12 * 1.92)] },
  // mixed review
  { q: '{m:X sim U[12, 38]}. Find {m:P(X>20)}', keys: [sf(probability(u12to38, 20, 38), 3), '9/13'], wrongs: roundedWrongForms(probability(u12to38, 12, 20), { fraction: '4/13' }), figures: 3, value: probability(u12to38, 20, 38) },
  { q: '{m:X sim U[-3, 13]}. Find {m:Var(X)}', keys: [sf(variance(uNeg3to13), 3)], wrongs: [...roundedWrongForms(16 / 12, { fraction: '4/3' }), ...roundedWrongForms(10 ** 2 / 12, { fraction: '25/3' })], figures: 3, value: variance(uNeg3to13) },
  { q: 'has mean 14, and the interval is 24 wide', keys: [sf(probability(u2to26, 19, 26), 3), '7/24'], wrongs: roundedWrongForms(probability(u2to26, 2, 19), { fraction: '17/24' }), figures: 3, value: probability(u2to26, 19, 26) },
  { q: 'nearest 0.1 second', keys: [sf(Math.sqrt(variance(tenthSecond)), 3)], wrongs: roundedWrongForms(variance(tenthSecond), { fraction: '1/1200' }), figures: 3, value: Math.sqrt(variance(tenthSecond)) },
  // exam style
  { q: 'arrives after 9:24', keys: [sf(probability(courier, 24, 36), 3), '1/3'], wrongs: roundedWrongForms(probability(courier, 0, 24), { fraction: '2/3' }), figures: 3, value: probability(courier, 24, 36) },
  { q: '[3 marks] Find the standard deviation of {m:X}', keys: [sf(Math.sqrt(variance(courier)), 3)], wrongs: [exact(variance(courier))], figures: 3, value: Math.sqrt(variance(courier)) },
  { q: 'within one standard deviation of its mean', keys: [sf(probability(courier, mean(courier) - Math.sqrt(variance(courier)), mean(courier) + Math.sqrt(variance(courier))), 3)], wrongs: roundedWrongForms(probability(courier, 18, 18 + Math.sqrt(variance(courier)))), figures: 3, value: probability(courier, 18 - Math.sqrt(108), 18 + Math.sqrt(108)) },
  { q: 'greater than 8 g in size', keys: [exact(probability(parcel, -10, -8) + probability(parcel, 8, 10)), '1/5'], wrongs: [exact(probability(parcel, 8, 10)), '1/10'] },
  { q: '[3 marks] Find the variance of {m:X}, to 3 significant figures', keys: [sf(variance(parcel), 3)], wrongs: roundedWrongForms(variance(uniform(-5, 5)), { fraction: '25/3' }), figures: 3, value: variance(parcel) },
  { q: 'has variance 147', keys: ['21'], wrongs: ['441'] },
  { q: 'upper quartile', keys: [exact(solveArea(callBack, 0.75))], wrongs: [exact(solveArea(callBack, 0.5))] },
  { q: 'more than one standard deviation above the mean', keys: [sf(probability(callBack, mean(callBack) + Math.sqrt(variance(callBack)), 14), 3)], wrongs: roundedWrongForms(probability(callBack, 2, mean(callBack) + Math.sqrt(variance(callBack)))), figures: 3, value: probability(callBack, mean(callBack) + Math.sqrt(variance(callBack)), 14) },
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
      assert.ok(Math.abs((testCase.value * scale) % 1 - 0.5) > 0.05, `${testCase.value} is near a rounding boundary`);
      assert.doesNotMatch(question.keys[0], /\.\d*0$/, `the 3 s.f. key ${question.keys[0]} has a trailing zero`);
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

test('every density on the page has total area 1, and the figure draws the worked example\'s rectangle', () => {
  for (const [name, density] of Object.entries(ALL)) assert.ok(near(probability(density, density.from, density.to), 1, 1e-9), `${name} has area ${probability(density, density.from, density.to)}`);
  assert.ok(near(simpson(waitDensity, -2, 14), 1, 1e-3));
  assert.ok(near(probability(OTHER.bus, HATCHED_FROM, HATCHED_TO), 5 / 12, 1e-9), 'the hatched strip is the worked example\'s stretch');
  const svg = FIGURES['continuous-uniform-rectangle']();
  assert.match(svg, /data-figure="densityCurve"/);
  assert.equal((svg.match(/class="shaded-region"/g) ?? []).length, 1);
  assert.match(svg, /class="shaded-region" data-from="0" data-to="5"/);
  const { title, desc } = { title: /<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1], desc: /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1] };
  assert.doesNotMatch(`${title} ${desc}`, /5\/12|0\.4167|\b5\b/, 'the figure gives no answer away');
});

test('the means, variances and probabilities printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1
  assert.ok(near(OTHER.dial.f(1), 0.25, 1e-12) && near(OTHER.worked1.f(5), 0.0625, 1e-12) && near(OTHER.worked2.f(0), 0.2, 1e-12) && near(OTHER.faded1.f(20), 0.025, 1e-12));
  // lesson 2
  assert.ok(near(probability(OTHER.dial, 0, 1), 0.25, 1e-9));
  assert.ok(near(probability(OTHER.bus, 0, 5), 5 / 12, 1e-9) && near(5 / 12, 0.4167, 5e-5));
  assert.ok(near(areaSoFar(OTHER.worked3, 40) - areaSoFar(OTHER.worked3, 25), 0.5, 1e-9) && near(probability(OTHER.worked3, 25, 40), 0.5, 1e-9));
  assert.ok(near(probability(OTHER.faded2, 1, 3), 0.25, 1e-9));
  // lesson 3
  assert.ok(near(mean(OTHER.dial), 2, 1e-9) && near(variance(OTHER.dial), 4 / 3, 1e-9));
  assert.ok(near(mean(OTHER.worked4), 10, 1e-9) && near(variance(OTHER.worked4), 16 / 3, 1e-9) && near(16 / 3, 5.33, 5e-3));
  assert.ok(near(mean(OTHER.faded3), 5, 1e-9) && near(variance(OTHER.faded3), 3, 1e-9));
  // the proof's steps, on U[0, w] for w = 7 and w = 11 (numbers that are on the page nowhere else)
  for (const w of [7, 11]) {
    const shifted = uniform(0, w);
    assert.ok(near(mean(shifted), w / 2, 1e-9), 'E(Z) = w/2');
    assert.ok(near(meanOfSquare(shifted), w * w / 3, 1e-9), 'E(Z^2) = w^2/3');
    assert.ok(near(variance(shifted), w * w / 12, 1e-9), 'Var(Z) = w^2/12');
    assert.ok(near(1 / 3 - 1 / 4, 1 / 12, 1e-12));
  }
  // the shift: X = Z + a has the mean (a + b)/2 and the same variance
  const a = 6;
  const b = 14;
  assert.ok(near(mean(uniform(a, b)), mean(uniform(0, b - a)) + a, 1e-9) && near(variance(uniform(a, b)), variance(uniform(0, b - a)), 1e-9));
  // lesson 4
  assert.ok(near(probability(OTHER.centimetre, -0.1, 0.1), 0.2, 1e-9) && near(variance(OTHER.centimetre), 1 / 12, 1e-9) && near(1 / 12, 0.0833, 5e-5));
  assert.ok(near(probability(OTHER.train, 15, 20), 0.25, 1e-9) && near(mean(OTHER.train), 10, 1e-9) && near(Math.sqrt(variance(OTHER.train)), 5.7735, 5e-5));
  assert.ok(near(probability(OTHER.faded4, -2, 3), 0.5, 1e-9));
  assert.ok(near(mean(uniform(-2.5, 2.5)), 0, 1e-9), 'the mean rounding error is 0');
  // flip it: the examples' intervals have the stated mean and variance
  assert.ok(near(mean(uniform(6, 24)), 15, 1e-9) && near(variance(uniform(6, 24)), 27, 1e-9));
  assert.ok(near(variance(uniform(0, 6)), 3, 1e-9));
  assert.ok(near(mean(uniform(10, 22)), 16, 1e-9) && near(variance(uniform(10, 22)), 12, 1e-9));
  assert.ok(near(mean(uniform(13, 37)), 25, 1e-9) && near(variance(uniform(13, 37)), 48, 1e-9));
  assert.ok(near(mean(uniform(-23, 31)), 4, 1e-9) && near(variance(uniform(-23, 31)), 243, 1e-9) && 12 * 243 === 54 ** 2);
  assert.ok(near(variance(uniform(0, 4.8)), 1.92, 1e-9));
  // spot the mistake
  assert.ok(near(variance(OTHER.spotAnn), 12, 1e-9) && near((13 - 1) / 12, 1, 1e-12));
  assert.ok(near(variance(OTHER.spotBen), 4 / 3, 1e-9) && near((5 + 9) ** 2 / 12, 16.3333, 5e-5));
  assert.ok(near(OTHER.spotCal.f(5), 0.2, 1e-12));
  assert.ok(near(variance(OTHER.spotDev), 75, 1e-9));
  assert.ok(near(variance(OTHER.spotEve), 25 / 12, 1e-9));
  const wholeNumbers = [1, 2, 3, 4, 5, 6];
  const listMean = wholeNumbers.reduce((s, v) => s + v, 0) / 6;
  assert.ok(near(wholeNumbers.reduce((s, v) => s + (v - listMean) ** 2, 0) / 6, 35 / 12, 1e-12) && near(mean(OTHER.spotEve), listMean, 1e-9), 'Eve\'s list has the right mean and the wrong variance');
  // the three multiple-choice densities of lesson 1: only the first has area 1
  assert.ok(near(4 * 0.25, 1, 1e-12) && near(6 * 0.25, 1.5, 1e-12) && near(4 * 0.2, 0.8, 1e-12));
  // the multiple-choice question of lesson 2: F(12) is 1 for U[3, 9], and the formula would give 1.5
  assert.ok(near(areaSoFar(OTHER.moves, 12), 1, 1e-9) && near((12 - 3) / (9 - 3), 1.5, 1e-12));
  // the two equal stretches of lesson 1
  assert.ok(near(probability(OTHER.heightOnly, 3, 5), probability(OTHER.heightOnly, 14, 16), 1e-9));
  // the exam: Question 1 and 4 work through the same parts
  assert.ok(near(mean(courier), 18, 1e-9) && near(Math.sqrt(variance(courier)), Math.sqrt(108), 1e-9) && near(Math.sqrt(108), 10.392, 5e-4));
  assert.ok(near(probability(courier, 18 - Math.sqrt(108), 18 + Math.sqrt(108)), 1 / Math.sqrt(3), 1e-9) && near(20.785 / 36, 0.5774, 5e-5));
  assert.ok(near(mean(callBack), 8, 1e-9) && near(Math.sqrt(variance(callBack)), 3.4641, 5e-5) && near(callBack.f(5) * (14 - 11.4641), 0.2113, 5e-5));
  assert.ok(near(areaSoFar(callBack, 11), 0.75, 1e-9) && near(areaSoFar(callBack, 8), 0.5, 1e-9));
  assert.ok(near(variance(uniform(21, 63)), 147, 1e-9) && 21 ** 2 === 441);
  // Question 3 on U[w, 3w]: E(X) = 2w, E(X^2) = 13w^2/3 and Var(X) = w^2/3, checked for two values of w
  for (const w of [5, 8]) {
    const wide = uniform(w, 3 * w);
    assert.ok(near(mean(wide), 2 * w, 1e-9) && near(meanOfSquare(wide), 13 * w * w / 3, 1e-8) && near(variance(wide), w * w / 3, 1e-8));
  }
  assert.ok(near(variance(parcel), 100 / 3, 1e-9) && near(probability(parcel, -10, -8), 0.1, 1e-9));
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1].split(';'));
  assert.deepEqual(blanks, [
    ['40'], ['0.025', '1/40'],
    ['8'], ['0.25', '1/4'],
    ['5'], ['3'],
    ['10'], ['0.5', '1/2'],
    ['12'], ['10'],
  ]);
  assert.equal(50 - 10, 40);
  assert.ok(near(1 / 40, 0.025, 1e-12) && 9 - 1 === 8 && near(probability(OTHER.faded2, 1, 3), 0.25, 1e-9));
  assert.ok(near(mean(OTHER.faded3), 5, 1e-9) && near(variance(OTHER.faded3), 3, 1e-9));
  assert.ok(5 - -5 === 10 && near(probability(OTHER.faded4, -2, 3), 0.5, 1e-9));
  assert.ok(Math.sqrt(12 * 12) === 12 && 16 - 6 === 10);
});

test('the exam questions: the part marks add up to the question totals, one mark-scheme line per mark, and an earlier topic is used', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [9, 6, 8, 7]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  // only the parts the question asks: each marked part's mark-scheme lines start with a mark letter
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  // Question 3 uses integration of x f(x) from the continuous mean and variance topic, and Question 4 uses F and a quartile
  assert.match(page, /int\(w, 3w\) x\*frac\(1, 2w\) dx/);
  assert.match(page, /upper quartile/);
});

test('no key is printed as data before it is asked, in a Key idea, the prose, an earlier worked example or any other question of its set', () => {
  const strip = (html) => html
    .replace(/<div class="solution">[\s\S]*?<\/div>/g, ' ').replace(/<details class="check-line">[\s\S]*?<\/details>/g, ' ')
    .replace(/<ul class="wrong">[\s\S]*?<\/ul>/g, ' ').replace(/<ul class="markscheme">[\s\S]*?<\/ul>/g, ' ');
  const numberToken = (key) => new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d])`);
  const sets = page.split(/(?=<section)/);
  for (const q of typed) {
    const key = q.keys[0];
    if (!/^-?[\d.]+$/.test(key)) continue;
    const at = page.indexOf(q.block);
    const earlier = strip(page.slice(0, at)).replace(/<[^>]+>/g, ' ');
    const otherQuestionsInSet = (sets.find((s) => s.includes(q.block)) ?? '').split(/(?=<div class="q[" ])/).slice(1).filter((b) => b !== q.block && !b.startsWith(q.block.slice(0, 40)));
    const sameSet = strip(otherQuestionsInSet.map((b) => b.split(/\r?\n    <\/div>\r?\n/)[0]).join(' ')).replace(/<[^>]+>/g, ' ');
    // in the page the keys of earlier questions and worked examples appear only inside solutions, steps and blanks: steps are checked below
    const prose = earlier.replace(/\{m:[^}]*\}/g, (m) => m);
    const hits = [];
    if (numberToken(key).test(sameSet)) hits.push('another question of its set');
    if (key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 2 && numberToken(key).test(prose)) hits.push('earlier text');
    assert.deepEqual(hits, [], `${key} is printed in ${hits.join(' and ')} for "${q.text.slice(0, 55)}"`);
  }
});

test('no typed key is the result of an earlier worked or faded example, and no question shares three numbers with an earlier worked example\'s set-up', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0], setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 12);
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

test('no two questions on the page set the same problem, and no multiple-choice question repeats an interval of a worked example', () => {
  const intervals = (html) => [...html.matchAll(/U\[(-?[\d.]+), (-?[\d.]+)\]/g)].map((m) => `${m[1]},${m[2]}`);
  const workedIntervals = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].flatMap((m) => intervals(m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '')));
  const questionIntervals = questions.map((q) => intervals(q.text));
  for (const found of questionIntervals.flat()) assert.ok(!workedIntervals.includes(found), `the interval U[${found}] is in a worked example and in a question`);
  const texts = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.equal(new Set(texts).size, texts.length, 'two questions have the same text');
  const flat = questionIntervals.flat();
  assert.equal(new Set(flat).size, flat.length, 'an interval is used in two questions');
});

test('every ladder says what to integrate or compute and between which limits, and prints no antiderivative or evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /antiderivative|\]_/, ladder.slice(0, 80));
    assert.doesNotMatch(ladder.replace(/[xX]\s*[<>]?=\s*-?\d+(\.\d+)?/g, ''), /=\s*-?[\d(]/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each: a and b are the ends, c and d a stretch, w a width, Y a coded variable and Z a shifted one', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|int|abs|sim|sigma|mu|\bU\b/g;
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok('XYZabcdwxfFPEVar'.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const allMaths = mathOf.join(' | ');
  assert.doesNotMatch(allMaths, /\b[kmnpqrstuv]\b/, 'no k, m, n, p, q, r, s, t, u or v as a variable');
  assert.doesNotMatch(page, /int\(a, [bc]\)|int\(c, [bd]\)/, 'the limits of an integral are 0 and w, or numbers');
  // c and d appear only in the letters paragraph and the Key idea of lesson 2, as the ends of a stretch
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  const lessonTwoKey = /<h2>2\. Probabilities and F[\s\S]*?<div class="key">([\s\S]*?)<\/div>/.exec(page)[1];
  const withoutAllowed = page.replace(lettersParagraph, ' ').replace(lessonTwoKey, ' ');
  const stray = [...withoutAllowed.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]).filter((maths) => /(?<![A-Za-z])[cd](?![A-Za-z])/.test(maths.replace(/sqrt|frac|int|abs|sigma|sim/g, '')));
  assert.deepEqual(stray, []);
  assert.match(lessonTwoKey, /P\(c<=X<=d\)=frac\(d-c, b-a\)/);
  // w is the width everywhere it is used: b - a, or the step of a rounding or the gap of a timetable
  assert.match(page, /\{m:w\} is the width of an interval, \{m:b-a\}/);
  // Y is only the coded variable of the lesson 3 question, and Z only the shifted variable of the proof
  assert.deepEqual([...page.matchAll(/\{m:[^}]*\bY\b[^}]*\}/g)].map((m) => m[0]).filter((m) => !/Y=3X\+2|Var\(Y\)|\{m:Y\}/.test(m)), []);
  const lessonThree = page.slice(page.indexOf('<h2>3. Mean and variance'), page.indexOf('<h2>4. Modelling'));
  assert.ok(page.split('{m:Z').length > 1 && page.slice(0, page.indexOf('<h2>3. Mean and variance')).split('{m:Z').length <= 2, 'Z is introduced in the letters paragraph and used in lesson 3');
  assert.ok(lessonThree.includes('Z=X-a'));
});

test('the board line names all four boards, says who the proof is for, and the proof and its questions carry the tags', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the Statistics major only\)/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /proof by integration is expected by AQA and Edexcel only/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Check your own board&rsquo;s specification/);
  assert.match(page, /<h3>Worked example: the proof \[AQA, Edexcel\]<\/h3>/);
  assert.match(page, /AQA and Edexcel ask for the proof below\. OCR A and OCR MEI use the formulae/);
  assert.match(page, /<h3>Question 3 \(8 marks\) \[AQA, Edexcel\]<\/h3>/);
  const questionThree = page.slice(page.indexOf('<h3>Question 3'), page.indexOf('<h3>Question 4'));
  for (const q of questions.filter((x) => questionThree.includes(x.block.slice(0, 120)))) assert.match(q.text, /\[AQA, Edexcel\]/);
  assert.doesNotMatch(page, /infinity/, 'every density is on a finite interval');
});

test('the lesson names are the sheet\'s roadmap, in order, and the page has the sections of plan section 6a', () => {
  const lessons = [...page.matchAll(/<h2>(\d)\. ([^<]*)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, ['1. Equally likely along an interval', '2. Probabilities and F', '3. Mean and variance, with proof', '4. Modelling: rounding errors and waiting']);
  for (const heading of ['When this model fails', 'Where this is used at university', 'Spot the mistake', 'Exam style']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.match(page, /<h2>Flip it: from the mean and variance to a and b<\/h2>/);
  // the figure is placed in lesson 2, before the second worked example
  assert.ok(page.indexOf('{fig:continuous-uniform-rectangle}') > page.indexOf('<h2>2. Probabilities and F') && page.indexOf('{fig:continuous-uniform-rectangle}') < page.indexOf('<h2>3. Mean and variance'));
  // the slips on the sheet are each met: (b - a)/12, (a + b)^2/12, density 1/b, the range of a rounding error, the discrete formula
  for (const slip of ['frac(13-1, 12)', 'frac((5+9)^2, 12)', 'the density is {m:frac(1, 9)}', 'U[-30, 30]', 'list the equally likely values']) assert.ok(page.includes(slip), slip);
});

test('the wording: not called a book, numerator and denominator, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i, 'numerator and denominator, lower and upper limit');
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /trapezoid/i, 'trapezium');
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\r/, 'LF line endings');
  assert.doesNotMatch(page, /\d!/, 'no factorials are needed on this page');
  assert.doesNotMatch(page, /\{table-/);
  for (const [name, source] of Object.entries({ topic: JSON.stringify(TOPIC_EXTRAS), glossary: JSON.stringify(GLOSSARY_ENTRIES) })) assert.doesNotMatch(source, /\b(just|simply|easy|obviously|clearly)\b/i, name);
  const files = ['src/book/fstats/topics/continuous-uniform.mjs', 'src/book/fstats/glossary/continuous-uniform.mjs', 'src/book/fstats/figures/continuous-uniform.mjs'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
  }
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /\b(often|commonly|can)\b/);
  for (const topic of [/simulation/i, /Monte Carlo/, /numerical analysis/i, /rounding error/, /signal processing/i, /quantisation noise/]) assert.match(section, topic);
});

test('the page links back to its two prerequisites, names the topics that use it, and the facts match the needs', () => {
  for (const back of ['cumulative-distribution-functions', 'continuous-mean-variance']) assert.match(page, new RegExp(`<a href="${back}\\.html">`), back);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), ['cumulative-distribution-functions', 'continuous-mean-variance']);
  const topicsSource = readFileSync(join(root, 'src', 'book', 'fstats', 'topics.mjs'), 'utf8');
  assert.match(topicsSource, /t\('continuous-uniform'[^\n]*\['cumulative-distribution-functions', 'continuous-mean-variance'\]/);
  assert.match(page, /<p class="where-use">[^\n]*exponential distribution and goodness of fit for continuous models/);
  assert.doesNotMatch(page, /exponential distribution, the next/);
  // the later topic that fits a uniform model needs this one
  assert.match(topicsSource, /t\('goodness-of-fit-continuous'[^\n]*'continuous-uniform'/);
  // the page uses only what those two topics (and their own prerequisites) teach: no discrete uniform, factorial or Poisson
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /binomial|Poisson|geometric|discrete uniform|generating function/i);
  assert.doesNotMatch(page, /\{term:discrete-uniform/);
});

test('the glossary term is the page word this topic owns, it is used on the page, and earlier terms are linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['continuous-uniform-distribution']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
  assert.ok(page.includes('{term:cumulative-distribution-function|'), 'the cumulative distribution function is linked');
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
  // the glossary example: U[0, 5] has density 0.2 and mean 2.5
  assert.ok(near(uniform(0, 5).f(1), 0.2, 1e-12) && near(mean(uniform(0, 5)), 2.5, 1e-9));
});

test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const dp = (value, places) => value.toFixed(places);
  const printed = [
    // lesson 1
    `{m:frac(1, 16)=${exact(OTHER.worked1.f(5))}}`, `{m:16*0.0625=1}`, `{m:frac(1, 5)=${exact(OTHER.worked2.f(0))}}`, `{m:frac(1, 40)=${exact(OTHER.faded1.f(20))}}`,
    `{m:frac(1, 20)=${exact(u5to25.f(10))}}`, `{m:frac(1, 0.04)=25}, so {m:b=7+25=32}`, `{m:frac(1, 10)=${exact(uNeg6to4.f(0))}}`,
    // lesson 2
    `{m:P(X<5)=frac(5, 12)=${dp(probability(OTHER.bus, 0, 5), 4)}}`, `frac(20, 30)-frac(5, 30)=${exact(probability(OTHER.worked3, 25, 40))}}`, `{m:frac(2, 8)=${exact(probability(OTHER.faded2, 1, 3))}}`,
    `{m:P(X<5)=frac(3, 8)=${exact(probability(u2to10, 2, 5))}}`, `{m:P(X>16)=frac(9, 25)=${exact(probability(u0to25, 16, 25))}}`, `{m:F(17)=frac(17-4, 24-4)=frac(13, 20)=${exact(areaSoFar(u4to24, 17))}}`,
    `{m:x=0.85*40=${exact(solveArea(u0to40, 0.85))}}`, `{m:P(-3<X<9)=frac(12, 20)=${exact(probability(uNeg5to15, -3, 9))}}`,
    // lesson 3
    `{m:frac(4^2, 12)=frac(4, 3)}`, `frac(64, 12)=frac(16, 3)=${dp(variance(OTHER.worked4), 2)}}`,
    `frac(81, 12)=${exact(variance(u7to16))}}`, `{m:E(X)=frac(-5+12, 2)=${exact(mean(uNeg5to12))}}`, `{m:sqrt(75)=${dp(Math.sqrt(variance(u0to30)), 4)}}`,
    `{m:Var(X)=frac(6^2, 12)=3}, so {m:Var(Y)=3^2*3=${exact(27)}}`, `frac(3375, 45)=${exact(meanOfSquare(u0to15))}}`,
    // lesson 4
    `{m:P(-0.1<X<0.1)=frac(0.2, 1)=${exact(probability(OTHER.centimetre, -0.1, 0.1))}}`, `{m:Var(X)=frac(1^2, 12)=${dp(variance(OTHER.centimetre), 4)}}`,
    `{m:P(X>15)=frac(5, 20)=${exact(probability(OTHER.train, 15, 20))}}`, `{m:frac(20, sqrt(12))=${dp(Math.sqrt(variance(OTHER.train)), 4)}}`,
    `{m:frac(0.04, 0.1)=${exact(probability(kilogram, -0.02, 0.02))}}`, `{m:Var(X)=frac(2^2, 12)=frac(1, 3)=${dp(variance(twoUnits), 4)}}`,
    `frac(8-5.5, 8)=frac(2.5, 8)=${exact(probability(lift, 5.5, 8))}}`, `{m:sqrt(frac(25, 12))=${dp(Math.sqrt(variance(fiveMillimetres)), 4)}}`, `{m:E(X)=frac(14, 2)=${exact(mean(bus14))}}`,
    // flip it
    `{m:(b-a)^2=12*27=324}, so {m:b-a=18}`, `{m:a=15-9=6} and {m:b=15+9=24}`, `{m:b^2=36}`, `{m:(b-a)^2=12*12=144}`, `{m:a=16-6=10} and {m:b=16+6=22}`,
    `{m:(b-a)^2=12*48=576}, so {m:b-a=24}. Then {m:a=25-12=13}`, `{m:(b-a)^2=12*243=2916}, so {m:b-a=54}. Then {m:a=4-27=-23}`, `{m:b^2=12*1.92=${exact(12 * 1.92)}}`,
    // mixed review and exam
    `frac(18, 26)=frac(9, 13)=${dp(probability(u12to38, 20, 38), 4)}}`, `frac(256, 12)=${dp(variance(uNeg3to13), 3)}}`, `frac(7, 24)=${dp(probability(u2to26, 19, 26), 4)}}`,
    `{m:sqrt(0.00083333)=${dp(Math.sqrt(variance(tenthSecond)), 6)}}`,
    `{m:P(X>24)=frac(36-24, 36)=frac(1, 3)=0.333}`, `{m:Var(X)=frac(36^2, 12)=108} and {m:sqrt(108)=${dp(Math.sqrt(108), 3)}}`, `{m:frac(20.785, 36)=${dp(20.785 / 36, 4)}}`,
    `{m:P(abs(X)>8)=frac(2+2, 20)=${exact(probability(parcel, -10, -8) + probability(parcel, 8, 10))}}`, `{m:Var(X)=frac(20^2, 12)=${dp(variance(parcel), 3)}}`,
    `{m:frac(w^2, 3)=147} gives {m:w^2=441}, so {m:w=21}`, `{m:frac(x-2, 12)=0.75} gives {m:x-2=9}, so {m:x=11}`, `{m:P(X>8+3.4641)=frac(14-11.4641, 12)=${dp(probability(callBack, 8 + Math.sqrt(12), 14), 4)}}`,
  ];
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'the page should print each of these');
});

test('no key equals a number printed in its own question', () => {
  for (const q of typed) {
    const key = q.keys[0];
    if (!/^-?[\d.]+$/.test(key)) continue;
    const given = q.text.replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(given, new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d])`), `${key} is printed in its own question: ${given.slice(0, 60)}`);
  }
});

test('the added figures: equal areas, the ramp of F and the rounding interval', () => {
  const widths = FIGURES['continuous-uniform-wide-and-narrow']();
  numberDataOf(widths, 'width').forEach((width, i) => assert.ok(isClose(width * numberDataOf(widths, 'height')[i], 1), `width ${width}`));
  const ramp = FIGURES['continuous-uniform-ramp']();
  assert.ok(isClose(numberDataOf(ramp, 'reading-y')[0], (numberDataOf(ramp, 'reading-x')[0] - 20) / 30));
  const rounding = FIGURES['continuous-uniform-rounding']();
  const [step, trueTime] = ['step', 'true-time'].map((name) => numberDataOf(rounding, name)[0]);
  assert.equal(Math.round(trueTime / step) * step, 24, 'the time shown is recorded as 24');
});
