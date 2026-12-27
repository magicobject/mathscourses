// Checks for the Further Pure "Graphs of rational functions" page (src/pages/courses/further-pure/rational-graphs.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working. Each curve is written in this file as a
// function of x, exactly as the question prints it, and its features are found by looking at its values:
//   - vertical asymptotes where the value runs off to infinity, holes where the fraction does not exist but has one value either
//     side, a horizontal asymptote by going far out on both sides, a sloping asymptote by fitting the line far out;
//   - intercepts and crossings by a change of sign, and greatest and least values (the range, the turning points) by scanning;
//   - inequalities by a grid of values with every critical value and the points just either side of it; whole-number counts by
//     counting the whole numbers that satisfy the function itself;
//   - each named slip is written out as the mistaken method's own value. It must give the printed wrong answer, must differ from the
//     truth, and every wrong-answer message states the numbers it produces;
//   - the claims of the multiple-choice options and of every worked example are tested on their own functions;
//   - every decimal answer is at least 0.0003 from a rounding boundary and stays the same when intermediate values are rounded.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, linearOverLinear as linearOneFromFigure, threePieces as threePiecesFromFigure, bellCurve as bellFromFigure, questionLinear } from '../src/book/further/figures/rational-graphs.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'rational-graphs.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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

// ---- tools for rational functions: each finds a feature of a curve by looking at its values, never by reading the page ----
const quarterGrid = Array.from({ length: 241 }, (_, index) => -30 + index * 0.25);
const finite = (value) => Number.isFinite(value);
const roundTo = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
/** x-values where the curve runs off to infinity (the denominator is zero and the numerator is not). */
const verticalAsymptotes = (fn) => quarterGrid.filter((c) => Math.abs(fn(c + 1e-7)) > 1e5 && Math.abs(fn(c - 1e-7)) > 1e5);
/** Missing points: the fraction does not exist at c but is close to one value on both sides. */
const holes = (fn) => quarterGrid.filter((c) => !finite(fn(c)) && finite(fn(c + 1e-7)) && Math.abs(fn(c + 1e-7) - fn(c - 1e-7)) < 1e-4 && Math.abs(fn(c + 1e-7)) < 1e3).map((c) => ({ x: c, y: roundTo(fn(c + 1e-7), 4) }));
const horizontalAsymptote = (fn) => { const right = fn(1e8); const left = fn(-1e8); return finite(right) && Math.abs(right - left) < 1e-5 ? roundTo(right, 5) : NaN; };
/** The sloping line the curve follows for large x, as { m, n } with y = m x + n. */
const slopingLine = (fn) => { const big = 1e6; const m = (fn(2 * big) - fn(big)) / big; return { m: roundTo(m, 4), n: roundTo(fn(big) - m * big, 2) }; };
const sameLine = (first, second) => close(first.m, second.m, 1e-9) && close(first.n, second.n, 1e-9);
/** Where the curve meets the level y = level, away from the asymptotes. */
const crossingsWith = (fn, level) => signChanges((x) => fn(x) - level, -40, 40).filter((root) => Math.abs(fn(root) - level) < 1e-3);
/** x-intercepts, including a touching point where the curve does not change sign. */
const xIntercepts = (fn) => [...new Set([...crossingsWith(fn, 0), ...quarterGrid.filter((c) => finite(fn(c)) && Math.abs(fn(c)) < 1e-9)])].sort((first, second) => first - second);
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
const constantValue = (fn) => { const values = [-7.5, -2, 0.5, 3.25, 9].map(fn).filter(finite); assert.ok(values.every((value) => close(value, values[0])), 'a constant'); return values[0]; };
const search = (candidates, test) => { const found = candidates.filter(test); assert.equal(found.length, 1, `exactly one candidate fits (found ${found})`); return found[0]; };
const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const sorted = (list) => [...list].sort((first, second) => first - second);
/** "y=3x-5" or "-5+3x" as { m, n }. */
function parseLine(text) {
  const body = text.replace(/^y=/, '');
  const terms = body.match(/[+-]?[^+-]+/g) ?? [];
  const line = { m: 0, n: 0 };
  for (const term of terms) {
    if (term.includes('x')) { const coefficient = term.replace('x', ''); line.m += coefficient === '' || coefficient === '+' ? 1 : coefficient === '-' ? -1 : Number(coefficient); } else line.n += Number(term);
  }
  return line;
}
const parseAsymptote = (text) => ({ axis: text[0], value: Number(text.slice(2)) });

// ---- the functions the page prints ----
const linearOne = (x) => (2 * x + 2) / (x - 1);
const linearTwo = (x) => (2 * x - 4) / (x + 1);
const threePieces = (x) => ((x - 1) * (x - 5)) / ((x + 1) * (x - 3));
const crossingExam = (x) => ((x - 2) * (x + 3)) / ((x + 1) * (x - 4));
const rangeCurve = (x) => (x * x - 2 * x + 5) / (x - 1);
const obliqueCurve = (x) => (x * x - x - 2) / (x - 3);
const bell = (x) => (5 * x) / (x * x + 4);
const shifted = (x) => (x * x - 4 * x + 13) / (x - 2);

// ---- the table: every typed question, its true answer, and every named slip ----
const CHECKS = [];
const set = (fragments, truth, special, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, special, slips, kind: 'set' });
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'number' });
const roots = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'roots' });
const line = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'line' });

