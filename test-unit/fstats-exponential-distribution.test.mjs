// The exponential distribution topic page (src/pages/courses/further-statistics/exponential-distribution.html): every
// answer key, wrong-answer value, faded blank and printed number is recomputed here from the rate in the question, by
// Simpson's rule on the density (cut off far out in the tail, where the area left is below 1e-20), by bisection on the
// area so far, and by summing Poisson probabilities for the counts. Nothing is read back from the page or worked by the
// formulae the page prints. The checks of docs/course-lessons.md that bite hardest on this page are made: no key
// printed before it is asked, no antiderivative or evaluated number in a ladder, one meaning per letter, one
// mark-scheme line per mark (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, CALL_TIMES, CALL_GAPS_MINUTES, exponentialDensity, exponentialCdf, FAST_RATE, SLOW_RATE, MEMORY_RATE, MINUTES_WAITED, waitDensity, movedTail, furtherWaitDensity } from '../src/book/fstats/figures/exponential-distribution.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/exponential-distribution.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/exponential-distribution.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, hatchedStretchesOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const page = readFileSync(join(root, 'src', 'pages', 'courses', 'further-statistics', 'exponential-distribution.html'), 'utf8');

// ---- independent tools ------------------------------------------------------------------------------------------
/** Simpson's rule with 4000 strips. */
const simpson = (f, a, b, strips = 4000) => {
  const h = (b - a) / strips;
  let total = f(a) + f(b);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * f(a + i * h);
  return (total * h) / 3;
};
/** The density of the exponential wait with a rate: the area rule says it falls from the rate at 0; Math.exp is only the shape. */
const exponential = (rate) => ({ rate, f: (x) => (x < 0 ? 0 : rate * Math.exp(-rate * x)), cutoff: 60 / rate });
const over = (density, g, low = 0, high = density.cutoff) => simpson((x) => g(x) * density.f(x), Math.max(low, 0), Math.min(high, density.cutoff));
const probability = (density, low, high = density.cutoff) => over(density, () => 1, low, high);
const areaSoFar = (density, x) => probability(density, 0, x);
const mean = (density) => over(density, (x) => x);
const variance = (density) => over(density, (x) => x * x) - mean(density) ** 2;
const median = (density) => solveArea(density, 0.5);
/** The x where the area so far reaches `target`, by bisection: no algebra. */
const solveArea = (density, target) => {
  let low = 0;
  let high = density.cutoff;
  for (let i = 0; i < 70; i += 1) {
    const mid = (low + high) / 2;
    if (areaSoFar(density, mid) < target) low = mid; else high = mid;
  }
  return (low + high) / 2;
};
/** The rate whose median is `m`, by bisection on the median itself (the median falls as the rate rises). */
const rateWithMedian = (m) => {
  let low = 1e-4;
  let high = 100;
  for (let i = 0; i < 70; i += 1) {
    const mid = (low + high) / 2;
    if (median(exponential(mid)) > m) low = mid; else high = mid;
  }
  return (low + high) / 2;
};
/** The rate for which the chance of waiting longer than t is p, by bisection. */
const rateWithTail = (t, p) => {
  let low = 1e-4;
  let high = 100;
  for (let i = 0; i < 70; i += 1) {
    const mid = (low + high) / 2;
    if (probability(exponential(mid), t) > p) low = mid; else high = mid;
  }
  return (low + high) / 2;
};
/** A Poisson probability P(N = k) from its definition, by summing the series for e to the minus the mean. */
const poissonProbability = (mu, k) => {
  let term = 1;
  let eToMinusMu = 1;
  let power = 1;
  for (let i = 1; i < 120; i += 1) { power *= -mu / i; eToMinusMu += power; }
  for (let i = 1; i <= k; i += 1) term *= mu / i;
  return eToMinusMu * term;
};
const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
const LN2 = Math.log(2);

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

// ---- the waits on the page ----------------------------------------------------------------------------------------
const wait = (rate) => exponential(rate);
const RATES = [0.25, 0.4, 0.5, 0.45, 0.2, 0.6, 0.65, 0.1, 0.7, 0.3, 0.8, 0.15, 0.16, 0.35, 0.85, 0.45, 0.4, 0.75, 0.08, 0.55, 0.9, 3.2, 1.6];

