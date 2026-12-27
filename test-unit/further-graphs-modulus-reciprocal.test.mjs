// Checks for the Further Pure "Graphs of modulus and reciprocal functions" page (src/pages/courses/further-pure/graphs-modulus-reciprocal.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working. Each function is written in this file
// exactly as the question prints it, and its features are found by looking at its values:
//   - roots, and the places where a graph meets a line or a level, by a change of sign (a touching point, such as the corner of a
//     modulus graph on a line, by testing the whole-number and quarter points); vertical asymptotes where the value runs off to
//     infinity; a horizontal asymptote by going far out on both sides; greatest and least values by scanning;
//   - inequalities by a grid of values with every critical value and the points just either side of it; whole-number counts by
//     counting the whole numbers that satisfy the function itself;
//   - each named slip is written out as the mistaken method's own value. It must give the printed wrong answer, must differ from the
//     truth, and every wrong-answer message states the numbers it produces;
//   - the claims of the multiple-choice options and of every worked example are tested on their own functions;
//   - every figure is checked against the functions it draws: each curve follows its function, each dot lies where the page says,
//     each asymptote line is where the page says, and a question figure does not give its answer away;
//   - every decimal answer is at least 0.0003 from a rounding boundary and stays the same when intermediate values are rounded.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import * as drawn from '../src/book/further/figures/graphs-modulus-reciprocal.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const { FIGURES } = drawn;

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'graphs-modulus-reciprocal.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
// The maths shorthand holds raw < and >, which are not tags: protect them before tags are removed.
const SHORTHAND = /\{m:((?:[^{}]|\{[^{}]*\})*)\}/g;
/** frac(a, b) as a/b, with brackets round a piece that is not a single term. */
function linearFractions(maths) {
  const at = maths.indexOf('frac(');
  if (at < 0) return maths;
  let depth = 0; let comma = -1; let end = -1;
  for (let i = at + 5; i < maths.length; i += 1) {
    if (maths[i] === '(') depth += 1;
    else if (maths[i] === ')') { if (depth === 0) { end = i; break; } depth -= 1; } else if (maths[i] === ',' && depth === 0 && comma < 0) comma = i;
  }
  const wrap = (piece) => { const trimmed = piece.trim(); return /^-?\w+(\^\d)?$/.test(trimmed) || /^\([^()]*\)(\^\d)?$/.test(trimmed) ? trimmed : `(${trimmed})`; };
  return linearFractions(`${maths.slice(0, at)}${wrap(linearFractions(maths.slice(at + 5, comma)))}/${wrap(linearFractions(maths.slice(comma + 1, end)))}${maths.slice(end + 1)}`);
}
const protectMaths = (text) => text.replace(SHORTHAND, (_, maths) => linearFractions(maths).replaceAll('<', '\u0001').replaceAll('>', '\u0002'));
const plain = (text) => decode(protectMaths(text).replace(/<[^>]+>/g, ' ')).replace(/\u0001/g, '<').replace(/\u0002/g, '>').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<section[ >])/).flatMap((chunk) => {
  const heading = /<h2>([^<]*)<\/h2>/.exec(chunk)?.[1] ?? '';
  return chunk.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
    const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
    return {
      block,
      heading,
      type: read('data-type'),
      mode: read('data-mode') ?? 'value',
      marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
      keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]), html: found[2] })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The question text as the tests read it: no tags, the typed example hidden, and the exam-part prefix "(a) [2 marks]" dropped. */
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const findIn = (headingStart, ...fragments) => {
  const hits = QUESTIONS.filter((question) => question.heading.startsWith(headingStart) && fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question in "${headingStart}" contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};
const find = (...fragments) => findIn('', ...fragments);

// ---- numerical tools: nothing here uses a working from the page ----
const EPSILON = 1e-9;
const isNumber = (value) => Number.isFinite(value);
/** Comparisons that are false wherever a side does not exist (a fraction with a zero denominator is Infinity or NaN). */
const gt = (left, right = () => 0) => (x) => { const a = left(x); const b = right(x); return isNumber(a) && isNumber(b) && a > b + EPSILON; };
const ge = (left, right = () => 0) => (x) => { const a = left(x); const b = right(x); return isNumber(a) && isNumber(b) && a >= b - EPSILON; };
const lt = (left, right = () => 0) => gt(right, left);
const le = (left, right = () => 0) => ge(right, left);
const product = (...roots) => (x) => roots.reduce((total, root) => total * (x - root), 1);
const not = (predicate) => (x) => !predicate(x);
const either = (first, second) => (x) => first(x) || second(x);
const both = (first, second) => (x) => first(x) && second(x);
const GRID_STEP = 0.125;
const GRID = Array.from({ length: Math.round(30 / GRID_STEP) + 1 }, (_, index) => -15 + index * GRID_STEP);
const gridWith = (special) => [...new Set([...GRID, ...special, ...special.flatMap((value) => [value - 0.001, value + 0.001, value - 0.01, value + 0.01])])];
/** Whether two predicates agree at every grid point and every point near a critical value. Returns the first disagreement, or null. */
const firstDisagreement = (first, second, special) => gridWith(special).find((x) => first(x) !== second(x)) ?? null;
const sameSet = (first, second, special) => firstDisagreement(first, second, special) === null;

/** A printed answer as a predicate: chains such as "-3<x<2", "x>=4", parts joined by " or " or " and ". */
function setFromAnswer(answer) {
  const evaluateCondition = (condition, x) => {
    const pieces = condition.split(/(<=|>=|<|>)/).map((piece) => piece.trim());
    assert.ok(pieces.length >= 3 && pieces.length % 2 === 1, `a condition: ${condition}`);
    const operand = (piece) => { if (piece === 'x' || piece === 'y') return x; const number = Number(piece); assert.ok(isNumber(number), `a number or x: ${piece} in ${answer}`); return number; };
    const compare = (operator, left, right) => ({ '<': left < right, '<=': left <= right + EPSILON, '>': left > right, '>=': left >= right - EPSILON })[operator];
    for (let at = 0; at + 2 < pieces.length; at += 2) if (!compare(pieces[at + 1], operand(pieces[at]), operand(pieces[at + 2]))) return false;
    return true;
  };
  return (x) => answer.split(/\s+or\s+/).some((part) => part.split(/\s+and\s+/).every((condition) => evaluateCondition(condition, x)));
}
/** Roots found by a change of sign of a function that is continuous where it matters; refined by bisection. */
function signChanges(fn, from = -20, to = 20, step = 0.0137) {
  const found = [];
  let previousX = from;
  let previous = fn(from);
  for (let x = from + step; x <= to; x += step) {
    const current = fn(x);
    if (previous !== 0 && current !== 0 && Math.sign(previous) !== Math.sign(current)) {
      let low = previousX; let high = x;
      for (let round = 0; round < 80; round += 1) { const middle = (low + high) / 2; if (Math.sign(fn(middle)) === Math.sign(fn(low))) low = middle; else high = middle; }
      found.push(Math.round(((low + high) / 2) * 1e6) / 1e6);
    }
    previousX = x; previous = current;
  }
  return found;
}
const wholeNumbersWhere = (predicate, from, to) => { let count = 0; for (let x = from; x <= to; x += 1) if (predicate(x)) count += 1; return count; };
const toNumber = (text) => { const fraction = /^(-?\d+)\/(\d+)$/.exec(text.trim()); return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(text); };
const close = (a, b, tolerance = 1e-6) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const numbersIn = (key) => key.match(/\d+(?:\.\d+)?/g) ?? [];
/** Whether a message states every number that is in the wrong answer. */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => message.includes(found));
const numbersTyped = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).sort((first, second) => first - second);
const sameList = (first, second) => first.length === second.length && first.every((value, index) => close(value, second[index], 1e-9));

// ---- tools: each finds a feature of a graph by looking at its values, never by reading the page ----
const finite = (value) => Number.isFinite(value);
const roundTo = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
const sorted = (list) => [...list].sort((first, second) => first - second);
const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const quarterGrid = Array.from({ length: 241 }, (_, index) => -30 + index * 0.25);
const unique = (values) => values.filter((value, index) => values.findIndex((other) => Math.abs(other - value) < 1e-4) === index);
const search = (candidates, test) => { const found = candidates.filter(test); assert.equal(found.length, 1, `exactly one candidate fits (found ${found})`); return found[0]; };
/** Lists of roots found by a rounded search: equal to within the rounding. */
const nearList = (first, second, tolerance = 1e-5) => first.length === second.length && first.every((value, index) => close(value, second[index], tolerance));
/** x-values where the curve runs off to infinity (the denominator is zero and the numerator is not). */
const verticalAsymptotes = (fn) => quarterGrid.filter((c) => Math.abs(fn(c + 1e-7)) > 1e5 && Math.abs(fn(c - 1e-7)) > 1e5);
const horizontalAsymptote = (fn) => { const right = fn(1e8); const left = fn(-1e8); return finite(right) && Math.abs(right - left) < 1e-5 ? roundTo(right, 5) : NaN; };
/** Where the curve meets the level y = level by a change of sign, away from the asymptotes. */
const crossingsWith = (fn, level) => signChanges((x) => fn(x) - level, -40, 40).filter((root) => Math.abs(fn(root) - level) < 1e-3);
/** Every x where fn meets the level, including a touching point (a corner on the level, a tangent) on the quarter-grid. */
const solutionsOf = (fn, level = 0) => unique(sorted([...crossingsWith(fn, level), ...quarterGrid.filter((c) => finite(fn(c)) && Math.abs(fn(c) - level) < 1e-9)]));
const onlySolution = (fn, level = 0) => { const found = solutionsOf(fn, level); assert.equal(found.length, 1, `one solution (found ${found})`); return found[0]; };
/** The least and greatest value, and where they are, over a stretch that holds no asymptote. */
function extremes(fn, from, to) {
  let min = Infinity; let max = -Infinity; let argMin = NaN; let argMax = NaN;
  for (let x = from; x <= to; x += 0.0005) {
    const value = fn(x);
    if (!finite(value) || Math.abs(value) > 1e6) continue;
    if (value < min) { min = value; argMin = x; }
    if (value > max) { max = value; argMax = x; }
  }
  return { min, max, argMin: roundTo(argMin, 2), argMax: roundTo(argMax, 2) };
}
const parseAsymptote = (text) => ({ axis: text[0], value: Number(text.slice(2)) });

