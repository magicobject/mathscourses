// Checks for the Further Pure "Further inequalities" page (src/pages/courses/further-pure/rational-inequalities.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each inequality is written in this file as a function of x, exactly as the question prints it. Its solution set is found by
//     evaluating that function on a fine grid (steps of an eighth, which is exact in binary) together with every critical value and
//     the points just either side of it. A printed answer (an inequality or a chain joined by "or") is parsed here and must give the
//     same true-or-false at every one of those points, so a wrong end value, a wrong direction, a value left in where the fraction does
//     not exist, or a missing part, is found. At a value where a fraction does not exist the inequality is false;
//   - whole-number counts are made by counting the whole numbers that satisfy the function itself;
//   - critical values, roots, crossing points and "the number k that gives this solution" are found by scanning for a change of sign,
//     or by trying every candidate number, and never read from the page;
//   - each named slip (the direction reversed, a value that makes a denominator zero kept in, a multiplication by an expression of
//     unknown sign, a squared factor treated as changing the sign, an end value left out) is written out here as its own function of x,
//     from the mistake the page says was made. It must give the printed wrong answer and must differ from the truth. No wrong answer
//     is also a right one, and every wrong-answer message states the numbers it produces;
//   - the claims in the multiple-choice options are tested the same way wherever they are about a solution set.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, FRACTION_FACTORS, PRODUCT_FACTORS, cubicCurve, gapTestValues, hyperbolaSix, lineThroughOrigin, hyperbolaFour, lineFiveMinus } from '../src/book/further/figures/rational-inequalities.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'rational-inequalities.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
    const operand = (piece) => { if (piece === 'x') return x; const number = Number(piece); assert.ok(isNumber(number), `a number or x: ${piece} in ${answer}`); return number; };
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

// ---- the table: every typed question, its true solution, and every named slip ----
const CHECKS = [];
// set(fragments, truth, special, { 'printed wrong answer': slipPredicate }): the answer is an inequality
const set = (fragments, truth, special, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, special, slips, kind: 'set' });
// number(fragments, truth, { 'wrong answer': slipValue })
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'number' });
// roots(fragments, trueList, { 'first form': slipList }): two numbers typed in either order
const roots = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'roots' });

const quadraticRoots = (a, b, c) => signChanges((x) => a * x * x + b * x + c);

