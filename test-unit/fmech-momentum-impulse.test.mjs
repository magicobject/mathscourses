// The Momentum and impulse in a straight line topic page (src/pages/courses/further-mechanics/momentum-impulse.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by formula (not read back from the page's own generator), and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, SQUASH_BALL } from '../src/book/fmech/figures/momentum-impulse.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/momentum-impulse.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/momentum-impulse.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'momentum-impulse.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
const momentum = (mass, velocity) => mass * velocity;
const impulseFromVelocities = (mass, before, after) => mass * after - mass * before;
const trapezium = (a, b, height) => 0.5 * (a + b) * height;
const triangle = (base, height) => 0.5 * base * height;
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => String(Number(value.toPrecision(3)));
const fallSpeed = Math.sqrt(2 * G * 3.2);
const reboundImpulse = 0.4 * 4.2 - 0.4 * -fallSpeed;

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
  { q: 'resultant force of 18 newtons', keys: [18 / 4.5], wrongs: [18 * 4.5] },
  { q: 'constant acceleration of 2 metres per second squared', keys: [5 + 2 * 6], wrongs: [2 * 6] },
  { q: 'Change 450 grams to kilograms', keys: [450 / 1000], wrongs: [450 * 1000, 450 / 100] },
  { q: 'Work out 0.5*(-8)-0.5*7', keys: [0.5 * -8 - 0.5 * 7], wrongs: [0.5 * 8 - 0.5 * 7] },
  // lesson 1
  { q: 'van of mass 1200 kilograms', keys: [momentum(1200, 15)], wrongs: [1200 / 15] },
  { q: 'ball of mass 0.4 kilograms moves to the left at 7', keys: [momentum(0.4, -7)], wrongs: [0.4 * 7] },
  { q: 'stone has mass 250 grams', keys: [momentum(0.25, 12)], wrongs: [250 * 12] },
  // lesson 2
  { q: 'constant force of 45 newtons acts for 6 seconds', keys: [45 * 6], wrongs: [45 / 6] },
  { q: 'constant force of 800 newtons acts on a ball for 20 milliseconds', keys: [800 * 0.02], wrongs: [800 * 20] },
  { q: 'constant force of 55 newtons acts to the left', keys: [-55 * 3], wrongs: [55 * 3] },
  // lesson 3
  { q: 'skater of mass 55 kilograms', keys: [impulseFromVelocities(55, 3, 5)], wrongs: [55 * (3 + 5)] },
  { q: 'bullet of mass 0.02 kilograms', keys: [impulseFromVelocities(0.02, 300, 0)], wrongs: [0.02 * 300] },
  { q: 'crate of mass 40 kilograms is at rest', keys: [impulseFromVelocities(40, 0, 3) / 5], wrongs: [impulseFromVelocities(40, 0, 3)] },
  { q: 'wagon of mass 90 kilograms', keys: [270 / 90], wrongs: [270 * 90] },
  // lesson 4
  { q: 'trolley of mass 6 kilograms moves towards a fixed buffer', keys: [Math.abs(impulseFromVelocities(6, 2.5, -1.5))], wrongs: [6 * (2.5 - 1.5)] },
  { q: 'basketball of mass 0.6 kilograms', keys: [Math.abs(impulseFromVelocities(0.6, 8, -5)) / 0.03], wrongs: [0.6 * (8 - 5) / 0.03] },
  { q: 'ball of mass 0.25 kilograms moves to the left at 12', keys: [impulseFromVelocities(0.25, -12, 8)], wrongs: [0.25 * (12 - 8), -impulseFromVelocities(0.25, -12, 8)] },
  { q: 'volleyball of mass 270 grams', keys: [Math.abs(impulseFromVelocities(0.27, 20, -12)) / 0.008], wrongs: [Math.abs(impulseFromVelocities(0.27, 20, -12)) / 8] },
  // flip it
  { q: 'particle of mass 3 kilograms moves at 8 metres per second after', keys: [(3 * 8 - 18) / 3], wrongs: [(3 * 8 + 18) / 3] },
  { q: 'impulse of 360 newton seconds acts over 0.4 seconds', keys: [360 / 0.4], wrongs: [360 * 0.4] },
  { q: 'ball of mass 0.2 kilograms moves towards a wall at 10', keys: [(0.2 * 10 + -3.4) / 0.2], wrongs: [7, (0.2 * 10 + 3.4) / 0.2] },
  { q: 'sledge of mass 2.5 kilograms is at rest on smooth ice', keys: [2.5 * 9 / 15], wrongs: [15 * (2.5 * 9)] },
  // mixed review
  { q: 'Particle P of mass 1.5 kilograms', keys: [1.5 * 8 + 2.5 * -4], wrongs: [1.5 * 8 + 2.5 * 4] },
  { q: 'medicine ball of mass 1.2 kilograms', keys: [Math.abs(impulseFromVelocities(1.2, 11, -5)) / 0.04], wrongs: [1.2 * (11 - 5) / 0.04] },
  { q: 'dinghy of mass 80 kilograms', keys: [(80 * 3 + 150 * 8) / 80], wrongs: [150 * 8 / 80] },
  { q: 'raft of mass 120 kilograms', keys: [(120 * 2 + -90 * 4) / 120], wrongs: [1, (120 * 2 + 90 * 4) / 120] },
  // exam question 1
  { q: 'speed of the ball immediately before it hits the floor', keys: [fallSpeed], sig: true, wrongs: ['62.7'] },
  { q: 'magnitude of the impulse of the floor on the ball', keys: [reboundImpulse], sig: true, wrongs: ['1.49'] },
  { q: 'contact between the ball and the floor lasts 0.03 seconds', keys: [reboundImpulse / 0.03, 4.85 / 0.03], sig: true, wrongs: ['49.6'] },
  // exam question 2
  { q: 'magnitude of the impulse of the nail on the hammer', keys: [Math.abs(impulseFromVelocities(0.8, 7.5, 0))], wrongs: [7.5] },
  { q: '(b)</b> [2 marks] Find the average force of the nail', keys: [6 / 0.002], wrongs: [3] },
  { q: 'second blow', keys: [6 / 0.005], wrongs: [1.2] },
  // exam question 3
  { q: 'Find the impulse of the force on the truck', keys: [impulseFromVelocities(3, 4, 14)], wrongs: [3 * (14 + 4)] },
  { q: 'Find the size of the force', keys: [impulseFromVelocities(3, 4, 14) / 5], wrongs: [impulseFromVelocities(3, 4, 14) * 5] },
  { q: 'velocity of the truck at the end of the 8 seconds', keys: [(3 * 14 - 6 * 8) / 3], wrongs: [2, (3 * 14 + 6 * 8) / 3] },
  // exam question 4
  { q: 'magnitude of the impulse of the side on the car', keys: [Math.abs(impulseFromVelocities(300, 5, -2))], wrongs: [300 * (5 - 2)] },
  { q: 'Find the average force of the side on the car', keys: [Math.abs(impulseFromVelocities(300, 5, -2)) / 0.4], wrongs: [Math.abs(impulseFromVelocities(300, 5, -2)) * 0.4] },
  { q: 'velocity of the second car after the contact', keys: [(350 * 7 - 2100) / 350], wrongs: [(350 * 7 + 2100) / 350] },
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
  assert.equal(multipleChoice.length, 8);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const boatMomentumChange = 600 * 5.5 - 600 * 2;
  const pastMomentum = 5 * 2 - -15;
  const puckImpulse = impulseFromVelocities(0.16, 7, -4);
  assert.deepEqual(fadedBlanks, [
    [exactText(800 * -5), exactText(200 * 12)],
    [exactText(250 * 12), exactText(600 * 0.04)],
    [exactText(boatMomentumChange), exactText(boatMomentumChange / 4)],
    [exactText(-4), exactText(puckImpulse), exactText(Math.abs(puckImpulse) / 0.01)],
    [exactText(pastMomentum), exactText(pastMomentum / 5)],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const printed = [
    // lesson 1
    momentum(3, 4), momentum(3, -4), momentum(2.5, 6), momentum(4, -3), momentum(2.5, 6) + momentum(4, -3), momentum(0.16, 25), momentum(800, -5), momentum(200, 12),
    // lesson 2
    16 * 3, 35 * 4, -60 * 0.5, 900 * 0.015, 250 * 12, 600 * 0.04,
    // lesson 3
    15 / 8, 1.875 * 4, 8 * 7.5, impulseFromVelocities(0.45, 18, 0), impulseFromVelocities(1500, 5, 14), impulseFromVelocities(1500, 5, 14) / 6, 1500 * ((14 - 5) / 6), 2100, 525,
    // lesson 4
    impulseFromVelocities(0.5, 6, -4), impulseFromVelocities(0.3, 14, -9), 6.9 / 0.02, impulseFromVelocities(0.16, 7, -4), 1.76 / 0.01,
    // flip it, spot the mistake
    (4 * 9 - 20) / 4, 54 / 0.6, (2 * -5 + 16) / 2, 5 * 2 + 15, impulseFromVelocities(0.4, 9, -6), 0.75 * 4, 50 * 0.03,
  ];
  for (const value of printed) assert.ok(page.includes(exactText(value)), `${exactText(value)} is printed on the page`);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 13);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 7 + 7 + 7 + 7);
});