// ---- the functions the page prints ----
const parabolaWithRoots = (x) => x * x - 2 * x - 3;
const modulusOfParabola = (x) => Math.abs(parabolaWithRoots(x));
const fractionWithZeroAtFour = (x) => (x - 4) / (x + 2);
const dipping = (x) => x * x - 4 * x - 3;
const shownParabola = (x) => x * x - 4 * x - 5;
const shownCubic = (x) => 0.5 * (x + 2) * (x - 1) * (x - 3);
const examParabola = (x) => x * x - 2 * x - 8;
const examDenominator = (x) => x * x - 2 * x - 15;
const examFractionModulus = (x) => Math.abs((2 * x - 6) / (x + 1));
const examQuadraticFour = (x) => x * x - 6 * x + 8;
const examFourModulusOfX = (x) => examQuadraticFour(Math.abs(x));
const bForCorner = search(ints(-20, 20), (b) => solutionsOf((x) => Math.abs(2 * x + b)).some((root) => close(root, 4)));
const factorForPoint = search([-2, -1, -0.5, -0.25, 0.25, 0.5, 1, 2, 4], (a) => close(1 / (a * (0 - 2) * (0 + 4)), -0.5));

// ---- the table: every typed question, its true answer, and every named slip ----
const CHECKS = [];
const set = (fragments, truth, special, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, special, slips, kind: 'set' });
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'number' });
const roots = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'roots' });
const asymptote = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'asymptote' });
const absoluteOf = (fn) => (x) => Math.abs(fn(x));

// warm-up and recap
number('abs(3-8)+abs(-2)', () => Math.abs(3 - 8) + Math.abs(-2), { '-3': () => (3 - 8) + Math.abs(-2), 3: () => Math.abs(3 - 8) + (-2) });
roots('Solve abs(x-2)=5', solutionsOf((x) => Math.abs(x - 2) - 5), { '-7, 3': solutionsOf((x) => Math.abs(x + 2) - 5), 7: solutionsOf((x) => (x - 2) - 5) });
asymptote('vertical asymptote of y=(x+4)/(x-3)', () => ({ axis: 'x', value: verticalAsymptotes((x) => (x + 4) / (x - 3))[0] }), { 'x=-3': () => ({ axis: 'x', value: -verticalAsymptotes((x) => (x + 4) / (x - 3))[0] }), 'y=1': () => ({ axis: 'y', value: horizontalAsymptote((x) => (x + 4) / (x - 3)) }) });
set('Solve x^2-2x-3<0', lt(parabolaWithRoots), [-1, 3], { 'x<-1 or x>3': gt(parabolaWithRoots) });
number('image of the point', () => -(-5), { '-5': () => -5 });
number('least value of x^2-6x+7', () => extremes((x) => x * x - 6 * x + 7, -80, 80).min, { 3: () => extremes((x) => x * x - 6 * x + 7, -80, 80).argMin, 7: () => 0 * 0 - 6 * 0 + 7 });
// lesson 1
number('y=abs(x^2+2x-8) meets the y-axis', () => Math.abs(0 * 0 + 2 * 0 - 8), { '-8': () => 0 * 0 + 2 * 0 - 8 });
number('y=abs(x^2-4x-3)', () => { const corners = signChanges(dipping); return extremes(absoluteOf(dipping), corners[0], corners[1]).max; }, { '-7': () => extremes(dipping, -80, 80).min, 2: () => extremes(dipping, -80, 80).argMin });
number('y=abs((x-2)^2(x+1))', () => signChanges((x) => (x - 2) ** 2 * (x + 1)).length, { 2: () => solutionsOf((x) => (x - 2) ** 2 * (x + 1)).length });
number('f(x)=x^2-3x-1', () => ((x) => x * x - 3 * x - 1)(Math.abs(-2)), { 9: () => ((x) => x * x - 3 * x - 1)(-2), 3: () => Math.abs(((x) => x * x - 3 * x - 1)(2)) });
number('abs(x^2-8x+12)=3', () => crossingsWith((x) => Math.abs(x * x - 8 * x + 12), 3).length, { 2: () => crossingsWith((x) => x * x - 8 * x + 12, 3).length });
set('range of y=abs(x^2+6x+5)', (k) => k >= extremes((x) => Math.abs(x * x + 6 * x + 5), -80, 80).min - 1e-6, [0, -4], { 'y>=-4': (k) => k >= extremes((x) => x * x + 6 * x + 5, -80, 80).min - 1e-6 });
number('shown below', () => { const corners = signChanges(shownParabola); return extremes(absoluteOf(shownParabola), corners[0], corners[1]).max; }, { '-9': () => extremes(shownParabola, -80, 80).min, 2: () => extremes(shownParabola, -80, 80).argMin });
// lesson 2
number('vertical asymptote of y=1/(3x-12)', () => verticalAsymptotes((x) => 1 / (3 * x - 12))[0], { '-4': () => -verticalAsymptotes((x) => 1 / (3 * x - 12))[0], 12: () => -(3 * 0 - 12) });
roots('vertical asymptotes of y=1/((x+2)(x-5))', verticalAsymptotes((x) => 1 / ((x + 2) * (x - 5))), { '2, -5': [2, -5], '-2': [-2] });
number('lowest point at (4, -2)', () => extremes((x) => 1 / ((x - 4) ** 2 - 2), 2.7, 5.3).max, { '-2': () => extremes((x) => (x - 4) ** 2 - 2, 2, 6).min, 0.5: () => 1 / Math.abs(extremes((x) => (x - 4) ** 2 - 2, 2, 6).min) });
number('highest point at (3, 5)', () => extremes((x) => 1 / (5 - (x - 3) ** 2), 1, 5).min, { 5: () => extremes((x) => 5 - (x - 3) ** 2, 1, 5).max, '-0.2': () => -extremes((x) => 1 / (5 - (x - 3) ** 2), 1, 5).min });
number('greatest value of y=1/(x^2-3x+4)', () => roundTo(extremes((x) => 1 / (x * x - 3 * x + 4), -80, 80).max, 2), { 1.75: () => extremes((x) => x * x - 3 * x + 4, -80, 80).min, 0.25: () => 1 / (0 * 0 - 3 * 0 + 4) });
number('How many vertical asymptotes does', () => verticalAsymptotes((x) => 1 / ((x - 1) ** 2 * (x + 4))).length, { 3: () => [1, 1, -4].length });
roots('y=4x-6 and the curve', solutionsOf((x) => (4 * x - 6) - 1 / (4 * x - 6)), { 1.75: solutionsOf((x) => (4 * x - 6) - 1), 1.5: solutionsOf((x) => 4 * x - 6) });
number('smallest value of x at which', () => verticalAsymptotes((x) => 1 / shownCubic(x))[0], { 2: () => -verticalAsymptotes((x) => 1 / shownCubic(x))[0], 1: () => verticalAsymptotes((x) => 1 / shownCubic(x))[1] });
// lesson 3
const quotientTwoEight = (x) => (2 * x + 8) / (x - 3);
number('at the vertical asymptote of y=1/(f(x))', () => verticalAsymptotes((x) => 1 / quotientTwoEight(x))[0], { 3: () => verticalAsymptotes(quotientTwoEight)[0], 4: () => -verticalAsymptotes((x) => 1 / quotientTwoEight(x))[0] });
number('again. Find the value of x where', () => onlySolution((x) => 1 / quotientTwoEight(x)), { '-4': () => verticalAsymptotes((x) => 1 / quotientTwoEight(x))[0], '-3': () => -onlySolution((x) => 1 / quotientTwoEight(x)) });
number('asymptote of the graph of the reciprocal', () => horizontalAsymptote((x) => (2 * x - 5) / (4 * x + 1)), { 2: () => horizontalAsymptote((x) => (4 * x + 1) / (2 * x - 5)), 2.5: () => verticalAsymptotes((x) => (4 * x + 1) / (2 * x - 5))[0] });
set('Let f(x)=x(x-4)', lt((x) => 1 / (x * (x - 4))), [0, 4], { 'x<0 or x>4': gt((x) => 1 / (x * (x - 4))) });
number('Let f(x)=4/(x-2)', () => 1 / ((x) => 4 / (x - 2))(0), { '-2': () => ((x) => 4 / (x - 2))(0), 0.5: () => Math.abs(1 / ((x) => 4 / (x - 2))(0)) });
number('Let f(x)=(x+1)/(x-5)', () => 1 / ((x) => (x + 1) / (x - 5))(7), { 4: () => ((x) => (x + 1) / (x - 5))(7) });
number('y=1/((x-1)(x+3)) meet the x-axis', () => solutionsOf((x) => 1 / ((x - 1) * (x + 3))).length, { 2: () => verticalAsymptotes((x) => 1 / ((x - 1) * (x + 3))).length });
// lesson 4
number('Solve abs(x+4)=2x-1', () => onlySolution((x) => Math.abs(x + 4) - (2 * x - 1)), { '-1': () => (1 - 4) / 3 });
set('Solve abs(2x-1)<=7', le((x) => Math.abs(2 * x - 1), () => 7), [-3, 4], { 'x<=-3 or x>=4': ge((x) => Math.abs(2 * x - 1), () => 7) });
set('abs(x-1)>abs(x-5)', gt((x) => Math.abs(x - 1), (x) => Math.abs(x - 5)), [3], { 'x<3': lt((x) => Math.abs(x - 1), (x) => Math.abs(x - 5)) });
set('Solve 1/(x+1)>1', gt((x) => 1 / (x + 1), () => 1), [-1, 0], { 'x<0': (x) => x < 0 });
roots('Solve abs(x^2-6x)=x', solutionsOf((x) => Math.abs(x * x - 6 * x) - x), { '0, 7': solutionsOf((x) => (x * x - 6 * x) - x) });
set('Use the picture to solve', lt((x) => Math.abs(2 * x - 6), (x) => x), [2, 6], { 'x<2 or x>6': gt((x) => Math.abs(2 * x - 6), (x) => x), 'x>2': (x) => x > 2 });
number('abs(x-4)=0.5x', () => solutionsOf((x) => Math.abs(x - 4) - 0.5 * x).length, { 1: () => solutionsOf((x) => (x - 4) - 0.5 * x).length });
// flip it
number('f(x)=a(x-2)(x+4)', () => factorForPoint, { '-0.25': () => -factorForPoint });
number('a(x+2)(x-4)', () => search([0.5, 1, 1.5, 2, 2.5, 3, 4, 5], (a) => close(extremes((x) => Math.abs(a * (x + 2) * (x - 4)), -2, 4).max, 27, 1e-5)), { '1/3': () => 9 / 27 });
number('f(x)=2x+3', () => ((x) => 2 * x + 3)(Math.abs(-5)), { '-7': () => ((x) => 2 * x + 3)(-5), 7: () => Math.abs(((x) => 2 * x + 3)(-5)) });
number('y=abs(2x+b)', () => bForCorner, { 8: () => -bForCorner });
number('f(x)=(2x+1)/(bx-4)', () => search(ints(-10, 20), (b) => close(horizontalAsymptote((x) => (b * x - 4) / (2 * x + 1)), 3)), { 3: () => 3 });
// mixed review
roots('Solve abs(x+3)=7', solutionsOf((x) => Math.abs(x + 3) - 7), { '-4, 10': solutionsOf((x) => Math.abs(x - 3) - 7), 4: solutionsOf((x) => (x + 3) - 7) });
roots('vertical asymptotes of y=1/(x^2-6x+8)', verticalAsymptotes((x) => 1 / (x * x - 6 * x + 8)), { '-2, -4': [-2, -4], 2: [2] });
asymptote('horizontal asymptote of y=abs((x+1)/(3-x))', () => ({ axis: 'y', value: horizontalAsymptote((x) => Math.abs((x + 1) / (3 - x))) }), { 'y=-1': () => ({ axis: 'y', value: horizontalAsymptote((x) => (x + 1) / (3 - x)) }), 'x=3': () => ({ axis: 'x', value: verticalAsymptotes((x) => (x + 1) / (3 - x))[0] }) });
number('least value of y=1/(5-x^2)', () => extremes((x) => 1 / (5 - x * x), -1.9995, 1.9995).min, { 5: () => extremes((x) => 5 - x * x, -2, 2).max, 1: () => 1 / extremes((x) => 5 - x * x, -2, 2).min });
set('Solve abs(x-2)>=3', ge((x) => Math.abs(x - 2), () => 3), [-1, 5], { '-1<=x<=5': le((x) => Math.abs(x - 2), () => 3) });
set('Solve 1/(x-2)<1', lt((x) => 1 / (x - 2), () => 1), [2, 3], { 'x>3': (x) => x > 3, '2<x<3': gt((x) => 1 / (x - 2), () => 1) });
number('f(abs(x))=0', () => solutionsOf((x) => ((y) => y * y - 8 * y + 15)(Math.abs(x))).length, { 2: () => solutionsOf((x) => x * x - 8 * x + 15).length });
// exam style
number('greatest value of y on C', () => extremes(absoluteOf(examParabola), -2, 4).max, { '-9': () => extremes(examParabola, -80, 80).min, 1: () => extremes(examParabola, -80, 80).argMin }, 'Exam style');
roots('Find the three', solutionsOf((x) => Math.abs(examParabola(x)) - (x + 2)), { '-2, 5': solutionsOf((x) => examParabola(x) - (x + 2)) }, 'Exam style');
number('abs(x^2-2x-8)=4', () => crossingsWith(absoluteOf(examParabola), 4).length, { 2: () => crossingsWith(examParabola, 4).length }, 'Exam style');
roots('vertical asymptotes of C', verticalAsymptotes((x) => 1 / examDenominator(x)), { '3, -5': [3, -5] }, 'Exam style');
number('highest point between its asymptotes', () => extremes((x) => 1 / examDenominator(x), -2.9995, 4.9995).max, { '-16': () => extremes(examDenominator, -80, 80).min, 0.0625: () => Math.abs(extremes((x) => 1 / examDenominator(x), -2.9995, 4.9995).max) }, 'Exam style');
set('Solve 1/(x^2-2x-15)>0', gt((x) => 1 / examDenominator(x)), [-3, 5], { '-3<x<5': lt((x) => 1 / examDenominator(x)) }, 'Exam style');
asymptote('horizontal asymptote of C', () => ({ axis: 'y', value: horizontalAsymptote(examFractionModulus) }), { 'x=-1': () => ({ axis: 'x', value: verticalAsymptotes(examFractionModulus)[0] }), 'y=3': () => ({ axis: 'y', value: onlySolution((x) => (2 * x - 6) / (x + 1)) }) }, 'Exam style');
set('C is below its horizontal asymptote', lt(examFractionModulus, () => 2), [-1, 1], { 'x>-1': (x) => x > -1 }, 'Exam style');
number('are in your answer to part (c)', () => wholeNumbersWhere(lt(examFractionModulus, () => 2), -5, 5), { 5: () => wholeNumbersWhere(le(examFractionModulus, () => 2), -5, 5) }, 'Exam style');
number('How many times does C meet the x-axis', () => solutionsOf(examFourModulusOfX).length, { 2: () => solutionsOf(examQuadraticFour).length }, 'Exam style');
number('least value of y on C', () => extremes(examFourModulusOfX, -80, 80).min, { 3: () => Math.abs(extremes(examFourModulusOfX, -80, 80).argMin), 8: () => examQuadraticFour(Math.abs(0)) }, 'Exam style');
set('Solve f(abs(x))<0', lt(examFourModulusOfX), [-4, -2, 2, 4], { '2<x<4': (x) => x > 2 && x < 4 }, 'Exam style');

