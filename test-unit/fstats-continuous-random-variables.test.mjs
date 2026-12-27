// The Continuous random variables and density functions topic page
// (src/pages/courses/further-statistics/continuous-random-variables.html): every answer key, wrong-answer value, faded
// blank and printed number is recomputed here from the density in the question, by formula (not read back from the
// page). Every integral is worked from an exact antiderivative written here, and checked against Simpson's rule on the
// density itself, so a slip in either shows. Every density on the page is checked to be one (never negative, total
// area 1). The algebraic keys (in x) are run through the page's own answer checker, which must accept the equivalent
// forms and refuse the slips (docs/further-statistics-plan.md, section 5.6, "Algebraic keys in x").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, callDensity, CALL_CLASSES, CALL_TOTAL, triangleDensity, modeDensity } from '../src/book/fstats/figures/continuous-random-variables.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/continuous-random-variables.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/continuous-random-variables.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'continuous-random-variables.html'), 'utf8');

// ---- independent tools ------------------------------------------------------------------------------------------
/** Simpson's rule with 2000 strips: a numerical check on each exact antiderivative. */
const simpson = (f, a, b, strips = 2000) => {
  const h = (b - a) / strips;
  let total = f(a) + f(b);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * f(a + i * h);
  return (total * h) / 3;
};
/** The exact integral from a to b of a density whose antiderivative is A, checked against Simpson's rule on f. */
const area = (f, A, a, b) => {
  const exactValue = A(b) - A(a);
  assert.ok(Math.abs(exactValue - simpson(f, a, b)) < 1e-9, `antiderivative and density disagree on [${a}, ${b}]`);
  return exactValue;
};
/** A density is never negative on its interval and has total area 1. */
const assertDensity = (f, from, to, name) => {
  for (let i = 0; i <= 400; i += 1) assert.ok(f(from + ((to - from) * i) / 400) >= -1e-12, `${name} is negative somewhere`);
  // split at every whole number, so a density with a jump at a join is integrated piece by piece
  const cuts = [from, ...Array.from({ length: Math.ceil(to) - Math.floor(from) + 1 }, (_, i) => Math.floor(from) + i).filter((c) => c > from && c < to), to];
  const total = cuts.slice(1).reduce((sum, c, i) => sum + simpson(f, cuts[i] + 1e-11, c - 1e-11), 0);
  assert.ok(Math.abs(total - 1) < 1e-9, `${name} has area ${total}`);
};
/** The x in [from, to] where f is greatest, by a fine search (no calculus), for the modes. */
const argmax = (f, from, to) => {
  let best = from;
  for (let i = 0; i <= 600000; i += 1) { const x = from + ((to - from) * i) / 600000; if (f(x) > f(best)) best = x; }
  return best;
};
const exact = (value) => String(Number(value.toFixed(9)));
const dp = (value, places) => value.toFixed(places);
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const nearBoundary = (value, places) => { const scaled = Math.abs(value) * 10 ** places; return Math.abs(scaled - Math.floor(scaled) - 0.5) < 1e-6; };

// ---- the questions ------------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1],
    keys: answers === undefined ? null : answers.split(';'),
    mode: /data-mode="([^"]*)"/.exec(opening)?.[1],
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);
/** Keys that are also an earlier example's result, each on a different density and asked a different way: [question text]. */
const KEYS_ALSO_EARLIER_RESULTS = {};

// The densities of the questions, each with its interval, checked to be a density once its constant is found.
const lineFrac = (x) => x / 18;
const capped = (x) => 0.75 * (1 - x * x);
const twoX25 = (x) => (2 * x) / 25;
const falling = (x) => 0.5 - 0.125 * x;
const pieceQ = (x) => (x <= 2 ? x / 5 : (10 - 2 * x) / 15);
const stepQ = (x) => (x < 2 ? 0.3 : 0.1);
const mixedTwo = (x) => (x + 2) / 16;
const mixedPieces = (x) => (x <= 2 ? 0.25 : (6 - x) / 16);
const battery = (x) => (1 / 36) * (x - 1) * (7 - x);
const batteryA = (x) => (1 / 36) * (-(x ** 3) / 3 + 4 * x * x - 7 * x);
const wait = (x) => (x <= 2 ? 0.1 * x : (0.1 * (10 - x)) / 4);
const waitSecondA = (x) => (0.1 / 4) * (10 * x - (x * x) / 2);

