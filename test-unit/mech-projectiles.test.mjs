// Checks for the Mechanics "Projectiles" page (src/pages/courses/a-level-mechanics/projectiles.html) that a general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the data in the question, with this file's own
//    small projectile helpers, never from the page;
//  - every arithmetic chain in a {m:...} (numbers, fractions and square roots) is evaluated on both sides;
//  - every wrong-answer value is a named slip and is not also a right answer;
//  - a mark scheme has as many lines as the marks, and its last mark names the key;
//  - an answer that is rounded is not within 1e-6 of a rounding boundary;
//  - the figures draw the launches the page gives, and no figure on a question shows the answer (in its words or its data).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches, splitList } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/projectiles.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/mech/glossary/projectiles.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'projectiles.html');
const FULL_SOURCE = readFileSync(PAGE, 'utf8');
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs

// ---------- this file's own projectile helpers (g = 9.8, up positive) ----------
const G = 9.8;
const radians = (degrees) => (degrees * Math.PI) / 180;
const degrees = (rad) => (rad * 180) / Math.PI;
const across = (speed, angle) => speed * Math.cos(radians(angle));
const up = (speed, angle) => speed * Math.sin(radians(angle));
/** The positive solution of  4.9 t^2 - q t - h = 0: the time to fall to h metres below the launch point, launched upwards at q. */
const timeToDrop = (q, h) => (q + Math.sqrt(q * q + 2 * G * h)) / G;
const timeLevel = (q) => (2 * q) / G;
/** The height (up positive) at time t for an up part q. */
const heightAt = (q, t) => q * t - 0.5 * G * t * t;
/** The two times at which a launch with up part q is at height y (earlier first). */
const timesAtHeight = (q, y) => { const root = Math.sqrt(q * q - 2 * G * y); return [(q - root) / G, (q + root) / G]; };
const greatestHeight = (q) => (q * q) / (2 * G);
const sig = (value, figures) => Number(value.toPrecision(figures));
const places = (value, decimalPlaces) => Number(value.toFixed(decimalPlaces));
const clean = (value) => Number(value.toFixed(9));

