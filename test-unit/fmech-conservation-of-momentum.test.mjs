// The Collisions in a line: conservation of momentum topic page (src/pages/courses/further-mechanics/conservation-of-momentum.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by formula (not read back from the page's own generator), and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fmech/figures/conservation-of-momentum.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/conservation-of-momentum.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/conservation-of-momentum.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'conservation-of-momentum.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));
// written as the page must write it: 7.00, not 7 (a "to 3 significant figures" key shows all three)
const threeSignificantFigures = (value) => value.toPrecision(3);
const momentum = (mass, velocity) => mass * velocity;
const total = (...pairs) => pairs.reduce((sum, [mass, velocity]) => sum + mass * velocity, 0);
/** the velocity of B after, when A's velocity after is known (conservation of momentum) */
const secondAfter = (mA, uA, mB, uB, vA, mBafter = mB) => (total([mA, uA], [mB, uB]) - mA * vA) / mBafter;
const joined = (mA, uA, mB, uB) => total([mA, uA], [mB, uB]) / (mA + mB);
const impulse = (mass, before, after) => mass * after - mass * before;
const suvatDistance = (speed, deceleration) => speed ** 2 / (2 * deceleration);
const hammerSpeed = Math.sqrt(2 * G * 2.5);
const hammerAndPile = (400 * hammerSpeed) / 1000;

const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    opening,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, ''),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

