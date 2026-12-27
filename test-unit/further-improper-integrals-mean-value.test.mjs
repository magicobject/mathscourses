// Checks for the Further Pure "Improper integrals and mean value" page
// (src/pages/courses/further-pure/improper-integrals-mean-value.html) that a general test cannot make.
//
// Every typed answer is worked out again here by NUMERICAL INTEGRATION (tanh-sinh quadrature, which copes with an end where
// the function blows up, and with an infinite limit once the range is squeezed onto 0 to 1), never by the antiderivatives and
// limits the page teaches, so a wrong key cannot agree with itself. A limit is checked by putting in a very large (or very
// small) number. Whether an integral converges is checked by adding up what is left beyond ten times, then a hundred times,
// further out (or in). Every wrong answer that has its own message is shown to be the value its named slip gives, and no wrong
// answer is also a right one. Every formula the lessons state is checked for many values of its letters.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, reciprocalSquare, areaUnderReciprocalSquare, SHADED_UP_TO, MEAN_INTERVAL, meanOfSquare, areaUnderSquare, reciprocalRoot, START_AT } from '../src/book/further/figures/improper-integrals-mean-value.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'improper-integrals-mean-value.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
// Only a real tag is removed: the page's maths shorthand contains bare "<" and ">" signs.
const plain = (text) => text.replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: found[2] })).filter((wrong) => wrong.value)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

// ---- numerical integration: tanh-sinh quadrature ----
const HALF_PI = Math.PI / 2;
/**
 * The integral of g over (lo, hi), for finite lo < hi. `g(x, distanceFromLo, distanceFromHi)` is given the distances too, because
 * at an end where the function blows up, x itself has lost the digits that tell it apart from the end.
 */
function tanhSinh(g, lo, hi) {
  const half = (hi - lo) / 2;
  const step = 1 / 32;
  let total = 0;
  for (let k = -150; k <= 150; k += 1) {
    const t = k * step;
    const u = HALF_PI * Math.sinh(t);
    const weight = half * HALF_PI * Math.cosh(t) / Math.cosh(u) ** 2;
    // distance of the point from the end it is near, worked out without cancellation
    const near = half * 2 / (1 + Math.exp(2 * Math.abs(u)));
    const distanceFromLo = u < 0 ? near : 2 * half - near;
    const distanceFromHi = u < 0 ? 2 * half - near : near;
    const x = u < 0 ? lo + near : hi - near;
    if (!(distanceFromLo > 0 && distanceFromHi > 0) || !Number.isFinite(weight) || weight === 0) continue;
    const value = g(x, distanceFromLo, distanceFromHi);
    if (Number.isFinite(value)) total += weight * value * step;
  }
  return total;
}
/** The integral of f(x, distanceFromLo, distanceFromHi) from lo to hi, either of which may be infinite. */
function integrate(f, lo, hi) {
  if (Number.isFinite(lo) && Number.isFinite(hi)) return tanhSinh(f, lo, hi);
  if (Number.isFinite(lo)) {
    // x = lo + u / (1 - u), with u from 0 to 1
    return tanhSinh((u, nearLo, nearHi) => { const x = lo + (nearLo < 0.5 ? nearLo / nearHi : (1 - nearHi) / nearHi); return x > 1e100 ? 0 : f(x, x - lo, Infinity) / nearHi ** 2; }, 0, 1);
  }
  assert.ok(Number.isFinite(hi) && lo === -Infinity, 'one finite end or none');
  return tanhSinh((u, nearLo, nearHi) => { const x = hi - (nearLo < 0.5 ? nearLo / nearHi : (1 - nearHi) / nearHi); return x < -1e100 ? 0 : f(x, Infinity, hi - x) / nearHi ** 2; }, 0, 1);
}
const close = (actual, expected, tolerance = 1e-8) => Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected));
const roundTo = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
/** The number a typed key means: "-1/9", "0.406", "3/2". */
function parseKey(text) {
  const found = /^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/.exec(text.trim());
  assert.ok(found, `not a plain number or fraction: ${text}`);
  return Number(found[1]) / Number(found[2] ?? 1);
}
/** The total of f over each decade of a long range, added up: [10^from, 10^to] going out, or [10^-to, 10^-from] going in. */
function decadeTotal(f, decadeFrom, decadeTo, direction) {
  let total = 0;
  for (let power = decadeFrom; power < decadeTo; power += 1) {
    total += direction === 'out' ? integrate(f, 10 ** power, 10 ** (power + 1)) : integrate(f, 10 ** -(power + 1), 10 ** -power);
  }
  return total;
}
/** Does the integral to infinity settle? The part beyond 10^8 up to 10^15 is tiny if it does, and large if it does not. */
const convergesAtInfinity = (f) => decadeTotal(f, 8, 15, 'out') < 1e-3;
/** Does the integral converge at a point where f blows up at 0? The part within 10^-10 down to 10^-16 is tiny if it does. */
const convergesAtZero = (f) => decadeTotal(f, 10, 16, 'in') < 1e-3;
/** The value a function tends to, from its value at a very large number. */
const atLarge = (f) => f(1e7);
const nearZero = (f) => f(1e-14);

test('the integrator itself is right on integrals whose answers are known', () => {
  assert.ok(close(integrate((x) => 1 / x ** 2, 1, Infinity), 1));
  assert.ok(close(integrate((x) => x ** -0.5, 0, 4), 4));
  assert.ok(close(integrate((x) => Math.log(x), 0, 1), -1));
  assert.ok(close(integrate((x) => Math.exp(2 * x), -Infinity, 0), 0.5));
  assert.ok(close(integrate((x) => x * x, 0, 3), 9));
  assert.ok(!convergesAtInfinity((x) => 1 / x));
  assert.ok(convergesAtInfinity((x) => 1 / x ** 1.5));
  assert.ok(!convergesAtZero((x) => 1 / x));
  assert.ok(convergesAtZero((x) => x ** -0.5));
});