// warm-up and recap
set('Solve x^2-5x+6<0', lt((x) => x * x - 5 * x + 6), [2, 3], { 'x<2 or x>3': gt((x) => x * x - 5 * x + 6) });
set('Solve x^2>16', gt((x) => x * x, () => 16), [-4, 4], { 'x>4': (x) => x > Math.sqrt(16), '-4<x<4': lt((x) => x * x, () => 16) });
number('Find f(-3)', () => (-3 - 3) / (-3 + 2), { '-6': () => -3 - 3 });
number('find the largest root', () => Math.max(...signChanges((x) => x ** 3 - 2 * x ** 2 - 5 * x + 6)), { 6: () => 6 });
number('Find y when x=0', () => (0 - 1) * (0 + 2) * (0 - 4), { '-8': () => (0 - 1) * (0 + 2) * (0 + 4) });
// lesson 1
number('largest critical value of (x+4)(x-1)(x-7)>0', () => Math.max(...signChanges(product(-4, 1, 7))), { 4: () => Math.max(4, -1, -7) });
set('Solve (x-1)(x-3)(x-6)>0', gt(product(1, 3, 6)), [1, 3, 6], { 'x<1 or 3<x<6': lt(product(1, 3, 6)), 'x>6': (x) => x > 6 });
set('Solve x^3-16x<=0', le((x) => x ** 3 - 16 * x), [-4, 0, 4], { '-4<=x<=4': le((x) => x * x, () => 16), 'x<-4 or 0<x<4': lt((x) => x ** 3 - 16 * x) });
set('Solve x^4-10x^2+9<0', lt((x) => x ** 4 - 10 * x * x + 9), [-3, -1, 1, 3], { '-3<x<3': lt((x) => x * x, () => 9) });
number('How many whole numbers x, with -10<=x<=10, satisfy (x-1)(x-4)(x-7)<0', () => wholeNumbersWhere(lt(product(1, 4, 7)), -10, 10), { 5: () => wholeNumbersWhere(gt(product(1, 4, 7)), -10, 10) });
set('Solve (x+1)(x^2+4x+7)>0', gt((x) => (x + 1) * (x * x + 4 * x + 7)), [-1], { 'x<-1': lt((x) => (x + 1) * (x * x + 4 * x + 7)) });
set('Solve x^3-3x^2-4x+12>=0', ge((x) => x ** 3 - 3 * x * x - 4 * x + 12), [-2, 2, 3], { 'x<=-2 or 2<=x<=3': le((x) => x ** 3 - 3 * x * x - 4 * x + 12), '-2<x<2 or x>3': gt((x) => x ** 3 - 3 * x * x - 4 * x + 12) });
// lesson 2
set('Solve (2x-3)/(x+1)>0', gt((x) => (2 * x - 3) / (x + 1)), [-1, 1.5], { 'x>1.5': gt((x) => 2 * x - 3), '-1<x<1.5': lt((x) => (2 * x - 3) / (x + 1)) });
set('Solve (x+6)/(x-2)<=0', le((x) => (x + 6) / (x - 2)), [-6, 2], { '-6<=x<=2': le((x) => (x + 6) * (x - 2)), 'x<=-6 or x>2': ge((x) => (x + 6) / (x - 2)) });
set('Solve 4/(x-1)<2', lt((x) => 4 / (x - 1), () => 2), [1, 3], { 'x>3': gt((x) => 2 * (x - 1), () => 4), '1<x<3': gt((x) => 4 / (x - 1), () => 2) });
set('Solve 1/(x-3)>=2', ge((x) => 1 / (x - 3), () => 2), [3, 3.5], { '3<=x<=3.5': le((x) => (x - 3) * (2 * x - 7)), 'x<3 or x>3.5': lt((x) => 1 / (x - 3), () => 2) });
number('How many whole numbers x satisfy (x-3)/(x+6)<=0', () => wholeNumbersWhere(le((x) => (x - 3) / (x + 6)), -60, 60), { 10: () => wholeNumbersWhere((x) => x >= -6 && x <= 3, -60, 60) });
set('Solve (x^2-9)/(x-1)<0', lt((x) => (x * x - 9) / (x - 1)), [-3, 1, 3], { '-3<x<1 or x>3': gt((x) => (x * x - 9) / (x - 1)) });
set('Solve 6/x>1', gt((x) => 6 / x, () => 1), [0, 6], { 'x<6': (x) => x < 6, 'x<0 or x>6': gt((x) => x * (x - 6)) });
// lesson 3
set('Solve 3/(x-1)>2/(x+2)', gt((x) => 3 / (x - 1), (x) => 2 / (x + 2)), [-8, -2, 1], { 'x>-8': gt((x) => 3 * (x + 2), (x) => 2 * (x - 1)), 'x<-8 or -2<x<1': lt((x) => 3 / (x - 1) - 2 / (x + 2)) });
set('Solve (2x+3)/(x+1)<=1', le((x) => (2 * x + 3) / (x + 1), () => 1), [-2, -1], { '-2<=x<=-1': le((x) => (x + 2) * (x + 1)), 'x<=-2 or x>-1': ge((x) => (x + 2) / (x + 1)) });
set('Solve ((x-1)(x+4))/(x-3)>=0', ge((x) => ((x - 1) * (x + 4)) / (x - 3)), [-4, 1, 3], { '-4<=x<=1 or x>=3': either(ge((x) => ((x - 1) * (x + 4)) / (x - 3)), (x) => x === 3), 'x<=-4 or 1<=x<3': le((x) => ((x - 1) * (x + 4)) / (x - 3)) });
set('Solve (x-5)/(x^2+4)>0', gt((x) => (x - 5) / (x * x + 4)), [5], { 'x<5': lt((x) => x - 5) });
set('Solve (x+3)/(x-1)^2>=0', ge((x) => (x + 3) / (x - 1) ** 2), [-3, 1], { 'x>=-3': ge((x) => x + 3), 'x<=-3': le((x) => x + 3) });
number('with -6<=x<=6, satisfy 1/x>1/(x+4)', () => wholeNumbersWhere(gt((x) => 1 / x, (x) => 1 / (x + 4)), -6, 6), { 10: () => wholeNumbersWhere(either(gt((x) => 1 / x, (x) => 1 / (x + 4)), (x) => x === -4 || x === 0), -6, 6) });
set('Solve (x^2-9)/(x+3)>=1', ge((x) => (x * x - 9) / (x + 3), () => 1), [-3, 4], { 'x<=-3 or x>=4': ge((x) => (x + 3) * (x - 4)) });
number('Find the sum of the critical values of', () => signChanges((x) => (x - 1) * (x + 3) * x * (x - 5)).reduce((total, value) => total + value, 0), { '-2': () => signChanges((x) => (x - 1) * (x + 3)).reduce((total, value) => total + value, 0) });
// lesson 4
set('Use them to solve 4/x>5-x', gt((x) => 4 / x, (x) => 5 - x), [0, 1, 4], { '1<x<4': both(gt((x) => 5 - x, (x) => 4 / x), (x) => x > 0), 'x>4': (x) => x > 4 });
set('to solve 4/x<5-x', lt((x) => 4 / x, (x) => 5 - x), [0, 1, 4], { '1<x<4': both(lt((x) => 4 / x, (x) => 5 - x), (x) => x > 0), '0<x<1 or x>4': gt((x) => 4 / x, (x) => 5 - x) });
roots('where y=10/x meets y=7-x', signChanges((x) => 10 - x * (7 - x)), { '-2, -5': [-2, -5] });
set('Solve x^2>8/x', gt((x) => x * x, (x) => 8 / x), [0, 2], { 'x>2': gt((x) => x ** 3, () => 8) });
number('Find the x-coordinate of the point where they cross', () => signChanges((x) => x ** 3 - 12 * x + 16)[0], { 2: () => 2 });
set('Solve x^3>=12x-16', ge((x) => x ** 3, (x) => 12 * x - 16), [-4, 2], { 'x>-4': (x) => x > -4, 'x<=-4': (x) => x <= -4 });
number('Find the larger of the two y-coordinates', () => Math.max(...signChanges((x) => 4 - x * (5 - x)).map((x) => 5 - x)), { 1: () => Math.min(...signChanges((x) => 4 - x * (5 - x)).map((x) => 5 - x)) });
// flip it
number('Find k', () => { const found = []; for (let k = -12; k <= 12; k += 1) if (sameSet(lt((x) => (x - 2) * (x + k) * (x - 6)), setFromAnswer('x<-3 or 2<x<6'), [-3, 2, 6])) found.push(k); assert.equal(found.length, 1); return found[0]; }, { '-3': () => -3 });
number('Find p', () => { const found = []; for (let p = -12; p <= 12; p += 1) if (sameSet(ge((x) => (x - p) / (x + 1)), setFromAnswer('x<-1 or x>=5'), [-1, 5])) found.push(p); assert.equal(found.length, 1); return found[0]; }, { '-5': () => -5 });
number('Find a', () => { const found = []; for (let a = -12; a <= 12; a += 1) if (sameSet(gt((x) => a / (x + 1), () => 2), setFromAnswer('-1<x<2'), [-1, 2])) found.push(a); assert.equal(found.length, 1); return found[0]; }, { 4: () => 4 });
number('Find the largest whole number x that satisfies (x-1)^2(x-4)<=0', () => Math.max(...Array.from({ length: 121 }, (_, i) => i - 60).filter(le((x) => (x - 1) ** 2 * (x - 4)))), { 3: () => Math.max(...Array.from({ length: 121 }, (_, i) => i - 60).filter(lt((x) => (x - 1) ** 2 * (x - 4)))) });
// mixed review
set('Solve x(x+5)(x-2)<0', lt(product(0, -5, 2)), [-5, 0, 2], { '-5<x<0 or x>2': gt(product(0, -5, 2)) });
set('Solve 4/(x+3)>=1', ge((x) => 4 / (x + 3), () => 1), [-3, 1], { '-3<=x<=1': le((x) => (x - 1) * (x + 3)), 'x<-3 or x>1': lt((x) => 4 / (x + 3), () => 1) });
set('Solve (2x-1)/(x+3)<0', lt((x) => (2 * x - 1) / (x + 3)), [-3, 0.5], { 'x<-3 or x>0.5': gt((x) => (2 * x - 1) / (x + 3)), '-3<x<2': lt((x) => (x - 2) * (x + 3)) });
set('Solve x^4-13x^2+36<=0', le((x) => x ** 4 - 13 * x * x + 36), [-3, -2, 2, 3], { '-3<=x<=3': le((x) => x * x, () => 9), '-3<x<-2 or 2<x<3': lt((x) => x ** 4 - 13 * x * x + 36) });
number('How many whole numbers x satisfy 2/(x-1)>=1', () => wholeNumbersWhere(ge((x) => 2 / (x - 1), () => 1), -60, 60), { 3: () => wholeNumbersWhere((x) => x >= 1 && x <= 3, -60, 60) });
set('Solve x/(x-2)<3', lt((x) => x / (x - 2), () => 3), [2, 3], { 'x>3': gt((x) => 3 * (x - 2), (x) => x), '2<x<3': gt((x) => x / (x - 2), () => 3) });
set('Solve ((x-3)^2(x+1))/(x-5)>0', gt((x) => ((x - 3) ** 2 * (x + 1)) / (x - 5)), [-1, 3, 5], { '-1<x<3 or x>5': gt((x) => ((x - 3) * (x + 1)) / (x - 5)) });
// exam style
set('Solve f(x)>0', gt((x) => x ** 3 - 4 * x * x - 11 * x + 30), [-3, 2, 5], { 'x<-3 or 2<x<5': lt((x) => x ** 3 - 4 * x * x - 11 * x + 30), 'x>5': (x) => x > 5 }, 'Exam style');
number('with x>=-5, satisfy f(x)<=0', () => wholeNumbersWhere(le((x) => x ** 3 - 4 * x * x - 11 * x + 30), -5, 60), { 4: () => wholeNumbersWhere(lt((x) => x ** 3 - 4 * x * x - 11 * x + 30), -5, 60) }, 'Exam style');
number('Find the smallest possible value of n', () => { for (let n = -20; n <= 20; n += 1) if (GRID.filter((x) => x >= n).every(gt((x) => x ** 3 - 4 * x * x - 11 * x + 30))) return n; return NaN; }, { 5: () => 5 }, 'Exam style');
number('find c', () => { const x = 7; return ((2 * x + 1) / (x - 3) - 1) * (x - 3) - x; }, { '-2': () => (2 * 7 + 1 - 7 - 3) - 7 }, 'Exam style');
set('Solve (2x+1)/(x-3)>=1', ge((x) => (2 * x + 1) / (x - 3), () => 1), [-4, 3], { 'x<=-4 or x>=3': either(ge((x) => (x + 4) / (x - 3)), (x) => x === 3), '-4<=x<3': le((x) => (x + 4) / (x - 3)) }, 'Exam style');
number('How many whole numbers x, with -10<=x<=10, satisfy the inequality', () => wholeNumbersWhere(ge((x) => (2 * x + 1) / (x - 3), () => 1), -10, 10), { 15: () => wholeNumbersWhere(either(ge((x) => (2 * x + 1) / (x - 3), () => 1), (x) => x === 3), -10, 10) }, 'Exam style');
roots('values of x for which g(x) is not defined', signChanges((x) => x * x - 4), { 2: [2] }, 'Exam style');
set('Solve g(x)>0', gt((x) => x / (x * x - 4)), [-2, 0, 2], { 'x<-2 or 0<x<2': lt((x) => x / (x * x - 4)), 'x>0': (x) => x > 0 }, 'Exam style');
number('with -6<=x<=6, satisfy g(x)<0', () => wholeNumbersWhere(lt((x) => x / (x * x - 4)), -6, 6), { 6: () => wholeNumbersWhere(either(lt((x) => x / (x * x - 4)), (x) => x === -2), -6, 6) }, 'Exam style');
roots('Find the x-coordinates of the points where the curve meets the line', signChanges((x) => x * (x - 1) - 2), { '-2, 1': [-2, 1] }, 'Exam style');
set('Solve 2/(x-1)<x', lt((x) => 2 / (x - 1), (x) => x), [-1, 1, 2], { 'x<-1 or 1<x<2': gt((x) => 2 / (x - 1), (x) => x), '-1<x<2': lt((x) => (x - 2) * (x + 1)) }, 'Exam style');
number('Find the smallest whole number x, with x>0', () => { for (let x = 1; x < 60; x += 1) if (lt((y) => 2 / (y - 1), (y) => y)(x)) return x; return NaN; }, { 2: () => 2 }, 'Exam style');