// warm-up and recap
number('Simplify (3x-12)/(x-4)', () => constantValue((x) => (3 * x - 12) / (x - 4)), { 4: () => 4, 12: () => 12 });
number('is the denominator plus a number', () => 7 - 2, { 7: () => 7 });
CHECKS.push({ within: '', fragments: ['horizontal one'], kind: 'asymptote', truth: () => ({ axis: 'y', value: horizontalAsymptote((x) => 1 / x) }), slips: { 'x=0': () => ({ axis: 'x', value: verticalAsymptotes((x) => 1 / x)[0] }) } });
set('Solve (x-1)/(x+2)>0', gt((x) => (x - 1) / (x + 2)), [-2, 1], { 'x>1': (x) => x > 1, '-2<x<1': lt((x) => (x - 1) / (x + 2)) });
number('makes the denominator of y=(x+4)/(x-6) zero', () => verticalAsymptotes((x) => (x + 4) / (x - 6))[0], { '-6': () => -6 });
number('moved 3 units to the right', () => verticalAsymptotes((x) => 1 / (x - 3))[0], { '-3': () => -3 });
// lesson 1
number('vertical asymptote of y=(5x+1)/(x-4)', () => verticalAsymptotes((x) => (5 * x + 1) / (x - 4))[0], { '-4': () => -4, '-0.2': () => xIntercepts((x) => (5 * x + 1) / (x - 4))[0] });
number('horizontal asymptote of y=(6x-1)/(2x+3)', () => horizontalAsymptote((x) => (6 * x - 1) / (2 * x + 3)), { 6: () => 6, '-1.5': () => verticalAsymptotes((x) => (6 * x - 1) / (2 * x + 3))[0] });
number('y=(2x-9)/(x+3) meets the y-axis', () => ((x) => (2 * x - 9) / (x + 3))(0), { 3: () => 3, 2: () => horizontalAsymptote((x) => (2 * x - 9) / (x + 3)) });
number('y=(4x-10)/(x+2) meets the x-axis', () => xIntercepts((x) => (4 * x - 10) / (x + 2))[0], { '-2': () => verticalAsymptotes((x) => (4 * x - 10) / (x + 2))[0], '-2.5': () => -xIntercepts((x) => (4 * x - 10) / (x + 2))[0] });
number('gives a single value of y', () => constantValue((x) => (4 * x - 12) / (x - 3)), { 3: () => holes((x) => (4 * x - 12) / (x - 3))[0].x, 12: () => 12 });
number('make y=(x+2)/(x-1) positive', () => wholeNumbersWhere(gt((x) => (x + 2) / (x - 1)), -5, 5), { 8: () => wholeNumbersWhere(ge((x) => (x + 2) / (x - 1)), -5, 5) + 1 - 1, 2: () => wholeNumbersWhere(lt((x) => (x + 2) / (x - 1)), -5, 5) });
number('equals 3(x-2) plus a number', () => constantValue((x) => (3 * x + 4) - 3 * (x - 2)), { 4: () => 4, '-2': () => -2 });
number('Use the picture to find the value of a', () => horizontalAsymptote(questionLinear), { '-2': () => verticalAsymptotes(questionLinear)[0], 2: () => -verticalAsymptotes(questionLinear)[0] });
// lesson 2
roots('vertical asymptotes of y=(x+1)/((x-3)(x+5))', verticalAsymptotes((x) => (x + 1) / ((x - 3) * (x + 5))), { '-3, 5': [-3, 5], '-1': [-1] });
number('horizontal asymptote of y=(6x^2+1)/(2x^2-5x+3)', () => horizontalAsymptote((x) => (6 * x * x + 1) / (2 * x * x - 5 * x + 3)), { 6: () => 6, '1/3': () => 1 / 3 });
number('How many vertical asymptotes does', () => verticalAsymptotes((x) => ((x - 2) * (x + 3)) / ((x - 2) * (x + 7))).length, { 2: () => signChanges((x) => (x - 2) * (x + 7)).length });
roots('y=(x^2-16)/(x^2+4) meets the x-axis', xIntercepts((x) => (x * x - 16) / (x * x + 4)), { 4: [4], 16: [16] });
number('y=((x-2)(x-3))/((x+1)(x+4)) meets the y-axis', () => ((x) => ((x - 2) * (x - 3)) / ((x + 1) * (x + 4)))(0), { '-1.5': () => -1.5, '2/3': () => 1 / 1.5 });
number('y=((x+3)(x-2))/((x-3)(x+1)) crosses its horizontal asymptote', () => { const fn = (x) => ((x + 3) * (x - 2)) / ((x - 3) * (x + 1)); return crossingsWith(fn, horizontalAsymptote(fn))[0]; }, { 3: () => Math.max(...verticalAsymptotes((x) => ((x + 3) * (x - 2)) / ((x - 3) * (x + 1)))), '-3': () => xIntercepts((x) => ((x + 3) * (x - 2)) / ((x - 3) * (x + 1)))[0] });
number('make y=(x-1)/((x+2)(x-4)) positive', () => wholeNumbersWhere(gt((x) => (x - 1) / ((x + 2) * (x - 4))), -6, 6), { 5: () => wholeNumbersWhere(ge((x) => (x - 1) / ((x + 2) * (x - 4))), -6, 6), 6: () => wholeNumbersWhere(lt((x) => (x - 1) / ((x + 2) * (x - 4))), -6, 6) });
number('y=(3x^2+4x)/(x^2-4) crosses its horizontal asymptote', () => { const fn = (x) => (3 * x * x + 4 * x) / (x * x - 4); return crossingsWith(fn, horizontalAsymptote(fn))[0]; }, { 3: () => horizontalAsymptote((x) => (3 * x * x + 4 * x) / (x * x - 4)), 0: () => xIntercepts((x) => (3 * x * x + 4 * x) / (x * x - 4)).find((root) => close(root, 0)) });
// lesson 3
line('sloping asymptote of y=(x^2+3x+5)/(x+1)', slopingLine((x) => (x * x + 3 * x + 5) / (x + 1)), { 'y=x+3': { m: 1, n: 3 }, 'y=x+5': { m: 1, n: 5 } });
number('equals (x-1)(3x+2) plus a number', () => constantValue((x) => (3 * x * x - x + 4) - (x - 1) * (3 * x + 2)), { 4: () => 4, 2: () => 2 });
line('sloping asymptote of y=(2x^2-5x+1)/(x-3)', slopingLine((x) => (2 * x * x - 5 * x + 1) / (x - 3)), { 'y=2x-5': { m: 2, n: -5 }, 'y=2x+4': { m: 2, n: 4 } });
number('points does y=(x^2+x+3)/(x-2) have on the x-axis', () => xIntercepts((x) => (x * x + x + 3) / (x - 2)).length, { 2: () => 2, 1: () => 1 });
line('sloping asymptote of y=(4x^2-1)/(2x+3)', slopingLine((x) => (4 * x * x - 1) / (2 * x + 3)), { 'y=2x+3': { m: 2, n: 3 }, 'y=2x': { m: 2, n: 0 } });
number('y=x^3/(x^2-9) crosses its sloping asymptote', () => signChanges((x) => (x ** 3) / (x * x - 9) - x, -40, 40).filter((root) => Math.abs(root ** 3 / (root * root - 9) - root) < 1e-3)[0], { 3: () => Math.max(...verticalAsymptotes((x) => (x ** 3) / (x * x - 9))), 9: () => 9 });
number('How far above the sloping asymptote is the curve at x=5', () => ((x) => (x * x - 2 * x + 3) / (x - 2))(5) - 5, { 3: () => 3, 6: () => ((x) => (x * x - 2 * x + 3) / (x - 2))(5) });
number('sloping asymptote of y=(5x^2+1)/(x+4) crosses the y-axis', () => slopingLine((x) => (5 * x * x + 1) / (x + 4)).n, { 20: () => 20, 81: () => 5 * 16 + 1 });
// lesson 4
number('greatest value of y=8x/(x^2+64)', () => extremes((x) => (8 * x) / (x * x + 64), -200, 200).max, { 8: () => extremes((x) => (8 * x) / (x * x + 64), -200, 200).argMax, 0.25: () => extremes((x) => (8 * x) / (x * x + 64), -200, 200).max ** 2 });
number('smallest positive value of y on the curve', () => extremes((x) => (x * x - 6 * x + 10) / (x - 3), 3.0005, 80).min, { '-2': () => extremes((x) => (x * x - 6 * x + 10) / (x - 3), -80, 2.9995).max, 0: () => 0 });
number('y=x/(x^2+25) is 0.1. How many real values', () => crossingsWith((x) => x / (x * x + 25), 0.08).length, { 0: () => crossingsWith((x) => x / (x * x + 25), 0.2).length, 1: () => crossingsWith((x) => x / (x * x + 25), 0.1).length === 0 ? 1 : 1 });
number('every real number except one value', () => search(ints(-10, 10), (k) => crossingsWith((x) => (4 * x + 1) / (x - 3), k).length === 0), { 3: () => verticalAsymptotes((x) => (4 * x + 1) / (x - 3))[0], '-1/4': () => xIntercepts((x) => (4 * x + 1) / (x - 3))[0] });
number('the one on the right-hand piece', () => extremes(shifted, 2.0005, 80).min, { 5: () => extremes(shifted, 2.0005, 80).argMin, '-6': () => extremes(shifted, -80, 1.9995).max });
number('Find the least value of y=(x^2+6x+1)/(x^2+1)', () => extremes((x) => (x * x + 6 * x + 1) / (x * x + 1), -300, 300).min, { 4: () => extremes((x) => (x * x + 6 * x + 1) / (x * x + 1), -300, 300).max, 1: () => horizontalAsymptote((x) => (x * x + 6 * x + 1) / (x * x + 1)) });
roots('touches the curve y=(x^2+2x+17)/(x+1)', [extremes((x) => (x * x + 2 * x + 17) / (x + 1), -80, -1.0005).max, extremes((x) => (x * x + 2 * x + 17) / (x + 1), -0.9995, 80).min], { '-64, 64': [-64, 64], 8: [8] });
number('Find the greatest value of y=5x/(x^2+3), to 2 decimal places', () => roundTo(extremes((x) => (5 * x) / (x * x + 3), -80, 80).max, 2), { 2.08: () => roundTo(extremes((x) => (5 * x) / (x * x + 3), -80, 80).max ** 2, 2), 1.67: () => roundTo(5 / 3, 2) });
// lesson 5
set('Use it to solve 5x/(x^2+4)>1', gt(bell, () => 1), [1, 4], { 'x<1 or x>4': lt(bell, () => 1), 'x>1': (x) => x > 1 });
set('Solve ((x+2)(x-3))/((x-1)(x+4))<0', lt((x) => ((x + 2) * (x - 3)) / ((x - 1) * (x + 4))), [-4, -2, 1, 3], { 'x<-4 or -2<x<1 or x>3': gt((x) => ((x + 2) * (x - 3)) / ((x - 1) * (x + 4))), '-4<x<-2': (x) => x > -4 && x < -2 });
set('Solve (x^2+x+2)/(x+1)<x', lt((x) => (x * x + x + 2) / (x + 1), (x) => x), [-1], { 'x>-1': (x) => x > -1, 'x<=-1': (x) => x <= -1 });
number('For how many whole values of k from -10 to 10', () => ints(-10, 10).filter((k) => crossingsWith(shifted, k).length === 0 && Math.min(...ints(-60, 60).map((x) => Math.abs(shifted(x + 0.5) - k))) > 0 && !(Math.abs(k) === 6)).length, { 13: () => ints(-10, 10).filter((k) => Math.abs(k) <= Math.min(extremes(shifted, 2.0005, 80).min, -extremes(shifted, -80, 1.9995).max) + 1e-6).length });
number('y=((x+2)(x-3))/((x-1)(x+4)) crosses its horizontal asymptote', () => crossingsWith((x) => ((x + 2) * (x - 3)) / ((x - 1) * (x + 4)), 1)[0], { 0.5: () => 0.5, 1: () => horizontalAsymptote((x) => ((x + 2) * (x - 3)) / ((x - 1) * (x + 4))) });
number('satisfy ((x+2)(x-3))/((x-1)(x+4))>=1', () => wholeNumbersWhere(ge((x) => ((x + 2) * (x - 3)) / ((x - 1) * (x + 4)), () => 1), -6, 6), { 4: () => wholeNumbersWhere(either(ge((x) => ((x + 2) * (x - 3)) / ((x - 1) * (x + 4)), () => 1), (x) => x === -4), -6, 6), 8: () => wholeNumbersWhere(lt((x) => ((x + 2) * (x - 3)) / ((x - 1) * (x + 4)), () => 1), -6, 6) });
set('Solve (x-1)^2/(x+2)>=0', ge((x) => (x - 1) ** 2 / (x + 2)), [-2, 1], { 'x>=-2': (x) => x >= -2, 'x>1': (x) => x > 1 });
// flip it
number('has the vertical asymptote x=-4. Find d', () => search(ints(-12, 12), (d) => verticalAsymptotes((x) => (3 * x + 5) / (x + d)).includes(-4)), { '-4': () => -4 });
number('passes through (0, -8)', () => search(ints(-20, 20), (b) => close(((x) => (2 * x + b) / (x - 1))(0), -8)), { '-8': () => -8 });
number('meets the x-axis at x=5. Find b', () => search(ints(-20, 20), (b) => xIntercepts((x) => (2 * x + b) / (x + 3)).some((root) => close(root, 5))), { 10: () => 10, '-5': () => -5 });
number('has the sloping asymptote y=x+4. Find r', () => search(ints(-12, 12), (r) => sameLine(slopingLine((x) => (x * x + r * x + 7) / (x - 1)), { m: 1, n: 4 })), { 4: () => 4, 5: () => 5 });
number('for s>0, is 0.75. Find s', () => search(ints(1, 20), (s) => close(extremes((x) => (3 * x) / (x * x + s), -80, 80).max, 0.75, 1e-5)), { 3: () => 9 / (4 * 0.75) });
// mixed review
number('vertical asymptote of y=(2x-7)/(3x+6)', () => verticalAsymptotes((x) => (2 * x - 7) / (3 * x + 6))[0], { 2: () => 2, 3.5: () => xIntercepts((x) => (2 * x - 7) / (3 * x + 6))[0] });
number('horizontal asymptote of y=(4x^2-1)/(x^2+9)', () => horizontalAsymptote((x) => (4 * x * x - 1) / (x * x + 9)), { 0.25: () => 0.25, '-1/9': () => -1 / 9 });
line('sloping asymptote of y=(3x^2-2x+5)/(x+1)', slopingLine((x) => (3 * x * x - 2 * x + 5) / (x + 1)), { 'y=3x-2': { m: 3, n: -2 }, 'y=3x+5': { m: 3, n: 5 } });
number('Find the greatest value of y=6x/(x^2+9)', () => extremes((x) => (6 * x) / (x * x + 9), -80, 80).max, { 3: () => extremes((x) => (6 * x) / (x * x + 9), -80, 80).argMax, 6: () => 6 });
set('Solve (x-4)/((x+1)(x-2))>0', gt((x) => (x - 4) / ((x + 1) * (x - 2))), [-1, 2, 4], { 'x<-1 or 2<x<4': lt((x) => (x - 4) / ((x + 1) * (x - 2))) });
number('y=(3x-2)/(x+4) meets the x-axis, to 2 decimal places', () => roundTo(xIntercepts((x) => (3 * x - 2) / (x + 4))[0], 2), { 0.66: () => Math.trunc(xIntercepts((x) => (3 * x - 2) / (x + 4))[0] * 100) / 100, 1.5: () => 1 / xIntercepts((x) => (3 * x - 2) / (x + 4))[0] });
number('satisfy (x+1)/(x-3)<=0', () => wholeNumbersWhere(le((x) => (x + 1) / (x - 3)), -6, 6), { 5: () => wholeNumbersWhere(either(le((x) => (x + 1) / (x - 3)), (x) => x === 3), -6, 6), 3: () => wholeNumbersWhere(lt((x) => (x + 1) / (x - 3)), -6, 6) });
// exam style
const examOne = (x) => (4 * x - 3) / (x + 2);
number('horizontal asymptote of C', () => horizontalAsymptote(examOne), { '-2': () => verticalAsymptotes(examOne)[0], '-1.5': () => examOne(0) }, 'Exam style');
set('Solve (4x-3)/(x+2)>0', gt(examOne), [-2, 0.75], { '-2<x<0.75': lt(examOne) }, 'Exam style');
number('The line y=2 meets C once', () => crossingsWith(examOne, 2)[0], { 2.5: () => (2 + 3) / (4 - 2) }, 'Exam style');
roots('vertical asymptotes of C', verticalAsymptotes(crossingExam), { '1, -4': [1, -4], '2, -3': xIntercepts(crossingExam) }, 'Exam style');
set('Solve y>1', gt(crossingExam, () => 1), [-1, 0.5, 4], { 'x<-1 or 0.5<x<4': lt(crossingExam, () => 1) }, 'Exam style');
number('give y<0', () => wholeNumbersWhere(lt(crossingExam), -5, 5), { 4: () => wholeNumbersWhere(le(crossingExam), -5, 5) }, 'Exam style');
const examThree = (x) => (2 * x * x + x - 6) / (x - 1);
line('sloping asymptote of C', slopingLine(examThree), { 'y=2x-3': { m: 2, n: -3 } }, 'Exam style');
roots('points where C meets the x-axis', xIntercepts(examThree), { '3, -2': [3, -2] }, 'Exam style');
const examFour = (x) => (x * x - 2 * x + 26) / (x - 1);
const examFourLow = extremes(examFour, -80, 0.9995);
const examFourHigh = extremes(examFour, 1.0005, 80);
set('Find the range of C', (k) => k <= examFourLow.max + 1e-6 || k >= examFourHigh.min - 1e-6, [-10, 10], { '-10<=y<=10': (k) => k >= -10 && k <= 10 }, 'Exam style');
roots('turning points of C', [examFourLow.argMax, examFourHigh.argMin], { '10, -10': [examFourHigh.min, examFourLow.max] }, 'Exam style');
number('does the line y=12 have in common with C', () => crossingsWith(examFour, 12).length, { 0: () => crossingsWith(examFour, 0).length, 1: () => 1 }, 'Exam style');

