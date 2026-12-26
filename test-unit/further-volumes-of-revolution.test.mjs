// Checks for the Further Pure "Volumes of revolution" page (src/pages/courses/further-pure/volumes-of-revolution.html) that a
// general test cannot make. Nothing here reads a result from the page's own method: every typed answer is worked out again
// from the statement printed in the question (by adding up thin discs numerically, with Simpson's rule, and not by the
// antiderivative the page prints), every wrong answer that has a message is shown to be a real slip (a value worked out from
// the slip), every volume the page prints is compared with the numerical volume of the region it describes, the claims in the
// multiple-choice and spot-the-mistake questions are checked, and every plain-number sum in a hint, message, solution or
// mark scheme is added up again. Every typed answer here is the number k in V = k pi (or a plain number), as the page says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES, STRIP, MEETING_XS, upperCurve, lowerCurve, ROOT_SOLID, BOWL, CONE, SPHERE, coneLine, halfCircle } from '../src/book/further/figures/volumes-of-revolution.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'volumes-of-revolution.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const proofs = QUESTIONS.filter((question) => question.type === 'show');
const find = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

// ---- small independent tools ----
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** Looser, for numerical integrals: Simpson's rule with 400000 pieces is good to about 1e-8. */
const nearIntegral = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
/** "-19", "3/4", "0.5" as a number. */
const valueOf = (text) => { const [top, bottom] = text.split('/'); return bottom === undefined ? Number(top) : Number(top) / Number(bottom); };
/** The integral of f from a to b by Simpson's rule. */
function integrate(f, a, b, pieces = 400000) {
  const width = (b - a) / pieces;
  let total = f(a) + f(b);
  for (let i = 1; i < pieces; i += 1) total += f(a + i * width) * (i % 2 === 1 ? 4 : 2);
  return (total * width) / 3;
}
// The volume is k times pi; every function below returns k.
/** About the x-axis: the integral of y^2 dx. */
const volumeAboutX = (y, a, b) => integrate((x) => y(x) ** 2, a, b);
/** About the y-axis: the integral of x^2 dy, with x given as a function of y. */
const volumeAboutY = (x, c, d) => integrate((y) => x(y) ** 2, c, d);
/** A region between two curves about the x-axis: the integral of (upper^2 - lower^2) dx. */
const volumeBetween = (upper, lower, a, b) => integrate((x) => upper(x) ** 2 - lower(x) ** 2, a, b);
/** A parametric curve about the x-axis: the integral of y^2 (dx/dt) dt, the derivative of x taken by the caller. */
const volumeParametric = (y, xDerivative, t1, t2) => integrate((t) => y(t) ** 2 * xDerivative(t), t1, t2);
/** The coefficients of the product of two polynomials given as [c0, c1, ...]. */
const multiply = (p, q) => { const out = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { out[i + j] += a * b; })); return out; };

// ---- every typed answer, and every wrong answer that has a message ----
const covered = new Set();
/** The key is `answer`, and the wrong answers with messages are exactly `slips` (each worked out by the caller from the slip). */
function expectNumber(fragment, answer, slips = [], tolerance = near) {
  const question = find(fragment);
  covered.add(question);
  assert.equal(question.mode, 'value', fragment);
  assert.equal(question.keys.length, 1, `${fragment}: one key`);
  assert.ok(tolerance(valueOf(question.keys[0]), answer), `${fragment}: key ${question.keys[0]} should be ${answer}`);
  const wrongValues = question.wrongs.map((wrong) => valueOf(wrong.value)).sort((a, b) => a - b);
  const expected = [...slips].sort((a, b) => a - b);
  assert.equal(wrongValues.length, expected.length, `${fragment}: wrong answers ${question.wrongs.map((w) => w.value)} against slips ${expected}`);
  wrongValues.forEach((value, i) => assert.ok(tolerance(value, expected[i]), `${fragment}: wrong answer ${value} is not the slip ${expected[i]}`));
  for (const slip of slips) assert.ok(!tolerance(slip, answer), `${fragment}: slip ${slip} equals the answer`);
}
/** A volume: the key is the integral worked out numerically, and the slips are the numbers the slips give. */
const expectVolume = (fragment, integral, slips = []) => expectNumber(fragment, integral, slips, nearIntegral);

