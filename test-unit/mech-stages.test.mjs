// The A-level Mechanics route's own data (src/book/mech/stages.mjs): sound against the real topics and glossary, and five
// stages, two in Year 1 and three in Year 2. The rules themselves are tested in test-unit/book-route.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/book/mech/topics.mjs';
import { GLOSSARY } from '../src/book/mech/glossary.mjs';
import { STAGES, ROUTE_GROUPS } from '../src/book/mech/stages.mjs';
import { checkStages, renderRoute } from '../scripts/book-route.mjs';

const glossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));

test('the Mechanics stages are sound against the real topics and glossary', () => {
  assert.deepEqual(checkStages({ stages: STAGES, topics: TOPICS, glossaryById, groupField: 'part' }), []);
});

test('there are five stages, two in Year 1 and three in Year 2, with four to seven words each', () => {
  assert.equal(STAGES.length, 5);
  assert.equal(STAGES.filter((stage) => stage.group === 1).length, 2);
  assert.equal(STAGES.filter((stage) => stage.group === 2).length, 3);
  assert.deepEqual(ROUTE_GROUPS.map((group) => group.value), [1, 2]);
  for (const stage of STAGES) assert.ok(stage.terms.length >= 4 && stage.terms.length <= 7, `${stage.id} word count`);
});

test('the Mechanics route links every live topic exactly once', () => {
  const topics = TOPICS.map((topic) => ({ ...topic, status: 'live' }));
  const html = renderRoute(topics, glossaryById, STAGES, { groups: ROUTE_GROUPS, groupField: 'part' });
  for (const topic of topics) assert.equal(html.split(`<a href="${topic.id}.html">`).length - 1, 1, `${topic.id} is not linked exactly once`);
  assert.equal((html.match(/<li class="route-stage">/g) ?? []).length, 5);
});
