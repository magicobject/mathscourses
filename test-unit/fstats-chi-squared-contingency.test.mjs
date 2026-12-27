// The Chi-squared tests for association topic page (src/pages/courses/further-statistics/chi-squared-contingency.html):
// every answer key, wrong-answer value, faded blank, expected frequency, contribution, X squared and critical value is
// recomputed here from the counts in the question, by formula (not read back from the page). The critical values are
// checked against the generated table (scripts/fstats-distributions.mjs, which test-unit/fstats-distributions.test.mjs
// checks against printed tables), and every decision against the 2% rule of plan section 7.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chiSquaredUpper, chiSquaredCdf } from '../scripts/fstats-distributions.mjs';
import { FIGURES } from '../src/book/fstats/figures/chi-squared-contingency.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/chi-squared-contingency.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/chi-squared-contingency.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, textDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'chi-squared-contingency.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
const rowTotals = (table) => table.map(sum);
const columnTotals = (table) => table[0].map((_, j) => sum(table.map((row) => row[j])));
/** Expected frequencies: row total times column total over grand total (optionally rounded, as a student might). */
const expectedOf = (table, roundTo = null) => {
  const [rows, columns, grand] = [rowTotals(table), columnTotals(table), sum(rowTotals(table))];
  return table.map((row, i) => row.map((_, j) => {
    const e = (rows[i] * columns[j]) / grand;
    return roundTo === null ? e : Number(e.toFixed(roundTo));
  }));
};
const contributionsOf = (table, { yates = false, divideByObserved = false, expected = expectedOf(table) } = {}) => table.map((row, i) => row.map((o, j) => {
  const gap = yates ? Math.abs(o - expected[i][j]) - 0.5 : o - expected[i][j];
  return gap ** 2 / (divideByObserved ? o : expected[i][j]);
}));
const chiSquared = (table, options) => sum(contributionsOf(table, options).flat());
const degreesOfFreedom = (table) => (table.length - 1) * (table[0].length - 1);
/** The value printed in the course's table of the chi-squared distribution (4 significant figures). */
const tableText = (p, nu) => chiSquaredUpper(p, nu).toPrecision(4);
const tableValue = (p, nu) => Number(tableText(p, nu));
const sf = (value, figures = 3) => String(Number(value.toPrecision(figures)));
const dp = (value, places) => value.toFixed(places);
const exact = (value) => String(Number(value.toFixed(9)));
/** True when a value is within 1e-6 (relative to its last digit) of a rounding boundary at that many figures. */
const nearBoundary = (value, figures) => {
  const scale = 10 ** (figures - 1 - Math.floor(Math.log10(Math.abs(value))));
  const scaled = Math.abs(value) * scale;
  return Math.abs((scaled - Math.floor(scaled)) - 0.5) < 1e-6;
};

// ---- the data sets on the page ----------------------------------------------------------------------------------
const TRAVEL = [[46, 48, 26], [44, 22, 14]];
const PETS = [[33, 57], [12, 48]];
const LUNCH = [[7, 22, 12], [23, 24, 33]];
const FRUIT = [[18, 28, 14], [22, 12, 26]];
const GRADES = [[22, 15, 13], [18, 26, 16], [10, 19, 31]];
const BOOKS = [[18, 22, 25, 15], [12, 18, 15, 15]];
const DRINKS = [[24, 31, 20], [36, 19, 20]];
const SPORT = [[20, 15, 9, 2], [16, 18, 12, 3], [9, 21, 19, 6]];
const SPORT_COMBINED = SPORT.map((row) => [row[0], row[1], row[2] + row[3]]);
const CARS = [[14, 30, 22, 4], [16, 20, 8, 6]];
const FLASHCARDS = [[34, 16], [21, 29]];
const TRAINS = [[45, 15], [30, 30]];
const ICE_CREAM = [[21, 9], [14, 26]];
const EXERCISE = [[30, 12, 18], [15, 28, 22]];
const ARTS = [[15, 27, 18], [33, 22, 25]];
const NEWS = [[28, 17, 15], [20, 24, 26], [12, 29, 29]];
const LIBRARY = [[24, 30, 18, 8], [36, 20, 7, 2]];
const LIBRARY_COMBINED = LIBRARY.map((row) => [row[0], row[1], row[2] + row[3]]);
const PAST_PAPERS = [[38, 22], [17, 33]];
const DOGS = [[11, 38, 31], [39, 52, 29]];

// ---- the questions --------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, ''),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

/** keys and wrongs are written exactly as the page must print them; figures: the significant figures asked for (to
 * check the key is not on a rounding boundary), null for an exact value. table: a contingency table whose X squared is
 * the key, so the rounded-expected-frequency route is checked too. */
