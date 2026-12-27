// The Distribution of a function of a random variable topic page
// (src/pages/courses/further-statistics/functions-of-random-variables.html): every answer key, wrong-answer value, faded
// blank and printed number is recomputed here from the distribution and the function in the question (not read back from
// the page). Every G is built as F(h^(-1)(y)) or 1 - F(h^(-1)(y)) and checked against the probability by bisection on F;
// every density of Y is G' by a numerical derivative and is checked to be never negative and to integrate to 1 over the
// new range; every median is found by bisection. The algebraic keys (in y, and the functions in x) are run through the
// page's own answer checker, which must accept the listed forms and refuse the slips, and each key is evaluated as a
// formula and compared with the recomputed function (docs/further-statistics-plan.md, section 5.6).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, areaOfSide, gapOfSide, AREA_LEVEL, GAP_LEVEL, sideDensity, sideCumulative, areaCumulative, areaDensity } from '../src/book/fstats/figures/functions-of-random-variables.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/functions-of-random-variables.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/functions-of-random-variables.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'functions-of-random-variables.html'), 'utf8');

// ---- independent tools ------------------------------------------------------------------------------------------
/** Simpson's rule with 2000 strips. */
const simpson = (f, a, b, strips = 2000) => {
  const h = (b - a) / strips;
  let total = f(a) + f(b);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * f(a + i * h);
  return (total * h) / 3;
};
/** The derivative of G at y, by a central difference. */
const derivative = (G, y, step = 1e-6) => (G(y + step) - G(y - step)) / (2 * step);
/** The value in [from, to] where an increasing function reaches the target, by bisection: no algebra. */
const solve = (F, target, from, to) => {
  let low = from;
  let high = to;
  for (let i = 0; i < 200; i += 1) { const mid = (low + high) / 2; if (F(mid) < target) low = mid; else high = mid; }
  return (low + high) / 2;
};
/** A cumulative function of X on [from, to] given as a formula there, 0 below and 1 above. */
const cumulative = (formula, from, to) => (x) => (x <= from ? 0 : x >= to ? 1 : formula(x));
/**
 * G(y) = P(h(X) <= y), worked from the definition and not from the page's algebra: the set of x in [from, to] with
 * h(x) <= y is found by bisection on the monotone h, and F gives its probability.
 */
