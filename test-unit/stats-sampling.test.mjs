// Checks for the Statistics "Populations and samples" page (src/pages/courses/a-level-statistics/sampling.html) that a
// general test cannot make. Every typed answer, every wrong-answer value, the numbers in the hints and mark schemes, and
// every blank in a "Now you finish it" example are worked out again here from what the question prints, with this file's
// own arithmetic: random digits are read group by group, systematic samples are listed member by member, and stratified
// shares are counted out. Every value that comes from the practice data set is read again from the CSV, and no answer is
// taken from the page's own figure code (it is imported only to check the figures themselves, at the end). Decimal answers must be written to exactly the accuracy the question states,
// and must not sit within 1e-6 of a rounding boundary.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { FIGURES } from '../src/book/stats/figures/sampling.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'sampling.html'));
const CSV = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8');

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', rsquo: "'", ldquo: '"', rdquo: '"' };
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

/** The rows of the clean data set, as objects. */
const ROWS = (() => {
  const [header, ...lines] = CSV.trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], cell])));
})();
const column = (station, month, name) => ROWS.filter((r) => r.station === station && Number(r.month) === month).sort((a, b) => Number(a.year) - Number(b.year)).map((r) => ({ year: Number(r.year), value: Number(r[name]) }));
const valueIn = (station, year, month, name) => {
  const hits = ROWS.filter((r) => r.station === station && Number(r.year) === year && Number(r.month) === month);
  assert.equal(hits.length, 1, `${station} ${year}-${month}`);
  return Number(hits[0][name]);
};
/** Sums tenths as whole numbers, so 0.1 + 0.2 never drifts. */
const tenthsTotal = (values) => values.reduce((total, v) => total + Math.round(v * 10), 0);

/** Reads random digits in groups of `width`, keeping 1..N, skipping repeats, until n are chosen. */
function readRandomDigits(digits, width, N, n) {
  const run = digits.replace(/\s+/g, '');
  const chosen = [];
  const read = [];
  for (let at = 0; at + width <= run.length && chosen.length < n; at += width) {
    const group = Number(run.slice(at, at + width));
    read.push(group);
    if (group >= 1 && group <= N && !chosen.includes(group)) chosen.push(group);
  }
  assert.equal(chosen.length, n, `the digits ${digits} give ${n} members`);
  return { chosen, read };
}

/** A systematic sample, member by member. */
const systematic = (start, interval, n) => Array.from({ length: n }, (_, i) => start + i * interval);

/** Proportional shares, by counting each stratum's places with exact fractions (numerator and denominator). */
const share = (stratum, population, sampleSize) => ({ numerator: stratum * sampleSize, denominator: population });
const roundShare = ({ numerator, denominator }) => {
  const twice = 2 * numerator;
  assert.notEqual(twice % (2 * denominator), denominator, 'a share sits exactly on a half');
  return Math.floor(numerator / denominator) + (2 * (numerator % denominator) >= denominator ? 1 : 0);
};
const exactShare = (stratum, population, sampleSize) => {
  const { numerator, denominator } = share(stratum, population, sampleSize);
  assert.equal(numerator % denominator, 0, `${stratum}/${population} of ${sampleSize} is a whole number`);
  return numerator / denominator;
};
/**
 * The page's rule for a rounded total that is one out: change the value nearest to halfway among those rounded the
 * wrong way (rounded up when the total is too big, rounded down when it is too small). Counted with exact fractions.
 */