// ---- the multiple-choice questions: [claim for the correct option, claims for the others]; null means a reason, not a set ----
const MC_CHECKS = [];
const mc = (fragments, claims, within = '') => MC_CHECKS.push({ within, fragments: [].concat(fragments), claims });
const REASONED = null;
const quotientTruth = (a, b) => sameSet(a, b, []);
// lesson 1
const cubicWithSquare = (x) => (x - 5) ** 2 * (x + 2);
mc('Which is the solution of (x-5)^2(x+2)>=0', [
  sameSet(ge(cubicWithSquare), (x) => x >= -2, [-2, 5]),
  sameSet(ge(cubicWithSquare), both((x) => x >= -2, (x) => x !== 5), [-2, 5]),
  sameSet(ge(cubicWithSquare), either((x) => x <= -2, (x) => x >= 5), [-2, 5]),
]);
mc('Why can you not divide both sides of x^3>4x by x?', [
  // dividing by x gives x^2>9, which is a different set (x=-4 is in it and is not a solution), and x is negative there
  !sameSet(gt((x) => x ** 3, (x) => 4 * x), gt((x) => x * x, () => 4), [-2, 0, 2]) && gt((x) => x * x, () => 4)(-3) && !gt((x) => x ** 3, (x) => 4 * x)(-3) && -3 < 0,
  // dividing by a positive number is allowed: 2x>4 is x>2
  !sameSet(gt((x) => 2 * x, () => 4), (x) => x > 2, [2]),
  // x^3 / x is x^2 for every x other than 0
  !GRID.filter((x) => x !== 0).every((x) => close(x ** 3 / x, x * x)),
]);
// lesson 2
mc('Why is the square of the denominator used', [true, false, false]);
mc('Which is the correct result?', [
  quotientTruth(le((x) => x / (x + 3), () => 2), both(le((x) => x * (x + 3), (x) => 2 * (x + 3) ** 2), (x) => x !== -3)),
  quotientTruth(le((x) => x / (x + 3), () => 2), both(le((x) => x, (x) => 2 * (x + 3) ** 2), (x) => x !== -3)),
  quotientTruth(le((x) => x / (x + 3), () => 2), both(ge((x) => x * (x + 3), (x) => 2 * (x + 3) ** 2), (x) => x !== -3)),
]);
// lesson 3
const halfCheck = le((x) => (x - 2) / (x + 1));
mc('Which statement about the solution of (x-2)/(x+1)<=0 is true?', [
  halfCheck(2) && !halfCheck(-1),
  halfCheck(2) && halfCheck(-1),
  !halfCheck(2) && !halfCheck(-1),
]);
// lesson 4
const crossingFunction = (x) => -((x - 1) * (x - 4)) / x;
const aboveAxis = ge(crossingFunction);
mc('f has a vertical asymptote at x=0', [
  sameSet(aboveAxis, setFromAnswer('x<0 or 1<=x<=4'), [0, 1, 4]),
  sameSet(aboveAxis, setFromAnswer('x<=0 or 1<=x<=4'), [0, 1, 4]),
  sameSet(aboveAxis, setFromAnswer('x<0 or 1<x<4'), [0, 1, 4]),
]);
// flip it
mc('Which inequality is true for every x except x=2?', [
  sameSet(gt((x) => (x - 2) ** 2), not((x) => x === 2), [2]),
  sameSet(ge((x) => (x - 2) ** 2), not((x) => x === 2), [2]),
  sameSet(le((x) => (x - 2) ** 2), not((x) => x === 2), [2]),
]);
mc('Which inequality has the solution -6<x<-1 or x>2?', [
  sameSet(gt(product(-6, -1, 2)), setFromAnswer('-6<x<-1 or x>2'), [-6, -1, 2]),
  sameSet(le(product(-7, -1, 3)), setFromAnswer('-6<x<-1 or x>2'), [-7, -6, -1, 2, 3]),
  sameSet(gt(product(6, 1, -2)), setFromAnswer('-6<x<-1 or x>2'), [-6, -2, -1, 1, 2, 6]),
]);
// spot the mistake
mc('Ana says', [
  !sameSet(gt((x) => x / (x - 3), () => 2), (x) => x < 6, [3, 6]) && sameSet(gt((x) => x / (x - 3), () => 2), setFromAnswer('3<x<6'), [3, 6]),
  close(2 * (5 - 3), 2 * 5 - 3),
  sameSet(gt((x) => x / (x - 3), () => 2), (x) => x < 6, [3, 6]),
]);
mc('Ben says', [
  !sameSet(gt((x) => x ** 3, (x) => 25 * x), setFromAnswer('x<-5 or x>5'), [-5, 0, 5]) && sameSet(gt((x) => x ** 3, (x) => 25 * x), setFromAnswer('-5<x<0 or x>5'), [-5, 0, 5]),
  sameSet(gt((x) => x * x, () => 25), setFromAnswer('-5<x<5'), [-5, 5]),
  gt((x) => x ** 3, (x) => 25 * x)(0),
]);
mc('Cleo says', [
  !sameSet(le((x) => (x + 1) / (x - 2)), setFromAnswer('-1<=x<=2'), [-1, 2]) && sameSet(le((x) => (x + 1) / (x - 2)), setFromAnswer('-1<=x<2'), [-1, 2]),
  le((x) => (x + 1) / (x - 2))(-1) === false,
  sameSet(le((x) => (x + 1) / (x - 2)), setFromAnswer('x<=-1 or x>2'), [-1, 2]),
]);
mc('Dan says', [
  !sameSet(ge((x) => (x - 4) ** 2 * (x + 6)), setFromAnswer('x<=-6 or x>=4'), [-6, 4]) && sameSet(ge((x) => (x - 4) ** 2 * (x + 6)), setFromAnswer('x>=-6'), [-6, 4]),
  !(((x) => (x - 4) ** 2 * (x + 6))(5) > 0),
  sameSet(ge((x) => (x - 4) ** 2 * (x + 6)), setFromAnswer('x<=-6 or x>=4'), [-6, 4]),
]);
mc('Eve says', [
  !sameSet(gt((x) => (x * x - 4) / (x - 2)), (x) => x > -2, [-2, 2]) && sameSet(gt((x) => (x * x - 4) / (x - 2)), both((x) => x > -2, (x) => x !== 2), [-2, 2]),
  !GRID.filter((x) => x !== 2).every((x) => close((x * x - 4) / (x - 2), x + 2)),
  GRID.filter((x) => x !== 2).some((x) => (((x * x - 4) / (x - 2)) > 0) !== (x + 2 > 0)),
]);
// mixed review
mc('What is the sign of f(2)?', [(((2 - 1) * (2 - 4)) / (2 + 2)) < 0, (((2 - 1) * (2 - 4)) / (2 + 2)) > 0, ((2 - 1) * (2 - 4)) / (2 + 2) === 0]);

