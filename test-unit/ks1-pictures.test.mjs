import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
    assert.throws(() => expandFigures(token, 'm'), /^Error: objects: /, token);
  }
});

// The picture kinds added for the diagrams review (docs/diagrams-review/ks1.md). `drawn` is one token as a page gets it.
const drawn = (token) => expandFigures(token, 'm');
const descOf = (token) => /<desc[^>]*>([^<]*)<\/desc>/.exec(drawn(token))[1];
const countIn = (token, cls) => (drawn(token).match(new RegExp(`class="${cls}"`, 'g')) ?? []).length;

test('a two-part picture draws each part its own way and does not say the total', () => {
  assert.equal(countIn('{objects:counter:7:split:3}', 'ks1-obj ks1-obj-counter'), 3);
  assert.equal(countIn('{objects:counter:7:split:3}', 'ks1-obj ks1-obj-hollow'), 4);
  assert.equal(descOf('{objects:counter:7:split:3}'), '3 counters. Then 4 more, drawn another way.');
  assert.equal(countIn('{objects:star:5:split:1}', 'ks1-obj-ring'), 4);
  for (const bad of ['{objects:star:5:split:5}', '{objects:star:5:split:1:away:1}', '{objects:star:5:hide:away:1}']) assert.throws(() => drawn(bad), bad);
});

test('ten frames hold up to 20, in two parts, and the first part can be crossed out', () => {
  assert.equal(countIn('{ten-frame:20}', 'ks1-tf-cell'), 20);
  assert.equal(countIn('{ten-frame:20}', 'ks1-tf-counter'), 20);
  assert.equal(countIn('{ten-frame:15:split:8}', 'ks1-tf-counter'), 8);
  assert.equal(countIn('{ten-frame:15:split:8}', 'ks1-obj ks1-obj-hollow'), 7);
  assert.equal(countIn('{ten-frame:10:split:6:away}', 'ks1-cross'), 6);
  assert.match(descOf('{ten-frame:10:split:6:away}'), /The first 6 are crossed out\.$/);
  assert.throws(() => drawn('{ten-frame:21}'));
});

test('a take-away picture crosses out what is taken and leaves the rest', () => {
  assert.equal(countIn('{objects:counter:9:away:4}', 'ks1-obj ks1-obj-counter'), 9);
  assert.equal(countIn('{objects:counter:9:away:4}', 'ks1-cross'), 4);
  assert.equal(descOf('{objects:counter:9:away:4}'), '9 counters, in rows of five. 4 are crossed out.');
  assert.throws(() => drawn('{objects:counter:3:away:4}'));
});

test('a number line works out where each jump lands', () => {
  assert.equal(descOf('{line:36-64:start=64:jumps=-20,-4,-4}'), 'A number line from 36 to 64. A dot is on 64. A jump of 20 back, to 44. A jump of 4 back, to 40. A jump of 4 back, to 36.');
  assert.equal(descOf('{line:0-10:start=0:jumps=+2,+2,+2,+2,+2}'), 'A number line from 0 to 10. A dot is on 0. 5 jumps of 2 on, to 2, 4, 6, 8, 10.');
  assert.equal(countIn('{line:0-10:start=0:jumps=+2,+2,+2,+2,+2}', 'ks1-jump'), 5);
  // Too many marks to number them all: only the numbers the jumps use are written.
  assert.deepEqual([...drawn('{line:36-64:start=64:jumps=-20,-4,-4}').matchAll(/class="ks1-pic-number"[^>]*>(\d+)</g)].map((found) => Number(found[1])), [36, 40, 44, 64]);
  for (const bad of ['{line:0-10:start=9:jumps=+2}', '{line:0-10:start=5:jumps=+2,-2}', '{line:0-10:start=5:jumps=0}', '{line:0-50:start=20:jumps=+1}', '{line:10-5:start=6:jumps=+1}', '{line:0-10}']) assert.throws(() => drawn(bad), bad);
});

