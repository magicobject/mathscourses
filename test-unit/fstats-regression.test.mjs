// The Least squares regression lines topic page (src/pages/courses/further-statistics/regression.html): every answer
// key, wrong-answer value, faded blank and printed number is recomputed here from the data or the summary in the
// question, by formula (not read back from the page). Lines come from the gaps from the means (the definition) or from
// the quicker forms of the sums; residuals are observed minus predicted; the residual sum of squares is checked both as
// the sum of squared residuals and as Syy - Sxy^2/Sxx; coded lines are decoded by substitution and checked against the
// line of the uncoded data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, LINE_LABELS, FOUR_X, FOUR_Y, PARCELS, ROUND_MINUTES, LOAF_GRAMS, BAKE_MINUTES, HEIGHTS, ARM_SPANS } from '../src/book/fstats/figures/regression.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/regression.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/regression.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'regression.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
const mean = (values) => sum(values) / values.length;
/** S from the gaps from the means (the definition), not the quicker form. */
const S = (xs, ys) => sum(xs.map((x, i) => (x - mean(xs)) * (ys[i] - mean(ys))));
/** [a, b] of the least squares line of ys on xs, from the definition. */
const line = (xs, ys) => { const b = S(xs, ys) / S(xs, xs); return [mean(ys) - b * mean(xs), b]; };
/** The sums and the line of y on x from a summary, by the quicker forms. */
const fromSummary = ({ n, sx, sy, sxx, syy, sxy }) => {
  const Sxx = sxx - sx ** 2 / n;
  const Sxy = sxy - (sx * sy) / n;
  const Syy = syy === undefined ? undefined : syy - sy ** 2 / n;
  const b = Sxy / Sxx;
  return { Sxx, Sxy, Syy, b, a: sy / n - b * (sx / n), xbar: sx / n, ybar: sy / n };
};
const rss = (Syy, Sxy, Sxx) => Syy - Sxy ** 2 / Sxx;
const sf = (value, figures = 3) => String(Number(value.toPrecision(figures)));
const exact = (value) => String(Number(value.toFixed(9)));
const nearBoundary = (value, figures) => {
  const scale = 10 ** (figures - 1 - Math.floor(Math.log10(Math.abs(value))));
  const scaled = Math.abs(value) * scale;
  return Math.abs((scaled - Math.floor(scaled)) - 0.5) < 1e-6;
};

// ---- the data sets and summaries on the page ---------------------------------------------------------------------
const FERTILISER = [[10, 20, 30, 40, 50], [3.1, 3.8, 4.2, 5.0, 5.4]];
const VANS = { n: 8, sx: 48, sy: 200, sxx: 320, sxy: 1260 };
const FADED_TWO = { n: 10, sx: 30, sy: 150, sxx: 110, sxy: 490 };
const CHECK_DATA = [[3, 5, 7, 9, 11], [6, 8, 11, 13, 17]];
const SIX_PAIRS = { n: 6, sx: 21, sy: 48, sxx: 91, sxy: 189 };
const CODED_FIVE = { n: 5, sx: 10, sy: 20, sxx: 30, sxy: 52 };
const MIXED = { n: 5, sx: 25, sy: 40, sxx: 135, sxy: 209 };
const BEAMS = { n: 10, sx: 40, sy: 150, sxx: 180, syy: 2339, sxy: 634 };
const BEAM_LOADS = [2, 2, 3, 3, 4, 4, 5, 5, 6, 6];
const SCIENTIST = { n: 6, sx: 18, sy: 30, sxx: 70, sxy: 102 };
const DOGS = { xbar: 24, ybar: 60, Sxx: 200, Syy: 600, Sxy: 255 };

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

const sixPairs = fromSummary(SIX_PAIRS);
const coded = fromSummary(CODED_FIVE);
const mixed = fromSummary(MIXED);
const beams = fromSummary(BEAMS);
const scientist = fromSummary(SCIENTIST);
const dogsD = DOGS.Sxy / DOGS.Syy;
const dogsByYOnX = (() => { const b = DOGS.Sxy / DOGS.Sxx; return (64 - (DOGS.ybar - b * DOGS.xbar)) / b; })();
const scientistA = (() => {
  // v = A + B u with u = (x - 150)/10 and v = y - 40, so y = 40 + A - 15B + (B/10)x
  const B = scientist.b;
  const A = scientist.a;
  return { a: 40 + A - 15 * B, b: B / 10, A, B };
})();

