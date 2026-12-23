// The "Why learn this?" box on a course topic page: one list (src/site/connections.mjs), one generator.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONNECTIONS } from '../src/site/connections.mjs';
import { addConnectionBox, addTopicLink, checkConnections, renderConnection, CONNECTION_CLASS } from '../scripts/build-course-connections.mjs';
import { loadStarters } from '../src/starters/load.mjs';

const starters = new Map((await loadStarters()).map((starter) => [starter.slug, starter]));
const sample = CONNECTIONS[0];

test('the pilot has ten topics across KS3, GCSE and A level, each once', () => {
  assert.equal(CONNECTIONS.length, 10);
  assert.equal(new Set(CONNECTIONS.map((c) => `${c.course}/${c.topic}`)).size, 10);
  assert.deepEqual([...new Set(CONNECTIONS.map((c) => c.course))].sort(), ['a-level', 'gcse', 'ks3']);
});

test('every entry is complete and names a real story', () => {
  checkConnections(CONNECTIONS, starters);
});

test('the list covers many different interests, electronics among them', () => {
  const interests = CONNECTIONS.flatMap((c) => [c.interest, ...c.also.map((a) => a.interest)]).map((i) => i.toLowerCase());
  assert.ok(interests.includes('electronics'));
  assert.ok(new Set(interests).size >= 20, `only ${new Set(interests).size} interests`);
});

test('the box says what the reader likes, what they can become, and hides the answer in a fold', () => {
  const html = renderConnection(sample, starters);
  assert.match(html, new RegExp(`Like ${sample.interest}\\?`));
  assert.ok(html.includes(sample.becomes));
  assert.ok(html.indexOf(sample.answer) > html.indexOf('<summary>Check your guess</summary>'));
  assert.ok(html.includes(`href="../../starters/${starters.get(sample.story).number}.html"`));
  assert.match(html, /<aside [^>]*data-print=""/, 'the box is for the screen: it stays out of the printed book');
  assert.doesNotMatch(html, /class="q"|qtext|data-q/, 'a hook must never be counted or recorded as a course question');
});

test('the story page links on to the topic, once', () => {
  const page = '<article><section class="st-panel st-story"></section></article>';
  const once = addTopicLink(page, sample, 'A topic');
  assert.ok(once.includes(`href="../courses/${sample.course}/${sample.topic}.html">Learn the maths: A topic</a>`));
  assert.equal(addTopicLink(once, sample, 'A topic'), once);
});

test('the box goes before the roadmap, once, and a page with no roadmap fails', () => {
  const page = '<main><nav class="roadmap" aria-labelledby="roadmap-title"></nav></main>';
  const once = addConnectionBox(page, sample, starters);
  assert.ok(once.indexOf(CONNECTION_CLASS) < once.indexOf('class="roadmap"'));
  assert.equal(addConnectionBox(once, sample, starters), once);
  assert.throws(() => addConnectionBox('<main></main>', sample, starters), /roadmap/);
});

test('an unknown story or a missing field fails the build', () => {
  assert.throws(() => checkConnections([{ ...sample, story: 'no-such-story' }], starters), /no-such-story/);
  assert.throws(() => checkConnections([{ ...sample, question: ' ' }], starters), /question/);
  assert.throws(() => checkConnections([sample, sample], starters), /twice/);
});
