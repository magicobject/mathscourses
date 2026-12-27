// The Cumulative distribution functions, medians and quartiles topic page
// (src/pages/courses/further-statistics/cumulative-distribution-functions.html): every answer key, wrong-answer value,
// faded blank and printed number is recomputed here from the density or cumulative function in the question, by formula
// (not read back from the page). Every closed-form F is checked against Simpson's rule on its density (so a slip in either
// shows), and every median, quartile and percentile is found by bisection on F, not by the algebra the page prints. The
// algebraic keys (in x) are run through the page's own answer checker, which must accept the equivalent forms and refuse
// the slips (docs/further-statistics-plan.md, section 5.6, "Algebraic keys in x").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, parcelDensity, parcelCumulative, PARCEL_AREAS, medianDensity, medianCumulative, MEDIAN_OF_EXAMPLE } from '../src/book/fstats/figures/cumulative-distribution-functions.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/cumulative-distribution-functions.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/cumulative-distribution-functions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, hatchedStretchesOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'cumulative-distribution-functions.html'), 'utf8');

// ---- independent tools ------------------------------------------------------------------------------------------
/** Simpson's rule with 2000 strips. */
const simpson = (f, a, b, strips = 2000) => {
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
/**
 * A density `f` on [from, to] (with any joins) and its closed-form cumulative function `F` agree: F is 0 at the start and
 * 1 at the end, never decreases, and equals the integral of f at 25 points. `atom` is probability held at `from`.
 */
const assertCumulative = (name, f, F, from, to, { joins = [], atom = 0 } = {}) => {
  assert.ok(Math.abs(F(from) - atom) < 1e-12, `${name}: F at the start is ${F(from)}`);
  assert.ok(Math.abs(F(to) - 1) < 1e-12, `${name}: F at the end is ${F(to)}`);
  let previous = -Infinity;
  for (let i = 0; i <= 200; i += 1) {
    const x = from + ((to - from) * i) / 200;
    assert.ok(f(x) >= -1e-12 && F(x) >= previous - 1e-12, `${name}: f or F goes the wrong way at ${x}`);
    previous = F(x);
  }
  for (let i = 1; i <= 25; i += 1) {
    const x = from + ((to - from) * i) / 25;
    assert.ok(Math.abs(atom + integral(f, from, x, joins) - F(x)) < 1e-9, `${name}: F disagrees with the integral of f at ${x}`);
  }
};
/** The x in [from, to] with F(x) = target, by bisection (F never decreases): no algebra. */
const solve = (F, target, from, to) => {
  let low = from;
  let high = to;
  for (let i = 0; i < 200; i += 1) { const mid = (low + high) / 2; if (F(mid) < target) low = mid; else high = mid; }
  return (low + high) / 2;
};
const exact = (value) => String(Number(value.toFixed(9)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const nearBoundary = (value, places) => { const scaled = Math.abs(value) * 10 ** places; return Math.abs(scaled - Math.floor(scaled) - 0.5) < 1e-6; };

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
/** Keys that are also an earlier example's result, each on a different distribution and asked a different way: [question text]. */
const KEYS_ALSO_EARLIER_RESULTS = {};

// The cumulative functions and densities, each with its closed form checked against the integral of its density.
const parcel = { f: (x) => (x < 1 || x > 5 ? 0 : x / 12), F: (x) => (x <= 1 ? 0 : x >= 5 ? 1 : (x * x - 1) / 24) };
const lin98 = { f: (x) => (x < 0 || x > 14 ? 0 : x / 98), F: (x) => (x <= 0 ? 0 : x >= 14 ? 1 : (x * x) / 196) };
const lin50 = { f: (x) => (x < 0 || x > 10 ? 0 : x / 50), F: (x) => (x <= 0 ? 0 : x >= 10 ? 1 : (x * x) / 100) };
const quad26 = { f: (x) => (x < 1 || x > 3 ? 0 : (3 * x * x) / 26), F: (x) => (x <= 1 ? 0 : x >= 3 ? 1 : (x ** 3 - 1) / 26) };
const lin25 = { f: (x) => (x < 0 || x > 5 ? 0 : (2 * x) / 25), F: (x) => (x <= 0 ? 0 : x >= 5 ? 1 : (x * x) / 25) };
const quad125 = { f: (x) => (x < 0 || x > 5 ? 0 : (3 * x * x) / 125), F: (x) => (x <= 0 ? 0 : x >= 5 ? 1 : x ** 3 / 125) };
const quint32 = { f: (x) => (x < 0 || x > 2 ? 0 : (5 * x ** 4) / 32), F: (x) => (x <= 0 ? 0 : x >= 2 ? 1 : x ** 5 / 32) };
const shifted8 = { f: (x) => (x < 1 || x > 5 ? 0 : (x - 1) / 8), F: (x) => (x <= 1 ? 0 : x >= 5 ? 1 : ((x - 1) ** 2) / 16) };
const cubic27 = { f: (x) => (x < 0 || x > 3 ? 0 : (x * x) / 9), F: (x) => (x <= 0 ? 0 : x >= 3 ? 1 : x ** 3 / 27) };
const smooth = { f: (x) => (x < 0 || x > 1 ? 0 : 6 * x - 6 * x * x), F: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 3 * x * x - 2 * x ** 3) };
const quartic625 = { f: (x) => (x < 0 || x > 5 ? 0 : (4 * x ** 3) / 625), F: (x) => (x <= 0 ? 0 : x >= 5 ? 1 : x ** 4 / 625) };
const dome16 = { f: (x) => (x < 0 || x > 4 ? 0 : (8 - 2 * x) / 16), F: (x) => (x <= 0 ? 0 : x >= 4 ? 1 : (8 * x - x * x) / 16) };
const quad64 = { f: (x) => (x < 0 || x > 8 ? 0 : (16 - 2 * x) / 64), F: (x) => (x <= 0 ? 0 : x >= 8 ? 1 : (x * (16 - x)) / 64) };
const cubic64 = { f: (x) => (x < 0 || x > 4 ? 0 : (3 * x * x) / 64), F: (x) => (x <= 0 ? 0 : x >= 4 ? 1 : x ** 3 / 64) };
const square49 = { f: (x) => (x < 0 || x > 7 ? 0 : (2 * x) / 49), F: (x) => (x <= 0 ? 0 : x >= 7 ? 1 : (x * x) / 49) };
const quartic81 = { f: (x) => (x < 0 || x > 3 ? 0 : (4 * x ** 3) / 81), F: (x) => (x <= 0 ? 0 : x >= 3 ? 1 : x ** 4 / 81) };
const sixth = { f: (x) => (x < 0 || x > 2 ? 0 : (2 * x + 1) / 6), F: (x) => (x <= 0 ? 0 : x >= 2 ? 1 : (x * x + x) / 6) };
const mean = { f: medianDensity, F: medianCumulative };
const cubic37 = { f: (x) => (x < 3 || x > 4 ? 0 : (3 * x * x) / 37), F: (x) => (x <= 3 ? 0 : x >= 4 ? 1 : (x ** 3 - 27) / 37) };
const cubic10 = { f: (x) => (x < 0 || x > 2 ? 0 : (3 * x * x + 1) / 10), F: (x) => (x <= 0 ? 0 : x >= 2 ? 1 : (x ** 3 + x) / 10) };
const reversed64 = { f: (x) => (x < 0 || x > 4 ? 0 : (3 * (4 - x) ** 2) / 64), F: (x) => (x <= 0 ? 0 : x >= 4 ? 1 : 1 - (4 - x) ** 3 / 64) };
const inverted25 = { f: (x) => (x < 0 || x > 5 ? 0 : (10 - 2 * x) / 25), F: (x) => (x <= 0 ? 0 : x >= 5 ? 1 : (x * (10 - x)) / 25) };
const response = { f: (x) => (x < 0 || x > 4 ? 0 : (x + 3) / 20), F: (x) => (x <= 0 ? 0 : x >= 4 ? 1 : (x * x + 6 * x) / 40) };
const cubic15 = { f: (x) => (x < 1 || x > 4 ? 0 : (2 * x) / 15), F: (x) => (x <= 1 ? 0 : x >= 4 ? 1 : (x * x - 1) / 15) };
const quartic16 = { f: (x) => (x < 0 || x > 2 ? 0 : (x ** 3) / 4), F: (x) => (x <= 0 ? 0 : x >= 2 ? 1 : x ** 4 / 16) };
const cubicWorked = { f: (x) => (x < 0 || x > 2 ? 0 : (6 * x - 3 * x * x) / 4), F: (x) => (x <= 0 ? 0 : x >= 2 ? 1 : (3 * x * x - x ** 3) / 4) };
const forty8 = { f: (x) => (x < 1 || x > 7 ? 0 : x / 24), F: (x) => (x <= 1 ? 0 : x >= 7 ? 1 : (x * x - 1) / 48) };
const hundred = { f: (x) => (x < 0 || x > 10 ? 0 : x / 50), F: (x) => (x <= 0 ? 0 : x >= 10 ? 1 : (x * x) / 100) };
const kinked = { f: (x) => (x < 0 || x > 5 ? 0 : x <= 3 ? (2 * x) / 15 : (5 - x) / 5), F: (x) => (x <= 0 ? 0 : x >= 5 ? 1 : x <= 3 ? (x * x) / 15 : x - (x * x) / 10 - 1.5), joins: [3] };
const stepsEighth = { f: (x) => (x < 0 || x > 6 ? 0 : x <= 2 ? x / 4 : 1 / 8), F: (x) => (x <= 0 ? 0 : x >= 6 ? 1 : x <= 2 ? (x * x) / 8 : (x + 2) / 8), joins: [2] };
const stepsTenth = { f: (x) => (x < 0 || x > 8 ? 0 : x <= 2 ? 0.2 : 0.1), F: (x) => (x <= 0 ? 0 : x >= 8 ? 1 : x <= 2 ? 0.2 * x : 0.1 * x + 0.2), joins: [2] };
const stepsRising = { f: (x) => (x < 0 || x > 8 ? 0 : x <= 4 ? (3 * x) / 32 : (8 - x) / 32), F: (x) => (x <= 0 ? 0 : x >= 8 ? 1 : x <= 4 ? (3 * x * x) / 64 : 1 - (8 - x) ** 2 / 64), joins: [4] };
const stepsFaded = { f: (x) => (x < 0 || x > 6 ? 0 : x <= 1 ? 0.3 : 0.14), F: (x) => (x <= 0 ? 0 : x >= 6 ? 1 : x <= 1 ? 0.3 * x : 0.3 + 0.14 * (x - 1)), joins: [1] };
const formTime = { f: (x) => (x < 0 || x > 10 ? 0 : x <= 4 ? x / 20 : (10 - x) / 30), F: (x) => (x <= 0 ? 0 : x >= 10 ? 1 : x <= 4 ? (x * x) / 40 : 1 - (10 - x) ** 2 / 60), joins: [4] };
// part discrete, part continuous: `atom` is probability at x = 0, then a density on (0, to]
const waiting = { f: (x) => (x <= 0 || x > 4 ? 0 : (7 * x) / 80), F: (x) => (x < 0 ? 0 : x >= 4 ? 1 : 0.3 + (7 * x * x) / 160), atom: 0.3, to: 4 };
const fadedAtom = { f: (x) => (x <= 0 || x > 5 ? 0 : 0.048 * x), F: (x) => (x < 0 ? 0 : x >= 5 ? 1 : 0.4 + 0.024 * x * x), atom: 0.4, to: 5 };
const checkAtom = { f: (x) => (x <= 0 || x > 3 ? 0 : x / 6), F: (x) => (x < 0 ? 0 : x >= 3 ? 1 : 0.25 + (x * x) / 12), atom: 0.25, to: 3 };
const medianAtom = { f: (x) => (x <= 0 || x > 4 ? 0 : 0.1 * x), F: (x) => (x < 0 ? 0 : x >= 4 ? 1 : 0.2 + 0.05 * x * x), atom: 0.2, to: 4 };
const jump35 = { f: (x) => (x <= 0 || x > 5 ? 0 : 0.052 * x), F: (x) => (x < 0 ? 0 : x >= 5 ? 1 : 0.35 + 0.026 * x * x), atom: 0.35, to: 5 };
const lift = { f: (x) => (x <= 0 || x > 5 ? 0 : 0.072 * x), F: (x) => (x < 0 ? 0 : x >= 5 ? 1 : 0.1 + 0.036 * x * x), atom: 0.1, to: 5 };

const CONTINUOUS = { parcel, lin98, lin50, quad26, lin25, quad125, quint32, shifted8, cubic27, smooth, quartic625, dome16, quad64, cubic64, square49, quartic81, sixth, mean, cubic37, cubic10, reversed64, inverted25, response, cubic15, quartic16, cubicWorked, forty8, hundred };
const RANGES = { parcel: [1, 5], lin98: [0, 14], lin50: [0, 10], quad26: [1, 3], lin25: [0, 5], quad125: [0, 5], quint32: [0, 2], shifted8: [1, 5], cubic27: [0, 3], smooth: [0, 1], quartic625: [0, 5], dome16: [0, 4], quad64: [0, 8], cubic64: [0, 4], square49: [0, 7], quartic81: [0, 3], sixth: [0, 2], mean: [0, 2], cubic37: [3, 4], cubic10: [0, 2], reversed64: [0, 4], inverted25: [0, 5], response: [0, 4], cubic15: [1, 4], quartic16: [0, 2], cubicWorked: [0, 2], forty8: [1, 7], hundred: [0, 10] };

const CASES = [
  // warm-up and recap
  { q: 'int(0, 2) (3x^2+2) dx', keys: [exact(integral((x) => 3 * x * x + 2, 0, 2))], wrongs: [exact(2 ** 3)] },
  { q: 'x^2+2x-15=0', keys: ['3'], wrongs: ['-5'] },
  { q: 'gradient of {m:y=x^3-6x^2}', keys: ['-12'], wrongs: ['12'] },
  { q: 'x^2+4x-3=0', keys: [sf(-2 + Math.sqrt(7), 3)], wrongs: roundedWrongForms(-2 - Math.sqrt(7)), figures: 3, value: -2 + Math.sqrt(7) },
  // lesson 1
  { q: '{m:F(4)=0.62}', keys: [exact(1 - 0.62)], wrongs: ['0.62'] },
  { q: 'frac(x, 98)', keys: [exact(lin98.F(7)), '1/4'], wrongs: roundedWrongForms(lin98.f(7), { fraction: '1/14' }) },
  // lesson 2
  { q: 'frac(3x^2, 125)', keys: [exact(quad125.F(4)), '64/125'], wrongs: [exact(quad125.f(4)), '48/125'] },
  { q: 'frac(5x^4, 32)', keys: ['x^5/32', '(1/32)x^5', '0.03125x^5'], wrongs: ['5x^5/32', '5*x^5/32'], algebra: true },
  { q: 'frac(x-1, 8)} for {m:x} from 1 to 5. Find {m:F(3)}', keys: [exact(shifted8.F(3)), '1/4'], wrongs: [exact((3 ** 2 / 2 - 3) / 8), '3/16'] },
  // lesson 3
  { q: 'frac(x^3, 27)', keys: ['x^2/9', '(1/9)x^2'], wrongs: ['x^4/108'], algebra: true },
  { q: '3x^2-2x^3', keys: [exact(smooth.f(0.25)), '9/8'], wrongs: [exact(smooth.F(0.25)), '5/32'] },
  { q: 'frac(x^4, 625)', keys: [exact(quartic625.f(2.5)), '1/10'], wrongs: [exact(quartic625.F(2.5)), '1/16'] },
  // lesson 4
  { q: 'frac(8x-x^2, 16)} for {m:x} from 0 to 4. Find {m:P(X>1)}', keys: [exact(1 - dome16.F(1)), '9/16'], wrongs: [exact(dome16.F(1)), '7/16'] },
  { q: 'P(1<X<6)', keys: [exact(quad64.F(6) - quad64.F(1)), '45/64'], wrongs: [exact(quad64.F(6)), '15/16'] },
  { q: 'frac(x^3, 64)', keys: [exact(1 - cubic64.F(3)), '37/64'], wrongs: [exact(cubic64.F(3)), '27/64'] },
  // lesson 5
  { q: 'frac(x^2, 49)', keys: [sf(solve(square49.F, 0.5, 0, 7), 3)], wrongs: ['3.5', exact(24.5)], figures: 3, value: solve(square49.F, 0.5, 0, 7) },
  { q: 'frac(x^4, 81)', keys: [sf(solve(quartic81.F, 0.75, 0, 3), 3)], wrongs: ['2.25'], figures: 3, value: solve(quartic81.F, 0.75, 0, 3) },
  { q: 'frac(x^2+x, 6)', keys: [sf(solve(sixth.F, 0.25, 0, 2), 3)], wrongs: roundedWrongForms((-1 - Math.sqrt(7)) / 2), figures: 3, value: solve(sixth.F, 0.25, 0, 2) },
  // lesson 6
  { q: 'frac(1, 8)} for {m:x} from 2 to 6. Find {m:F(3.5)}', keys: [exact(stepsEighth.F(3.5)), '11/16'], wrongs: [exact(stepsEighth.F(3.5) - stepsEighth.F(2)), '3/16'] },
  { q: '{m:f(x)=0.1} for {m:x} from 2 to 8', keys: [exact(solve(stepsTenth.F, 0.5, 0, 8))], wrongs: [exact(0.5 / 0.2)] },
  { q: 'frac(8-x, 32)', keys: [exact(stepsRising.F(5)), '55/64'], wrongs: [exact(stepsRising.F(5) - stepsRising.F(4)), '7/64'] },
  // lesson 7
  { q: '{m:P(X=0)=0.25}', keys: [exact(checkAtom.F(1.5)), '7/16'], wrongs: [exact(checkAtom.F(1.5) - 0.25), '3/16', '0.25', '1/4'] },
  { q: '{m:P(X=0)=0.2}', keys: [sf(solve(medianAtom.F, 0.5, 0, 4), 3)], wrongs: ['6'], figures: 3, value: solve(medianAtom.F, 0.5, 0, 4) },
  { q: '{m:P(X=0)=0.35}', keys: [exact(jump35.F(3) - jump35.F(1)), '26/125'], wrongs: [exact(jump35.F(3)), '73/125', exact(0.35 + jump35.F(3) - jump35.F(1)), '279/500'] },
  // flip it
  { q: 'upper quartile is 6', keys: [exact(36 / 0.75)], wrongs: [exact(36 * 0.75)] },
  { q: 'lower quartile is 2', keys: [exact(8 / 0.25)], wrongs: [exact(8 * 0.25)] },
  { q: 'its median is 6. Find {m:u}', keys: [sf(Math.sqrt(27 / 0.5 + 9), 3)], wrongs: [exact(27 / 0.5 + 9)], figures: 3, value: Math.sqrt(27 / 0.5 + 9) },
  // mixed review
  { q: 'frac(x(10-x), 25)', keys: [exact(1 - inverted25.F(1)), '16/25'], wrongs: [exact(inverted25.F(1)), '9/25'] },
  { q: 'frac(3x^2, 37)', keys: [sf(solve(cubic37.F, 0.5, 3, 4), 3)], wrongs: ['3.5', exact(0.5 * 37 + 27)], figures: 3, value: solve(cubic37.F, 0.5, 3, 4) },
  { q: 'frac(x^3+x, 10)', keys: [exact(cubic10.f(1)), '2/5'], wrongs: [exact(cubic10.F(1)), '1/5'] },
  { q: '(4-x)^3, 64', keys: [sf(solve(reversed64.F, 0.5, 0, 4), 3)], wrongs: roundedWrongForms(4 - solve(reversed64.F, 0.5, 0, 4)), figures: 3, value: solve(reversed64.F, 0.5, 0, 4) },
  // exam style
  { q: 'takes more than 3 seconds', keys: [exact(1 - response.F(3)), '13/40'], wrongs: [exact(response.F(3)), '27/40'] },
  { q: 'Find the median of {m:X}, to 3 significant figures', block: 'Set {m:F(m)=0.5} and rearrange', keys: [sf(solve(response.F, 0.5, 0, 4), 3)], wrongs: roundedWrongForms(-3 + Math.sqrt(9.5)), figures: 3, value: solve(response.F, 0.5, 0, 4) },
  { q: 'Find the lower quartile of {m:X}, to 3 significant figures', block: 'Rearrange to a quadratic equal to 0 and solve it', keys: [sf(solve(response.F, 0.25, 0, 4), 3)], wrongs: ['0.25', '1/4'], figures: 3, value: solve(response.F, 0.25, 0, 4) },
  { q: 'takes more than 7 minutes', keys: [exact(1 - formTime.F(7)), '3/20'], wrongs: [exact(formTime.F(7)), '17/20'] },
  { q: 'Find the median of {m:X}, to 3 significant figures', block: 'Compare {m:F(4)} with 0.5', keys: [sf(solve(formTime.F, 0.5, 0, 10), 3)], wrongs: roundedWrongForms(Math.sqrt(30)), figures: 3, value: solve(formTime.F, 0.5, 0, 10) },
  { q: 'Find {m:q}, to 3 significant figures', block: 'Is 0.25 before', keys: [sf(solve(formTime.F, 0.25, 0, 10), 3)], wrongs: ['10'], figures: 3, value: solve(formTime.F, 0.25, 0, 10) },
  { q: 'waits at most 2 minutes', keys: [exact(lift.F(2))], wrongs: [exact(lift.F(2) - 0.1)] },
  { q: 'waits more than 3 minutes', keys: [exact(1 - lift.F(3))], wrongs: [exact(1 - (lift.F(3) - 0.1))] },
];

const questionsFor = (testCase) => typed.filter((q) => q.text.includes(testCase.q) && (testCase.block === undefined || q.block.includes(testCase.block)));
// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) assert.equal(questionsFor(testCase).length, 1, `"${testCase.q.slice(0, 60)}" should match exactly one typed question`);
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
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]) || question.markscheme.at(-1).includes(question.keys[1] ?? '@'), 'the last mark names the answer');
    if (!testCase.algebra) assert.ok(question.solution.includes(question.keys[0].replace('-', '')) || question.solution.includes(String(Number(question.keys[0]))), 'the solution gives the key');
  });
}

