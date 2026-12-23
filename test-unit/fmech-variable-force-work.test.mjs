// The Work and impulse from a variable force topic page (src/pages/courses/further-mechanics/variable-force-work.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by formula (each integral by its antiderivative and checked
// against a numerical sum of thin strips), not read back from the page's own generator. The page's figures are read
// back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fmech/figures/variable-force-work.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/variable-force-work.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/variable-force-work.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'variable-force-work.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantKey = (value) => { const text = value.toPrecision(3); return text.includes('e') ? String(Number(text)) : text; };
const sig = (value) => threeSignificantKey(value);
/** A definite integral by the midpoint rule with many strips: the "add up thin strips" of the page, used as a check. */
const stripSum = (force, from, to, strips = 200000) => {
  const width = (to - from) / strips;
  let sum = 0;
  for (let i = 0; i < strips; i += 1) sum += force(from + (i + 0.5) * width) * width;
  return sum;
};
/** The exact integral from its antiderivative, checked against the strip sum. */
const integral = (antiderivative, force, from, to) => {
  const exact = antiderivative(to) - antiderivative(from);
  assert.ok(Math.abs(exact - stripSum(force, from, to)) < 1e-6 * Math.max(1, Math.abs(exact)), `the antiderivative agrees with the strips from ${from} to ${to}`);
  return exact;
};
const speedFromEnergy = (mass, energy) => Math.sqrt((2 * energy) / mass);
const kineticEnergy = (mass, speed) => 0.5 * mass * speed ** 2;

// The integrals used below, each by formula.
const work = {
  twoXPlusOneWarm: integral((x) => x * x + x, (x) => 2 * x + 1, 1, 3),
  fivePlusTwoX: integral((x) => 5 * x + x * x, (x) => 5 + 2 * x, 1, 4),
  threePlusTwoX: integral((x) => 3 * x + x * x, (x) => 3 + 2 * x, 0, 3),
  tenMinusXSquared: integral((x) => 10 * x - x ** 3 / 3, (x) => 10 - x * x, 0, 3),
  sixMinusTwoX: integral((x) => 6 * x - x * x, (x) => 6 - 2 * x, 0, 5),
  fadedCubic: integral((x) => x ** 3 + x ** 2, (x) => 3 * x * x + 2 * x, 1, 2),
  twoXPlusNine: integral((x) => x * x + 9 * x, (x) => 2 * x + 9, 0, 4),
  sixXSquared: integral((x) => 2 * x ** 3, (x) => 6 * x * x, 1, 2),
  tenOverXSquared: integral((x) => -10 / x, (x) => 10 / x ** 2, 2, 5),
  twentySevenMinusThreeXSquared: integral((x) => 27 * x - x ** 3, (x) => 27 - 3 * x * x, 0, 3),
  sixMinusThreeX: integral((x) => 6 * x - 1.5 * x * x, (x) => 6 - 3 * x, 0, 3),
  exampleLesson4: integral((x) => 2 * x * x + 2 * x, (x) => 4 * x + 2, 0, 2),
  quadraticLesson4: integral((x) => 3 * x * x - x ** 3 / 3, (x) => 6 * x - x * x, 0, 3),
  twelveMinusFourX: integral((x) => 12 * x - 2 * x * x, (x) => 12 - 4 * x, 0, 3),
  fadedLesson4: integral((x) => x * x + x, (x) => 2 * x + 1, 0, 4),
  threeXSquared: integral((x) => x ** 3, (x) => 3 * x * x, 0, 2),
  resisting: integral((x) => -(x + x * x), (x) => -(1 + 2 * x), 0, 2),
  fifteenMinusFiveX: integral((x) => 15 * x - 2.5 * x * x, (x) => 15 - 5 * x, 0, 3),
  twelveOverXSquared: integral((x) => -12 / x, (x) => 12 / x ** 2, 2, 6),
  sortedX: integral((x) => 2 * x * x + 5 * x, (x) => 4 * x + 5, 0, 3),
  exampleLesson7X: integral((x) => x ** 3 + x, (x) => 3 * x * x + 1, 0, 2),
  fourXCubed: integral((x) => x ** 4, (x) => 4 * x ** 3, 1, 2),
  exam2: integral((x) => 3.2 / x, (x) => -3.2 / x ** 2, 4, 1),
  exam4: integral((x) => 12 * x - x ** 3, (x) => 12 - 3 * x * x, 0, 2),
};
const impulse = {
  exampleLesson6: integral((t) => 3 * t * t, (t) => 6 * t, 0, 2),
  robotArm: integral((t) => 15 * t * t - 2 * t ** 3, (t) => 6 * t * (5 - t), 0, 5),
  gust: integral((t) => -40 * Math.exp(-0.5 * t), (t) => 20 * Math.exp(-0.5 * t), 0, 4),
  fadedLesson6: integral((t) => t ** 3 + 2 * t, (t) => 3 * t * t + 2, 0, 2),
  fourTPlusThree: integral((t) => 2 * t * t + 3 * t, (t) => 4 * t + 3, 0, 3),
  twelveTSquared: integral((t) => 4 * t ** 3, (t) => 12 * t * t, 0, 0.5),
  eightExp: integral((t) => -4 * Math.exp(-2 * t), (t) => 8 * Math.exp(-2 * t), 0, 1.5),
  nineTSquared: integral((t) => 3 * t ** 3, (t) => 9 * t * t, 0, 1),
  sortedT: integral((t) => 2 * t * t + t, (t) => 4 * t + 1, 0, 5),
  exampleLesson7T: integral((t) => t ** 3 + t, (t) => 3 * t * t + 1, 0, 2),
  sortWorked: integral((t) => 2 * t * t, (t) => 4 * t, 0, 1.5),
  twoTCubed: integral((t) => t ** 4 / 2, (t) => 2 * t ** 3, 0, 2),
  thirtyExp: integral((t) => -10 * Math.exp(-3 * t), (t) => 30 * Math.exp(-3 * t), 0, 2),
  bat: integral((t) => 3600 * t * t - 48000 * t ** 3, (t) => 144000 * t * (0.05 - t), 0, 0.05),
};
const trapezium = (first, last, width) => 0.5 * (first + last) * width;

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
  };
});
const typed = questions.filter((q) => q.keys !== null);

