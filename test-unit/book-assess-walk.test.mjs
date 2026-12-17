import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/book/topics.mjs';
import { PILOT_WALK_TOPICS, PLACEMENT_START_TOPIC } from '../src/book/skills.mjs';
import {
  makeWalkGraph, emptyWalkState, applyStatus, recordAsked, nextTopic, walkStatusFromSkillStates,
  notCheckedTopics, MAX_QUESTIONS, MAX_QUESTIONS_PER_TOPIC,
} from '../public/js/book-assess-walk.mjs';

const graph = makeWalkGraph(TOPICS, PILOT_WALK_TOPICS, PLACEMENT_START_TOPIC);
const allIds = TOPICS.map((topic) => topic.id);
const KNOWN = new Set(['secure', 'notSecure', 'skipped', 'inferredSecure', 'inferredNotSecure']);

/** Run a whole walk. `answer(id, timesAsked)` returns 'secure' | 'notSecure' | 'skipped' | 'pending'. */
function runWalk(answer, tier = 'H') {
  let state = emptyWalkState();
  const asks = [];
  for (let guard = 0; guard < 100; guard += 1) {
    const id = nextTopic(graph, state, tier);
    if (id === null) return { state, asks };
    asks.push(id);
    assert.ok(!KNOWN.has(state.status[id]), `${id} was already known (${state.status[id]})`);
    state = recordAsked(state, id);
    state = applyStatus(graph, state, id, answer(id, state.asked[id]));
  }
  throw new Error('the walk did not end');
}

test('the walk set is the pilot topics and their ancestors, and the start is inside it', () => {
  assert.ok(graph.walk.has(PLACEMENT_START_TOPIC));
  assert.ok(graph.walk.size >= 10 && graph.walk.size <= 16);
  assert.throws(() => makeWalkGraph(TOPICS, ['fractions'], 'vectors'), /not in the walk set/);
});

test('the first question is always the fixed starting topic', () => {
  assert.equal(nextTopic(graph, emptyWalkState(), 'H'), PLACEMENT_START_TOPIC);
  assert.equal(nextTopic(graph, emptyWalkState(), 'F'), PLACEMENT_START_TOPIC);
});

test('AC3 and AC7: every-right, every-wrong, every-skip and every-pending walks end, never repeat, never exceed the caps', () => {
  for (const outcome of ['secure', 'notSecure', 'skipped', 'pending']) {
    for (const tier of ['F', 'H']) {
      const { state, asks } = runWalk((id, times) => (outcome === 'pending' && times >= 2 ? 'secure' : outcome), tier);
      assert.ok(asks.length <= MAX_QUESTIONS, `${outcome}/${tier}: ${asks.length} questions`);
      for (const id of new Set(asks)) assert.ok(asks.filter((a) => a === id).length <= MAX_QUESTIONS_PER_TOPIC);
      assert.equal(state.total, asks.length);
    }
  }
});

test('AC3: a pending topic gets exactly one more question, and it comes straight next', () => {
  const { asks } = runWalk((id, times) => (id === PLACEMENT_START_TOPIC && times === 1 ? 'pending' : 'secure'));
  assert.equal(asks[0], PLACEMENT_START_TOPIC);
  assert.equal(asks[1], PLACEMENT_START_TOPIC);
  assert.equal(asks.filter((id) => id === PLACEMENT_START_TOPIC).length, 2);
});

test('AC4: the same answers give the same walk', () => {
  const answer = (id, times) => (id.length % 3 === 0 && times === 1 ? 'notSecure' : 'secure');
  assert.deepEqual(runWalk(answer).asks, runWalk(answer).asks);
});

test('AC5: every answer right leaves every walk topic secure or inferred secure, and outside topics not checked', () => {
  const { state } = runWalk(() => 'secure');
  for (const id of graph.walk) assert.ok(['secure', 'inferredSecure'].includes(state.status[id]), `${id}: ${state.status[id]}`);
  const outside = notCheckedTopics(graph, state, allIds);
  assert.ok(outside.includes('vectors'));
  assert.ok(!outside.some((id) => graph.walk.has(id)));
});

