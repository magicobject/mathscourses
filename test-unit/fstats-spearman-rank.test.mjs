// The Spearman's rank correlation coefficient topic page (src/pages/courses/further-statistics/spearman-rank.html):
// every answer key, wrong-answer value, faded blank, rank, sum of squared rank differences and value of r_s is
// recomputed here from the data in the question, by ranking and by formula (not read back from the page). Ranks with
// ties are found by sharing the places, and r_s with ties as the product moment coefficient of the ranks. The critical
// values are checked against the generated table (scripts/fstats-distributions.mjs), and every decision against the
// 2% rule of plan section 7 and the 0.005 rule for p-values, with the exact p-value of each r_s counted from all n!
// orders (spearmanSumSquaresCounts). Each table cell the page uses must also sit at least 0.0005 from the level on both
// sides of the discrete edge, so a board whose table rounds differently cannot change an answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spearmanCritical, spearmanSumSquaresCounts } from '../scripts/fstats-distributions.mjs';
import { FIGURES, JUDGE_ONE_RANKS, JUDGE_TWO_RANKS, CELL_HOURS, CELL_COUNTS } from '../src/book/fstats/figures/spearman-rank.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/spearman-rank.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/spearman-rank.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'spearman-rank.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
const mean = (values) => sum(values) / values.length;
/** Ranks from the smallest, ties sharing the mean of the places they fill. */
const ranksOf = (values) => values.map((v) => values.filter((w) => w < v).length + (values.filter((w) => w === v).length + 1) / 2);
/** S from the gaps from the means (the definition). */
const S = (xs, ys) => sum(xs.map((x, i) => (x - mean(xs)) * (ys[i] - mean(ys))));
const pmcc = (xs, ys) => S(xs, ys) / Math.sqrt(S(xs, xs) * S(ys, ys));
const differences = (xs, ys) => ranksOf(xs).map((rank, i) => rank - ranksOf(ys)[i]);
const sumSquaredDifferences = (xs, ys) => sum(differences(xs, ys).map((d) => d * d));
const shortFormula = (sumSquares, n) => 1 - (6 * sumSquares) / (n * (n * n - 1));
/** r_s by the short formula (exact with no ties). */
const spearmanShort = (xs, ys) => shortFormula(sumSquaredDifferences(xs, ys), xs.length);
/** r_s as the product moment coefficient of the ranks (exact with or without ties). */
const spearmanOfRanks = (xs, ys) => pmcc(ranksOf(xs), ranksOf(ys));
const hasTies = (values) => new Set(values).size !== values.length;
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
/** The exact one-tail p-value of a sample r_s from n items with no ties: P(R_s >= |r_s|) over all n! orders. */
const pValue = (sampleRs, n) => {
  let count = 0;
  for (const [sumSquares, orders] of spearmanSumSquaresCounts(n)) if (shortFormula(sumSquares, n) >= Math.abs(sampleRs) - 1e-9) count += orders;
  return count / factorial(n);
};
/** The tail probabilities on both sides of the table's discrete edge: at the critical value, and at the next value down. */
const edge = (level, n) => {
  const values = [...spearmanSumSquaresCounts(n)].map(([sumSquares]) => shortFormula(sumSquares, n)).sort((a, b) => b - a);
  const critical = spearmanCritical(level, n);
  const next = values.find((v) => v < (critical ?? 1.000001) - 1e-9);
  return { inside: critical === undefined ? 0 : pValue(critical, n), outside: pValue(next, n) };
};
const tableText = (p, n) => spearmanCritical(p, n).toFixed(4);
const tableValue = (p, n) => Number(tableText(p, n));
const sf = (value, figures = 3) => String(Number(value.toPrecision(figures)));
const dp = (value, places) => value.toFixed(places);
const six = (value) => dp(value, 6);
const exact = (value) => String(Number(value.toFixed(9)));
const nearBoundary = (value, figures) => {
  const scale = 10 ** (figures - 1 - Math.floor(Math.log10(Math.abs(value))));
  const scaled = Math.abs(value) * scale;
  return Math.abs((scaled - Math.floor(scaled)) - 0.5) < 1e-6;
};
const oneToN = (n) => Array.from({ length: n }, (_, i) => i + 1);

