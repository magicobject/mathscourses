// The Wilcoxon rank-sum test topic page (src/pages/courses/further-statistics/wilcoxon-rank-sum.html): every answer key,
// wrong-answer value, faded blank, rank sum, W, probability and z is recomputed here from the data in the question (not
// read back from the page). Rank sums come from ranking the two samples together; tail probabilities are counted from
// all C(m + n, m) equally likely choices of ranks (rankSumCounts); critical values are the generated table's
// (rankSumCritical, normalUpper). Every decision keeps the course rules: a statistic not within 2% of its critical value,
// a tail probability at least 0.005 from its level, and every table cell the page uses to decide or teach at least
// 0.0005 from its level on both sides of the discrete edge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { rankSumCounts, rankSumCritical, normalUpper, normalCdf } from '../scripts/fstats-distributions.mjs';
import { FIGURES, CONKERS_TREE_A, CONKERS_TREE_B } from '../src/book/fstats/figures/wilcoxon-rank-sum.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/wilcoxon-rank-sum.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/wilcoxon-rank-sum.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, textDataOf } from '../test/support/fstats-figure-readings.mjs';

const pageFolder = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics');
const page = readFileSync(join(pageFolder, 'wilcoxon-rank-sum.html'), 'utf8').replace(/\r\n/g, '\n'); // CRLF on a Windows checkout

// ---- independent working --------------------------------------------------------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
/** Rank the smaller sample among both samples together (no two values are equal on this page, which a test checks). */
function rankSum(smaller, other) {
  const all = [...smaller, ...other];
  const rankOf = (v) => all.filter((x) => x < v).length + 1;
  const [m, n] = [smaller.length, other.length];
  const R = sum(smaller.map(rankOf));
  return { m, n, R, reflected: m * (m + n + 1) - R, W: Math.min(R, m * (m + n + 1) - R), otherSum: ((m + n) * (m + n + 1)) / 2 - R, ranks: smaller.map(rankOf) };
}
const triangle = (k) => (k * (k + 1)) / 2;
const reflect = (R, m, n) => m * (m + n + 1) - R;
const choose = (a, b) => (b === 0 ? 1 : (choose(a - 1, b - 1) * a) / b);
/** P(R_m <= w) if H0 is true, counted from all C(m + n, m) equally likely choices of ranks. */
const tail = (w, m, n) => sum(rankSumCounts(m, n).slice(0, w + 1)) / choose(m + n, m);
const meanR = (m, n) => (m * (m + n + 1)) / 2;
const varianceR = (m, n) => (m * n * (m + n + 1)) / 12;
const zOf = (W, m, n, correction = 0.5) => (W + correction - meanR(m, n)) / Math.sqrt(varianceR(m, n));
const dp = (value, places) => value.toFixed(places);
const four = (value) => dp(value, 4);
const six = (value) => dp(value, 6);
const sf = (value, figures = 3) => String(Number(value.toPrecision(figures)));
const exact = (value) => String(Number(value.toFixed(9)));
/** How far a value sits from a rounding boundary, as a fraction of the last digit kept (0.5 is the boundary). */
const boundaryGap = (value, digits, kind) => {
  const scale = kind === 'dp' ? 10 ** digits : 10 ** (digits - 1 - Math.floor(Math.log10(Math.abs(value))));
  const scaled = Math.abs(value) * scale;
  return Math.abs((scaled - Math.floor(scaled)) - 0.5);
};

// ---- the data sets on the page ----------------------------------------------------------------------------------
const LETTERS_SMALLER = [12, 19];
const LETTERS_OTHER = [15, 21, 24];
const RANK_WARM_UP = [31, 17, 26, 40, 12, 35];
const VARNISH_P = [41, 56, 38, 47];
const VARNISH_Q = [52, 63, 49, 58, 44, 61];
const FADED_A = [2.4, 3.1, 1.7];
const FADED_B = [2.9, 3.6, 2.0, 4.2, 3.3];
const CRABS_FIRST = [6.4, 8.1, 7.3];
const CRABS_SECOND = [5.9, 8.8, 7.7, 6.9, 9.2];
const WALNUTS_P = [10.8, 13.5, 9.9, 12.9, 11.2, 14.1];
const WALNUTS_Q = [11.6, 9.4, 12.3, 10.1];
const PLANES_A = [10.4, 8.9, 11.6, 9.9];
const PLANES_B = [7.2, 9.8, 6.5, 8.1, 9.3, 12.0];
const SNAILS_A = [4.1, 7.0, 3.2, 6.3];
const SNAILS_B = [7.4, 5.1, 8.8, 6.9, 9.5, 7.9, 8.2];
const SNAKES_P = [612, 548, 705, 671, 590, 739];
const SNAKES_Q = [566, 634, 527, 689, 602, 655, 718, 581];
const GLOSSARY_SMALLER = [40, 70];
const GLOSSARY_OTHER = [50, 60, 80];