const CASES = [
  // warm-up and recap
  { q: '{m:N sim "Po"(2.5)}', keys: ['0.0821'], wrongs: roundedWrongForms(1 - poissonProbability(2.5, 0)), figures: 3, value: poissonProbability(2.5, 0) },
  { q: 'int(0, 2) x e^x dx', keys: ['8.39'], wrongs: roundedWrongForms(Math.E ** 2), figures: 3, value: simpson((x) => x * Math.exp(x), 0, 2) },
  { q: 'F(x)=frac(x^2, 16)', keys: ['2.83'], wrongs: ['8'], figures: 3, value: solveArea({ f: (x) => x / 8, cutoff: 4 }, 0.5) },
  { q: 'mean 3 and variance 4', keys: ['13'], wrongs: ['7'], value: 4 + 9 },
  { q: 'Solve {m:e^(2x)=5}', keys: ['0.805'], wrongs: roundedWrongForms(Math.log(5)), figures: 3, value: Math.log(5) / 2 },
  // lesson 1
  { q: '27 calls at random in 6 hours', keys: [exact(27 / 6), '9/2'], wrongs: roundedWrongForms(6 / 27, { fraction: '2/9' }) },
  { q: 'mean number of customers in 6.5 minutes', keys: [exact(0.8 * 6.5), '26/5'], wrongs: [exact(6.5 / 0.8), '65/8', ...roundedWrongForms(0.8 / 6.5)] },
  // lesson 2
  { q: '{m:X sim "Exp"(0.7)}. Find {m:f(3)}', keys: [sf(wait(0.7).f(3), 3)], wrongs: roundedWrongForms(Math.exp(-0.7 * 3)), figures: 3, value: wait(0.7).f(3) },
  { q: '{m:X sim "Exp"(0.3)}. Find {m:P(X<=3)}', keys: [sf(areaSoFar(wait(0.3), 3), 3)], wrongs: roundedWrongForms(probability(wait(0.3), 3)), figures: 3, value: areaSoFar(wait(0.3), 3) },
  { q: 'height 0.8 at', keys: [sf(areaSoFar(wait(0.8), 1), 3)], wrongs: roundedWrongForms(probability(wait(0.8), 1)), figures: 3, value: areaSoFar(wait(0.8), 1) },
  // lesson 3
  { q: '{m:X sim "Exp"(0.15)}. Find {m:P(X>8)}', keys: [sf(probability(wait(0.15), 8), 3)], wrongs: roundedWrongForms(areaSoFar(wait(0.15), 8)), figures: 3, value: probability(wait(0.15), 8) },
  { q: '{m:X sim "Exp"(0.6)}. Find {m:P(1<X<4)}', keys: [sf(probability(wait(0.6), 1, 4), 3)], wrongs: roundedWrongForms(areaSoFar(wait(0.6), 4)), figures: 3, value: probability(wait(0.6), 1, 4) },
  { q: '{m:X sim "Exp"(0.8)}. Find the median', keys: [sf(median(wait(0.8)), 3)], wrongs: [exact(mean(wait(0.8))), '5/4'], figures: 3, value: median(wait(0.8)) },
  { q: '90th percentile', keys: [sf(solveArea(wait(0.2), 0.9), 3)], wrongs: roundedWrongForms(solveArea(wait(0.2), 0.1)), figures: 3, value: solveArea(wait(0.2), 0.9) },
  // lesson 4
  { q: '{m:X sim "Exp"(0.16)}. Find {m:E(X)}', keys: [exact(mean(wait(0.16))), '25/4'], wrongs: ['0.16', '4/25'] },
  { q: '{m:X sim "Exp"(1.6)}. Find {m:Var(X)}', keys: [exact(variance(wait(1.6))), '25/64'], wrongs: [exact(mean(wait(1.6))), '5/8'] },
  { q: 'The mean wait for a bus is 40 minutes', keys: [exact(rateWithMean(40)), '1/40'], wrongs: ['40'] },
  { q: 'standard deviation of {m:X}, to 3', keys: [sf(Math.sqrt(variance(wait(0.85))), 3)], wrongs: roundedWrongForms(variance(wait(0.85))), figures: 3, value: Math.sqrt(variance(wait(0.85))) },
  { q: '{m:Y=3X+1}', keys: [exact(9 * variance(wait(0.4))), '225/4'], wrongs: [exact(3 * variance(wait(0.4))), '75/4'] },
  // lesson 5
  { q: 'at least one arrives in the next 4 minutes', keys: [sf(1 - poissonProbability(0.6 * 4, 0), 3)], wrongs: roundedWrongForms(poissonProbability(0.6 * 4, 0)), figures: 3, value: 1 - poissonProbability(2.4, 0) },
  { q: 'Trains pass a signal at random, at 5.4 an hour', keys: [sf(poissonProbability(5.4 * (20 / 60), 0), 3)], wrongs: roundedWrongForms(poissonProbability(5.4 * 0.2, 0)), figures: 3, value: poissonProbability(5.4 / 3, 0) },
  { q: 'at a rate of 16 an hour', keys: [exact(60 * mean(wait(16))), '15/4'], wrongs: [exact(mean(wait(16))), '1/16'] },
  // lesson 6
  { q: 'already lasted 6 minutes', keys: [sf(probability(wait(0.35), 6 + 2) / probability(wait(0.35), 6), 3)], wrongs: [...roundedWrongForms(probability(wait(0.35), 8)), ...roundedWrongForms(probability(wait(0.35), 6))], figures: 3, value: probability(wait(0.35), 8) / probability(wait(0.35), 6) },
  { q: 'none has come for the last 30 minutes', keys: [exact(mean(wait(0.08))), '25/2'], wrongs: [exact(mean(wait(0.08)) - 30), '-35/2'] },
  { q: 'Find {m:P(X>8 "given" X>3)}', keys: [sf(probability(wait(0.3), 8) / probability(wait(0.3), 3), 3)], wrongs: roundedWrongForms(probability(wait(0.3), 8)), figures: 3, value: probability(wait(0.3), 8) / probability(wait(0.3), 3) },
  // flip it
  { q: 'median wait for a message is 5 minutes', keys: [sf(rateWithMedian(5), 3)], wrongs: [exact(1 / 5), '1/5', ...roundedWrongForms(5 * LN2)], figures: 3, value: rateWithMedian(5) },
  { q: '{m:P(X>4)=0.25}', keys: [sf(rateWithTail(4, 0.25), 3)], wrongs: roundedWrongForms(Math.log(4)), figures: 3, value: rateWithTail(4, 0.25) },
  { q: '{m:P(X<=6)=0.8}', keys: [sf(rateWithTail(6, 0.2), 3)], wrongs: roundedWrongForms(rateWithTail(6, 0.8)), figures: 3, value: rateWithTail(6, 0.2) },
  { q: 'median wait for a bus is 12 minutes', keys: [sf(mean(wait(rateWithMedian(12))), 3)], wrongs: roundedWrongForms(12 * LN2), figures: 3, value: mean(wait(rateWithMedian(12))) },
  // mixed review
  { q: '{m:X sim "Exp"(0.55)}. Find {m:P(2<X<5)}', keys: [sf(probability(wait(0.55), 2, 5), 3)], wrongs: roundedWrongForms(probability(wait(0.55), 2)), figures: 3, value: probability(wait(0.55), 2, 5) },
  { q: 'standard deviation of 4.8 minutes', keys: [sf(rateWithMean(4.8), 3), '5/24'], wrongs: roundedWrongForms(Math.sqrt(1 / 4.8)), figures: 3, value: rateWithMean(4.8) },
  { q: 'Buses arrive at random, at 0.9 an hour', keys: [sf(probability(wait(0.9), 2.5), 3)], wrongs: roundedWrongForms(areaSoFar(wait(0.9), 2.5)), figures: 3, value: probability(wait(0.9), 2.5) },
  { q: 'median wait for a taxi is 10 minutes', keys: [sf(probability(wait(rateWithMedian(10)), 35), 3)], wrongs: roundedWrongForms(Math.exp(-3.5)), figures: 3, value: probability(wait(rateWithMedian(10)), 35) },
  // exam style
  { q: 'more than half a minute', keys: [sf(probability(wait(3.2), 0.5), 3)], wrongs: roundedWrongForms(areaSoFar(wait(3.2), 0.5)), figures: 3, value: probability(wait(3.2), 0.5) },
  { q: 'between 10 seconds and 25 seconds', keys: [sf(probability(wait(3.2), 10 / 60, 25 / 60), 3)], wrongs: roundedWrongForms(probability(wait(3.2), 25 / 60)), figures: 3, value: probability(wait(3.2), 10 / 60, 25 / 60) },
  { q: 'Find the mean wait, in seconds', keys: [exact(60 * mean(wait(3.2))), '75/4'], wrongs: [exact(mean(wait(3.2))), '5/16'] },
  { q: 'exactly 3 faults in the first 8 metres', keys: [sf(poissonProbability(0.3 * 8, 3), 3)], wrongs: roundedWrongForms([0, 1, 2, 3].reduce((total, count) => total + poissonProbability(2.4, count), 0)), figures: 3, value: poissonProbability(2.4, 3) },
  { q: 'more than 9 metres from the start', keys: [sf(probability(wait(0.3), 9), 3)], wrongs: roundedWrongForms(areaSoFar(wait(0.3), 9)), figures: 3, value: probability(wait(0.3), 9) },
  { q: 'There are no faults in the first 4 metres', keys: [sf(probability(wait(0.3), 6) / probability(wait(0.3), 4), 3)], wrongs: roundedWrongForms(probability(wait(0.3), 6)), figures: 3, value: probability(wait(0.3), 6) / probability(wait(0.3), 4) },
  { q: '(a)</b> [2 marks] Find the rate {m:lambda}', keys: [sf(rateWithMedian(4), 3)], wrongs: [exact(1 / 4), '1/4'], figures: 3, value: rateWithMedian(4) },
  { q: 'time between arrivals is more than 10 minutes', keys: [sf(probability(wait(rateWithMedian(4)), 10), 3)], wrongs: roundedWrongForms(areaSoFar(wait(rateWithMedian(4)), 10)), figures: 3, value: probability(wait(rateWithMedian(4)), 10) },
  { q: 'Find the upper quartile', keys: [exact(solveArea(wait(rateWithMedian(4)), 0.75))], wrongs: [exact(median(wait(rateWithMedian(4))))] },
];
/** The rate of an exponential wait with a given mean, by bisection on the mean itself (the mean falls as the rate rises). */
function rateWithMean(target) {
  let low = 1e-4;
  let high = 100;
  for (let i = 0; i < 70; i += 1) {
    const mid = (low + high) / 2;
    if (mean(wait(mid)) > target) low = mid; else high = mid;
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
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

test('every density on the page has total area 1, falls from its rate, and the two figures are drawn from the lesson numbers', () => {
  for (const rate of RATES) {
    const density = wait(rate);
    assert.ok(near(probability(density, 0), 1, 1e-9), `rate ${rate} has area ${probability(density, 0)}`);
    assert.ok(near(density.f(0), rate, 1e-12), 'the height at 0 is the rate');
    assert.ok(density.f(1) < density.f(0), 'the density falls');
  }
  assert.ok(near(exponentialDensity(FAST_RATE)(1), wait(FAST_RATE).f(1), 1e-12) && near(exponentialDensity(SLOW_RATE)(3), wait(SLOW_RATE).f(3), 1e-12));
  assert.equal(exponentialDensity(2)(-1), 0);
  assert.ok(FAST_RATE > SLOW_RATE);
  const densities = FIGURES['exponential-distribution-densities']();
  assert.match(densities, /data-figure="densityCurve" data-curves="2"/);
  const gaps = FIGURES['exponential-distribution-gaps']();
  assert.match(gaps, /data-figure="eventLine"/);
  assert.match(gaps, new RegExp(`data-events="${CALL_TIMES.length}"`));
  assert.deepEqual(CALL_GAPS_MINUTES, [12, 6, 27, 12, 6, 36, 15, 9, 33]);
  assert.ok(near(CALL_TIMES.length / (180 / 60), 3, 1e-12), 'nine calls in three hours is 3 an hour, as the page says');
  assert.match(/<title[^>]*>([\s\S]*?)<\/title>/.exec(gaps)[1], /over three hours/);
  for (const svg of [densities, gaps]) {
    const { title, desc } = { title: /<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1], desc: /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1] };
    assert.doesNotMatch(`${title} ${desc}`, /e\^|0\.\d{3}|\b3 an hour\b/, 'the figure gives no answer away');
  }
  // the description of the gaps figure lists the same times as the figure
  assert.match(/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(gaps)[1], /from 0 to 180 minutes[^.]*at 12, 18, 45, 57, 63, 99, 114, 123 and 156 minutes/);
  assert.deepEqual(CALL_TIMES.slice().sort((a, b) => a - b), CALL_TIMES, 'the call times run upwards');
  const placed = (id) => page.indexOf(`{fig:${id}}`);
  assert.ok(placed('exponential-distribution-gaps') > page.indexOf('<h2>1. Waiting') && placed('exponential-distribution-gaps') < page.indexOf('<h2>2. The density'));
  assert.ok(placed('exponential-distribution-densities') > page.indexOf('<h2>2. The density') && placed('exponential-distribution-densities') < page.indexOf('<h2>3. Probabilities'));
});