test('the helpers here are right: hand-worked values', () => {
  assert.equal(clean(timeLevel(24.5)), 5);
  assert.equal(clean(greatestHeight(24.5)), 30.625);
  assert.equal(clean(heightAt(24.5, 2.5)), 30.625);
  assert.equal(sig(timeToDrop(0, 122.5), 3), 5);
  assert.equal(clean(timeToDrop(0, 122.5)), 5);
  assert.deepEqual(timesAtHeight(11.76, 0).map(clean), [0, 2.4]);
  assert.equal(sig(across(18, 50), 3), 11.6);
  assert.equal(places(degrees(Math.atan(15 / 8)), 1), 61.9);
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

const SPEED_OF_KICK = { p: 20, q: 25 * (3 / 5) }; // exam 1: 25 m/s, tan beta = 3/4, so p = 20 and q = 15
const EXAM_TWO_TIME = timeToDrop(9, 3.5);

const EXPECTED = [
  // warm-up and recap
  { find: 'longest side of 12 centimetres', key: () => 12 * Math.cos(radians(40)), sf: 3, wrong: () => ({ 7.71: 12 * Math.sin(radians(40)) }) },
  { find: '5t^2-12t-2=0', key: () => (12 + Math.sqrt(144 + 40)) / 10, sf: 3, wrong: () => ({ '-0.156': (12 - Math.sqrt(184)) / 10 }) },
  { find: 'skater glides', key: () => 7.5 * 4, wrong: () => ({ 11.5: 7.5 + 4 }) },
  { find: 'thrown straight up at 11 metres per second', key: () => 11 - G * 1.4, sf: 3, wrong: () => ({ 24.72: 11 + G * 1.4 }) },
  { find: 'thrown straight up at 8.4 metres per second', key: () => greatestHeight(8.4), sf: 3, wrong: () => ({ 7.2: 8.4 ** 2 / G }) },
  // 1. the launch velocity and its two parts
  { find: 'javelin leaves the hand at 28', key: () => across(28, 32), sf: 3, figure: 'projectiles-question-javelin', wrong: () => ({ 14.8: up(28, 32) }) },
  { find: 'hose at 9.5 metres per second', key: () => up(9.5, 55), sf: 3, figure: 'projectiles-question-hose', wrong: () => ({ 5.45: across(9.5, 55) }) },
  { find: '20i+21j metres per second. Find its launch speed', key: () => Math.hypot(20, 21), wrong: () => ({ 41: 20 + 21 }) },
  { find: '18i+10j metres per second. Find the angle', key: () => degrees(Math.atan(10 / 18)), dp: 1, wrong: () => ({ 60.9: degrees(Math.atan(18 / 10)) }) },
  // 2. flights that return to the launch level
  { find: '20i+12.25j metres per second. Find its range', key: () => 20 * timeLevel(12.25), sf: 3, figure: 'projectiles-question-range', wrong: () => ({ 25: 20 * (12.25 / G) }) },
  { find: '9i+15j metres per second. Find the greatest height', key: () => greatestHeight(15), sf: 3, figure: 'projectiles-question-height', wrong: () => ({ 23: 15 ** 2 / G }) },
  { find: 'football is kicked from level ground at 18', key: () => timeLevel(up(18, 55)), sf: 3, figure: 'projectiles-question-time', wrong: () => ({ '1.50': up(18, 55) / G, 2.11: timeLevel(across(18, 55)) }) },
  { find: 'At the highest point of its flight' },
  { find: 'struck from level ground at 27', key: () => across(27, 20) * timeLevel(up(27, 20)), sf: 3, figure: 'projectiles-question-long', wrong: () => ({ 23.9: across(27, 20) * (up(27, 20) / G) }) },
  // 3. launching from a height
  { find: 'thrown horizontally at 7 metres per second from the top of a wall 32', key: () => 7 * timeToDrop(0, 32), sf: 3, figure: 'projectiles-question-castle', wrong: () => ({ 12.6: 7 * Math.sqrt(32 / G) }) },
  { find: 'arrow is shot from a platform 4 metres', key: () => timeToDrop(up(20, 25), 4), sf: 3, figure: 'projectiles-question-arrow', wrong: () => ({ 1.72: timeLevel(up(20, 25)) }) },
  { find: '20deg below the horizontal', key: () => timeToDrop(-up(16, 20), 5), sf: 3, figure: 'projectiles-question-below', wrong: () => ({ 1.71: timeToDrop(up(16, 20), 5) }) },
  { find: 'Two balls leave the same height' },
  // 4. where is the projectile
  { find: '24i+10j metres per second. A fence 3.6', key: () => heightAt(10, 18 / 24), sf: 3, figure: 'projectiles-question-fence', wrong: () => ({ 3.825: 10 * 0.75 - 4.9 * 0.75, 7.5: 10 * 0.75 }) },
  { find: '8i+11j metres per second. It is 2 metres above the ground twice', key: () => timesAtHeight(11, 2)[1], sf: 3, figure: 'projectiles-question-twice', wrong: () => ({ 0.2: timesAtHeight(11, 2)[0] }) },
  { find: '14i+11.76j metres per second. Find how far across', key: () => 14 * (11.76 / G), sf: 3, figure: 'projectiles-question-top', wrong: () => ({ 33.6: 14 * timeLevel(11.76) }) },
  // 5. the velocity at a given moment
  { find: '10i+22j metres per second. Find its speed 1.5 seconds later', key: () => Math.hypot(10, 22 - G * 1.5), sf: 3, figure: 'projectiles-question-speed', wrong: () => ({ 24.2: Math.hypot(10, 22) }) },
  { find: 'thrown horizontally at 9 metres per second from a point 12 metres', key: () => degrees(Math.atan(Math.sqrt(2 * G * 12) / 9)), dp: 1, figure: 'projectiles-question-landing-angle', wrong: () => ({ 30.4: degrees(Math.atan(9 / Math.sqrt(2 * G * 12))) }) },
  { find: '12i+20j metres per second. Find the time at which it is moving at 45deg below', key: () => (20 + 12) / G, sf: 3, wrong: () => ({ 0.816: (20 - 12) / G }) },
  { find: 'How does its speed as it lands compare' },
  // flip it
  { find: 'lands 30 metres away after 2.4 seconds', key: () => Math.hypot(30 / 2.4, (G * 2.4) / 2), sf: 3, wrong: () => ({ 24.3: 30 / 2.4 + (G * 2.4) / 2 }) },
  { find: 'marble rolls off the edge of a table at 2.5', key: () => 0.5 * G * (1.1 / 2.5) ** 2, sf: 3, figure: 'projectiles-flip-table', wrong: () => ({ 2.16: 4.9 * 0.44 }) },
  { find: 'hit from level ground at 15 metres per second', key: () => timeLevel(Math.sqrt(15 ** 2 - 9 ** 2)), sf: 3, wrong: () => ({ 1.22: Math.sqrt(15 ** 2 - 9 ** 2) / G }) },
  // spot the mistake
  { find: 'Dev says' },
  { find: 'Ella says' },
  { find: 'Farid says' },
  // mixed review
  { find: 'javelin is released 1.8 metres above', key: () => Math.hypot(across(24, 30), Math.sqrt(up(24, 30) ** 2 + 2 * G * 1.8)), sf: 3, figure: 'projectiles-review-javelin', wrong: () => ({ 24: 24 }) },
  { find: 'thrown horizontally at 6 metres per second from a height', key: () => (6 * Math.tan(radians(55))) ** 2 / (2 * G), sf: 3, wrong: () => ({ 0.901: (6 / Math.tan(radians(55))) ** 2 / (2 * G) }) },
  { find: 'point 1.2 metres above level ground with a velocity of 11i+6j', key: () => 11 * timeToDrop(6, 1.2), sf: 3, figure: 'projectiles-review-window', wrong: () => ({ 13.5: 11 * timeLevel(6) }) },
  { find: 'lands nearer to the kicker' },
  // exam style: question 1 (25 m/s, tan beta = 3/4)
  { find: 'horizontal component of the launch velocity', key: () => SPEED_OF_KICK.p, marks: 2, figure: 'projectiles-exam-kick', wrong: () => ({ 15: SPEED_OF_KICK.q }) },
  { find: 'reach its greatest height, in seconds', key: () => SPEED_OF_KICK.q / G, sf: 3, marks: 2, wrong: () => ({ 2.04: SPEED_OF_KICK.p / G }) },
  { find: 'distance from O to the point where the ball lands', key: () => SPEED_OF_KICK.p * timeLevel(SPEED_OF_KICK.q), sf: 3, marks: 3, wrong: () => ({ 30.6: SPEED_OF_KICK.p * (SPEED_OF_KICK.q / G) }) },
  { find: 'speed of the ball 2 seconds after it is kicked', key: () => Math.hypot(SPEED_OF_KICK.p, SPEED_OF_KICK.q - 2 * G), sf: 3, marks: 3, wrong: () => ({ 4.6: Math.abs(SPEED_OF_KICK.q - 2 * G) }) },
  // exam style: question 2 (3.5 m up, 12.5i + 9j)
  { find: 'time before the ball hits the ground', key: () => EXAM_TWO_TIME, sf: 3, marks: 3, figure: 'projectiles-exam-height', wrong: () => ({ 1.84: timeLevel(9) }) },
  { find: 'horizontal distance of the landing point', key: () => 12.5 * EXAM_TWO_TIME, sf: 3, marks: 2, wrong: () => ({ 23: 12.5 * timeLevel(9) }) },
  { find: 'speed of the ball as it hits the ground', key: () => Math.hypot(12.5, 9 - G * EXAM_TWO_TIME), sf: 3, marks: 3, wrong: () => ({ 15.4: Math.hypot(12.5, 9) }) },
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
    if (!expected.key) { assert.equal(question.type, 'mc', `question ${index + 1} has no key, so it should be multiple choice`); return; }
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
    assert.match(question.text, asked, `question ${index + 1} says the accuracy asked for`);
  });
  assert.ok(count >= 25, 'the page has many rounded answers');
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
  assert.ok(checked >= 35, `checked ${checked} chains (a guard against the scan finding too few)`);
  assert.deepEqual(wrong, []);
});

