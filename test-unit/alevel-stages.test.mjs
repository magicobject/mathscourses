// The A-level route's own data (src/book/alevel/stages.mjs): sound against the real topics and glossary, and ten stages,
// four in Year 1 and six in Year 2. The rules themselves are tested in test-unit/book-route.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/book/alevel/topics.mjs';
import { GLOSSARY } from '../src/book/alevel/glossary.mjs';
import { STAGES, ROUTE_GROUPS } from '../src/book/alevel/stages.mjs';
import { checkStages, renderRoute } from '../scripts/book-route.mjs';

const glossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));

test('the A-level stages are sound against the real topics and glossary', () => {
  assert.deepEqual(checkStages({ stages: STAGES, topics: TOPICS, glossaryById, groupField: 'year' }), []);
});

test('there are ten stages, four in Year 1 and six in Year 2', () => {
  assert.equal(STAGES.length, 10);
  assert.equal(STAGES.filter((stage) => stage.group === 1).length, 4);
  assert.equal(STAGES.filter((stage) => stage.group === 2).length, 6);
  assert.deepEqual(ROUTE_GROUPS.map((group) => group.value), [1, 2]);
});

test('the A-level route renders every live topic once', () => {
  const html = renderRoute(TOPICS, glossaryById, STAGES, { groups: ROUTE_GROUPS, groupField: 'year' });
  for (const topic of TOPICS.filter((candidate) => candidate.status === 'live')) {
    assert.equal(html.split(`<a href="${topic.id}.html">`).length - 1, 1, `${topic.id} is not linked exactly once`);
  }
  assert.equal((html.match(/<li class="route-stage">/g) ?? []).length, 10);
});
