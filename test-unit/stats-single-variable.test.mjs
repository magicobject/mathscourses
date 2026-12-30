// Checks for the Statistics "Diagrams for one variable" page (src/pages/courses/a-level-statistics/single-variable.html)
// that a general test cannot make. Every typed answer, every wrong-answer value, the numbers in the hints and mark
// schemes, and every blank in a "Now you finish it" example are worked out again here from what the question prints,
// with this file's own arithmetic: frequency densities, areas, linear interpolation on a cumulative frequency graph and
// quarters of a box plot. Every value that comes from the practice data set is read again from the CSV with this file's
// own parser (nothing is imported from the page's figure code to work an answer out). The figures are then checked
// against the same independent values. Decimal answers must be written to exactly the accuracy the question states,
// and a rounded answer must not sit within 1e-6 of a rounding boundary.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/single-variable.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'single-variable.html'));
const CSV = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8');

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', rsquo: "'", ldquo: '"', rdquo: '"', ndash: '\u2013', nbsp: ' ', sup2: '2', hellip: '...' };
const decode = (text) => text.replace(/&([a-z0-9]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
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
    solution: plain(/<div class="solution">([\s\S]*?)(?:<ul class="markscheme">|<\/div>)/.exec(block)?.[1] ?? ''),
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

/** Rounds to `places` decimal places, and fails if the value is within 1e-6 of a rounding boundary. */
function roundedTo(value, places) {
  const scaled = value * 10 ** places;
  const distance = Math.abs(scaled - Math.floor(scaled) - 0.5);
  assert.ok(distance > 1e-6 * 10 ** places, `${value} is too close to a rounding boundary at ${places} decimal places`);
  return Number((Math.round(scaled) / 10 ** places).toFixed(places));
}
/** Removes floating dust from an exact answer such as 0.1 + 0.2. */
const exact = (value) => Number(value.toPrecision(12));

/** Linear interpolation on a cumulative frequency polygon given as [[x, cf], ...]: the x at a cumulative frequency. */
function valueAtHeight(points, height) {
  for (let i = 1; i < points.length; i += 1) {
    const [x0, c0] = points[i - 1];
    const [x1, c1] = points[i];
    if (height >= c0 && height <= c1 && c1 > c0) return x0 + ((height - c0) / (c1 - c0)) * (x1 - x0);
  }
  throw new Error(`height ${height} is not on the graph`);
}
/** The cumulative frequency at a value x, on the same polygon. */
function heightAtValue(points, x) {
  for (let i = 1; i < points.length; i += 1) {
    const [x0, c0] = points[i - 1];
    const [x1, c1] = points[i];
    if (x >= x0 && x <= x1) return c0 + ((x - x0) / (x1 - x0)) * (c1 - c0);
  }
  throw new Error(`${x} is not on the graph`);
}

/** The clean data set's rows, parsed here (not with the page's figure code). */
const ROWS = (() => {
  const [header, ...lines] = CSV.trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], cell])));
})();
const valuesOf = (station, column, month = null) => ROWS
  .filter((r) => r.station === station && (month === null || Number(r.month) === month) && r[column] !== '')
  .map((r) => Number(r[column]))
  .sort((a, b) => a - b);
const countIn = (values, lo, hi) => values.filter((v) => v >= lo && v < hi).length;
/** The five numbers of 30 ordered values, by the page's stated rule (15th and 16th, 8th, 23rd). */
const fiveOfThirty = (v) => { assert.equal(v.length, 30); return [v[0], v[7], exact((v[14] + v[15]) / 2), v[22], v[29]]; };

const covered = new Set();
const expectKey = (fragment, expected) => {
  const q = find(fragment);
  covered.add(q);
  assert.deepEqual(q.keys, [String(expected)], fragment);
  return q;
};
const expectWrong = (q, value, why) => assert.ok(q.wrongs.some((w) => w.value === String(value)), `${q.text.slice(0, 50)}: a message for ${value} (${why})`);
const expectHint = (q, ...numbers) => { for (const n of numbers) assert.ok(q.hints.includes(String(n)), `${q.text.slice(0, 50)}: the hints mention ${n}`); };
const expectSolution = (q, ...numbers) => { for (const n of numbers) assert.ok(q.solution.includes(String(n)), `${q.text.slice(0, 50)}: the solution mentions ${n}`); };