const kQuadratic5 = 1 / area((x) => x * x, (x) => x ** 3 / 3, 0, 5);
const kLinear4 = 1 / area((x) => 4 - x, (x) => 4 * x - (x * x) / 2, 0, 4);
const kPlus2x = 1 / area((x) => x * x + 2 * x, (x) => x ** 3 / 3 + x * x, 0, 2);
const kPieces = 1 / (4 + area((x) => (10 - x) / 6, (x) => (10 * x - (x * x) / 2) / 6, 4, 10));
const kMixed = 1 / area((x) => 2 * x + 1, (x) => x * x + x, 0, 4);
const kWait = 1 / (area((x) => x, (x) => (x * x) / 2, 0, 2) + area((x) => (10 - x) / 4, (x) => (10 * x - (x * x) / 2) / 4, 2, 10));
const pBattery6 = area(battery, batteryA, 6, 7);
const pWait6 = area(wait, waitSecondA, 6, 10);
const pWait8 = area(wait, waitSecondA, 8, 10);
const pQ41 = area((x) => x / 5, (x) => (x * x) / 10, 0, 2) + area((x) => (10 - 2 * x) / 15, (x) => (10 * x - x * x) / 15, 2, 3);
const flipLimit = Math.sqrt(64 - 0.75 * 64);
const flipHalf = Math.sqrt(0.5 * 121);

