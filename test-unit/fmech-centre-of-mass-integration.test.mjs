// The Centre of mass of a lamina by integration topic page
// (src/pages/courses/further-mechanics/centre-of-mass-integration.html): every answer key, every wrong-answer value,
// every faded blank and the numbers printed in the teaching text are recomputed here. The centres of mass are worked
// out by numerical integration (Simpson's rule) of each region's own curves, not by the closed forms the page uses, so
// a slip in the page's algebra cannot hide in the test. The page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, hillCurve } from '../src/book/fmech/figures/centre-of-mass-integration.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/centre-of-mass-integration.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/centre-of-mass-integration.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'centre-of-mass-integration.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent numerical integration ---------------------------------------------------------------------------
const SIMPSON_STEPS = 20000;
/** Simpson's rule for the integral of f from a to b. */
function integrate(f, a, b) {
  const h = (b - a) / SIMPSON_STEPS;
  let sum = f(a) + f(b);
  for (let i = 1; i < SIMPSON_STEPS; i += 1) sum += f(a + i * h) * (i % 2 === 1 ? 4 : 2);
  return (sum * h) / 3;
}
const ground = () => 0;
/** The area, x bar and y bar of the uniform lamina between upper(x) and lower(x) from a to b. */
function centroid(upper, lower, a, b) {
  const area = integrate((x) => upper(x) - lower(x), a, b);
  return {
    area,
    momentY: integrate((x) => x * (upper(x) - lower(x)), a, b),
    momentX: integrate((x) => (upper(x) ** 2 - lower(x) ** 2) / 2, a, b),
    xBar: integrate((x) => x * (upper(x) - lower(x)), a, b) / area,
    yBar: integrate((x) => (upper(x) ** 2 - lower(x) ** 2) / 2, a, b) / area,
  };
}
const under = (curve, a, b) => centroid(curve, ground, a, b);
/** The slip "no half": the integral of y squared over the area. */
const yBarWithoutHalf = (upper, lower, a, b) => 2 * centroid(upper, lower, a, b).yBar;
/** The slip "half the square of the difference" between two curves. */
const yBarHalfSquareOfDifference = (upper, lower, a, b) => integrate((x) => (upper(x) - lower(x)) ** 2 / 2, a, b) / integrate((x) => upper(x) - lower(x), a, b);
/** Solves f(t) = target for t in [low, high] by bisection (f increasing). */
function solve(f, target, low, high) {
  for (let i = 0; i < 200; i += 1) {
    const middle = (low + high) / 2;
    if (f(middle) < target) low = middle; else high = middle;
  }
  return (low + high) / 2;
}
/** Strips of equal width, each as high as the curve at its middle: [area, x of centre]. */
const midpointStrips = (curve, a, b, count) => Array.from({ length: count }, (_, i) => {
  const width = (b - a) / count;
  const middle = a + width * (i + 0.5);
  return [curve(middle) * width, middle];
});
const stripXBar = (strips) => strips.reduce((sum, [area, x]) => sum + area * x, 0) / strips.reduce((sum, [area]) => sum + area, 0);

const exactText = (value) => String(Number(value.toFixed(6)));
const threeSignificantFigures = (value) => value.toPrecision(3);
/** A wrong value next to a 3 s.f. key: written exactly when it has 3 significant figures or fewer (1.5, not 1.50). */
const wrongNextToRounded = (value) => (Number(exactText(value)) === Number(value.toPrecision(3)) ? exactText(value) : value.toPrecision(3));
const degrees = (radians) => (radians * 180) / Math.PI;

const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    opening,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, ''),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
  };
});
const typed = questions.filter((q) => q.keys !== null);

// the regions used more than once
const examOne = under((x) => x ** 1.5, 0, 4);
const examTwo = under(Math.sin, 0, Math.PI);
const examThree = under((x) => 16 - x * x, 0, 4);
const examFourYBar = (k) => centroid((x) => k * x, (x) => x * x, 0, k).yBar;
const examFourK = solve(examFourYBar, 3.6, 0.5, 6);