test('the algebraic keys in x: the checker accepts the equivalent forms and refuses the slips', () => {
  const antiderivative = typed.find((q) => q.text.includes('frac(5x^4, 32)')).keys;
  for (const form of ['x^5/32', '(1/32)x^5', '0.03125x^5', '0.03125*x^5', 'x^5 / 32', 'F(x)=x^5/32']) assert.ok(matches(form, antiderivative, 'value'), form);
  for (const slip of ['5x^5/32', 'x^5', 'x^5/160', 'x^4/32', '5x^4/32', 'x^5/16']) assert.ok(!matches(slip, antiderivative, 'value'), slip);
  const derivative = typed.find((q) => q.text.includes('frac(x^3, 27)')).keys;
  for (const form of ['x^2/9', '(1/9)x^2', '3x^2/27', 'f(x)=x^2/9', 'x^2 / 9']) assert.ok(matches(form, derivative, 'value'), form);
  for (const slip of ['x^4/108', 'x^3/9', 'x^2/27', 'x/9', '2x/9', 'x^3/27']) assert.ok(!matches(slip, derivative, 'value'), slip);
  // the typed sample has the right form but not the right value
  assert.ok(!matches('x^2/5', antiderivative, 'value') && !matches('x^2/5', derivative, 'value'));
  // and the values behind them: the integral of 5x^4/32 is x^5/32, and the derivative of x^3/27 is x^2/9
  for (const x of [0.5, 1.2, 1.9]) assert.ok(Math.abs(integral((t) => (5 * t ** 4) / 32, 0, x) - x ** 5 / 32) < 1e-9);
  const h = 1e-6;
  for (const x of [0.5, 1.7, 2.8]) assert.ok(Math.abs((((x + h) ** 3 - (x - h) ** 3) / (2 * h)) / 27 - (x * x) / 9) < 1e-6);
});