// ---- the data sets on the page ----------------------------------------------------------------------------------
const RUNNER_TIMES = [61.2, 58.9, 64.0, 59.5, 62.8];
const HEN_MASSES = [2.1, 1.8, 2.6, 2.3, 1.9, 2.8];
const HEN_EGGS = [22, 19, 25, 26, 17, 24];
const FADED_ONE = [34, 29, 41, 37, 25];
const RANK_EIGHT = [8.2, 7.5, 9.1, 6.8, 8.7];
const FAR_VALUE = [3, 6, 120, 7, 4];
const FADED_TWO = [oneToN(5), [3, 1, 2, 5, 4]];
const SIX_RANKS = [oneToN(6), [2, 3, 1, 6, 4, 5]];
const SEVEN_RANKS = [oneToN(7), [3, 1, 2, 4, 7, 6, 5]];
const SHARED_TWO = [12, 15, 15, 18, 20];
const BOOKS = [14, 11, 17, 11, 20, 16];
const SPELLING = [31, 27, 35, 29, 33, 30];
const FADED_THREE = [8, 5, 8, 3, 8, 10];
const TIE_THIRTY = [21, 30, 25, 17, 30, 19, 23];
const TIE_THREE = [4.1, 3.6, 4.4, 3.9, 4.4, 4.4, 5.2];
const TIED_RANKS = [[1, 2.5, 2.5, 4, 5], [2, 1, 3, 5, 4]];
const FAR_FIVE = [oneToN(5), [3, 5, 4, 6, 40]];
const FALLING = [[2, 5, 7, 11, 14], [90, 41, 30, 22, 17]];
const MIXED = [[3.2, 4.8, 2.9, 5.5, 4.1], [66, 61, 58, 73, 70]];
const ROSES = [[72, 65, 88, 59, 80, 91, 70, 77], [68, 70, 85, 61, 74, 88, 64, 79]];
const SHOPS = [[3, 5, 6, 8, 9, 11, 30], [12, 15, 9, 16, 13, 14, 45]];
const SLEEP = [[5.2, 6.1, 4.8, 6.4, 7.0, 5.5, 6.8], [44, 52, 40, 38, 55, 47, 52]];
/** Every sum of squared rank differences given with no ties, as [n, sum]: each must be one a ranking can give. */
const GIVEN_SUMS = [[6, 28], [9, 52], [10, 282], [8, 16], [10, 46], [8, 20], [7, 94], [7, 40], [9, 60]];
/** Every r_s printed for a test with no working, as [n, sum of squares behind it]. */
const PRINTED_RS = [[10, 64, '0.612'], [8, 150, '-0.786'], [8, 142, '-0.690']];

// ---- the questions --------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, '').replace(/<math[\s\S]*?<\/math>/g, (m) => m.replace(/<[^>]+>/g, '')),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);
const leftOffOne = (sumSquares, n) => (6 * sumSquares) / (n * (n * n - 1));
const sumFromRs = (rs, n) => ((1 - rs) * n * (n * n - 1)) / 6;