const CASES = [
  // warm-up and recap
  { q: 'int(1, 3) 2x dx', keys: [exact(area((x) => 2 * x, (x) => x * x, 1, 3))], wrongs: [exact(3 ** 2)] },
  { q: 'P(X=x)=kx', keys: [exact(1 / (1 + 2 + 3 + 4))], wrongs: [exact(1 / 4)] },
  { q: 'int(0, 3) (3x^2-4x) dx', keys: [exact(area((x) => 3 * x * x - 4 * x, (x) => x ** 3 - 2 * x * x, 0, 3))], wrongs: [exact(3 ** 3 - 4 * 3 ** 2)] },
  { q: 'Differentiate {m:8x^3-x^4}', keys: ['24x^2-4x^3', '-4x^3+24x^2'], wrongs: ['24x^2-x^4'], algebra: true },
  // lesson 1
  { q: 'bar for 0 to 2 cm', keys: [exact(0.15 * 2 + 0.4 * 1)], wrongs: [exact(0.15 + 0.4)] },
  { q: '{m:f(5)=0.3}', keys: [exact(0.3 * 0.2)], wrongs: ['0.3'] },
  // lesson 2
  { q: 'frac(x, 18)', keys: [exact(area(lineFrac, (x) => (x * x) / 36, 0, 3))], wrongs: ['0.5', ...roundedWrongForms(lineFrac(3), { fraction: '1/6' })] },
  { q: '0.75(1-x^2)', keys: [exact(area(capped, (x) => 0.75 * (x - x ** 3 / 3), 0, 0.5)), '11/32'], wrongs: roundedWrongForms(area(capped, (x) => 0.75 * (x - x ** 3 / 3), 0, 0.5) / 0.75, { fraction: '11/24' }) },
  { q: 'frac(2x, 25)', keys: [exact(area(twoX25, (x) => (x * x) / 25, 4, 5))], wrongs: [exact((81 - 16) / 25)] },
  { q: '0.5-0.125x', keys: [exact(area(falling, (x) => 0.5 * x - 0.0625 * x * x, 1, 2)), '5/16'], wrongs: [exact(0.5 * 2 - 0.0625 * 4)] },
  // lesson 3
  { q: 'kx^2} for {m:x} from 0 to 5', keys: [exact(kQuadratic5), '3/125'], wrongs: [exact(1 / 25), '1/25', exact(1 / 125), '1/125'] },
  { q: 'k(4-x)', keys: [exact(kLinear4), '1/8'], wrongs: [exact(1 / 4), '1/4'] },
  { q: 'k(x^2+2x)', keys: [exact(kPlus2x), '3/20'], wrongs: [exact(1 / 8), '1/8', ...roundedWrongForms(1 / (2 ** 3 + 2 ** 2), { fraction: '1/12' })] },
  // lesson 4
  { q: 'frac(10-2x, 15)', keys: [dp(pQ41, 4), '11/15'], wrongs: [exact(area((x) => x / 5, (x) => (x * x) / 10, 0, 2)), exact(area((x) => x / 5, (x) => (x * x) / 10, 0, 3))], places: 4, value: pQ41 },
  { q: 'frac(k(10-x), 6)', keys: ['1/7', dp(kPieces, 4)], wrongs: ['1/4', exact(1 / 4)], places: 4, value: kPieces },
  { q: '{m:f(x)=0.3}', keys: [exact(area(() => 0.3, (x) => 0.3 * x, 1, 2) + area(() => 0.1, (x) => 0.1 * x, 2, 4))], wrongs: [exact(0.3 * 3)] },
  // lesson 5
  { q: 'kx^2(9-x)', keys: [exact(argmax((x) => x * x * (9 - x), 0, 9))], wrongs: ['0', '9'] },
  { q: 'kx(16-x^2)', keys: [sf(argmax((x) => x * (16 - x * x), 0, 4), 3)], wrongs: ['4'], figures: 3, value: 4 / Math.sqrt(3) },
  // flip it
  { q: 'frac(x, 32)', keys: [exact(flipLimit)], wrongs: [sf(Math.sqrt(0.75 * 64), 3), sf(Math.sqrt(0.75 * 64), 4)] },
  { q: 'straight line from the origin up to {m:(1, h)}', keys: ['2x', '2*x', 'x*2'], wrongs: ['x', '1x'], algebra: true },
  { q: 'frac(2x, 121)', keys: [sf(flipHalf, 3)], wrongs: [exact(11 / 2)], figures: 3, value: flipHalf },
  // mixed review
  { q: 'k(2x+1)', keys: [exact(kMixed), '1/20'], wrongs: [exact(1 / 16), '1/16'] },
  { q: 'frac(x+2, 16)', keys: [exact(area(mixedTwo, (x) => ((x * x) / 2 + 2 * x) / 16, 0, 3)), '21/32'], wrongs: [exact(mixedTwo(3)), '5/16'] },
  { q: 'kx^2(5-x)', keys: [sf(argmax((x) => x * x * (5 - x), 0, 5), 3), '10/3'], wrongs: ['5'], figures: 3, value: 10 / 3 },
  { q: 'frac(6-x, 16)} for {m:x} from 2 to 6. Find {m:P(1<X<5)}', keys: [exact(0.25 * 1 + area(mixedPieces, (x) => (6 * x - (x * x) / 2) / 16, 2, 5)), '23/32'], wrongs: [exact(0.25 * 4)] },
  // exam style
  { q: 'Write down the mode of {m:X}. Type the answer, then open the mark scheme.</p>', all: true },
  { q: 'lasts more than 6 hours. Give', keys: [dp(pBattery6, 4), '2/27'], wrongs: roundedWrongForms(pBattery6 * 36, { fraction: '8/3' }), places: 4, value: pBattery6 },
  { q: 'none of them', keys: [dp((1 - pBattery6) ** 10, 4)], wrongs: [dp(1 - (1 - pBattery6) ** 10, 4)], places: 4, value: (1 - pBattery6) ** 10 },
  { q: '(a)</b> [3 marks] Find {m:k}', keys: [exact(kWait), '1/10'], wrongs: [exact(1 / 2), '1/2'] },
  { q: 'waits more than 6 minutes', keys: [exact(pWait6), '1/5'], wrongs: [exact(pWait6 * 4), '4/5'] },
  { q: 'more than 8 minutes in all', keys: [exact(pWait8 / pWait6), '1/4'], wrongs: [exact(pWait8), '1/20'] },
];

// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  const singleCases = CASES.filter((c) => !c.all);
  const modeParts = taught.filter((q) => q.text.includes(CASES.find((c) => c.all).q.replace('</p>', '')));
  assert.equal(modeParts.length, 2, 'the two "write down the mode" exam parts');
  assert.equal(singleCases.length + modeParts.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of singleCases) {
    const found = taught.filter((q) => q.text.includes(testCase.q));
    assert.equal(found.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${found.length}`);
  }
  // the two exam modes: the battery density is symmetric about 4, the help-line density peaks at its join, 2
  assert.deepEqual(modeParts.map((q) => q.keys), [[exact(argmax(battery, 1, 7))], [exact(argmax(wait, 0, 10))]]);
  assert.deepEqual(modeParts.map((q) => q.wrongs), [['7'], ['10']]);
});

for (const testCase of CASES.filter((c) => !c.all)) {
  test(`key, wrong answers and solution of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    if (testCase.places) assert.ok(!nearBoundary(testCase.value, testCase.places), `${testCase.value} is near a rounding boundary`);
    if (testCase.figures) {
      const scale = 10 ** (testCase.figures - 1 - Math.floor(Math.log10(Math.abs(testCase.value))));
      assert.ok(Math.abs((testCase.value * scale) % 1 - 0.5) > 1e-6, `${testCase.value} is near a rounding boundary`);
    }
    // the checker marks every key right and every wrong value wrong, and each wrong value is caught by its own message
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]) || question.markscheme.at(-1).includes(question.keys[1] ?? '@'), 'the last mark names the answer');
    if (!testCase.algebra) assert.ok(question.solution.includes(question.keys[0].replace('-', '')), 'the solution gives the key');
  });
}

test('the algebraic keys in x: the checker accepts the equivalent forms and refuses the slips', () => {
  const derivative = typed.find((q) => q.text.includes('Differentiate')).keys;
  for (const form of ['24x^2-4x^3', '-4x^3+24x^2', '24x^2 - 4x^3', '24*x^2-4*x^3']) assert.ok(matches(form, derivative, 'value'), form);
  for (const slip of ['24x^2-x^4', '24x-4x^3', '8x^2-x^3', '24x^2+4x^3', '3x^2-4x^3']) assert.ok(!matches(slip, derivative, 'value'), slip);
  const line = typed.find((q) => q.text.includes('up to {m:(1, h)}')).keys;
  for (const form of ['2x', '2*x', 'x*2', '2 x', 'f(x)=2x']) assert.ok(matches(form, line, 'value'), form);
  for (const slip of ['x', 'x/2', '0.5x', '2', '4x', 'x^2', '2x^2']) assert.ok(!matches(slip, line, 'value'), slip);
  // the typed sample has the right form but not the right value
  assert.ok(!matches('x/5', line, 'value'));
  assert.ok(!matches('5x^2-2x^4', derivative, 'value'));
  // and the values behind them: the line has area 1 on [0, 4], and the derivative is that of 8x^3 - x^4
  assert.ok(Math.abs(simpson((x) => 2 * x, 0, 1) - 1) < 1e-12);
  const h = 1e-6;
  for (const x of [0.5, 1.7, 3]) assert.ok(Math.abs(((8 * (x + h) ** 3 - (x + h) ** 4) - (8 * (x - h) ** 3 - (x - h) ** 4)) / (2 * h) - (24 * x * x - 4 * x ** 3)) < 1e-5);
});