/** sig: the key (and the wrong values) are rounded to 3 significant figures; otherwise all are exact. */
const CASES = [
  // warm-up
  { q: 'Work out int(0, 3) x^2 dx', keys: [integrate((x) => x * x, 0, 3)], wrongs: [27] },
  { q: 'One has area 6 square metres', keys: [(6 * 1 + 2 * 7) / 8], wrongs: [(1 + 7) / 2] },
  { q: 'int(0, 2) (3x^2+1) dx', keys: [integrate((x) => 3 * x * x + 1, 0, 2)], wrongs: [integrate((x) => 3 * x * x, 0, 2)] },
  { q: 'int(0, frac(pi, 2)) sin x dx', keys: [integrate(Math.sin, 0, Math.PI / 2)], wrongs: [-integrate(Math.sin, 0, Math.PI / 2)] },
  // lesson 1
  { q: 'three rectangular strips, each 2 metres wide', keys: [stripXBar([[10, 1], [6, 3], [4, 5]])], wrongs: [3] },
  { q: 'under y = x&sup2; + 1 from x = 0 to x = 3', keys: [stripXBar(midpointStrips((x) => x * x + 1, 0, 3, 3))], sig: true, wrongs: [1.5] },
  // lesson 2
  { q: 'region under y = 4x. Find the mass', keys: [3 * 4 * 1.5 * 0.2], wrongs: [3 * 4 * 1.5] },
  { q: 'centre of the thin strip at x = 3', keys: [(3 * 3 + 5) / 2], wrongs: [3 * 3 + 5] },
  { q: 'moment of this strip about the y-axis', keys: [8 * 2 * 2.5 * 0.1 * 2.5], wrongs: [8 * 2 * 2.5 * 0.1] },
  // lesson 3
  { q: 'under y = x&sup2; from x = 0 to x = 5, in metres. Find the x-coordinate', keys: [under((x) => x * x, 0, 5).xBar], wrongs: [2.5] },
  { q: 'under y = x&sup2; + 2 from x = 0 to x = 3', keys: [under((x) => x * x + 2, 0, 3).xBar], wrongs: [1.5, under((x) => x * x + 2, 0, 3).momentY / 3] },
  { q: 'under y = x&sup3; + 1 from x = 0 to x = 2', keys: [under((x) => x ** 3 + 1, 0, 2).xBar], wrongs: [1] },
  // lesson 4
  { q: 'under y = x&sup2; from x = 0 to x = 4, in metres. Find the y-coordinate', keys: [under((x) => x * x, 0, 4).yBar], wrongs: [yBarWithoutHalf((x) => x * x, ground, 0, 4)] },
  { q: 'under y = &radic;x from x = 0 to x = 9', keys: [under(Math.sqrt, 0, 9).yBar], wrongs: [yBarWithoutHalf(Math.sqrt, ground, 0, 9)] },
  { q: 'under y = 3 + x from x = 0 to x = 3', keys: [under((x) => 3 + x, 0, 3).yBar], sig: true, wrongs: [yBarWithoutHalf((x) => 3 + x, ground, 0, 3)] },
  // lesson 5
  { q: 'under y = 3x &minus; x&sup2;', keys: [under((x) => 3 * x - x * x, 0, 3).yBar], wrongs: [yBarWithoutHalf((x) => 3 * x - x * x, ground, 0, 3)] },
  { q: 'under y = 5x &minus; x&sup2;', keys: [Math.hypot(under((x) => 5 * x - x * x, 0, 5).xBar, under((x) => 5 * x - x * x, 0, 5).yBar)], sig: true, wrongs: [under((x) => 5 * x - x * x, 0, 5).xBar + under((x) => 5 * x - x * x, 0, 5).yBar] },
  // lesson 6
  { q: 'between y = x&sup2; and y = x&sup3;', keys: [centroid((x) => x * x, (x) => x ** 3, 0, 1).xBar], wrongs: [0.5, centroid((x) => x * x, (x) => x ** 3, 0, 1).momentY / 1] },
  { q: 'between the line y = 9 and the curve', keys: [centroid(() => 9, (x) => x * x, 0, 3).yBar], wrongs: [yBarHalfSquareOfDifference(() => 9, (x) => x * x, 0, 3)] },
  // lesson 7
  { q: 'under y = 1.5x from x = 0 to x = 4', keys: [under((x) => 1.5 * x, 0, 4).yBar], wrongs: [6 / 2] },
  { q: 'quarter circle of radius 6 metres', keys: [under((x) => Math.sqrt(Math.max(0, 36 - x * x)), 0, 6).xBar], sig: true, wrongs: [3] },
  { q: 'semicircle of radius 4 metres', keys: [under((x) => Math.sqrt(Math.max(0, 16 - x * x)), -4, 4).yBar], sig: true, wrongs: [yBarWithoutHalf((x) => Math.sqrt(Math.max(0, 16 - x * x)), ground, -4, 4)] },
  // flip it
  { q: 'The x-coordinate of its centre of mass is 4.5', keys: [solve((a) => under((x) => x * x, 0, a).xBar, 4.5, 1, 20)], wrongs: [2 * 4.5] },
  { q: 'under y = k&radic;x from x = 0 to x = 16', keys: [solve((k) => under((x) => k * Math.sqrt(x), 0, 16).yBar, 4.5, 0.1, 10)], wrongs: [solve((k) => yBarWithoutHalf((x) => k * Math.sqrt(x), ground, 0, 16), 4.5, 0.1, 10)] },
  { q: 'The x-coordinate of its centre of mass is 3. Find a', keys: [solve((a) => under(Math.sqrt, 0, a).xBar, 3, 1, 20)], wrongs: [2 * 3] },
  // mixed review
  { q: 'under y = &radic;x from x = 1 to x = 4', keys: [under(Math.sqrt, 1, 4).xBar], sig: true, wrongs: [2.5] },
  { q: 'under y = e<sup>x</sup>', keys: [under(Math.exp, 0, 1).yBar], sig: true, wrongs: [yBarWithoutHalf(Math.exp, ground, 0, 1)] },
  { q: 'between the line y = 1 and the curve', keys: [centroid(() => 1, (x) => x * x, -1, 1).yBar], wrongs: [yBarHalfSquareOfDifference(() => 1, (x) => x * x, -1, 1)] },
  { q: 'The y-coordinate of its centre of mass is 14.7', keys: [solve((a) => under((x) => x * x, 0, a).yBar, 14.7, 0.5, 20)], sig: false, wrongs: [threeSignificantFigures(solve((a) => yBarWithoutHalf((x) => x * x, ground, 0, a), 14.7, 0.5, 20))], wrongsAreText: true },
  // exam question 1
  { q: '[2 marks] Find the area of the lamina', keys: [examOne.area], wrongs: [4 ** 2.5] },
  { q: 'Find the x-coordinate of the centre of mass of the lamina, in metres, to 3 significant figures', keys: [examOne.xBar], sig: true, wrongs: [2] },
  { q: '[3 marks] Find the y-coordinate of the centre of mass of the lamina', keys: [examOne.yBar], wrongs: [2 * examOne.yBar] },
  // exam question 2
  { q: 'Find the area under the sine curve', keys: [examTwo.area], wrongs: [0] },
  { q: 'by symmetry. Find the y-coordinate', keys: [examTwo.yBar], sig: true, wrongs: [2 * examTwo.yBar] },
  // exam question 3
  { q: '[3 marks] Find the x-coordinate of the centre of mass of the lamina, in metres. Type the answer exactly', keys: [examThree.xBar], wrongs: [2] },
  { q: 'height of the centre of mass above the x-axis', keys: [examThree.yBar], wrongs: [2 * examThree.yBar] },
  { q: 'hung freely from O', keys: [degrees(Math.atan2(examThree.yBar, examThree.xBar))], sig: true, wrongs: [degrees(Math.atan2(examThree.xBar, examThree.yBar))] },
  // exam question 4
  { q: '[5 marks] Find k', keys: [examFourK], wrongs: [solve((k) => 2 * examFourYBar(k), 3.6, 0.5, 6)], sigWrongs: true },
  { q: 'The lamina has a mass of 9 kilograms', keys: [9 / centroid((x) => examFourK * x, (x) => x * x, 0, examFourK).area], wrongs: [centroid((x) => examFourK * x, (x) => x * x, 0, examFourK).area / 9] },
];

