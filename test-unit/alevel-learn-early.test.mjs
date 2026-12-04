// "Learn this early" note: four A-level Year 2 topics that AS Further Maths uses in Year 1 (decision, 4 Dec 2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { TOPICS } from '../src/book/alevel/topics.mjs';
import { checkLearnEarlyFlags, renderLearnEarly } from '../scripts/book-lib.mjs';

const LEARN_EARLY_IDS = ['radians', 'series-arithmetic', 'trig-compound', 'vectors-3d'];

test('exactly the four agreed topics carry the learnEarly flag', () => {
  assert.deepEqual(TOPICS.filter((topic) => topic.learnEarly).map((topic) => topic.id).sort(), LEARN_EARLY_IDS);
});

test('each flagged topic is a Year 2 topic', () => {
  for (const topic of TOPICS.filter((entry) => entry.learnEarly)) assert.equal(topic.year, 2, topic.id);
});

test('the build check accepts true and a missing flag and rejects anything else', () => {
  const graphWith = (flag) => new Map([['x', { id: 'x', ...(flag === undefined ? {} : { learnEarly: flag }) }]]);
  assert.doesNotThrow(() => checkLearnEarlyFlags(graphWith(true)));
  assert.doesNotThrow(() => checkLearnEarlyFlags(graphWith(undefined)));
  for (const bad of ['yes', 1, false, null]) assert.throws(() => checkLearnEarlyFlags(graphWith(bad)), /learnEarly/, String(bad));
});

test('the note says the agreed words, links nowhere and names no other course', () => {
  const html = renderLearnEarly();
  assert.ok(html.includes('<b>Further Maths students: learn this early.</b> AS Further Maths uses this in Year 1, so study it before the rest of Year 2.'));
  assert.ok(!/<a\s/.test(html) && !/further-pure/i.test(html));
});

test('exactly those four built pages show the note, before the warm-up', { skip: !existsSync('public/courses/a-level/radians.html') }, () => {
  for (const topic of TOPICS.filter((entry) => entry.status === 'live')) {
    const html = readFileSync(`public/courses/a-level/${topic.id}.html`, 'utf8');
    const noteAt = html.indexOf('class="key learn-early"');
    assert.equal(noteAt !== -1, LEARN_EARLY_IDS.includes(topic.id), topic.id);
    if (noteAt !== -1) assert.ok(noteAt < html.indexOf('class="ckw"'), `${topic.id}: note is not before the warm-up`);
  }
});