const CASES = [
  // warm-up and recap
  { q: 'For 4 pairs', keys: [exact(66 - (10 * 24) / 4)], wrongs: [exact(66 - 10 * 24)] },
  { q: 'The x values are 2, 3, 7 and 12', keys: [exact(S([2, 3, 7, 12], [2, 3, 7, 12]))], wrongs: [exact(sum([2, 3, 7, 12].map((x) => x * x)))] },
  // lesson 1
  { q: '(1, 4.5), (3, 6) and (5, 11)', keys: [exact(sum([[1, 4.5], [3, 6], [5, 11]].map(([x, y]) => (y - (3 + 1.2 * x)) ** 2)))], wrongs: [exact(sum([[1, 4.5], [3, 6], [5, 11]].map(([x, y]) => y - (3 + 1.2 * x))))] },
  // lesson 2
  { q: 'S_(xx)=50, S_(yy)=40 and S_(xy)=-35', keys: [exact(-35 / 50)], wrongs: [exact(-35 / 40)] },
  { q: 'gradient b=1.6', keys: [exact(30 - 1.6 * 12)], wrongs: [exact(12 - 1.6 * 30), exact(30 + 1.6 * 12)] },
  { q: 'The x values are 3, 5, 7, 9, 11', keys: [exact(line(...CHECK_DATA)[1])], wrongs: roundedWrongForms(S(...CHECK_DATA) / S(CHECK_DATA[1], CHECK_DATA[1]), { fraction: '27/37' }) },
  { q: 'For 6 pairs', keys: [exact(sixPairs.a)], wrongs: [exact(sixPairs.xbar - sixPairs.b * sixPairs.ybar)] },
  // lesson 3
  { q: 'For 15 cyclists', keys: [exact(64 + 3.2 * 22)], wrongs: [exact(3.2 * 22)] },
  { q: 'goes up by 8', keys: [exact(0.95 * 8)], wrongs: [exact(2.4 + 0.95 * 8)] },
  // lesson 4
  { q: 'Find the residual of the point (6, 27.9)', keys: [exact(27.9 - (40 - 2.5 * 6))], wrongs: [exact((40 - 2.5 * 6) - 27.9)] },
  { q: 'S_(xx)=20, S_(yy)=68', keys: [exact(rss(68, -30, 20))], wrongs: [exact(68 - -30 / 20)] },
  { q: 'Find the fifth residual', keys: [exact(-sum([1.3, -0.7, 0.4, -2.1]))], wrongs: [exact(sum([1.3, -0.7, 0.4, -2.1]))] },
  // lesson 5
  { q: 'u=x-1000', keys: [exact(5 - 0.03 * 1000)], wrongs: ['5', exact(5 + 0.03 * 1000)] },
  { q: 'u=frac(x, 10) and v=frac(y, 5)', keys: [exact((0.8 * 5) / 10)], wrongs: ['0.8', exact((0.8 * 10) / 5)] },
  { q: 'u=x-300 and v=frac(y-70, 2)', keys: [exact(2 * 1.4)], wrongs: ['1.4', exact(1.4 / 2)] },
  { q: 'u=x-20 and v=y-100', keys: [exact(100 + coded.a - 20 * coded.b)], wrongs: [exact(100 + coded.a)] },
  // lesson 6
  { q: 'S_(xx)=50, S_(yy)=75 and S_(xy)=48', keys: [exact(48 / 75)], wrongs: [exact(48 / 50)] },
  { q: 'gradient d=0.5', keys: [exact(20 - 0.5 * 26)], wrongs: [exact(26 - 0.5 * 20)] },
  { q: 'x=3.2+0.45y', keys: [exact(3.2 + 0.45 * 40)], wrongs: [exact(0.45 * 40)] },
  // flip it
  { q: 'y=4.5+2.2x', keys: [exact(4.5 + 2.2 * 7)], wrongs: [exact(2.2 * 7)] },
  { q: 'y=30-1.5x', keys: [exact(30 - 1.5 * 8 + -2.4)], wrongs: [exact(30 - 1.5 * 8 - -2.4)] },
  { q: 'y=6+0.5x', keys: [exact((14 - 6) / 0.5)], wrongs: [exact(6 + 0.5 * 14)] },
  // mixed review
  { q: 'For 5 pairs, &Sigma;x = 25', keys: [exact(mixed.a)], wrongs: [exact(mixed.xbar - mixed.b * mixed.ybar)] },
  { q: '(15, 8.3)', keys: [exact(8.3 - (1.8 + 0.4 * 15))], wrongs: [exact((1.8 + 0.4 * 15) - 8.3)] },
  { q: 'S_(xx)=9, S_(yy)=90', keys: [exact(rss(90, 24, 9))], wrongs: roundedWrongForms(90 - 24 / 9, { fraction: '262/3' }) },
  // exam style
  { q: 'Find the gradient b of the regression line of y on x. Type the answer', keys: [exact(beams.b)], wrongs: roundedWrongForms(beams.Sxy / beams.Syy, { fraction: '34/89' }) },
  { q: 'Find a, and write down', keys: [exact(beams.a)], wrongs: [exact(beams.xbar - beams.b * beams.ybar)] },
  { q: 'load of 3.5 kN', keys: [exact(beams.a + beams.b * 3.5)], wrongs: [exact(beams.b * 3.5)] },
  { q: 'between load and bending', keys: [sf(beams.Sxy / Math.sqrt(beams.Sxx * beams.Syy))], wrongs: [sf(beams.Sxy / (beams.Sxx * beams.Syy)), sf(beams.Sxy / (beams.Sxx * beams.Syy), 2)], figures: 3 },
  { q: 'One of the pairs is (20, 22.6)', keys: [exact(22.6 - (12.4 + 0.65 * 20))], wrongs: [exact(12.4 + 0.65 * 20 - 22.6)] },
  { q: '[Edexcel] Find the residual sum of squares. Type the answer', keys: [exact(rss(60, 26, 40))], wrongs: [exact(60 - 26 / 40)] },
  { q: 'gradient of the regression line of v on u', keys: [exact(scientist.b)], wrongs: [] },
  { q: 'Find the regression line of y on x in the form', keys: [exact(scientistA.a)], wrongs: [exact(40 + scientistA.A)] },
  { q: 'Find the gradient d of the regression line of x on y. Type the answer', keys: [exact(dogsD)], wrongs: [exact(DOGS.Sxy / DOGS.Sxx)] },
  { q: '64 cm tall', keys: [exact(DOGS.xbar - dogsD * DOGS.ybar + dogsD * 64)], wrongs: roundedWrongForms(dogsByYOnX, { fraction: '1384/51' }) },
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
  const lessonOne = [[0, 2], [2, 3], [4, 7]];
  const fadedTwo = fromSummary(FADED_TWO);
  // lesson 5: v = 3 + 0.5u with u = x - 50 and v = y/4, so y = 4(3 + 0.5(x - 50))
  const decodedB = 4 * 0.5;
  const decodedA = 4 * (3 - 0.5 * 50);
  assert.deepEqual(fadedBlanks, [
    [exact(1.5 + 1.5 * 2), exact(sum(lessonOne.map(([x, y]) => (y - (1.5 + 1.5 * x)) ** 2)))],
    [exact(fadedTwo.Sxx), exact(fadedTwo.Sxy), exact(fadedTwo.b), exact(fadedTwo.a)],
    [exact(14 + 6.5 * 4), exact(6.5 * 3)],
    [exact(5 + 1.5 * 4), exact(10.2 - (5 + 1.5 * 4))],
    [exact(decodedB), exact(decodedA)],
    [exact(32 / 80), exact(5 - (32 / 80) * 12)],
    [exact(50 - 30), exact((50 - 30) / 2.5)],
  ]);
  // the lesson 1 faded line is not that data's least squares line (which lesson 2 would give away), and fits worse
  const [lessonOneA, lessonOneB] = line(lessonOne.map(([x]) => x), lessonOne.map(([, y]) => y));
  assert.notDeepEqual([lessonOneA, lessonOneB], [1.5, 1.5]);
  const squaresFor = (a, b) => sum(lessonOne.map(([x, y]) => (y - (a + b * x)) ** 2));
  assert.ok(squaresFor(1.5, 1.5) > squaresFor(lessonOneA, lessonOneB));
  assert.deepEqual(lessonOne.map(([x, y]) => exact(y - (1.5 + 1.5 * x))), ['0.5', '-1.5', '-0.5']);
  assert.deepEqual([fadedTwo.xbar, fadedTwo.ybar], [3, 15]);
  // the lesson 6 faded summary is possible
  assert.ok(80 >= 32 ** 2 / 20);
});

