// Works out the answers and the numbers quoted on the Analysis page (src/pages/university/analysis.html) by adding terms
// one at a time, a different route from the algebra on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questionsOf } from './support/ks3-lints.mjs';
import { BUNDLES, FIGURES, halvingPieces, halvingTerm, harmonicTerm, overhangSteps, pileOfBooks, runningTotals } from '../src/book/university/figures/analysis.mjs';
import { PAGE_SOURCES } from './support/university-pages.mjs';

const page = PAGE_SOURCES['analysis.html'];
const answerTo = (words) => {
  const found = questionsOf(page).filter((question) => question.includes(words));
  assert.equal(found.length, 1, `one question says "${words}"`);
  return found[0].match(/data-answers="([^"]*)"/)[1];
};
const harmonicTotal = (termCount) => {
  let total = 0;
  for (let n = 1; n <= termCount; n += 1) total += 1 / n;
  return total;
};
/** The fewest books whose top one is more than `lengths` past the table: each level is placed by balancing the pile. */
const booksToReach = (lengths) => {
  let bookCount = 0;
  let reach = 0;
  while (reach <= lengths) { bookCount += 1; reach += 1 / (2 * bookCount); }
  return bookCount;
};

test('three books reach 11/12 of a length: the pile balances over every edge', () => {
  const reach = 11 / 12;
  const [numerator, denominator] = answerTo('With three books').split('/').map(Number);
  assert.equal(numerator / denominator, reach);
  // Right-hand ends, from the top, measured from the table's edge. A book's centre is half a length behind its end.
  const ends = [reach, reach - 1 / 2, reach - 3 / 4];
  const edgesBelow = [ends[1], ends[2], 0];
  edgesBelow.forEach((edge, level) => {
    const above = ends.slice(0, level + 1);
    const centreOfMass = above.reduce((sum, end) => sum + end - 1 / 2, 0) / above.length;
    assert.ok(Math.abs(centreOfMass - edge) < 1e-12, `the top ${level + 1} balance on the edge below`);
  });
});

test('the numbers of books quoted', () => {
  assert.equal(booksToReach(1), 4);
  assert.equal(booksToReach(2), 31);
  assert.ok(page.includes('takes 31 books'));
  assert.ok(booksToReach(5) > 12000 && booksToReach(5) < 13000);
});

test('the harmonic totals quoted', () => {
  for (const [termCount, quoted] of [[10, '2.93'], [100, '5.19'], [1000, '7.49'], [1000000, '14.39']]) {
    assert.equal(harmonicTotal(termCount).toFixed(2), quoted);
    assert.ok(page.includes(quoted), quoted);
  }
  assert.ok(harmonicTotal(226) < 6 && harmonicTotal(227) > 6);
});

test('the gap 0.1 for one over the square root of n', () => {
  const N = Number(answerTo('Your opponent names the gap 0.1'));
  const isInside = (n) => n > 1 / 0.1 ** 2 + 1e-9;
  assert.equal(isInside(N), false);
  for (let n = N + 1; n < N + 1000; n += 1) assert.ok(1 / Math.sqrt(n) < 0.1);
});

test('the value of a that gives the limit 7', () => {
  const a = Number(answerTo('has the limit 7'));
  assert.ok(Math.abs((a * 1e9 + 3) / (2 * 1e9 + 5) - 7) < 1e-6);
  assert.equal((46 + 3) / (2 + 5), 7, 'the message for 46: it makes the first term 7');
});

test('the grouping argument promises 6 after this many terms', () => {
  let termCount = 1;
  let promised = 1;
  while (promised < 6) { termCount *= 2; promised += 1 / 2; }
  assert.equal(termCount, Number(answerTo('promise a total of at least 6')));
});

test('the sums at the end: the squares, and the harmonic series with every 9 crossed out', () => {
  let squares = 0;
  for (let n = 1; n <= 1000000; n += 1) squares += 1 / n ** 2;
  assert.ok(Math.abs(squares - Math.PI ** 2 / 6) < 1e-5);
  let ceiling = 0;
  for (let digits = 1; digits <= 6; digits += 1) {
    let survivors = 0;
    for (let n = 10 ** (digits - 1); n < 10 ** digits; n += 1) if (!String(n).includes('9')) survivors += 1;
    assert.equal(survivors, 8 * 9 ** (digits - 1));
    ceiling += survivors / 10 ** (digits - 1);
  }
  assert.ok(ceiling < 80);
  assert.ok(Math.abs(8 / (1 - 9 / 10) - 80) < 1e-9, 'the ceiling for every number of digits together');
});

test('the game in the pictures: N is the first place after which every term is inside the gap', () => {
  const term = (n) => 1 + ((-1) ** n) / n;
  const isInside = (n, gap) => Math.abs(term(n) - 1) < gap;
  for (const [picture, gap, N] of [['analysis-wide-gap', 0.7, 1], ['analysis-narrow-gap', 0.3, 3]]) {
    assert.ok(!isInside(N, gap), `term ${N} is outside the gap ${gap}`);
    for (let n = N + 1; n < 5000; n += 1) assert.ok(isInside(n, gap), `term ${n}`);
    const drawn = FIGURES[picture]();
    assert.ok(drawn.includes(`>N = ${N}<`) && drawn.includes(`{m:epsilon=${gap}}`), picture);
    assert.equal(drawn.match(/class="pt-open"/g).length, N, `${picture}: hollow dots up to N`);
  }
});

test('in the pictures of the pile of books, every part of it balances over the edge below, and four books clear the table', () => {
  assert.deepEqual(overhangSteps(4), [1 / 8, 1 / 6, 1 / 4, 1 / 2]);
  for (const bookCount of [2, 3, 4]) {
    const pile = pileOfBooks(bookCount);
    pile.forEach(({ edgeBelow }, level) => {
      const above = pile.slice(level);
      const centreOfMass = above.reduce((sum, { centre }) => sum + centre, 0) / above.length;
      assert.ok(Math.abs(centreOfMass - edgeBelow) < 1e-12);
    });
  }
  assert.ok(pileOfBooks(3).at(-1).leftEnd < 0);
  assert.ok(Math.abs(pileOfBooks(4).at(-1).leftEnd - 1 / 24) < 1e-12);
});

test('each piece of the bar is half of what was left, and each bundle is more than a half', () => {
  for (const { from, to, size } of halvingPieces(4)) assert.ok(to - from === size && size === (1 - from) / 2);
  assert.deepEqual(BUNDLES.flat(), Array.from({ length: 14 }, (_, index) => index + 3));
  for (const bundle of BUNDLES) {
    assert.equal(bundle.length / bundle.at(-1), 1 / 2);
    assert.ok(bundle.reduce((total, n) => total + 1 / n, 0) > 1 / 2);
  }
});

test('the two running totals in the picture agree with the page: one stays under 2 and one is about 5.19 after 100 terms', () => {
  const halving = runningTotals(halvingTerm, 40);
  assert.ok(halving.every((total) => total < 2));
  assert.ok(runningTotals(halvingTerm, 100).every((total) => total <= 2), 'past 50 terms the computer rounds the total to 2');
  const harmonic = runningTotals(harmonicTerm, 100);
  assert.equal(harmonic.at(-1).toFixed(2), '5.19');
  assert.equal(harmonic.findIndex((total) => total > 2) + 1, 4);
});
