// Checks for the Statistics "Outliers and cleaning data" page (src/pages/courses/a-level-statistics/outliers-cleaning.html)
// that a general test cannot make. Every typed answer, every wrong-answer value, the numbers in the hints and mark
// schemes, and every blank in a "Now you finish it" example are worked out again here from what the question prints,
// with this file's own arithmetic: quartiles by the median-of-each-half rule, fences, means and standard deviations from
// lists or from totals. Every value that comes from the practice data set is read again from the CSV files (the clean
// file and the raw file with its markers), and nothing is imported from the page's own figure code except to check the
// figure's output. Decimal answers must be written to exactly the accuracy the question states, and must not sit within
// 1e-6 of a rounding boundary.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/outliers-cleaning.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'outliers-cleaning.html'));
const CLEAN = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8');
const RAW = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-raw-v1.csv'), 'utf8');

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', rsquo: "'", ldquo: '"', rdquo: '"', times: 'x', plusmn: '+-', nbsp: ' ', pound: '£', eacute: 'e', hellip: '...' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (html) => decode(html.replace(/<math alttext="([^"]*)">[\s\S]*?<\/math>/g, ' $1 ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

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
    solution: plain(/<div class="solution">([\s\S]*?)(?:<ul class="markscheme">|<\/div>)/.exec(block)?.[1] ?? ''),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
    options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct)?[^>]*>([\s\S]*?)<\/li>/g)].map((m) => ({ correct: Boolean(m[1]), text: plain(m[2]) })),
  };
});
const typed = QUESTIONS.filter((q) => q.type !== 'mc' && q.type !== 'show');
const find = (fragment) => {
  const hits = QUESTIONS.filter((q) => q.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains "${fragment}" (found ${hits.length})`);
  return hits[0];
};

// ---------- this file's own arithmetic ----------

const sorted = (values) => [...values].sort((a, b) => a - b);
const middleOf = (ordered) => (ordered.length % 2 ? ordered[(ordered.length - 1) / 2] : (ordered[ordered.length / 2 - 1] + ordered[ordered.length / 2]) / 2);
/** Quartiles by the rule in Location and spread: the medians of the lower and upper halves, the median in neither half. */
function quartiles(values) {
  const ordered = sorted(values);
  const half = Math.floor(ordered.length / 2);
  assert.notEqual(ordered.length % 4, 1, `${ordered.length} values: a size where quartile rules differ`);
  return { q1: middleOf(ordered.slice(0, half)), median: middleOf(ordered), q3: middleOf(ordered.slice(ordered.length - half)) };
}
const tidy = (value) => Math.round(value * 1e9) / 1e9;
function fences(q1, q3) {
  const iqr = q3 - q1;
  return { iqr: tidy(iqr), lower: tidy(q1 - 1.5 * iqr), upper: tidy(q3 + 1.5 * iqr) };
}
const outliersBy = (values, { lower, upper }) => values.filter((v) => v < lower || v > upper);
const sumOf = (values) => values.reduce((total, v) => total + v, 0);
const sumOfSquares = (values) => values.reduce((total, v) => total + v * v, 0);
/** Mean and standard deviation (divisor n, and n - 1) from the totals. */
function fromTotals(n, total, totalOfSquares) {
  const mean = total / n;
  const variance = totalOfSquares / n - mean * mean;
  assert.ok(variance > 0, `the totals n=${n}, ${total}, ${totalOfSquares} give a positive variance`);
  return { mean, sigma: Math.sqrt(variance), variance, s: Math.sqrt((variance * n) / (n - 1)) };
}
const fromList = (values) => fromTotals(values.length, sumOf(values), sumOfSquares(values));

function guardBoundary(value, scaled) {
  const distance = Math.abs(scaled - Math.floor(scaled) - 0.5);
  assert.ok(distance > 1e-6 * Math.max(1, Math.abs(scaled)), `${value} is too close to a rounding boundary`);
}
/** Rounds to `places` decimal places, failing near a rounding boundary. */
function dp(value, places) {
  const scaled = value * 10 ** places;
  guardBoundary(value, scaled);
  return String(Number((Math.round(scaled) / 10 ** places).toFixed(places)));
}
/** Rounds to `figures` significant figures, failing near a rounding boundary. */
function sf(value, figures) {
  const places = figures - 1 - Math.floor(Math.log10(Math.abs(value)));
  const scaled = value * 10 ** places;
  guardBoundary(value, scaled);
  return String(Number((Math.round(scaled) / 10 ** places).toFixed(Math.max(0, places))));
}
const exact = (value) => String(tidy(value));

// ---------- the practice data set, read again ----------

const parse = (text) => {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], cell])));
};
const CLEAN_ROWS = parse(CLEAN);
const RAW_ROWS = parse(RAW);
const monthColumn = (station, month, name) => CLEAN_ROWS.filter((r) => r.station === station && Number(r.month) === month).sort((a, b) => Number(a.year) - Number(b.year)).map((r) => ({ year: Number(r.year), value: Number(r[name]) }));
const rawCells = (station, month, name, years) => years.map((year) => {
  const hits = RAW_ROWS.filter((r) => r.station === station && Number(r.month) === month && Number(r.year) === year);
  assert.equal(hits.length, 1, `${station} ${year}-${month}`);
  return hits[0][name];
});
/** A raw cell as a number, or null when the Met Office marks it missing. */
const rawValue = (cell) => (cell === '---' ? null : Number(cell.replace(/[*#]$/, '')));
/** Sums values with one decimal place as whole tenths, so the total never drifts. */
const tenths = (values) => values.reduce((total, v) => total + Math.round(v * 10), 0) / 10;

const covered = new Set();
const expectKey = (fragment, expected) => {
  const q = find(fragment);
  covered.add(q);
  assert.deepEqual(q.keys, [String(expected)], fragment);
  return q;
};
const expectWrong = (q, value, why) => assert.ok(q.wrongs.some((w) => w.value === String(value)), `${q.text.slice(0, 50)}: a message for ${value} (${why})`);
const expectHint = (q, ...numbers) => { for (const n of numbers) assert.ok(q.hints.includes(String(n)), `${q.text.slice(0, 50)}: the hints mention ${n}`); };
const expectInSolution = (q, ...numbers) => { for (const n of numbers) assert.ok(q.solution.includes(String(n)), `${q.text.slice(0, 50)}: the solution shows ${n}`); };
const correctOption = (fragment) => {
  const q = find(fragment);
  const right = q.options.filter((o) => o.correct);
  assert.equal(right.length, 1, fragment);
  return right[0].text;
};

// ---------- the answers ----------

test('the warm-up and recap answers', () => {
  const ten = [23, 31, 18, 27, 35, 29, 22, 40, 26, 34];
  const tenQ = quartiles(ten);
  const w1 = expectKey('Ten values are 23, 31', exact(tenQ.q3 - tenQ.q1));
  expectWrong(w1, Math.max(...ten) - Math.min(...ten), 'the range');
  const asGiven = (half) => middleOf(sorted(half));
  expectWrong(w1, asGiven(ten.slice(5)) - asGiven(ten.slice(0, 5)), 'halves taken in the given order');
  const w2Stats = fromTotals(20, 340, 6125);
  const w2 = expectKey('For 20 values', sf(w2Stats.sigma, 3));
  expectWrong(w2, exact(w2Stats.variance), 'the variance'); expectWrong(w2, sf(w2Stats.s, 3), 'divisor n - 1');
  expectHint(w2, 17);
  const w3 = expectKey('Eight values have', exact((106 - 22) / 7));
  expectWrong(w3, 106 / 8, 'the mean of all eight'); expectWrong(w3, (106 - 22) / 8, 'divided by 8');
  const four = fromList([4, 9, 10, 13]);
  const r1 = expectKey('4, 9, 10 and 13', sf(four.sigma, 3));
  expectWrong(r1, four.variance, 'the variance'); expectWrong(r1, sf(four.s, 3), 'divisor n - 1');
  expectHint(r1, 42);
  const r2 = expectKey('Change 4.7 centimetres', exact(4.7 * 10));
  expectWrong(r2, exact(4.7 / 10), 'divided by 10');
});

test('lessons 1 and 2: the 1.5 x IQR rule and box plots', () => {
  const parcels = [4.2, 3.8, 5.1, 4.6, 9.7, 4.0, 4.4, 3.5, 4.9, 4.3, 4.7];
  const pq = quartiles(parcels);
  assert.deepEqual([pq.q1, pq.q3], [4.0, 4.9]);
  const pf = fences(pq.q1, pq.q3);
  const q11 = expectKey('Eleven watermelons', exact(pf.upper));
  const ordered = sorted(parcels);
  const withMedian = { q1: middleOf(ordered.slice(0, 6)), q3: middleOf(ordered.slice(5)) };
  expectWrong(q11, exact(fences(withMedian.q1, withMedian.q3).upper), 'the median put in both halves');
  expectWrong(q11, exact(pq.q3 + pf.iqr), 'Q3 + IQR'); expectWrong(q11, exact(1.5 * pq.q3), '1.5 x Q3');
  assert.deepEqual(outliersBy(parcels, pf), [9.7]);

  const pulses = [68, 74, 61, 95, 66, 48, 70, 63, 88, 67, 71, 64, 73, 69];
  const hq = quartiles(pulses);
  const hf = fences(hq.q1, hq.q3);
  assert.deepEqual([hq.q1, hq.q3, hf.lower, hf.upper], [64, 73, 50.5, 86.5]);
  const q12 = expectKey('resting pulse rates of 14 adults', outliersBy(pulses, hf).length);
  expectWrong(q12, outliersBy(pulses, hf).filter((v) => v > hf.upper).length, 'the low end missed');
  expectWrong(q12, 1, 'only the largest');

  const screen = fences(3.6, 5.8);
  const q13 = expectKey('daily screen time', exact(screen.lower));
  expectWrong(q13, exact(3.6 - screen.iqr), 'Q1 - IQR'); expectWrong(q13, exact(5.8 - 1.5 * screen.iqr), 'from Q3'); expectWrong(q13, exact(screen.upper), 'the upper fence');

  assert.equal(fences(20, 28).upper, 40);
  assert.match(correctOption('largest value is 40'), /^No: it is on the upper fence/);
  assert.match(correctOption('typed in again by mistake as 630'), /does not change/);

  // The commuters' worked example and its box plot.
  const commute = [18, 22, 25, 19, 47, 21, 24, 23, 20, 26, 17, 28];
  const cq = quartiles(commute);
  const cf = fences(cq.q1, cq.q3);
  assert.deepEqual([cq.q1, cq.median, cq.q3, cf.lower, cf.upper], [19.5, 22.5, 25.5, 10.5, 34.5]);
  assert.deepEqual(outliersBy(commute, cf), [47]);
  assert.equal(Math.max(...commute) - Math.min(...commute), 30, 'the range of the cycling times, from the cross');
  assert.match(plain(SOURCE), /The range is still the largest value minus the smallest: \{m:47-17=30\} minutes/);
  const figure = FIGURES['outliers-cleaning-commute']();
  for (const [name, value] of Object.entries({ min: 17, q1: cq.q1, median: cq.median, q3: cq.q3, max: 28 })) assert.match(figure, new RegExp(`data-${name}="${value}"`));
  assert.match(figure, /data-value="47"/);

  const clinic = expectKey('waiting times at a clinic', 46 - 12);
  expectWrong(clinic, 33 - 12, 'to the whisker end'); expectWrong(clinic, 25 - 18, 'the IQR');
  const clinicFigure = FIGURES['outliers-cleaning-clinic']();
  assert.match(clinicFigure, /data-min="12" data-q1="18" data-median="21" data-q3="25" data-max="33"/);
  assert.match(clinicFigure, /data-value="41"/); assert.match(clinicFigure, /data-value="46"/);
  assert.ok(!/34/.test(/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(clinicFigure)[1]), 'the clinic figure desc does not give the range');
  const clinicFences = fences(18, 25);
  assert.ok(33 <= clinicFences.upper && 41 > clinicFences.upper && 12 >= clinicFences.lower);

  const choir = fences(41, 52);
  assert.equal(choir.upper, 68.5);
  assert.equal(Math.max(...[63, 67, 70, 78].filter((v) => v <= choir.upper)), 67);
  assert.match(correctOption('members of a choir'), /^At 67/);
  assert.match(find('members of a choir').text, /drawn as in this lesson/, 'the choir question names the whisker convention it marks');
  assert.match(plain(SOURCE), /Both ways are in use: check which one your own board's mark schemes use\./, 'the page says both whisker conventions exist');
  assert.ok(!/The whisker does not go to the fence/.test(SOURCE), 'whisker-to-fence is not called wrong');
});

test('lesson 3: the mean and standard deviation rule', () => {
  const torches = fromTotals(20, 1240, 77584);
  assert.equal(torches.mean, 62);
  const [low, high] = [torches.mean - 2 * torches.sigma, torches.mean + 2 * torches.sigma];
  assert.ok(51 > low && 75 > high, 'the torches: 51 is inside, 75 is outside');
  assert.equal(dp(low, 3), '50.134'); assert.equal(dp(high, 3), '73.866');
  const commute = fromList([18, 22, 25, 19, 47, 21, 24, 23, 20, 26, 17, 28]);
  assert.equal(sf(commute.mean + 2 * commute.sigma, 4), '39.33');
  const eleven = [18, 22, 25, 19, 21, 24, 23, 20, 26, 17, 28];
  assert.deepEqual([sumOf(eleven), sumOfSquares(eleven)], [290 - 47, 7698 - 47 ** 2]);
  assert.deepEqual([sumOf(eleven), sumOfSquares(eleven)], [243, 5489]);
  assert.equal(sf(fromList(eleven).sigma, 3), '3.32');
  assert.equal(dp(fromList(eleven).variance, 3), '10.992');
  const elevenQ = quartiles(eleven);
  assert.deepEqual([elevenQ.median, elevenQ.q1, elevenQ.q3, elevenQ.q3 - elevenQ.q1], [22, 19, 25, 6], 'the table: median and IQR without 47');
  assert.deepEqual([dp(fromList(eleven).mean, 1), dp(commute.mean, 1), sf(commute.sigma, 3), Math.max(...eleven) - Math.min(...eleven)], ['22.1', '24.2', '7.58', 11]);

  const eels = expectKey('lengths of 50 eels', exact(31.4 + 2 * 4.6));
  expectWrong(eels, exact(31.4 + 4.6), '1 SD'); expectWrong(eels, exact(31.4 + 3 * 4.6), '3 SD'); expectWrong(eels, exact(31.4 - 2 * 4.6), 'the lower limit');
  const puzzle = fromTotals(40, 2088, 110160);
  assert.equal(tidy(puzzle.sigma), 5.4);
  const p = expectKey('solve a puzzle', exact(puzzle.mean + 3 * puzzle.sigma));
  expectWrong(p, exact(puzzle.mean + 2 * puzzle.sigma), '2 SD'); expectWrong(p, exact(puzzle.mean + puzzle.variance), 'the variance added'); expectWrong(p, exact(puzzle.mean - 3 * puzzle.sigma), 'the lower limit');
  const emails = [12, 15, 14, 13, 16, 14, 15, 13, 14, 26];
  const e = fromList(emails);
  const eq = expectKey('books returned to a library', sf(e.mean + 2 * e.sigma, 3));
  expectWrong(eq, sf(e.mean + 2 * e.s, 3), 'divisor n - 1'); expectWrong(eq, sf(e.mean + 2 * e.variance, 3), 'the variance');
  expectHint(eq, sumOf(emails), sumOfSquares(emails));
  assert.ok(26 > e.mean + 2 * e.sigma);

  const snails = [23, 26, 20, 34, 24, 22, 25, 48, 21, 24, 27, 23, 26, 22, 25, 24];
  const sq = quartiles(snails);
  const sfen = fences(sq.q1, sq.q3);
  assert.deepEqual([sq.q1, sq.q3, sfen.upper], [22.5, 26, 31.25]);
  assert.deepEqual(outliersBy(snails, sfen), [34, 48]);
  const sn = fromList(snails);
  assert.deepEqual(snails.filter((v) => Math.abs(v - sn.mean) > 2 * sn.sigma), [48]);
  assert.equal(sf(sn.sigma, 4), '6.489'); assert.equal(sf(sn.mean + 2 * sn.sigma, 4), '38.85');
  assert.match(correctOption('16 snail shells'), /34 and 48; the mean [^;]* only 48/);
});

test('lessons 4 and 5: the Oxford March example, keep or remove, and removing values', () => {
  const march = monthColumn('Oxford', 3, 'tmax_degC');
  const mq = quartiles(march.map((m) => m.value));
  const mf = fences(mq.q1, mq.q3);
  assert.deepEqual([mq.q1, mq.median, mq.q3, mf.lower, mf.upper], [10.6, 11.45, 12.4, 7.9, 15.1]);
  assert.deepEqual(march.filter((m) => m.value < mf.lower || m.value > mf.upper), [{ year: 2013, value: 6.3 }]);
  const march2013 = CLEAN_ROWS.find((r) => r.station === 'Oxford' && r.year === '2013' && r.month === '3');
  assert.deepEqual([march2013.tmin_degC, march2013.airfrost_days, march2013.estimated], ['0.2', '16', 'no']);
  for (const name of ['tmin_degC', 'airfrost_days']) {
    const values = monthColumn('Oxford', 3, name).map((m) => m.value);
    const q = quartiles(values);
    assert.ok(outliersBy(values, fences(q.q1, q.q3)).includes(Number(march2013[name])), `March 2013 ${name} is an outlier too`);
  }
  const figure = FIGURES['outliers-cleaning-oxford-march']();
  for (const [name, value] of Object.entries({ min: 8.4, q1: 10.6, median: 11.45, q3: 12.4, max: 14 })) assert.match(figure, new RegExp(`data-${name}="${value}"`));
  assert.match(figure, /data-value="6.3"/);

  assert.match(correctOption('Year 12 class'), /^It should stay/);
  assert.match(correctOption('youth club'), /recording error/);
  assert.match(correctOption('during a storm'), /^No/);
  assert.match(correctOption('adult cats'), /^Leave the 0.4/);

  // The worked example and the faded example on removing a value.
  const fifteen = [38, 41, 35, 44, 39, 42, 37, 40, 43, 36, 45, 39, 41, 38, 94];
  assert.deepEqual([sumOf(fifteen), sumOfSquares(fifteen)], [652, 31192]);
  const afterRemoval = fromTotals(14, 652 - 94, 31192 - 94 ** 2);
  assert.deepEqual([sf(afterRemoval.mean, 3), sf(afterRemoval.sigma, 3)], ['39.9', '2.87']);
  assert.deepEqual([sf(fromList(fifteen).mean, 3), sf(fromList(fifteen).sigma, 3)], ['43.5', '13.8']);
  assert.equal(sf(fromTotals(15, 652, 31192).sigma, 3), '13.8');
  const compost = [7.1, 6.8, 7.5, 8.0, 6.9, 7.3, 7.7, 7.2, 6.6, 15.6];
  assert.equal(tenths(compost), 80.7);
  assert.equal(Math.round(sumOfSquares(compost) * 100) / 100, 715.85);
  assert.equal(sf(fromTotals(9, 65.1, 472.49).sigma, 3), '0.422');

  const q51 = expectKey('16 values have mean 23.5', sf((16 * 23.5 - 71) / 15, 3));
  expectWrong(q51, sf((16 * 23.5 - 71) / 16, 3), 'divided by 16');
  const before = fromTotals(25, 1480, 89660);
  const after = fromTotals(24, 1480 - 16, 89660 - 16 ** 2);
  const matchesQ = expectKey('matches in 25 boxes', sf(after.sigma, 3));
  expectWrong(matchesQ, sf(fromTotals(25, 1480 - 16, 89660 - 256).sigma, 3), 'still divided by 25'); expectWrong(matchesQ, sf(before.sigma, 3), 'all 25');
  assert.equal(after.mean, 61);
  const eight = [5.1, 5.4, 5.6, 5.8, 6.0, 6.3, 6.5, 14.2];
  const seven = eight.slice(0, 7);
  const medianDrop = expectKey('median of the 8 values above', exact(middleOf(eight) - middleOf(seven)));
  const meanDrop = sumOf(eight) / 8 - sumOf(seven) / 7;
  expectWrong(medianDrop, sf(meanDrop, 3), 'the mean drop'); expectWrong(medianDrop, 0, 'no change');
  const meanQ = expectKey('mean of the 8 values above', sf(meanDrop, 3));
  assert.equal(exact(sumOf(eight) / 8 - sumOf(seven) / 8), '1.775'); expectWrong(meanQ, '1.775', 'divided by 8'); expectWrong(meanQ, '1.78', 'divided by 8, rounded'); expectWrong(meanQ, exact(middleOf(eight) - middleOf(seven)), 'the median drop');
  assert.match(correctOption('Twenty leaf lengths'), /^Both go down/);
});

test('lesson 6: cleaning data, with the raw Met Office file read again', () => {
  const septemberCells = rawCells('Tiree', 9, 'sun_hours', [2000, 2001, 2002, 2003, 2004]);
  assert.deepEqual(septemberCells, ['128.0', '149.6#', '---', '121.9#', '108.7#']);
  const september = septemberCells.map(rawValue).filter((v) => v !== null);
  assert.equal(tenths(september), 508.2);
  assert.equal(exact(tenths(september) / 4), '127.05');
  assert.equal(exact(tenths(september) / 5), '101.64');
  const cleanSeptember = CLEAN_ROWS.filter((r) => r.station === 'Tiree' && r.month === '9' && Number(r.year) >= 2000 && Number(r.year) <= 2004).map((r) => r.sun_sensor);
  assert.deepEqual(cleanSeptember, ['Campbell-Stokes', 'automatic', '', 'automatic', 'automatic']);

  const seedlings = [12.4, 11.8, 0.13 * 100, 12.9, 13.1, 12.2, 11.6, 12.7];
  assert.equal(sf(sumOf(seedlings) / 8, 3), '12.5');
  assert.equal(sf((sumOf(seedlings) - 13 + 0.13) / 8, 3), '10.9');

  const januaryCells = rawCells('Tiree', 1, 'sun_hours', [2005, 2006, 2007, 2008, 2009]);
  assert.deepEqual(januaryCells, ['29.6#', '38.1#', '---', '29.8#', '41.9#']);

  const februaryCells = rawCells('Tiree', 2, 'sun_hours', [2000, 2001, 2002, 2003, 2004, 2005]);
  assert.ok(find('Tiree in February').text.includes(februaryCells.join(', ').replace(/, ([^,]*)$/, ' and $1')));
  const sensor = februaryCells.filter((c) => c.endsWith('#')).map(rawValue);
  const withValue = februaryCells.map(rawValue).filter((v) => v !== null);
  assert.equal(sensor.length, 3);
  const feb = expectKey('Tiree in February', exact(tenths(sensor) / sensor.length));
  expectWrong(feb, exact(tenths(withValue) / withValue.length), 'all five values'); expectWrong(feb, dp(tenths(withValue) / withValue.length, 1), 'all five, rounded');
  expectWrong(feb, exact(tenths(sensor) / 4), 'the missing year counted'); expectWrong(feb, '52.28', 'the same, 2 d.p.'); expectWrong(feb, dp(tenths(sensor) / 4, 1), 'the same, 1 d.p.');
  expectHint(feb, tenths(sensor));
  const cleanFebruary = CLEAN_ROWS.filter((r) => r.station === 'Tiree' && r.month === '2' && Number(r.year) >= 2000 && Number(r.year) <= 2005).map((r) => r.sun_sensor);
  assert.deepEqual(cleanFebruary, ['Campbell-Stokes', 'Campbell-Stokes', 'automatic', 'automatic', '', 'automatic']);

  const coffee = expectKey('cup of coffee', exact((167 - 32) / 1.8));
  expectWrong(coffee, dp(167 / 1.8, 2), 'no 32 taken away'); expectWrong(coffee, dp(167 / 1.8, 1), 'no 32 taken away, 1 d.p.'); expectWrong(coffee, exact(1.8 * 167 + 32), 'the formula the other way');

  const juneCells = rawCells('Oxford', 6, 'rain_mm', [1995, 1996, 1997, 1998, 1999]);
  assert.ok(find('Oxford in June').text.includes(juneCells.join(', ').replace(/, ([^,]*)$/, ' and $1')));
  const measured = juneCells.filter((c) => !c.endsWith('*')).map(Number);
  const all = juneCells.map(rawValue);
  const june = expectKey('Oxford in June', sf(tenths(measured) / measured.length, 3));
  expectWrong(june, sf(tenths(all) / 5, 3), 'all five'); expectWrong(june, exact(tenths(all) / 5), 'all five, unrounded');
  expectWrong(june, sf(tenths(measured) / 5, 3), 'divided by 5'); expectWrong(june, exact(tenths(measured) / 5), 'divided by 5, unrounded');

  assert.match(correctOption('100-metre race'), /13\.9/);
  const lerwickFirstSensor = RAW_ROWS.filter((r) => r.station === 'Lerwick' && r.sun_hours.endsWith('#')).sort((a, b) => a.year - b.year || a.month - b.month)[0];
  assert.deepEqual([lerwickFirstSensor.year, lerwickFirstSensor.month], ['2008', '5']);
  // "nearly all": from May 2008 every Lerwick sunshine value has a # except January 2010, which is an estimate.
  const lerwickFromMay2008 = RAW_ROWS.filter((r) => r.station === 'Lerwick' && Number(r.year) * 12 + Number(r.month) >= 2008 * 12 + 5);
  assert.deepEqual(lerwickFromMay2008.filter((r) => !r.sun_hours.endsWith('#')).map((r) => `${r.year}-${r.month} ${r.sun_hours}`), ['2010-1 38.5*']);
  assert.match(find('from May 2008 onwards').text, /nearly all of Lerwick's sunshine values have a # from May 2008 onwards, and none before/);
  assert.match(correctOption('from May 2008 onwards'), /change to the automatic sensor/);
});

test('the data-set set: December at Oxford, read again from the CSV', () => {
  const december = monthColumn('Oxford', 12, 'tmax_degC');
  const values = december.map((d) => d.value);
  const tableRows = [...SOURCE.matchAll(/<table class="data-table" id="oxford-december">[\s\S]*?<\/table>/g)][0][0].matchAll(/<tr><td>(\d{4})<\/td><td>([^<]+)<\/td><\/tr>/g);
  assert.deepEqual([...tableRows].map((m) => ({ year: Number(m[1]), value: Number(m[2]) })), december);
  assert.equal(tenths(values), 247.4);
  assert.equal(Math.round(sumOfSquares(values) * 100) / 100, 2147.36);
  const dq = quartiles(values);
  const df = fences(dq.q1, dq.q3);
  const iqrQ = expectKey('Find the interquartile range of the 30 December values', exact(df.iqr));
  expectWrong(iqrQ, exact(Math.max(...values) - Math.min(...values)), 'the range');
  const lowerQ = expectKey('Find the lower fence of the 1.5', exact(df.lower));
  expectWrong(lowerQ, exact(dq.q3 - 1.5 * df.iqr), 'from Q3'); expectWrong(lowerQ, exact(dq.q1 - df.iqr), 'Q1 - IQR');
  assert.ok(!values.includes(df.iqr) && !values.includes(df.lower), 'the IQR and the fence are not values printed in the table');
  assert.deepEqual(december.filter((d) => d.value < df.lower || d.value > df.upper).map((d) => d.year), [2010, 2015]);
  assert.equal(correctOption('Which Decembers at Oxford'), '2010 and 2015');
  const kept = values.filter((v) => v >= df.lower && v <= df.upper);
  const keptStats = fromList(kept);
  const sdQ = expectKey('of tmax at Oxford that are left', sf(keptStats.sigma, 3));
  expectWrong(sdQ, sf(fromTotals(30, sumOf(kept), sumOfSquares(kept)).sigma, 3), 'still divided by 30'); expectWrong(sdQ, sf(fromList(values).sigma, 3), 'all 30');
  expectHint(sdQ, tenths(kept), Math.round(sumOfSquares(kept) * 100) / 100);
  assert.equal(dp(fromList(values).mean, 2), '8.25'); assert.equal(dp(keptStats.mean, 2), '8.26');
  assert.equal(exact((2.7 + 13.4) / 2), '8.05');
});

test('the Flip it, spot the mistake and mixed review answers', () => {
  assert.deepEqual([13 + 1.5 * ((61 - 13) / 4), 61 - 1.5 * ((61 - 13) / 4)], [31, 43]);
  assert.deepEqual([(18.6 + 43.4) / 2, exact((43.4 - 18.6) / 4)], [31, '6.2']);
  const f1 = expectKey('lower fence of 4.2', exact((22.2 - 4.2) / 4));
  expectWrong(f1, exact(22.2 - 4.2), 'the gap'); expectWrong(f1, exact((22.2 - 4.2) / 1.5), 'divided by 1.5'); expectWrong(f1, exact((22.2 - 4.2) / 3), 'divided by 3');
  const f2 = expectKey('limits for a data set are 12.5 and 50.9', exact((50.9 - 12.5) / 6));
  expectWrong(f2, exact((50.9 - 12.5) / 4), 'divided by 4'); expectWrong(f2, exact((50.9 - 12.5) / 2), '3 sigma'); expectWrong(f2, exact((50.9 + 12.5) / 2), 'the mean');
  const upper = fences(36, 50).upper;
  const f3 = expectKey('smallest whole number', Math.floor(upper) + 1);
  expectWrong(f3, upper, 'on the fence'); expectWrong(f3, 50 + (50 - 36), 'Q3 + IQR');
  const iqr = (12.8 - 8.6) / 1.5;
  const f4 = expectKey('upper fence of the 1.5 x IQR rule is 12.8', exact(8.6 - iqr));
  expectWrong(f4, exact(8.6 - 1.5 * iqr), '1.5 IQR below Q3'); expectWrong(f4, exact(iqr), 'the IQR');

  assert.match(correctOption('Mo says'), /IQR, 6, so the fence is 30/);
  assert.equal(21 + 1.5 * (21 - 15), 30); assert.equal(21 + 1.5 * 21, 52.5);
  assert.ok(49 < 40 + 2 * 6);
  assert.match(correctOption('Nia says'), /12/);
  assert.equal(18500 / 1000, 18.5); assert.equal(18500 / 100, 185);
  assert.match(correctOption('Omar says'), /18\.5 kilograms/);
  const pip = fromTotals(19, 455, 13080 - 45 ** 2);
  assert.equal(fromTotals(20, 500, 13080).sigma, Math.sqrt(29));
  assert.deepEqual([sf(pip.variance, 3), sf(pip.sigma, 3), sf(fromTotals(20, 455, 11055).sigma, 3)], ['8.37', '2.89', '5.93']);
  const pipQ = find('Pip says');
  expectInSolution(pipQ, sf(11055 / 19 - (455 / 19) ** 2, 3), sf(pip.sigma, 3), sf(fromTotals(20, 455, 11055).sigma, 3));

  const sixteen = [40, 47, 44, 53, 46, 45, 48, 43, 29, 46, 50, 44, 47, 49, 45, 61];
  const mq = quartiles(sixteen);
  const mf = fences(mq.q1, mq.q3);
  assert.deepEqual([mq.q1, mq.q3, mf.lower, mf.upper], [44, 48.5, 37.25, 55.25]);
  const left = sixteen.filter((v) => v >= mf.lower && v <= mf.upper);
  const m1 = expectKey('Sixteen values are 40, 47', Math.max(...left) - Math.min(...left));
  expectWrong(m1, Math.max(...sixteen) - Math.min(...sixteen), 'all 16');
  expectWrong(m1, 61 - Math.min(...left), 'only 29 removed'); expectWrong(m1, Math.max(...left) - 29, 'only 61 removed');
  const crisps = fromTotals(25, 843, 28681);
  const m2 = expectKey('crisps in 25 packets', sf(crisps.mean - 2 * crisps.sigma, 3));
  expectWrong(m2, sf(crisps.mean + 2 * crisps.sigma, 3), 'the upper limit'); expectWrong(m2, sf(crisps.mean - crisps.sigma, 3), '1 SD');
  const diary = [2.4, 0, 5.1, 0.6, 3.8];
  const m3 = expectKey('weather diary', exact(tenths(diary) / diary.length));
  expectWrong(m3, exact(tenths(diary) / 7), 'divided by 7'); expectWrong(m3, exact(tenths(diary) / 4), 'the 0 left out');
  const calls = [4.5, 6.2, 3.8, 312 / 60, 5.4, 4.9, 6.0];
  const m4 = expectKey('lengths of 7 phone calls', sf(tenths(calls) / 7, 3));
  const asTyped = (tenths(calls) - 5.2 + 312) / 7;
  expectWrong(m4, sf(asTyped, 4), '312 left as it was'); expectWrong(m4, sf(asTyped, 3), 'the same, 3 s.f.');
  expectWrong(m4, sf((tenths(calls) - 5.2) / 6, 4), '312 removed'); expectWrong(m4, sf((tenths(calls) - 5.2) / 6, 3), 'the same, 3 s.f.');
  assert.match(correctOption('data logger'), /^Treat them as missing/);
});

test('the exam answers and mark schemes', () => {
  const december = monthColumn('Lerwick', 12, 'rain_mm');
  const values = december.map((d) => d.value);
  const tableRows = [...SOURCE.matchAll(/<table class="data-table" id="lerwick-december">[\s\S]*?<\/table>/g)][0][0].matchAll(/<tr><td>(\d{4})<\/td><td>([^<]+)<\/td><\/tr>/g);
  assert.deepEqual([...tableRows].map((m) => ({ year: Number(m[1]), value: Number(m[2]) })), december);
  assert.equal(tenths(values), 4509.9);
  assert.equal(Math.round(sumOfSquares(values) * 100) / 100, 741122.31);
  const q = quartiles(values);
  const f = fences(q.q1, q.q3);
  assert.deepEqual([q.q1, q.q3], [119.6, 165.2]);
  const a = expectKey('upper fence of the 1.5 x IQR rule for the December rainfall', exact(f.upper));
  expectWrong(a, exact(q.q3 + f.iqr), 'Q3 + IQR'); expectWrong(a, exact(f.lower), 'the lower fence');
  assert.ok(a.markscheme[0].includes('119.6') && a.markscheme[0].includes('165.2') && a.markscheme[2].includes(exact(f.upper)));
  const outliers = december.filter((d) => d.value < f.lower || d.value > f.upper);
  assert.deepEqual(outliers.map((d) => d.year), [1999, 2011]);
  const b = expectKey('How many of the 30 Decembers', outliers.length);
  expectWrong(b, 1, 'only the largest');
  const stats = fromList(values);
  const c = expectKey('Use the totals to find the upper limit', dp(stats.mean + 2 * stats.sigma, 1));
  expectWrong(c, dp(stats.mean + stats.sigma, 1), '1 SD');
  assert.ok(c.markscheme[0].includes(sf(stats.sigma, 3)) && c.markscheme[1].includes(dp(stats.mean + 2 * stats.sigma, 1)));
  assert.deepEqual(december.filter((d) => d.value > stats.mean + 2 * stats.sigma).map((d) => d.year), [1999]);
  const raw1999 = rawCells('Lerwick', 12, 'rain_mm', [1999]);
  assert.deepEqual(raw1999, ['274.2'], 'no marker on December 1999');

  const trains = fromTotals(24, 384.6, 6853.58);
  const ta = expectKey('(a) [3 marks] Find the upper limit of the mean', sf(trains.mean + 2 * trains.sigma, 3));
  expectWrong(ta, sf(trains.mean + trains.sigma, 3), '1 SD'); expectWrong(ta, sf(trains.mean + 2 * trains.s, 3), 'divisor n - 1');
  assert.ok(41.5 > trains.mean + 2 * trains.sigma);
  assert.ok(ta.markscheme[0].includes('16.025') && ta.markscheme[2].includes(ta.keys[0]));
  const afterTrains = fromTotals(23, 384.6 - 41.5, 6853.58 - 41.5 ** 2);
  const tb = expectKey('41.5-minute journey is removed', sf(afterTrains.mean, 3));
  expectWrong(tb, sf((384.6 - 41.5) / 24, 3), 'divided by 24');
  const tc = expectKey('standard deviation of the other 23 times', sf(afterTrains.sigma, 3));
  expectWrong(tc, sf(trains.sigma, 3), 'all 24');
  expectInSolution(tc, '5131.33');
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
    const where = q.text.slice(0, 60);
    const figures = /to (\d) significant figures/.exec(q.text);
    const places = /to (\d) decimal places?/.exec(q.text);
    const isExact = /Give the exact value/.test(q.text);
    const isWhole = /as a whole number/.test(q.text);
    assert.equal([figures, places, isExact, isWhole].filter(Boolean).length, 1, `${where}: states exactly one accuracy`);
    for (const key of q.keys) {
      if (isWhole) assert.match(key, /^\d+$/, `${where}: a whole number`);
      if (places) assert.equal(key.split('.')[1]?.length ?? 0, Number(places[1]), `${where}: ${key} has ${places[1]} decimal places`);
      if (figures) assert.equal(key.replace('.', '').replace(/^0+/, '').length, Number(figures[1]), `${where}: ${key} has ${figures[1]} significant figures`);
      if (key.includes('.')) assert.ok(!key.endsWith('0'), `${where}: ${key} ends in 0`);
    }
  }
});

test('every question with marks has a mark scheme with one line per mark, and every multiple-choice question three options with one right', () => {
  for (const q of QUESTIONS.filter((x) => x.marks > 0)) assert.equal(q.markscheme.length, q.marks, q.text.slice(0, 50));
  for (const q of QUESTIONS.filter((x) => x.type === 'mc')) {
    assert.equal(q.options.length, 3, q.text.slice(0, 50));
    assert.equal(q.options.filter((o) => o.correct).length, 1, q.text.slice(0, 50));
  }
});

test('the blanks in every "Now you finish it" example are right', () => {
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]+)"/g)].map((m) => m[1]);
  const bus = [31, 33, 34, 36, 37, 38, 40, 41, 43, 58];
  const bq = quartiles(bus);
  const bf = fences(bq.q1, bq.q3);
  const january = rawCells('Tiree', 1, 'sun_hours', [2005, 2006, 2007, 2008, 2009]).map(rawValue).filter((v) => v !== null);
  assert.deepEqual(blanks, [
    exact(bf.iqr), exact(bf.upper), exact(bf.lower),
    exact(48.5 - 2 * 3.2), exact(48.5 + 2 * 3.2),
    exact(80.7 - 15.6), exact(715.85 - 15.6 ** 2), sf((80.7 - 15.6) / 9, 3), sf(fromTotals(9, 80.7 - 15.6, 715.85 - 15.6 ** 2).sigma, 3),
    exact(tenths(january)), String(january.length), exact(tenths(january) / january.length),
    exact(59 + 1.5 * 26), exact((59 + 1.5 * 26) / 2.5),
  ]);
  assert.deepEqual(outliersBy(bus, bf), [58]);
  assert.ok(41.9 < 48.5 - 2 * 3.2);
});

test('the page has the structure the A-level books ask for', () => {
  assert.ok(QUESTIONS.length >= 30, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge/g) ?? []).length >= 6);
  assert.equal((SOURCE.match(/<section class="flip-section">/g) ?? []).length, 1);
  // Every check set follows a section of its own, so the plan at the top lists what it practises.
  const headings = [...SOURCE.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1]);
  headings.forEach((heading, index) => {
    if (index > 0 && heading.startsWith('Check your knowledge')) {
      assert.ok(!headings[index - 1].startsWith('Check your knowledge'), `"${heading}" has no section of its own before it`);
    }
  });
  const lessons = headings.filter((heading) => /^\d+\. /.test(heading));
  assert.deepEqual(lessons.map((heading) => Number(heading.split('.')[0])), lessons.map((_, index) => index + 1), 'the lessons are numbered in order');
  assert.equal(lessons.at(-1), '7. Outliers in the data set');
  assert.equal(headings[headings.indexOf('7. Outliers in the data set') + 1], 'Check your knowledge: outliers in the data set');
  for (const q of QUESTIONS) {
    assert.match(q.block, /<ol class="ladder">/, q.text.slice(0, 50));
    assert.match(q.block, /<div class="solution">/, q.text.slice(0, 50));
  }
  assert.ok(!/\b(just|simply|obviously|clearly|easy)\b/i.test(SOURCE.replace(/<[^>]+>/g, ' ')), 'no banned words');
  assert.ok(!/[^\x00-\x7f]/.test(SOURCE), 'the source is plain ASCII');
});

test('the fences picture has the twelve cycling times, the quartiles and the fences worked out again here', () => {
  const svg = FIGURES['outliers-cleaning-fences']();
  const times = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 28, 47];
  const q1 = (times[2] + times[3]) / 2;
  const q3 = (times[8] + times[9]) / 2;
  const fences = [q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)];
  const dots = [...svg.matchAll(/data-value="([\d.]+)" data-outlier="(true|false)" cx="([\d.]+)"/g)].map((m) => [Number(m[1]), m[2] === 'true', Number(m[3])]);
  assert.deepEqual(dots.map(([value]) => value), times);
  assert.deepEqual(dots.filter(([, outlier]) => outlier).map(([value]) => value), [47]);
  assert.match(svg, new RegExp(`data-q1="${q1}" data-q3="${q3}"`));
  const drawn = [...svg.matchAll(/data-fence="([\d.]+)"><line [^>]*x1="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.deepEqual(drawn.map(([at]) => at), fences);
  // The fences stand on the dots' own scale.
  const perMinute = (dots[11][2] - dots[0][2]) / (47 - 17);
  for (const [at, x] of drawn) assert.ok(Math.abs(x - (dots[0][2] + (at - 17) * perMinute)) < 0.05, `${at}`);
});

test('the two-rules picture has the cut-offs the worked example gives', () => {
  const svg = FIGURES['outliers-cleaning-two-rules']();
  assert.deepEqual([...svg.matchAll(/data-rule-from="([\d.]+)" data-rule-to="([\d.]+)"/g)].map((m) => [m[1], m[2]]), [['10.50', '34.50'], ['9.00', '39.33']]);
  assert.match(svg, /data-mean="24.17"/);
});

test('the two box plots are the twelve times and the eleven without 47, on one scale', () => {
  const svg = FIGURES['outliers-cleaning-without-47']();
  const plots = [...svg.matchAll(/data-min="([\d.]+)" data-q1="([\d.]+)" data-median="([\d.]+)" data-q3="([\d.]+)" data-max="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.deepEqual(plots, [[17, 19.5, 22.5, 25.5, 28], [17, 19, 22, 25, 28]]);
  assert.deepEqual([...svg.matchAll(/data-value="(\d+)"/g)].map((m) => Number(m[1])), [47]);
  const boxes = [...svg.matchAll(/<rect class="box" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  const perMinute = boxes[0][1] / 6;
  assert.ok(Math.abs(boxes[1][1] - boxes[0][1]) < 0.05 && Math.abs(boxes[0][0] - boxes[1][0] - perMinute / 2) < 0.05, 'the lower box is as long, half a minute to the left');
});