test('the force and time graph lesson is gone: it moved to variable-force-work', () => {
  assert.doesNotMatch(page, /force and time graph|<h2>5\./i);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /lesson 5|extension|graph/i);
  assert.deepEqual(Object.keys(FIGURES).filter((name) => /graph/.test(name)), []);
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
  const trolleys = FIGURES['momentum-impulse-trolleys']();
  for (const text of ['2.5 kg', '4 kg', '6 m s', '3 m s']) assert.ok(trolleys.includes(text), `trolleys: ${text}`);
  const squash = FIGURES['momentum-impulse-squash-ball']();
  assert.match(squash, /class="key"/);
  for (const name of ['momentum-impulse-ball-caught', 'momentum-impulse-squash-ball']) assert.match(FIGURES[name](), /data-body="ball"/);
  // a figure on a question never states the answer
  for (const name of names.filter((n) => n.includes('-q-'))) {
    const svg = FIGURES[name]();
    for (const answer of ['24']) assert.doesNotMatch(svg.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g)?.join(' ') ?? '', new RegExp(`\\b${answer}\\b`), `${name}: ${answer}`);
  }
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
    const given = new Set((`${q.text} ${q.block.slice(0, q.block.indexOf('<ol class="ladder">'))}`.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
    for (const span of q.solution.matchAll(/\{m:([^{}]*)\}/g)) {
      const parts = span[1].split('=');
      for (const part of parts.slice(1)) {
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

test('the two contact rectangles have the same area, the impulse of the squash ball', () => {
  const svg = FIGURES['momentum-impulse-same-impulse']();
  const contacts = [...svg.matchAll(/data-force="([\d.]+)" data-time="([\d.]+)"/g)].map((match) => [Number(match[1]), Number(match[2])]);
  assert.equal(contacts.length, 2);
  for (const [force, time] of contacts) assert.ok(Math.abs(force * time - SQUASH_BALL.impulse) < 1e-9);
  assert.equal(contacts[0][1], SQUASH_BALL.shortContact);
  assert.equal(contacts[1][1], 2 * contacts[0][1]);
  assert.ok(Math.abs(SQUASH_BALL.impulse - 0.3 * (14 + 9)) < 1e-9, 'the impulse of the worked example');
});

test('the dashed rectangle has the same area as the region under the contact force', () => {
  const svg = FIGURES['momentum-impulse-average-force']();
  const area = /data-area="contact"[^>]*points="([^"]+)"/.exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
  const underCurve = area.slice(1).reduce((sum, [x, y], index) => sum + (x - area[index][0]) * (area[0][1] - (y + area[index][1]) / 2), 0);
  const [average, contact] = [/data-average="([\d.]+)"/, /data-contact="([\d.]+)"/].map((pattern) => Number(pattern.exec(svg)[1]));
  assert.ok(Math.abs(underCurve / (average * contact) - 1) < 0.005);
});