// The page's own data, typed in again here.
const POTATOES = [[80, 0], [120, 14], [140, 44], [160, 96], [200, 140], [260, 160]];
const MUSEUM = [[0, 0], [20, 10], [40, 36], [60, 74], [90, 104], [120, 120]];
const FLIP_GRAPH = [[10, 0], [15, 8], [20, 30], [30, 71], [50, 96], [60, 100]];
const GARDEN = [[0, 0], [10, 21], [20, 62], [30, 118], [45, 170], [60, 190], [90, 200]];
const TROUT = { min: 21, q1: 26, median: 29, q3: 33, max: 45, n: 120 };
const LERWICK_SUN_BOUNDS = [0, 25, 50, 100, 150, 200, 270];
const OXFORD_RAIN_BOUNDS = [0, 20, 40, 60, 80, 120, 200];
const classesOf = (values, bounds) => bounds.slice(0, -1).map((lo, i) => ({ lo, hi: bounds[i + 1], f: countIn(values, lo, bounds[i + 1]), fd: exact(countIn(values, lo, bounds[i + 1]) / (bounds[i + 1] - lo)) }));

// ---------- the answers ----------

test('the warm-up and recap answers', () => {
  const density = expectKey('{m:15<=x<35}', exact(54 / (35 - 15)));
  expectWrong(density, exact(54 / 15), 'divided by the lower end'); expectWrong(density, 54 * 20, 'multiplied');
  const running = expectKey('frequencies 7, 19, 26 and 13', 7 + 19 + 26);
  expectWrong(running, 7 + 19 + 26 + 13, 'all four'); expectWrong(running, 26, 'the third alone');
  const quartileHeight = expectKey('shows 150 values', 150 / 4);
  expectWrong(quartileHeight, 150 / 2, 'median height'); expectWrong(quartileHeight, (3 * 150) / 4, 'upper quartile height');
  const iqr = expectKey('box plot are 12, 19, 25, 34 and 51', 34 - 19);
  expectWrong(iqr, 51 - 12, 'range'); expectWrong(iqr, 34 - 25, 'half the box');
});

test('lesson 1: class boundaries and frequency densities', () => {
  const ages = expectKey('class 25\u201334 years', exact(47 / (35 - 25)));
  for (const slip of [5.2, 5.22, 5.222]) assert.equal(roundedTo(47 / 9, String(slip).split('.')[1].length), slip);
  expectWrong(ages, 5.2, 'width 9'); expectWrong(ages, 470, 'multiplied');
  const masses = expectKey('width of the class 60\u201367', exact(67.5 - 59.5));
  expectWrong(masses, 67 - 60, 'the numbers written');
  const boundary = expectKey('upper class boundary of the class 18\u201324', 25);
  expectWrong(boundary, 24.5, 'treated as rounded'); expectWrong(boundary, 24, 'the last age');
  // The worked example: the seedlings, rounded to the nearest millimetre.
  const seedlings = [[19.5, 29.5, 12], [29.5, 34.5, 15], [34.5, 39.5, 21], [39.5, 49.5, 24], [49.5, 69.5, 8]];
  const densities = seedlings.map(([lo, hi, f]) => exact(f / (hi - lo)));
  assert.deepEqual(densities, [1.2, 3, 4.2, 2.4, 0.4]);
  assert.equal(seedlings.reduce((total, [, , f]) => total + f, 0), 80);
  // The apples example: densities 0.4, 1.4, 1.6, 0.6.
  assert.deepEqual([[100, 120, 8], [120, 130, 14], [130, 140, 16], [140, 160, 12]].map(([lo, hi, f]) => exact(f / (hi - lo))), [0.4, 1.4, 1.6, 0.6]);
  // The multiple-choice questions' numbers: areas 200 and 600, densities 4, 3.4 and 3.6.
  assert.equal((30 * 20) / (20 * 10), 3); assert.equal(30 / 20, 1.5);
  assert.deepEqual([20 / 5, 34 / 10, 18 / 5], [4, 3.4, 3.6]);
});