const letters = rankSum(LETTERS_SMALLER, LETTERS_OTHER);
const varnish = rankSum(VARNISH_P, VARNISH_Q);
const fadedRanks = rankSum(FADED_A, FADED_B);
const conkers = rankSum(CONKERS_TREE_A, CONKERS_TREE_B);
const crabs = rankSum(CRABS_FIRST, CRABS_SECOND);
const walnuts = rankSum(WALNUTS_Q, WALNUTS_P);
const planes = rankSum(PLANES_A, PLANES_B);
const snails = rankSum(SNAILS_A, SNAILS_B);
const snakes = rankSum(SNAKES_P, SNAKES_Q);

// ---- the questions --------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, '').replace(/&rsquo;/g, '’'),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

/** keys and wrongs as the page must print them; accuracy: [digits, 'dp' | 'sf'] for a rounded key. */
const CASES = [
  // warm-up and recap
  { q: 'What rank does 26 get', keys: [String([...RANK_WARM_UP].sort((a, b) => a - b).indexOf(26) + 1)], wrongs: [String([...RANK_WARM_UP].sort((a, b) => b - a).indexOf(26) + 1)] },
  { q: 'The ranks 1 to 8 are split', keys: [String(triangle(8) - 11)], wrongs: [String(triangle(7) - 11)] },
  { q: 'Find P(Z<-1.8)', keys: [four(normalCdf(-1.8))], wrongs: [four(1 - normalCdf(-1.8))], accuracy: [4, 'dp'] },
  // lesson 2
  { q: 'shell widths', keys: [String(crabs.R)], wrongs: [String(triangle(3))] },
  { q: 'samples of 5 and 9 values', keys: [String(triangle(14))], wrongs: [String(triangle(13))] },
  { q: 'walnuts from shop P', keys: [String(walnuts.R)], wrongs: [String(walnuts.otherSum)] },
  // lesson 3
  { q: 'n=9 and R_m=70', keys: [String(reflect(70, 6, 9))], wrongs: ['70'] },
  // lesson 4
  { q: 'm=14 and n=16. Find the mean', keys: [exact(meanR(14, 16))], wrongs: [exact(2 * meanR(14, 16))] },
  { q: 'm=12 and n=16. Find the variance', keys: [exact(varianceR(12, 16))], wrongs: [exact((12 * 16 * 28) / 12)] },
  { q: 'n=15 and W=150', keys: [sf(zOf(150, 13, 15))], wrongs: [sf(zOf(150, 13, 15, 0))], accuracy: [3, 'sf'] },
  // flip it
  { q: 'n=6 and R_m=23', keys: [String(triangle(11) - 23)], wrongs: [String(triangle(10) - 23)] },
  { q: 'rejects when R_m is at most 11', keys: [String(triangle(9) - 11)], wrongs: [String(triangle(8) - 11)] },
  { q: 'rejects when R_m is at most 7', keys: [four(tail(7, 3, 5))], wrongs: [four(tail(6, 3, 5))], accuracy: [4, 'dp'] },
  // mixed review
  { q: 'paper aeroplanes', keys: [String(planes.W)], wrongs: [String(planes.R)] },
  { q: 'n=14 and W=93', keys: [sf(zOf(93, 11, 14))], wrongs: [sf(zOf(93, 11, 14, 0))], accuracy: [3, 'sf'] },
  { q: 'n=10 and R_m=98', keys: [String(reflect(98, 8, 10))], wrongs: ['98'] },
  // exam style
  { q: 'Find the value of R_m, the sum of the ranks of the smaller sample', keys: [String(snails.R)], wrongs: [String(triangle(11) - snails.R)] },
  { q: 'Find the value of the Wilcoxon rank-sum statistic W', keys: [String(snakes.W)], wrongs: [String(snakes.R)] },
  { q: 'find z, to 3 significant figures. Type the answer', keys: [sf(zOf(reflect(330, 15, 18), 15, 18))], wrongs: [sf(-zOf(reflect(330, 15, 18), 15, 18)), sf(zOf(reflect(330, 15, 18), 15, 18, 0))], accuracy: [3, 'sf'] },
  { q: 'smallest sum of the ranks of the kind B kites', keys: [String(triangle(13) - 29)], wrongs: [String(reflect(29, 6, 7))] },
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
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    for (const wrong of testCase.wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (testCase.accuracy) {
      const [digits, kind] = testCase.accuracy;
      if (kind === 'sf') assert.doesNotMatch(testCase.keys[0], /\.\d*0$/, 'no 3 s.f. key ends in 0');
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0].replace('-', '')), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0].replace('-', '')), 'the solution gives the key');
  });
}

