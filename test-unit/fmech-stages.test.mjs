// The Further Mechanics route's own data (src/book/fmech/stages.mjs): sound against the real topics and glossary, and eleven stages
// in four parts (three, five, two and one). The rules themselves are tested in test-unit/book-route.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TOPICS } from '../src/book/fmech/topics.mjs';
import { GLOSSARY } from '../src/book/fmech/glossary.mjs';
import { STAGES, ROUTE_GROUPS } from '../src/book/fmech/stages.mjs';
import { checkStages, renderRoute } from '../scripts/book-route.mjs';

const glossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));
const topicsWithStatus = TOPICS.map((topic) => ({ ...topic, status: existsSync(new URL(`../src/pages/courses/further-mechanics/${topic.id}.html`, import.meta.url)) ? 'live' : 'planned' }));

test('the Further Mechanics stages are sound against the real topics and glossary', () => {
  assert.deepEqual(checkStages({ stages: STAGES, topics: TOPICS, glossaryById, groupField: 'part' }), []);
});

test('there are eleven stages: three in Part 1, five in Part 2, two in Part 3 and one in Part 4', () => {
  assert.equal(STAGES.length, 11);
  assert.deepEqual([1, 2, 3, 4].map((part) => STAGES.filter((stage) => stage.group === part).length), [3, 5, 2, 1]);
  assert.deepEqual(ROUTE_GROUPS.map((group) => group.value), [1, 2, 3, 4]);
});

test('the Further Mechanics route renders every live topic once', () => {
  const html = renderRoute(topicsWithStatus, glossaryById, STAGES, { groups: ROUTE_GROUPS, groupField: 'part' });
  const liveTopics = topicsWithStatus.filter((topic) => topic.status === 'live');
  assert.equal(liveTopics.length, 31);
  for (const topic of liveTopics) {
    assert.equal(html.split(`<a href="${topic.id}.html">`).length - 1, 1, `${topic.id} is not linked exactly once`);
  }
  assert.equal((html.match(/<li class="route-stage">/g) ?? []).length, 11);
});