/** keys and wrongs as the page must print them; figures: the significant figures asked for (checked for boundaries). */
const CASES = [
  // warm-up and recap
  { q: 'Find the sum of the squares of 2', keys: [exact(sum([2, -1, 3, -4].map((v) => v * v)))], wrongs: [exact(sum([2, -1, 3, -4]) ** 2)] },
  { q: 'S_(xx)=16, S_(yy)=25 and S_(xy)=18', keys: [exact(18 / Math.sqrt(16 * 25))], wrongs: [exact(18 / (16 * 25))] },
  // lesson 1
  { q: '8.2, 7.5, 9.1, 6.8 and 8.7', keys: [exact(ranksOf(RANK_EIGHT)[4])], wrongs: [exact(RANK_EIGHT.length + 1 - ranksOf(RANK_EIGHT)[4])] },
  { q: 'what is the rank of 120', keys: [exact(ranksOf(FAR_VALUE)[2])], wrongs: ['120'] },
  // lesson 2
  { q: 'For 6 items with no tied ranks', keys: [exact(shortFormula(28, 6))], wrongs: [exact(leftOffOne(28, 6)), exact(1 - (6 * 28) / (6 * 5)), exact(1 - (6 * 28) / 35)] },
  { q: 'For 9 items with no tied ranks', keys: [sf(shortFormula(52, 9))], wrongs: [sf(leftOffOne(52, 9))], figures: 3 },
  { q: 'Six items have ranks 1, 2, 3, 4, 5, 6', keys: [exact(sumSquaredDifferences(...SIX_RANKS))], wrongs: [exact(sum(differences(...SIX_RANKS)))] },
  { q: 'Seven items have ranks', keys: [exact(spearmanShort(...SEVEN_RANKS))], wrongs: [exact(leftOffOne(sumSquaredDifferences(...SEVEN_RANKS), 7)), exact(shortFormula(sum(differences(...SEVEN_RANKS)), 7))] },
  // lesson 3
  { q: '21, 30, 25, 17, 30, 19 and 23', keys: [exact(ranksOf(TIE_THIRTY)[1])], wrongs: [exact(TIE_THIRTY.filter((v) => v < 30).length + 1)] },
  { q: '4.1, 3.6, 4.4, 3.9, 4.4, 4.4 and 5.2', keys: [exact(ranksOf(TIE_THREE)[2])], wrongs: ['4', '4.5'] },
  { q: 'Five items have ranks 1, 2.5, 2.5, 4, 5', keys: [sf(pmcc(...TIED_RANKS))], wrongs: [sf(shortFormula(sum(TIED_RANKS[0].map((x, i) => (x - TIED_RANKS[1][i]) ** 2)), 5))], figures: 3 },
  // lesson 4
  { q: 'For 10 items with no tied ranks', keys: [sf(shortFormula(46, 10))], wrongs: [sf(leftOffOne(46, 10))], figures: 3 },
  // lesson 5
  { q: 'x values 2, 5, 7, 11, 14', keys: [exact(spearmanShort(...FALLING))], wrongs: ['1'] },
  // flip it
  { q: 'For 7 items with no ties', keys: [exact(sumFromRs(-0.5, 7))], wrongs: [exact(sumFromRs(0.5, 7))] },
  { q: 'exactly the reverse order', keys: [exact(sumSquaredDifferences(oneToN(6), oneToN(6).reverse()))], wrongs: ['0'] },
  // mixed review
  { q: 'x values 3.2, 4.8, 2.9, 5.5, 4.1', keys: [exact(spearmanShort(...MIXED))], wrongs: [exact(leftOffOne(sumSquaredDifferences(...MIXED), 5)), exact(shortFormula(sum(differences(...MIXED)), 5))] },
  { q: 'For 8 items with no tied ranks', keys: [sf(shortFormula(20, 8))], wrongs: [sf(leftOffOne(20, 8))], figures: 3 },
  // exam style
  { q: 'between scent score and number sold, to 3', keys: [sf(spearmanShort(...ROSES))], wrongs: [sf(leftOffOne(sumSquaredDifferences(...ROSES), 8))], figures: 3 },
  { q: 'Spearman\u2019s rank correlation coefficient between floor area and sales', keys: [sf(spearmanShort(...SHOPS))], wrongs: [sf(leftOffOne(sumSquaredDifferences(...SHOPS), 7))], figures: 3 },
  { q: 'Find the product moment correlation coefficient between floor area and sales', keys: [sf(pmcc(...SHOPS))], wrongs: [sf(spearmanShort(...SHOPS))], figures: 3 },
  { q: '[2 marks] Find Spearman\u2019s rank correlation coefficient, to 3', keys: [sf(shortFormula(94, 7))], wrongs: [sf(leftOffOne(94, 7))], figures: 3 },
  { q: 'what rank do the two scores of 52 get', keys: [exact(ranksOf(SLEEP[1])[1])], wrongs: [exact(SLEEP[1].filter((v) => v < 52).length + 1)] },
  { q: 'Find Spearman\u2019s rank correlation coefficient as the product moment', keys: [sf(spearmanOfRanks(...SLEEP))], wrongs: [sf(shortFormula(sumSquaredDifferences(...SLEEP), SLEEP[0].length))], figures: 3 },
];

// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = taught.filter((q) => q.text.replace(/&rsquo;/g, '\u2019').includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.replace(/&rsquo;/g, '\u2019').includes(testCase.q));
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    for (const wrong of testCase.wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (testCase.figures) assert.ok(!nearBoundary(Number(testCase.keys[0]), testCase.figures), `${testCase.keys[0]} is near a rounding boundary`);
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0].replace('-', '')), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0].replace('-', '')), 'the solution gives the key');
  });
}

test('the data with ties are only in lesson 3 and the Edexcel exam question, and never in a test', () => {
  for (const values of [SHARED_TWO, BOOKS, FADED_THREE, TIE_THIRTY, TIE_THREE, TIED_RANKS[0], SLEEP[1]]) assert.ok(hasTies(values), String(values));
  for (const values of [RUNNER_TIMES, HEN_MASSES, HEN_EGGS, FADED_ONE, RANK_EIGHT, FAR_VALUE, ...FAR_FIVE, ...FALLING, ...MIXED, ...ROSES, ...SHOPS, SPELLING, SLEEP[0]]) {
    assert.ok(!hasTies(values), String(values));
  }
  // with no ties the short formula and the product moment coefficient of the ranks agree; with ties they do not
  for (const pair of [[HEN_MASSES, HEN_EGGS], MIXED, ROSES, SHOPS, FALLING]) assert.ok(Math.abs(spearmanShort(...pair) - spearmanOfRanks(...pair)) < 1e-12);
  for (const pair of [[BOOKS, SPELLING], SLEEP]) assert.notEqual(sf(spearmanShort(...pair)), sf(spearmanOfRanks(...pair)));
});