/** sig: the key is to 3 significant figures; otherwise it is exact. A wrong given as a number is exact; a string is as written. */
const CASES = [
  // warm-up
  { q: 'A constant force of 8 newtons pushes a block 6 metres', keys: [8 * 6], wrongs: [8 + 6] },
  { q: 'A constant force of 15 newtons acts on a puck', keys: [15 * 0.4], wrongs: [15 / 0.4] },
  { q: 'Work out int(1, 3) (2x+1) dx', keys: [work.twoXPlusOneWarm], wrongs: [9 + 3] },
  { q: 'A trapezium has parallel sides', keys: [trapezium(4, 10, 3)], wrongs: [(4 + 10) * 3] },
  // lesson 1
  { q: 'A trolley is pushed with a force of 18 newtons', keys: [18 * 4 + 9 * 6], wrongs: [9 * 10, ((18 + 9) / 2) * 10] },
  { q: 'A constant force of 7.5 newtons moves a crate 14 metres', keys: [7.5 * 14], wrongs: [7.5 + 14] },
  { q: 'A machine pushes a block with 50 newtons', keys: [50 * 0.8 + 30 * 0.5], wrongs: [30 * 1.3] },
  { q: 'A force of 24 newtons acts on a particle for the first 2 metres', keys: [(75 - 24 * 2) / 3], wrongs: [75 / 5] },
  // lesson 2
  { q: 'rises steadily from 0 to 30 newtons', keys: [0.5 * 0.6 * 30], wrongs: [30 * 0.6] },
  { q: 'rises steadily from 6 newtons to 14 newtons', keys: [trapezium(6, 14, 5)], wrongs: [14 * 5] },
  { q: 'The graph shows the force on a particle against the distance it has moved', keys: [0.5 * 1 * 8 + 8 * 3 + 0.5 * 1 * 8], wrongs: [8 * 5] },
  { q: 'F=3x+2 newtons', keys: [trapezium(3 * 2 + 2, 3 * 6 + 2, 4)], wrongs: [(3 * 6 + 2) * 4] },
  // lesson 3
  { q: 'F=2x+9 newtons', keys: [work.twoXPlusNine], wrongs: [(2 * 4 + 9) * 4] },
  { q: 'F=6x^2 newtons', keys: [work.sixXSquared], wrongs: [2 * 2 ** 3, -work.sixXSquared] },
  { q: 'F=frac(10, x^2) newtons', keys: [work.tenOverXSquared], wrongs: [-work.tenOverXSquared] },
  { q: 'F=27-3x^2 newtons', keys: [work.twentySevenMinusThreeXSquared], wrongs: [27 * 3, trapezium(27, 0, 3)] },
  { q: 'F=6-3x newtons', keys: [work.sixMinusThreeX], wrongs: [0.5 * 2 * 6 + 0.5 * 1 * 3] },
  // lesson 4
  { q: 'A force F=3x^2 newtons acts on it as it moves from x=0 to x=2', keys: [speedFromEnergy(2, work.threeXSquared)], sig: true, wrongs: [work.threeXSquared, Math.sqrt(work.threeXSquared / 2)] },
  { q: 'A resisting force of size 1+2x', keys: [speedFromEnergy(1, kineticEnergy(1, 5) + work.resisting)], sig: true, wrongs: [sig(speedFromEnergy(1, kineticEnergy(1, 5) - work.resisting))] },
  { q: 'F=15-5x newtons acts on it. Find the greatest speed', keys: [speedFromEnergy(3, work.fifteenMinusFiveX)], sig: true, wrongs: [sig(speedFromEnergy(3, 15 * 3))] },
  { q: 'F=frac(12, x^2) newtons acts on it, away from O', keys: [speedFromEnergy(5, kineticEnergy(5, 2) + work.twelveOverXSquared)], sig: true, wrongs: [sig(speedFromEnergy(5, work.twelveOverXSquared))] },
  // lesson 5
  { q: 'A force of 12 newtons acts on a particle for 2 seconds', keys: [12 * 2 + 4 * 3], wrongs: [4 * 5, ((12 + 4) / 2) * 5] },
  { q: 'A ball of mass 0.15 kilograms is at rest', keys: [(0.5 * 0.008 * 600) / 0.15], wrongs: [0.5 * 0.008 * 600, (0.008 * 600) / 0.15] },
  { q: 'The graph shows a force that then acts on it in the positive direction', keys: [(8 * 2 + (0.5 * 1 * 20 + 20 * 2 + 0.5 * 1 * 20)) / 8], wrongs: [(0.5 * 1 * 20 + 20 * 2 + 0.5 * 1 * 20) / 8] },
  { q: 'A force acts against its motion: its size rises steadily from 0 to 12 newtons', keys: [(3 * 8 - 0.5 * 3 * 12) / 3], wrongs: [(3 * 8 + 0.5 * 3 * 12) / 3] },
  // lesson 6
  { q: 'F=4t+3 newtons acts on a particle', keys: [impulse.fourTPlusThree], wrongs: [(4 * 3 + 3) * 3] },
  { q: 'F=12t^2 newtons acts on it for 0<=t<=0.5', keys: [impulse.twelveTSquared / 0.2], wrongs: [impulse.twelveTSquared] },
  { q: 'F=8e^(-2t) newtons', keys: [impulse.eightExp], sig: true, wrongs: [sig(16 * (1 - Math.exp(-3)))] },
  { q: 'F=9t^2 newtons acts on it in that direction', keys: [(0.5 * 4 + impulse.nineTSquared) / 0.5], wrongs: [4 + impulse.nineTSquared] },
  // lesson 7
  { q: 'A force F=4t+1 newtons acts on it for 5 seconds', keys: [impulse.sortedT / 5], wrongs: [sig(speedFromEnergy(5, impulse.sortedT))] },
  { q: 'A force F=4x+5 newtons acts on it as it moves', keys: [speedFromEnergy(2, work.sortedX)], sig: true, wrongs: [work.sortedX / 2] },
  // flip it
  { q: 'A force F=k(x+1) newtons acts on it', keys: [kineticEnergy(2, 6) / integral((x) => x * x / 2 + x, (x) => x + 1, 0, 4)], wrongs: [kineticEnergy(2, 6) / (5 * 4)] },
  { q: 'A force F=8t newtons acts on it from t=0 until it reaches 5', keys: [Math.sqrt((4 * 5) / 4)], sig: true, wrongs: [(4 * 5) / 4] },
  { q: 'A force F=k t newtons acts on it for 3 seconds', keys: [(1.5 * 15) / integral((t) => t * t / 2, (t) => t, 0, 3)], wrongs: [kineticEnergy(1.5, 15) / 4.5] },
  { q: 'A force F=1.5x^2 newtons acts on it until it is moving at 4', keys: [Math.cbrt(2 * kineticEnergy(2, 4))], sig: true, wrongs: [2 * kineticEnergy(2, 4)] },
  // mixed review
  { q: 'rises steadily from 0 to 16 newtons', keys: [0.5 * 2 * 16 + 16 * 3], wrongs: [16 * 5] },
  { q: 'F=2t^3 newtons', keys: [impulse.twoTCubed / 0.5], wrongs: [impulse.twoTCubed] },
  { q: 'F=4x^3 newtons', keys: [speedFromEnergy(1.2, work.fourXCubed)], wrongs: [work.fourXCubed] },
  { q: 'F=30e^(-3t) newtons', keys: [impulse.thirtyExp / 2], sig: true, wrongs: [sig(impulse.thirtyExp)] },
  // exam question 1
  { q: 'Find the work done by the force as the particle moves from O to the point 8 m from O', keys: [trapezium(4, 10, 3) + 10 * 3 + 0.5 * 2 * 10], wrongs: [10 * 3 + 10 * 3 + 0.5 * 2 * 10] },
  { q: 'Find the speed of the particle when it is 8 m from O', keys: [speedFromEnergy(0.5, kineticEnergy(0.5, 2) + 61)], sig: true, wrongs: [sig(speedFromEnergy(0.5, 61))] },
  { q: 'Find the speed of the particle when it is 3 m from O', keys: [speedFromEnergy(0.5, kineticEnergy(0.5, 2) + trapezium(4, 10, 3))], sig: true, wrongs: [sig(speedFromEnergy(0.5, trapezium(4, 10, 3)))] },
  // exam question 2
  { q: 'Find the speed of A when x=1', keys: [speedFromEnergy(0.2, work.exam2)], sig: true, wrongs: [2 * work.exam2 / 0.2] },
  // exam question 3: the bat
  { q: 'Find the greatest force of the bat on the ball', keys: [144000 * 0.025 * (0.05 - 0.025)], wrongs: [] },
  { q: 'Find the speed of the ball as it leaves the bat', keys: [(impulse.bat + 0.125 * -10) / 0.125], wrongs: [(impulse.bat + 0.125 * 10) / 0.125, impulse.bat / 0.125] },
  // exam question 4
  { q: 'Find the greatest speed of the particle, in metres per second. Give the answer exactly. Type the number, then', keys: [speedFromEnergy(0.5, work.exam4)], wrongs: [work.exam4, sig(speedFromEnergy(0.5, 12 * 2))] },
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
    const written = (value) => (testCase.sig ? threeSignificantKey(value) : exactText(value));
    assert.deepEqual(question.keys, [...new Set(testCase.keys.map(written))], 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitude;
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) * magnitude > 1e-6, `${value} is within 1e-6 of a rounding boundary`);
      }
      assert.match(question.text, /3 significant figures/);
    } else {
      assert.match(question.text, /exactly/);
    }
    const expectedWrongs = testCase.wrongs.map((value) => (typeof value === 'string' ? value : exactText(value)));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 15);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('the sorting exercise: four "Sort it" questions, two on distance and energy and two on time and momentum', () => {
  const sorts = questions.filter((q) => q.text.startsWith('<b>Sort it.</b>'));
  assert.equal(sorts.length, 4);
  const right = sorts.map((q) => /<li data-correct>([\s\S]*?)<\/li>/.exec(q.block)[1]);
  assert.equal(right.filter((text) => /with respect to \{m:x\}/.test(text)).length, 2);
  assert.equal(right.filter((text) => /impulse/.test(text)).length, 2);
});