test('the worked examples give the numbers the page says', () => {
  // lesson 1
  assert.equal(Math.hypot(6, 8), 10);
  assert.equal(places(degrees(Math.atan(8 / 6)), 1), 53.1);
  assert.deepEqual([across(18, 50), up(18, 50)].map((v) => sig(v, 3)), [11.6, 13.8]);
  assert.equal(Math.hypot(8, 15), 17);
  assert.equal(places(degrees(Math.atan(15 / 8)), 1), 61.9);
  assert.deepEqual([across(30, 20), up(30, 20)].map((v) => sig(v, 3)), [28.2, 10.3]);
  // lesson 2
  assert.deepEqual([clean(timeLevel(24.5)), clean(14 * timeLevel(24.5)), sig(greatestHeight(24.5), 3)], [5, 70, 30.6]);
  assert.equal(24.5 / G, 2.5);
  assert.equal(sig(timeLevel(up(22, 35)), 3), 2.58);
  assert.equal(sig(across(22, 35) * timeLevel(up(22, 35)), 3), 46.4);
  assert.deepEqual([19.6 / G, timeLevel(19.6), 16 * timeLevel(19.6)].map(clean), [2, 4, 64]);
  // lesson 3
  assert.equal(clean(timeToDrop(0, 122.5)), 5);
  assert.equal(35 * 5, 175);
  assert.equal(sig(timeToDrop(up(13, 38), 2), 3), 1.85);
  assert.equal(sig(across(13, 38) * timeToDrop(up(13, 38), 2), 3), 19);
  assert.deepEqual([sig(10 / 4.9, 3), sig(timeToDrop(0, 10), 3), sig(3 * timeToDrop(0, 10), 3)], [2.04, 1.43, 4.29]);
  // lesson 4
  assert.equal(clean(heightAt(8, 10.8 / 18)), 3.036);
  assert.equal(clean(3.036 - 2.4), 0.636);
  assert.deepEqual(timesAtHeight(14, 3).map((t) => sig(t, 3)), [0.233, 2.62]);
  assert.deepEqual(timesAtHeight(14, 3).map((t) => sig(10 * t, 3)), [2.33, 26.2]);
  assert.equal(sig(timeLevel(14), 4), 2.857);
  assert.equal(sig(heightAt(9, 25 / 20), 3), 3.59);
  // lesson 5
  assert.equal(clean(20 - G * 3), -9.4);
  assert.equal(sig(Math.hypot(13, 9.4), 3), 16);
  assert.equal(places(degrees(Math.atan(9.4 / 13)), 1), 35.9);
  assert.equal(clean(timeLevel(14.7)), 3);
  assert.equal(sig(Math.hypot(8, 14.7), 3), 16.7);
  assert.equal(places(degrees(Math.atan(14.7 / 8)), 1), 61.4);
  assert.equal(clean(16 - G * 2), -3.6);
  assert.equal(sig(Math.hypot(7, 3.6), 3), 7.87);
  assert.equal(places(degrees(Math.atan(3.6 / 7)), 1), 27.2);
  // worked: launched below the horizontal (10 m/s, 30 below, 12 m up) and the up velocity at a known height
  const belowTime = (-5 + Math.sqrt(25 + 4 * 4.9 * 12)) / (2 * 4.9);
  assert.deepEqual([sig(belowTime, 3), sig(10 * Math.cos(radians(30)) * belowTime, 3)], [1.14, 9.84]);
  assert.equal(sig(-Math.sqrt(25 + 19.6 * 3), 3), -9.15);
  assert.equal(sig(Math.atan(9.4 / 13) * 180 / Math.PI, 4), 35.87);
  // flip it
  assert.deepEqual([27 / 1.5, clean(4.9 * 1.5)], [18, 7.35]);
  assert.equal(sig(Math.hypot(18, 7.35), 3), 19.4);
  assert.equal(places(degrees(Math.atan(7.35 / 18)), 1), 22.2);
  assert.equal(Math.sqrt(22.5 * G / 2), 10.5);
  assert.equal(sig(10.5 * Math.SQRT2, 3), 14.8);
  assert.equal(sig(4.9 * (22 / 10) ** 2, 3), 23.7);
  // the model: the same flight with g
  assert.equal(sig(12 * Math.cos(radians(40)), 3), 9.19);
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

test('every figure the page uses exists, every figure is used once, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  const kinds = new Set();
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('projectiles-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
    kinds.add(/data-figure="([A-Za-z]+)"/.exec(build())[1]);
  }
  assert.deepEqual([...kinds].sort(), ['droppedParcel', 'forceDiagram', 'motionGraph', 'projectilePath', 'timedPath', 'velocitiesOnPath']);
  assert.ok(USED_FIGURES.length >= 30, 'every worked example and many questions have a figure');
});

const dataOf = (svg, name) => Number(new RegExp(`<svg[^>]* data-${name}="([^"]*)"`).exec(svg)?.[1]);

test('each path figure draws the launch the page gives (speed, angle, height) and a sketch is not a figure of another launch', () => {
  const fig = (name) => FIGURES[`projectiles-${name}`]();
  const launch = (name, speed, angle, height = 0) => {
    const svg = fig(name);
    assert.ok(Math.abs(dataOf(svg, 'speed') - speed) < 0.01, `${name}: speed ${dataOf(svg, 'speed')} should be ${speed}`);
    assert.ok(Math.abs(dataOf(svg, 'angle') - angle) < 0.01, `${name}: angle ${dataOf(svg, 'angle')} should be ${angle}`);
    assert.ok(Math.abs(dataOf(svg, 'launch-height') - height) < 0.01 || svg.includes(' data-launch-height') === false, `${name}: height`);
    assert.equal(dataOf(svg, 'g'), 9.8, `${name}: g`);
  };
  const parts = (across, upPart) => [Math.hypot(across, upPart), degrees(Math.atan2(upPart, across))];
  launch('intro-kick', ...parts(6, 8));
  launch('worked-resolve', 18, 50);
  launch('worked-components', ...parts(8, 15));
  launch('faded-resolve', 30, 20);
  launch('question-javelin', 28, 32);
  launch('question-hose', 9.5, 55);
  launch('worked-level', ...parts(14, 24.5));
  launch('worked-angle', 22, 35);
  launch('faded-level', ...parts(16, 19.6));
  launch('question-range', ...parts(20, 12.25));
  launch('question-height', ...parts(9, 15));
  launch('question-time', 18, 55);
  launch('question-long', 27, 20);
  launch('worked-horizontal', 35, 0, 122.5);
  launch('worked-shot', 13, 38, 2);
  launch('faded-diver', 3, 0, 10);
  launch('question-castle', 7, 0, 32);
  launch('question-arrow', 20, 25, 4);
  launch('worked-wall', ...parts(18, 8));
  launch('faded-crossbar', ...parts(20, 9));
  launch('question-fence', ...parts(24, 10));
  launch('question-below', 16, -20, 5);
  launch('worked-below', 10, -30, 12);
  launch('question-top', ...parts(14, 11.76));
  launch('worked-landing', ...parts(8, 14.7));
  launch('faded-velocity', ...parts(7, 16));
  launch('question-speed', ...parts(10, 22));
  launch('question-landing-angle', 9, 0, 12);
  launch('flip-lands', ...parts(18, 7.35));
  launch('flip-forty-five', 10.5 * Math.SQRT2, 45);
  launch('flip-faded-tower', 10, 0, 4.9 * 2.2 ** 2);
  launch('review-javelin', 24, 30, 1.8);
  launch('review-window', ...parts(11, 6), 1.2);
  launch('exam-kick', 25, degrees(Math.atan(3 / 4)));
  launch('exam-height', ...parts(12.5, 9), 3.5);
  launch('model-path', 20, 45);
  // the worked examples' own answers are on the worked figures (a worked example may show them)
  assert.ok(Math.abs(dataOf(fig('worked-level'), 'flight-time') - 5) < 1e-6);
  assert.ok(Math.abs(dataOf(fig('worked-level'), 'range') - 70) < 1e-6);
  assert.ok(Math.abs(dataOf(fig('worked-level'), 'max-height') - 30.625) < 1e-6);
  assert.ok(Math.abs(dataOf(fig('worked-horizontal'), 'flight-time') - 5) < 1e-6);
  assert.ok(Math.abs(dataOf(fig('worked-landing'), 'flight-time') - 3) < 1e-6);
});

test('the timed path has a dot every half second, where the launch 14i + 24.5j puts the ball', () => {
  const dots = [...FIGURES['projectiles-two-motions']().matchAll(/data-t="([^"]*)" data-x="([^"]*)" data-y="([^"]*)" cx="([^"]*)" cy="([^"]*)"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(dots.length, 11, 'from 0 to 5 seconds');
  const pixels = (dots[10][3] - dots[0][3]) / dots[10][1]; // the same scale both ways
  dots.forEach(([t, x, y, cx, cy], index) => {
    assert.equal(t, index / 2);
    assert.ok(Math.abs(x - 14 * t) < 0.01 && Math.abs(y - (24.5 * t - 4.9 * t * t)) < 0.01, `the position at ${t} s`);
    assert.ok(Math.abs(cx - dots[0][3] - x * pixels) < 0.1 && Math.abs(dots[0][4] - cy - y * pixels) < 0.1, `the dot at ${t} s is drawn there`);
  });
});

test('the walls stand where the page puts them', () => {
  const walls = (name) => [...FIGURES[`projectiles-${name}`]().matchAll(/data-wall-x="([^"]*)" data-wall-height="([^"]*)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(walls('worked-wall'), [[10.8, 2.4]]);
  assert.deepEqual(walls('faded-crossbar'), [[25, 3]]);
  assert.deepEqual(walls('question-fence'), [[18, 3.6]]);
});

test('the force sketches draw the arrows the page gives', () => {
  const arrows = (svg) => [...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"/g)].map((m) => [m[1], Number(m[2]), m[3]]);
  const velocity = arrows(FIGURES['projectiles-worked-velocity']());
  assert.deepEqual(velocity.map(([label]) => label), ['13 m/s', '9.4 m/s', 'velocity']);
  assert.ok(Math.abs(velocity[2][1] - (360 - degrees(Math.atan(9.4 / 13)))) < 0.01);
  assert.deepEqual(arrows(FIGURES['projectiles-model-weight']()).map(([label, , kind]) => [label, kind]), [['W', 'force'], ['v', 'velocity']]);
  assert.deepEqual(arrows(FIGURES['projectiles-model-drag']()).map(([label, , kind]) => [label, kind]), [['W', 'force'], ['D', 'force'], ['v', 'velocity']]);
});

test('the height-time graphs draw the curves the page gives', () => {
  const points = (svg, which) => (which === 'first' ? /<polyline class="curve" data-kind="[^"]*" data-points="([^"]*)"/ : /<polyline class="curve curve-b" data-kind="[^"]*" data-line="second" data-points="([^"]*)"/).exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
  for (const [name, level] of [['worked-twice', 3], ['question-twice', 2]]) {
    const svg = FIGURES[`projectiles-${name}`]();
    points(svg, 'second').forEach(([, y]) => assert.equal(y, level, `${name}: the dashed line is at ${level}`));
  }
  const lines = FIGURES['projectiles-two-lines']();
  assert.deepEqual(points(lines, 'first'), [[0, 24.5], [5, -24.5]]);
  assert.deepEqual(points(lines, 'second'), [[0, 14], [5, 14]]);
});

test('no figure on a question shows the answer in its words or its data, and each question figure is the one the test expects', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    assert.equal(question.figure, expected.figure, `question ${index + 1}: its figure`);
    if (!question.figure) return;
    const svg = FIGURES[question.figure]();
    for (const name of ['flight-time', 'range', 'max-height']) assert.ok(!new RegExp(` data-${name}=`).test(svg), `question ${index + 1}: ${name} is shown in the figure's data`);
    const words = [`${/<title[^>]*>([^<]*)</.exec(svg)[1]}`, `${/<desc[^>]*>([^<]*)</.exec(svg)[1]}`, ...[...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]), ...[...svg.matchAll(/ data-[a-z-]+="([^"]*)"/g)].map((m) => m[1])].join(' ');
    const key = String(expectedAnswer(expected));
    assert.ok(!new RegExp(`(^|[^\\d.])${key.replace('.', '\\.')}([^\\d.]|$)`).test(words), `question ${index + 1}: its figure says ${key}`);
  });
});

test('the glossary entries are complete', () => {
  assert.ok(GLOSSARY_ENTRIES.length >= 3);
  for (const entry of GLOSSARY_ENTRIES) {
    for (const field of ['id', 'term', 'strand', 'def', 'example', 'watch']) assert.ok(entry[field] && entry[field].length > 5, `${entry.id}: ${field}`);
    assert.ok(!/\bjust\b/i.test(`${entry.def} ${entry.example} ${entry.watch}`), `${entry.id}: no "just"`);
  }
});

test('the page keeps the book\'s plain-words rules: no "just", no personal reference, no external link', () => {
  const words = plain(FULL_SOURCE.replace(/<script[\s\S]*?<\/script>/g, ''));
  assert.ok(!/\bjust\b/i.test(words), 'the word "just"');
  assert.ok(!/href="https?:/.test(FULL_SOURCE), 'an external link');
  assert.ok(!/\b[\w.+-]+@[\w-]+\.[a-z]{2,}\b/i.test(FULL_SOURCE), 'an email address');
});

test('the dropped parcel is below the plane at each time, 19.6 metres down after 2 seconds, and the velocities keep one across part', () => {
  const parcel = FIGURES['projectiles-dropped-parcel']();
  assert.deepEqual([...parcel.matchAll(/data-t="([^"]*)" data-fallen="([^"]*)"/g)].map((found) => [Number(found[1]), Number(found[2])]), [[1, 4.9], [2, 19.6]]);
  const flying = FIGURES['projectiles-velocity-along-path']();
  const velocities = [...flying.matchAll(/data-kind="velocity" data-across="([^"]*)" data-up="([^"]*)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.deepEqual(velocities.map(([across]) => across), [9, 9, 9]);
  const [rising, highest, falling] = velocities.map(([, upNow]) => upNow);
  assert.ok(Math.abs(rising - (13 - 9.8 * 0.5)) < 1e-6 && Math.abs(highest) < 1e-6 && Math.abs(falling + rising) < 1e-6, 'up, level, then down by the same amount');
});