test('every rounded key and blank is clear of a rounding boundary in its unrounded value', () => {
  const unrounded = [[normalCdf(-1.8), 4, 'dp'], [zOf(150, 13, 15), 3, 'sf'], [tail(7, 3, 5), 4, 'dp'], [zOf(93, 11, 14), 3, 'sf'], [zOf(180, 15, 18), 3, 'sf'],
    [zOf(120, 12, 15), 3, 'sf'], [7 / 210, 4, 'dp'], [7 / 165, 4, 'dp'], [normalCdf(-1.5), 4, 'dp']];
  for (const [value, digits, kind] of unrounded) assert.ok(boundaryGap(value, digits, kind) > 0.001, `${value} is near a rounding boundary`);
});

// ---- the faded examples ---------------------------------------------------------------------------------------
test('every faded blank is recomputed', () => {
  const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(fadedBlanks, [
    ['7', '9'],
    [String(fadedRanks.R), String(fadedRanks.otherSum)],
    [String(4 * 11), String(Math.min(30, reflect(30, 4, 6)))],
    [exact(meanR(12, 12)), exact(varianceR(12, 12))],
    ['independent', 'rank-sum'],
    [String(triangle(11) - 9), four(tail(9, 3, 8))],
  ]);
  assert.equal(choose(11, 3) * tail(9, 3, 8), 7, 'the seven sets listed in the faded Flip it example');
});

