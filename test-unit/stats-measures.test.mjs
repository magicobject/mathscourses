// Checks for the Statistics "Location and spread" page (src/pages/courses/a-level-statistics/measures.html) that a
// general test cannot make. Every typed answer, every wrong-answer value, the numbers in the hints and mark schemes, and
// every blank in a "Now you finish it" example are worked out again here from what the question prints, with this file's
// own arithmetic: data is sorted and halved for quartiles, grouped data is interpolated class by class, and every
// variance is worked from the squared deviations as well as from the totals. Every value that comes from the practice
// data set is read again from the CSV. The two figures that hold a question's data are read back from their drawn bars
// and box, not from the numbers in the figure code. Keys must be written to exactly the accuracy the question states,
// "exact" keys must equal the unrounded value, and no rounded key may sit within 1e-6 of a rounding boundary.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/measures.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'measures.html'));
const CSV = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8');

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', rsquo: "'", ldquo: '"', rdquo: '"', nbsp: ' ', Sigma: 'S', sigma: 's', macr: '', divide: '/', times: '*', hellip: '...' };
const decode = (text) => text.replace(/&([a-zA-Z]+);/g, (whole, name) => ENTITIES[name] ?? whole);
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
    solution: plain(/<div class="solution">([\s\S]*?)<ul class="markscheme">|<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.slice(1).find(Boolean) ?? ''),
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

const total = (values) => values.reduce((sum, v) => sum + v, 0);
const meanOf = (values) => total(values) / values.length;
const ordered = (values) => [...values].sort((a, b) => a - b);
function medianOf(values) {
  const s = ordered(values);
  const middle = Math.floor(s.length / 2);
  return s.length % 2 ? s[middle] : (s[middle - 1] + s[middle]) / 2;
}
/** The page's rule: the median splits the ordered data into halves (the median itself in neither when n is odd). */
function quartilesByHalves(values) {
  const s = ordered(values);
  const half = Math.floor(s.length / 2);
  return { q1: medianOf(s.slice(0, half)), q3: medianOf(s.slice(s.length - half)) };
}
/** The other common rule the page names: Q1 at position n/4, Q3 at 3n/4 (round up, or halfway when whole). */
function quartilesByPosition(values) {
  const s = ordered(values);
  const at = (position) => (Number.isInteger(position) ? (s[position - 1] + s[position]) / 2 : s[Math.ceil(position) - 1]);
  return { q1: at(s.length / 4), q3: at((3 * s.length) / 4) };
}
/** Variance from the squared deviations (divisor n, or n - 1). */
const sumOfSquaredDeviations = (values) => { const m = meanOf(values); return total(values.map((v) => (v - m) ** 2)); };
const varianceOf = (values) => sumOfSquaredDeviations(values) / values.length;
const sdOf = (values) => Math.sqrt(varianceOf(values));
const sampleSdOf = (values) => Math.sqrt(sumOfSquaredDeviations(values) / (values.length - 1));
/** Variance from the totals, a second route that must agree with the first. */
const varianceFromTotals = (n, sumX, sumX2) => sumX2 / n - (sumX / n) ** 2;
/** Expands a frequency table into its list of values. */
const expand = (rows) => rows.flatMap(([x, f]) => Array(f).fill(x));
/** Expands grouped classes into their midpoints, once per value. */
const midpoints = (classes) => classes.flatMap(([lo, hi, f]) => Array(f).fill((lo + hi) / 2));
/** Linear interpolation at a position, class by class. */
function interpolate(classes, position) {
  let before = 0;
  for (const [lo, hi, f] of classes) {
    if (before + f >= position) return lo + ((position - before) / f) * (hi - lo);
    before += f;
  }
  throw new Error(`position ${position} is beyond the data`);
}
const sizeOf = (classes) => total(classes.map(([, , f]) => f));

/** Distance from a rounding boundary, in units of the last kept digit: fails if within 1e-6. */
function guardBoundary(value, scale, label) {
  const scaled = Math.abs(value) * scale;
  const distance = Math.abs(scaled - Math.floor(scaled) - 0.5);
  assert.ok(distance > 1e-6, `${label}: ${value} is too close to a rounding boundary`);
}
function dp(value, places) {
  guardBoundary(value, 10 ** places, `${places} d.p.`);
  return (Math.round(value * 10 ** places) / 10 ** places).toFixed(places);
}
function sf(value, figures) {
  const power = Math.floor(Math.log10(Math.abs(value)));
  guardBoundary(value, 10 ** (figures - 1 - power), `${figures} s.f.`);
  return Number(value.toPrecision(figures)).toFixed(Math.max(0, figures - 1 - power));
}
const exact = (value) => { const text = String(Math.round(value * 1e9) / 1e9); assert.ok(Math.abs(Number(text) - value) < 1e-9); return text; };

// The data set, read here.
const ROWS = (() => {
  const [header, ...lines] = CSV.trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], cell])));
})();
const series = (station, month, column, fromYear = 1991, toYear = 2020) => ROWS
  .filter((r) => r.station === station && Number(r.month) === month && Number(r.year) >= fromYear && Number(r.year) <= toYear)
  .sort((a, b) => Number(a.year) - Number(b.year))
  .map((r) => ({ year: Number(r.year), value: Number(r[column]) }));
/** Reads a two-column table (year or value, then a number) by its id. */
const tableRows = (id) => [...new RegExp(`<table class="data-table" id="${id}">([\\s\\S]*?)</table>`).exec(SOURCE)[1].matchAll(/<tr><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)].map((m) => [Number(m[1]), Number(m[2])]);
/** Reads a frequency table inside a question block. */
const questionTable = (q) => [...q.block.matchAll(/<tr><td>(\d+)<\/td><td>(\d+)<\/td><\/tr>/g)].map((m) => [Number(m[1]), Number(m[2])]);
/** Sums of tenths as whole numbers, so 0.1 + 0.2 never drifts. */
const tenths = (values) => total(values.map((v) => Math.round(v * 10)));
const hundredthsOfSquares = (values) => total(values.map((v) => Math.round(v * 10) ** 2));