test('lesson 6 draws the tail beyond the time waited, and that tail moved back and scaled up lies on the density it came from', () => {
  assert.match(page, /\{m:X sim "Exp"\(0\.2\)\}\. No call has come in the first 5 minutes/);
  assert.deepEqual([MEMORY_RATE, MINUTES_WAITED], [0.2, 5]);
  assert.ok(near(1 - exponentialCdf(MEMORY_RATE, MINUTES_WAITED), probability(wait(MEMORY_RATE), MINUTES_WAITED), 1e-9), 'the area of the tail');
  for (const x of [0, 1, 4, 9.5, 20]) {
    assert.ok(near(furtherWaitDensity(x), waitDensity(x), 1e-12), `the two curves meet at ${x}`);
    assert.ok(movedTail(x) < waitDensity(x), 'before it is scaled up the tail is lower');
  }
  const [tail, moved] = ['tail', 'tail-moved'].map((name) => FIGURES[`exponential-distribution-${name}`]());
  assert.match(tail, /class="shaded-region" data-from="5" data-to="20"/);
  const pathOf = (look) => new RegExp(`<path class="${look}"(?: style="[^"]*")? d="([^"]*)"`).exec(moved)[1];
  assert.equal(pathOf('curve'), pathOf('curve-b'), 'the solid and the dashed curve are the same line');
  assert.notEqual(pathOf('curve'), pathOf('curve-c'));
  for (const svg of [tail, moved]) assert.doesNotMatch(/<title[^>]*>([\s\S]*?)<\/title>[\s\S]*?<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg).slice(1).join(' '), /e\^|\d\.\d/, 'the words give no value');
  const placed = ['tail', 'tail-moved'].map((name) => page.indexOf(`{fig:exponential-distribution-${name}}`));
  assert.ok(placed[0] > page.indexOf('<h2>6. No memory') && placed[0] < placed[1] && placed[1] < page.indexOf('<h2>Check your knowledge: no memory'));
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1
  assert.ok(near(27 / 6, 4.5, 1e-12) && near(54 / 6, 9, 1e-12) && near(70 / 5, 14, 1e-12));
  // lesson 2
  assert.ok(near(areaSoFar(wait(0.25), 6), 0.7769, 5e-5) && near(Math.exp(-1.5), 0.2231, 5e-5));
  assert.ok(near(areaSoFar(wait(0.65), 2), 0.7275, 5e-5) && near(Math.exp(-1.3), 0.2725, 5e-5) && 0.65 * 2 === 1.3);
  // lesson 3
  assert.ok(near(probability(wait(0.4), 5), 0.1353, 5e-5));
  assert.ok(near(probability(wait(0.5), 1, 3), 0.3834, 5e-5) && near(Math.exp(-0.5), 0.6065, 5e-5));
  assert.ok(near(median(wait(0.45)), 1.54, 5e-3) && near(probability(wait(0.1), 10), 0.368, 5e-4));
  assert.ok(near(areaSoFar(wait(0.5), 3) - areaSoFar(wait(0.5), 1), probability(wait(0.5), 1, 3), 1e-9));
  // lesson 4
  assert.ok(near(mean(wait(0.2)), 5, 1e-6) && near(variance(wait(0.2)), 25, 1e-5) && near(Math.sqrt(variance(wait(0.2))), 5, 1e-6));
  assert.ok(near(mean(wait(0.5)), 2, 1e-6) && near(variance(wait(0.5)), 4, 1e-5));
  assert.ok(near(mean(wait(1.6)), 0.625, 1e-6) && near(variance(wait(1.6)), 0.390625, 1e-6));
  assert.ok(mean(wait(0.3)) > median(wait(0.3)), 'the mean is above the median');
  // the proof's steps, for two rates that are on the page nowhere else
  for (const rate of [1.7, 0.45]) {
    const density = wait(rate);
    const meanOfSquare = over(density, (x) => x * x);
    assert.ok(near(mean(density), 1 / rate, 1e-6), 'E(X) = 1/rate');
    assert.ok(near(meanOfSquare, 2 / rate ** 2, 1e-5), 'E(X^2) = 2/rate^2');
    assert.ok(near(meanOfSquare, (2 / rate) * mean(density), 1e-5), 'E(X^2) is (2/rate) times E(X)');
    assert.ok(near(variance(density), 1 / rate ** 2, 1e-5));
    const t = 12 / rate;
    assert.ok(near(over(density, (x) => x, 0, t), -t * Math.exp(-rate * t) + (1 - Math.exp(-rate * t)) / rate, 1e-6), 'the integral by parts up to t');
    assert.ok(t * Math.exp(-rate * t) < 1e-3, 't e^(-rate t) is already small');
  }
  // lesson 5
  assert.ok(near(poissonProbability(1, 0), 0.3679, 5e-5) && near(3 * (20 / 60), 1, 1e-12));
  assert.ok(near(poissonProbability(4.5 * 2 / 3, 0), 0.0498, 5e-5) && near(60 / 4.5, 13.3, 5e-2));
  assert.ok(near(1 - poissonProbability(1.2, 0) - poissonProbability(1.2, 1), 0.337, 5e-4) && near(poissonProbability(1.2, 0), 0.301, 5e-4) && near(poissonProbability(1.2, 0), probability(wait(2.4), 0.5), 1e-9));
  assert.ok(near(poissonProbability(2.5 * 3, 0), probability(wait(2.5), 3), 1e-9), 'P(X > t) = P(N = 0)');
  assert.ok(near(60 / 6, 10, 1e-12) && near(mean(wait(6 / 60)), 10, 1e-6));
  // lesson 6
  assert.ok(near(probability(wait(0.2), 9) / probability(wait(0.2), 5), 0.449, 5e-4) && near(probability(wait(0.2), 4), 0.449, 5e-4));
  assert.ok(near(probability(wait(0.5), 6) / probability(wait(0.5), 4), probability(wait(0.5), 2), 1e-9) && near(Math.exp(-1), 0.368, 5e-4));
  assert.ok(near(probability(wait(0.8), 9) / probability(wait(0.8), 3), probability(wait(0.8), 6), 1e-9), 'no memory');
  // flip it
  assert.ok(near(rateWithMedian(3), 0.231, 5e-4) && near(rateWithTail(2, 0.3), 0.602, 5e-4));
  assert.ok(near(Math.log(0.4), -0.9163, 5e-5) && near(rateWithTail(5, 0.4), 0.183, 5e-4));
  // spot the mistake
  assert.ok(near(mean(wait(1.25)), 0.8, 1e-6) && near(rateWithMean(5), 0.2, 1e-6) && near(probability(wait(0.3), 4), 0.301, 5e-4));
  assert.ok(near(probability(wait(6), 0.25), 0.223, 5e-4) && near(variance(wait(0.25)), 16, 1e-4) && near(mean(wait(0.25)), 4, 1e-6) && near(median(wait(0.75)), 0.924, 5e-4) && near(mean(wait(0.75)), 1.33, 5e-3));
  // mixed review and exam
  assert.ok(near(probability(wait(0.55), 2), 0.3329, 5e-5) && near(probability(wait(0.55), 5), 0.0639, 5e-5));
  assert.ok(near(probability(wait(3.2), 10 / 60), 0.5866, 5e-5) && near(probability(wait(3.2), 25 / 60), 0.2636, 5e-5) && near(mean(wait(3.2)), 0.3125, 1e-6));
  assert.ok(near(poissonProbability(2.4, 3), 0.209, 5e-4) && near(Math.exp(-2.4) * 2.4 ** 3 / 6, 0.209, 5e-4) && near(probability(wait(0.3), 2), 0.549, 5e-4));
  assert.ok(near(probability(wait(rateWithMedian(4)), 10), 2 ** -2.5, 1e-6) && near(solveArea(wait(rateWithMedian(4)), 0.75), 8, 1e-5));
  assert.ok(near(probability(wait(rateWithMedian(10)), 35), 2 ** -3.5, 1e-6));
  // the memory test of the figure: waiting longer than 4 minutes after a median of 4 halves each time
  assert.ok(near(probability(wait(rateWithMedian(4)), 8), 0.25, 1e-6));
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1].split(';'));
  assert.deepEqual(blanks, [
    ['14'],
    ['1.3'], ['0.73', '0.727', '0.7275'],
    ['1'], ['0.368', '0.3679'],
    ['2'], ['4'],
    ['10'],
    ['2'], ['1'],
    ['-0.916', '-0.9163'], ['0.183', '0.1833'],
  ]);
  assert.ok(near(areaSoFar(wait(0.65), 2), 0.7275, 5e-5) && 0.65 * 2 === 1.3 && 0.1 * 10 === 1 && near(probability(wait(0.1), 10), 0.3679, 5e-5));
  assert.ok(near(mean(wait(0.5)), 2, 1e-6) && near(variance(wait(0.5)), 4, 1e-5));
  assert.ok(6 - 4 === 2 && 0.5 * 2 === 1 && 60 / 6 === 10);
  assert.ok(near(Math.log(0.4), -0.9163, 5e-5) && near(0.9163 / 5, 0.1833, 5e-5));
});