function fixedShares(strata, sampleSize) {
  const population = strata.reduce((a, b) => a + b, 0);
  const shares = strata.map((s) => share(s, population, sampleSize));
  const rounded = shares.map(roundShare);
  const total = rounded.reduce((a, b) => a + b, 0);
  if (total === sampleSize) return rounded;
  assert.equal(Math.abs(total - sampleSize), 1, 'the rounded total is one out');
  const tooBig = total > sampleSize;
  // Distance from halfway, as a fraction over 2 * population: |2 * remainder - population|.
  const candidates = shares.map((x, i) => ({ i, up: 2 * (x.numerator % x.denominator) >= x.denominator, distance: Math.abs(2 * (x.numerator % x.denominator) - x.denominator) }))
    .filter((c) => c.up === tooBig).sort((p, q) => p.distance - q.distance);
  assert.ok(candidates.length > 1 ? candidates[0].distance < candidates[1].distance : candidates.length === 1, 'one value is clearly nearest to halfway');
  rounded[candidates[0].i] += tooBig ? -1 : 1;
  return rounded;
}
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const simplest = (top, bottom) => `${top / gcd(top, bottom)}/${bottom / gcd(top, bottom)}`;

/** Rounds to `places` decimal places, and fails if the value is within 1e-6 of a rounding boundary. */
function roundedTo(value, places) {
  const scaled = value * 10 ** places;
  const distance = Math.abs(scaled - Math.floor(scaled) - 0.5);
  assert.ok(distance > 1e-6 * 10 ** places, `${value} is too close to a rounding boundary at ${places} decimal places`);
  return (Math.round(scaled) / 10 ** places).toFixed(places);
}

const covered = new Set();
const expectKey = (fragment, expected) => {
  const q = find(fragment);
  covered.add(q);
  assert.deepEqual(q.keys, [String(expected)], fragment);
  return q;
};
const expectWrong = (q, value, why) => assert.ok(q.wrongs.some((w) => w.value === String(value)), `${q.text.slice(0, 50)}: a message for ${value} (${why})`);
const expectHint = (q, ...numbers) => { for (const n of numbers) assert.ok(q.hints.includes(String(n)), `${q.text.slice(0, 50)}: the hints mention ${n}`); };

// ---------- the answers ----------

test('the warm-up and recap answers', () => {
  const forest = expectKey('trees from a forest of 2,400', (28 / 80) * 2400);
  expectWrong(forest, 28, 'the sample count'); expectWrong(forest, 2400 / 80, 'the scale factor alone');
  expectHint(forest, 0.35);
  const parcels = [4.2, 5.1, 3.8, 6.3, 4.6];
  const mean = tenthsTotal(parcels) / 10 / parcels.length;
  const parcelQ = expectKey('masses, in kilograms, of five parcels', mean);
  expectWrong(parcelQ, [...parcels].sort((a, b) => a - b)[2], 'the median'); expectWrong(parcelQ, tenthsTotal(parcels) / 10, 'the total');
  expectHint(parcelQ, tenthsTotal(parcels) / 10);
  const club = expectKey('club of 420 members', simplest(30, 420));
  expectWrong(club, '30/420', 'not simplified'); expectWrong(club, '1/30', 'over the sample size');
  const eighths = expectKey('{m:frac(3, 8)*1000}', 3 * (1000 / 8));
  expectWrong(eighths, 1000 / 8, 'one eighth');
  const division = expectKey('{m:1200/48}', 1200 / 48);
  expectWrong(division, 48 / 1200, 'the other way round');
});

test('lesson 1: totals from a sample mean, and the percentage sampled', () => {
  const boxes = expectKey('960 boxes in a delivery', (235 * 960) / 100);
  expectWrong(boxes, (235 * 40) / 100, 'the sample total');
  const households = expectKey("town's 1,800 households", (45 / 1800) * 100);
  expectWrong(households, 1800 / 45, 'the ratio'); expectWrong(households, 45 / 1800, 'the fraction');
});