// ---- the numbers in the teaching text, solutions and check-lines -------------------------------------------------
test('the numbers printed in the lessons, worked examples and solutions are the recomputed ones', () => {
  const inOrder = (smaller, other, a, b) => [...smaller.map((v) => [v, a]), ...other.map((v) => [v, b])].sort((x, y) => x[0] - y[0]).map(([v, s]) => `${Number.isInteger(v) && v < 20 ? v.toFixed(1) : v} (${s})`).join(', ');
  const printed = [
    `its ranks add up to 1 + 3 = ${letters.R}`,
    `{m:R_m=${varnish.ranks.slice().sort((a, b) => a - b).join('+')}=${varnish.R}}`, `which add up to ${varnish.otherSum}, and {m:${varnish.R}+${varnish.otherSum}=55=frac(10*11, 2)}`,
    `All ten times in order: ${inOrder(VARNISH_P, VARNISH_Q, 'P', 'Q').replace(/\.0 /g, ' ')}.`,
    `Sample A has ranks ${fadedRanks.ranks.slice().sort((a, b) => a - b).join(', ').replace(/, (\d+)$/, ' and $1')}`,
    `All twelve in order: ${inOrder(CONKERS_TREE_A, CONKERS_TREE_B, 'A', 'B')}.`,
    `Its ranks are ${conkers.ranks.slice().sort((a, b) => a - b).join(', ').replace(/, (\d+)$/, ' and $1')}, so {m:R_m=${conkers.R}}`,
    `{m:m(m+n+1)-R_m=5*13-${conkers.R}=${conkers.reflected}}`, `so {m:W=${conkers.W}}`,
    `{m:R_m} is on average {m:12*14=${meanR(12, 15)}}`,
    `{m:m(m+n+1)-R_m=12*28-120=${reflect(120, 12, 15)}}`, `Mean {m:frac(12*28, 2)=${meanR(12, 15)}}. Variance {m:frac(12*15*28, 12)=${varianceR(12, 15)}}`,
    `{m:z=frac(120+0.5-168, sqrt(420))=frac(-47.5, ${six(Math.sqrt(420))})=${six(zOf(120, 12, 15))}}, which is {m:${sf(zOf(120, 12, 15))}}`,
    `{m:sqrt(300)=${six(Math.sqrt(300))}}`, `{m:P(Z<-1.5)=${four(normalCdf(-1.5))}}`,
    `{m:frac(10*11, 2)=55}`, `{m:frac(7, 210)=${six(7 / 210)}}, which is ${four(7 / 210)}`, `{m:nCr(10, 4)=${choose(10, 4)}}`,
    `{m:frac(11*12, 2)=66}`, `{m:nCr(11, 3)=${choose(11, 3)}}`, `{m:frac(7, 165)=${six(7 / 165)}}, which is ${four(7 / 165)}`,
    `{m:P(Z<-1.8)=${six(normalCdf(-1.8))}}`,
    `have ranks ${crabs.ranks.slice().sort((a, b) => a - b).join(', ').replace(/, (\d+)$/, ' and $1')}, so {m:R_m=${crabs.R}}`,
    `have ranks ${walnuts.ranks.slice().sort((a, b) => a - b).join(', ').replace(/, (\d+)$/, ' and $1')}, so {m:R_m=${walnuts.R}}`,
    `{m:frac(14*31, 2)=frac(434, 2)=${meanR(14, 16)}}`, `{m:frac(12*16*29, 12)=16*29=${varianceR(12, 16)}}`,
    `Mean {m:frac(13*29, 2)=${meanR(13, 15)}}, variance {m:frac(13*15*29, 12)=${varianceR(13, 15)}}. {m:z=frac(150.5-188.5, sqrt(471.25))=${six(zOf(150, 13, 15))}}`,
    `{m:frac(2, 56)=${six(tail(7, 3, 5))}}`,
    `{m:R_m>=75-22=${reflect(22, 5, 9)}}`,
    `Design A&rsquo;s distances have ranks ${planes.ranks.slice().sort((a, b) => a - b).join(', ').replace(/, (\d+)$/, ' and $1')}, so {m:R_m=${planes.R}}. {m:m(m+n+1)-R_m=4*11-${planes.R}=${planes.W}}`,
    `Mean {m:frac(11*26, 2)=${meanR(11, 14)}}, variance {m:frac(11*14*26, 12)=${six(varianceR(11, 14))}}. {m:z=frac(93.5-143, sqrt(333.666667))=${six(zOf(93, 11, 14))}}`,
    `{m:m(m+n+1)=8*19=152}, and {m:152-98=${reflect(98, 8, 10)}}`,
    `Garden A has ranks ${snails.ranks.slice().sort((a, b) => a - b).join(', ').replace(/, (\d+)$/, ' and $1')}, so {m:R_m=${snails.R}}`, `{m:m(m+n+1)-R_m=4*12-${snails.R}=${snails.reflected}}`,
    `Area P has ranks ${snakes.ranks.slice().sort((a, b) => a - b).join(', ').replace(/, (\d+)$/, ' and $1')}, so {m:R_m=${snakes.R}}. {m:m(m+n+1)-R_m=6*15-${snakes.R}=${snakes.reflected}}`,
    `{m:m(m+n+1)-R_m=15*34-330=${reflect(330, 15, 18)}}`, `Mean {m:frac(15*34, 2)=${meanR(15, 18)}}, variance {m:frac(15*18*34, 12)=${varianceR(15, 18)}}. {m:z=frac(180.5-255, sqrt(765))=${six(zOf(180, 15, 18))}}`,
    `{m:frac(13*14, 2)=91}`, `{m:91-29=62}`, `{m:m(m+n+1)-R_m=6*14-33=${reflect(33, 6, 7)}}`,
    `{m:5*12-45=${reflect(45, 5, 6)}}`, `{m:m(m+n+1)-R_m=6*16-70=96-70=26}`,
    `{m:1+2+3+4+5=15=frac(5*6, 2)}`,
  ];
  for (const text of printed) assert.ok(page.includes(text), `the page should print: ${text}`);
  // the sets listed in the Flip it examples are exactly the sets with a sum at most the critical value
  const setsUpTo = (size, maxRank, limit) => {
    const found = [];
    const walk = (start, chosen) => { if (chosen.length === size) { if (sum(chosen) <= limit) found.push(chosen); return; } for (let r = start; r <= maxRank; r += 1) walk(r + 1, [...chosen, r]); };
    walk(1, []);
    return found;
  };
  for (const [size, maxRank, limit] of [[4, 10, 13], [3, 11, 9], [3, 8, 7]]) {
    const sets = setsUpTo(size, maxRank, limit);
    assert.equal(sets.length, sum(rankSumCounts(size, maxRank - size).slice(0, limit + 1)));
    for (const set of sets) assert.ok(page.includes(`{${set.join(', ')}}`), `the set {${set.join(', ')}}`);
  }
  assert.deepEqual([letters.R, letters.reflected], [4, 8]);
  assert.deepEqual([rankSum(GLOSSARY_SMALLER, GLOSSARY_OTHER).ranks, rankSum(GLOSSARY_SMALLER, GLOSSARY_OTHER).R], [[1, 4], 5]);
  assert.match(GLOSSARY_ENTRIES[0].example, /get ranks 1 and 4, so their rank sum R_m is 1 \+ 4\./);
});