const CASES = [
  // warm-up and recap
  { q: 'P(A)=0.6 and P(B)=0.35', keys: [exact(0.6 * 0.35)], wrongs: [exact(0.6 + 0.35)] },
  { q: 'Of 120 students, 45 study French', keys: [exact(45 / 120)], wrongs: [exact(75 / 120)] },
  { q: 'P(A)=0.3 and P(A intersect B)=0.12', keys: [exact(0.12 / 0.3)], wrongs: [exact(0.12 * 0.3)] },
  // lesson 1
  { q: 'holds the answers of 240 people', keys: [exact((75 * 48) / 240)], wrongs: [exact(240 / 8)] },
  { q: 'how 130 shoppers paid', keys: [dp((52 * 37) / 130, 1)], wrongs: [dp(130 / 9, 1)], places: 1 },
  { q: '0.4 of them live in a town', keys: [exact(200 * 0.4 * 0.35)], wrongs: [exact(200 * (0.4 + 0.35))] },
  // lesson 2
  { q: 'observed frequency 30 and expected frequency 24. Find', keys: [exact(36 / 24)], wrongs: [exact(36 / 30), exact(6 / 24)] },
  { q: 'observed frequency 8 and expected frequency 12.5', keys: [exact(4.5 ** 2 / 12.5)], wrongs: [...roundedWrongForms(4.5 ** 2 / 8), exact(-4.5 / 12.5), exact(4.5 / 12.5)] },
  { q: '120 children choose a favourite fruit', keys: [sf(chiSquared(FRUIT))], wrongs: [sf(chiSquared(FRUIT, { divideByObserved: true })), '0'], figures: 3, table: FRUIT },
  // lesson 3
  { q: '4 rows and 5 columns', keys: ['12'], wrongs: ['20', '19'] },
  { q: '2 rows and 6 columns', keys: ['5'], wrongs: ['12', '11'] },
  // lesson 4
  { q: '150 workers choose a drink', keys: [sf(chiSquared(DRINKS))], wrongs: [sf(chiSquared(DRINKS, { divideByObserved: true })), sf(chiSquared(DRINKS, { expected: DRINKS.map((row) => row.map(() => 25)) }))], figures: 3, table: DRINKS },
  // lesson 5
  { q: 'In a 3 by 5 table of 90 people', keys: [exact((18 * 20) / 90)], wrongs: [exact(90 / 15)] },
  { q: 'A 5 by 4 table has two of its rows combined', keys: [String((4 - 1) * (4 - 1))], wrongs: [String((5 - 1) * (4 - 1)), String(4 * 4)] },
  // lesson 6
  { q: 'observed frequency 30 and expected frequency 24.5', keys: [sf(5 ** 2 / 24.5)], wrongs: [sf(5.5 ** 2 / 24.5), sf((5.5 ** 2 - 0.5) / 24.5)], figures: 3 },
  { q: 'bought an ice cream', keys: [sf(chiSquared(ICE_CREAM, { yates: true }))], wrongs: [sf(chiSquared(ICE_CREAM))], figures: 3, table: ICE_CREAM, yates: true },
  // lesson 7
  { q: 'observed frequency 31 and expected frequency 22', keys: [sf(81 / 22)], wrongs: [sf(81 / 31)], figures: 3 },
  // flip it
  { q: 'Its expected frequency is 12.6', keys: [exact((12.6 * 150) / 42 - 31)], wrongs: [exact((12.6 * 150) / 42)] },
  { q: 'with 3 rows has 10 degrees of freedom', keys: [exact(10 / 2 + 1)], wrongs: [exact(10 / 2)] },
  // mixed review
  { q: 'In a 3 by 4 table of 180 people', keys: [dp((64 * 35) / 180, 2)], wrongs: [exact(180 / 12)], places: 2 },
  { q: 'An arts centre sorts 140 visitors', keys: [sf(chiSquared(ARTS))], wrongs: [sf(chiSquared(ARTS, { divideByObserved: true }))], figures: 3, table: ARTS },
  { q: 'A 5 by 3 table has two of its rows combined', keys: [String((4 - 1) * (3 - 1))], wrongs: [String((5 - 1) * (3 - 1))] },
  // exam style
  { q: 'Find the value of the chi-squared statistic for a test of association', keys: [sf(chiSquared(NEWS))], wrongs: [sf(chiSquared(NEWS, { divideByObserved: true }))], figures: 3, table: NEWS },
  { q: 'Combine the last two columns', keys: [sf(chiSquared(LIBRARY_COMBINED))], wrongs: [sf(chiSquared(LIBRARY)), sf(chiSquared(LIBRARY_COMBINED, { divideByObserved: true }))], figures: 3, table: LIBRARY_COMBINED },
  { q: 'chi-squared statistic with Yates&rsquo; correction', keys: [sf(chiSquared(PAST_PAPERS, { yates: true }))], wrongs: [sf(chiSquared(PAST_PAPERS))], figures: 3, table: PAST_PAPERS, yates: true },
  { q: 'owns a dog and lives in a city, as an exact decimal', keys: [exact((80 / 200) * (50 / 200))], wrongs: [exact(11 / 200), exact(80 / 200 + 50 / 200)] },
  { q: 'Hence find the contribution', keys: [sf(contributionsOf(DOGS)[0][0])], wrongs: [sf(contributionsOf(DOGS, { divideByObserved: true })[0][0])], figures: 3 },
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
    if (testCase.figures) assert.ok(!nearBoundary(Number(testCase.keys[0]), testCase.figures), `${testCase.keys[0]} is near a rounding boundary`);
    if (testCase.places) assert.ok(!nearBoundary(Number(testCase.keys[0]), testCase.places + 1 + Math.floor(Math.log10(Number(testCase.keys[0])))), 'near a rounding boundary');
    if (testCase.table) {
      // A student who rounds the expected frequencies to 2 decimal places gets the same 3 significant figures.
      const rounded = chiSquared(testCase.table, { yates: testCase.yates, expected: expectedOf(testCase.table, 2) });
      assert.equal(sf(rounded), testCase.keys[0], 'the rounded-expected-frequency route agrees');
      assert.ok(Math.min(...expectedOf(testCase.table).flat()) >= 5, 'every expected frequency is at least 5');
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, [
    [exact(expectedOf(PETS)[1][0]), exact(expectedOf(PETS)[1][1])],
    [sf(contributionsOf(LUNCH)[0][1]), sf(chiSquared(LUNCH))],
    [String(degreesOfFreedom([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]))],
    [String(degreesOfFreedom(BOOKS)), sf(chiSquared(BOOKS))],
    [dp(expectedOf(CARS)[1][3], 2), String(degreesOfFreedom(CARS.map((row) => [row[0], row[1], row[2] + row[3]])))],
    [exact(Math.abs(TRAINS[0][0] - expectedOf(TRAINS)[0][0]) - 0.5), sf(chiSquared(TRAINS, { yates: true }))],
    [sf(contributionsOf(EXERCISE)[0][0])],
    [exact(6 / 3), exact(6 / 3 + 1)],
  ]);
  // the lunch blanks come out the same from the expected frequencies printed to 2 decimal places
  assert.equal(sf(contributionsOf(LUNCH, { expected: expectedOf(LUNCH, 2) })[0][1]), sf(contributionsOf(LUNCH)[0][1]));
  assert.equal(sf(chiSquared(LUNCH, { expected: expectedOf(LUNCH, 2) })), sf(chiSquared(LUNCH)));
  assert.ok(!nearBoundary(contributionsOf(LUNCH)[0][1], 3) && !nearBoundary(chiSquared(LUNCH), 3));
  assert.ok(expectedOf(CARS)[1][3] < 5 && Math.min(...expectedOf(CARS)[0]) >= 5, 'only the village 3-or-more cell is below 5');
  assert.equal(contributionsOf(EXERCISE)[0][0], Math.max(...contributionsOf(EXERCISE).flat()), 'the blank is the biggest contribution');
});