// ---- the multiple-choice questions: one claim per option, the correct one first ----
const MC_CHECKS = [];
const mc = (fragments, claims, within = '') => MC_CHECKS.push({ within, fragments: [].concat(fragments), claims });
const fallsToAsymptote = (x) => Math.abs(-3 + 1 / x);
mc('horizontal asymptote of y=abs(f(x))', [close(horizontalAsymptote(fallsToAsymptote), 3), close(horizontalAsymptote(fallsToAsymptote), -3), close(horizontalAsymptote(fallsToAsymptote), 0)]);
const reciprocalOfBowl = (x) => 1 / (x * x + 4);
mc('Which description fits the graph of y=1/(x^2+4)', [
  verticalAsymptotes(reciprocalOfBowl).length === 0 && close(extremes(reciprocalOfBowl, -80, 80).max, 0.25) && extremes(reciprocalOfBowl, -80, 80).min > 0,
  verticalAsymptotes(reciprocalOfBowl).includes(2),
  close(extremes(reciprocalOfBowl, -80, 80).min, 0.25),
]);
const reciprocalWithDoubleRoot = (x) => 1 / ((x - 2) ** 2 * (x + 1));
mc('What does the graph of y=1/(f(x)) do near x=2', [
  reciprocalWithDoubleRoot(2.001) > 1e4 && reciprocalWithDoubleRoot(1.999) > 1e4,
  reciprocalWithDoubleRoot(2.001) > 0 && reciprocalWithDoubleRoot(1.999) < 0,
  !verticalAsymptotes(reciprocalWithDoubleRoot).includes(2),
]);
const firstBars = (x) => Math.abs(2 * x - 1);
const secondBars = (x) => Math.abs(x + 3);
mc('Which is a correct way to solve', [
  GRID.every((x) => (firstBars(x) < secondBars(x)) === ((2 * x - 1) ** 2 < (x + 3) ** 2)),
  GRID.every((x) => (firstBars(x) < secondBars(x)) === (2 * x - 1 < secondBars(x))),
  GRID.every((x) => (firstBars(x) < secondBars(x)) === (firstBars(x) < (x + 3) ** 2)),
]);
const barsAroundFunction = (x) => Math.abs(x * x - 9);
mc('Which could be f(x)', [
  ((fn) => close(fn(-1), 0) && close(fn(3), 0) && close(Math.abs(fn(1)), 6))((x) => 1.5 * (x + 1) * (x - 3)),
  ((fn) => close(fn(-1), 0) && close(fn(3), 0) && close(Math.abs(fn(1)), 6))((x) => 6 * (x + 1) * (x - 3)),
  ((fn) => close(fn(-1), 0) && close(fn(3), 0) && close(Math.abs(fn(1)), 6))((x) => 1.5 * (x + 1) * (x - 3) + 6),
]);
mc('Ana says', [
  GRID.every((x) => barsAroundFunction(x) === ((x * x - 9) < 0 ? -(x * x - 9) : x * x - 9)) && GRID.some((x) => x * x - 9 < 0),
  GRID.every((x) => barsAroundFunction(x) === (-x) * (-x) - 9),
  GRID.every((x) => barsAroundFunction(x) === x * x - 9 + 9),
]);
mc('Ben says', [
  3 * 1.5 - 5 < 0 && Math.abs(1.5 - 1) !== 3 * 1.5 - 5 && Math.abs(2 - 1) === 3 * 2 - 5,
  !(Math.abs(-1 - 1) === -1 + 3),
  // the claim: x-1=-(3x-5) gives x=2. It is false: it gives 4x=6, so x=1.5
  nearList(solutionsOf((x) => (x - 1) + (3 * x - 5)), [2]),
]);
const dipOfThree = (x) => (x - 2) ** 2 - 3;
const reciprocalBetweenAsymptotes = extremes((x) => 1 / dipOfThree(x), 2 - Math.sqrt(3) + 0.0005, 2 + Math.sqrt(3) - 0.0005);
mc('Cleo says', [
  close(reciprocalBetweenAsymptotes.max, -1 / 3, 1e-5) && close(reciprocalBetweenAsymptotes.argMax, 2),
  1 / -3 > 0,
  close(reciprocalBetweenAsymptotes.argMax, -0.5),
]);
const reciprocalOfSquare = (x) => 1 / (x + 1) ** 2;
mc('Dan says', [
  reciprocalOfSquare(-1.001) > 1e4 && reciprocalOfSquare(-0.999) > 1e4,
  !verticalAsymptotes(reciprocalOfSquare).includes(-1),
  reciprocalOfSquare(-1.001) < -1e4 && reciprocalOfSquare(-0.999) < -1e4,
]);
const distanceFromThree = (x) => Math.abs(x - 3);
mc('Eve says', [
  sameSet(lt(distanceFromThree, () => 2), setFromAnswer('1<x<5'), [1, 5]),
  sameSet(lt(distanceFromThree, () => 2), setFromAnswer('x<-1'), [-1, 1, 5]),
  sameSet(lt(distanceFromThree, () => 2), (x) => x - 3 <= 2, [1, 5]),
]);
mc('Which statement is true for every function', [
  [(x) => x - 1, (x) => 1 / x, (x) => x * x - 9].every((fn) => GRID.every((x) => !finite(fn(x)) || Math.abs(fn(x)) >= 0)),
  [(x) => 1 / (x * x + 4)].every((fn) => verticalAsymptotes(fn).length > 0),
  GRID.every((x) => x - 1 === Math.abs(x) - 1),
]);