// ---- every worked example's claim, tested ----
const WORKED = [
  ['three different roots', gt(product(-1, 2, 4)), 'x>4 or -1<x<2', [-1, 2, 4]],
  ['move everything to one side', gt((x) => x ** 3, (x) => 9 * x), '-3<x<0 or x>3', [-3, 0, 3]],
  ['a bracket written the other way round', gt((x) => (4 - x) * (x + 3)), '-3<x<4', [-3, 4]],
  ['or equal to', ge((x) => x ** 3 - 3 * x * x - 10 * x), '-2<=x<=0 or x>=5', [-2, 0, 5]],
  ['the factor theorem', lt((x) => x ** 3 - 7 * x + 6), 'x<-3 or 1<x<2', [-3, 1, 2]],
  ['a squared factor', le((x) => (x - 1) ** 2 * (x + 3)), 'x<=-3 or x=1', [-3, 1]],
  ['a quartic', gt((x) => x ** 4 - 5 * x * x + 4), 'x<-2 or -1<x<1 or x>2', [-2, -1, 1, 2]],
  ['a factor that is always positive', lt((x) => (x + 1) * (x * x + x + 1)), 'x<-1', [-1]],
  ['a numerator and a denominator', gt((x) => (x - 1) / (x + 2)), 'x<-2 or x>1', [-2, 1]],
  ['an excluded value that is also a critical value', le((x) => (x + 3) / (x - 1)), '-3<=x<1', [-3, 1]],
  ['a number on the right-hand side', lt((x) => 3 / (x - 2), () => 1), 'x<2 or x>5', [2, 5]],
  ['a cubic is left', ge((x) => 2 / (x + 1), (x) => x), 'x<=-2 or -1<x<=1', [-2, -1, 1]],
  ['a quadratic numerator', gt((x) => (x * x - 4) / (x + 1)), '-2<x<-1 or x>2', [-2, -1, 2]],
  ['the numerator is zero', ge((x) => (x - 4) / (x + 1)), 'x<-1 or x>=4', [-1, 4]],
  ['faded, lesson 2', lt((x) => (x + 5) / (x - 3)), '-5<x<3', [-5, 3]],
  ['two fractions', gt((x) => 2 / (x - 3), (x) => 1 / (x + 1)), '-5<x<-1 or x>3', [-5, -1, 3]],
  ['a number on the right-hand side (lesson 3)', ge((x) => (x + 1) / (x - 2), () => 3), '2<x<=3.5', [2, 3.5]],
  ['four critical values', le((x) => ((x + 2) * (x - 3)) / (x * (x - 1))), '-2<=x<0 or 1<x<=3', [-2, 0, 1, 3]],
  ['a squared factor in the denominator', lt((x) => (x - 2) / (x + 1) ** 2), 'x<-1 or -1<x<2', [-1, 2]],
  ['cancelling a common factor', gt((x) => (x * x - 1) / (x - 1)), '-1<x<1 or x>1', [-1, 1]],
  ['a denominator with no roots', le((x) => (x + 1) / (x * x - 2 * x + 5)), 'x<=-1', [-1]],
  ['faded, lesson 3', gt((x) => 1 / x, (x) => 1 / (x + 3)), 'x<-3 or x>0', [-3, 0]],
  ['a curve above a line', gt((x) => 6 / (x - 1), (x) => x), 'x<-2 or 1<x<3', [-2, 1, 3]],
  ['a curve that touches without crossing', gt((x) => x ** 3, (x) => 3 * x + 2), 'x>2', [-1, 2]],
  ['a curve above a line, read from a sketch', ge((x) => 2 / (x - 2), () => 1), '2<x<=4', [2, 4]],
  ['checking an answer with test values', lt((x) => 3 / (x - 2), () => 1), 'x<2 or x>5', [2, 5]],
  ['faded, lesson 4', lt((x) => 6 / (x - 1), (x) => x), '-2<x<1 or x>3', [-2, 1, 3]],
  ['flip it, a cubic', lt(product(-1, 2, 5)), 'x<-1 or 2<x<5', [-1, 2, 5]],
  ['flip it, a fraction with a gap', lt((x) => (x + 3) / (x - 2)), '-3<x<2', [-3, 2]],
  ['flip it, an end value that is included', ge((x) => (x - 4) / (x - 1)), 'x<1 or x>=4', [1, 4]],
  ['flip it, every value except one', gt((x) => (x - 3) ** 2), 'x<3 or x>3', [3]],
  ['the page opening Backwards example', gt((x) => (x - 4) / (x - 1)), 'x<1 or x>4', [1, 4]],
  ['the other right answer to the Backwards example', gt(product(1, 4)), 'x<1 or x>4', [1, 4]],
];