test('lesson 2: simple random samples from random digits, and the chance of one member', () => {
  const sheep = readRandomDigits('84160 96127 09335', 2, 60, 4);
  const sheepQ = expectKey('60 sheep in a field', sheep.chosen[3]);
  expectWrong(sheepQ, 61, 'above 60'); expectWrong(sheepQ, sheep.chosen[2], 'the third'); expectWrong(sheepQ, '09', 'the repeat');
  assert.deepEqual(sheep.chosen, [16, 9, 27, 33]);
  const invoices = expectKey('15 is taken from 600 invoices', simplest(15, 600));
  expectWrong(invoices, '15/600', 'not simplified');
  const rooms = readRandomDigits('30719 82446 01572 91300 84213', 3, 250, 3);
  const roomsQ = expectKey('250 rooms in a hotel', rooms.read.length);
  expectWrong(roomsQ, 3, 'the rooms only'); expectWrong(roomsQ, 5, 'two rooms after five groups'); expectWrong(roomsQ, 6, 'still two rooms after six');
  assert.deepEqual(rooms.chosen, [198, 244, 8]);
  assert.equal(readRandomDigits('30719 82446 01572 91300 84213', 3, 250, 2).read.length, 3, 'two rooms after three groups');
  // The worked and faded examples.
  assert.deepEqual(readRandomDigits('57204 12630 41198 40926', 3, 480, 4), { chosen: [41, 263, 198, 409], read: [572, 41, 263, 41, 198, 409] });
  assert.deepEqual(readRandomDigits('39920 76385 41128', 2, 85, 3), { chosen: [39, 7, 63], read: [39, 92, 7, 63] });
});

test('lesson 3: systematic samples, listed member by member', () => {
  const packets = expectKey('2,160 seed packets', 2160 / 45);
  assert.ok(packets.wrongs.some((w) => Math.abs(Number(w.value) - 45 / 2160) < 0.001));
  const sixth = systematic(11, 25, 6);
  const sixthQ = expectKey('every 25th item', sixth[5]);
  expectWrong(sixthQ, 11 + 6 * 25, 'six steps'); expectWrong(sixthQ, 6 * 25, 'no start');
  const trees = expectKey('list of 650 trees', 650 / 25);
  expectWrong(trees, 25, 'the sample size');
  const bottles = systematic(23, 3600 / 90, 90);
  const bottlesQ = expectKey('3,600 bottles', bottles[89]);
  expectWrong(bottlesQ, 23 + 90 * 40, 'ninety steps'); expectWrong(bottlesQ, 23 + 89 * 90, 'the sample size as the interval');
  assert.ok(bottles[89] <= 3600 && bottles[89] + 40 > 3600);
  assert.notEqual(3600 / 90, 90, 'the interval differs from the sample size, so swapping them is caught');
  const names = expectKey('list of 1,030 names', Math.floor(1030 / 40));
  expectWrong(names, Math.ceil(1030 / 40), 'rounded up'); expectWrong(names, 1030 / 40, 'not a whole number');
  assert.ok(systematic(Math.ceil(1030 / 40), Math.ceil(1030 / 40), 40)[39] > 1030, 'rounding up can run off the end');
  assert.ok(systematic(25, 25, 40)[39] <= 1030, 'rounding down never runs off the end');
  // The non-whole interval in the lesson text.
  assert.equal(Math.floor(205 / 10), 20); assert.equal(systematic(20, 20, 10)[9], 200);
  // The worked and faded examples.
  assert.deepEqual(systematic(17, 1200 / 40, 40).slice(0, 4), [17, 47, 77, 107]);
  assert.equal(systematic(17, 30, 40)[39], 1187);
  assert.equal(945 / 35, 27);
  assert.equal(systematic(8, 27, 5)[4], 116);
});

