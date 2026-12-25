// The end of a KS1 mission (src/book/ks1/ending.mjs): the way on to the next mission, with a taste of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextMission, teaserLines, renderEnding, addEnding, ENDING_WORDS } from '../src/book/ks1/ending.mjs';
import { loadMissions } from '../src/book/ks1/load.mjs';
import { buildGraph } from '../scripts/book-lib.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));
const mission = (id, needs = [], status = 'live') => ({ id, needs, status });

test('the next mission is one that builds on this one, before the next in order', () => {
  const ordered = [mission('y1-a'), mission('y1-b'), mission('y1-c', ['y1-a']), mission('y1-d', ['y1-c'])];
  assert.equal(nextMission(ordered, 'y1-a').id, 'y1-c');
  assert.equal(nextMission(ordered, 'y1-b').id, 'y1-c', 'nothing builds on it: the next in order');
  assert.equal(nextMission(ordered, 'y1-c').id, 'y1-d');
  assert.equal(nextMission(ordered, 'y1-d'), null, 'the last mission has no next');
  assert.throws(() => nextMission(ordered, 'y1-z'), /no mission/);
});

test('a mission that is not written yet is never offered', () => {
  const ordered = [mission('y1-a'), mission('y1-b', ['y1-a'], 'planned'), mission('y1-c')];
  assert.equal(nextMission(ordered, 'y1-a').id, 'y1-c');
});

test('the taste of a mission is its hook up to its last question, without "Press Next"', () => {
  const page = `<section class="ks1-step" data-step-label="Hook" data-contents="x">
  <h2>Pip has 5 apples</h2>
  <p class="say">Pip has 5 apples.</p>
  <svg><title>5 apples</title></svg>
  <p class="say" data-say="How many can be in each one?">How many can be in each?</p>
  <p class="say">Have a think.</p>
  <p class="say">Press Next to go on.</p>
</section>
<section class="ks1-step"><h2>Play</h2><p class="say">Is this one in?</p></section>`;
  assert.deepEqual(teaserLines(page), ['<p class="say">Pip has 5 apples.</p>', '<p class="say" data-say="How many can be in each one?">How many can be in each?</p>']);
  assert.deepEqual(teaserLines('<section class="ks1-step"><h2>Hi</h2><p class="say">Today you count.</p></section>'), [], 'a hook that asks nothing gives no taste');
});

test('the ending links to the next mission by name, and the last mission goes back to the list', () => {
  const ending = renderEnding({ id: 'y1-bonds-10', title: 'Bonds <to> 10' }, ['<p class="say">Pip has 10.</p>']);
  assert.ok(ending.includes('href="y1-bonds-10.html"'));
  assert.ok(ending.includes('Bonds &lt;to&gt; 10'));
  assert.ok(ending.includes('<p class="say">Pip has 10.</p>'));
  assert.match(ending, /class="ks1-medal"[^>]*aria-hidden="true"/, 'the medal is decoration: the words say it');
  const last = renderEnding(null, []);
  assert.ok(last.includes('href="index.html"'));
  assert.ok(!last.includes('class="say"'));
});

test('the ending goes inside the last step', () => {
  const steps = '<section class="ks1-step">a</section>\n<section class="ks1-step">b</section>';
  assert.equal(addEnding(steps, '<div>end</div>'), '<section class="ks1-step">a</section>\n<section class="ks1-step">b<div>end</div>\n</section>');
  assert.throws(() => addEnding('<p>no steps</p>', 'x'), /at least one step/);
});

test('the words of the ending are in the word list', () => {
  for (const [name, line] of Object.entries(ENDING_WORDS)) {
    if (name === 'backToAll') { assert.equal(line, 'All missions', 'the same words as the button at the top of a mission'); continue; }
    assert.deepEqual(lintLine(line, { year: 1, allowedWords }), [], line);
  }
});

test('in the real course every live mission but one leads to another live mission, and no path goes round in a circle', async () => {
  const missions = await loadMissions();
  const graph = buildGraph(missions);
  const ordered = [...missions].sort((a, b) => a.year - b.year || graph.get(a.id).layer - graph.get(b.id).layer || a.id.localeCompare(b.id));
  const live = ordered.filter((item) => item.status === 'live');
  const ends = live.filter((item) => nextMission(ordered, item.id) === null);
  assert.equal(ends.length, 1, 'only the last live mission ends the course');
  for (const start of live) {
    const seen = new Set([start.id]);
    for (let at = nextMission(ordered, start.id); at; at = nextMission(ordered, at.id)) {
      assert.equal(at.status, 'live');
      assert.ok(!seen.has(at.id), `${start.id} comes back to ${at.id}`);
      seen.add(at.id);
    }
  }
});