test('the exam questions: the part marks add up to the question totals, one mark-scheme line per mark, and earlier topics are used', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [8, 6, 7, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  // only the parts the question asks: each marked part's mark-scheme lines start with a mark letter
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  // Question 3 uses the Poisson count and a conditional probability, Question 4 a median, a quartile and F
  assert.match(page, /N sim "Po"\(2\.4\)/);
  assert.match(page, /upper quartile/);
  assert.ok(Math.log(2) < 1 && near(Math.log(2), 0.693, 5e-4), 'ln 2 is below 1');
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
    const hits = [];
    if (numberToken(key).test(sameSet)) hits.push('another question of its set');
    if (key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 2 && numberToken(key).test(earlier)) hits.push('earlier text');
    assert.deepEqual(hits, [], `${key} is printed in ${hits.join(' and ')} for "${q.text.slice(0, 55)}"`);
  }
});

test('no typed key is the result of an earlier worked or faded example, and no question shares three numbers with an earlier worked example\'s set-up', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0], setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 14);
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
  const parameters = (html) => (html.replace(/<[^>]+>/g, ' ').match(/"Exp"\(([\d.]+)\)/g) ?? []).join(',');
  const withRate = questions.filter((q) => /"Exp"\(/.test(q.text));
  const settings = withRate.map((q) => `${parameters(q.text)}|${(q.text.match(/\{m:P\([^}]*\)\}/g) ?? []).join('')}`);
  assert.equal(new Set(settings).size, settings.length, 'a rate and probability are set twice');
  const firstKeys = typed.map((q) => q.keys[0]).filter((key) => key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3);
  assert.equal(new Set(firstKeys).size, firstKeys.length, `a key is used twice: ${firstKeys.filter((key, i) => firstKeys.indexOf(key) !== i)}`);
});