test('every density on the page is a density (never negative, total area 1), once its constant is found', () => {
  const densities = [
    [callDensity, 0, 4, 'the calls'], [(x) => x / 8, 0, 4, 'x/8'], [(x) => (3 * x * x) / 64, 0, 4, '3x^2/64'],
    [lineFrac, 0, 6, 'x/18'], [capped, -1, 1, '0.75(1 - x^2)'], [twoX25, 0, 5, '2x/25'], [falling, 0, 4, '0.5 - 0.125x'],
    [(x) => (9 - x * x) / 18, 0, 3, '(9 - x^2)/18'], [(x) => 0.25 * x ** 3, 0, 2, '0.25x^3'],
    [(x) => kQuadratic5 * x * x, 0, 5, 'kx^2'], [(x) => kLinear4 * (4 - x), 0, 4, 'k(4 - x)'], [(x) => kPlus2x * (x * x + 2 * x), 0, 2, 'k(x^2 + 2x)'],
    [triangleDensity, 0, 4, 'the triangle'], [(x) => (x <= 2 ? x / 8 : 2 / 8), 0, 5, 'kx then 2k'], [(x) => (x <= 2 ? x / 10 : 0.2), 0, 6, 'x/10 then 0.2'],
    [pieceQ, 0, 5, 'x/5 then (10 - 2x)/15'], [(x) => (x <= 4 ? kPieces : (kPieces * (10 - x)) / 6), 0, 10, 'k then k(10 - x)/6'], [stepQ, 0, 6, '0.3 then 0.1'],
    [modeDensity, 0, 6, 'x^2(6 - x)/108'], [(x) => (2 * (3 - x)) / 9, 0, 3, '2(3 - x)/9'], [(x) => (4 * x * (3 - x) ** 2) / 27, 0, 3, '4x(3 - x)^2/27'],
    [(x) => (3 * (2 - x) ** 2) / 8, 0, 2, '3(2 - x)^2/8'], [(x) => (2 * x) / 9, 0, 3, '2x/9'],
    [(x) => x / 50, 0, 10, 'x/50'], [(x) => (x <= 2 ? x / 6 : (6 - x) / 12), 0, 6, 'the sketched triangle'], [(x) => (3 * x * x) / 1000, 0, 10, '3x^2/1000'],
    [(x) => x / 32, 0, 8, 'x/32'], [(x) => 2 * x, 0, 1, 'the flip line'], [(x) => (2 * x) / 121, 0, 11, '2x/121'],
    [(x) => kMixed * (2 * x + 1), 0, 4, 'k(2x + 1)'], [mixedTwo, 0, 4, '(x + 2)/16'], [mixedPieces, 0, 6, '0.25 then (6 - x)/16'],
    [battery, 1, 7, 'the battery'], [wait, 0, 10, 'the help line'], [(x) => x / 2, 0, 2, 'Pip\'s x/2'], [(x) => 0.125 * x, 0, 4, 'Quinn\'s kx'],
    [(x) => (x <= 1 ? x / 2 : (4 - x) / 6), 0, 4, 'Ravi\'s pieces'],
  ];
  for (const [f, from, to, name] of densities) assertDensity(f, from, to, name);
  // the three with an unknown k whose modes are asked keep a positive k; the ones that are not densities fail as the page says
  assert.ok(Math.abs(simpson((x) => (x * x - 1) / 6, 0, 3) - 1) < 1e-9 && (0.5 ** 2 - 1) / 6 < 0, 'question 3: area 1 but negative');
  assert.ok(Math.abs(simpson((x) => x - 3, 0, 6)) < 1e-9, 'k(x - 3) has area 0');
  assert.ok(Math.abs(area((x) => x - 2, (x) => (x * x) / 2 - 2 * x, 0, 5) - 2.5) < 1e-12 && 0.4 * (1 - 2) < 0, 'k(x - 2): k = 0.4 but negative at 1');
  assert.ok(Math.abs(simpson((x) => x / 2, 0, 3) - 2.25) < 1e-9, 'x/2 on [0, 3] has area 2.25');
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  const journeyAreas = [0.02 * 10, 0.05 * 10, 0.015 * 20];
  assert.ok(Math.abs(journeyAreas.reduce((t, v) => t + v, 0) - 1) < 1e-12);
  const modeRoots = [1, 3].filter((x) => Math.abs(3 * x * x - 12 * x + 9) < 1e-12);
  assert.deepEqual(blanks, [
    [exact(journeyAreas[1]), exact(journeyAreas[1] + journeyAreas[2])],
    [exact(3 ** 3 - 1 ** 3), exact(area((x) => (3 * x * x) / 64, (x) => x ** 3 / 64, 1, 3))],
    [exact(16 / 4), exact(1 / (16 / 4))],
    [exact(area((x) => x / 10, (x) => (x * x) / 20, 1, 2)), exact(area((x) => x / 10, (x) => (x * x) / 20, 1, 2) + area(() => 0.2, (x) => 0.2 * x, 2, 3))],
    [String(modeRoots[1]), exact(argmax((x) => x * (3 - x) ** 2, 0, 3))],
    [exact(0.343 * 1000), exact(Math.cbrt(343))],
  ]);
});