// ---- worked-example facts, each tested on the function the example is about ----
const WORKED = [
  ['lesson 1: a parabola with two roots', () => nearList(solutionsOf(parabolaWithRoots), [-1, 3]) && close(extremes(parabolaWithRoots, -80, 80).min, -4) && close(extremes(parabolaWithRoots, -80, 80).argMin, 1) && close(extremes(modulusOfParabola, -1, 3).max, 4) && close(extremes(modulusOfParabola, -1, 3).argMax, 1) && close(parabolaWithRoots(0), -3) && close(modulusOfParabola(0), 3) && parabolaWithRoots(-2) > 0 && parabolaWithRoots(4) > 0 && GRID.every((x) => close(parabolaWithRoots(x), (x + 1) * (x - 3))) && nearList(signChanges(parabolaWithRoots), [-1, 3])],
  ['lesson 1: a fraction', () => nearList(verticalAsymptotes(fractionWithZeroAtFour), [-2]) && close(horizontalAsymptote(fractionWithZeroAtFour), 1) && nearList(solutionsOf(fractionWithZeroAtFour), [4]) && close(fractionWithZeroAtFour(0), -2) && fractionWithZeroAtFour(1) < 0 && fractionWithZeroAtFour(3) < 0 && fractionWithZeroAtFour(-5) > 1 && fractionWithZeroAtFour(-3) > 1 && close(horizontalAsymptote(absoluteOf(fractionWithZeroAtFour)), 1) && close(Math.abs(fractionWithZeroAtFour(0)), 2) && [5, 10, 40].every((x) => fractionWithZeroAtFour(x) > 0 && fractionWithZeroAtFour(x) < 1 && close(fractionWithZeroAtFour(x), 1 - 6 / (x + 2)))],
  ['lesson 1: a root that is only touched', () => { const fn = (x) => (x - 1) ** 2 * (x + 2); return nearList(solutionsOf(fn), [-2, 1]) && nearList(signChanges(fn), [-2]) && GRID.filter((x) => x > -2).every((x) => fn(x) >= 0) && GRID.filter((x) => x < -2).every((x) => fn(x) < 0) && close(fn(0), 2); }],
  ['lesson 1: y = f(|x|)', () => { const fn = (x) => parabolaWithRoots(Math.abs(x)); return GRID.every((x) => close(fn(x), x * x - 2 * Math.abs(x) - 3) && close(fn(x), fn(-x))) && GRID.filter((x) => x >= 0).every((x) => close(fn(x), parabolaWithRoots(x))) && nearList(solutionsOf(fn), [-3, 3]) && close(extremes(fn, -80, 80).min, -4) && close(fn(1), -4) && close(fn(-1), -4) && close(fn(0), -3) && fn(0.01) < fn(0) && fn(-0.01) < fn(0) && close(parabolaWithRoots(3), 0); }],
  ['lesson 1: how many solutions', () => [[-1, 0], [0, 2], [1, 4], [3.5, 4], [4, 3], [5, 2]].every(([level, count]) => solutionsOf(modulusOfParabola, level).length === count) && close(extremes(modulusOfParabola, -1, 3).max, 4)],
  ['lesson 1: finding the solutions exactly', () => nearList(solutionsOf(modulusOfParabola, 3), [1 - Math.sqrt(7), 0, 2, 1 + Math.sqrt(7)]) && close((-2) ** 2 - 4 * 1 * -6, 28) && close(Math.sqrt(28), 2 * Math.sqrt(7)) && nearList(solutionsOf((x) => x * x - 2 * x - 6), [1 - Math.sqrt(7), 1 + Math.sqrt(7)]) && nearList(solutionsOf((x) => x * x - 2 * x), [0, 2]) && GRID.every((x) => close(parabolaWithRoots(x) - 3, x * x - 2 * x - 6) && close(parabolaWithRoots(x) + 3, x * x - 2 * x))],
  ['lesson 1: faded', () => { const inner = (x) => x * x - 4 * x; return nearList(signChanges(inner), [0, 4]) && close(extremes(absoluteOf(inner), 0, 4).max, 4) && close(extremes(absoluteOf(inner), 0, 4).argMax, 2) && close(inner(2), -4) && close(absoluteOf(inner)(1), 3) && close(inner(1), -3); }],
  ['lesson 2: a straight line', () => { const fn = (x) => 1 / (2 * x - 3); return nearList(verticalAsymptotes(fn), [1.5]) && fn(2) > 0 && fn(1) < 0 && close(horizontalAsymptote(fn), 0) && close(fn(2), 1) && close(fn(1), -1) && close(2 * 2 - 3, 1) && close(2 * 1 - 3, -1) && close(2 * 0 - 3, -3) && close(fn(0), 1 / -3); }],
  ['lesson 2: a parabola with two roots', () => { const base = (x) => x * x - 6 * x + 5; const fn = (x) => 1 / base(x); return nearList(verticalAsymptotes(fn), [1, 5]) && GRID.every((x) => close(base(x), (x - 1) * (x - 5))) && fn(0) > 0 && fn(6) > 0 && fn(3) < 0 && close(extremes(base, -80, 80).min, -4) && close(extremes(base, -80, 80).argMin, 3) && close(extremes(fn, 1.0005, 4.9995).max, -0.25) && close(extremes(fn, 1.0005, 4.9995).argMax, 3) && close(9 - 18 + 5, -4) && close(fn(0), 0.2) && fn(100) > 0 && fn(-100) > 0 && fn(100) < 0.001; }],
  ['lesson 2: a parabola that never reaches the axis', () => { const base = (x) => x * x - 2 * x + 5; const fn = (x) => 1 / base(x); return verticalAsymptotes(fn).length === 0 && GRID.every((x) => close(base(x), (x - 1) ** 2 + 4)) && close(extremes(base, -80, 80).min, 4) && close(extremes(fn, -80, 80).max, 0.25) && close(extremes(fn, -80, 80).argMax, 1) && extremes(fn, -80, 80).min > 0 && close(fn(0), 0.2) && fn(50) < 0.001; }],
  ['lesson 2: a parabola that opens downwards', () => { const fn = (x) => 1 / (4 - x * x); return nearList(verticalAsymptotes(fn), [-2, 2]) && GRID.every((x) => close(4 - x * x, (2 - x) * (2 + x))) && fn(1) > 0 && fn(-1) > 0 && fn(3) < 0 && fn(-3) < 0 && fn(100) < 0 && close(extremes((x) => 4 - x * x, -80, 80).max, 4) && close(extremes(fn, -1.9995, 1.9995).min, 0.25) && close(extremes(fn, -1.9995, 1.9995).argMin, 0); }],
  ['lesson 2: where the two graphs meet', () => { const base = (x) => x * x - 6 * x + 5; const meeting = solutionsOf((x) => base(x) - 1 / base(x)); return nearList(meeting, [3 - Math.sqrt(5), 3 - Math.sqrt(3), 3 + Math.sqrt(3), 3 + Math.sqrt(5)]) && close(base(meeting[0]), 1, 1e-4) && close(base(meeting[1]), -1, 1e-4) && close(base(meeting[2]), -1, 1e-4) && close(base(meeting[3]), 1, 1e-4) && GRID.every((x) => close(base(x) - 1, x * x - 6 * x + 4) && close(base(x) + 1, x * x - 6 * x + 6)) && close(36 - 16, 20) && close(36 - 24, 12); }],
  ['lesson 2: faded', () => { const base = (x) => x * x + 2 * x - 3; return nearList(verticalAsymptotes((x) => 1 / base(x)), [-3, 1]) && GRID.every((x) => close(base(x), (x + 3) * (x - 1))) && close(extremes(base, -80, 80).min, -4) && close(extremes(base, -80, 80).argMin, -1) && close(1 / -4, -0.25) && close(base(0), -3) && close(horizontalAsymptote((x) => 1 / base(x)), 0); }],
  ['lesson 3: a fraction and its reciprocal', () => { const fn = (x) => (x - 3) / (2 * x + 2); const flipped = (x) => (2 * x + 2) / (x - 3); return GRID.every((x) => !finite(fn(x)) || !finite(flipped(x)) || close(flipped(x), 1 / fn(x))) && nearList(verticalAsymptotes(flipped), [3]) && nearList(solutionsOf(flipped), [-1]) && nearList(verticalAsymptotes(fn), [-1]) && close(horizontalAsymptote(fn), 0.5) && close(horizontalAsymptote(flipped), 2) && fn(-2) > 0 && fn(4) > 0 && fn(0) < 0 && fn(2) < 0 && close(fn(0), -1.5) && close(flipped(0), -2 / 3); }],
  ['lesson 3: a root that is only touched', () => { const fn = (x) => 1 / (x - 2) ** 2; return nearList(verticalAsymptotes(fn), [2]) && fn(1.99) > 0 && fn(2.01) > 0 && fn(1.99) > 1e3 && fn(2.01) > 1e3 && close(fn(1), 1) && close(fn(3), 1) && close(fn(0), 0.25) && fn(100) > 0 && fn(-100) > 0 && fn(100) < 0.001 && close(horizontalAsymptote(fn), 0); }],
  ['lesson 3: a function that goes to zero', () => { const fn = (x) => 2 / (x + 1); return [-5, 0, 3].every((x) => close(1 / fn(x), 0.5 * x + 0.5)) && nearList(verticalAsymptotes(fn), [-1]) && nearList(solutionsOf((x) => 1 / fn(x)), [-1]) && close(1 / fn(0), 0.5) && Math.abs(fn(1e8)) < 1e-6 && Math.abs(1 / fn(1e6)) > 1e5 && Number.isNaN(horizontalAsymptote((x) => 1 / fn(x))); }],
  ['lesson 3: three roots', () => { const cubic = (x) => x * (x - 2) * (x + 3); const fn = (x) => 1 / cubic(x); const between = extremes(cubic, -2.9995, -0.0005); return nearList(verticalAsymptotes(fn), [-3, 0, 2]) && fn(3) > 0 && fn(1) < 0 && fn(-1) > 0 && fn(-4) < 0 && close(horizontalAsymptote(fn), 0) && close(extremes(fn, -2.9995, -0.0005).min, 1 / between.max) && close(extremes(fn, -2.9995, -0.0005).argMin, between.argMax); }],
  ['lesson 3: the modulus of a reciprocal', () => [-5, -1.5, -0.25, 0.5, 2, 7].every((t) => close(Math.abs(1 / t), 1 / Math.abs(t))) && [0, 0.5, 1, 1.4].every((d) => close(1 / Math.abs(2 * (1.5 + d) - 3), 1 / Math.abs(2 * (1.5 - d) - 3)) || d === 0) && nearList(verticalAsymptotes((x) => 1 / Math.abs(2 * x - 3)), [1.5]) && close(1 / Math.abs(2 * 3 - 3), Math.abs(1 / (2 * 3 - 3))) && 1 / (2 * 1 - 3) < 0 && 1 / Math.abs(2 * 1 - 3) > 0 && (1 / (2 * 0 - 3)) < 0 && close(horizontalAsymptote((x) => 1 / Math.abs(2 * x - 3)), 0)],
  ['lesson 3: faded', () => { const fn = (x) => (2 * x + 2) / (x - 4); const flipped = (x) => 1 / fn(x); return GRID.every((x) => !finite(flipped(x)) || close(flipped(x), (x - 4) / (2 * x + 2))) && nearList(verticalAsymptotes(flipped), [-1]) && nearList(verticalAsymptotes(fn), [4]) && nearList(solutionsOf(flipped), [4]) && close(horizontalAsymptote(fn), 2) && close(horizontalAsymptote(flipped), 0.5); }],
  ['lesson 4: a V-shape and a line', () => { const vee = (x) => Math.abs(2 * x - 3); const line = (x) => x + 1; return nearList(solutionsOf((x) => vee(x) - line(x)), [2 / 3, 4]) && close(vee(2 / 3), 5 / 3) && close(vee(4), 5) && close(line(2 / 3), 5 / 3) && close(line(4), 5) && close(line(1.5), 2.5) && close(vee(1.5), 0) && sameSet(lt(vee, line), (x) => x > 2 / 3 + 1e-9 && x < 4 - 1e-9, [2 / 3, 4]) && sameSet(gt(vee, line), (x) => x < 2 / 3 - 1e-9 || x > 4 + 1e-9, [2 / 3, 4]) && close(2 * 4 - 3, 5); }],
  ['lesson 4: an answer that is rejected', () => { const vee = (x) => Math.abs(x - 5); const line = (x) => 3 * x - 3; return nearList(solutionsOf((x) => vee(x) - line(x)), [2]) && close(vee(-1), 6) && close(line(-1), -6) && close(vee(2), 3) && close(line(2), 3) && close(onlySolution(line), 1) && 1 < 5; }],
  ['lesson 4: the modulus of a quadratic', () => { const fn = (x) => Math.abs(x * x - 4); const line = (x) => x + 2; return nearList(solutionsOf((x) => fn(x) - line(x)), [-2, 1, 3]) && close(fn(3), 5) && close(line(3), 5) && close(fn(1), 3) && close(line(1), 3) && close(fn(-2), 0) && close(line(-2), 0) && GRID.every((x) => close((x * x - 4) - (x + 2), x * x - x - 6) && close(-(x * x - 4) - (x + 2), -(x * x + x - 2)) && close(x * x - x - 6, (x - 3) * (x + 2)) && close(x * x + x - 2, (x + 2) * (x - 1))); }],
  ['lesson 4: comparing two moduli', () => GRID.every((x) => close((2 * x - 1) ** 2 - (x + 3) ** 2, (x - 4) * (3 * x + 2)) && close((2 * x - 1) ** 2 - (x + 3) ** 2, (2 * x - 1 - x - 3) * (2 * x - 1 + x + 3))) && sameSet(le(firstBars, secondBars), (x) => x >= -2 / 3 - 1e-9 && x <= 4 + 1e-9, [-2 / 3, 4]) && Math.abs(-1) === 1 && Math.abs(3) === 3 && sameSet((x) => (x - 4) * (3 * x + 2) <= 0, (x) => x >= -2 / 3 && x <= 4, [-2 / 3, 4])],
  ['lesson 4: a reciprocal inequality', () => { const fn = (x) => 1 / (x - 1); return sameSet(gt(fn, () => 2), (x) => x > 1 && x < 1.5, [1, 1.5]) && close(fn(1.5), 2) && close(1.5 - 1, 0.5) && fn(0) < 0 && fn(-10) < 0 && fn(1.001) > 2; }],
  ['lesson 4: faded', () => { const vee = (x) => Math.abs(2 * x + 1); return nearList(solutionsOf((x) => vee(x) - (x + 2)), [-1, 1]) && close(vee(1), 3) && close(1 + 2, 3) && close(vee(-1), 1) && close(-1 + 2, 1) && close(-2 * 1 - 1, -3) && GRID.every((x) => close(-(2 * x + 1) - (x + 2), -3 * x - 3)); }],
  ['flip it: forwards, with asymptotes and corners from the roots', () => { const fn = (x) => (x + 2) * (x - 3); return nearList(signChanges(fn), [-2, 3]) && nearList(verticalAsymptotes((x) => 1 / fn(x)), [-2, 3]) && nearList(solutionsOf(fn), [-2, 3]); }],
  ['flip it: asymptotes and a point', () => { const fn = (x) => 0.5 * (x + 2) * (x - 3); return nearList(verticalAsymptotes((x) => 1 / fn(x)), [-2, 3]) && close(fn(0), -3) && close(1 / fn(0), -1 / 3) && close(0.5 * 2 * -3, -3) && close(-3 / (2 * -3), 0.5); }],
  ['flip it: corners and a highest point', () => [2, -2].every((a) => { const fn = (x) => a * (x - 1) * (x - 5); return nearList(signChanges(fn), [1, 5]) && close(extremes(absoluteOf(fn), 1, 5).max, 8) && close(extremes(absoluteOf(fn), 1, 5).argMax, 3) && close(fn(3), a * 2 * -2) && close(Math.abs(fn(3)), 8); }) && GRID.every((x) => close(Math.abs(2 * (x - 1) * (x - 5)), Math.abs(-2 * (x - 1) * (x - 5))))],
  ['flip it: using the other half', () => { const half = (x) => 3 - 1.5 * x; return [-5, -2, -0.5].every((x) => close(half(Math.abs(x)), 3 + 1.5 * x)) && close(3 + 1.5 * -2, 0) && close(half(2), 0); }],
  ['flip it: asymptotes of a reciprocal', () => { const reciprocal = (x) => (3 * x + 3) / (x - 2); const fn = (x) => (x - 2) / (3 * x + 3); return GRID.every((x) => !finite(reciprocal(x)) || !finite(fn(x)) || close(fn(x), 1 / reciprocal(x))) && nearList(verticalAsymptotes(reciprocal), [2]) && nearList(solutionsOf(reciprocal), [-1]) && close(horizontalAsymptote(reciprocal), 3) && close(horizontalAsymptote(fn), 1 / 3, 1e-4) && close(3 * (-1) + 3, 0); }],
  ['prove it: 1/(x^2+4x+7) is at most a third', () => GRID.every((x) => close(x * x + 4 * x + 7, (x + 2) ** 2 + 3) && 1 / (x * x + 4 * x + 7) <= 1 / 3 + 1e-12) && close(extremes((x) => 1 / (x * x + 4 * x + 7), -80, 80).max, 1 / 3, 1e-6)],
  ['prove it: the graphs of f and 1/f meet only where f is 1 or -1', () => [(x) => x * x - 6 * x + 5, (x) => x ** 3 - x, (x) => 2 * x + 1].every((fn) => { const found = solutionsOf((x) => fn(x) - 1 / fn(x)); return found.length >= 1 && found.every((root) => close(Math.abs(fn(root)), 1, 1e-4)); })],
  ['prove it: the difference of two squares', () => GRID.every((x) => close((3 * x + 1) ** 2 - (x - 5) ** 2, (2 * x + 6) * (4 * x - 4)) && close((2 * x + 6) * (4 * x - 4), 8 * (x + 3) * (x - 1)) && (Math.abs(3 * x + 1) < Math.abs(x - 5)) === ((x + 3) * (x - 1) < 0)) && sameSet((x) => Math.abs(3 * x + 1) < Math.abs(x - 5), (x) => x > -3 && x < 1, [-3, 1])],
  ['prove it: f(|x|) is symmetrical', () => [(x) => x * x - 6 * x + 5, (x) => x ** 3 + 2 * x, (x) => 3 * x - 1].every((fn) => GRID.every((x) => close(fn(Math.abs(x)), fn(Math.abs(-x))))) && GRID.every((x) => Math.abs(-x) === Math.abs(x))],
  ['exam 1: the quadratic and its two cases', () => GRID.every((x) => close(examParabola(x), (x - 1) ** 2 - 9) && close(examParabola(x) - (x + 2), x * x - 3 * x - 10) && close(-examParabola(x) - (x + 2), -(x * x - x - 6)) && close(x * x - 3 * x - 10, (x - 5) * (x + 2)) && close(x * x - x - 6, (x - 3) * (x + 2))) && nearList(signChanges(examParabola), [-2, 4]) && close(extremes(examParabola, -80, 80).min, -9) && close(extremes(examParabola, -80, 80).argMin, 1) && close(4 + 48, 52) && close(4 + 16, 20) && 52 > 0 && 20 > 0 && GRID.every((x) => close(examParabola(x) - 4, x * x - 2 * x - 12) && close(-examParabola(x) - 4, -(x * x - 2 * x - 4))) && [-2, 3, 5].every((x) => x + 2 >= 0)],
  ['exam 2: the denominator and the level -0.1', () => GRID.every((x) => close(examDenominator(x), (x - 1) ** 2 - 16) && close(examDenominator(x), (x + 3) * (x - 5))) && nearList(verticalAsymptotes((x) => 1 / examDenominator(x)), [-3, 5]) && close(extremes(examDenominator, -80, 80).min, -16) && close(1 / -16, -0.0625) && nearList(solutionsOf((x) => 1 / examDenominator(x), -0.1), [1 - Math.sqrt(6), 1 + Math.sqrt(6)]) && close((-2) ** 2 - 4 * 1 * -5, 24) && GRID.every((x) => close(examDenominator(x) + 10, x * x - 2 * x - 5)) && sameSet(gt((x) => 1 / examDenominator(x)), (x) => x < -3 || x > 5, [-3, 5])],
  ['exam 3: the fraction in the modulus', () => { const inside = (x) => (2 * x - 6) / (x + 1); return close(horizontalAsymptote(examFractionModulus), 2) && close(horizontalAsymptote(inside), 2) && nearList(verticalAsymptotes(examFractionModulus), [-1]) && GRID.every((x) => !finite(inside(x)) || (close(inside(x) - 2, -8 / (x + 1)) && !close(inside(x), 2))) && nearList(solutionsOf((x) => examFractionModulus(x) - 2), [1]) && close(examFractionModulus(1), 2) && close(examFractionModulus(0), 6) && close(examFractionModulus(3), 0) && close(examFractionModulus(-3), 6) && close(2 * 1 - 6, -2 * (1 + 1)) && close((2 * 0 - 6) / (0 + 1), -6) && wholeNumbersWhere(lt(examFractionModulus, () => 2), -5, 5) === 4 && close(inside(1) - 2, -4) && close((2 * 1 - 6) - 2 * (1 + 1), -8); }],
  ['exam 4: f(|x|) with f = x^2-6x+8', () => GRID.every((x) => close(examQuadraticFour(x), (x - 2) * (x - 4)) && close(examQuadraticFour(x), (x - 3) ** 2 - 1) && (x >= 0 || close(examFourModulusOfX(x), x * x + 6 * x + 8))) && nearList(solutionsOf(examFourModulusOfX), [-4, -2, 2, 4]) && close(extremes(examFourModulusOfX, -80, 80).min, -1) && close(examFourModulusOfX(0), 8) && close(extremes(examQuadraticFour, 0, 80).argMin, 3) && GRID.every((x) => close(examFourModulusOfX(x), examFourModulusOfX(-x)))],
  ['why it works: the reciprocal of a number', () => nearList(solutionsOf((t) => t - 1 / t), [-1, 1]) && 1 / 2 > 1 / 3 && -1 / 3 > -1 / 2 && -3 < 2 && (-3) ** 2 > 2 ** 2],
  ['mixed review: the modulus statements', () => close(Math.abs(-13), 13) && close(1 / -2.9, -0.3448275, 1e-5) && 1 / -2.9 < -1 / 3 && 1 / -2.8 < -1 / 3 && close(Math.abs(-10 - 3), 13)],
  ['warm-up and check: the stated solutions', () => close(Math.abs(7 - 2), 5) && close(Math.abs(-3 - 2), 5) && close(Math.abs(9), 9) && close(2 * 5 - 1, 9) && close(2 * -1 - 1, -3) && close(0 + 4 - 4, 0) && [0, 3, 5].every((x) => close(Math.abs(x * x - 4 * x), x)) && close(2 * 8 - 16, 0) && close(Math.abs(8 - 4), 0.5 * 8) && close(Math.abs(8 / 3 - 4), 0.5 * (8 / 3)) && close(0.5 * (8 / 3), 4 / 3)],
];