const throughF = (F, h, from, to) => (y) => {
  const increasing = h(to) > h(from);
  if (increasing) { if (y <= h(from)) return 0; if (y >= h(to)) return 1; return F(solve(h, y, from, to)); }
  if (y <= h(to)) return 0;
  if (y >= h(from)) return 1;
  return 1 - F(solve((x) => -h(x), -y, from, to));
};
/** A density of X on [from, to] and its cumulative function agree: F is 0 then 1, never decreases, and is the integral of f. */
const assertDistribution = (name, F, from, to) => {
  assert.ok(Math.abs(F(from)) < 1e-12 && Math.abs(F(to) - 1) < 1e-12, `${name}: F runs from 0 to 1`);
  for (let i = 1; i < 50; i += 1) {
    const x = from + ((to - from) * i) / 50;
    assert.ok(derivative(F, x) >= -1e-9, `${name}: the density is negative at ${x}`);
  }
  assert.ok(Math.abs(simpson((x) => derivative(F, x), from + 1e-4, to - 1e-4) - 1) < 1e-3, `${name}: the density of X integrates to 1`);
};
/** A density of Y on its new range [from, to]: never negative, integrates to 1, and is G' at sample points. */
const assertDensityOfY = (name, g, G, from, to) => {
  assert.ok(Math.abs(simpson(g, from, to) - 1) < 1e-9, `${name}: the density of Y integrates to 1 over ${from} to ${to}`);
  for (let i = 1; i < 20; i += 1) {
    const y = from + ((to - from) * i) / 20;
    assert.ok(g(y) >= 0, `${name}: g is negative at ${y}`);
    assert.ok(Math.abs(g(y) - derivative(G, y)) < 1e-5, `${name}: g is not G' at ${y}`);
  }
};
/** A typed algebraic answer, read as a formula of one letter: implicit products made explicit, ^ as a power. */
const formula = (text, letter) => {
  const js = text.replace(/\s+/g, '').replace(/(^|\()-/g, '$1-1*').replace(/sqrt/g, 'S').replace(/cbrt/g, 'C')
    .replace(/(\d)([a-zSC(])/g, '$1*$2').replace(/\)([\da-zSC(])/g, ')*$1').replace(new RegExp(`${letter}\\(`, 'g'), `${letter}*(`)
    .replace(/\^/g, '**').replace(/S/g, 'Math.sqrt').replace(/C/g, 'Math.cbrt');
  return new Function(letter, `return ${js};`);
};
const exact = (value) => String(Number(value.toFixed(9)));
/** A value found by a numerical derivative, good to about 1e-8: compared at 6 decimal places. */
const approx = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const dp4 = (value) => value.toFixed(4);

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
    ladder: /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '',
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

// ---- the distributions and functions on the page --------------------------------------------------------------------
const badge = cumulative((x) => (x * x - 4) / 12, 2, 4);
const uniform26 = cumulative((x) => (x - 2) / 6, 2, 8);
const uniform16 = cumulative((x) => x / 16, 0, 16);
const uniform15 = cumulative((x) => (x - 1) / 4, 1, 5);
const reciprocal = cumulative((x) => (x * x - 1) / 3, 1, 2);
const uniform5 = cumulative((x) => x / 5, 0, 5);
const twelve = cumulative((x) => x / 12, 0, 12);
const cube8 = cumulative((x) => x ** 3 / 8, 0, 2);
const square225 = cumulative((x) => (x * x) / 225, 0, 15);
const twenty = cumulative((x) => (x * x + x) / 20, 0, 4);
const cube216 = cumulative((x) => x ** 3 / 216, 0, 6);
const quarter = cumulative((x) => x / 4, 0, 4);
const twelfth = cumulative((x) => (x * x + x) / 12, 0, 3);
const thousand = cumulative((x) => x ** 3 / 1000, 0, 10);
const sixth = cumulative((x) => x / 6, 0, 6);
const eighth = cumulative((x) => (x * x - 1) / 8, 1, 3);
const uniform8 = cumulative((x) => x / 8, 0, 8);
const uniform25 = cumulative((x) => x / 25, 0, 25);
const quartic256 = cumulative((x) => x ** 4 / 256, 0, 4);
const unit = cumulative((x) => x, 0, 1);
const cube343 = cumulative((x) => x ** 3 / 343, 0, 7);
const uniform13 = cumulative((x) => (x - 1) / 2, 1, 3);
const squareUnit = cumulative((x) => x * x, 0, 1);
const square169 = cumulative((x) => (x * x) / 169, 0, 13);
const speed = cumulative((x) => (x * x) / 400, 0, 20);
const rod = cumulative((x) => (x * x + 2 * x) / 24, 0, 4);
const runner = cumulative((x) => (x - 4) / 2, 4, 6);

const DISTRIBUTIONS = { badge: [badge, 2, 4], uniform26: [uniform26, 2, 8], uniform16: [uniform16, 0, 16], uniform15: [uniform15, 1, 5], reciprocal: [reciprocal, 1, 2], uniform5: [uniform5, 0, 5], twelve: [twelve, 0, 12], cube8: [cube8, 0, 2], square225: [square225, 0, 15], twenty: [twenty, 0, 4], cube216: [cube216, 0, 6], quarter: [quarter, 0, 4], twelfth: [twelfth, 0, 3], thousand: [thousand, 0, 10], sixth: [sixth, 0, 6], eighth: [eighth, 1, 3], uniform8: [uniform8, 0, 8], uniform25: [uniform25, 0, 25], quartic256: [quartic256, 0, 4], unit: [unit, 0, 1], cube343: [cube343, 0, 7], uniform13: [uniform13, 1, 3], squareUnit: [squareUnit, 0, 1], square169: [square169, 0, 13], speed: [speed, 0, 20], rod: [rod, 0, 4], runner: [runner, 4, 6] };

// Each Y = h(X): its G from the definition, and its new range.
const transformed = {
  badgeArea: { G: throughF(badge, (x) => x * x, 2, 4), range: [4, 16] },
  badgePerimeter: { G: throughF(badge, (x) => 4 * x, 2, 4), range: [8, 16] },
  badgeOffset: { G: throughF(badge, (x) => (x - 2) ** 2, 2, 4), range: [0, 4] },
  badgeGap: { G: throughF(badge, (x) => 5 - x, 2, 4), range: [1, 3] },
  triple: { G: throughF(uniform26, (x) => 3 * x, 2, 8), range: [6, 24] },
  root16: { G: throughF(uniform16, Math.sqrt, 0, 16), range: [0, 4] },
  square15: { G: throughF(uniform15, (x) => x * x, 1, 5), range: [1, 25] },
  reciprocal: { G: throughF(reciprocal, (x) => 1 / x, 1, 2), range: [0.5, 1] },
  card10: { G: throughF(uniform5, (x) => 10 - 2 * x, 0, 5), range: [0, 10] },
  plusFive: { G: throughF(cube8, (x) => x + 5, 0, 2), range: [5, 7] },
  squared225: { G: throughF(square225, (x) => x * x, 0, 15), range: [0, 225] },
  linear20: { G: throughF(twenty, (x) => 5 * x + 1, 0, 4), range: [1, 21] },
  half216: { G: throughF(cube216, (x) => x / 2, 0, 6), range: [0, 3] },
  root4: { G: throughF(quarter, Math.sqrt, 0, 4), range: [0, 2] },
  double12: { G: throughF(twelfth, (x) => 2 * x, 0, 3), range: [0, 6] },
  gap1000: { G: throughF(thousand, (x) => 10 - x, 0, 10), range: [0, 10] },
  gap6: { G: throughF(sixth, (x) => 6 - x, 0, 6), range: [0, 6] },
  twelveOver: { G: throughF(eighth, (x) => 12 / x, 1, 3), range: [4, 12] },
  cubeRoot8: { G: throughF(uniform8, Math.cbrt, 0, 8), range: [0, 2] },
  root25: { G: throughF(uniform25, Math.sqrt, 0, 25), range: [0, 5] },
  gap256: { G: throughF(quartic256, (x) => 4 - x, 0, 4), range: [0, 4] },
  plusOne: { G: throughF(cube343, (x) => x + 1, 0, 7), range: [1, 8] },
  square13: { G: throughF(uniform13, (x) => x * x, 1, 3), range: [1, 9] },
  oneMinus: { G: throughF(squareUnit, (x) => 1 - x, 0, 1), range: [0, 1] },
  plusTwo: { G: throughF(square169, (x) => x + 2, 0, 13), range: [2, 15] },
  energy: { G: throughF(speed, (x) => (x * x) / 2, 0, 20), range: [0, 200] },
  strip: { G: throughF(rod, (x) => 8 - 2 * x, 0, 4), range: [0, 8] },
  pace: { G: throughF(runner, (x) => 60 / x, 4, 6), range: [10, 15] },
};
// Flip it: Y = h(X) with X uniform on 0 to 1 and h the inverse of G, built by bisection on G.
const flips = {
  triangle: { G: (y) => (y * y) / 4, range: [0, 2] },
  cubed: { G: (y) => y ** 3, range: [0, 1] },
  rectangle: { G: (y) => (y - 1) / 5, range: [1, 6] },
  fortyNine: { G: (y) => (y * y) / 49, range: [0, 7] },
  sixtyFour: { G: (y) => y ** 3 / 64, range: [0, 4] },
  thirtyTwo: { G: (y) => simpson((s) => s / 32, 0, y), range: [0, 8] },
  computer: { G: (y) => simpson((s) => (2 * s) / 81, 0, y), range: [0, 9] },
};
const inverseOf = ({ G, range }) => (x) => solve(G, x, ...range);
const median = (G, [from, to]) => solve(G, 0.5, from, to);

const CASES = [
  // warm-up
  { q: '{m:h(x)=2x-5}', keys: [String(solve((x) => 2 * x - 5, 7, 0, 20).toFixed(9) * 1)], wrongs: [String(2 * 7 - 5)] },
  { q: 'frac(x, 12)} for {m:x} from 0 to 12', keys: [exact(1 - twelve(9)), '1/4'], wrongs: [exact(twelve(9)), '3/4'] },
  { q: '(7-y)^3', keys: [approx(derivative((y) => (7 - y) ** 3, 4))], wrongs: [approx(-derivative((y) => (7 - y) ** 3, 4))] },
  // lesson 1
  { q: 'Y=X+5', keys: [exact(5 + 2)], wrongs: ['2'] },
  { q: 'frac(x^2, 225)', keys: [exact(1 - transformed.squared225.G(81)), '16/25'], wrongs: [exact(transformed.squared225.G(81)), '9/25'] },
  { q: 'frac(x^2+x, 20)', keys: [exact(transformed.linear20.G(11)), '3/10'], wrongs: [exact((11 * 11 + 11) / 20), '33/5'] },
  // lesson 2
  { q: 'frac(x^3, 216)', keys: ['y^3/27', '(1/27)y^3', '(y/3)^3'], wrongs: ['y^3/1728'], algebra: { G: transformed.half216.G, of: 'G', range: [0, 3], slip: (y) => cube216(y / 2) } },
  { q: 'Find {m:P(Y<=1.4)}', keys: [exact(transformed.root4.G(1.4))], wrongs: [exact(quarter(1.4))] },
  { q: 'frac(x^2+x, 12)', keys: ['(y^2+2y)/48', 'y^2/48+y/24', 'y(y+2)/48', '(1/48)(y^2+2y)'], wrongs: ['(4y^2+2y)/12', '(y^2+y)/12'], algebra: { G: transformed.double12.G, of: 'G', range: [0, 6], slip: (y) => ((2 * y) ** 2 + 2 * y) / 12 } },
  // lesson 3
  { q: 'frac(x^3, 1000)', keys: [exact(transformed.gap1000.G(3))], wrongs: [exact(thousand(7)), exact(thousand(3))] },
  { q: 'frac(x, 6)} for {m:x} from 0 to 6, and {m:Y=6-X}', keys: ['y/6', '(1/6)y'], wrongs: ['(6-y)/6'], algebra: { G: transformed.gap6.G, of: 'G', range: [0, 6], slip: (y) => sixth(6 - y) } },
  { q: 'frac(x^2-1, 8)', keys: [exact(transformed.twelveOver.G(8)), '27/32'], wrongs: [exact(eighth(1.5)), '5/32'] },
  // lesson 4
  { q: 'X^(frac(1, 3))', keys: ['3y^2/8', '(3/8)y^2', '0.375y^2'], wrongs: ['y^3/8'], algebra: { G: transformed.cubeRoot8.G, of: 'g', range: [0, 2], slip: transformed.cubeRoot8.G } },
  { q: 'frac(x, 25)', keys: [approx(derivative(transformed.root25.G, 4)), '8/25'], wrongs: [exact(transformed.root25.G(4)), '16/25'] },
  { q: 'frac(x^4, 256)', keys: ['(4-y)^3/64'], wrongs: ['-(4-y)^3/64', '(y-4)^3/64'], algebra: { G: transformed.gap256.G, of: 'g', range: [0, 4], slip: (y) => -derivative(transformed.gap256.G, y) } },
  // flip it
  { q: 'frac(y^2, 49)', keys: [exact(inverseOf(flips.fortyNine)(0.36))], wrongs: [exact(inverseOf(flips.fortyNine)(0.36) ** 2)] },
  { q: 'frac(y^3, 64)', keys: ['4x^(1/3)', '4*x^(1/3)', '4cbrt(x)', '(64x)^(1/3)', 'cbrt(64x)'], wrongs: ['x^3/64'], algebra: { h: inverseOf(flips.sixtyFour), slip: (x) => flips.sixtyFour.G(x) } },
  { q: 'frac(y, 32)', keys: [exact(inverseOf(flips.thirtyTwo)(0.49))], wrongs: [exact(Math.sqrt(0.49))] },
  // mixed review
  { q: 'frac(x^3, 343)', keys: [exact(transformed.plusOne.G(4.5)), '1/8'], wrongs: roundedWrongForms(cube343(4.5)) },
  { q: 'frac(x-1, 2)} for {m:x} from 1 to 3', keys: ['1/(4sqrt(y))', '1/(4*sqrt(y))', '0.25y^(-1/2)', '0.25/sqrt(y)', '1/(4y^(1/2))'], wrongs: ['(sqrt(y)-1)/2'], algebra: { G: transformed.square13.G, of: 'g', range: [1, 9], slip: transformed.square13.G } },
  { q: '{m:F(x)=x^2} for {m:x} from 0 to 1, and {m:Y=1-X}', keys: [exact(transformed.oneMinus.G(0.3))], wrongs: [exact(squareUnit(0.7)), exact(squareUnit(0.3))] },
  { q: 'frac(x^2, 169)', keys: [sf(median(transformed.plusTwo.G, [2, 15]), 3)], wrongs: [exact((2 + 15) / 2), ...roundedWrongForms(median(square169, [0, 13]))], figures: 3, value: median(transformed.plusTwo.G, [2, 15]) },
  // exam style
  { q: 'more than 30 joules', keys: [exact(1 - transformed.energy.G(30)), '17/20'], wrongs: [exact(transformed.energy.G(30)), '3/20'] },
  { q: 'such as <span class="typed">(9-y)/40', keys: ['(10-y)/48', '5/24-y/48'], wrongs: ['(y-10)/48'], algebra: { G: transformed.strip.G, of: 'g', range: [0, 8], slip: (y) => -derivative(transformed.strip.G, y) } },
  { q: 'at most 12.5 km', keys: [exact(transformed.pace.G(12.5)), '3/5'], wrongs: [exact(runner(4.8)), '2/5'] },
  { q: 'such as <span class="typed">20/y^2', keys: ['30/y^2', '30y^(-2)', '30/(y^2)'], wrongs: ['3-30/y'], algebra: { G: transformed.pace.G, of: 'g', range: [10, 15], slip: transformed.pace.G } },
  { q: 'Find {m:h(x)}', keys: ['9sqrt(x)', '9*sqrt(x)', '9x^(1/2)', '9x^0.5', 'sqrt(81x)'], wrongs: ['x^2/81'], algebra: { h: inverseOf(flips.computer), slip: (x) => (x * x) / 81 } },
  { q: 'Find the median of {m:Y}, to 3 significant figures. Type the answer', keys: [sf(median(flips.computer.G, [0, 9]), 3)], wrongs: [exact(9 / 2)], figures: 3, value: median(flips.computer.G, [0, 9]) },
];

const questionsFor = (testCase) => typed.filter((q) => q.text.includes(testCase.q));
// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) assert.equal(questionsFor(testCase).length, 1, `"${testCase.q.slice(0, 60)}" should match exactly one typed question`);
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q.slice(0, 70)}`, () => {
    const question = questionsFor(testCase)[0];
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    if (testCase.figures) {
      const scale = 10 ** (testCase.figures - 1 - Math.floor(Math.log10(Math.abs(testCase.value))));
      assert.ok(Math.abs(((testCase.value * scale) % 1) - 0.5) > 0.001, `${testCase.value} is within 0.001 of a rounding boundary`);
      assert.doesNotMatch(testCase.keys[0], /\.\d*0$/, 'a 3 significant figure key has no trailing zero');
    }
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    if (!testCase.algebra) assert.ok(question.solution.includes(question.keys[0].replace('-', '')), 'the solution gives the key');
  });
}

test('every algebraic key, read as a formula, is the recomputed G, g or h, and every listed slip is what the slip gives', () => {
  for (const testCase of CASES.filter((c) => c.algebra)) {
    const { G, of, range, h, slip } = testCase.algebra;
    const letter = h ? 'x' : 'y';
    const truth = h ?? (of === 'G' ? G : (y) => derivative(G, y));
    const [from, to] = h ? [0.05, 0.95] : range;
    for (let i = 1; i < 10; i += 1) {
      const point = from + ((to - from) * i) / 10;
      for (const key of testCase.keys) assert.ok(Math.abs(formula(key, letter)(point) - truth(point)) < 1e-5, `${key} at ${point}`);
      assert.ok(Math.abs(formula(testCase.wrongs[0], letter)(point) - slip(point)) < 1e-5, `${testCase.wrongs[0]} is the slip at ${point}`);
    }
  }
});

test('every distribution of X on the page runs from 0 to 1 and has a density that is never negative and integrates to 1', () => {
  for (const [name, [F, from, to]] of Object.entries(DISTRIBUTIONS)) assertDistribution(name, F, from, to);
});

test('every derived density of Y integrates to 1 over its new range, and is the derivative of its G', () => {
  const densities = {
    badgeArea: () => 1 / 12, root16: (y) => y / 8, reciprocal: (y) => 2 / (3 * y ** 3), badgeGap: (y) => (5 - y) / 6,
    cubeRoot8: (y) => (3 * y * y) / 8, root25: (y) => (2 * y) / 25, gap256: (y) => (4 - y) ** 3 / 64, square13: (y) => 1 / (4 * Math.sqrt(y)),
    strip: (y) => (10 - y) / 48, pace: (y) => 30 / (y * y),
  };
  for (const [name, g] of Object.entries(densities)) assertDensityOfY(name, g, transformed[name].G, ...transformed[name].range);
  for (const [name, { G, range }] of Object.entries(flips)) assertDensityOfY(name, (y) => derivative(G, y), G, ...range);
  // every G runs from 0 at the start of the new range to 1 at its end
  for (const [name, { G, range }] of Object.entries(transformed)) {
    assert.ok(Math.abs(G(range[0])) < 1e-9 && Math.abs(G(range[1]) - 1) < 1e-9, `${name}: G runs from 0 to 1 over ${range}`);
  }
  // the flip: Y = h(X) with X uniform on 0 to 1 has the G it was built from
  for (const [name, flip] of Object.entries(flips)) {
    const h = inverseOf(flip);
    const G = throughF(unit, h, 1e-9, 1 - 1e-9);
    for (const y of [0.3, 0.5, 0.8].map((p) => flip.range[0] + p * (flip.range[1] - flip.range[0]))) assert.ok(Math.abs(G(y) - flip.G(y)) < 1e-6, `${name} at ${y}`);
  }
});

test('the algebraic keys: the checker accepts the equivalent forms and refuses the slips', () => {
  const keysOf = (text) => typed.find((q) => q.text.includes(text)).keys;
  const cubic = keysOf('frac(x^3, 216)');
  for (const form of ['y^3/27', '(1/27)y^3', '(y/3)^3', '8y^3/216', 'G(y)=y^3/27', 'y^3 / 27']) assert.ok(matches(form, cubic, 'value'), form);
  for (const slip of ['y^3/1728', 'y^3/9', 'y^3', 'y^2/27', 'y^3/216']) assert.ok(!matches(slip, cubic, 'value'), slip);
  const gap = keysOf('frac(x^4, 256)');
  for (const form of ['(4-y)^3/64', '(64-48y+12y^2-y^3)/64', 'g(y)=(4-y)^3/64']) assert.ok(matches(form, gap, 'value'), form);
  for (const slip of ['-(4-y)^3/64', '(y-4)^3/64', '(4-y)^4/256', '(4-y)^3/256']) assert.ok(!matches(slip, gap, 'value'), slip);
  const inverse = keysOf('frac(y^3, 64)');
  for (const form of ['4x^(1/3)', '4*cbrt(x)', 'h(x)=4x^(1/3)']) assert.ok(matches(form, inverse, 'value'), form);
  for (const slip of ['x^3/64', 'x^(1/3)', '64x^(1/3)', '4x^3']) assert.ok(!matches(slip, inverse, 'value'), slip);
  // the typed samples have the right form but not the right value
  for (const q of typed.filter((x) => /<span class="typed">/.test(x.text))) {
    const sample = /<span class="typed">([\s\S]*?)<\/span>/.exec(q.text)[1];
    assert.ok(!matches(sample, q.keys, q.mode), `the sample ${sample} is not an answer`);
  }
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(blanks, [
    [exact(3 * 8), exact(transformed.triple.G(15))],
    [exact(5 ** 2), exact(transformed.square15.G(16))],
    [exact(10 - 2 * 0), exact(transformed.card10.G(4))],
    [exact(12 / 2), approx(derivative(transformed.badgeGap.G, 2))],
    [exact(flips.rectangle.G(6)), exact(inverseOf(flips.rectangle)(0.2))],
  ]);
});

test('the numbers printed in the lessons, worked examples and solutions are the recomputed ones', () => {
  const { badgeArea, badgePerimeter, badgeOffset, badgeGap, reciprocal: oneOver } = transformed;
  assert.ok(Math.abs(badgeArea.G(10) - 0.5) < 1e-9 && Math.abs(badgePerimeter.G(14) - 0.6875) < 1e-9 && Math.abs(badgeOffset.G(1) - 5 / 12) < 1e-9);
  assert.ok(Math.abs(badgeGap.G(2) - 7 / 12) < 1e-9);
  for (const y of [9, 12, 15]) assert.ok(Math.abs(badgePerimeter.G(y) - (y * y - 64) / 192) < 1e-9);
  for (const y of [1.5, 2, 2.5]) assert.ok(Math.abs(badgeGap.G(y) - (16 - (5 - y) ** 2) / 12) < 1e-9);
  for (const y of [0.6, 0.75, 0.9]) assert.ok(Math.abs(oneOver.G(y) - (4 - 1 / (y * y)) / 3) < 1e-9);
  for (const y of [1, 2, 3]) assert.ok(Math.abs(transformed.root16.G(y) - (y * y) / 16) < 1e-9);
  for (const y of [2, 3, 5]) assert.ok(Math.abs(transformed.strip.G(y) - (1 - ((8 - y) * (12 - y)) / 96)) < 1e-9 && Math.abs(transformed.energy.G(y * 20) - (y * 20) / 200) < 1e-9);
  for (const y of [11, 12, 14]) assert.ok(Math.abs(transformed.pace.G(y) - (3 - 30 / y)) < 1e-9);
  const printed = [
    `{m:P(Y<=10)=P(X<=sqrt(10))=F(sqrt(10))=frac(10-4, 12)=${exact(badgeArea.G(10))}}`,
    `{m:P(X>3.5)=1-F(3.5)=1-frac(12.25-4, 12)=1-0.6875=${exact(1 - badge(3.5))}}`,
    `{m:P(X<=3)=F(3)=frac(9-4, 12)=frac(5, 12)}`,
    `{m:G(y)=F(frac(y, 4))=frac(frac(y^2, 16)-4, 12)=frac(y^2-64, 192)}`,
    `{m:P(Y<=2)=P(X>=3)=1-F(3)=1-frac(5, 12)=frac(7, 12)}`,
    `{m:G(y)=frac(4-y^(-2), 3)}`, `{m:g(y)=frac(2, 3y^3)}`, `=frac(1, 3)(-1+4)=1}`,
    `{m:g(y)=frac(1, 12)}`, `{m:g(y)=G'(y)=frac(2y, 16)=frac(y, 8)}`,
    `{m:frac(1, 2)y*frac(y, 2)=frac(y^2, 4)}`, `{m:h(x)=2sqrt(x)}`, `{m:h(x)=x^(frac(1, 3))}`, `{m:h(x)=5x+1}`,
    // solutions
    `{m:F(9)=frac(9, 12)=0.75}`, `{m:-3*9=-27}`, `{m:F(9)=frac(81, 225)=0.36}`, `{m:P(Y<=11)=F(2)=frac(4+2, 20)=${exact(twenty(2))}}`,
    `{m:G(y)=P(X<=2y)=F(2y)=frac(8y^3, 216)=frac(y^3, 27)}`, `{m:P(Y<=1.4)=F(1.96)=frac(1.96, 4)=${exact(quarter(1.96))}}`,
    `{m:P(Y<=3)=1-F(7)=1-0.343=${exact(1 - thousand(7))}}`, `{m:F(1.5)=frac(2.25-1, 8)=frac(5, 32)}`,
    `{m:g(4)=frac(8, 25)=${exact((2 * 4) / 25)}}`, `{m:y^2=17.64}`, `{m:h(0.49)=8*0.7=${exact(8 * 0.7)}}`,
    `{m:P(Y<=4.5)=F(3.5)=frac(42.875, 343)=${exact(cube343(3.5))}}`, `{m:P(Y<=0.3)=1-F(0.7)=1-0.49=${exact(1 - squareUnit(0.7))}}`,
    `{m:(y-2)^2=84.5}, so {m:y-2=${dp4(Math.sqrt(84.5))}} and {m:y=${dp4(2 + Math.sqrt(84.5))}}`,
    `{m:P(Y>30)=1-G(30)=1-0.15=${exact(1 - transformed.energy.G(30))}}`, `{m:g(y)=-frac(-20+2y, 96)=frac(10-y, 48)}`, `the probability is {m:1-F(4.8)=1-0.4=0.6}`,
    `{m:G(y)=1-F(frac(60, y))=1-frac(frac(60, y)-4, 2)=3-frac(30, y)}`, `{m:y^2=40.5}, so {m:y=${dp4(Math.sqrt(40.5))}}`,
  ];
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'the page should print each of these');
  // the show-that in question 2: x^2 + 2x at x = (8 - y)/2 is (8 - y)(12 - y)/4
  for (const y of [0, 3, 8]) { const x = (8 - y) / 2; assert.ok(Math.abs(x * x + 2 * x - ((8 - y) * (12 - y)) / 4) < 1e-12); }
});