test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const proportions = CALL_CLASSES.map(([, , count]) => count / CALL_TOTAL);
  const classAreas = CALL_CLASSES.map(([low, high]) => simpson(callDensity, low, high));
  // the histogram's 100 calls are the model's class probabilities, to the nearest call
  assert.deepEqual(CALL_CLASSES.map(([, , count]) => count), classAreas.map((p) => Math.round(p * CALL_TOTAL)));
  const callsA = (x) => 2 * x * x - x ** 3 / 3;
  const printed = [
    `<td>${proportions.join('</td><td>')}</td>`,
    `{m:0.34+0.34=${exact(proportions[1] + proportions[2])}}`,
    `{m:f(2)=frac(3*2*2, 32)=${exact(callDensity(2))}}`, `{m:0.375*0.2=${exact(callDensity(2) * 0.2)}}`, `{m:0.375*0.02=${exact(callDensity(2) * 0.02)}}`,
    `At 3 it is {m:18-9=${callsA(3)}}`, `{m:9-frac(5, 3)=frac(22, 3)}`, `{m:P(1<X<3)=frac(3, 32)*frac(22, 3)=frac(22, 32)=${exact(area(callDensity, (x) => (3 / 32) * callsA(x), 1, 3))}}`,
    `{m:frac(16, 16)-frac(4, 16)=frac(12, 16)=${exact(area((x) => x / 8, (x) => (x * x) / 16, 2, 4))}}`,
    `{m:frac(1, 2)*3*1.5=${exact(simpson((x) => x / 2, 0, 3))}}`,
    `At 3 it is {m:27-9=${27 - 9}}`, `{m:f(0)=${exact(9 / 18)}}`,
    `At 5 it is {m:12.5-10=${exact(12.5 - 10)}}`, `{m:k=${exact(1 / 2.5)}}`, `{m:f(1)=0.4*(1-2)=${exact(0.4 * (1 - 2))}}`,
    `{m:frac(1, 2)*4*0.5=${exact(simpson(triangleDensity, 0, 4))}}`,
    `{m:[frac(x^2, 8)]_1^2=frac(4, 8)-frac(1, 8)=${exact(simpson(triangleDensity, 1, 2))}}`, `At 3 it is {m:3-1.125=1.875}, and at 2 it is {m:2-0.5=1.5}, so the area is {m:${exact(simpson(triangleDensity, 2, 3))}}`,
    `{m:P(1<X<3)=0.375+0.375=${exact(simpson(triangleDensity, 1, 3))}}`, `{m:frac(1, 2)*1*0.25=${exact(simpson(triangleDensity, 0, 1))}}`,
    `{m:2k+6k=8k=1}`, `{m:frac(3, 20)=0.15}, and {m:0.15+0.2=0.35}`,
    `{m:f(x)=frac(6x^2-x^3, 108)}`, `{m:f(4)=frac(16*2, 108)}`, `{m:f(0)=frac(6, 9)}`, `{m:f(1)=frac(16, 27)}`,
    `{m:a^2=36} and {m:a=${Math.sqrt(0.36 * 100)}}`, `{m:frac(1, 2)*6h=3h=1}`, `{m:7^3=343}`,
    // solutions
    `{m:[x^2]_1^3=9-1=8}`, `{m:k+2k+3k+4k=10k=1}`, `{m:0.15*2=0.3} and {m:0.4*1=0.4}`,
    `At 0.5, {m:0.5-frac(0.125, 3)=frac(11, 24)}`, `{m:P(0<X<0.5)=0.75*frac(11, 24)=frac(11, 32)=0.34375}`,
    `{m:[frac(x^3, 3)+x^2]_0^2=frac(8, 3)+4=frac(20, 3)}`, `{m:[4x-frac(x^2, 2)]_0^4=16-8=8}`, `{m:[frac(x^2, 2)-3x]_0^6=18-18=0}`,
    `{m:frac(1, 15)[10x-x^2]_2^3=frac(21-16, 15)=frac(1, 3)}`, `{m:f(6)=108k}`, `{m:f(0)=1.5}`, `{m:x=${dp(4 / Math.sqrt(3), 4)}}`,
    `{m:frac(10, 3)=${dp(10 / 3, 4)}}`, `{m:frac(1, 16)[6x-frac(x^2, 2)]_2^5=frac(17.5-10, 16)=${exact(simpson(mixedPieces, 2, 5))}}`, `{m:a=${dp(flipHalf, 4)}}`,
    `At 7 it is {m:frac(98, 3)}, and at 1 it is {m:-frac(10, 3)}`, `{m:36k=1}`,
    `{m:P("none")=(frac(25, 27))^10=${dp((25 / 27) ** 10, 6)}}`,
    `{m:frac(k, 4)[10x-frac(x^2, 2)]_2^10=frac(k, 4)(50-18)=8k}`, `{m:P(X>8)=0.025[10x-frac(x^2, 2)]_8^10=0.025*2=0.05}`,
    `{m:frac(1, 6)[frac(x^3, 3)-x]_0^3=frac(9-3, 6)=1}`,
  ];
  for (const text of printed) assert.ok(page.includes(text), `the page should print: ${text}`);
  // the antiderivative values behind them
  assert.ok(Math.abs(batteryA(7) * 36 - 98 / 3) < 1e-12 && Math.abs(batteryA(1) * 36 + 10 / 3) < 1e-12 && Math.abs(batteryA(6) * 36 - 30) < 1e-12);
  assert.ok(Math.abs(modeDensity(4) - 32 / 108) < 1e-12 && Math.abs(argmax(modeDensity, 0, 6) - 4) < 1e-4);
  assert.ok(Math.abs((3 / 32) * callsA(1) / (3 / 32) - 5 / 3) < 1e-12);
  assert.equal(kQuadratic5 * 25 < 1, true, 'the greatest height of 0.024x^2 is not 1');
});

