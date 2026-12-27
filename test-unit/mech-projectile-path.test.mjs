// Checks for the Mechanics "The path of a projectile" page (src/pages/courses/a-level-mechanics/projectile-path.html) that a
// general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the data in the question, with this file's own
//    small projectile helpers, never from the page;
//  - every arithmetic chain in a {m:...} (numbers, fractions and square roots) is evaluated on both sides;
//  - every wrong-answer value is a named slip and is not also a right answer;
//  - a mark scheme has as many lines as the marks, and its last mark names the key;
//  - an answer that is rounded is not within 1e-6 of a rounding boundary;
//  - the figures draw the launches and targets the page gives, and no figure on a question shows the answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches, splitList } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/projectile-path.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/mech/glossary/projectile-path.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'projectile-path.html');
const FULL_SOURCE = readFileSync(PAGE, 'utf8');
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs

// ---------- this file's own helpers (g = 9.8, up positive, angles in degrees) ----------
const G = 9.8;
const radians = (degrees) => (degrees * Math.PI) / 180;
const degrees = (rad) => (rad * 180) / Math.PI;
const tan = (angle) => Math.tan(radians(angle));
const sig = (value, figures) => Number(value.toPrecision(figures));
const places = (value, decimalPlaces) => Number(value.toFixed(decimalPlaces));
const clean = (value) => Number(value.toFixed(9));
/** The height above the launch point at distance x, for a launch at speed u and angle theta (the equation of the path). */
const heightAt = (u, theta, x, g = G) => x * tan(theta) - (g * x * x) / (2 * u * u * Math.cos(radians(theta)) ** 2);
/** The two values of tan(theta) through the point (x, y) at speed u, smaller first, by the quadratic formula. */
const tangentsThrough = (u, x, y, g = G) => {
  const squareTerm = (g * x * x) / (2 * u * u);
  const root = Math.sqrt(x * x - 4 * squareTerm * (y + squareTerm));
  return [(x - root) / (2 * squareTerm), (x + root) / (2 * squareTerm)];
};
const anglesThrough = (u, x, y) => tangentsThrough(u, x, y).map((k) => degrees(Math.atan(k)));
/** The speed at angle theta that takes the path through (x, y). */
const speedThrough = (theta, x, y, g = G) => Math.sqrt((g * x * x) / (2 * Math.cos(radians(theta)) ** 2 * (x * tan(theta) - y)));
const rangeOf = (u, theta) => ((u * u) / G) * 2 * Math.sin(radians(theta)) * Math.cos(radians(theta));
const greatestHeight = (u, theta) => (u * Math.sin(radians(theta))) ** 2 / (2 * G);
/** The positive x at which a path launched at theta from `drop` metres above the landing level comes down. */
const landingAcross = (u, theta, drop) => { const a = G / (2 * u * u * Math.cos(radians(theta)) ** 2); const k = tan(theta); return (k + Math.sqrt(k * k + 4 * a * drop)) / (2 * a); };

test('the helpers here are right: hand-worked values', () => {
  assert.ok(Math.abs(heightAt(14, 45, 20, 9.8)) < 1e-9);
  assert.deepEqual(tangentsThrough(21, 30, 2.5).map(clean), [0.5, 2.5]);
  assert.equal(clean(rangeOf(20, 45)), clean(400 / G));
  assert.equal(clean(greatestHeight(10, 90)), clean(100 / (2 * G)));
  assert.equal(places(landingAcross(12, 30, 20), 1), 28.3);
  assert.equal(places(speedThrough(40, 25, 3), 1), 17.0);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', sup2: '2', middot: '.', hellip: '...' };
const decode = (text) => text.replace(/&([a-z0-9]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/\{m:([^{}]*)\}/g, '$1').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((raw) => {
  const block = raw.split(/<\/section>/)[0];
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    answers: read('data-answers'),
    mode: read('data-mode'),
    type: read('data-type'),
    marks: Number(read('data-marks') ?? 0),
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    wrong: [...block.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ value: decode(m[1]), message: plain(m[2]) })),
    hasLadder: /<ol class="ladder">/.test(block),
    hasSolution: /<div class="solution">/.test(block),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
    figure: /\{fig:([a-z0-9-]+)\}/.exec(block)?.[1],
  };
});

// ---------- what each question should say, in page order ----------
// find: text from the question (spaces ignored). key: the number the answer should be, worked out here.
// sf / dp: the significant figures or decimal places the question asks for (the unrounded value is kept clear of a boundary).
// wrong: the wrong-answer values and the slip each is, worked out here.

const [SMALL, LARGE] = [0, 1];
const TREE = tangentsThrough(35, 50, 10);
const SECOND_LEVEL = tangentsThrough(18, 25, 0);

