// The short guided practice paper on the habits (src/pages/courses/beyond/papers/habits-guided-sample.html), a proof paper
// that came with the papers engine and is to be replaced by a full paper. Every option is worked out again HERE from the
// question's own numbers, by counting or searching (never by the formula the solution uses): the correct option must be
// the value computed here, and every other option must be a named slip computed here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paperQuestions, questionWith } from './support/beyond-papers.mjs';

const questions = paperQuestions('habits-guided-sample');
const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const count = (list, keep) => list.filter(keep).length;
const termOf = (n) => { let term = 1; for (let k = 2; k <= n; k += 1) term += 2 * (k - 1); return term; };
const expression = (x) => 2 * x * x - 12 * x + 23;
const xs = range(-2000, 2000).map((k) => k / 100);
const least = Math.min(...xs.map(expression));

const CASES = [
  {
    find: 'How many integers',
    correct: count(range(-100, 100), (n) => n * n > 10 && n * n < 60),
    slips: {
      'positive integers only': count(range(1, 100), (n) => n * n > 10 && n * n < 60),
      'positive only, and 3 counted': count(range(1, 100), (n) => n * n >= 9 && n * n < 60),
      'plus and minus 3 counted': count(range(-100, 100), (n) => n * n >= 9 && n * n < 60),
      'lower bound left out': count(range(-100, 100), (n) => n * n < 60),
    },
  },
  {
    find: 'What is the 20th term',
    correct: termOf(20),
    slips: {
      'the step to the 20th term': termOf(20) - termOf(19),
      'the 19th term': termOf(19),
      'n squared minus n': 20 * 20 - 20,
      'n squared': 20 * 20,
      'n squared plus 1': 20 * 20 + 1,
      'the 21st term': termOf(21),
    },
  },
  {
    find: 'least value',
    correct: least,
    slips: {
      'the x that gives it': xs.find((x) => expression(x) === least),
      'the 9 not doubled': 23 - 9,
      'the value at x = 0': expression(0),
      '18 added, not taken away': 23 + 18,
    },
  },
];

test('the sequence in question 2 is the one the question describes', () => {
  assert.deepEqual(range(1, 5).map(termOf), [1, 3, 7, 13, 21]);
  assert.match(questionWith(questions, 'What is the 20th term').text, /1, 3, 7, 13, 21/);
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
    assert.ok(q.options.every((o) => o.correct || o.why), 'every wrong option says which slip gives it');
  });
}
