// "Push it!" on the Big Ideas pages: the optional extra at the foot of a page, after "Keep exploring", marked by the
// same function as the course books (markPushSection in scripts/book-build-lib.mjs). The ideas come from
// docs/stretch/big-ideas-and-starters.md. Runs on the built pages: npm test builds first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BIG_IDEAS_PAGES } from '../src/pages/big-ideas/pages.mjs';
import { fillBigIdeasHub } from '../scripts/build-big-ideas-hub.mjs';

const sourceOf = (id) => readFileSync(new URL(`../src/pages/big-ideas/${id}.html`, import.meta.url), 'utf8');
const pushedIds = BIG_IDEAS_PAGES.map((page) => page.id).filter((id) => />Push it!<\/h2>/.test(sourceOf(id)));

/** The built "Push it!" section of a page. */
function pushSectionOf(id) {
  const html = readFileSync(new URL(`../public/big-ideas/${id}.html`, import.meta.url), 'utf8');
  const parts = html.split('<section class="ckw push-it" data-push>');
  assert.equal(parts.length, 2, `${id} has one marked section`);
  assert.ok(parts[0].includes('Keep exploring'), `${id}: the extra comes after the rest of the page`);
  return parts[1].split('</section>')[0];
}

test('the pages the stretch list has ideas for have a "Push it!" section', () => {
  assert.equal(pushedIds.length, 43);
});

