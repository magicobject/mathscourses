import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plainText, slipMessages, slipSentences } from '../src/book/ks1/slip-messages.mjs';
import { loadMissions } from '../src/book/ks1/load.mjs';
import { expandFigures } from '../src/book/ks1/figures.mjs';
import { readFileSync } from 'node:fs';

const PAGE = `<div class="q" data-answers="2">
  <p class="qtext">How many more make 10?</p>
  <ul class="wrong"><li data-if="8">That is how many there are. Count the empty ones.</li><li data-if="3">Count again.</li></ul>
</div>
<div class="q" data-type="mc"><ul><li data-why="That is a take away. 7 &minus; 4 = 3.">11</li><li data-correct>3</li></ul></div>`;

test('finds the messages of both kinds, in page order, as the browser shows them', () => {
  assert.deepEqual(slipMessages(PAGE), [
    'That is how many there are. Count the empty ones.',
    'Count again.',
    'That is a take away. 7 \u2212 4 = 3.',
  ]);
});

test('a page with no messages has none', () => {
  assert.deepEqual(slipMessages('<section class="ks1-step"><p class="say">Look.</p></section>'), []);
});

test('tags go and entities become their characters', () => {
  assert.equal(plainText('That means <b>o&rsquo;clock</b>.'), 'That means o\u2019clock.');
});

test('an unknown entity or a build token left in stops the build', () => {
  assert.throws(() => plainText('Half is &frac12;.'), /unknown entity/);
  assert.throws(() => plainText('It is {frac:1/2}.'), /build token/);
});

test('sentences are listed once each', () => {
  const sentences = slipSentences(`${PAGE}<ul class="wrong"><li data-if="1">Count again.</li></ul>`);
  assert.equal(sentences.filter((sentence) => sentence.startsWith('Count again')).length, 1);
  assert.equal(sentences.length, 5);
});

test('every live mission\'s messages can be read: no unknown entity, no token left in', async () => {
  const live = (await loadMissions()).filter((mission) => mission.pageFile);
  assert.ok(live.length > 30);
  let total = 0;
  for (const mission of live) total += slipSentences(expandFigures(readFileSync(mission.pageFile, 'utf8'), mission.id)).length;
  assert.ok(total > 200, `only ${total} sentences found`);
});

test('no live mission writes a message in a form the reader misses', async () => {
  // Counted a looser way: every list of messages and every data-why, however its tag is written. A message the reader
  // missed would have no recording, and nothing else would notice.
  for (const mission of (await loadMissions()).filter((each) => each.pageFile)) {
    const page = readFileSync(mission.pageFile, 'utf8');
    const lists = page.split('class="wrong"').length - 1 + (page.split("class='wrong'").length - 1);
    const listItems = [...page.matchAll(/<ul class="wrong"[^>]*>([\s\S]*?)<\/ul>/g)].flatMap((list) => [...list[1].matchAll(/<li[\s>]/g)]).length;
    const whys = page.split('data-why=').length - 1;
    assert.equal([...page.matchAll(/<ul class="wrong"[^>]*>/g)].length, lists, `${mission.id}: a list of messages the reader does not see`);
    assert.equal(slipMessages(expandFigures(page, mission.id)).length, listItems + whys, `${mission.id}: a message the reader does not see`);
  }
});
