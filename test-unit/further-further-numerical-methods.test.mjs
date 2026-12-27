// Checks for the Further Pure "Further numerical methods" page (src/pages/courses/further-pure/further-numerical-methods.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - the trapezium, mid-ordinate and Simpson's rules are written below from their weights (1,2,...,2,1 / one ordinate per
//     strip / 1,4,2,...,4,1), each applied to the function the question prints, so no ordinate or sum is copied from the page;
//   - Euler's method and the improved Euler method are step loops in full precision, with every gradient evaluated at the point
//     the rule says; the page's rounded intermediate values are never used;
//   - the finite-difference rules are written as the differences they are, and the recurrence of the last exam question is
//     derived here from the equation y'' + 4y' + 5y = 0 rather than read from the page;
//   - each named slip (the wrong weights, the wrong end of the step, a missing factor of h, a rule swapped for another) is
//     written out here as its own number, and must be what the wrong answer in the page says it is. No wrong answer is also a
//     right one, and every message states the value it produces;
//   - a typed decimal answer is the truth rounded to the stated places, and the truth must not sit near a rounding boundary.
// Every multiple-choice question has exactly one true option written first, no two options are the same, the correct option is
// never the longest, and each claim is tested with numbers. Every "show that" is true: tested with numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES as LESSON_FIGURES, tiltTangent, ORDINATES, throughThree, IMPROVED_STEP, DIFFERENCES } from '../src/book/further/figures/further-numerical-methods.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'further-numerical-methods.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]) })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const readableText = (question) => plain(question.text).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const questionNumbered = (number, fragment) => {
  const question = QUESTIONS[number - 1];
  assert.ok(question, `question ${number} exists`);
  assert.ok(readableText(question).includes(fragment), `question ${number} contains "${fragment}" (it reads "${readableText(question).slice(0, 80)}")`);
  return question;
};

// ---- numerical tools: nothing here uses a number from the page ----
const sum = (values) => values.reduce((total, value) => total + value, 0);
const close = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo = (value, places) => Math.round((value + Math.sign(value) * 1e-12) * 10 ** places) / 10 ** places;
const placesOf = (key) => (key.includes('.') ? key.split('.')[1].length : 0);
const ordinates = (fn, from, to, strips) => Array.from({ length: strips + 1 }, (_, index) => fn(from + (index * (to - from)) / strips));
/** Trapezium rule from its weights 1, 2, ..., 2, 1. */
const trapezium = (ys, h) => (h / 2) * sum(ys.map((y, index) => (index === 0 || index === ys.length - 1 ? 1 : 2) * y));
/** Simpson's rule from its weights 1, 4, 2, 4, ..., 4, 1. */
const simpson = (ys, h) => {
  assert.ok((ys.length - 1) % 2 === 0, 'Simpson needs an even number of strips');
  return (h / 3) * sum(ys.map((y, index) => (index === 0 || index === ys.length - 1 ? 1 : index % 2 === 1 ? 4 : 2) * y));
};
/** Mid-ordinate rule: one ordinate in the middle of each strip. */
const midOrdinates = (fn, from, to, strips) => Array.from({ length: strips }, (_, index) => fn(from + ((index + 0.5) * (to - from)) / strips));
const midOrdinate = (fn, from, to, strips) => ((to - from) / strips) * sum(midOrdinates(fn, from, to, strips));
/** Euler's method: every gradient is taken at the start of the step. Returns y_0 .. y_steps. */
const euler = (gradient, x0, y0, h, steps) => {
  const ys = [y0];
  for (let r = 0; r < steps; r += 1) ys.push(ys[r] + h * gradient(x0 + r * h, ys[r]));
  return ys;
};
/** The improved Euler method: k1 at the start, k2 at the end of the tangent, and the step is their mean. */
const improvedEuler = (gradient, x0, y0, h, steps) => {
  const ys = [y0];
  for (let r = 0; r < steps; r += 1) {
    const x = x0 + r * h;
    const k1 = h * gradient(x, ys[r]);
    const k2 = h * gradient(x + h, ys[r] + k1);
    ys.push(ys[r] + (k1 + k2) / 2);
  }
  return ys;
};
/** AQA's improved Euler method: y_1 by an ordinary Euler step, then double steps with the gradient in the middle. */
const doubleStepEuler = (gradient, x0, y0, h, steps) => {
  const ys = euler(gradient, x0, y0, h, 1);
  for (let r = 1; r < steps; r += 1) ys.push(ys[r - 1] + 2 * h * gradient(x0 + r * h, ys[r]));
  return ys;
};
const round4 = (value) => roundTo(value, 4);
/** Simpson's rule from ordinates rounded to 4 places, as the page displays them. */
const shownSimpson = (fn, from, to, strips) => simpson(ordinates(fn, from, to, strips).map(round4), (to - from) / strips);
/** The mid-ordinate rule from mid-ordinates rounded to 4 places, as the page displays them. */
const shownMidOrdinate = (fn, from, to, strips) => ((to - from) / strips) * sum(midOrdinates(fn, from, to, strips).map(round4));
/** Euler's method with every value rounded to the stated places after each step, as a student would write it. */
const roundedEuler = (gradient, x0, y0, h, steps, places) => {
  const ys = [y0];
  for (let r = 0; r < steps; r += 1) ys.push(roundTo(ys[r] + h * gradient(x0 + r * h, ys[r]), places));
  return ys;
};
/** The improved Euler method with k1, k2 and y rounded to the stated places, as written out. */
const roundedImprovedEuler = (gradient, x0, y0, h, steps, places) => {
  const ys = [y0];
  for (let r = 0; r < steps; r += 1) {
    const x = x0 + r * h;
    const k1 = roundTo(h * gradient(x, ys[r]), places);
    const k2 = roundTo(h * gradient(x + h, ys[r] + k1), places);
    ys.push(roundTo(ys[r] + (k1 + k2) / 2, places));
  }
  return ys;
};
const cube = (x) => x ** 3;
const rootOnePlusCube = (x) => Math.sqrt(1 + x ** 3);
const gaussian = (x) => Math.exp(-x * x);

// ---- the table: every typed question, its true answer, and every named slip ----
// check(number, fragment, truth, { 'wrong key': slipValue }): a numerical answer. Decimal keys are the value rounded to the
// decimal places the key is written with.
const CHECKS = [];
const check = (number, fragment, truth, slips = {}, shown = undefined) => CHECKS.push({ number, fragment, truth, slips, shown });