test('tens and ones are drawn as many as the numbers say', () => {
  assert.equal(countIn('{tens-ones:4:7}', 'ks1-ten'), 4);
  assert.equal(countIn('{tens-ones:4:7}', 'ks1-one'), 7);
  assert.equal(countIn('{tens-ones:3:7:add:0:5:ring}', 'ks1-one ks1-one-added'), 5);
  assert.equal(countIn('{tens-ones:3:7:add:0:5:ring}', 'ks1-ring-ten'), 1);
  assert.equal(countIn('{tens-ones:2:6:plus:1:7}', 'ks1-ten'), 3);
  assert.equal(countIn('{tens-ones:5:8:away:2:0}', 'ks1-cross'), 2);
  assert.equal(descOf('{tens-ones:3:14:ring}'), '3 tens and 14 ones. A ring goes round 10 of the ones.');
  assert.equal(descOf('{tens-ones:2:3:add:0:4}'), '2 tens and 3 ones. Put with them, 4 ones more.');
  assert.equal(descOf('{tens-ones:5:8:away:0:1}'), '5 tens and 8 ones. 1 one is crossed out.');
  for (const bad of ['{tens-ones:0:0}', '{tens-ones:3:9:ring}', '{tens-ones:3:4:away:4:0}', '{tens-ones:9:0:add:1:0}', '{tens-ones:3}']) assert.throws(() => drawn(bad), bad);
});

test('a bar is as long as its two parts, and an unknown is a question mark', () => {
  assert.match(descOf('{bar:7:3,4}'), /3 and 4\.$/);
  assert.match(descOf('{bar:35:12,?}'), /12 and a question mark\.$/);
  for (const bad of ['{bar:7:3,5}', '{bar:?:?,3}', '{bar:7:7,0}', '{bar:7:3}']) assert.throws(() => drawn(bad), bad);
});

test('halves are counted under each half, and a number square rings one column', () => {
  assert.equal(countIn('{halves:3}', 'ks1-part ks1-part-shaded'), 3);
  assert.match(descOf('{halves:3}'), /one half, 1, 1 and a half, 2, 2 and a half, 3\.$/);
  assert.throws(() => drawn('{halves:0}'));
  assert.equal(countIn('{number-square:100:column=10}', 'ks1-square-number'), 100);
  assert.equal(countIn('{number-square:100:column=10}', 'ks1-square-cell ks1-square-picked'), 10);
  for (const bad of ['{number-square:95:column=1}', '{number-square:100:column=11}']) assert.throws(() => drawn(bad), bad);
});

test('a pattern row keeps its order and never says what comes next', () => {
  assert.equal(descOf('{pattern:apple,star,apple:next}'), 'A row in order: apple, star, apple, then an empty box.');
  assert.equal(descOf('{pattern:circle,square:numbered}'), 'A row in order: 1 is circle, 2 is square.');
  assert.equal(countIn('{pattern:apple,star,apple:next}', 'ks1-empty-box'), 1);
  for (const bad of ['{pattern:apple}', '{pattern:apple,moon}', '{pattern:star,star:last}', '{pattern:star,star,star,star,star,star:next}']) assert.throws(() => drawn(bad), bad);
});

test('a turn ends where the turning says', () => {
  assert.equal(descOf('{turn:up:quarter:right}'), 'An arrow pointed up. It made a quarter turn to the right. Now it points right.');
  assert.match(descOf('{turn:up:quarter:anticlockwise}'), /anticlockwise\. Now it points left\.$/);
  assert.match(descOf('{turn:right:half:clockwise}'), /points left\.$/);
  assert.match(descOf('{turn:up:three-quarter:right}'), /points left\.$/);
  assert.match(descOf('{turn:down:whole:right}'), /points down\.$/);
  assert.equal(countIn('{turn:up:whole:right}', 'ks1-turn-start'), 0);
  assert.equal(countIn('{turn:up:quarter:clockwise:corner}', 'ks1-corner-mark'), 1);
  for (const bad of ['{turn:north:half:right}', '{turn:up:half:right:corner}', '{turn:up:some:right}']) assert.throws(() => drawn(bad), bad);
});

test('a see-through solid shows its hidden edges and does not say its name or how many in all', () => {
  assert.match(drawn('{wire:cube}'), /class="ks1-hidden-edge"/);
  for (const token of ['{wire:cube}', '{wire:pyramid}']) assert.doesNotMatch(drawn(token), /cube|pyramid|\b(8|12|6)\b (corner|edge|face)/i, token);
  assert.match(drawn('{wire:cube:edge}'), />edge<\/text>/);
  for (const face of ['top', 'bottom', 'front', 'back', 'left', 'right']) for (const token of ['{wire:cube:names}', '{net:cube}']) assert.match(drawn(token), new RegExp(`>${face}</text>`), `${token} ${face}`);
  assert.equal(countIn('{net:cube}', 'ks1-shape') + countIn('{net:cube}', 'ks1-shape ks1-shape-top'), 6);
  for (const bad of ['{wire:cone}', '{wire:cube:side}', '{wire:pyramid:face}', '{net:pyramid}']) assert.throws(() => drawn(bad), bad);
});