test('every shared rank in lesson 3 and the Edexcel question is a different one, so no question repeats an example', () => {
  const shared = [
    ranksOf(SHARED_TWO)[1], ranksOf(BOOKS)[1], ranksOf(FADED_THREE)[0], // the examples
    ranksOf(TIE_THIRTY)[1], ranksOf(TIE_THREE)[2], ranksOf(SLEEP[1])[1], // the questions
  ];
  assert.equal(new Set(shared).size, shared.length, shared.join(', '));
});

test('every sum of squared differences given with no ties is one that n ranks can give, and every printed r_s is a possible value', () => {
  for (const [n, given] of GIVEN_SUMS) assert.ok(spearmanSumSquaresCounts(n).has(given), `n = ${n}: no ranking gives ${given}`);
  for (const [n, sumSquares, printed] of PRINTED_RS) {
    assert.ok(spearmanSumSquaresCounts(n).has(sumSquares));
    assert.equal(shortFormula(sumSquares, n).toPrecision(3), printed);
    assert.ok(page.includes(`{m:r_s=${printed}}`), printed);
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, [
    [exact(ranksOf(FADED_ONE)[0]), exact(ranksOf(FADED_ONE)[2])],
    [exact(sumSquaredDifferences(...FADED_TWO)), exact(spearmanShort(...FADED_TWO))],
    [exact(ranksOf(FADED_THREE)[0]), exact(ranksOf(FADED_THREE)[5])],
    [sf(shortFormula(16, 8)), 'is'],
    [exact(sumSquaredDifferences(...FAR_FIVE)), exact(spearmanShort(...FAR_FIVE))],
    [exact(1 - 0.6), exact(sumFromRs(0.6, 10))],
  ]);
  assert.ok(shortFormula(16, 8) >= tableValue(0.05, 8), 'the faded test rejects');
  // the faded blank is not the printed critical value of lesson 4 nor Ann's slip in Spot the mistake
  assert.notEqual(sf(shortFormula(16, 8)), sf(tableValue(0.05, 7)));
  assert.notEqual(sf(shortFormula(16, 8)), sf(leftOffOne(40, 7)));
});