test('AC5: every question skipped infers nothing, so nothing is called low or secure', () => {
  const { state, asks } = runWalk(() => 'skipped');
  assert.ok(asks.length > 1);
  for (const id of asks) assert.equal(state.status[id], 'skipped');
  assert.ok(!Object.values(state.status).some((status) => status.startsWith('inferred')));
});

test('inference: a secure topic makes its ancestors inferred secure, and only inside the walk set', () => {
  const next = applyStatus(graph, emptyWalkState(), 'fractions', 'secure');
  assert.equal(next.status['four-operations'], 'inferredSecure');
  assert.equal(next.status['place-value'], 'inferredSecure');
  assert.equal(next.status.trigonometry, undefined);
  const high = applyStatus(graph, emptyWalkState(), 'trigonometry', 'secure');
  assert.equal(high.status.fractions, 'inferredSecure');
});

test('inference: a not-secure topic makes its descendants inferred not secure, never outside the walk set', () => {
  const next = applyStatus(graph, emptyWalkState(), 'fractions', 'notSecure');
  assert.equal(next.status.trigonometry, 'inferredNotSecure');
  assert.equal(next.status['rearranging-formulae'], 'inferredNotSecure');
  assert.equal(next.status.vectors, undefined);
  assert.equal(next.status['place-value'], undefined);
});

test('inference: a direct status beats an inferred one and the first inference stands', () => {
  let state = applyStatus(graph, emptyWalkState(), 'trigonometry', 'secure');
  assert.equal(state.status.fractions, 'inferredSecure');
  state = applyStatus(graph, state, 'fractions', 'notSecure');
  assert.equal(state.status.fractions, 'notSecure');
  assert.equal(state.status['four-operations'], 'inferredSecure'); // first inference stands
  const first = applyStatus(graph, emptyWalkState(), 'fractions', 'notSecure');
  const second = applyStatus(graph, first, 'ratio', 'secure');
  assert.equal(second.status.trigonometry, 'inferredNotSecure');
});

test('pending and skipped infer nothing', () => {
  for (const status of ['pending', 'skipped']) {
    const state = applyStatus(graph, emptyWalkState(), 'fractions', status);
    assert.deepEqual(Object.keys(state.status), ['fractions']);
  }
});

test('after a not-secure or skipped topic the walk moves lower, nearest first', () => {
  for (const status of ['notSecure', 'skipped']) {
    let state = recordAsked(emptyWalkState(), 'fractions');
    state = applyStatus(graph, state, 'fractions', status);
    const next = nextTopic(graph, state, 'H');
    assert.ok(['four-operations', 'factors-multiples'].includes(next), `${status}: ${next}`);
  }
});

test('Foundation is never asked a Higher topic', () => {
  const higherGraph = makeWalkGraph(
    [{ id: 'a', needs: [], tier: 'F' }, { id: 'b', needs: ['a'], tier: 'H' }],
    ['a', 'b'],
    'a',
  );
  let state = applyStatus(higherGraph, recordAsked(emptyWalkState(), 'a'), 'a', 'skipped');
  assert.equal(nextTopic(higherGraph, state, 'F'), null);
  assert.equal(nextTopic(higherGraph, state, 'H'), 'b');
  state = emptyWalkState();
  assert.equal(nextTopic(higherGraph, state, 'F'), 'a');
});

test('the total cap stops the walk', () => {
  const state = { status: {}, asked: {}, total: MAX_QUESTIONS, last: null };
  assert.equal(nextTopic(graph, state, 'H'), null);
});

test('walk status from skill states', () => {
  assert.equal(walkStatusFromSkillStates(['secure', 'secure']), 'secure');
  assert.equal(walkStatusFromSkillStates(['secure', 'lookAgain']), 'notSecure');
  assert.equal(walkStatusFromSkillStates(['secure', 'tryOnceMore']), 'pending');
  assert.equal(walkStatusFromSkillStates(['notTried']), 'skipped');
  assert.equal(walkStatusFromSkillStates([]), 'skipped');
});