const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, [
    [40 * 1.5, 16 * 2.5, 40 * 1.5 + 16 * 2.5].map(exactText),
    [4 + 16, trapezium(4, 16, 2.5)].map(exactText),
    [2 ** 3 + 2 ** 2, 1 + 1, work.fadedCubic].map(exactText),
    [work.fadedLesson4, kineticEnergy(4, 3), work.fadedLesson4 + kineticEnergy(4, 3)].map(exactText).concat(threeSignificantKey(speedFromEnergy(4, work.fadedLesson4 + kineticEnergy(4, 3)))),
    [0.5 * 0.2 * 90, (0.5 * 0.2 * 90) / 3].map(exactText),
    [impulse.fadedLesson6, 3 * 1 + impulse.fadedLesson6, (3 * 1 + impulse.fadedLesson6) / 3].map(exactText),
    [kineticEnergy(0.5, 12), kineticEnergy(0.5, 12) / integral((x) => x ** 3 / 3, (x) => x * x, 0, 3)].map(exactText),
  ]);
});

test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const exact = [
    6 * 5, 20 * 3 + 12 * 2, 12 * 5, 16 * 5, 15 * 2 + 25 * 4 + 10 * 1,
    0.5 * 4 * 12, 12 * 4, trapezium(7, 13, 3), work.fivePlusTwoX, 0.5 * 2 * 10 + 10 * 3 + 0.5 * 2 * 10, 16 * 2.5,
    work.threePlusTwoX, trapezium(3, 9, 3), work.tenMinusXSquared, trapezium(10, 1, 3), work.sixMinusTwoX,
    work.exampleLesson4, 2 * work.exampleLesson4 / 0.5, work.quadraticLesson4, work.twelveMinusFourX,
    30 * 0.2, 15 + 60 + 15, 90 / 15, 0.5 * 0.05 * 240, impulse.exampleLesson6, 0.5 * 2 * 12, impulse.robotArm, impulse.robotArm / 40, 6 * 2.5 * 2.5,
    work.exampleLesson7X, impulse.exampleLesson7T, impulse.exampleLesson7T / 2, impulse.sortWorked, impulse.sortWorked / 0.8, kineticEnergy(0.8, impulse.sortWorked / 0.8),
    kineticEnergy(3, 4), kineticEnergy(3, 4) / 2, 2 * 9, kineticEnergy(2, 6), 1.5 * 12,
    work.exam2, impulse.bat, work.exam4,
  ].map(exactText);
  for (const text of exact) assert.ok(page.includes(text), `${text} is printed on the page`);
  const rounded = [
    [speedFromEnergy(0.5, work.exampleLesson4), 4], [speedFromEnergy(2, work.twelveMinusFourX), 5], [impulse.gust, 5], [impulse.gust / 5, 4],
    [speedFromEnergy(2, work.exampleLesson7X), 4], [impulse.eightExp, 5], [impulse.thirtyExp, 5], [impulse.thirtyExp / 2, 5],
    [speedFromEnergy(0.5, 62), 5], [speedFromEnergy(0.5, 22), 5], [speedFromEnergy(0.2, work.exam2), 4],
  ].map(([value, figures]) => String(Number(value.toPrecision(figures))));
  for (const text of rounded) assert.ok(page.includes(text), `${text} is printed on the page`);
  // the worked examples' results
  assert.equal(speedFromEnergy(3, kineticEnergy(3, 2) + work.quadraticLesson4), 4);
  assert.equal(work.twelveMinusFourX, 18);
  assert.ok(Math.abs(work.threePlusTwoX - (4 + 6 + 8)) < 1e-9, 'the squares counted in the three columns');
  assert.ok(Math.abs(work.sixMinusTwoX - (0.5 * 3 * 6 - 0.5 * 2 * 4)) < 1e-9, 'the two triangles of the force that changes sign');
  assert.ok(Math.abs(impulse.exampleLesson6 - 0.5 * 2 * 12) < 1e-9, 'the triangle and the integral agree');
});

