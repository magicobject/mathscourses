// Checks for the Statistics "Testing correlation" page
// (src/pages/courses/a-level-statistics/hypothesis-correlation.html) that a general test cannot make:
//  - every entry of the page's table of critical values is worked out again HERE, from the distribution of r when
//    rho = 0, in two separate ways (integrating the density of r, and through Student's t distribution with an
//    incomplete beta function), and is written to 4 decimal places without sitting on a rounding boundary;
//  - every test decision on the page (in the lesson text, an example or a question) agrees with that critical value,
//    and no r is within 0.01 of the critical value it is compared with;
//  - every p-value the page quotes is the p-value of its own r and number of pairs;
//  - every value of r from the practice data set is recomputed from the CSV, and no data-set question reuses a
//    station, month and pair of columns that the bivariate page uses;
//  - every value of r and the regression line drawn in a figure are recomputed from the figure's pairs;
//  - every typed key, wrong-answer value and faded blank is worked out again here, to exactly the accuracy its
//    question states, never ends in a 0 that a student would drop, and is not within 1e-6 of a rounding boundary;
//  - every number with three or more decimal places on the page is explained by a value worked out here, or is
//    listed below as given data;
//  - no value of r on this page is one that the bivariate page uses.
// No code is shared with the page or the build, except the answer checker (to see that keys are accepted).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/hypothesis-correlation.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'hypothesis-correlation.html'));
const CSV = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8');

// ---------- this file's own distribution of r when rho = 0 ----------

/** ln Gamma(z) by the Lanczos approximation (g = 7, 9 terms). */
function logGamma(z) {
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  const w = z - 1;
  let sum = c[0];
  for (let i = 1; i < 9; i += 1) sum += c[i] / (w + i);
  const t = w + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (w + 0.5) * Math.log(t) - t + Math.log(sum);
}
const logBeta = (a, b) => logGamma(a) + logGamma(b) - logGamma(a + b);

/** Method 1: P(R >= c) for `pairs` pairs, by integrating the density (1 - r^2)^((pairs - 4) / 2) / B(1/2, (pairs - 2) / 2)
 * with r = sin(theta), by Simpson's rule. */
function tailByDensity(pairs, c) {
  const power = pairs - 3; // (1 - r^2)^((pairs - 4) / 2) dr = cos(theta)^(pairs - 3) dtheta
  const from = Math.asin(c);
  const to = Math.PI / 2;
  const steps = 20000;
  const h = (to - from) / steps;
  let sum = 0;
  for (let i = 0; i <= steps; i += 1) {
    const f = Math.cos(from + i * h) ** power;
    sum += i === 0 || i === steps ? f : i % 2 ? 4 * f : 2 * f;
  }
  return (sum * h) / 3 / Math.exp(logBeta(0.5, (pairs - 2) / 2));
}

/** The regularised incomplete beta function I_x(a, b), by its continued fraction (modified Lentz). */
function incompleteBeta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - incompleteBeta(1 - x, b, a);
  const front = Math.exp(a * Math.log(x) + b * Math.log(1 - x) - logBeta(a, b)) / a;
  const tiny = 1e-300;
  let f = 1;
  let c = 1;
  let d = 0;
  for (let i = 0; i <= 400; i += 1) {
    const m = Math.floor(i / 2);
    let numerator;
    if (i === 0) numerator = 1;
    else if (i % 2 === 0) numerator = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m));
    else numerator = -((a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1));
    d = 1 + numerator * d;
    if (Math.abs(d) < tiny) d = tiny;
    d = 1 / d;
    c = 1 + numerator / c;
    if (Math.abs(c) < tiny) c = tiny;
    const step = c * d;
    f *= step;
    if (Math.abs(1 - step) < 1e-15) break;
  }
  return front * (f - 1);
}

/** Method 2: P(R >= c) through t = c sqrt((pairs - 2) / (1 - c^2)), which has Student's t distribution with pairs - 2
 * degrees of freedom: P(T >= t) = I_(v / (v + t^2))(v / 2, 1 / 2) / 2. */
function tailByT(pairs, c) {
  const v = pairs - 2;
  const t = c * Math.sqrt(v / (1 - c * c));
  return 0.5 * incompleteBeta(v / (v + t * t), v / 2, 0.5);
}

/** P(R >= |r|), by both methods, which must agree. */
function oneTail(pairs, r) {
  const size = Math.abs(r);
  const first = tailByDensity(pairs, size);
  const second = tailByT(pairs, size);
  assert.ok(Math.abs(first - second) < 1e-9, `${pairs} pairs, r = ${r}: the two methods give ${first} and ${second}`);
  return first;
}
const pValue = (pairs, r, tails) => (tails === 2 ? 2 : 1) * oneTail(pairs, r);

/** The critical value: the c with P(R >= c) equal to the one-tailed level, by bisection. */
function criticalValue(pairs, oneTailedLevel) {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 60; i += 1) {
    const middle = (low + high) / 2;
    if (tailByT(pairs, middle) > oneTailedLevel) low = middle;
    else high = middle;
  }
  const value = (low + high) / 2;
  assert.ok(Math.abs(tailByDensity(pairs, value) - oneTailedLevel) < 1e-9, `${pairs} pairs at ${oneTailedLevel}`);
  return value;
}
/** The column a test uses: a two-tailed test at a level puts half of it in each tail. */
const columnLevel = (level, tails) => (tails === 2 ? level / 2 : level);

const round = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
const decimalsIn = (text) => (/\.(\d+)$/.exec(text)?.[1].length ?? 0);
/** A shown value agrees with the truth when it is the truth rounded to the digits shown. */
const showsValue = (shown, truth) => Math.abs(Number(shown) - truth) <= 0.5 * 10 ** -decimalsIn(shown) + 1e-12;
/** How far a value is from the nearest rounding boundary when written to `places` decimal places. */
const distanceFromBoundary = (value, places) => {
  const scaled = Math.abs(value) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) / 10 ** places;
};

test('the distribution code here is right: known values, symmetry, and the two methods agree', () => {
  // 4 pairs: r is uniform on (-1, 1), so P(R >= c) = (1 - c) / 2
  assert.ok(Math.abs(tailByDensity(4, 0.3) - 0.35) < 1e-12);
  assert.ok(Math.abs(tailByT(4, 0.3) - 0.35) < 1e-12);
  // 3 pairs: P(R >= c) = arccos(c) / pi
  assert.ok(Math.abs(tailByT(3, 0.5) - Math.acos(0.5) / Math.PI) < 1e-12);
  // P(R >= 0) = 1/2 for any number of pairs
  for (const pairs of [5, 12, 40]) assert.ok(Math.abs(tailByT(pairs, 1e-12) - 0.5) < 1e-9);
  // the 5% one-tailed critical value for 10 pairs, as printed in every published table
  assert.equal(round(criticalValue(10, 0.05), 4), 0.5494);
  for (const pairs of [6, 13, 29, 60]) for (const r of [0.1, 0.45, 0.8]) oneTail(pairs, r);
});

