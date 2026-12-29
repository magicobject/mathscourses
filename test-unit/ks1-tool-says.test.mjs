// What a KS1 tool says aloud after the child moves it (public/js/ks1-tool-says.mjs): short, listable, and every one recorded.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { numberSaying, partsSaying, moneySaying, readingSaying, timeSaying, pointsSaying, toolSayingGroups, allToolSayings, MOST_NUMBER, MOST_WHOLE, MOST_POUNDS } from '../public/js/ks1-tool-says.mjs';
import { splitSentences, toSpoken } from '../public/js/book-speech.mjs';
import { hashText } from '../public/js/book-audio.mjs';
import { MAX_COUNTERS } from '../public/js/ks1-counters.mjs';
import { MAX_WHOLE } from '../public/js/ks1-part-whole.mjs';
import { MAX_MAX as BALANCE_MOST } from '../public/js/ks1-balance.mjs';
import { MAX_MAX as ARRAY_MOST } from '../public/js/ks1-array.mjs';
import { DEFAULT_MAX as PLACE_VALUE_MOST } from '../public/js/ks1-place-value.mjs';
import { DEFAULT_MAX as TRACK_MOST } from '../public/js/ks1-number-track.mjs';
import { MOST_COINS, coinChoices, totalOf } from '../public/js/ks1-coins.mjs';
import { COINS, GAUGES, timeWords } from '../public/js/ks1-draw.mjs';
import { readingWords } from '../public/js/ks1-gauge.mjs';
import { safeRange } from '../public/js/ks1-number-line.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const spoken = (text) => splitSentences(toSpoken(text)).map((sentence) => sentence.text);

test('a number is said on its own, in words, and a number no tool shows says nothing', () => {
  assert.deepEqual(numberSaying(7), ['7.']);
  assert.deepEqual(spoken(numberSaying(7)[0]), ['seven.']);
  assert.deepEqual(spoken(numberSaying(0)[0]), ['zero.']);
  assert.deepEqual(spoken(numberSaying(100)[0]), ['one hundred.']);
  for (const bad of [-1, 101, 2.5, Number.NaN, undefined, '7']) assert.deepEqual(numberSaying(bad), []);
});

test('the two parts of a whole are said as "6 and 4", for every whole up to 20', () => {
  assert.deepEqual(partsSaying(6, 4), ['6 and 4.']);
  assert.deepEqual(spoken('6 and 4.'), ['six and four.']);
  assert.deepEqual(partsSaying(0, 20), ['0 and 20.']);
  assert.deepEqual(partsSaying(20, 1), []);
  assert.deepEqual(partsSaying(0, 0), []);
  assert.deepEqual(partsSaying(-1, 5), []);
});

test('the purse says pence, pounds, or the pounds then the pence, and says when it is empty', () => {
  assert.deepEqual(moneySaying(0), ['The purse is empty.']);
  assert.deepEqual(moneySaying(37), ['37p.']);
  assert.deepEqual(moneySaying(200), ['£2.']);
  assert.deepEqual(moneySaying(120), ['£1.', '20p.']);
  assert.deepEqual(moneySaying(120).flatMap(spoken), ['one pound.', 'twenty pence.']);
  assert.deepEqual(spoken('1p.'), ['one penny.']);
  assert.deepEqual(moneySaying(MOST_POUNDS * 100 + 1), []);
});

test('a measuring tool says its reading as its own line does', () => {
  for (const kind of Object.keys(GAUGES)) for (let value = 0; value <= GAUGES[kind].max; value += GAUGES[kind].mark) assert.deepEqual(readingSaying(kind, value), [readingWords(kind, value)]);
  assert.deepEqual(readingSaying('ruler', 1), ['1 centimetre.']);
  assert.deepEqual(readingSaying('jug', 35), []);
  assert.deepEqual(readingSaying('kettle', 10), []);
});