test('every typed number answer is worked out again from the question, and each wrong answer is a real slip', () => {
  // warm-up and recap
  expectVolume('Work out {m:int(0, 2) 3x^2 dx}.', integrate((x) => 3 * x * x, 0, 2), [3 * 2 ** 2, 3 * 2 ** 3]);
  expectNumber('Expand {m:(x^2+1)^2}.', multiply([1, 0, 1], [1, 0, 1])[2], [0]); // squaring each term on its own gives x^4 + 1, with no x^2 term
  expectNumber('Work out {m:frac(dx, dt)} when {m:t=3}', 2 * 3, [3 ** 2, 2]);
  expectVolume('Work out {m:int(0, 4) sqrt(x) dx}.', integrate(Math.sqrt, 0, 4), [4 ** 1.5, Math.sqrt(4)]);
  const yFromX = (y) => y * y + 1; // y = sqrt(x - 1) gives x = y^2 + 1
  assert.ok(near(Math.sqrt(yFromX(2) - 1), 2));
  expectNumber('{m:y=sqrt(x-1)}. Work out the value of {m:x}', yFromX(2), [2 * 2 - 1, 2 ** 2]);
  // lesson 1: about the x-axis
  expectNumber('A cylinder has radius 3 and length 2', 3 ** 2 * 2, [3 * 2, (3 * 2) ** 2]);
  expectNumber('Expand {m:(x+2)^2}.', multiply([2, 1], [2, 1])[1], [0, 2]); // squaring each term gives x^2 + 4, with no x term; or the 2 from the bracket
  expectVolume('between {m:x=0} and {m:x=9}', volumeAboutX(Math.sqrt, 0, 9), [9 ** 2, 9]);
  expectVolume('between {m:x=0} and {m:x=1} is spun about the x-axis. {m:V=k pi}', volumeAboutX((x) => x * x, 0, 1), [integrate((x) => x * x, 0, 1), 1 ** 4]);
  expectVolume('For the solid in the last question, {m:V=k pi}. Type {m:k}.', volumeAboutX((x) => 2 * Math.sqrt(x), 1, 4), [2 * 4 ** 2, 2 * 4 ** 2 + 2 * 1 ** 2]);
  expectVolume('{m:y=frac(1, x)} between {m:x=1} and {m:x=2}', volumeAboutX((x) => 1 / x, 1, 2), [-volumeAboutX((x) => 1 / x, 1, 2), -1 / 2 + 1 + 1]);
  // lesson 2: about the y-axis
  expectNumber('{m:y=2x}. Work out {m:x^2} when {m:y=6}', (6 / 2) ** 2, [6 ** 2, 6 / 2]);
  expectVolume('the line {m:y=6} is spun about the y-axis', volumeAboutY(Math.sqrt, 0, 6), [6 ** 2, 6]);
  expectVolume('For the solid about the y-axis in the last question', volumeAboutY((y) => Math.sqrt(y / 3), 0, 12), [12 ** 2 / 3, 12 / 3]);
  expectVolume('{m:V=pi int(0, 2) y^4 dy=k pi}', volumeAboutY((y) => y * y, 0, 2), [integrate((y) => y * y, 0, 2), 2 ** 4]);
  expectVolume('{m:V=pi int(0, 4)(4-y) dy=k pi}', volumeAboutY((y) => Math.sqrt(4 - y), 0, 4), [4 * 4, 4 - 4]);
  // lesson 3: between two curves
  const tube = volumeBetween(() => 3, () => 1, 0, 2);
  assert.ok(near(tube, 3 ** 2 * 2 - 1 ** 2 * 2));
  expectVolume('between the lines {m:y=3} and {m:y=1}', tube, [integrate(() => (3 - 1) ** 2, 0, 2), 3 ** 2 * 2]);
  expectNumber('The upper curve is {m:y_1=3x}', (3 * 1) ** 2 - (1 ** 3) ** 2, [(3 - 1) ** 2, 3 ** 2 + 1 ** 2]);
  const lineAndQuartic = volumeBetween((x) => x, (x) => x ** 4, 0, 1);
  expectVolume('For the solid with a hole in the last question', lineAndQuartic, [1 / 3 + 1 / 9, 1 / 3]);
  const meetingPoints = range(-5, 5).filter((x) => x * x === x + 2);
  assert.deepEqual(meetingPoints, [-1, 2]);
  expectNumber('The curves {m:y=x^2} and {m:y=x+2} meet at two points', Math.max(...meetingPoints), [Math.min(...meetingPoints), 2 ** 2]);
  expectVolume('between {m:y=x} and {m:y=x^3}', volumeBetween((x) => x, (x) => x ** 3, 0, 1), [1 / 3 + 1 / 7, integrate((x) => x - x ** 3, 0, 1)]);
  // lesson 4: parametric curves
  expectNumber('{m:frac(dx, dt)} when {m:t=4}', 2 * 4, [4 ** 2, 2]);
  expectNumber('Work out {m:y^2 frac(dx, dt)} when {m:t=2}', (2 * 2) ** 2 * (3 * 2 ** 2), [(2 * 2) ** 2, (2 * 2) ** 2 * 2 ** 3]);
  expectVolume('The curve {m:x=2t}, {m:y=t} for {m:0<=t<=3}', volumeParametric((t) => t, () => 2, 0, 3), [integrate((t) => t * t, 0, 3), 2 * 3 ** 3]);
  const upperT = [0, 1, 2, 3].find((t) => 2 * t + 1 === 5);
  expectNumber('{m:x=2t+1}. The curve is spun between', upperT, [5, [0, 1, 2, 3].find((t) => 2 * t + 1 === 1)]);
  expectVolume('The curve {m:x=t^2}, {m:y=t^3} for', volumeParametric((t) => t ** 3, (t) => 2 * t, 0, 1), [integrate((t) => t ** 6, 0, 1), 2 * 1 ** 7]);
  const steeperParabola = volumeParametric((t) => 3 * t, (t) => 2 * t, 0, 3);
  assert.ok(nearIntegral(steeperParabola, volumeAboutX((x) => Math.sqrt(9 * x), 0, 9))); // the check in the solution: y^2 = 9x, x from 0 to 9
  expectVolume('The curve {m:x=t^2}, {m:y=3t} for {m:0<=t<=3}', steeperParabola, [integrate((t) => 9 * t * t, 0, 3), volumeParametric((t) => Math.sqrt(3) * t, (t) => 2 * t, 0, 3)]); // no dx/dt; or y^2 taken as 3t^2
  // lesson 5: cones, spheres and unknown numbers
  const coneVolume = (radius, height) => (radius * radius * height) / 3;
  const sphereVolume = (radius) => (4 * radius ** 3) / 3;
  assert.ok(nearIntegral(volumeAboutX((x) => (3 / 4) * x, 0, 4), coneVolume(3, 4)));
  expectNumber('A cone has base radius 3 and height 4', coneVolume(3, 4), [3 * 3 * 4, (1 / 3) * 3 * 4]);
  assert.ok(nearIntegral(volumeAboutX((x) => Math.sqrt(9 - x * x), -3, 3), sphereVolume(3)));
  expectNumber('A sphere has radius 3', sphereVolume(3), [4 * 3 ** 3, (4 / 3) * 3 ** 2]);
  assert.ok(nearIntegral(volumeAboutX((x) => Math.sqrt(9 - x * x), 0, 3), sphereVolume(3) / 2));
  expectNumber('A hemisphere (half a sphere) has radius 3', sphereVolume(3) / 2, [sphereVolume(3), sphereVolume(3) / 4]);
  expectVolume('from {m:y=0} to {m:y=8}. {m:V=pi int(0, 8) 2y dy', volumeAboutY((y) => Math.sqrt(2 * y), 0, 8), [2 * 8 ** 2, 2 * 8]);
  const slopeFor = (volumeCoefficient) => range(1, 20).find((m) => nearIntegral(volumeAboutX((x) => m * x, 0, 2), volumeCoefficient));
  expectNumber('The region under {m:y=nx}', slopeFor(24), [3 ** 2]);
  assert.equal(slopeFor(24), 3);
  const twoPieces = integrate((x) => x * x, 0, 1) + integrate(() => 1, 1, 2);
  expectVolume('followed by the line {m:y=1}', twoPieces, [integrate((x) => x * x, 0, 1), 1 ** 2 * 2]);
  // flip it: an unknown limit or constant
  const limitFor = (target, volume) => range(1, 30).find((b) => nearIntegral(volume(b), target));
  expectNumber('{m:y=sqrt(3x)} between {m:x=0} and {m:x=b} is spun about the x-axis. The volume is {m:6pi}', limitFor(6, (b) => volumeAboutX((x) => Math.sqrt(3 * x), 0, b)), [2 ** 2, 6]);
  assert.equal(limitFor(6, (b) => volumeAboutX((x) => Math.sqrt(3 * x), 0, b)), 2);
  expectNumber('The volume is {m:frac(32pi, 5)}', [1, 2, 3, 4].find((b) => nearIntegral(volumeAboutX((x) => x * x, 0, b), 32 / 5)), [2 ** 5]);
  expectNumber('The region between {m:x^2=4y}, the y-axis and the line {m:y=d}', limitFor(50, (d) => volumeAboutY((y) => Math.sqrt(4 * y), 0, d)), [5 ** 2, 50]);
  assert.equal(limitFor(50, (d) => volumeAboutY((y) => Math.sqrt(4 * y), 0, d)), 5);
  expectNumber('The line {m:y=x} for {m:0<=x<=h} is spun about the x-axis. The volume is {m:9pi}', limitFor(9, (h) => volumeAboutX((x) => x, 0, h)), [3 ** 3, 9]);
  assert.equal(limitFor(9, (h) => volumeAboutX((x) => x, 0, h)), 3);
  // mixed review
  expectVolume('{m:V=pi int(1, 2) x^4 dx=k pi}', volumeAboutX((x) => x * x, 1, 2), [32 / 5, 32 / 5 + 1 / 5]);
  expectVolume('{m:y=sqrt(2x)}', volumeAboutX((x) => Math.sqrt(2 * x), 0, 3), [2 * 3 ** 2, 2 * 3]);
  expectVolume('{m:V=pi int(0, 1) y^(2/3) dy=k pi}', volumeAboutY((y) => y ** (1 / 3), 0, 1), [5 / 3, 1]);
  expectVolume('between the lines {m:y=x} and {m:y=2x}', volumeBetween((x) => 2 * x, (x) => x, 0, 1), [integrate((x) => (2 * x - x) ** 2, 0, 1), integrate((x) => 4 * x * x, 0, 1)]);
  expectVolume('The curve {m:x=t}, {m:y=t^2}', volumeParametric((t) => t * t, () => 1, 0, 3), [integrate((t) => t * t, 0, 3), 3 ** 4]);
  expectNumber('A cone has base radius 6 and height 5', coneVolume(6, 5), [6 * 6 * 5, (2 / 3) * 6 * 6 * 5]);
  expectNumber('A sphere has radius 6', sphereVolume(6), [4 * 6 ** 3, (4 / 3) * 6 ** 2]);
  const coneAboutY = volumeAboutY((y) => y / 2, 0, 4);
  assert.ok(nearIntegral(coneAboutY, coneVolume(2, 4)));
  expectVolume('the line {m:y=4} is spun about the y-axis. {m:x=frac(y, 2)}', coneAboutY, [4 ** 3 / 3, integrate((y) => y / 2, 0, 4)]);
  const coneByParameter = volumeParametric((t) => 2 * t, () => 3, 0, 1);
  assert.ok(nearIntegral(coneByParameter, coneVolume(2, 3)));
  expectVolume('The curve {m:x=3t}, {m:y=2t}', coneByParameter, [12 * 1 ** 2, integrate((t) => 4 * t * t, 0, 1)]);
  // exam style
  expectNumber('{m:y=3sqrt(x)}. Work out {m:y^2} when', 9 * 2, [(3 * 2) ** 2, 9]);
  expectNumber('{m:y=x^2+1}. Work out {m:x^2} when {m:y=5}', 5 - 1, [5 + 1, 5]);
  expectNumber('Work out {m:(x+2)^2-x^4} when {m:x=1}', (1 + 2) ** 2 - 1 ** 4, [(3 - 1) ** 2, (1 + 2) - 1 ** 2]);
  expectNumber('{m:x=t^2} and {m:y=2t}. Work out {m:y^2 frac(dx, dt)} when {m:t=1}', (2 * 1) ** 2 * (2 * 1), [(2 * 1) ** 2, 2 * 1]);
  expectNumber('about the y-axis. Work out {m:x^2}', 5 * 6, [6, 5 + 6]); // the y on its own; or 5 and 6 added
  expectNumber('A cone has base radius 3 and height 5', coneVolume(3, 5), [3 * 3 * 5, (1 / 3) * 3 * 5]);
  expectVolume('Work out {m:int(1, 3) x dx}.', integrate((x) => x, 1, 3), [3 ** 2 / 2, 3 ** 2 / 2 + 1 / 2]);
  // every typed question has been checked
  assert.deepEqual(typed.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 60)), []);
  assert.ok(covered.size >= 50, `${covered.size} typed answers checked`);
});