test('every exam part has one mark-scheme line per mark, and the exam totals 29 marks', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 7 + 7 + 7 + 8);
});

test('the exam "show" parts reach the values they state', () => {
  assert.ok(Math.abs(work.exam2 - 2.4) < 1e-12);
  const fromFarAway = (c) => 2 * (3.2 - 3.2 / c) / 0.2;
  for (const c of [1.5, 10, 1e6]) assert.ok(fromFarAway(c) < 32);
  assert.ok(Math.abs(12 - 3 * 2 ** 2) < 1e-12, 'the force is zero at x = 2');
  const rest = 2 * Math.sqrt(3);
  assert.ok(Math.abs(12 * rest - rest ** 3) < 1e-9, 'the work done from O to 2 root 3 is zero');
  assert.ok(Math.abs(144000 * 0.025 * 0.025 - 90) < 1e-9);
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

test('the figures are drawn from the numbers the page states, and a question figure hatches nothing', () => {
  const names = Object.keys(FIGURES);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const pointsOf = (name) => /data-points="([^"]*)"/.exec(FIGURES[name]())[1];
  assert.equal(pointsOf('variable-force-work-triangle'), '0,0 4,12');
  assert.equal(pointsOf('variable-force-work-sections'), '0,0 2,10 5,10 7,0');
  assert.equal(pointsOf('variable-force-work-q-sections'), '0,0 1,8 4,8 5,0');
  assert.equal(pointsOf('variable-force-work-three-ways'), '0,3 3,9');
  assert.equal(pointsOf('variable-force-work-sign-change'), '0,6 5,-4');
  assert.equal(pointsOf('variable-force-work-push'), '0,0 0.5,60 1.5,60 2,0');
  assert.equal(pointsOf('variable-force-work-hit'), '0,0 0.025,240 0.05,0');
  assert.equal(pointsOf('variable-force-work-q-push'), '0,0 1,20 3,20 4,0');
  assert.equal(pointsOf('variable-force-work-q-exam'), '0,4 3,10 6,10 8,0');
  assert.match(FIGURES['variable-force-work-steps'](), /data-points="0,20 3,20 3.01,12 5,12"/);
  assert.equal([...FIGURES['variable-force-work-strips']().matchAll(/class="shade-split"/g)].length, 11, 'twelve strips');
  for (const name of names.filter((n) => n.includes('-q-'))) {
    const svg = FIGURES[name]();
    assert.doesNotMatch(svg, /shade-hatch/, `${name} hatches no area`);
    const words = svg.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g)?.join(' ') ?? '';
    for (const answer of ['32', '60', '61', '9.5']) assert.doesNotMatch(words, new RegExp(`\\b${answer.replace('.', '\\.')}\\b(?! (?:newtons|seconds|metres))`), `${name}: ${answer}`);
  }
  for (const [name, against] of [['variable-force-work-steps', 'distance'], ['variable-force-work-push', 'time'], ['variable-force-work-hit', 'time']]) {
    assert.match(FIGURES[name](), new RegExp(`data-figure="forceGraph" data-kind="force-${against}"`));
  }
});