// ---- the numbers in the teaching text, solutions and mark schemes ------------------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const fertiliserLine = line(...FERTILISER);
  const vans = fromSummary(VANS);
  const [roundA, roundB] = line(PARCELS, ROUND_MINUTES);
  const predicted = PARCELS.map((x) => roundA + roundB * x);
  const residuals = ROUND_MINUTES.map((y, i) => Number((y - predicted[i]).toFixed(9)));
  const codedU = LOAF_GRAMS.map((x) => (x - 200) / 10);
  const codedV = BAKE_MINUTES.map((y) => y - 30);
  const [codedA, codedB] = line(codedU, codedV);
  const [adultA, adultB] = line(HEIGHTS, ARM_SPANS);
  const [adultC, adultD] = line(ARM_SPANS, HEIGHTS);
  const fixed = (value) => exact(value);
  const printed = [
    // lesson 1: Asha's line and the least squares line
    `{m:0+1+1+0=${fixed(sum(FOUR_X.map((x, i) => (FOUR_Y[i] - (1 + 2 * x)) ** 2)))}}`,
    `{m:0.09+0.81+0.81+0.09=${fixed(sum(FOUR_X.map((x, i) => (FOUR_Y[i] - (0.5 + 2.2 * x)) ** 2)))}}`,
    `{m:1.5+1.5*2=4.5}, and {m:0.25+2.25+0.25=2.75}`,
    // lesson 2: Asha's four points by the formulae, then the farmer
    `the means are ${mean(FOUR_X)} and ${mean(FOUR_Y)}, {m:S_(xx)=${S(FOUR_X, FOUR_X)}} and {m:S_(xy)=${S(FOUR_X, FOUR_Y)}}, so {m:b=${line(FOUR_X, FOUR_Y)[1]}} and {m:a=${mean(FOUR_Y)}-${mean(FOUR_X) * line(FOUR_X, FOUR_Y)[1]}=${exact(line(FOUR_X, FOUR_Y)[0])}}`,
    `{m:bar(x)=${mean(FERTILISER[0])}} and the mean yield is {m:bar(y)=${fixed(mean(FERTILISER[1]))}}`,
    `{m:S_(xx)=400+100+0+100+400=${S(FERTILISER[0], FERTILISER[0])}}`, `so {m:S_(xy)=${fixed(S(...FERTILISER))}}`,
    `{m:b=frac(58, 1000)=${fixed(fertiliserLine[1])}}`, `{m:a=4.3-1.74=${fixed(fertiliserLine[0])}}`,
    `{m:S_(xx)=320-frac(48^2, 8)=320-288=${vans.Sxx}}`, `{m:S_(xy)=1260-1200=${vans.Sxy}}`, `{m:b=frac(60, 32)=${vans.b}}`,
    `{m:bar(x)=${vans.xbar}} and {m:bar(y)=${vans.ybar}}`, `{m:a=25-1.875*6=25-11.25=${vans.a}}`, `{m:y=13.75+1.875x}`,
    `{m:S_(xx)=40} and {m:S_(xy)=20+6+0+4+24=${S(...CHECK_DATA)}}`,
    `{m:S_(xx)=91-73.5=${sixPairs.Sxx}} and {m:S_(xy)=189-168=${sixPairs.Sxy}}, so {m:b=${sixPairs.b}}`,
    // lesson 3
    `{m:y=2.56+0.058*25=2.56+1.45=${fixed(fertiliserLine[0] + fertiliserLine[1] * 25)}}`,
    // lesson 4
    `the line predicts {m:20.8+2.6*8=${fixed(predicted[3])}} minutes`,
    `The line predicts ${predicted.slice(0, 5).map(fixed).join(', ')} and ${fixed(predicted[5])} for 2, 4, 6, 8, 10 and 12 parcels`,
    `the residuals are ${residuals.slice(0, 3).join(', ')}, {m:${residuals[3]}}, ${residuals[4]} and ${residuals[5]}`,
    `the squares are ${residuals.map((r) => fixed(r ** 2)).slice(0, 5).join(', ')} and ${fixed(residuals[5] ** 2)}, which add up to ${fixed(sum(residuals.map((r) => r ** 2)))}`,
    `{m:S_(xx)=${S(PARCELS, PARCELS)}}, {m:S_(yy)=${S(ROUND_MINUTES, ROUND_MINUTES)}} and {m:S_(xy)=${S(PARCELS, ROUND_MINUTES)}}`,
    `{m:frac(182^2, 70)=${fixed(182 ** 2 / 70)}}, so {m:"RSS"=500-473.2=${fixed(rss(500, 182, 70))}}`,
    `{m:5+1.5*4=11}, and the residual is {m:10.2-11=-0.8}`,
    // lesson 5
    `{m:bar(u)=${mean(codedU)}} and {m:bar(v)=${fixed(mean(codedV))}}`, `so {m:S_(uu)=${S(codedU, codedU)}}`,
    `so {m:S_(uv)=7.2+0.8+0-0.4+10.4=${fixed(S(codedU, codedV))}}`,
    `The gradient is {m:frac(18, 30)=${fixed(codedB)}} and the constant is {m:6.4-0.6*4=${fixed(codedA)}}`,
    `The line is {m:y=${fixed(line(LOAF_GRAMS, BAKE_MINUTES)[0])}+${fixed(line(LOAF_GRAMS, BAKE_MINUTES)[1])}x}`,
    `{m:S_(uu)=30-20=${coded.Sxx}} and {m:S_(uv)=52-40=${coded.Sxy}}, so the coded gradient is ${fixed(coded.b)} and the constant is {m:4-1.2*2=${fixed(coded.a)}}`,
    // lesson 6
    `{m:bar(x)=${mean(HEIGHTS)}} and {m:bar(y)=${mean(ARM_SPANS)}}`,
    `{m:S_(xx)=1+1+64+25+9+0=${S(HEIGHTS, HEIGHTS)}}`, `{m:S_(yy)=4+1+25+16+49+25=${S(ARM_SPANS, ARM_SPANS)}}`, `so {m:S_(xy)=${S(HEIGHTS, ARM_SPANS)}}`,
    `{m:b=frac(84, 100)=${fixed(adultB)}} and {m:a=168-0.84*170=${fixed(adultA)}}`,
    `{m:d=frac(84, 120)=${fixed(adultD)}} and {m:c=170-0.7*168=${fixed(adultC)}}`,
    // flip it and spot the mistake
    `{m:bar(y)=12+0.8*15=${fixed(12 + 0.8 * 15)}}`, `{m:15.5+1.3=${fixed(3.5 + 2 * 6 + 1.3)}}`,
    `{m:a=13-2*4=${13 - 2 * 4}}`, `so {m:y=${90 + 6 - (0.4 / 2) * 40}+0.2x}`,
    // exam style
    `{m:S_(xx)=180-160=${beams.Sxx}} and {m:S_(xy)=634-600=${beams.Sxy}}`, `{m:S_(yy)=2339-2250=${beams.Syy}}`,
    `{md:r=frac(34, sqrt(20*89))=frac(34, ${Math.sqrt(20 * 89).toFixed(6)})}`, `which is {m:${(34 / Math.sqrt(1780)).toFixed(6)}}`,
    `{m:frac(26^2, 40)=frac(676, 40)=${fixed(26 ** 2 / 40)}}`,
    `{m:S_(uu)=70-54=${scientist.Sxx}} and {m:S_(uv)=102-90=${scientist.Sxy}}`, `the coded line is {m:v=${fixed(scientistA.A)}+${fixed(scientistA.B)}u}`,
    `{m:c=24-0.425*60=${fixed(DOGS.xbar - dogsD * DOGS.ybar)}}`,
  ];
  for (const text of printed) assert.ok(page.includes(text), `the page should print: ${text}`);
  // the least squares line of the four points is the second line of lesson 1, with the smaller total
  assert.deepEqual(line(FOUR_X, FOUR_Y).map((v) => Number(v.toFixed(9))), [0.5, 2.2]);
  // the coded table is the coding of the loaf data, and decoding the coded line gives the uncoded line
  assert.deepEqual(codedU, [1, 2, 4, 5, 8]);
  assert.deepEqual(codedV, [4, 6, 7, 6, 9]);
  const [loafA, loafB] = line(LOAF_GRAMS, BAKE_MINUTES);
  assert.ok(Math.abs(loafB - codedB / 10) < 1e-9 && Math.abs(loafA - (30 + codedA - 20 * codedB)) < 1e-9);
  // the beams summary is the loads printed, and every summary on the page is possible
  assert.deepEqual([sum(BEAM_LOADS), sum(BEAM_LOADS.map((x) => x * x))], [BEAMS.sx, BEAMS.sxx]);
  assert.ok(beams.Syy >= beams.Sxy ** 2 / beams.Sxx);
  assert.ok(60 >= 26 ** 2 / 40 && DOGS.Syy >= DOGS.Sxy ** 2 / DOGS.Sxx && 68 >= 30 ** 2 / 20 && 90 >= 24 ** 2 / 9 && 500 >= 182 ** 2 / 70);
  for (const summary of [VANS, FADED_TWO, SIX_PAIRS, CODED_FIVE, MIXED, SCIENTIST]) assert.ok(fromSummary(summary).Sxx > 0, JSON.stringify(summary));
  // the residual sum of squares by both routes agrees for the courier
  assert.ok(Math.abs(sum(residuals.map((r) => r ** 2)) - rss(500, 182, 70)) < 1e-9);
  // Eve's decoding: y - 90 = 6 + 0.4(x - 40)/2
  assert.equal(90 + 6 - (0.4 / 2) * 40, 88);
});