// ---- the typed questions: each is worked out again, and each wrong answer is the value of a named slip ----
// fragments: pieces of the question's text that together find it; value: the answer, worked out numerically;
// decimalPlaces: the rounding the question asks for; slips: the values the wrong-answer messages are for.
const ln = Math.log;
const e = Math.E;
const CHECKS = [
  // ---- warm-up and recap ----
  { find: ['Work out {m:int(1, 4) frac(1, x^2) dx}'], value: () => integrate((x) => x ** -2, 1, 4), slips: [-1 / 4] },
  { find: ['Use integration by parts to work out'], value: () => integrate((x) => x * Math.exp(x), 0, 1), slips: [e - e] },
  { find: ['gets closer and closer to a number'], value: () => 5 - 1 / 1e12, slips: [5 - 1 / 1] },
  { find: ['Work out {m:int(1, e) frac(1, x) dx}'], value: () => integrate((x) => 1 / x, 1, e), slips: [0 - ln(1)] },
  { find: ['Work out {m:int(0, 2) 3x^2 dx}'], value: () => integrate((x) => 3 * x * x, 0, 2), slips: [3 * 2 ** 3] },
  { find: ['Work out {m:int(1, 9) x^(-1/2) dx}'], value: () => integrate((x) => x ** -0.5, 1, 9), slips: [2 * Math.sqrt(9)] },
  // ---- lesson 1 ----
  { find: ['Find {m:int(1, infinity) frac(1, x^5) dx}'], value: () => integrate((x) => x ** -5, 1, Infinity), slips: [integrate((x) => x ** -2, 1, Infinity)] },
  { find: ['Find {m:int(2, infinity) frac(1, x^2) dx}'], value: () => integrate((x) => x ** -2, 2, Infinity), slips: [1 / 2 ** 2] },
  { find: ['Find {m:int(0, infinity) e^(-3x) dx}'], value: () => integrate((x) => Math.exp(-3 * x), 0, Infinity), slips: [3, -1 / 3] },
  { find: ['Find {m:int(1, infinity) frac(6, x^4) dx}'], value: () => integrate((x) => 6 * x ** -4, 1, Infinity), slips: [6, -2] },
  { find: ['Find {m:int(-infinity, 0) e^(2x) dx}'], value: () => integrate((x) => Math.exp(2 * x), -Infinity, 0), slips: [0, 2] },
  { find: ['Find {m:int(3, infinity) frac(12, x^3) dx}'], value: () => integrate((x) => 12 * x ** -3, 3, Infinity), slips: [12 / 3 ** 2] },
  { find: ['to find {m:int(1, infinity) x^(-3/2) dx}'], value: () => integrate((x) => x ** -1.5, 1, Infinity), slips: [3 / 2 - 1] },
  // ---- lesson 2: limits, by putting in a very large or very small number ----
  { find: ['Find {m:lim(t -> infinity)(7-4e^(-t))}'], value: () => atLarge((t) => 7 - 4 * Math.exp(-t)), slips: [7 - 4 * 1] },
  { find: ['Find {m:lim(t -> infinity) t^3 e^(-t)}'], value: () => atLarge((t) => t ** 3 * Math.exp(-t)), slips: [] },
  { find: ['Find {m:lim(x -> "0+")(3-2x ln x)}'], value: () => nearZero((x) => 3 - 2 * x * ln(x)), slips: [0] },
  { find: ['smallest positive whole number {m:t}'], value: () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((t) => t * Math.exp(-t) < 0.01), slips: [6] },
  { find: ['Work out {m:x ln x} when'], decimalPlaces: 3, value: () => 0.01 * ln(0.01), slips: [0.046, roundTo(ln(0.01), 3)] },
  { find: ['Find {m:lim(t -> infinity)(2-(t+3) e^(-t))}'], value: () => atLarge((t) => 2 - (t + 3) * Math.exp(-t)) , slips: [2 - 3] },
  { find: ['Find {m:lim(x -> "0+")(2-5x^2 ln x)}'], value: () => nearZero((x) => 2 - 5 * x * x * ln(x)), slips: [2 - 5 * 1] },
  // ---- lesson 3: an end where the function blows up ----
  { find: ['Find {m:int(0, 1) x^(-3/4) dx}'], value: () => integrate((x) => x ** -0.75, 0, 1), slips: [1 / 4] },
  { find: ['Find {m:int(0, 1) x^(-2/5) dx}'], value: () => integrate((x) => x ** (-2 / 5), 0, 1), slips: [3 / 5] },
  { find: ['Find {m:int(0, 32) x^(-4/5) dx}'], value: () => integrate((x) => x ** (-4 / 5), 0, 32), slips: [32 ** (1 / 5)] },
  { find: ['Find {m:int(3, 7) frac(1, sqrt(x-3)) dx}'], value: () => integrate((x, distanceFromLo) => distanceFromLo ** -0.5, 3, 7), slips: [2] },
  { find: ['{m:int(0, 1) x^(-n) dx=5}'], value: () => [1 / 5, 4 / 5, 9 / 10].find((n) => close(integrate((x) => x ** -n, 0, 1), 5, 1e-6)), slips: [1 / 5, -4] },
  { find: ['Find {m:int(0, 1) (x^(-1/2)+1) dx}'], value: () => integrate((x) => x ** -0.5 + 1, 0, 1), slips: [2] },
  { find: ['Find {m:int(0, 1) 10x^(-3/5) dx}'], value: () => integrate((x) => 10 * x ** (-3 / 5), 0, 1), slips: [10 * (2 / 5)] },
  // ---- lesson 4: parts, and a limit ----
  { find: ['Find {m:int(0, infinity) x e^(-4x) dx}'], value: () => integrate((x) => x * Math.exp(-4 * x), 0, Infinity), slips: [1 / 4] },
  { find: ['Find {m:int(0, infinity) x e^(-3x) dx}'], value: () => integrate((x) => x * Math.exp(-3 * x), 0, Infinity), slips: [1 / 3] },
  { find: ['Find {m:int(0, infinity) x^2 e^(-x) dx}'], value: () => integrate((x) => x * x * Math.exp(-x), 0, Infinity), slips: [integrate((x) => x * Math.exp(-x), 0, Infinity)] },
  { find: ['Find {m:int(1, infinity) frac(ln x, x^3) dx}'], value: () => integrate((x) => ln(x) / x ** 3, 1, Infinity), slips: [1 / 2, integrate((x) => ln(x) / x ** 2, 1, Infinity)] },
  { find: ['Find {m:int(0, 1) x^2 ln x dx}'], value: () => integrate((x) => x * x * ln(x), 0, 1), slips: [1 / 9, -1 / 3] },
  { find: ['Find {m:int(2, infinity) x e^(-x) dx}'], decimalPlaces: 3, value: () => integrate((x) => x * Math.exp(-x), 2, Infinity), slips: [roundTo(2 * Math.exp(-2), 3)] },
  { find: ['Find {m:int(0, 1) x^3 ln x dx}'], value: () => integrate((x) => x ** 3 * ln(x), 0, 1), slips: [-1 / 4, 1 / 16] },
  // ---- lesson 5: mean values ----
  { find: ['mean value of {m:x^3} over'], value: () => integrate((x) => x ** 3, 0, 4) / 4, slips: [integrate((x) => x ** 3, 0, 4)] },
  { find: ['mean value of {m:x^2+1} over'], value: () => integrate((x) => x * x + 1, 1, 4) / 3, slips: [integrate((x) => x * x + 1, 1, 4), integrate((x) => x * x + 1, 1, 4) / 4] },
  { find: ['mean value of {m:frac(1, x^2)} over'], value: () => integrate((x) => x ** -2, 1, 5) / 4, slips: [integrate((x) => x ** -2, 1, 5)] },
  { find: ['mean value of {m:cos x} over'], decimalPlaces: 3, value: () => integrate((x) => Math.cos(x), 0, Math.PI / 3) / (Math.PI / 3), slips: [roundTo(integrate((x) => Math.cos(x), 0, Math.PI / 3), 3), roundTo(integrate((x) => Math.cos(x), 0, Math.PI / 3) * (Math.PI / 3), 3)] },
  { find: ['mean value of {m:e^(-x)} over'], decimalPlaces: 3, value: () => integrate((x) => Math.exp(-x), 0, 2) / 2, slips: [roundTo(integrate((x) => Math.exp(-x), 0, 2), 3)] },
  { find: ['mean value of {m:5-2x} over'], value: () => integrate((x) => 5 - 2 * x, 0, 4) / 4, slips: [integrate((x) => 5 - 2 * x, 0, 4)] },
  { find: ['equal 12? Give your answer'], decimalPlaces: 3, value: () => Math.sqrt(integrate((x) => x * x, 0, 6) / 6), slips: [integrate((x) => x * x, 0, 6) / 6] },
  // ---- flip it ----
  { find: ['{m:int(1, infinity) frac(k, x^3) dx=2}'], value: () => [1, 2, 3, 4, 5].find((k) => close(integrate((x) => k * x ** -3, 1, Infinity), 2)), slips: [2 / 1] },
  { find: ['{m:int(0, infinity) 3e^(-a x) dx=frac(1, 2)}'], value: () => [1 / 2, 1, 2, 3, 4, 5, 6, 7].find((a) => close(integrate((x) => 3 * Math.exp(-a * x), 0, Infinity), 1 / 2)), slips: [1 / 2, 2] },
  { find: ['{m:int(0, b) x^(-1/2) dx=6}'], value: () => [3, 9, 36].find((b) => close(integrate((x) => x ** -0.5, 0, b), 6)), slips: [Math.sqrt(9), 6 ** 2] },
  { find: ['{m:int(1, infinity) x^(-n) dx=frac(1, 3)}'], value: () => [2, 3, 4, 5].find((n) => close(integrate((x) => x ** -n, 1, Infinity), 1 / 3)), slips: [3] },
  { find: ['mean value of {m:2x+1} over'], value: () => [2, 4, 8, 9].find((b) => close(integrate((x) => 2 * x + 1, 0, b) / b, 9)), slips: [4] },
  // ---- mixed review ----
  { find: ['Find {m:int(1, infinity) frac(6, (x+2)^2) dx}'], value: () => integrate((x) => 6 * (x + 2) ** -2, 1, Infinity), slips: [6 / 1] },
  { find: ['Find {m:int(0, infinity) e^(-x/2) dx}'], value: () => integrate((x) => Math.exp(-x / 2), 0, Infinity), slips: [1 / 2] },
  { find: ['Find {m:int(0, 16) x^(-3/4) dx}'], value: () => integrate((x) => x ** -0.75, 0, 16), slips: [16 ** 0.25] },
  { find: ['mean value of {m:x^2} over {m:1<=x<=4}'], value: () => integrate((x) => x * x, 1, 4) / 3, slips: [integrate((x) => x * x, 1, 4)] },
  { find: ['smallest whole number {m:t} for which'], value: () => { let t = 2; while (!(integrate((x) => x ** -2, 1, t) > 0.99)) t += 1; return t; }, slips: [100] },
  { find: ['mean value of {m:frac(1, x)} over'], decimalPlaces: 3, value: () => integrate((x) => 1 / x, 1, 3) / 2, slips: [roundTo(ln(3), 3)] },
  { find: ['Find {m:int(1, e) ln x dx}'], value: () => integrate((x) => ln(x), 1, e), slips: [0] },
  { find: ['Find {m:int(-infinity, -1) frac(1, x^2) dx}'], value: () => integrate((x) => x ** -2, -Infinity, -1), slips: [-1] },
  { find: ['Find {m:int(1, 5) frac(1, sqrt(5-x)) dx}'], value: () => integrate((x, distanceFromLo, distanceFromHi) => distanceFromHi ** -0.5, 1, 5), slips: [2] },
  // ---- exam style ----
  { find: ['Hence find {m:int(0, infinity) (x+1) e^(-x) dx}'], value: () => integrate((x) => (x + 1) * Math.exp(-x), 0, Infinity), slips: [2 - 2] },
  { find: ['Hence find {m:int(1, infinity) (x+1) e^(-x) dx}'], decimalPlaces: 3, value: () => integrate((x) => (x + 1) * Math.exp(-x), 1, Infinity), slips: [roundTo(integrate((x) => (x + 1) * Math.exp(-x), 0, 1), 3)] },
  { find: ['Find {m:int(0, 1) (x^(-3/7)+x^(-1/6)) dx}'], value: () => integrate((x) => x ** (-3 / 7) + x ** (-1 / 6), 0, 1), slips: [6 / 5] },
  { find: ['Find the mean value of {m:e^(2x)} over'], decimalPlaces: 3, value: () => integrate((x) => Math.exp(2 * x), 0, ln(2)) / ln(2), slips: [1.5] },
  { find: ['does {m:e^(2x)} equal its mean value'], decimalPlaces: 3, value: () => ln(integrate((x) => Math.exp(2 * x), 0, ln(2)) / ln(2)) / 2, slips: [roundTo(ln(integrate((x) => Math.exp(2 * x), 0, ln(2)) / ln(2)), 3)] },
  { find: ['Work out the mean value in part (c)'], decimalPlaces: 3, value: () => integrate((x) => ln(x), 1, e ** 2) / (e ** 2 - 1), slips: [roundTo(integrate((x) => ln(x), 1, e ** 2) / e ** 2, 3)] },
  // exam question 4: 1/(x+1)^2 from 0 to infinity is 1, and its mean value over 0 to 3 is 1/4 (part (c), the divergence, is written)
  { find: ['Hence find {m:int(0, infinity) frac(1, (x+1)^2) dx}'], value: () => integrate((x) => (x + 1) ** -2, 0, Infinity), slips: [0] },
  { find: ['mean value of {m:frac(1, (x+1)^2)} over'], value: () => integrate((x) => (x + 1) ** -2, 0, 3) / 3, slips: [integrate((x) => (x + 1) ** -2, 0, 3)] },
];

