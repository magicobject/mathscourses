// The arrangements, selections and probability topic page (src/pages/courses/further-statistics/arrangements-selections.html):
// every answer key, wrong-answer value, faded blank and printed number is recomputed here from the numbers in the question,
// with exact whole-number (BigInt) counts and ratios of them, and never read back from the page. A count is built by
// multiplying choices place by place, the independent route to the formulas the page teaches. The page's figures are read
// back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fstats/figures/arrangements-selections.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/arrangements-selections.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/arrangements-selections.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { textDataOf } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'arrangements-selections.html'), 'utf8');

// ---- exact counting ---------------------------------------------------------------------------------------------
/** n times (n - 1) times ... for `places` factors: the number of ways of filling `places` places from n different objects. */
const fill = (n, places) => { let ways = 1n; for (let i = 0n; i < BigInt(places); i += 1n) ways *= BigInt(n) - i; return ways; };
const factorial = (n) => fill(n, n);
/** Choosing r from n without order: the ordered count divided by the orders of the chosen group, which must divide exactly. */
const choose = (n, r) => { const ordered = fill(n, r); assert.equal(ordered % factorial(r), 0n, `nCr(${n}, ${r}) is a whole number`); return ordered / factorial(r); };
/** Arrangements of a line with groups of alike objects, as the count n! / (a! b! ...). */
const alike = (total, ...groups) => {
  const bottom = groups.reduce((product, size) => product * factorial(size), 1n);
  assert.equal(factorial(total) % bottom, 0n);
  return factorial(total) / bottom;
};
const num = (value) => Number(value);
/** A fraction of two whole-number counts, as a number. */
const ratio = (top, bottom) => Number(top) / Number(bottom);
const fixed = (value, places) => value.toFixed(places);
const exactText = (value) => String(Number(value.toFixed(9)));
const written = (value, dp) => (typeof value === 'string' ? value : dp === null ? exactText(value) : fixed(value, dp));

/** Every order of a list, by listing: used on cases small enough to list, to check the formulas. */
const listOrders = (items) => (items.length <= 1 ? [items] : items.flatMap((item, i) => listOrders([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])));

test('the counting helpers agree with listing every case, on cases small enough to list', () => {
  assert.equal(listOrders([1, 2, 3]).length, num(factorial(3)));
  assert.deepEqual(listOrders([1, 2, 3]).map((order) => order.join('')).sort(), ['123', '132', '213', '231', '312', '321']);
  const adjacent = listOrders([1, 2, 3]).filter((order) => Math.abs(order.indexOf(1) - order.indexOf(2)) === 1).map((order) => order.join('')).sort();
  assert.deepEqual(adjacent, ['123', '213', '312', '321'], 'lesson 3 example: 1 and 2 side by side');
  assert.equal(num(factorial(2) * 2n), adjacent.length, 'a block and one other object, then the swap inside the block');
  const patterns = new Set(listOrders(['red1', 'red2', 'blue']).map((order) => order.map((counter) => counter[0]).join('')));
  assert.equal(patterns.size, num(alike(3, 2)), 'lesson 2 example: three patterns');
  const pairs = [...new Set(listOrders([1, 2, 3, 4]).map((order) => order.slice(0, 2).sort().join('')))].sort();
  assert.deepEqual(pairs, ['12', '13', '14', '23', '24', '34'], 'lesson 4 example: six pairs');
  assert.equal(pairs.length, num(choose(4, 2)));
  assert.equal(num(choose(3, 1) * choose(2, 1)), 6, 'lesson 5 example: one man and one woman');
  assert.equal(num(choose(3, 2) + choose(2, 2)), 4, 'lesson 5 example: two men or two women');
  const cardPairs = [...new Set(listOrders([1, 2, 3, 4, 5]).map((order) => order.slice(0, 2).sort().join('')))];
  assert.equal(cardPairs.length, num(choose(5, 2)), 'lesson 6 example: ten pairs of cards');
  assert.deepEqual(cardPairs.filter((pair) => [...pair].every((digit) => Number(digit) % 2 === 0)), ['24']);
  for (const [n, r] of [[8, 5], [12, 10], [9, 7], [10, 3]]) assert.equal(choose(n, r), choose(n, n - r), `nCr(${n}, ${r}) = nCr(${n}, ${n - r})`);
  assert.equal(factorial(0), 1n);
  assert.equal(choose(10, 7), choose(10, 3));
  assert.notEqual(choose(10, 6), choose(10, 3));
  assert.notEqual(choose(7, 3), choose(10, 3));
});

