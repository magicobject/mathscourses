// Checks for the Mechanics "Variable acceleration" page (src/pages/courses/a-level-mechanics/kinematics-calculus.html)
// that a general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the rule in the question, with this file's own
//    small calculus helpers (derivative, integral, evaluate, definite integral, quadratic roots), never from the page;
//  - every arithmetic chain in a {m:...} (such as {m:27-9-12+5=11}) is evaluated and each side must agree;
//  - every wrong-answer value is a named slip, is not also a right answer, and the set of them is the one listed here;
//  - a mark scheme has as many lines as the marks, and its last mark names the key;
//  - no "Type it like" sample is an answer anywhere on the page;
//  - the figures draw the rules the page gives, and no figure on a question shows the answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expandedMechPageSource } from './support/mech-page-source.mjs';
import { matches, splitList } from '../public/js/book-answer.mjs';
import { FIGURES, RULES, crossingPosition } from '../src/book/mech/figures/kinematics-calculus.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/mech/glossary/kinematics-calculus.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'kinematics-calculus.html');
const FULL_SOURCE = await expandedMechPageSource('kinematics-calculus'); // the page with its {page-facts} block written out, as the build does
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs

// ---------- this file's own calculus ----------
// A rule in t is { power: coefficient }, so 3t^2 - 18t + 15 is { 2: 3, 1: -18, 0: 15 }.

const clean = (value) => Number(value.toFixed(9));
const derivative = (rule) => Object.fromEntries(Object.entries(rule).filter(([power]) => Number(power) !== 0).map(([power, coefficient]) => [Number(power) - 1, coefficient * Number(power)]));
const integral = (rule) => Object.fromEntries(Object.entries(rule).map(([power, coefficient]) => [Number(power) + 1, coefficient / (Number(power) + 1)]));
const evaluate = (rule, time) => clean(Object.entries(rule).reduce((sum, [power, coefficient]) => sum + coefficient * time ** Number(power), 0));
/** The rule plus the constant that makes it equal `value` at `time`. */
const withValueAt = (rule, time, value) => ({ ...rule, 0: clean((rule[0] ?? 0) + value - evaluate(rule, time)) });
const definite = (rule, from, to) => clean(evaluate(integral(rule), to) - evaluate(integral(rule), from));
const quadraticRoots = (rule) => {
  const [a, b, c] = [rule[2] ?? 0, rule[1] ?? 0, rule[0] ?? 0];
  const root = Math.sqrt(b * b - 4 * a * c);
  return [clean((-b - root) / (2 * a)), clean((-b + root) / (2 * a))].sort((x, y) => x - y);
};
/** The distance travelled between two times by a particle with velocity `velocity` (a quadratic): split where it is 0. */
const distanceTravelled = (velocity, from, to) => {
  const turns = quadraticRoots(velocity).filter((time) => time > from && time < to);
  const times = [from, ...turns, to];
  return clean(times.slice(1).reduce((sum, time, index) => sum + Math.abs(definite(velocity, times[index], time)), 0));
};
/** A rule as a student would type it: 3t^2-30t+72. */
const typed = (rule) => Object.entries(rule).filter(([, coefficient]) => coefficient !== 0).sort(([a], [b]) => Number(b) - Number(a)).map(([power, coefficient], index) => {
  const sign = coefficient < 0 ? '-' : index === 0 ? '' : '+';
  const size = Math.abs(coefficient);
  const power0 = Number(power) === 0;
  const body = power0 ? String(size) : `${size === 1 ? '' : size}t${Number(power) === 1 ? '' : `^${power}`}`;
  return `${sign}${body}`;
}).join('');
/** The one time at which a rule of the form p + q t is 0. */
const linearRoot = (rule) => clean(-(rule[0] ?? 0) / rule[1]);

test('the helpers here are right: hand-worked values', () => {
  assert.deepEqual(derivative({ 3: 1, 2: -6, 1: 9 }), { 2: 3, 1: -12, 0: 9 });
  assert.deepEqual(integral({ 2: 6, 0: 4 }), { 3: 2, 1: 4 });
  assert.equal(evaluate({ 2: 3, 1: -12, 0: 9 }, 4), 9);
  assert.equal(definite({ 1: 2, 0: 1 }, 1, 4), 18);
  assert.deepEqual(quadraticRoots({ 2: 3, 1: -18, 0: 15 }), [1, 5]);
  assert.equal(distanceTravelled({ 2: 3, 1: -18, 0: 15 }, 0, 6), 46);
  assert.equal(typed({ 2: 3, 1: -30, 0: 72 }), '3t^2-30t+72');
  assert.equal(typed({ 3: 2, 1: 4 }), '2t^3+4t');
  assert.equal(linearRoot({ 0: 12, 1: -4 }), 3);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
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
    typedSample: /<span class="typed">([^<]*)<\/span>/.exec(block)?.[1],
    wrong: [...block.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ value: decode(m[1]), message: plain(m[2]) })),
    hasLadder: /<ol class="ladder">/.test(block),
    hasSolution: /<div class="solution">/.test(block),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
    figure: /\{fig:([a-z0-9-]+)\}/.exec(block)?.[1],
  };
});

// ---------- what each question should say, in page order ----------
// find: text from the question; key: the answer worked out here (a number), or text: the answer typed as an expression;
// wrong: the wrong-answer values and the slip each is, worked out here.

