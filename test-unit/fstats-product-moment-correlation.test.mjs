// The Calculating the product moment correlation coefficient topic page
// (src/pages/courses/further-statistics/product-moment-correlation.html): every answer key, wrong-answer value, faded
// blank, sum S, value of r and critical value is recomputed here from the data or the summary in the question, by
// formula (not read back from the page). The critical values are checked against the generated table
// (scripts/fstats-distributions.mjs), and every decision against the 2% rule of plan section 7 and the 0.005 rule for
// p-values (the exact p-value of each r compared with a critical value is worked out from the t distribution).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pmccCritical, tCdf } from '../scripts/fstats-distributions.mjs';
import { FIGURES, REVISION_HOURS, REVISION_MARKS, HALF_PIPE_DISTANCES, HALF_PIPE_HEIGHTS, OUTLIER_POINTS } from '../src/book/fstats/figures/product-moment-correlation.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/product-moment-correlation.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/product-moment-correlation.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'product-moment-correlation.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
const mean = (values) => sum(values) / values.length;
/** S from the gaps from the means (the definition), not the quicker form. */
const S = (xs, ys) => sum(xs.map((x, i) => (x - mean(xs)) * (ys[i] - mean(ys))));
const r = (xs, ys) => S(xs, ys) / Math.sqrt(S(xs, xs) * S(ys, ys));
/** The three sums and r from a summary, by the quicker forms. */
const fromSummary = ({ n, sx, sy, sxx, syy, sxy }) => {
  const Sxx = sxx - sx ** 2 / n;
  const Syy = syy - sy ** 2 / n;
  const Sxy = sxy - (sx * sy) / n;
  return { Sxx, Syy, Sxy, r: Sxy / Math.sqrt(Sxx * Syy) };
};
/** The summary of a data set, so a summary on the page can be checked against data that has it. */
const summaryOf = (xs, ys) => ({ n: xs.length, sx: sum(xs), sy: sum(ys), sxx: sum(xs.map((x) => x * x)), syy: sum(ys.map((y) => y * y)), sxy: sum(xs.map((x, i) => x * ys[i])) });
/** The one-tail p-value of a sample r from n pairs when rho = 0 (t = r root((n - 2)/(1 - r^2)) has n - 2 degrees of freedom). */
const pValue = (sampleR, n) => 1 - tCdf(Math.abs(sampleR) * Math.sqrt((n - 2) / (1 - sampleR ** 2)), n - 2);
const tableText = (p, n) => pmccCritical(p, n).toFixed(4);
const tableValue = (p, n) => Number(tableText(p, n));
const sf = (value, figures = 3) => String(Number(value.toPrecision(figures)));
const dp = (value, places) => value.toFixed(places);
const exact = (value) => String(Number(value.toFixed(9)));
const nearBoundary = (value, figures) => {
  const scale = 10 ** (figures - 1 - Math.floor(Math.log10(Math.abs(value))));
  const scaled = Math.abs(value) * scale;
  return Math.abs((scaled - Math.floor(scaled)) - 0.5) < 1e-6;
};

// ---- the data sets and summaries on the page ---------------------------------------------------------------------
const FADED_ONE = [[2, 4, 6, 8], [9, 7, 8, 4]];
const SXX_LIST = [3, 5, 6, 10];
const SXY_PAIRS = [[1, 2, 4, 5], [10, 8, 7, 3]];
const MACHINES = { x: [1020, 1040, 1050, 1070], y: [3.1, 3.5, 3.4, 3.9] };
const MACHINES_CODED = { u: MACHINES.x.map((x) => (x - 1000) / 10), v: MACHINES.y.map((y) => 10 * y - 30) };
const ARCH = [[1, 2, 3, 4, 5], [2, 5, 6, 5, 2]];
const MIXED_LIST = [2, 5, 7, 8, 13];
const CAFE = { n: 8, sx: 56, sy: 200, sxx: 440, syy: 5300, sxy: 1480 };
const FADED_THREE = { n: 10, sx: 50, sy: 120, sxx: 290, syy: 1600, sxy: 636 };
const TWELVE = { n: 12, sx: 90, sy: 180, sxx: 750, syy: 2850, sxy: 1290 };
const CODED_FIVE = { n: 5, sx: 10, sy: 15, sxx: 30, syy: 55, sxy: 36 };
const NINE = { n: 9, sx: 45, sy: 72, sxx: 285, syy: 636, sxy: 402 };
const GARDEN = { n: 14, sx: 70, sy: 700, sxx: 400, syy: 35960, sxy: 3592 };
const RESEARCHER = { n: 8, sx: 24, sy: 40, sxx: 96, syy: 230, sxy: 138 };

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
const noRoot = (summary) => { const s = fromSummary(summary); return s.Sxy / (s.Sxx * s.Syy); };