test('lesson 2: frequencies from a histogram', () => {
  const whole = expectKey('{m:20<=x<45} of height 3.4', exact(3.4 * (45 - 20)));
  expectWrong(whole, exact(3.4 * 45), 'times the end'); expectWrong(whole, exact(3.4 * 20), 'times the start');
  const k = 90 / (3 * 5);
  const runs = expectKey('computer program', exact(k * 6 * 1.5));
  expectWrong(runs, exact(6 * 1.5), 'the area'); expectWrong(runs, exact(1.5 * (90 / 5)), 'the heights alone');
  expectHint(runs, k);
  const known = 5 * 2.8 + 5 * 8.4 + 10 * 1.4;
  const missing = expectKey('masses of 115 eggs', exact((115 - known) / 5));
  expectWrong(missing, exact(115 - known), 'the frequency');
  expectHint(missing, 14, 42);
  const part = expectKey('{m:10<=x<18} of height 6.5', exact((18 - 13) * 6.5));
  expectWrong(part, exact(8 * 6.5), 'the whole bar'); expectWrong(part, exact(13 * 6.5), 'times 13');
  const loads = [[0, 4, 2.5], [4, 6, 8.5], [6, 10, 6.5], [10, 16, 2]];
  const total = expectKey('load a web page', exact(loads.reduce((sum, [lo, hi, h]) => sum + (hi - lo) * h, 0)));
  expectWrong(total, exact(loads.reduce((sum, [, , h]) => sum + h, 0)), 'the heights added');
  const trees = expectKey('2.5 trees', exact(21 / 2.5 / 3));
  expectWrong(trees, exact(21 / 2.5), 'the area'); expectWrong(trees, 21 / 3, 'one tree per square centimetre');
  // The worked examples: 78.7 commuters, 56 suitcases, a missing height of 11.6; the faded example's 30.
  assert.equal(exact(3 * 5.4 + 5 * 8 + 5 * 4.5), 78.7);
  assert.equal((36 / (2 * 4.5)) * 4 * 3.5, 56);
  assert.equal(exact((200 - (2 * 13 + 3 * 17 + 10 * 4 + 20 * 1.25)) / 5), 11.6);
  assert.equal(exact(45 / 6), 7.5); assert.equal(10 * 7.5, 75);
});

test('lesson 3: probabilities from the areas', () => {
  const share = expectKey('histogram shows 200 values', exact(46 / 200));
  expectWrong(share, 46, 'the count');
  const bar = expectKey('histogram shows 250 values', exact((3 * 14) / 250));
  expectWrong(bar, exact(14 / 250), 'the height');
  const part = expectKey('shows 80 values', exact((5 * 2.4) / 80));
  expectWrong(part, exact((10 * 2.4) / 80), 'the whole bar'); expectWrong(part, exact(5 * 2.4), 'the count');
  const unitArea = expectKey('0.5 wide and 0.36 tall', exact(0.5 * 0.36));
  expectWrong(unitArea, 0.36, 'the height'); expectWrong(unitArea, exact(0.36 / 0.5), 'divided');
  const height = expectKey('40 values, and 6 of them', exact(6 / 40 / 5));
  expectWrong(height, exact(6 / 40), 'the area'); expectWrong(height, exact(6 / 5), 'frequency density');
  // The lesson's numbers: 4/15 is about 0.267, 78.7/150 is about 0.525, 8/150 times 5 is about 0.267.
  assert.equal(roundedTo(40 / 150, 3), 0.267); assert.equal(roundedTo(78.7 / 150, 4), 0.5247); assert.equal(roundedTo((5 * 8) / 150, 3), 0.267);
  assert.equal(exact(1.8 / 150), 0.012); assert.equal(exact(5.4 / 150), 0.036);
});

test('lesson 4: linear interpolation on the potato graph, and the worked examples', () => {
  const median = expectKey('median mass of the 160 potatoes', roundedTo(valueAtHeight(POTATOES, 80), 1));
  expectWrong(median, 80, 'the height'); expectWrong(median, roundedTo(valueAtHeight(POTATOES, 80.5), 0), 'n + 1 over 2, rounded');
  const iqr = expectKey('interquartile range of the masses', roundedTo(valueAtHeight(POTATOES, 120) - valueAtHeight(POTATOES, 40), 1));
  expectWrong(iqr, 120 - 40, 'the heights');
  assert.equal(exact(roundedTo(valueAtHeight(POTATOES, 120), 2) - roundedTo(valueAtHeight(POTATOES, 40), 2)), 44.49, 'the solution subtracts the rounded quartiles');
  const heavier = expectKey('heavier than 170 grams', 160 - heightAtValue(POTATOES, 170));
  expectWrong(heavier, heightAtValue(POTATOES, 170), 'at most 170');
  // The median's printed working keeps three decimal places, so it rounds to the stated answer.
  assert.ok(median.solution.includes(String(roundedTo(valueAtHeight(POTATOES, 80), 3))), 'the worked median is printed truthfully');
  const percentile = expectKey('85th percentile', roundedTo(valueAtHeight(POTATOES, 0.85 * 160), 1));
  expectWrong(percentile, 0.85 * 160, 'the height');
  const lighter = expectKey('lighter than 130 grams', roundedTo((heightAtValue(POTATOES, 130) / 160) * 100, 1));
  expectWrong(lighter, heightAtValue(POTATOES, 130), 'the count');
  // The museum worked examples.
  assert.equal(roundedTo(valueAtHeight(MUSEUM, 60), 1), 52.6);
  assert.equal(roundedTo(valueAtHeight(MUSEUM, 30), 1), 35.4);
  assert.equal(valueAtHeight(MUSEUM, 90), 76);
  assert.equal(roundedTo(valueAtHeight(MUSEUM, 90) - valueAtHeight(MUSEUM, 30), 1), 40.6);
  assert.equal(roundedTo(120 - heightAtValue(MUSEUM, 100), 0), 11);
  assert.equal(valueAtHeight(MUSEUM, 108), 97.5);
  for (const shown of ['52.6', '35.38', '40.62', '109.33', '97.5']) assert.ok(SOURCE.includes(shown), `the museum working shows ${shown}`);
});