// ---- the questions --------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, ''),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

// Lesson 3: n people in a line with two of them together (a block, then the swap) or apart (all, minus together).
const together = (n) => factorial(n - 1) * 2n;
const apart = (n) => factorial(n) - together(n);
// Lesson 5: at least one from the second group, as the total minus none.
const atLeastOne = (chosen, firstGroup, secondGroup) => choose(firstGroup + secondGroup, chosen) - choose(firstGroup, chosen);

/** dp: decimal places the key is written to (null: exact; strings are written as given). marks: the mark-scheme lines. */
const CASES = [
  // warm-up
  { q: 'Find nCr(9, 4)', dp: null, keys: [num(choose(9, 4))], wrongs: [num(fill(9, 4))] },
  { q: 'Events A and B are independent, with P(A)=0.8', dp: null, keys: [0.8 * 0.25], wrongs: [0.8 + 0.25] },
  { q: 'Events A and B are exclusive, with P(A)=0.15', dp: null, keys: [0.15 + 0.35], wrongs: [0.15 * 0.35] },
  // lesson 1
  { q: 'In how many different orders can 7 different songs be played', dp: null, keys: [num(factorial(7))], wrongs: [7 ** 7] },
  { q: 'A club has 10 members. A chair', dp: null, keys: [num(fill(10, 3))], wrongs: [10 ** 3, num(choose(10, 3))] },
  { q: 'Find frac(9!, 6!)', dp: null, keys: [num(factorial(9) / factorial(6))], wrongs: [num(choose(9, 3)), 9 / 6] },
  // lesson 2
  { q: 'the word COOKIES', dp: null, keys: [num(alike(7, 2))], wrongs: [num(factorial(7))] },
  { q: 'A line of 7 counters has 4 red and 3 blue', dp: null, keys: [num(alike(7, 4, 3))], wrongs: [num(factorial(7)), num(factorial(7) / factorial(3))] },
  { q: 'digits 1, 1, 2, 2, 2, 2 and 3', dp: null, keys: [num(alike(7, 4, 2))], wrongs: [num(factorial(7) / factorial(4))] },
  { q: 'the word ERROR', dp: null, keys: [num(alike(5, 3))], wrongs: [num(factorial(5))] },
  // lesson 3
  { q: 'Five people stand in a line, and Ana and Ben', dp: null, keys: [num(together(5))], wrongs: [num(factorial(4)), num(factorial(5))] },
  { q: 'Nine people sit in a row of nine chairs', dp: null, keys: [num(factorial(8))], wrongs: [num(factorial(9))] },
  { q: 'Eight people stand in a line. Dee and Eli', dp: null, keys: [num(apart(8))], wrongs: [num(together(8))] },
  { q: 'the vowels O and U at the two ends', dp: null, keys: [num(factorial(2) * factorial(3))], wrongs: [num(factorial(3))] },
  // lesson 4
  { q: 'A committee of 4 is chosen from 11 people', dp: null, keys: [num(choose(11, 4))], wrongs: [num(fill(11, 4))] },
  { q: 'Find nCr(12, 10)', dp: null, keys: [num(choose(12, 10))], wrongs: [12 * 11] },
  { q: 'chooses 7 pupils from a group of 9', dp: null, keys: [num(choose(9, 7))], wrongs: [num(fill(9, 2))] },
  { q: 'A hall has 13 lamps', dp: null, keys: [num(choose(13, 2))], wrongs: [13 * 12] },
  // lesson 5
  { q: 'A panel of 4 is chosen from 8 doctors and 6 nurses', dp: null, keys: [num(choose(8, 2) * choose(6, 2))], wrongs: [num(choose(8, 2) + choose(6, 2)), num(choose(14, 4))] },
  { q: 'From a class of 9 girls and 8 boys', dp: null, keys: [num(atLeastOne(3, 9, 8))], wrongs: [num(choose(8, 1) * choose(16, 2))] },
  { q: 'A menu has 6 starters and 5 mains', dp: null, keys: [num(choose(6, 2) * 5n)], wrongs: [num(choose(6, 2)) + 5] },
  { q: 'Eight people include the twins', dp: null, keys: [num(choose(2, 1) * choose(6, 2))], wrongs: [num(choose(6, 2))] },
  // lesson 6
  { q: 'Three cards are chosen at random from eleven cards', dp: 4, keys: [ratio(choose(6, 3), choose(11, 3))], wrongs: [ratio(fill(6, 3), choose(11, 3)), (6 / 11) ** 3] },
  { q: 'Eight people stand in a line at random', dp: null, keys: [ratio(together(8), factorial(8))], wrongs: [ratio(factorial(7), factorial(8))] },
  { q: 'A bag holds 7 red balls and 5 blue balls', dp: 4, keys: [ratio(choose(7, 2) * choose(5, 1), choose(12, 3))], wrongs: [ratio(choose(7, 2), choose(12, 3))] },
  { q: 'A PIN has 4 different digits', dp: 4, keys: [ratio(fill(5, 4), fill(9, 4))], wrongs: [ratio(choose(5, 4), fill(9, 4))] },
  // flip it: the question gives a count, the check proves that the key has that count
  { q: 'Every pair of players in a club plays one game', dp: null, keys: [8], wrongs: [14, 56], check: () => assert.equal(choose(8, 2), 28n) },
  { q: 'A prize is given for first place and another for second place', dp: null, keys: [9], wrongs: [36], check: () => assert.equal(fill(9, 2), 72n) },
  { q: 'A chair and a deputy chair', dp: null, keys: [11], wrongs: [10, 55], check: () => assert.equal(fill(11, 2), 110n) },
  { q: 'Three of n different trophies', dp: null, keys: [13], wrongs: [286], check: () => assert.equal(fill(13, 3), 1716n) },
  // mixed review
  { q: 'the word GEOMETRY', dp: null, keys: [num(alike(8, 2))], wrongs: [num(factorial(8))] },
  { q: 'Hal and Ira', dp: null, keys: [num(choose(7, 3))], wrongs: [num(choose(9, 5)), num(choose(7, 5))] },
  { q: 'A bag holds 5 green counters and 4 yellow counters', dp: 4, keys: [ratio(choose(4, 3), choose(9, 3))], wrongs: [(4 / 9) ** 3] },
  { q: 'How many even 4-digit numbers', dp: null, keys: [num(3n * fill(6, 3))], wrongs: [num(fill(7, 4))] },
  // exam style
  { q: 'Find the number of different arrangements. Type', dp: null, keys: [num(alike(8, 2, 2))], wrongs: [num(factorial(8))], marks: 2 },
  { q: 'in which the two Es are next to each other', dp: null, keys: [num(alike(7, 2))], wrongs: [num(factorial(7))], marks: 3 },
  { q: 'One of the arrangements in part (a)', dp: null, keys: [ratio(alike(7, 2), alike(8, 2, 2))], wrongs: [ratio(factorial(7), alike(8, 2, 2))], marks: 2 },
  { q: 'Find the number of different panels', dp: null, keys: [num(choose(15, 5))], wrongs: [num(fill(15, 5))], marks: 2 },
  { q: 'exactly 3 members from Year 12', dp: null, keys: [num(choose(9, 3) * choose(6, 2))], wrongs: [num(choose(9, 3) + choose(6, 2))], marks: 3 },
  { q: 'at least 4 of the panel are from Year 12', dp: 4, keys: [ratio(choose(9, 4) * choose(6, 1) + choose(9, 5), choose(15, 5))], wrongs: [ratio(choose(9, 4) * choose(6, 1), choose(15, 5))], marks: 2 },
  { q: 'Cleo is first and Dai is last', dp: null, keys: [num(factorial(8))], wrongs: [num(factorial(10))], marks: 2 },
  { q: 'Cleo and Dai are next to each other. Type', dp: null, keys: [num(together(10))], wrongs: [num(factorial(9))], marks: 3 },
  { q: 'Find the probability that Cleo and Dai', dp: null, keys: [ratio(together(10), factorial(10))], wrongs: [ratio(factorial(9), factorial(10))], marks: 2 },
  { q: 'Find the number of different teams', dp: null, keys: [num(choose(13, 4))], wrongs: [num(fill(13, 4))], marks: 1 },
  { q: 'the team has 2 men and 2 women', dp: 4, keys: [ratio(choose(6, 2) * choose(7, 2), choose(13, 4))], wrongs: [ratio(choose(6, 2) * choose(7, 2), fill(13, 4))], marks: 3 },
  { q: 'the team has at least 3 men', dp: 4, keys: [ratio(choose(6, 3) * choose(7, 1) + choose(6, 4), choose(13, 4))], wrongs: [ratio(choose(6, 3) * choose(7, 1), choose(13, 4))], marks: 2 },
];

// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = taught.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    testCase.check?.();
    assert.deepEqual(question.keys, [...new Set(testCase.keys.map((value) => written(value, testCase.dp)))], 'the keys');
    for (const value of testCase.keys) {
      if (typeof value === 'string' || testCase.dp === null) continue;
      const scaled = Math.abs(value) * 10 ** testCase.dp;
      assert.ok(Math.abs((scaled - Math.floor(scaled)) - 0.5) > 0.01, `${value} is near a rounding boundary`);
    }
    for (const value of testCase.keys) if (typeof value === 'number' && testCase.dp === null) assert.ok(Math.abs(Number(exactText(value)) - value) < 1e-9, `${value} is exact as written`);
    const expectedWrongs = testCase.wrongs.map((value) => written(value, testCase.dp));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    for (const key of question.keys) assert.ok(!/\.\d*0$/.test(key) || testCase.dp !== null, `${key} has a trailing zero`);
    if (testCase.marks !== undefined) {
      assert.equal(question.markscheme.length, testCase.marks, 'one mark-scheme line per mark');
      assert.ok(question.markscheme.at(-1).includes(question.keys[0]) || question.markscheme.at(-1).includes('{m:'), 'the last mark names the answer or the method');
    }
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

test('the wrong values of a decimal-places question are different numbers from each other', () => {
  for (const testCase of CASES.filter((c) => c.dp !== null)) {
    const forms = testCase.wrongs.map((value) => written(value, testCase.dp));
    assert.equal(new Set(forms).size, forms.length, testCase.q);
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
const EXPECTED_BLANKS = [
  [String(7 - 3), String(fill(7, 4))],
  [String(factorial(2) * factorial(2)), String(alike(6, 2, 2))],
  [String(5 - 2), String(factorial(3))],
  [String(fill(7, 2)), String(choose(7, 2))],
  [String(choose(11, 2)), String(choose(12, 2)), String(choose(11, 2) * choose(12, 2))],
  [String(choose(10, 2)), String(choose(18, 2)), fixed(ratio(choose(10, 2), choose(18, 2)), 4)],
  [String(fill(14, 2)), String(14)],
];
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, EXPECTED_BLANKS);
  assert.equal(choose(14, 2), 91n, 'the flip-it faded example: 91 pairs from 14 players, so n(n - 1) is 182');
});