/** keys and wrongs as the page must print them; figures: the significant figures asked for (checked for boundaries). */
const CASES = [
  // warm-up and recap
  { q: 'The values are 4, 6, 9 and 13', keys: [exact(sum([4, 6, 9, 13].map((v) => v * v)))], wrongs: [exact(sum([4, 6, 9, 13]) ** 2)] },
  { q: 'Find the mean of 12, 15, 21 and 28', keys: [exact(mean([12, 15, 21, 28]))], wrongs: [exact(sum([12, 15, 21, 28]))] },
  // lesson 1
  { q: 'The x values are 3, 5, 6 and 10', keys: [exact(S(SXX_LIST, SXX_LIST))], wrongs: [exact(sum(SXX_LIST.map((x) => x * x)))] },
  { q: '(1, 10), (2, 8), (4, 7) and (5, 3)', keys: [exact(S(...SXY_PAIRS))], wrongs: [exact(summaryOf(...SXY_PAIRS).sxy), exact(summaryOf(...SXY_PAIRS).sxy - sum(SXY_PAIRS[0]) * sum(SXY_PAIRS[1]))] },
  { q: 'For five values', keys: [exact(250 - 30 ** 2 / 5)], wrongs: [exact(250 - 30 ** 2)] },
  // lesson 2
  { q: 'S_(xx)=30, S_(yy)=120 and S_(xy)=51', keys: [exact(51 / Math.sqrt(30 * 120))], wrongs: roundedWrongForms(51 / (30 * 120), { fraction: '17/1200' }) },
  { q: 'S_(xx)=84.5', keys: [sf(-101.3 / Math.sqrt(84.5 * 212.8))], wrongs: [sf(-101.3 / (84.5 * 212.8))], figures: 3 },
  // lesson 3
  { q: 'For 6 values', keys: [exact(430 - 48 ** 2 / 6)], wrongs: [exact(430 - 48 ** 2)] },
  { q: 'For 12 pairs', keys: [sf(fromSummary(TWELVE).r)], wrongs: [sf(noRoot(TWELVE))], figures: 3 },
  { q: 'xy = 152', keys: [exact(152 - (20 * 35) / 5)], wrongs: [exact(152 - 20 * 35)] },
  // lesson 4
  { q: 'u=30-x and v=frac(y, 10)', keys: [exact(-0.47)], wrongs: ['0.47'] },
  { q: 'u=frac(x-200, 5)', keys: [exact(fromSummary(CODED_FIVE).r)], wrongs: [exact(noRoot(CODED_FIVE))] },
  { q: 'x=10u+400', keys: [exact(10 ** 2 * 2.5)], wrongs: [exact(10 * 2.5)] },
  // flip it
  { q: 'r=0.7, S_(xx)=20 and S_(yy)=125', keys: [exact(0.7 * Math.sqrt(20 * 125))], wrongs: [exact(0.7 * 20 * 125)] },
  { q: 'r=0.5, S_(xy)=21 and S_(xx)=28', keys: [exact((21 / 0.5) ** 2 / 28)], wrongs: [exact(21 / 0.5 / 28)] },
  // mixed review
  { q: 'The x values are 2, 5, 7, 8 and 13', keys: [exact(S(MIXED_LIST, MIXED_LIST))], wrongs: [exact(sum(MIXED_LIST.map((x) => x * x)))] },
  { q: 'For 9 pairs', keys: [exact(fromSummary(NINE).r)], wrongs: roundedWrongForms(noRoot(NINE), { fraction: '7/600' }) },
  // exam style
  { q: '[2 marks] Find S_(xy)', keys: [exact(fromSummary(GARDEN).Sxy)], wrongs: [exact(GARDEN.sxy - GARDEN.sx * GARDEN.sy)] },
  { q: 'Find the product moment correlation coefficient, to 3 significant figures', keys: [sf(fromSummary(GARDEN).r)], wrongs: [sf(noRoot(GARDEN))], figures: 3 },
  { q: 'correlation coefficient of u and v', keys: [sf(fromSummary(RESEARCHER).r)], wrongs: [exact(noRoot(RESEARCHER))], figures: 3 },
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
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0].replace('-', '')), 'the solution gives the key');
  });
}

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const faded = fromSummary(FADED_THREE);
  assert.deepEqual(fadedBlanks, [
    [exact(S(FADED_ONE[0], FADED_ONE[0])), exact(S(...FADED_ONE))],
    [exact(Math.sqrt(50 * 72)), exact(-48 / Math.sqrt(50 * 72))],
    [exact(faded.Sxx), exact(faded.Sxy), exact(faded.r)],
    [exact(2 ** 2 * 20), sf(15 / Math.sqrt(20 * 36))],
    [exact(-52 / Math.sqrt(64 * 100)), 'is'],
    [exact(S(...ARCH)), exact(r(...ARCH))],
    ['is'],
    [exact(Math.sqrt(36 * 64)), exact(-0.75 * Math.sqrt(36 * 64))],
  ]);
  assert.equal(faded.Syy, 160);
  assert.deepEqual([mean(FADED_ONE[0]), mean(FADED_ONE[1])], [5, 7]);
  assert.deepEqual([mean(ARCH[0]), mean(ARCH[1])], [3, 4]);
  // the coded faded example: x = 50 + 2u and y = 8 + 0.5v give the same r from the x sums
  assert.equal(sf(15 / Math.sqrt(20 * 36)), sf((2 * 0.5 * 15) / Math.sqrt(4 * 20 * 0.25 * 36)));
  assert.ok(-0.65 <= -tableValue(0.05, 10), 'the faded test rejects');
  assert.ok(0.28 >= tableValue(0.05, 40), 'the effect-size faded test is significant');
});