// ---------- the table of critical values ----------

const TABLE_LEVELS = [0.05, 0.025, 0.01, 0.005];
const TABLE_HTML = /<table class="data-table" id="critical-values">([\s\S]*?)<\/table>/.exec(SOURCE)?.[1] ?? '';
// The first cell of each row is the number of pairs (a plain cell: the book's stylesheet makes every th sticky).
const TABLE = [...TABLE_HTML.matchAll(/<tr><td>(\d+)<\/td>((?:<td>[^<]*<\/td>)+)<\/tr>/g)].map((row) => ({
  pairs: Number(row[1]),
  cells: [...row[2].matchAll(/<td>([^<]*)<\/td>/g)].map((cell) => cell[1]),
}));
const TRUE_TABLE = new Map(TABLE.map(({ pairs }) => [pairs, TABLE_LEVELS.map((level) => criticalValue(pairs, level))]));
/** The critical value as the table prints it (and as a student reads it). */
function printed(pairs, level, tails) {
  const row = TABLE.find((entry) => entry.pairs === pairs);
  assert.ok(row, `the table has a row for ${pairs} pairs`);
  return Number(row.cells[TABLE_LEVELS.indexOf(columnLevel(level, tails))]);
}

test('every entry of the table is the critical value worked out here, to 4 decimal places, away from a boundary', () => {
  assert.ok(TABLE.length >= 10, `${TABLE.length} rows`);
  assert.deepEqual(TABLE.map((row) => row.cells.length), TABLE.map(() => 4));
  const headings = [...TABLE_HTML.matchAll(/<th scope="col">([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<br>/g, ' '));
  assert.deepEqual(headings.slice(1), ['One-tailed 5% Two-tailed 10%', 'One-tailed 2.5% Two-tailed 5%', 'One-tailed 1% Two-tailed 2%', 'One-tailed 0.5% Two-tailed 1%']);
  const problems = [];
  for (const { pairs, cells } of TABLE) {
    cells.forEach((cell, i) => {
      const truth = TRUE_TABLE.get(pairs)[i];
      if (decimalsIn(cell) !== 4) problems.push(`${pairs} pairs, ${TABLE_LEVELS[i]}: ${cell} is not written to 4 decimal places`);
      if (Number(cell) !== round(truth, 4)) problems.push(`${pairs} pairs, ${TABLE_LEVELS[i]}: printed ${cell}, worked out ${truth}`);
      if (distanceFromBoundary(truth, 4) < 1e-6) problems.push(`${pairs} pairs, ${TABLE_LEVELS[i]}: ${truth} is within 1e-6 of a rounding boundary`);
    });
  }
  assert.deepEqual(problems, []);
  // the critical values fall as the sample grows, and rise as the level falls
  for (let i = 1; i < TABLE.length; i += 1) for (let j = 0; j < 4; j += 1) assert.ok(Number(TABLE[i].cells[j]) < Number(TABLE[i - 1].cells[j]));
  for (const { cells } of TABLE) for (let j = 1; j < 4; j += 1) assert.ok(Number(cells[j]) > Number(cells[j - 1]));
});

// ---------- the practice data set ----------

const ROWS = (() => {
  const [header, ...lines] = CSV.trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], cell])));
})();
/** The (x, y) pairs for one station and month, leaving out a row with either value missing. */
function dataPairs(station, month, xColumn, yColumn) {
  return ROWS.filter((row) => row.station === station && Number(row.month) === month && row[xColumn] !== '' && row[yColumn] !== '')
    .map((row) => [Number(row[xColumn]), Number(row[yColumn])]);
}
/** The product-moment correlation coefficient, from the sums of squares about the means. */
function pmcc(points) {
  const count = points.length;
  const meanX = points.reduce((sum, [x]) => sum + x, 0) / count;
  const meanY = points.reduce((sum, [, y]) => sum + y, 0) / count;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [x, y] of points) {
    sxy += (x - meanX) * (y - meanY);
    sxx += (x - meanX) ** 2;
    syy += (y - meanY) ** 2;
  }
  return { r: sxy / Math.sqrt(sxx * syy), gradient: sxy / sxx, intercept: meanY - (sxy / sxx) * meanX };
}

// { station, month, x, y, shown: r as the page prints it, pairs }
const DATA_SET_VALUES = [
  { station: 'Lerwick', month: 10, x: 'rain_mm', y: 'sun_hours', shown: '-0.372', pairs: 30 },
  { station: 'Lerwick', month: 5, x: 'sun_hours', y: 'tmax_degC', shown: '0.251', pairs: 30 },
  { station: 'Oxford', month: 9, x: 'rain_mm', y: 'sun_hours', shown: '-0.388', pairs: 30 },
  { station: 'Tiree', month: 9, x: 'rain_mm', y: 'sun_hours', shown: '-0.434', pairs: 29 },
];
const dataSetR = (entry) => pmcc(dataPairs(entry.station, entry.month, entry.x, entry.y)).r;
// The bivariate page's data-set examples (station, month, the two columns): this page must ask something new.
const BIVARIATE_DATA_SET_USES = [
  ['Lerwick', 7, 'sun_hours', 'tmax_degC'], ['Oxford', 7, 'sun_hours', 'tmax_degC'], ['Tiree', 1, 'sun_hours', 'tmax_degC'],
  ['Oxford', 1, 'sun_hours', 'tmax_degC'], ['Oxford', 1, 'tmin_degC', 'airfrost_days'], ['Oxford', 3, 'tmin_degC', 'airfrost_days'],
  ['Oxford', 12, 'tmin_degC', 'airfrost_days'], ['Tiree', 6, 'rain_mm', 'sun_hours'],
];

test('every value of r from the data set is recomputed from the CSV, with the right number of pairs', () => {
  for (const entry of DATA_SET_VALUES) {
    const points = dataPairs(entry.station, entry.month, entry.x, entry.y);
    assert.equal(points.length, entry.pairs, `${entry.station} month ${entry.month}`);
    const { r } = pmcc(points);
    assert.equal(r.toFixed(3), entry.shown, `${entry.station} month ${entry.month}: r = ${r}`);
    assert.ok(distanceFromBoundary(r, 3) > 1e-6);
    assert.ok(SOURCE.includes(`{m:r=${entry.shown}}`), `the page prints r = ${entry.shown}`);
    const reused = BIVARIATE_DATA_SET_USES.some(([station, month, a, b]) => station === entry.station && month === entry.month && [a, b].sort().join() === [entry.x, entry.y].sort().join());
    assert.ok(!reused, `${entry.station} month ${entry.month} ${entry.x} and ${entry.y} is a bivariate page example`);
  }
  // the missing September at Tiree is the 2002 one the question names
  const missing = ROWS.filter((row) => row.station === 'Tiree' && row.month === '9' && row.sun_hours === '').map((row) => row.year);
  assert.deepEqual(missing, ['2002']);
  assert.ok(SOURCE.includes('September 2002 at Tiree has no sunshine value'));
});

