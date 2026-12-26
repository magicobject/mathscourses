import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moneyWords, moneyShapes, timeWords, handWords, clockShapes, gaugeWords, gaugeShapes } from '../public/js/ks1-draw.mjs';
import { stepped, startingReading, readingWords } from '../public/js/ks1-gauge.mjs';
import { coinChoices, added, totalOf, purseWords, MOST_COINS } from '../public/js/ks1-coins.mjs';
import { startingMinutes, stepChoices, moved, faceOf } from '../public/js/ks1-clock.mjs';
import { FLAT, SOLIDS, shapeRow, mirrorLine, sceneShapes } from '../public/js/ks1-shapes.mjs';
import { turned, startingDirection } from '../public/js/ks1-turn.mjs';
import { tallyWords, chartShapes } from '../public/js/ks1-charts.mjs';
import { expandFigures } from '../src/book/ks1/figures.mjs';

test('amounts are written as a child writes them', () => {
  assert.deepEqual([7, 99, 100, 120, 250].map(moneyWords), ['7p', '99p', '£1', '£1 and 20p', '£2 and 50p']);
});

test('the purse adds coins, totals them and stops when full', () => {
  assert.deepEqual(coinChoices('1p, 10p,£1,£9,3p'), ['1p', '10p', '£1']);
  let purse = added(added([], '10p'), '5p');
  assert.equal(totalOf(purse), 15);
  assert.equal(purseWords(purse), '2 coins. 15p in the purse.');
  assert.equal(purseWords([]), 'The purse is empty.');
  assert.deepEqual(added(purse, '3p'), purse);
  for (let i = 0; i < 20; i += 1) purse = added(purse, '1p');
  assert.equal(purse.length, MOST_COINS);
});

test('money pictures wrap into rows and refuse coins there are not', () => {
  assert.equal(moneyShapes(['1p']).height, 76);
  assert.ok(moneyShapes(Array(8).fill('2p')).height > 76);
  assert.throws(() => moneyShapes(['3p']));
});

test('times are said as a child says them', () => {
  assert.deepEqual([[3, 0], [3, 15], [3, 30], [3, 45], [12, 45], [3, 20], [3, 50]].map(([h, m]) => timeWords(h, m)),
    ['3 o’clock', 'quarter past 3', 'half past 3', 'quarter to 4', 'quarter to 1', '20 minutes past 3', '10 minutes to 4']);
});

test('the words for the hands never name the time', () => {
  assert.equal(handWords(3, 0), 'The short hand points at 3. The long hand points at 12.');
  assert.equal(handWords(3, 30), 'The short hand is half way between 3 and 4. The long hand points at 6.');
  assert.equal(handWords(12, 45), 'The short hand is nearly at 1. The long hand points at 9.');
  assert.throws(() => clockShapes(13, 0));
  assert.throws(() => clockShapes(3, 7));
});

test('the play clock goes round the twelve hours both ways', () => {
  assert.equal(startingMinutes('12:00'), 0);
  assert.equal(startingMinutes('nonsense'), 180);
  assert.deepEqual(stepChoices('60,7,5'), [60, 5]);
  assert.deepEqual(faceOf(moved(0, -5)), { hour: 11, minute: 55 });
  assert.deepEqual(faceOf(moved(715, 5)), { hour: 12, minute: 0 });
});