const EXPECTED = [
  // warm-up and recap
  { find: 'Differentiate s=5t^2-4t+7', text: () => typed(derivative({ 2: 5, 1: -4, 0: 7 })), wrongText: () => ({ '10t-4+7;10t+3': 'constant kept', '5t-4': 'power only' }) },
  { find: 'Find int() (6t^2+4) dt', text: () => `${typed(integral({ 2: 6, 0: 4 }))}+c`, wrongText: () => ({ '2t^3+4t': 'no constant', '12t+c': 'differentiated' }) },
  { find: 'Solve t^2-9t+14=0', key: () => quadraticRoots({ 2: 1, 1: -9, 0: 14 })[1], wrong: () => ({ 2: quadraticRoots({ 2: 1, 1: -9, 0: 14 })[0], '-7': -7 }) },
  { find: 'Work out 3t^2-2t when t=4', key: () => evaluate({ 2: 3, 1: -2 }, 4), wrong: () => ({ 144: (3 * 4) ** 2 }) },
  { find: 'Work out int(1, 3) 2t dt', key: () => definite({ 1: 2 }, 1, 3), wrong: () => ({ 9: evaluate(integral({ 1: 2 }), 3), 10: evaluate(integral({ 1: 2 }), 3) + evaluate(integral({ 1: 2 }), 1) }) },
  // 1. differentiating
  { find: 's=3t^2+2t metres at time t seconds. Find its velocity', key: () => evaluate(derivative({ 2: 3, 1: 2 }), 4), figure: 'kinematics-calculus-question-displacement', wrong: () => ({ 56: evaluate({ 2: 3, 1: 2 }, 4), 24: evaluate({ 1: 6 }, 4) }) },
  { find: 's=t^4-2t^3', text: () => typed(derivative(derivative({ 4: 1, 3: -2 }))), wrongText: () => ({ '4t^3-6t^2': typed(derivative({ 4: 1, 3: -2 })), '12t^2-12': 'lost the t' }) },
  { find: 'v=5t^2-2t metres per second', key: () => evaluate(derivative({ 2: 5, 1: -2 }), 3), wrong: () => ({ 39: evaluate({ 2: 5, 1: -2 }, 3), '10t;10t-2': 'not evaluated' }) },
  { find: 's=2t^3-24t^2+90t', key: () => quadraticRoots(derivative({ 3: 2, 2: -24, 1: 90 }))[1], wrong: () => ({ 3: quadraticRoots(derivative({ 3: 2, 2: -24, 1: 90 }))[0], '90;24': [90, 24] }) },
  { find: 'v=6-2t metres per second at time t seconds. Which statement' },
  // 2. integrating
  { find: 'a=8t metres per second squared at time t seconds. Find its velocity', key: () => evaluate(integral({ 1: 8 }), 3), wrong: () => ({ 24: evaluate({ 1: 8 }, 3), 72: 8 * 3 * 3 }) },
  { find: 'a=4t-3', text: () => typed(withValueAt(integral({ 1: 4, 0: -3 }), 0, 5)), wrongText: () => ({ '2t^2-3t': 'no constant', '4t^2-3t+5': 'no division' }) },
  { find: 'v=3t^2+8', key: () => evaluate(withValueAt(integral({ 2: 3, 0: 8 }), 0, 7), 2), wrong: () => ({ 24: evaluate(integral({ 2: 3, 0: 8 }), 2), 20: evaluate({ 2: 3, 0: 8 }, 2) }) },
  { find: 'a=3-4t', key: () => evaluate(withValueAt(integral({ 0: 3, 1: -4 }), 2, 7), 0), wrong: () => ({ 7: 7, 5: 7 + evaluate(integral({ 0: 3, 1: -4 }), 2) }) },
  { find: 'starts from O' },
  { find: 'a=3t^(1/2)', key: () => evaluate(integral({ 0.5: 3 }), 9), figure: 'kinematics-calculus-question-root', wrong: () => ({ 81: 3 * 9 ** 1.5, 2: 2 }) },
  // 3. between two times
  { find: 'v=4t+3', key: () => definite({ 1: 4, 0: 3 }, 2, 5), wrong: () => ({ 65: evaluate(integral({ 1: 4, 0: 3 }), 5), 79: evaluate(integral({ 1: 4, 0: 3 }), 5) + evaluate(integral({ 1: 4, 0: 3 }), 2) }) },
  { find: 'v=t^2-9', key: () => distanceTravelled({ 2: 1, 0: -9 }, 0, 6), figure: 'kinematics-calculus-question-velocity', wrong: () => ({ 18: definite({ 2: 1, 0: -9 }, 0, 6), '-18': definite({ 2: 1, 0: -9 }, 0, 6) * -1 }) },
  { find: 'a=8t-3', key: () => definite({ 1: 8, 0: -3 }, 1, 3), wrong: () => ({ 27: evaluate(integral({ 1: 8, 0: -3 }), 3), 21: evaluate({ 1: 8, 0: -3 }, 3) }) },
  { find: 'A particle’s velocity changes from positive to negative'.replace('’', "'") },
  { find: 'v=2t-6', key: () => 4 + definite({ 1: 2, 0: -6 }, 0, 5), wrong: () => ({ '-5': definite({ 1: 2, 0: -6 }, 0, 5), 9: 4 - definite({ 1: 2, 0: -6 }, 0, 5) }) },
  // 4. when the formulae stop working
  { find: 'In which situation can you use v=u+at' },
  { find: 'a=10-4t', key: () => evaluate(integral({ 0: 10, 1: -4 }), 2), wrong: () => ({ 20: 10 * 2, 2: evaluate({ 0: 10, 1: -4 }, 2) }) },
  { find: 'a constant 4 metres per second squared', key: () => evaluate(withValueAt(integral({ 0: 8, 1: -2 }), 2, 4 * 2), 7), figure: 'kinematics-calculus-question-two-stage', wrong: () => ({ 7: evaluate(integral({ 0: 8, 1: -2 }), 7), 28: 4 * 7 }) },
  { find: 'v=12t-2t^2', key: () => evaluate({ 1: 12, 2: -2 }, linearRoot(derivative({ 1: 12, 2: -2 }))), wrong: () => ({ 3: linearRoot(derivative({ 1: 12, 2: -2 })), 0: 0 }) },
  // flip it
  { find: 'a=kt^2', key: () => 45 / (27 / 3), wrong: () => ({ '1.67;1.667;1.6667;5/3': 45 / 27, 15: 45 / 3 }) },
  { find: 's=bt^3-18t^2+5', key: () => 108 / 27, wrong: () => ({ 12: 108 / 9, 2: 54 / 27 }) },
  { find: 'v=4t^2-6t', key: () => (18 + 6) / 8, wrong: () => ({ 2.25: 18 / 8, 24: 24 }) },
  // spot the mistake
  { find: 'Ana says' },
  { find: 'Ben says' },
  { find: 'Cara says' },
  // mixed review
  { find: 's=2t^4-5t', key: () => evaluate(derivative(derivative({ 4: 2, 1: -5 })), 2), wrong: () => ({ 59: evaluate(derivative({ 4: 2, 1: -5 }), 2), '24t^2': 'not evaluated' }) },
  { find: 'v=0.3t^2', key: () => definite({ 2: 0.3 }, 0, 10), figure: 'kinematics-calculus-cyclist-velocity', wrong: () => ({ 30: evaluate({ 2: 0.3 }, 10), 3: 0.3 * 10 }) },
  { find: 'v=2t^2-16t+14', key: () => evaluate(derivative({ 2: 2, 1: -16, 0: 14 }), quadraticRoots({ 2: 2, 1: -16, 0: 14 })[1]), wrong: () => ({ '-12': evaluate(derivative({ 2: 2, 1: -16, 0: 14 }), quadraticRoots({ 2: 2, 1: -16, 0: 14 })[0]), 0: 0 }) },
  { find: 'v=6t^2-4t', key: () => evaluate(withValueAt(integral({ 2: 6, 1: -4 }), 0, 2), 3), wrong: () => ({ 36: evaluate(integral({ 2: 6, 1: -4 }), 3), 42: evaluate({ 2: 6, 1: -4 }, 3) }) },
  { find: 'What does int(2, 5) a dt mean' },
  { find: 'v=3t^2+2', key: () => definite({ 2: 3, 0: 2 }, 0, 4) / 4, wrong: () => ({ 72: definite({ 2: 3, 0: 2 }, 0, 4), 50: evaluate({ 2: 3, 0: 2 }, 4) }) },
  // exam style: question 1 (s = 2t^3 - 21t^2 + 72t)
  { find: 'instantaneously at rest twice. Find the later', key: () => quadraticRoots(derivative({ 3: 2, 2: -21, 1: 72 }))[1], marks: 3, wrong: () => ({ 3: quadraticRoots(derivative({ 3: 2, 2: -21, 1: 72 }))[0], '-4': -4 }) },
  { find: 'Find the acceleration of P when t=4', key: () => evaluate(derivative(derivative({ 3: 2, 2: -21, 1: 72 })), 4), marks: 2, wrong: () => ({ 0: evaluate(derivative({ 3: 2, 2: -21, 1: 72 }), 4) }) },
  { find: 'Find the displacement of P from O when t=4', key: () => evaluate({ 3: 2, 2: -21, 1: 72 }, 4), marks: 2, wrong: () => ({ 6: evaluate(derivative(derivative({ 3: 2, 2: -21, 1: 72 })), 4) }) },
  { find: 'Find the total distance travelled by P in the 5 seconds', key: () => distanceTravelled(derivative({ 3: 2, 2: -21, 1: 72 }), 0, 5), marks: 3, wrong: () => ({ 85: evaluate({ 3: 2, 2: -21, 1: 72 }, 5), 5: evaluate({ 3: 2, 2: -21, 1: 72 }, 5) - evaluate({ 3: 2, 2: -21, 1: 72 }, 4) }) },
  // exam style: question 2 (a = 6t - 30, v = 72 when t = 0)
  { find: 'Find the velocity v of P in terms of t', text: () => typed(withValueAt(integral({ 1: 6, 0: -30 }), 0, 72)), marks: 3, wrongText: () => ({ '3t^2-30t': 'no constant', '6t^2-30t+72': 'no division' }) },
  { find: 'Find the smaller of the two times', key: () => quadraticRoots(withValueAt(integral({ 1: 6, 0: -30 }), 0, 72))[0], marks: 2, wrong: () => ({ 6: quadraticRoots(withValueAt(integral({ 1: 6, 0: -30 }), 0, 72))[1] }) },
  { find: 'Find the displacement of P from O when t=6', key: () => evaluate(integral(withValueAt(integral({ 1: 6, 0: -30 }), 0, 72)), 6), marks: 3, wrong: () => ({ 0: 0 }) },
  // exam style: question 3 (v = 6 t^2 - k t, at rest when t = 3)
  { find: 'Find the value of k', key: () => 54 / 3, marks: 2, wrong: () => ({ 54: 6 * 3 ** 2 }) },
  { find: 'Find the acceleration of P when t=5', key: () => evaluate(derivative({ 2: 6, 1: -18 }), 5), marks: 2, wrong: () => ({ 60: evaluate({ 2: 6, 1: -18 }, 5) }) },
  { find: 'Find the total distance travelled by P in the first 5 seconds', key: () => distanceTravelled({ 2: 6, 1: -18 }, 0, 5), marks: 4, wrong: () => ({ '-27': definite({ 2: 6, 1: -18 }, 0, 3), 25: definite({ 2: 6, 1: -18 }, 0, 5) }) },
];

