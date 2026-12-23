// How each question was left (public/js/book-answer-state.mjs): saved small, read back exactly, and never trusted when damaged.
import test from 'node:test';
import assert from 'node:assert/strict';
import { untouchedView, packView, unpackView, cleanViews } from '../public/js/book-answer-state.mjs';

const QUESTION = { fingerprint: 'k3j9x', optionCount: 4, clueCount: 5, markCount: 3 };
const view = (changes) => ({ ...untouchedView(), ...changes });

test('an untouched question takes no room at all', () => {
  assert.equal(packView(untouchedView(), QUESTION.fingerprint), null);
});

test('every kind of view comes back exactly as it was saved, through JSON', () => {
  const views = [
    view({ answer: 'right' }),
    view({ answer: 'right', wrongOptions: [3, 0], clueCount: 2 }),
    view({ answer: 'wrong', wrongOptions: [2] }),
    view({ answer: 'wrong' }),
    view({ answer: 'nearly' }),
    view({ clueCount: 5, isSolutionOpen: true }),
    view({ isSolutionOpen: true, tickedMarks: [0, 2] }),
  ];
  for (const left of views) {
    const stored = JSON.parse(JSON.stringify({ 'ratio-3': packView(left, QUESTION.fingerprint) }));
    assert.deepEqual(unpackView(cleanViews(stored)['ratio-3'], QUESTION), left);
  }
});

test('a record is small: the usual ones are under 30 characters', () => {
  assert.ok(JSON.stringify(packView(view({ answer: 'right' }), QUESTION.fingerprint)).length < 30);
  assert.ok(JSON.stringify(packView(view({ clueCount: 2 }), QUESTION.fingerprint)).length < 30);
});

test('a typed answer is saved as its outcome and nothing else, whatever else is asked for', () => {
  for (const [answer, code] of [['right', 'r'], ['wrong', 'w'], ['nearly', 'n']]) {
    assert.deepEqual(packView(view({ answer, message: 2, typed: '42' }), QUESTION.fingerprint), { f: 'k3j9x', a: code });
  }
  assert.deepEqual(cleanViews({ 'ratio-1': { f: 'k3j9x', a: 'w', m: 2 } }), { 'ratio-1': { f: 'k3j9x', a: 'w' } });
});

test('a question that has been reworded, or that has lost an option, a clue or a mark, opens fresh', () => {
  const record = packView(view({ answer: 'wrong', wrongOptions: [3], clueCount: 5, tickedMarks: [2] }), QUESTION.fingerprint);
  assert.ok(unpackView(record, QUESTION));
  for (const change of [{ fingerprint: 'other' }, { optionCount: 3 }, { clueCount: 4 }, { markCount: 2 }]) {
    assert.equal(unpackView(record, { ...QUESTION, ...change }), null, JSON.stringify(change));
  }
});

test('a save from before this existed, or no record for the question, reads as nothing', () => {
  assert.deepEqual(cleanViews(undefined), {});
  assert.equal(unpackView(undefined, QUESTION), null);
});

test('damaged data is dropped, and the good records beside it are kept', () => {
  for (const damaged of [null, 7, 'text', [], [1, 2], true]) assert.deepEqual(cleanViews(damaged), {});
  const good = { f: 'k3j9x', a: 'r' };
  const cleaned = cleanViews({
    'ratio-1': good, 'Ratio 2': good, 'ratio-3': null, 'ratio-4': 'r', 'ratio-5': [], 'ratio-6': { a: 'r' }, 'ratio-7': { f: '<b>', a: 'r' }, 'ratio-8': { f: 'k3j9x' },
    'ratio-9': { f: 'k3j9x', a: 'toString', o: [1, 1], m: -1, c: 1e9, s: 'yes', t: [0.5] },
    'ratio-10': { f: 'k3j9x', a: 'w', o: [-1], m: '0', c: '2', t: 'all', typed: 'a name' },
  });
  assert.deepEqual(cleaned, { 'ratio-1': good, 'ratio-10': { f: 'k3j9x', a: 'w' } });
  assert.deepEqual(Object.keys(cleanViews(JSON.parse('{"__proto__":{"f":"k3j9x","a":"r"}}'))), []);
});