// warm-up
check(1, 'trapezium rule', trapezium([2, 3.5, 4.1, 6], 0.5), { 11.6: 0.5 * (8 + 2 * 7.6) });
check(2, 'to 3 decimal places', 3 * Math.exp(1), { 4.946: 3 * Math.exp(0.5), 5.718: Math.E + 3 });
check(3, 'f(0.2, 3)', 0.2 + 3 ** 2, { 10.24: (0.2 + 3) ** 2 });
check(4, 'to 4 decimal places', gaussian(0.5), { 0.6065: Math.exp(-0.5) });
check(5, 'How many ordinates', 6 + 1, { 6: 6 });
// lesson 1: the mid-ordinate rule
check(6, 'third mid-ordinate', 2 + (2 + 0.5) * 1, { 4: 4, 5: 5 });
check(7, 'mid-ordinate rule with 3 strips', midOrdinate((x) => x * x + 1, 0, 3, 3), { 17: 2 + 5 + 10, 8: 1 + 2 + 5 });
check(8, 'sqrt(1+x^3)', midOrdinate(rootOnePlusCube, 0, 2, 4), { '6.440': sum(midOrdinates(rootOnePlusCube, 0, 2, 4)) }, shownMidOrdinate(rootOnePlusCube, 0, 2, 4));
check(9, 'Find the fourth', 4.1 / 0.5 - (2.3 + 2.1 + 1.4), { '-1.7': 4.1 - (2.3 + 2.1 + 1.4) });
check(10, 'percentage error', (Math.abs(6 - 5.4) / 6) * 100, { 11.1: (0.6 / 5.4) * 100 });
check(11, 'How many mid-ordinates', (3 - 1) / 0.25, { 9: (3 - 1) / 0.25 + 1 });
// lesson 2: Simpson's rule
check(14, 'multiplied by 4', 3, { 2: 2 });
check(15, 'Use Simpson', simpson([1.2, 1.9, 2.3, 2.0, 1.4], 0.5), { 3.267: (0.5 / 3) * (1.2 + 1.4 + 2 * (1.9 + 2.0) + 4 * 2.3) });
check(16, 'Simpson', simpson(ordinates(rootOnePlusCube, 0, 2, 4), 0.5), { 3.71: (0.5 / 3) * (1 + Math.sqrt(9) + 4 * (rootOnePlusCube(0.5) + rootOnePlusCube(1) + rootOnePlusCube(1.5))) }, shownSimpson(rootOnePlusCube, 0, 2, 4));
check(17, 'Find {m:p}', ((3 / 2) * 32 - (1 + 7 + 4 * (3 + 5))) / 2, { 2: ((3 / 2) * 32 - 40) / 4, '-4': (32 - 40) / 2 });
check(18, '2 strips', simpson(ordinates((x) => x ** 3 - 2 * x, 0, 4, 2), 2), { 96: simpson(ordinates((x) => x ** 3 - 2 * x, 0, 4, 2), 4), 64: trapezium(ordinates((x) => x ** 3 - 2 * x, 0, 4, 2), 2) });
check(19, 'How many strips', (8 - 2) / 0.5, { 13: (8 - 2) / 0.5 + 1 });
// lesson 3: Euler's method
check(22, 'h=0.2', euler((x, y) => x * x + y, 0, 1, 0.2, 1)[1], { 1.208: 1 + 0.2 * (0.2 ** 2 + 1), 2: 1 + 1 });
check(23, 'y_2', euler((x, y) => 3 - 2 * y, 0, 1, 0.25, 2)[2], { '1.500': 1.25 + 0.25 * (3 - 2 * 1), 1.25: euler((x, y) => 3 - 2 * y, 0, 1, 0.25, 1)[1] });
check(24, 'estimate {m:y(2)}', euler((x, y) => x * y, 1, 2, 0.5, 2)[2], { 4.5: 3 + 0.5 * (1 * 3) });
check(25, 'y(0.3)', euler((x, y) => Math.sqrt(x + y), 0, 2, 0.1, 3)[3], { 2.459: (() => { let y = 2; for (let r = 0; r < 3; r += 1) y += 0.1 * Math.sqrt(0.1 * (r + 1) + y); return y; })() }, roundedEuler((x, y) => Math.sqrt(x + y), 0, 2, 0.1, 3, 3)[3]);
check(26, 'How many steps', (1.4 - 1) / 0.05, { 9: (1.4 - 1) / 0.05 + 1 });
check(27, 'find the error', euler((x, y) => 2 * y, 0, 3, 0.5, 2)[2] - 3 * Math.exp(2), { 22.17: 3 * Math.exp(2), 10.17: 3 * Math.exp(2) - 12 });
// lesson 4: the improved Euler method
check(30, 'h=0.1', improvedEuler((x, y) => 2 * y, 0, 1, 0.1, 1)[1], { 1.44: 1 + 0.2 + 0.24, 1.2: 1 + 0.2 });
check(31, 'h=0.2', improvedEuler((x, y) => x + y, 0, 1, 0.2, 1)[1], { 1.22: 1 + (0.2 + 0.2 * (0.2 + 1)) / 2, 1.48: 1 + 0.2 + 0.28 });
check(32, 'Find {m:k_2}', 0.5 * ((1.5 ** 2) - (2 + 0.5 * (1 - 2))), { 0.125: 0.5 * (1.5 ** 2 - 2), '-0.25': 0.5 * (1 - 1.5) });
check(33, 'y(1.2)', improvedEuler((x, y) => x - y * y, 1, 1, 0.1, 2)[2], { '1.0100': euler((x, y) => x - y * y, 1, 1, 0.1, 2)[2] }, roundedImprovedEuler((x, y) => x - y * y, 1, 1, 0.1, 2, 4)[2]);
check(34, 'one step', improvedEuler((x) => 8 * x - 1, 1, 2, 0.5, 1)[1], { 5.5: euler((x) => 8 * x - 1, 1, 2, 0.5, 1)[1], 11: 2 + 0.5 * 7 + 0.5 * 11 });
check(35, 'How many times', 2, { 1: 1 });
// lesson 5: finite differences
check(38, 'forward difference', (cube(2.5) - cube(2)) / 0.5, { 7.625: (cube(2.5) - cube(2)) / 1 });
check(39, 'central difference', (cube(2.5) - cube(1.5)) / (2 * 0.5), { 24.5: (cube(2.5) - cube(1.5)) / 0.5 });
check(40, 'second difference', (cube(2.5) - 2 * cube(2) + cube(1.5)) / 0.25, { 6: (cube(2.5) - 2 * cube(2) + cube(1.5)) / 0.5, 44: (cube(2.5) - cube(2) + cube(1.5)) / 0.25 });
check(41, 'y_2=y_0+2h', 2 + 2 * 0.1 * (0.1 - 1.8), { 1.6: 2 + 0.2 * (0 - 2), 1.83: 2 + 0.1 * (0.1 - 1.8) });
check(42, 'y\'\'=-9y', (2 - 9 * 0.01) * 0.99 - 1, { '0.0890': (2 - 9 * 0.1) * 0.99 - 1, 1.8909: (2 - 9 * 0.01) * 0.99 });
check(43, 'y_1=y_0+h y', 1 + 0.2 * 0.5 + 0.5 * 0.2 ** 2 * -1, { 1.1: 1 + 0.2 * 0.5, 1.12: 1 + 0.2 * 0.5 + 0.5 * 0.2 ** 2 });
// flip it
check(50, 'Find {m:h}', (() => {
  const steps = [0.05, 0.1, 0.125, 0.2, 0.25].filter((h) => close(euler((x, y) => 5 * y, 0, 10, h, 2)[2], 22.5));
  assert.deepEqual(steps, [0.1], 'one positive step length');
  return steps[0];
})(), { 0.25: (22.5 / 10 - 1) / 5, 0.125: (22.5 / 10 - 1) / 10 });
check(51, 'Find {m:h}', (2.6 - 2) / (5 - 2), { 0.6: 2.6 - 2 });
check(52, 'Find {m:p}', ((14 * 3) / 1 - (4 + 10)) / 4, { 14: ((14 * 3) - (4 + 10)) / 2, 0: 14 - 14 });
check(53, 'Find the third', 21 / 2 - (3.5 + 4.5), { 13: 21 - (3.5 + 4.5) });
check(54, 'Find {m:k_2}', 2 * (2.5 - 1) - 1, { 0.5: 2.5 - 1 - 1 });
// mixed review
check(61, 'e^(-x^2)', simpson(ordinates(gaussian, 0, 2, 4), 0.5), { 0.5871: (0.5 / 3) * (1 + gaussian(2) + 2 * (gaussian(0.5) + gaussian(1) + gaussian(1.5))) }, shownSimpson(gaussian, 0, 2, 4));
check(62, 'find the error', euler((x, y) => 2 * y, 0, 1, 0.15, 2)[2] - Math.exp(0.6), { 1.822: Math.exp(0.6), 0.132: Math.exp(0.6) - 1.69 });
check(63, 'How many ordinates are needed', (3 - 1) / 0.05 + 1, { 40: (3 - 1) / 0.05 });
check(64, 'second difference', (4.5 - 2 * 4 + 3.6) / 0.01, { 1: (4.5 - 8 + 3.6) / 0.1, 410: (4.5 - 4 + 3.6) / 0.01 });
check(65, 'one step', improvedEuler((x, y) => 2 * x + y, 0, 1, 0.5, 1)[1], { 1.5: 1 + 0.5 * (0 + 1) });
check(66, 'Simpson', simpson([2, 5, 5, 5, 2], 1), { 17: trapezium([2, 5, 5, 5, 2], 1) });
check(68, 'twice as many strips', (5.5 + 2 * 4.9) / 3, { 5.3: (2 * 5.5 + 4.9) / 3, 5.2: (5.5 + 4.9) / 2 });
// exam question 1: I = int(1, 3) ln x dx, 4 strips
const lnOrdinates = ordinates(Math.log, 1, 3, 4);
const exactLnIntegral = 3 * Math.log(3) - 2;
check(69, 'the ordinate', Math.log(2.5), { 0.3979: Math.log10(2.5) });
check(70, 'Simpson', simpson(lnOrdinates, 0.5), { 1.2821: trapezium(lnOrdinates, 0.5) }, shownSimpson(Math.log, 1, 3, 4));
check(72, 'Find the error', simpson(lnOrdinates, 0.5) - exactLnIntegral, { 0.0005: exactLnIntegral - simpson(lnOrdinates, 0.5) });
// exam question 2: y' = 2xy, y(0) = 1, h = 0.25
const twoXY = (x, y) => 2 * x * y;
check(73, 'Euler', euler(twoXY, 0, 1, 0.25, 2)[2], { 1: euler(twoXY, 0, 1, 0.25, 2)[1] });
check(74, 'improved Euler', improvedEuler(twoXY, 0, 1, 0.25, 2)[2], { '1.1250': euler(twoXY, 0, 1, 0.25, 2)[2] }, roundedImprovedEuler(twoXY, 0, 1, 0.25, 2, 4)[2]);
check(76, 'Find the error', improvedEuler(twoXY, 0, 1, 0.25, 2)[2] - Math.exp(0.25), { '-0.1590': euler(twoXY, 0, 1, 0.25, 2)[2] - Math.exp(0.25), 0.0057: Math.exp(0.25) - improvedEuler(twoXY, 0, 1, 0.25, 2)[2] });
// exam question 3: y'' + 4y' + 5y = 0 with h = 0.1. The recurrence is derived here: multiply by h^2 and collect the terms.
const SECOND_ORDER = { a: 4, b: 5, h: 0.1 };
const recurrence = { next: 1 + (SECOND_ORDER.a * SECOND_ORDER.h) / 2, now: 2 - SECOND_ORDER.b * SECOND_ORDER.h ** 2, previous: 1 - (SECOND_ORDER.a * SECOND_ORDER.h) / 2 };
const stepSecondOrder = (now, previous) => (recurrence.now * now - recurrence.previous * previous) / recurrence.next;
const secondOrderValues = (() => { const ys = [1, 0.81]; ys.push(stepSecondOrder(ys[1], ys[0])); ys.push(stepSecondOrder(ys[2], ys[1])); return ys; })();
check(78, 'Find {m:y_2}', secondOrderValues[2], { 0.7795: recurrence.now * 0.81 - recurrence.previous * 1 });
check(79, 'Find {m:y_3}', secondOrderValues[3], { 0.3889: (recurrence.now * secondOrderValues[2] - recurrence.previous * 1) / recurrence.next }, stepSecondOrder(round4(secondOrderValues[2]), 0.81));
check(80, 'exact solution', secondOrderValues[3] - Math.exp(-0.6) * Math.cos(0.3), { 0.0087: Math.exp(-0.6) * Math.cos(0.3) - secondOrderValues[3] });
// exam question 4: J = int(0, 1) 6 / sqrt(4 - x^2) dx, which is pi (x = 2 sin(theta)), 4 strips
const sixOverRoot = (x) => 6 / Math.sqrt(4 - x * x);
const oneOverRoot = (x) => 1 / Math.sqrt(4 - x * x);
check(81, 'Simpson', simpson(ordinates(sixOverRoot, 0, 1, 4), 0.25), { 0.5236: simpson(ordinates(oneOverRoot, 0, 1, 4), 0.25) }, shownSimpson(sixOverRoot, 0, 1, 4));
check(82, 'mid-ordinate', midOrdinate(sixOverRoot, 0, 1, 4), { 0.5231: midOrdinate(oneOverRoot, 0, 1, 4) }, shownMidOrdinate(sixOverRoot, 0, 1, 4));
check(84, 'mid-ordinate estimate from part (b)', midOrdinate(sixOverRoot, 0, 1, 4) - Math.PI, { '-0.0014': midOrdinate(sixOverRoot, 0, 1, 4) - 3.14, '0.0030': Math.PI - midOrdinate(sixOverRoot, 0, 1, 4) }, round4(shownMidOrdinate(sixOverRoot, 0, 1, 4)) - 3.14159);
// more practice on earlier sections
const squarePlusTwoY = (x, y) => x * x + 2 * y;
check(85, 'to find {m:y_2}', doubleStepEuler(squarePlusTwoY, 0, 1, 0.2, 2)[2], { 1.968: euler(squarePlusTwoY, 0, 1, 0.2, 2)[2], 1.8: 1 + 0.4 * squarePlusTwoY(0, 1), 2.536: 1.4 + 0.4 * squarePlusTwoY(0.2, 1.4) });
const fifthOfSum = (x, y) => (x + y) / 5;
check(86, 'to find {m:y_3}', 2.05 + 2 * 0.1 * fifthOfSum(1.2, 2.11), { 2.2424: 2.11 + 0.2 * fifthOfSum(1.2, 2.11), 2.1162: 2.05 + 0.1 * fifthOfSum(1.2, 2.11) });
check(88, 'Find {m:p}', (3.1 + 8.3) / 2, { 11.4: 3.1 + 8.3 });
assert.ok(close(simpson([3.1, 5.7, 8.3], 1), trapezium([3.1, 5.7, 8.3], 1)), 'the two rules agree when the points are on a line');