test('every cumulative function on the page agrees with the integral of its density, starts at 0 and ends at 1', () => {
  for (const [name, { f, F }] of Object.entries(CONTINUOUS)) assertCumulative(name, f, F, ...RANGES[name]);
  for (const [name, { f, F, joins }] of Object.entries({ kinked, stepsEighth, stepsTenth, stepsFaded, formTime, stepsRising })) {
    const ends = { kinked: [0, 5], stepsEighth: [0, 6], stepsTenth: [0, 8], stepsFaded: [0, 6], formTime: [0, 10], stepsRising: [0, 8] }[name];
    assertCumulative(name, f, F, ...ends, { joins });
  }
  // the pieces join: the second formula gives the first's end value at the join
  assert.ok(Math.abs((3 - 0.9 - 1.5) - 9 / 15) < 1e-12 && Math.abs((1 - (10 - 4) ** 2 / 60) - 16 / 40) < 1e-12 && Math.abs((2 + 2) / 8 - 4 / 8) < 1e-12);
  // part discrete: the atom, then the continuous area, make 1
  for (const [name, { f, F, atom, to }] of Object.entries({ waiting, fadedAtom, checkAtom, medianAtom, jump35, lift })) {
    assert.ok(Math.abs(atom + integral(f, 0, to) - 1) < 1e-9, `${name}: the atom and the density make 1`);
    assert.equal(F(-0.001), 0, `${name}: F is 0 below the atom`);
    assert.ok(Math.abs(F(0) - atom) < 1e-12, `${name}: F jumps to the atom at 0`);
    assertCumulative(name, f, F, 0, to, { atom });
  }
  // the one that is not a cumulative function: F(3) = 9/8
  assert.ok(Math.abs(3 * 3 / 8 - 9 / 8) < 1e-12 && 9 / 8 > 1);
  // the figure's functions are lesson 5's, and its median is where F is a half
  assert.ok(Math.abs(medianCumulative(MEDIAN_OF_EXAMPLE) - 0.5) < 1e-12 && Math.abs(solve(medianCumulative, 0.5, 0, 2) - MEDIAN_OF_EXAMPLE) < 1e-9);
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(blanks, [
    [exact(lin50.f(4)), exact(lin50.F(4))],
    [String(25), exact(lin25.F(3))],
    [String(15), String(cubic15.F(4))],
    [exact(hundred.F(7)), exact(hundred.F(7) - hundred.F(3))],
    [String(Math.round(solve(forty8.F, 0.5, 1, 7) ** 2)), String(Math.round(solve(forty8.F, 0.5, 1, 7)))],
    [exact(stepsFaded.F(1)), exact(stepsFaded.F(3))],
    [exact(fadedAtom.F(0)), exact(fadedAtom.F(3))],
    [String(3 ** 3), exact(3 ** 3 / 0.5)],
  ]);
});