test('no answer is printed in a Key idea above its question', () => {
  for (const q of typed) {
    const before = page.slice(0, page.indexOf(q.block));
    const keyIdeas = [...before.matchAll(/<div class="key">([\s\S]*?)<\/div>/g)].map((m) => m[1]).join(' ');
    for (const key of q.keys) {
      if (/[xy]/.test(key) || (Math.abs(Number(key)) < 2 && !key.includes('.'))) continue;
      assert.doesNotMatch(keyIdeas, new RegExp(`(?<![\\d.])${key.replace(/[.^/()]/g, '\\$&')}(?![\\d])`), `${key} is printed in a Key idea above "${q.text.slice(0, 50)}"`);
    }
  }
});

test('no typed key is printed earlier as the result of a worked or faded example, and no algebraic key is a function printed earlier', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/details>|<div class="worked">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0] }));
  for (const q of typed) {
    const earlier = workedBlocks.filter((b) => b.at < page.indexOf(q.block)).map((b) => b.text).join(' ');
    const key = q.keys[0];
    if (/[xy]/.test(key)) {
      assert.ok(!q.keys.some((form) => earlier.includes(`=${form}}`)), `${key} is a function printed earlier`);
      continue;
    }
    const results = [...earlier.matchAll(/=(-?[\d.]+)\}/g), ...earlier.matchAll(/data-answers="([^"]*)"/g)].map((m) => m[1]);
    if (key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 2) assert.ok(!results.includes(key), `${key} is an earlier example's result, above "${q.text.slice(0, 50)}"`);
  }
});