// ---- the numbers in the teaching text, solutions and mark schemes ------------------------------------------------
const six = (value) => dp(value, 6);
const two = (value) => dp(value, 2);
const three = (value) => dp(value, 3);
const four = (value) => dp(value, 4);

test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const travelExpected = expectedOf(TRAVEL);
  const travelContributions = contributionsOf(TRAVEL);
  const grades = contributionsOf(GRADES);
  const gradesExpected = expectedOf(GRADES);
  const sport = expectedOf(SPORT);
  const sportCombined = expectedOf(SPORT_COMBINED);
  const exercise = contributionsOf(EXERCISE);
  const news = contributionsOf(NEWS);
  const newsExpected = expectedOf(NEWS);
  const library = expectedOf(LIBRARY_COMBINED);
  const arts = expectedOf(ARTS);
  const books = contributionsOf(BOOKS);
  const lunch = contributionsOf(LUNCH);
  const printed = [
    // lesson 1
    `{m:frac(120*90, 200)=${exact(travelExpected[0][0])}}`, `{m:frac(120*70, 200)=${exact(travelExpected[0][1])}}`, `{m:120-54-42=${exact(travelExpected[0][2])}}`,
    `{m:90-54=${exact(travelExpected[1][0])}}, {m:70-42=${exact(travelExpected[1][1])}}, {m:40-24=${exact(travelExpected[1][2])}}`,
    `<td>${travelExpected[0].join('</td><td>')}</td>`, `<td>${travelExpected[1].join('</td><td>')}</td>`,
    `{m:frac(90*45, 150)=${exact(expectedOf(PETS)[0][0])}}`, `{m:frac(60*45, 150)=18}, and {m:60-18=42}`,
    // lesson 2
    `{m:frac((46-54)^2, 54)=frac(64, 54)=${six(travelContributions[0][0])}}`, `{m:frac((48-42)^2, 42)=${six(travelContributions[0][1])}}`, `{m:frac((26-24)^2, 24)=${six(travelContributions[0][2])}}`,
    `{m:frac((44-36)^2, 36)=${six(travelContributions[1][0])}}`, `{m:frac((22-28)^2, 28)=${six(travelContributions[1][1])}}`, `{m:frac((14-16)^2, 16)=${exact(travelContributions[1][2])}}`,
    `{m:X^2=${six(chiSquared(TRAVEL))}}, which is ${sf(chiSquared(TRAVEL))}`,
    `${sum(rowTotals(LUNCH))} students choose a lunch. Year 8 (${rowTotals(LUNCH)[0]} students)`,
    `expected frequencies are ${expectedOf(LUNCH)[0].map(two).join(', ')} for Year 8 and ${expectedOf(LUNCH)[1].map(two).join(', ')} for Year 9`,
    `{m:frac((22-${two(expectedOf(LUNCH)[0][1])})^2, ${two(expectedOf(LUNCH)[0][1])})=}`,
    `The other five contributions are ${[lunch[0][0], lunch[0][2], lunch[1][0], lunch[1][1]].map(two).join(', ')} and ${two(lunch[1][2])}`,
    `{m:frac(6.41^2, 15.59)=${four(6.41 ** 2 / 15.59)}}, which is ${sf(lunch[0][1])}, and {m:X^2=${sf(lunch[0][1])}+${[lunch[0][0], lunch[0][2], lunch[1][0], lunch[1][1], lunch[1][2]].map(two).join('+')}=${sf(chiSquared(LUNCH))}}`,
    `{m:frac((30-24)^2, 24)=frac(36, 24)=1.5}`, `{m:frac((8-12.5)^2, 12.5)=frac(20.25, 12.5)=1.62}`,
    `every {m:E=frac(60*40, 120)=${exact(expectedOf(FRUIT)[0][0])}}. The contributions are ${contributionsOf(FRUIT)[0].map(exact).join(', ').replace(/, ([^,]*)$/, ' and $1')} in each row, so {m:X^2=2*(0.2+3.2+1.8)=${exact(chiSquared(FRUIT))}}`,
    // lesson 3
    `{m:nu=(2-1)(3-1)=${degreesOfFreedom(TRAVEL)}}`, `the 5% column give ${tableText(0.05, 2)}`, `${sf(chiSquared(TRAVEL))} is less than ${tableText(0.05, 2)}`,
    `the 5% critical value is ${tableText(0.05, 6)}.</p>`,
    // lesson 4
    `Lectures: {m:frac(50*50, 170)=${two(gradesExpected[0][0])}}, ${two(gradesExpected[0][1])}, ${two(gradesExpected[0][2])}. Online and mixed: ${two(gradesExpected[1][0])}, ${two(gradesExpected[1][1])}, ${two(gradesExpected[1][2])} each`,
    `The nine contributions are ${grades[0].map(three).join(', ')} (lectures), ${grades[1].map(three).join(', ')} (online) and ${grades[2].map(three).join(', ')} (mixed), so {m:X^2=${three(chiSquared(GRADES))}}, which is ${sf(chiSquared(GRADES))}`,
    `{m:nu=(3-1)(3-1)=4}. The 5% critical value is ${tableText(0.05, 4)}`, `${sf(chiSquared(GRADES))} is bigger than ${tableText(0.05, 4)}`,
    `the eight contributions to {m:X^2} are ${books[0].map(four).join(', ')} (fiction) and ${books[1].map(four).join(', ')} (non-fiction)`,
    `so the 5% critical value is ${tableText(0.05, 3)}`, `{m:X^2=${exact(chiSquared(BOOKS))}}, which is ${sf(chiSquared(BOOKS))}. That is less than ${tableText(0.05, 3)}`,
    `with 4 degrees of freedom the critical value is ${tableText(0.05, 4)}`, `with 10 degrees of freedom the critical value is ${tableText(0.05, 10)}`,
    `{m:nu=2} and the 5% critical value is ${tableText(0.05, 2)}`,
    `the expected frequencies are ${expectedOf(DRINKS)[0].join(', ')} in each row. The contributions are ${contributionsOf(DRINKS)[0].map(exact).join(', ')} in each row, so {m:X^2=${sf(chiSquared(DRINKS))}}`,
    // lesson 5
    `{m:frac(46*11, 150)=${two(sport[0][3])}}`, `expected frequencies ${two(sport[0][3])}, ${two(sport[1][3])} and ${two(sport[2][3])}, all below 5`,
    `observed ${SPORT_COMBINED.map((row) => row[2]).join(', ').replace(/, (\d+)$/, ' and $1')}, column total ${columnTotals(SPORT_COMBINED)[2]}`,
    `The new expected frequencies are ${sportCombined[0].map(exact).join(', ')} (Year 9), ${sportCombined[1].map(exact).join(', ')} (Year 10) and ${sportCombined[2].map(exact).join(', ')} (Year 11)`,
    `The contributions are ${contributionsOf(SPORT_COMBINED)[0].map(three).join(', ')} (Year 9), ${contributionsOf(SPORT_COMBINED)[1].map(three).join(', ')} (Year 10) and ${contributionsOf(SPORT_COMBINED)[2].map(three).join(', ')} (Year 11). They add up to {m:X^2=${three(chiSquared(SPORT_COMBINED))}}, which is ${sf(chiSquared(SPORT_COMBINED))}`, `the 5% critical value is ${tableText(0.05, 4)}.</li><li>${sf(chiSquared(SPORT_COMBINED))} is bigger than ${tableText(0.05, 4)}`,
    `the column totals are ${columnTotals(CARS).join(', ').replace(/, (\d+)$/, ' and $1')}`, `{m:frac(500, 120)=${four(expectedOf(CARS)[1][3])}}`,
    `{m:frac(18*20, 90)=4}`,
    // lesson 6
    `${FLASHCARDS[0][0]} of the ${rowTotals(FLASHCARDS)[0]} students who used flashcards passed, where ${expectedOf(FLASHCARDS)[0][0]} were expected: a gap of ${exact(FLASHCARDS[0][0] - expectedOf(FLASHCARDS)[0][0])}`,
    `so that gap of ${exact(FLASHCARDS[0][0] - expectedOf(FLASHCARDS)[0][0])} becomes ${exact(FLASHCARDS[0][0] - expectedOf(FLASHCARDS)[0][0] - 0.5)}`,
    `Expected frequencies: ${expectedOf(FLASHCARDS)[0].join(' and ')} in each row. Every {m:abs(O-E)=${exact(FLASHCARDS[0][0] - expectedOf(FLASHCARDS)[0][0])}}`,
    `=${three(chiSquared(FLASHCARDS, { yates: true }))}}, which is ${sf(chiSquared(FLASHCARDS, { yates: true }))}`,
    `{m:nu=1}, and the 5% critical value is ${tableText(0.05, 1)}`,
    `The expected frequencies are ${expectedOf(TRAINS)[0][0]} on time and ${expectedOf(TRAINS)[0][1]} late in each row`, `Every {m:abs(O-E)=${exact(TRAINS[0][0] - expectedOf(TRAINS)[0][0])}}`,
    `{m:X^2=${four(chiSquared(TRAINS, { yates: true }))}}, which is ${sf(chiSquared(TRAINS, { yates: true }))}. That is bigger than ${tableText(0.05, 1)}`,
    `{m:frac((5.5-0.5)^2, 24.5)=frac(25, 24.5)=${four(25 / 24.5)}}`,
    `the expected frequencies are ${expectedOf(ICE_CREAM)[0].join(', ')} (sunny) and ${expectedOf(ICE_CREAM)[1].join(', ')} (cloudy). Every {m:abs(O-E)=${exact(ICE_CREAM[0][0] - expectedOf(ICE_CREAM)[0][0])}}`,
    `=${four(chiSquared(ICE_CREAM, { yates: true }))}}, which is ${sf(chiSquared(ICE_CREAM, { yates: true }))}`,
    // lesson 7
    `with {m:X^2=${sf(chiSquared(GRADES))}}. In the cell for mixed teaching and a pass, ${GRADES[2][2]} students passed where ${two(gradesExpected[2][2])} were expected, and that one cell gives ${three(grades[2][2])} of the ${sf(chiSquared(GRADES))}`,
    `the three biggest contributions were ${three(grades[2][2])} (mixed, pass), ${three(grades[0][0])} (lectures, distinction) and ${three(grades[2][0])} (mixed, distinction)`,
    `{m:O=31}, {m:E=${two(gradesExpected[2][2])}}`, `{m:O=22}, {m:E=${two(gradesExpected[0][0])}}`, `{m:O=10}, {m:E=${two(gradesExpected[2][0])}}`,
    `These three cells give ${sf(grades[2][2] + grades[0][0] + grades[2][0])} of the ${sf(chiSquared(GRADES))}`,
    `The expected frequencies are ${expectedOf(EXERCISE)[0].map(exact).join(', ')} (under 40) and ${expectedOf(EXERCISE)[1].map(exact).join(', ')} (40 and over)`,
    `The other contributions are ${dp(exercise[0][1], 2)}, ${sf(exercise[0][2], 2)} (under 40), ${dp(exercise[1][0], 2)}, ${dp(exercise[1][1], 2)} and ${sf(exercise[1][2], 2)} (40 and over)`,
    `{m:frac(70.56, 21.6)=${four(exercise[0][0])}}`, `{m:frac((31-22)^2, 22)=frac(81, 22)=${four(81 / 22)}}`,
    // flip it
    `the row total is {m:frac(24*150, 60)=${exact((24 * 150) / 60)}}`, `{m:60-27-13=${exact(60 - 27 - 13)}}`,
    `The column total is {m:frac(12.6*150, 42)=${exact((12.6 * 150) / 42)}}, so the missing count is {m:45-31=14}`,
    // mixed review
    `{m:frac(64*35, 180)=${four((64 * 35) / 180)}}`,
    `The column totals are ${columnTotals(ARTS).join(', ')}. The expected frequencies are ${arts[0].map(two).map(Number).join(', ')} (weekday) and ${arts[1].map(two).map(Number).join(', ')} (weekend). The contributions add up to {m:X^2=${four(chiSquared(ARTS))}}`,
    `the 10% critical value is ${tableText(0.1, 2)}`, `the critical value is ${tableText(0.1, 6)}`,
    // exam style
    `{m:E=frac(60*60, 200)=${exact(newsExpected[0][0])}}`,
    `The expected frequencies are ${newsExpected[0].map(exact).join(', ')} (16 to 29) and ${newsExpected[1].map(exact).join(', ')} in each of the other two rows`,
    `The contributions are ${news.flat().map(three).join(', ')}, so {m:X^2=${three(chiSquared(NEWS))}}`,
    `and the 5% critical value is ${tableText(0.05, 4)}. ${sf(chiSquared(NEWS))} is bigger`,
    `{m:E=frac(65*10, 145)=${two(expectedOf(LIBRARY)[1][3])}}`, `observed frequencies ${LIBRARY_COMBINED[0][2]} and ${LIBRARY_COMBINED[1][2]}, total ${columnTotals(LIBRARY_COMBINED)[2]}`,
    `The expected frequencies are ${library[0].map(two).join(', ')} (member) and ${library[1].map(two).join(', ')} (not a member). The contributions add up to {m:X^2=${four(chiSquared(LIBRARY_COMBINED))}}`,
    `and the 5% critical value is ${tableText(0.05, 2)}. ${sf(chiSquared(LIBRARY_COMBINED))} is bigger`,
    `the expected frequencies are ${expectedOf(PAST_PAPERS)[0].join(', ')} (practised) and ${expectedOf(PAST_PAPERS)[1].join(', ')} (did not). Every {m:abs(O-E)=${exact(PAST_PAPERS[0][0] - expectedOf(PAST_PAPERS)[0][0])}}`,
    `and the 1% critical value is ${tableText(0.01, 1)}`,
    `{m:E=200*0.1=${exact(expectedOf(DOGS)[0][0])}}, so the contribution is {m:frac((11-20)^2, 20)=${exact(contributionsOf(DOGS)[0][0])}}`,
    `The whole table gives {m:X^2=${sf(chiSquared(DOGS))}}, and the next biggest contribution is ${dp(contributionsOf(DOGS)[1][0], 2)}, from no dog and city`,
    `(11 against ${exact(expectedOf(DOGS)[0][0])}), and more people without a dog live there (39 against ${exact(expectedOf(DOGS)[1][0])})`,
  ];
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'every recomputed number is printed on the page');
  // The largest contributions named in lesson 7 and exam question 4 are the largest.
  const sorted = [...grades.flat()].sort((a, b) => b - a);
  assert.deepEqual(sorted.slice(0, 3), [grades[2][2], grades[0][0], grades[2][0]]);
  const dogs = [...contributionsOf(DOGS).flat()].sort((a, b) => b - a);
  assert.deepEqual(dogs.slice(0, 2), [contributionsOf(DOGS)[0][0], contributionsOf(DOGS)[1][0]]);
  // Lesson 5: combining changes the decision, as the page says.
  assert.ok(chiSquared(SPORT) < tableValue(0.05, degreesOfFreedom(SPORT)) && chiSquared(SPORT_COMBINED) > tableValue(0.05, 4));
  assert.ok(Math.min(...expectedOf(SPORT_COMBINED).flat()) >= 5 && Math.max(...expectedOf(SPORT).map((row) => row[3])) < 5);
  assert.ok(expectedOf(LIBRARY)[1][3] < 5 && Math.min(...expectedOf(LIBRARY_COMBINED).flat()) >= 5);
});