// ================= the tests =================
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));
const SLIP_TOLERANCE = 1e-3; // a slip written as a rounded decimal, such as 0.667 for two thirds

test('every typed question has a truth in the table, and the keys are that truth', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    if (check.kind === 'set') {
      assert.equal(question.mode, 'exact', `${check.fragments[0]}: an inequality is marked in exact mode`);
      for (const key of question.keys) {
        const stated = setFromAnswer(key);
        const miss = firstDisagreement((value) => stated(value), check.truth, check.special);
        assert.equal(miss, null, `${check.fragments[0]}: the key "${key}" disagrees with the truth at ${miss}`);
      }
    } else if (check.kind === 'number') {
      const truth = check.truth();
      assert.ok(finite(truth), `${check.fragments[0]}: a truth`);
      for (const key of question.keys) assert.ok(close(toNumber(key), truth, 1e-5), `${check.fragments[0]}: key ${key} is ${truth}`);
    } else if (check.kind === 'roots') {
      const wanted = sorted(check.truth);
      assert.ok(wanted.length >= 1, `${check.fragments[0]}: roots found`);
      for (const key of question.keys) assert.ok(nearList(numbersTyped(key), wanted), `${check.fragments[0]}: key ${key} is the list ${wanted}`);
    } else {
      const truth = check.truth();
      for (const key of question.keys) { const stated = /=/.test(key) ? parseAsymptote(key) : { axis: truth.axis, value: Number(key) }; assert.deepEqual(stated, truth, `${check.fragments[0]}: key ${key}`); }
    }
  }
  assert.equal(covered.size, typed.length, 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.equal(question.wrongs.length, Object.keys(check.slips).length, `${check.fragments[0]}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(check.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${check.fragments[0]}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${check.fragments[0]}: the message for ${wrongKey} states its numbers`);
      assert.ok(wrong.message.length > 40, `${check.fragments[0]}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${check.fragments[0]}: ${value} is not also a right answer`);
        if (check.kind === 'set') {
          const stated = setFromAnswer(value);
          assert.equal(firstDisagreement((x) => stated(x), slip, check.special), null, `${check.fragments[0]}: the slip "${value}" is not the mistaken method's set`);
          assert.ok(firstDisagreement(slip, check.truth, check.special) !== null, `${check.fragments[0]}: the slip "${value}" differs from the truth`);
        } else if (check.kind === 'number') {
          const expected = slip();
          assert.ok(close(toNumber(value), expected, SLIP_TOLERANCE), `${check.fragments[0]}: the slip ${value} is ${expected}`);
          assert.ok(!close(expected, check.truth(), SLIP_TOLERANCE), `${check.fragments[0]}: the slip ${value} differs from the truth`);
        } else if (check.kind === 'roots') {
          assert.ok(nearList(numbersTyped(value), sorted(slip)), `${check.fragments[0]}: the slip ${value} is the list ${slip}`);
          assert.ok(!nearList(numbersTyped(value), sorted(check.truth)), `${check.fragments[0]}: the slip differs from the truth`);
        } else {
          assert.deepEqual(parseAsymptote(value), slip(), `${check.fragments[0]}: the slip ${value}`);
          assert.notDeepEqual(slip(), check.truth(), `${check.fragments[0]}: the slip differs from the truth`);
        }
      }
    }
  }
});