test('no wrong answer with its own message is also a right answer, and every message says something', () => {
  const clashes = [];
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      if (matches(wrong.value, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong.value}" is also right for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 25, `message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(clashes, []);
  const withMessages = typed.filter((question) => question.wrongs.length > 0).length;
  assert.ok(withMessages >= typed.length - 4, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('every accepted answer is accepted by the checker, and every typed question uses the value mode', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))], ['value']);
});

// ---- every volume, limit and constant the page prints in a worked example ----
/** True when `inner` (such as 8pi) is printed in the page and not as the end of a longer number (such as 18pi). */
function printsAlone(inner) {
  for (let at = SOURCE.indexOf(inner); at >= 0; at = SOURCE.indexOf(inner, at + 1)) {
    if (!/[\d.(]/.test(SOURCE[at - 1] ?? '')) return true;
  }
  return false;
}

test('every volume printed in a worked example is the volume of the region it describes, found by adding up thin discs', () => {
  const printed = [
    // [what the page prints, k in V = k pi, the same number worked out numerically]
    ['{m:8pi}', 8, volumeAboutX(Math.sqrt, 0, 4)],
    ['{m:frac(28pi, 15)}', 28 / 15, volumeAboutX((x) => x * x + 1, 0, 1)],
    ['{m:frac(13pi, 3)}', 13 / 3, volumeAboutX((x) => 2 * x + 1, 0, 1)],
    ['{m:40pi}', 40, volumeAboutY(Math.sqrt, 1, 9)],
    ['{m:frac(96pi, 5)}', 96 / 5, volumeAboutY((y) => y ** (1 / 3), 0, 8)],
    ['{m:frac(206pi, 15)}', 206 / 15, volumeAboutY((y) => y * y + 1, 0, 2)],
    ['{m:frac(2pi, 15)}', 2 / 15, volumeBetween((x) => x, (x) => x * x, 0, 1)],
    ['{m:frac(64pi, 15)}', 64 / 15, volumeBetween((x) => 2 * x, (x) => x * x, 0, 2)],
    ['{m:frac(3pi, 10)}', 3 / 10, volumeBetween(Math.sqrt, (x) => x * x, 0, 1)],
    ['{m:8pi}', 8, volumeParametric((t) => t, (t) => 2 * t, 0, 2)],
    ['{m:frac(15pi, 2)}', 15 / 2, volumeParametric((t) => t, (t) => 2 * t, 1, 2)],
    ['{m:frac(17pi, 6)}', 17 / 6, volumeParametric((t) => t + 1, (t) => 2 * t, 0, 1)],
    ['{m:128pi}', 128, volumeAboutY(Math.sqrt, 0, 16)],
    ['{m:36pi}', 36, volumeAboutX((x) => 2 * x, 0, 3)],
    ['{m:frac(72pi, 5)}', 72 / 5, volumeBetween((x) => x + 2, (x) => x * x, -1, 2)],
    ['{m:2pi}', 2, volumeParametric((t) => 2 * t, (t) => 2 * t, 0, 1)],
    ['{m:64pi}', 64, volumeAboutY((y) => Math.sqrt(2 * y), 0, 8)],
    ['{m:90pi}', 90, volumeAboutY((y) => Math.sqrt(5 * y), 0, 6)],
    ['{m:frac(512pi, 21)}', 512 / 21, volumeBetween((x) => 4 * x, (x) => x ** 3, 0, 2)],
    ['{m:frac(2pi, 9)}', 2 / 9, volumeBetween((x) => x, (x) => x ** 4, 0, 1)],
    ['{m:18pi}', 18, volumeAboutX(() => 3, 0, 2)],
  ];
  for (const [text, expected, numeric] of printed) {
    assert.ok(printsAlone(text.slice(3, -1)), `the page prints ${text}`);
    assert.ok(nearIntegral(expected, numeric), `${text}: the page says ${expected}, the discs give ${numeric}`);
  }
  // the bowl in decimals, to 4 and to 3 significant figures
  assert.equal(Number((128 * Math.PI).toPrecision(4)), 402.1);
  assert.equal(Number((90 * Math.PI).toPrecision(3)), 283);
  // the exam's frustum: y = x from h to 2h is 7/3 pi h^3, the big cone less the tip, for several h
  for (const h of [1, 2, 3.5]) {
    assert.ok(nearIntegral(volumeAboutX((x) => x, h, 2 * h), (7 / 3) * h ** 3), `frustum h = ${h}`);
    assert.ok(near((2 * h) ** 2 * (2 * h) / 3 - (h * h * h) / 3, (7 / 3) * h ** 3));
  }
  // the y-axis parametric example: x = t, y = t^2 for t from 0 to 2 about the y-axis is 8 pi
  assert.ok(nearIntegral(integrate((t) => t * t * 2 * t, 0, 2), volumeAboutY(Math.sqrt, 0, 4)) && nearIntegral(volumeAboutY(Math.sqrt, 0, 4), 8));
  // the number check of the disc formula: y = 3 from 0 to 2 is the cylinder 18 pi
  assert.ok(nearIntegral(volumeAboutX(() => 3, 0, 2), 3 ** 2 * 2));
  // the smaller solid in the third faded example: under y = sqrt(x) from 0 to 1 is pi / 2
  assert.ok(nearIntegral(volumeAboutX(Math.sqrt, 0, 1), 1 / 2));
  // the cone and the sphere, with letters: the integral of a straight line and of a half-circle, for several sizes
  for (const [radius, height] of [[1, 1], [2, 5], [3, 4], [7, 2.5]]) {
    assert.ok(nearIntegral(volumeAboutX((x) => (radius / height) * x, 0, height), (radius * radius * height) / 3), `cone ${radius}, ${height}`);
  }
  for (const radius of [1, 2, 3, 5.5]) assert.ok(nearIntegral(volumeAboutX((x) => Math.sqrt(radius * radius - x * x), -radius, radius), (4 * radius ** 3) / 3), `sphere ${radius}`);
  // the sphere's own steps: r^3 - r^3/3 = 2 r^3 / 3 at x = r, and -r^3 - (-r)^3/3 = -2 r^3 / 3 at x = -r
  for (const radius of [1, 2, 3]) assert.ok(near(radius ** 3 - radius ** 3 / 3, (2 * radius ** 3) / 3) && near(-(radius ** 3) - (-radius) ** 3 / 3, -(2 * radius ** 3) / 3));
  // the exact end values in the exam answer (b) of the two-curve question
  assert.ok(near(8 / 3 + 8 + 8 - 32 / 5, 184 / 15) && near(-1 / 3 + 2 - 4 + 1 / 5, -32 / 15) && near(184 / 15 + 32 / 15, 72 / 5));
  // the k and the limits found in the unknown-number examples
  assert.ok(nearIntegral(volumeAboutX((x) => 2 * Math.sqrt(x), 0, 4), 32));
  assert.ok(nearIntegral(volumeAboutX(Math.sqrt, 0, 6), 18));
  assert.ok(nearIntegral(volumeAboutY((y) => Math.sqrt(3 * y), 0, 4), 24));
  const kForExam = Math.sqrt(8);
  assert.ok(nearIntegral(volumeAboutX((x) => kForExam * Math.sqrt(x), 1, 3), 32) && near(kForExam, 2 * Math.sqrt(2)));
  // the equal-volume check in the second parametric worked example: the same solid, x from 0 to 4, y^2 = x
  assert.ok(nearIntegral(volumeAboutX(Math.sqrt, 0, 4), volumeParametric((t) => t, (t) => 2 * t, 0, 2)));
  // spinning the same curve about the other axis gives a different solid
  assert.ok(!nearIntegral(volumeAboutY((y) => y * y, 0, 2), volumeAboutX(Math.sqrt, 0, 4)));
});

// ---- the multiple-choice questions and the claims in them ----
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const choiceWith = (fragment) => {
  const hits = choices.filter((entry) => plain(entry.text).includes(plain(fragment)));
  assert.equal(hits.length, 1, `exactly one multiple-choice question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

test('the options of the multiple-choice questions that name an integrand are right or wrong for every x, as marked', () => {
  /** Each option is a function; the marked one must agree with `truth` at every x and each other one must differ somewhere. */
  const checkIntegrands = (fragment, truth, optionFunctions, grid) => {
    const options = optionsOf(choiceWith(fragment));
    assert.equal(options.length, optionFunctions.length, fragment);
    options.forEach((option, i) => {
      const agrees = grid.every((x) => near(optionFunctions[i](x), truth(x)));
      assert.equal(option.correct, agrees, `${fragment}: option ${i + 1} is marked ${option.correct} but agrees everywhere = ${agrees}`);
    });
    assert.equal(options.filter((option) => option.correct).length, 1);
  };
  const xs = [0.5, 1, 1.7, 2.5, 3.9];
  // region under y = 2 sqrt(x) from 1 to 4: the integrand is y^2 = 4x
  checkIntegrands('{m:y=2sqrt(x)} between {m:x=1} and {m:x=4}', (x) => (2 * Math.sqrt(x)) ** 2, [(x) => 4 * x, (x) => 2 * x, (x) => 2 * Math.sqrt(x)], xs);
  // the region between y = 3x^2 and the y-axis, about the y-axis: x^2 = y / 3
  const yValues = [1, 3, 6, 12];
  const yOptions = optionsOf(choiceWith('{m:y=3x^2} (with {m:x>=0}), the y-axis and the line {m:y=12} is spun'));
  [(y) => y / 3, (y) => 3 * y, (y) => (y * y) / 9].forEach((option, i) => {
    const agrees = yValues.every((y) => near(option(y), (Math.sqrt(y / 3)) ** 2));
    assert.equal(yOptions[i].correct, agrees, `y = 3x^2 about the y-axis: option ${i + 1}`);
  });
  // between y = x and y = x^4: x^2 - x^8 (the difference of squares), not (x - x^4)^2 and not x - x^4
  const washerOptions = optionsOf(choiceWith('{m:y=x} and {m:y=x^4} for {m:0<=x<=1} is spun about the x-axis. Which integral'));
  [(x) => x * x - x ** 8, (x) => (x - x ** 4) ** 2, (x) => x - x ** 4].forEach((option, i) => {
    const agrees = [0.1, 0.4, 0.8].every((x) => near(option(x), x ** 2 - (x ** 4) ** 2));
    assert.equal(washerOptions[i].correct, agrees, `washer option ${i + 1}`);
  });
  // the wrong washer is smaller: the volume the square-of-the-difference gives is 1/9, against 2/9
  assert.ok(nearIntegral(integrate((x) => (x - x ** 4) ** 2, 0, 1), 1 / 9));
  assert.ok(!nearIntegral(integrate((x) => (x - x ** 4) ** 2, 0, 1), 2 / 9));
  // Dev: the region between y = 4x and y = x^3 (they meet at x = 0 and x = 2), 16x^2 - x^6 and not (4x - x^3)^2
  assert.deepEqual(range(0, 5).filter((x) => 4 * x === x ** 3), [0, 2]);
  assert.ok(!nearIntegral(integrate((x) => (4 * x - x ** 3) ** 2, 0, 2), 512 / 21));
  // tube: the square of the difference is wrong at once for the lines y = 2 and y = 1
  assert.deepEqual([2 ** 2 - 1 ** 2, (2 - 1) ** 2], [3, 1]);
});

test('the claims in the other multiple-choice and spot-the-mistake questions hold', () => {
  // the thin disc: area of the circular face times the thickness, and 2 pi y is the circumference
  assert.ok(near(Math.PI * 3 ** 2 * 0.01, 0.09 * Math.PI) && near(2 * Math.PI * 3, 6 * Math.PI));
  // the limits of a y-axis integral are values of y: y = x^2 for x from 0 to 2 has y from 0 to 4
  assert.deepEqual([0, 2].map((x) => x * x), [0, 4]);
  // about the x-axis the integrand is y^2; for y = x^2 that is x^4 (not x^2), and the volume is 32/5 (Ana)
  assert.ok(nearIntegral(volumeAboutX((x) => x * x, 0, 2), 32 / 5));
  assert.ok(!nearIntegral(integrate((x) => x * x, 0, 2), 32 / 5));
  // squaring the integral is not integrating the square (Ben): pi (16/3)^2 is far from 8 pi
  assert.ok(near(integrate(Math.sqrt, 0, 4), 16 / 3) && !nearIntegral((16 / 3) ** 2, 8) && nearIntegral(volumeAboutX(Math.sqrt, 0, 4), 8));
  // Cai: y = x^2 about the y-axis from 0 to 4 is 8 pi, using x^2 = y
  assert.ok(nearIntegral(volumeAboutY(Math.sqrt, 0, 4), 8));
  // Eli: without pi the number is 1/5, with pi it is pi / 5
  assert.ok(nearIntegral(volumeAboutX((x) => x * x, 0, 1), 1 / 5));
  // Fay: forgetting dx/dt gives 8/3, the true volume is 8 pi
  assert.ok(nearIntegral(integrate((t) => t * t, 0, 2), 8 / 3) && nearIntegral(volumeParametric((t) => t, (t) => 2 * t, 0, 2), 8));
  // Gus: reversed limits give minus the volume
  assert.ok(nearIntegral(integrate((x) => x, 4, 0), -8) && nearIntegral(integrate((x) => x, 0, 4), 8));
  // the parametric formula: the t-route and the x-route give the same number for x = t^2, y = t, and dropping dx/dt does not
  assert.ok(nearIntegral(volumeParametric((t) => t, (t) => 2 * t, 0, 2), volumeAboutX(Math.sqrt, 0, 4)));
  assert.ok(!nearIntegral(integrate((t) => t * t, 0, 2), volumeAboutX(Math.sqrt, 0, 4)));
  // the limits of x for t from 1 to 2 with x = t^3 (the options say 1 to 8, 1 to 2 and 1 to 4)
  assert.deepEqual([1, 2].map((t) => t ** 3), [1, 8]);
  // the sphere: the half-circle exists exactly for -r <= x <= r, and the left half has the same volume as the right half
  for (const radius of [1, 3, 4.5]) {
    assert.ok(Number.isNaN(Math.sqrt(radius * radius - (radius + 0.1) ** 2)));
    assert.ok(nearIntegral(volumeAboutX((x) => Math.sqrt(radius * radius - x * x), -radius, 0), volumeAboutX((x) => Math.sqrt(radius * radius - x * x), 0, radius)));
  }
  // a cylinder of radius 3 and length 2 has volume 18 pi, and pi * 9 dx is a constant radius 3
  assert.ok(near(Math.sqrt(9), 3) && nearIntegral(volumeAboutX(() => 3, 0, 2), 18));
  // the size check: 8 pi fits inside a cylinder of radius 2 and length 4 (16 pi); the fraction is not always a half
  assert.ok(8 < 2 ** 2 * 4);
  assert.ok(near(volumeAboutX(Math.sqrt, 0, 4) / (2 ** 2 * 4), 1 / 2));
  assert.ok(near(volumeAboutX((x) => x * x, 0, 2) / (4 ** 2 * 2), 1 / 5));
  // the region touching the axis has no hole: the single-curve formula and the two-curve formula with y_2 = 0 agree
  assert.ok(nearIntegral(volumeBetween((x) => x * x, () => 0, 0, 2), volumeAboutX((x) => x * x, 0, 2)));
  // the rewrites about the y-axis: x^2 = y for y = x^2 and x^2 = y^4 for y = sqrt(x)
  for (const y of [1, 2, 3.5]) assert.ok(near(Math.sqrt(y) ** 2, y) && near((y * y) ** 2, y ** 4));
  // the cone is a third of the cylinder with the same base and height, for several shapes
  for (const [radius, height] of [[1, 1], [6, 5], [3, 4]]) assert.ok(nearIntegral(volumeAboutX((x) => (radius / height) * x, 0, height) / (radius * radius * height), 1 / 3));
  // the 5/3 power in the y^(2/3) integral: 8^(5/3) = 32
  assert.ok(near(8 ** (5 / 3), 32));
});

// ---- plain-number arithmetic anywhere on the page ----
/** The value of a digits-only expression such as "frac(4*11, 2)", "7^3-1", "(-4)*1", "3(1+2)" or "128pi" (pi counted as 1); undefined if it has any other letter. */
function numericValue(source) {
  let text = source.replace(/\s+/g, '').replace(/pi/g, '(1)');
  if (!/^[\d+\-*/().^,fracsqt]+$/.test(text) || /[a-z]/.test(text.replace(/frac|sqrt/g, ''))) return undefined;
  text = text.replace(/sqrt\(/g, 'Math.sqrt(');
  for (let guard = 0; /frac\(/.test(text) && guard < 30; guard += 1) {
    text = text.replace(/frac\(([^(),]*(?:\([^()]*\)[^(),]*)*),([^()]*(?:\([^()]*\)[^()]*)*)\)/, '(($1)/($2))');
  }
  if (/frac/.test(text) || text.includes(',')) return undefined;
  text = text.replace(/\^/g, '**').replace(/(\d|\))\(/g, '$1*(');
  try { return new Function(`return (${text});`)(); } catch { return undefined; }
}

test('every plain-number equation in a hint, message, solution or mark scheme is true when added up again', () => {
  let checked = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const parts = decode(found[1]).split('=');
    if (parts.length < 2 || parts.some((part) => part.trim() === '')) continue;
    const values = parts.map(numericValue);
    if (values.some((value) => value === undefined)) continue;
    checked += 1;
    if (!values.every((value) => near(value, values[0]))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 50, `only ${checked} number equations were checked`);
});

test('every blank in a "Now you finish it" example is the value of the sum written just before it', () => {
  let checked = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)=\}<span class="blank" data-answers="([^"]*)">/g)) {
    const last = decode(found[1]).split('=').pop();
    if (/^[a-z]$/.test(last)) continue; // a blank that stands for a letter's value (k), checked below
    const value = numericValue(last);
    if (value === undefined) { wrong.push(`unreadable: ${found[1]}`); continue; }
    checked += 1;
    if (!near(value, valueOf(found[2]))) wrong.push(`${found[1]} = ${value}, not ${found[2]}`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 15, `${checked} blanks checked`);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 5);
  // the one blank that stands after words is k, and 2 is the answer worked out above (k^2 = 4 with k > 0)
  assert.ok(SOURCE.includes('{m:n=}<span class="blank" data-answers="2">'));
  assert.ok(near(Math.sqrt(32 / 8), 2));
  // every blank holds a number
  for (const found of SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)) assert.ok(Number.isFinite(valueOf(found[1])), found[1]);
});

// ---- structure ----
test('no maths shorthand reads "!=" as a factorial, and no attribute holds maths shorthand', () => {
  assert.doesNotMatch(SOURCE, /!=/);
  assert.doesNotMatch(SOURCE, /data-why="[^"]*\{m:/);
  assert.doesNotMatch(SOURCE, /data-if="[^"]*\{m:/);
  assert.doesNotMatch(SOURCE, /data-why="[^"]*[<>]/);
});

test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const rights = question.block.match(/<li data-correct>/g) ?? [];
      const reasons = question.block.match(/<li data-why="[^"]+">/g) ?? [];
      if (rights.length !== 1) problems.push(`${name}: ${rights.length} right options`);
      if (reasons.length < 2) problems.push(`${name}: fewer than two reasons`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 75, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 7, 'a check set after each of five lessons, and one each for flip it and mixed review');
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the volume back to the region', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spot.match(/<div class="q"/g) ?? []).length >= 6, 'six spot-the-mistake questions');
  assert.equal((spot.match(/data-type="mc"/g) ?? []).length, (spot.match(/<div class="q"/g) ?? []).length);
  const mixed = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixed.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  assert.ok(typed.length >= 50 && choices.length >= 18 && proofs.length >= 6, `${typed.length} typed, ${choices.length} multiple-choice, ${proofs.length} written answers`);
  const flip = SOURCE.split('<h2>Check your knowledge: flip it</h2>')[1].split('</section>')[0];
  assert.ok((flip.match(/<div class="q"/g) ?? []).length >= 6, 'six flip-it questions');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, followed by its own check set', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
    assert.match(chunk, /<h3>Worked example/, `${heading}: titled worked example`);
    assert.ok((chunk.match(/class="worked"/g) ?? []).length >= 2, `${heading}: at least two worked examples`);
  }
  const lessonThenCheck = [...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)];
  assert.equal(lessonThenCheck.length, 5);
});

test('every exam part has a mark scheme with one line for each mark, and the marks in its text agree', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 200)));
  assert.ok(parts.length >= 12, `${parts.length} exam parts`);
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.ok(totalMarks >= 30, `${totalMarks} marks in all`);
  const written = parts.filter((part) => part.type === 'show');
  assert.ok(written.length >= 6, `${written.length} written answers in the exam section`);
  for (const part of written) assert.ok(part.block.includes('Write your answer on paper, then open the mark scheme.'), plain(part.text).slice(0, 40));
});

test('the page names the boards carefully, the calculator advice and how to type a volume, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Volumes of revolution about the x-axis and the y-axis are part of the Further Maths pure content[^<]*Check your own specification/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /<b>How to type an answer\.<\/b>[\s\S]*?type <span class="typed">7\/3<\/span>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.doesNotMatch(SOURCE, /data-answers="[^"]*[<>]/, 'no inequality is the answer to a question');
});

test('the first Key box links the topics the page builds on, in order, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/definite-integrals.html', '../a-level/integration-substitution.html', '../a-level/parametric.html']);
  for (const link of links) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', link.split('/').pop()), 'utf8').length > 0, link);
});

test('the page covers the syllabus row: spinning an area into a solid and adding up its slices, about both axes, with parametric curves', () => {
  const words = plain(SOURCE);
  for (const word of ['solid of revolution', 'disc', 'washer', 'about the x-axis', 'about the y-axis', 'parametric', 'cone', 'sphere', 'exact', 'slice']) assert.ok(words.includes(word), word);
  // arc length and surface area are the later topic (arc-length-surface-area): they are named only to say where this leads
  assert.ok((words.match(/surface area/gi) ?? []).length <= 1, 'the surface area of revolution belongs to the later topic');
  assert.ok((words.match(/arc length/gi) ?? []).length <= 1, 'arc length belongs to the later topic');
  // the topic row in the graph: the page needs exactly the three A-level topics it links
  const row = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8').split('\n').find((line) => line.includes("t('volumes-of-revolution'"));
  assert.ok(row.includes("['al:definite-integrals', 'al:integration-substitution', 'al:parametric']"));
});

test('the region and the washer are drawn from y = x and y = x^2, the two heights of one strip', () => {
  for (const id of ['volumes-of-revolution-between-curves', 'volumes-of-revolution-washer']) {
    assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, id);
    assert.match(FIGURES[id](), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/);
  }
  // the curves meet where the figure says they do
  for (const x of MEETING_XS) assert.equal(upperCurve(x), lowerCurve(x));
  const region = FIGURES['volumes-of-revolution-between-curves']();
  const height = (name) => Number(new RegExp(`data-measure="${name}" data-from="[^"]*" data-to="[^",]*,([^"]*)"`).exec(region)[1]);
  assert.ok(Math.abs(height('y1') - upperCurve(STRIP.x)) < 1e-6 && Math.abs(height('y2') - lowerCurve(STRIP.x)) < 1e-6);
  assert.ok(height('y1') > height('y2'), 'the upper curve is the outer radius');
  // the washer's two circles are in the ratio of the two heights
  const [outer, inner] = [...FIGURES['volumes-of-revolution-washer']().matchAll(/data-radius="([^"]*)"/g)].map((found) => Number(found[1]));
  assert.ok(Math.abs(inner / outer - height('y2') / height('y1')) < 1e-5);
});