test('the minutes round a clock are the fives, and a shaded clock still never names the time', () => {
  const minutesOf = (token) => [...drawn(token).matchAll(/ks1-minute"[^>]*>(\d+)</g)].map((found) => Number(found[1]));
  assert.deepEqual(minutesOf('{minutes:30}'), [5, 10, 15, 20, 25, 30]);
  assert.deepEqual(minutesOf('{minutes:past-to}'), [5, 10, 15, 20, 25, 5, 10, 15, 20, 25]);
  assert.match(descOf('{minutes:past-to}'), /25 by 5\. The left half says to\. Its minutes are 5 by 11, 10 by 10, 15 by 9, 20 by 8, 25 by 7\.$/);
  assert.equal(descOf('{clock:2:15:gone}'), 'The short hand is a little after 2. The long hand points at 3. The part from 12 round to 3 is shaded.');
  assert.equal(descOf('{clock:2:45:togo}'), 'The short hand is nearly at 3. The long hand points at 9. The part from 9 round to 12 is shaded.');
  for (const bad of ['{minutes:7}', '{minutes:65}', '{clock:2:00:gone}']) assert.throws(() => drawn(bad), bad);
});

test('the week lists 7 days, marks some with a word, and does not count the days between', () => {
  assert.equal(countIn('{week:Monday=today,Saturday=party}', 'ks1-week-day ks1-week-marked'), 2);
  assert.equal(countIn('{week:Monday=today,Saturday=party}', 'ks1-week-day'), 5);
  assert.doesNotMatch(descOf('{week:Monday=today,Saturday=party}'), /\d/);
  assert.equal(countIn('{week:Monday=yesterday,Tuesday=today,Wednesday=tomorrow:hops}', 'ks1-week-hop'), 2);
  assert.match(descOf('{week:Monday=yesterday,Tuesday=today,Wednesday=tomorrow:hops}'), /An arrow goes from Tuesday to Monday and to Wednesday\.$/);
  for (const bad of ['{week:Mon=today}', '{week:Monday}', '{week:Monday=party:hops}', '{week:Monday=today:hops}', '{week:Monday=today,Monday=party}']) assert.throws(() => drawn(bad), bad);
});

test('a fold says the halves match only when they do', () => {
  const matching = ['triangle:down', 'square:down', 'square:across', 'square:slant', 'rectangle:down', 'rectangle:across', 'pentagon:down', 'hexagon:down', 'hexagon:across'];
  const notMatching = ['triangle:across', 'triangle:slant', 'rectangle:slant', 'pentagon:across'];
  for (const fold of matching) assert.match(descOf(`{fold:${fold}}`), /edge on edge\.$/, fold);
  for (const fold of notMatching) assert.match(descOf(`{fold:${fold}}`), /do not meet\.$/, fold);
  for (const bad of ['{fold:circle:down}', '{fold:moon:down}', '{fold:square:up}']) assert.throws(() => drawn(bad), bad);
});

test('equal rows can hold up to 10, and some rows can have a ring', () => {
  assert.equal(descOf('{objects:counter:14:groups:2}'), '14 counters, in 2 equal rows of 7.');
  assert.match(drawn('{objects:counter:14:groups:2}'), /viewBox="0 0 404 124"/);
  assert.equal(countIn('{objects:counter:16:groups:4:ring:3}', 'ks1-pair-loop'), 3);
  assert.equal(descOf('{objects:counter:16:groups:4:ring:3}'), '16 counters, in 4 equal rows of 4. 3 of the rows have a ring round them.');
  for (const bad of ['{objects:counter:12:groups:1}', '{objects:counter:16:groups:4:ring:5}', '{objects:counter:16:hide:groups:4:ring:3}']) assert.throws(() => drawn(bad), bad);
});

test('green apples have a ring each, so colour is not the only difference', () => {
  assert.equal(countIn('{objects:greenapple:3}', 'ks1-obj ks1-obj-greenapple'), 3);
  assert.equal(countIn('{objects:greenapple:3}', 'ks1-obj-ring'), 3);
  assert.match(descOf('{objects:greenapple:3}'), /^3 green apples/);
});

test('3 ten frames are drawn full', () => {
  assert.equal(countIn('{ten-frame:30}', 'ks1-tf-counter'), 30);
  assert.equal(descOf('{ten-frame:30}'), '3 ten frames. Each has 10 counters.');
  for (const bad of ['{ten-frame:30:split:10}', '{ten-frame:25}']) assert.throws(() => drawn(bad), bad);
});

test('the minutes gone can be written round a shaded clock', () => {
  const minutes = [...drawn('{clock:2:45:gone:minutes}').matchAll(/ks1-minute"[^>]*>(\d+)</g)].map((found) => Number(found[1]));
  assert.deepEqual(minutes, [5, 10, 15, 20, 25, 30, 35, 40, 45]);
  assert.throws(() => drawn('{clock:2:45:togo:minutes}'));
});

test('rods to compare are cut into squares and say their length', () => {
  assert.equal(countIn('{rods:9,3,6}', 'ks1-ten'), 3);
  assert.equal(drawn('{rods:8,5}').match(/ V\d+/g).length, 7 + 4);
  assert.deepEqual([...drawn('{rods:9,3,6}').matchAll(/ks1-bar-number"[^>]*>(\d+)</g)].map((found) => Number(found[1])), [9, 3, 6]);
  assert.match(descOf('{rods:9,3,6}'), /in order are 9, 3, 6 squares\.$/);
  for (const bad of ['{rods:8}', '{rods:11,2}', '{rods:0,2}', '{rods:a,b}']) assert.throws(() => drawn(bad), bad);
});

test('a bird\'s eye is dark in both themes, because the bird under it stays pale', () => {
  const css = readFileSync(new URL('../public/css/ks1.css', import.meta.url), 'utf8');
  const eyeRules = [...css.matchAll(/\.ks1-obj-eye \{([^}]*)\}/g)].map((found) => found[1].trim());
  assert.deepEqual(eyeRules, ['fill: #1d1b2e;']);
});

test('every side or corner of a shape is marked and numbered once', () => {
  const sidesOf = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
  for (const [name, count] of Object.entries(sidesOf)) {
    const numbers = Array.from({ length: count }, (_, i) => i + 1);
    for (const part of ['sides', 'corners']) {
      const token = `{counted:${name}:${part}}`;
      assert.equal(countIn(token, part === 'sides' ? 'ks1-counted-side' : 'ks1-counted-corner'), count, token);
      assert.deepEqual([...drawn(token).matchAll(/ks1-counted-number"[^>]*>(\d+)</g)].map((found) => Number(found[1])), numbers, token);
    }
  }
  assert.equal(descOf('{counted:triangle:corners}'), 'A shape. The corners are numbered 1, 2 and 3.');
  for (const bad of ['{counted:circle:sides}', '{counted:triangle:edges}', '{counted:moon:sides}']) assert.throws(() => drawn(bad), bad);
});

test('shapes are sorted by corners and keep their letters', () => {
  assert.equal(descOf('{sorted:circle,square,circle,triangle}'), 'Two boxes. No corners: A and C. Has corners: B and D.');
  assert.deepEqual([...drawn('{sorted:circle,square,circle,triangle}').matchAll(/ks1-shape-letter"[^>]*>([A-F])</g)].map((found) => found[1]), ['A', 'C', 'B', 'D']);
  for (const bad of ['{sorted:circle,circle}', '{sorted:square,triangle}', '{sorted:circle,square,square,square,square}']) assert.throws(() => drawn(bad), bad);
});

test('a tally row holds up to 20 and is told in bundles, never as a total', () => {
  assert.equal(descOf('{chart:tally:ducks=13}'), 'A tally chart. ducks: 2 bundles of 5 and 3 single lines.');
  const lineEnds = [...drawn('{chart:tally:ducks=20}').matchAll(/class="ks1-tally" x1="[^"]*" y1="[^"]*" x2="([\d.]+)"/g)].map((found) => Number(found[1]));
  assert.equal(lineEnds.length, 20);
  assert.ok(Math.max(...lineEnds) < 346, 'the last bundle stays inside its row');
  for (const bad of ['{chart:tally:ducks=21}', '{chart:blocks:ducks=11}']) assert.throws(() => drawn(bad), bad);
});

// The needle of the weighing dial must not be drawn through the number it points at (the "0" was covered).
test('the dial pointer stops short of a number it points at, and reaches further between numbers', () => {
  const tip = (grams) => {
    const [, x, y] = gaugeShapes('dial', grams).body.match(/class="ks1-gauge-pointer" x1="100" y1="100" x2="([\d.]+)" y2="([\d.]+)"/);
    return Math.hypot(Number(x) - 100, Number(y) - 100);
  };
  // Numbers are centred 62 from the middle and are about 14 tall; the pointer is drawn about 6 wide.
  for (const grams of [0, 20, 40, 60, 80, 100]) assert.ok(tip(grams) <= 49, `${grams}: reaches ${tip(grams).toFixed(1)}`);
  for (const grams of [10, 30, 50, 70, 90]) assert.ok(tip(grams) >= 69, `${grams}: reaches ${tip(grams).toFixed(1)}`);
});