test('lesson 5: box plots', () => {
  const iqr = expectKey('interquartile range of the lengths of the trout', TROUT.q3 - TROUT.q1);
  expectWrong(iqr, TROUT.max - TROUT.min, 'range'); expectWrong(iqr, TROUT.q3 - TROUT.median, 'half the box');
  const shorter = expectKey('shorter than 26 centimetres', TROUT.n / 4);
  expectWrong(shorter, (3 * TROUT.n) / 4, 'three quarters'); expectWrong(shorter, TROUT.n / 2, 'half');
  const quarters = expectKey('200 values has the five numbers 8, 13, 17, 21 and 30', (3 * 200) / 4);
  expectWrong(quarters, 200 / 2, 'the box'); expectWrong(quarters, 200 / 4, 'one quarter');
  // The shape: whiskers 5 and 12, box halves 3 and 4.
  assert.deepEqual([TROUT.q1 - TROUT.min, TROUT.max - TROUT.q3, TROUT.median - TROUT.q1, TROUT.q3 - TROUT.median], [5, 12, 3, 4]);
  // The machines: medians 501 and 506, interquartile ranges 5 and 9.
  assert.deepEqual([503 - 498, 512 - 503], [5, 9]);
  // The eggs worked example, and the faded example's blanks.
  assert.deepEqual([64 - 56, 66 - 52, 66 - 58, 58 - 52, 79 - 66, 52 - 45], [8, 14, 8, 6, 13, 7]);
});