/** sig: the key is rounded to 3 significant figures; otherwise it is exact. wrongs are written as the page writes them. */
const CASES = [
  // warm-up
  { q: 'fish crate of mass 6 kilograms', keys: [momentum(6, 2.5)], wrongs: [6 / 2.5] },
  { q: 'Cart A pushes cart B', keys: [-35], wrongs: [35] },
  { q: 'particle of mass 3 kilograms moves at 2 metres per second', keys: [(3 * 2 + 18) / 3], wrongs: [18 / 3, 2 + 18] },
  { q: 'Solve 3x-5=x+9', keys: [(9 + 5) / (3 - 1)], wrongs: [(9 - 5) / (3 - 1)] },
  // lesson 1
  { q: 'impulse of particle A on particle B is 28', keys: [-28], wrongs: [28] },
  { q: 'Particle A, of mass 2.5 kilograms, moves at 6', keys: [-impulse(2.5, 6, 2.8)], wrongs: [impulse(2.5, 6, 2.8), 6 - 2.8] },
  { q: 'cue ball of mass 0.17 kilograms', keys: [(0.17 * 3.5 - 0.34) / 0.17], wrongs: [(0.17 * 3.5 + 0.34) / 0.17] },
  { q: 'Block A, of mass 4 kilograms, slides at 7', keys: [-impulse(4, 7, 3) / 3.2], wrongs: [(7 - 3) / 3.2] },
  // lesson 2
  { q: 'bowling ball of mass 6 kilograms', keys: [secondAfter(6, 8, 3, 0, 4.5)], wrongs: [6 * 8 / 3] },
  { q: 'Shopping trolley A, of mass 15 kilograms', keys: [secondAfter(15, 4, 12, 2.5, 3)], wrongs: [(15 * 4 - 15 * 3) / 12] },
  { q: 'Particle A, of mass 2.5 kilograms, moves at 8', keys: [2.5 * (8 - 2) / 5 > 0 ? (2.5 * 8 - 2.5 * 2) / 5 : 0], wrongs: [(8 - 2) / 5] },
  { q: 'Particle A, of mass 3 kilograms, hits particle B, of mass 2', keys: [(3 * 1.5 + 2 * 4.2) / 3], wrongs: [3 * 1.5 + 2 * 4.2] },
  { q: 'Truck A, of mass 250 kilograms', keys: [(total([250, 6], [350, 1]) - 350 * 3.5) / 250], wrongs: [(250 * 6 - 350 * 3.5) / 250] },
  // lesson 3
  { q: 'van of mass 1500 kilograms', keys: [joined(1500, 12, 1000, 0)], wrongs: [1500 * 12 / 1500] },
  { q: 'Boat A, of mass 300 kilograms', keys: [joined(300, 4, 200, -3)], wrongs: [(300 * 4 + 200 * 3) / 500] },
  { q: 'lump of putty of mass 4 kilograms', keys: [(4 * 6) / 2 - 4], wrongs: [(4 * 6) / 2] },
  { q: 'shunting engine of mass 20000 kilograms', keys: [(20000 + 30000) * 3 / 20000], wrongs: [(20000 + 30000) * 3 / 30000] },
  // lesson 4
  { q: 'Toboggan A, of mass 4 kilograms', keys: [(total([4, 6], [6, -1]) - 6 * 4) / 4], wrongs: [(total([4, 6], [6, 1]) - 6 * 4) / 4] },
  { q: 'Block A, of mass 2 kilograms, moves right at 4', keys: [(2 * 4 + 2 * 1) / 4], wrongs: [(2 * 4 - 2) / (1 + 3)] },
  { q: 'ball of mass 0.3 kilograms moves right at 8', keys: [impulse(0.3, 8, -2)], wrongs: [0.3 * (2 - 8), 3] },
  { q: 'Particle A, of mass 6 kilograms, moves right at 4', keys: [total([6, 4], [4, -2.5]) / 4], wrongs: [(6 * 4 + 4 * 2.5) / 4] },
  // lesson 5
  { q: 'person on a skateboard', keys: [3 * 8 / 60], wrongs: [3 * 8] },
  { q: 'astronaut of mass 80 kilograms', keys: [2.5 * 4 / 80], wrongs: [4] },
  { q: 'rocket of mass 8 kilograms', keys: [(8 * 25 - 3 * -10) / 5], wrongs: [(8 * 25 + 3 * -10) / 5] },
  { q: 'person of mass 60 kilograms stands on a raft', keys: [60 * 1.4 / 140], wrongs: [1.4] },
  // lesson 6
  { q: 'Particle A, of mass 1.5 kilograms', keys: [joined(1.5, 8, 2.5, 0)], wrongs: [1.5 * 8 / 2.5] },
  { q: 'Particle A, of mass 6 kilograms, and particle B, of mass 2 kilograms', keys: [2 * joined(6, 3, 2, 0)], wrongs: [6 * joined(6, 3, 2, 0)] },
  { q: 'Particle A, of mass 3.5 kilograms', keys: [3.5 * 6 / 2.8 - 3.5], wrongs: [3.5 * 6 / 2.8] },
  { q: 'Particle A, of mass 8 kilograms, moves at 9', keys: [joined(8, 9, 4, 3)], wrongs: [(8 * 9 - 4 * 3) / 12] },
  // flip it
  { q: 'ball of mass 0.5 kilograms moves horizontally', keys: [(0.5 + 2.5) * 1.5 / 0.5], wrongs: [2.5 * 1.5 / 0.5] },
  { q: 'trolley A, of mass 1.5 kilograms', keys: [1.5 * 2.4 / 1.8], wrongs: [1.5 * 1.8 / 2.4] },
  { q: 'launcher of mass 40 kilograms', keys: [40 * 0.9 / 1.5], wrongs: [1.5 * 0.9] },
  { q: 'Block A, of mass 4 kilograms, moves right at an unknown speed', keys: [(4 * -1 + 3 * 4 + 3 * 2) / 4], wrongs: [(4 * -1 + 3 * 4 - 3 * 2) / 4] },
  { q: 'Two skiers', keys: [70 * 0.9 / 1.4], wrongs: [70 * 0.9 * 1.4] },
  // mixed review
  { q: 'Particle A, of mass 2.4 kilograms', keys: [1.6 * joined(2.4, 5, 1.6, 0)], wrongs: [2.4 * joined(2.4, 5, 1.6, 0)] },
  { q: 'Disc A, of mass 1.5 kilograms', keys: [(total([1.5, 8], [3, -1.5]) - 1.5 * -3) / 3], wrongs: [(total([1.5, 8], [3, -1.5]) - 1.5 * 3) / 3] },
  { q: 'firework of mass 0.8 kilograms', keys: [-0.3 * 20 / (0.8 - 0.3)], wrongs: [0.3 * 20 / (0.8 - 0.3)] },
  { q: 'Particle A, of mass 4 kilograms, and particle B, of mass 6 kilograms', keys: [impulse(4, 7.5, joined(4, 7.5, 6, 0))], wrongs: [-impulse(4, 7.5, joined(4, 7.5, 6, 0)), 4 * joined(4, 7.5, 6, 0)] },
  { q: 'bullet of mass 0.01 kilograms', keys: [suvatDistance(joined(0.01, 400, 1.99, 0), 1.6)], wrongs: [joined(0.01, 400, 1.99, 0)] },
  // exam question 1
  { q: 'speed of the hammer immediately before it hits the pile', keys: [hammerSpeed], sig: true, wrongs: [hammerSpeed ** 2] },
  { q: 'speed of the hammer and pile immediately after the hit', keys: [hammerAndPile], sig: true, wrongs: [threeSignificantFigures((400 * hammerSpeed) / 600)] },
  { q: 'magnitude of the deceleration of the hammer and pile', keys: [suvatDistance(hammerAndPile, 0.15)], sig: true, wrongs: [threeSignificantFigures(hammerAndPile ** 2 / 0.15)] },
  // exam question 2
  { q: 'speed of B immediately after the collision', keys: [secondAfter(2, 9, 3, 0, 1.5)], wrongs: [2 * 9 / 3] },
  { q: 'magnitude of the impulse of A on B in the collision', keys: [impulse(3, 0, secondAfter(2, 9, 3, 0, 1.5))], wrongs: [secondAfter(2, 9, 3, 0, 1.5)] },
  { q: 'distance B travels on the rough part', keys: [suvatDistance(secondAfter(2, 9, 3, 0, 1.5), 0.9)], sig: true, wrongs: [threeSignificantFigures(secondAfter(2, 9, 3, 0, 1.5) ** 2 / 0.9)] },
  // exam question 3
  { q: 'velocity of B after the collision, in metres per second. Type the answer exactly', keys: [secondAfter(0.6, 5, 0.8, -3, -1)], wrongs: [(total([0.6, 5], [0.8, 3]) - 0.6 * -1) / 0.8] },
  { q: '[2 marks] Find the magnitude of the impulse of A on B, in newton seconds', keys: [impulse(0.8, -3, secondAfter(0.6, 5, 0.8, -3, -1))], wrongs: [0.8 * secondAfter(0.6, 5, 0.8, -3, -1)] },
  { q: 'average force of B on A', keys: [impulse(0.8, -3, secondAfter(0.6, 5, 0.8, -3, -1)) / 0.02], wrongs: [impulse(0.8, -3, secondAfter(0.6, 5, 0.8, -3, -1)) * 0.02] },
  // exam question 4
  { q: 'velocity of the machine immediately after firing', keys: [-0.15 * 32 / 48], wrongs: [0.15 * 32 / 48] },
  { q: 'brought to rest by a constant horizontal force', keys: [48 * (0.1 ** 2 / (2 * 0.02))], wrongs: [48 * (0.1 ** 2 / 0.02)] },
];