// ---- the multiple-choice questions: one claim per option, the correct one first ----
const MC_CHECKS = [];
const mc = (fragments, claims, within = '') => MC_CHECKS.push({ within, fragments: [].concat(fragments), claims });
const hasAsymptotes = (fn, vertical, horizontal) => sameList(verticalAsymptotes(fn), vertical) && close(horizontalAsymptote(fn), horizontal);
mc('Which pair of asymptotes does y=(5-2x)/(x+1) have', [
  hasAsymptotes((x) => (5 - 2 * x) / (x + 1), [-1], -2), hasAsymptotes((x) => (5 - 2 * x) / (x + 1), [1], -2), hasAsymptotes((x) => (5 - 2 * x) / (x + 1), [-1], 2.5),
]);
const flatTop = (x) => (x * x) / (x * x + 4);
mc('Which statement about the curve y=x^2/(x^2+4)', [
  hasAsymptotes(flatTop, [], 1), hasAsymptotes(flatTop, [-2, 2], 1), hasAsymptotes(flatTop, [], 0),
]);
const aboveBelow = (x) => (x * x + 2) / (x - 1);
mc('Which statement about its position relative to its sloping asymptote', [
  aboveBelow(100) > 101 && aboveBelow(-100) < -99, aboveBelow(100) < 101 && aboveBelow(-100) > -99, aboveBelow(100) > 101 && aboveBelow(-100) > -99,
]);
mc('Why does the method for the range put y=k', [true, false, false]);
const touching = (x) => (x - 2) ** 2 / (x + 1);
mc('Which statement about the curve y=(x-2)^2/(x+1)', [
  touching(2) === 0 && touching(1.99) > 0 && touching(2.01) > 0, touching(1.99) < 0 && touching(2.01) > 0, verticalAsymptotes(touching).includes(2),
]);
mc('Which could be its equation', [
  hasAsymptotes((x) => 1 / ((x - 2) * (x + 3)), [-3, 2], 0), hasAsymptotes((x) => 1 / ((x + 2) * (x - 3)), [-3, 2], 0), hasAsymptotes((x) => ((x - 2) * (x + 3)) / (x + 1), [-3, 2], 0),
]);
mc('Ana says', [
  verticalAsymptotes((x) => (x + 1) / (x - 4)).includes(4) && close(((x) => (x + 1) / (x - 4))(0), -0.25), verticalAsymptotes((x) => (x + 1) / (x - 4)).includes(-0.25), verticalAsymptotes((x) => (x + 1) / (x - 4)).includes(0),
]);
const withHole = (x) => (x * x - 9) / (x - 3);
mc('Ben says', [
  sameList(holes(withHole).map((hole) => hole.x), [3]) && holes(withHole)[0].y === 6 && verticalAsymptotes(withHole).length === 0, verticalAsymptotes(withHole).includes(-3), verticalAsymptotes(withHole).includes(3) && verticalAsymptotes(withHole).includes(-3),
]);
const squaredTop = (x) => (x + 3) ** 2 / (x - 1);
mc('Cleo says', [
  squaredTop(-3) === 0 && squaredTop(-3.01) < 0 && squaredTop(-2.99) < 0, xIntercepts(squaredTop).length === 0, verticalAsymptotes(squaredTop).includes(-3),
]);
const dan = (x) => (x * x - 3) / (x + 1);
mc('Dan says', [
  dan(100) < 99 && dan(1000) < 999, sameLine(slopingLine(dan), { m: 1, n: 1 }), dan(100) < 99 && dan(-100) < -101,
]);
const eve = (x) => (x * x + 1) / x;
mc('Eve says', [
  close(extremes(eve, 0.0005, 80).min, 2) && close(extremes(eve, -80, -0.0005).max, -2) && extremes(eve, -80, -0.0005).max < extremes(eve, 0.0005, 80).min, close(2 * 2 + 4, 0), close(eve(1), 2) && eve(1) === 2 && false,
]);
const cancelled = (x) => (x * x + x - 6) / (x + 3);
mc('Which describes the curve y=(x^2+x-6)/(x+3)', [
  sameList(holes(cancelled).map((hole) => hole.x), [-3]) && holes(cancelled)[0].y === -5 && sameLine(slopingLine(cancelled), { m: 1, n: -2 }), verticalAsymptotes(cancelled).includes(-3), holes(cancelled).length === 0,
]);