test('no typed question shares three or more numbers with an earlier worked example\'s set-up', () => {
  const numbersOver1 = (html) => new Set((html.replace(/<[^>]+>/g, ' ').replace(/\^\d/g, '').match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 1));
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 12);
  for (const q of typed) {
    const at = page.indexOf(q.block);
    const qNumbers = numbersOver1(q.text);
    for (const block of workedBlocks.filter((b) => b.at < at)) {
      const common = [...qNumbers].filter((n) => numbersOver1(block.setup).has(n));
      assert.ok(common.length < 3, `"${q.text.slice(0, 60)}" shares ${common.join(', ')} with an earlier worked example`);
    }
  }
});

test('no ladder prints an evaluated number or expression: every number in it is in its own question, and it says what to do', () => {
  const numbersOf = (html) => (html.replace(/<[^>]+>/g, ' ').match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  assert.equal(questions.filter((q) => !isInPushIt(page, q.block)).length, 39); // the rule below is for the "Push it!" questions too
  for (const q of questions) {
    assert.doesNotMatch(q.ladder, /\]_/, q.text.slice(0, 50));
    const allowed = new Set([...numbersOf(q.text), 0, 0.5, 1, 2, 3]);
    for (const n of numbersOf(q.ladder)) assert.ok(allowed.has(n), `the ladder of "${q.text.slice(0, 50)}" prints ${n}`);
    for (const key of q.keys ?? []) assert.ok(!q.ladder.includes(key), `the ladder of "${q.text.slice(0, 50)}" prints its answer`);
  }
});