test('the cone and the sphere are drawn from the line and the half-circle of their worked examples, with letters only', () => {
  const { r, h } = CONE;
  assert.ok(near(coneLine(0), 0) && near(coneLine(h), r), 'the line runs from the origin to (h, r)');
  assert.ok(near(halfCircle(0), SPHERE.r) && near(halfCircle(SPHERE.r), 0) && near(halfCircle(-SPHERE.r), 0));
  /** The drawn curve (class "curve") and its mirror image, as fractions of the picture's own unit, measured from the two axes. */
  const drawn = (id) => {
    const svg = FIGURES[id]();
    const [[, axisY], [axisX]] = [...svg.matchAll(/<line class="axis" x1="([^"]*)" y1="([^"]*)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
    const path = (cls) => new RegExp(`<path class="${cls}" d="M([^"]*)"`).exec(svg)[1].split(' L').map((pair) => pair.split(' ').map(Number)).map(([px, py]) => [px - axisX, axisY - py]);
    return { svg, curve: path('curve'), mirror: path('curve-b') };
  };
  const cone = drawn('volumes-of-revolution-cone');
  const unit = cone.curve.at(-1)[0] / h;
  for (const [x, y] of cone.curve) assert.ok(Math.abs(y / unit - coneLine(x / unit)) < 1e-3);
  cone.curve.forEach(([x, y], index) => assert.ok(Math.abs(cone.mirror[index][0] - x) < 0.02 && Math.abs(cone.mirror[index][1] + y) < 0.02, 'the mirror image'));
  assert.match(cone.svg, new RegExp(`class="solid-section" data-at="${h}" data-radius="${r}"`), 'the base has radius r');
  assert.match(cone.svg, new RegExp(`data-region="0,${h}"`));
  assert.match(cone.svg, new RegExp(`data-measure="h" data-from="0,[^"]*" data-to="${h},`));
  const ball = drawn('volumes-of-revolution-sphere');
  const ballUnit = ball.curve.at(-1)[0] / SPHERE.r;
  // the picture's height is a whole number of units, so its two scales differ by a hair: 0.2 of a unit in a radius of about 164
  for (const [x, y] of ball.curve) assert.ok(Math.abs(Math.hypot(x, y) - SPHERE.r * ballUnit) < 0.2, 'every point is r from the centre');
  for (const { svg } of [cone, ball]) {
    assert.match(svg, />r</);
    const words = [...svg.matchAll(/<(text|title|desc)[^>]*>([\s\S]*?)<\/\1>/g)].map((found) => found[2]).join(' ');
    assert.doesNotMatch(words, /third|1\/3|4\/3|volume|\u03c0|pi\b/i, 'the result to be shown is not on the picture');
  }
});

test('the pictures of the solid and the bowl are drawn from the functions and the limits of their worked examples', () => {
  assert.ok(SOURCE.includes('The region under {m:y=sqrt(x)} between {m:x=0} and {m:x=4} is spun about the x-axis'));
  assert.deepEqual([ROOT_SOLID.from, ROOT_SOLID.to, ROOT_SOLID.radius(4)], [0, 4, 2]);
  assert.ok(SOURCE.includes('The region between {m:y=x^2} (with {m:x>=0}), the y-axis and the lines {m:y=1} and {m:y=9} is spun about the y-axis'));
  assert.deepEqual([BOWL.from, BOWL.to, BOWL.radius(1), BOWL.radius(9)], [1, 9, 1, 3]);
  // the volumes the page gives, from many thin discs of the radius drawn
  const stacked = ({ radius, from, to }) => { const count = 4000; const step = (to - from) / count; let sum = 0; for (let index = 0; index < count; index += 1) sum += radius(from + (index + 0.5) * step) ** 2 * step; return sum; };
  assert.ok(Math.abs(stacked(ROOT_SOLID) - 8) < 1e-6, '8 pi');
  assert.ok(Math.abs(stacked(BOWL) - 40) < 1e-6, '40 pi');
  const solid = FIGURES['volumes-of-revolution-solid']();
  assert.match(solid, /class="solid-of-revolution" data-axis="x" data-from="0" data-to="4"/);
  assert.match(solid, /class="disc-slice" data-axis="x" data-from="2.1" data-to="2.3"/);
  assert.match(FIGURES['volumes-of-revolution-region'](), /data-strip="2.2"/, 'the disc is where the strip was');
  const bowl = FIGURES['volumes-of-revolution-bowl']();
  assert.match(bowl, /class="solid-of-revolution" data-axis="y" data-from="1" data-to="9"/);
  assert.match(bowl, /class="disc-slice" data-axis="y"/);
  assert.match(bowl, /data-length="x"/);
  assert.match(FIGURES['volumes-of-revolution-disc'](), /data-length="delta-x"/);
  for (const id of Object.keys(FIGURES)) assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, `${id} is on the page once`);
});
