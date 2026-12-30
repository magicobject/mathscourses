// Checks for the Statistics "Scatter diagrams and correlation" page (src/pages/courses/a-level-statistics/bivariate.html)
// that a general test cannot make. Every typed answer, every wrong-answer value, the numbers in the hints and mark
// schemes, and every blank in a "Now you finish it" example are worked out again here from what the question prints,
// with this file's own arithmetic. Every value of r and every regression line the page quotes is worked out again by
// this file's own least-squares code: from its own copy of each made-up data set (and the figure is checked to plot
// exactly those pairs), or from the practice data set's CSV. Decimal answers must be written to exactly the accuracy
// the question states, and must not sit within 1e-6 of a rounding boundary.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/bivariate.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'bivariate.html'));
const CSV = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8');

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', rsquo: "'", ldquo: '"', rdquo: '"', eacute: 'e' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: Number(read('data-marks') ?? 0),
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: found[2] })).filter((x) => x.value)),
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    hints: plain(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? ''),
    solution: plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? ''),
    correct: plain(/<li data-correct>([\s\S]*?)<\/li>/.exec(block)?.[1] ?? ''),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
  };
});
const typed = QUESTIONS.filter((q) => q.type !== 'mc' && q.type !== 'show');
const find = (fragment) => {
  const hits = QUESTIONS.filter((q) => q.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains "${fragment}" (found ${hits.length})`);
  return hits[0];
};

// ---------- this file's own arithmetic ----------

/** Least squares and the product-moment correlation coefficient, from the sums of the pairs. */
function regression(pairs) {
  const n = pairs.length;
  const sx = pairs.reduce((t, [x]) => t + x, 0);
  const sy = pairs.reduce((t, [, y]) => t + y, 0);
  const sxx = pairs.reduce((t, [x]) => t + x * x, 0) - (sx * sx) / n;
  const syy = pairs.reduce((t, [, y]) => t + y * y, 0) - (sy * sy) / n;
  const sxy = pairs.reduce((t, [x, y]) => t + x * y, 0) - (sx * sy) / n;
  const b = sxy / sxx;
  return { n, r: sxy / Math.sqrt(sxx * syy), b, a: sy / n - (b * sx) / n };
}

/** Rounds to `places` decimal places, and fails if the value is within 1e-6 of a rounding boundary. */
function dp(value, places) {
  const scaled = Math.abs(value) * 10 ** places;
  assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) > 1e-6, `${value} is too close to a rounding boundary at ${places} decimal places`);
  return Number((Math.sign(value) * Math.round(scaled) / 10 ** places).toFixed(places));
}
/** Rounds to `figures` significant figures, with the same boundary check. */
function sf(value, figures) {
  const places = figures - 1 - Math.floor(Math.log10(Math.abs(value)));
  return dp(value, places);
}
/** Multiplies two decimals without floating drift (both have at most 4 places). */
const times = (p, q) => Math.round(p * 1e4) * Math.round(q * 1e4) / 1e8;
const plus = (p, q) => Math.round((p + q) * 1e8) / 1e8;

/** The made-up data sets, copied here on purpose: the figure must plot exactly these pairs. */
const pairs = (xs, ys) => xs.map((x, i) => [x, ys[i]]);
const DATA = {
  cafe: pairs([13, 15, 16, 18, 19, 21, 22, 24, 26, 28], [22, 30, 27, 38, 35, 46, 44, 52, 58, 64]),
  mountain: pairs([150, 240, 310, 400, 480, 560, 650, 720, 810, 900], [17.6, 17.9, 16.5, 16.9, 15.4, 16.0, 14.6, 15.1, 13.4, 13.9]),
  apples: pairs([112, 120, 128, 135, 141, 150, 156, 163, 170, 178, 185, 192], [6, 4, 8, 5, 7, 4, 8, 5, 6, 9, 5, 8]),
  houses: pairs([2, 7, 11, 15, 18, 23, 26, 31, 34, 39, 42, 47], [9, 4, 12, 6, 8, 11, 5, 10, 7, 13, 6, 8]),
  fertiliser: pairs([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], [2.1, 3.4, 4.4, 5.1, 5.5, 5.6, 5.3, 4.8, 4.0, 3.0, 1.9]),
  battery: pairs([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [92, 88, 76, 74, 61, 63, 49, 46, 40, 26]),
  revision: pairs([2, 3, 4, 5, 7, 8, 9, 10, 11, 6], [8, 9, 13, 12, 19, 18, 24, 23, 28, 41]),
};

/** The points a built figure plots, read back from its data-x and data-y attributes. */
const plotted = (id) => [...FIGURES[id]().matchAll(/<circle class="pt" data-x="([^"]+)" data-y="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
const squares = (id) => [...FIGURES[id]().matchAll(/<rect class="pt-open" data-x="([^"]+)" data-y="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);

/** The clean data set's rows. */
const ROWS = (() => {
  const [header, ...lines] = CSV.trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], cell])));
})();
/** [x, y] pairs for one station and month, skipping a row with either value missing. */
const csvPairs = (stations, month, xName, yName) => ROWS
  .filter((row) => stations.includes(row.station) && Number(row.month) === month && row[xName] !== '' && row[yName] !== '')
  .map((row) => [Number(row[xName]), Number(row[yName])]);

const covered = new Set();
const expectKey = (fragment, expected) => {
  const q = find(fragment);
  covered.add(q);
  assert.deepEqual(q.keys, [String(expected)], fragment);
  return q;
};
const expectWrong = (q, value, why) => assert.ok(q.wrongs.some((w) => w.value === String(value)), `${q.text.slice(0, 50)}: a message for ${value} (${why})`);
const expectHint = (q, ...numbers) => { for (const n of numbers) assert.ok(q.hints.includes(String(n)), `${q.text.slice(0, 50)}: the hints mention ${n}`); };
/** The page's text with the maths markup and all spaces taken out, so {m:r=0.90} reads as r=0.90. */
const squeezed = (text) => text.replace(/\{m:/g, '').replace(/[{}]/g, '').replace(/\s+/g, '');
const pageSays = (text) => assert.ok(squeezed(plain(SOURCE)).includes(squeezed(text)), `the page says "${text}"`);

// ---------- the figures and the values of r quoted for them ----------

test('every figure plots exactly the pairs this file holds, and the page quotes their r correctly', () => {
  for (const [id, data] of [['bivariate-cafe', 'cafe'], ['bivariate-cafe-line', 'cafe'], ['bivariate-mountain', 'mountain'], ['bivariate-apples', 'apples'], ['bivariate-houses', 'houses'], ['bivariate-fertiliser', 'fertiliser'], ['bivariate-battery', 'battery'], ['bivariate-revision', 'revision']]) {
    assert.deepEqual(plotted(id), DATA[data], id);
  }
  pageSays(`r = ${dp(regression(DATA.cafe).r, 2)} (to 2 decimal places)`);
  pageSays(`r = ${dp(regression(DATA.mountain).r, 2)}`);
  pageSays(`r is only ${dp(regression(DATA.fertiliser).r, 2).toFixed(2)}`);
  // The question figures: the right option is the description that fits the computed r.
  const apples = regression(DATA.apples).r;
  assert.ok(apples > 0 && apples < 0.4, `apples: weak positive (${apples})`);
  assert.equal(find('mass, in grams, and the number of seeds').correct, 'Weak positive correlation');
  assert.ok(Math.abs(regression(DATA.houses).r) < 0.2, 'houses: no correlation');
  assert.ok(Math.abs(regression(DATA.fertiliser).r) < 0.2, 'fertiliser: little linear correlation');
  const fertiliserPeak = DATA.fertiliser.reduce((best, p) => (p[1] > best[1] ? p : best));
  assert.equal(fertiliserPeak[0], 50, 'the yield peaks at 50 grams per square metre');
  assert.equal(find('charge left in a battery').correct, `r = ${dp(regression(DATA.battery).r, 2)}`);
  // The possible outlier: r with all 10 students, and without the one at (6, 41).
  const outlier = find('hours each of 10 students spent revising');
  const withoutOutlier = DATA.revision.filter(([x, y]) => !(x === 6 && y === 41));
  assert.equal(withoutOutlier.length, 9);
  assert.ok(outlier.text.includes(`coefficient is ${dp(regression(DATA.revision).r, 2).toFixed(2)}`), 'r with the outlier');
  assert.ok(outlier.text.includes(`it is ${dp(regression(withoutOutlier).r, 2).toFixed(2)}`), 'r without the outlier');
  assert.ok(outlier.solution.includes('from 0.98 to 0.60'));
  // r = -1: the right option is the only set on one falling straight line; the others are r = 1 and between -1 and 0.
  const minusOne = find('has a correlation coefficient of exactly');
  const optionSets = [...minusOne.block.matchAll(/<li(?: data-why="[^"]*"| data-correct)>([^<]*)<\/li>/g)]
    .map((m) => [...m[1].matchAll(/\((\d+), (\d+)\)/g)].map((p) => [Number(p[1]), Number(p[2])]));
  const optionR = optionSets.map((set) => regression(set).r);
  assert.equal(optionSets.length, 3);
  assert.equal(dp(optionR[2], 6), -1, 'the right option');
  assert.equal(dp(optionR[0], 6), 1, 'the rising set');
  assert.ok(optionR[1] > -1 && optionR[1] < -0.9, `the uneven set: ${optionR[1]}`);
  assert.ok(optionSets[2].every(([x, y]) => y === 20 - 2 * x), 'the solution names the line y = 20 - 2x');
});

test('the cafe line is the least-squares line of the cafe data, rounded, and the worked example uses it', () => {
  const { a, b } = regression(DATA.cafe);
  assert.equal(dp(a, 1), -14.2);
  assert.equal(sf(b, 3), 2.76);
  assert.ok(/data-line-a="-14.2" data-line-b="2.76"/.test(FIGURES['bivariate-cafe-line']()));
  assert.equal(times(2.76, 23), 63.48);
  assert.equal(plus(-14.2, 63.48), 49.28);
  pageSays('2.76*23=63.48');
  pageSays('y=-14.2+63.48=49.28');
  assert.equal(Math.min(...DATA.cafe.map(([x]) => x)), 13, 'the coldest day is 13 degrees');
});

// ---------- the answers ----------

test('the warm-up and recap answers', () => {
  const gradient = expectKey('through the points {m:(2, 7)} and {m:(6, 19)}', (19 - 7) / (6 - 2));
  expectWrong(gradient, 19 - 7, 'the rise only'); expectWrong(gradient, '1/3', 'upside down');
  const rise = expectKey('{m:y=12+3x}', 3 * 5);
  expectWrong(rise, 12 + 3 * 5, 'y at x = 5'); expectWrong(rise, 3, 'the gradient alone');
  const value = expectKey('{m:y=20-2.5x}', 20 - 2.5 * 6);
  expectWrong(value, 20 + 2.5 * 6, 'sign'); expectWrong(value, 2.5 * 6, 'bx only');
  const iqr = expectKey('upper quartile is 22.3', dp(22.3 - 14.6, 1));
  expectWrong(iqr, dp(22.3 + 14.6, 1), 'the sum'); expectWrong(iqr, dp((22.3 + 14.6) / 2, 2), 'the midpoint');
  const line = find('gradient {m:-2} through the point {m:(3, 10)}');
  covered.add(line);
  const c = 10 - -2 * 3;
  assert.equal(line.keys[0], `y=-2x+${c}`);
  assert.ok(line.keys.every((k) => matches(k, line.keys, 'exact')));
  expectWrong(line, 'y=-2x+10', 'the point as intercept'); expectWrong(line, `y=-2x+${10 - 2 * 3}`, 'the bracket');
});

test('lesson 5: predictions and changes from given lines', () => {
  const bush = expectKey('mass of fruit in kilograms', sf(plus(1.84, times(0.62, 7.5)), 3));
  expectWrong(bush, times(0.62, 7.5), 'bx only'); expectWrong(bush, times(plus(1.84, 0.62), 7.5), 'added first');
  expectHint(bush, times(0.62, 7.5));
  const ponds = expectKey('clumps of frog spawn', sf(times(0.85, 12), 3));
  expectWrong(ponds, plus(3.2, times(0.85, 12)), 'the prediction at 12'); expectWrong(ponds, 0.85, 'the gradient');
  const gas = expectKey('the gas a house used', sf(plus(412, -times(18.6, 6.5)), 3));
  expectWrong(gas, plus(412, times(18.6, 6.5)), 'sign'); expectWrong(gas, times(18.6, 6.5), 'bx only'); expectWrong(gas, plus(412, -times(18.6, 6.5)), 'unrounded');
  expectHint(gas, times(18.6, 6.5));
  // The intercept that does mean something: 0 degrees is inside -6 to 5.
  assert.ok(find('call-outs a breakdown service gets').correct.includes('inside the data'));
  assert.ok(-6 <= 0 && 0 <= 5);
  // The sign rule: r = -0.78, so only the falling line.
  assert.match(find('{m:r=-0.78}').correct, /5\.2 - 0\.4x/);
});

test('lesson 6: interpolation and extrapolation', () => {
  const lorry = expectKey('fuel used in litres', sf(plus(17.3, times(4.6, 6.2)), 3));
  expectWrong(lorry, times(4.6, 6.2), 'bx only'); expectWrong(lorry, plus(17.3, times(4.6, 6.2)), 'unrounded');
  assert.ok(6.2 >= 2.5 && 6.2 <= 9.0, 'interpolation');
  // The worked example: 35 inside 20 to 60, 95 outside and negative.
  assert.equal(plus(84.5, -times(0.92, 35)), 52.3);
  assert.equal(plus(84.5, -times(0.92, 95)), -2.9);
  pageSays('y=84.5-32.2=52.3'); pageSays('y=84.5-87.4=-2.9');
  assert.match(find('A running club').correct, /trains 25 kilometres/);
  assert.ok(25 > 10 && 25 < 40 && 60 > 40);
  assert.match(find('24 rivers').correct, /at 25 degrees/);
  assert.ok(3.5 >= 3 && 17 <= 18 && 25 > 18);
});

test('lesson 7 and the exam: every value of r and every line is worked out again from the CSV', () => {
  // July at Oxford and Lerwick (worked example and figure).
  const oxfordJuly = csvPairs(['Oxford'], 7, 'sun_hours', 'tmax_degC');
  const lerwickJuly = csvPairs(['Lerwick'], 7, 'sun_hours', 'tmax_degC');
  assert.equal(oxfordJuly.length, 30); assert.equal(lerwickJuly.length, 30);
  assert.equal(dp(regression([...oxfordJuly, ...lerwickJuly]).r, 2), 0.9);
  assert.equal(dp(regression(oxfordJuly).r, 2), 0.84);
  assert.equal(dp(regression(lerwickJuly).r, 2), 0.51);
  pageSays('For all 60 Julys together, r=0.90. For Oxford alone r=0.84, and for Lerwick alone r=0.51.');
  assert.ok(lerwickJuly.every(([, t]) => t < 17) && oxfordJuly.every(([, t]) => t > 20), 'the two groups are apart');
  const oxfordLowest = Math.min(...oxfordJuly.map(([s]) => s));
  assert.equal(oxfordLowest, 157);
  assert.equal(Math.max(...oxfordJuly.map(([s]) => s)), 303.7);
  assert.ok(lerwickJuly.filter(([s]) => s < oxfordLowest).length > 15, 'most Lerwick Julys are below Oxford\'s lowest');
  assert.deepEqual(plotted('bivariate-july-two-stations'), oxfordJuly, 'the circles are the Oxford rows of the CSV');
  assert.deepEqual(squares('bivariate-july-two-stations'), lerwickJuly, 'the squares are the Lerwick rows');
  // The Oxford July line (faded example) and its use for Lerwick.
  const oxfordLine = regression(oxfordJuly);
  assert.equal(dp(oxfordLine.a, 2), 14.93); assert.equal(sf(oxfordLine.b, 3), 0.0383);
  assert.equal(dp(plus(14.93, times(0.0383, 120)), 1), 19.5, 'the Oxford line at 120 hours');
  assert.ok(19.5 > Math.max(...lerwickJuly.map(([, t]) => t)));
  // January at Tiree and Oxford.
  const tireeJan = csvPairs(['Tiree'], 1, 'sun_hours', 'tmax_degC');
  const oxfordJan = csvPairs(['Oxford'], 1, 'sun_hours', 'tmax_degC');
  assert.equal(tireeJan.length, 29);
  assert.equal(dp(regression(tireeJan).r, 2), -0.61);
  assert.equal(dp(regression(oxfordJan).r, 2), 0.22);
  assert.equal(Math.abs(dp(regression([...tireeJan, ...oxfordJan]).r, 2)), 0);
  assert.equal(tireeJan.length + oxfordJan.length, 59);
  // The Oxford air-frost lines: January (typed), February (typed) and December (extrapolation).
  const frostJan = csvPairs(['Oxford'], 1, 'tmin_degC', 'airfrost_days');
  const jan = regression(frostJan);
  assert.equal(dp(jan.a, 2), 15.96); assert.equal(dp(jan.b, 2), -3.16); assert.equal(dp(jan.r, 2), -0.91);
  assert.deepEqual([Math.min(...frostJan.map(([t]) => t)), Math.max(...frostJan.map(([t]) => t))], [-1, 4.8]);
  const january = expectKey('Oxford January with a mean daily minimum of 2.3', dp(plus(15.96, -times(3.16, 2.3)), 1));
  expectWrong(january, dp(plus(15.96, times(3.16, 2.3)), 1), 'sign'); expectWrong(january, dp(times(3.16, 2.3), 1), 'bx only'); expectWrong(january, plus(15.96, -times(3.16, 2.3)), 'unrounded');
  expectHint(january, times(3.16, 2.3));
  const mar = regression(csvPairs(['Oxford'], 3, 'tmin_degC', 'airfrost_days'));
  assert.equal(dp(mar.a, 2), 12.14); assert.equal(dp(mar.b, 2), -2.29);
  const march = expectKey('30 Marches at Oxford', sf(times(2.29, 2), 3));
  expectWrong(march, plus(12.14, -times(2.29, 2)), 'the prediction at 2'); expectWrong(march, 2.29, 'the gradient');
  const frostDec = csvPairs(['Oxford'], 12, 'tmin_degC', 'airfrost_days');
  const dec = regression(frostDec);
  assert.equal(dp(dec.a, 2), 15.06); assert.equal(dp(dec.b, 2), -2.46);
  assert.deepEqual([Math.min(...frostDec.map(([t]) => t)), Math.max(...frostDec.map(([t]) => t))], [-2.2, 8.3]);
  assert.equal(plus(15.06, -times(2.46, 9.5)), -8.31);
  assert.ok(find('30 Decembers at Oxford').text.includes('-8.31'));
  assert.equal(dp(15.06 / 2.46, 1), 6.1, 'the December line reaches 0 days at about 6.1 degrees');
  assert.ok(find('30 Decembers at Oxford').solution.includes('x=6.1'));
  // Tiree in June (exam question 1).
  const june = csvPairs(['Tiree'], 6, 'rain_mm', 'sun_hours');
  const juneLine = regression(june);
  assert.equal(dp(juneLine.r, 2), -0.52); assert.equal(dp(juneLine.a, 1), 246.7); assert.equal(sf(juneLine.b, 3), -0.832);
  assert.deepEqual([Math.min(...june.map(([x]) => x)), Math.max(...june.map(([x]) => x))], [22.9, 135.8]);
  pageSays('runs from 22.9 to 135.8 millimetres');
  const tiree = expectKey('June at Tiree with 75 millimetres', sf(plus(246.7, -times(0.832, 75)), 3));
  expectWrong(tiree, plus(246.7, times(0.832, 75)), 'sign'); expectWrong(tiree, plus(246.7, -times(0.832, 75)), 'unrounded');
  assert.ok(tiree.markscheme[1].includes(tiree.keys[0]));
  assert.ok(180 > 135.8, 'part (d) is an extrapolation');
});

test('the faded examples\' blanks are right', () => {
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]+)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(blanks, [
    times(2.15, 12), plus(8.4, times(2.15, 12)),
    times(3.4, 9), plus(6.5, times(3.4, 9)),
    times(0.0383, 230), sf(plus(14.93, times(0.0383, 230)), 3),
    dp((8.3 - 13.9) / (12 - 4), 2), plus(13.9, times(0.7, 4)),
  ]);
  // The worked example in Flip it.
  assert.equal(dp((40.6 - 31.6) / (25 - 10), 2), 0.6);
  assert.equal(plus(31.6, -times(0.6, 10)), 25.6);
});

test('the Flip it, mixed review and the nursery exam question', () => {
  const gradient = expectKey('{m:y=22.4} when {m:x=15}', dp((33.4 - 22.4) / (40 - 15), 2));
  expectWrong(gradient, dp(33.4 - 22.4, 1), 'the rise only'); expectWrong(gradient, dp(25 / 11, 2), 'upside down');
  const slope = (52.1 - 40.1) / (6 - 16);
  const intercept = expectKey('{m:y=52.1} when {m:x=6}', plus(52.1, -times(dp(slope, 1), 6)));
  expectWrong(intercept, dp(slope, 1), 'the gradient'); expectWrong(intercept, plus(52.1, times(dp(slope, 1), 6)), 'sign');
  const laundry = expectKey('laundry in kilograms', sf(plus(3.8, times(0.35, 66)), 3));
  expectWrong(laundry, times(0.35, 66), 'bx only');
  const pool = expectKey('outdoor pool', times(3.5, 6));
  expectWrong(pool, 140 - times(3.5, 6), 'the prediction at 6'); expectWrong(pool, -times(3.5, 6), 'the signed change');
  const backwards = expectKey('{m:y=19.2} when {m:x=8}', dp((13.2 - 19.2) / (20 - 8), 2));
  expectWrong(backwards, 0.5, 'sign'); expectWrong(backwards, (20 - 8) / (13.2 - 19.2), 'upside down');
  const nursery = expectKey('bed that gets 11 hours of sunlight', sf(plus(2.8, times(1.42, 11)), 3));
  expectWrong(nursery, times(1.42, 11), 'bx only'); expectWrong(nursery, plus(2.8, times(1.42, 11)), 'unrounded');
  assert.ok(nursery.markscheme[1].includes(nursery.keys[0]));
});

test('the general statements about curves and units hold', () => {
  // A hump (rise then fall) gives r near 0: the fertiliser plots.
  assert.ok(Math.abs(regression(DATA.fertiliser).r) < 0.2);
  pageSays('climbing to a peak and coming down again');
  // A curve that falls fast and then levels off can still give a large r, so the page must not call it weak.
  const levelling = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => [x, 60 * 0.7 ** x]);
  assert.ok(regression(levelling).r < -0.7, `levelling-off curve: r = ${regression(levelling).r}`);
  pageSays('falls fast and then levels off, can still show fairly strong correlation');
  // Celsius to Fahrenheit multiplies by 1.8 and adds 32; r does not change, and the page says it is shifted as well as stretched.
  const fahrenheit = DATA.cafe.map(([x, y]) => [1.8 * x + 32, y]);
  assert.equal(dp(regression(fahrenheit).r, 6), dp(regression(DATA.cafe).r, 6));
  pageSays('only stretched and shifted along an axis');
  pageSays('also adds 32 to every value');
});

test('words and letters keep one meaning across the course', () => {
  // Interpolation links back to its first meaning, in Diagrams for one variable, and says this use is different.
  assert.match(SOURCE, /<b>interpolation<\/b> in <a href="single-variable.html">Diagrams for one variable<\/a>/);
  pageSays('Here it is used in a different way');
  // m is the gradient in y = mx + c, so no line on this page uses m for anything else.
  assert.ok(!/\{m:[^}]*[0-9]m\}/.test(SOURCE), 'no line has a variable called m');
  assert.ok(find('the mass of a joint of meat').text.includes('t=25+38w'));
});

// ---------- rules over every question ----------

// the optional "Push it!" questions have their own table, in stats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(SOURCE, q.block));
test('every typed question is checked above', () => {
  const missed = taught.filter((q) => !covered.has(q)).map((q) => q.text.slice(0, 70));
  assert.deepEqual(missed, []);
});

test('every key is accepted by the checker, and no wrong-answer value is also right', () => {
  for (const q of typed) {
    for (const key of q.keys) assert.ok(matches(key, q.keys, q.mode), `${q.text.slice(0, 50)}: ${key}`);
    for (const wrong of q.wrongs) assert.ok(!matches(wrong.value, q.keys, q.mode), `${q.text.slice(0, 50)}: the wrong value ${wrong.value} is marked right`);
  }
});

test('every typed question states its accuracy, and every key is written to exactly that accuracy', () => {
  for (const q of typed) {
    const figures = /to (\d) significant figures/.exec(q.text);
    const places = /to (\d) decimal places?/.exec(q.text);
    const whole = /The answer is a whole number/.test(q.text);
    const exact = /Give the exact value|The answer is exact|Give it in the form/.test(q.text);
    assert.equal([figures, places, whole, exact].filter(Boolean).length, 1, `${q.text.slice(0, 60)}: states one accuracy`);
    const key = q.keys[0];
    if (figures) assert.equal(key.replace('-', '').replace('.', '').replace(/^0+/, '').length, Number(figures[1]), `${key} has ${figures[1]} significant figures`);
    if (places) assert.equal(key.split('.')[1]?.length ?? 0, Number(places[1]), `${key} has ${places[1]} decimal places`);
    if (whole) assert.match(key, /^-?\d+$/);
    if (/^-?\d+\.\d+$/.test(key)) assert.ok(!key.endsWith('0'), `${key} ends in 0`);
  }
});

test('every question with marks has a mark scheme with one line per mark, and every multiple-choice question three options with one right', () => {
  for (const q of QUESTIONS.filter((x) => x.marks > 0)) assert.equal(q.markscheme.length, q.marks, q.text.slice(0, 50));
  for (const q of QUESTIONS.filter((x) => x.type === 'mc')) {
    const options = /<ul class="options">([\s\S]*?)<\/ul>/.exec(q.block)[1].match(/<li/g).length;
    assert.equal(options, 3, q.text.slice(0, 50));
    assert.equal((q.block.match(/data-correct/g) ?? []).length, 1, q.text.slice(0, 50));
  }
});

test('every small cloud has the r its label claims, worked out from the points drawn', () => {
  const panelsOf = (id) => FIGURES[id]().split('<g data-panel="').slice(1).map((part) => ({
    name: part.slice(0, part.indexOf('"')),
    points: [...part.matchAll(/data-x="([^"]+)" data-y="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]),
  }));
  const kinds = Object.fromEntries(panelsOf('bivariate-kinds').map(({ name, points }) => [name, regression(points).r]));
  // The page's own words: strong above about 0.7, weak below about 0.4.
  assert.ok(kinds['strong positive'] > 0.7 && kinds['strong negative'] < -0.7);
  assert.ok(kinds['weak positive'] > 0.2 && kinds['weak positive'] < 0.4 && kinds['weak negative'] < -0.2 && kinds['weak negative'] > -0.4);
  assert.ok(Math.abs(kinds['no correlation']) < 0.01 && Math.abs(kinds['a curve, not linear']) < 0.1);
  assert.equal(Object.keys(kinds).length, 6);
  for (const id of ['bivariate-scale-of-r', 'bivariate-steep-shallow']) {
    for (const { name, points } of panelsOf(id)) {
      assert.equal(points.length, 12);
      assert.ok(Math.abs(regression(points).r - Number(/r = (-?[\d.]+)/.exec(name)[1])) < 0.005, `${id}: ${name}`);
    }
  }
  assert.deepEqual(panelsOf('bivariate-scale-of-r').map(({ name }) => name), ['r = -1', 'r = 1', 'r = -0.65', 'r = 0.65', 'r = 0']);
});

test('the sugar line picture has the worked example\'s range and its two predictions', () => {
  const svg = FIGURES['bivariate-sugar-range']();
  assert.match(svg, /data-range-from="20" data-range-to="60"/);
  const points = [...svg.matchAll(/<circle class="pt" data-x="([^"]+)" data-y="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(points, [35, 95].map((x) => [x, Number((84.5 - 0.92 * x).toFixed(1))]));
});

test('each vertical distance runs from a cafe point to the given line', () => {
  const svg = FIGURES['bivariate-cafe-distances']();
  const points = plotted('bivariate-cafe-distances');
  const distances = [...svg.matchAll(/data-distance="(-?[\d.]+)"/g)].map((m) => Number(m[1]));
  assert.equal(points.length, 10);
  points.forEach(([x, y], i) => assert.ok(Math.abs(distances[i] - (y + 14.2 - 2.76 * x)) < 0.006, `x = ${x}`));
});

test('the invented sections do what their captions say', () => {
  const panels = FIGURES['bivariate-sections']().split('data-panel=').slice(1).map((panel) => panel.split('data-section=').slice(1).map((section) => [...section.matchAll(/data-x="([^"]+)" data-y="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])])));
  const [apart, crossed] = panels.map((sections) => ({ each: sections.map((points) => regression(points).r), all: regression(sections.flat()).r }));
  assert.ok(apart.each.every((r) => Math.abs(r) < 0.01) && apart.all > 0.8, JSON.stringify(apart));
  assert.ok(crossed.each[0] > 0.9 && crossed.each[1] < -0.9 && Math.abs(crossed.all) < 0.05, JSON.stringify(crossed));
});

test('the cafe points are all in the top right and bottom left of the two means', () => {
  const [, meanX, meanY] = /data-mean-x="([\d.]+)" data-mean-y="([\d.]+)"/.exec(FIGURES['bivariate-cafe-quarters']()).map(Number);
  assert.deepEqual([meanX, meanY], [20.2, 41.6]);
  const points = plotted('bivariate-cafe-quarters');
  assert.equal(points.filter(([x, y]) => x > meanX && y > meanY).length, 5);
  assert.equal(points.filter(([x, y]) => x < meanX && y < meanY).length, 5);
});