// ---------- the figures ----------

// This file's own copy of the made-up pairs (the figure module keeps the page's copy).
const RUNNERS = [[2, 29.5], [3, 31], [4, 27], [5, 28], [6, 30.5], [7, 25], [8, 27.5], [9, 24.5], [10, 29.5], [12, 24.5]];
const FISH = [[12, 23], [15, 39], [18, 73], [21, 109], [24, 173], [27, 226], [30, 328]];
const PONDS = [[3, 14], [4, 9], [5, 12], [6, 8], [7, 13], [8, 10], [9, 15], [10, 9], [11, 12], [12, 11], [13, 10], [24, 24]];

const pointsIn = (svg) => [...svg.matchAll(/<circle class="pt" data-x="([^"]+)" data-y="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);

test('every figure is drawn from its pairs, and the values of r and the line on the page come from them', () => {
  assert.deepEqual(pointsIn(FIGURES['hypothesis-correlation-runners']()), RUNNERS);
  assert.deepEqual(pointsIn(FIGURES['hypothesis-correlation-fish-curve']()), FISH);
  assert.deepEqual(pointsIn(FIGURES['hypothesis-correlation-ponds']()), PONDS);
  assert.deepEqual(pointsIn(FIGURES['hypothesis-correlation-lerwick-october']()), dataPairs('Lerwick', 10, 'rain_mm', 'sun_hours'));

  // the runners: r = -0.578 to 3 decimal places
  const runners = pmcc(RUNNERS).r;
  assert.equal(runners.toFixed(3), '-0.578');
  assert.ok(SOURCE.includes('{m:r=-0.578} (to 3 decimal places)'));

  // the fish: the regression line of log y on log x is log y = -1.82 + 2.92 log x, and r = 0.999, to 2 and 3 places
  const logs = FISH.map(([x, y]) => [Math.log10(x), Math.log10(y)]);
  const fish = pmcc(logs);
  assert.equal(round(fish.intercept, 2), -1.82);
  assert.equal(round(fish.gradient, 2), 2.92);
  assert.equal(fish.r.toFixed(3), '0.999');
  assert.ok(SOURCE.includes('{m:log y=-1.82+2.92 log x}') && SOURCE.includes('{m:log x} and {m:log y} is 0.999'));
  const fishSvg = FIGURES['hypothesis-correlation-fish-logs']();
  assert.ok(fishSvg.includes('data-line-a="-1.82" data-line-b="2.92"'));
  assert.deepEqual(pointsIn(fishSvg), FISH.map(([x, y]) => [round(Math.log10(x), 3), round(Math.log10(y), 3)]));

  // the ponds: r = 0.685 with all 12, and -0.108 without the pond at (24, 24)
  assert.equal(pmcc(PONDS).r.toFixed(3), '0.685');
  assert.equal(pmcc(PONDS.slice(0, 11)).r.toFixed(3), '-0.108');
  assert.ok(SOURCE.includes('{m:r=0.685}') && SOURCE.includes('{m:r=-0.108}'));

  // the question figure never names the answer
  const ponds = FIGURES['hypothesis-correlation-ponds']();
  const words = /<title[^>]*>([\s\S]*?)<\/title>[\s\S]*<desc[^>]*>([\s\S]*?)<\/desc>/.exec(ponds);
  assert.ok(words, 'the ponds figure has a title and a desc');
  assert.ok(!/outlier|far from|correlat|oval|unusual/i.test(words[1] + words[2]), 'the ponds figure title and desc do not give the answer');
});

test('the fish figures describe their points truly: the curve only as steep as the data show, the logs to exactly 3 places', () => {
  const descOf = (svg) => /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
  // the rise in mass over each 3 cm step: 16, 34, 36, 64, 53, 102 g, so the points do not get steeper at every step
  const rises = FISH.slice(1).map(([, mass], i) => mass - FISH[i][1]);
  const steeperEveryStep = rises.every((rise, i) => i === 0 || rise > rises[i - 1]);
  const curve = descOf(FIGURES['hypothesis-correlation-fish-curve']());
  if (/more and more steeply|gets steeper/.test(curve)) assert.ok(steeperEveryStep, 'the description says steeper at every step, but the rises are not increasing');
  assert.match(curve, /steeper on the right than on the left/);
  const rightHalf = FISH[FISH.length - 1][1] - FISH[3][1];
  const leftHalf = FISH[3][1] - FISH[0][1];
  assert.ok(rightHalf > leftHalf, 'steeper on the right: the right half rises more than the left half');
  assert.ok(!/gets steeper/.test(SOURCE), 'the page caption makes no every-step claim either');
  // every log value in the description is printed with exactly 3 decimal places, trailing zeros kept
  const logs = descOf(FIGURES['hypothesis-correlation-fish-logs']());
  const listed = [...logs.matchAll(/\((-?\d+\.\d+), (-?\d+\.\d+)\)/g)];
  assert.equal(listed.length, FISH.length);
  for (const [index, found] of listed.entries()) {
    assert.equal(found[1], Math.log10(FISH[index][0]).toFixed(3));
    assert.equal(found[2], Math.log10(FISH[index][1]).toFixed(3));
  }
  assert.ok(logs.includes('(1.380, 2.238)'), 'log 24 is written 1.380, not 1.38');
});

test('lesson 6 says every board meets linearising in Pure and links where it is taught fully', () => {
  assert.ok(SOURCE.includes('<h2>6. Straight lines from logarithms</h2>'), 'the lesson heading carries no board tag');
  assert.ok(SOURCE.includes('<a href="../a-level/exp-modelling.html">Exponential modelling</a>'));
  assert.ok(!/is for Edexcel/.test(SOURCE), 'no line tells other boards to skip the method');
  // the [Edexcel] tag stays only on the statistics use, the exam question with a regression line
  assert.deepEqual([...SOURCE.matchAll(/\[Edexcel\]/g)].length, 1);
  assert.ok(SOURCE.includes('<h3>Question 3 (6 marks) [Edexcel]</h3>'));
  // the rank-correlation question is tagged, and the lesson teaches ranks as data before it
  const rankLesson = SOURCE.indexOf('the finishing places of the same 8 runners in two races');
  const rankQuestion = SOURCE.indexOf('[MEI] Two judges each put the same 9 cakes in order');
  assert.ok(rankLesson > 0 && rankQuestion > rankLesson);
  assert.ok(!/tested with its own table/.test(SOURCE));
});

// ---------- every test decision on the page ----------