test('lesson 4: stratified shares, counted with whole numbers', () => {
  const night = expectKey('900 on the day shift', exactShare(600, 1500, 45));
  expectWrong(night, exactShare(900, 1500, 45), 'the day shift');
  const zones = [412, 287, 151];
  const zoneTotal = zones.reduce((a, b) => a + b, 0);
  const zoneShares = zones.map((z) => roundShare(share(z, zoneTotal, 50)));
  assert.equal(zoneShares.reduce((a, b) => a + b, 0), 50, 'the rounded zone shares add up to 50');
  const zoneQ = expectKey('412, 287 and 151 trees', zoneShares[1]);
  expectWrong(zoneQ, Math.floor((287 * 50) / zoneTotal), 'cut off');
  expectHint(zoneQ, zoneTotal);
  assert.match(zoneQ.solution, new RegExp(`${zoneShares[0]} and ${zoneShares[2]}`));
  const balcony = expectKey('1,248 seats', exactShare(208, 1248, 36));
  expectWrong(balcony, 36 / 3, 'equal split'); expectWrong(balcony, exactShare(624, 1248, 36), 'the stalls');
  const strata = [245, 168, 87];
  const strataShares = strata.map((s) => roundShare(share(s, 500, 30)));
  assert.equal(strataShares.reduce((a, b) => a + b, 0), 30);
  const strataQ = expectKey('sizes 245, 168 and 87', strataShares[0]);
  expectWrong(strataQ, Math.floor((245 * 30) / 500), 'cut off');
  const fixQ = expectKey('sizes 100, 125 and 75', fixedShares([100, 125, 75], 25)[1]);
  expectWrong(fixQ, roundShare(share(125, 300, 25)), 'before the fix');
  assert.equal([100, 125, 75].map((x) => roundShare(share(x, 300, 25))).reduce((a, b) => a + b, 0), 24, 'the rounded total is 24, as printed');
  // The worked and faded examples.
  assert.deepEqual([100, 110, 50].map((x) => roundShare(share(x, 260, 30))), [12, 13, 6]);
  assert.deepEqual(fixedShares([100, 110, 50], 30), [11, 13, 6]);
  assert.equal(roundedTo((100 * 30) / 260, 2), '11.54'); assert.equal(roundedTo((110 * 30) / 260, 2), '12.69'); assert.equal(roundedTo((50 * 30) / 260, 2), '5.77');
  assert.deepEqual([432, 336, 192].map((s) => exactShare(s, 960, 40)), [18, 14, 8]);
  const college = [517, 389, 224].map((s) => roundShare(share(s, 1130, 60)));
  assert.deepEqual(college, [27, 21, 12]);
  assert.equal(roundedTo((517 * 60) / 1130, 2), '27.45');
  assert.equal(roundedTo((389 * 60) / 1130, 2), '20.65');
  assert.equal(roundedTo((224 * 60) / 1130, 2), '11.89');
  assert.deepEqual([330, 150, 120].map((s) => exactShare(s, 600, 20)), [11, 5, 4]);
});

test('lessons 5 and 6: quotas and cluster samples', () => {
  const women = expectKey('48% women and 52% men', (48 * 75) / 100);
  expectWrong(women, (52 * 75) / 100, 'the men');
  const museum = expectKey('visitors to a museum', ((100 - 18 - 52) * 50) / 100);
  expectWrong(museum, (18 * 50) / 100, 'under 16'); expectWrong(museum, (52 * 50) / 100, '16 to 59');
  const eggs = expectKey('trays of 30', 8 * 30);
  expectWrong(eggs, 8 + 30, 'added');
  const tray = expectKey('one particular tray is chosen', simplest(8, 400));
  expectWrong(tray, '8/400', 'not simplified');
  // The worked and faded examples.
  assert.deepEqual([35, 40, 25].map((p) => (p * 80) / 100), [28, 32, 20]);
  assert.deepEqual([45, 30, 25].map((p) => (p * 140) / 100), [63, 42, 35]);
  assert.equal(6 * 25, 150);
  assert.equal(5 * 8, 40);
  assert.equal(simplest(5, 120), '1/24');
});

