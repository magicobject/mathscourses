// The end of a KS1 mission (src/book/ks1/ending.mjs): the way on to the next mission, with a taste of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextMission, teaser, renderEnding, addEnding, ENDING_WORDS, HAND_OVER } from '../src/book/ks1/ending.mjs';
import { loadMissions } from '../src/book/ks1/load.mjs';
import { buildGraph } from '../scripts/book-lib.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));
const mission = (id, status = 'live') => ({ id, status });

test('the next mission is the next one in the course order, and the last has none', () => {
  const ordered = [mission('y1-a'), mission('y1-b'), mission('y1-c')];
  assert.equal(nextMission(ordered, 'y1-a').id, 'y1-b');
  assert.equal(nextMission(ordered, 'y1-b').id, 'y1-c');
  assert.equal(nextMission(ordered, 'y1-c'), null);
  assert.throws(() => nextMission(ordered, 'y1-z'), /no mission/);
});

test('a mission that is not written yet is never offered', () => {
  const ordered = [mission('y1-a'), mission('y1-b', 'planned'), mission('y1-c')];
  assert.equal(nextMission(ordered, 'y1-a').id, 'y1-c');
});

test('the taste of a mission is its hook up to its last question: the picture stays, the tool and "Press Next" go', () => {
  const page = `<section class="ks1-step" data-step-label="Hook" data-contents="x">
  <h2>Pip has 5 apples</h2>
  <svg class="ks1-figure"><title>5 apples</title></svg>
  <p class="say">Pip has 5 apples.</p>
  <div class="manip" data-manip="counters"><p class="manip-fallback">Counters.</p></div>
  <p class="say" data-say="How many can be in each one?">How many can be in each?</p>
  <p class="say">Have a think.</p>
  <p class="say">Press Next to go on.</p>
</section>
<section class="ks1-step"><h2>Play</h2><p class="say">Is this one in?</p></section>`;
  const taste = teaser(page);
  assert.ok(taste.startsWith('<svg class="ks1-figure"><title>5 apples</title></svg>'), 'the picture the question is about');
  assert.ok(taste.includes('<p class="say">Pip has 5 apples.</p>'));
  assert.ok(taste.endsWith('<p class="say" data-say="How many can be in each one?">How many can be in each?</p>'), 'ends on the question');
  for (const gone of ['manip', 'Have a think', 'Press Next', '<h2>', 'Is this one in']) assert.ok(!taste.includes(gone), gone);
  assert.equal(teaser('<section class="ks1-step"><h2>Hi</h2><p class="say">Today you count.</p></section>'), '', 'a hook that asks nothing gives no taste');
});

test('a "Press Next" line before the question is left out', () => {
  const taste = teaser('<section class="ks1-step"><h2>Hi</h2><p class="say">Press Next when you are done.</p><p class="say">How many?</p></section>');
  assert.equal(taste, '<p class="say">How many?</p>');
});

test('the ending links to the next mission by name, and the last mission hands over to the first KS2 one', async () => {
  const ending = renderEnding({ id: 'y1-bonds-10', title: 'Bonds <to> 10' }, '<p class="say">Pip has 10.</p>');
  assert.ok(ending.includes('href="y1-bonds-10.html"'));
  assert.ok(ending.includes('Bonds &lt;to&gt; 10'));
  assert.ok(ending.includes('<p class="say">Pip has 10.</p>'));
  assert.match(ending, /class="ks1-medal"[^>]*aria-hidden="true"/, 'the medal is decoration: the words say it');
  const last = renderEnding(null, '');
  assert.ok(last.includes(`href="${HAND_OVER.href}"`));
  const { MISSION } = await import('../src/book/ks2/missions/y3-ready/mission.mjs');
  assert.equal(HAND_OVER.title, MISSION.title, 'the name is the KS2 mission\'s own');
  assert.ok(last.includes(ENDING_WORDS.lastOne));
  assert.ok(!last.includes('class="say"'));
});

test('the ending goes inside the last step', () => {
  const steps = '<section class="ks1-step">a</section>\n<section class="ks1-step">b</section>';
  assert.equal(addEnding(steps, '<div>end</div>'), '<section class="ks1-step">a</section>\n<section class="ks1-step">b<div>end</div>\n</section>');
  assert.throws(() => addEnding('<p>no steps</p>', 'x'), /at least one step/);
});

test('the words of the ending are in the word list, and claim nothing the page cannot know', () => {
  for (const [name, line] of Object.entries(ENDING_WORDS)) {
    if (name === 'backToAll') { assert.equal(line, 'All missions', 'the same words as the button at the top of a mission'); continue; }
    assert.deepEqual(lintLine(line, { year: 1, allowedWords }), [], line);
    assert.doesNotMatch(line, /\b(every|all)\b/i, `the page does not know what the child has finished: ${line}`);
  }
});

test('in the real course, following "next" from the first live mission reaches every live mission once', async () => {
  const missions = await loadMissions();
  const graph = buildGraph(missions);
  const ordered = [...missions].sort((a, b) => a.year - b.year || graph.get(a.id).layer - graph.get(b.id).layer || a.id.localeCompare(b.id));
  const live = ordered.filter((item) => item.status === 'live');
  const visited = [];
  for (let at = live[0]; at; at = nextMission(ordered, at.id)) {
    assert.ok(!visited.includes(at.id), `comes back to ${at.id}`);
    visited.push(at.id);
  }
  assert.deepEqual(visited, live.map((item) => item.id));
  // A mission never comes before one it needs.
  for (const item of live) for (const need of item.needs) assert.ok(visited.indexOf(need) < visited.indexOf(item.id), `${item.id} needs ${need}`);
});
