// A-level topic status is derived from the page file (src/book/alevel/topics.mjs), with `draft: true` as the opt-out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS, STRANDS, topicStatus } from '../src/book/alevel/topics.mjs';
import { buildGraph } from '../scripts/book-lib.mjs';

const MINIMUM_LIVE_TOPICS = 47;

test('at least 47 A-level topics are live (if the page folder path broke, they would all read as planned)', () => {
  const liveCount = TOPICS.filter((topic) => topic.status === 'live').length;
  assert.ok(liveCount >= MINIMUM_LIVE_TOPICS, `only ${liveCount} live topics`);
});

test('a topic with a page is live, a topic with no page is planned', () => {
  assert.equal(topicStatus('quadratics'), 'live');
  assert.equal(topicStatus('no-such-topic-page'), 'planned');
});

test('a draft topic stays planned even though its page exists', () => {
  assert.equal(topicStatus('quadratics', { draft: true }), 'planned');
  assert.equal(topicStatus('quadratics', { draft: false }), 'live');
});

test('the graph accepts a draft topic that has a page, and still rejects a planned topic that has one and is not a draft', () => {
  const topic = (extra) => ({ id: 'x', title: 'X', strand: 'al-algebra', year: 1, tier: 'F', status: 'planned', needs: [], flip: '', words: [], strandName: 'Algebra', ...extra });
  assert.doesNotThrow(() => buildGraph([topic({ draft: true })], { hasPage: () => true }));
  assert.throws(() => buildGraph([topic({})], { hasPage: () => true }), /has a page but is marked planned/);
});

test('no draft topic is live, and every topic strand exists', () => {
  assert.deepEqual(TOPICS.filter((topic) => topic.draft && topic.status === 'live').map((topic) => topic.id), []);
  assert.deepEqual(TOPICS.filter((topic) => !STRANDS[topic.strand]).map((topic) => topic.id), []);
});