test('no typed question is a worked or faded example turned round, or has its answer printed in one before it', () => {
  // every "name=value" in a {m:...} (the S sums, a, b, c, d and means), with faded blanks counted as printed values
  const NAME = '(S_\\(\\w+\\)|a|b|c|d|bar\\([xy]\\))';
  const assignmentsOf = (text) => [
    ...[...text.matchAll(new RegExp(`\\{m:${NAME}=(-?[\\d.]+)\\}`, 'g'))].map((m) => [m[1], Math.abs(Number(m[2]))]),
    ...[...text.matchAll(new RegExp(`\\{m:${NAME}=\\} <span class="blank" data-answers="(-?[\\d.]+)"`, 'g'))].map((m) => [m[1], Math.abs(Number(m[2]))]),
  ];
  // the numbers of a piece of the page above 1, leaving out the 2 of a squared sum and the 2 of a square in {m:...}
  const numbersOver1 = (html) => new Set((html.replace(/<mn>2<\/mn><\/msup>/g, '').replace(/\^2/g, '').replace(/<[^>]+>/g, ' ')
    .match(/-?\d+(?:\.\d+)?/g) ?? []).map((n) => Math.abs(Number(n))).filter((n) => n > 1));
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0], assignments: assignmentsOf(m[0]) }));
  assert.ok(workedBlocks.length >= 15);
  for (const q of typed) {
    const at = page.indexOf(q.block);
    const qtext = /<p class="qtext">([\s\S]*?)<\/p>/.exec(q.block)[1];
    const givens = assignmentsOf(qtext);
    const qNumbers = numbersOver1(qtext);
    for (const block of workedBlocks.filter((b) => b.at < at)) {
      const printedValues = block.assignments.map(([, value]) => value);
      const shared = givens.filter(([, value]) => printedValues.includes(value));
      assert.ok(shared.length < 3, `"${q.text.slice(0, 60)}" shares ${shared.map(([, v]) => v).join(', ')} with an earlier worked example`);
      // no worked example's data (its numbers before the steps) gives 3 or more of the question's numbers
      const setup = block.text.split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '');
      const setupNumbers = numbersOver1(setup);
      const common = [...qNumbers].filter((n) => setupNumbers.has(n));
      assert.ok(common.length < 3, `"${q.text.slice(0, 60)}" shares ${common.join(', ')} with an earlier worked example's data`);
    }
  }
});