// ---- the numbers in the teaching text, solutions and mark schemes ------------------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const [hours, marks] = [REVISION_HOURS, REVISION_MARKS];
  const six = (value) => dp(value, 6);
  const gaps = (values) => values.map((v) => v - mean(values));
  const cafe = fromSummary(CAFE);
  const twelve = fromSummary(TWELVE);
  const outlierFive = OUTLIER_POINTS.slice(0, 5);
  const xsOf = (points) => points.map(([x]) => x);
  const ysOf = (points) => points.map(([, y]) => y);
  const printed = [
    // lesson 1
    `{m:bar(x)=${mean(hours)}} and the mean mark is {m:bar(y)=${mean(marks)}}`,
    `{m:x-bar(x)=4} and {m:y-bar(y)=17}, and the product {m:4*17=68}`, '{m:(-4)*(-13)=52}',
    `{m:16+4+1+1+4+16=${S(hours, hours)}}`, `The products of the pairs of gaps are ${gaps(hours).map((g, i) => g * gaps(marks)[i]).slice(0, 5).join(', ')} and ${gaps(hours)[5] * gaps(marks)[5]}, so {m:S_(xy)=${S(hours, marks)}}`,
    `= ${sum(hours)}, <math alttext="sum of y"><mo>&Sigma;</mo><mi>y</mi></math> = ${sum(marks)} and <math alttext="sum of x y"><mo>&Sigma;</mo><mi>x</mi><mi>y</mi></math> = ${summaryOf(hours, marks).sxy}`,
    `{m:S_(xy)=1803-frac(30*330, 6)=1803-1650=153}`,
    `{m:9+1+1+9=20}`, '{m:-6}, 0, 1 and {m:-9}',
    // lesson 2
    `{m:S_(yy)=169+25+64+9+36+289=${S(marks, marks)}}`, `{m:r=frac(153, sqrt(42*592))=frac(153, ${six(Math.sqrt(42 * 592))})=${six(r(hours, marks))}}, which is ${r(hours, marks).toPrecision(3)}`,
    `{m:r=frac(-101.3, sqrt(84.5*212.8))=frac(-101.3, ${six(Math.sqrt(84.5 * 212.8))})=${six(-101.3 / Math.sqrt(84.5 * 212.8))}}`,
    // lesson 3
    `{m:S_(xx)=440-frac(56^2, 8)=440-392=${cafe.Sxx}}`, `{m:S_(yy)=5300-frac(200^2, 8)=5300-5000=${cafe.Syy}}`, `{m:S_(xy)=1480-frac(56*200, 8)=1480-1400=${cafe.Sxy}}`,
    `{m:r=frac(80, sqrt(48*300))=frac(80, 120)=${six(cafe.r)}}, which is ${sf(cafe.r)}`,
    `{m:S_(xx)=750-675=${twelve.Sxx}}, {m:S_(yy)=2850-2700=${twelve.Syy}}, {m:S_(xy)=1290-1350=${twelve.Sxy}}. {m:r=frac(-60, sqrt(11250))=${six(twelve.r)}}`,
    '{m:S_(yy)=430-frac(48^2, 6)=430-384=46}', '{m:S_(xy)=152-frac(20*35, 5)=152-140=12}',
    // lesson 4
    `{m:bar(u)=${mean(MACHINES_CODED.u)}}`, `so {m:S_(uu)=${S(MACHINES_CODED.u, MACHINES_CODED.u)}}`, `{m:bar(v)=${mean(MACHINES_CODED.v)}}`,
    `so {m:S_(vv)=${exact(S(MACHINES_CODED.v, MACHINES_CODED.v))}} and {m:S_(uv)=9.375-0.125-0.375+10.625=${exact(S(MACHINES_CODED.u, MACHINES_CODED.v))}}`,
    `{m:r=frac(19.5, sqrt(13*32.75))=${six(r(MACHINES_CODED.u, MACHINES_CODED.v))}}, which is ${sf(r(MACHINES_CODED.u, MACHINES_CODED.v))}`,
    `{m:r=frac(15, sqrt(20*36))=${six(15 / Math.sqrt(720))}}`,
    // lesson 6
    `{m:S_(xx)=${exact(S(xsOf(outlierFive), xsOf(outlierFive)))}}, {m:S_(yy)=${exact(S(ysOf(outlierFive), ysOf(outlierFive)))}} and {m:S_(xy)=${exact(S(xsOf(outlierFive), ysOf(outlierFive)))}}, so {m:r=${sf(r(xsOf(outlierFive), ysOf(outlierFive)))}}`,
    `{m:S_(xx)=${exact(S(xsOf(OUTLIER_POINTS), xsOf(OUTLIER_POINTS)))}}, {m:S_(yy)=${six(S(ysOf(OUTLIER_POINTS), ysOf(OUTLIER_POINTS)))}} and {m:S_(xy)=${exact(S(xsOf(OUTLIER_POINTS), ysOf(OUTLIER_POINTS)))}}, so {m:r=${sf(r(xsOf(OUTLIER_POINTS), ysOf(OUTLIER_POINTS)))}}`,
    // flip it
    `{m:sqrt(40*90)=sqrt(3600)=60}`, `{m:S_(xy)=0.4*60=${exact(0.4 * 60)}}`, `{m:S_(xy)=-0.75*48=-36}`,
    // exam style
    `{m:S_(xx)=400-350=${fromSummary(GARDEN).Sxx}} and {m:S_(yy)=35960-35000=${fromSummary(GARDEN).Syy}}. {m:r=frac(92, sqrt(48000))=${six(fromSummary(GARDEN).r)}}, which is 0.420`,
    `{m:S_(uu)=96-72=${fromSummary(RESEARCHER).Sxx}}, {m:S_(vv)=230-200=${fromSummary(RESEARCHER).Syy}}, {m:S_(uv)=138-120=${fromSummary(RESEARCHER).Sxy}}. The coefficient is {m:frac(18, sqrt(720))=${six(fromSummary(RESEARCHER).r)}}`,
    // spot the mistake
    `{m:r=frac(30, 25*64)=${exact(30 / (25 * 64))}}`, `{m:r=frac(30, sqrt(1600))=${exact(30 / Math.sqrt(25 * 64))}}`,
  ];
  for (const text of printed) assert.ok(page.includes(text), `the page should print: ${text}`);
  // the half-pipe heights are a U shape with S_xy = 0, and its printed gaps are the recomputed ones
  assert.deepEqual(HALF_PIPE_HEIGHTS, [9, 4, 1, 0, 1, 4, 9]);
  assert.equal(S(HALF_PIPE_DISTANCES, HALF_PIPE_HEIGHTS), 0);
  assert.ok(page.includes(`The {m:y} gaps are ${gaps(HALF_PIPE_HEIGHTS).map((g) => (g < 0 ? `{m:${g}}` : g)).slice(0, 6).join(', ')}, ${gaps(HALF_PIPE_HEIGHTS)[6]}.`));
  // the coded table on the page is the coding of the data
  assert.deepEqual(MACHINES_CODED.u, [2, 4, 5, 7]);
  assert.deepEqual(MACHINES_CODED.v.map((v) => Number(v.toFixed(9))), [1, 5, 4, 9]);
  assert.equal(sf(r(MACHINES.x, MACHINES.y)), sf(r(MACHINES_CODED.u, MACHINES_CODED.v)), 'the coding leaves r alone');
  // the café summary and the revision data agree with themselves
  assert.deepEqual(summaryOf(hours, marks), { n: 6, sx: 30, sy: 330, sxx: 192, syy: 18742, sxy: 1803 });
  // a summary on the page must be possible: S_xx and S_yy positive, |r| at most 1
  for (const summary of [CAFE, FADED_THREE, TWELVE, CODED_FIVE, NINE, GARDEN, RESEARCHER]) {
    const s = fromSummary(summary);
    assert.ok(s.Sxx > 0 && s.Syy > 0 && Math.abs(s.r) <= 1, JSON.stringify(summary));
  }
});