test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  // lesson 1: the trapezoids are the areas under the parcel density
  assert.ok(Math.abs(integral(parcel.f, 1, 3) - 1 / 3) < 1e-9 && Math.abs(integral(parcel.f, 1, 4) - 5 / 8) < 1e-9);
  assert.ok(Math.abs(parcel.F(4) - 15 / 24) < 1e-12 && Math.abs(parcel.F(2) - 3 / 24) < 1e-12 && Math.abs(parcel.F(3) - 8 / 24) < 1e-12);
  const printed = [
    `{m:frac(1, 2)*(frac(1, 12)+frac(1, 4))*2=frac(1, 3)}`, `{m:frac(1, 2)*(frac(1, 12)+frac(1, 3))*3=frac(5, 8)}`, `{m:F(4)=${exact(parcel.F(4))}}`,
    `{m:f(4)=frac(4, 50)=${exact(lin50.f(4))}}`, `{m:frac(1, 2)*4*0.08=${exact(lin50.F(4))}}`,
    `{m:F(x)=frac(x^2-1, 24)}`, `{m:F(5)=frac(25-1, 24)=1}`, `{m:F(3)=frac(27-1, 26)=1}`, `{m:frac(9, 25)=${exact(lin25.F(3))}}`,
    `{m:F(x)=frac(3x^2-x^3, 4)} for {m:x} from 0 to 2`, `{m:F(2)=frac(12-8, 4)=1}`, `{m:F(4)=frac(16-1, 15)=`,
    `{m:P(2<X<4)=frac(15, 24)-frac(3, 24)=frac(12, 24)=${exact(parcel.F(4) - parcel.F(2))}}`, `{m:P(X>3)=1-frac(8, 24)=frac(16, 24)=frac(2, 3)}`,
    `{m:0.49-0.09=0.4}`,
    `{m:m=frac(-2+-sqrt(4+16), 2)=-1+-sqrt(5)}`, `which is 1.236 or {m:-3.236}`, `The median is 1.24`,
    `{m:x^2=7}, so {m:x=${sf(Math.sqrt(7), 5)}}`, `{m:x^2=19}, so {m:x=${sf(Math.sqrt(19), 5)}}`, `{m:${sf(Math.sqrt(19), 5)}-${sf(Math.sqrt(7), 5)}=${sf(Math.sqrt(19) - Math.sqrt(7), 5)}}`,
`{m:F(x)=x-frac(x^2, 10)-1.5}`, `{m:F(3)=3-0.9-1.5=0.6}, and {m:F(5)=5-2.5-1.5=1}`, `{m:m^2=7.5}, so {m:m=${sf(Math.sqrt(7.5), 5)}}`,
    `{m:F(1)=0.3*1=`, `{m:0.3+0.28=0.58}`,
    `{m:int(0, 4) frac(7x, 80) dx=frac(7*16, 160)=0.7}`, `{m:P(X<=2)=F(2)=0.3+frac(28, 160)=${exact(waiting.F(2))}}`, `{m:P(0<X<=2)=F(2)-F(0)=0.475-0.3=${exact(waiting.F(2) - waiting.F(0))}}`,
    `{m:c=frac(25, 0.5)=50}`, `{m:sqrt(50)=7.07}`, `{m:frac(8, d)=0.5}, so {m:d=16}`, `{m:u^2-1=16}, so {m:u^2=17} and {m:u=4.12}`, `{m:c=frac(27, 0.5)=`,
    // solutions
    `{m:[x^3+2x]_0^2=8+4=12}`, `{m:(x+5)(x-3)=0}`, `{m:x=frac(-4+-sqrt(16+12), 2)=frac(-4+-5.2915, 2)}`, `{m:0.6458}`,
    `{m:f(7)=frac(7, 98)=frac(1, 14)}`, `{m:F(x)=frac(x^3, 125)}, so {m:F(4)=frac(64, 125)=${exact(quad125.F(4))}}`,
    `{m:f(x)=6x-6x^2}, so {m:f(0.25)=1.5-0.375=${exact(smooth.f(0.25))}}`, `{m:f(x)=frac(4x^3, 625)}, so {m:f(2.5)=frac(4*15.625, 625)=${exact(quartic625.f(2.5))}}`,
    `{m:F(1)=frac(8-1, 16)=frac(7, 16)}, so {m:P(X>1)=1-frac(7, 16)=${exact(1 - dome16.F(1))}}`, `{m:F(6)=frac(6*10, 64)=frac(60, 64)} and {m:F(1)=frac(1*15, 64)=frac(15, 64)}`,
    `{m:F(3)=frac(27, 64)}, so {m:P(X>3)=1-frac(27, 64)=frac(37, 64)=${exact(1 - cubic64.F(3))}}`,
    `{m:m^2=24.5}, so {m:m=${dp4(Math.sqrt(24.5))}}`, `{m:x^4=60.75}, so {m:x=${dp4(Math.pow(60.75, 0.25))}}`, `which is ${dp4(solve(sixth.F, 0.25, 0, 2))} or {m:-${dp4(-(-1 - Math.sqrt(7)) / 2)}}`,
    `{m:F(2)=frac(4, 8)=0.5}`, `{m:F(3.5)=frac(1, 2)+frac(3, 16)=${exact(stepsEighth.F(3.5))}}`, `{m:F(2)=0.2*2=0.4}`,
    `{m:F(x)=0.25+frac(x^2, 12)}, so {m:F(1.5)=0.25+frac(2.25, 12)=${exact(checkAtom.F(1.5))}}`, `{m:m^2=6}, so {m:m=${dp4(Math.sqrt(6))}}`,
    `{m:frac(36, c)=0.75} gives {m:c=frac(36, 0.75)=48}`, `{m:frac(8, c)=0.25} gives {m:c=frac(8, 0.25)=32}`, `{m:d=54}`, `{m:u^2=63} and {m:u=${dp4(Math.sqrt(63))}}`,
    `{m:m^3=45.5}, so {m:m=${dp4(Math.cbrt(45.5))}}`,
    `{m:F(4)=[frac(3x^2, 64)]_0^4=${exact(stepsRising.F(4))}}`, `{m:frac(1, 32)[8t-frac(t^2, 2)]_4^5=frac(27.5-24, 32)=frac(7, 64)}`, `{m:F(5)=0.75+frac(7, 64)=${exact(stepsRising.F(5))}}`,
    `{m:F(3)=0.35+0.026*9=${exact(jump35.F(3))}} and {m:F(1)=0.35+0.026*1=${exact(jump35.F(1))}}`, `{m:P(1<X<=3)=0.584-0.376=${exact(jump35.F(3) - jump35.F(1))}}`, `{m:f(x)=frac(3x^2+1, 10)}, so {m:f(1)=frac(4, 10)=0.4}`, `{m:(4-m)^3=32}, so {m:4-m=${dp4(Math.cbrt(32))}} and {m:m=${dp4(solve(reversed64.F, 0.5, 0, 4))}}`,
    `{m:F(3)=frac(9+18, 40)=${exact(response.F(3))}}, so {m:P(X>3)=1-0.675=${exact(1 - response.F(3))}}`,
    `{m:m=-3+-sqrt(29)}, which is 2.385 or {m:-8.385}`, `{m:q=-3+sqrt(19)=${dp4(-3 + Math.sqrt(19))}}`,
    `{m:F(4)=int(0, 4) frac(t, 20) dt=frac(16, 40)=0.4}`, `{m:P(X>7)=1-F(7)=frac((10-7)^2, 60)=frac(9, 60)=${exact(1 - formTime.F(7))}}`,
    `{m:(10-m)^2=30}, so {m:10-m=${dp4(Math.sqrt(30))}} and {m:m=${dp4(10 - Math.sqrt(30))}}`, `{m:q^2=10} and {m:q=${dp4(Math.sqrt(10))}}`,
    `{m:F(2)=0.1+0.036*4=${exact(lift.F(2))}}`, `{m:F(3)=0.1+0.036*9=${exact(lift.F(3))}}, so {m:P(X>3)=1-0.424=${exact(1 - lift.F(3))}}`,
  ];
  function dp4(value) { return value.toFixed(4); }
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'the page should print each of these');
  // the two-piece F gives F(3) = 0.6 from either piece, and ends at 1
  assert.ok(Math.abs(kinked.F(3) - 0.6) < 1e-12 && Math.abs(kinked.F(5) - 1) < 1e-12);
  // the exam's second piece: F(4) = 0.4, and the two forms of the formula in the show-that agree
  for (const x of [4, 5.5, 7, 10]) assert.ok(Math.abs(1 - (10 - x) ** 2 / 60 - (x / 3 - (x * x) / 60 - 2 / 3)) < 1e-12);
  for (const x of [4, 6, 9]) assert.ok(Math.abs(0.4 + (1 / 30) * (10 * x - (x * x) / 2 - 32) - (x / 3 - (x * x) / 60 - 2 / 3)) < 1e-12);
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