// find: a piece of text that only that example or question has. pairs, r, tails and level: the test. significant:
// what the page decides. shows: whether the critical value is printed there.
const DECISIONS = [
  { find: 'The coach&rsquo;s {m:r=-0.578} is in it', pairs: 10, r: -0.578, tails: 1, level: 0.05, significant: true },
  { find: 'Worked example: a two-tailed test that is not significant', pairs: 16, r: 0.47, tails: 2, level: 0.05, significant: false },
  { find: 'a one-tailed test of {m:rho>0} at 5% would have used 0.4259', pairs: 16, r: 0.47, tails: 1, level: 0.05, significant: true },
  { find: 'A random sample of 25 pairs gives {m:r=-0.44}', pairs: 25, r: -0.44, tails: 2, level: 0.05, significant: true, alsoAt: { level: 0.01, significant: false } },
  { find: 'For a random sample of 14 pairs, {m:r=-0.49}', pairs: 14, r: -0.49, tails: 1, level: 0.05, significant: true },
  { find: 'For a random sample of 8 pairs, {m:r=0.69}', pairs: 8, r: 0.69, tails: 1, level: 0.025, significant: false },
  { find: 'For a random sample of 6 pairs, {m:r=0.77}', pairs: 6, r: 0.77, tails: 2, level: 0.05, significant: false, alsoAt: { tails: 1, level: 0.05, significant: true } },
  { find: 'The sample gives {m:r=-0.62}', pairs: 10, r: -0.62, tails: 1, level: 0.05, significant: false, wrongSide: true },
  { find: 'Survey A has 50 pairs', pairs: 50, r: 0.25, tails: 1, level: 0.05, significant: true },
  { find: 'Survey B has 6 pairs', pairs: 6, r: 0.71, tails: 1, level: 0.05, significant: false },
  { find: 'A random sample of 8 pairs gives {m:r=0.59}', pairs: 8, r: 0.59, tails: 1, level: 0.05, significant: false },
  { find: 'Worked example: rain and sunshine in October at Lerwick', pairs: 30, r: -0.372, tails: 1, level: 0.05, significant: true, alsoAt: { level: 0.01, significant: false } },
  { find: 'For the 30 Mays at Lerwick', pairs: 30, r: 0.251, tails: 1, level: 0.05, significant: false },
  { find: 'For the 30 Septembers at Oxford', pairs: 30, r: -0.388, tails: 2, level: 0.05, significant: true },
  { find: 'Row 10: 0.5494, more than 0.53', pairs: 10, r: 0.53, tails: 1, level: 0.05, significant: false },
  { find: 'Row 12: 0.4973, at most 0.53', pairs: 12, r: 0.53, tails: 1, level: 0.05, significant: true },
  { find: 'Row 12: 0.4973, more than 0.48', pairs: 12, r: 0.48, tails: 1, level: 0.05, significant: false },
  { find: 'Row 14: 0.4575, at most 0.48', pairs: 14, r: 0.48, tails: 1, level: 0.05, significant: true },
  { find: '0.32 is less than 0.3365', pairs: 25, r: 0.32, tails: 1, level: 0.05, significant: false },
  { find: 'only 0.37 fits', pairs: 25, r: 0.37, tails: 1, level: 0.05, significant: true, alsoAt: { level: 0.025, significant: false } },
  { find: '0.42 is more than 0.3961', pairs: 25, r: 0.42, tails: 1, level: 0.025, significant: true },
  { find: 'For all 12, {m:r=0.685}', pairs: 12, r: 0.685, tails: 1, level: 0.05, significant: true },
  { find: 'with 18 pairs and {m:r=0.43}', pairs: 18, r: 0.43, tails: 2, level: 0.05, significant: false, alsoAt: { level: 0.1, significant: true } },
  { find: 'The product-moment correlation coefficient is {m:r=0.68}', pairs: 12, r: 0.68, tails: 1, level: 0.01, significant: true },
];

/** Each decision is found at exactly one place on the page. */
function requireOnce(fragment) {
  const at = SOURCE.indexOf(fragment);
  assert.ok(at >= 0 && SOURCE.indexOf(fragment, at + 1) < 0, `exactly one place contains ${fragment}`);
}

test('every test decision on the page agrees with the critical value worked out here, and none is a near thing', () => {
  const problems = [];
  const check = (entry, tails, level, significant) => {
    const truth = TRUE_TABLE.get(entry.pairs)[TABLE_LEVELS.indexOf(columnLevel(level, tails))];
    const inRegion = tails === 2 ? Math.abs(entry.r) >= truth : entry.wrongSide ? false : Math.abs(entry.r) >= truth;
    if (inRegion !== significant) problems.push(`${entry.find}: at ${level} (${tails}-tailed) the page says ${significant ? '' : 'not '}significant, but r = ${entry.r} and the critical value is ${truth}`);
    if (Math.abs(Math.abs(entry.r) - truth) < 0.01) problems.push(`${entry.find}: r = ${entry.r} is within 0.01 of ${truth}`);
  };
  for (const entry of DECISIONS) {
    requireOnce(entry.find);
    check(entry, entry.tails, entry.level, entry.significant);
    if (entry.alsoAt) check(entry, entry.alsoAt.tails ?? entry.tails, entry.alsoAt.level, entry.alsoAt.significant);
  }
  // a negative r is on the wrong side for rho > 0, however big its size
  const wrongSide = DECISIONS.find((entry) => entry.wrongSide);
  assert.ok(Math.abs(wrongSide.r) > TRUE_TABLE.get(wrongSide.pairs)[0] && wrongSide.r < 0);
  assert.deepEqual(problems, []);
});

test('every critical value printed in the text, a question or a solution is a table entry for its row and column', () => {
  // each "Row N ... 0.dddd" and "N pairs ... 0.dddd" statement names its row; the value must be in that row
  const problems = [];
  for (const found of SOURCE.matchAll(/[Rr]ow (\d+)[^.<]*?(0\.\d{4})/g)) {
    const row = TABLE.find((entry) => entry.pairs === Number(found[1]));
    if (!row || !row.cells.includes(found[2])) problems.push(`${found[0]}: ${found[2]} is not in row ${found[1]}`);
  }
  assert.deepEqual(problems, []);
  // and every 4-decimal-place number that is a table entry somewhere is used for a row that has it
  const allCells = new Set(TABLE.flatMap((row) => row.cells));
  assert.ok([...SOURCE.matchAll(/0\.\d{4}(?!\d)/g)].filter((m) => allCells.has(m[0])).length >= 40);
});

// ---------- every p-value on the page ----------