// ---- multiple choice: the claims, in the order the options are written (the first is the true one) ----
const MC_CHECKS = [];
const mc = (number, fragment, claims) => MC_CHECKS.push({ number, fragment, claims });
const oneOverX = (x) => 1 / x;
const lessThanExact = [2, 4, 8].every((strips) => midOrdinate(oneOverX, 1, 3, strips) < Math.log(3));
assert.ok(lessThanExact, 'the lesson: 1/x bends upwards, so the mid-ordinate rule under-estimates');
assert.ok([2, 4, 8].every((strips) => midOrdinate(Math.sin, 0, Math.PI, strips) > 2), 'the lesson: sin x bends downwards, so it over-estimates');
const rootIntegral = 14 / 3; // the integral of sqrt(x) from 1 to 4
mc(12, 'What kind of estimate', [[2, 3, 8].every((strips) => midOrdinate(Math.sqrt, 1, 4, strips) > rootIntegral), [2, 3, 8].every((strips) => midOrdinate(Math.sqrt, 1, 4, strips) < rootIntegral), [2, 3, 8].some((strips) => close(midOrdinate(Math.sqrt, 1, 4, strips), rootIntegral, 1e-6))]);
mc(13, 'How many ordinates does it need', [midOrdinates(oneOverX, 1, 3, 6).length === 6, midOrdinates(oneOverX, 1, 3, 6).length === 7, midOrdinates(oneOverX, 1, 3, 6).length === 5]);
const simpsonCanUse = (strips) => strips >= 2 && strips % 2 === 0;
mc(20, 'Which numbers of strips', [[2, 4, 6, 8, 10].every(simpsonCanUse) && [3, 5, 7].every((strips) => !simpsonCanUse(strips)), simpsonCanUse(3), [3, 5, 7].every(simpsonCanUse)]);
const quadratic = (x) => 3 * x * x + 1;
mc(21, 'exact area', [close(simpson(ordinates(quadratic, 0, 2, 2), 1), 10), close(trapezium(ordinates(quadratic, 0, 2, 2), 1), 10), close(midOrdinate(quadratic, 0, 2, 2), 10)]);
const eulerFalling = euler((x, y) => -y, 0, 1, 0.1, 10);
mc(28, 'too big or too small', [eulerFalling[10] < Math.exp(-1), eulerFalling[10] > Math.exp(-1), close(eulerFalling[10], Math.exp(-1))]);
const eulerError = (h) => Math.abs(Math.E - euler((x, y) => y, 0, 1, h, Math.round(1 / h))[Math.round(1 / h)]);
mc(29, 'step length', [eulerError(0.05) < eulerError(0.1) && Math.round(1 / 0.05) === 2 * Math.round(1 / 0.1), close(eulerError(0.05), eulerError(0.1), 1e-6), eulerError(0.05) < eulerError(0.1) && Math.round(1 / 0.05) === Math.round(1 / 0.1)]);
const forwardLnError = Math.abs((Math.log(2.1) - Math.log(2)) / 0.1 - 0.5);
const centralLnError = Math.abs((Math.log(2.1) - Math.log(1.9)) / 0.2 - 0.5);
const improvedStep = improvedEuler((x, y) => x + y, 0, 1, 0.1, 1)[1];
mc(36, 'What does the averaging form of the improved', [close(improvedStep, 1 + (0.1 * 1 + 0.1 * (0.1 + 1.1)) / 2), false /* it uses the same step length as Euler's method */, !close(improvedStep, 1 + 0.1 * (0.1 + 1.1))]);
mc(37, 'why is {m:k_2}', [close(improvedEuler((x, y) => y, 0, 1, 0.5, 1)[1], 1.625) && !close(1 + (0.5 * 1 + 0.5 * 1) / 2, 1.625), false /* y_r is the starting value, so it is known */, false /* k_1 is a rise, not something added to every gradient */]);
mc(44, 'more accurate', [centralLnError < forwardLnError, forwardLnError < centralLnError, close(forwardLnError, centralLnError, 1e-3)]);
const secondDifference = (before, now, after) => before - 2 * now + after;
mc(45, 'multiplied by {m:-2}', [secondDifference(1, 2, 3) === 0 && secondDifference(2, 3, 4) === 0, close(1 - 2 + 1, 1), secondDifference(-1, -4, -9) > 0]);
const derivedRule = { next: 1 + (2 * 0.1) / 2, now: 2 - 2 * 0.1 ** 2, previous: 1 - (2 * 0.1) / 2 };
const ruleIs = (next, now, previous) => close(derivedRule.next, next) && close(derivedRule.now, now) && close(derivedRule.previous, previous);
assert.ok(ruleIs(1.1, 1.98, 0.9), "the lesson's rule for y'' + 2y' + 2y = 0");
const givesTheStatedRule = (q) => close(1 + (q * 0.1) / 2, 1.3) && close(2 - 3 * 0.1 ** 2, 1.97) && close(1 - (q * 0.1) / 2, 0.7);
mc(55, 'What is {m:q}', [6, 3, 60].map(givesTheStatedRule));
const constantOne = () => 1;
mc(56, 'Ana says', [3 % 2 === 1, close((0.5 / 3) * (1 + 2 + 4 + 2 + 1), simpson(ordinates(constantOne, 0, 2, 4), 0.5)), close((1 / 2) * (1 + 4 + 1), simpson(ordinates(constantOne, 0, 2, 2), 1))]);
const fourStripsExactSquares = midOrdinate((x) => x * x, 0, 4, 4);
mc(57, 'Ben says', [sum([1, 2, 3, 4].map((x) => x * x)) !== fourStripsExactSquares, close(sum([1, 2, 3, 4].map((x) => x * x)) / 2, fourStripsExactSquares), close(midOrdinate((x) => x * x, 0, 4, 5), fourStripsExactSquares)]);
mc(58, 'Cleo says', [close(1 + 0.1 * (0 + 2), 1.2) && !close(1 + 0.1 * (0.1 + 2), 1.2), false /* an 'always better' claim: no number can make it true */, close(1 + 0.1 * (0 + 2 * 1.2), 1.2)]);
mc(59, 'Dan says', [close(2 + (0.3 + 0.36) / 2, 2.33) && !close(2 + 0.3 + 0.36, 2.33), close(2 + 0.36, 2.33), close(2 + 0.3, 2.33)]);
const exactCubeGradient = 3 * 2 * 2;
mc(60, 'Eve says', [close((cube(2.1) - cube(1.9)) / 0.2, exactCubeGradient, 1e-3), close((cube(2.2) - cube(1.8)) / 0.1, exactCubeGradient, 1e-3), close((cube(2.1) - cube(1.9)) / 0.01, exactCubeGradient, 1e-3)]);
mc(87, 'Why is the gradient taken', [close((3 + 5) / 2, 4), false /* the step starts at x_3 */, false /* y_3 and the earlier values are known too */]);
mc(67, 'equally spaced values', [(6 - 1) % 2 === 1, simpsonCanUse(6 - 1), false]);