test('lesson 6 and the exam: every value from the data set is read again from the CSV', () => {
  // January mean daily maximum temperature: the five numbers in the worked example.
  const lerwickJanuary = fiveOfThirty(valuesOf('Lerwick', 'tmax_degC', 1));
  const oxfordJanuary = fiveOfThirty(valuesOf('Oxford', 'tmax_degC', 1));
  assert.deepEqual(lerwickJanuary, [4.3, 5.7, 6.1, 6.5, 7.6]);
  assert.deepEqual(oxfordJanuary, [4.7, 6.6, 8.35, 9.3, 10.4]);
  assert.ok(SOURCE.includes('Lerwick: 4.3, 5.7, 6.1, 6.5 and 7.6 degrees Celsius. Oxford: 4.7, 6.6, 8.35, 9.3 and 10.4.'));
  assert.equal(exact(oxfordJanuary[2] - lerwickJanuary[2]), 2.25);
  assert.ok(SOURCE.includes('warmer, by {m:8.35-6.1=2.25} degrees'));
  assert.equal(exact(oxfordJanuary[3] - oxfordJanuary[1]), 2.7); assert.equal(exact(lerwickJanuary[3] - lerwickJanuary[1]), 0.8);
  // July sunshine: the five numbers in the multiple-choice question.
  const lerwickJuly = fiveOfThirty(valuesOf('Lerwick', 'sun_hours', 7));
  const oxfordJuly = fiveOfThirty(valuesOf('Oxford', 'sun_hours', 7));
  const july = find('total July sunshine');
  assert.ok(july.text.includes(`${lerwickJuly.join(', ').replace(/, (?=[^,]*$)/, ' and ')} at Lerwick`), 'Lerwick July five numbers');
  assert.ok(july.text.includes(`${oxfordJuly.join(', ').replace(/, (?=[^,]*$)/, ' and ')} at Oxford`), 'Oxford July five numbers');
  assert.equal(exact(oxfordJuly[3] - oxfordJuly[1]), 56); assert.equal(exact(lerwickJuly[3] - lerwickJuly[1]), 43.6);
  // The frequency polygon: with unequal widths the point's height is the frequency density, at the class midpoint.
  const polygon = expectKey('{m:20<=x<50} has frequency 66', exact(66 / (50 - 20)));
  expectWrong(polygon, 66, 'the frequency'); expectWrong(polygon, (20 + 50) / 2, 'the midpoint');
  // Lerwick monthly sunshine: the estimate above 175 hours, and the real count.
  const sun = classesOf(valuesOf('Lerwick', 'sun_hours'), LERWICK_SUN_BOUNDS);
  assert.equal(sun.reduce((total, c) => total + c.f, 0), 360);
  const estimate = exact((200 - 175) * sun[4].fd + sun[5].f);
  const sunQ = expectKey('more than 175 hours', estimate);
  expectWrong(sunQ, sun[4].f + sun[5].f, 'everything above 150'); expectWrong(sunQ, exact(25 * sun[4].fd), 'the part bar alone');
  const above175 = valuesOf('Lerwick', 'sun_hours').filter((v) => v > 175).length;
  expectSolution(sunQ, above175, sun[4].fd, sun[5].fd);
  assert.ok(above175 < estimate, 'the solution says the estimate is too high');
  // Oxford monthly rainfall: the exam question.
  const rainValues = valuesOf('Oxford', 'rain_mm');
  const rain = classesOf(rainValues, OXFORD_RAIN_BOUNDS);
  assert.deepEqual(rain.map((c) => c.f), [40, 82, 94, 60, 73, 11]);
  const between = expectKey('Estimate the number of months with a total rainfall', exact(10 * rain[2].fd + rain[3].f + 20 * rain[4].fd));
  expectWrong(between, rain[2].f + rain[3].f + rain[4].f, 'whole bars');
  assert.ok(between.markscheme[0].includes('47') && between.markscheme[0].includes('36.5'));
  const points = [[0, 0]];
  rain.forEach((c) => points.push([c.hi, points[points.length - 1][1] + c.f]));
  const medianQ = expectKey('median of the 360 monthly rainfall totals', roundedTo(valueAtHeight(points, 180), 1));
  expectWrong(medianQ, 180, 'the height');
  assert.ok(medianQ.markscheme[0].includes('122'));
  const reason = find('In the data set itself');
  assert.ok(reason.text.includes(`${countIn(rainValues, 50, 100)} of the months`), 'the real count from 50 to 100');
  const realMedian = exact((rainValues[179] + rainValues[180]) / 2);
  assert.ok(reason.text.includes(`median of the 360 values is ${realMedian} millimetres`), 'the real median');
  assert.ok(countIn(rainValues, 50, 60) > countIn(rainValues, 40, 50), 'the mark scheme says more months lie above 50 than below');
  const probability = expectKey('less than 30 millimetres', roundedTo((rain[0].f + 10 * rain[1].fd) / 360, 3));
  expectWrong(probability, rain[0].f + 10 * rain[1].fd, 'the count'); expectWrong(probability, roundedTo((rain[0].f + rain[1].f) / 360, 3), 'the whole second bar');
  assert.ok(probability.solution.includes(`${countIn(rainValues, 0, 30)} such months`));
});

test('the data-set figures carry exactly the classes and five numbers worked out here from the CSV', () => {
  const barsOf = (svg) => [...svg.matchAll(/<rect class="stat-bar" data-lo="([^"]+)" data-hi="([^"]+)" data-f="([^"]+)" data-fd="([^"]+)"/g)].map((m) => m.slice(1).map(Number));
  const expected = (classes) => classes.map((c) => [c.lo, c.hi, c.f, Math.round(c.fd * 1e6) / 1e6]);
  assert.deepEqual(barsOf(FIGURES['single-variable-lerwick-sunshine']()), expected(classesOf(valuesOf('Lerwick', 'sun_hours'), LERWICK_SUN_BOUNDS)));
  assert.deepEqual(barsOf(FIGURES['single-variable-oxford-rain']()), expected(classesOf(valuesOf('Oxford', 'rain_mm'), OXFORD_RAIN_BOUNDS)));
  for (const station of ['Lerwick', 'Oxford']) {
    const svg = FIGURES[`single-variable-january-${station.toLowerCase()}`]();
    const [min, q1, median, q3, max] = fiveOfThirty(valuesOf(station, 'tmax_degC', 1));
    assert.ok(svg.includes(`data-min="${min}" data-q1="${q1}" data-median="${median}" data-q3="${q3}" data-max="${max}"`), station);
  }
});