test('every critical value quoted on the page is the generated table\'s value', () => {
  const quoted = new Set([...page.replace(/\{table-[a-z-]+\}/g, '').matchAll(/critical value (?:is )?(\d+\.\d+)/g)].map((m) => m[1]));
  const known = new Map([[0.05, [1, 2, 3, 4, 6, 10]], [0.1, [2, 6]], [0.01, [1]], [0.025, [3]], [0.95, [3]]]);
  const fromTable = new Set([...known].flatMap(([p, nus]) => nus.map((nu) => tableText(p, nu))));
  for (const value of quoted) assert.ok(fromTable.has(value), `critical value ${value} is not one of the table's`);
  assert.ok(quoted.size >= 6);
  // the multiple-choice options that read the table
  for (const text of [tableText(0.05, 3), tableText(0.025, 3), tableText(0.95, 3), tableText(0.1, 2), tableText(0.1, 6)]) assert.ok(page.includes(text), text);
  assert.deepEqual([tableText(0.05, 1), tableText(0.05, 2), tableText(0.05, 4), tableText(0.01, 1)], ['3.841', '5.991', '9.488', '6.635']);
});

test('no statistic is within 2% of the critical value it is compared with', () => {
  // [statistic, level, degrees of freedom] for every decision the page makes from a statistic
  const decisions = [
    [chiSquared(TRAVEL), 0.05, 2], [chiSquared(GRADES), 0.05, 4], [chiSquared(BOOKS), 0.05, 3],
    [15.3, 0.05, 4], [3.1, 0.05, 2], [chiSquared(SPORT_COMBINED), 0.05, 4], [chiSquared(SPORT), 0.05, 6],
    [chiSquared(FLASHCARDS, { yates: true }), 0.05, 1], [chiSquared(TRAINS, { yates: true }), 0.05, 1],
    [3.9, 0.1, 2], [chiSquared(NEWS), 0.05, 4], [chiSquared(LIBRARY_COMBINED), 0.05, 2],
    [chiSquared(PAST_PAPERS, { yates: true }), 0.01, 1], [chiSquared(DOGS), 0.05, 2],
  ];
  for (const [statistic, level, nu] of decisions) {
    const critical = tableValue(level, nu);
    assert.ok(Math.abs(statistic - critical) / critical > 0.02, `${statistic} against ${critical}`);
    // the statistic's own p-value is not within 0.005 of the level either, so the decision is clear both ways
    const pValue = 1 - chiSquaredCdf(statistic, nu);
    assert.ok(Math.abs(pValue - level) >= 0.005, `${statistic} with ${nu} degrees of freedom: p-value ${pValue} against ${level}`);
  }
  // p-values compared with a level are not within 0.005 of it
  for (const [pValue, level] of [[0.003, 0.01], [0.018, 0.01]]) assert.ok(Math.abs(pValue - level) >= 0.005);
  // the faded and worked tables meet the rule of 5 (except where the page combines)
  for (const table of [TRAVEL, PETS, LUNCH, FRUIT, GRADES, BOOKS, DRINKS, FLASHCARDS, TRAINS, ICE_CREAM, EXERCISE, ARTS, NEWS, PAST_PAPERS, DOGS]) {
    assert.ok(Math.min(...expectedOf(table).flat()) >= 5, JSON.stringify(table));
  }
});