test('every exam part has one mark-scheme line per mark, and the marks add up to the four question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 8);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [5, 5, 4, 4]);
  const partTotals = page.split(/<h3>Question \d/).slice(1).map((section) => [...section.matchAll(/data-marks="(\d+)"/g)].reduce((sum, m) => sum + Number(m[1]), 0));
  assert.deepEqual(partTotals, headings);
});

test('the board line follows the syllabus: OCR A only, in the page, every lesson and the facts', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^OCR A only \(section 5\.03g\)/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|Edexcel|MEI/);
  assert.match(page, /This page is for OCR A only\. AQA, Edexcel and OCR MEI do not list it, so students of those boards can skip it\./);
  const lessonLines = [...page.matchAll(/<h2>\d\. [^<]*<\/h2>\s*<p class="muted">This lesson is for OCR A\. The other boards do not list it, so their students can skip it\.<\/p>/g)];
  assert.equal(lessonLines.length, 4, 'one board line at the top of each of the four lessons');
  assert.match(page, /<h2>Flip it[^<]*<\/h2>\s*<p class="muted">This section is for OCR A\./);
  assert.match(page, /All the questions are for OCR A\./);
});

test('the roadmap follows the sheet: four lessons in order, each followed by a check set of four to six questions', () => {
  const headings = [...page.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  assert.deepEqual(headings.filter((heading) => /^\d+\./.test(heading)), ['1. A new variable from an old one', '2. The method: go through F', '3. Decreasing functions', '4. From the cumulative function to the density of Y']);
  const sets = page.split(/(?=<h2)/).filter((section) => /^<h2[^>]*>Check your knowledge/.test(section));
  assert.equal(sets.length, 6);
  assert.ok(sets.some((set) => /^<h2[^>]*>Check your knowledge: mixed review/.test(set)));
  for (const set of sets) {
    const count = (set.match(/<div class="q[" ]/g) ?? []).length;
    assert.ok(count >= 4 && count <= 6, `${set.slice(0, 80)} has ${count}`);
  }
});