const questionOf = (testCase) => typed.filter((q) => q.text.includes(testCase.q));

test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = typed.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q.slice(0, 70)}`, () => {
    const [question] = questionOf(testCase);
    const written = (value) => (testCase.sig ? threeSignificantFigures(value) : exactText(value));
    assert.deepEqual(question.keys, testCase.keys.map(written), 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        // a relative rounding-edge check: the digits after the third significant figure are clearly not a half
        const scaled = Math.abs(value) / 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const fraction = scaled - Math.floor(scaled);
        assert.ok(Math.abs(fraction - 0.5) > 0.05, `${value} is too close to a rounding boundary to be clearly rounded`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongsAreText ? testCase.wrongs : testCase.wrongs.map(testCase.sigWrongs || testCase.sig ? wrongNextToRounded : written);
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('no two keys in a check set are alike', () => {
  const sections = page.split(/(?=<section)/).filter((section) => /<section class="ckw"/.test(section));
  assert.equal(sections.length, 10);
  for (const section of sections) {
    const keys = [...section.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, `${/<h2>([^<]*)/.exec(section)?.[1]}: ${keys.join(', ')}`);
    if (!/Warm-up/.test(section)) assert.ok(keys.length + [...section.matchAll(/data-type="mc"/g)].length >= 4, 'a check set has 4 to 6 questions');
  }
});

// ---- the multiple-choice questions -----------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 16);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('the spot-the-mistake corrections are the recomputed values', () => {
  assert.equal(exactText(under((x) => x * x, 0, 8).xBar), '6');
  const beth = under((x) => x + 1, 0, 2);
  assert.equal(threeSignificantFigures(2 * beth.yBar), '2.17');
  assert.equal(threeSignificantFigures(beth.yBar), '1.08');
  const chen = under((x) => 4 - x, 0, 4);
  assert.equal(threeSignificantFigures(chen.momentY / 4), '2.67');
  assert.equal(threeSignificantFigures(chen.xBar), '1.33');
  assert.equal(exactText(chen.area), '8');
  const dev = under((x) => x ** 3, 0, 1);
  assert.equal(exactText((5 * dev.momentY) / dev.area), '4');
  assert.equal(exactText(dev.xBar), '0.8');
  for (const text of ['frac(26, 3)', '2.17', '1.08', 'frac(32, 3)', '2.67', '1.33', '0.8', 'frac(512, 3)', '1024']) assert.ok(page.includes(text), text);
});

// ---- the faded examples ----------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const tenMinus = midpointStrips((x) => 10 - x * x, 0, 3, 3);
  const cube = under((x) => x ** 3, 0, 2);
  const onePlus = under((x) => 1 + x * x, 0, 3);
  const twelve = under((x) => 12 - 3 * x * x, -2, 2);
  const between = centroid((x) => 4 * x, (x) => x ** 3, 0, 2);
  const triangle = under((x) => 8 - 2 * x, 0, 4);
  assert.deepEqual(fadedBlanks, [
    [exactText(tenMinus.reduce((sum, [area]) => sum + area, 0)), exactText(tenMinus.reduce((sum, [area, x]) => sum + area * x, 0)), threeSignificantFigures(stripXBar(tenMinus))],
    [exactText(12 - 9), exactText(5 * 3 * 0.1), exactText(3 / 2)],
    [exactText(cube.area), exactText(cube.momentY), exactText(cube.xBar)],
    [threeSignificantFigures(cube.momentX), threeSignificantFigures(cube.yBar)],
    [exactText(onePlus.area), exactText(2 * onePlus.momentX), exactText(onePlus.yBar)],
    [exactText(Math.abs(twelve.xBar) < 1e-9 ? 0 : twelve.xBar), exactText(twelve.area), exactText(2 * twelve.momentX), exactText(twelve.yBar)],
    [exactText(between.area), threeSignificantFigures(between.momentY), threeSignificantFigures(between.xBar)],
    [exactText(triangle.area), threeSignificantFigures(triangle.xBar), threeSignificantFigures(triangle.yBar)],
    [exactText(5 * 2), exactText(solve((a) => under((x) => x ** 3, 0, a).xBar, 2, 0.5, 10))],
  ]);
});

// ---- the numbers in the teaching text -----------------------------------------------------------------------------
test('the numbers printed in the examples and check-lines are the recomputed ones', () => {
  const fourStrips = midpointStrips((x) => (x * x) / 4, 0, 4, 4);
  const quarterExact = under((x) => (x * x) / 4, 0, 4);
  const threeSquared = under((x) => 3 * x * x, 0, 2);
  const root = under(Math.sqrt, 0, 4);
  const hill = under((x) => 8 * x - 2 * x * x, 0, 4);
  const lens = centroid((x) => 2 * x, (x) => x * x, 0, 2);
  const triangle = under((x) => x / 2, 0, 6);
  const quarterCircle = under((x) => Math.sqrt(Math.max(0, 9 - x * x)), 0, 3);
  const flipPower = solve((a) => under((x) => x ** 4, 0, a).xBar, 2.5, 0.5, 10);
  const flipConstant = solve((k) => under((x) => k * x * x, 0, 2).yBar, 6, 0.1, 20);
  const printed = [
    // lesson 1
    fourStrips.reduce((sum, [area]) => sum + area, 0), fourStrips.reduce((sum, [area, x]) => sum + area * x, 0), stripXBar(fourStrips),
    // lesson 2
    7 * 0.05, 6 * 7 * 0.05,
    // lessons 3 and 4
    quarterExact.momentY, quarterExact.xBar, threeSquared.area, threeSquared.momentY, threeSquared.xBar, threeSquared.momentX, threeSquared.yBar,
    root.xBar, root.momentX, root.yBar,
    // lessons 5 to 7
    hill.yBar, lens.xBar, lens.yBar, triangle.area, triangle.momentY, triangle.xBar, triangle.momentX, triangle.yBar,
    quarterCircle.momentY, quarterCircle.xBar, quarterCircle.momentX,
    // flip it
    flipPower, flipConstant, under((x) => flipConstant * x * x, 0, 2).momentX,
  ];
  printed.forEach((value, position) => { if (Number.isNaN(value)) assert.fail(`entry ${position} is NaN`); });
  for (const value of printed) {
    const texts = [exactText(value), String(Number(value.toFixed(4))), String(Number(value.toFixed(2)))];
    assert.ok(texts.some((text) => page.includes(text)), `${exactText(value)} (index ${printed.indexOf(value)}) is printed on the page`);
  }
  // the exact values that drive the worked examples
  assert.equal(exactText(quarterExact.xBar), '3');
  assert.equal(exactText(threeSquared.yBar), '3.6');
  assert.equal(exactText(root.xBar), '2.4');
  assert.equal(exactText(root.yBar), '0.75');
  assert.equal(exactText(hill.xBar), '2');
  assert.equal(exactText(lens.xBar), '1');
  assert.equal(exactText(triangle.xBar), '4');
  assert.ok(Math.abs(quarterCircle.xBar - 4 / Math.PI) < 1e-4);
  assert.ok(Math.abs(quarterCircle.yBar - 4 / Math.PI) < 1e-4);
  assert.equal(exactText(flipPower), '3');
  assert.equal(exactText(flipConstant), '5');
  // the quarter circle agrees with the booklet's sector result, measured along the line of symmetry
  const alpha = Math.PI / 4;
  assert.ok(Math.abs(((2 * 3 * Math.sin(alpha)) / (3 * alpha)) * Math.cos(alpha) - quarterCircle.xBar) < 1e-4);
});

// ---- mark schemes, board lines, wording, the figures ------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 10);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 8 + 7 + 9 + 7);
  for (const [heading, marks] of [['Question 1 (8 marks)', 8], ['Question 2 (7 marks)', 7], ['Question 3 (9 marks)', 9], ['Question 4 (7 marks)', 7]]) assert.ok(page.includes(heading), `${heading} (${marks})`);
});

test('the page names its board lines, needs no gravity and has no "Just enough" box', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AQA \(ME3, A-level only\), Edexcel Further Mechanics 2 \(3\.1, A-level only\), OCR A \(6\.04, A-level only\) and OCR MEI \(in the major only/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /not in Edexcel&rsquo;s AS Further Mechanics 2, and MEI has it in the major only/);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  assert.doesNotMatch(page, /just-enough/);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), ['centre-of-mass-laminas', 'al:definite-integrals', 'al:area-between-curves', 'al:integration-standard']);
});

test('the hanging part of question 3 states the hanging fact it needs, so it does not lean on another topic', () => {
  assert.match(page, /When a lamina hangs freely from a point, its centre of mass is vertically below that point\./);
});

test('the page has seven numbered lessons, a Why it works and a Flip it', () => {
  assert.deepEqual([...page.matchAll(/<h2>(\d)\. /g)].map((m) => m[1]), ['1', '2', '3', '4', '5', '6', '7']);
  assert.match(page, /<h2>Why it works<\/h2>[\s\S]*thin uniform rod standing on the axis/);
  assert.match(page, /<h2>Flip it: /);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page words are the glossary ids, in order, and every term is used', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the figures are drawn from the curves the page states', () => {
  const names = Object.keys(FIGURES);
  assert.equal(names.length, 7);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const pointsOf = (svg) => [...svg.matchAll(/data-points="([^"]*)"/g)].map((m) => m[1].split(' ').map((pair) => pair.split(',').map(Number)));
  const onCurve = (points, curve) => points.filter(([, y]) => y !== 0).every(([x, y]) => Math.abs(y - curve(x)) < 1e-5);
  const four = FIGURES['centre-of-mass-integration-four-strips']();
  assert.ok(onCurve(pointsOf(four)[0], (x) => (x * x) / 4), 'the four-strip region is under y = x^2 / 4');
  assert.deepEqual([...four.matchAll(/data-particle="([^"]*)" data-at="([^"]*)"/g)].map((m) => m[2]), ['0.5,0.03125', '1.5,0.28125', '2.5,0.78125', '3.5,1.53125'], 'each strip centre is half way up its strip');
  const strip = FIGURES['centre-of-mass-integration-strip']();
  assert.ok(onCurve(pointsOf(strip)[0], Math.sqrt));
  assert.match(strip, new RegExp(`data-particle="C" data-at="2.5,${Number((Math.sqrt(2.5) / 2).toFixed(6))}"`));
  const between = FIGURES['centre-of-mass-integration-between']();
  assert.match(between, /data-mark="G" data-at="1,1.6"/);
  assert.match(between, /data-particle="C" data-at="0.8,1.12"/, 'the strip centre is at the mean of 1.6 and 0.64');
  const quarter = FIGURES['centre-of-mass-integration-quarter-circle']();
  assert.match(quarter, new RegExp(`data-mark="G" data-at="${Number((4 / Math.PI).toFixed(6))},${Number((4 / Math.PI).toFixed(6))}"`));
  // a figure on a question carries no centre of mass and no answer
  const questionFigure = FIGURES['centre-of-mass-integration-q-exam']();
  assert.doesNotMatch(questionFigure, /data-mark=|lamina-mark/);
  assert.ok(onCurve(pointsOf(questionFigure)[0], (x) => 16 - x * x));
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
    for (const q of typed) for (const key of q.keys) if (Number(key) >= 10 || !Number.isInteger(Number(key))) assert.doesNotMatch(ladder.replace(/<[^>]+>/g, ' '), new RegExp(`(?<![\\d.])${key.replace('.', '\\.')}(?![\\d])`), `a ladder prints the key ${key}`);
  }
});

test('the "type it like" sample in the accuracy notes is not a key', () => {
  const sample = /as in (-?\d+(?:\.\d+)?)/.exec(TOPIC_EXTRAS.facts.accuracyNotes)?.[1];
  assert.ok(sample, 'the notes give a sample');
  for (const q of typed) assert.ok(!q.keys.includes(sample), `${sample} is a key`);
});

test('the page keeps the course letters: no P or Q particles, no "book", no "centrifugal"', () => {
  const text = fullPage.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /centrifugal/i);
  assert.doesNotMatch(fullPage, /\{m:[PQ]\}/);
});

test('the four-strip table, the lesson 2 worked example and the defined letters (batch 7 review)', () => {
  // the table under the four-strip example is the midpoint strips of y = x^2 / 4
  const strips = midpointStrips((x) => (x * x) / 4, 0, 4, 4);
  const table = /<caption>The four strips under y = x squared over 4<\/caption>([\s\S]*?)<\/table>/.exec(fullPage)[1];
  const cells = [...table.matchAll(/<t[dh][^>]*>([^<]*)<\/t[dh]>/g)].map((m) => m[1]);
  for (const [area, x] of strips) for (const value of [x, area, area * x]) assert.ok(cells.includes(String(value)), `${value} is in the table`);
  assert.ok(cells.includes('5.25') && cells.includes('15.5'));
  // lesson 2: rho = 4, y = 10 - 2x, the strip at x = 3 of width 0.1
  const height = 10 - 2 * 3;
  const mass = 4 * height * 0.1;
  for (const value of [height, height * 0.1, mass, height / 2, mass * 3, mass * (height / 2)]) assert.ok(fullPage.includes(exactText(value)), `${exactText(value)} is printed in the strip example`);
  // every letter the page uses is defined in its letters paragraph
  const letters = /<p><b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(fullPage)[1];
  for (const letter of ['{m:a_1}', '{m:a_2}', '{m:c}', '{m:t}', '{m:a}', '{m:k}']) assert.ok(letters.includes(letter), `${letter} is defined`);
  // ladders and messages say "upper limit" and "lower limit"
  assert.doesNotMatch(fullPage, /top limit|bottom limit/);
  // the calculator line names the exponential key
  assert.match(TOPIC_EXTRAS.facts.calculator.use, /exponential key/);
});

test('the hill is the same height at equal distances from x = 2, and its picture marks no centre of mass', () => {
  for (const distance of [0.5, 1, 1.7]) assert.ok(Math.abs(hillCurve(2 - distance) - hillCurve(2 + distance)) < 1e-9);
  const svg = FIGURES['centre-of-mass-integration-hill']();
  assert.equal([...svg.matchAll(/data-style="frame"/g)].length, 2);
  assert.doesNotMatch(svg, /data-mark="G"/);
});
