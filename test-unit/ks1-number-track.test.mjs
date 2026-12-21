// The KS1 number track tool's logic: counting in steps, the squares jumped on to, and the words said after every change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { safeMax, safeSteps, safeStep, safeStart, landedNumbers, change, pickStart, withStep, landedWords, positionWords, trackWords, buttonLabel, groupLabel, ACTIONS, STEPS, DEFAULT_MAX } from '../public/js/ks1-number-track.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));

test('the biggest number is a whole number from 10 to 100, else 100', () => {
  assert.equal(safeMax(20), 20);
  for (const bad of [9, 101, -1, 25.5, Number.NaN, undefined]) assert.equal(safeMax(bad), DEFAULT_MAX);
});

test('the steps to choose from are real steps in order; nonsense gives 1, 2, 5 and 10', () => {
  assert.deepEqual(safeSteps('10, 2,5'), [2, 5, 10]);
  assert.deepEqual(safeSteps('10'), [10]);
  assert.deepEqual(safeSteps('7,x'), [1, 2, 5, 10]);
  assert.deepEqual(safeSteps(undefined), [1, 2, 5, 10]);
  assert.equal(safeStep(5, [2, 5]), 5);
  assert.equal(safeStep(3, [2, 5]), 2);
});

test('the start is a whole number from 0 to the biggest, else 0', () => {
  assert.equal(safeStart(30, 100), 30);
  for (const bad of [-1, 101, 2.5, Number.NaN]) assert.equal(safeStart(bad, 100), 0);
});

test('the squares jumped on to are the start and every step to where the child is, never 0', () => {
  assert.deepEqual(landedNumbers(0, 5, 15), [5, 10, 15]);
  assert.deepEqual(landedNumbers(0, 5, 0), []);
  assert.deepEqual(landedNumbers(23, 10, 43), [33, 43]);
  assert.deepEqual(landedNumbers(23, 10, 23), []);
  assert.deepEqual(landedNumbers(0, 2, 7), [2, 4, 6]);
});

test('jumping on and back changes the place by one step, stops at the edges and never changes the original', () => {
  const start = { start: 0, step: 5, position: 10 };
  assert.deepEqual(change(start, 'on'), { start: 0, step: 5, position: 15 });
  assert.deepEqual(change(start, 'back'), { start: 0, step: 5, position: 5 });
  assert.deepEqual(start, { start: 0, step: 5, position: 10 });
  const atStart = { start: 0, step: 5, position: 0 };
  assert.equal(change(atStart, 'back'), atStart);
  assert.equal(change(atStart, 'start'), atStart);
  const nearEnd = { start: 0, step: 10, position: 100 };
  assert.equal(change(nearEnd, 'on'), nearEnd);
  assert.equal(change({ start: 0, step: 10, position: 95 }, 'on', 100).position, 95);
  assert.deepEqual(change(start, 'start'), { start: 0, step: 5, position: 0 });
  assert.equal(change(start, 'nonsense'), start);
  assert.deepEqual(withStep(start, 2), { start: 0, step: 2, position: 0 });
});

test('every reachable position is on the step pattern and inside the track', () => {
  for (const step of STEPS) for (const max of [10, 20, 100]) {
    const seen = new Set();
    const queue = [{ start: 0, step, position: 0 }];
    while (queue.length) {
      const state = queue.pop();
      if (seen.has(state.position)) continue;
      seen.add(state.position);
      assert.ok(state.position >= 0 && state.position <= max && state.position % step === 0, `${step} ${state.position}`);
      for (const action of ACTIONS) queue.push(change(state, action, max));
    }
  }
});

