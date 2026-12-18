import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextCheckQuestion, cutFollowUps, MAX_CHECK_QUESTIONS } from '../public/js/book-assess-check.mjs';

const skills = ['a', 'b', 'c', 'd', 'e', 'f'];
const plan = {
  skills,
  main: skills.map((skill) => ({ id: `${skill}1`, skill })),
  spare: Object.fromEntries(skills.map((skill) => [skill, `${skill}2`])),
};

/** Play a whole check; `answer(question, n)` returns an outcome code. */
function play(answer, checkPlan = plan) {
  const history = [];
  for (let guard = 0; guard < 50; guard += 1) {
    const next = nextCheckQuestion(checkPlan, history);
    if (!next) return history;
    history.push({ id: next.id, skill: next.skill, o: answer(next, history.length), followUp: next.followUp });
  }
  throw new Error('the check did not end');
}

test('AC8: all right gives the main questions in order and no follow-ups', () => {
  const history = play(() => 'right');
  assert.deepEqual(history.map((h) => h.id), ['a1', 'b1', 'c1', 'd1', 'e1', 'f1']);
});

test('AC8: a wrong answer gets one follow-up, after a different question, never straight after', () => {
  const history = play((q) => (q.id === 'b1' ? 'method' : 'right'));
  assert.deepEqual(history.map((h) => h.id), ['a1', 'b1', 'c1', 'b2', 'd1', 'e1', 'f1']);
  assert.ok(history[3].followUp);
});

test('AC8: a follow-up is never straight after a skip of that skill, and a skipped skill gets none', () => {
  const history = play((q) => (q.id === 'b1' ? 'skip' : 'right'));
  assert.ok(!history.some((h) => h.followUp));
  assert.equal(history.length, 6);
});

test('AC8: a wrong follow-up gets no second follow-up', () => {
  const history = play((q) => (q.skill === 'b' ? 'method' : 'right'));
  assert.equal(history.filter((h) => h.skill === 'b').length, 2);
});

test('AC8: follow-ups due are asked in skill-list order, and leftovers go at the end', () => {
  const history = play((q) => (q.id === 'e1' || q.id === 'f1' ? 'method' : 'right'));
  assert.deepEqual(history.map((h) => h.id), ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'e2', 'f2']);
});

test('AC8: at most 9 questions, and a follow-up cut by the cap shows up as cut', () => {
  const history = play(() => 'method');
  assert.equal(history.length, MAX_CHECK_QUESTIONS);
  assert.ok(cutFollowUps(plan, history).length > 0);
  for (const entry of history) assert.ok(history.filter((h) => h.id === entry.id).length === 1);
});

test('AC8: a final wrong answer with no different question left has its follow-up cut, not asked straight after', () => {
  const small = { skills: ['a'], main: [{ id: 'a1', skill: 'a' }], spare: { a: 'a2' } };
  const history = play(() => 'method', small);
  assert.deepEqual(history.map((h) => h.id), ['a1']);
  assert.deepEqual(cutFollowUps(small, history), ['a']);
});

test('AC4: the same answers always give the same run', () => {
  const answer = (q, n) => (n % 3 === 1 ? 'careless' : 'right');
  assert.deepEqual(play(answer), play(answer));
});

test('a skill with no spare question never gets a follow-up', () => {
  const noSpare = { ...plan, spare: {} };
  const history = play(() => 'method', noSpare);
  assert.equal(history.length, 6);
});