test('the page links the pages whose ideas it uses, with an "Enough of" box for the A-level need, and no claim about a next page', () => {
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['al:functions', 'cumulative-distribution-functions']);
  for (const href of ['cumulative-distribution-functions.html', 'continuous-random-variables.html', '../a-level/functions.html']) assert.ok(page.includes(`<a href="${href}">`), href);
  assert.match(page, /<div class="key">\s*<p><b>Enough of functions for this page\.<\/b>/);
  const topicsSource = readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'fstats', 'topics.mjs'), 'utf8');
  assert.match(topicsSource, /t\('functions-of-random-variables'[^\n]*\['cumulative-distribution-functions', 'al:functions'\][^\n]*\['ocr'\]\)/);
  assert.doesNotMatch(page, /\bnext (page|topic)\b/i);
});

test('the glossary term is the page word this topic owns, used in teaching text, and no question uses a {term:...}', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
  const numbersOf = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.doesNotMatch(JSON.stringify(entry), /[^\x00-\x7f]/);
    const exampleNumbers = new Set(numbersOf(entry.example).map(Math.abs));
    for (const q of questions) {
      const shared = [...new Set(numbersOf(q.text).map(Math.abs))].filter((n) => exampleNumbers.has(n) && n !== 0 && n !== 1);
      assert.ok(shared.length < 3, `${entry.id} shares ${shared.join(', ')} with: ${q.text.slice(0, 60)}`);
    }
  }
});