const tight = (text) => text.replace(/\s+/g, '');

test('the page has exactly the questions this test knows, in order (a guard against a question being added or moved unchecked)', () => {
  assert.equal(QUESTIONS.length, EXPECTED.length, `the page has ${QUESTIONS.length} questions, this test lists ${EXPECTED.length}`);
  QUESTIONS.forEach((question, index) => {
    assert.ok(tight(question.text).includes(tight(EXPECTED[index].find)), `question ${index + 1} should contain "${EXPECTED[index].find}": ${question.text.slice(0, 80)}`);
  });
  assert.ok(QUESTIONS.length >= 40, 'at least 40 questions');
});

test('every question has a "Help, I\'m stuck!" ladder and a solution', () => {
  QUESTIONS.forEach((question, index) => {
    assert.ok(question.hasLadder, `question ${index + 1} has no ladder`);
    assert.ok(question.hasSolution, `question ${index + 1} has no solution`);
  });
});

test('every typed answer key is the answer worked out here, and every number is exact (the page works with whole numbers and short decimals)', () => {
  const problems = [];
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (expected.text) {
      assert.equal(question.mode, 'exact', `question ${index + 1}: an expression is marked in exact mode`);
      assert.ok(matches(expected.text(), splitList(question.answers), 'exact'), `question ${index + 1}: the key ${question.answers} should accept ${expected.text()}`);
      return;
    }
    if (!expected.key) { // multiple choice
      assert.equal(question.type, 'mc', `question ${index + 1} has no key, so it should be multiple choice`);
      return;
    }
    const truth = clean(expected.key());
    if (Math.abs(truth - Number(question.answers)) > 1e-12) problems.push(`question ${index + 1}: key ${question.answers} but the answer is ${truth}`);
    assert.ok(Number.isFinite(truth) && String(truth).length < 8, `question ${index + 1}: ${truth} is a whole number or a short decimal`);
  });
  assert.deepEqual(problems, []);
});