test('every ladder says what to compute and with what, and prints no antiderivative or evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /antiderivative|\]_/, ladder.slice(0, 80));
    assert.doesNotMatch(ladder.replace(/[xX]\s*[<>]?=\s*-?\d+(\.\d+)?/g, ''), /=\s*-?[\d(]/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each: X a wait, lambda the rate, x a value, t and s times, N a count, a and b the ends of a stretch, p a probability, Y a coded variable', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|int|lim|infinity|ln|abs|sim|sigma|mu|lambda|given|"[^"]*"|\bPo\b|\bExp\b|\bgiven\b/g;
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok('XYNtsxfFPEVarabpe'.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const allMaths = mathOf.join(' | ');
  assert.doesNotMatch(allMaths, /\b[cdghijklmnoqruvwz]\b/, 'no other letter as a variable');
  // every letter the page uses is introduced in the letters paragraph
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:X}', '{m:lambda}', '{m:f(x)}', '{m:F(x)}', '{m:x}', '{m:t}', '{m:s}', '{m:N}', '{m:a}', '{m:b}', '{m:p}', '{m:Y}', '{m:mu}', '{m:sigma}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  // a, b and p appear only in lesson 3 and the flip it key (the ends of a stretch, and a probability)
  const beforeLessonThree = page.slice(0, page.indexOf('<h2>3. Probabilities')).replace(lettersParagraph, ' ');
  assert.doesNotMatch(beforeLessonThree.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^}]*"[^"]*"[^}]*\}/g, ' '), /\{md?:[^}]*(?<![A-Za-z])[abp](?![A-Za-z])[^}]*\}/, 'a, b and p are not used before lesson 3');
  // Y is only the coded variable of the lesson 4 question
  assert.deepEqual([...page.matchAll(/\{m:[^}]*\bY\b[^}]*\}/g)].map((m) => m[0]).filter((m) => !/Y=3X\+1|Var\(Y\)|\{m:Y\}/.test(m)), []);
  // N is a count: it is only ever Poisson, or compared with a number
  for (const m of page.matchAll(/\{m:[^}]*(?<![A-Za-z])N(?![A-Za-z])[^}]*\}/g)) assert.match(m[0], /"Po"|P\(N|\{m:N\}|N=0/, m[0]);
});

