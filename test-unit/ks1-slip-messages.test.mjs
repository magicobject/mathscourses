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