test('every critical value quoted on the page is the generated table\'s value, and the decisions keep the 2% and p-value rules', () => {
  // [r, n, one-tail level, the decision the page states]
  const decisions = [
    [0.62, 10, 0.05, 'reject'], [0.667, 8, 0.05, 'reject'], [-0.49, 14, 0.025, 'keep'], [0.41, 20, 0.05, 'reject'],
    [-0.65, 10, 0.05, 'reject'], [0.59, 12, 0.01, 'keep'], [-0.66, 9, 0.05, 'reject'], [0.30, 10, 0.05, 'keep'],
    [0.30, 50, 0.05, 'reject'], [0.28, 40, 0.05, 'reject'], [0.43, 18, 0.025, 'keep'], [sf(fromSummary(GARDEN).r), GARDEN.n, 0.05, 'keep'],
    [-0.58, 15, 0.025, 'reject'], [0.45, 11, 0.05, 'keep'], [0.36, 30, 0.05, 'reject'], [0.66, 6, 0.05, 'keep'], [0.52, 15, 0.05, 'reject'],
  ];
  for (const [value, n, level, decision] of decisions) {
    const sampleR = Number(value);
    const critical = tableValue(level, n);
    assert.ok(page.includes(tableText(level, n)), `the page quotes ${tableText(level, n)} for ${n} pairs at ${level}`);
    assert.equal(Math.abs(sampleR) >= critical ? 'reject' : 'keep', decision, `r = ${sampleR}, n = ${n}`);
    assert.ok(Math.abs(Math.abs(sampleR) - critical) / critical > 0.02, `r = ${sampleR} is within 2% of ${critical}`);
    assert.ok(Math.abs(pValue(sampleR, n) - level) >= 0.005, `r = ${sampleR}, n = ${n}: p-value ${pValue(sampleR, n)} is within 0.005 of ${level}`);
  }
  // the software p-value in lesson 5 is the p-value of r = 0.41 with 20 pairs
  assert.equal(dp(pValue(0.41, 20), 3), '0.036');
  // every four-figure decimal quoted as a critical value is one of the table's values
  const quoted = new Set([...page.replace(/\{table-[a-z-]+\}/g, '').matchAll(/critical value(?:s are| is)? (0\.\d{4})/g)].map((m) => m[1]));
  const fromTable = new Set(decisions.map(([, n, level]) => tableText(level, n)).concat(tableText(0.025, 9), tableText(0.05, 12), tableText(0.05, 18)));
  for (const value of quoted) assert.ok(fromTable.has(value), `critical value ${value} is not one of the table's`);
  assert.ok(quoted.size >= 10, [...quoted].join(' '));
});