// ================= the tests =================
const keysOf = (question) => question.keys;
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));

test('every typed question has a truth in the table, and the keys are that truth', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    if (check.kind === 'set') {
      assert.equal(question.mode, 'exact', `${check.fragments[0]}: an inequality is marked in exact mode`);
      for (const key of question.keys) {
        const miss = firstDisagreement(setFromAnswer(key), check.truth, check.special);
        assert.equal(miss, null, `${check.fragments[0]}: the key "${key}" disagrees with the inequality at x = ${miss}`);
      }
    } else if (check.kind === 'number') {
      const truth = check.truth();
      assert.ok(Number.isFinite(truth), `${check.fragments[0]}: a truth`);
      for (const key of question.keys) assert.ok(close(toNumber(key), truth), `${check.fragments[0]}: key ${key} is ${truth}`);
    } else {
      const wanted = [...check.truth].sort((first, second) => first - second);
      assert.ok(wanted.length >= 1, `${check.fragments[0]}: roots found`);
      for (const key of question.keys) assert.ok(sameList(numbersTyped(key), wanted), `${check.fragments[0]}: key ${key} is the list ${wanted}`);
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
          const miss = firstDisagreement(setFromAnswer(value), slip, check.special);
          assert.equal(miss, null, `${check.fragments[0]}: the slip "${value}" is not the mistaken method's set (differs at x = ${miss})`);
          assert.ok(firstDisagreement(slip, check.truth, check.special) !== null, `${check.fragments[0]}: the slip "${value}" differs from the truth`);
        } else if (check.kind === 'number') {
          const expected = slip();
          assert.ok(close(toNumber(value), expected), `${check.fragments[0]}: the slip ${value} is ${expected}`);
          assert.ok(!close(expected, check.truth()), `${check.fragments[0]}: the slip ${value} differs from the truth`);
        } else {
          assert.ok(sameList(numbersTyped(value), [...slip].sort((first, second) => first - second)), `${check.fragments[0]}: the slip ${value} is the list ${slip}`);
          assert.ok(!sameList(numbersTyped(value), [...check.truth].sort((first, second) => first - second)), `${check.fragments[0]}: the slip differs from the truth`);
        }
      }
    }
  }
});