// ---- the numbers in the teaching text, solutions and mark schemes ------------------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const list = (values) => values.join(', ');
  const signed = (values) => values.map((v) => (v < 0 ? `{m:${v}}` : String(v))).join(', ');
  const judgeDifferences = JUDGE_ONE_RANKS.map((rank, i) => rank - JUDGE_TWO_RANKS[i]);
  const judgeSum = sum(judgeDifferences.map((d) => d * d));
  const books = ranksOf(BOOKS);
  const spelling = ranksOf(SPELLING);
  const square = (values) => sum(values.map((v) => v * v));
  const products = (xs, ys) => sum(xs.map((x, i) => x * ys[i]));
  const sleep = [ranksOf(SLEEP[0]), ranksOf(SLEEP[1])];
  const printed = [
    // lesson 1
    `the runners&rsquo; places are ${ranksOf(RUNNER_TIMES).join(', ').replace(/, (\d)$/, ' and $1')}`,
    `the mass ranks are ${list(ranksOf(HEN_MASSES))}`, `the egg ranks for A to F are ${list(ranksOf(HEN_EGGS))}`,
    `its two ranks are ${ranksOf(HEN_MASSES)[3]} and ${ranksOf(HEN_EGGS)[3]}`,
    `In order: 6.8, 7.5, 8.2, 8.7, 9.1. 8.7 is fourth`,
    // lesson 2
    `The differences ${signed(judgeDifferences)} add up to 0`, `<mo>&Sigma;</mo><msup><mi>d</mi><mn>2</mn></msup></math> = ${judgeSum}.`,
    `{m:n(n^2-1)=7*48=336}`, `{m:r_s=1-frac(6*10, 336)=1-frac(60, 336)}, which is {m:${six(shortFormula(judgeSum, 7))}}, or ${sf(shortFormula(judgeSum, 7))}`,
    `The differences are ${signed(differences(...FADED_TWO))}.`, `{m:r_s=1-frac(6*8, 120)=1-0.4=0.6}`,
    `{m:n(n^2-1)=6*35=210}, so {m:r_s=1-frac(168, 210)=1-0.8=0.2}`, `{m:n(n^2-1)=9*80=720}, so {m:r_s=1-frac(312, 720)=${six(shortFormula(52, 9))}}`,
    `The differences are ${signed(differences(...SIX_RANKS))}.`,
    `The differences are ${signed(differences(...SEVEN_RANKS))}, and their squares add up to ${sumSquaredDifferences(...SEVEN_RANKS)}. {m:r_s=1-frac(84, 336)=1-0.25=0.75}`,
    // lesson 3
    `The ranks are ${list(ranksOf(SHARED_TWO))}.`,
    `The {m:x} ranks for A to F are ${list(books)}.`, `The {m:y} ranks are ${list(spelling)}.`,
    `Each list of ranks adds up to ${sum(books)}, and {m:frac(21^2, 6)=${exact(sum(books) ** 2 / 6)}}. For the {m:x} ranks, {m:${books.map((r) => `${r}^2`).join('+')}=${square(books)}}, so {m:S_(xx)=90.5-73.5=${exact(S(books, books))}}. For the {m:y} ranks, {m:${spelling.map((r) => `${r}^2`).join('+')}=${square(spelling)}}, so {m:S_(yy)=${square(spelling)}-73.5=${exact(S(spelling, spelling))}}. For the products, {m:${books.map((r, i) => `${r}*${spelling[i]}`).join('+')}=${products(books, spelling)}}, so {m:S_(xy)=${products(books, spelling)}-73.5=${exact(S(books, spelling))}}`,
    `{m:r_s=frac(15, sqrt(17*17.5))=${six(spearmanOfRanks(BOOKS, SPELLING))}}, which is 0.870`,
    `The rank differences for A to F are ${signed(differences(BOOKS, SPELLING))}, and their squares add up to ${sumSquaredDifferences(BOOKS, SPELLING)}. The short formula would give {m:1-frac(6*4.5, 210)=${six(spearmanShort(BOOKS, SPELLING))}}`,
    `The ranks 2, 4, 4, 1, 4, 6 add up to 21`,
    `Each 4.4 gets {m:frac(4+5+6, 3)=5}`,
    `{m:S_(xx)=${square(TIED_RANKS[0])}-45=${exact(S(TIED_RANKS[0], TIED_RANKS[0]))}}, {m:S_(yy)=${square(TIED_RANKS[1])}-45=${exact(S(TIED_RANKS[1], TIED_RANKS[1]))}} and {m:S_(xy)=${products(...TIED_RANKS)}-45=${exact(S(...TIED_RANKS))}}. {m:r_s=frac(7, sqrt(95))=${six(pmcc(...TIED_RANKS))}}`,
    // lesson 4
    `there are {m:7*6*5*4*3*2*1=${factorial(7)}} orders`, `{m:frac(1, 24)}`,
    `{m:r_s=1-frac(1692, 990)=${six(shortFormula(282, 10))}}, which is {m:${sf(shortFormula(282, 10))}}`,
    `{m:r_s=1-frac(${6 * 16}, 504)=}`, `{m:r_s=${six(shortFormula(16, 8))}}, and ${dp(shortFormula(16, 8), 3)} is more than ${tableText(0.05, 8)}`,
    `{m:r_s=1-frac(276, 990)=${six(shortFormula(46, 10))}}`,
    `${factorial(4)} orders`, `about ${dp(1 / 24, 3)}`,
    // lesson 5
    `is 3, 6, 12, 24, 48, 96`, `Your calculator&rsquo;s paired-data mode gives {m:r=${sf(pmcc(CELL_HOURS, CELL_COUNTS))}}`,
    `The {m:y} ranks are ${list(ranksOf(FAR_FIVE[1]))}, so the rank differences are ${signed(differences(...FAR_FIVE))}.`,
    `{m:r_s=1-frac(12, 120)=0.9}`, `The product moment coefficient of the values is ${sf(pmcc(...FAR_FIVE))}`,
    `The {m:x} ranks are 1, 2, 3, 4, 5 and the {m:y} ranks are ${list(ranksOf(FALLING[1]))}. The differences are ${signed(differences(...FALLING))}, their squares add up to ${sumSquaredDifferences(...FALLING)}`,
    // flip it
    `{m:n(n^2-1)=8*63=504}`, `{m:frac(0.5*504, 6)=${exact(sumFromRs(0.5, 8))}}`,
    `The differences are ${signed(differences(oneToN(4), oneToN(4).reverse()))} and their squares add up to ${sumSquaredDifferences(oneToN(4), oneToN(4).reverse())}`, `{m:n(n^2-1)=4*15=60}, so {m:r_s=1-frac(6*20, 60)=1-frac(120, 60)=${exact(shortFormula(sumSquaredDifferences(oneToN(4), oneToN(4).reverse()), 4))}}`,
    `{m:frac(0.4*990, 6)=66}`, `{m:frac(1.5*336, 6)=84}`,
    `The differences are ${signed(differences(oneToN(6), oneToN(6).reverse()))}, and {m:25+9+1+1+9+25=70}`,
    `{m:frac(0.05*120, 6)=${exact(sumFromRs(0.95, 5))}}`,
    // spot the mistake
    `{m:r_s=frac(6*40, 336)=${sf(leftOffOne(40, 7))}}`, `{m:r_s=1-0.714=${sf(shortFormula(40, 7))}}`, `{m:r_s=1-frac(240, 336)=${six(shortFormula(40, 7))}}`,
    `{m:n(n-1)=72}`, `{m:r_s=1-5=${exact(1 - (6 * 60) / (9 * 8))}}`, `{m:r_s=1-frac(360, 720)=${exact(shortFormula(60, 9))}}`,
    // mixed review
    `The {m:x} ranks are ${list(ranksOf(MIXED[0]))} and the {m:y} ranks are ${list(ranksOf(MIXED[1]))}. The differences are ${signed(differences(...MIXED))}, and their squares add up to ${sumSquaredDifferences(...MIXED)}`,
    `{m:r_s=1-frac(120, 504)=${six(shortFormula(20, 8))}}`,
    // exam style
    `The score ranks for P to W are ${list(ranksOf(ROSES[0]))} and the sales ranks are ${list(ranksOf(ROSES[1]))}. The differences are ${signed(differences(...ROSES))}, and their squares add up to ${sumSquaredDifferences(...ROSES)}. {m:r_s=1-frac(48, 504)=${six(spearmanShort(...ROSES))}}`,
    `the sales ranks are ${list(ranksOf(SHOPS[1]))}. The differences are ${signed(differences(...SHOPS))}, and their squares add up to ${sumSquaredDifferences(...SHOPS)}. {m:r_s=1-frac(156, 336)=${six(spearmanShort(...SHOPS))}}`,
    `{m:S_(xx)=${six(S(SHOPS[0], SHOPS[0]))}}, {m:S_(yy)=${six(S(SHOPS[1], SHOPS[1]))}} and {m:S_(xy)=${six(S(...SHOPS))}}, so {m:r=${six(pmcc(...SHOPS))}}`,
    `{m:6*94=${6 * 94}} and {m:n(n^2-1)=7*48=336}, so {m:r_s=1-frac(564, 336)=${six(shortFormula(94, 7))}}, which is {m:${sf(shortFormula(94, 7))}}`,
    `then the two 52s in places 5 and 6, then 55. Each gets {m:frac(5+6, 2)=${exact(ranksOf(SLEEP[1])[1])}}`,
    `The sleep ranks are ${list(sleep[0])} and the score ranks are ${list(sleep[1])}. Each list adds up to ${sum(sleep[0])}, and {m:frac(28^2, 7)=${exact(sum(sleep[1]) ** 2 / 7)}}. For the ranks, {m:S_(xx)=${square(sleep[0])}-112=${exact(S(sleep[0], sleep[0]))}}, {m:S_(yy)=${square(sleep[1])}-112=${exact(S(sleep[1], sleep[1]))}} and {m:S_(xy)=${products(...sleep)}-112=${exact(S(...sleep))}}, so {m:r_s=frac(17, sqrt(28*27.5))=${six(spearmanOfRanks(...SLEEP))}}`,
    // why it works
    `{m:4+1+0+1+4=10=frac(5*24, 12)}`,
  ];
  for (const text of printed) assert.ok(page.includes(text), `the page should print: ${text}`);
  // the cell counts double every hour, and their ranks agree exactly
  assert.deepEqual(CELL_COUNTS, [3, 6, 12, 24, 48, 96]);
  assert.equal(spearmanShort(CELL_HOURS, CELL_COUNTS), 1);
  // the judges' table on the page is the figure's data, and every list of differences adds up to 0
  assert.ok(page.includes(`<tr><th scope="row">Judge 2</th>${JUDGE_TWO_RANKS.map((r) => `<td>${r}</td>`).join('')}</tr>`));
  for (const pair of [[JUDGE_ONE_RANKS, JUDGE_TWO_RANKS], FADED_TWO, SIX_RANKS, SEVEN_RANKS, MIXED, ROSES, SHOPS, SLEEP, [BOOKS, SPELLING]]) {
    assert.equal(sum(differences(...pair)), 0, String(pair));
  }
  // the ranks 1 to n have S = n(n^2 - 1)/12 (Why it works), and a tie makes it smaller
  for (const n of [5, 6, 7, 10]) assert.equal(S(oneToN(n), oneToN(n)), (n * (n * n - 1)) / 12);
  assert.ok(S(books, books) < S(oneToN(6), oneToN(6)));
});

