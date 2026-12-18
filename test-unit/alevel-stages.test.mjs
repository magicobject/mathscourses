// The route through the A-level course (src/book/alevel/stages.mjs, scripts/alevel-route.mjs): every topic is in exactly
// one stage of its own year, a topic's prerequisites are never in a later stage, every word is a glossary term, and the
// rendered section links every live topic once and every word to the glossary.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/book/alevel/topics.mjs';
import { GLOSSARY } from '../src/book/alevel/glossary.mjs';
import { STAGES } from '../src/book/alevel/stages.mjs';
import { renderRoute } from '../scripts/alevel-route.mjs';

const glossaryById = new Map(GLOSSARY.map((entry) => [entry.id, entry]));
const stageIndexByTopic = new Map();
STAGES.forEach((stage, stageIndex) => stage.topics.forEach((topicId) => {
  assert.ok(!stageIndexByTopic.has(topicId), `${topicId} is in two stages`);
  stageIndexByTopic.set(topicId, stageIndex);
}));

test('there are ten stages, four in Year 1 and six in Year 2, with unique ids', () => {
  assert.equal(STAGES.length, 10);
  assert.equal(STAGES.filter((stage) => stage.year === 1).length, 4);
  assert.equal(STAGES.filter((stage) => stage.year === 2).length, 6);
  assert.equal(new Set(STAGES.map((stage) => stage.id)).size, STAGES.length);
  assert.deepEqual(STAGES.map((stage) => stage.year), [...STAGES.map((stage) => stage.year)].sort());
});

test('every topic is in exactly one stage, and every stage topic exists', () => {
  assert.deepEqual([...stageIndexByTopic.keys()].sort(), TOPICS.map((topic) => topic.id).sort());
});

test("a stage's year is the year of each of its topics", () => {
  for (const topic of TOPICS) assert.equal(STAGES[stageIndexByTopic.get(topic.id)].year, topic.year, `${topic.id} is in a stage of the other year`);
});

test('a topic never needs one from a later stage, and within a stage needs come first', () => {
  for (const stage of STAGES) {
    stage.topics.forEach((topicId, position) => {
      const topic = TOPICS.find((candidate) => candidate.id === topicId);
      for (const needed of topic.needs) {
        const neededStage = stageIndexByTopic.get(needed);
        assert.ok(neededStage <= stageIndexByTopic.get(topicId), `${topicId} needs ${needed}, which is in a later stage`);
        if (neededStage === stageIndexByTopic.get(topicId)) assert.ok(stage.topics.indexOf(needed) < position, `${topicId} is listed before ${needed}`);
      }
    });
  }
});

test('every stage word is a glossary term, with no repeats in a stage, and every stage has an outcome and words', () => {
  const glossaryIds = new Set(GLOSSARY.map((entry) => entry.id));
  for (const stage of STAGES) {
    assert.ok(stage.outcome.length > 30, `${stage.id} has no outcome`);
    assert.ok(stage.terms.length >= 4, `${stage.id} shows too few words`);
    assert.equal(new Set(stage.terms).size, stage.terms.length, `${stage.id} repeats a word`);
    for (const termId of stage.terms) assert.ok(glossaryIds.has(termId), `${stage.id}: "${termId}" is not a glossary term`);
  }
});

test('the rendered route links every live topic once, numbers the stages 1 to 10, and writes words as glossary links', () => {
  const html = renderRoute(TOPICS, glossaryById);
  for (const topic of TOPICS.filter((candidate) => candidate.status === 'live')) {
    assert.equal(html.split(`<a href="${topic.id}.html">`).length - 1, 1, `${topic.id} is not linked exactly once`);
  }
  assert.equal((html.match(/<li class="route-stage">/g) ?? []).length, 10);
  for (let number = 1; number <= 10; number += 1) assert.ok(html.includes(`<span class="sr">Stage ${number}: </span>`), `stage ${number} missing`);
  assert.ok(html.includes('{term:gradient|gradient}') && html.includes('{term:newton-raphson|Newton-Raphson method}') && html.includes('{term:arcsin|inverse sine}'), 'words are lower-cased without brackets, names keep their capital');
  assert.equal((html.match(/\{term:/g) ?? []).length, STAGES.reduce((count, stage) => count + stage.terms.length, 0));
});

test('a planned topic is named but not linked', () => {
  const html = renderRoute(TOPICS.map((topic) => (topic.id === 'quadratics' ? { ...topic, status: 'planned' } : topic)), glossaryById);
  assert.ok(!html.includes('href="quadratics.html"'));
  assert.ok(html.includes('Quadratics <span class="soon">coming soon</span>'));
});

test('an unknown topic in a stage fails loudly', () => {
  assert.throws(() => renderRoute(TOPICS, glossaryById, [{ id: 'x', year: 1, title: 'X', outcome: 'y', topics: ['nope'], terms: [] }]), /unknown topic/);
});

test('an unknown glossary word fails loudly', () => {
  assert.throws(() => renderRoute(TOPICS, glossaryById, [{ id: 'x', year: 1, title: 'X', outcome: 'y', topics: ['quadratics'], terms: ['no-such-word'] }]), /not a glossary term/);
});