// find: the text that quotes it. shown: the value as printed. tails: 1 or 2. level and significant: the decision the
// page draws from it, if any.
const P_VALUES = [
  { find: 'it gives a one-tailed p-value of 0.040', pairs: 10, r: -0.578, tails: 1, shown: '0.040', level: 0.05, significant: true },
  { find: 'Software gives the p-value for a two-tailed test as 0.0581', pairs: 22, r: 0.41, tails: 2, shown: '0.0581', level: 0.05, significant: false },
  { find: 'of a sample {m:r} of 0.46 or more as 0.031592', pairs: 17, r: 0.46, tails: 1, shown: '0.031592' },
  { find: 'would have had p-value 0.0316', pairs: 17, r: 0.46, tails: 1, shown: '0.0316', level: 0.05, significant: true },
  { find: '{m:rho>0} as 0.0335', pairs: 24, r: 0.38, tails: 1, shown: '0.0335', level: 0.05, significant: true },
  { find: 'two-tailed test as 0.0056', pairs: 40, r: 0.43, tails: 2, shown: '0.0056', level: 0.01, significant: true },
  { find: 'two-tailed test as 0.0311', pairs: 35, r: 0.365, tails: 2, shown: '0.0311', level: 0.05, significant: true },
  { find: 'of {m:-0.47} or less as 0.007701', pairs: 26, r: -0.47, tails: 1, shown: '0.007701' },
  { find: 'two-tailed test as 0.0021', pairs: 30, r: 0.54, tails: 2, shown: '0.0021', level: 0.01, significant: true },
  { find: 'the two-tailed p-value is 0.0213', pairs: 100, r: 0.23, tails: 2, shown: '0.0213', level: 0.05, significant: true },
  { find: 'two-tailed test as 0.0187', pairs: 29, r: -0.434, tails: 2, shown: '0.0187', level: 0.01, significant: false },
  { find: '{m:rho>0} as 0.0446', pairs: 20, r: 0.39, tails: 1, shown: '0.0446', level: 0.025, significant: false },
  { find: 'two-tailed test as 0.0198', pairs: 32, r: -0.41, tails: 2, shown: '0.0198', level: 0.05, significant: true },
  { find: 'for a two-tailed test as 0.038. The test is two-tailed', pairs: 28, r: -0.394, tails: 2, shown: '0.038', level: 0.05, significant: true },
];

test('every p-value is the p-value of its own r and number of pairs, and the decision drawn from it is right', () => {
  const problems = [];
  for (const entry of P_VALUES) {
    if (!SOURCE.includes(entry.find)) { problems.push(`not on the page: ${entry.find}`); continue; }
    const truth = pValue(entry.pairs, entry.r, entry.tails);
    if (round(truth, decimalsIn(entry.shown)) !== Number(entry.shown)) problems.push(`${entry.find}: shown ${entry.shown}, worked out ${truth}`);
    // within 1e-6 of a boundary (or, for a value printed to 6 places, within a hundredth of its last digit)
    if (distanceFromBoundary(truth, decimalsIn(entry.shown)) < Math.min(1e-6, 0.01 * 10 ** -decimalsIn(entry.shown))) problems.push(`${entry.find}: ${truth} is on a rounding boundary`);
    if (entry.level !== undefined && (Number(entry.shown) <= entry.level) !== entry.significant) problems.push(`${entry.find}: the decision at ${entry.level} is wrong`);
    if (entry.level !== undefined && Math.abs(truth - entry.level) < 0.002) problems.push(`${entry.find}: ${truth} is a near thing at ${entry.level}`);
  }
  // the runners' p-value is the same to 3 places from the exact r of the 10 pairs
  assert.equal(round(pValue(10, pmcc(RUNNERS).r, 1), 3), 0.04);
  // the Tiree September p-value is the same to 4 places from the exact r of the 29 pairs
  assert.equal(round(pValue(29, dataSetR(DATA_SET_VALUES[3]), 2), 4), 0.0187);
  // each p-value agrees with the table where the table has its row
  for (const entry of P_VALUES.filter((item) => item.level !== undefined && TRUE_TABLE.has(item.pairs) && [0.05, 0.025, 0.01, 0.005].includes(columnLevel(item.level, item.tails)))) {
    const critical = TRUE_TABLE.get(entry.pairs)[TABLE_LEVELS.indexOf(columnLevel(entry.level, entry.tails))];
    assert.equal(Math.abs(entry.r) >= critical, entry.significant, `${entry.find}: the table and the p-value disagree`);
  }
  assert.deepEqual(problems, []);
});

// ---------- reading the questions ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', eacute: 'e', rho: 'rho' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((raw) => {
  const block = raw.split(/<\/section>|<h3>/)[0];
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: found[2] }))),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc' && question.type !== 'show');
const choices = QUESTIONS.filter((question) => question.type === 'mc');