test('the letters: no W for work, no T for a time (T is tension), particles named A, never P or Q', () => {
  assert.doesNotMatch(fullPage, /\{md?:W\s*=/);
  assert.doesNotMatch(fullPage, /\{m:T[}^=\s]|int\(0, T\)/);
  assert.doesNotMatch(fullPage.replace(/<[^>]+>/g, ' '), /\b[PQ]\b/);
  assert.match(fullPage, /there is no friction on this page, so \{m:F\} has one meaning here/);
});

test('the board line is AQA at AS and OCR A at A-level only, every lesson on both, and g is never used', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AS content for AQA \(MB4 and MC5/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /A-level only for OCR A \(6\.02c and 6\.03h\)/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /All seven lessons are on both boards/);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  assert.doesNotMatch(page, /9\.8(?!\d)/);
});

test('the scaffolding plan: rectangle, steps, trapezium, then the integral, one example three ways, and the sort', () => {
  const order = ['<h2>1. A force that changes', '<h2>2. Work is the area under a force and distance graph', '<h2>3. Work as an integral', '<h2>4. Using it', '<h2>5. Impulse is the area under a force and time graph', '<h2>6. Impulse as an integral', '<h2>7. Distance or time?'];
  const at = order.map((heading) => page.indexOf(heading));
  assert.ok(at.every((index, i) => index > 0 && (i === 0 || index > at[i - 1])), 'the seven lessons in order');
  const lesson3 = page.slice(at[2], at[3]);
  for (const way of ['<b>Count squares.</b>', '<b>Trapezium.</b>', '<b>Integral.</b>']) assert.ok(lesson3.includes(way), way);
  assert.match(page, /<b>Key idea:<\/b> distance pairs with energy, and time pairs with momentum\./);
  assert.match(page, /<b>Why distance goes with energy and time with momentum\.<\/b>/);
  assert.match(page, /F=m v frac\(dv, dx\)/);
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
});