test('the page tokens draw pictures with a title and a description', () => {
  const html = expandFigures('{coins:10p,£1,£5} {clock:7:30}', 'm');
  assert.match(html, /<desc id="m-f1-desc">10p, £1, £5\.<\/desc>/);
  assert.match(html, /The short hand is half way between 7 and 8\./);
  assert.doesNotMatch(html, /\{/);
});

test('the measuring pictures say where the level is against the numbered marks', () => {
  assert.equal(gaugeWords('ruler', 7), 'A pencil on a ruler. It starts at 0 and ends 2 marks past 5.');
  assert.equal(gaugeWords('jug', 50), 'A jug. The water is 1 mark past 40. The marks go up in 10s.');
  assert.equal(gaugeWords('thermometer', 25), 'A thermometer. The red is 1 mark past 20. The marks go up in 5s.');
  assert.throws(() => gaugeShapes('jug', 15));
  assert.throws(() => gaugeShapes('ruler', 11));
  assert.equal(stepped('jug', 100, 1), 100);
  assert.equal(stepped('thermometer', 0, -1), 0);
  assert.equal(startingReading('jug', '15'), 0);
  assert.equal(readingWords('ruler', 1), '1 centimetre.');
  assert.match(expandFigures('{strips:Pip=10,Dot=6} {seesaw:apple,leaf,left}', 'm'), /The side with apple is lower\./);
});

test('shape pictures describe what can be counted and never name the shape', () => {
  for (const [name, { words }] of Object.entries(FLAT)) assert.ok(!words.includes(name), name);
  for (const [name, { words }] of Object.entries(SOLIDS)) assert.ok(!words.includes(name), name);
  assert.equal(shapeRow(['triangle', 'circle']).desc, 'A: 3 straight sides. B: 1 curved side and no corners.');
  assert.throws(() => shapeRow(['cube']));
  assert.throws(() => mirrorLine('square', 'up'));
  assert.equal(sceneShapes([['cat', 2, 2]]).desc, 'A board with 3 rows. Middle row, middle: cat.');
  assert.equal(turned('up', 1), 'right');
  assert.equal(turned('up', -1), 'left');
  assert.equal(turned('left', 2), 'right');
  assert.equal(startingDirection('north'), 'up');
  assert.doesNotMatch(expandFigures('{shapes:square} {solids:cone,sphere} {mirror:square:down} {scene:cat=1.3} {arrow:down}', 'm'), /\{/);
});

test('charts are drawn from their counts and describe what is drawn', () => {
  assert.equal(tallyWords(7), '1 bundle of 5 and 2 single lines');
  assert.equal(tallyWords(0), 'no lines');
  assert.equal(chartShapes('tally', [['cats', 7]]).body.match(/class="ks1-tally"/g).length, 7);
  assert.equal(chartShapes('blocks', [['red', 3]]).desc, 'A block diagram. red: 3 blocks.');
  assert.throws(() => chartShapes('pie', [['a', 1]]));
  assert.throws(() => chartShapes('table', [['a', 11]]));
  assert.doesNotMatch(expandFigures('{chart:pictogram:cats=2,dogs=4}', 'm'), /\{/);
});

test('a hidden count in equal rows gives the row size and never the total or the number of rows', () => {
  const html = expandFigures('{objects:counter:15:hide:groups:3}', 'm');
  assert.match(html, /<title id="m-f1-title">Some counters<\/title>/);
  assert.match(html, /<desc id="m-f1-desc">Some counters in equal rows\. Each row has 5\. Count them\.<\/desc>/);
  assert.doesNotMatch(html.match(/<title.*<\/desc>/)[0].replace(/ id="[^"]*"/g, ''), /15|3/);
});

test('pairs are drawn as a loop round each column, with a ring round the one left over', () => {
  const countOf = (html, pattern) => (html.match(pattern) ?? []).length;
  for (let count = 2; count <= 10; count += 1) {
    const html = expandFigures(`{objects:counter:${count}:pairs}`, 'm');
    assert.equal(countOf(html, /ks1-obj-counter/g), count);
    assert.equal(countOf(html, /class="ks1-pair-loop"/g), Math.floor(count / 2));
    assert.equal(countOf(html, /class="ks1-left-over"/g), count % 2);
  }
  assert.match(expandFigures('{objects:star:7:pairs}', 'm'), />7 stars, in 3 pairs\. 1 star is left over\.</);
  assert.match(expandFigures('{objects:apple:8:pairs}', 'm'), />8 apples, in 4 pairs\. No apple is left over\.</);
});

test('pairs refuse a count they cannot draw, and hide or groups', () => {
  for (const token of ['{objects:star:1:pairs}', '{objects:star:11:pairs}', '{objects:star:6:hide:pairs}', '{objects:star:6:groups:2:pairs}']) {
    assert.throws(() => expandFigures(token, 'm'), /objects: pairs/, token);
  }
});
