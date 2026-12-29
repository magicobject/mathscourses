import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plainText, slipMessages, slipSentences, helpMessages, helpSentences } from '../src/book/ks1/slip-messages.mjs';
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

test('clues and worked answers are found, without the words of their pictures', () => {
  const page = `<div class="q"><ol class="ladder"><li>Look at the frame.</li><li>Count the empty squares.</li></ol>
  <div class="solution"><svg><title>A frame of 8</title></svg><p>There are 8 counters. 2 squares are empty.</p><p>So 8 add 2 makes 10.</p></div></div>`;
  assert.deepEqual(helpMessages(page), ['Look at the frame.', 'Count the empty squares.', 'There are 8 counters. 2 squares are empty.', 'So 8 add 2 makes 10.']);
  assert.equal(helpSentences(page).length, 5);
});

test('every live mission\'s clues and worked answers can be read, and none is missed', async () => {
  for (const mission of (await loadMissions()).filter((each) => each.pageFile)) {
    const source = readFileSync(mission.pageFile, 'utf8');
    const messages = helpMessages(expandFigures(source, mission.id));
    const clues = [...source.matchAll(/<ol class="ladder"[^>]*>([\s\S]*?)<\/ol>/g)].flatMap((list) => [...list[1].matchAll(/<li[\s>]/g)]).length;
    const answers = source.split('class="solution"').length - 1;
    assert.equal(source.split('class="ladder"').length - 1, [...source.matchAll(/<ol class="ladder"[^>]*>/g)].length, `${mission.id}: a list of clues the reader does not see`);
    assert.ok(messages.length >= clues + answers, `${mission.id}: ${messages.length} found for ${clues} clues and ${answers} worked answers`);
  }
});

test('a clue or a reason with a power or a fraction stops the build: the voice says those by a rule', () => {
  assert.throws(() => helpMessages('<div class="solution"><p>2<sup>5</sup> is 32.</p></div>'), /write it in words/);
  assert.throws(() => helpMessages('<ol class="ladder"><li>Find <span class="frac"><span class="fn">1</span><span class="fd">2</span></span>.</li></ol>'), /write it in words/);
});