// ---- ties and the decisions ---------------------------------------------------------------------------------
test('no data set has two equal values, so no rank is tied', () => {
  for (const [first, second] of [[LETTERS_SMALLER, LETTERS_OTHER], [VARNISH_P, VARNISH_Q], [FADED_A, FADED_B], [CONKERS_TREE_A, CONKERS_TREE_B], [CRABS_FIRST, CRABS_SECOND],
    [WALNUTS_P, WALNUTS_Q], [PLANES_A, PLANES_B], [SNAILS_A, SNAILS_B], [SNAKES_P, SNAKES_Q], [GLOSSARY_SMALLER, GLOSSARY_OTHER], [RANK_WARM_UP, []]]) {
    const all = [...first, ...second];
    assert.equal(new Set(all).size, all.length, `tied values in ${all}`);
  }
});

test('every critical value is the generated table\'s, and every decision keeps the 2%, tail and table-edge rules', () => {
  // [W, m, n, one-tail level of the column, the decision the page states]
  const decisions = [[conkers.W, 5, 7, 0.05, 'reject'], [42, 7, 9, 0.025, 'keep'], [22, 5, 8, 0.025, 'keep'], [snails.W, 4, 7, 0.05, 'reject'],
    [snakes.W, 6, 8, 0.025, 'keep'], [33, 6, 7, 0.05, 'keep'], [reflect(45, 5, 6), 5, 6, 0.025, 'reject'], [30, 5, 7, 0.05, 'keep']];
  for (const [W, m, n, level, decision] of decisions) {
    const critical = rankSumCritical(level, m, n);
    assert.equal(W <= critical ? 'reject' : 'keep', decision, `W = ${W}, m = ${m}, n = ${n}`);
    assert.ok(Math.abs(W - critical) / critical > 0.02, `W = ${W} is within 2% of ${critical}`);
    assert.ok(Math.abs(tail(W, m, n) - level) >= 0.005, `W = ${W}: tail ${tail(W, m, n)} is within 0.005 of ${level}`);
  }
  // the data lean the way H1 says in every one-tailed decision: conkers and snails low, so W = R_m
  assert.equal(conkers.W, conkers.R);
  assert.equal(snails.W, snails.R);
  // [z, critical value, decision]
  for (const [z, critical, decision] of [[zOf(120, 12, 15), -normalUpper(0.025), 'reject'], [-2.31, -normalUpper(0.025), 'reject'], [zOf(180, 15, 18), -normalUpper(0.01), 'reject']]) {
    assert.equal(z < critical ? 'reject' : 'keep', decision, `z = ${z}`);
    assert.ok(Math.abs(z - critical) / Math.abs(critical) > 0.02, `z = ${z} is within 2% of ${critical}`);
  }
  // every rank-sum table cell the page reads or quotes, [level, m, n, printed]
  const cells = [[0.05, 5, 7, 21], [0.025, 6, 8, 29], [0.05, 7, 10, 45], [0.025, 7, 10, 42], [0.01, 7, 10, 39], [0.025, 7, 9, 40], [0.05, 7, 9, 43], [0.05, 4, 6, 13], [0.05, 3, 8, 9],
    [0.025, 4, 5, 11], [0.025, 5, 9, 22], [0.025, 5, 8, 21], [0.05, 5, 8, 23], [0.05, 4, 7, 14], [0.05, 6, 7, 29], [0.025, 5, 6, 18], [0.05, 3, 5, 7]];
  for (const [level, m, n, printed] of cells) {
    const critical = rankSumCritical(level, m, n);
    assert.equal(critical, printed, `m = ${m}, n = ${n}, ${level}`);
    // every cell the page uses, including the wrong options' cells, sits clear of the level on both sides
    assert.ok(level - tail(critical, m, n) >= 0.0005 && tail(critical + 1, m, n) - level >= 0.0005, `m = ${m}, n = ${n} at ${level}`);
  }
  // the normal percentage points quoted
  for (const [p, printed] of [[0.05, '1.6449'], [0.01, '2.3263'], [0.025, '1.96']]) assert.ok(page.includes(printed) && normalUpper(p).toFixed(printed.length - 2) === printed, printed);
  // the actual significance levels of the Flip it examples
  assert.equal(tail(13, 4, 6), 7 / 210);
  assert.equal(tail(9, 3, 8), 7 / 165);
});