test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = typed.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    const written = (value) => (testCase.sig ? threeSignificantFigures(value) : exactText(value));
    const expectedKeys = [...new Set(testCase.keys.map(written))];
    assert.deepEqual(question.keys, expectedKeys, 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitude;
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) * magnitude > 1e-6, `${value} is within 1e-6 of a rounding boundary`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map((value) => (typeof value === 'string' ? value : exactText(value)));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

// ---- the multiple-choice questions ---------------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 10);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, [
    [exactText(impulse(90, 4, 2)), exactText(-impulse(90, 4, 2)), exactText(-impulse(90, 4, 2) / 60)],
    [exactText(total([120, 3], [100, -2])), exactText(total([120, 3], [100, -2]) - 120 * 0.5), exactText(secondAfter(120, 3, 100, -2, 0.5))],
    [exactText(total([2, 9], [3, 1])), exactText(2 + 3), exactText(joined(2, 9, 3, 1))],
    [exactText(total([80, 3], [100, -2])), exactText(total([80, 3], [100, -2]) + 80), exactText(secondAfter(80, 3, 100, -2, -1)), exactText(impulse(100, -2, secondAfter(80, 3, 100, -2, -1)))],
    [exactText(0.016 * 560), exactText(-0.016 * 560 / 3.2)],
    [exactText(3 * 6), exactText(3 * 6 / (3 + 1.5)), exactText(1.5 * joined(3, 6, 1.5, 0))],
    [exactText(4 * 5 - 4 * 0.5), exactText((4 * 5 - 4 * 0.5) / 3)],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const printed = [
    // lesson 1
    momentum(4, 4.5), momentum(6, 5), momentum(6, 2), impulse(6, 5, 2), impulse(19, 0, 2), impulse(19, 3, 1), impulse(8000, 3, 1.5), 12000 / 5000, 180, 60 * 3,
    // lesson 2
    total([200, 5], [300, -2]), total([200, -1], [300, 2]), impulse(200, 5, -1), impulse(300, -2, 2), total([0.8, 2]), 0.8 + 0.5 * 1.6, secondAfter(0.8, 2, 0.5, 0, 1),
    total([3000, 8], [1200, 5]), 3000 * 6.5, secondAfter(3000, 8, 1200, 5, 6.5),
    // lesson 3
    total([5, 3]), 5 + 3, 15 / 8, total([0.02, 40]), 0.5 * 0.02 * 40 ** 2, 0.5 * 0.4 * 2 ** 2, joined(0.02, 40, 0.38, 0), total([60, 4], [90, -2]), joined(60, 4, 90, -2),
    // lesson 4
    total([1, 6]) + 1.5, 7.5 / 3, total([40, 6], [80, -1]), secondAfter(40, 6, 80, -1, -1), impulse(40, 6, -1), total([60, 3.5], [100, -3]), (total([60, 3.5], [100, -3]) - 100 * 1.5) / 60,
    // lesson 5
    3 / 2, 6 * 400, -6 * 400 / 800, total([10, 20]), 4 * 65, (200 - 260) / 6,
    // lesson 6
    total([2, 5]) / 5, impulse(3, 0, 2), impulse(2, 5, 2), joined(1500, 6, 1000, 0), impulse(1000, 0, 3.6), joined(3000, 8, 5000, 2), impulse(5000, 2, 4.25),
    // flip it, spot the mistake
    (5 * 8) / 5 - 5, (1500 * 1.2) / 9, (2000 + 1000) * 3.6 / 2000, 4 * 5 - 4 * 0.5, total([4, 5], [2, -3]), total([3, 4]) / 4, 3 * 5 - 3 * 2, 9 / 2,
  ];
  for (const value of printed) assert.ok(page.includes(exactText(value)), `${exactText(value)} is printed on the page`);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 11);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 28);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page words are the glossary ids, in order, and every term is used', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the figures are drawn from the numbers the page states', () => {
  const names = Object.keys(FIGURES);
  assert.ok(names.length >= 3);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const impulses = FIGURES['conservation-of-momentum-impulses']();
  for (const text of ['6 kg', '4 kg', '5 m s', '2 m s', '4.5 m s', '18 N s']) assert.ok(impulses.includes(text), `impulses: ${text}`);
  assert.match(impulses, /data-rows="before,during,after"/);
  const dodgems = FIGURES['conservation-of-momentum-dodgems']();
  for (const text of ['200 kg', '300 kg']) assert.ok(dodgems.includes(text), `dodgems: ${text}`);
  // the unknown after a collision is a letter, drawn in the positive direction (plan section 7)
  for (const name of ['conservation-of-momentum-gliders', 'conservation-of-momentum-clay', 'conservation-of-momentum-crate', 'conservation-of-momentum-q-toboggans', 'conservation-of-momentum-spring', 'conservation-of-momentum-q-gun', 'conservation-of-momentum-string']) {
    assert.match(FIGURES[name](), /data-velocity="v(_[AB])?" data-direction="right"/, name);
  }
  // a figure on a question never states the answer
  for (const name of names.filter((n) => n.includes('-q-'))) {
    const svg = FIGURES[name]();
    const words = svg.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g)?.join(' ') ?? '';
    for (const answer of ['1.5', '0.1', '0.25', '12']) assert.doesNotMatch(words, new RegExp(`\\b${answer.replace('.', '\\.')}\\b`), `${name}: ${answer}`);
  }
});