test('the board line names AQA and OCR A only, and says the proof is AQA\'s', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^AQA and OCR A\./);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /Edexcel|MEI/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /expected by AQA only; OCR A uses the formulae/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Check your own board&rsquo;s specification/);
  assert.match(page, /AQA asks for the proof\. OCR A uses the formulae/);
  assert.match(page, /<h3>Worked example: the proof \[AQA\]<\/h3>/);
  assert.match(page, /the exponential shrinks faster than any power grows\), and the second is/);
  assert.match(page, /needs the chance of failing soon to rise as the part ages/);
});

test('the lesson names are the sheet\'s roadmap, in order, and the page has the sections of plan section 6a', () => {
  const lessons = [...page.matchAll(/<h2>(\d)\. ([^<]*)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, ['1. Waiting for the next event', '2. The density and F', '3. Probabilities', '4. Mean and variance, with proof', '5. From Poisson counts to exponential waits', '6. No memory']);
  for (const heading of ['When this model fails', 'Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.match(page, /<h2>Flip it: from a median or a probability to the rate<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 8, 'a check set for each lesson, the flip it and the mixed review');
  // the slips on the sheet are each met: mean lambda, mean time as the rate, P(X > x) = 1 - e^(-lambda x), units, variance 1/lambda, median as the mean
  for (const slip of ['E(X)=1.25}', '{m:X sim "Exp"(5)}', 'P(X>4)=1-e^(-1.2)', 'e^(-6*15)', 'Var(X)=frac(1, 0.25)=4', 'the median is {m:frac(1, 0.75)=1.33}']) assert.ok(page.includes(slip), slip);
  // the "when this model fails" sheet: parts that wear out, a rate that changes
  assert.match(page, /<b>Parts that wear out\.<\/b>/);
  assert.match(page, /<b>A rate that changes\.<\/b>/);
  // the proof uses integration by parts and a limit, as the sheet says
  assert.match(page, /lim\(t -> infinity\)/);
  assert.match(page, /Integrate by parts/);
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
  const files = ['src/book/fstats/topics/exponential-distribution.mjs', 'src/book/fstats/glossary/exponential-distribution.mjs', 'src/book/fstats/figures/exponential-distribution.mjs'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
  }
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s three fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /\b(often|commonly|can)\b/);
  for (const topic of [/queueing/i, /operations research/i, /computer networks/i, /stochastic processes/i, /reliability engineering/i, /survival analysis/i, /physics/i]) assert.match(section, topic);
});

test('the page links back to the topics it builds on, in the letters paragraph, and the facts match the needs', () => {
  for (const back of ['cumulative-distribution-functions', 'continuous-mean-variance', 'poisson']) assert.match(page, new RegExp(`<a href="${back}\\.html">`), back);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), ['cumulative-distribution-functions', 'continuous-mean-variance', 'poisson', 'al:integration-parts', 'fp:improper-integrals-mean-value']);
  const topicsSource = readFileSync(join(root, 'src', 'book', 'fstats', 'topics.mjs'), 'utf8');
  assert.match(topicsSource, /t\('exponential-distribution'[^\n]*\['cumulative-distribution-functions', 'continuous-mean-variance', 'poisson', 'al:integration-parts', 'fp:improper-integrals-mean-value'\]/);
  // no topic outside the needs list is named: no geometric, binomial, normal, chi-squared or uniform
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /geometric|binomial|chi-squared|continuous uniform|rectangular|central limit|hypothesis test/i);
  assert.doesNotMatch(page, /\{term:(?!exponential-distribution\||lack-of-memory\||rate-parameter\||poisson-distribution\||cumulative-distribution-function\||probability-density-function\||median-of-a-distribution\||quartile\||percentile\|)/);
});

test('the glossary terms are the page words this topic owns, they are used on the page, and earlier terms are linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['exponential-distribution', 'rate-parameter', 'lack-of-memory']);
  assert.ok(page.includes('{term:exponential-distribution|') && page.includes('{term:rate-parameter|'), 'the first two are linked in lesson 1');
  assert.ok(page.includes('{term:lack-of-memory|'), 'lack of memory is linked in lesson 6');
  for (const id of ['poisson-distribution', 'cumulative-distribution-function', 'median-of-a-distribution', 'quartile', 'percentile']) assert.ok(page.includes(`{term:${id}|`), `${id} is linked`);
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
  // the glossary examples: Exp(0.5) has mean 2, and a rate of 3 an hour is 0.05 a minute with a mean wait of 20 minutes
  assert.ok(near(mean(wait(0.5)), 2, 1e-6) && near(3 / 60, 0.05, 1e-12) && near(60 / 3, 20, 1e-12));
});