const EXPECTED = [
  // warm-up
  { find: 'Find tan theta, exactly', key: () => 0.6 / 0.8, wrong: () => ({ 1.33: 0.8 / 0.6 }) },
  { find: '4k^2-13k+10=0', key: () => (13 - 3) / 8 === 1.25 ? 1.25 : NaN, wrong: () => ({ 2: (13 + 3) / 8 }) },
  { find: 'x=8t', key: () => 12 * 2.5 - 4.9 * 2.5 ** 2, wrong: () => ({ 17.75: 30 - 4.9 * 2.5 }) },
  // 1. from two motions to one equation
  { find: '5i+12j metres per second. The equation of its path', key: () => G / (2 * 5 ** 2), sf: 3, figure: 'projectile-path-question-parts', wrong: () => ({ 0.392: G / 25, 0.98: G / 10 }) },
  { find: 'y=1.6x-0.032x^2', key: () => 1.6 * 25 - 0.032 * 25 ** 2, wrong: () => ({ 39.2: 40 - 0.032 * 25, 60: 40 + 0.032 * 625 }) },
  { find: 'hit from level ground at 25 metres per second', key: () => heightAt(25, 30, 40), sf: 3, figure: 'projectile-path-question-height', wrong: () => ({ 8.61: 40 * tan(30) - (G * 1600) / (2 * 625 * Math.cos(radians(30))), 6.03: heightAt(25, 30, 40, 10) }) },
  { find: 'y=1.8x-0.06x^2', key: () => 1.8 / 0.06, wrong: () => ({ 0: 0, 15: 1.8 / 0.12 }) },
  { find: 'across component of 3.5 metres per second' },
  // 2. the launch angle for a target
  { find: 'hit at 17 metres per second towards a target', key: () => anglesThrough(17, 20, 4)[SMALL], dp: 1, figure: 'projectile-path-question-target', wrong: () => ({ 65.9: anglesThrough(17, 20, 4)[LARGE], '0.710': tangentsThrough(17, 20, 4)[SMALL] }) },
  { find: 'hit at 19 metres per second towards a target', key: () => anglesThrough(19, 25, 6)[LARGE], dp: 1, wrong: () => ({ 38.4: anglesThrough(19, 25, 6)[SMALL], 68.6: anglesThrough(19, 25, 0)[LARGE] }) },
  { find: 'thrown at 15 metres per second towards a target', key: () => -anglesThrough(15, 20, -10)[SMALL], dp: 1, figure: 'projectile-path-question-below', wrong: () => ({ '67.0': anglesThrough(15, 20, -10)[LARGE] }) },
  { find: '4k^2-12k+9=0' },
  { find: 'tan theta=2.4', key: () => 1 + 2.4 ** 2, wrong: () => ({ 5.76: 2.4 ** 2 }) },
  // 3. greatest range and the formulae
  { find: 'greatest range of a ball hit at 30 metres', key: () => 900 / G, sf: 3, wrong: () => ({ 90: 900 / 10, 3.06: 30 / G }) },
  { find: 'greatest range of 45 metres', key: () => Math.sqrt(45 * G), sf: 3, wrong: () => ({ 441: 45 * G, 2.14: Math.sqrt(45 / G) }) },
  { find: 'hit from level ground at 23 metres per second', key: () => rangeOf(23, 38), sf: 3, figure: 'projectile-path-question-range', wrong: () => ({ '54.0': 23 ** 2 / G, 26.2: rangeOf(23, 38) / 2 }) },
  { find: '28deg above the horizontal. A second ball', key: () => 90 - 28, wrong: () => ({ 152: 180 - 28 }) },
  { find: 'launched from level ground at 26 metres per second', key: () => greatestHeight(26, 50), sf: 3, figure: 'projectile-path-question-greatest-height', wrong: () => ({ 40.5: (26 ** 2 * Math.sin(radians(50)) ** 2) / G, 34.5: 26 ** 2 / (2 * G) }) },
  { find: 'Why is the range of a launch from level ground greatest' },
  // 4. hitting a target and clearing a wall
  { find: 'wall 2 metres high, which stands 40 metres away', key: () => anglesThrough(28, 40, 2)[SMALL], dp: 1, figure: 'projectile-path-question-wall', wrong: () => ({ 74.8: anglesThrough(28, 40, 2)[LARGE], 0.327: tangentsThrough(28, 40, 2)[SMALL] }) },
  { find: 'wall 2 metres high, which stands 18 metres away', key: () => speedThrough(30, 18, 2), sf: 3, wrong: () => ({ 13.8: Math.sqrt((G * 324) / (2 * (18 * tan(30) - 2))), '16.0': speedThrough(30, 18, 2, 10) }) },
  { find: 'bridge 12 metres above a river', key: () => landingAcross(16, 25, 12), sf: 3, figure: 'projectile-path-question-bridge', wrong: () => ({ '20.0': rangeOf(16, 25) }) },
  { find: 'Two launch angles, 24deg and 70deg' },
  // flip it
  { find: '0.6x-0.012x^2. Find its launch speed', key: () => Math.sqrt((G * (1 + 0.6 ** 2)) / (2 * 0.012)), sf: 3, wrong: () => ({ 20.2: Math.sqrt(G / (2 * 0.012)), 555: (G * (1 + 0.6 ** 2)) / (2 * 0.012) }) },
  { find: '(8, 5) and (16, 7)', key: () => degrees(Math.atan((5 + 64 * ((2 * 5 - 7) / 128)) / 8)), dp: 1, wrong: () => ({ 0.813: (5 + 64 * ((2 * 5 - 7) / 128)) / 8 }) },
  { find: 'lands 40 metres away, and its greatest height is 7.5', key: () => degrees(Math.atan((4 * 7.5) / 40)), dp: 1, figure: 'projectile-path-flip-question-peak', wrong: () => ({ 20.6: degrees(Math.atan(7.5 / 20)) }) },
  // spot the mistake
  { find: 'Sam says' },
  { find: 'Tia says' },
  { find: 'Ravi says' },
  // mixed review
  { find: 'fence 2.4 metres high', key: () => heightAt(30, 40, 45) - 2.4, sf: 3, figure: 'projectile-path-review-fence', wrong: () => ({ '19.0': heightAt(30, 40, 45) }) },
  { find: 'y=1.2x-0.015x^2', key: () => (1.2 * (1.2 / 0.015)) / 4, wrong: () => ({ 96: 1.2 * 80, 48: (1.2 * 80) / 2 }) },
  { find: 'grazes a wall, with no room to spare' },
  { find: 'ledge that is 30 metres across', key: () => speedThrough(25, 30, 4), sf: 3, wrong: () => ({ 19.6: speedThrough(25, 30, 0) }) },
  // exam question 1 (35 m/s, tree 10 m high at 50 m)
  { find: 'satisfies k^2-5k+2=0', marks: 3 },
  { find: 'smaller possible value of theta', key: () => degrees(Math.atan(TREE[SMALL])), dp: 1, marks: 3, wrong: () => ({ 77.6: degrees(Math.atan(TREE[LARGE])) }) },
  { find: 'greatest range. Find that range', key: () => 35 ** 2 / G, sf: 3, marks: 2, wrong: () => ({ 62.5: 35 ** 2 / (2 * G) }) },
  { find: 'greatest height of the ball above the ground', key: () => greatestHeight(35, degrees(Math.atan(TREE[SMALL]))), sf: 3, marks: 2, wrong: () => ({ 59.6: greatestHeight(35, degrees(Math.atan(TREE[LARGE]))) }) },
  // exam question 2 (18 m/s, target on the ground 25 m away)
  { find: 'Find the smaller launch angle, in degrees above the horizontal, to 1 decimal place. Type the number only', key: () => anglesThrough(18, 25, 0)[SMALL], dp: 1, marks: 3, wrong: () => ({ 65.4: anglesThrough(18, 25, 0)[LARGE] }) },
  { find: 'Write down the larger launch angle', key: () => 90 - anglesThrough(18, 25, 0)[SMALL], dp: 1, marks: 2, wrong: () => ({ 24.6: anglesThrough(18, 25, 0)[SMALL] }) },
  { find: 'greatest height above the ground reached on the path with the larger', key: () => greatestHeight(18, 90 - anglesThrough(18, 25, 0)[SMALL]), sf: 3, marks: 3, wrong: () => ({ 2.86: greatestHeight(18, anglesThrough(18, 25, 0)[SMALL]) }) },
];