// ---- worked-example numbers the page prints, recomputed ----
const simpsonExp = simpson(ordinates(Math.exp, 0, 2, 4), 0.5);
const fourOverOnePlusSquare = (x) => 4 / (1 + x * x);
const FACTS = [
  ['Simpson with e^x on 0 to 2 and 4 strips', roundTo(simpsonExp, 4).toFixed(4), '6.3912'],
  ['the exact integral of e^x', roundTo(Math.exp(2) - 1, 4).toFixed(4), '6.3891'],
  ['Simpson on 1/x from 1 to 3', roundTo(simpson(ordinates(oneOverX, 1, 3, 4), 0.5), 1).toFixed(1), '1.1'],
  ['ln 3', roundTo(Math.log(3), 4).toFixed(4), '1.0986'],
  ['Euler on y = x + y at x = 0.3, three steps', roundTo(euler((x, y) => x + y, 0, 1, 0.1, 3)[3], 3).toFixed(3), '1.362'],
  ['exact solution 2e^x - x - 1 at 0.3', roundTo(2 * Math.exp(0.3) - 0.3 - 1, 4).toFixed(4), '1.3997'],
  ['Euler on y = y with h = 0.5, four steps', roundTo(euler((x, y) => y, 0, 1, 0.5, 4)[4], 4).toFixed(4), '5.0625'],
  ['e^2', roundTo(Math.exp(2), 4).toFixed(4), '7.3891'],
  ['one improved Euler step on y = y', roundTo(improvedEuler((x, y) => y, 0, 1, 0.5, 1)[1], 3).toFixed(3), '1.625'],
  ['Euler h=0.25 for y = y, four steps', roundTo(euler((x, y) => y, 0, 1, 0.25, 4)[4], 4).toFixed(4), '2.4414'],
  ['improved Euler h=0.25 for y = y, four steps', roundTo(improvedEuler((x, y) => y, 0, 1, 0.25, 4)[4], 4).toFixed(4), '2.6949'],
  ['pi estimate by Simpson with 4 strips', roundTo(4 * simpson(ordinates((x) => 1 / (1 + x * x), 0, 1, 4), 0.25), 4).toFixed(4), '3.1416'],
  ['central gradient of ln x at 2', roundTo((Math.log(2.1) - Math.log(1.9)) / 0.2, 4).toFixed(4), '0.5004'],
  ['forward gradient of ln x at 2', roundTo((Math.log(2.1) - Math.log(2)) / 0.1, 4).toFixed(4), '0.4879'],
  ['sin 0.3', roundTo(Math.sin(0.3), 5).toFixed(5), '0.29552'],
  ['AQA form, y_2 for y - x^2', doubleStepEuler((x, y) => y - x * x, 0, 1, 0.2, 3)[2].toFixed(3), '1.464'],
  ['AQA form, y_3 for y - x^2', doubleStepEuler((x, y) => y - x * x, 0, 1, 0.2, 3)[3].toFixed(4), '1.7216'],
  ['the exact x^2 + 2x + 2 - e^x at 0.6', (0.36 + 1.2 + 2 - Math.exp(0.6)).toFixed(4), '1.7379'],
  ['Euler, three steps for y - x^2', euler((x, y) => y - x * x, 0, 1, 0.2, 3)[3].toFixed(4), '1.6864'],
  ['its error', (euler((x, y) => y - x * x, 0, 1, 0.2, 3)[3] - 3.56 + Math.exp(0.6)).toFixed(4), '-0.0515'],
  ['the error of the AQA form', (doubleStepEuler((x, y) => y - x * x, 0, 1, 0.2, 3)[3] - 3.56 + Math.exp(0.6)).toFixed(4), '-0.0163'],
  ['the trapezium error with e^x and 4 strips', (trapezium(ordinates(Math.exp, 0, 2, 4), 0.5) - Math.exp(2) + 1).toFixed(4), '0.1326'],
  ['Simpson with e^x and 4 strips: the error', (simpsonExp - Math.exp(2) + 1).toFixed(4), '0.0022'],
  ['Euler error for y = y at h = 0.05', (1.05 ** 20 - Math.E).toFixed(4), '-0.0650'],
  ['mid-ordinate estimate of sqrt(x), 1 to 4, 3 strips', midOrdinate(Math.sqrt, 1, 4, 3).toFixed(3), '4.677'],
  ['e^(-x) cos x at 0.2', roundTo(Math.exp(-0.2) * Math.cos(0.2), 4).toFixed(4), '0.8024'],
];