const findQuestion = (fragment, list = QUESTIONS) => {
  const hits = list.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

/** The accuracy a question asks for, read from its own words. */
function statedAccuracy(questionText) {
  const places = /to (\d) decimal places/.exec(questionText);
  if (places) return { kind: 'dp', digits: Number(places[1]) };
  const figures = /to (\d) significant figures/.exec(questionText);
  if (figures) return { kind: 'sf', digits: Number(figures[1]) };
  return { kind: 'exact' };
}
const significantDigits = (text) => text.replace('-', '').replace('.', '').replace(/^0+/, '').length;
const roundAs = (value, accuracy) => (accuracy.kind === 'dp' ? round(value, accuracy.digits) : Number(value.toPrecision(accuracy.digits)));
const placesFor = (value, accuracy) => (accuracy.kind === 'dp' ? accuracy.digits : accuracy.digits - 1 - Math.floor(Math.log10(Math.abs(value))));

// ---------- every typed question, worked out again ----------
// find: a piece of the question text that only it has. value: the exact answer. route: the answer from the values a
// student would copy at the accuracy printed (where it could differ). wrongs: each wrong-answer value and its slip.
const critical = (pairs, level, tails) => TRUE_TABLE.get(pairs)[TABLE_LEVELS.indexOf(columnLevel(level, tails))];
const smallestRow = (r, level) => TABLE.map((row) => row.pairs).find((pairs) => critical(pairs, level, 1) <= r);
const rowBefore = (pairs) => TABLE[TABLE.findIndex((row) => row.pairs === pairs) - 1].pairs;
const rowAfter = (pairs) => TABLE[TABLE.findIndex((row) => row.pairs === pairs) + 1].pairs;
const tiree = DATA_SET_VALUES[3];

const TYPED = [
  // warm-up and recap
  { find: '{m:log 4+log 25}', value: () => Math.log10(4) + Math.log10(25), wrongs: { 29: () => 4 + 25, 100: () => 4 * 25 } },
  { find: 'What percentage of the level goes in each tail', value: () => 5 / 2, wrongs: { 5: () => 5, 0.025: () => 0.05 / 2 } },
  { find: 'Work out {m:10^0.5}', value: () => 10 ** 0.5, wrongs: { 5: () => 10 * 0.5, 1.65: () => Math.exp(0.5) } },
  // lesson 2: critical values
  { find: 'random sample of 18 pairs, at the 2.5% level', value: () => critical(18, 0.025, 1), wrongs: { 0.4: () => critical(18, 0.05, 1), 0.5425: () => critical(18, 0.01, 1) } },
  { find: 'random sample of 20 pairs, at the 10% level', value: () => critical(20, 0.1, 2), wrongs: { 0.4438: () => critical(20, 0.05, 2) } },
  { find: 'random sample of 40 pairs, at the 1% level', value: () => critical(40, 0.01, 1), wrongs: { 0.4026: () => critical(40, 0.005, 1), 0.312: () => critical(40, 0.025, 1) } },
  // lesson 3: p-values
  { find: 'of {m:-0.47} or less as 0.007701', value: () => pValue(26, -0.47, 2), route: () => 2 * 0.007701, wrongs: { 0.0077: () => oneTail(26, -0.47), 0.0039: () => oneTail(26, -0.47) / 2 } },
  // lesson 5: the data set
  { find: 'for the Septembers at Tiree, 1991 to 2020', value: () => dataPairs(tiree.station, tiree.month, tiree.x, tiree.y).length, wrongs: { 30: () => ROWS.filter((row) => row.station === 'Tiree' && row.month === '9').length, 27: () => 30 - 3 } },
  // lesson 6: logarithms
  { find: '{m:log y=0.36+1.8 log x}', value: () => 10 ** 0.36, wrongs: { 0.36: () => 0.36, 1.43: () => Math.exp(0.36) } },
  { find: '{m:log y=1.25-0.08x}', value: () => 10 ** -0.08, wrongs: { '-0.08': () => -0.08, 1.2: () => 10 ** 0.08 } },
  { find: '{m:log y=0.95+0.045x}', value: () => 10 ** 0.95, wrongs: { 1.11: () => 10 ** 0.045, 0.95: () => 0.95 } },
  { find: 'through (0.2, 0.9) and (1.0, 2.1)', value: () => 10 ** (0.9 - ((2.1 - 0.9) / (1.0 - 0.2)) * 0.2), wrongs: { 0.6: () => 0.9 - 1.5 * 0.2, 7.94: () => 10 ** 0.9 } },
  // flip it
  { find: 'A one-tailed test at the 5% level gives {m:r=0.48}', value: () => smallestRow(0.48, 0.05), wrongs: { 12: () => rowBefore(smallestRow(0.48, 0.05)), 16: () => rowAfter(smallestRow(0.48, 0.05)) } },
  { find: 'two-tailed test at the 5% level uses 50 pairs', value: () => critical(50, 0.05, 2), wrongs: { 0.2353: () => critical(50, 0.05, 1) } },
  { find: 'The model {m:y=4x^2.5}', value: () => Math.log10(4), wrongs: { 4: () => 4, 1.39: () => Math.log(4) } },
  { find: 'The model {m:y=6*1.3^x}', value: () => Math.log10(1.3), wrongs: { 1.3: () => 1.3, 0.778: () => Math.log10(6) } },
  // mixed review
  { find: 'uses 16 pairs, at the 2% level', value: () => critical(16, 0.02, 2), wrongs: { 0.6226: () => critical(16, 0.01, 2), 0.4973: () => critical(16, 0.05, 2) } },
  { find: '{m:log y=2.8-0.25 log x}', value: () => 10 ** 2.8, wrongs: { 2.8: () => 2.8, 0.562: () => 10 ** -0.25 } },
  { find: '{m:log y=0.48+0.21x}', value: () => 10 ** 0.21, wrongs: { 3.02: () => 10 ** 0.48, 0.21: () => 0.21 } },
  // exam style
  { find: '[4 marks] Test, at the 1% level, whether there is positive correlation', value: () => critical(12, 0.01, 1), wrongs: { 0.7079: () => critical(12, 0.005, 1), 0.4973: () => critical(12, 0.05, 1) } },
  { find: '[2 marks] Find {m:k}', value: () => 10 ** 2.66, wrongs: { 2.66: () => 2.66, 14.3: () => Math.exp(2.66) } },
  { find: '[1 mark] Find {m:b}', value: () => 10 ** 0.064, wrongs: { 0.064: () => 0.064 } },
];

// the optional "Push it!" questions have their own table, in stats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((question) => !isInPushIt(SOURCE, question.block));
test('every typed question is in the table above, once (a new question cannot slip past these checks)', () => {
  const covered = TYPED.map((entry) => findQuestion(entry.find, taught));
  assert.equal(new Set(covered).size, TYPED.length, 'two table entries find the same question');
  const left = taught.filter((question) => !covered.includes(question)).map((question) => plain(question.text).slice(0, 80));
  assert.deepEqual(left, []);
});

test('every key is the answer worked out here, written to exactly the accuracy its question states', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const truth = entry.value();
    const key = question.keys[0];
    const accuracy = statedAccuracy(question.text);
    if (accuracy.kind === 'exact') {
      if (Math.abs(Number(key) - truth) > 1e-9) problems.push(`${entry.find}: key ${key}, but the answer is ${truth}`);
      continue;
    }
    const expected = roundAs(truth, accuracy);
    if (Number(key) !== expected) problems.push(`${entry.find}: key ${key}, but ${truth} rounds to ${expected}`);
    const written = accuracy.kind === 'dp' ? decimalsIn(key) === accuracy.digits : significantDigits(key) === accuracy.digits;
    if (!written) problems.push(`${entry.find}: key ${key} is not written to ${accuracy.digits} ${accuracy.kind === 'dp' ? 'decimal places' : 'significant figures'}`);
    if (key.endsWith('0')) problems.push(`${entry.find}: key ${key} ends in 0, which a student would drop`);
    if (distanceFromBoundary(truth, placesFor(truth, accuracy)) <= 1e-6) problems.push(`${entry.find}: ${truth} is within 1e-6 of a rounding boundary`);
    if (entry.route && roundAs(entry.route(), accuracy) !== Number(key)) problems.push(`${entry.find}: the route from printed values gives ${roundAs(entry.route(), accuracy)}, not ${key}`);
  }
  assert.deepEqual(problems, []);
});

test('every typed question states its accuracy, exact and whole-number answers included, and says "Type the number only"', () => {
  const silent = typed.filter((question) => !/to \d (decimal places|significant figures)|exactly|as a whole number/.test(question.text));
  assert.deepEqual(silent.map((question) => plain(question.text).slice(0, 70)), []);
  assert.deepEqual(typed.filter((question) => !/Type the number only|type the critical value/i.test(question.text)).map((question) => plain(question.text).slice(0, 70)), []);
});