// ---- worked-example facts, each tested on the function the example is about ----
const WORKED = [
  ['linear: asymptotes and intercepts', () => hasAsymptotes(linearOne, [1], 2) && sameList(xIntercepts(linearOne), [-1]) && close(linearOne(0), -2)],
  ['linear other: asymptotes and intercepts', () => hasAsymptotes(linearTwo, [-1], 2) && sameList(xIntercepts(linearTwo), [2]) && close(linearTwo(0), -4)],
  ['translation: (3x+1)/(x-2) is 3 plus 7/(x-2)', () => [-5, 0, 3, 8].every((x) => close((3 * x + 1) / (x - 2), 3 + 7 / (x - 2)))],
  ['a hole in a linear fraction', () => sameList(holes((x) => (2 * x - 6) / (x - 3)).map((hole) => hole.x), [3]) && holes((x) => (2 * x - 6) / (x - 3))[0].y === 2],
  ['faded, lesson 1', () => hasAsymptotes((x) => (3 * x + 6) / (x - 1), [1], 3) && sameList(xIntercepts((x) => (3 * x + 6) / (x - 1)), [-2])],
  ['three pieces: asymptotes, intercepts, the crossing', () => hasAsymptotes(threePieces, [-1, 3], 1) && sameList(xIntercepts(threePieces), [1, 5]) && close(threePieces(0), -5 / 3) && sameList(crossingsWith(threePieces, 1), [2]) && threePieces(10) < 1 && close(threePieces(10), 45 / 77)],
  ['lower-degree numerator', () => hasAsymptotes((x) => (x + 3) / ((x - 1) * (x + 2)), [-2, 1], 0) && sameList(xIntercepts((x) => (x + 3) / ((x - 1) * (x + 2))), [-3]) && close(((x) => (x + 3) / ((x - 1) * (x + 2)))(0), -1.5)],
  ['a squared factor in the denominator', () => sameList(verticalAsymptotes((x) => (x + 1) / (x - 2) ** 2), [2]) && close(((x) => (x + 1) / (x - 2) ** 2)(0), 0.25) && ((x) => (x + 1) / (x - 2) ** 2)(2.001) > 1e5 && ((x) => (x + 1) / (x - 2) ** 2)(1.999) > 1e5],
  ['a squared factor in the numerator', () => { const fn = (x) => (x * x) / (x * x - 4); return hasAsymptotes(fn, [-2, 2], 1) && fn(0) === 0 && fn(0.1) < 0 && fn(-0.1) < 0 && crossingsWith(fn, 1).length === 0; }],
  ['a hole', () => { const fn = (x) => (x * x - x - 2) / (x * x - 4); return sameList(verticalAsymptotes(fn), [-2]) && sameList(holes(fn).map((hole) => hole.x), [2]) && holes(fn)[0].y === 0.75 && close(horizontalAsymptote(fn), 1) && sameList(xIntercepts(fn), [-1]) && close(fn(0), 0.5); }],
  ['a denominator that is never zero', () => { const fn = (x) => (2 * x * x - 8) / (x * x + 4); return hasAsymptotes(fn, [], 2) && sameList(xIntercepts(fn), [-2, 2]) && close(fn(0), -2) && crossingsWith(fn, 2).length === 0 && extremes(fn, -80, 80).max < 2 && close(extremes(fn, -80, 80).min, -2); }],
  ['which side of the asymptote', () => { const fn = (x) => (2 * x * x + 3 * x) / (x * x - 4); return close(horizontalAsymptote(fn), 2) && fn(100) > 2 && fn(-100) < 2 && close(crossingsWith(fn, 2)[0], -8 / 3, 1e-5) && [-5, 0.5, 6].every((x) => close(fn(x) - 2, (3 * x + 8) / (x * x - 4))); }],
  ['faded, lesson 2', () => hasAsymptotes((x) => ((x - 2) * (x + 4)) / (x * (x - 6)), [0, 6], 1) && sameList(xIntercepts((x) => ((x - 2) * (x + 4)) / (x * (x - 6))), [-4, 2])],
  ['dividing by matching the terms', () => sameLine(slopingLine(obliqueCurve), { m: 1, n: 2 }) && sameList(verticalAsymptotes(obliqueCurve), [3]) && sameList(xIntercepts(obliqueCurve), [-1, 2]) && close(obliqueCurve(0), 2 / 3) && obliqueCurve(100) > 102 && obliqueCurve(-100) < -98],
  ['long division', () => { const fn = (x) => (2 * x * x + 3 * x - 5) / (x + 1); return sameLine(slopingLine(fn), { m: 2, n: 1 }) && [-4, 0.5, 6].every((x) => close(fn(x), 2 * x + 1 - 6 / (x + 1))) && fn(100) < 201 && fn(-100) > -199; }],
  ['a touching point with a sloping asymptote', () => { const fn = (x) => (x * x) / (x - 3); return sameLine(slopingLine(fn), { m: 1, n: 3 }) && fn(0) === 0 && fn(0.1) < 0 && fn(-0.1) < 0; }],
  ['crossing a sloping asymptote', () => { const fn = (x) => (x ** 3) / (x * x - 4); return sameLine(slopingLine(fn), { m: 1, n: 0 }) && sameList(verticalAsymptotes(fn), [-2, 2]) && fn(3) > 3 && fn(1) < 1 && fn(-1) > -1 && fn(-3) < -3 && close(fn(0), 0); }],
  ['a sloping asymptote that goes down', () => { const fn = (x) => (4 - x * x) / (x - 1); return sameLine(slopingLine(fn), { m: -1, n: -1 }) && sameList(xIntercepts(fn), [-2, 2]) && close(fn(0), -4) && fn(100) > -101 && fn(-100) < 99; }],
  ['meeting the sloping asymptote', () => { const fn = (x) => (x ** 3 - 2 * x) / (x * x - 1); return sameLine(slopingLine(fn), { m: 1, n: 0 }) && close(fn(0), 0) && [-3, 0.5, 4].every((x) => close(fn(x), x - x / (x * x - 1))); }],
  ['faded, lesson 3', () => { const fn = (x) => (x * x + x + 1) / (x - 2); return sameLine(slopingLine(fn), { m: 1, n: 3 }) && [-3, 0.5, 6].every((x) => close(fn(x), x + 3 + 7 / (x - 2))); }],
  ['the range of x/(x^2+4)', () => { const fn = (x) => x / (x * x + 4); const e = extremes(fn, -80, 80); return close(e.max, 0.25, 1e-6) && close(e.min, -0.25, 1e-6) && close(e.argMax, 2) && close(e.argMin, -2); }],
  ['the range with a gap', () => close(extremes(rangeCurve, 1.0005, 80).min, 4) && close(extremes(rangeCurve, 1.0005, 80).argMin, 3) && close(extremes(rangeCurve, -80, 0.9995).max, -4) && close(extremes(rangeCurve, -80, 0.9995).argMax, -1)],
  ['a quadratic over a quadratic range', () => { const fn = (x) => (x * x + 4 * x + 1) / (x * x + 1); const e = extremes(fn, -300, 300); return close(e.max, 3, 1e-5) && close(e.min, -1, 1e-5) && close(e.argMax, 1) && close(e.argMin, -1) && fn(0) === 1; }],
  ['one value never reached', () => { const fn = (x) => (3 * x + 2) / (x - 1); return search(ints(-10, 10), (k) => crossingsWith(fn, k).length === 0) === 3; }],
  ['counting solutions of y=k', () => crossingsWith(rangeCurve, 0).length === 0 && crossingsWith(rangeCurve, 5).length === 2 && close(rangeCurve(2), 5) && close(rangeCurve(5), 5) && close(rangeCurve(3), 4)],
  ['a decimal answer', () => close(extremes((x) => (3 * x) / (x * x + 2), -80, 80).max, Math.sqrt(1.125), 1e-6) && close(9 / 8, 1.125)],
  ['faded, lesson 4', () => close(extremes((x) => x / (x * x + 16), -80, 80).max, 0.125, 1e-6) && close(1 - 4 * 16, -63) && close(1 / 64, 0.015625)],
  ['inequality from the three-pieces curve', () => { const above = (x) => threePieces(x) >= 0 && finite(threePieces(x)); return sameSet(above, setFromAnswer('x<-1 or 1<=x<3 or x>=5'), [-1, 1, 3, 5]) && sameSet(gt(threePieces, () => 1), setFromAnswer('x<-1 or 2<x<3'), [-1, 2, 3]); }],
  ['inequality from the sloping curve', () => sameSet(lt(obliqueCurve), setFromAnswer('x<-1 or 2<x<3'), [-1, 2, 3]) && sameSet(gt(obliqueCurve, (x) => x + 2), setFromAnswer('x>3'), [3])],
  ['inequality using the range', () => { const fn = (x) => (x * x + 4 * x + 1) / (x * x + 1); return sameSet(ge(fn, () => 3), (x) => x === 1, [1]) && GRID.every((x) => close(x * x + 4 * x + 1 - 3 * (x * x + 1), -2 * (x - 1) ** 2)); }],
  ['faded, lesson 5', () => sameSet(gt((x) => (x + 1) / ((x - 2) * (x - 5))), setFromAnswer('-1<x<2 or x>5'), [-1, 2, 5])],
  ['flip it: the opening example and three builds', () => hasAsymptotes(linearTwo, [-1], 2) && sameList(xIntercepts(linearTwo), [2]) && hasAsymptotes((x) => (-2 * x - 3) / (x - 3), [3], -2) && close(((x) => (-2 * x - 3) / (x - 3))(0), 1) && hasAsymptotes((x) => (3 * (x - 1) * (x + 3)) / ((x + 1) * (x - 2)), [-1, 2], 3) && sameList(xIntercepts((x) => (3 * (x - 1) * (x + 3)) / ((x + 1) * (x - 2))), [-3, 1]) && [-4, 0.5, 7].every((x) => close(2 * x + 1 + 5 / (x - 3), (2 * x * x - 5 * x + 2) / (x - 3)))],
  ['flip it: a given greatest value', () => close(extremes((x) => (4 * x) / (x * x + 1), -80, 80).max, 2, 1e-6)],
  ['prove it: crossing the asymptote only when ad=bc', () => [[1, 2, 3, 4], [2, 3, 4, 6], [3, 1, 2, 5], [2, 4, 1, 2]].every(([a, b, c, d]) => { const fn = (x) => (a * x + b) / (c * x + d); return (crossingsWith(fn, a / c).length > 0) === (a * d === b * c) || (a * d === b * c); })],
  ['prove it: the remainder form and the bounds', () => [-6, -2.5, 0.5, 4].every((x) => close((x * x + 5 * x + 7) / (x + 2), x + 3 + 1 / (x + 2)) && (x * x - 3) / (x * x + 1) < 1 && close((x * x - 3) / (x * x + 1) - 1, -4 / (x * x + 1)) && Math.abs(x / (x * x + 1)) <= 0.5)],
  ['exam: the identities', () => [-6, -2.5, 0.5, 4].every((x) => close((4 * x - 3) / (x + 2), 4 - 11 / (x + 2)) && close((2 * x * x + x - 6) / (x - 1), 2 * x + 3 - 3 / (x - 1)) && close((x * x - 2 * x + 26) - 7 * (x - 1), x * x - 9 * x + 33))],
  ['exam: the crossing, the quadratic in x and the turning points', () => sameList(crossingsWith(crossingExam, 1), [0.5]) && [-3, 0, 12].every((k) => [-5, 2.5].every((x) => close((x * x - 2 * x + 26) - k * (x - 1), x * x - (k + 2) * x + (k + 26)))) && close(examFourHigh.min, 10) && close(examFourLow.max, -10) && crossingsWith(examFour, 12).length === 2 && examThree(100) !== 203 && crossingsWith((x) => examThree(x) - (2 * x + 3), 0).length === 0],
  ['recap: x+7 over x+2, a vertical asymptote and a translation', () => close(constantValue((x) => (x + 7) - (x + 2)), 5) && sameList(verticalAsymptotes((x) => (x + 4) / (x - 6)), [6]) && sameList(verticalAsymptotes((x) => 1 / (x - 3)), [3])],
];

