// The Further Pure route's own data (src/book/further/stages.mjs): sound against the real topics, fourteen stages
// (four in Part 1, six in Part 2, four in Part 3), no glossary words yet. The rules are tested in test-unit/book-route.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TOPICS } from '../src/book/further/topics.mjs';
import { GLOSSARY } from '../src/book/further/glossary.mjs';
import { STAGES, ROUTE_GROUPS } from '../src/book/further/stages.mjs';
import { checkStages, renderRoute } from '../scripts/book-route.mjs';

const glossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));
const liveTopics = TOPICS.map((topic) => ({ ...topic, status: existsSync(new URL(`../src/pages/courses/further-pure/${topic.id}.html`, import.meta.url)) ? 'live' : 'planned' }));

test('the Further Pure stages are sound against the real topics', () => {
  assert.deepEqual(checkStages({ stages: STAGES, topics: TOPICS, glossaryById, groupField: 'part' }), []);
});

test('there are fourteen stages: four in Part 1, six in Part 2, four in Part 3', () => {
  assert.equal(STAGES.length, 14);
  assert.deepEqual([1, 2, 3].map((part) => STAGES.filter((stage) => stage.group === part).length), [4, 6, 4]);
  assert.deepEqual(ROUTE_GROUPS.map((group) => group.value), [1, 2, 3]);
});

test('every glossary word a stage shows is a Further Pure glossary term', () => {
  assert.ok(GLOSSARY.length > 0);
  const termIds = new Set(GLOSSARY.map((entry) => entry.id));
  for (const stage of STAGES) for (const id of stage.terms ?? []) assert.ok(termIds.has(id), `${stage.id}: ${id}`);
});

test('the route links every live topic exactly once and shows no words line', () => {
  const html = renderRoute(liveTopics, glossaryById, STAGES, { groups: ROUTE_GROUPS, groupField: 'part' });
  for (const topic of liveTopics.filter((candidate) => candidate.status === 'live')) {
    assert.equal(html.split(`<a href="${topic.id}.html">`).length - 1, 1, `${topic.id} is not linked exactly once`);
  }
  assert.equal((html.match(/<li class="route-stage">/g) ?? []).length, 14);
  assert.ok(!html.includes('Words you will meet'));
});