for (const id of pushedIds) {
  test(`${id}: "Push it!" is marked as optional, with one to three questions, each with a clue and an answer in closed folds`, () => {
    const section = pushSectionOf(id);
    assert.match(section, /<span class="push-badge">Extra<\/span> [^<]*optional\./);
    const questions = section.split('<h3>').slice(1);
    assert.ok(questions.length >= 1 && questions.length <= 3, 'one to three questions');
    for (const question of questions) {
      assert.deepEqual([...question.matchAll(/<summary>([^<]+)<\/summary>/g)].map((match) => match[1]), ['Give me a clue', 'Check my answer']);
    }
    assert.doesNotMatch(section, /<details[^>]* open/);
    assert.equal(section.split('!').length - 1, 1, 'the heading has the only exclamation mark');
    assert.doesNotMatch(section, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  });
}

test('the mark is the job of the build: no source writes it by hand, and a "Push it!" outside its section fails', () => {
  for (const page of BIG_IDEAS_PAGES) assert.doesNotMatch(sourceOf(page.id), /push-it|data-push/, page.id);
  assert.throws(() => fillBigIdeasHub('{big-ideas-next}<h2>Push it!</h2>', 'big-ideas/two-dice'), /must head one/);
});

// ---------- The answers, worked out again here ----------

const wholeNumbers = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const answerSays = (id, text) => assert.ok(pushSectionOf(id).includes(text), `${id} says "${text}"`);

test('any base: swapping two digits doubles the number in bases 5, 8, 11 and so on, once in each', () => {
  const found = wholeNumbers(2, 20).flatMap((base) => wholeNumbers(1, base - 1).flatMap((x) => wholeNumbers(0, base - 1)
    .filter((y) => 2 * (x * base + y) === y * base + x).map((y) => [base, x, y])));
  assert.deepEqual(found, [[5, 1, 3], [8, 2, 5], [11, 3, 7], [14, 4, 9], [17, 5, 11], [20, 6, 13]]);
  answerSays('any-base', '5, 8, 11, 14 and so on');
  const baseMinusTwo = (digits) => [...digits].reduce((total, digit) => total * -2 + Number(digit), 0);
  assert.deepEqual(['1', '110', '111', '100', '101', '11010', '11'].map(baseMinusTwo), [1, 2, 3, 4, 5, 6, -1]);
});

test('birthdays: 253 other people for your own, and 57 people for 99 in 100', () => {
  assert.ok((364 / 365) ** 252 > 0.5 && (364 / 365) ** 253 < 0.5);
  const chanceOfMatch = (people) => 1 - wholeNumbers(0, people - 1).reduce((chance, i) => chance * (365 - i) / 365, 1);
  assert.ok(chanceOfMatch(56) < 0.99 && chanceOfMatch(57) >= 0.99);
  answerSays('birthday-problem', 'It takes 253 people');
  answerSays('birthday-problem', '57 people');
});

test('sums of numbers in a row: two ways to make 100, and only the powers of 2 refuse', () => {
  const runsMaking = (total) => wholeNumbers(1, total).flatMap((first) => {
    let sum = first;
    let last = first;
    while (sum < total) sum += ++last;
    return sum === total && last > first ? [[first, last]] : [];
  });
  assert.deepEqual(runsMaking(100), [[9, 16], [18, 22]]);
  assert.deepEqual(wholeNumbers(1, 40).filter((total) => runsMaking(total).length === 0), [1, 2, 4, 8, 16, 32]);
  answerSays('three-in-a-row', '1, 2, 4, 8, 16 and 32');
});

test('two dice: the strange dice have the usual totals, the 1 to 12 pair is fair, and no die of the three is best', () => {
  const ordinary = [1, 2, 3, 4, 5, 6];
  const waysToMake = (first, second) => {
    const ways = {};
    for (const a of first) for (const b of second) ways[a + b] = (ways[a + b] ?? 0) + 1;
    return ways;
  };
  assert.deepEqual(waysToMake([1, 2, 2, 3, 3, 4], [1, 3, 4, 5, 6, 8]), waysToMake(ordinary, ordinary));
  assert.deepEqual(waysToMake(ordinary, [0, 0, 0, 6, 6, 6]), Object.fromEntries(wholeNumbers(1, 12).map((total) => [total, 3])));
  const winsOver = (first, second) => first.flatMap((a) => second.filter((b) => a > b)).length;
  const [dieA, dieB, dieC] = [[2, 4, 9], [1, 6, 8], [3, 5, 7]];
  assert.deepEqual([winsOver(dieA, dieB), winsOver(dieB, dieC), winsOver(dieC, dieA)], [5, 5, 5]);
});

test('the Tower of Hanoi: 2, 8, 26 and 80 moves with no jumping, and 5, 9 and 17 with a fourth peg', () => {
  assert.deepEqual([1, 2, 3, 4].map((discs) => fewestMoves(discs, 3, (from, to) => Math.abs(from - to) === 1)), [2, 8, 26, 80]);
  assert.deepEqual([3, 4, 6].map((discs) => fewestMoves(discs, 4, () => true)), [5, 9, 17]);
  answerSays('tower-of-hanoi', '3 discs take 26, and 4 discs take 80');
});

/** The fewest moves from the first peg to the last, by trying every position. Disc 0 is the smallest. */
function fewestMoves(discs, pegs, mayMove) {
  const goal = String(pegs - 1).repeat(discs);
  let positions = ['0'.repeat(discs)];
  const seen = new Set(positions);
  for (let moves = 0; positions.length > 0; moves++) {
    if (positions.includes(goal)) return moves;
    const nextPositions = [];
    for (const position of positions) {
      for (let disc = 0; disc < discs; disc++) {
        const smaller = position.slice(0, disc);
        if (smaller.includes(position[disc])) continue;
        for (let peg = 0; peg < pegs; peg++) {
          if (smaller.includes(String(peg)) || !mayMove(Number(position[disc]), peg)) continue;
          const moved = smaller + peg + position.slice(disc + 1);
          if (!seen.has(moved)) {
            seen.add(moved);
            nextPositions.push(moved);
          }
        }
      }
    }
    positions = nextPositions;
  }
  throw new Error('no way to move the tower');
}

test('every number in a gap: the paper pieces add up to 1/9 and 1/99, and each copy stays in its own gap', () => {
  // Whole-number arithmetic: after `places` pieces, 9 (or 99) times the total is 1 short of a whole in the last place.
  for (const places of [5, 12, 30]) {
    const tenths = wholeNumbers(1, places).reduce((total, k) => total + 10n ** BigInt(places - k), 0n);
    assert.equal(9n * tenths, 10n ** BigInt(places) - 1n);
    const hundredths = wholeNumbers(1, places).reduce((total, k) => total + 100n ** BigInt(places - k), 0n);
    assert.equal(99n * hundredths, 100n ** BigInt(places) - 1n);
  }
  answerSays('every-number-in-a-gap', 'exactly 1/9');
  answerSays('every-number-in-a-gap', 'which is 1/99');
  // Number k of the copy in gap n lands at 1/(n+1) + 1/(n(n+1)k) = (nk + 1)/(n(n+1)k): above 1/(n+1), at most 1/n.
  for (const gap of wholeNumbers(1, 12)) {
    for (const k of wholeNumbers(1, 50)) {
      const numerator = gap * k + 1;
      const denominator = gap * (gap + 1) * k;
      assert.ok(numerator * (gap + 1) > denominator, `gap ${gap}, number ${k} is above the start of its gap`);
      assert.ok(numerator * gap <= denominator, `gap ${gap}, number ${k} is no further than the end of its gap`);
    }
  }
  const page = sourceOf('every-number-in-a-gap');
  for (const text of ['1, 3/4, 2/3, 5/8', '1/3 + 1/12 = 5/12', '1/3 + 1/18 = 7/18', '25 lands on 0.04']) assert.ok(page.includes(text), text);
});
