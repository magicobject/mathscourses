// The shared route renderer and checker (scripts/book-route.mjs), tested on a small made-up book so it cannot break when a
// real book's topics change. Each real book's own data is pinned by its own test (test-unit/<book>-stages.test.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkStages, renderRoute } from '../scripts/book-route.mjs';

const topic = (id, part, needs = [], status = 'live') => ({ id, title: id.toUpperCase(), part, needs, status });
const topics = [topic('a', 1), topic('b', 1, ['a']), topic('c', 2, ['b']), topic('d', 2, ['c'], 'planned')];
const glossaryById = new Map(['one', 'two', 'three', 'four', 'newton-raphson'].map((id) => [id, { term: id === 'newton-raphson' ? 'Newton-Raphson method' : `${id[0].toUpperCase()}${id.slice(1)} (alt)` }]));
const words = ['one', 'two', 'three', 'four'];
const outcome = 'Do the first thing, then do the second thing well.';
const stages = [
  { id: 's1', group: 1, title: 'First', outcome, topics: ['a', 'b'], terms: words },
  { id: 's2', group: 2, title: 'Second', outcome, topics: ['c', 'd'], terms: [...words.slice(0, 3), 'newton-raphson'] },
];
const groups = [
  { value: 1, id: 'g1', title: 'Part 1', lead: 'Lead one.' },
  { value: 2, id: 'g2', title: 'Part 2', lead: 'Lead two.' },
];
const book = { topics, glossaryById, groupField: 'part' };

test('sound stages have no problems', () => {
  assert.deepEqual(checkStages({ ...book, stages }), []);
});

test('the checker reports each kind of mistake', () => {
  const problemsWith = (changed) => checkStages({ ...book, stages: changed }).join(' | ');
  assert.match(problemsWith([stages[0], { ...stages[1], topics: ['c'] }]), /d is in no stage/);
  assert.match(problemsWith([{ ...stages[0], topics: ['a', 'b', 'c'] }, stages[1]]), /c is in two stages/);
  assert.match(problemsWith([{ ...stages[0], topics: ['a', 'zzz', 'b'] }, stages[1]]), /unknown topic "zzz"/);
  assert.match(problemsWith([{ ...stages[0], topics: ['b', 'a'] }, stages[1]]), /b is listed before a/);
  assert.match(problemsWith([{ ...stages[0], topics: ['a'] }, { ...stages[1], topics: ['b', 'c', 'd'] }]), /b is in a stage of another part/);
  assert.match(problemsWith([{ ...stages[0], topics: ['a', 'b', 'c'] }, { ...stages[1], topics: ['d'] }]), /c is in a stage of another part/);
  assert.match(problemsWith([{ ...stages[1], topics: ['c'] }, { ...stages[0], topics: ['a', 'b'] }, { id: 's3', group: 2, title: 'T', outcome, topics: ['d'], terms: words }]), /earlier group|needs .* later stage/);
  assert.match(problemsWith([{ ...stages[0], terms: ['one', 'two'] }, stages[1]]), /too few words/);
  assert.deepEqual(checkStages({ ...book, stages: [{ ...stages[0], terms: [] }, { ...stages[1], terms: [] }] }), [], 'a book with no glossary yet may show no words');
  assert.match(problemsWith([{ ...stages[0], terms: ['one', 'one', 'two', 'three'] }, stages[1]]), /repeats a word/);
  assert.match(problemsWith([{ ...stages[0], terms: ['one', 'two', 'three', 'nope'] }, stages[1]]), /"nope" is not a glossary term/);
  assert.match(problemsWith([{ ...stages[0], outcome: 'Short.' }, stages[1]]), /no real outcome/);
  assert.match(problemsWith([stages[0], { ...stages[1], id: 's1' }]), /share an id/);
});

test('a prerequisite from another course is not part of this route', () => {
  const withOutsideNeed = topics.map((entry) => (entry.id === 'a' ? { ...entry, needs: ['from-another-book'] } : entry));
  assert.deepEqual(checkStages({ ...book, topics: withOutsideNeed, stages }), []);
});

test('the route renders a heading per group, numbers the stages across groups, and links each live topic once', () => {
  const html = renderRoute(topics, glossaryById, stages, { groups, groupField: 'part' });
  assert.match(html, /<h3 id="g1">Part 1<\/h3>\n<p>Lead one\.<\/p>\n<ol class="route-stages" aria-labelledby="g1" start="1">/);
  assert.match(html, /<h3 id="g2">Part 2<\/h3>\n<p>Lead two\.<\/p>\n<ol class="route-stages" aria-labelledby="g2" start="2">/);
  assert.ok(html.includes('<span class="sr">Stage 2: </span>Second'));
  for (const id of ['a', 'b', 'c']) assert.equal(html.split(`<a href="${id}.html">`).length - 1, 1);
  assert.ok(html.includes('<li>D <span class="soon">coming soon</span></li>'));
  assert.ok(!html.includes('href="d.html"'), 'a planned topic is named, not linked');
});

test('words are lower-cased without a bracket, and a name keeps its capital', () => {
  const html = renderRoute(topics, glossaryById, stages, { groups, groupField: 'part' });
  assert.ok(html.includes('{term:one|one}'));
  assert.ok(html.includes('{term:newton-raphson|Newton-Raphson method}'));
});

test('a route with a problem fails the build loudly', () => {
  assert.throws(() => renderRoute(topics, glossaryById, [stages[0]], { groups, groupField: 'part' }), /route stages: .*c is in no stage/);
});

test('a stage with no words has no "Words you will meet" line, and the others keep theirs', () => {
  const html = renderRoute(topics, glossaryById, [{ ...stages[0], terms: [] }, stages[1]], { groups, groupField: 'part' });
  assert.equal(html.split('Words you will meet').length - 1, 1);
  assert.ok(html.includes('Second') && html.includes('First'), 'both stages still render');
});