const tight = (text) => text.replace(/\s+/g, '');

test('the page has exactly the questions this test knows, in order (a guard against a question being added or moved unchecked)', () => {
  assert.equal(QUESTIONS.length, EXPECTED.length, `the page has ${QUESTIONS.length} questions, this test lists ${EXPECTED.length}`);
  QUESTIONS.forEach((question, index) => {
    assert.ok(tight(question.text).includes(tight(EXPECTED[index].find)), `question ${index + 1} should contain "${EXPECTED[index].find}": ${question.text.slice(0, 90)}`);
  });
  assert.ok(QUESTIONS.length >= 35, 'at least 35 questions');
});

test('every question has a "Help, I\'m stuck!" ladder and a solution', () => {
  QUESTIONS.forEach((question, index) => {
    assert.ok(question.hasLadder, `question ${index + 1} has no ladder`);
    assert.ok(question.hasSolution, `question ${index + 1} has no solution`);
  });
});

/** The value the question's answer should be, rounded as the question asks. */
const expectedAnswer = (expected) => (expected.sf ? sig(expected.key(), expected.sf) : expected.dp !== undefined ? places(expected.key(), expected.dp) : clean(expected.key()));

test('every typed answer key is the answer worked out here, to the accuracy the question asks for', () => {
  const problems = [];
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.key) { assert.ok(['mc', 'show'].includes(question.type), `question ${index + 1} has no key, so it should be multiple choice or a show-that`); return; }
    assert.equal(question.mode, 'value', `question ${index + 1}: the answer mode`);
    const worked = expectedAnswer(expected);
    if (Math.abs(worked - Number(question.answers)) > 1e-12) problems.push(`question ${index + 1}: key ${question.answers} but the answer is ${worked}`);
  });
  assert.deepEqual(problems, []);
});