test('no typed key is printed earlier as the result of a worked or faded example, and no algebraic key is a density printed earlier', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/details>|<div class="worked">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0] }));
  for (const q of typed) {
    const earlier = workedBlocks.filter((b) => b.at < page.indexOf(q.block)).map((b) => b.text).join(' ');
    const key = q.keys[0];
    if (/x/.test(key)) {
      assert.doesNotMatch(earlier, new RegExp('[fF]\\(x\\)=' + key.replace(/[.*+?^()[\]\\/]/g, '\\$&') + '\\}'), key + ' is a function printed earlier');
      continue;
    }
    if (!/^-?\d/.test(key) || key.replace(/^-?0*\.?0*/, '').replace('.', '').length < 3) continue;
    const results = [...earlier.matchAll(/=(-?[\d.]+)\}/g), ...earlier.matchAll(/data-answers="([^"]*)"/g)].map((m) => m[1]);
    const allowed = KEYS_ALSO_EARLIER_RESULTS[key] ?? [];
    assert.ok(!results.includes(key) || allowed.some((text) => q.text.includes(text)), key + ' is an earlier example\'s result, above "' + q.text.slice(0, 50) + '"');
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

test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 11);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [9, 9, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
});

test('the board line names all four boards, and the AQA lesson and every question that needs it say who they are for', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the Statistics major only\)/);
  assert.match(page, /<h2>7\. Part discrete, part continuous \[AQA\]<\/h2>\s*<p>This lesson is for AQA\. The other boards do not list/);
  const lessonSeven = page.indexOf('<h2>7. Part discrete');
  const flip = page.indexOf('<section class="flip-section">');
  for (const q of questions.filter((x) => page.indexOf(x.block) > lessonSeven && page.indexOf(x.block) < flip)) assert.match(q.text, /\[AQA\]/);
  const questionThree = page.slice(page.indexOf('<h3>Question 3'));
  for (const q of questions.filter((x) => page.indexOf(x.block) > page.indexOf('<h3>Question 3') && !isInPushIt(page, x.block))) assert.match(q.text, /\[AQA\]/);
  assert.match(questionThree, /^<h3>Question 3 \(6 marks\) \[AQA\]/);
  // MEI excludes improper integrals: every density on the page lives on a finite interval
  assert.doesNotMatch(page, /infinity/);
});