test('no p-value or r compared with a level or critical value is within 0.005 of it (every "a is less/more than b" on the page)', () => {
  const comparisons = [...page.matchAll(/(?<![=.\d])(0\.\d+) is (less|more) than (0\.\d+)/g)].map((m) => [Number(m[1]), m[2], Number(m[3])]);
  assert.ok(comparisons.length >= 10, `${comparisons.length} comparisons found`);
  for (const [value, word, against] of comparisons) {
    assert.ok(Math.abs(value - against) >= 0.005, `${value} against ${against}`);
    assert.equal(value < against, word === 'less', `${value} is ${word} than ${against}`);
  }
});

test('no exam question quotes a critical value that the page has already printed before the exam section', () => {
  const examStart = page.indexOf('<section class="exam-section">');
  const [beforeExam, exam] = [page.slice(0, examStart), page.slice(examStart)];
  const examCriticals = [...exam.matchAll(/critical value(?: is)? (0\.\d{4})/g)].map((m) => m[1]);
  assert.ok(examCriticals.length >= 4, examCriticals.join(' '));
  for (const value of examCriticals) assert.ok(!beforeExam.includes(value), `${value} is printed before the exam section`);
});

test('no typed question is a worked or faded example turned round, or has its answer printed in one before it', () => {
  // every "name=value" in a {m:...} (r and the S sums), with faded blanks counted as printed values
  const assignmentsOf = (text) => [
    ...[...text.matchAll(/\{m:(r|S_\(\w+\))=(-?[\d.]+)\}/g)].map((m) => [m[1], Math.abs(Number(m[2]))]),
    ...[...text.matchAll(/\{m:(r|S_\(\w+\))=\} <span class="blank" data-answers="(-?[\d.]+)"/g)].map((m) => [m[1], Math.abs(Number(m[2]))]),
  ];
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, assignments: assignmentsOf(m[0]) }));
  for (const q of typed) {
    const at = page.indexOf(q.block);
    const target = /Find \{m:(r|S_\(\w+\))\}/.exec(q.block)?.[1];
    const givens = assignmentsOf(/<p class="qtext">([\s\S]*?)<\/p>/.exec(q.block)[1]);
    const asked = target === undefined ? [] : [[target, Math.abs(Number(q.keys[0]))]];
    for (const block of workedBlocks.filter((b) => b.at < at)) {
      const printedValues = block.assignments.map(([, value]) => value);
      const shared = [...givens, ...asked].filter(([, value]) => printedValues.includes(value));
      assert.ok(shared.length < 3, `"${q.text.slice(0, 60)}" shares ${shared.map(([, v]) => v).join(', ')} with an earlier worked example`);
      const answerPrinted = asked.some(([name, value]) => block.assignments.some(([n, v]) => n === name && v === value));
      assert.ok(!(answerPrinted && shared.length >= 2), `"${q.text.slice(0, 60)}": its answer is printed in an earlier worked example with its data`);
    }
  }
});