/** A wrong value as typed (a number, or a fraction such as 5/3) as a number. */
const numberOf = (text) => (text.includes('/') ? Number(text.split('/')[0]) / Number(text.split('/')[1]) : Number(text));

test('every wrong-answer value is a named slip, is not a right answer, and is the set listed here', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    const slips = expected.wrong ? expected.wrong() : expected.wrongText ? expected.wrongText() : {};
    assert.deepEqual(question.wrong.map((w) => w.value).sort(), Object.keys(slips).sort(), `question ${index + 1}: the wrong-answer values`);
    for (const { value, message } of question.wrong) {
      if (expected.wrong) {
        const slip = slips[value];
        const shown = value.split(';').map(numberOf);
        if (shown.every(Number.isFinite)) {
          // a list such as "1.67;1.667;1.6667;5/3" is one slip written to several roundings
          shown.forEach((one, position) => {
            const worked = Array.isArray(slip) ? slip[position] : slip;
            assert.ok(Math.abs(one - clean(worked)) < 0.006, `question ${index + 1}: the slip for ${one} in ${value} is worked out as ${worked}`);
          });
        }
      }
      for (const one of value.split(';')) assert.ok(!matches(one, splitList(question.answers), question.mode ?? 'value'), `question ${index + 1}: the wrong value ${one} is also marked right`);
      assert.ok(message.length > 20, `question ${index + 1}: the message for ${value} says what the slip was`);
    }
  });
});

test('no "Type it like" sample is the answer to any question on the page', () => {
  const samples = QUESTIONS.filter((question) => question.typedSample);
  assert.ok(samples.length >= 4, 'the page has several "Type it like" samples');
  for (const question of samples) {
    for (const other of QUESTIONS.filter((candidate) => candidate.answers !== undefined)) {
      assert.ok(!matches(question.typedSample, splitList(other.answers), 'exact'), `the sample "${question.typedSample}" is an answer`);
    }
  }
});

test('every exam part is worth the marks it says, with a mark scheme of that many lines whose last mark names the key', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.marks) { assert.equal(question.marks, 0, `question ${index + 1} has marks`); return; }
    assert.equal(question.marks, expected.marks, `question ${index + 1} marks`);
    assert.equal(question.markscheme.length, expected.marks, `question ${index + 1} mark scheme lines`);
    const last = question.markscheme[question.markscheme.length - 1];
    if (expected.key) assert.equal(last.replace(/[^\d.\-]+/g, ' ').trim().split(' ').pop(), question.answers, `question ${index + 1}: the last mark names ${question.answers}`);
    else assert.ok(last.includes(question.answers), `question ${index + 1}: the last mark names ${question.answers}`);
  });
  const total = QUESTIONS.filter((question) => question.marks > 0).reduce((sum, question) => sum + question.marks, 0);
  assert.equal(total, 10 + 8 + 8, 'the three exam questions are worth 10, 8 and 8 marks');
});

// ---------- every arithmetic chain on the page ----------

/** A {m:...} chain such as 85-62=23, with only numbers and arithmetic in it, as a list of its sides. */
function numericSides(math) {
  const text = math.replace(/\s+/g, '').replace(/frac\(([^(),]+),([^()]+)\)/g, '(($1)/($2))').replace(/\^\(([^()]*)\)/g, '**($1)').replace(/\^/g, '**');
  if (!text.includes('=')) return null;
  if (/[a-zA-Z]/.test(text)) return null;
  if (!/^[\d.+\-*/()=,]*$/.test(text)) return null;
  return text.split('=').filter((side) => side !== '');
}