test('every critical value quoted on the page is the generated table\'s value, and the decisions keep the 2%, p-value and table-edge rules', () => {
  // [r_s, n, one-tail level, the decision the page states]
  const decisions = [
    [shortFormula(10, 7), 7, 0.05, 'reject'], [shortFormula(282, 10), 10, 0.025, 'reject'], [shortFormula(16, 8), 8, 0.05, 'reject'],
    [shortFormula(64, 10), 10, 0.05, 'reject'], [shortFormula(150, 8), 8, 0.025, 'reject'], [shortFormula(142, 8), 8, 0.025, 'keep'],
    [spearmanShort(...ROSES), 8, 0.01, 'reject'], [shortFormula(94, 7), 7, 0.025, 'keep'],
  ];
  for (const [sampleRs, n, level, decision] of decisions) {
    const critical = tableValue(level, n);
    assert.ok(page.includes(tableText(level, n)), `the page quotes ${tableText(level, n)} for ${n} items at ${level}`);
    assert.equal(Math.abs(sampleRs) >= critical ? 'reject' : 'keep', decision, `r_s = ${sampleRs}, n = ${n}`);
    assert.ok(Math.abs(Math.abs(sampleRs) - critical) / critical > 0.02, `r_s = ${sampleRs} is within 2% of ${critical}`);
    assert.ok(Math.abs(pValue(sampleRs, n) - level) >= 0.005, `r_s = ${sampleRs}, n = ${n}: p-value ${pValue(sampleRs, n)} is within 0.005 of ${level}`);
  }
  // every cell the page reads or quotes sits clear of its level on both sides of the discrete edge
  const cells = [[0.05, 7], [0.025, 10], [0.05, 8], [0.05, 10], [0.025, 8], [0.01, 8], [0.05, 4], [0.01, 4], [0.025, 7], [0.05, 6]];
  for (const [level, n] of cells) {
    const { inside, outside } = edge(level, n);
    assert.ok(level - inside >= 0.0005 && outside - level >= 0.0005, `n = ${n} at ${level}: tails ${inside} and ${outside}`);
  }
  assert.equal(spearmanCritical(0.01, 4), undefined, 'no value is significant at 1% with 4 items');
  assert.equal(dp(pValue(1, 4), 3), dp(1 / 24, 3));
  // the wrong options quote real table values too
  for (const [level, n] of [[0.025, 10], [0.01, 8], [0.05, 8]]) assert.ok(page.includes(tableText(level, n)));
  // every four-figure decimal quoted as a critical value is one of the table's values
  const quoted = new Set([...page.replace(/\{table-[a-z-]+\}/g, '').matchAll(/critical value(?:s are| is)? (0\.\d{4})/g)].map((m) => m[1]));
  const fromTable = new Set(cells.filter(([level, n]) => spearmanCritical(level, n) !== undefined).map(([level, n]) => tableText(level, n)));
  for (const value of quoted) assert.ok(fromTable.has(value), `critical value ${value} is not one of the table's`);
  assert.ok(quoted.size >= 6, [...quoted].join(' '));
});