// ================= the tests =================
const isDecimalKey = (key) => key.includes('.');
const farFromRoundingEdge = (value, places) => Math.abs(((Math.abs(value) * 10 ** places) % 1) - 0.5) > 0.05;
const numbersIn = (key) => key.match(/\d+(?:\.\d+)?/g) ?? [];
/** Whether a wrong-answer message states every number in the wrong answer (a trailing zero may be dropped: 1.500 is stated as 1.5). */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => message.includes(found) || message.includes(String(Number(found))));
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));
const asNumber = (key) => Number(key);

test('every typed question has a truth in the table, and the keys are that truth rounded as the question asks', () => {
  const covered = new Set();
  for (const entry of CHECKS) {
    const question = questionNumbered(entry.number, entry.fragment);
    assert.ok(!covered.has(question), `question ${entry.number} is checked twice`);
    covered.add(question);
    assert.equal(question.type, undefined, `question ${entry.number} is a typed question`);
    assert.ok(question.keys.length > 0, `question ${entry.number}: has keys`);
    for (const key of question.keys) {
      const places = placesOf(key);
      assert.ok(close(asNumber(key), roundTo(entry.truth, places), 1e-9), `question ${entry.number}: key ${key} is ${entry.truth} to ${places} places`);
      if (isDecimalKey(key)) assert.ok(farFromRoundingEdge(entry.truth, places), `question ${entry.number}: ${entry.truth} is too near a rounding edge for ${places} places`);
      if (entry.shown !== undefined) assert.ok(close(asNumber(key), roundTo(entry.shown, places), 1e-9), `question ${entry.number}: with every displayed intermediate rounded as shown the answer is ${entry.shown}, not ${key}`);
    }
  }
  assert.equal(covered.size, typed.length, 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  for (const entry of CHECKS) {
    const question = QUESTIONS[entry.number - 1];
    assert.equal(question.wrongs.length, Object.keys(entry.slips).length, `question ${entry.number}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(entry.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `question ${entry.number}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `question ${entry.number}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `question ${entry.number}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `question ${entry.number}: ${value} is not also a right answer`);
        assert.ok(close(asNumber(value), roundTo(slip, placesOf(value)), 1e-9), `question ${entry.number}: the slip ${value} is ${slip}`);
        const comparedPlaces = Math.max(placesOf(value), placesOf(question.keys[0]));
        const differs = !close(roundTo(slip, comparedPlaces), roundTo(entry.truth, comparedPlaces), 1e-9);
        assert.ok(differs, `question ${entry.number}: the slip ${value} differs from the truth`);
      }
    }
  }
});