test('lesson 8 and the exam: every value from the data set is read again from the CSV', () => {
  // The Tiree table on the page is the CSV's January rainfall, row for row.
  const tiree = column('Tiree', 1, 'rain_mm');
  const table = [.../<table class="data-table" id="tiree-january">([\s\S]*?)<\/table>/.exec(SOURCE)[1].matchAll(/<tr><td>(\d+)<\/td><td>(\d+)<\/td><td>([\d.]+)<\/td><\/tr>/g)]
    .map((m) => ({ number: Number(m[1]), year: Number(m[2]), value: Number(m[3]) }));
  assert.deepEqual(table, tiree.map((t, i) => ({ number: i + 1, year: t.year, value: t.value })));
  const tireeSample = readRandomDigits('70315 88624 09217 46530', 2, 30, 4);
  const tireeValues = tireeSample.chosen.map((number) => tiree[number - 1].value);
  const tireeTotal = tenthsTotal(tireeValues);
  const tireeQ = expectKey('simple random sample of 4 Januaries', roundedTo(tireeTotal / 10 / 4, 1));
  expectWrong(tireeQ, (tireeTotal / 10).toFixed(1), 'the total');
  expectHint(tireeQ, ...tireeSample.chosen.map((n) => String(n).padStart(2, '0')));
  assert.match(tireeQ.solution, new RegExp(String(tireeTotal / 10)));
  // Every 15th Oxford row from row 2: the months, counted row by row.
  const months = new Set(systematic(2, 15, 360 / 15).map((row) => ((row - 1) % 12) + 1));
  const monthsQ = expectKey('every 15th row, starting at row 2', months.size);
  expectWrong(monthsQ, 360 / 15, 'the sample size');
  assert.deepEqual(systematic(10, 24, 15).map((row) => ((row - 1) % 12) + 1), Array(15).fill(10), 'every 24th row from row 10 is an October');
  assert.ok(systematic(10, 24, 15)[14] <= 360);
  // Lerwick January air frost, every 5th year from 1993.
  const frostYears = [1993, 1998, 2003, 2008, 2013, 2018];
  const frost = frostYears.map((year) => valueIn('Lerwick', year, 1, 'airfrost_days'));
  const frostQ = find('days of air frost in those Januaries');
  assert.ok(frostQ.text.includes(frost.join(', ').replace(/, (\d+)$/, ' and $1')), 'the printed values are the data set values');
  covered.add(frostQ);
  const frostTotal = frost.reduce((a, b) => a + b, 0);
  assert.deepEqual(frostQ.keys, [roundedTo(frostTotal / frost.length, 2)]);
  expectWrong(frostQ, frostTotal, 'the total'); expectHint(frostQ, frostTotal);
  // Lerwick June sunshine (exam question).
  const sunYears = [2018, 2003, 2011, 2015, 1994];
  const sun = sunYears.map((year) => valueIn('Lerwick', year, 6, 'sun_hours'));
  const sunQ = find('5 Junes at Lerwick');
  assert.ok(sunQ.text.includes(sun.map((v) => v.toFixed(1)).join(', ').replace(/, ([\d.]+)$/, ' and $1')), 'the printed sunshine values are the data set values');
  covered.add(sunQ);
  const sunTotal = tenthsTotal(sun);
  assert.deepEqual(sunQ.keys, [roundedTo(sunTotal / 10 / 5, 1)]);
  expectWrong(sunQ, (sunTotal / 10).toFixed(1), 'the total');
  assert.ok(sunQ.markscheme[0].includes((sunTotal / 10).toFixed(1)) && sunQ.markscheme[1].includes(sunQ.keys[0]));
  assert.ok(readRandomDigits('95281 37046 61902 19773 25048', 2, 30, 5).chosen.map((n) => 1990 + n).every((year, i) => year === sunYears[i]), 'the sample is a simple random sample from random digits');
});