test('every arithmetic chain in a {m:...} on the page is right on both sides', () => {
  const chains = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((m) => m[1]).map((math) => ({ math, sides: numericSides(math) })).filter((entry) => entry.sides && entry.sides.length >= 2);
  assert.ok(chains.length >= 30, `found ${chains.length} chains (a guard against the scan finding none)`);
  const wrong = chains.filter(({ sides }) => {
    const values = sides.map((side) => Function(`"use strict"; return (${side});`)());
    return values.some((value) => Math.abs(value - values[0]) > 1e-9 * Math.max(1, Math.abs(values[0])));
  }).map(({ math }) => math);
  assert.deepEqual(wrong, []);
});

test('the worked examples give the numbers the page says', () => {
  // lesson 1
  assert.deepEqual([1, 2, 3].map((t) => evaluate({ 2: 2, 1: 3 }, t)), [5, 14, 27]);
  assert.equal(evaluate(derivative({ 2: 2, 1: 3 }), 2), 11);
  assert.deepEqual(derivative({ 2: 2, 1: 3 }), { 1: 4, 0: 3 });
  assert.equal(evaluate(derivative({ 3: 1, 2: -6, 1: 9 }), 4), 9);
  assert.equal(evaluate(derivative(derivative({ 3: 1, 2: -6, 1: 9 })), 4), 12);
  const resting = { 3: 2, 2: -15, 1: 24 };
  assert.deepEqual(quadraticRoots(derivative(resting)), [1, 4]);
  assert.deepEqual([1, 4].map((t) => evaluate(resting, t)), [11, -16]);
  assert.deepEqual([0, 2, 5].map((t) => evaluate(derivative(resting), t)), [24, -12, 24]);
  assert.equal(evaluate(derivative({ 3: 4, 2: -3, 0: 5 }), 2), 36);
  assert.equal(evaluate(derivative(derivative({ 3: 4, 2: -3, 0: 5 })), 2), 42);
  // lesson 2
  const fromRest = integral({ 2: 12, 1: -6 });
  assert.equal(evaluate(fromRest, 2), 20);
  assert.equal(evaluate(integral(fromRest), 2), 8);
  const withStart = withValueAt(integral(withValueAt(integral({ 1: 6, 0: -2 }), 0, -4)), 0, 5);
  assert.deepEqual(withStart, { 3: 1, 2: -1, 1: -4, 0: 5 });
  assert.equal(evaluate(withStart, 3), 11);
  assert.equal(evaluate(withValueAt(integral({ 0: 4, 1: -6 }), 1, 5), 3), -11);
  const fadedVelocity = withValueAt(integral({ 1: 18, 0: 4 }), 0, 2);
  assert.deepEqual(fadedVelocity, { 2: 9, 1: 4, 0: 2 });
  assert.equal(evaluate(withValueAt(integral(fadedVelocity), 0, 1), 2), 37);
  const introVelocity = withValueAt(integral({ 1: 2 }), 0, 3);
  assert.equal(evaluate(introVelocity, 3), 12);
  assert.equal(evaluate(integral(introVelocity), 3), 18);
  // lesson 3
  assert.equal(definite({ 1: 2, 0: 1 }, 1, 4), 18);
  assert.equal(0.5 * (evaluate({ 1: 2, 0: 1 }, 1) + evaluate({ 1: 2, 0: 1 }, 4)) * 3, 18);
  const crossing = { 2: 3, 1: -18, 0: 15 };
  assert.deepEqual([[0, 1], [1, 5], [5, 6], [0, 6]].map(([from, to]) => definite(crossing, from, to)), [7, -32, 7, -18]);
  assert.equal(distanceTravelled(crossing, 0, 6), 46);
  const fadedCrossing = { 2: 3, 1: -24, 0: 36 };
  assert.deepEqual(quadraticRoots(fadedCrossing), [2, 6]);
  assert.deepEqual([[0, 2], [2, 6], [6, 7], [0, 7]].map(([from, to]) => definite(fadedCrossing, from, to)), [32, -32, 7, 7]);
  assert.equal(distanceTravelled(fadedCrossing, 0, 7), 71);
  // lesson 4
  assert.equal(evaluate(withValueAt(integral({ 0: 3 }), 0, 2), 4), 14);
  assert.equal(evaluate(integral(withValueAt(integral({ 0: 3 }), 0, 2)), 4), 32);
  const decreasing = integral({ 0: 6, 1: -2 });
  assert.equal(evaluate(decreasing, 3), 9);
  assert.equal(evaluate(integral(decreasing), 3), 18);
  assert.equal(6 * 3, 18, 'the constant-acceleration formula with a = 6 would give 18, which is wrong');
  const secondStage = withValueAt(integral({ 0: 10, 1: -2 }), 4, 2 * 4);
  assert.deepEqual(secondStage, { 2: -1, 1: 10, 0: -16 });
  assert.deepEqual(quadraticRoots(secondStage), [2, 8]);
  assert.equal(evaluate({ 0: 10, 1: -2 }, 4), 2, 'the two rules agree at t = 4');
  assert.equal(evaluate({ 0: 8, 1: -2 }, 2), 4, 'the two rules in the question agree at t = 2');
  const fadedQuadratic = integral({ 0: 4, 2: 3 });
  assert.equal(evaluate(fadedQuadratic, 2), 16);
  assert.equal(evaluate(integral(fadedQuadratic), 2), 12);
  // flip it
  assert.equal(evaluate(integral({ 1: 4 }), 3), 18);
  assert.equal(evaluate(integral({ 1: 4 }), 5), 50);
  assert.equal(evaluate(derivative({ 3: 1, 2: -3 }), 2), 0);
  assert.equal(evaluate(derivative(derivative({ 3: 1, 2: -3 })), 2), 6);
  assert.equal(evaluate({ 2: -3, 1: 12 }, 4), 0);
  assert.equal(evaluate(derivative({ 2: -3, 1: 12 }), 3), -6);
  assert.equal(evaluate(integral({ 1: 3 }), 2), 6);
  // spot the mistake
  assert.equal(evaluate(derivative({ 3: 1, 1: 1 }), 2), 13);
  assert.equal(evaluate(derivative(derivative({ 3: 1, 1: 1 })), 2), 12);
  assert.equal(evaluate(withValueAt(integral({ 1: 6 }), 0, 4), 2), 16);
  assert.equal(evaluate(integral({ 1: 2 }), 3), 9);
  // exam style
  assert.equal(evaluate({ 3: 2, 2: -21, 1: 72 }, 3), 81);
  assert.equal(evaluate({ 3: 2, 2: -21, 1: 72 }, 5), 85);
  assert.equal(evaluate({ 2: 3, 1: -12 }, 4), 0);
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

test('every figure the page uses exists, every figure is used once, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('kinematics-calculus-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
    assert.match(build(), id.endsWith('-journey') ? /data-figure="journey"/ : /data-figure="motionGraph"/, `${id} is a motion graph (or a journey along a line)`);
  }
  assert.ok(USED_FIGURES.length >= 20, 'every worked example and several questions have a figure');
});