test('no answer is printed in the teaching text before its question (Key ideas, figure captions)', () => {
  for (const q of typed) {
    const before = page.slice(0, page.indexOf(q.block));
    const keyIdeas = [...before.matchAll(/<div class="key">([\s\S]*?)<\/div>/g)].map((m) => m[1]).join(' ');
    const key = q.keys[0];
    if (Math.abs(Number(key)) < 2 && !key.includes('.')) continue;
    assert.doesNotMatch(keyIdeas, new RegExp(`(?<![\\d.])${key.replace('.', '\\.')}(?![\\d])`), `${key} is printed in a Key idea above "${q.text.slice(0, 50)}"`);
  }
});

// ---- mark schemes, board line, conventions, the figures -----------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 13);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [10, 4, 4, 5]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
});

test('the board line names the three boards, and each board-only lesson and question says who it is for', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the minor/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|Further Statistics 1/);
  assert.match(page, /<h2>4\. Residuals \[Edexcel, MEI\]<\/h2>\s*<p>This lesson is for Edexcel and OCR MEI; the residual sum of squares at the end is for Edexcel\. OCR A does not mention residuals/);
  assert.match(page, /<h2>5\. Coded data \[OCR A\]<\/h2>\s*<p>This lesson is for OCR A/);
  assert.match(page, /<h2>6\. The line of x on y, and which line to use \[OCR A, MEI\]<\/h2>\s*<p>This lesson is for OCR MEI[^<]*Edexcel leaves it out/);
  assert.match(page, /<h3>Question 2 \(4 marks\) \[Edexcel, MEI\]<\/h3>/);
  assert.match(page, /<h3>Question 3 \(4 marks\) \[OCR A\]<\/h3>/);
  assert.match(page, /<h3>Question 4 \(5 marks\) \[OCR A, MEI\]<\/h3>/);
  // every residual sum of squares question is marked [Edexcel]
  for (const q of typed.filter((x) => /residual sum of squares/.test(x.text))) assert.match(q.text, /\[Edexcel\]/);
});