const covered = new Set();
const expectKey = (fragment, expected) => {
  const q = find(fragment);
  covered.add(q);
  assert.deepEqual(q.keys, [String(expected)], fragment);
  return q;
};
const expectWrong = (q, value, why) => assert.ok(q.wrongs.some((w) => Number(w.value) === Number(value)), `${q.text.slice(0, 50)}: a message for ${value} (${why})`);
const expectHint = (q, ...numbers) => { for (const n of numbers) assert.ok(q.hints.includes(String(n)), `${q.text.slice(0, 50)}: the hints mention ${n}`); };

// ---------- the answers ----------

test('the warm-up and recap answers', () => {
  const pebbles = [8.5, 12.1, 9.7, 11.4, 10.3];
  const pebbleQ = expectKey('Five pebbles', exact(meanOf(pebbles)));
  expectWrong(pebbleQ, total(pebbles), 'the total'); expectWrong(pebbleQ, medianOf(pebbles), 'the median');
  const emails = [23, 17, 31, 26, 19, 28, 22, 35];
  const emailQ = expectKey('emails on eight days', exact(medianOf(emails)));
  expectWrong(emailQ, (emails[3] + emails[4]) / 2, 'unsorted middle'); expectWrong(emailQ, ordered(emails)[3], 'the 4th only');
  const quarter = expectKey('graph shows 60 values', 60 / 4);
  expectWrong(quarter, 60 / 2, 'the median'); expectWrong(quarter, (3 * 60) / 4, 'the upper quartile');
  const recap = [[0, 10, 4], [10, 20, 9], [20, 30, 7]];
  const recapQ = expectKey('20 values are grouped into the classes 0 to 10', exact(meanOf(midpoints(recap))));
  expectWrong(recapQ, meanOf([5, 15, 25]), 'mean of midpoints'); expectWrong(recapQ, total(midpoints(recap)), 'the total');
  const square = expectKey('Work out {m:frac(52', exact(52 / 8 - 2.5 * 2.5));
  expectWrong(square, 52 / 8 - 2.5 * 2, 'doubled'); expectWrong(square, (52 / 8 - 2.5) ** 2, 'bracket');
});

test('lesson 1: the mean, median, midrange and a weighted mean', () => {
  const eggs = [58.2, 61.7, 55.9, 63.4, 60.1, 57.6, 62.3];
  const eggQ = expectKey('Seven eggs', dp(meanOf(eggs), 2));
  expectWrong(eggQ, tenths(eggs) / 10, 'the total'); expectWrong(eggQ, Math.floor(meanOf(eggs) * 100) / 100, 'cut off'); expectWrong(eggQ, medianOf(eggs), 'the median');
  expectHint(eggQ, tenths(eggs) / 10);
  const times = [312, 287, 295, 330, 268, 301, 344, 279, 309, 291];
  const timeQ = expectKey('Ten reaction times', exact(medianOf(times)));
  expectWrong(timeQ, (times[4] + times[5]) / 2, 'unsorted'); expectWrong(timeQ, ordered(times)[4], 'one middle'); expectWrong(timeQ, ordered(times)[5], 'the other middle');
  const sigmaQ = expectKey('= 156.8', exact(156.8 / 14));
  expectWrong(sigmaQ, sf(14 / 156.8, 4), 'upside down');
  const pumpkins = [3.8, 7.5, 12.4, 5.1, 9.6, 6.9];
  const pumpkinQ = expectKey('Six pumpkins', exact((Math.min(...pumpkins) + Math.max(...pumpkins)) / 2));
  expectWrong(pumpkinQ, exact(Math.max(...pumpkins) - Math.min(...pumpkins)), 'range'); expectWrong(pumpkinQ, exact(meanOf(pumpkins)), 'mean'); expectWrong(pumpkinQ, exact(medianOf(pumpkins)), 'median');
  const ratings = [[7.2, 3], [8.5, 2], [6.1, 1]];
  const weighted = total(ratings.map(([x, w]) => x * w));
  const ratingQ = expectKey('review site', exact(weighted / 6));
  expectWrong(ratingQ, dp(meanOf(ratings.map(([x]) => x)), 2), 'unweighted'); expectWrong(ratingQ, exact(weighted / 3), 'over 3'); expectWrong(ratingQ, exact(weighted), 'the total');
  // The worked and faded examples.
  const battery = [11.4, 9.8, 12.6, 10.2, 13.1, 9.8, 11.9, 10.6];
  assert.equal(tenths(battery), 894); assert.equal(meanOf(battery), 11.175); assert.equal(medianOf(battery), 11);
  assert.equal(exact((Math.min(...battery) + Math.max(...battery)) / 2), '11.45');
  assert.equal((2 * 58 + 2 * 71 + 84) / 5, 68.4); assert.equal(meanOf([58, 71, 84]), 71);
  const leaves = [7.4, 5.9, 8.2, 6.6, 9.1, 6.3];
  assert.equal(tenths(leaves), 435); assert.equal(exact(meanOf(leaves)), '7.25'); assert.equal(exact(medianOf(leaves)), '7');
});