test('no answer is printed in a Key idea above its question', () => {
  for (const q of typed) {
    const before = page.slice(0, page.indexOf(q.block));
    const keyIdeas = [...before.matchAll(/<div class="key">([\s\S]*?)<\/div>/g)].map((m) => m[1]).join(' ');
    for (const key of q.keys) {
      if (/x/.test(key) || (Math.abs(Number(key)) < 2 && !key.includes('.'))) continue;
      assert.doesNotMatch(keyIdeas, new RegExp(`(?<![\\d.])${key.replace(/[.^/()]/g, '\\$&')}(?![\\d])`), `${key} is printed in a Key idea above "${q.text.slice(0, 50)}"`);
    }
  }
});

test('no typed key is printed earlier as the result of a worked or faded example, and no algebraic key is a density printed earlier', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/details>|<div class="worked">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0] }));
  for (const q of typed) {
    const earlier = workedBlocks.filter((b) => b.at < page.indexOf(q.block)).map((b) => b.text).join(' ');
    const key = q.keys[0];
    if (/x/.test(key)) {
      assert.doesNotMatch(earlier, new RegExp('f\\(x\\)=' + key.replace(/[.*+?^()[\]\\/]/g, '\\$&') + '\\}'), key + ' is a density printed earlier');
      continue;
    }
    // a short value such as 0.5 or 0.25 recurs as a different quantity on any page; a key with 3 or more significant
    // figures (0.34375, 0.7333) is one a student could copy, so only those are checked
    if (!/^-?\d/.test(key) || key.replace(/^-?0*\.?0*/, '').replace('.', '').length < 3) continue;
    // an example's result is the last value of an "=" chain: "=0.6875}" or a blank's data-answers
    const results = [...earlier.matchAll(/=(-?[\d.]+)\}/g), ...earlier.matchAll(/data-answers="([^"]*)"/g)].map((m) => m[1]);
    const allowed = KEYS_ALSO_EARLIER_RESULTS[key] ?? [];
    assert.ok(!results.includes(key) || allowed.some((text) => q.text.includes(text)), key + ' is an earlier example\'s result, above "' + q.text.slice(0, 50) + '"');
  }
});

test('no typed question shares three or more numbers with an earlier worked example\'s set-up', () => {
  const numbersOver1 = (html) => new Set((html.replace(/<[^>]+>/g, ' ').replace(/\^\d/g, '').match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 1));
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 15);
  for (const q of typed) {
    const at = page.indexOf(q.block);
    const qNumbers = numbersOver1(q.text);
    for (const block of workedBlocks.filter((b) => b.at < at)) {
      const common = [...qNumbers].filter((n) => numbersOver1(block.setup).has(n));
      assert.ok(common.length < 3, `"${q.text.slice(0, 60)}" shares ${common.join(', ')} with an earlier worked example`);
    }
  }
});

test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 9);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [9, 9, 2]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
});