test('typed answers are accepted in their other written forms, and the wrong ones are refused by the page checker', () => {
  assert.ok(matches('-3<x<2 or x>5', ['-3<x<2 or x>5', 'x>5 or -3<x<2'], 'exact'));
  assert.ok(matches('x>5 or -3 < x < 2', ['-3<x<2 or x>5', 'x>5 or -3<x<2'], 'exact'));
  assert.ok(matches('x>5  or  -3<x<2', ['-3<x<2 or x>5', 'x>5 or -3<x<2'], 'exact'));
  assert.ok(!matches('-3<=x<2 or x>5', ['-3<x<2 or x>5', 'x>5 or -3<x<2'], 'exact'));
  assert.ok(!matches('-3<x<2 or x>=5', ['-3<x<2 or x>5', 'x>5 or -3<x<2'], 'exact'));
  assert.ok(!matches('x>5', ['-3<x<2 or x>5', 'x>5 or -3<x<2'], 'exact'));
  assert.ok(matches('2>x>-3 or x>5', ['-3<x<2 or x>5'], 'exact'));
  assert.ok(matches('5 or 2', ['2, 5', '5, 2', '2 or 5', '5 or 2'], 'value'));
  assert.ok(matches('x>1.5', ['x>1.5'], 'exact'));
  assert.ok(matches('x>=-4', ['x>=-4'], 'exact'));
  assert.ok(!matches('x>-4', ['x>=-4'], 'exact'));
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

test('every worked example states a solution that is the true solution', () => {
  for (const [name, truth, printed, special] of WORKED) {
    const stated = name === 'a squared factor' ? either(setFromAnswer('x<=-3'), (x) => x === 1) : setFromAnswer(printed);
    const miss = firstDisagreement(stated, truth, special);
    assert.equal(miss, null, `worked example "${name}": the printed solution "${printed}" disagrees at x = ${miss}`);
  }
  // the worked factorisations and expansions
  for (const x of [-3.5, -1, 0.5, 2, 7]) {
    assert.ok(close(x ** 3 - 7 * x + 6, (x - 1) * (x - 2) * (x + 3)));
    assert.ok(close(x ** 3 - 3 * x * x - 10 * x, x * (x - 5) * (x + 2)));
    assert.ok(close(x ** 4 - 5 * x * x + 4, (x - 1) * (x + 1) * (x - 2) * (x + 2)));
    assert.ok(close(x ** 3 - 3 * x - 2, (x + 1) ** 2 * (x - 2)));
    assert.ok(close(x ** 3 - 12 * x + 16, (x - 2) ** 2 * (x + 4)));
    assert.ok(close(x ** 3 - 3 * x * x - 4 * x + 12, (x - 2) * (x - 3) * (x + 2)));
    assert.ok(close(x ** 3 - 4 * x * x - 11 * x + 30, (x - 2) * (x - 5) * (x + 3)));
    assert.ok(close(2 * (x + 1) - x * (x + 1) ** 2, -(x + 1) * (x + 2) * (x - 1)));
    assert.ok(close(x ** 3 - 2 * x * x - 5 * x + 6, (x - 1) * (x - 3) * (x + 2)));
    assert.ok(close(x ** 4 - 13 * x * x + 36, (x * x - 4) * (x * x - 9)));
  }
  // the quadratic x^2 + x + 1 and x^2 + 2x + 5 are always positive
  for (const x of GRID) { assert.ok(x * x + x + 1 > 0); assert.ok(x * x + 2 * x + 5 > 0); assert.ok(x * x - 2 * x + 5 > 0); assert.ok(x * x + 4 >= 4); }
  // fractions combine as the page says
  for (const x of [-7, -2.5, 0.5, 4.5, 6]) {
    assert.ok(close(2 / (x - 3) - 1 / (x + 1), (x + 5) / ((x - 3) * (x + 1))));
    assert.ok(close((x + 1) / (x - 2) - 3, (7 - 2 * x) / (x - 2)));
    assert.ok(close(3 / (x - 1) - 2 / (x + 2), (x + 8) / ((x - 1) * (x + 2))));
    assert.ok(close(1 / x - 1 / (x + 3), 3 / (x * (x + 3))));
    assert.ok(close(1 / x - 1 / (x + 4), 4 / (x * (x + 4))));
    assert.ok(close(6 / (x - 1) - x, -((x - 3) * (x + 2)) / (x - 1)));
    assert.ok(close(2 / (x - 1) - x, ((2 - x) * (x + 1)) / (x - 1)));
    assert.ok(close((2 * x + 1) / (x - 3) - 2, 7 / (x - 3)));
    assert.ok(close((2 * x + 1) / (x - 3) - 1, (x + 4) / (x - 3)));
    assert.ok(close(4 / x - (5 - x), ((x - 1) * (x - 4)) / x));
  }
  // test values quoted in the worked examples
  assert.ok(close((-4) / (-1), 4) && close(-1 / 2, -0.5));
  assert.ok(close(3 / (-2), -1.5) && close(3 / 4, 0.75) && close(3 / 1, 3));
  assert.ok(close(2 / (-6), -1 / 3) && close(1 / (-2), -0.5) && -1 / 3 > -0.5);
  assert.ok((-64) < 0 && (-64) <= (-36) && !((-64) > (-36)));
});

test('the figures are drawn from the curves the page names, with the dots where the page says', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['rational-inequalities-above-line', 'rational-inequalities-at-least-one', 'rational-inequalities-cubic', 'rational-inequalities-sign-diagram-fraction', 'rational-inequalities-sign-diagram-product', 'rational-inequalities-touch-and-cross', 'rational-inequalities-which-region']);
  const pixels = (xmin, xmax, ymin, ymax) => ({
    x: (value) => 64 + ((value - xmin) / (xmax - xmin)) * (720 - 64 - 48),
    y: (value) => 44 + (440 - 44 - 52) - ((value - ymin) / (ymax - ymin)) * (440 - 44 - 52),
    graphX: (pixel) => xmin + ((pixel - 64) / (720 - 64 - 48)) * (xmax - xmin),
    graphY: (pixel) => ymin + ((44 + (440 - 44 - 52) - pixel) / (440 - 44 - 52)) * (ymax - ymin),
  });
  const curvePaths = (svg) => [...svg.matchAll(/<path class="(curve[a-z-]*)" d="([^"]+)"/g)].map((found) => ({ className: found[1], points: [...found[2].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => [Number(point[1]), Number(point[2])]) }));
  const dots = (svg) => [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  const descOf = (svg) => /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];
  const titleOf = (svg) => /<title[^>]*>([^<]*)<\/title>/.exec(svg)[1];
  const drawnFrom = (svg, scale, functions, expectedPaths) => {
    const paths = curvePaths(svg);
    assert.equal(paths.length, expectedPaths, 'the number of curves drawn');
    for (const path of paths) {
      const inside = path.points.filter(([, pixelY]) => pixelY > 44 && pixelY < 440 - 52);
      assert.ok(inside.length > 30, 'a smooth curve');
      assert.ok(functions.some((fn) => inside.filter((_, index) => index % 7 === 0).every(([pixelX, pixelY]) => Math.abs(pixelY - scale.y(fn(scale.graphX(pixelX)))) < 0.25)), `a curve of class ${path.className} is one of the functions`);
    }
    return paths;
  };
  // the three functions are the ones in the equations
  for (const x of [-1.5, 0.3, 3]) assert.ok(close(cubicCurve(x), (x + 1) * (x - 2) * (x - 4)));
  for (const x of [-4, 0, 2, 5]) { assert.ok(close(hyperbolaSix(x), 6 / (x - 1))); assert.ok(close(lineThroughOrigin(x), x)); }
  for (const x of [-2, 1, 3]) { assert.ok(close(hyperbolaFour(x), 4 / x)); assert.ok(close(lineFiveMinus(x), 5 - x)); }
  const cubic = FIGURES['rational-inequalities-cubic']();
  drawnFrom(cubic, pixels(-2, 5, -8, 12), [cubicCurve], 1);
  const cubicScale = pixels(-2, 5, -8, 12);
  assert.deepEqual(dots(cubic).map(([pixelX, pixelY]) => [Math.round(cubicScale.graphX(pixelX) * 100) / 100, Math.round(cubicScale.graphY(pixelY) * 100) / 100 + 0]), [[-1, 0], [2, 0], [4, 0]]);
  assert.ok(signChanges(cubicCurve, -2, 5).every((root, index) => close(root, [-1, 2, 4][index], 1e-4)));
  const above = FIGURES['rational-inequalities-above-line']();
  drawnFrom(above, pixels(-5, 6, -6, 8), [hyperbolaSix, lineThroughOrigin], 2);
  const aboveScale = pixels(-5, 6, -6, 8);
  const aboveDots = dots(above).map(([pixelX, pixelY]) => [Math.round(aboveScale.graphX(pixelX) * 100) / 100, Math.round(aboveScale.graphY(pixelY) * 100) / 100 + 0]);
  assert.deepEqual(aboveDots, [[-2, -2], [3, 3]]);
  for (const x of [-2, 3]) assert.ok(close(hyperbolaSix(x), lineThroughOrigin(x)), 'the two dots are on both graphs');
  const which = FIGURES['rational-inequalities-which-region']();
  drawnFrom(which, pixels(-3, 7, -6, 8), [hyperbolaFour, lineFiveMinus], 2);
  assert.equal(dots(which).length, 0);
  const questionWords = `${titleOf(which)} ${descOf(which)}`;
  assert.doesNotMatch(questionWords, /answer|solution|above the line|below the line|x equal to|x equals 1|x equals 4|at 1\b|at 4\b/i, 'the question figure does not give the answer');
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
  const questionWithFigure = find('Use them to solve 4/x>5-x');
  assert.ok(questionWithFigure.block.includes('{fig:rational-inequalities-which-region}') && questionWithFigure.block.includes('figure class="figure qfig"'), 'the question figure sits in its question, in a qfig figure');
  const lessonFigure = /<figure class="figure-lg">\{fig:rational-inequalities-above-line\}/.test(SOURCE) && /<figure class="figure-lg">\{fig:rational-inequalities-cubic\}/.test(SOURCE);
  assert.ok(lessonFigure, 'the lesson figures are large figures');
});