test('typed answers are accepted in their other written forms, and the wrong ones are refused by the page checker', () => {
  assert.ok(matches('x>5 or x<-3', ['x<-3 or x>5', 'x>5 or x<-3'], 'exact'));
  assert.ok(matches('x > 5  or  x < -3', ['x<-3 or x>5', 'x>5 or x<-3'], 'exact'));
  assert.ok(!matches('x>=5 or x<-3', ['x<-3 or x>5', 'x>5 or x<-3'], 'exact'));
  assert.ok(matches('3>x>-1', ['-1<x<3', '3>x>-1'], 'exact'));
  assert.ok(!matches('-1<=x<3', ['-1<x<3', '3>x>-1'], 'exact'));
  assert.ok(matches('y=1', ['y=1', '1'], 'exact'));
  assert.ok(matches('1', ['y=1', '1'], 'exact'));
  assert.ok(!matches('y=2', ['y=1', '1'], 'exact'));
  const three = ['0, 3, 5', '0, 5, 3', '3, 0, 5', '3, 5, 0', '5, 0, 3', '5, 3, 0', '0 or 3 or 5', '0 or 5 or 3', '3 or 0 or 5', '3 or 5 or 0', '5 or 0 or 3', '5 or 3 or 0'];
  assert.ok(matches('5 or 0 or 3', three, 'value'));
  assert.ok(matches('3, 5, 0', three, 'value'));
  assert.ok(!matches('0 or 3', three, 'value'));
  assert.ok(matches('0.5', ['0.5', '1/2'], 'value'));
  assert.ok(matches('1/2', ['0.5', '1/2'], 'value'));
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  const lengthProblems = [];
  for (const check of MC_CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!seen.has(question), `${check.fragments[0]}: checked twice`);
    seen.add(question);
    assert.equal(question.options.length, check.claims.length, `${check.fragments[0]}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${check.fragments[0]}: one correct option`);
    assert.ok(question.options[0].isCorrect, `${check.fragments[0]}: the correct option is written first (the page shuffles them)`);
    check.claims.forEach((claim, index) => {
      if (index === 0) assert.equal(claim, true, `${check.fragments[0]}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragments[0]}: no two options are the same`);
    const longestWrong = Math.max(...texts.slice(1).map((text) => text.length));
    const shortestWrong = Math.min(...texts.slice(1).map((text) => text.length));
    if (!(texts[0].length < longestWrong && texts[0].length > shortestWrong)) lengthProblems.push(`${check.fragments[0]}: correct ${texts[0].length}, wrong ${texts.slice(1).map((text) => text.length).join('/')}`);
  }
  assert.deepEqual(lengthProblems, [], 'the correct option is neither the shortest nor the longest');
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('every wrong option explains why it is wrong, in plain words', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('every worked example states facts that are true of its graph', () => {
  assert.ok(WORKED.length >= 38, 'a claim for every worked example, flip-it example, proof and exam solution');
  for (const [name, claim] of WORKED) assert.equal(claim(), true, `worked example "${name}"`);
});

// ---- the figures: each is drawn from the function the page names ----
const FRAME = { left: 64, right: 720 - 48, top: 44, bottom: 440 - 52 };
const scaleFor = ([xmin, xmax, ymin, ymax]) => ({
  x: (value) => FRAME.left + ((value - xmin) / (xmax - xmin)) * (FRAME.right - FRAME.left),
  y: (value) => FRAME.bottom - ((value - ymin) / (ymax - ymin)) * (FRAME.bottom - FRAME.top),
  graphX: (pixel) => xmin + ((pixel - FRAME.left) / (FRAME.right - FRAME.left)) * (xmax - xmin),
  graphY: (pixel) => ymin + ((FRAME.bottom - pixel) / (FRAME.bottom - FRAME.top)) * (ymax - ymin),
});
const FIGURE_SPECS = {
  'abs-quadratic': { window: [-3, 5, -8, 8], solid: [modulusOfParabola], dashed: [parabolaWithRoots], dots: [[-1, 0], [3, 0], [1, 4], [1, -4], [0, 3]] },
  'abs-fraction': { window: [-8, 10, -6, 6], solid: [absoluteOf(fractionWithZeroAtFour)], dashed: [fractionWithZeroAtFour], dots: [[4, 0], [0, 2]], vertical: [-2], horizontal: [1] },
  'abs-inside': { window: [-5, 5, -6, 8], solid: [(x) => x * x - 2 * Math.abs(x) - 3], dashed: [parabolaWithRoots], dots: [[3, 0], [-3, 0], [0, -3], [1, -4], [-1, -4]] },
  'reciprocal-line': { window: [-2, 5, -5, 5], solid: [(x) => 1 / (2 * x - 3)], dashed: [(x) => 2 * x - 3], dots: [[2, 1], [1, -1]], vertical: [1.5] },
  'reciprocal-quadratic': { window: [-1, 7, -5, 5], solid: [(x) => 1 / (x * x - 6 * x + 5)], dashed: [(x) => x * x - 6 * x + 5], dots: [[3, -4], [3, -0.25]], vertical: [1, 5] },
  'reciprocal-no-roots': { window: [-3, 5, -2, 8], solid: [(x) => 1 / (x * x - 2 * x + 5)], dashed: [(x) => x * x - 2 * x + 5], dots: [[1, 4], [1, 0.25]] },
  'reciprocal-fraction': { window: [-7, 9, -5, 5], solid: [(x) => (2 * x + 2) / (x - 3)], dashed: [(x) => (x - 3) / (2 * x + 2)], dots: [], vertical: [-1, 3], horizontal: [0.5, 2] },
  'reciprocal-touching': { window: [-1, 5, -2, 6], solid: [(x) => 1 / (x - 2) ** 2], dashed: [(x) => (x - 2) ** 2], dots: [[1, 1], [3, 1]], vertical: [2] },
  'solve-line': { window: [-2, 6, -2, 8], solid: [(x) => Math.abs(2 * x - 3)], dashed: [], lines: [{ cls: 'curve-b', from: [-2, -1], to: [6, 7], fn: (x) => x + 1 }], dots: [[0.67, 1.67], [4, 5]] },
  'which-parabola': { window: [-3, 7, -12, 8], solid: [shownParabola], dashed: [], dots: [] },
  'which-cubic': { window: [-4, 5, -8, 8], solid: [shownCubic], dashed: [], dots: [] },
  'which-values': { window: [-1, 9, -1, 9], solid: [(x) => Math.abs(2 * x - 6)], dashed: [], lines: [{ cls: 'curve-b', from: [-1, -1], to: [9, 9], fn: (x) => x }], dots: [] },
};
const FIGURE_EXPORTS = {
  quadraticWithTwoRoots: parabolaWithRoots, absoluteOfQuadratic: modulusOfParabola, fractionWithZeroAtFour, absoluteOfFraction: absoluteOf(fractionWithZeroAtFour),
  quadraticAtModulusOfX: (x) => x * x - 2 * Math.abs(x) - 3, straightLineThroughOneAndMinusOne: (x) => 2 * x - 3, reciprocalOfStraightLine: (x) => 1 / (2 * x - 3),
  quadraticWithRootsOneAndFive: (x) => x * x - 6 * x + 5, reciprocalOfQuadraticWithRoots: (x) => 1 / (x * x - 6 * x + 5), quadraticWithNoRoots: (x) => x * x - 2 * x + 5,
  reciprocalOfQuadraticWithNoRoots: (x) => 1 / (x * x - 2 * x + 5), fractionWithAsymptoteAtMinusOne: (x) => (x - 3) / (2 * x + 2), reciprocalOfFraction: (x) => (2 * x + 2) / (x - 3),
  perfectSquareRoot: (x) => (x - 2) ** 2, reciprocalOfPerfectSquare: (x) => 1 / (x - 2) ** 2, absoluteOfLine: (x) => Math.abs(2 * x - 3), lineAboveTheCorner: (x) => x + 1,
  questionParabola: shownParabola, questionCubic: shownCubic, questionAbsoluteLine: (x) => Math.abs(2 * x - 6),
};

test('the figures are drawn from the functions the page names, with the dots, asymptotes and lines where the page says', () => {
  for (const [name, expected] of Object.entries(FIGURE_EXPORTS)) {
    for (const x of [-3.7, -1, 0.5, 2.25, 4.1]) {
      const [seen, wanted] = [drawn[name](x), expected(x)];
      assert.ok(close(seen, wanted) || (!finite(seen) && !finite(wanted)), `the figure function ${name} at ${x}: ${seen} against ${wanted}`);
    }
  }
  assert.deepEqual(Object.keys(FIGURES).sort(), [...Object.keys(FIGURE_SPECS), 'rejected'].map((name) => `graphs-modulus-reciprocal-${name}`).sort()); // 'rejected' has its own frame and its own test
  const pathsIn = (svg) => [...svg.matchAll(/<path class="(curve[a-z-]*)" d="([^"]+)"/g)].map((found) => ({ className: found[1], points: [...found[2].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => [Number(point[1]), Number(point[2])]) }));
  const linesIn = (svg, className) => [...svg.matchAll(new RegExp(`<line class="${className}" x1="([\\d.]+)" y1="([\\d.]+)" x2="([\\d.]+)" y2="([\\d.]+)"`, 'g'))].map((found) => found.slice(1).map(Number));
  // A path follows a function when its points are on the curve, allowing for the sub-pixel rounding of the printed coordinates where the curve is steep.
  const follows = (points, fn, scale) => {
    const inside = points.filter(([, pixelY]) => pixelY > FRAME.top + 1 && pixelY < FRAME.bottom - 1);
    return inside.length > 10 && inside.filter((_, index) => index % 5 === 0).every(([pixelX, pixelY]) => [-0.03, -0.015, 0, 0.015, 0.03].some((shift) => Math.abs(pixelY - scale.y(fn(scale.graphX(pixelX + shift)))) < 0.3));
  };
  for (const [name, spec] of Object.entries(FIGURE_SPECS)) {
    const id = `graphs-modulus-reciprocal-${name}`;
    const svg = FIGURES[id]();
    assert.equal(/viewBox="([^"]+)"/.exec(svg)?.[1], '0 0 720 440', `${id}: the standard frame`);
    const scale = scaleFor(spec.window);
    const paths = pathsIn(svg);
    for (const [className, functions] of [['curve', spec.solid], ['curve-b', spec.dashed]]) {
      const ofClass = paths.filter((path) => path.className === className);
      assert.ok(ofClass.length >= functions.length, `${id}: a ${className} path for each function`);
      for (const path of ofClass) assert.ok(functions.some((fn) => follows(path.points, fn, scale)), `${id}: a ${className} path follows none of its functions`);
      for (const fn of functions) assert.ok(ofClass.some((path) => follows(path.points, fn, scale)), `${id}: a ${className} function is never drawn`);
    }
    for (const line of spec.lines ?? []) {
      const found = linesIn(svg, line.cls);
      assert.equal(found.length, 1, `${id}: one ${line.cls} line`);
      const [x1, y1, x2, y2] = found[0];
      assert.ok([[x1, y1, line.from], [x2, y2, line.to]].every(([pixelX, pixelY, [wantedX, wantedY]]) => Math.abs(pixelX - scale.x(wantedX)) < 0.1 && Math.abs(pixelY - scale.y(wantedY)) < 0.1), `${id}: the line runs from ${line.from} to ${line.to}`);
      assert.ok(close(line.fn(line.from[0]), line.from[1]) && close(line.fn(line.to[0]), line.to[1]), `${id}: the line's end points are on its equation`);
    }
    const guides = linesIn(svg, 'guide');
    const upright = guides.filter(([x1, , x2]) => Math.abs(x1 - x2) < 0.01).map(([x1]) => roundTo(scale.graphX(x1), 2));
    const level = guides.filter(([, y1, , y2]) => Math.abs(y1 - y2) < 0.01).map(([, y1]) => roundTo(scale.graphY(y1), 2));
    assert.deepEqual(sorted(upright), sorted(spec.vertical ?? []), `${id}: the vertical asymptote lines`);
    assert.deepEqual(sorted(level), sorted(spec.horizontal ?? []), `${id}: the horizontal asymptote lines`);
    const dots = [...svg.matchAll(/<circle class="pt[a-z -]*" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [roundTo(scale.graphX(Number(found[1])), 2) + 0, roundTo(scale.graphY(Number(found[2])), 2) + 0]);
    const byPosition = (first, second) => first[0] - second[0] || first[1] - second[1];
    assert.deepEqual(dots.sort(byPosition), spec.dots.map(([x, y]) => [x, y]).sort(byPosition), `${id}: the dots`);
    const everyFunction = [...spec.solid, ...spec.dashed, ...(spec.lines ?? []).map((line) => line.fn)];
    for (const [x, y] of spec.dots) assert.ok(everyFunction.some((fn) => Math.abs(fn(x) - y) < 0.01), `${id}: the dot (${x}, ${y}) is on a drawn curve`);
  }
});

test('every vertical asymptote line of a figure is a place where its solid curve runs off to infinity, or a place the page names', () => {
  const runsOff = (fn, at) => Math.abs(fn(at + 1e-7)) > 1e4 && Math.abs(fn(at - 1e-7)) > 1e4;
  for (const name of ['abs-fraction', 'reciprocal-line', 'reciprocal-quadratic', 'reciprocal-fraction', 'reciprocal-touching']) {
    const spec = FIGURE_SPECS[name];
    for (const at of spec.vertical) assert.ok(spec.solid.some((fn) => runsOff(fn, at)) || spec.dashed.some((fn) => runsOff(fn, at)), `${name}: x=${at} is an asymptote of a drawn curve`);
  }
  assert.ok(close(horizontalAsymptote(FIGURE_SPECS['abs-fraction'].solid[0]), 1));
  assert.ok(close(horizontalAsymptote(FIGURE_SPECS['reciprocal-fraction'].solid[0]), 2) && close(horizontalAsymptote(FIGURE_SPECS['reciprocal-fraction'].dashed[0]), 0.5));
});

test('the question figures give nothing away, and every figure is placed once, in the right kind of frame', () => {
  const textOf = (svg, tag) => new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`).exec(svg)[1];
  const answerWords = { 'which-parabola': /\b9\b|nine/i, 'which-cubic': /\b2\b|\btwo\b/i, 'which-values': /\b[26]\b|\btwo\b|\bsix\b/i };
  for (const [name, pattern] of Object.entries(answerWords)) {
    const svg = FIGURES[`graphs-modulus-reciprocal-${name}`]();
    const labels = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((found) => found[1]).filter((label) => /[a-z=]/i.test(label));
    assert.deepEqual(labels.sort(), ['x', 'y'], `${name}: the only words in the picture are the axis letters`);
    const words = `${textOf(svg, 'title')} ${textOf(svg, 'desc')}`;
    assert.doesNotMatch(words, pattern, `${name}: the title and description do not give the answer: ${words}`);
    assert.doesNotMatch(words, /answer|solution|highest|greatest|below the line|above the line/i, `${name}: no hint in the words`);
  }
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
  for (const id of Object.keys(FIGURES).filter((figure) => /which-/.test(figure))) {
    const holder = QUESTIONS.find((question) => question.block.includes(`{fig:${id}}`));
    assert.ok(holder && holder.block.includes('figure class="qfig-lg"'), `${id} sits in its question, in a qfig figure`);
  }
  for (const id of Object.keys(FIGURES).filter((figure) => !/which-/.test(figure))) assert.ok(new RegExp(`<figure class="figure-lg">\\{fig:${id}\\}`).test(SOURCE), `${id} is a large lesson figure`);
  assert.ok(/^[\x00-\x7f]*$/.test(readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'graphs-modulus-reciprocal.mjs'), 'utf8')), 'the figures file is plain ASCII'); // eslint-disable-line no-control-regex
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const lessonSets = ['the modulus of a function', 'the reciprocal of a function', 'reciprocals of fractions and repeated roots', 'modulus equations and inequalities'];
  for (const name of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading === `Check your knowledge: ${name}`).length >= 8, `${name}: at least 8 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Warm-up: what do you remember?').length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: from the graph back to the equation').length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: mixed review').length, 8);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Exam style').length, 16);
  assert.ok(written.length >= 8, 'written show-that questions');
  const lessons = SOURCE.split(/(?=<section>)/).filter((chunk) => /<h2>\d\. /.test(chunk));
  assert.equal(lessons.length, 4, 'four lessons');
  for (const lesson of lessons) {
    assert.ok((lesson.match(/class="worked/g) ?? []).length >= 5, 'at least five worked examples in each lesson');
    assert.equal((lesson.match(/class="worked faded"/g) ?? []).length, 1, 'one faded example in each lesson');
  }
  assert.ok(/<section class="flip-section">/.test(SOURCE), 'a flip-it section');
  assert.ok(/<details class="recap">/.test(SOURCE), 'a recap');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === 'Exam style');
  assert.equal(examParts.length, 16);
  for (let at = 0; at < examParts.length; at += 4) assert.equal(examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0), 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  for (const part of QUESTIONS.filter((question) => question.block.includes('class="markscheme"'))) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  for (const part of QUESTIONS.filter((question) => question.type === 'show')) assert.ok(part.marks >= 3 && part.block.includes('class="markscheme"'), 'every written question has marks and a mark scheme');
  for (const part of QUESTIONS.filter((question) => question.heading === 'Exam style' && question.type === undefined)) assert.ok(part.block.includes('class="markscheme"'), 'every exam part has a mark scheme');
});

test('the decimal answers are stable when the student rounds as they go', () => {
  const nearestBoundary = (value, places) => { const step = 10 ** -places; const lower = Math.floor(value / step) * step; return Math.min(Math.abs(value - (lower + step / 2)), Math.abs(value - (lower - step / 2)), Math.abs(value - (lower + step * 1.5))); };
  const leastDenominator = extremes((x) => x * x - 3 * x + 4, -80, 80).min;
  const exact = extremes((x) => 1 / (x * x - 3 * x + 4), -80, 80).max;
  assert.ok(close(leastDenominator, 1.75) && close(exact, 1 / 1.75, 1e-6));
  assert.ok(nearestBoundary(exact, 2) >= 0.0003, `${exact} is at least 0.0003 from a rounding boundary`);
  assert.equal(roundTo(exact, 2), 0.57);
  for (const intermediatePlaces of [2, 3, 4, 5, 6]) assert.equal(roundTo(1 / roundTo(leastDenominator, intermediatePlaces), 2), 0.57, `stable when the denominator is kept to ${intermediatePlaces} places`);
  for (const text of ['0.5714']) assert.ok(SOURCE.includes(text), `the solution shows ${text}`);
  // every decimal with three or more places that the page prints is a recomputed value, correctly rounded
  const recomputed = [1 / 16, 1 / 3, 1 / 2.9, 1 / 1.75];
  const printedDecimals = [...SOURCE.replace(/<[^>]+>/g, ' ').matchAll(/\d+\.\d{3,}/g)].map((found) => found[0]);
  assert.ok(printedDecimals.length >= 4, 'the long decimals are found');
  for (const text of printedDecimals) {
    const places = text.split('.')[1].length;
    assert.ok(recomputed.some((value) => roundTo(value, places) === Number(text)), `the printed decimal ${text} is a recomputed value`);
  }
});

test('no check question repeats a worked example, and every wrong answer message gives its value', () => {
  const workedProblems = [...SOURCE.matchAll(/<div class="worked[^"]*">\s*<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].flatMap((found) => [...found[1].matchAll(SHORTHAND)].map((maths) => maths[1].replace(/\s+/g, '')));
  const equations = workedProblems.filter((text) => text.length > 10 && /\d/.test(text) && !/f\(/.test(text));
  assert.ok(equations.length >= 12, 'the worked problems are found');
  for (const question of QUESTIONS.filter((candidate) => candidate.heading.startsWith('Check your knowledge') && !/flip|prove|from the graph/.test(candidate.heading))) {
    const text = [...question.text.matchAll(SHORTHAND)].map((maths) => maths[1].replace(/\s+/g, '')).join('|');
    for (const problem of equations) assert.ok(!text.includes(problem), `a check question repeats a worked example: ${problem}`);
  }
  for (const question of typed) for (const wrong of question.wrongs) assert.ok(/\{m:|\d/.test(wrong.html), `${readableText(question).slice(0, 50)}: a message that gives a value`);
});

test('one meaning per letter across the page', () => {
  const allowed = new Set(['x', 'y', 'f', 'g', 'a', 'b', 'c', 'd', 'k', 't', 'C']);
  const lettersIn = (maths) => [...maths.replace(/[a-zA-Z]{2,}/g, ' ').matchAll(/[a-zA-Z]/g)].map((found) => found[0]);
  const used = new Set();
  for (const found of SOURCE.matchAll(SHORTHAND)) for (const letter of lettersIn(found[1])) used.add(letter);
  assert.deepEqual([...used].filter((letter) => !allowed.has(letter)), [], 'only the planned letters');
  // each letter is explained once, in the paragraph "The letters on this page"
  const explained = /<b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(SOURCE)[1];
  for (const letter of used) assert.ok(new RegExp(`\\{m:${letter}[ (}]`).test(explained) || new RegExp(`\\{m:[a-z]\\}, \\{m:[a-z]\\}.*\\{m:${letter}\\}`).test(explained), `the letter ${letter} is explained`);
  // k is a level, C is the curve in an exam question
  const examSection = SOURCE.slice(SOURCE.indexOf('<section class="exam-section">'));
  const beforeExam = SOURCE.slice(0, SOURCE.indexOf('<section class="exam-section">')).replace(explained, ' ');
  assert.ok([...beforeExam.matchAll(SHORTHAND)].every((found) => !lettersIn(found[1]).includes('C')), 'C names the curve in the exam questions only');
  assert.ok([...examSection.matchAll(SHORTHAND)].some((found) => lettersIn(found[1]).includes('C')));
  for (const found of SOURCE.matchAll(SHORTHAND)) if (lettersIn(found[1]).includes('k')) assert.ok(/[=<>]k|k[=<>]/.test(found[1]) || /^k$/.test(found[1]), `k is only a level: ${found[1]}`);
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(SHORTHAND, ' '));
  assert.match(words, /numerator/);
  assert.match(words, /denominator/);
  for (const banned of ['top', 'bottom', 'simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII'); // eslint-disable-line no-control-regex
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.ok(!/\b(the|in the) last question\b/.test(SOURCE.replace(/<[^>]+>/g, ' ')), 'no pointing back to "the last question"');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(SHORTHAND)].map((found) => found[1]);
  assert.ok(shorthand.length > 800, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!text.includes('?'), `no question mark: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*<[^&]/.test(SOURCE), 'no raw "<" inside an attribute');
});

test('the page builds on its two prerequisite topics, and the topic row and extras are in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['rational-graphs.html', '../a-level/modulus.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  const row = topics.split('\n').find((text) => text.includes("t('graphs-modulus-reciprocal'"));
  assert.ok(row, 'the topic row exists');
  assert.match(row, /rational-graphs/);
  assert.match(row, /al:modulus/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'graphs-modulus-reciprocal.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII'); // eslint-disable-line no-control-regex
  assert.match(extras, /reciprocal/);
  assert.match(extras, /modulus/);
});

test('every Further Pure source page has as many closing divs as opening divs', () => {
  const folder = join(ROOT, 'src', 'pages', 'courses', 'further-pure');
  const pages = readdirSync(folder).filter((name) => name.endsWith('.html'));
  assert.ok(pages.length > 5);
  for (const name of pages) {
    const html = readFileSync(join(folder, name), 'utf8');
    assert.equal((html.match(/<div[ >]/g) ?? []).length, (html.match(/<\/div>/g) ?? []).length, `${name}: balanced div tags`);
  }
});

// ---- the pictures with a 540-wide frame, read back from the drawing ----
/** Reads a 540-wide picture back: pixels to graph values for its window, the points of each curve, and the dots. */
function readPicture(svg, { left, right, top, bottom, height, xmin, xmax, ymin, ymax }) {
  const graphX = (pixel) => xmin + ((pixel - left) / (540 - left - right)) * (xmax - xmin);
  const graphY = (pixel) => ymin + ((height - bottom - pixel) / (height - top - bottom)) * (ymax - ymin);
  assert.ok(svg.includes(`viewBox="0 0 540 ${height}"`), 'the size of the picture');
  const curves = [...svg.matchAll(/<path class="(curve[a-z-]*)"([^>]*) d="([^"]+)"/g)].map((found) => ({
    className: found[1], extra: found[2], points: [...found[3].matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((point) => ({ x: graphX(Number(point[1])), y: graphY(Number(point[2])) })),
  }));
  const marks = [...svg.matchAll(/<circle class="(pt|pt-open)" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => ({ isOpen: found[1] === 'pt-open', x: graphX(Number(found[2])), y: graphY(Number(found[3])) }));
  return { curves, marks, unitY: (ymax - ymin) / (height - top - bottom), unitX: (xmax - xmin) / (540 - left - right) };
}
/** Every point of a drawn curve is on the function, to within a small part of a pixel (sideways as well, where the curve is steep). */
const isDrawnFrom = ({ points }, fn, { unitX, unitY }) => points.length > 20 && points.every(({ x, y }) => [-0.02, -0.01, 0, 0.01, 0.02].some((shift) => Math.abs(fn(x + shift * unitX) - y) < 0.5 * unitY));
const marksAre = (marks, wanted) => {
  assert.equal(marks.length, wanted.length, 'the number of dots');
  wanted.forEach(([x, y, isOpen = false], index) => assert.ok(Math.abs(marks[index].x - x) < 0.01 && Math.abs(marks[index].y - y) < 0.01 && marks[index].isOpen === isOpen, `dot ${index + 1} is at (${x}, ${y})`));
};
const descriptionOf = (svg) => /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];

test('the figures module lists its pictures in the order of the page', () => {
  assert.deepEqual(Object.keys(FIGURES), [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]));
});

test('the rejected answer is where the line meets the turned-over part, and not the V', () => {
  const svg = FIGURES['graphs-modulus-reciprocal-rejected']();
  const picture = readPicture(svg, { left: 56, right: 40, top: 48, bottom: 62, height: 610, xmin: -4, xmax: 9, ymin: -9, ymax: 9 });
  const [line, vShape, discarded] = [(x) => 3 * x - 3, (x) => Math.abs(x - 5), (x) => x - 5];
  assert.deepEqual(picture.curves.map(({ className }) => className), ['curve-c', 'curve']);
  assert.ok(isDrawnFrom(picture.curves[0], discarded, picture) && isDrawnFrom(picture.curves[1], vShape, picture));
  assert.ok(picture.curves[0].points.every(({ y }) => y < 0.01), 'only the part below the axis is dotted');
  marksAre(picture.marks, [[2, 3], [-1, -6, true]]);
  assert.ok(line(2) === vShape(2) && line(-1) === discarded(-1) && line(-1) !== vShape(-1));
  assert.equal((svg.match(/<line class="curve-b"/g) ?? []).length, 1);
  assert.match(descriptionOf(svg), /open circle at minus 1, minus 6, which is labelled not on the V/);
  const place = SOURCE.indexOf('{fig:graphs-modulus-reciprocal-rejected}');
  assert.ok(SOURCE.indexOf('The only solution is {m:x=2}. The sketch agrees') < place && place < SOURCE.indexOf('Worked example: the modulus of a quadratic'));
});