// ---- the numbers in the teaching text and the multiple-choice solutions ----------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const four = (value) => fixed(value, 4);
  const printed = [
    // box and warm-up
    `{m:nCr(5, 2)=${choose(5, 2)}}`, `{m:P(A intersect B)=0.3*0.5=${exactText(0.3 * 0.5)}}`, `{m:nCr(9, 4)=frac(9*8*7*6, 4*3*2*1)=frac(${fill(9, 4)}, ${factorial(4)})=${choose(9, 4)}}`,
    `{m:P(A intersect B)=0.8*0.25=${exactText(0.8 * 0.25)}}`, `{m:P(A union B)=0.15+0.35=${exactText(0.15 + 0.35)}}`,
    // lesson 1
    `{m:3*2*1=${factorial(3)}}`, `{m:5! =5*4*3*2*1=${factorial(5)}}`, `{m:8*7*6=${fill(8, 3)}}`, `{m:frac(8!, 5!)=frac(${factorial(8)}, ${factorial(5)})=${fill(8, 3)}}`,
    `{m:7-3=4}`, `{m:7*6*5*4=${fill(7, 4)}}`, `{m:7! =7*6*5*4*3*2*1=${factorial(7)}}`, `{m:10*9*8=${fill(10, 3)}}`, `{m:frac(9!, 6!)=9*8*7=${fill(9, 3)}}`,
    // lesson 2
    `{m:frac(6, 2)=${alike(3, 2)}}`, `{m:frac(6!, 3! 2!)=frac(${factorial(6)}, ${factorial(3) * factorial(2)})=${alike(6, 3, 2)}}`,
    `{m:frac(40320, 6*6*2)=frac(${factorial(8)}, ${factorial(3) * factorial(3) * factorial(2)})=${alike(8, 3, 3, 2)}}`,
    `{m:2! 2! =2*2=4}, and {m:frac(6!, 2! 2!)=frac(720, 4)=${alike(6, 2, 2)}}`, `{m:frac(7!, 2!)=frac(${factorial(7)}, 2)=${alike(7, 2)}}`,
    `{m:frac(7!, 4! 3!)=frac(${factorial(7)}, ${factorial(4) * factorial(3)})=${alike(7, 4, 3)}}`, `{m:frac(7!, 4! 2!)=frac(${factorial(7)}, ${factorial(4) * factorial(2)})=${alike(7, 4, 2)}}`,
    `{m:frac(5!, 3!)=5*4=${alike(5, 3)}}`,
    // lesson 3
    `{m:2*2=4}`, `{m:5! =${factorial(5)}}`, `{m:120*2=${together(6)}}`, `{m:7! =${factorial(7)}}`, `{m:6! =${factorial(6)}}`, `{m:${factorial(7)}-1440=${apart(7)}}`,
    `{m:3! =6}`, `{m:4! =24} orders. Ana and Ben can swap inside the block, so {m:24*2=${together(5)}}`, `{m:8! =${factorial(8)}}`,
    `All orders: {m:8! =${factorial(8)}}. Together: {m:7! *2=${together(8)}}. Apart: {m:${factorial(8)}-${together(8)}=${apart(8)}}`,
    `{m:2! =2} ways, and the 3 other letters fill the middle in {m:3! =6} ways, so {m:2*6=${factorial(2) * factorial(3)}}`,
    // lesson 4
    `{m:4*3=12}`, `{m:frac(12, 2)=6}`, `{m:nCr(8, 3)=frac(8*7*6, 3*2*1)=frac(${fill(8, 3)}, 6)=${choose(8, 3)}}`, `{m:nCr(15, 3)=frac(15*14*13, 3*2*1)=frac(${fill(15, 3)}, 6)=${choose(15, 3)}}`,
    `{m:nCr(7, 2)=frac(7*6, 2*1)=frac(${fill(7, 2)}, 2)=${choose(7, 2)}}`, `{m:nCr(11, 4)=frac(11*10*9*8, 4*3*2*1)=frac(${fill(11, 4)}, ${factorial(4)})=${choose(11, 4)}}`,
    `{m:nCr(12, 10)=nCr(12, 2)=frac(12*11, 2*1)=${choose(12, 2)}}`, `{m:nCr(13, 2)=frac(13*12, 2*1)=${choose(13, 2)}}`, `{m:nCr(9, 7)=nCr(9, 2)=frac(9*8, 2*1)=${choose(9, 2)}}`,
    // lesson 5
    `{m:3*2=6}`, `{m:nCr(3, 2)+nCr(2, 2)=3+1=4}`, `{m:nCr(7, 3)=${choose(7, 3)}}`, `{m:nCr(5, 2)=${choose(5, 2)}}`, `{m:35*10=${choose(7, 3) * choose(5, 2)}}`,
    `{m:nCr(10, 3)=${choose(10, 3)}}`, `{m:nCr(6, 3)=${choose(6, 3)}}`, `{m:${choose(10, 3)}-${choose(6, 3)}=${choose(10, 3) - choose(6, 3)}}`,
    `{m:4nCr(6, 2)=${4n * choose(6, 2)}}`, `{m:nCr(4, 2)*6=${choose(4, 2) * 6n}}`, `{m:nCr(4, 3)=${choose(4, 3)}}`, `{m:60+36+4=${choose(10, 3) - choose(6, 3)}}`,
    `{m:nCr(8, 2)nCr(6, 2)=28*15=${choose(8, 2) * choose(6, 2)}}`, `{m:nCr(17, 3)-nCr(9, 3)=${choose(17, 3)}-${choose(9, 3)}=${atLeastOne(3, 9, 8)}}`,
    `{m:nCr(6, 2)*5=15*5=${choose(6, 2) * 5n}}`, `{m:nCr(2, 1)nCr(6, 2)=2*15=${choose(2, 1) * choose(6, 2)}}`, `{m:55*66=${choose(11, 2) * choose(12, 2)}}`, `{m:nCr(11, 2)=${choose(11, 2)}}`, `{m:nCr(12, 2)=${choose(12, 2)}}`,
    // lesson 6
    `{m:nCr(5, 2)=10}`, `{m:frac(1, 10)=${exactText(1 / 10)}}`, `{m:nCr(3, 2)nCr(5, 2)=3*10=${choose(3, 2) * choose(5, 2)}}`, `{m:nCr(8, 4)=${choose(8, 4)}}`,
    `{m:P("exactly 2 women")=frac(30, 70)=frac(3, 7)=${four(3 / 7)}}`, `{m:frac(5!, 2! 2!)=${alike(5, 2, 2)}}`, `{m:frac(4!, 2!)=${alike(4, 2)}}`, `{m:P("Os together")=frac(12, 30)=frac(2, 5)=${exactText(12 / 30)}}`,
    `{m:nCr(10, 2)=${choose(10, 2)}}`, `{m:nCr(18, 2)=${choose(18, 2)}}`, `{m:frac(45, 153)=frac(5, 17)=${four(ratio(choose(10, 2), choose(18, 2)))}}`,
    `{m:P("all odd")=frac(nCr(6, 3), nCr(11, 3))=frac(${choose(6, 3)}, ${choose(11, 3)})=${four(ratio(choose(6, 3), choose(11, 3)))}}`, `{m:P("together")=frac(7! *2, 8!)=frac(2, 8)=${exactText(ratio(together(8), factorial(8)))}}`,
    `{m:P("2 red")=frac(nCr(7, 2)nCr(5, 1), nCr(12, 3))=frac(21*5, ${choose(12, 3)})=${four(ratio(choose(7, 2) * choose(5, 1), choose(12, 3)))}}`,
    `{m:P("all odd")=frac(5*4*3*2, 9*8*7*6)=frac(${fill(5, 4)}, ${fill(9, 4)})=${four(ratio(fill(5, 4), fill(9, 4)))}}`,
    // flip it
    `{m:n(n-1)=90}`, `{m:nCr(10, 2)=frac(10*9, 2)=${choose(10, 2)}}`, `{m:n(n-1)=210}`, `{m:(n-15)(n+14)=0}`, `{m:n(n-1)=2*91=182}`, `{m:nCr(14, 2)=frac(14*13, 2)=${choose(14, 2)}}`,
    `{m:n(n-1)=2*28=56}, and {m:8*7=56}`, `{m:n(n-1)=72}, and {m:9*8=72}`, `{m:n(n-1)=2*20=40}`, `{m:6*7=42} and {m:5*6=30}`, `{m:n(n-1)=110}, and {m:11*10=110}`, `{m:n(n-1)(n-2)=1716}, and {m:13*12*11=1716}`,
    // spot the mistake
    `{m:frac(7!, 3! 2!)=${alike(7, 3, 2)}}`, `{m:frac(5040, 12)=${alike(7, 3, 2)}}`, `{m:frac(11880, 24)=${choose(12, 4)}}`, `{m:nCr(12, 4)=${choose(12, 4)}}`, `{m:12*11*10*9=${fill(12, 4)}}`,
    `{m:9! -2*8! =${apart(9)}}`, `{m:9! -8! =${factorial(9) - factorial(8)}}`, `{m:2*8! =${together(9)}}`, `{m:362880-80640=${apart(9)}}`,
    `{m:nCr(3, 1)nCr(9, 2)=${choose(3, 1) * choose(9, 2)}}`, `{m:nCr(10, 3)-nCr(7, 3)=${atLeastOne(3, 7, 3)}}`, `{m:120-35=${choose(10, 3) - choose(7, 3)}}`,
    // mixed review
    `{m:frac(8!, 2!)=frac(${factorial(8)}, 2)=${alike(8, 2)}}`, `{m:nCr(7, 3)=${choose(7, 3)}}`, `{m:P("all yellow")=frac(nCr(4, 3), nCr(9, 3))=frac(4, 84)=${four(ratio(choose(4, 3), choose(9, 3)))}}`,
    `{m:6*5*4=${fill(6, 3)}}`, `{m:3*120=${3n * fill(6, 3)}}`,
    // exam style
    `{m:frac(8!, 2! 2!)=frac(${factorial(8)}, 4)=${alike(8, 2, 2)}}`, `{m:frac(7!, 2!)=frac(${factorial(7)}, 2)=${alike(7, 2)}}`, `{m:P("Es together")=frac(2520, 10080)=${exactText(ratio(alike(7, 2), alike(8, 2, 2)))}}`,
    `{m:nCr(15, 5)=frac(15*14*13*12*11, 5!)=${choose(15, 5)}}`, `{m:nCr(9, 3)nCr(6, 2)=84*15=${choose(9, 3) * choose(6, 2)}}`,
    `{m:nCr(9, 4)nCr(6, 1)=126*6=${choose(9, 4) * choose(6, 1)}}`, `{m:nCr(9, 5)=${choose(9, 5)}}`, `{m:frac(756+126, 3003)=frac(882, 3003)=${four(ratio(choose(9, 4) * choose(6, 1) + choose(9, 5), choose(15, 5)))}}`, `{m:8! =${factorial(8)}}`, `{m:9! =${factorial(9)}} orders`, `{m:2*362880=${together(10)}}`,
    `{m:P("next to each other")=frac(${together(10)}, ${factorial(10)})=${exactText(ratio(together(10), factorial(10)))}}`, `{m:nCr(13, 4)=${choose(13, 4)}}`,
    `{m:frac(nCr(6, 2)nCr(7, 2), nCr(13, 4))=frac(15*21, 715)=frac(315, 715)=${four(ratio(choose(6, 2) * choose(7, 2), choose(13, 4)))}}`,
    `{m:nCr(6, 3)*7=${choose(6, 3) * 7n}}`, `{m:nCr(6, 4)=${choose(6, 4)}}`, `{m:frac(140+15, 715)=frac(155, 715)=${four(ratio(choose(6, 3) * 7n + choose(6, 4), choose(13, 4)))}}`,
  ];
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'every recomputed number is printed on the page');
});