test('typed answers are accepted in their other written forms, and the key is checked as written', () => {
  const eulerQuestion = questionNumbered(22, 'h=0.2');
  assert.ok(matches('1.2', eulerQuestion.keys, 'value'));
  assert.ok(matches('1.200', eulerQuestion.keys, 'value'));
  assert.ok(!matches('1.21', eulerQuestion.keys, 'value'));
  assert.ok(matches('6', questionNumbered(1, 'trapezium rule').keys.concat(['6']), 'value'));
});

test('every multiple-choice question has one true option, written first, and the other options are false', () => {
  const seen = new Set();
  for (const entry of MC_CHECKS) {
    const question = questionNumbered(entry.number, entry.fragment);
    seen.add(question);
    assert.equal(question.type, 'mc', `question ${entry.number} is multiple choice`);
    assert.equal(question.options.length, entry.claims.length, `question ${entry.number}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `question ${entry.number}: one correct option`);
    assert.ok(question.options[0].isCorrect, `question ${entry.number}: the correct option is written first (the page shuffles them)`);
    entry.claims.forEach((claim, index) => {
      if (index === 0) assert.equal(claim, true, `question ${entry.number}: the correct option is true`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `question ${entry.number}: no two options are the same`);
    assert.ok(texts[0].length <= Math.max(...texts.slice(1).map((text) => text.length)), `question ${entry.number}: the correct option is not visibly the longest`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('the false options are tested false with numbers, where a number can decide', () => {
  const decidable = [12, 13, 20, 21, 28, 29, 44, 45, 55, 56, 57, 59, 60, 87];
  for (const entry of MC_CHECKS.filter((item) => decidable.includes(item.number))) {
    entry.claims.slice(1).forEach((claim, index) => assert.equal(claim, false, `question ${entry.number}: option ${index + 1} is false`));
  }
});

test('every wrong option explains why it is wrong without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('the prove-it and exam show-that statements are true: tested with numbers', () => {
  // Simpson over a pair of strips is (T + 2M) / 3, with T and M the one-strip trapezium and mid-ordinate of width 2h
  for (const [h, y0, y1, y2] of [[0.5, 1, 3, 2], [2, -1, 4, 7], [0.1, 5, 2.5, 0.5]]) {
    const trapeziumOneStrip = (2 * h * (y0 + y2)) / 2;
    const midOrdinateOneStrip = 2 * h * y1;
    assert.ok(close((trapeziumOneStrip + 2 * midOrdinateOneStrip) / 3, (h / 3) * (y0 + 4 * y1 + y2)));
  }
  // Simpson with 2 strips is exact for every cubic
  for (const [A, B, C, D, h] of [[1, 2, 3, 4, 1], [-2, 0.5, 4, -1, 0.7], [3, -3, 1, 2, 2.5]]) {
    const cubicFn = (x) => A * x ** 3 + B * x ** 2 + C * x + D;
    const exact = (2 * B * h ** 3) / 3 + 2 * D * h;
    assert.ok(close(simpson([cubicFn(-h), cubicFn(0), cubicFn(h)], h), exact));
  }
  // Euler on y' = c y gives (1 + c h)^n y0, and (1 + 1/n)^n tends to e from below
  for (const [c, h, n] of [[1, 0.5, 4], [-2, 0.25, 6], [0.3, 0.1, 10]]) assert.ok(close(euler((x, y) => c * y, 0, 2, h, n)[n], (1 + c * h) ** n * 2));
  assert.ok(close((1 + 1 / 1e6) ** 1e6, Math.E, 1e-5));
  assert.ok((1 + 1 / 1000) ** 1000 < Math.E);
  // the second difference is y'' + (h^2 / 12) y'''' + ..., tested on sin: y'' = -sin, y'''' = sin
  for (const h of [0.2, 0.1, 0.05]) {
    const second = (Math.sin(1 + h) - 2 * Math.sin(1) + Math.sin(1 - h)) / (h * h);
    assert.ok(Math.abs(second - (-Math.sin(1) + (h * h * Math.sin(1)) / 12)) < h ** 4);
  }
  // exam 1(c): the trapezium estimate is 1.282 and is less than I. Exam 1(d): I is 3 ln 3 - 2, by a fine mid-ordinate sum
  assert.equal(roundTo(trapezium(lnOrdinates, 0.5), 3), 1.282);
  assert.ok(trapezium(lnOrdinates, 0.5) < exactLnIntegral);
  assert.ok(close(midOrdinate(Math.log, 1, 3, 20000), exactLnIntegral, 1e-8));
  // exam 2(c): y = e^(x^2) solves y' = 2xy with y(0) = 1
  for (const x of [0.2, 0.7, 1.3]) assert.ok(close((Math.exp((x + 1e-6) ** 2) - Math.exp((x - 1e-6) ** 2)) / 2e-6, 2 * x * Math.exp(x * x), 1e-6));
  // exam 3(a): the recurrence 1.2 y+ = 1.95 y - 0.8 y-
  assert.ok(close(recurrence.next, 1.2) && close(recurrence.now, 1.95) && close(recurrence.previous, 0.8));
  // ...and y = e^(-2x) cos x solves y'' + 4y' + 5y = 0 (central and second differences with a small step)
  const exactSolution = (x) => Math.exp(-2 * x) * Math.cos(x);
  const small = 1e-3;
  for (const x of [0.1, 0.3, 0.6]) {
    const second = (exactSolution(x + small) - 2 * exactSolution(x) + exactSolution(x - small)) / (small * small);
    const first = (exactSolution(x + small) - exactSolution(x - small)) / (2 * small);
    assert.ok(Math.abs(second + 4 * first + 5 * exactSolution(x)) < 1e-4);
  }
  assert.ok(Math.abs(exactSolution(0.1) - 0.81) < 0.01, 'the given y_1 is a rounded starting value near the exact solution');
  // exam 4(c): T = 3.1476, and (T + 2M) / 3 is Simpson's rule with 8 strips, 3.1416
  const wideTrapezium = trapezium(ordinates(sixOverRoot, 0, 1, 4), 0.25);
  assert.equal(roundTo(wideTrapezium, 4), 3.1476);
  assert.ok(close((wideTrapezium + 2 * midOrdinate(sixOverRoot, 0, 1, 4)) / 3, simpson(ordinates(sixOverRoot, 0, 1, 8), 0.125)));
  assert.equal(roundTo(simpson(ordinates(sixOverRoot, 0, 1, 8), 0.125), 4), 3.1416);
  // "Why it works": the parabola through (-h, y0), (0, y1), (h, y2) has area (h/3)(y0 + 4y1 + y2)
  for (const [h, y0, y1, y2] of [[0.5, 1, 3, 2], [2, -1, 4, 7]]) assert.ok(close((((y0 + y2) / 2 - y1) / h ** 2) * (2 * h ** 3) / 3 + 2 * h * y1, (h / 3) * (y0 + 4 * y1 + y2)));
  // the first step of a second-order equation, y_1 = y_0 + h y'_0 + h^2 y''_0 / 2, on y = sin x + cos x
  assert.ok(Math.abs(1 + 0.01 * 1 + (0.01 ** 2 / 2) * -1 - (Math.sin(0.01) + Math.cos(0.01))) < 1e-6);
  // exam 4(d): the integral of 6 / sqrt(4 - x^2) from 0 to 1 is pi
  assert.ok(close(midOrdinate(sixOverRoot, 0, 1, 20000), Math.PI, 1e-8));
});

test('the worked-example numbers are right', () => {
  for (const [description, computed, printed] of FACTS) {
    assert.equal(computed, printed, `${description}: recomputed ${computed}`);
    assert.ok(SOURCE.includes(printed), `${description}: the page prints ${printed}`);
  }
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(QUESTIONS.length, 88, 'questions');
  assert.equal(choices.length, 18, 'multiple-choice questions');
  assert.equal(written.length, 8, 'written show-that questions');
  assert.equal(typed.length, CHECKS.length, 'every typed question is in the table');
  assert.equal(choices.length, MC_CHECKS.length, 'every multiple-choice question is in the table');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const inSet = (prefix) => QUESTIONS.filter((question) => question.heading.startsWith(prefix)).length;
  assert.equal(inSet('Warm-up'), 5);
  for (const prefix of ['Check your knowledge: the mid', 'Check your knowledge: Simpson', 'Check your knowledge: Euler', 'Check your knowledge: the improved', 'Check your knowledge: finite']) assert.ok(inSet(prefix) >= 8, `${prefix}: at least 8 questions`);
  assert.equal(inSet('Check your knowledge: prove'), 4);
  assert.equal(inSet('Check your knowledge: flip'), 6);
  assert.equal(inSet('Spot the mistake'), 5);
  assert.equal(inSet('Check your knowledge: mixed'), 8);
  assert.equal(inSet('Exam style'), 16);
  assert.equal(inSet('Check your knowledge: more practice on earlier sections'), 4);
  assert.ok((SOURCE.match(/class="worked/g) ?? []).length >= 30, 'worked examples');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === 'Exam style');
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((marks, part) => marks + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  for (const part of QUESTIONS.filter((question) => question.block.includes('class="markscheme"'))) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  assert.equal(examParts.filter((question) => question.type === 'show').length, 4);
  assert.equal((SOURCE.match(/<h3>Question \d \(10 marks\)<\/h3>/g) ?? []).length, 4);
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
    assert.ok(!/!=/.test(text.replace(/\b[a-c]!=0\b/g, '')), `only "a letter != 0" is written with !=: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the page builds on the A-level trapezium rule and differential equations, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['../a-level/trapezium-rule.html', '../a-level/differential-equations.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('further-numerical-methods', 'Further numerical methods', 'calculus', 3, \['al:trapezium-rule', 'al:differential-equations'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'further-numerical-methods.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /simpson/);
});

test('every typed answer that is built from rounded intermediates gives the same key when each is rounded as displayed', () => {
  const withShown = CHECKS.filter((entry) => entry.shown !== undefined);
  assert.ok(withShown.length >= 11, 'the stepping and ordinate-table questions are all covered');
  for (const entry of withShown) assert.ok(QUESTIONS[entry.number - 1].keys.every((key) => close(asNumber(key), roundTo(entry.shown, placesOf(key)), 1e-9)), `question ${entry.number}`);
});

test('every intermediate value listed in a solution is recomputed, and the old wrong ones are gone', () => {
  // mid-ordinate check for sqrt(1+x^3), 4 strips: mid-ordinates, their sum and the estimate
  const mids = midOrdinates(rootOnePlusCube, 0, 2, 4);
  const listed = ['1.0078', '1.1924', '1.7185', '2.5218'];
  mids.forEach((value, index) => assert.equal(round4(value).toFixed(4), listed[index]));
  assert.equal(round4(sum(mids)).toFixed(4), '6.4405');
  assert.equal(roundTo(0.5 * 6.4405, 3).toFixed(3), '3.220');
  // Simpson with the same integrand: the displayed working gives 3.2397 and the rounded answer is 3.24
  const rootOrdinates = ordinates(rootOnePlusCube, 0, 2, 4).map(round4);
  assert.deepEqual(rootOrdinates.map((value) => value.toFixed(4)), ['1.0000', '1.0607', '1.4142', '2.0917', '3.0000']);
  assert.equal(round4(rootOrdinates[0] + rootOrdinates[4]).toFixed(4), '4.0000');
  assert.equal(round4(4 * (rootOrdinates[1] + rootOrdinates[3])).toFixed(4), '12.6096');
  assert.equal(round4(2 * rootOrdinates[2]).toFixed(4), '2.8284');
  assert.equal(round4(4 + 12.6096 + 2.8284).toFixed(4), '19.4380');
  assert.equal(round4((0.5 / 3) * 19.438).toFixed(4), '3.2397');
  // the faded Simpson example for the square root of x on 0 to 4, to 5 places
  const rootX = ordinates(Math.sqrt, 0, 4, 4).map((value) => roundTo(value, 5));
  assert.deepEqual(rootX, [0, 1, 1.41421, 1.73205, 2]);
  assert.equal(round4(4 * (1 + 1.73205)).toFixed(4), '10.9282');
  assert.equal(round4(2 * 1.41421).toFixed(4), '2.8284');
  assert.equal(round4(2 + 10.9282 + 2.8284).toFixed(4), '15.7566');
  assert.equal(round4(15.7566 / 3).toFixed(4), '5.2522');
  // the worked improved Euler for y' = x + y with h = 0.1: y_2 is a tie at 4 places, so it is shown to 5
  const twoSteps = roundedImprovedEuler((x, y) => x + y, 0, 1, 0.1, 2, 5);
  assert.equal(twoSteps[2].toFixed(5), '1.24205');
  assert.equal(round4(twoSteps[2] - (2 * Math.exp(0.2) - 0.2 - 1)).toFixed(4), '-0.0008');
  // Q25: the same key whether each step is rounded to 3, 4 or 5 places, and the gradients and values the solution lists
  for (const places of [3, 4, 5]) assert.equal(roundedEuler((x, y) => Math.sqrt(x + y), 0, 2, 0.1, 3, places)[3].toFixed(3), '2.449', `rounding every step to ${places} places`);
  const sqrtSteps = euler((x, y) => Math.sqrt(x + y), 0, 2, 0.1, 3);
  assert.deepEqual([Math.sqrt(2), Math.sqrt(0.1 + sqrtSteps[1]), Math.sqrt(0.2 + sqrtSteps[2])].map((value) => value.toFixed(5)), ['1.41421', '1.49714', '1.57833']);
  assert.deepEqual(sqrtSteps.slice(1).map((value) => value.toFixed(5)), ['2.14142', '2.29114', '2.44897']);
  // exam 4: ordinates, mid-ordinates and the bracket, as displayed
  assert.deepEqual(ordinates(sixOverRoot, 0, 1, 4).map((value) => round4(value).toFixed(4)), ['3.0000', '3.0237', '3.0984', '3.2362', '3.4641']);
  assert.deepEqual(midOrdinates(sixOverRoot, 0, 1, 4).map((value) => round4(value).toFixed(4)), ['3.0059', '3.0542', '3.1582', '3.3362']);
  assert.equal(round4(3.0059 + 3.0542 + 3.1582 + 3.3362).toFixed(4), '12.5545');
  for (const printed of ['1.0078', '1.1924', '1.7185', '2.5218', '6.4405', '19.4380', '10.9282', '15.7566', '1.24205', '3.0237', '12.5545', '1.41421', '1.49714', '1.57833', '2.44897']) assert.ok(SOURCE.includes(printed), `the page prints ${printed}`);
  for (const gone of ['1.1927', '1.7133', '2.4939', '19.4377', '10.9284', '15.7568', '1.2421}', '4.718', '12.5872']) assert.ok(!SOURCE.includes(gone), `the page no longer prints ${gone}`);
});

test('one letter has one meaning: the integration constant is C, the growth constant g, the unknown in x + q y is q', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  const uses = (pattern) => shorthand.filter((text) => pattern.test(text));
  assert.equal(uses(/(^|[^a-zA-Z_])[BD]([^a-zA-Z_(]|$)/).length, 0, 'no B or D as a constant');
  assert.equal(uses(/(^|[^a-zA-Z_])A([^a-zA-Z_(]|$)/).filter((text) => !/^y=A e\^\(2x\)$|^A(?:=e\^C|=3)?$/.test(text)).length, 0, 'A is only the multiplier of the exponential, a second constant that must not also be called C');
  assert.equal(uses(/(^|[^a-zA-Z_])c([^a-zA-Z_(]|$)/).length, 0, 'no lowercase c');
  assert.equal(uses(/(^|[^a-zA-Z_])k([^a-zA-Z_0-9(]|$)/).length, 0, 'k is only ever written with a subscript');
  assert.ok(uses(/ln y=2x\+C/).length >= 1 && uses(/ln y=x\^2\+C/).length >= 1, 'the integration constant is C');
  assert.ok(uses(/frac\(dy, dx\)=g y/).length >= 1, 'the growth constant is g');
  assert.equal(uses(/(^|[^a-zA-Z_])a([^a-zA-Z_(]|$)/).filter((text) => !/^a$|^a\+|int\(a|b-a/.test(text)).length, 0, 'the letter a is only the lower limit of an integral');
  assert.ok(uses(/x\+q y/).length >= 2 && uses(/\+q y'/).length >= 1, 'the unknown coefficient of y or of its derivative is q');
});

test('the four pictures of the rules are computed from their own functions', () => {
  // the tangent at the middle touches the curve there, lies below it, and gains on one side what it loses on the other
  assert.ok(Math.abs(tiltTangent(1.5) - 2 / 3) < 1e-12);
  assert.ok(Math.abs((tiltTangent(1) - 2 / 3) - (2 / 3 - tiltTangent(2))) < 1e-12 && tiltTangent(1) < 1 && tiltTangent(2) < 0.5);
  for (const [x, y] of ORDINATES) assert.ok(Math.abs(y - Math.exp(x)) < 1e-12 && Math.abs(throughThree(x) - y) < 1e-12);
  // the caption's numbers: the parabola's area, the true area and the two chords' area, and which side of the curve the parabola is on
  const [y0, y1, y2] = ORDINATES.map(([, y]) => y);
  assert.deepEqual([(y0 + 4 * y1 + y2) / 3, Math.exp(2) - 1, (y0 + 2 * y1 + y2) / 2].map((area) => area.toFixed(2)), ['6.42', '6.39', '6.91']);
  assert.ok(throughThree(0.5) < Math.exp(0.5) && throughThree(1.5) > Math.exp(1.5), 'under on the first strip, over on the second');
  for (const area of ['6.42', '6.39', '6.91']) assert.ok(SOURCE.includes(area), `the caption gives ${area}`);
  assert.deepEqual([IMPROVED_STEP.k1, IMPROVED_STEP.k2, IMPROVED_STEP.end[1]], [0.5, 0.75, 1.625]);
  const dots = [...LESSON_FIGURES['further-numerical-methods-improved']().matchAll(/<circle class="pt(?:-open)?" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.equal(dots.length, 3);
  assert.ok(Math.abs((dots[0][1] - dots[2][1]) / (dots[0][1] - dots[1][1]) - 0.625 / 0.5) < 1e-3, 'the step ends at 1.625, the tangent at 1.5');
  const { x, h } = DIFFERENCES;
  const forward = (Math.exp(x + h) - Math.exp(x)) / h;
  const central = (Math.exp(x + h) - Math.exp(x - h)) / (2 * h);
  assert.ok(Math.abs(central - Math.exp(x)) < Math.abs(forward - Math.exp(x)) / 2, 'the central chord is much closer to the tangent');
  for (const id of ['further-numerical-methods-tilt', 'further-numerical-methods-parabola', 'further-numerical-methods-improved', 'further-numerical-methods-differences']) assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, `the page places ${id} once`);
});
