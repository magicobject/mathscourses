// The short exam-conditions practice paper on the habits (src/pages/courses/beyond/papers/habits-open-sample.html), a proof
// paper that came with the papers engine and is to be replaced by a full paper. Every option is worked out again HERE from
// the question's own numbers, by searching or exact whole-number arithmetic: the correct option must be the value computed
// here, and every other option must be a named slip computed here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paperQuestions, questionWith } from './support/beyond-papers.mjs';

const questions = paperQuestions('habits-open-sample');
const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const sum = (list) => list.reduce((total, x) => total + x, 0);

// Question 1: every starting number x (searched in halves, from -100 to 100) with (2x - 7)^2 = 81.
const halves = range(-200, 200).map((k) => k / 2);
const starts = halves.filter((x) => (2 * x - 7) ** 2 === 81);
// Question 2
const f = (x) => x ** 3 + 3 * x;
// Question 3: exact whole numbers
const digits = (big) => big.toString().length;

const CASES = [
  {
    find: 'sum of all the possible starting numbers',
    correct: sum(starts),
    slips: {
      'subtract 7 undone by subtracting again': (9 - 7) / 2 + (-9 - 7) / 2,
      'only the positive square root': halves.filter((x) => 2 * x - 7 === 9).reduce((a, b) => a + b, 0),
      'the doubling not undone': (9 + 7) + (-9 + 7),
      'positive root, not halved': 9 + 7,
    },
  },
  {
    find: 'f(x)=x^3+3x',
    correct: sum(range(-3, 4).map(f)),
    slips: {
      'f(4) cancelled too': sum(range(-3, 3).map(f)),
      '4 cubed only': 4 ** 3,
      'negative inputs dropped': sum(range(1, 4).map(f)),
      'f treated as even': sum(range(-3, 4).map((x) => f(Math.abs(x)))),
    },
  },
  {
    find: 'How many digits',
    correct: digits(4n ** 15n * 5n ** 25n),
    slips: {
      '4^15 read as 2^15': digits(2n ** 15n * 5n ** 25n),
      'digits of 10^25 taken as 25': 25,
      'digits of 10^25': digits(10n ** 25n),
      'powers added': 15 + 25,
      'powers of 2 and 5 added': 30 + 25,
    },
  },
];

test('question 1 has exactly two starting numbers, 8 and -1', () => {
  assert.deepEqual(starts, [-1, 8]);
});

test('every question has a case here', () => {
  assert.equal(CASES.length, questions.length);
  assert.deepEqual(CASES.map((c) => questionWith(questions, c.find)), questions);
});

for (const spec of CASES) {
  test(`"${spec.find}": the correct option is the value worked out here, and every other option is a named slip`, () => {
    const q = questionWith(questions, spec.find);
    const right = q.options.filter((o) => o.correct);
    assert.equal(right.length, 1);
    assert.equal(right[0].value, spec.correct);
    const slipValues = Object.values(spec.slips);
    assert.equal(new Set([spec.correct, ...slipValues]).size, slipValues.length + 1, 'no slip equals the answer or another slip');
    assert.deepEqual(q.options.filter((o) => !o.correct).map((o) => o.value).sort((a, b) => a - b), [...slipValues].sort((a, b) => a - b));
    assert.deepEqual(q.options.map((o) => o.value), [...q.options.map((o) => o.value)].sort((a, b) => a - b), 'the options are in increasing order');
  });
}