test('the clock says the time, and the arrow says which way it points', () => {
  assert.deepEqual(timeSaying(3, 30), ['Half past 3.']);
  assert.deepEqual(timeSaying(3, 0), [`${timeWords(3, 0)}.`]);
  assert.deepEqual(spoken(timeSaying(3, 0)[0]), ["three o'clock."]);
  assert.deepEqual(timeSaying(12, 45), ['Quarter to 1.']);
  assert.deepEqual(timeSaying(3, 7), []);
  assert.deepEqual(timeSaying(13, 0), []);
  assert.deepEqual(pointsSaying('up'), ['It points up.']);
  assert.deepEqual(pointsSaying('north'), []);
});

test('every saying is one short sentence when it is spoken, and none has a numeral left in it', () => {
  const sayings = allToolSayings();
  assert.equal(new Set(sayings).size, sayings.length);
  for (const saying of sayings) {
    const sentences = spoken(saying);
    assert.equal(sentences.length, 1, saying);
    assert.doesNotMatch(sentences[0], /\d/, saying);
    assert.ok(sentences[0].split(/\s+/).length <= 5, `${saying} is short`);
  }
});

test('the list covers the biggest number each tool can show', () => {
  // Counters, a side of the balance and a part are at most 20; the track, the tens and ones and the array reach 100.
  for (const most of [MAX_COUNTERS, BALANCE_MOST, MAX_WHOLE, TRACK_MOST, PLACE_VALUE_MOST, ARRAY_MOST * ARRAY_MOST, 10]) assert.ok(most <= MOST_NUMBER, String(most));
  assert.equal(MAX_WHOLE, MOST_WHOLE);
  assert.ok(MOST_COINS * Math.max(...Object.values(COINS).map((coin) => coin.pence)) <= MOST_POUNDS * 100);
  const listed = new Set(allToolSayings());
  for (let n = 0; n <= MOST_NUMBER; n += 1) assert.ok(listed.has(`${n}.`));
  for (let whole = 1; whole <= MOST_WHOLE; whole += 1) for (let first = 0; first <= whole; first += 1) assert.ok(listed.has(partsSaying(first, whole - first)[0]));
  for (let pence = 0; pence <= MOST_POUNDS * 100; pence += 1) for (const saying of moneySaying(pence)) assert.ok(listed.has(saying), saying);
  for (let hour = 1; hour <= 12; hour += 1) for (let minute = 0; minute < 60; minute += 5) assert.ok(listed.has(timeSaying(hour, minute)[0]));
});

test('no number line of a live mission goes past the biggest number that is recorded, and every purse coin is known', () => {
  const missions = join(root, 'src/book/ks1/missions');
  let lines = 0;
  for (const id of readdirSync(missions)) {
    const file = join(missions, id, 'page.html');
    if (!existsSync(file)) continue;
    for (const [tag] of readFileSync(file, 'utf8').matchAll(/<[a-z]+ [^>]*data-manip="(?:number-line|coins)"[^>]*>/g)) {
      const read = (name) => new RegExp(` data-${name}="([^"]*)"`).exec(tag)?.[1];
      if (tag.includes('"coins"')) { assert.ok(totalOf(coinChoices(read('coins'))) > 0, `${id}: ${tag}`); continue; }
      const range = safeRange(Number(read('min') ?? 0), Number(read('max') ?? 20));
      assert.ok(range.max <= MOST_NUMBER, `${id}: a number line to ${range.max} would say numbers with no recording`);
      lines += 1;
    }
  }
  assert.ok(lines > 0);
});

test('every saying has its recording', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'public/audio/book/manifest.json'), 'utf8'));
  const missing = allToolSayings().filter((saying) => !manifest[hashText(spoken(saying)[0])]);
  assert.deepEqual(missing, [], 'record them: npm run book:audio -- todo --books=ks1');
  assert.equal(toolSayingGroups().flatMap((group) => group.lines).length, allToolSayings().length);
});