test('the data tables on the page are the data sets above, and no two of them are the same', () => {
  const tables = [...page.matchAll(/<table class="data-table">([\s\S]*?)<\/table>/g)].map((m) => [...m[1].matchAll(/<tr><th scope="row">(?!Total)[^<]*<\/th>((?:<td>[^<]*<\/td>)+)<\/tr>/g)]
    .map((row) => [...row[1].matchAll(/<td>([^<]*)<\/td>/g)].map((cell) => Number(cell[1]))));
  const withoutTotals = (table, hasTotals) => (hasTotals ? table.map((row) => row.slice(0, -1)) : table);
  const shown = tables.map((table, i) => withoutTotals(table, i !== 1)); // the second table is the travel table's expected frequencies, with no totals
  assert.deepEqual(shown, [TRAVEL, expectedOf(TRAVEL), GRADES, SPORT, FLASHCARDS, NEWS, LIBRARY, DOGS]);
  const all = [TRAVEL, PETS, LUNCH, FRUIT, GRADES, BOOKS, DRINKS, SPORT, CARS, FLASHCARDS, TRAINS, ICE_CREAM, EXERCISE, ARTS, NEWS, LIBRARY, PAST_PAPERS, DOGS];
  assert.equal(new Set(all.map((t) => JSON.stringify(t))).size, all.length, 'every data set is new');
});