/** A rule the page prints, such as 3t^2-18t+15, as a function. */
function ruleFromText(text) {
  const terms = [...text.replace(/\s+/g, '').matchAll(/([+-]?)(\d*\.?\d*)(t(?:\^(\d+))?)?/g)].filter((m) => m[0] !== '');
  return (t) => terms.reduce((sum, m) => {
    const sign = m[1] === '-' ? -1 : 1;
    const hasT = m[3] !== undefined;
    const coefficient = m[2] === '' ? (hasT ? 1 : 0) : Number(m[2]);
    return sum + sign * coefficient * (hasT ? t ** Number(m[4] ?? 1) : 1);
  }, 0);
}

test('each figure draws the rule the page gives for it', () => {
  const stated = [
    ['introDisplacement', '2t^2+3t', 'the first worked example, s = 2t^2 + 3t'],
    ['cubicDisplacement', 't^3-6t^2+9t', 'the first worked example'],
    ['restingDisplacement', '2t^3-15t^2+24t', 'the second worked example'],
    ['fadedDisplacement', '4t^3-3t^2+5', 'the faded example'],
    ['questionDisplacement', '3t^2+2t', 'the first question'],
    ['workedAcceleration', '12t^2-6t', 'lesson 2, the first worked example'],
    ['fadedAcceleration', '4+3t^2', 'lesson 4, the faded example'],
    ['crossingVelocity', '3t^2-18t+15', 'lesson 3, the worked example'],
    ['fadedCrossingVelocity', '3t^2-24t+36', 'lesson 3, the faded example'],
    ['questionVelocity', 't^2-9', 'lesson 3, the second question'],
    ['cyclistVelocity', '0.3t^2', 'the cyclist'],
    ['flipFadedVelocity', '12t-3t^2', 'the faded flip it, with k = 12'],
    ['flipDisplacement', 't^3-3t^2', 'the flip it worked example, with b = -3'],
    ['flipVelocity', '2t^2', 'the flip it worked example, with k = 4'],
  ];
  for (const [name, text, where] of stated) {
    const fromPage = ruleFromText(text);
    for (const t of [0, 0.5, 1, 2, 3, 4]) assert.ok(Math.abs(RULES[name](t) - fromPage(t)) < 1e-9, `${name} (${where}) at t = ${t}`);
  }
  assert.ok(Math.abs(RULES.rootAcceleration(9) - 9) < 1e-9, 'a = 3 t^(1/2) is 9 when t = 9');
  // every formula quoted above is printed on the page
  for (const text of ['s=2t^2+3t', 's=t^3-6t^2+9t', 's=2t^3-15t^2+24t', 's=4t^3-3t^2+5', 's=3t^2+2t', 'a=12t^2-6t', 'a=18t+4', 'v=3t^2-18t+15', 'v=3t^2-24t+36', 'v=t^2-9', 'v=0.3t^2']) {
    assert.ok(SOURCE.includes(`{m:${text}`) || SOURCE.includes(text), `the page prints ${text}`);
  }
});

const marksOf = (svg) => [...svg.matchAll(/class="pt" data-t="([^"]+)" data-y="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
const shadeOf = (svg) => [...svg.matchAll(/class="shade-hatch" fill="url\(#[^)]*\)" data-from="([^"]+)" data-to="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);