test('the p-value rule is "at most the level", and the U-shape example is a skateboarder on a half-pipe', () => {
  assert.doesNotMatch(page, /p-value is less than the level/);
  assert.match(page, /Reject \{m:H_0\} if the p-value is at most the level\./);
  assert.doesNotMatch(page, /\bball\b/i);
  assert.match(page, /A skateboarder rolls from one edge of a small half-pipe/);
  assert.match(FIGURES['product-moment-correlation-curve'](), /half-pipe/);
});

// ---- mark schemes, board line, conventions, the figures -----------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 9);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [7, 4, 4, 4]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
});

test('the board line names the three boards, and the MEI-only lesson says who can skip it', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the minor/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|Further Statistics 1/);
  assert.match(page, /<h2>7\. How strong\? r as an effect size \[MEI\]<\/h2>\s*<p>This lesson is for OCR MEI/);
  assert.match(page, /<h3>Question 4 \(4 marks\) \[MEI\]<\/h3>/);
});

test('the hypotheses are about rho, conclusions use the course wording, and nothing is "accepted" or "proved"', () => {
  assert.ok((page.match(/There is evidence at the \d+% level to suggest/gi) ?? []).length >= 2);
  assert.ok((page.match(/not enough evidence at the \d+% level to suggest/gi) ?? []).length >= 2);
  assert.doesNotMatch(page, /accept \{m:H_0\}/i);
  assert.doesNotMatch(page, /\bprove[sd]?\b/i);
  // every hypothesis written outside a wrong option uses rho
  for (const m of page.matchAll(/[^\n]*\{m:H_[01]\}: \{m:r[=><!]/g)) assert.match(m[0], /data-why/, m[0].trim().slice(0, 80));
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the glossary terms are the page words this topic owns, and every term is used on the page', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the page prints the product moment correlation table once, inside a box, and no other table', () => {
  assert.deepEqual([...page.matchAll(/\{table-([a-z-]+)\}/g)].map((m) => m[1]), ['pmcc']);
  assert.match(page, /<details[^>]*><summary>The table of critical values of the product moment correlation coefficient<\/summary>\s*\{table-pmcc\}\s*<\/details>/);
});

test('the figures are drawn from the page\'s data, with the mean lines at the data\'s means', () => {
  const quadrants = FIGURES['product-moment-correlation-quadrants']();
  assert.deepEqual([...quadrants.matchAll(/<circle class="pt" data-x="([\d.]+)" data-y="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]), REVISION_HOURS.map((x, i) => [x, REVISION_MARKS[i]]));
  assert.match(quadrants, /data-mean-x="5"/);
  assert.match(quadrants, /data-mean-y="55"/);
  // the description says three points in each of the two positive parts and none in the others
  const parts = REVISION_HOURS.map((x, i) => Math.sign(x - 5) * Math.sign(REVISION_MARKS[i] - 55));
  assert.deepEqual(parts, [1, 1, 1, 1, 1, 1]);
  assert.equal(REVISION_HOURS.filter((x, i) => x > 5 && REVISION_MARKS[i] > 55).length, 3);
  const curve = FIGURES['product-moment-correlation-curve']();
  assert.equal((curve.match(/<circle class="pt"/g) ?? []).length, 7);
  const outlier = FIGURES['product-moment-correlation-outlier']();
  assert.match(outlier, /data-x="15" data-y="20"/);
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  assert.deepEqual(OUTLIER_POINTS.slice(0, 5).map(([x]) => x), [1, 2, 3, 4, 5]);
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

test('the two clouds: an oval that rises, and an arch that turns down again', () => {
  const correlationOf = (svg) => {
    const [xs, ys] = [numberDataOf(svg, 'x'), numberDataOf(svg, 'y')];
    const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
    const [xMean, yMean] = [mean(xs), mean(ys)];
    const sumOf = (term) => xs.reduce((sum, x, i) => sum + term(x - xMean, ys[i] - yMean), 0);
    return sumOf((dx, dy) => dx * dy) / Math.sqrt(sumOf((dx) => dx * dx) * sumOf((dx, dy) => dy * dy));
  };
  const [oval, bent] = ['oval', 'bent'].map((name) => FIGURES[`product-moment-correlation-${name}`]());
  for (const svg of [oval, bent]) assert.equal(numberDataOf(svg, 'x').length, 40);
  assert.ok(correlationOf(oval) > 0.5 && correlationOf(oval) < 0.9, `${correlationOf(oval)}`);
  const heights = numberDataOf(bent, 'y');
  const meanHeight = (from, to) => heights.slice(from, to).reduce((sum, height) => sum + height, 0) / (to - from);
  assert.ok(meanHeight(16, 24) > meanHeight(0, 8) + 3 && meanHeight(16, 24) > meanHeight(32, 40) + 3, 'highest in the middle');
});