test('no r_s compared with a critical value is within 0.005 of it (every "a is less/more than b" on the page)', () => {
  const comparisons = [...page.matchAll(/(?<![=.\d])(0\.\d+) is (less|more) than (0\.\d+)/g)].map((m) => [Number(m[1]), m[2], Number(m[3])]);
  assert.ok(comparisons.length >= 8, `${comparisons.length} comparisons found`);
  for (const [value, word, against] of comparisons) {
    assert.ok(Math.abs(value - against) >= 0.005, `${value} against ${against}`);
    assert.equal(value < against, word === 'less', `${value} is ${word} than ${against}`);
  }
});

// ---- mark schemes, board line, conventions, the figures -----------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 10);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [7, 6, 5, 3]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
});

test('the board line names the three boards, and the tied-ranks lesson and question say they are for Edexcel', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the minor/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|Further Statistics 1/);
  assert.match(page, /<h2>3\. Tied ranks \[Edexcel\]<\/h2>\s*<p>This lesson is for Edexcel\. OCR A and OCR MEI leave tied ranks out/);
  assert.match(page, /<h3>Question 4 \(3 marks\) \[Edexcel\]<\/h3>/);
  // tied values appear nowhere outside lesson 3, the Edexcel exam question and Why it works
  const lessonThree = /<h2>3\. Tied ranks[\s\S]*?<h2>4\. /.exec(page)[0];
  const rest = page.replace(lessonThree, '').replace(/<h3>Question 4 \(3 marks\) \[Edexcel\][\s\S]*?<\/section>/, '');
  assert.doesNotMatch(rest, /\b\d\.5, \d\.5\b/);
});