test('the letters keep one meaning each, the course is not called a book, and the page uses no table', () => {
  assert.doesNotMatch(page, /y=mx\+c/, 'c is the constant of the line of x on y, not the Pure intercept');
  assert.doesNotMatch(page, /\{m:[^}]*rho/);
  // c and d appear only from lesson 6 on
  const lessonSix = page.indexOf('<h2>6. ');
  assert.doesNotMatch(page.slice(page.indexOf('{/page-facts}'), lessonSix), /\{m:(c|d)[=}]/);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i);
  assert.doesNotMatch(page, /\{table-/);
  assert.doesNotMatch(page, /\b(just|simply|easy|obviously|clearly)\b/i);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page links back to the product moment page and the A-level Statistics bivariate page', () => {
  assert.match(page, /<a href="product-moment-correlation\.html">/);
  assert.match(page, /<a href="\.\.\/a-level-statistics\/bivariate\.html">/);
});

test('the glossary terms are the page words this topic owns, and every term is used on the page', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the figures are drawn from the page\'s data, with each line the data\'s own least squares line', () => {
  const pointsOf = (svg) => [...svg.matchAll(/<circle class="pt" data-x="(-?[\d.]+)" data-y="(-?[\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const squares = FIGURES['regression-squares']();
  // the four points under each of the two lines, and squares whose sides are the distances to that line
  const fourPoints = FOUR_X.map((x, i) => [x, FOUR_Y[i]]);
  assert.deepEqual(pointsOf(squares), [...fourPoints, ...fourPoints]);
  const distancesOf = (panel) => [...squares.matchAll(new RegExp(`data-panel="${panel}" data-distance="([^"]*)"`, 'g'))].map((m) => Number(m[1]));
  assert.deepEqual([distancesOf(1), distancesOf(2)], [[-1, 1], [0.3, -0.9, 0.9, -0.3]]);
  for (const [panel, total] of [[1, 2], [2, 1.8]]) {
    assert.equal(Number(distancesOf(panel).reduce((sum, distance) => sum + distance * distance, 0).toFixed(6)), total);
    assert.ok(squares.includes(`total area ${total}<`), `panel ${panel} prints its total`);
  }
  assert.match(squares, /data-line-a="0.5" data-line-b="2.2"/);
  const residualPlot = FIGURES['regression-residual-plot']();
  assert.deepEqual(pointsOf(residualPlot), [[2, 0], [4, 0.8], [6, 1.6], [8, -4.6], [10, 1.2], [12, 1]]);
  const decoded = FIGURES['regression-decoded']();
  assert.deepEqual(pointsOf(decoded), LOAF_GRAMS.map((x, i) => [x, BAKE_MINUTES[i]]));
  assert.match(decoded, /data-line-a="22" data-line-b="0.06"/);
  const both = FIGURES['regression-both-lines']();
  assert.deepEqual(pointsOf(both), HEIGHTS.map((x, i) => [x, ARM_SPANS[i]]));
  assert.match(both, /data-line-a="25.2" data-line-b="0.84"/);
  assert.match(both, /data-line-c="52.4" data-line-d="0.7"/);
  assert.match(both, /data-mean-point="170,168"/);
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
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

// ---- the review fixes (wording, order, board tags, figure labels) -------------------------------------------------
test('the page says numerator and denominator, never "on the top" or "on the bottom"', () => {
  assert.doesNotMatch(page, /\bon the (top|bottom)\b/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(top|bottom)\b/i);
});

test('figure 1 comes after the worked example, and its caption names the least squares line it draws', () => {
  const figureAt = page.indexOf('{fig:regression-squares}');
  assert.ok(figureAt > page.indexOf('<h3>Worked example: two lines for the four points</h3>'));
  assert.ok(figureAt < page.indexOf('<h3>Now you finish it</h3>'));
  const caption = /\{fig:regression-squares\}<figcaption>([\s\S]*?)<\/figcaption>/.exec(page)[1];
  const [a, b] = line(FOUR_X, FOUR_Y).map((v) => Number(v.toFixed(9)));
  assert.ok(caption.includes(`least squares line {m:y=${a}+${b}x}`), caption);
});

test('the least squares question says another line has a sum of more than the smallest', () => {
  const block = questions.find((q) => q.text.includes('a sum of squared vertical distances of 7.3')).block;
  assert.match(block, /<li data-correct>More than 7\.3<\/li>/);
  assert.match(block, /<li data-why="[^"]+">Less than 7\.3<\/li>/);
  assert.match(block, /<li data-why="[^"]+">It could be more or less than 7\.3<\/li>/);
  assert.match(block, /so another line&rsquo;s sum is more than 7\.3/);
});

test('the residual and coding parts outside their lessons carry their boards', () => {
  const tagged = (fragment, tag) => {
    const block = questions.find((q) => q.text.includes(fragment)).block;
    assert.match(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1], new RegExp(`^${tag.replace(/[[\]]/g, '\\$&')} `), fragment);
  };
  tagged('y=30-1.5x', '[Edexcel, MEI]');
  tagged('Dee says', '[Edexcel, MEI]');
  tagged('(15, 8.3)', '[Edexcel, MEI]');
  tagged('Cal says', '[OCR A, MEI]');
  tagged('Eve says', '[OCR A]');
  assert.match(page, /<h3>Worked example: from a residual to the data \[Edexcel, MEI\]<\/h3>/);
  const flip = page.slice(page.indexOf('<h2>Flip it'), page.indexOf('<h3>Worked example: the missing mean</h3>'));
  assert.equal((flip.match(/for Edexcel and OCR MEI/g) ?? []).length, 2, 'the Backwards panel and the Key idea both say it');
});

test('the letters paragraph maps Pure\'s m and c, and the Why it works gives the reason for the smallest value', () => {
  assert.match(page, /\(Pure&rsquo;s \{m:m\} and \{m:c\} are \{m:b\} and \{m:a\} here; on this page \{m:c\} is used only in lesson 6\)/);
  assert.match(page, /completing the square/i);
  assert.doesNotMatch(page, /used car/i);
});

test('each label of the two-lines figure is nearer its own line than the other line', () => {
  const both = FIGURES['regression-both-lines']();
  const labels = [...both.matchAll(/class="svg-t small line-label"[^>]*>([^<]+)</g)].map((m) => m[1]);
  assert.deepEqual(labels, ['y on x', 'x on y']);
  const [a, b] = line(HEIGHTS, ARM_SPANS);
  const [c, d] = line(ARM_SPANS, HEIGHTS);
  // distance from (x, y) to y = a + bx, and to x = c + dy, in data units (both axes span 20 cm)
  const toYOnX = ([x, y]) => Math.abs(a + b * x - y) / Math.hypot(1, b);
  const toXOnY = ([x, y]) => Math.abs(c + d * y - x) / Math.hypot(1, d);
  const at = Object.fromEntries(LINE_LABELS.map((label) => [label.text, label.at]));
  assert.ok(toYOnX(at['y on x']) < toXOnY(at['y on x']) / 2, 'y on x is much nearer its own line');
  assert.ok(toXOnY(at['x on y']) < toYOnX(at['x on y']) / 2, 'x on y is much nearer its own line');
  assert.match(page, /\{fig:regression-both-lines\}<figcaption>[^<]*dashed: y on x; solid: x on y/);
});

test('the added figures: the courier\u2019s residuals add up to nothing, and the arch\u2019s are below, above and below again', () => {
  const courier = FIGURES['regression-courier']();
  assert.deepEqual([numberDataOf(courier, 'line-a'), numberDataOf(courier, 'line-b')], [[20.8], [2.6]]);
  const residuals = numberDataOf(courier, 'residual');
  residuals.forEach((residual, i) => assert.ok(isClose(residual, ROUND_MINUTES[i] - 20.8 - 2.6 * PARCELS[i]), `round ${i + 1}`));
  const arch = numberDataOf(FIGURES['regression-residual-arch'](), 'y');
  for (const list of [residuals, arch]) assert.ok(isClose(list.reduce((sum, residual) => sum + residual, 0), 0));
  assert.deepEqual([arch[0], arch[3], arch.at(-1)].map(Math.sign), [-1, 1, -1]);
});