test('the revised questions: the physics and the keys the review asked for', () => {
  // the string jerks tight only if the particles are moving apart: B, slower, is behind A
  const stringQuestion = questions.find((q) => q.text.includes('Particle A, of mass 8 kilograms, moves at 9'));
  assert.match(stringQuestion.text, /behind A\./);
  assert.doesNotMatch(stringQuestion.text, /ahead of A/);
  assert.ok(9 > 3, 'the particle in front (A) is the faster, so the gap grows and the string can go tight');
  // the exam answers asked to 3 significant figures are written to 3 significant figures
  const exam = typed.filter((q) => q.text.includes('to 3 significant figures') && /data-marks/.test(q.opening));
  assert.ok(exam.length >= 4);
  for (const q of exam) assert.ok(q.keys.some((key) => key.replace(/^-|^0\.0*|\./g, '').length >= 3), `${q.keys} has three significant figures`);
  assert.deepEqual(typed.filter((q) => q.text.includes('immediately before it hits the pile'))[0].keys, ['7.00']);
  assert.deepEqual(typed.filter((q) => q.text.includes('hammer and pile immediately after the hit'))[0].keys, ['2.80']);
  // the exam's ball-throwing machine: v = -0.1, a = 0.25 (A1), F = 12, and the figure carries the same numbers
  assert.equal(exactText(-0.15 * 32 / 48), '-0.1');
  assert.equal(exactText(0.1 ** 2 / (2 * 0.02)), '0.25');
  assert.ok(page.includes('for a deceleration of 0.25'));
  assert.doesNotMatch(page, /\bgun of mass 600|shell of mass 4\.5/, 'the exam no longer reuses the worked example\u2019s gun');
  const machine = FIGURES['conservation-of-momentum-q-gun']();
  for (const text of ['48 kg', '0.15 kg', '32 m s']) assert.ok(machine.includes(text), `machine figure: ${text}`);
  // particles are A and B throughout (no P and Q), and the typing sample is not a key
  assert.doesNotMatch(page, /particle [PQ]\b|Particle [PQ]\b|\{m:[PQ]\}/);
  const sample = /as in (-?\d+(?:\.\d+)?)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes)[1];
  assert.equal(sample, '-7.3');
  assert.ok(!typed.some((q) => q.keys.some((key) => Number(key) === Number(sample))), 'the sample is not an answer');
  // the recoil term is the gun or launcher's movement, and the skateboard's mass excludes the ball
  assert.match(page, /backwards movement of the gun or launcher is called/);
  assert.match(page, /combined mass of 60 kilograms not counting the ball/);
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
  }
});

test('no ladder rung prints a number that only the solution works out', () => {
  const problems = [];
  for (const q of questions) {
    const ladder = (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)?.[1] ?? '').replace(/<[^>]+>/g, ' ');
    const beforeLadder = q.block.slice(0, Math.max(0, q.block.indexOf('<ol class="ladder">')));
    const given = new Set((`${q.text} ${beforeLadder}`.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
    const solution = /<div class="solution">([\s\S]*?)<\/div>/.exec(q.block)?.[1] ?? '';
    for (const span of solution.matchAll(/\{m:([^{}]*)\}/g)) {
      for (const part of span[1].split('=').slice(1)) {
        for (const text of part.match(/\d+(?:\.\d+)?/g) ?? []) {
          const value = Number(text);
          if (given.has(value) || (Number.isInteger(value) && value < 10)) continue;
          if (new RegExp(`(?<![\\d.])${text.replace('.', '\\.')}(?![\\d])`).test(ladder)) problems.push(`${q.text.slice(0, 50)}: the ladder prints ${text}`);
        }
      }
    }
  }
  assert.deepEqual(problems, [], problems.join('\n'));
});
