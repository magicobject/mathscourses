// The A-level Statistics route's own data (src/book/stats/stages.mjs): sound against the real topics, six stages (three in
// Year 1, three in Year 2), and a words line for each that links to the glossary. The rules are tested in test-unit/book-route.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/book/stats/topics.mjs';
import { GLOSSARY } from '../src/book/stats/glossary.mjs';
import { STAGES, ROUTE_GROUPS } from '../src/book/stats/stages.mjs';
import { checkStages, renderRoute } from '../scripts/book-route.mjs';

const glossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));
const liveTopics = TOPICS.map((topic) => ({ ...topic, status: 'live' }));

test('the Statistics stages are sound against the real topics', () => {
  assert.deepEqual(checkStages({ stages: STAGES, topics: TOPICS, glossaryById, groupField: 'part' }), []);
});

test('there are six stages, three in Year 1 and three in Year 2', () => {
  assert.equal(STAGES.length, 6);
  assert.equal(STAGES.filter((stage) => stage.group === 1).length, 3);
  assert.equal(STAGES.filter((stage) => stage.group === 2).length, 3);
  assert.deepEqual(ROUTE_GROUPS.map((group) => group.value), [1, 2]);
});

test('the Statistics route renders every topic once and shows the words of each stage', () => {
  const html = renderRoute(liveTopics, glossaryById, STAGES, { groups: ROUTE_GROUPS, groupField: 'part' });
  for (const topic of TOPICS) assert.equal(html.split(`<a href="${topic.id}.html">`).length - 1, 1, `${topic.id} is not linked exactly once`);
  assert.equal((html.match(/<li class="route-stage">/g) ?? []).length, 6);
  assert.equal(html.split('Words you will meet').length - 1, STAGES.length);
  for (const stage of STAGES) assert.ok(stage.terms.length >= 4, `${stage.id}: name at least four words`);
});