test('the figures draw the side and the area of lesson 4 side by side, from the page\'s distribution', () => {
  assert.deepEqual(Object.keys(FIGURES), ['functions-of-random-variables-increasing', 'functions-of-random-variables-decreasing', 'functions-of-random-variables-side', 'functions-of-random-variables-area', 'functions-of-random-variables-backwards']);
  // the two hatched areas are the same probability, seen as a side and as an area
  const hatchedIn = (name) => ['from', 'to'].map((end) => Number(new RegExp(`shaded-region"[^>]*data-${end}="([^"]*)"`).exec(FIGURES[name]())[1]));
  const [sides, areas] = ['functions-of-random-variables-side', 'functions-of-random-variables-area'].map(hatchedIn);
  assert.deepEqual([sides, areas], [[2, 3], [4, 9]]);
  assert.ok(Math.abs(sideCumulative(sides[1]) - 5 / 12) < 1e-12 && Math.abs(areaCumulative(areas[1]) - 5 / 12) < 1e-12);
  for (const name of Object.keys(FIGURES)) {
    assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
    assert.match(FIGURES[name](), /<svg/);
  }
  for (const x of [2.2, 3, 3.9]) { assert.equal(sideDensity(x), x / 6); assert.ok(Math.abs(sideCumulative(x) - badge(x)) < 1e-12); }
  for (const y of [5, 9, 15]) { assert.ok(Math.abs(areaCumulative(y) - transformed.badgeArea.G(y)) < 1e-9); assert.ok(Math.abs(areaDensity(y) - derivative(areaCumulative, y)) < 1e-6); }
  assertDensityOfY('figure area', areaDensity, areaCumulative, 4, 16);
  assert.ok(Math.abs(simpson(sideDensity, 2, 4) - 1) < 1e-12);
});