test('the marks and the shaded areas on a figure are the ones the page gives', () => {
  assert.deepEqual(marksOf(FIGURES['kinematics-calculus-cubic-displacement']()), [[4, 4]]);
  assert.equal(RULES.cubicDisplacement(4), 4);
  assert.deepEqual(marksOf(FIGURES['kinematics-calculus-flip-velocity']()), [[3, 18]]);
  assert.equal(RULES.flipVelocity(3), 18, 'the given value in the flip it question: v = 18 when t = 3');
  assert.deepEqual(marksOf(FIGURES['kinematics-calculus-flip-displacement']()), [[2, -4]]);
  assert.equal(RULES.flipDisplacement(2), -4);
  assert.deepEqual(marksOf(FIGURES['kinematics-calculus-flip-faded-velocity']()), [[4, 0]]);
  assert.equal(RULES.flipFadedVelocity(4), 0, 'the particle is at rest when t = 4');
  assert.deepEqual(shadeOf(FIGURES['kinematics-calculus-intro-velocity']()), [[1, 4]], 'the area from 1 second to 4 seconds');
  assert.deepEqual(shadeOf(FIGURES['kinematics-calculus-crossing-velocity']()), [[0, 6]]);
  assert.deepEqual(shadeOf(FIGURES['kinematics-calculus-faded-velocity']()), [[0, 7]]);
  assert.deepEqual(shadeOf(FIGURES['kinematics-calculus-question-velocity']()), [[0, 6]]);
  assert.deepEqual(shadeOf(FIGURES['kinematics-calculus-cyclist-velocity']()), [[0, 10]]);
});

test('the journey and the labelled regions of the worked example agree with the velocity and with each other', () => {
  for (const t of [0.5, 2, 3.7, 5.5]) assert.ok(Math.abs((crossingPosition(t + 1e-5) - crossingPosition(t - 1e-5)) / 2e-5 - RULES.crossingVelocity(t)) < 1e-4, 'the position differentiates to the velocity');
  assert.deepEqual([0, 1, 5, 6].map(crossingPosition), [0, 7, -25, -18]);
  assert.ok(RULES.crossingVelocity(1) === 0 && RULES.crossingVelocity(5) === 0, 'it turns round at 1 and 5 seconds');
  const journey = FIGURES['kinematics-calculus-crossing-journey']();
  const legs = [...journey.matchAll(/data-from="([^"]*)" data-to="([^"]*)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(legs, [[0, 7], [7, -25], [-25, -18]]);
  const words = figureWords(journey);
  for (const shown of ['7 m', '32 m', 't = 1', 't = 5', 't = 6']) assert.ok(words.includes(shown), shown);
  const regions = FIGURES['kinematics-calculus-crossing-regions']();
  assert.deepEqual(shadeOf(regions), [[0, 6]]);
  for (const shown of ['+7 m', '\u221232 m']) assert.ok(figureWords(regions).includes(shown), shown);
});

test('the straight-line figures are drawn through the points the page gives', () => {
  const pointsOf = (id) => /data-points="([^"]*)"/.exec(FIGURES[id]())[1];
  assert.equal(pointsOf('kinematics-calculus-intro-acceleration'), '0,0 4,8', 'a = 2t');
  assert.equal(pointsOf('kinematics-calculus-start-acceleration'), '0,-2 3,16', 'a = 6t - 2');
  assert.equal(pointsOf('kinematics-calculus-falling-acceleration'), '0,4 3,-14', 'a = 4 - 6t');
  assert.equal(pointsOf('kinematics-calculus-faded-acceleration'), '0,4 2,40', 'a = 18t + 4');
  assert.equal(pointsOf('kinematics-calculus-constant-velocity'), '0,2 5,17', 'v = 3t + 2');
  assert.equal(pointsOf('kinematics-calculus-falling-to-zero'), '0,6 3,0', 'a = 6 - 2t');
  assert.equal(pointsOf('kinematics-calculus-two-stage-acceleration'), '0,2 4,2 9,-8', 'a = 2, then 10 - 2t');
  assert.equal(pointsOf('kinematics-calculus-question-two-stage'), '0,4 2,4 8,-8', 'a = 4, then 8 - 2t');
  assert.equal(pointsOf('kinematics-calculus-exam-acceleration'), '0,-30 10,30', 'a = 6t - 30');
  assert.equal(pointsOf('kinematics-calculus-intro-velocity'), '0,1 5,11', 'v = 2t + 1');
  assert.equal(2 * 4, 8);
  assert.equal(6 * 3 - 2, 16);
  assert.equal(4 - 6 * 3, -14);
  assert.equal(18 * 2 + 4, 40);
  assert.equal(3 * 5 + 2, 17);
  assert.equal(10 - 2 * 9, -8);
  assert.equal(8 - 2 * 8, -8);
  assert.equal(6 * 10 - 30, 30);
  assert.equal(2 * 5 + 1, 11);
});

/** The text of a figure that is not a tick number, so a time or a velocity that happens to be a tick label is not an "answer shown". */
const figureWords = (svg) => svg.replace(/<text[^>]*data-tick-[xy][^>]*>[^<]*<\/text>/g, ' ').replace(/<text[^>]*data-axis[^>]*>[^<]*<\/text>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/data-[a-z-]+="[^"]*"/g, ' ');