test('lesson 2: frequency tables and grouped data', () => {
  const fuses = [[0, 31], [1, 12], [2, 5], [3, 2]];
  const fuseQ = expectKey('50 boxes of 3 fuses', exact(meanOf(expand(fuses))));
  expectWrong(fuseQ, total(expand(fuses)), 'the total'); expectWrong(fuseQ, meanOf([0, 1, 2, 3]), 'mean of x'); expectWrong(fuseQ, 50 / 4, 'mean of f');
  const beds = find('bedrooms in 30 houses');
  const bedRows = questionTable(beds);
  assert.equal(sizeOf(bedRows.map(([x, f]) => [x, x, f])), 30);
  const bedQ = expectKey('bedrooms in 30 houses', exact(medianOf(expand(bedRows))));
  const mode = bedRows.reduce((best, row) => (row[1] > best[1] ? row : best))[0];
  assert.equal(mode, bedRows[2][0], 'the mode is also the middle row');
  expectWrong(bedQ, mode, 'the mode and the middle row'); expectWrong(bedQ, (30 + 1) / 2, 'the position');
  const potatoes = [[100, 150, 8], [150, 200, 19], [200, 250, 15], [250, 350, 8]];
  const potatoQ = expectKey('50 onions', sf(meanOf(midpoints(potatoes)), 3));
  const byEnd = (pick) => total(potatoes.map(([lo, hi, f]) => pick(lo, hi) * f)) / 50;
  expectWrong(potatoQ, sf(byEnd((lo) => lo), 3), 'lower ends'); expectWrong(potatoQ, sf(byEnd((lo, hi) => hi), 3), 'upper ends');
  expectWrong(potatoQ, meanOf(potatoes.map(([lo, hi]) => (lo + hi) / 2)), 'mean of midpoints');
  // The worked and faded examples, and the running example of the 80 calls.
  const misprints = [[0, 14], [1, 12], [2, 8], [3, 4], [4, 2]];
  assert.equal(total(expand(misprints)), 48); assert.equal(meanOf(expand(misprints)), 1.2); assert.equal(medianOf(expand(misprints)), 1);
  const calls = [[0, 2, 18], [2, 5, 27], [5, 10, 22], [10, 20, 13]];
  const callTable = [...SOURCE.matchAll(/<tr><td>\{m:(\d+)&lt;=t&lt;(\d+)\}<\/td><td>(\d+)<\/td><td>([\d.]+)<\/td><\/tr>/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  const callTableRaw = [...SOURCE.matchAll(/<tr><td>\{m:(\d+)<=t<(\d+)\}<\/td><td>(\d+)<\/td><td>([\d.]+)<\/td><\/tr>/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  assert.deepEqual(callTable.length ? callTable : callTableRaw, calls, 'the calls table');
  assert.equal(total(midpoints(calls)), 472.5); assert.equal(sf(meanOf(midpoints(calls)), 3), '5.91');
  const cars = [[1, 23], [2, 15], [3, 7], [4, 3], [5, 2]];
  assert.equal(total(expand(cars)), 96); assert.equal(meanOf(expand(cars)), 1.92);
});

test('lesson 3: quartiles from a list, and interpolation for grouped data', () => {
  const trains = [4, 11, 0, 7, 23, 2, 9, 5, 14, 3, 8, 6];
  const trainQuartiles = quartilesByHalves(trains);
  assert.deepEqual(quartilesByPosition(trains), trainQuartiles, 'both rules agree for n = 12');
  const trainQ = expectKey('12 trains were late', exact(trainQuartiles.q3 - trainQuartiles.q1));
  const s = ordered(trains);
  expectWrong(trainQ, s[11] - s[0], 'the range'); expectWrong(trainQ, s[8] - s[2], 'one value each'); expectWrong(trainQ, s[9] - s[2], 'other single values');
  const birds = [41, 36, 52, 47, 39, 58, 44];
  const birdQuartiles = quartilesByHalves(birds);
  assert.deepEqual(quartilesByPosition(birds), birdQuartiles, 'both rules agree for n = 7');
  const birdQ = expectKey('Seven birds', exact(birdQuartiles.q3 - birdQuartiles.q1));
  const b = ordered(birds);
  expectWrong(birdQ, medianOf(b.slice(3)) - medianOf(b.slice(0, 4)), 'median in both halves'); expectWrong(birdQ, b[6] - b[0], 'range');
  // The box plot question: the key is read from the drawn box, and the desc gives the same five values.
  const box = FIGURES['measures-bus-box']();
  const drawn = Object.fromEntries(['min', 'q1', 'median', 'q3', 'max'].map((name) => [name, Number(new RegExp(`data-${name}="([\\d.]+)"`).exec(box)[1])]));
  for (const value of Object.values(drawn)) assert.ok(box.includes(` ${value} minutes`), `the box plot desc gives ${value}`);
  const boxQ = expectKey('box plot shows the journey times', exact(drawn.q3 - drawn.q1));
  expectWrong(boxQ, drawn.max - drawn.min, 'range'); expectWrong(boxQ, drawn.q3 - drawn.median, 'upper part'); expectWrong(boxQ, drawn.median - drawn.q1, 'lower part');
  assert.ok(!box.includes(String(drawn.q3 - drawn.q1)), 'the figure does not print the interquartile range');
  // The fish table.
  const fishTable = [.../<table class="data-table" id="fish-table">([\s\S]*?)<\/table>/.exec(SOURCE)[1].matchAll(/<tr><td>\{m:(\d+)&lt;=l&lt;(\d+)\}<\/td><td>(\d+)<\/td><\/tr>|<tr><td>\{m:(\d+)<=l<(\d+)\}<\/td><td>(\d+)<\/td><\/tr>/g)]
    .map((m) => m.slice(1).filter(Boolean).map(Number));
  assert.deepEqual(fishTable, [[20, 30, 18], [30, 35, 41], [35, 40, 55], [40, 50, 36], [50, 60, 10]]);
  const n = sizeOf(fishTable);
  const p90 = expectKey('90th percentile of the fish', sf(interpolate(fishTable, (90 * n) / 100), 3));
  expectWrong(p90, sf(interpolate(fishTable, (90 * (n + 1)) / 100), 3), 'n + 1'); expectWrong(p90, (90 * n) / 100, 'the position');
  expectHint(p90, n, ...fishTable.map((row, i) => total(fishTable.slice(0, i + 1).map(([, , f]) => f))));
  assert.ok(p90.wrongs.some((w) => Number(w.value) === (90 * n) / 100));
  const q1 = expectKey('lower quartile of the fish', sf(interpolate(fishTable, n / 4), 3));
  expectWrong(q1, n / 4, 'the position'); expectWrong(q1, 35, 'the class end');
  const sixteenth = expectKey('estimate the 16th value', exact(interpolate([[0, 10, 14], [10, 20, 8]], 16)));
  expectWrong(sixteenth, 15, 'midpoint'); expectWrong(sixteenth, ((16 - 14) / 8) * 10, 'no boundary'); expectWrong(sixteenth, 10 + (16 / 8) * 10, 'no b');
  // The worked and faded examples.
  const seedlings = [14.2, 9.6, 12.8, 16.5, 11.1, 13.7, 10.4, 15.3, 12.0, 17.9, 13.1];
  assert.deepEqual(quartilesByHalves(seedlings), { q1: 11.1, q3: 15.3 }); assert.equal(medianOf(seedlings), 13.1);
  assert.deepEqual(quartilesByPosition(seedlings), quartilesByHalves(seedlings));
  const apples = [1.42, 1.47, 1.51, 1.53, 1.56, 1.58, 1.61, 1.64, 1.69, 1.75];
  assert.deepEqual(quartilesByHalves(apples), { q1: 1.51, q3: 1.64 }); assert.deepEqual(quartilesByPosition(apples), quartilesByHalves(apples));
  const calls = [[0, 2, 18], [2, 5, 27], [5, 10, 22], [10, 20, 13]];
  assert.deepEqual([40, 20, 60, 72].map((position) => sf(interpolate(calls, position), 3)), ['4.44', '2.22', '8.41', '13.8']);
  assert.equal(sf(interpolate(calls, 60) - interpolate(calls, 20), 3), '6.19');
  assert.equal(sf(interpolate([[10, 20, 12], [20, 25, 21], [25, 30, 15], [30, 40, 12]], 30), 3), '24.3');
});

test('lesson 4: variance and standard deviation, by both routes, and the data set', () => {
  const screws = [24.6, 25.1, 24.8, 25.4, 24.9, 25.0];
  assert.ok(Math.abs(varianceOf(screws) - varianceFromTotals(6, 149.8, 3740.38)) < 1e-9);
  assert.equal(hundredthsOfSquares(screws), 374038);
  const screwQ = expectKey('Six screws', sf(sdOf(screws), 3));
  expectWrong(screwQ, sf(sampleSdOf(screws), 3), 's'); expectWrong(screwQ, sf(varianceOf(screws), 3), 'variance');
  expectHint(screwQ, 149.8, 3740.38);
  const five = [2, 5, 6, 9, 13];
  const fiveQ = expectKey('variance of 2, 5, 6, 9 and 13', exact(varianceOf(five)));
  expectWrong(fiveQ, sf(sdOf(five), 3), 'sd'); expectWrong(fiveQ, sumOfSquaredDeviations(five) / 4, 'n - 1'); expectWrong(fiveQ, sumOfSquaredDeviations(five), 'the sum');
  // The Lerwick February table is the data set's tmin, year by year.
  const lerwick = series('Lerwick', 2, 'tmin_degC', 2011, 2020);
  assert.deepEqual(tableRows('lerwick-february'), lerwick.map((r) => [r.year, r.value]));
  const temps = lerwick.map((r) => r.value);
  const meanQ = expectKey('mean of the ten February values of tmin', exact(tenths(temps) / 100));
  expectWrong(meanQ, tenths(temps) / 10, 'the total'); expectWrong(meanQ, medianOf(temps), 'the median');
  const sdQ = expectKey('standard deviation of the ten February values of tmin', sf(sdOf(temps), 3));
  expectWrong(sdQ, sf(sampleSdOf(temps), 3), 's'); expectWrong(sdQ, sf(varianceOf(temps), 3), 'variance');
  expectHint(sdQ, hundredthsOfSquares(temps) / 100);
  const four = [4.1, 3.6, 5.2, 4.7];
  const sQ = expectKey('Find {m:s} for the data 4.1', sf(sampleSdOf(four), 3));
  expectWrong(sQ, sf(sdOf(four), 3), 'sigma'); expectWrong(sQ, sf(sumOfSquaredDeviations(four) / 3, 3), 's squared');
  assert.equal(exact(sumOfSquaredDeviations(four)), '1.46');
  const deviations = [3, -5, 1, 4];
  const fifth = expectKey('Four of their deviations', String(-total(deviations)));
  expectWrong(fifth, total(deviations), 'the sum'); expectWrong(fifth, 12 - total(deviations), 'the value');
  assert.equal(meanOf([15, 7, 13, 16, 9]), 12, 'five values with these deviations have mean 12');
  // The worked and faded examples, and the calculator check value.
  assert.equal(exact(varianceOf([6, 9, 11, 4, 10])), '6.8');
  assert.equal(meanOf([6, 7, 8, 9, 10]), meanOf([2, 5, 8, 11, 14]));
  assert.deepEqual([sf(sdOf([6, 7, 8, 9, 10]), 3), sf(sdOf([2, 5, 8, 11, 14]), 3)], ['1.41', '4.24']);
  assert.equal(varianceOf([2, 5, 8, 11, 14]) / varianceOf([6, 7, 8, 9, 10]), 3 ** 2, 'three times the spread'); assert.equal(sf(sdOf([6, 9, 11, 4, 10]), 3), '2.61');
  const bolts = [12.4, 15.1, 13.8, 11.6, 14.9, 13.2];
  assert.equal(hundredthsOfSquares(bolts), 110302); assert.equal(sf(sdOf(bolts), 3), '1.26');
  assert.equal(sdOf([2, 4, 4, 4, 5, 5, 7, 9]), 2); assert.equal(sf(sampleSdOf([2, 4, 4, 4, 5, 5, 7, 9]), 4), '2.138');
  assert.deepEqual(expand([[2, 1], [4, 3], [5, 2], [7, 1], [9, 1]]), [2, 4, 4, 4, 5, 5, 7, 9]);
  assert.equal(sumOfSquaredDeviations([3, 7, 8, 10]), 26); assert.equal(sf(sdOf([3, 7, 8, 10]), 3), '2.55');
});

test('lesson 5: frequency tables and summary statistics', () => {
  const breakdowns = find('breakdowns of a machine');
  const rows = questionTable(breakdowns);
  assert.deepEqual(rows, [[0, 8], [1, 15], [2, 10], [3, 5], [4, 2]]);
  const values = expand(rows);
  const breakdownQ = expectKey('breakdowns of a machine', sf(sdOf(values), 3));
  expectWrong(breakdownQ, exact(varianceOf(values)), 'variance'); expectWrong(breakdownQ, sf(sampleSdOf(values), 3), 's');
  expectHint(breakdownQ, total(values), total(values.map((v) => v * v)), meanOf(values));
  const sixteen = expectKey('= 12 856', exact(varianceFromTotals(16, 452, 12856)));
  expectWrong(sixteen, sf(Math.sqrt(varianceFromTotals(16, 452, 12856)), 3), 'sd'); expectWrong(sixteen, (12856 - 452 ** 2 / 16) / 15, 'n - 1'); expectWrong(sixteen, 452 / 16, 'the mean');
  assert.ok(varianceFromTotals(16, 452, 12856) > 0);
  const twentyFour = expectKey('For 24 values', sf(Math.sqrt(varianceFromTotals(24, 381.6, 6152.4)), 3));
  expectWrong(twentyFour, sf(varianceFromTotals(24, 381.6, 6152.4), 3), 'variance');
  expectWrong(twentyFour, sf(Math.sqrt((6152.4 - 381.6 ** 2 / 24) / 23), 3), 's');
  const grouped = [[0, 10, 5], [10, 20, 12], [20, 30, 16], [30, 50, 7]];
  const groupedQ = expectKey('40 values are grouped as 0 to 10', sf(sdOf(midpoints(grouped)), 3));
  expectWrong(groupedQ, sf(varianceOf(midpoints(grouped)), 3), 'variance'); expectWrong(groupedQ, meanOf(midpoints(grouped)), 'mean');
  expectHint(groupedQ, total(midpoints(grouped)), total(midpoints(grouped).map((v) => v * v)));
  // The worked and faded examples.
  const eggs = expand([[3, 2], [4, 5], [5, 7], [6, 4], [7, 2]]);
  assert.equal(total(eggs), 99); assert.equal(total(eggs.map((v) => v * v)), 515); assert.equal(sf(sdOf(eggs), 3), '1.12');
  assert.equal(1615 / 25, 64.6); assert.equal(sf(Math.sqrt(varianceFromTotals(25, 1615, 105700)), 3), '7.41');
  const calls = midpoints([[0, 2, 18], [2, 5, 27], [5, 10, 22], [10, 20, 13]]);
  assert.equal(total(calls.map((v) => v * v)), 4511.25); assert.equal(sf(sdOf(calls), 3), '4.64');
  assert.equal(518 / 40, 12.95); assert.equal(exact(varianceFromTotals(40, 518, 7015.6)), '7.6875'); assert.equal(sf(Math.sqrt(7.6875), 3), '2.77');
});

test('lesson 6: coding, undone value by value', () => {
  // Build data that fits each coding, code it, and undo it: the page's rules must give the same answers.
  const undo = (ybar, a, b) => a + b * ybar;
  const meanQ = expectKey('coded mean is', exact(undo(3.4, 50, 2)));
  expectWrong(meanQ, 50 + 3.4, 'no multiply'); expectWrong(meanQ, (3.4 + 50) / 2, 'coded again');
  const sdQ = expectKey('x-120', exact(4 * 2.3));
  expectWrong(sdQ, 120 + 4 * 2.3, 'added a'); expectWrong(sdQ, 2.3 / 4, 'divided');
  const coded = expectKey('Twelve values', sf(Math.sqrt(varianceFromTotals(12, 30, 210)), 3));
  expectWrong(coded, 70 + 30 / 12, 'the mean'); expectWrong(coded, varianceFromTotals(12, 30, 210), 'variance');
  const areas = expectKey('variance of some lengths is 2.65', exact(2.65 * 10 ** 2));
  expectWrong(areas, 2.65 * 10, 'times 10');
  const fahrenheit = expectKey('degrees Fahrenheit', exact(1.8 * 6.5));
  expectWrong(fahrenheit, sf(6.5 / 1.8, 3), 'divided'); expectWrong(fahrenheit, exact(1.8 * 11.5 + 32), 'the mean');
  // The rules themselves, on real numbers: coding a list and undoing it gives back the list's own mean and sd.
  const xs = [1487, 1502, 1495, 1478, 1510, 1491];
  const ys = xs.map((x) => (x - 1500) / 10);
  assert.ok(Math.abs(undo(meanOf(ys), 1500, 10) - meanOf(xs)) < 1e-9);
  assert.ok(Math.abs(10 * sdOf(ys) - sdOf(xs)) < 1e-9);
  // The worked and faded examples.
  assert.equal(exact(varianceFromTotals(10, 37, 289)), '15.21'); assert.equal(exact(Math.sqrt(15.21)), '3.9'); assert.equal(exact(200 + 3.7), '203.7');
  assert.equal(exact(varianceFromTotals(20, -14, 132.2)), '6.12'); assert.equal(exact(undo(-0.7, 1500, 10)), '1493');
  assert.equal(sf(10 * Math.sqrt(6.12), 3), '24.7');
  assert.equal(exact(3 * 6.2 + 4), '22.6'); assert.equal(exact(3 * 1.5), '4.5');
});

test('lesson 7: combining and changing data sets, worked from the totals', () => {
  const combinedMean = (groups) => total(groups.map(([n, m]) => n * m)) / total(groups.map(([n]) => n));
  const bottles = expectKey('One machine fills 14 bottles', sf(combinedMean([[14, 31.5], [26, 28.4]]), 3));
  expectWrong(bottles, (31.5 + 28.4) / 2, 'average of the means');
  const added = expectKey('Nine values have mean 16.2', exact(combinedMean([[9, 16.2], [1, 21]])));
  expectWrong(added, (16.2 + 21) / 2, 'halfway'); expectWrong(added, sf((9 * 16.2 + 21) / 9, 4), 'over 9');
  // A combined sd from totals, checked against real groups with those means and sds.
  const groupA = [10, 14, 10, 14, 10, 14, 10, 14]; // n 8, mean 12, sd 2
  const groupB = [12, 18, 12, 18, 12, 18, 12, 18, 12, 18, 12, 18]; // n 12, mean 15, sd 3
  assert.deepEqual([meanOf(groupA), sdOf(groupA), meanOf(groupB), sdOf(groupB)], [12, 2, 15, 3]);
  const combinedQ = expectKey('Group A has 8 values', sf(sdOf([...groupA, ...groupB]), 3));
  expectWrong(combinedQ, (2 + 3) / 2, 'average of sds'); expectWrong(combinedQ, (8 * 2 + 12 * 3) / 20, 'weighted sds'); expectWrong(combinedQ, meanOf([...groupA, ...groupB]), 'the mean');
  expectHint(combinedQ, total(groupA), total(groupA.map((v) => v * v)), total(groupB), total(groupB.map((v) => v * v)));
  const removed = expectKey('Fifteen values have mean 42', exact((15 * 42 - 63) / 14));
  expectWrong(removed, (15 * 42 - 63) / 15, 'over 15');
  const fixedSumX = 150 - 31 + 13;
  const fixedSumX2 = 2300 - 31 ** 2 + 13 ** 2;
  const corrected = expectKey('should have been 13', sf(Math.sqrt(varianceFromTotals(12, fixedSumX, fixedSumX2)), 3));
  expectWrong(corrected, sf(Math.sqrt(varianceFromTotals(12, fixedSumX, 2300)), 3), 'sum of squares not corrected'); expectWrong(corrected, fixedSumX / 12, 'the mean');
  assert.ok(varianceFromTotals(12, 150, 2300) > 0 && fixedSumX2 === 1508);
  // The worked and faded examples.
  assert.equal(exact(combinedMean([[18, 2.45], [12, 2.6]])), '2.51');
  const a = 10 * (3 ** 2 + 20 ** 2); const bb = 15 * (4 ** 2 + 25 ** 2);
  assert.deepEqual([a, bb], [4090, 9615]); assert.equal(sf(Math.sqrt(varianceFromTotals(25, 575, a + bb)), 3), '4.38');
  assert.equal(exact(varianceFromTotals(10, 75, 962 - 441 + 144)), '10.25'); assert.equal(Math.sqrt(10.25).toFixed(2), '3.20');
  assert.equal(exact(combinedMean([[25, 14.8], [15, 16.4]])), '15.4');
  // The multiple-choice question: equal groups with sd 3 and means 10 and 30.
  assert.equal(sf(sdOf([7, 13, 27, 33]), 3), '10.4');
  const tenEach = [...Array(5).fill(7), ...Array(5).fill(13), ...Array(5).fill(27), ...Array(5).fill(33)];
  assert.deepEqual([total(tenEach), total(tenEach.map((v) => v * v))], [400, 10180]);
  assert.equal(varianceOf(tenEach), 109);
});

test('lesson 8: the October rainfall at Oxford and Tiree, read from the CSV', () => {
  const oxford = series('Oxford', 10, 'rain_mm', 2009, 2020);
  assert.deepEqual(tableRows('oxford-october'), oxford.map((r) => [r.year, r.value]));
  const rain = oxford.map((r) => r.value);
  const medianQ = expectKey('median October rainfall at Oxford', exact(medianOf(rain)));
  expectWrong(medianQ, exact(meanOf(rain)), 'mean'); expectWrong(medianQ, exact((rain[5] + rain[6]) / 2), 'year order');
  const { q1, q3 } = quartilesByHalves(rain);
  assert.deepEqual(quartilesByPosition(rain), { q1, q3 }, 'both rules agree for n = 12');
  const iqrQ = expectKey('interquartile range of the same 12 October', exact(q3 - q1));
  expectWrong(iqrQ, exact(Math.max(...rain) - Math.min(...rain)), 'range');
  const why = find('well above the median');
  assert.ok(why.text.includes(`about ${dp(meanOf(rain), 1)} millimetres`));
  assert.ok(why.solution.includes(`Only ${rain.filter((v) => v > meanOf(rain)).length} of the 12`));
  const tiree = series('Tiree', 10, 'rain_mm', 2009, 2020).map((r) => r.value);
  const tireeQuartiles = quartilesByHalves(tiree);
  const compare = find('same 12 Octobers at Tiree');
  assert.ok(compare.text.includes(`median rainfall is ${exact(medianOf(tiree))} millimetres`));
  assert.ok(compare.text.includes(`interquartile range is ${exact(tireeQuartiles.q3 - tireeQuartiles.q1)} millimetres`));
  assert.ok(compare.solution.includes(exact(q3 - q1)));
  // The web page load times (worked example).
  const loads = [1.2, 1.4, 1.3, 1.1, 1.5, 1.3, 9.8];
  assert.equal(sf(meanOf(loads), 3), '2.51'); assert.equal(medianOf(loads), 1.3);
});

test('Flip it: back from the measures to the data', () => {
  const sixth = expectKey('Six values have mean 14.5', exact(6 * 14.5 - total([12, 17, 9, 15, 18])));
  expectWrong(sixth, meanOf([12, 17, 9, 15, 18]), 'mean of five'); expectWrong(sixth, 6 * 14.5, 'total');
  const squares = expectKey('Twenty values have mean 7.5', exact(20 * (1.2 ** 2 + 7.5 ** 2)));
  expectWrong(squares, 20 * 7.5 ** 2, 'no variance'); expectWrong(squares, 20 * 7.5, 'sum of x');
  // The missing value: try every whole number, and keep those that give variance 14.
  const roots = []; for (let z = -50; z <= 50; z += 1) if (Math.abs(varianceOf([2, 4, 6, z]) - 14) < 1e-9) roots.push(z);
  assert.deepEqual(roots, [-4, 12]);
  const missing = expectKey('2, 4, 6 and', String(roots.find((z) => z > 0)));
  expectWrong(missing, roots.find((z) => z < 0), 'negative root');
  // The number added: try counts until the mean is 13.8.
  let added = 1; while (Math.abs((20 * 12 + 15 * added) / (20 + added) - 13.8) > 1e-9) added += 1;
  const count = expectKey('Some more values, with mean 15', String(added));
  expectWrong(count, 20, 'the first group');
  // The missing frequency: try frequencies until the mean is 2.24.
  let frequency = 0; while (Math.abs(meanOf(expand([[1, 6], [2, frequency], [3, 8], [4, 2]])) - 2.24) > 1e-9) frequency += 1;
  const freqQ = expectKey('The mean of the data is 2.24', String(frequency));
  expectWrong(freqQ, 16 + frequency, 'the total frequency');
  // The worked and faded examples.
  assert.equal(8 * 6.5 - total([4, 9, 5, 7, 8, 6, 3]), 10);
  let workedAdded = 1; while (Math.abs((12 * 5 + 9 * workedAdded) / (12 + workedAdded) - 6.6) > 1e-9) workedAdded += 1;
  assert.equal(workedAdded, 8);
  assert.deepEqual([12 * 15, 12 * (2 ** 2 + 15 ** 2)], [180, 2748]);
  const worked = []; for (let z = -50; z <= 50; z += 1) if (Math.abs(varianceOf([2, 5, z]) - 6) < 1e-9) worked.push(z);
  assert.deepEqual(worked, [-1, 8]);
  assert.deepEqual([exact(15 * 9.2), exact(15 * (1.6 ** 2 + 9.2 ** 2))], ['138', '1308']);
});

test('the mixed review answers', () => {
  const list = [18, 23, 21, 30, 26, 19, 24];
  const listQ = expectKey('18, 23, 21, 30, 26, 19 and 24', sf(sdOf(list), 3));
  expectWrong(listQ, sf(sampleSdOf(list), 3), 's'); expectWrong(listQ, sf(varianceOf(list), 3), 'variance');
  expectHint(listQ, total(list), total(list.map((v) => v * v)), meanOf(list));
  const classes = [[0, 5, 8], [5, 10, 13], [10, 20, 22], [20, 40, 7]];
  const medianQ = expectKey('50 values are grouped as 0 to 5', sf(interpolate(classes, 25), 3));
  expectWrong(medianQ, sf(interpolate(classes, 25.5), 3), 'n + 1'); expectWrong(medianQ, 15, 'midpoint');
  const linear = expectKey('mean of the {m:y} values is 29.4', exact((29.4 - 3) / 4));
  expectWrong(linear, exact(4 * 29.4 + 3), 'again'); expectWrong(linear, exact((29.4 + 3) / 4), 'wrong order');
  const both = expectKey('30 values have mean 8.4', exact((30 * 8.4 + 20 * 9.15) / 50));
  expectWrong(both, 30 * 8.4 + 20 * 9.15, 'the total');
  const variance = expectKey('For 10 values', exact(varianceFromTotals(10, 46, 236.2)));
  expectWrong(variance, sf(Math.sqrt(varianceFromTotals(10, 46, 236.2)), 3), 'sd'); expectWrong(variance, sf((236.2 - 46 ** 2 / 10) / 9, 3), 'n - 1');
  const products = expectKey('mean 3.15', exact(3.15 * 40));
  expectWrong(products, sf(40 / 3.15, 3), 'divided');
});

test('the exam answers, with the data set question read from the CSV', () => {
  const may = series('Oxford', 5, 'sun_hours').map((r) => r.value);
  assert.equal(may.length, 30);
  const sumX = tenths(may) / 10;
  const sumX2 = hundredthsOfSquares(may) / 100;
  const intro = plain(SOURCE.slice(SOURCE.indexOf('<h3>Question 1'), SOURCE.indexOf('<div class="q"', SOURCE.indexOf('<h3>Question 1'))));
  assert.ok(intro.includes(`= ${sumX} and`) && intro.includes(sumX2.toLocaleString('en-GB').replace(/,/g, ' ')), `the printed totals are ${sumX} and ${sumX2}`);
  const meanQ = expectKey('mean May sunshine at Oxford', dp(sumX / 30, 1));
  expectWrong(meanQ, Math.floor((sumX / 30) * 10) / 10, 'cut off');
  const variance = varianceFromTotals(30, sumX, sumX2);
  assert.ok(Math.abs(variance - varianceOf(may)) < 1e-6);
  const sdQ = expectKey('standard deviation of the May sunshine at Oxford', sf(Math.sqrt(variance), 3));
  expectWrong(sdQ, Math.round(variance), 'variance'); expectWrong(sdQ, sf(sampleSdOf(may), 3), 's');
  assert.ok(sdQ.markscheme[1].includes(String(Math.round(variance))));
  const lerwick = series('Lerwick', 5, 'sun_hours').map((r) => r.value);
  const compare = find('same 30 Mays at Lerwick');
  assert.ok(compare.text.includes(`mean sunshine is ${dp(meanOf(lerwick), 1)} hours`) && compare.text.includes(`standard deviation is ${sf(sdOf(lerwick), 3)} hours`));
  // Question 2: coding.
  const ybar = 43 / 50;
  const xbar = 80 + 4 * ybar;
  const boltMean = expectKey('mean length of the nails', exact(xbar));
  expectWrong(boltMean, 80 + ybar, 'no multiply'); expectWrong(boltMean, ybar, 'coded');
  const sdY = Math.sqrt(varianceFromTotals(50, 43, 431));
  const boltSd = expectKey('[3 marks] Find the standard deviation of the lengths', sf(4 * sdY, 3));
  expectWrong(boltSd, sf(sdY, 3), 'coded sd'); expectWrong(boltSd, sf(80 + sdY, 4), 'added 80');
  const newMean = expectKey('One more nail', sf((50 * xbar + 97) / 51, 3));
  expectWrong(newMean, exact((xbar + 97) / 2), 'halfway');
  // Question 3: the histogram, read back from its bars.
  const svg = FIGURES['measures-parcels']();
  const parcels = [...svg.matchAll(/data-lo="([\d.]+)" data-hi="([\d.]+)" data-f="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(sizeOf(parcels), 60);
  for (const [lo, hi, f] of parcels) assert.ok(svg.includes(`${lo} to ${hi} hours: ${f}`), 'the desc gives each class');
  const median = expectKey('estimate the median delivery time', sf(interpolate(parcels, 30), 3));
  expectWrong(median, sf(interpolate(parcels, 30.5), 3), 'n + 1');
  const mean = expectKey('Estimate the mean delivery time', sf(meanOf(midpoints(parcels)), 3));
  expectWrong(mean, sf(meanOf(parcels.map(([lo, hi]) => (lo + hi) / 2)), 3), 'mean of midpoints');
  const sd = expectKey('the standard deviation of the 60 delivery times', sf(sdOf(midpoints(parcels)), 3));
  expectWrong(sd, sf(varianceOf(midpoints(parcels)), 3), 'variance'); expectWrong(sd, sf(sampleSdOf(midpoints(parcels)), 3), 's');
  expectHint(sd, total(midpoints(parcels).map((v) => v * v)));
  assert.ok(mean.hints.includes(String(total(midpoints(parcels)))));
});

test('every histogram description names exactly the tallest bars', () => {
  for (const [id, draw] of Object.entries(FIGURES)) {
    const svg = draw();
    const bars = [...svg.matchAll(/data-lo="([\d.]+)" data-hi="([\d.]+)" data-f="([\d.]+)"/g)].map((m) => m.slice(1).map(Number)).map(([lo, hi, f]) => ({ lo, hi, density: f / (hi - lo) }));
    if (!bars.length) continue;
    const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
    const top = Math.max(...bars.map((b) => b.density));
    const tallest = bars.filter((b) => Math.abs(b.density - top) < 1e-9);
    const sentence = desc.split('. ').find((s) => s.includes('tallest'));
    if (!sentence) continue;
    if (tallest.length > 1) assert.ok(!/ is the tallest/.test(sentence), `${id}: ${tallest.length} bars share the top, so none "is the tallest"`);
    for (const b of tallest) assert.ok(sentence.includes(`${b.lo} to ${b.hi}`), `${id}: the tallest bar ${b.lo} to ${b.hi} is named`);
    for (const b of bars.filter((x) => !tallest.includes(x))) assert.ok(!sentence.includes(`${b.lo} to ${b.hi}`), `${id}: ${b.lo} to ${b.hi} is not the tallest`);
    if (sentence.includes('frequency density')) assert.ok(sentence.includes(`frequency density ${top}`), `${id}: the density named is ${top}`);
  }
});

test('the interpolation recap uses the book\'s letters and links the page that teaches it', () => {
  assert.ok(SOURCE.includes('<a href="single-variable.html">Diagrams for one variable</a>: find the class'));
  assert.ok(SOURCE.includes('{m:L+frac("position"-b, f)w}'));
  assert.ok(!/This is called <b>linear interpolation<\/b>/.test(SOURCE), 'interpolation is recapped, not taught again');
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

test('every typed question states its accuracy, and each key is written to exactly that accuracy', () => {
  const significant = (key) => key.replace('.', '').replace(/^0+/, '').length;
  for (const q of typed) {
    const places = /to (\d) decimal places?/.exec(q.text);
    const figures = /to (\d) significant figures/.exec(q.text);
    const isExact = /Give the exact value/.test(q.text);
    const isWhole = /as a whole number/.test(q.text);
    assert.equal([places, figures, isExact, isWhole].filter(Boolean).length, 1, `${q.text.slice(0, 60)}: one accuracy statement`);
    assert.match(q.text, /Type the number only\.$/, `${q.text.slice(0, 50)}: ends "Type the number only."`);
    for (const key of q.keys) {
      if (places) assert.equal((key.split('.')[1] ?? '').length, Number(places[1]), `${key}: ${places[1]} decimal places`);
      if (figures) assert.equal(significant(key), Number(figures[1]), `${key}: ${figures[1]} significant figures`);
      if (isWhole) assert.match(key, /^-?\d+$/, `${key}: a whole number`);
      if (key.includes('.')) assert.ok(!key.endsWith('0'), `${key} ends in 0`);
    }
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

test('the blanks in every "Now you finish it" example are right', () => {
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]+)"/g)].map((m) => m[1]);
  const leaves = [7.4, 5.9, 8.2, 6.6, 9.1, 6.3];
  assert.deepEqual(blanks, [
    String(tenths(leaves) / 10), exact(meanOf(leaves)), exact(medianOf(leaves)),
    String(total(expand([[1, 23], [2, 15], [3, 7], [4, 3], [5, 2]]))), exact(96 / 50),
    '1.51', '1.64', exact(1.64 - 1.51),
    String(60 / 2), sf(interpolate([[10, 20, 12], [20, 25, 21], [25, 30, 15], [30, 40, 12]], 30), 3),
    String(sumOfSquaredDeviations([3, 7, 8, 10])), exact(varianceOf([3, 7, 8, 10])), sf(sdOf([3, 7, 8, 10]), 3),
    exact(518 / 40), exact(varianceFromTotals(40, 518, 7015.6)), sf(Math.sqrt(varianceFromTotals(40, 518, 7015.6)), 3),
    exact(3 * 6.2 + 4), exact(3 * 1.5),
    exact(25 * 14.8), exact(15 * 16.4), exact((25 * 14.8 + 15 * 16.4) / 40),
    exact(15 * 9.2), exact(15 * (1.6 ** 2 + 9.2 ** 2)),
  ]);
});

test('the page uses no {m:} for the bar or the capital sigma, and its own MathML says them in words', () => {
  assert.ok(!/[^\x00-\x7f]/.test(SOURCE), 'the page source is ASCII');
  for (const found of SOURCE.matchAll(/<math alttext="([^"]*)">([\s\S]*?)<\/math>/g)) {
    if (found[2].includes('&macr;')) assert.match(found[1], /bar/, `the alttext "${found[1]}" says "bar"`);
    if (found[2].includes('&Sigma;')) assert.match(found[1], /sum of/, `the alttext "${found[1]}" says "sum of"`);
  }
});

test('the spread pictures plot the page\'s sets, about their own mean', () => {
  const dotsOf = (svg) => [...svg.matchAll(/data-value="([\d.]+)" cx="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  const same = FIGURES['measures-same-mean']();
  assert.deepEqual(dotsOf(same).map(([value]) => value), [6, 7, 8, 9, 10, 2, 5, 8, 11, 14]);
  assert.match(same, /data-mean="8"/);
  const arrows = FIGURES['measures-deviations']();
  const values = [6, 9, 11, 4, 10];
  assert.deepEqual(dotsOf(arrows).map(([value]) => value), values);
  const deviations = [...arrows.matchAll(/data-deviation="([^"]+)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(deviations, values.map((value) => value - 8));
  assert.equal(deviations.reduce((a, b) => a + b, 0), 0);
  for (const words of ['\u22122', '+1', '+3', '\u22124', '+2']) assert.ok(arrows.includes(`>${words}<`), words);
});

test('the read-offs on the calls graph are the values the worked example finds', () => {
  const found = [...FIGURES['measures-calls-read-off']().matchAll(/data-read-off="(\d+)" data-read-value="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(found.map(([height]) => height), [20, 40, 60, 72]);
  found.forEach(([, value], i) => assert.ok(Math.abs(value - [2.22, 4.44, 8.41, 13.85][i]) < 0.006, `${value}`));
});

test('adding moves the mean and keeps the range; multiplying by 2 doubles both', () => {
  const rowsOf = (id) => [...FIGURES[id]().matchAll(/data-mean="([\d.]+)" data-range="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(rowsOf('measures-adding'), [[6, 8], [13, 8]]);
  assert.deepEqual(rowsOf('measures-multiplying'), [[6, 8], [12, 16]]);
});

test('the load times picture has the worked example values, its median and its mean', () => {
  const svg = FIGURES['measures-extreme-value']();
  assert.deepEqual([...svg.matchAll(/data-value="([\d.]+)"/g)].map((m) => Number(m[1])), [1.2, 1.4, 1.3, 1.1, 1.5, 1.3, 9.8]);
  assert.deepEqual([...svg.matchAll(/data-average="([\d.]+)"/g)].map((m) => m[1]), ['1.30', '2.51']);
  assert.ok(SOURCE.includes('1.2, 1.4, 1.3, 1.1, 1.5, 1.3 and 9.8 seconds'));
});