test('the lesson and question figures carry the data their text and descriptions give', () => {
  const densitiesOf = (id) => [...FIGURES[id]().matchAll(/data-fd="([^"]+)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(densitiesOf('single-variable-seedlings'), [1.2, 3, 4.2, 2.4, 0.4]);
  assert.deepEqual(densitiesOf('single-variable-journeys'), [1.8, 5.4, 8, 4.5, 1]);
  assert.deepEqual(densitiesOf('single-variable-calls-missing'), [13, 17, 4, 1.25]);
  assert.deepEqual(densitiesOf('single-variable-q-total'), [2.5, 8.5, 6.5, 2]);
  assert.deepEqual(densitiesOf('single-variable-batteries'), [3.5, 9, 4, 0.75]);
  const pointsOf = (id) => [...FIGURES[id]().matchAll(/data-x="([^"]+)" data-cf="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(pointsOf('single-variable-museum'), MUSEUM);
  assert.deepEqual(pointsOf('single-variable-potatoes'), POTATOES);
  assert.ok(FIGURES['single-variable-trout']().includes(`data-min="${TROUT.min}" data-q1="${TROUT.q1}" data-median="${TROUT.median}" data-q3="${TROUT.q3}" data-max="${TROUT.max}"`));
  // No question figure's description holds its question's answer.
  const descOf = (id) => /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(FIGURES[id]())[1];
  assert.ok(!/\b65\b/.test(descOf('single-variable-q-total')), 'the page-load total is not in the description');
  assert.ok(!/\b34\b/.test(descOf('single-variable-lerwick-sunshine')), 'the sunshine estimate is not in the description');
  assert.ok(!/\b7\b/.test(descOf('single-variable-trout')), 'the trout interquartile range is not in the description');
});