test('no key equals a number printed in its own question', () => {
  for (const q of typed) {
    const key = q.keys[0];
    if (!/^-?[\d.]+$/.test(key)) continue;
    const given = q.text.replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(given, new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d])`), `${key} is printed in its own question: ${given.slice(0, 60)}`);
  }
});

test('the "Enough of integration by parts and improper integrals" box opens the page, links both full pages and works its example through', () => {
  const box = /<div class="key">\s*<p><b>Enough of integration by parts and improper integrals for this page\.<\/b>[\s\S]*?<\/div>/.exec(page)[0];
  assert.ok(page.indexOf(box) < page.indexOf('<h2>Warm-up'), 'the box comes before the warm-up');
  assert.match(box, /<a href="\.\.\/a-level\/integration-parts\.html">/);
  assert.match(box, /<a href="\.\.\/further-pure\/improper-integrals-mean-value\.html">/);
  // the box's example: the integral of x e^(-x) from 0 to t is 1 - (t + 1) e^(-t), which tends to 1
  for (const t of [2, 5, 9]) assert.ok(near(simpson((x) => x * Math.exp(-x), 0, t), 1 - (t + 1) * Math.exp(-t), 1e-9));
  assert.ok(near(simpson((x) => x * Math.exp(-x), 0, 40), 1, 1e-9));
});

test('the added figures: two areas that make 1, the median left of the mean, and an empty window', () => {
  const areas = FIGURES['exponential-distribution-two-areas']();
  assert.equal(hatchedStretchesOf(areas)[0][1], hatchedStretchesOf(areas, 'shaded-region-other')[0][0], 'the two areas meet');
  const [median, mean] = numberDataOf(FIGURES['exponential-distribution-median-mean'](), 'point-x');
  assert.ok(isClose(1 - Math.exp(-0.45 * median), 0.5), 'half the area is to the left of the median');
  assert.ok(isClose(mean, 1 / 0.45) && median < mean);
  const empty = FIGURES['exponential-distribution-empty-window']();
  assert.ok(numberDataOf(empty, 'at').every((time) => time > numberDataOf(empty, 'window')[0]), 'no event is in the window');
});