test('the rank-sum table agrees with the OCR A booklet entries recorded in the fixture, and is read only in multiple choice', () => {
  const fixture = JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', 'fstats-critical-values.json'), 'utf8'));
  assert.ok(fixture.rankSumCritical.values.length >= 15);
  for (const [p, m, n, printed] of fixture.rankSumCritical.values) assert.equal(rankSumCritical(p, m, n) ?? null, printed, `${p}, m = ${m}, n = ${n}`);
  assert.deepEqual([...page.matchAll(/\{table-([a-z-]+)\}/g)].map((m) => m[1]), ['wilcoxon-rank-sum', 'normal-points']);
  assert.match(page, /<details class="table-box"><summary>The table of critical values of the Wilcoxon rank-sum statistic<\/summary>\s*\{table-wilcoxon-rank-sum\}\s*<\/details>/);
  for (const q of typed) assert.doesNotMatch(q.text, /Use the table/);
  assert.equal(questions.filter((q) => /Use the table/.test(q.text)).length, 3);
});

// ---- mark schemes, boards, letters, wording ------------------------------------------------------------------------
test('four exam questions, one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [5, 6, 6, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
});

test('the board line and the board tags agree with the syllabus: OCR A only, every lesson says so', () => {
  const syllabus = readFileSync(join(import.meta.dirname, '..', 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /\| `wilcoxon-rank-sum` \| \*\*The Wilcoxon rank-sum test\.\*\* \| testing \| `sign-wilcoxon` \| ocr \| OCR 5\.07/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^OCR A only \(section 5\.07\)/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|Edexcel|MEI/);
  assert.match(page, /<p><b>Who needs this page\.<\/b> This page is for OCR A only\. AQA, Edexcel and OCR MEI do not list the rank-sum test, so students of those boards can skip it\./);
  const lessons = [...page.matchAll(/<h2>(\d\. [^<]*)<\/h2>/g)].map((m) => m[1]);
  assert.deepEqual(lessons, ['1. Two independent samples, no normal assumption', '2. Ranking the two samples together', '3. The test statistic and its table', '4. A normal approximation', '5. Which test?']);
  for (const n of [1, 2, 3, 4, 5]) assert.match(page, new RegExp(`<h2>${n}\\. [^<]*</h2>\\s*<p class="muted">This lesson is for OCR A\\. The other boards do not list it, so their students can skip it\\.</p>`));
  assert.match(page, /<h2>Flip it[^<]*<\/h2>\s*<p class="muted">This section is for OCR A\. The other boards do not list it, so their students can skip it\.<\/p>/);
});

test('every letter is in the letters paragraph, after a number example, and keeps one meaning', () => {
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(page)[1];
  assert.ok(lettersParagraph.indexOf('For example') < lettersParagraph.indexOf('{m:m}'), 'a number example comes before the letters');
  for (const letter of ['{m:m}', '{m:n}', '{m:R_m}', '{m:k}', '{m:W}', '{m:Z}', '{m:z}', '{m:H_0}', '{m:H_1}']) assert.ok(lettersParagraph.includes(letter), letter);
  assert.match(lettersParagraph, /\{m:R_m\} is the sum of the ranks of the smaller sample/);
  assert.match(lettersParagraph, /\{m:W\} is the smaller of \{m:R_m\} and \{m:m\(m\+n\+1\)-R_m\}/);
  // no other single maths letter is used (k is the dummy rank in Why it works); W never means a signed-rank sum here
  const used = new Set([...page.matchAll(/\{m:([^}]*)\}/g)].flatMap((m) => m[1].replace(/frac|sqrt|sim|nCr|N\(/g, ' ').replace(/R_m/g, 'R').match(/\b[A-Za-z]\b/g) ?? []));
  for (const letter of used) assert.ok(['m', 'n', 'R', 'W', 'Z', 'z', 'H', 'P', 'k'].includes(letter), `letter ${letter}`);
  assert.doesNotMatch(page, /W<sub>|\{m:T\}/, 'no signed-rank sums or T on this page, so W keeps one meaning');
  // the review's wording fixes
  assert.match(page, /OCR A does not set tied ranks\./);
  assert.match(page, /If the data lean the other way, do not reject \{m:H_0\}\./);
  assert.match(page, /check your formulae booklet\./);
  assert.match(page, /psychology and biology often use it/);
  // the smaller sample is the one summed, and the page says why
  assert.match(page, /Why the smaller sample\? The table is set out for the smaller sample&rsquo;s sum\. And nothing is lost/);
});

test('solutions state hypotheses about the population medians, conclusions use the course wording, nothing is "accepted"', () => {
  const workings = [...page.matchAll(/<div class="solution">[\s\S]*?<\/div>|<ol class="steps">[\s\S]*?<\/ol>/g)].map((m) => m[0]).join(' ');
  const hypotheses = [...workings.matchAll(/(?:^|>|\. )\{m:H_0\}: ([^.]*)\./g)].map((m) => m[1]);
  assert.ok(hypotheses.length >= 9, String(hypotheses.length));
  for (const h of hypotheses) assert.match(h, /^the (two )?population median/, h);
  // every solution or worked example that reaches a decision states its hypotheses first
  const beforeSpotTheMistake = page.split('<h2>Spot the mistake</h2>')[0];
  const mixedAndAfter = page.split('<h2>Check your knowledge: mixed review</h2>')[1];
  for (const block of [...(beforeSpotTheMistake + mixedAndAfter).matchAll(/<div class="solution">[\s\S]*?<\/div>|<div class="worked">[\s\S]*?<\/div>/g)].map((m) => m[0])) {
    if (/(do not reject|so reject) \{m:H_0\}/i.test(block)) assert.match(block, /\{m:H_0\}: the/, block.slice(0, 80));
  }
  assert.ok((page.match(/There is evidence at the \d+(\.\d)?% level to suggest/gi) ?? []).length >= 5);
  assert.ok((page.match(/not enough evidence at the \d+(\.\d)?% level/gi) ?? []).length >= 3);
  assert.doesNotMatch(page, /accept \{m:H_0\}/i);
  assert.doesNotMatch(page, /\bprove[sd]?\b/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i, 'the course is never called a book');
});

test('the ladders never print an evaluated number', () => {
  for (const q of questions) {
    const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)[1];
    for (const m of ladder.matchAll(/([^\s{}]*?)(?<![<>])=\s*-?\d/g)) assert.match(m[1], /(^|:)[A-Za-z]$/, `ladder of: ${q.text.slice(0, 60)} prints ${m[0]}`);
    assert.doesNotMatch(ladder.replace(/<[^>]+>/g, ' ').replace(/\b0\.5\b|\d+(\.\d+)?%/g, ''), /\d\.\d/, `a ladder prints a decimal: ${ladder.slice(0, 90)}`);
    for (const key of q.keys ?? []) if (key.length > 1) assert.ok(!ladder.includes(key), `the ladder prints the key ${key}`);
  }
});