test('each sign diagram shows the true sign of every factor and of the whole expression in every gap', () => {
  const diagrams = [
    ['rational-inequalities-sign-diagram-product', PRODUCT_FACTORS, cubicCurve, [-1, 2, 4], []],
    ['rational-inequalities-sign-diagram-fraction', FRACTION_FACTORS, (x) => ((x + 2) * (x - 3)) / (x * (x - 1)), [-2, 0, 1, 3], [0, 1]],
  ];
  for (const [id, factors, whole, criticalValues, undefinedValues] of diagrams) {
    const svg = FIGURES[id]();
    const texts = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((found) => found[1]);
    const signs = texts.filter((text) => text === '+' || text === '\u2212');
    const testValues = gapTestValues(criticalValues);
    const expected = [...factors.map((factor) => factor.value), whole].flatMap((valueAt) => testValues.map((x) => (valueAt(x) > 0 ? '+' : '\u2212')));
    assert.deepEqual(signs, expected, `${id}: the signs, row by row`);
    assert.deepEqual(factors.map((factor) => factor.root).sort((first, second) => first - second), criticalValues);
    for (const factor of factors) assert.equal(factor.value(factor.root), 0, `${factor.name} is zero at its critical value`);
    // an open circle at each value the expression is undefined at, a solid dot at the others
    const marks = [...svg.matchAll(/<circle class="(pt|pt-open)"/g)].map((found) => found[1]);
    assert.deepEqual(marks, criticalValues.map((value) => (undefinedValues.includes(value) ? 'pt-open' : 'pt')));
    // the description reads the last row out from left to right
    const lastRow = testValues.map((x) => (whole(x) > 0 ? 'positive' : 'negative')).join(', ');
    assert.ok(svg.includes(`is ${lastRow}.</desc>`), `${id}: the description gives the last row`);
  }
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const lessonSets = [
    'Check your knowledge: cubic and quartic inequalities',
    'Check your knowledge: clearing fractions with the denominator squared',
    'Check your knowledge: one fraction and a sign diagram',
    'Check your knowledge: reading the answer from a graph',
  ];
  for (const heading of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading === heading).length >= 8, `${heading}: at least 8 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: flip it').length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: mixed review').length, 8);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Exam style').length, 16);
  assert.ok(written.length >= 8, 'written show-that questions');
  // every lesson has a faded "Now you finish it" and at least four worked examples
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
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  for (const part of QUESTIONS.filter((question) => question.block.includes('class="markscheme"'))) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  assert.equal(QUESTIONS.filter((question) => question.type === 'show' && question.heading === 'Exam style').length, 4);
  for (const part of QUESTIONS.filter((question) => question.type === 'show')) assert.ok(part.marks >= 3 && part.block.includes('class="markscheme"'), 'every written question has marks and a mark scheme');
  for (const part of QUESTIONS.filter((question) => question.heading === 'Exam style' && question.type === undefined)) assert.ok(part.block.includes('class="markscheme"'), 'every exam part has a mark scheme');
});

test('the show-that statements are true: tested with numbers', () => {
  // prove-it text: (x-6)/(x+3) > 0 has the same solutions as (x-6)(x+3) > 0 when x is not -3
  assert.ok(sameSet(both(gt((x) => (x - 6) / (x + 3)), (x) => x !== -3), both(gt((x) => (x - 6) * (x + 3)), (x) => x !== -3), [-3, 6]));
  // 1/(x-a) - 1/(x-b) = (a-b)/((x-a)(x-b))
  for (const [a, b] of [[1, 2], [-3, 4], [0.5, -2]]) for (const x of [-7.25, 0.125, 9]) assert.ok(close(1 / (x - a) - 1 / (x - b), (a - b) / ((x - a) * (x - b))));
  // x^3 - 3x^2 + 4 = (x+1)(x-2)^2 and it is at least 0 for x >= -1
  for (const x of GRID) assert.ok(close(x ** 3 - 3 * x * x + 4, (x + 1) * (x - 2) ** 2));
  for (const x of GRID.filter((value) => value >= -1)) assert.ok(x ** 3 - 3 * x * x + 4 >= -1e-9);
  // f/g has the sign of f*g when g is not 0
  for (const [f, g] of [[(x) => x - 1, (x) => x + 3], [(x) => x * x - 4, (x) => 2 - x], [(x) => -x, (x) => x ** 3 - x]]) for (const x of GRID.filter((value) => g(value) !== 0)) assert.equal(Math.sign(f(x) / g(x)), Math.sign(f(x) * g(x)));
  // exam, Q1(a): the factorisation is written out in the worked-example check above; Q2(d): the fraction exceeds 2 exactly when x > 3
  assert.ok(sameSet(gt((x) => (2 * x + 1) / (x - 3), () => 2), (x) => x > 3, [3]));
  // Q3(d): g is negative for every x < -2
  assert.ok(GRID.filter((x) => x < -2).every(lt((x) => x / (x * x - 4))));
  // Q4(d): the curve is above the line for 1 < x < 2
  assert.ok(GRID.filter((x) => x > 1 && x < 2).every(gt((x) => 2 / (x - 1), (x) => x)));
  // Q1(d)'s boundary: f(5) = 0
  assert.equal(5 ** 3 - 4 * 25 - 55 + 30, 0);
});

test('no check question repeats a worked example, and every wrong answer message gives its value', () => {
  const workedProblems = [...SOURCE.matchAll(/<div class="worked[^"]*">\s*<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].flatMap((found) => [...found[1].matchAll(SHORTHAND)].map((maths) => maths[1].replace(/\s+/g, '')));
  const problemInequalities = workedProblems.filter((text) => /[<>]/.test(text) && text.length > 8);
  assert.ok(problemInequalities.length >= 20, 'the worked problems are found');
  for (const question of QUESTIONS.filter((candidate) => candidate.heading.startsWith('Check your knowledge') && !candidate.heading.includes('flip') && !candidate.heading.includes('prove'))) {
    const text = [...question.text.matchAll(SHORTHAND)].map((maths) => maths[1].replace(/\s+/g, '')).join('|');
    for (const problem of problemInequalities) assert.ok(!text.includes(problem), `a check question repeats a worked example: ${problem}`);
  }
  for (const question of typed) for (const wrong of question.wrongs) assert.ok(/\{m:|\d/.test(wrong.html), `${readableText(question).slice(0, 50)}: a message that gives a value`);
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
  assert.ok(!/\bsin\^-?1|arcsin|arccos|arctan/.test(SOURCE), 'no inverse functions are used here');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(SHORTHAND)].map((found) => found[1]);
  assert.ok(shorthand.length > 600, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!/(^|[^a-z])int\(/.test(text), `no integral on this page: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*<[^&]/.test(SOURCE), 'no raw "<" inside an attribute');
});