test('the warm-up has three typed questions outside its recap', () => {
  const warmUp = page.split('<h2>Warm-up: what do you remember?</h2>')[1].split('</section>')[0];
  assert.equal([...warmUp.split('<details class="recap">')[0].matchAll(/<div class="q"/g)].length, 3);
});

test('the topic accuracy note gives a negative answer that is not on the page', () => {
  const sample = /as in (-[\d.]+)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes)[1];
  assert.equal(page.includes(sample), false, `${sample} is on the page`);
});

test('the review fixes are pinned: the squares description, the letters c and s, the printed roots, and no order claim', () => {
  assert.match(fullPage, /3 whole squares under the line at its left edge, and above them a triangle 1 metre wide and 2 newtons high, which is 1 square/);
  assert.doesNotMatch(fullPage, /triangle on top/);
  const letters = /<b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(fullPage)[1];
  for (const letter of ['c', 's', 'F_1', 'F_2']) assert.ok(letters.includes(`{m:${letter}}`), `${letter} is defined`);
  assert.ok(fullPage.includes(String(Number(impulse.eightExp.toPrecision(5)))), '3.8009 is printed');
  assert.ok(fullPage.includes(String(Number(speedFromEnergy(2, work.sortedX).toPrecision(5)))), '5.7446 is printed');
  assert.doesNotMatch(/<p class="where-use">([\s\S]*?)<\/p>/.exec(fullPage)[1], /elastic potential energy/, 'elastic energy comes before this topic, so it is not "where you will use this"');
  assert.ok(Math.abs(impulse.bat + 0.125 * -10 - 0.125 * 14) < 1e-9, 'the exam ball leaves the bat at 14 m/s');
});