test('no question reuses a worked or faded example\'s context or data, on this page or on any other Further Statistics page', () => {
  const questionText = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ')).join(' | ');
  for (const context of [/varnish/i, /conkers?/i, /revision app/i, /goldfish/i, /chilli/i, /\bcats?\b/i, /piano/i]) assert.doesNotMatch(questionText, context, String(context));
  for (const data of ['41, 56', '2.4, 3.1', '14.2, 15.5', 'R_m=30', 'R_m=120', 'm=12 and n=12', '13.8', '15.8']) assert.ok(!questionText.includes(data), data);
  const others = readdirSync(pageFolder).filter((name) => name.endsWith('.html') && name !== 'wilcoxon-rank-sum.html').map((name) => [name, readFileSync(join(pageFolder, name), 'utf8').replace(/<[^>]+>/g, ' ')]);
  for (const context of [/varnish/i, /conkers?/i, /revision app/i, /goldfish/i, /chilli/i, /\bcats\b/i, /\bcrabs?\b/i, /walnuts?/i, /rabbits?/i, /shrimps?/i, /paper aeroplanes?/i, /snails?/i, /snakes?/i, /commuting/i, /\bkites?\b/i]) {
    for (const [name, text] of others) assert.doesNotMatch(text, context, `${String(context)} is also on ${name}`);
  }
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.match(section, /\b(many|often)\b/i);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page links back to its need and every page whose ideas it uses, and has the Enough box for the normal', () => {
  for (const href of ['sign-wilcoxon.html', 'spearman-rank.html', 'difference-of-means.html', '../a-level-statistics/normal.html']) assert.ok(page.includes(`<a href="${href}">`), href);
  for (const href of ['sign-wilcoxon.html', 'spearman-rank.html', 'difference-of-means.html']) assert.ok(readdirSync(pageFolder).includes(href), `${href} is a live page`);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), ['sign-wilcoxon']);
  assert.ok(page.includes('{unlocks}'));
  assert.match(page, /<p><b>Enough of the normal distribution for this lesson\.<\/b>/);
  // the signed-rank page names this test where it says what it leads to
  assert.match(readFileSync(join(pageFolder, 'sign-wilcoxon.html'), 'utf8'), /Wilcoxon rank-sum test \[OCR A\]/);
});