test('the letters keep one meaning each: r is the product moment coefficient, r_s the rank one, d a rank difference', () => {
  assert.doesNotMatch(page, /\{m:[^}]*rho/, 'no rho on this page: hypotheses are in words');
  assert.doesNotMatch(page, /\{m:d=/, 'd is never given a value of its own');
  for (const m of page.matchAll(/\{m:r=([^}]*)\}/g)) assert.match(m[1], /^0\.9(06|56612)$|^frac\(18/, `r = ${m[1]} is a product moment value`);
});

test('the hypotheses are about association, conclusions use the course wording, and nothing is "accepted" or "proved"', () => {
  assert.ok((page.match(/There is evidence at the \d+(\.\d)?% level to suggest/gi) ?? []).length >= 3);
  assert.ok((page.match(/not enough evidence at the \d+(\.\d)?% level to suggest/gi) ?? []).length >= 2);
  assert.ok((page.match(/\{m:H_0\}: there is no association/g) ?? []).length >= 4);
  assert.doesNotMatch(page, /accept \{m:H_0\}/i);
  assert.doesNotMatch(page, /\bprove[sd]?\b/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i, 'the course is not called a book on the page');
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page links back to the product moment page and the A-level Statistics correlation page', () => {
  assert.match(page, /<a href="product-moment-correlation\.html">/);
  assert.match(page, /<a href="\.\.\/a-level-statistics\/hypothesis-correlation\.html">/);
});

test('the glossary terms are the page words this topic owns, and every term is used on the page', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the page prints the Spearman table once, inside a box, and no other table', () => {
  assert.deepEqual([...page.matchAll(/\{table-([a-z-]+)\}/g)].map((m) => m[1]), ['spearman']);
  assert.match(page, /<details[^>]*><summary>The table of critical values of Spearman&rsquo;s rank correlation coefficient<\/summary>\s*\{table-spearman\}\s*<\/details>/);
});

test('the figures are drawn from the page\'s data', () => {
  const pointsOf = (svg) => [...svg.matchAll(/<circle class="pt" data-x="([\d.]+)" data-y="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(pointsOf(FIGURES['spearman-rank-ranks']()), JUDGE_ONE_RANKS.map((x, i) => [x, JUDGE_TWO_RANKS[i]]));
  assert.deepEqual(pointsOf(FIGURES['spearman-rank-curve']()), CELL_HOURS.map((x, i) => [x, CELL_COUNTS[i]]));
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  // no figure description gives a coefficient away
  for (const make of Object.values(FIGURES)) assert.doesNotMatch(/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(make())[1], /\d\.\d|coefficient/);
});

test('no glossary example uses the numbers of a question on the page (a linked term would give the answer away)', () => {
  const numbersOf = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const entry of GLOSSARY_ENTRIES) {
    const exampleNumbers = new Set(numbersOf(entry.example).map(Math.abs));
    for (const q of questions) {
      const shared = [...new Set(numbersOf(q.text).map(Math.abs))].filter((n) => exampleNumbers.has(n) && n !== 0 && n !== 1);
      assert.ok(shared.length < 3, `${entry.id} shares ${shared.join(', ')} with: ${q.text.slice(0, 60)}`);
    }
  }
});

test('the race, the tied values and the curve are ranked by position, and equal values share the mean of their places', () => {
  const rankOf = (value, values) => values.filter((other) => other < value).length + (values.filter((other) => other === value).length + 1) / 2;
  for (const name of ['race', 'tied']) {
    const svg = FIGURES[`spearman-rank-${name}`]();
    const values = numberDataOf(svg, 'value');
    assert.deepEqual(numberDataOf(svg, 'rank'), values.map((value) => rankOf(value, values)), name);
  }
  const curveRanks = FIGURES['spearman-rank-curve-ranks']();
  assert.deepEqual(numberDataOf(curveRanks, 'x'), CELL_HOURS.map((hours) => rankOf(hours, CELL_HOURS)));
  assert.deepEqual(numberDataOf(curveRanks, 'y'), CELL_COUNTS.map((count) => rankOf(count, CELL_COUNTS)));
});