test('the letters keep one meaning each, the course is not called a book, and the banned words are absent', () => {
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(top|bottom)\b/i, 'numerator and denominator, lower and upper limit');
  assert.doesNotMatch(page, /\{table-/);
  assert.doesNotMatch(page, /\b(just|simply|easy|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  // the integral that builds F uses t inside: x inside and as the limit appears only in the option that is marked wrong
  assert.equal([...page.matchAll(/int\([^)]*, x\) f\(x\) dx/g)].length, 1);
  assert.doesNotMatch(page, /int\([^)]*, x\)[^}]*\bdx\b(?<!f\(x\) dx)/, 'no other integral with x as limit and variable');
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /\b(often|commonly|can)\b/);
});

test('the page links back to its prerequisite, and the sheet\'s forward topics are unlocked by it', () => {
  assert.match(page, /<a href="continuous-random-variables\.html">/);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), ['continuous-random-variables']);
  const topicsSource = readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'fstats', 'topics.mjs'), 'utf8');
  for (const forward of ['continuous-uniform', 'exponential-distribution', 'functions-of-random-variables']) {
    assert.match(topicsSource, new RegExp(`t\\('${forward}'[^\\n]*'cumulative-distribution-functions'`), `${forward} needs this topic`);
  }
});

test('the glossary terms are the page words this topic owns, and every term is used on the page', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
  // the median is defined once, in the earlier topic, and linked from here
  assert.ok(page.includes('{term:median-of-a-distribution|'));
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the figure draws the page\'s density, cumulative function and median, and is on the page', () => {
  const svg = FIGURES['cumulative-distribution-functions-median']();
  assert.match(svg, /data-curves="2"/);
  assert.match(svg, new RegExp(`data-mark="${MEDIAN_OF_EXAMPLE.toFixed(3)}`));
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  assert.deepEqual([medianDensity(0), medianDensity(2), medianCumulative(0), medianCumulative(2)], [0.25, 0.75, 0, 1]);
});