test('the glossary term is the page word this topic owns, and is used in the teaching text only', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
  const numbersOf = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const entry of GLOSSARY_ENTRIES) {
    const exampleNumbers = new Set(numbersOf(entry.example).map(Math.abs));
    for (const q of questions) {
      const shared = [...new Set(numbersOf(q.text).map(Math.abs))].filter((n) => exampleNumbers.has(n) && n > 1);
      assert.ok(shared.length < 3, `${entry.id} shares ${shared.join(', ')} with: ${q.text.slice(0, 60)}`);
    }
  }
});

test('the figure is drawn from the page\'s data with two marker shapes, and its description gives no sum and no decision', () => {
  const svg = FIGURES['wilcoxon-rank-sum-conkers']();
  assert.ok(page.includes('{fig:wilcoxon-rank-sum-conkers}'));
  const drawn = [...svg.matchAll(/data-x="([\d.]+)" data-group="(\w+)" data-rank="(\d+)"/g)].map((m) => [Number(m[1]), m[2], Number(m[3])]);
  const all = [...CONKERS_TREE_A, ...CONKERS_TREE_B];
  assert.deepEqual(drawn, [...CONKERS_TREE_A.map((x) => [x, 'first']), ...CONKERS_TREE_B.map((x) => [x, 'second'])].map(([x, group]) => [x, group, all.filter((v) => v < x).length + 1]));
  assert.ok(page.includes(`Tree A: ${CONKERS_TREE_A.join(', ').replace(/, ([\d.]+)$/, ' and $1')}. Tree B: ${CONKERS_TREE_B.map((v) => v.toFixed(1)).join(', ').replace(/, ([\d.]+)$/, ' and $1')}.`));
  assert.doesNotMatch(svg, /data-centre=/, 'two samples have no centre line');
  const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
  assert.doesNotMatch(desc, /\b(47|21)\b|reject|sum|\bW\b/i);
});

test('the varnish times carry their ranks, and the dots hold the lowest places and then the highest', () => {
  const varnish = FIGURES['wilcoxon-rank-sum-varnish']();
  const times = numberDataOf(varnish, 'x');
  assert.deepEqual(numberDataOf(varnish, 'rank'), times.map((time) => times.filter((other) => other <= time).length));
  assert.equal(textDataOf(varnish, 'group').filter((group) => group === 'first').length, 4);
  assert.deepEqual(numberDataOf(FIGURES['wilcoxon-rank-sum-low-and-high'](), 'rank'), [1, 2, 3, 4, 5, 1, 2, 3, 4, 5]);
});