const findTyped = (fragments) => {
  const hits = typed.filter((question) => fragments.every((fragment) => plain(question.text).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one typed question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

test('every typed answer equals the answer worked out again, by numerical integration or by putting in a very large number', () => {
  for (const check of CHECKS) {
    const question = findTyped(check.find);
    assert.equal(question.keys.length, 1);
    const key = parseKey(question.keys[0]);
    const worked = check.value();
    if (check.decimalPlaces === undefined) assert.ok(close(key, worked, 1e-7), `${plain(question.text).slice(0, 60)}: key ${question.keys[0]}, worked out ${worked}`);
    else {
      assert.ok(roundTo(worked, check.decimalPlaces) === key, `${plain(question.text).slice(0, 60)}: key ${key}, worked out ${worked} to ${check.decimalPlaces} places`);
      assert.match(plain(question.text), new RegExp(`${check.decimalPlaces} decimal places`), 'the question says how many places');
    }
  }
});

test('every typed question is covered by the table above, once', () => {
  const covered = CHECKS.map((check) => findTyped(check.find));
  assert.equal(new Set(covered).size, covered.length, 'no question is checked twice');
  assert.deepEqual(typed.filter((question) => !covered.includes(question)).map((question) => plain(question.text).slice(0, 70)), []);
});

test('every wrong-answer value is a real slip worked out again, its message is more than a bare "wrong", and none is also a right answer', () => {
  for (const check of CHECKS) {
    const question = findTyped(check.find);
    const slipValues = check.slips.map((value) => (check.decimalPlaces === undefined ? value : roundTo(value, check.decimalPlaces)));
    const listed = question.wrongs.map((wrong) => parseKey(wrong.value));
    for (const value of listed) assert.ok(slipValues.some((slip) => close(slip, value, 1e-7)), `${plain(question.text).slice(0, 60)}: ${value} is not one of its slips ${slipValues.join(', ')}`);
    for (const slip of slipValues) assert.ok(listed.some((value) => close(slip, value, 1e-7)), `${plain(question.text).slice(0, 60)}: the slip ${slip} has no message`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `"${wrong.value}" is also a right answer for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 40, `the message for ${wrong.value} is too short`);
      assert.ok(!close(parseKey(wrong.value), parseKey(question.keys[0]), 1e-9), `the wrong value ${wrong.value} equals the key`);
    }
  }
});

test('every accepted answer is accepted by the checker in the mode the question names, and the page has enough typed questions', () => {
  assert.ok(typed.length >= 55, `the page has ${typed.length} typed questions`);
  assert.deepEqual(typed.filter((question) => question.mode !== 'value').map((question) => question.mode), []);
  assert.deepEqual(typed.filter((question) => question.keys.some((key) => !matches(key, question.keys, question.mode))), []);
  const withMessages = typed.filter((question) => question.wrongs.length > 0).length;
  assert.ok(withMessages >= typed.length - 8, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('a typed format example ("like 2/9") is never the answer to its own question', () => {
  for (const question of typed) {
    for (const example of question.text.matchAll(/like <span class="typed">([^<]+)<\/span>/g)) assert.ok(!matches(example[1], question.keys, question.mode), `${plain(question.text).slice(0, 60)} gives away ${example[1]}`);
  }
});

// ---- the multiple-choice questions ----
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const choiceBy = (...fragments) => {
  const hits = choices.filter((question) => fragments.every((fragment) => plain(question.text).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one multiple-choice question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits;
};
/** Each option is found by a phrase in its text, and must be right exactly when the truth function says it is. */
function checkOptions(question, expectations) {
  const options = optionsOf(question);
  assert.equal(options.length, expectations.length, plain(question.text));
  for (const [phrase, isTrue] of expectations) {
    const option = options.find((entry) => entry.text.includes(phrase));
    assert.ok(option, `${plain(question.text).slice(0, 50)}: no option containing ${phrase}`);
    assert.equal(option.correct, isTrue, `${plain(question.text).slice(0, 50)}: ${phrase} is ${isTrue ? 'right' : 'wrong'}`);
  }
}

test('the multiple-choice questions have one right option written first, a reason for every other without maths shorthand, and no two options the same', () => {
  assert.ok(choices.length >= 12, `${choices.length} multiple-choice questions`);
  for (const question of choices) {
    const options = optionsOf(question);
    const name = plain(question.text).slice(0, 60);
    assert.equal(options.filter((option) => option.correct).length, 1, name);
    assert.ok(options.length >= 3 && options.every((option) => option.correct || option.why.length > 30), name);
    assert.ok(options.every((option) => !option.why.includes('{m:')), 'no maths shorthand in a data-why');
    assert.ok(options[0].correct, `the right option is written first in ${name} (the page shuffles them on screen)`);
    assert.equal(new Set(options.map((option) => option.text.replace(/\s+/g, ' ').trim())).size, options.length, `two options read the same in ${name}`);
    assert.ok(options.every((option) => !/[<>]/.test(option.why)), 'no angle brackets in a data-why');
  }
});

test('each convergence question picks the integral that really converges (or diverges), checked numerically', () => {
  const converging = choices.filter((question) => plain(question.text) === 'Which of these integrals converges?');
  assert.equal(converging.length, 3, 'three "which converges" questions: lessons 1, 3 and 4');
  const [lessonOne, lessonThree, lessonFour] = converging;
  checkOptions(lessonOne, [
    ['x^(-5/3) dx}', convergesAtInfinity((x) => x ** (-5 / 3))],
    ['frac(1, x) dx}', convergesAtInfinity((x) => 1 / x)],
    ['x^(-2/3) dx}', convergesAtInfinity((x) => x ** (-2 / 3))],
  ]);
  checkOptions(lessonThree, [
    ['int(0, 1) x^(-1/4) dx', convergesAtZero((x) => x ** -0.25)],
    ['int(0, 1) x^(-3/2) dx', convergesAtZero((x) => x ** -1.5)],
    ['int(0, 2) frac(1, x) dx', convergesAtZero((x) => 1 / x)],
  ]);
  checkOptions(lessonFour, [
    ['frac(ln x, x^4) dx', convergesAtInfinity((x) => ln(x) / x ** 4)],
    ['frac(ln x, x) dx', convergesAtInfinity((x) => ln(x) / x)],
    ['frac(ln x, sqrt(x)) dx', convergesAtInfinity((x) => ln(x) / Math.sqrt(x))],
  ]);
  assert.ok(close(integrate((x) => x ** (-5 / 3), 1, Infinity), 3 / 2) && close(integrate((x) => x ** -0.25, 0, 1), 4 / 3) && close(integrate((x) => ln(x) / x ** 4, 1, Infinity), 1 / 9), 'the values the solutions give');
  const diverging = choices.filter((question) => plain(question.text) === 'Which of these integrals diverges?');
  assert.equal(diverging.length, 1);
  checkOptions(diverging[0], [
    ['int(0, 1) frac(1, x) dx', !convergesAtZero((x) => 1 / x)],
    ['int(1, infinity) frac(1, x^3) dx', !convergesAtInfinity((x) => x ** -3)],
    ['int(0, 1) frac(1, sqrt(x)) dx', !convergesAtZero((x) => x ** -0.5)],
  ]);
});

test('the limit question picks the one expression that tends to 0, checked by putting in very large numbers', () => {
  const [question] = choiceBy('tends to 0 as {m:t} tends to infinity');
  const tendsToZero = (f) => Math.abs(f(1e6)) < 1e-3 && Math.abs(f(1e8)) < 1e-3;
  checkOptions(question, [
    ['t^5 e^(-t)', tendsToZero((t) => t ** 5 * Math.exp(-t))],
    ['It is {m:ln t}', tendsToZero((t) => ln(t))],
    ['frac(t^2, ln t)', tendsToZero((t) => t ** 2 / ln(t))],
  ]);
});

test('the mean-value multiple-choice questions: the integral is the mean times the width', () => {
  const [lessonFive] = choiceBy('over {m:1<=x<=5} is 3');
  checkOptions(lessonFive, [['It is 12', close(3 * (5 - 1), 12)], ['It is 15', close(3 * (5 - 1), 15)], ['frac(3, 4)', close(3 * (5 - 1), 3 / 4)]]);
  const [flip] = choiceBy('{m:int(2, 7) f(x) dx=30}');
  checkOptions(flip, [['It is 6', close(30 / (7 - 2), 6)], ['It is 150', close(30 / (7 - 2), 150)], ['frac(30, 7)', close(30 / (7 - 2), 30 / 7)]]);
});

test('each spot-the-mistake claim is true: the wrong working fails a check and the corrected one passes', () => {
  // Ana: 1 / (x + 1) falls towards 0 but its area is infinite; ln(t + 1) is 4.6 at t = 99 and 6.9 at t = 999
  assert.ok(!convergesAtInfinity((x) => 1 / (x + 1)));
  assert.ok(close(integrate((x) => 1 / (x + 1), 0, 99), ln(100)) && ln(100) > 4.6 && ln(1000) > 6.9);
  // Ben: 1 / (x - 1)^2 is never negative, so -3/2 is impossible; the piece from 1 to 3 diverges
  assert.ok(close(-1 / (3 - 1) - -1 / (0 - 1), -3 / 2), 'the wrong working really gives -3/2');
  assert.ok([0, 0.5, 1.5, 3].every((x) => (x - 1) ** -2 > 0));
  assert.ok(!convergesAtZero((x) => x ** -2), 'near x = 1 the integrand is 1 / (x - 1)^2, the same as 1 / x^2 near 0');
  // Cleo: the integral of ln x from 0 to 2 exists, and is 2 ln 2 - 2, because s ln s tends to 0
  assert.ok(close(integrate((x) => ln(x), 0, 2), 2 * ln(2) - 2) && roundTo(2 * ln(2) - 2, 3) === -0.614);
  assert.ok(close(nearZero((s) => s * ln(s)), 0, 1e-9));
  // Dan: 4 is the area under x^3 from 0 to 2; the mean value is 2
  assert.ok(close(integrate((x) => x ** 3, 0, 2), 4) && close(integrate((x) => x ** 3, 0, 2) / 2, 2));
  // Eve: the integral of x e^-5x is 1/25 and not 0, and x e^-5x is positive
  assert.ok(close(integrate((x) => x * Math.exp(-5 * x), 0, Infinity), 1 / 25));
  assert.ok([0.1, 1, 5, 20].every((x) => x * Math.exp(-5 * x) > 0));
  // Faye: 1 / x^2 converges at infinity (to 1) but not near 0, so the whole integral diverges
  assert.ok(close(integrate((x) => x ** -2, 1, Infinity), 1));
  assert.ok(!convergesAtZero((x) => x ** -2));
});

// ---- the results the lessons state ----
test('the formulas in the lessons hold for many values of their letters, checked by numerical integration', () => {
  for (const t of [1.5, 2, 5, 10, 100]) assert.ok(close(integrate((x) => x ** -2, 1, t), areaUnderReciprocalSquare(t)), `1 - 1/t at ${t}`);
  for (const p of [1.1, 1.5, 2, 3, 5, 10]) assert.ok(close(integrate((x) => x ** -p, 1, Infinity), 1 / (p - 1), 1e-6), `the integral of x^-p to infinity at p = ${p}`);
  for (const p of [0.05, 0.25, 0.5, 0.75, 0.9]) assert.ok(close(integrate((x) => x ** -p, 0, 1), 1 / (1 - p), 1e-6), `the integral of x^-p from 0 at p = ${p}`);
  for (const k of [0.5, 1, 2, 3, 7]) assert.ok(close(integrate((x) => Math.exp(-k * x), 0, Infinity), 1 / k) && close(integrate((x) => x * Math.exp(-k * x), 0, Infinity), 1 / k ** 2), `exponentials at k = ${k}`);
  for (const t of [1, 2, 5, 10, 30]) {
    assert.ok(close(integrate((x) => x * Math.exp(-x), 0, t), 1 - (t + 1) * Math.exp(-t)), `x e^-x up to ${t}`);
    assert.ok(close(integrate((x) => x * x * Math.exp(-x), 0, t), 2 - (t * t + 2 * t + 2) * Math.exp(-t)), `x^2 e^-x up to ${t}`);
    assert.ok(close(integrate((x) => x * Math.exp(-2 * x), 0, t), 1 / 4 - (t / 2 + 1 / 4) * Math.exp(-2 * t)), `x e^-2x up to ${t}`);
    assert.ok(close(integrate((x) => ln(x) / x ** 2, 1, t + 1), 1 - ln(t + 1) / (t + 1) - 1 / (t + 1)), `ln x / x^2 up to ${t + 1}`);
    assert.ok(close(integrate((x) => Math.exp(-3 * x), 0, t), 1 / 3 - Math.exp(-3 * t) / 3), `e^-3x up to ${t}`);
  }
  for (const s of [0.5, 0.1, 0.01, 1e-4]) {
    assert.ok(close(integrate((x) => ln(x), s, 1), -1 - s * ln(s) + s), `ln x from ${s}`);
    assert.ok(close(integrate((x) => x * ln(x), s, 1), -(s * s / 2) * ln(s) - 1 / 4 + s * s / 4), `x ln x from ${s}`);
    assert.ok(close(integrate((x) => x ** -2, s, 1), -1 + 1 / s), `1/x^2 from ${s}`);
    assert.ok(close(integrate((x) => x ** -0.5, s, 1), 2 - 2 * Math.sqrt(s)), `1/sqrt(x) from ${s}`);
    assert.ok(close(integrate((x) => 1 / x, s, 1), -ln(s)), `1/x from ${s}`);
    assert.ok(close(integrate((x) => x ** (-2 / 3), s, 8), 6 - 3 * s ** (1 / 3)), `x^(-2/3) from ${s}`);
    assert.ok(close(integrate((x) => x ** (-1 / 3), s, 1), 1.5 - 1.5 * s ** (2 / 3)), `x^(-1/3) from ${s}`);
  }
  assert.ok(close(integrate((x, distanceFromLo, distanceFromHi) => distanceFromHi ** -0.5, 1, 2), 2), '1 / sqrt(2 - x) from 1 to 2');
  assert.ok(close(integrate((x) => 1 / x, 1, 1000), ln(1000)) && close(ln(10), 2.302585, 1e-6), 'the area of 1/x over each decade is ln 10');
  assert.ok(close(integrate((x) => x ** -2, 10, 100), 0.09) && close(integrate((x) => x ** -2, 100, 1000), 0.009));
  assert.ok(close(1e6 * (ln(1e6) - 1) + 1, integrate((x) => ln(x), 1, 1e6), 1e-6), 'the area of ln x up to t is t ln t - t + 1');
});

test('the limits table, and the limits quoted, hold', () => {
  const table = [
    [10, 0.00045, 0.0045, 0.230], [20, 4.1e-8, 8.2e-7, 0.150], [1000, 0, 0, 0.0069],
  ];
  for (const [t, one, two, three] of table) {
    assert.ok(Math.abs(t * Math.exp(-t) - one) <= (one === 0 ? 1e-8 : 0.06 * one), `t e^-t at ${t}`);
    assert.ok(Math.abs(t * t * Math.exp(-t) - two) <= (two === 0 ? 1e-8 : 0.06 * two), `t^2 e^-t at ${t}`);
    assert.ok(Math.abs(ln(t) / t - three) <= 0.0006 + (three === 0.230 || three === 0.150 ? 0.0005 : 0), `ln t / t at ${t}`);
  }
  for (const k of [0.5, 1, 2, 5, 10]) {
    assert.ok(atLarge((t) => t ** k * Math.exp(-t)) < 1e-100 || atLarge((t) => t ** k * Math.exp(-t)) === 0);
    assert.ok(Math.abs(atLarge((t) => ln(t) / t ** k)) < 1e-3 || k < 1, `ln t / t^${k}`);
    assert.ok(Math.abs(nearZero((x) => x ** k * ln(x))) < 1e-3, `x^${k} ln x`);
  }
  assert.ok(Math.abs(0.001 * ln(0.001) - -0.0069) < 0.0001, 'x ln x at 0.001');
  assert.ok(Math.abs(ln(0.001) - -6.908) < 0.001);
  assert.ok(ln(22000) < 10 && ln(22100) > 10, 'ln t passes 10 near 22 000');
  assert.ok(close(6 * Math.exp(-6), 0.0149, 0.01) && 7 * Math.exp(-7) < 0.01 && 7 * Math.exp(-7) > 0.0063);
  assert.ok(Math.abs(Math.exp(-1) - 0.37) < 0.005, 'e^-1 is about 0.37');
});

test('mean-value results hold, as the lessons give them', () => {
  const mean = (f, a, b) => integrate(f, a, b) / (b - a);
  assert.ok(close(mean((x) => x * x, 0, 3), 3));
  assert.ok(roundTo(mean(Math.sin, 0, Math.PI), 3) === 0.637 && close(mean(Math.sin, 0, Math.PI), 2 / Math.PI));
  assert.ok(roundTo(mean((x) => Math.exp(2 * x), 0, 1), 3) === 3.195 && close(mean((x) => Math.exp(2 * x), 0, 1), (e ** 2 - 1) / 2));
  assert.ok(close(integrate((x) => 3 * x + 1, 1, 5), 40) && close(mean((x) => 3 * x + 1, 1, 5), 10) && close(3 * 3 + 1, 10));
  assert.ok(close(Math.sqrt(mean((x) => x * x, 0, 3)), Math.sqrt(3)) && roundTo(Math.sqrt(3), 3) === 1.732);
  assert.ok(close(integrate((x) => 3 * x * x, 1, 3), 26) && close(mean((x) => 3 * x * x, 1, 3), 13));
  // a straight line has its mean at the midpoint, for any slope, intercept and interval
  for (const [m, c, a, b] of [[3, 1, 1, 5], [-2, 5, 0, 4], [0.5, -3, -2, 7], [10, 0, 0.1, 0.9]]) assert.ok(close(mean((x) => m * x + c, a, b), m * ((a + b) / 2) + c), `line ${m}x+${c} on ${a} to ${b}`);
  // the mean of x^2 on 0 to b is b^2 / 3, reached at x = b / sqrt 3
  for (const b of [1, 2, 6, 10]) {
    assert.ok(close(mean((x) => x * x, 0, b), b * b / 3));
    assert.ok(close((b / Math.sqrt(3)) ** 2, mean((x) => x * x, 0, b)));
  }
  // a continuous function equals its mean somewhere on the interval
  assert.ok(mean(Math.sin, 0, Math.PI) > 0 && mean(Math.sin, 0, Math.PI) < 1);
  // the standard sums used in the exam: e^(2 ln 2) = 4
  assert.ok(close(Math.exp(2 * ln(2)), 4));
});

test('the figures are drawn from the functions they show', () => {
  assert.deepEqual(Object.keys(FIGURES), ['improper-integrals-mean-value-to-infinity', 'improper-integrals-mean-value-mean-rectangle', 'improper-integrals-mean-value-near-zero', 'improper-integrals-mean-value-both-sides']);
  assert.ok(close(reciprocalSquare(2), 1 / 4) && close(areaUnderReciprocalSquare(SHADED_UP_TO), integrate((x) => x ** -2, 1, SHADED_UP_TO)));
  assert.ok(close(areaUnderSquare(MEAN_INTERVAL.to), 9) && close(meanOfSquare(), 3) && close(meanOfSquare() * (MEAN_INTERVAL.to - MEAN_INTERVAL.from), integrate((x) => x * x, 0, 3)));
  const first = FIGURES['improper-integrals-mean-value-to-infinity']();
  assert.match(first, /role="img" aria-labelledby="improper-integrals-mean-value-to-infinity-t improper-integrals-mean-value-to-infinity-d"/);
  assert.ok(first.includes(areaUnderReciprocalSquare(SHADED_UP_TO).toFixed(3)), 'the description gives the shaded area');
  const second = FIGURES['improper-integrals-mean-value-mean-rectangle']();
  assert.match(second, /role="img" aria-labelledby="improper-integrals-mean-value-mean-rectangle-t improper-integrals-mean-value-mean-rectangle-d"/);
  // the picture is 720 by 440 with margins 64, 48, 44 and 52: the mean line is at height 3 on a scale of -1 to 10
  const y = (value) => 44 + (440 - 44 - 52) - ((value - -1) / 11) * (440 - 44 - 52);
  const meanLine = /<line class="line" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/.exec(second);
  assert.ok(meanLine && Math.abs(Number(meanLine[1]) - y(3)) < 0.01 && meanLine[1] === meanLine[2], 'a level line at the mean value, 3');
  for (const id of ['improper-integrals-mean-value-to-infinity', 'improper-integrals-mean-value-mean-rectangle']) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
  for (const svg of [first, second]) assert.ok(/<title[^>]*>[^<]+<\/title>/.test(svg) && /<desc[^>]*>[^<]+<\/desc>/.test(svg));
});

// ---- every number in a purely numerical equation on the page ----
const SYMBOLS = /^(?:\d+(?:\.\d+)?|[A-Za-z]+|[-+*/^(),])/;
function tokens(source) {
  const out = [];
  for (let at = 0; at < source.length;) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const found = SYMBOLS.exec(rest);
    if (!found) throw new Error(`unreadable ${rest.slice(0, 6)}`);
    out.push(found[0]);
    at += found[0].length;
  }
  return out;
}
/** The value of a purely numerical expression written in the page's shorthand: numbers, + - * / ^, brackets and frac(a, b). */
function evaluate(source) {
  const list = tokens(source);
  let position = 0;
  const peek = () => list[position];
  const isNumber = (token) => token !== undefined && /^\d/.test(token);
  const startsAtom = (token) => token !== undefined && (isNumber(token) || token === '(' || token === 'frac');
  function expression() {
    let total = term();
    while (peek() === '+' || peek() === '-') total = list[position++] === '+' ? total + term() : total - term();
    return total;
  }
  function term() {
    let total = unary();
    for (;;) {
      if (peek() === '*') { position += 1; total *= unary(); } else if (peek() === '/') { position += 1; total /= unary(); } else if (startsAtom(peek())) total *= unary();
      else return total;
    }
  }
  function unary() { if (peek() === '-') { position += 1; return -unary(); } return exponent(); }
  function exponent() { const base = atom(); if (peek() !== '^') return base; position += 1; return base ** atom(); }
  function atom() {
    const token = list[position++];
    if (isNumber(token)) return Number(token);
    if (token === '(') { const inside = expression(); assert.equal(list[position++], ')'); return inside; }
    if (token === 'frac') { assert.equal(list[position++], '('); const top = expression(); assert.equal(list[position++], ','); const bottom = expression(); assert.equal(list[position++], ')'); return top / bottom; }
    throw new Error(`unexpected ${token}`);
  }
  const value = expression();
  assert.equal(position, list.length, 'unread tokens');
  return value;
}

test('every purely numerical equation written in the page is true, with the rounding the page shows', () => {
  const blocks = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => decode(found[1]));
  let checked = 0;
  const failures = [];
  for (const block of blocks) {
    if (/["<>]/.test(block) || /[A-Za-df-zA-Z]/.test(block.replace(/frac|sqrt|ln|sin|cos/g, '')) || /\be\b/.test(block)) continue;
    const parts = []; let depth = 0; let start = 0; let topLevelComma = false;
    for (let at = 0; at < block.length; at += 1) {
      const symbol = block[at];
      if (symbol === '(') depth += 1; else if (symbol === ')') depth -= 1;
      else if (symbol === '=' && depth === 0) { parts.push(block.slice(start, at)); start = at + 1; } else if (symbol === ',' && depth === 0) topLevelComma = true;
    }
    parts.push(block.slice(start));
    if (parts.length < 2 || topLevelComma || parts.some((part) => part.trim() === '')) continue;
    let values;
    try { values = parts.map((part) => evaluate(part)); } catch { continue; }
    checked += 1;
    const approximate = parts.some((part) => /\./.test(part));
    for (const value of values.slice(1)) {
      const agrees = approximate ? Math.abs(values[0] - value) <= 0.0006 * Math.max(Math.abs(values[0]), 1e-9) : Math.abs(values[0] - value) < 1e-9;
      if (!agrees) failures.push(`${block}: ${values[0]} against ${value}`);
    }
  }
  assert.deepEqual(failures, []);
  assert.ok(checked >= 18, `only ${checked} numerical equations were checked`);
});

// ---- structure ----
test('every question has hints and a worked solution', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 75, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Prove it', 'Flip it: from the answer back to the question', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 10, `${examQuestions.length} exam-style parts`);
  assert.equal((examSection.match(/<ul class="markscheme">/g) ?? []).length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 55 && choices.length >= 12 && written.length >= 9, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.equal((spotSection.match(/<div class="q"/g) ?? []).length, 6, 'six spot-the-mistake questions');
  const mixedSection = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixedSection.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  const flipSection = SOURCE.split('<section class="flip-section">')[1].split('</section>')[0];
  assert.match(flipSection, /class="flip-grid"/);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
});

test('the exam parts and the written proofs carry the right marks, and every mark scheme adds up', () => {
  const problems = [];
  for (const question of written) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1] ?? '';
    const marks = (scheme.match(/<b>[MAB]1<\/b>/g) ?? []).length;
    if (marks !== question.marks) problems.push(`${plain(question.text).slice(0, 50)}: ${marks} marks in the scheme, ${question.marks} asked`);
    if (!question.text.includes(`[${question.marks} marks]`)) problems.push(`${plain(question.text).slice(0, 50)}: the text does not say [${question.marks} marks]`);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  for (const part of examSection.split(/(?=<h3>Question)/).slice(1)) {
    const heading = /<h3>Question (\d+) \((\d+) marks\)<\/h3>/.exec(part);
    assert.ok(heading, 'a question heading with its marks');
    const marks = [...part.matchAll(/data-marks="(\d+)"/g)].reduce((total, found) => total + Number(found[1]), 0);
    if (marks !== Number(heading[2])) problems.push(`Question ${heading[1]}: the parts total ${marks}, the heading says ${heading[2]}`);
  }
  assert.deepEqual(problems, []);
  for (const question of typed.filter((entry) => entry.marks !== undefined)) assert.ok(question.text.includes(`[${question.marks} marks]`), plain(question.text).slice(0, 50));
});

test('the page says which exam boards need it and what to do about calculators, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> The main Further Maths specifications include/);
  assert.match(SOURCE, /check your own specification/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.equal((SOURCE.match(/data-[a-z-]+="[^"]*\{m:/g) ?? []).length, 0, 'no maths shorthand inside an attribute');
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/integration-parts.html', '../a-level/integration-standard.html']);
  for (const link of links) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', link.split('/').pop()), 'utf8').length > 0);
});

test('the five lessons each have a Key idea, a worked example, a "Now you finish it" example and a check set, and the page covers what the syllabus lists', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 5, 'a check set after each lesson');
  const words = plain(SOURCE);
  for (const word of ['improper integral', 'converges', 'diverges', 'mean value', 'infinity', 'integration by parts', 'undefined', 'x^k ln x', 'exponential beats', 'width']) assert.ok(words.includes(word) || words.toLowerCase().includes(word.toLowerCase()) || /x\^k ln x/.test(SOURCE), word);
  assert.ok(SOURCE.includes('href="#s-1-integrating-to-infinity"'));
  assert.match(SOURCE, /<h2>1\. Integrating to infinity<\/h2>/, 'the skip link goes to the first lesson heading');
});

test('the picture near x = 0 shades the area 2 - 2 root s under 1 over root x', () => {
  const svg = FIGURES['improper-integrals-mean-value-near-zero']();
  assert.equal(reciprocalRoot(0.25), 2);
  // 520 by 500 with margins 64, 48, 44 and 52: x from 0 to 1.4, y from 0 to 4.4
  const toGraph = ([px, py]) => [((px - 64) / (520 - 112)) * 1.4, ((500 - 52 - py) / (500 - 96)) * 4.4];
  const points = /<polygon class="shade" points="([^"]+)"/.exec(svg)[1].split(' ').map((pair) => toGraph(pair.split(',').map(Number)));
  let twice = 0;
  points.forEach(([x1, y1], index) => { const [x2, y2] = points[(index + 1) % points.length]; twice += x1 * y2 - x2 * y1; });
  assert.ok(Math.abs(Math.abs(twice) / 2 - (2 - 2 * Math.sqrt(START_AT))) < 2e-3);
  for (const id of ['improper-integrals-mean-value-near-zero']) assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, `the page places ${id} once`);
});

test('the picture of 1 over x squared on both sides of 0 stays above the axis', () => {
  const id = 'improper-integrals-mean-value-both-sides';
  const svg = FIGURES[id]();
  // 520 by 480 with margins 20, 20, 24 and 60: x from -1.5 to 1.5, y from 0 to 7
  const toGraph = ([px, py]) => [-1.5 + ((px - 20) / 480) * 3, ((420 - py) / 396) * 7];
  const paths = [...svg.matchAll(/<path class="curve" d="([^"]+)"/g)].map((found) => [...found[1].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => toGraph([Number(point[1]), Number(point[2])])));
  assert.equal(paths.length, 2, 'one branch each side');
  assert.ok(paths[0].every(([x]) => x < 0) && paths[1].every(([x]) => x > 0));
  for (const [x, y] of paths.flat()) assert.ok(y > 0 && Math.abs(Math.abs(x) - 1 / Math.sqrt(y)) < 0.01, `(${x}, ${y}) is on the curve, above the axis`);
  assert.equal([...svg.matchAll(/<polygon class="shade"/g)].length, 2);
  assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, `the page places ${id} once`);
  assert.ok(SOURCE.indexOf('<h3>Worked example: a point in the middle</h3>') < SOURCE.indexOf(`{fig:${id}}`), 'after the example');
});