test('every wrong-answer value is the named slip, worked out here, and is not also a right answer', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const onPage = question.wrongs.map((wrong) => wrong.value).sort();
    const inTable = Object.keys(entry.wrongs).sort();
    if (onPage.join('|') !== inTable.join('|')) problems.push(`${entry.find}: wrong values on the page ${onPage.join(', ')} but in the table ${inTable.join(', ')}`);
    for (const wrong of question.wrongs) {
      const slip = entry.wrongs[wrong.value];
      if (!slip) continue;
      if (!showsValue(wrong.value, slip())) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${slip()}`);
      if (matches(wrong.value, question.keys, question.mode)) problems.push(`${entry.find}: wrong value ${wrong.value} is accepted as right`);
      if (plain(wrong.message).length <= 15) problems.push(`${entry.find}: the message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every key is accepted by the checker, a value rounded differently is not, and no two questions share a key', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual(typed.filter((question) => question.mode !== 'value').map((question) => question.mode), []);
  const key = findQuestion('random sample of 18 pairs, at the 2.5% level', typed).keys;
  assert.ok(matches('0.4683', key, 'value') && !matches('0.468', key, 'value') && !matches('0.47', key, 'value'));
  const keys = typed.map((question) => question.keys[0]);
  assert.deepEqual(keys.filter((value, i) => keys.indexOf(value) !== i), []);
});

// ---------- the faded examples ----------

const BLANKS = [
  { answer: '0.3961', value: () => critical(25, 0.05, 2) },
  { answer: '0.5052', value: () => critical(25, 0.01, 2) },
  { answer: '0.0632', value: () => 2 * 0.031592, exact: () => pValue(17, 0.46, 2) },
  { answer: '1.32', value: () => 10 ** 0.12 },
  { answer: '7.08', value: () => 10 ** 0.85 },
];

test('every faded blank is the value worked out here, at the accuracy its step asks for', () => {
  const onPage = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(onPage, BLANKS.map((blank) => blank.answer));
  for (const blank of BLANKS) {
    assert.ok(showsValue(blank.answer, blank.value()), `${blank.answer} against ${blank.value()}`);
    if (blank.exact) assert.ok(showsValue(blank.answer, blank.exact()), `${blank.answer} against the exact ${blank.exact()}`);
    assert.ok(distanceFromBoundary(blank.value(), decimalsIn(blank.answer)) > 1e-6);
    assert.ok(!blank.answer.endsWith('0'));
  }
  // the faded example in lesson 3 is not significant two-tailed, but would be one-tailed
  assert.ok(pValue(17, 0.46, 2) > 0.05 && pValue(17, 0.46, 1) < 0.05);
});

// ---------- every long decimal on the page ----------

// Given data: values a question or example states as its own data (a correlation coefficient from a study, a point on
// a line), not worked out from anything else on the page.
const GIVEN = ['0.365', '0.394', '0.998', '0.045', '0.064', '0.007701', '0.031592'];
/** Every value the page may show, worked out here. */
function explainedValues() {
  const values = [];
  for (const cells of TRUE_TABLE.values()) values.push(...cells);
  for (const entry of P_VALUES) values.push(pValue(entry.pairs, entry.r, 1), pValue(entry.pairs, entry.r, 2));
  for (const entry of DATA_SET_VALUES) values.push(dataSetR(entry));
  values.push(pmcc(RUNNERS).r, pmcc(PONDS).r, pmcc(PONDS.slice(0, 11)).r);
  const logs = FISH.map(([x, y]) => [Math.log10(x), Math.log10(y)]);
  values.push(pmcc(logs).r, ...logs.flat());
  // powers of 10 and of e, and logarithms, used on the page
  for (const power of [0.5, 0.36, -0.08, 0.08, 1.25, 0.95, 0.045, 0.6, 0.9, 0.85, 0.12, 1.9, 0.17, -1.82, 0.7, 2.8, -0.25, 0.21, 0.48, 2.66, 0.064]) values.push(10 ** power);
  for (const power of [0.5, 0.36, 2.66]) values.push(Math.exp(power));
  for (const number of [5, 500, 50000, 2, 50, 250, 4, 6, 1.3, 2.5, 1.2, 100]) values.push(Math.log10(number), Math.log(number));
  // the warm-up's binomial p-value: B(25, 0.3), P(X <= 10) and 1 - P(X <= 10)
  let atMostTen = 0;
  let ways = 1;
  for (let x = 0; x <= 10; x += 1) {
    if (x > 0) ways = (ways * (25 - x + 1)) / x;
    atMostTen += ways * 0.3 ** x * 0.7 ** (25 - x);
  }
  values.push(atMostTen, 1 - atMostTen);
  // the doubled tails written out in lesson 3
  values.push(2 * 0.031592, 2 * 0.007701, oneTail(26, -0.47) / 2);
  // half of 5%, the level in each tail of a two-tailed test at 5%
  values.push(0.025);
  return values;
}

test('every number with three or more decimal places on the page is worked out here, or is given data', () => {
  const values = explainedValues();
  const unexplained = [];
  for (const found of decode(SOURCE).matchAll(/-?\d+\.\d{3,}/g)) {
    const shown = found[0].replace('-', '');
    if (GIVEN.includes(shown)) continue;
    if (!values.some((value) => showsValue(shown, Math.abs(value)))) unexplained.push(found[0]);
  }
  assert.deepEqual([...new Set(unexplained)], []);
  // the warm-up's binomial value is the one printed
  assert.ok(SOURCE.includes('{m:1-0.902200=0.0978}'));

});

// ---------- values of r that belong to the bivariate page ----------

// Every value of r the bivariate page prints (src/pages/courses/a-level-statistics/bivariate.html, 12 Dec 2026), by size.
const BIVARIATE_R = [0, 0.08, 0.21, 0.22, 0.24, 0.3, 0.35, 0.51, 0.52, 0.55, 0.6, 0.61, 0.7, 0.74, 0.75, 0.78, 0.83, 0.84, 0.86, 0.88, 0.89, 0.9, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 1, 1.15];

test('no value of r set on this page is one the bivariate page uses', () => {
  // r = 0 appears only as a wrong hypothesis (Spot the mistake), not as a value of r
  const set = [...SOURCE.matchAll(/\{m:r=(-?[\d.]+)\}/g)].map((m) => Math.abs(Number(m[1]))).filter((value) => value !== 0);
  assert.ok(set.length >= 20, `${set.length} values of r`);
  const clashes = [...new Set(set)].filter((value) => BIVARIATE_R.includes(value));
  assert.deepEqual(clashes, []);
});