test('the worked and faded examples that use the data set match the CSV', () => {
  const julys = column('Oxford', 7, 'tmax_degC');
  const sampleFrom = (startYear) => julys.filter((j) => (j.year - startYear) % 6 === 0 && j.year >= startYear).map((j) => j.value);
  const a = sampleFrom(1991);
  const b = sampleFrom(1994);
  assert.deepEqual(a, [22.2, 22.8, 23.7, 22.4, 22.6]);
  assert.deepEqual(b, [24.8, 20.8, 27.1, 20.5, 27.4]);
  assert.equal(tenthsTotal(a), 1137); assert.equal(tenthsTotal(b), 1206);
  assert.equal((tenthsTotal(a) / 50).toFixed(2), '22.74'); assert.equal((tenthsTotal(b) / 50).toFixed(2), '24.12');
  assert.equal((tenthsTotal(julys.map((j) => j.value)) / 300).toFixed(2), '23.05');
  assert.ok(SOURCE.includes('22.2, 22.8, 23.7, 22.4, 22.6') && SOURCE.includes('24.8, 20.8, 27.1, 20.5, 27.4'));
  const oxford = ROWS.filter((r) => r.station === 'Oxford').map((r) => Number(r.tmax_degC));
  assert.equal(oxford.length, 360);
  assert.equal(roundedTo(tenthsTotal(oxford) / 10 / 360, 2), '14.99');
  assert.equal(roundedTo(tenthsTotal(column('Oxford', 1, 'tmax_degC').map((j) => j.value)) / 300, 2), '7.99');
  const august = [1991, 1996, 2001, 2006, 2011, 2016].map((year) => valueIn('Oxford', year, 8, 'rain_mm'));
  assert.deepEqual(august, [11.6, 53.1, 92, 58.7, 65.6, 41.2]);
  assert.equal(tenthsTotal(august), 3222);
  assert.equal(tenthsTotal(august) / 6 / 10, 53.7);
});