// ---- mark schemes, board line, conventions, the figures -----------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 11);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  assert.deepEqual([...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1])), [8, 6, 5, 5]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, [8, 6, 5, 5]);
});

test('the board line names every board, and the board-only lessons say who can skip them', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Every board: AQA, Edexcel Further Statistics 1, OCR A and OCR MEI/);
  assert.match(page, /<h2>6\. The 2 by 2 table and Yates&rsquo; correction \[AQA, OCR A\]<\/h2>\s*<p>This lesson is for AQA \(A-level, not AS\) and OCR A\. Edexcel does not mention Yates&rsquo; correction and OCR MEI does not expect it/);
  assert.match(page, /<h3>Question 3 \(5 marks\) \[AQA, OCR A\]<\/h3>/);
});

test('the conclusions use the course wording, and "accept" appears only in wrong options', () => {
  assert.ok((page.match(/There is evidence at the \d+% level to suggest that/gi) ?? []).length >= 6);
  assert.ok((page.match(/There is not enough evidence at the \d+% level to suggest/gi) ?? []).length >= 2);
  for (const m of page.matchAll(/[^\n]*Accept \{m:H_0\}[^\n]*/gi)) assert.match(m[0], /data-why|&ldquo;accept/, m[0].trim().slice(0, 80));
  assert.doesNotMatch(page, /\bproves?\b/i);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page words are the glossary ids, in order, and every term is used on the page', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the page prints the chi-squared table once, inside a box, and no other table', () => {
  assert.deepEqual([...page.matchAll(/\{table-([a-z-]+)\}/g)].map((m) => m[1]), ['chi-squared']);
  assert.match(page, /<details[^>]*><summary>The table of the chi-squared distribution<\/summary>\s*\{table-chi-squared\}\s*<\/details>/);
});

test('the figures are drawn from the chi-squared density, and the marked critical value is the table\'s', () => {
  const shapes = FIGURES['chi-squared-contingency-shapes']();
  assert.match(shapes, /data-curves="3"/);
  for (const nu of [2, 4, 8]) assert.match(shapes, new RegExp(`>${nu} degrees of freedom<`));
  // the peak of each curve (the mode, nu - 2 for nu at least 2) is where the description says
  const density = (nu, x) => (x ** (nu / 2 - 1) * Math.exp(-x / 2)) / (2 ** (nu / 2) * [1, 1, 1, 2, 6][nu / 2]);
  assert.ok(density(4, 2) > density(4, 1.9) && density(4, 2) > density(4, 2.1));
  assert.ok(density(8, 6) > density(8, 5.9) && density(8, 6) > density(8, 6.1));
  assert.match(shapes, /peak at 2[\s\S]*peak at 6/);
  const tail = FIGURES['chi-squared-contingency-tail']();
  assert.match(tail, new RegExp(`data-mark="${tableText(0.05, 4)}"`));
  assert.match(tail, new RegExp(`class="shaded-region" data-from="${tableText(0.05, 4)}" data-to="16"`));
  // the hatched area beyond the critical value is 0.05, less the part beyond 16 (Simpson's rule on the density)
  const area = (from, to, steps = 2000) => { const h = (to - from) / steps; let s = density(4, from) + density(4, to); for (let i = 1; i < steps; i += 1) s += (i % 2 ? 4 : 2) * density(4, from + i * h); return (s * h) / 3; };
  assert.ok(Math.abs(area(9.488, 16) + area(16, 80) - 0.05) < 1e-4);
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('lesson 7\'s bars are the nine contributions of the grades table, and the description names the right cells', () => {
  const bars = FIGURES['chi-squared-contingency-contributions']();
  const grades = contributionsOf(GRADES).flat();
  assert.deepEqual([...bars.matchAll(/data-value="([\d.]+)"/g)].map((m) => Number(m[1])), grades.map((c) => Number(c.toFixed(6))));
  const names = [...bars.matchAll(/data-label="\d"[^>]*>([^<]*)</g)].map((m) => m[1]);
  assert.deepEqual(names, ['Lectures', 'Online', 'Mixed'].flatMap((row) => ['distinction', 'merit', 'pass'].map((column) => `${row}, ${column}`)));
  // the three longest bars are the three cells the description and the worked example name; the shortest is online, distinction
  const order = grades.map((c, i) => [c, names[i]]).sort((a, b) => b[0] - a[0]).map(([, name]) => name);
  assert.deepEqual(order.slice(0, 3).sort(), ['Lectures, distinction', 'Mixed, distinction', 'Mixed, pass']);
  assert.equal(order.at(-1), 'Online, distinction');
  assert.ok(grades[3] < 0.01 && Math.min(grades[0], grades[6], grades[8]) > 2 * Math.max(grades[1], grades[2], grades[4], grades[5], grades[7]));
  assert.match(bars, /Three bars are much longer than the other six: lectures and distinction, mixed and distinction, and mixed and pass\. The bar for online and distinction is so short/);
  // the title and description give no number: they ask the reader to look
  assert.doesNotMatch(/<title[^>]*>([^<]*)<\/title><desc[^>]*>([^<]*)</.exec(bars).slice(1).join(' '), /\d\.\d/);
  const page7 = page.split('<h2>7. Where the association comes from</h2>')[1].split('<h2>')[0];
  assert.ok(page7.indexOf('{fig:chi-squared-contingency-contributions}') > page7.indexOf('Worked example: what drives the grades result?'));
});

test('the glossary examples are recomputed', () => {
  const statistic = GLOSSARY_ENTRIES.find((entry) => entry.id === 'chi-squared-statistic').example;
  assert.ok(statistic.includes(`= ${exact((17 - 25) ** 2 / 25)}.`) && statistic.includes(`= ${(17 - 25) ** 2}/25`), statistic);
  const yates = GLOSSARY_ENTRIES.find((entry) => entry.id === 'yates-correction').example;
  assert.ok(yates.includes(`|O \u2212 E| = ${exact(Math.abs(18 - 12.5))}`) && yates.endsWith(`= ${exact((Math.abs(18 - 12.5) - 0.5) ** 2 / 12.5)}.`), yates);
});

test('every 5% exam test of association states its hypotheses in the solution', () => {
  const tests = questions.filter((q) => /\] Test, at the 5% level/.test(q.text));
  assert.equal(tests.length, 2);
  for (const q of tests) assert.match(q.solution, /\{m:H_0\}: there is no association between [^;.]+; \{m:H_1\}: there is an association/, q.text.slice(0, 60));
});

test('the added figures: the travel table\u2019s gaps, and as many free cells as degrees of freedom', () => {
  const gaps = FIGURES['chi-squared-contingency-gaps']();
  const [observed, expected] = [numberDataOf(gaps, 'observed'), numberDataOf(gaps, 'expected')];
  const rowTotals = [observed.slice(0, 3), observed.slice(3)].map((row) => row.reduce((sum, count) => sum + count, 0));
  const total = rowTotals[0] + rowTotals[1];
  expected.forEach((value, i) => assert.ok(isClose(value, (rowTotals[Math.floor(i / 3)] * (observed[i % 3] + observed[(i % 3) + 3])) / total), `cell ${i + 1}`));
  for (const [name, freeCells] of [['free-two', 2], ['free-four', 4]]) {
    const svg = FIGURES[`chi-squared-contingency-${name}`]();
    assert.equal(textDataOf(svg, 'free').filter((isFree) => isFree === 'true').length, freeCells, name);
    assert.equal((numberDataOf(svg, 'rows')[0] - 1) * (numberDataOf(svg, 'columns')[0] - 1), freeCells, name);
  }
});