test('the multiple-choice questions each have three options, exactly one right, and a reason for each wrong one', () => {
  for (const question of choices) {
    const options = [...question.block.matchAll(/<li( data-correct| data-why="[^"]*")>/g)];
    assert.equal(options.length, 3, plain(question.text).slice(0, 60));
    assert.equal(options.filter((option) => option[1] === ' data-correct').length, 1, plain(question.text).slice(0, 60));
  }
  assert.ok(choices.length >= 30, `${choices.length} multiple-choice questions`);
  assert.ok(QUESTIONS.length >= 50, `${QUESTIONS.length} questions`);
});

test('the pictures of r under rho = 0 hatch tails of the size they are labelled with, at the table\'s critical values', () => {
  // The density is proportional to (1 - r^2)^((n - 4) / 2); its tail is added up here with the midpoint rule.
  const tail = (size, n) => {
    const area = (from) => { const h = (1 - from) / 20000; let total = 0; for (let i = 0; i < 20000; i += 1) total += (1 - (from + (i + 0.5) * h) ** 2) ** ((n - 4) / 2); return total * h; };
    return area(size) / area(-1);
  };
  for (const [id, n, edges, percent, r] of [['hypothesis-correlation-one-tail', 10, [-0.5494], 5, -0.578], ['hypothesis-correlation-two-tails', 16, [-0.4973, 0.4973], 2.5, 0.47]]) {
    const svg = FIGURES[id]();
    assert.match(svg, new RegExp(`data-pairs="${n}"`));
    assert.deepEqual([...svg.matchAll(/data-tail-from="([^"]+)" data-percent="([^"]+)"/g)].map((found) => found.slice(1).map(Number)), edges.map((edge) => [edge, percent]));
    for (const edge of edges) assert.ok(Math.abs(100 * tail(Math.abs(edge), n) - percent) < 0.01, `${id}: ${edge}`);
    assert.match(svg, new RegExp(`data-r="${r}"`));
    const row = new RegExp(`<tr><td>${n}</td>(?:<td>[^<]*</td>)*<td>${Math.abs(edges[0])}</td>`);
    assert.match(readFileSync(new URL('../src/pages/courses/a-level-statistics/hypothesis-correlation.html', import.meta.url), 'utf8'), row, 'the table has it');
  }
});

/** The area of the distribution of r beyond `size` for n pairs when rho = 0, by the midpoint rule. */
const tailBeyond = (size, n) => {
  const area = (from) => { const h = (1 - from) / 20000; let total = 0; for (let i = 0; i < 20000; i += 1) total += (1 - (from + (i + 0.5) * h) ** 2) ** ((n - 4) / 2); return total * h; };
  return area(size) / area(-1);
};

test('the p-value pictures hatch the tails at the observed r, and their labels are those areas', () => {
  for (const [id, n, edges, label, both] of [['hypothesis-correlation-p-one-tail', 10, [-0.578], '0.040', null], ['hypothesis-correlation-p-two-tails', 22, [0.41, -0.41], '0.029', '0.0581']]) {
    const svg = FIGURES[id]();
    assert.match(svg, new RegExp(`data-pairs="${n}"`));
    const drawn = [...svg.matchAll(/data-tail-from="([^"]+)" data-tail="([^"]+)"/g)].map((found) => found.slice(1).map(Number));
    assert.deepEqual(drawn.map(([edge]) => edge), edges, id);
    const tail = tailBeyond(Math.abs(edges[0]), n);
    for (const [, area] of drawn) assert.ok(Math.abs(area - tail) < 1e-5, id);
    assert.equal(tail.toFixed(3), label, id);
    assert.ok(svg.includes(`>${label}<`), id);
    if (both) assert.equal((2 * tail).toFixed(4), both, id);
  }
});

test('the two sample sizes have their own upper 5%, with 0.71 outside and 0.25 inside', () => {
  const panels = [...FIGURES['hypothesis-correlation-sample-size']().matchAll(/data-pairs="(\d+)" data-critical="([\d.]+)" data-sample="([\d.]+)"/g)].map((found) => found.slice(1).map(Number));
  assert.deepEqual(panels, [[6, 0.7293, 0.71], [50, 0.2353, 0.25]]);
  for (const [n, critical] of panels) assert.ok(Math.abs(100 * tailBeyond(critical, n) - 5) < 0.02, `${n} pairs`);
});

test('the arch has the correlation its caption states, and the powers of 5 are on the line the page gives', () => {
  const source = readFileSync(new URL('../src/pages/courses/a-level-statistics/hypothesis-correlation.html', import.meta.url), 'utf8');
  const points = pointsIn(FIGURES['hypothesis-correlation-arch']());
  const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const [mx, my] = [mean(points.map(([x]) => x)), mean(points.map(([, y]) => y))];
  const sum = (term) => points.reduce((total, [x, y]) => total + term(x - mx, y - my), 0);
  const r = sum((dx, dy) => dx * dy) / Math.sqrt(sum((dx) => dx * dx) * sum((dx, dy) => dy * dy));
  assert.equal(points.length, 12);
  assert.ok(source.includes(`for these 12 points, {m:r=${r.toFixed(2)}} to 2 decimal places`));
  const powers = pointsIn(FIGURES['hypothesis-correlation-powers-curve']());
  assert.deepEqual(powers, [0, 1, 2, 3].map((x) => [x, 2 * 5 ** x]));
  const logs = pointsIn(FIGURES['hypothesis-correlation-powers-logs']());
  logs.forEach(([x, logY], i) => { assert.equal(x, i); assert.equal(logY.toFixed(3), Math.log10(powers[i][1]).toFixed(3)); assert.ok(Math.abs(logY - (0.301 + 0.699 * x)) < 0.0011); });
});

test('the oval cloud is thickest in the middle, and the two groups make a correlation that neither has', () => {
  const oval = pointsIn(FIGURES['hypothesis-correlation-oval']());
  assert.equal(oval.length, 24);
  const mean = (values) => values.reduce((total, value) => total + value, 0) / values.length;
  const [mx, my] = [mean(oval.map(([x]) => x)), mean(oval.map(([, y]) => y))];
  const [sx, sy] = [Math.sqrt(mean(oval.map(([x]) => (x - mx) ** 2))), Math.sqrt(mean(oval.map(([, y]) => (y - my) ** 2)))];
  const { r } = pmcc(oval);
  assert.ok(r > 0.5 && r < 0.9, `r = ${r}`);
  // Distance from the middle, measured so that every ellipse of the cloud is one distance: nobody is far out.
  const outness = oval.map(([x, y]) => [(x - mx) / sx, (y - my) / sy]).map(([u, v]) => Math.sqrt((u * u - 2 * r * u * v + v * v) / (1 - r * r))).sort((a, b) => a - b);
  assert.ok(outness[outness.length - 1] < 2.8, 'no point is far from the rest');
  const perArea = (from, to) => outness.filter((d) => d >= from && d < to).length / (to * to - from * from);
  assert.ok(perArea(0, 1) > perArea(1, 2) && perArea(1, 2) > perArea(2, 3), 'thickest in the middle');

  const svg = FIGURES['hypothesis-correlation-two-groups']();
  const groups = svg.split('data-group="').slice(1).map((part) => pointsIn(part));
  assert.deepEqual(groups.map((group) => group.length), [10, 10]);
  for (const group of groups) assert.ok(Math.abs(pmcc(group).r) < 0.1, `inside a group r = ${pmcc(group).r}`);
  assert.ok(pmcc(groups.flat()).r > 0.9);
  assert.ok(SOURCE.includes('For all 20 points together {m:r} is above 0.9'));
});