// ---- mark schemes, board line, the page's claims, the figures ------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const questionTotals = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(questionTotals, [7, 7, 7, 6]);
  const partTotals = page.split(/<h3>Question \d/).slice(1).map((section) => [...section.matchAll(/data-marks="(\d+)"/g)].reduce((sum, m) => sum + Number(m[1]), 0));
  assert.deepEqual(partTotals, questionTotals, 'the parts of each question add up to its total');
});

test('the board line follows the syllabus: OCR A only, in the page, the lessons and the facts', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^OCR A only/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|Edexcel|MEI/);
  assert.match(page, /This page is for OCR A only, in both AS and A-level\. AQA, Edexcel and OCR MEI do not list it, so students of those boards can skip it\./);
  const lessonLines = [...page.matchAll(/<p class="muted">This lesson is for OCR A\. The other boards do not list it, so their students can skip it\.<\/p>/g)];
  assert.equal(lessonLines.length, 6, 'one board line at the top of each of the six lessons');
  assert.match(page, /All the questions are for OCR A\./);
});

test('the page links the pages whose ideas it uses, and makes no claim about a next page', () => {
  assert.match(page, /<a href="\.\.\/a-level\/binomial-positive\.html">/);
  assert.match(page, /<a href="\.\.\/a-level-statistics\/probability-laws\.html">/);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['al:binomial-positive', 'st:probability-laws']);
  assert.doesNotMatch(page, /\bnext (page|topic)\b/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i);
  assert.doesNotMatch(page, /\d!(?=[^\s,.)}<])/, 'a factorial is followed by a space, as in "3! =", never "3!="');
});