test('lesson 1 draws the area so far up to 3, then up to 4, then both areas as heights of F', () => {
  const written = (fraction) => { const [numerator, denominator] = fraction.split('/').map(Number); return numerator / denominator; };
  const names = ['area-to-3', 'area-to-4'].map((name) => `cumulative-distribution-functions-${name}`);
  PARCEL_AREAS.forEach(({ mass, area, height }, i) => {
    assert.ok(Math.abs(simpson(parcelDensity, 1, mass) - written(area)) < 1e-9, `the area up to ${mass} is ${area}`);
    assert.ok(Math.abs(parcelCumulative(mass) - written(area)) < 1e-12 && Math.abs(parcelDensity(mass) - written(height)) < 1e-12);
    const svg = FIGURES[names[i]]();
    assert.match(svg, new RegExp(`class="shaded-region" data-from="1" data-to="${mass}"`));
    assert.match(svg, new RegExp(`>area so far = ${area}<`));
    assert.match(svg, new RegExp(`>${height}<`), 'the height of the right-hand side');
  });
  assert.deepEqual([parcelCumulative(0.5), parcelCumulative(1), parcelCumulative(5), parcelCumulative(8)], [0, 0, 1, 1]);
  const graph = FIGURES['cumulative-distribution-functions-graph-of-f']();
  assert.deepEqual([...graph.matchAll(/data-reading-x="([^"]*)"/g)].map((m) => Number(m[1])), [3, 4]);
  assert.deepEqual([...graph.matchAll(/data-reading-y="([^"]*)"/g)].map((m) => Number(m[1])), [0.333333, 0.625]);
  for (const svg of [...names.map((name) => FIGURES[name]()), graph]) assert.doesNotMatch(/<title[^>]*>([\s\S]*?)<\/title>[\s\S]*?<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg).slice(1).join(' '), /\d[./]\d/, 'the words give no value');
  const placed = [...names, 'cumulative-distribution-functions-graph-of-f'].map((name) => page.indexOf(`{fig:${name}}`));
  assert.deepEqual([...placed].sort((a, b) => a - b), placed, 'in order');
  assert.ok(placed[0] > page.indexOf('<h2>1. The area so far') && placed[2] < page.indexOf('<h2>Check your knowledge: the area so far'));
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

test('no ladder prints an antiderivative or an evaluated integral: it says what to integrate and between which limits', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.ok(ladders.length > 30);
  for (const ladder of ladders) assert.doesNotMatch(ladder, /antiderivative (of|is)|\]_/, ladder.slice(0, 80));
});

test('the wording and data of the review fixes hold', () => {
  assert.doesNotMatch(page, /trapezoid/, 'a trapezium, in British English');
  assert.equal([...page.matchAll(/trapezium/g)].length, 3);
  // Ola: 3x^2/7 on 1..2 has area 1, the 3 cancels the 3 from integrating so the denominator stays 7, and F is 1 at 2
  assert.ok(Math.abs(integral((x) => (3 * x * x) / 7, 1, 2) - 1) < 1e-9);
  assert.match(page, /the denominator stays 7\./);
  assert.match(page, /which is 0 at 1 and 1 at 2\./);
  // the jump value is s, never c (c is the constant in the flip-it questions)
  assert.doesNotMatch(page, /P\(X=c\)|F\(c\)/);
  // each lesson's check set has at least four questions
  for (const heading of ['Check your knowledge: F in pieces', 'Check your knowledge: part discrete, part continuous [AQA]']) {
    const start = page.indexOf(`<h2>${heading}</h2>`);
    const section = page.slice(start, page.indexOf('</section>', start));
    assert.ok([...section.matchAll(/<div class="q[" ]/g)].length >= 4, heading);
  }
  assert.match(page, /medical statistics often plots survival curves/);
  // the two AQA exam parts that ask for a probability ask for the exact value
  assert.equal([...page.matchAll(/waits (at most 2|more than 3) minutes\. Give the exact value\./g)].length, 2);
});

test('the added figures: a difference of areas, the quartiles read across, the join and the jump', () => {
  const between = FIGURES['cumulative-distribution-functions-between']();
  assert.deepEqual([hatchedStretchesOf(between), hatchedStretchesOf(between, 'shaded-region-other')], [[[1, 4]], [[1, 2]]]);
  const quartiles = FIGURES['cumulative-distribution-functions-quartiles']();
  assert.deepEqual(numberDataOf(quartiles, 'reading-y'), [0.25, 0.5, 0.75]);
  const levels = numberDataOf(quartiles, 'reading-x').map((mass) => (mass * mass - 1) / 24);
  levels.forEach((level, i) => assert.ok(isClose(level, [0.25, 0.5, 0.75][i]), `F is ${level}`));
  const pieces = FIGURES['cumulative-distribution-functions-pieces']();
  assert.deepEqual([hatchedStretchesOf(pieces), hatchedStretchesOf(pieces, 'shaded-region-other')], [[[0, 3]], [[3, 4]]]);
  assert.deepEqual(numberDataOf(FIGURES['cumulative-distribution-functions-jump'](), 'jump'), [0.3]);
});