test('the Flip it, mixed review and exam answers', () => {
  const flip1 = expectKey('15 pupils from Year 7', (270 * 40) / 15);
  expectWrong(flip1, (270 * 15) / 40, 'the fraction upside down');
  assert.equal(exactShare(270, (270 * 40) / 15, 40), 15);
  const flip2 = expectKey('firm with 952 staff', (952 * 21) / 56);
  expectWrong(flip2, roundedTo((952 * 56) / 21, 2), 'the fraction upside down'); expectWrong(flip2, Math.round((952 * 56) / 21), 'the fraction upside down, rounded');
  assert.equal(exactShare(357, 952, 56), 21);
  const interval = (141 - 61) / (7 - 3);
  const startQ = expectKey('the 3rd member chosen is number 61', 61 - 2 * interval);
  assert.deepEqual(systematic(61 - 2 * interval, interval, 7).filter((_, i) => i === 2 || i === 6), [61, 141]);
  expectWrong(startQ, interval, 'the interval'); expectWrong(startQ, 61 - interval, 'the 2nd member');
  const flip4 = expectKey('numbers 38 and 65', (65 - 38) * 32);
  expectWrong(flip4, 65 - 38, 'the interval');
  assert.equal((320 * 45) / 12, 1200);
  assert.equal((50 - 14) * 25, 900);
  const mixed1 = expectKey('list of 1,620 trees', 1620 / 36);
  assert.ok(mixed1.wrongs.some((w) => Math.abs(Number(w.value) - 36 / 1620) < 0.001));
  const garage = expectKey('1,050 cars', exactShare(525, 1050, 40));
  expectWrong(garage, Math.floor(40 / 3), 'equal split'); expectWrong(garage, exactShare(315, 1050, 40), 'petrol');
  assert.equal(exactShare(210, 1050, 40), 8);
  const sacks = expectKey('1,240 sacks', (246 * 1240) / 10);
  expectWrong(sacks, (246 * 50) / 10, 'the sample total');
  const under25 = expectKey('15% aged under 25', (15 * 120) / 100);
  expectWrong(under25, (85 * 120) / 100, 'the rest');
  const parcels = expectKey('24 is taken from 840 parcels', simplest(24, 840));
  expectWrong(parcels, '24/840', 'not simplified');
  const perennials = expectKey('2,400 plants', exactShare(840, 2400, 60));
  expectWrong(perennials, 60 / 3, 'equal split'); expectWrong(perennials, exactShare(1080, 2400, 60), 'shrubs');
  assert.equal(exactShare(480, 2400, 60), 12);
  const tools = systematic(12, 1575 / 45, 45);
  const library = expectKey('1,575 tools', tools[9]);
  expectWrong(library, 12 + 10 * (1575 / 45), 'ten intervals'); expectWrong(library, 1575 / 45, 'the interval');
  assert.ok(tools[44] <= 1575);
  assert.ok(library.markscheme[0].includes(String(1575 / 45)) && library.markscheme[1].includes(String(tools[9])) && perennials.markscheme[1].includes('21'));
  const rainfall = expectKey('8 rainfall totals', 24 / 8);
  expectWrong(rainfall, 24, 'the change in the total');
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

test('every decimal key is written to exactly the accuracy its question states, and no key ends in a 0 after the point', () => {
  for (const q of typed) {
    for (const key of q.keys.filter((k) => /^\d+\.\d+$/.test(k))) {
      const places = key.split('.')[1].length;
      const stated = /to (\d) decimal places?/.exec(q.text);
      const exact = /The answer is exact/.test(q.text);
      assert.ok(stated || exact, `${q.text.slice(0, 50)}: the question states its accuracy`);
      if (stated) assert.equal(Number(stated[1]), places, `${q.text.slice(0, 50)}: ${key} has ${places} places`);
      assert.ok(!key.endsWith('0'), `${key} ends in 0`);
    }
  }
});

test('every typed question states its accuracy: decimal places, exactly, or a whole number', () => {
  for (const q of typed) {
    const key = q.keys[0];
    if (/^\d+\.\d+$/.test(key)) continue; // checked above
    if (key.includes('/')) {
      assert.match(q.text, /Give your answer exactly, as a fraction in its simplest form\./, q.text.slice(0, 50));
      assert.equal(q.mode, 'exact', `${q.text.slice(0, 50)}: simplest form is marked exactly`);
      assert.ok(q.wrongs.some((w) => w.value.includes('/') && w.value !== key), `${q.text.slice(0, 50)}: a not-simplest wrong answer`);
    } else {
      assert.match(q.text, /Give your answer (exactly|as a whole number)\./, q.text.slice(0, 50));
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
  assert.deepEqual(blanks, [
    String((397 * 2250) / 10), String(2250 / 30),
    '92', '63', '4',
    String(945 / 35), String(systematic(8, 27, 5)[4]),
    ...[330, 150, 120].map((s) => String(exactShare(s, 600, 20))),
    ...[45, 30, 25].map((p) => String((p * 140) / 100)),
    String(5 * 8), simplest(5, 120),
    (tenthsTotal([11.6, 53.1, 92, 58.7, 65.6, 41.2]) / 10).toFixed(1), String(tenthsTotal([11.6, 53.1, 92, 58.7, 65.6, 41.2]) / 60),
  ]);
});

// ---------- the grids of numbered units ----------

const ringed = (svg) => [...svg.matchAll(/data-unit="(\d+)" data-chosen="true"/g)].map((found) => Number(found[1]));
const unitsIn = (svg) => [...svg.matchAll(/data-unit="(\d+)"/g)].length;
const groupsOf = (svg) => [...svg.matchAll(/data-group="([^"]+)" data-group-kind="(\w+)" data-from="(\d+)" data-to="(\d+)"/g)].map((found) => ({ label: found[1], kind: found[2], from: Number(found[3]), to: Number(found[4]) }));
const membersOf = ({ from, to }, columns) => Array.from({ length: to }, (_, i) => i + 1).filter((unit) => {
  const [column, row] = [(unit - 1) % columns, Math.floor((unit - 1) / columns)];
  return column >= (from - 1) % columns && column <= (to - 1) % columns && row >= Math.floor((from - 1) / columns);
});
const onThePageOnce = (id) => assert.equal(SOURCE.split(`{fig:${id}}`).length - 1, 1, `${id} is on the page once`);

test('the systematic grids ring every 10th of 40 from their start, and the page names the same members', () => {
  for (const start of [3, 7]) {
    const id = `sampling-systematic-start-${start}`;
    const svg = FIGURES[id]();
    const expected = [...Array(40).keys()].map((i) => i + 1).filter((unit) => unit % (40 / 4) === start);
    assert.equal(unitsIn(svg), 40);
    assert.deepEqual(ringed(svg), expected);
    onThePageOnce(id);
  }
  assert.ok(SOURCE.includes('A start of 3 gives members 3, 13, 23 and 33.'));
});

test('the stratified grid samples each stratum in proportion to its size', () => {
  const svg = FIGURES['sampling-stratified-grid']();
  const chosen = ringed(svg);
  const strata = groupsOf(svg);
  assert.deepEqual(strata.map((s) => [s.kind, membersOf(s, 4).length]), [['stratum', 12], ['stratum', 8]]);
  for (const stratum of strata) {
    const inside = chosen.filter((unit) => membersOf(stratum, 4).includes(unit)).length;
    assert.equal(inside, (membersOf(stratum, 4).length / unitsIn(svg)) * chosen.length, stratum.label);
  }
  onThePageOnce('sampling-stratified-grid');
});

test('the cluster grids choose 2 of 8 clusters of 6: all their members in one stage, 2 of each in two', () => {
  for (const [id, perCluster] of [['sampling-cluster-one-stage', 6], ['sampling-cluster-two-stage', 2]]) {
    const svg = FIGURES[id]();
    const clusters = groupsOf(svg);
    const chosen = ringed(svg);
    assert.equal(unitsIn(svg), 48);
    assert.equal(clusters.length, 8);
    for (const cluster of clusters) assert.equal(membersOf(cluster, 12).length, 6, cluster.label);
    assert.deepEqual(clusters.map((c) => chosen.filter((unit) => membersOf(c, 12).includes(unit)).length), [0, perCluster, 0, 0, 0, 0, perCluster, 0], id);
    assert.equal(chosen.length, 2 * perCluster);
    const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
    for (const unit of chosen) assert.match(desc, new RegExp(`\\b${unit}\\b`), `${id}: the description names ${unit}`);
    onThePageOnce(id);
  }
});

test('the random grid rings seven of 70 members, unevenly, as its caption says', () => {
  const svg = FIGURES['sampling-random-grid']();
  const chosen = ringed(svg);
  assert.equal(unitsIn(svg), 70);
  assert.equal(chosen.length, 7);
  const perRow = Array.from({ length: 7 }, (_, row) => chosen.filter((unit) => Math.floor((unit - 1) / 10) === row).length);
  assert.deepEqual([...perRow].sort(), [0, 1, 1, 1, 1, 1, 2]);
  onThePageOnce('sampling-random-grid');
});

test('the July values figure marks the two samples whose means the page works out', () => {
  const svg = FIGURES['sampling-july-values']();
  const marks = [...svg.matchAll(/data-sample="(\w+)" data-year="(\d+)" data-value="([\d.]+)"/g)].map((m) => ({ sample: m[1], year: Number(m[2]), value: Number(m[3]) }));
  assert.equal(marks.length, 30);
  const valuesOf = (sample) => marks.filter((mark) => mark.sample === sample).map((mark) => mark.value);
  assert.deepEqual(valuesOf('A'), [22.2, 22.8, 23.7, 22.4, 22.6]);
  assert.deepEqual(valuesOf('B'), [24.8, 20.8, 27.1, 20.5, 27.4]);
  assert.match(svg, /data-mean="23.05"/);
  onThePageOnce('sampling-july-values');
});