test('the page builds on the two A-level topics and nothing else, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['../a-level/inequalities.html', '../a-level/graphs-polynomials.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('rational-inequalities', 'Further inequalities', 'algebra', 3, \['al:inequalities', 'al:graphs-polynomials'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'rational-inequalities.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII'); // eslint-disable-line no-control-regex
  assert.match(extras, /critical values/);
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'rational-inequalities.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(figures), 'the figures file is plain ASCII'); // eslint-disable-line no-control-regex
  assert.ok(keysOf(typed[0]).length > 0);
});

test('where the page says a curve touches without crossing, the sign is the same on both sides, and the wording says which', () => {
  // [the function that is zero at the touching point, the touching point, the side of zero it stays on]
  const touchingPoints = [
    [(x) => x ** 3 - (3 * x + 2), -1, 'below'], // the worked example: the cubic touches the line y = 3x + 2
    [(x) => (x - 1) ** 2 * (x + 3), 1, 'above'], // the squared-factor worked example
    [(x) => (x - 4) ** 2 * (x + 6), 4, 'above'], // Dan's product
    [(x) => x ** 3 - 12 * x + 16, 2, 'above'], // the cubic with a squared factor
  ];
  for (const [difference, point, side] of touchingPoints) {
    assert.ok(close(difference(point), 0, 1e-9), `zero at ${point}`);
    for (const step of [0.5, 0.1, 0.01]) {
      for (const sign of [-1, 1]) {
        const value = difference(point + sign * step);
        assert.ok(side === 'below' ? value < 0 : value > 0, `${side} zero at ${point} ${sign > 0 ? 'after' : 'before'} by ${step}`);
      }
    }
  }
  const touchingExample = /a curve that touches without crossing([\s\S]*?)Worked example/.exec(SOURCE)?.[1] ?? '';
  assert.match(touchingExample, /stays below it on both sides/);
  assert.doesNotMatch(SOURCE, /carries on above it/);
});

test('no factorised product is used by two different questions', () => {
  // the parts of one exam question share their function on purpose, so the exam section is checked as one question per "Question n" heading
  const productsIn = (block) => new Set([...block.replace(/<[^>]+>/g, ' ').matchAll(/(?:\([^()]*x[^()]*\)(?:\^\d)?\s*){2,}/g)]
    .map((found) => [...found[0].matchAll(/\([^()]*\)(?:\^\d)?/g)].map((factor) => factor[0].replace(/\s/g, '')).sort().join('')));
  const owners = new Map();
  let examGroup = 0;
  for (const question of QUESTIONS) {
    const examQuestionBlocks = question.heading === 'Exam style';
    if (examQuestionBlocks && /\(a\)/.test(question.text)) examGroup += 1;
    const owner = examQuestionBlocks ? `exam question ${examGroup}` : question.text.slice(0, 60);
    const stemAndLadder = `${question.text} ${/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(question.block)?.[1] ?? ''}`;
    for (const product of productsIn(stemAndLadder)) {
      if (!owners.has(product)) owners.set(product, new Set());
      owners.get(product).add(owner);
    }
  }
  const shared = [...owners].filter(([, questions]) => questions.size > 1).map(([product, questions]) => `${product}: ${[...questions].join(' | ')}`);
  assert.deepEqual(shared, []);
});

test('the above-line figure carries its meeting points in the caption, not as labels, and the caption is in a lesson, not a question', () => {
  const caption = /<figure class="figure-lg">\{fig:rational-inequalities-above-line\}<figcaption>([\s\S]*?)<\/figcaption>/.exec(SOURCE)?.[1] ?? '';
  assert.match(caption, /meet at \{m:\(-2, -2\)\} and \{m:\(3, 3\)\}/);
  assert.ok(!QUESTIONS.some((question) => question.block.includes('rational-inequalities-above-line')), 'no question shows the figure that gives the answer');
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'rational-inequalities.mjs'), 'utf8');
  assert.doesNotMatch(figures, /label: '\((-2, -2|3, 3)\)'/);
});

test('no question points back to "the last question", which the page cannot promise stays last', () => {
  assert.doesNotMatch(SOURCE.replace(/<[^>]+>/g, ' '), /\b(the|in the) last question\b/);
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

test('the touching curve and the curve that is at least 1 are drawn from their functions, after their worked answers', () => {
  const cube = (x) => x ** 3;
  const line = (x) => 3 * x + 2;
  const touch = FIGURES['rational-inequalities-touch-and-cross']();
  const first = readPicture(touch, { left: 20, right: 150, top: 48, bottom: 58, height: 570, xmin: -2.4, xmax: 2.8, ymin: -8, ymax: 12 });
  assert.ok(isDrawnFrom(first.curves[0], cube, first));
  marksAre(first.marks, [[-1, -1], [2, 8]]);
  for (const x of [-1, 2]) assert.equal(cube(x), line(x), 'both dots are on both graphs');
  assert.ok(cube(-1.1) < line(-1.1) && cube(-0.9) < line(-0.9), 'it touches at -1');
  assert.ok(cube(1.9) < line(1.9) && cube(2.1) > line(2.1), 'it crosses at 2');
  const drawnLine = /<line class="curve-b" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(touch).slice(1).map(Number);
  assert.ok(Math.abs((drawnLine[1] - drawnLine[3]) * first.unitY / ((drawnLine[2] - drawnLine[0]) * first.unitX) - 3) < 0.01, 'the line has gradient 3');

  const curve = (x) => 2 / (x - 2);
  const least = FIGURES['rational-inequalities-at-least-one']();
  const second = readPicture(least, { left: 56, right: 40, top: 48, bottom: 62, height: 490, xmin: -3, xmax: 8, ymin: -4, ymax: 5 });
  assert.ok(isDrawnFrom(second.curves[0], curve, second));
  marksAre(second.marks, [[2, 0, true], [4, 0], [4, 1]]);
  assert.ok(least.includes('data-stretch="2,4"'));
  for (let x = -3.05; x < 8; x += 0.1) assert.equal(curve(x) >= 1, x > 2 && x <= 4, `x = ${x.toFixed(2)}`);
  const places = ['touch-and-cross', 'at-least-one'].map((name) => SOURCE.indexOf(`{fig:rational-inequalities-${name}}`));
  assert.ok(SOURCE.indexOf('The solution is {m:x>2}.') < places[0] && places[0] < SOURCE.indexOf('Worked example: a curve above a line, read from a sketch'));
  assert.ok(SOURCE.indexOf('So {m:2<x<=4}.') < places[1] && places[1] < SOURCE.indexOf('Worked example: checking an answer with test values'));
  assert.ok(!QUESTIONS.some((question) => /touch-and-cross|at-least-one/.test(question.block)), 'both are lesson pictures');
});