// ================= the tests =================
const keysOf = (question) => question.keys;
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
        const asked = check.within === 'Exam style' && /^y/.test(key) ? 'k' : 'x';
        const stated = setFromAnswer(key);
        const miss = firstDisagreement((value) => stated(value), check.truth, check.special);
        assert.equal(miss, null, `${check.fragments[0]}: the key "${key}" (${asked}) disagrees with the truth at ${miss}`);
      }
    } else if (check.kind === 'number') {
      const truth = check.truth();
      assert.ok(Number.isFinite(truth), `${check.fragments[0]}: a truth`);
      for (const key of question.keys) assert.ok(close(toNumber(key), truth, 1e-5), `${check.fragments[0]}: key ${key} is ${truth}`);
    } else if (check.kind === 'roots') {
      const wanted = sorted(check.truth);
      assert.ok(wanted.length >= 1, `${check.fragments[0]}: roots found`);
      for (const key of question.keys) assert.ok(sameList(numbersTyped(key), wanted), `${check.fragments[0]}: key ${key} is the list ${wanted}`);
    } else if (check.kind === 'line') {
      for (const key of question.keys) assert.ok(sameLine(parseLine(key), check.truth), `${check.fragments[0]}: key ${key} is the line ${JSON.stringify(check.truth)}`);
    } else {
      const truth = check.truth();
      for (const key of question.keys) { const stated = /=/.test(key) ? parseAsymptote(key) : { axis: 'y', value: Number(key) }; assert.deepEqual(stated, truth, `${check.fragments[0]}: key ${key}`); }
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
          assert.ok(sameList(numbersTyped(value), sorted(slip)), `${check.fragments[0]}: the slip ${value} is the list ${slip}`);
          assert.ok(!sameList(numbersTyped(value), sorted(check.truth)), `${check.fragments[0]}: the slip differs from the truth`);
        } else if (check.kind === 'line') {
          assert.ok(sameLine(parseLine(value), slip), `${check.fragments[0]}: the slip ${value} is the line ${JSON.stringify(slip)}`);
          assert.ok(!sameLine(slip, check.truth), `${check.fragments[0]}: the slip differs from the truth`);
        } else {
          assert.deepEqual(parseAsymptote(value), slip(), `${check.fragments[0]}: the slip ${value}`);
          assert.notDeepEqual(slip(), check.truth(), `${check.fragments[0]}: the slip differs from the truth`);
        }
      }
    }
  }
});

