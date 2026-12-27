// Checks for the Further Pure "Taylor series and limits" page (src/pages/courses/further-pure/taylor-series-limits.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - a Taylor coefficient is found by fitting a polynomial through points near a (Chebyshev points, solved by Gaussian
//     elimination written in this file), so no derivative is read from a formula on the page;
//   - a limit is found by evaluating the fraction at points close to the limit point and extrapolating to the point itself
//     (Neville), and a limit at infinity or from the right by evaluating very far out or very close in;
//   - each named slip (a lost 2 factorial, a lost sign, an upside-down fraction, a missing chain-rule factor, a series
//     stopped too early) is written out here as its own number, and must be what the wrong answer in the page says it is.
//     No wrong answer is also a right one, and every message gives the value it produces.
// Every multiple-choice question has exactly one true option and every claim is tested with numbers, no two options are the
// same, the right option is never the only longest one, and every claim in "Spot the mistake" is checked. The worked examples,
// the figure, the show-that questions and the exam-style questions are checked the same way.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, lnCurve, lnDegreeOne, lnDegreeThree, exponentialLessOne, sineThree } from '../src/book/further/figures/taylor-series-limits.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'taylor-series-limits.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<section[ >])/).flatMap((chunk) => {
  const heading = /<h2>([^<]*)<\/h2>/.exec(chunk)?.[1] ?? '';
  return chunk.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
    const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
    return {
      block,
      heading,
      type: read('data-type'),
      mode: read('data-mode') ?? 'value',
      marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
      keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
      // each <li data-if="a;b"> is one slip written in several accepted forms: values holds them all
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]), html: found[2] })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The question text as the tests read it: no tags, the typed example hidden, and the exam-part prefix "(a) [2 marks]" dropped. */
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const findIn = (headingStart, ...fragments) => {
  const hits = QUESTIONS.filter((question) => question.heading.startsWith(headingStart) && fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question in "${headingStart}" contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

const HEADINGS = {
  warmUp: 'Warm-up',
  about: 'Check your knowledge: Taylor series about a point',
  estimating: 'Check your knowledge: estimating',
  limitsWithSeries: 'Check your knowledge: limits from series',
  lHopital: 'Check your knowledge: l&rsquo;H&ocirc;pital&rsquo;s rule',
  powers: 'Check your knowledge: limits with powers',
  proveIt: 'Check your knowledge: prove it',
  flipIt: 'Check your knowledge: flip it',
  spot: 'Spot the mistake',
  mixed: 'Check your knowledge: mixed review',
  exam: 'Exam style',
};

// ---- numerical tools: nothing here uses a formula from the page ----
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
const { sin, cos, tan, exp, log: ln, sqrt, cbrt, PI } = Math;

/** Solves the linear system matrix * unknowns = target (Gaussian elimination with pivoting). */
function solveLinear(matrix, target) {
  const size = target.length;
  const rows = matrix.map((row, index) => [...row, target[index]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    assert.ok(Math.abs(rows[pivot][column]) > 1e-12, 'the equations are independent');
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column] / rows[column][column];
      for (let k = column; k <= size; k += 1) rows[row][k] -= factor * rows[column][k];
    }
  }
  return rows.map((row, index) => row[size] / row[index]);
}

const FIT_RADIUS = 0.2;
const FIT_DEGREE = 14;
const FIT_NODES = Array.from({ length: FIT_DEGREE + 1 }, (_, index) => cos((PI * (2 * index + 1)) / (2 * (FIT_DEGREE + 1))));
const FIT_MATRIX = FIT_NODES.map((node) => Array.from({ length: FIT_DEGREE + 1 }, (__, power) => node ** power));
/** The Taylor coefficients of fn about a, for powers 0 to 5, found by fitting a polynomial through points within 0.2 of a. */
function taylorCoefficients(fn, a) {
  const scaled = solveLinear(FIT_MATRIX, FIT_NODES.map((node) => fn(a + FIT_RADIUS * node)));
  return scaled.slice(0, 6).map((value, power) => value / FIT_RADIUS ** power);
}
/** The coefficient of (x - a)^power in the Taylor series of fn about a. */
const coefficientOf = (fn, a, power) => taylorCoefficients(fn, a)[power];
/** The derivative of the given order of fn at a: the coefficient times the factorial. */
const derivativeOf = (fn, a, order) => coefficientOf(fn, a, order) * factorial(order);
/** The value at x = a + h of the Taylor polynomial of fn about a, using the terms with powers 0 up to lastPower. */
function polynomialValue(fn, a, lastPower, h) {
  const coefficients = taylorCoefficients(fn, a);
  let total = 0;
  for (let power = 0; power <= lastPower; power += 1) total += coefficients[power] * h ** power;
  return total;
}

const LIMIT_STEPS = [0.2, 0.14, 0.098, 0.0686, 0.048, 0.0336, 0.0235];
/** The limit of fn as x tends to a from one side (side is 1 or -1), by evaluating nearby and extrapolating to a (Neville). */
function limitFromSide(fn, a, side) {
  const steps = LIMIT_STEPS.map((step) => side * step);
  const values = steps.map((step) => fn(a + step));
  for (let width = 1; width < values.length; width += 1) {
    for (let at = 0; at < values.length - width; at += 1) values[at] = (steps[at] * values[at + 1] - steps[at + width] * values[at]) / (steps[at] - steps[at + width]);
  }
  return values[0];
}
/** The limit of fn as x tends to a, after checking that both sides agree. */
function limitAt(fn, a) {
  const fromAbove = limitFromSide(fn, a, 1);
  const fromBelow = limitFromSide(fn, a, -1);
  assert.ok(close(fromAbove, fromBelow, 1e-4), `both sides agree (${fromAbove} and ${fromBelow})`);
  return fromAbove;
}
/** The limit as x tends to infinity: fn far out, after checking that two far-out values agree. */
function limitAtInfinity(fn, farPoints) {
  const values = farPoints.map(fn);
  assert.ok(close(values.at(-1), values.at(-2), 1e-4), `the far-out values agree (${values.at(-2)} and ${values.at(-1)})`);
  return values.at(-1);
}
/** The limit as x tends to 0 from above: fn very close in, after checking that two close-in values agree. */
function limitFromAbove(fn, closePoints = [1e-6, 1e-9]) {
  const values = closePoints.map(fn);
  assert.ok(close(values.at(-1), values.at(-2), 1e-4), `the close-in values agree (${values.at(-2)} and ${values.at(-1)})`);
  return values.at(-1);
}
const sameFunction = (first, second) => [0.3, 0.9, 1.7, 2.4].every((x) => close(first(x), second(x), 1e-9));

// ---- the typed answers and the slips ----
const typedValue = (text) => { const fraction = /^(-?\d+)\/(\d+)$/.exec(text); return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(text); };
const placesOf = (text) => (text.split('.')[1] ?? '').length;

const cubeRootSeriesAbout8 = (lastPower, h) => polynomialValue(cbrt, 8, lastPower, h);
const reciprocalOnePlus = (x) => 1 / (1 + x);
const exponentialOfTwoX = (x) => exp(2 * x);

/**
 * One entry per typed question: where it is, the true value, and each slip's typed value with the number the slip really produces.
 * where: [heading, ...fragments of the question text].
 */
const CHECKS = [
  // ---- warm-up ----
  { where: [HEADINGS.warmUp, 'coefficient of {m:x^4} in the Maclaurin series of {m:cos x}'], truth: () => coefficientOf(cos, 0, 4), slips: { '1/4': () => derivativeOf(cos, 0, 4) / 4, '-1/24': () => -coefficientOf(cos, 0, 4) } },
  { where: [HEADINGS.warmUp, "Find {m:f''(2)}"], truth: () => derivativeOf(ln, 2, 2), slips: { '-1/2': () => -1 / 2, '1/4': () => -derivativeOf(ln, 2, 2) } },
  { where: [HEADINGS.warmUp, 'For {m:x} not 0'], truth: () => limitAt((x) => (x * x + 3 * x) / x, 0), slips: { 0: () => 0 * 0 + 3 * 0 } },
  { where: [HEADINGS.warmUp, 'grows without bound. What does'], truth: () => limitAtInfinity((x) => 5 + 3 * exp(-x), [30, 40]), slips: { 8: () => 5 + 3 * exp(-0) } },
  { where: [HEADINGS.warmUp, "{m:f(x)=x^2 ln x}. Find {m:f'(1)}"], truth: () => coefficientOf((x) => x * x * ln(x), 1, 1), slips: { 0: () => 2 * 1 * ln(1) } },
  // ---- lesson 1: a Taylor series about a point ----
  { where: [HEADINGS.about, 'coefficient of {m:(x-1)^2} in the Taylor series of {m:f(x)=x^4}'], truth: () => coefficientOf((x) => x ** 4, 1, 2), slips: { 12: () => derivativeOf((x) => x ** 4, 1, 2), 4: () => coefficientOf((x) => x ** 4, 1, 1) } },
  { where: [HEADINGS.about, 'coefficient of {m:(x-2)} in the Taylor series of {m:f(x)=frac(1, x)}'], truth: () => coefficientOf((x) => 1 / x, 2, 1), slips: { '1/4': () => -coefficientOf((x) => 1 / x, 2, 1), '-1/2': () => -(1 / 2) } },
  { where: [HEADINGS.about, 'coefficient of {m:(x-3)^2} in the Taylor series of {m:f(x)=ln x}'], truth: () => coefficientOf(ln, 3, 2), slips: { '-1/9': () => derivativeOf(ln, 3, 2), '1/18': () => -coefficientOf(ln, 3, 2), '-1/6': () => -(1 / 3) / 2 } },
  {
    where: [HEADINGS.about, 'begins {m:3+frac(x-9, 6)'],
    truth: () => polynomialValue(sqrt, 9, 3, 0.6),
    slips: {
      3.1: () => polynomialValue(sqrt, 9, 1, 0.6),
      3.102: () => coefficientOf(sqrt, 9, 0) + coefficientOf(sqrt, 9, 1) * 0.6 - coefficientOf(sqrt, 9, 2) * 0.6 ** 2 + coefficientOf(sqrt, 9, 3) * 0.6 ** 3,
    },
  },
  { where: [HEADINGS.about, 'coefficient of {m:(x-frac(pi, 2))^2} in the Taylor series of {m:sin x}'], truth: () => coefficientOf(sin, PI / 2, 2), slips: { '1/2': () => -coefficientOf(sin, PI / 2, 2), '-1': () => derivativeOf(sin, PI / 2, 2) } },
  // ---- lesson 2: estimating ----
  { where: [HEADINGS.estimating, 'to estimate {m:ln 0.9}'], truth: () => polynomialValue(ln, 1, 3, -0.1), slips: { '-0.1': () => polynomialValue(ln, 1, 1, -0.1), 0.095: () => polynomialValue(ln, 1, 3, 0.1) } },
  { where: [HEADINGS.estimating, 'to estimate {m:sqrt(4.6)}'], truth: () => polynomialValue(sqrt, 4, 2, 0.6), slips: { 1.844: () => polynomialValue(sqrt, 4, 2, -0.6), 2.15: () => polynomialValue(sqrt, 4, 1, 0.6) } },
  { where: [HEADINGS.estimating, 'Find the size of the first term left out'], truth: () => Math.abs(coefficientOf(ln, 1, 3) * 0.3 ** 3), slips: { 0.027: () => 0.3 ** 3, 0.0135: () => 0.3 ** 3 / 2 } },
  { where: [HEADINGS.estimating, 'to estimate {m:cos 1.6}'], truth: () => polynomialValue(cos, PI / 2, 3, 1.6 - PI / 2), slips: { 0.029: () => -polynomialValue(cos, PI / 2, 3, 1.6 - PI / 2) } },
  { where: [HEADINGS.estimating, 'coefficient of {m:(x-3)^3} in the Taylor series of {m:ln x} about {m:x=3}'], truth: () => coefficientOf(ln, 3, 3), slips: { '1/27': () => (1 / 3) ** 3, '1/3': () => coefficientOf((u) => ln(1 + u), 0, 3) } },
  // ---- lesson 3: limits with series ----
  { where: [HEADINGS.limitsWithSeries, 'frac(1-cos 5x, x^2)}'], truth: () => limitAt((x) => (1 - cos(5 * x)) / (x * x), 0), slips: { 0: () => 1 - cos(0), 25: () => 5 ** 2, '5/2': () => 5 / 2 } },
  { where: [HEADINGS.limitsWithSeries, 'frac(e^(3x)-1-3x, x^2)}'], truth: () => limitAt((x) => (exp(3 * x) - 1 - 3 * x) / (x * x), 0), slips: { 9: () => 3 ** 2, '3/2': () => 3 / 2 } },
  { where: [HEADINGS.limitsWithSeries, 'frac(sin 2x-2x, x^3)}'], truth: () => limitAt((x) => (sin(2 * x) - 2 * x) / x ** 3, 0), slips: { '-1/6': () => coefficientOf(sin, 0, 3), '-8': () => coefficientOf(sin, 0, 3) * factorial(3) * 2 ** 3 } },
  { where: [HEADINGS.limitsWithSeries, 'frac(x-sin x, x-tan x)}'], truth: () => limitAt((x) => (x - sin(x)) / (x - tan(x)), 0), slips: { '1/2': () => -limitAt((x) => (x - sin(x)) / (x - tan(x)), 0), '-2': () => limitAt((x) => (x - tan(x)) / (x - sin(x)), 0) } },
  { where: [HEADINGS.limitsWithSeries, 'frac(sqrt(x)-2, x-4)}'], truth: () => limitAt((x) => (sqrt(x) - 2) / (x - 4), 4), slips: { 0: () => sqrt(4) - 2, '1/8': () => 1 / (2 * 4) } },
  { where: [HEADINGS.limitsWithSeries, 'frac(e^x-cos x-x, x^2)}'], truth: () => limitAt((x) => (exp(x) - cos(x) - x) / (x * x), 0), slips: { 0: () => exp(0) - cos(0) - 0, '1/2': () => coefficientOf(exp, 0, 2) } },
  // ---- lesson 4: l'Hopital ----
  { where: [HEADINGS.lHopital, 'frac(sin 6x, tan 2x)}'], truth: () => limitAt((x) => sin(6 * x) / tan(2 * x), 0), slips: { 6: () => 6 * cos(0) / 1, '1/3': () => limitAt((x) => tan(2 * x) / sin(6 * x), 0) } },
  { where: [HEADINGS.lHopital, 'frac(x^2-4, x^2-x-2)}'], truth: () => limitAt((x) => (x * x - 4) / (x * x - x - 2), 2), slips: { 1: () => (2 * 2) / (2 * 2) } },
  { where: [HEADINGS.lHopital, 'frac(1-cos 4x, x^2)}'], truth: () => limitAt((x) => (1 - cos(4 * x)) / (x * x), 0), slips: { 16: () => (16 * cos(0)) / 1, 2: () => (4 * cos(0)) / 2 } },
  { where: [HEADINGS.lHopital, 'frac(4x^2+3, x^2-5x)}'], truth: () => limitAtInfinity((x) => (4 * x * x + 3) / (x * x - 5 * x), [1e6, 1e9]), slips: { 8: () => limitAtInfinity((x) => (8 * x) / (x - 5), [1e6, 1e9]) } },
  { where: [HEADINGS.lHopital, 'frac(e^x-e^(-x)-2x, x^3)} by'], truth: () => limitAt((x) => (exp(x) - exp(-x) - 2 * x) / x ** 3, 0), slips: { 0: () => exp(0) + exp(-0) - 2, '2/3': () => limitAt((x) => (exp(x) + exp(-x)) / 3, 0) } },
  { where: [HEADINGS.lHopital, 'frac(ln x, x^2+x-2)}'], truth: () => limitAt((x) => ln(x) / (x * x + x - 2), 1), slips: { '1/2': () => (1 / 1) / (2 * 1), 3: () => limitAt((x) => (x * x + x - 2) / ln(x), 1), 0: () => ln(1) } },
  // ---- lesson 5: powers, logarithms and exponentials ----
  { where: [HEADINGS.powers, 'frac(5x^2+3 ln x, x^2+e^(-x))}'], truth: () => limitAtInfinity((x) => (5 * x * x + 3 * ln(x)) / (x * x + exp(-x)), [1e4, 1e8]), slips: { 8: () => 5 + 3 } },
  { where: [HEADINGS.powers, 'frac(2x ln x+3, x ln x+1)}'], truth: () => limitFromAbove((x) => (2 * x * ln(x) + 3) / (x * ln(x) + 1)), slips: { '5/2': () => (2 + 3) / (1 + 1), 2: () => 2 } },
  { where: [HEADINGS.powers, 'frac(3e^x+x^5, e^x-2x)}'], truth: () => limitAtInfinity((x) => (3 * exp(x) + x ** 5) / (exp(x) - 2 * x), [40, 60]), slips: { '-3': () => 3 / (1 - 2) } },
  { where: [HEADINGS.powers, 'Work out {m:x ln x} when'], truth: () => 0.01 * ln(0.01), slips: { 0.046: () => -0.01 * ln(0.01), '-4.605': () => ln(0.01) } },
  { where: [HEADINGS.powers, 'x^(2x)+2)}'], truth: () => limitFromAbove((x) => x ** (2 * x) + 2), slips: { 2: () => 0 + 2 } },
  // ---- flip it ----
  { where: [HEADINGS.flipIt, 'begins {m:4-2(x-1)+5(x-1)^2'], truth: () => derivativeOf((x) => 4 - 2 * (x - 1) + 5 * (x - 1) ** 2, 1, 2), slips: { 5: () => coefficientOf((x) => 4 - 2 * (x - 1) + 5 * (x - 1) ** 2, 1, 2) } },
  {
    where: [HEADINGS.flipIt, "f'''(3)=-12}"],
    // a function with the three given derivatives: 1 + 4(x-3) + c3 (x-3)^3 has f'''(3) = 6 c3, so c3 = -2 gives -12
    truth: () => { const found = coefficientOf((x) => 1 + 4 * (x - 3) - 2 * (x - 3) ** 3, 3, 3); assert.ok(close(derivativeOf((x) => 1 + 4 * (x - 3) - 2 * (x - 3) ** 3, 3, 3), -12, 1e-5)); return found; },
    slips: { '-12': () => -12, '-72': () => -12 * factorial(3) },
  },
  {
    where: [HEADINGS.flipIt, 'is a finite number'],
    truth: () => {
      const m = (ln(1 + 4e-6) - ln(1 - 4e-6)) / 2e-6; // the gradient at 0, by a central difference
      assert.ok(close(m, 4, 1e-4) && close((ln(1 + 4e-4) - 4 * 1e-4) / 1e-4 ** 2, -8, 1e-3), 'with that m the limit is finite');
      for (const other of [1, 3, 5]) assert.ok(Math.abs((ln(1 + 4e-4) - other * 1e-4) / 1e-4 ** 2) > 1000, 'with any other m the fraction grows without bound');
      return m;
    },
    slips: { 1: () => coefficientOf((x) => ln(1 + x), 0, 1) },
  },
  { where: [HEADINGS.flipIt, 'frac(ln(1+2x)-2x, x^2)}'], truth: () => limitAt((x) => (ln(1 + 2 * x) - 2 * x) / (x * x), 0), slips: { '-4': () => -(2 ** 2), '-1/2': () => coefficientOf((x) => ln(1 + x), 0, 2) } },
  // ---- mixed review ----
  { where: [HEADINGS.mixed, 'coefficient of {m:(x-1)^2} in the Taylor series of {m:f(x)=x ln x}'], truth: () => coefficientOf((x) => x * ln(x), 1, 2), slips: { 1: () => derivativeOf((x) => x * ln(x), 1, 2) } },
  { where: [HEADINGS.mixed, 'frac(e^x-1-x-frac(x^2, 2), x^3)}'], truth: () => limitAt((x) => (exp(x) - 1 - x - (x * x) / 2) / x ** 3, 0), slips: { 0: () => coefficientOf(exp, 0, 0) - 1 + 0, '1/3': () => 1 / 3 } },
  { where: [HEADINGS.mixed, 'frac(x cos x-sin x, x^3)}'], truth: () => limitAt((x) => (x * cos(x) - sin(x)) / x ** 3, 0), slips: { '1/3': () => -limitAt((x) => (x * cos(x) - sin(x)) / x ** 3, 0), 0: () => 1 * 0 - 0 } },
  { where: [HEADINGS.mixed, 'frac(5 ln x+2x, 3x+1)}'], truth: () => limitAtInfinity((x) => (5 * ln(x) + 2 * x) / (3 * x + 1), [1e9, 1e12]), slips: { 2: () => limitAtInfinity((x) => (2 * x) / x, [1e9, 1e12]) } },
  { where: [HEADINGS.mixed, 'to estimate {m:e^(1.1)}'], truth: () => 2.71828 * (1 + 0.1 + 0.1 ** 2 / 2), slips: { 2.99: () => 2.71828 * (1 + 0.1) } },
  { where: [HEADINGS.mixed, 'frac(x^3-8, x^2-4)}'], truth: () => limitAt((x) => (x ** 3 - 8) / (x * x - 4), 2), slips: { 6: () => (3 * 2 ** 2) / 2 } },
  { where: [HEADINGS.mixed, 'frac(x^2-1-2 ln x, (x-1)^2)}'], truth: () => limitAt((x) => (x * x - 1 - 2 * ln(x)) / (x - 1) ** 2, 1), slips: { 1: () => limitAt((x) => (x * x - 1 - 2 * (x - 1)) / (x - 1) ** 2, 1) } },
  // ---- exam style ----
  { where: [HEADINGS.exam, "Find {m:f'(8)}"], truth: () => coefficientOf(cbrt, 8, 1), slips: { '1/6': () => (1 / 3) * (1 / 2), '1/3': () => 1 / 3 } },
  { where: [HEADINGS.exam, 'coefficient of {m:(x-8)^2} in the series'], truth: () => coefficientOf(cbrt, 8, 2), slips: { '-1/144': () => derivativeOf(cbrt, 8, 2), '1/288': () => -coefficientOf(cbrt, 8, 2) } },
  { where: [HEADINGS.exam, 'to estimate {m:9.2^(1/3)}'], truth: () => cubeRootSeriesAbout8(2, 1.2), slips: { 2.0954: () => Math.cbrt(9.2), 2.1: () => cubeRootSeriesAbout8(1, 1.2), 2.105: () => cubeRootSeriesAbout8(1, 1.2) - coefficientOf(cbrt, 8, 2) * 1.2 ** 2 } },
  { where: [HEADINGS.exam, 'coefficient of {m:x^3} in the series of {m:e^(2x)}'], truth: () => coefficientOf(exponentialOfTwoX, 0, 3), slips: { 8: () => 2 ** 3, '1/3': () => 2 / factorial(3) } },
  { where: [HEADINGS.exam, 'frac(e^(2x)-1-2x, x^2)}'], truth: () => limitAt((x) => (exp(2 * x) - 1 - 2 * x) / (x * x), 0), slips: { 4: () => 2 ** 2, '1/2': () => coefficientOf(exp, 0, 2) } },
  { where: [HEADINGS.exam, 'frac(e^(2x)-1, sin 4x)}'], truth: () => limitAt((x) => (exp(2 * x) - 1) / sin(4 * x), 0), slips: { 2: () => 4 / 2, '1/4': () => 1 / 4 } },
  { where: [HEADINGS.exam, 'frac(e^x-e^(-x), sin x)}'], truth: () => limitAt((x) => (exp(x) - exp(-x)) / sin(x), 0), slips: { 0: () => exp(0) - exp(-0), 1: () => exp(0) / cos(0) } },
  { where: [HEADINGS.exam, 'frac(1-cos 2x, x sin x)}'], truth: () => limitAt((x) => (1 - cos(2 * x)) / (x * sin(x)), 0), slips: { 1: () => limitAt((x) => sin(2 * x) / (sin(x) + x * cos(x)), 0), 4: () => limitAt((x) => (4 * cos(2 * x)) / cos(x), 0) } },
  { where: [HEADINGS.exam, 'frac(6x+e^(-x), 2x+ln x)}'], truth: () => limitAtInfinity((x) => (6 * x + exp(-x)) / (2 * x + ln(x)), [1e9, 1e12]), slips: { 2: () => 6 / (2 + 1), 6: () => 6 / 1 } },
  { where: [HEADINGS.exam, "Find {m:f'(1)}"], truth: () => coefficientOf(reciprocalOnePlus, 1, 1), slips: { '1/4': () => -coefficientOf(reciprocalOnePlus, 1, 1), '-1/2': () => -1 / (1 + 1) } },
  { where: [HEADINGS.exam, 'coefficient of {m:(x-1)^3} in the series'], truth: () => coefficientOf(reciprocalOnePlus, 1, 3), slips: { '-3/8': () => derivativeOf(reciprocalOnePlus, 1, 3), '1/16': () => -coefficientOf(reciprocalOnePlus, 1, 3) } },
  {
    where: [HEADINGS.exam, 'to estimate {m:f(1.2)}'],
    truth: () => polynomialValue(reciprocalOnePlus, 1, 3, 0.2),
    slips: { 0.455: () => polynomialValue(reciprocalOnePlus, 1, 2, 0.2), 0.4555: () => polynomialValue(reciprocalOnePlus, 1, 2, 0.2) - coefficientOf(reciprocalOnePlus, 1, 3) * 0.2 ** 3 },
  },
];

test('every typed answer is the true value, and every wrong answer is the slip it names', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  const seen = new Set();
  for (const check of CHECKS) {
    const question = findIn(...check.where);
    assert.ok(!seen.has(question), `${check.where.join(' + ')}: matched once only`);
    seen.add(question);
    assert.equal(question.mode, 'value', `${check.where[1]}: a numerical answer`);
    assert.equal(question.keys.length >= 1, true, `${check.where[1]}: has an answer`);
    const truth = check.truth();
    const stated = /(\d+) decimal places/.exec(readableText(question));
    const places = stated ? Number(stated[1]) : Math.max(...question.keys.map(placesOf));
    for (const key of question.keys) {
      if (key.includes('.')) {
        const scaled = truth * 10 ** places;
        assert.ok(close(typedValue(key), roundTo(truth, places), 1e-9), `${check.where[1]}: ${key} is ${truth} rounded to ${places} places`);
        assert.ok(Math.abs(Math.abs(scaled - Math.floor(scaled)) - 0.5) >= 0.1, `${check.where[1]}: ${truth} is at least 0.1 of the last place from a rounding boundary`);
      } else assert.ok(close(typedValue(key), truth, 1e-5), `${check.where[1]}: the key ${key} is the value ${truth}`);
      assert.ok(matches(key, question.keys, question.mode), `${check.where[1]}: the key is accepted`);
    }
    // the page's wrong answers are exactly the slips written here
    const slipKeys = Object.keys(check.slips);
    assert.deepEqual(question.wrongs.map((wrong) => wrong.values[0]).sort(), [...slipKeys].sort(), `${check.where[1]}: the same slips`);
    for (const wrong of question.wrongs) {
      const wrongKey = wrong.values[0];
      const expected = check.slips[wrongKey]();
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${check.where[1]}: ${value} is not also a right answer`);
        const tolerance = 0.5 * 10 ** -Math.max(places, placesOf(value));
        assert.ok(Math.abs(typedValue(value) - expected) <= (value.includes('.') ? tolerance : 1e-5 * (1 + Math.abs(expected))), `${check.where[1]}: the slip ${value} is ${expected}`);
      }
      assert.ok(!close(expected, truth, 1e-6), `${check.where[1]}: the slip ${wrongKey} differs from the truth`);
      assert.ok(wrong.message.length >= 30, `${check.where[1]}: the message for ${wrongKey} says something`);
    }
  }
});

test('typed answers are accepted in their other written forms', () => {
  assert.ok(matches('2/4', ['1/2'], 'value'));
  assert.ok(matches(' 0.5 ', ['1/2'], 'value'));
  assert.ok(matches('-2/36', ['-1/18'], 'value'));
  assert.ok(!matches('1/3', ['1/2'], 'value'));
  assert.ok(matches('4.5', ['9/2'], 'value'));
});

// ---- multiple-choice questions: every claim is tested with numbers ----
const degreeTwoError = (a, x) => Math.abs(polynomialValue(sqrt, a, 2, x - a) - sqrt(x));
const tendsToZero = (fn, farPoints) => Math.abs(fn(farPoints.at(-1))) < 1e-6 && Math.abs(fn(farPoints.at(-1))) < Math.abs(fn(farPoints[0]));
const isZeroOverZero = (numerator, denominator, a) => Math.abs(numerator(a)) < 1e-12 && Math.abs(denominator(a)) < 1e-12;
const growsAsXShrinks = (fn) => fn(1e-4) > 1000 && fn(1e-4) > fn(1e-3) && fn(1e-3) > fn(1e-2);
const ratioOfExpMinusOne = (x) => (exp(x) - 1 - x) / x ** 3;
const logarithmRemainderLimit = () => limitAt((x) => (ln(1 + x) - x + (x * x) / 2) / x ** 3, 0);

const MC_CHECKS = [
  { heading: HEADINGS.about, fragments: ['{m:f(x)=x^2}. Which is its Taylor series'], claims: [(x) => 1 + 2 * (x - 1) + (x - 1) ** 2, (x) => 1 + 2 * x + x ** 2, (x) => 1 + 2 * (x - 1) + 2 * (x - 1) ** 2].map((candidate) => sameFunction(candidate, (x) => x * x)) },
  {
    heading: HEADINGS.about,
    fragments: ['Why does {m:ln x} have a Taylor series'],
    claims: [
      !Number.isFinite(ln(0)) && [1, 2, 3].every((order) => Number.isFinite(derivativeOf(ln, 1, order))),
      [1, 2, 3].every((order) => Math.abs(derivativeOf(ln, 1, order)) < 1e-6),
      false, // "needs fewer derivatives": the series about any point uses the derivatives of every order, so this cannot be true
    ],
  },
  { heading: HEADINGS.estimating, fragments: ['You want to estimate {m:sqrt(26)}'], claims: [25, 16, 36].map((a) => [25, 16, 36].filter((other) => other !== a).every((other) => degreeTwoError(a, 26) < degreeTwoError(other, 26))) },
  {
    heading: HEADINGS.estimating,
    fragments: ['What does the size of the {m:h^3} term tell you'],
    claims: (() => {
      const estimate = polynomialValue(ln, 1, 2, 0.3);
      const actualError = ln(1.3) - estimate;
      const firstLeftOut = coefficientOf(ln, 1, 3) * 0.3 ** 3;
      return [actualError / firstLeftOut > 0.5 && actualError / firstLeftOut < 2, close(actualError, firstLeftOut, 1e-6), close(firstLeftOut, coefficientOf(ln, 1, 1) * 0.3, 1e-2)];
    })(),
  },
  { heading: HEADINGS.limitsWithSeries, fragments: ['What happens to {m:frac(e^x-1-x, x^3)}'], claims: [growsAsXShrinks(ratioOfExpMinusOne), close(ratioOfExpMinusOne(1e-3), 1 / 6, 1e-2), Math.abs(ratioOfExpMinusOne(1e-3)) < 1e-3] },
  {
    heading: HEADINGS.lHopital,
    fragments: ['rule not be used at the first step'],
    claims: [[(x) => sin(x) + 2, (x) => x + 4, 0], [(x) => exp(2 * x) - 1, (x) => x + x * x, 0], [(x) => x * x - 1, (x) => x - 1, 1]].map(([numerator, denominator, a]) => !isZeroOverZero(numerator, denominator, a)),
  },
  {
    heading: HEADINGS.powers,
    fragments: ['does not tend to 0 as {m:x} tends to infinity'],
    claims: [[(x) => (x * x) / ln(x), [1e3, 1e6, 1e9]], [(x) => x ** 3 * exp(-x), [10, 40, 80]], [(x) => ln(x) / (x * x), [1e3, 1e6, 1e9]]].map(([fn, farPoints]) => !tendsToZero(fn, farPoints)),
  },
  { heading: HEADINGS.powers, fragments: ['Which fraction is equal to'], claims: [(x) => ln(x) / x ** -2, (x) => ln(x) / (x * x), (x) => x ** -2 / ln(x)].map((candidate) => [0.3, 0.7].every((x) => close(candidate(x), x * x * ln(x), 1e-9))) },
  {
    heading: HEADINGS.flipIt,
    fragments: ['Which is {m:f^((r))(a)}'],
    claims: (() => {
      const coefficient = coefficientOf(exp, 0.4, 3);
      // every derivative of e^x is e^x, so the third derivative at 0.4 is e^0.4
      return [factorial(3) * coefficient, coefficient / factorial(3), coefficient].map((candidate) => close(candidate, exp(0.4), 1e-5));
    })(),
  },
  {
    heading: HEADINGS.flipIt,
    fragments: ['Which could {m:f(x)} be'],
    claims: [(x) => x * x, (x) => 2 * x * x - 4 * x + 4, (x) => x * x + 4].map((candidate) => [4, 4, 1].every((wanted, power) => close(coefficientOf(candidate, 2, power), wanted, 1e-5))),
  },
  {
    heading: HEADINGS.spot,
    fragments: ['Ana says'],
    claims: [
      close(2 * 0 + 3, 3) && close(exp(0) + 1, 2) && close(limitAt((x) => (2 * x + 3) / (exp(x) + 1), 0), 3 / 2, 1e-6) && close(limitAt((x) => 2 / exp(x), 0), 2, 1e-6),
      close(0 / exp(0), 3 / 2), // a second differentiation puts 0 in the numerator
      close((2 * (exp(0) + 1) - 3 * exp(0)) / (exp(0) + 1) ** 2, 3 / 2), // the quotient rule gives the slope of the fraction, 1/4, not its limit
    ],
  },
  {
    heading: HEADINGS.spot,
    fragments: ['Ben says'],
    claims: [close(coefficientOf((x) => 1 / x, 2, 2), 1 / 8, 1e-5), close(derivativeOf((x) => 1 / x, 2, 2), -1 / 4, 1e-5), close(coefficientOf((x) => 1 / x, 2, 1), 1 / 4, 1e-5)],
  },
  {
    heading: HEADINGS.spot,
    fragments: ['Cleo says'],
    claims: [
      close(logarithmRemainderLimit(), 1 / 3, 1e-4),
      !(close(coefficientOf((x) => ln(1 + x), 0, 1), 1, 1e-5) && close(coefficientOf((x) => ln(1 + x), 0, 2), -1 / 2, 1e-4)),
      !Number.isFinite(logarithmRemainderLimit()),
    ],
  },
  {
    heading: HEADINGS.spot,
    fragments: ['Dan says'],
    claims: [tendsToZero((x) => x ** 4 * exp(-x), [10, 40, 80]), close(80 ** 4 * exp(-80), 1, 1e-3), !(exp(-80) < 1e-30)],
  },
  {
    heading: HEADINGS.spot,
    fragments: ['Eve says'],
    claims: [
      close(limitAt((x) => (exp(2 * x) - 1) / (3 * x), 0), 2 / 3, 1e-4),
      !isZeroOverZero((x) => exp(2 * x) - 1, (x) => 3 * x, 0),
      !close((2 * exp(0)) / 3, limitAt((x) => (exp(2 * x) - 1) / (3 * x), 0), 1e-4),
    ],
  },
  {
    heading: HEADINGS.mixed,
    fragments: ['Which of these limits is not 0'],
    claims: [Math.abs(limitAt((x) => tan(x) / (2 * x), 0)) > 0.1, Math.abs(limitAtInfinity((x) => (x * x) / exp(x), [60, 80])) > 1e-9, Math.abs(limitAtInfinity((x) => (5 * ln(x)) / x, [1e12, 1e15])) > 1e-9],
  },
];

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  for (const check of MC_CHECKS) {
    const question = findIn(check.heading, ...check.fragments);
    seen.add(question);
    assert.equal(question.options.length, check.claims.length, `${check.fragments[0]}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${check.fragments[0]}: one correct option`);
    assert.ok(question.options[0].isCorrect, `${check.fragments[0]}: the correct option is written first (the page shuffles them)`);
    check.claims.forEach((claim, index) => {
      if (index === 0) assert.equal(claim, true, `${check.fragments[0]}: the correct option is true`);
      else assert.equal(claim, false, `${check.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragments[0]}: no two options are the same`);
    const longestOtherLength = Math.max(...texts.slice(1).map((text) => text.length));
    assert.ok(texts[0].length <= longestOtherLength, `${check.fragments[0]}: the right option is not the longest`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('every wrong option explains why it is wrong without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why) && !/x\^/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

// ---- the worked examples ----
test('the series in the worked examples are the true Taylor series', () => {
  const near = (actual, wanted, label) => assert.ok(wanted.every((value, power) => close(actual[power], value, 1e-5)), `${label}: ${actual.slice(0, wanted.length)} against ${wanted}`);
  near(taylorCoefficients(ln, 1), [0, 1, -1 / 2, 1 / 3], 'ln x about 1');
  near(taylorCoefficients(sqrt, 4), [2, 1 / 4, -1 / 64, 1 / 512], 'sqrt about 4');
  near(taylorCoefficients(sin, PI / 6), [1 / 2, sqrt(3) / 2, -1 / 4, -sqrt(3) / 12], 'sin about pi/6');
  near(taylorCoefficients(exp, 2), [1, 1, 1 / 2, 1 / 6].map((value) => value * exp(2)), 'e^x about 2');
  near(taylorCoefficients(cos, PI / 2), [0, -1, 0, 1 / 6], 'cos about pi/2');
  near(taylorCoefficients(ln, 2), [ln(2), 1 / 2, -1 / 8, 1 / 24], 'ln x about 2');
  near(taylorCoefficients(sqrt, 9), [3, 1 / 6, -1 / 216, 1 / 3888], 'sqrt about 9 (a check question)');
  near(taylorCoefficients(sin, 0), [0, 1, 0, -1 / 6], 'sin x');
  near(taylorCoefficients((x) => x ** 10, 1), [1, 10, 45, 120], 'x^10 about 1');
  // the tangent series used in a limit: x + x^3/3 + 2x^5/15
  const tangentRemainder = (tan(0.1) - 0.1 - 0.1 ** 3 / 3) / 0.1 ** 5;
  assert.ok(close(tangentRemainder, 2 / 15, 1e-2), 'the next term of tan x is 2x^5/15');
  // the printed polynomial of the figure's check set: the derivative formula for a coefficient, tested on a quartic
  const quartic = (x) => 3 - 2 * (x - 1.5) + 0.5 * (x - 1.5) ** 2 + 4 * (x - 1.5) ** 3 + (x - 1.5) ** 4;
  const step = 0.05;
  const thirdDerivative = (quartic(1.5 + 2 * step) - 2 * quartic(1.5 + step) + 2 * quartic(1.5 - step) - quartic(1.5 - 2 * step)) / (2 * step ** 3);
  assert.ok(close(thirdDerivative / factorial(3), 4, 1e-6), 'the third derivative over 3 factorial is the coefficient');
});

test('the estimates in the worked examples add up and are close to the calculator values', () => {
  assert.equal(roundTo(polynomialValue(sqrt, 4, 2, 0.2), 3), 2.049);
  assert.ok(close(polynomialValue(sqrt, 4, 2, 0.2), 2.049375, 1e-7));
  assert.ok(close(sqrt(4.2), 2.04939, 1e-6));
  const h = PI / 180;
  const sineTerms = [0.5, (sqrt(3) / 2) * h, (-1 / 4) * h ** 2, (-sqrt(3) / 12) * h ** 3];
  assert.ok(close(sineTerms[1], 0.015115, 1e-4) && close(sineTerms[2], -0.0000762, 1e-3) && close(sineTerms[3], -0.0000008, 1e-1));
  const sineSum = sineTerms.reduce((total, term) => total + term, 0);
  assert.equal(roundTo(sineSum, 6), 0.515038);
  assert.equal(roundTo(sineSum, 3), 0.515);
  assert.ok(close(sin((31 * PI) / 180), sineSum, 1e-7));
  // ln 1.2: estimate 0.18, first term left out 0.002667, true error about 0.0023
  assert.ok(close(polynomialValue(ln, 1, 2, 0.2), 0.18, 1e-9));
  assert.equal(roundTo(0.2 ** 3 / 3, 6), 0.002667);
  assert.equal(roundTo(ln(1.2) - 0.18, 4), 0.0023);
  assert.ok(close(ln(1.2), 0.18232, 1e-4));
  // 1.02^10
  assert.ok(close(1 + 10 * 0.02 + 45 * 0.02 ** 2, 1.218, 1e-9));
  assert.ok(close(1.02 ** 10, 1.21899, 1e-5));
  assert.ok(close(120 * 0.02 ** 3, 0.00096, 1e-6));
  // the first terms of ln x about 2 by substitution
  assert.ok(close(0.5 ** 2 / 2, 1 / 8) && close(0.5 ** 3 / 3, 1 / 24));
  // f(3.1) from three derivatives
  assert.ok(close(2 - 0.1 + 3 * 0.01, 1.93, 1e-9));
  // the derivatives read from a series about 2: 5 + 3(x-2) + 4(x-2)^2
  const readOff = (x) => 5 + 3 * (x - 2) + 4 * (x - 2) ** 2;
  assert.ok(close(readOff(2), 5) && close(derivativeOf(readOff, 2, 1), 3, 1e-6) && close(derivativeOf(readOff, 2, 2), 8, 1e-6));
});

test('the limits in the worked examples are what the page says, and the warnings are true', () => {
  const limits = [
    ['sin x over x', () => limitAt((x) => sin(x) / x, 0), 1],
    ['e^x-1-x over x^2', () => limitAt((x) => (exp(x) - 1 - x) / (x * x), 0), 1 / 2],
    ['sin x - x over x^3', () => limitAt((x) => (sin(x) - x) / x ** 3, 0), -1 / 6],
    ['ln(1+x)-x over x^2', () => limitAt((x) => (ln(1 + x) - x) / (x * x), 0), -1 / 2],
    ['tan x - x over x^3', () => limitAt((x) => (tan(x) - x) / x ** 3, 0), 1 / 3],
    ['e^x-1-x over 1-cos x', () => limitAt((x) => (exp(x) - 1 - x) / (1 - cos(x)), 0), 1],
    ['ln x over x-1', () => limitAt((x) => ln(x) / (x - 1), 1), 1],
    ['e^2x-1 over sin 3x', () => limitAt((x) => (exp(2 * x) - 1) / sin(3 * x), 0), 2 / 3],
    ['x^3-1 over ln x', () => limitAt((x) => (x ** 3 - 1) / ln(x), 1), 3],
    ['3x^2+x over x^2+5', () => limitAtInfinity((x) => (3 * x * x + x) / (x * x + 5), [1e7, 1e10]), 3],
    ['cos x over x+1', () => limitAt((x) => cos(x) / (x + 1), 0), 1],
    ['1-cos x over x+x^2', () => limitAt((x) => (1 - cos(x)) / (x + x * x), 0), 0],
    ['x ln x', () => limitFromAbove((x) => x * ln(x)), 0],
    ['x^2 e^-x', () => limitAtInfinity((x) => x * x * exp(-x), [60, 80]), 0],
    ['ln x over sqrt x', () => limitAtInfinity((x) => ln(x) / sqrt(x), [1e18, 1e24]), 0],
    ['1+4x ln x over 2-3x', () => limitFromAbove((x) => (1 + 4 * x * ln(x)) / (2 - 3 * x)), 1 / 2],
    ['x^2+3 ln x over 2x^2+1', () => limitAtInfinity((x) => (x * x + 3 * ln(x)) / (2 * x * x + 1), [1e8, 1e12]), 1 / 2],
    ['x e^-2x', () => limitAtInfinity((x) => x * exp(-2 * x), [40, 60]), 0],
    ['x^x', () => limitFromAbove((x) => x ** x), 1],
    ['cos x - 1 + x^2/2 over x^4', () => limitAt((x) => (cos(x) - 1 + (x * x) / 2) / x ** 4, 0), 1 / 24],
  ];
  for (const [name, find, wanted] of limits) assert.ok(Math.abs(find() - wanted) < 1e-4, `${name} tends to ${wanted}`);
  // the warnings: the rule on a fraction that is not 0 over 0 gives 0, which is not the limit; one step too many gives 1/2
  assert.ok(close(limitAt((x) => -sin(x) / 1, 0), 0, 1e-6) && !close(limitAt((x) => cos(x) / (x + 1), 0), 0, 1e-3));
  assert.ok(close(limitAt((x) => cos(x) / 2, 0), 1 / 2, 1e-6) && !close(limitAt((x) => (1 - cos(x)) / (x + x * x), 0), 1 / 2, 1e-3));
  // the numbers printed before the rules: (3x^2+x)/(x^2+5), (x+2)/(x-1), and x ln x
  const quadraticRatio = (x) => (3 * x * x + x) / (x * x + 5);
  assert.deepEqual([10, 100, 1000].map((x) => quadraticRatio(x).toFixed(4)), ['2.9524', '3.0085', '3.0010']);
  assert.ok(close((1.01 + 2) / (1.01 - 1), 301, 1e-9) && (1.001 + 2) / (1.001 - 1) > 3000);
  assert.deepEqual([0.1, 0.001].map((x) => (x * ln(x)).toFixed(4)), ['-0.2303', '-0.0069']);
  for (const phrase of ['2.9524', '3.0085', '3.0010', 'is 301 when', '-0.2303', '-0.0069']) assert.ok(SOURCE.includes(phrase), `the page prints ${phrase}`);
  // the general cases: x^k ln x from above, and x^k e^(-x) for a k that is not whole, below x^n e^(-x)
  for (const k of [0.5, 1.5, 3]) {
    for (const x of [0.3, 0.05]) assert.ok(close((1 / x) / (-k * x ** (-k - 1)), -(x ** k) / k, 1e-9));
    assert.ok(Math.abs(limitFromAbove((x) => x ** k * ln(x), [1e-24, 1e-28])) < 1e-6, `x^${k} ln x tends to 0`);
  }
  for (const x of [2, 20, 80]) assert.ok(x ** 1.5 * exp(-x) < x ** 2 * exp(-x));
  // x^2 in powers of (x-3), and the two standard limits given with their first terms
  assert.ok(sameFunction((x) => 9 + 6 * (x - 3) + (x - 3) ** 2, (x) => x * x));
  assert.ok(close(coefficientOf((x) => x * x, 3, 1), 6, 1e-5) && close(coefficientOf((x) => x * x, 3, 2), 1, 1e-5));
  assert.ok(close(limitAt((x) => (exp(x) - 1) / x, 0), 1, 1e-4) && close(limitAt((x) => ln(1 + x) / x, 0), 1, 1e-4));
  // x ln x = ln x / (1/x) and the derivative ratio is -x
  for (const x of [0.2, 0.05]) assert.ok(close((1 / x) / (-1 / (x * x)), -x, 1e-9));
  // the constant that makes a limit exist: only 1/2 works
  for (const constant of [0.4, 0.6, 1]) assert.ok(Math.abs(((cos(0.01) - 1 + constant * 0.01 ** 2) / 0.01 ** 4)) > 100, `the constant ${constant} makes the fraction grow`);
  // the series about 1 of ln x divided by x-1: 1 - (x-1)/2
  assert.ok(close(ln(1.001) / 0.001, 1 - 0.001 / 2, 1e-5));
});

test('the figure shows the true Taylor polynomials of ln x about 1', () => {
  const degreeOne = taylorCoefficients(lnDegreeOne, 1);
  const degreeThree = taylorCoefficients(lnDegreeThree, 1);
  const exact = taylorCoefficients(lnCurve, 1);
  for (let power = 0; power <= 1; power += 1) assert.ok(close(degreeOne[power], exact[power], 1e-5), `degree 1, power ${power}`);
  for (let power = 0; power <= 3; power += 1) assert.ok(close(degreeThree[power], exact[power], 1e-5), `degree 3, power ${power}`);
  for (let power = 4; power <= 5; power += 1) assert.ok(close(degreeThree[power], 0, 1e-5) && close(degreeOne[power - 2], 0, 1e-5), `no higher terms (power ${power})`);
  // close to the curve near 1, and the degree 3 curve is the closer one; drifting away further out
  for (const x of [0.9, 1.1]) {
    assert.ok(Math.abs(lnCurve(x) - lnDegreeThree(x)) < 1e-4);
    assert.ok(Math.abs(lnCurve(x) - lnDegreeThree(x)) < Math.abs(lnCurve(x) - lnDegreeOne(x)));
  }
  for (const x of [0.3, 2.5]) assert.ok(Math.abs(lnCurve(x) - lnDegreeThree(x)) > 0.1, `the polynomial drifts away at ${x}`);
  // ln x is concave and its next term is -(x-1)^4/4, so both polynomials lie on or above the curve at these points
  for (const x of [0.12, 0.3, 0.6, 1.5, 2.5, 3]) {
    assert.ok(lnDegreeOne(x) >= lnCurve(x), `the tangent is above ln x at ${x}`);
    assert.ok(lnDegreeThree(x) >= lnCurve(x), `the degree 3 polynomial is above ln x at ${x}`);
  }
  const figure = FIGURES['taylor-series-limits-ln']();
  assert.equal(typeof figure, 'string');
  assert.ok(figure.includes('taylor-series-limits-ln') && figure.includes('<title') && figure.includes('<desc'), 'the figure has an id, a title and a description');
  assert.deepEqual(Object.keys(FIGURES), ['taylor-series-limits-ln', 'taylor-series-limits-slopes']);
  const description = /<desc[^>]*>([^<]*)<\/desc>/.exec(figure)[1];
  assert.ok(description.includes('lies above') && !/below/.test(description), 'the description says both polynomials lie above the curve, and never below');
  assert.equal([...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]).join(','), 'taylor-series-limits-ln,taylor-series-limits-slopes');
});

test('every show-that and proof statement is true: tested with numbers', () => {
  // prove-it 1: the coefficient of (x-a)^4 is f''''(a) / 4!, tested on a quintic whose fourth derivative is measured by a stencil exact for quintics
  const step = 0.05;
  for (const [c4, c5, a] of [[2, 1, 0.5], [-3, 0.5, 2], [0.25, -2, -1]]) {
    const g = (x) => 7 - x + 3 * (x - a) ** 2 - 2 * (x - a) ** 3 + c4 * (x - a) ** 4 + c5 * (x - a) ** 5;
    const fourth = (g(a + 2 * step) - 4 * g(a + step) + 6 * g(a) - 4 * g(a - step) + g(a - 2 * step)) / step ** 4;
    assert.ok(close(fourth / factorial(4), c4, 1e-6), `f''''(a)/4! is the coefficient ${c4}`);
  }
  // prove-it 2: the coefficient of (x-1)^2 in the series of e^(2x) about 1 is 2e^2
  assert.ok(close(coefficientOf((x) => exp(2 * x), 1, 2), 2 * exp(2), 1e-5));
  // prove-it 3: the limit of f/g is f'(a)/g'(a) when f(a) = g(a) = 0
  for (const [f, g, a] of [[(x) => x * x - 4, (x) => x * x - x - 2, 2], [(x) => exp(2 * x) - 1, (x) => sin(3 * x), 0], [ln, (x) => x - 1, 1], [(x) => sin(3 * x), (x) => tan(2 * x), 0]]) {
    assert.ok(close(limitAt((x) => f(x) / g(x), a), coefficientOf(f, a, 1) / coefficientOf(g, a, 1), 1e-4), `f over g tends to f' over g' at ${a}`);
  }
  // prove-it 4: x^n e^(-x) tends to 0 for every positive whole number n
  for (const n of [1, 2, 3, 4, 5]) assert.ok(tendsToZero((x) => x ** n * exp(-x), [10, 100, 200]), `x^${n} e^(-x) tends to 0`);
  // exam 1 (d): the coefficient of (x-8)^3 is 5/20736
  assert.ok(close(coefficientOf(cbrt, 8, 3), 5 / 20736, 1e-4));
  // exam 2 (d): (tan x - sin x) / x^3 tends to 1/2, with tan x = x + x^3/3 + ...
  assert.ok(close(limitAt((x) => (tan(x) - sin(x)) / x ** 3, 0), 1 / 2, 1e-4));
  assert.ok(close(coefficientOf(tan, 0, 3), 1 / 3, 1e-5) && close(coefficientOf(sin, 0, 3), -1 / 6, 1e-5));
  // exam 3 (d): x^2 ln x tends to 0 from above
  assert.ok(Math.abs(limitFromAbove((x) => x * x * ln(x))) < 1e-6);
  // exam 4 (d): f(x) - P = h^4 / (16 (1 + x)) with h = x - 1
  for (const h of [0.2, -0.3, 0.5, 1]) {
    const x = 1 + h;
    const polynomial = 1 / 2 - h / 4 + h ** 2 / 8 - h ** 3 / 16;
    assert.ok(close(1 / (1 + x) - polynomial, h ** 4 / (16 * (1 + x)), 1e-9), `the remainder at h = ${h}`);
  }
});

// ---- the shape of the page ----
test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(choices.length, 16, 'multiple-choice questions');
  assert.equal(written.length, 8, 'written show-that questions');
  assert.equal(typed.length, 55, 'typed questions');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const countIn = (heading) => QUESTIONS.filter((question) => question.heading.startsWith(heading)).length;
  assert.equal(countIn(HEADINGS.warmUp), 5);
  for (const heading of [HEADINGS.about, HEADINGS.estimating, HEADINGS.limitsWithSeries, HEADINGS.lHopital, HEADINGS.powers]) assert.equal(countIn(heading), 7, `${heading}: 7 questions`);
  assert.equal(countIn(HEADINGS.proveIt), 4);
  assert.equal(countIn(HEADINGS.flipIt), 6);
  assert.equal(countIn(HEADINGS.spot), 5);
  assert.equal(countIn(HEADINGS.mixed), 8);
  assert.equal(countIn(HEADINGS.exam), 16);
  assert.ok(/<section class="flip-section"/.test(SOURCE) && /data-checklist="taylor-series-limits"/.test(SOURCE) && SOURCE.includes('{prereqs}') && SOURCE.includes('{unlocks}'), 'flip-it, checklist, prerequisites and unlocks are present');
  assert.ok((SOURCE.match(/Worked example:/g) ?? []).length >= 20, 'at least 20 worked examples');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === HEADINGS.exam);
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  assert.equal((SOURCE.match(/<h3>Question \d \(10 marks\)<\/h3>/g) ?? []).length, 4, 'four exam question headings of 10 marks');
  const withSchemes = QUESTIONS.filter((question) => question.block.includes('class="markscheme"'));
  // every written question, and every exam-style part (typed parts show their mark scheme after the answer), has a mark scheme
  assert.equal(withSchemes.length, written.length + examParts.filter((part) => part.type === undefined).length, 'a mark scheme on every written question and exam part');
  for (const question of written) assert.ok(withSchemes.includes(question), `${readableText(question).slice(0, 60)}: a mark scheme`);
  for (const part of examParts) assert.ok(withSchemes.includes(part), `${readableText(part).slice(0, 60)}: a mark scheme`);
  for (const part of withSchemes) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  assert.equal(written.filter((question) => question.heading === HEADINGS.exam).length, 4);
  assert.deepEqual(written.filter((question) => question.heading.startsWith(HEADINGS.proveIt)).map((question) => question.marks), [3, 3, 4, 4]);
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  assert.match(words, /numerator/);
  assert.match(words, /denominator/);
  for (const banned of ['top', 'bottom', 'simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII');
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 400, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!/(^|[^a-z])int\(/.test(text), `no integral on this page: ${text}`);
    // "!=" is not-equal: a factorial sign right before an equals sign would be read as that, so factorials are written "n! ="
    assert.ok(!/[0-9a-z]!=/.test(text), `a factorial before an equals sign is written with a space: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the page builds on maclaurin and nothing else, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['maclaurin.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('taylor-series-limits', 'Taylor series and limits', 'calculus', 3, \['maclaurin'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'taylor-series-limits.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /taylor series/);
});

test('the blanks in the "Now you finish it" examples are the true values', () => {
  const blockKeys = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/div>\s*<\/div>/g)].map((block) => [...block[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((found) => typedValue(found[1])));
  const cubic = (x) => x ** 3;
  const reciprocal = (x) => 1 / x;
  const expected = [
    [derivativeOf(cubic, 1, 2), coefficientOf(cubic, 1, 2), coefficientOf(cubic, 1, 3)],
    [coefficientOf(reciprocal, 1, 1), derivativeOf(reciprocal, 1, 2), coefficientOf(reciprocal, 1, 2), coefficientOf(reciprocal, 1, 3)],
    [2 ** 2, 2 ** 2 / factorial(2), limitAt((x) => (1 - cos(2 * x)) / (x * x), 0)],
    [coefficientOf((x) => tan(4 * x), 0, 1), coefficientOf((x) => sin(2 * x), 0, 1), limitAt((x) => tan(4 * x) / sin(2 * x), 0)],
    [coefficientOf((x) => exp(3 * x), 0, 1), derivativeOf((x) => x * x, 1, 2), derivativeOf((x) => exp(3 * x), 0, 2), limitAtInfinity((x) => (x * x) / exp(3 * x), [60, 80])],
  ];
  assert.equal(blockKeys.length, expected.length, 'every faded example is checked');
  expected.forEach((wanted, index) => {
    assert.equal(blockKeys[index].length, wanted.length, `faded example ${index + 1}: one value per blank`);
    wanted.forEach((value, at) => assert.ok(close(blockKeys[index][at], value, 1e-5), `faded example ${index + 1}, blank ${at + 1}: ${blockKeys[index][at]} is ${value}`));
  });
  // the estimate of 1/1.05 written out in the second example
  assert.ok(close(1 - 0.05 + 0.0025 - 0.000125, 1 / 1.05, 1e-5));
});

test('the ranges of validity stated for the estimating series are right, and the corrected wording is in place', () => {
  // each series about a point converges inside the distance to the nearest point where the function breaks down (here 0 for all three)
  for (const [fn, about, radius] of [[ln, 1, 1], [sqrt, 4, 4], [(x) => 1 / x, 1, 1]]) {
    assert.ok(!Number.isFinite(fn(about - radius)) || fn(about - radius) === 0 || Number.isNaN(fn(about - radius)) || Math.abs(fn(about - radius)) > 1e9, `the function breaks down ${radius} from ${about}`);
  }
  assert.ok(/works for \{m:x\} above 0 and up to 2 \(including 2\)/.test(SOURCE), 'the range for ln x about 1');
  assert.ok(/works for \{m:x\} between 0 and 8/.test(SOURCE), 'the range for sqrt x about 4');
  assert.ok(/works for \{m:x\} between 0 and 2 \(when \{m:h\} is less than 1 in size\)/.test(SOURCE), 'the range for 1/x about 1');
  assert.ok(!/odd derivatives alternate/.test(SOURCE), 'no false claim about odd derivatives');
  assert.ok(/is negative at \{m:x=1\}/.test(SOURCE), 'the sign message names the value');
  assert.ok(/as \{m:x\} tends to 0 from above\?/.test(SOURCE), 'the e^x-1-x question says from above');
  assert.ok(!/find that number/.test(SOURCE) && /close to the first omitted term/.test(SOURCE));
  assert.ok(/After \{m:j\} uses/.test(SOURCE) && !/After \{m:r\} uses/.test(SOURCE), 'j counts the uses of the rule');
});

test('the two curves of the slopes picture are 0 at 0, with the gradients 2 and 3 that the tangents show', () => {
  for (const [curve, slope] of [[exponentialLessOne, 2], [sineThree, 3]]) {
    assert.equal(curve(0), 0);
    assert.ok(Math.abs((curve(1e-6) - curve(-1e-6)) / 2e-6 - slope) < 1e-6);
  }
  const svg = FIGURES['taylor-series-limits-slopes']();
  for (const words of ['y = 2x', 'y = 3x', 'y = sin 3x']) assert.ok(svg.includes(`>${words}</text>`), words);
});