test('lessons 1 and 3 draw the function, a level read across and down, and the values of X that give at most that level', () => {
  const bandsOf = (svg) => Object.fromEntries([...svg.matchAll(/data-band="([xy])" data-from="([^"]*)" data-to="([^"]*)"/g)].map((m) => [m[1], [Number(m[2]), Number(m[3])]]));
  for (const [name, h, level, lesson, next] of [['increasing', areaOfSide, AREA_LEVEL, '<h2>1. A new variable', '<h2>Check your knowledge: a new variable'], ['decreasing', gapOfSide, GAP_LEVEL, '<h2>3. Decreasing', '<h2>Check your knowledge: decreasing']]) {
    assert.ok(Math.abs(h(level.side) - level.y) < 1e-12, 'the side gives the level');
    const svg = FIGURES[`functions-of-random-variables-${name}`]();
    const { x, y } = bandsOf(svg);
    // a side is in the thick stretch exactly when its Y is at most the level, and every such Y is in the other one
    for (let side = 2.005; side < 4; side += 0.01) {
      const isMarked = side >= x[0] && side <= x[1];
      assert.equal(isMarked, h(side) <= level.y, `${name}: side ${side}`);
      assert.equal(isMarked, h(side) >= y[0] && h(side) <= y[1]);
    }
    const placed = page.indexOf(`{fig:functions-of-random-variables-${name}}`);
    assert.ok(placed > page.indexOf(lesson) && placed < page.indexOf(next), `${name} is in its lesson`);
  }
});

test('the letters keep one meaning each and are all in the letters paragraph, with a number example first', () => {
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(page)[1];
  assert.match(lettersParagraph, /^ For example, a badge with a side of 3 cm has an area of 9 square centimetres/);
  const singleLetters = new Set([...page.matchAll(/\{m:([A-Za-z])\}/g)].map((m) => m[1]));
  assert.deepEqual([...singleLetters].sort(), ['F', 'G', 'X', 'Y', 'f', 'g', 'h', 'x', 'y']);
  for (const letter of singleLetters) assert.ok(lettersParagraph.includes(`{m:${letter}`), `${letter} is in the letters paragraph`);
  // no other letter is used as a constant or a dummy variable
  assert.doesNotMatch(page, /\{m:[a-z]=\}|\bd[st]\}|\{m:(k|n|a|s|c)\b/);
});

test('the course is not called a book, the page is plain ASCII, and the banned words are absent', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i);
  assert.doesNotMatch(page, /\b(just|simply|easy|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\{table-/);
  // the long formulas in the Key ideas are display maths
  assert.equal([...page.matchAll(/\{md:/g)].length, 3);
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /\b(often|commonly|can)\b/);
});

test('lesson 5 reads a function backwards at a value where both ends are exact', () => {
  const svg = FIGURES['functions-of-random-variables-backwards']();
  const [y, probability] = ['reading-x', 'reading-y'].map((name) => numberDataOf(svg, name)[0]);
  assert.ok(isClose(2 * Math.sqrt(probability), y) && isClose((y * y) / 4, probability));
});