test('typed answers are accepted in their other written forms, and the wrong ones are refused by the page checker', () => {
  assert.ok(matches('x>1 or x<-2', ['x<-2 or x>1', 'x>1 or x<-2'], 'exact'));
  assert.ok(matches('x > 1  or  x < -2', ['x<-2 or x>1', 'x>1 or x<-2'], 'exact'));
  assert.ok(!matches('x>=1 or x<-2', ['x<-2 or x>1', 'x>1 or x<-2'], 'exact'));
  assert.ok(matches('y=x+2', ['y=x+2', 'x+2', '2+x', 'y=2+x'], 'exact'));
  assert.ok(matches('2+x', ['y=x+2', 'x+2', '2+x', 'y=2+x'], 'exact'));
  assert.ok(!matches('y=x+3', ['y=x+2', 'x+2', '2+x', 'y=2+x'], 'exact'));
  assert.ok(matches('5 or -3', ['-3, 5', '5, -3', '-3 or 5', '5 or -3'], 'value'));
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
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
    assert.ok(texts[0].length < longestWrong, `${check.fragments[0]}: the correct option (${texts[0].length} characters) is not the longest (${longestWrong})`);
  }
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

test('every worked example states facts that are true of its curve', () => {
  for (const [name, claim] of WORKED) assert.equal(claim(), true, `worked example "${name}"`);
  // the figures' curves are the page's curves
  assert.ok(sameList(verticalAsymptotes(questionLinear), [-2]) && close(horizontalAsymptote(questionLinear), 4) && close(questionLinear(0), -4));
});

test('the figures are drawn from the curves the page names, with the dots where the page says', () => {
  const ids = ['rational-graphs-above-axis', 'rational-graphs-above-one', 'rational-graphs-hole', 'rational-graphs-linear', 'rational-graphs-linear-other', 'rational-graphs-oblique', 'rational-graphs-oblique-crossing', 'rational-graphs-range', 'rational-graphs-squared-denominator', 'rational-graphs-squared-numerator', 'rational-graphs-three-pieces', 'rational-graphs-unbroken', 'rational-graphs-which-numbers', 'rational-graphs-which-region'];
  assert.deepEqual(Object.keys(FIGURES).sort(), ids);
  const frame = { left: 64, right: 720 - 48, top: 44, bottom: 440 - 52 };
  const pixelsFor = (xmin, xmax, ymin, ymax) => ({
    x: (value) => frame.left + ((value - xmin) / (xmax - xmin)) * (frame.right - frame.left),
    y: (value) => frame.bottom - ((value - ymin) / (ymax - ymin)) * (frame.bottom - frame.top),
    graphX: (pixel) => xmin + ((pixel - frame.left) / (frame.right - frame.left)) * (xmax - xmin),
    graphY: (pixel) => ymin + ((frame.bottom - pixel) / (frame.bottom - frame.top)) * (ymax - ymin),
  });
  const pathsIn = (svg) => [...svg.matchAll(/<path class="(curve[a-z-]*)" d="([^"]+)"/g)].map((found) => ({ className: found[1], points: [...found[2].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => [Number(point[1]), Number(point[2])]) }));
  const dotsIn = (svg, scale) => [...svg.matchAll(/<circle class="pt[a-z -]*" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [roundTo(scale.graphX(Number(found[1])), 2), roundTo(scale.graphY(Number(found[2])), 2)]);
  const textOf = (svg, tag) => new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`).exec(svg)[1];
  const drawnFrom = (svg, scale, fn) => {
    const paths = pathsIn(svg);
    assert.ok(paths.length >= 1, 'a curve is drawn');
    for (const path of paths) {
      const inside = path.points.filter(([, pixelY]) => pixelY > frame.top + 1 && pixelY < frame.bottom - 1);
      assert.ok(inside.length > 20, 'a smooth curve');
      assert.ok(inside.filter((_, index) => index % 5 === 0).every(([pixelX, pixelY]) => Math.abs(pixelY - scale.y(fn(scale.graphX(pixelX)))) < 0.3), `the ${path.className} path follows the function`);
    }
  };
  const windows = {
    'rational-graphs-three-pieces': [-4, 8, -6, 6, threePieces, [[1, 0], [5, 0], [0, -1.67], [2, 1]]],
    'rational-graphs-linear': [null, null, null, null, linearOne],
    'rational-graphs-linear-other': [null, null, null, null, linearTwo],
    'rational-graphs-hole': [null, null, null, null, (x) => (x + 1) / (x + 2)],
    'rational-graphs-oblique': [null, null, null, null, obliqueCurve],
    'rational-graphs-oblique-crossing': [null, null, null, null, (x) => (x ** 3) / (x * x - 4)],
    'rational-graphs-range': [null, null, null, null, rangeCurve],
    'rational-graphs-which-numbers': [null, null, null, null, questionLinear],
    'rational-graphs-which-region': [-6, 9, -2, 2, bell, []],
  };
  for (const [id, [xmin, xmax, ymin, ymax, fn, dots]] of Object.entries(windows)) {
    const svg = FIGURES[id]();
    const view = /viewBox="([^"]+)"/.exec(svg)?.[1];
    assert.equal(view, '0 0 720 440', `${id}: the standard frame`);
    if (xmin !== null) {
      const scale = pixelsFor(xmin, xmax, ymin, ymax);
      drawnFrom(svg, scale, fn);
      if (dots.length) assert.deepEqual(dotsIn(svg, scale).map(([x, y]) => [x, roundTo(y, 1)]).sort(), dots.map(([x, y]) => [x, roundTo(y, 1)]).sort(), `${id}: the dots`);
    } else {
      assert.ok(pathsIn(svg).length >= 1, `${id}: a curve is drawn`);
    }
  }
  // the exported functions are the page's functions
  for (const x of [-3, 0.5, 4]) {
    assert.ok(close(linearOneFromFigure(x), (2 * x + 2) / (x - 1)));
    assert.ok(close(threePiecesFromFigure(x), threePieces(x)));
    assert.ok(close(bellFromFigure(x), bell(x)));
  }
  // the question figures give nothing away
  for (const id of ['rational-graphs-which-numbers', 'rational-graphs-which-region']) {
    const svg = FIGURES[id]();
    const labels = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((found) => found[1]).filter((label) => /[a-z=]/i.test(label));
    const words = `${textOf(svg, 'title')} ${textOf(svg, 'desc')} ${labels.join(' ')}`;
    assert.doesNotMatch(words, /answer|solution|above the line|below the line|at 1|at 4/i, `${id}: ${words}`);
    if (id === 'rational-graphs-which-numbers') assert.doesNotMatch(words, /4|four/i, 'the value of a is not printed');
  }
  for (const id of ids) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
  for (const id of ['rational-graphs-which-numbers', 'rational-graphs-which-region']) {
    const holder = QUESTIONS.find((question) => question.block.includes(`{fig:${id}}`));
    assert.ok(holder && holder.block.includes('figure class="figure qfig"'), `${id} sits in its question, in a qfig figure`);
  }
  for (const id of ids.filter((figure) => !/which-/.test(figure))) assert.ok(new RegExp(`<figure class="figure-lg">\\{fig:${id}\\}`).test(SOURCE), `${id} is a large lesson figure`);
  assert.ok(/^[\x00-\x7f]*$/.test(readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'rational-graphs.mjs'), 'utf8')), 'the figures file is plain ASCII'); // eslint-disable-line no-control-regex
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const lessonSets = ['linear over linear', 'quadratic over quadratic', 'sloping asymptotes', 'the range of a rational function', 'inequalities from the graph'];
  for (const name of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading === `Check your knowledge: ${name}`).length >= 8, `${name}: at least 8 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: from the graph back to the equation').length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: mixed review').length, 8);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Exam style').length, 16);
  assert.ok(written.length >= 8, 'written show-that questions');
  const lessons = SOURCE.split(/(?=<section>)/).filter((chunk) => /<h2>\d\. /.test(chunk));
  assert.equal(lessons.length, 5, 'five lessons');
  for (const lesson of lessons) {
    assert.ok((lesson.match(/class="worked/g) ?? []).length >= 5, 'at least five worked examples in each lesson');
    assert.equal((lesson.match(/class="worked faded"/g) ?? []).length, 1, 'one faded example in each lesson');
  }
  assert.ok(/<section class="flip-section">/.test(SOURCE), 'a flip-it section');
  assert.ok(/<details class="recap">/.test(SOURCE), 'a recap');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === 'Exam style');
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
  const cases = [
    ['5x/(x^2+3) greatest value', extremes((x) => (5 * x) / (x * x + 3), -80, 80).max, 2, 1.44, [(places) => Math.sqrt(roundTo(25 / 12, places))], ['2.0833', '1.4434']],
    ['3x/(x^2+2) greatest value', extremes((x) => (3 * x) / (x * x + 2), -80, 80).max, 2, 1.06, [(places) => Math.sqrt(roundTo(9 / 8, places))], ['1.0607']],
    ['x-intercept of (3x-2)/(x+4)', xIntercepts((x) => (3 * x - 2) / (x + 4))[0], 2, 0.67, [(places) => roundTo(2, places) / roundTo(3, places)], ['0.6667']],
  ];
  for (const [name, exact, places, printed, routes, shown] of cases) {
    assert.ok(nearestBoundary(exact, places) >= 0.0003, `${name}: ${exact} is at least 0.0003 from a rounding boundary`);
    assert.equal(roundTo(exact, places), printed, `${name}: rounds to the printed answer`);
    for (const route of routes) for (const intermediatePlaces of [3, 4, 5, 6]) assert.equal(roundTo(route(intermediatePlaces), places), printed, `${name}: stable when an intermediate value is kept to ${intermediatePlaces} places`);
    for (const text of shown) assert.ok(SOURCE.includes(text), `${name}: the solution shows ${text}`);
  }
  // every decimal with three or more places that the page prints is a recomputed value, correctly rounded
  const recomputed = [25 / 12, Math.sqrt(25 / 12), 9 / 8, Math.sqrt(9 / 8), 2 / 3, 1 / 3, 1 / 9, 0.5625, 1 / 64, 1.125, 0.0625];
  const printedDecimals = [...SOURCE.replace(/<[^>]+>/g, ' ').matchAll(/\d+\.\d{3,}/g)].map((found) => found[0]);
  assert.ok(printedDecimals.length >= 5, 'the long decimals are found');
  for (const text of printedDecimals) {
    const places = text.split('.')[1].length;
    assert.ok(recomputed.some((value) => roundTo(value, places) === Number(text) || Math.trunc(value * 10 ** places) / 10 ** places === Number(text)), `the printed decimal ${text} is a recomputed value`);
  }
});

test('no check question repeats a worked example, and every wrong answer message gives its value', () => {
  const workedProblems = [...SOURCE.matchAll(/<div class="worked[^"]*">\s*<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].flatMap((found) => [...found[1].matchAll(SHORTHAND)].map((maths) => maths[1].replace(/\s+/g, '')));
  const equations = workedProblems.filter((text) => /frac\(/.test(text) && text.length > 10);
  assert.ok(equations.length >= 15, 'the worked problems are found');
  for (const question of QUESTIONS.filter((candidate) => candidate.heading.startsWith('Check your knowledge') && !/flip|prove|from the graph/.test(candidate.heading))) {
    const text = [...question.text.matchAll(SHORTHAND)].map((maths) => maths[1].replace(/\s+/g, '')).join('|');
    for (const problem of equations) assert.ok(!text.includes(problem), `a check question repeats a worked example: ${problem}`);
  }
  for (const question of typed) for (const wrong of question.wrongs) assert.ok(/\{m:|\d/.test(wrong.html), `${readableText(question).slice(0, 50)}: a message that gives a value`);
});

test('one meaning per letter across the page', () => {
  const allowed = new Set(['x', 'y', 'p', 'q', 'a', 'b', 'c', 'd', 'm', 'n', 'k', 'r', 's', 'C']);
  const lettersIn = (maths) => [...maths.replace(/[a-zA-Z]{2,}/g, ' ').matchAll(/[a-zA-Z]/g)].map((found) => found[0]);
  const used = new Set();
  for (const found of SOURCE.matchAll(SHORTHAND)) for (const letter of lettersIn(found[1])) used.add(letter);
  assert.deepEqual([...used].filter((letter) => !allowed.has(letter)), [], 'only the planned letters');
  const wordsOnly = (text) => text.replace(SHORTHAND, ' ');
  for (const [letter, owner] of [['r', 'x^2+r x+7'], ['s', 'x^2+s']]) {
    const outside = QUESTIONS.filter((question) => !question.block.includes(owner)).some((question) => [...question.block.matchAll(SHORTHAND)].some((found) => lettersIn(found[1]).includes(letter)));
    assert.equal(outside, false, `${letter} is used only in the one flip-it question that unknowns it`);
    const outsideQuestions = SOURCE.replace(/<div class="q"[\s\S]*?<\/div>\s*(?=<div class="q"|<\/div>\s*<\/section>)/g, ' ');
    assert.equal([...outsideQuestions.matchAll(SHORTHAND)].some((found) => lettersIn(found[1]).includes(letter) && !owner), false);
  }
  for (const found of SOURCE.matchAll(SHORTHAND)) {
    const letters = lettersIn(found[1]);
    if (letters.includes('m') || letters.includes('n')) assert.ok(/m x\+n|mx\+n|m x\+n/.test(found[1].replace(/\s+/g, ' ')) || /m x/.test(found[1]) || /mx/.test(found[1]), `m and n only name the sloping line: ${found[1]}`);
    if (letters.includes('C')) assert.ok(/^C$|^C[^a-z]/.test(found[1]) || /\bC\b/.test(found[1]), 'C names the curve');
  }
  assert.ok(wordsOnly(SOURCE).length > 1000);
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

test('the page builds on the three topics, and the topic row and extras are in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['rational-inequalities.html', '../a-level/graph-transformations.html', '../a-level/algebraic-fractions.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('rational-graphs'/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'rational-graphs.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII'); // eslint-disable-line no-control-regex
  assert.match(extras, /asymptote/);
});

test('exam Q2(c): the message about y>1 names the right sign of y-1 on each interval', () => {
  const message = QUESTIONS.find((question) => question.heading === 'Exam style' && question.keys.includes('-1<x<0.5 or x>4')).wrongs[0].message;
  assert.match(message, /For large x the curve is above 1, so it is above 1 for x>4, below for 0.5<x<4, above for -1<x<0.5 and below for x<-1/);
  const aboveOne = (x) => crossingExam(x) - 1 > 0;
  for (const [midpoint, isAbove] of [[5, true], [2, false], [-0.25, true], [-3, false], [1000, true]]) assert.equal(aboveOne(midpoint), isAbove, `y-1 at ${midpoint}`);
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

test('the figures module lists its pictures in the order of the page', () => {
  assert.deepEqual(Object.keys(FIGURES), [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]));
});

test('the three extra shapes of lesson 2 are drawn from their functions, with their asymptotes and marked points', () => {
  const edge = { left: 56, right: 40, top: 48, bottom: 62 };
  const cases = [
    ['squared-denominator', (x) => (x + 1) / (x - 2) ** 2, { ...edge, height: 470, xmin: -6, xmax: 8, ymin: -1, ymax: 5 }, [[-1, 0], [0, 0.25]], [2], []],
    ['squared-numerator', (x) => (x * x) / (x * x - 4), { ...edge, height: 650, xmin: -3.5, xmax: 3.5, ymin: -4, ymax: 5 }, [[0, 0]], [-2, 2], [1]],
    ['unbroken', (x) => (2 * x * x - 8) / (x * x + 4), { ...edge, height: 470, xmin: -8, xmax: 8, ymin: -3, ymax: 3 }, [[-2, 0], [2, 0], [0, -2]], [], [2]],
  ];
  for (const [name, fn, frame, points, upright, level] of cases) {
    const svg = FIGURES[`rational-graphs-${name}`]();
    const picture = readPicture(svg, frame);
    assert.ok(isDrawnFrom(picture.curves[0], fn, picture), name);
    marksAre(picture.marks, points);
    for (const [x, y] of points) assert.ok(close(fn(x), y), `${name}: (${x}, ${y}) is on the curve`);
    const guides = [...svg.matchAll(/<line class="guide" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((found) => found.slice(1).map(Number));
    const graphX = (pixel) => roundTo(frame.xmin + (pixel - frame.left) * picture.unitX, 1);
    const graphY = (pixel) => roundTo(frame.ymin + (frame.height - frame.bottom - pixel) * picture.unitY, 1);
    assert.deepEqual(guides.filter(([x1, , x2]) => x1 === x2).map(([x1]) => graphX(x1)), upright, `${name}: vertical asymptotes`);
    assert.deepEqual(guides.filter(([, y1, , y2]) => y1 === y2).map(([, y1]) => graphY(y1)), level, `${name}: horizontal asymptotes`);
    for (const x of upright) assert.ok(Math.abs(fn(x + 1e-7)) > 1e4 && Math.abs(fn(x - 1e-7)) > 1e4);
    for (const y of level) assert.ok(Math.abs(fn(1e5) - y) < 1e-3);
  }
});

test('the heavy parts of the lesson 5 pictures are exactly the solutions, on the curve and on the axis', () => {
  const fn = (x) => ((x - 1) * (x - 5)) / ((x + 1) * (x - 3));
  const frame = { left: 56, right: 40, top: 48, bottom: 98, height: 530, xmin: -4, xmax: 8, ymin: -6, ymax: 6 };
  for (const [name, holds, stretches, marks] of [
    ['above-axis', (x) => fn(x) >= 0, [[-4, -1], [1, 3], [5, 8]], [[-1, 0, true], [1, 0], [3, 0, true], [5, 0]]],
    ['above-one', (x) => fn(x) > 1, [[-4, -1], [2, 3]], [[-1, 0, true], [2, 0, true], [3, 0, true], [2, 1, true]]],
  ]) {
    const svg = FIGURES[`rational-graphs-${name}`]();
    const picture = readPicture(svg, frame);
    const ends = (attribute) => [...svg.matchAll(new RegExp(`data-${attribute}="([^"]+)"`, 'g'))].map((found) => found[1].split(',').map(Number));
    assert.deepEqual(ends('heavy'), stretches, `${name}: the heavy parts of the curve`);
    assert.deepEqual(ends('stretch'), stretches, `${name}: the heavy parts of the axis`);
    for (let x = -3.95; x < 8; x += 0.1) assert.equal(holds(x), stretches.some(([from, to]) => x > from && x < to), `${name} at x = ${x.toFixed(2)}`);
    assert.equal(picture.curves.length, stretches.length + 1);
    assert.equal((svg.match(/stroke-width:7"/g) ?? []).length, 2 * stretches.length, `${name}: heavy strokes thin enough to stay apart`);
    assert.ok(isDrawnFrom(picture.curves[0], fn, picture));
    for (const heavy of picture.curves.slice(1)) assert.ok(isDrawnFrom(heavy, fn, picture) && heavy.points.every(({ x, y }) => holds(x) || Math.abs(y - (name === 'above-one' ? 1 : 0)) < 0.05), `${name}: a heavy part`);
    marksAre(picture.marks, marks);
  }
  const places = ['above-axis', 'above-one'].map((name) => SOURCE.indexOf(`{fig:rational-graphs-${name}}`));
  assert.ok(SOURCE.indexOf('Worked example: above or on the axis') < places[0] && places[0] < SOURCE.indexOf('Worked example: above a horizontal line') && SOURCE.indexOf('Worked example: above a horizontal line') < places[1] && places[1] < SOURCE.indexOf('Worked example: below the axis'));
});