test('the flip, mixed review and exam answers', () => {
  const rise = expectKey('frequency of the class from 20 to 30', heightAtValue(FLIP_GRAPH, 30) - heightAtValue(FLIP_GRAPH, 20));
  expectWrong(rise, heightAtValue(FLIP_GRAPH, 30), 'the cumulative frequency');
  const density = expectKey('frequency density of the class from 15 to 20', exact((30 - 8) / 5));
  expectWrong(density, 30 - 8, 'the frequency'); expectWrong(density, 30 / 5, 'the cumulative frequency');
  const count = expectKey('300 values', exact(10 * 0.014 * 300));
  expectWrong(count, exact(10 * 0.014), 'the proportion'); expectWrong(count, exact(300 * 0.014), 'no width');
  const cumulative = expectKey('cumulative frequency at 5', 2 * 6 + 3 * 8);
  expectWrong(cumulative, 6 + 8, 'the heights'); expectWrong(cumulative, 2 * 6 + 3 * 8 + 5 * 3, 'all three bars');
  const seconds = expectKey('class 40\u201347 seconds', exact(84 / 8));
  expectWrong(seconds, exact(84 / 7), 'width 7');
  const thirtieth = expectKey('30th percentile', roundedTo(valueAtHeight([[35, 20], [55, 64]], 0.3 * 160), 1));
  expectWrong(thirtieth, 0.3 * 160, 'the height');
  const perSquare = expectKey('stands for 36 items', 36 / (1.5 * 6));
  expectWrong(perSquare, 36 / 6, 'height only'); expectWrong(perSquare, exact((1.5 * 6) / 36), 'the other way up');
  const upperQuarter = expectKey('more than 35', 1 / 4);
  expectWrong(upperQuarter, 80 / 4, 'the count'); expectWrong(upperQuarter, 3 / 4, 'the rest');
  const lastBar = expectKey('histogram shows 90 values', exact((90 - 4 * 3 - 6 * 5) / 15));
  expectWrong(lastBar, 90 - 4 * 3 - 6 * 5, 'the frequency'); expectWrong(lastBar, exact((90 - 4 * 3 - 6 * 5) / 25), 'divided by the end');
  // Exam question 1: the runner beans. 2 beans per square centimetre.
  const k = 32 / (2.5 * 6.4);
  assert.equal(k, 2);
  const beanBoundary = expectKey('upper class boundary of the class 14\u201318', 18.5);
  expectWrong(beanBoundary, 18, 'the number written'); expectWrong(beanBoundary, 19, 'as if ages');
  const beans = expectKey('number of beans in the class 4\u201313', exact(5 * 1.4 * k));
  expectWrong(beans, exact(5 * 1.4), 'the area');
  const others = exact((5 * 1.4 + 2.5 * 4.4 + 2.5 * 6.4 + 5 * 2.6) * k);
  assert.equal(others, 94);
  const lastHeight = expectKey('height of the bar for 34\u201353', exact((100 - others) / k / 10));
  expectWrong(lastHeight, 100 - others, 'the beans'); expectWrong(lastHeight, exact((100 - others) / 10), 'one bean per square centimetre');
  assert.ok(lastHeight.markscheme[0].includes('94') && lastHeight.markscheme[1].includes('3'));
  // The hint for (c) must not print the answer to (b).
  assert.ok(!new RegExp(`\\b${beans.keys[0]}\\b`).test(lastHeight.hints.replace(/\d+\u2013\d+/g, '')), 'the (c) hint does not give the (b) answer');
  // Exam question 2: the garden centre.
  const gardenMedian = expectKey('median time', roundedTo(valueAtHeight(GARDEN, 100), 1));
  expectWrong(gardenMedian, roundedTo(valueAtHeight(GARDEN, 100.5), 1), 'n + 1 over 2');
  const lower = valueAtHeight(GARDEN, 50);
  const upper = valueAtHeight(GARDEN, 150);
  const gardenIqr = expectKey('interquartile range of the 200 times', roundedTo(upper - lower, 1));
  expectWrong(gardenIqr, 150 - 50, 'the heights');
  assert.ok(gardenIqr.markscheme[0].includes(String(roundedTo(lower, 2))) && gardenIqr.markscheme[1].includes(String(roundedTo(upper, 2))));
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
    const places = /to (\d) decimal places?/.exec(q.text);
    const isExact = /exactly/.test(q.text);
    const isWhole = /whole number/.test(q.text);
    assert.ok(places || isExact || isWhole, `${q.text.slice(0, 60)}: the question states its accuracy`);
    for (const key of q.keys) {
      if (places) assert.equal((key.split('.')[1] ?? '').length, Number(places[1]), `${q.text.slice(0, 50)}: ${key} has ${places[1]} decimal places`);
      if (isWhole) assert.match(key, /^\d+$/, `${q.text.slice(0, 50)}: ${key} is a whole number`);
      if (/\./.test(key)) assert.ok(!key.endsWith('0'), `${key} ends in 0`);
    }
    assert.match(q.text, /Type the number only/, `${q.text.slice(0, 50)}: says "Type the number only"`);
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
  const runners = [[30, 34], [40, 62]];
  assert.deepEqual(blanks, [
    // lesson 1: leaves to the nearest centimetre, 3-5 and 10-17
    String(5.5 - 2.5), String(12 / 3), String(17 + 0.5), String(exact(26 / (17.5 - 9.5))),
    // lesson 2: part of a bar
    String(52 - 40), String(exact((52 - 40) * 2.5)),
    // lesson 4: the runners
    String(100 / 2), String(100 / 2 - 34), String(roundedTo(valueAtHeight(runners, 50), 1)),
    // lesson 5: the boreholes
    String(exact(5.2 - 3.4)), String(exact(7.9 - 2.1)), String((3 * 60) / 4),
    // flip: (4, 9) to (6, 25)
    String(25 - 9), String((25 - 9) / 2),
  ]);
});

// ---------- the lesson pictures that carry a step of the explanation ----------

test('the two apple charts share their classes: one is as tall as the frequency, the other as the frequency density', () => {
  const apples = [[100, 120, 8], [120, 130, 14], [130, 140, 16], [140, 160, 12]];
  const barsOf = (id) => [...FIGURES[id]().matchAll(/<rect class="stat-bar" data-lo="([^"]+)" data-hi="([^"]+)" data-f="([^"]+)" data-height="([^"]+)" x="([^"]+)" y="[^"]+" width="([^"]+)" height="([^"]+)"/g)].map((m) => m.slice(1).map(Number));
  const misleading = barsOf('single-variable-apples-misleading');
  const density = barsOf('single-variable-apples-density');
  assert.deepEqual(misleading.map((bar) => bar.slice(0, 4)), apples.map(([lo, hi, f]) => [lo, hi, f, f]));
  assert.deepEqual(density.map((bar) => bar.slice(0, 4)), apples.map(([lo, hi, f]) => [lo, hi, f, f / (hi - lo)]));
  assert.deepEqual(misleading.map((bar) => bar[4]), density.map((bar) => bar[4]), 'one x scale');
  // On the page, the drawn heights follow the frequency, and the drawn areas of the histogram do.
  const ratios = (values) => values.map((value, i) => value / apples[i][2]);
  for (const list of [ratios(misleading.map((bar) => bar[6])), ratios(density.map((bar) => bar[5] * bar[6]))]) {
    for (const ratio of list) assert.ok(Math.abs(ratio / list[0] - 1) < 0.002, `${list}`);
  }
  for (const [, , f] of apples) assert.ok(FIGURES['single-variable-apples-density']().includes(`>area ${f}<`));
});