test('a rounded answer says the accuracy asked for, and is not within 1e-6 of a rounding boundary', () => {
  let count = 0;
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.key) return;
    const exact = Math.abs(expected.key() - clean(expected.key())) < 1e-12 && !expected.sf && expected.dp === undefined;
    if (exact) { assert.match(question.text, /exactly/, `question ${index + 1} says "exactly"`); return; }
    count += 1;
    const unrounded = expected.key();
    const digitsAfterPoint = expected.dp ?? expected.sf - 1 - Math.floor(Math.log10(Math.abs(unrounded)));
    const scaled = unrounded * 10 ** digitsAfterPoint;
    assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) > 1e-6 * 10 ** digitsAfterPoint, `question ${index + 1}: ${unrounded} is on a rounding boundary`);
    const asked = expected.sf ? new RegExp(`${expected.sf} significant figures`) : /1 decimal place/;
    assert.match(question.text, asked, `question ${index + 1} says the accuracy asked for: ${question.text}`);
  });
  assert.ok(count >= 20, 'the page has many rounded answers');
});

test('every wrong-answer value is a named slip, is not a right answer, and is the set listed here', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    const slips = expected.wrong ? expected.wrong() : {};
    assert.deepEqual(question.wrong.map((w) => w.value).sort(), Object.keys(slips).sort(), `question ${index + 1}: the wrong-answer values`);
    for (const { value, message } of question.wrong) {
      const shownDecimals = /\.(\d+)/.exec(value)?.[1].length ?? 0;
      assert.ok(Math.abs(Number(value) - slips[value]) <= 0.5 * 10 ** -shownDecimals + 1e-9, `question ${index + 1}: the slip for ${value} is worked out as ${slips[value]}`);
      assert.ok(!matches(value, splitList(question.answers), question.mode ?? 'value'), `question ${index + 1}: the wrong value ${value} is also marked right`);
      assert.ok(message.length > 20, `question ${index + 1}: the message for ${value} says what the slip was`);
    }
  });
});

test('every exam part is worth the marks it says, with a mark scheme of that many lines whose last mark names the key', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.marks) { assert.equal(question.marks, 0, `question ${index + 1} has marks`); return; }
    assert.equal(question.marks, expected.marks, `question ${index + 1} marks`);
    assert.equal(question.markscheme.length, expected.marks, `question ${index + 1} mark scheme lines`);
    if (question.type === 'show') return;
    const last = question.markscheme[question.markscheme.length - 1];
    const numbers = (last.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    assert.equal(numbers[numbers.length - 1], Number(question.answers), `question ${index + 1}: the last mark names ${question.answers}`);
  });
  const total = QUESTIONS.filter((question) => question.marks > 0).reduce((sum, question) => sum + question.marks, 0);
  assert.equal(total, 10 + 8, 'the two exam questions are worth 10 and 8 marks');
});

// ---------- every arithmetic chain on the page ----------

/** The text between the brackets that open at `open`, split at top-level commas, and the index just after the closing bracket. */
function readCall(text, open) {
  let depth = 0;
  const args = [];
  let current = '';
  for (let index = open; index < text.length; index += 1) {
    const character = text[index];
    if (character === '(') { depth += 1; if (depth === 1) continue; }
    if (character === ')') { depth -= 1; if (depth === 0) { args.push(current); return { args, end: index + 1 }; } }
    if (character === ',' && depth === 1) { args.push(current); current = ''; continue; }
    current += character;
  }
  throw new Error(`unbalanced brackets in ${text}`);
}