test('the words say the step, the place and the numbers jumped on to', () => {
  assert.equal(landedWords({ start: 0, step: 5, position: 15 }), '5, 10, 15');
  assert.equal(landedWords({ start: 0, step: 5, position: 0 }), 'No jumps');
  assert.equal(positionWords({ start: 0, step: 5, position: 0 }), 'Count in 5s. On 0, the start. No jumps.');
  assert.equal(trackWords({ start: 0, step: 5, position: 15 }, 'on'), 'One step forwards. Count in 5s. On 15. 5, 10, 15.');
  assert.equal(trackWords({ start: 0, step: 5, position: 10 }, 'back'), 'One step backwards. Count in 5s. On 10. 5, 10.');
  assert.equal(trackWords({ start: 0, step: 5, position: 0 }, 'start'), 'Back at the start. Count in 5s. On 0, the start. No jumps.');
  assert.equal(trackWords({ start: 0, step: 10, position: 100 }, 'on', false), 'There are no more squares. Count in 10s. On 100. 10, 20, 30, 40, 50, 60, 70, 80, 90, 100.');
  assert.equal(trackWords({ start: 0, step: 2, position: 0 }, 'back', false), 'There are no more squares. Count in 2s. On 0, the start. No jumps.');
  assert.equal(trackWords({ start: 0, step: 2, position: 0 }, 'step-2'), 'Count in 2s. On 0, the start. No jumps.');
  assert.equal(buttonLabel('on'), 'Count forwards');
  assert.equal(buttonLabel('step-5'), 'Count in 5s');
  assert.equal(groupLabel({ start: 0, step: 2, position: 4 }), 'The numbers. Count in 2s. On 4. 2, 4.');
});

test('a tapped square is where counting starts, forwards or backwards, and anything else changes nothing', () => {
  const state = { start: 0, step: 5, position: 15 };
  const picked = pickStart(state, 50);
  assert.deepEqual(picked, { start: 50, step: 5, position: 50 });
  assert.deepEqual(state, { start: 0, step: 5, position: 15 });
  assert.equal(pickStart(picked, 50), picked);
  for (const bad of [0, 101, 2.5, -3, NaN, '7', undefined]) assert.equal(pickStart(state, bad), state, String(bad));
  assert.equal(pickStart(state, 60, 50), state);
  const backwards = change(change(picked, 'back'), 'back');
  assert.equal(backwards.position, 40);
  assert.deepEqual(landedNumbers(50, 5, 40), [45, 40]);
  assert.equal(landedWords(backwards), '45, 40');
  assert.equal(change({ start: 3, step: 2, position: 3 }, 'back').position, 1);
  assert.equal(change({ start: 3, step: 2, position: 1 }, 'back').position, 1);
  assert.equal(trackWords(picked, 'pick'), 'Start from 50. Count in 5s. On 50, the start. No jumps.');
});

test('a start above 0 is called the start, and is not a jump', () => {
  assert.equal(positionWords({ start: 3, step: 2, position: 3 }), 'Count in 2s. On 3, the start. No jumps.');
  assert.equal(positionWords({ start: 3, step: 2, position: 7 }), 'Count in 2s. On 7. 5, 7.');
  const cannotJump = trackWords({ start: 95, step: 10, position: 95 }, 'on', false);
  assert.ok(cannotJump.startsWith('There are no more squares.'));
});

test('everything the tool says is short and on the word list', () => {
  const lines = [...ACTIONS.map(buttonLabel), ...STEPS.map((step) => buttonLabel(`step-${step}`))];
  for (const state of [{ start: 0, step: 5, position: 0 }, { start: 0, step: 5, position: 15 }, { start: 23, step: 10, position: 43 }, { start: 0, step: 3, position: 6 }]) {
    lines.push(groupLabel(state));
    lines.push('Start from 57', 'The squares. Tap one to start from it.', trackWords({ start: 43, step: 10, position: 43 }, 'pick'));
    for (const action of [...ACTIONS, 'pick', 'step-5']) for (const moved of [true, false]) lines.push(trackWords(state, action, moved));
  }
  for (const line of lines) assert.deepEqual(lintLine(line, { year: 2, allowedWords }), [], line);
});