test('the board line names all four boards, and the mode lesson and every mode question say who they are for', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the Statistics major only\)/);
  assert.match(page, /<h2>5\. The mode \[AQA, Edexcel, MEI\]<\/h2>\s*<p>This lesson is for AQA, Edexcel and OCR MEI\. OCR A does not list/);
  const afterLessonFive = page.indexOf('<h2>Flip it');
  for (const q of questions.filter((x) => /the mode/.test(x.text) && page.indexOf(x.block) > afterLessonFive)) assert.match(q.text, /\[AQA, Edexcel, MEI\]/);
  // MEI excludes improper integrals: every density on the page lives on a finite interval
  assert.doesNotMatch(page, /infinity/);
});

test('the letters keep one meaning each, the course is not called a book, and the banned words are absent', () => {
  assert.doesNotMatch(page.replace('The capital letter {m:F} is not used on this page', ''), /\{m[d]?:[^}]*\bF\(/, 'F is the cumulative distribution function of the next topic');
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i);
  assert.doesNotMatch(page, /\{table-/);
  assert.doesNotMatch(page, /\b(just|simply|easy|obviously|clearly)\b/i);
  // k is only ever the constant of a density
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page links back to its prerequisites: definite integrals, the normal distribution and expectation', () => {
  assert.match(page, /<a href="\.\.\/a-level\/definite-integrals\.html">/);
  assert.match(page, /<a href="\.\.\/a-level-statistics\/normal\.html">/);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['al:definite-integrals', 'expectation-variance', 'st:normal']);
});

test('the glossary terms are the page words this topic owns, and every term is used on the page', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the figures are drawn from the page\'s densities and data, and every figure is on the page', () => {
  const histogramSvg = FIGURES['continuous-random-variables-histogram']();
  assert.deepEqual([...histogramSvg.matchAll(/data-fd="([\d.]+)"/g)].map((m) => Number(m[1])), [0.16, 0.34, 0.34, 0.16]);
  assert.match(FIGURES['continuous-random-variables-area'](), /data-from="1" data-to="3"/);
  assert.match(FIGURES['continuous-random-variables-pieces'](), /data-mark="2"/);
  assert.match(FIGURES['continuous-random-variables-mode'](), /data-mark="4"/);
  assert.equal(Math.abs(argmax(callDensity, 0, 4) - 2) < 1e-4, true, 'the call curve peaks at 2, as its desc says');
  assert.equal(callDensity(2), 0.375);
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('no glossary example uses three numbers of a question on the page (a linked term would give the answer away)', () => {
  const numbersOf = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const entry of GLOSSARY_ENTRIES) {
    const exampleNumbers = new Set(numbersOf(entry.example).map(Math.abs));
    for (const q of questions) {
      const shared = [...new Set(numbersOf(q.text).map(Math.abs))].filter((n) => exampleNumbers.has(n) && n !== 0 && n !== 1);
      assert.ok(shared.length < 3, `${entry.id} shares ${shared.join(', ')} with: ${q.text.slice(0, 60)}`);
    }
  }
});

test('no ladder prints an antiderivative or an evaluated integral: it says what to integrate and between which limits', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.ok(ladders.length > 30);
  for (const ladder of ladders) assert.doesNotMatch(ladder, /antiderivative (of|is)|\]_|P\(X<a\)=/, ladder.slice(0, 80));
});

test('the two rules are named in the order they are listed, and the wording of the review fixes holds', () => {
  assert.doesNotMatch(page, /second rule/, 'f(x) >= 0 is the first rule and the area of 1 is the second, so a failed sign check is the first rule');
  assert.equal([...page.matchAll(/the first rule/g)].length, 2);
  assert.doesNotMatch(page, /bottom limit/, 'lower and upper limit');
  assert.doesNotMatch(page, /\bh\(x\)/, 'h is a height on this page, never a function');
  assert.match(page, /mathematics degrees often start from densities/);
});

test('the narrow classes hold the areas under the curve', () => {
  const svg = FIGURES['continuous-random-variables-narrow']();
  const [from, to, heights] = ['lo', 'hi', 'fd'].map((name) => numberDataOf(svg, name));
  assert.equal(heights.length, 16);
  assert.ok(isClose(heights.reduce((sum, height, i) => sum + height * (to[i] - from[i]), 0), 1), 'the bars have total area 1');
  heights.forEach((height, i) => assert.ok(isClose(height, callDensity((from[i] + to[i]) / 2), 0.002), `class ${i + 1}`));
});