test('the roadmap has the six lessons in order, each followed by its check set of four to six questions', () => {
  const headings = [...page.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  assert.deepEqual(headings.filter((heading) => /^\d+\./.test(heading)), ['1. Arranging objects in a line', '2. Repeated objects', '3. Restrictions: together, apart, fixed places', '4. Choosing without order', '5. Choosing from groups', '6. Probability by counting']);
  const sets = page.split(/(?=<h2)/).filter((section) => /^<h2[^>]*>Check your knowledge/.test(section));
  for (const set of sets) {
    const count = (set.match(/<div class="q[" ]/g) ?? []).length;
    assert.ok(count >= 4 && count <= 6, `${set.slice(0, 80)} has ${count}`);
  }
  assert.equal(sets.length, 8, 'six lesson sets, flip it and mixed review');
});

test('the university paragraph is 40 to 80 words, names no institution, has no link and is hedged', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /often/);
});

test('the page words are the glossary ids, in order, and every term is used on the page', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('no ladder prints an evaluated number: a step is a formula or a hint, never a value that earns a mark', () => {
  for (const q of questions) {
    const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)?.[1] ?? '';
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, q.text.slice(0, 50));
  }
});

test('the figures are rows of places to fill, with the described labels', () => {
  const places = FIGURES['arrangements-selections-places']();
  assert.deepEqual([...places.matchAll(/data-outcome="([FS?])"/g)].map((m) => m[1]), ['?', '?', '?']);
  assert.deepEqual([...places.matchAll(/data-label="\d+"[^>]*>([^<]*)</g)].map((m) => m[1]), ['3 choices', '2 choices', '1 choice']);
  const fixedFirst = FIGURES['arrangements-selections-fixed-first']();
  assert.deepEqual([...fixedFirst.matchAll(/data-outcome="([FS?])"/g)].map((m) => m[1]), ['?', '?', '?', '?', '?']);
  assert.deepEqual([...fixedFirst.matchAll(/data-label="\d+"[^>]*>([^<]*)</g)].map((m) => m[1]), ['1 way', '4 choices', '3 choices', '2 choices', '1 choice']);
  // the labels multiply to the counts the page quotes: 3 * 2 * 1, and 1 * 4 * 3 * 2 * 1
  assert.equal(3n * 2n * 1n, factorial(3));
  assert.equal(1n * 4n * 3n * 2n * 1n, factorial(4));
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('the page prints no statistical table', () => {
  assert.doesNotMatch(page, /\{table-/);
});

test('the counting figures list every order once, and pair the ones that count as the same', () => {
  const orders = textDataOf(FIGURES['arrangements-selections-tree'](), 'order');
  assert.deepEqual(orders, ['123', '132', '213', '231', '312', '321']);
  const alike = FIGURES['arrangements-selections-alike']();
  assert.equal(textDataOf(alike, 'ring').length, 3);
  assert.equal(new Set(textDataOf(FIGURES['arrangements-selections-block'](), 'block')).size, 2);
  const choices = textDataOf(FIGURES['arrangements-selections-pairs'](), 'choice');
  assert.equal(new Set(choices).size, 12);
  assert.equal(new Set(choices.map((choice) => [...choice].sort().join(''))).size, textDataOf(FIGURES['arrangements-selections-pairs'](), 'ring').length);
});
