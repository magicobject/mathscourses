// The Further Statistics route's own data (src/book/fstats/stages.mjs): sound against the real topics and glossary, and nine
// stages, three in each part. The rules themselves are tested in test-unit/book-route.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { GLOSSARY } from '../src/book/fstats/glossary.mjs';
import { STAGES, ROUTE_GROUPS } from '../src/book/fstats/stages.mjs';
import { checkStages, renderRoute } from '../scripts/book-route.mjs';

const glossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));
const topics = TOPICS.map((topic) => ({ ...topic, status: existsSync(new URL(`../src/pages/courses/further-statistics/${topic.id}.html`, import.meta.url)) ? 'live' : 'planned' }));

test('the Further Statistics stages are sound against the real topics and glossary', () => {
  assert.deepEqual(checkStages({ stages: STAGES, topics, glossaryById, groupField: 'part' }), []);
});

test('there are nine stages, three in each part', () => {
  assert.equal(STAGES.length, 9);
  for (const part of [1, 2, 3]) assert.equal(STAGES.filter((stage) => stage.group === part).length, 3);
  assert.deepEqual(ROUTE_GROUPS.map((group) => group.value), [1, 2, 3]);
});

test('the Further Statistics route renders every live topic once', () => {
  const html = renderRoute(topics, glossaryById, STAGES, { groups: ROUTE_GROUPS, groupField: 'part' });
  for (const topic of topics.filter((candidate) => candidate.status === 'live')) {
    assert.equal(html.split(`<a href="${topic.id}.html">`).length - 1, 1, `${topic.id} is not linked exactly once`);
  }
  assert.equal((html.match(/<li class="route-stage">/g) ?? []).length, 9);
});