test('a question figure never shows its own answer, and its given values are in the question', () => {
  QUESTIONS.forEach((question, index) => {
    if (!question.figure) return;
    const key = EXPECTED[index].key;
    assert.ok(key, `question ${index + 1} has a figure and a numeric key`);
    const answer = String(clean(key()));
    const shown = figureWords(FIGURES[question.figure]());
    assert.ok(!new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?![\\d.])`).test(shown), `question ${index + 1}: its figure shows the answer ${answer}`);
  });
  // the exam figure sits above question 2, so check it against that question's answers
  const examFigure = figureWords(FIGURES['kinematics-calculus-exam-acceleration']());
  for (const answer of ['4', '108', '72']) assert.ok(!new RegExp(`(?<![\\d.])${answer}(?![\\d.])`).test(examFigure), `the exam figure shows ${answer}`);
  // a worked-example figure never prints the unknown it finds
  assert.doesNotMatch(figureWords(FIGURES['kinematics-calculus-cubic-displacement']()), /\b(9|12)\b/, 'the first worked example finds v = 9 and a = 12');
  assert.doesNotMatch(figureWords(FIGURES['kinematics-calculus-crossing-velocity']()), /\b(46|18)\b/, 'the worked example finds -18 and 46');
  assert.doesNotMatch(figureWords(FIGURES['kinematics-calculus-faded-velocity']()), /\b71\b/);
  assert.doesNotMatch(figureWords(FIGURES['kinematics-calculus-falling-to-zero']()), /\b18\b/);
  assert.doesNotMatch(figureWords(FIGURES['kinematics-calculus-two-stage-acceleration']()), /\bt = 8\b|rest/, 'the time of rest is not shown');
  assert.match(figureWords(FIGURES['kinematics-calculus-flip-velocity']()), /\(3, 18\)/);
});

// ---------- the conventions of the book ----------

test('the page keeps the mechanics conventions: modelling section, a Flip it section, no filler words, units in words', () => {
  assert.match(SOURCE, /<h2>Modelling assumptions<\/h2>/);
  const modelling = SOURCE.split('<h2>Modelling assumptions</h2>')[1].split('</section>')[0];
  assert.match(modelling, /particle/i, 'particle is explained');
  for (const word of ['light', 'inextensible', 'smooth', 'rough']) assert.match(modelling, new RegExp(word, 'i'), `${word} is said not to be needed here`);
  assert.doesNotMatch(SOURCE, /\bjust\b|\bsimply\b|\bobviously\b|\bclearly\b|\beasy\b|\beasily\b/i);
  assert.match(SOURCE, /<section class="flip-section">/);
  assert.doesNotMatch(SOURCE, /@|https?:\/\//, 'no email address and no external link');
  assert.doesNotMatch(SOURCE, /m\/s|m s<sup>/, 'the page writes its units in words');
  assert.match(SOURCE, /data-checklist="kinematics-calculus"/);
});

test('the page links only to pages it builds on, and the lessons come in the order the topic data promises', () => {
  const withoutBuildsOnAside = SOURCE.replace(/<aside class="bys"[\s\S]*?<\/aside>/, ''); // the build writes that box from `needs`; the note below it is the page's own
  const links = [...new Set([...withoutBuildsOnAside.matchAll(/<a href="([^"#]+)"/g)].map((m) => m[1]))];
  assert.deepEqual(links.sort(), ['../a-level/definite-integrals.html', '../a-level/differentiation-basics.html', 'index.html'].sort());
  const lessons = [...SOURCE.matchAll(/<h2>(\d)\. ([^<]*)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. From displacement to velocity to acceleration',
    '2. From acceleration to velocity to displacement',
    '3. Displacement between two times, and distance travelled',
    '4. When the constant-acceleration formulae stop working',
  ]);
});

test('the glossary entries are well formed and are complete', () => {
  assert.ok(GLOSSARY_ENTRIES.length >= 3);
  for (const entry of GLOSSARY_ENTRIES) {
    for (const field of ['id', 'term', 'strand', 'def', 'example']) assert.ok(entry[field] && entry[field].length > 5, `${entry.id} has ${field}`);
    assert.equal(entry.strand, 'me-motion');
  }
  assert.equal(new Set(GLOSSARY_ENTRIES.map((entry) => entry.id)).size, GLOSSARY_ENTRIES.length);
});

test('the page title is the topic title', () => {
  assert.match(SOURCE, /<h1>Variable acceleration<\/h1>/);
});

/** The dashed second lines of a graph, each as its list of [t, value] points. */
const dashedLinesOf = (svg) => [...svg.matchAll(/class="curve curve-b"[^>]*data-points="([^"]*)"/g)].map((found) => found[1].split(' ').map((pair) => pair.split(',').map(Number)));
const gradientOf = ([[t0, s0], [t1, s1]]) => (s1 - s0) / (t1 - t0);
const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-6, `${what}: ${actual}, not ${expected}`);

test('the chords, the tangent, the family of curves and the two stages agree with the working on the page', () => {
  const s = RULES.introDisplacement;
  const chords = dashedLinesOf(FIGURES['kinematics-calculus-intro-chords']());
  assert.equal(chords.length, 2);
  const at = (line, t) => line[0][1] + gradientOf(line) * (t - line[0][0]);
  const [later, earlier] = chords.sort((a, b) => gradientOf(b) - gradientOf(a));
  near(gradientOf(earlier), 9, 'the first chord'); near(gradientOf(later), 13, 'the second chord');
  for (const [line, times] of [[earlier, [1, 2]], [later, [2, 3]]]) for (const t of times) near(at(line, t), s(t), `the chord meets the curve at ${t}`);
  const [tangent] = dashedLinesOf(FIGURES['kinematics-calculus-intro-tangent']());
  near(gradientOf(tangent), 11, 'the velocity at 2 seconds'); near(at(tangent, 2), s(2), 'the tangent touches at 2 seconds');
  const legs = [...FIGURES['kinematics-calculus-resting-journey']().matchAll(/data-from="([^"]*)" data-to="([^"]*)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.deepEqual(legs, [[0, 11], [11, -16], [-16, -5]]);
  const second = (t) => 10 * t - t * t - 16;
  assert.equal(second(4), 2 * 4, 'the velocity does not jump'); assert.equal(second(8), 0);
  assert.match(FIGURES['kinematics-calculus-two-stage-velocity'](), /data-t="4" data-y="8"/);
});