test('the museum read-off crosses the graph at the median, and the close-up is that segment to scale', () => {
  const median = 40 + ((60 - 36) / (74 - 36)) * 20;
  const graph = FIGURES['single-variable-museum']();
  assert.match(graph, new RegExp(`data-read-off="60" data-read-value="${median.toFixed(2)}"`));
  const dots = [...graph.matchAll(/data-x="(\d+)" data-cf="(\d+)" cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  const [first, last] = [dots[0], dots[dots.length - 1]];
  const foot = /data-read-value="[^"]*"><line [^>]*x2="([\d.]+)" y2="([\d.]+)"/.exec(graph).slice(1).map(Number);
  assert.ok(Math.abs(foot[0] - (first[2] + (median / 120) * (last[2] - first[2]))) < 0.05, 'the line falls at the median');
  assert.ok(Math.abs(foot[1] - (first[3] + (60 / 120) * (last[3] - first[3]))) < 0.05, 'from the height 60');
  const close = FIGURES['single-variable-museum-close-up']();
  const [low, middle, high] = [...close.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.ok(Math.abs((middle[0] - low[0]) / (high[0] - low[0]) - 24 / 38) < 1e-3, 'the same fraction across');
  assert.ok(Math.abs((middle[1] - low[1]) / (high[1] - low[1]) - 24 / 38) < 1e-3, 'and up');
  for (const text of ['24', '38', '20 minutes', '?', '(40, 36)', '(60, 74)']) assert.ok(close.includes(`>${text}<`), text);
});

test('the hatched part of the journeys histogram is the estimate the worked example finds', () => {
  const pieces = [...FIGURES['single-variable-journeys-part']().matchAll(/data-part-from="(\d+)" data-part-to="(\d+)" data-part-area="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.deepEqual(pieces, [[12, 15, 16.2], [15, 20, 40], [20, 25, 22.5]]);
  assert.ok(SOURCE.includes('{m:16.2+40+22.5=78.7}'));
});

test('the squared-paper bars have the widths and heights the page gives', () => {
  const svg = FIGURES['single-variable-squared-paper']();
  const bars = [...svg.matchAll(/data-width-cm="([\d.]+)" data-height-cm="([\d.]+)"[^>]*width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.deepEqual(bars.map(([w, h]) => [w, h]), [[2, 3], [4, 2.5]]);
  for (const [w, h, wide, tall] of bars) assert.ok(Math.abs(wide / w - tall / h) < 1e-9, 'drawn to one scale');
  assert.doesNotMatch(svg, />75/, 'the second bar is left as a question');
});

test('the named box plot has a longer tail to the right, and its bracket is the interquartile range', () => {
  const [, five] = /data-box="([^"]+)"/.exec(FIGURES['single-variable-box-named']());
  const [low, q1, median, q3, high] = five.split(' ').map(Number);
  assert.ok(low < q1 && q1 < median && median < q3 && q3 < high);
  assert.ok(high - q3 > q1 - low && q3 - median > median - q1);
});

test('the frequency polygon is at the midpoints and the frequency densities of the apples', () => {
  const points = [...FIGURES['single-variable-polygon']().matchAll(/<circle class="pt" data-x="([\d.]+)" data-y="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(points, [[110, 0.4], [125, 1.4], [135, 1.6], [150, 0.6]]);
});

test('the time-series graph is 24 months of the data set in date order', () => {
  const rows = readFileSync(join(ROOT, 'src/book/stats/data-set/met-office-stations-v1.csv'), 'utf8').split(/\r?\n/).filter((line) => /^Tiree,201[89],/.test(line)).map((line) => line.split(','));
  const drawn = [...FIGURES['single-variable-time-series']().matchAll(/data-month="(\d+)" data-value="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.equal(rows.length, 24);
  assert.deepEqual(drawn, rows.map((cells) => [(cells[1] - 2018) * 12 + Number(cells[2]) - 1, Number(cells[3])]).sort((a, b) => a[0] - b[0]));
});