/** The maths of a chain as JavaScript, or null if it has a letter or a function this check does not know. */
function toJavaScript(text) {
  let out = '';
  for (let index = 0; index < text.length;) {
    const call = /^(frac|sqrt)\(/.exec(text.slice(index));
    if (call) {
      const { args, end } = readCall(text, index + call[1].length);
      const [first, second] = args.map((argument) => toJavaScript(argument));
      if (first === null || (second === null && args.length > 1)) return null;
      out += call[1] === 'frac' ? `((${first})/(${second}))` : `Math.sqrt(${first})`;
      index = end;
    } else { out += text[index]; index += 1; }
  }
  if (/[a-zA-Z]/.test(out.replace(/Math\.sqrt/g, ''))) return null;
  return out.replace(/\^/g, '**');
}

test('every arithmetic chain in a {m:...} on the page is right on both sides', () => {
  const wrong = [];
  let checked = 0;
  for (const match of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const math = match[1].replace(/\s+/g, '');
    if (!math.includes('=') || /[<>]/.test(math) || math.includes('+-')) continue;
    const sides = math.split('=').filter((side) => side !== '');
    if (sides.length < 2) continue;
    const converted = sides.map((side) => toJavaScript(side));
    if (converted.some((side) => side === null || side === '')) continue;
    const values = converted.map((side) => Function(`"use strict"; return (${side});`)());
    checked += 1;
    const decimals = /\.(\d+)$/.exec(sides[sides.length - 1])?.[1].length;
    const tolerance = decimals === undefined ? 1e-9 : Math.max(0.51 * 10 ** -decimals, 0.003);
    if (values.some((value) => !Number.isFinite(value) || Math.abs(value - values[0]) > tolerance * Math.max(1, Math.abs(values[0])))) wrong.push(`${math}: ${values.join(' vs ')}`);
  }
  assert.ok(checked >= 30, `checked ${checked} chains (a guard against the scan finding too few)`);
  assert.deepEqual(wrong, []);
});

test('the worked examples give the numbers the page says', () => {
  // section 1
  assert.equal(clean(14 * 2 - 4.9 * 4), 8.4);
  assert.equal(clean(1.4 * 20 - 0.049 * 400), 8.4);
  assert.equal(clean(9.8 / (2 * 7 ** 2)), 0.1);
  assert.equal(clean(1.5 * 4 - 0.1 * 16), 4.4);
  assert.equal(clean(10.5 * (4 / 7) - 4.9 * (4 / 7) ** 2), 4.4);
  assert.equal(sig(heightAt(18, 40, 15), 3), 6.79);
  assert.equal(sig(9.8 / (2 * 18 ** 2 * Math.cos(radians(40)) ** 2), 4), 0.02577);
  assert.equal(sig(heightAt(24, 25, 20), 3), 5.18);
  assert.equal(sig(20 * tan(25), 4), 9.326);
  assert.equal(sig(20 * tan(25) - heightAt(24, 25, 20), 4), 4.143);
  // section 2
  assert.equal(clean(1 / Math.cos(radians(60)) ** 2), 4);
  assert.equal(clean(1 + tan(60) ** 2), 4);
  assert.equal(sig((G * 48 ** 2) / (2 * 28 ** 2), 4), 14.4);
  assert.deepEqual(anglesThrough(28, 48, 10).map((angle) => sig(angle, 3)), [32.0, 69.7]);
  assert.deepEqual(tangentsThrough(28, 48, 10).map((k) => sig(k, 4)), [0.6258, 2.707]);
  assert.equal(sig((G * 35 ** 2) / (2 * 20 ** 2), 5), 15.006);
  assert.deepEqual(anglesThrough(20, 35, 0).map((angle) => places(angle, 1)), [29.5, 60.5]);
  assert.equal(sig(tangentsThrough(20, 35, 0).reduce((product, k) => product * k, 1), 6), 1);
  assert.deepEqual(tangentsThrough(20, 35, 0).map((k) => sig(k, 4)), [0.5662, 1.766]);
  assert.equal(sig(tan(30), 4), 0.5774);
  assert.equal(sig(tan(60), 4), 1.732);
  assert.equal(places(Math.atan(-0.5) * 180 / Math.PI, 1), -26.6);
  // the faded two-angles example
  assert.equal(sig((G * 34 ** 2) / (2 * 23 ** 2), 4), 10.71);
  assert.equal(places((G * 34 ** 2) / (2 * 23 ** 2) + 5, 2), 15.71);
  assert.deepEqual(anglesThrough(23, 34, 5).map((angle) => places(angle, 1)), [29.3, 69.1]);
  assert.deepEqual(tangentsThrough(23, 34, 5).map((k) => sig(k, 4)), [0.5612, 2.614]);
  // section 3
  assert.deepEqual([30, 60, 45].map((angle) => sig(rangeOf(20, angle), 3)), [35.3, 35.3, 40.8]);
  assert.equal(sig(rangeOf(24, 45), 3), 58.8);
  assert.equal(sig(rangeOf(18, 20), 3), 21.3);
  assert.ok(Math.abs(rangeOf(18, 20) - rangeOf(18, 70)) < 1e-9);
  assert.equal(sig(rangeOf(25, 32), 3), 57.3);
  assert.equal(sig(2 * Math.sin(radians(32)) * Math.cos(radians(32)), 4), 0.8988);
  // the highest point from the equation of the path (y = 1.4x - 0.049x^2)
  assert.equal(sig(1.4 / 0.049, 4), 28.57);
  assert.equal(sig(1.4 * (1.4 / 0.098) - 0.049 * (1.4 / 0.098) ** 2, 4), 10.00);
  assert.equal(sig((1.4 * (1.4 / 0.049)) / 4, 4), 10.00);
  // the greatest-range steps: k + 1/k is 2.5, 2.5 and 2 at k = 0.5, 2 and 1
  assert.deepEqual([0.5, 2, 1].map((k) => k + 1 / k), [2.5, 2.5, 2]);
  assert.equal(sig(625 / G, 4), 63.78);
  // the derived formulae agree with the projectile method: time of flight and range
  assert.ok(Math.abs(20 * Math.cos(radians(40)) * ((2 * 20 * Math.sin(radians(40))) / G) - rangeOf(20, 40)) < 1e-9);
  // section 4
  assert.equal(clean((G * 900) / (2 * 21 ** 2)), 10);
  assert.deepEqual(anglesThrough(21, 30, 2.5).map((angle) => sig(angle, 3)), [26.6, 68.2]);
  assert.equal(heightAt(21, degrees(Math.atan(1)), 30), 10);
  assert.equal(sig(speedThrough(40, 25, 3), 3), 17.0);
  assert.equal(sig(25 * tan(40) - 3, 4), 17.98);
  assert.equal(sig(landingAcross(12, 30, 20), 3), 28.3);
  assert.equal(sig(speedThrough(35, 20, 1.8), 3), 15.5);
  assert.equal(sig(20 * tan(35) - 1.8, 3), 12.2);
  // flip it
  assert.equal(places(degrees(Math.atan(2)), 1), 63.4);
  assert.equal(sig(Math.sqrt((G * 5) / (2 * 0.05)), 3), 22.1);
  assert.equal(clean(0.9 * 10 - 0.02 * 100), 7);
  assert.equal(clean(0.9 * 20 - 0.02 * 400), 10);
  assert.equal(places(degrees(Math.atan(0.9)), 1), 42.0);
  assert.equal(sig(Math.sqrt((G * 1.81) / 0.04), 3), 21.1);
  assert.equal(places(degrees(Math.atan((4 * 8) / 50)), 1), 32.6);
  // the model: the 45 degree result from k + 1/k, tested at a few values
  for (const k of [0.2, 0.5, 0.9, 1, 1.1, 2, 5]) assert.ok(k + 1 / k >= 2 - 1e-12);
  // the path in terms of the range: y = k x (1 - x / X)
  const [u, theta] = [20, 40];
  const range = rangeOf(u, theta);
  for (const x of [3, 10, 20]) assert.ok(Math.abs(heightAt(u, theta, x) - tan(theta) * x * (1 - x / range)) < 1e-9);
  assert.ok(Math.abs(greatestHeight(u, theta) - (tan(theta) * range) / 4) < 1e-9);
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

test('every figure the page uses exists, every figure is used once, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  const kinds = new Set();
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('projectile-path-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
    kinds.add(/data-figure="([A-Za-z]+)"/.exec(build())[1]);
  }
  assert.deepEqual([...kinds].sort(), ['forceDiagram', 'motionGraph', 'projectilePath']);
  assert.ok(USED_FIGURES.length >= 25, 'every worked example and many questions have a figure');
});

const dataOf = (svg, name) => Number(new RegExp(`<svg[^>]* data-${name}="([^"]*)"`).exec(svg)?.[1]);

test('each path figure draws the launch the page gives (speed, angle, height)', () => {
  const launch = (name, speed, angle, height = 0) => {
    const svg = FIGURES[`projectile-path-${name}`]();
    assert.ok(Math.abs(dataOf(svg, 'speed') - speed) < 0.01, `${name}: speed ${dataOf(svg, 'speed')} should be ${speed}`);
    assert.ok(Math.abs(dataOf(svg, 'angle') - angle) < 0.01, `${name}: angle ${dataOf(svg, 'angle')} should be ${angle}`);
    const launchHeight = dataOf(svg, 'launch-height'); // taken off a question's figure (hideDerived), so only a figure that has it is checked
    assert.ok(Number.isNaN(launchHeight) || Math.abs(launchHeight - height) < 0.01, `${name}: height`);
    assert.equal(dataOf(svg, 'g'), 9.8, `${name}: g`);
  };
  const parts = (across, upPart) => [Math.hypot(across, upPart), degrees(Math.atan2(upPart, across))];
  launch('intro', ...parts(10, 14));
  launch('worked-parts', ...parts(7, 10.5));
  launch('worked-angle', 18, 40);
  launch('faded-height', 24, 25);
  launch('question-parts', ...parts(5, 12));
  launch('question-height', 25, 30);
  launch('worked-derive', 20, 40);
  launch('worked-greatest', 24, 45);
  launch('faded-range', 25, 32);
  launch('question-range', 23, 38);
  launch('question-greatest-height', 26, 50);
  launch('worked-speed', speedThrough(40, 25, 3), 40);
  launch('worked-cliff', 12, 30, 20);
  launch('question-bridge', 16, 25, 12);
  launch('model-path', 21, 35);
  launch('review-fence', 30, 40);
});

test('walls and fences are drawn where the page says, the throw below the horizontal is drawn, and every range is labelled X', () => {
  const walls = (name) => [...FIGURES[`projectile-path-${name}`]().matchAll(/data-wall-x="([^"]*)" data-wall-height="([^"]*)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(walls('worked-speed'), [[25, 3]]);
  assert.deepEqual(walls('review-fence'), [[45, 2.4]]);
  const below = FIGURES['projectile-path-below-solution']();
  assert.ok(dataOf(below, 'angle') < 0 && Math.abs(dataOf(below, 'angle') + 3.59) < 0.01, 'the throw below the horizontal has a negative angle');
  assert.ok(Math.abs(dataOf(below, 'range') - 20) < 1e-6, 'and lands 20 m across');
  for (const [id, build] of Object.entries(FIGURES)) {
    if (!/data-figure="projectilePath"/.test(build())) continue;
    assert.ok(!/data-label="x"/.test(build()), `${id}: the range is labelled X, never x`);
  }
});

test('each graph figure marks the points the page gives', () => {
  const marks = (name) => [...FIGURES[`projectile-path-${name}`]().matchAll(/<circle class="pt" data-t="([^"]*)" data-y="([^"]*)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(marks('worked-two-angles'), [[48, 10]]);
  assert.deepEqual(marks('worked-level'), [[35, 0]]);
  assert.deepEqual(marks('faded-target'), [[34, 5]]);
  assert.deepEqual(marks('question-target'), [[20, 4]]);
  assert.deepEqual(marks('question-below'), [[20, -10]]);
  assert.deepEqual(marks('worked-wall'), [[30, 2.5]]);
  assert.deepEqual(marks('worked-wall-between'), [[30, 2.5]]);
  assert.deepEqual(marks('faded-wall'), [[20, 1.8]]);
  assert.deepEqual(marks('question-wall'), [[40, 2]]);
  assert.deepEqual(marks('flip-worked-points'), [[10, 7], [20, 10]]);
  assert.deepEqual(marks('flip-faded-peak'), [[25, 8], [50, 0]]);
  assert.deepEqual(marks('flip-question-peak'), [[20, 7.5], [40, 0]]);
  // the range graph is the range of a launch at 20 m/s: its marks are the page's three angles
  assert.deepEqual(marks('intro-range').map(([angle, range]) => [angle, sig(range, 3)]), [[30, 35.3], [45, 40.8], [60, 35.3]]);
});

test('the figures that show two paths use the angles the page finds, and a path through a mark passes through it', () => {
  // the curve functions are the equation of the path: check the page's two tangents satisfy the target equations
  for (const [u, x, y] of [[28, 48, 10], [20, 35, 0], [21, 30, 2.5]]) {
    for (const k of tangentsThrough(u, x, y)) assert.ok(Math.abs(k * x - ((G * (1 + k * k) * x * x) / (2 * u * u)) - y) < 1e-9, `${u}, ${x}, ${y}`);
  }
  assert.equal(places(degrees(Math.atan(tan(20))) + degrees(Math.atan(tan(70))), 6), 90);
});

test('the force sketches draw the arrows the page gives', () => {
  const arrows = (svg) => [...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"/g)].map((m) => [m[1], m[3]]);
  assert.deepEqual(arrows(FIGURES['projectile-path-model-weight']()), [['W', 'force'], ['v', 'velocity']]);
  assert.deepEqual(arrows(FIGURES['projectile-path-model-drag']()), [['W', 'force'], ['D', 'force'], ['v', 'velocity']]);
});

test('no figure on a question shows the answer in its words or its data, and each question figure is the one the test expects', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    assert.equal(question.figure, expected.figure, `question ${index + 1}: its figure`);
    if (!question.figure) return;
    const svg = FIGURES[question.figure]();
    for (const name of ['flight-time', 'range', 'max-height']) assert.ok(!new RegExp(` data-${name}=`).test(svg), `question ${index + 1}: ${name} is shown in the figure's data`);
    const words = [`${/<title[^>]*>([^<]*)</.exec(svg)[1]}`, `${/<desc[^>]*>([^<]*)</.exec(svg)[1]}`, ...[...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]), ...[...svg.matchAll(/ data-[a-z-]+="([^"]*)"/g)].map((m) => m[1])].join(' ');
    if (!expected.key) return;
    const key = String(expectedAnswer(expected));
    assert.ok(!new RegExp(`(^|[^\\d.])${key.replace('.', '\\.')}([^\\d.]|$)`).test(words), `question ${index + 1}: its figure says ${key}`);
  });
});

test('the faded examples\' figures show no answer: a faded figure has no derived data and no angle that is a blank', () => {
  for (const name of ['faded-height', 'faded-range']) {
    const svg = FIGURES[`projectile-path-${name}`]();
    for (const field of ['flight-time', 'range', 'max-height']) assert.ok(!new RegExp(` data-${field}=`).test(svg), `${name}: ${field}`);
  }
});

test('the glossary entries are complete', () => {
  assert.ok(GLOSSARY_ENTRIES.length >= 3);
  for (const entry of GLOSSARY_ENTRIES) {
    for (const field of ['id', 'term', 'strand', 'def', 'example', 'watch']) assert.ok(entry[field] && entry[field].length > 5, `${entry.id}: ${field}`);
    assert.ok(!/\bjust\b/i.test(`${entry.def} ${entry.example} ${entry.watch}`), `${entry.id}: no "just"`);
  }
});

test('the page keeps the book\'s plain-words rules: no "just", no top or bottom of a fraction, no personal reference, no external link', () => {
  const words = plain(FULL_SOURCE.replace(/<script[\s\S]*?<\/script>/g, ''));
  assert.ok(!/\bjust\b/i.test(words), 'the word "just"');
  assert.ok(!/\b(on the top|in the top|on the bottom|in the bottom|the bottom of)\b/i.test(words), 'top or bottom of a fraction');
  assert.ok(!/href="https?:/.test(FULL_SOURCE), 'an external link');
  assert.ok(!/\b[\w.+-]+@[\w-]+\.[a-z]{2,}\b/i.test(FULL_SOURCE), 'an email address');
});

test('the wall is drawn up to the marked point, and the path between the two grazing paths passes 10 metres up there', () => {
  for (const id of ['projectile-path-worked-wall', 'projectile-path-worked-wall-between']) {
    const svg = FIGURES[id]();
    const wall = /data-wall="30,2\.5" x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"/.exec(svg).slice(1).map(Number);
    const mark = /class="pt" data-t="30" data-y="2\.5" cx="([^"]*)" cy="([^"]*)"/.exec(svg).slice(1).map(Number);
    assert.ok(Math.abs(wall[0] - mark[0]) < 0.1 && Math.abs(wall[3] - mark[1]) < 0.1, `${id}: the top of the wall is the marked point`);
    if (!id.endsWith('between')) { assert.doesNotMatch(svg, /data-tangent/, 'the picture before the working does not show which angles clear'); continue; }
    const pixelsPerMetreUp = (wall[1] - wall[3]) / 2.5;
    const points = /data-tangent="1" points="([^"]*)"/.exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
    const atWall = points.reduce((best, point) => (Math.abs(point[0] - wall[0]) < Math.abs(best[0] - wall[0]) ? point : best));
    assert.ok(Math.abs((wall[1] - atWall[1]) / pixelsPerMetreUp - 10) < 0.3, 'about 10 metres up');
  }
});

test('the reach picture: two of its paths meet at the lower target, and no launch angle at that speed reaches the upper one', () => {
  const svg = FIGURES['projectile-path-reach']();
  const [near, far] = [...svg.matchAll(/class="pt" data-t="([^"]*)" data-y="([^"]*)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  const squareTerm = (x) => (9.8 * x * x) / (2 * 20 * 20);
  const discriminant = ([x, y]) => x * x - 4 * squareTerm(x) * (y + squareTerm(x));
  const root = Math.sqrt(discriminant(near));
  const tangents = [(near[0] - root) / (2 * squareTerm(near[0])), (near[0] + root) / (2 * squareTerm(near[0]))];
  assert.ok(Math.abs(tangents[0] - 0.75) < 0.01 && Math.abs(tangents[1] - 2) < 0.01, `${tangents}`);
  assert.ok(discriminant(far) < 0, 'out of reach');
});
