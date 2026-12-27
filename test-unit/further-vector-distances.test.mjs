// Checks for the Further Pure "Distances" page (src/pages/courses/further-pure/vector-distances.html) that a general test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here by code that shares nothing with the page's
// method. The page uses |(p - a) x d| / |d|, |n . p - k| / |n| and |(b - a) . n| / |n|; this file finds each distance a different way:
// the foot of the perpendicular is found from t = (p - a) . d / d . d (or s = (n . p - k) / n . n) and the distance is the length of the
// segment from the point to the foot, and the distance between two skew lines is found by solving the two "at right angles to both
// lines" equations for the two feet and measuring between them. A brute-force search over the parameter then confirms that no other
// point of a line is closer. Each question is found by a piece of its own wording, so the numbers printed in the question are the
// ones used. Every wrong answer that has its own message is shown to be the value its named slip gives (each slip is written out
// again here and matched to its message by wording). Every sum, product, length, scalar product, vector product and column written in
// a hint, message, solution or mark scheme is worked out again. The static 3-D figures are read back: every foot must be the foot of
// the perpendicular worked out again, and every dashed segment must be at right angles to what it measures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, SHAPES, turnedView } from '../src/book/further/figures/vector-distances.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
// A glossary link {term:id|shown words} reads as its shown words.
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'vector-distances.html'), 'utf8')).replace(/\{term:[a-z0-9-]+\|([^}]*)\}/g, '$1'); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', times: 'x', deg: 'deg', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', middot: '.', prime: "'" };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const spoken = (text) => plain(text).replace(/\{m:([^{}]*)\}/g, '$1');

// ---------------------------------------------------------------- reading the page
const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  const wrongBlock = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
  const options = [...block.matchAll(/<li data-correct>([\s\S]*?)<\/li>|<li data-why="([^"]*)">([\s\S]*?)<\/li>/g)]
    .map((found) => (found[1] !== undefined ? { html: found[1], correct: true, why: '' } : { html: found[3], correct: false, why: decode(found[2]) }));
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    rows: Number(read('data-rows')),
    cols: Number(read('data-cols')),
    marks: Number(read('data-marks') ?? 0),
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...wrongBlock.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    options,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const gridQuestions = typed.filter((question) => question.mode === 'matrix');

// ---------------------------------------------------------------- small vector arithmetic, written for this file
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const sum = (values) => values.reduce((total, x) => total + x, 0);
const dotProduct = (u, v) => { assert.equal(u.length, v.length, 'vectors of the same size'); return sum(u.map((x, i) => x * v[i])); };
const lengthOf = (u) => Math.sqrt(dotProduct(u, u));
const minus = (u, v) => u.map((x, i) => x - v[i]);
const plus = (u, v) => u.map((x, i) => x + v[i]);
const scaled = (k, u) => u.map((x) => k * x);
const sameVector = (u, v) => u.length === v.length && u.every((x, i) => near(x, v[i]));
const isZeroVector = (u) => u.every((x) => near(x, 0));
const keyEntry = (text) => Function(`return (${text.trim()});`)();
const keyColumn = (key) => key.split('|').map((row) => keyEntry(row));
const flipMiddle = ([x, y, z]) => [x, -y, z];
const threeSignificantFigures = (x) => Number(x.toPrecision(3));
const closeTo = (actual, expected) => assert.ok(sameVector(actual, expected), `${JSON.stringify(actual)} is not ${JSON.stringify(expected)}`);
const equalNumber = (actual, expected) => assert.ok(near(actual, expected), `${actual} is not ${expected}`);
const distanceBetweenPoints = (p, q) => lengthOf(minus(p, q));

/** The vector product, by expanding the determinant with the unit vectors on the top row: entry i is the cofactor of the i-th unit vector. */
const determinant2 = ([[p, q], [r, s]]) => p * s - q * r;
const crossProduct = (u, v) => [0, 1, 2].map((column) => {
  const minor = [u, v].map((row) => row.filter((_, index) => index !== column));
  return (column % 2 === 0 ? 1 : -1) * determinant2(minor) + 0; // + 0 turns a negative zero into 0
});
const isNormalTo = (n, ...directions) => directions.every((direction) => near(dotProduct(n, direction), 0));
const isMultiple = (u, v) => isZeroVector(crossProduct(u, v));

const lineOf = (point, direction) => ({ point, direction });
const pointAt = (line, t) => plus(line.point, scaled(t, line.direction));
const throughPoints = (from, to) => lineOf(from, minus(to, from));
/** The foot of the perpendicular from p to the line, from the parameter t = (p - a) . d / d . d. */
function footOnLine(line, p) {
  const t = dotProduct(minus(p, line.point), line.direction) / dotProduct(line.direction, line.direction);
  return { t, foot: pointAt(line, t) };
}
/** The distance from p to the line as the length of the segment to the foot. */
const distanceToLine = (line, p) => distanceBetweenPoints(p, footOnLine(line, p).foot);
/** A brute-force check: no point of the line, tried every 0.001 of a parameter, is closer than the foot. */
function noPointOfLineIsCloser(line, p) {
  const { t, foot } = footOnLine(line, p);
  const best = distanceBetweenPoints(p, foot);
  for (let step = -2000; step <= 2000; step += 1) {
    if (distanceBetweenPoints(p, pointAt(line, t + step / 1000)) < best - 1e-9) return false;
  }
  return true;
}
/** A plane is a normal n and a number k with n . r = k. */
const planeThrough = (normal, point) => ({ normal, k: dotProduct(normal, point) });
const isOnPlane = (plane, point) => near(dotProduct(plane.normal, point), plane.k);
/** The foot of the perpendicular from p to the plane: step back along the normal by s = (n . p - k) / n . n. */
function footOnPlane(plane, p) {
  const s = (dotProduct(plane.normal, p) - plane.k) / dotProduct(plane.normal, plane.normal);
  return { s, foot: minus(p, scaled(s, plane.normal)) };
}
const distanceToPlane = (plane, p) => distanceBetweenPoints(p, footOnPlane(plane, p).foot);
const reflectionInPlane = (plane, p) => minus(scaled(2, footOnPlane(plane, p).foot), p);
const reflectionInLine = (line, p) => minus(scaled(2, footOnLine(line, p).foot), p);
const pointsOfTwoLinesClosest = (first, second) => {
  // |A - B| is least where AB is at right angles to both directions: two linear equations in s and t.
  const [d1, d2] = [first.direction, second.direction];
  const gap = minus(first.point, second.point);
  const [a11, a12, b1] = [dotProduct(d1, d1), -dotProduct(d1, d2), -dotProduct(gap, d1)];
  const [a21, a22, b2] = [dotProduct(d1, d2), -dotProduct(d2, d2), -dotProduct(gap, d2)];
  const determinant = a11 * a22 - a12 * a21;
  assert.ok(!near(determinant, 0), 'the lines are parallel');
  const s = (b1 * a22 - a12 * b2) / determinant;
  const t = (a11 * b2 - a21 * b1) / determinant;
  return { s, t, A: pointAt(first, s), B: pointAt(second, t) };
};
const distanceBetweenSkewLines = (first, second) => { const { A, B } = pointsOfTwoLinesClosest(first, second); return distanceBetweenPoints(A, B); };
/** Parallel lines: the distance from any point of one to the other. */
const distanceBetweenParallelLines = (first, second) => distanceToLine(second, first.point);
/** Parallel planes n . r = k1 and n . r = k2 (the same normal): the distance from a point of one to the other. */
const distanceBetweenParallelPlanes = (planeOne, planeTwo) => distanceToPlane(planeTwo, scaled(planeOne.k / dotProduct(planeOne.normal, planeOne.normal), planeOne.normal));

// ---------------------------------------------------------------- an evaluator for the page's maths shorthand
class Unreadable extends Error {}
/**
 * A number, or a vector (an array), from numbers, + - * / ^, frac, sqrt, abs, col(...), the dot written "." and the cross written "*"
 * between two columns; letters are unreadable.
 */
function evaluate(source) {
  const tokens = [];
  let rest = source.trim();
  while (rest.length > 0) {
    const found = /^(\s+|\d+(?:\.\d+)?|frac|sqrt|abs|col|"\."|[+\-*/^(),])/.exec(rest);
    if (!found) throw new Unreadable(rest.slice(0, 12));
    if (found[1].trim() !== '') tokens.push(found[1]);
    rest = rest.slice(found[1].length);
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const expect = (token) => { if (take() !== token) throw new Unreadable(`expected ${token}`); };
  const isVector = Array.isArray;
  const isStart = (token) => token !== undefined && (/^\d/.test(token) || ['frac', 'sqrt', 'abs', 'col', '('].includes(token));
  const times = (a, b) => {
    if (!isVector(a) && !isVector(b)) return a * b;
    if (isVector(a) && isVector(b)) { assert.equal(a.length, 3, 'a vector product needs columns of three'); return crossProduct(a, b); }
    return isVector(a) ? a.map((x) => x * b) : b.map((x) => x * a);
  };
  const divide = (a, b) => { if (isVector(b)) throw new Unreadable('division by a vector'); return isVector(a) ? a.map((x) => x / b) : a / b; };
  function expression() {
    let value = term();
    while (peek() === '+' || peek() === '-') {
      const sign = take() === '+' ? 1 : -1;
      const next = term();
      if (isVector(value) !== isVector(next)) throw new Unreadable('mixed sum');
      value = isVector(value) ? value.map((x, i) => x + sign * next[i]) : value + sign * next;
    }
    return value;
  }
  function term() {
    let value = unary();
    for (;;) {
      if (peek() === '*') { take(); value = times(value, unary()); } else if (peek() === '/') { take(); value = divide(value, unary()); } else if (peek() === '"."') {
        take();
        const other = unary();
        if (!isVector(value) || !isVector(other)) throw new Unreadable('dot needs vectors');
        value = dotProduct(value, other);
      } else if (isStart(peek())) value = times(value, power());
      else return value;
    }
  }
  function unary() {
    if (peek() === '-') { take(); const v = unary(); return isVector(v) ? v.map((x) => -x) : -v; }
    return power();
  }
  function power() {
    const base = atom();
    if (peek() !== '^') return base;
    take();
    const exponent = atom();
    if (isVector(base) || isVector(exponent)) throw new Unreadable('power');
    return base ** exponent;
  }
  function atom() {
    const token = take();
    if (token === undefined) throw new Unreadable('end');
    if (/^\d/.test(token)) return Number(token);
    if (token === '(') { const v = expression(); expect(')'); return v; }
    if (token === 'frac') { expect('('); const a = expression(); expect(','); const b = expression(); expect(')'); return divide(a, b); }
    if (token === 'sqrt') { expect('('); const a = expression(); expect(')'); return Math.sqrt(a); }
    if (token === 'abs') { expect('('); const a = expression(); expect(')'); return isVector(a) ? lengthOf(a) : Math.abs(a); }
    if (token === 'col') {
      expect('(');
      const entries = [expression()];
      while (peek() === ',') { take(); entries.push(expression()); }
      expect(')');
      return entries;
    }
    throw new Unreadable(token);
  }
  const value = expression();
  if (position !== tokens.length) throw new Unreadable('left over');
  return value;
}
const sameValue = (a, b, roundedTo = 0) => (Array.isArray(a) && Array.isArray(b) ? sameVector(a, b) : !Array.isArray(a) && !Array.isArray(b) && (near(a, b) || Math.abs(a - b) <= roundedTo));

// ---------------------------------------------------------------- finding a question by its own wording, and checking it
const covered = new Set();
const nameOf = (question) => plain(question.text).slice(0, 70);
function find(snippet) {
  const hits = QUESTIONS.filter((question) => decode(question.text).includes(snippet));
  assert.equal(hits.length, 1, `"${snippet}" should find exactly one question, found ${hits.length}`);
  return hits[0];
}
/**
 * The question found by `snippet` has the key `expected` (a number, or a column for a grid), and every wrong answer it names is the value
 * of one of the `slips` (a regular expression for the wording of the message, and the value that slip gives).
 */
function check(snippet, expected, slips = []) {
  const question = find(snippet);
  covered.add(question);
  const name = nameOf(question);
  const grid = Array.isArray(expected);
  assert.equal(question.mode, grid ? 'matrix' : 'value', `${name}: mode`);
  for (const key of question.keys) {
    if (grid) assert.ok(sameVector(keyColumn(key), expected), `${name}: key "${key}" is not ${JSON.stringify(expected)}`);
    else assert.ok(near(keyEntry(key), expected), `${name}: key "${key}" is not ${expected}`);
  }
  const used = new Set();
  for (const wrong of question.wrongs) {
    const words = spoken(wrong.message);
    const matchesValue = (slipValue) => (grid ? sameVector(keyColumn(wrong.value), slipValue) : near(keyEntry(wrong.value), slipValue));
    const hits = slips.filter(([, slipValue]) => matchesValue(slipValue));
    assert.ok(hits.length >= 1, `${name}: wrong answer "${wrong.value}" (${words.slice(0, 50)}) is not the value of any slip written here`);
    const named = hits.filter(([wording]) => wording.test(words));
    for (const hit of named.length > 0 ? named : hits) used.add(hit);
    assert.ok(named.length >= 1, `${name}: the message "${words.slice(0, 60)}" does not name the slip that gives "${wrong.value}"`);
    const slipValue = hits[0][1];
    assert.ok(grid ? !sameVector(slipValue, expected) : !near(slipValue, expected), `${name}: a slip equals the answer`);
  }
  assert.ok(question.wrongs.length >= 1, `${name}: at least one named slip`);
  assert.equal(used.size, slips.length, `${name}: every slip written here is on the page`);
  return question;
}
const optionsOf = (question) => question.options.map((option) => ({ ...option, text: decode(option.html).trim() }));
const correctText = (question) => optionsOf(question).find((option) => option.correct).text;
/** The question is multiple choice, found by its wording; its right option reads `correct`. */
function checkChoice(snippet, correct) {
  const question = find(snippet);
  assert.equal(question.type, 'mc', `${nameOf(question)}: multiple choice`);
  covered.add(question);
  assert.match(correctText(question), correct, `${nameOf(question)}: the right option`);
  return question;
}
const otherWayRound = (u, v) => [/other way round/, crossProduct(v, u)];
const forgotRoot = (squaredDistance) => [/forgot the square root/, squaredDistance];
const negativeDistance = (value) => [/distance cannot be negative/, value];
/** The three slips every distance-to-a-plane question can have: no division by |n|, no k taken away, a negative answer. */
const planeSlips = (plane, p) => {
  const top = dotProduct(plane.normal, p) - plane.k;
  return { top, noDivision: [/forgot to divide by/, Math.abs(top)], noK: [/forgot to take away/, dotProduct(plane.normal, p) / lengthOf(plane.normal)], negative: negativeDistance(top / lengthOf(plane.normal)) };
};

// ---------------------------------------------------------------- the independent distances agree with the page's formulas
test('the independent distances agree with the page\'s formulas, and a brute-force search finds nothing closer', () => {
  const pointLineFormula = (line, p) => lengthOf(crossProduct(minus(p, line.point), line.direction)) / lengthOf(line.direction);
  const pointPlaneFormula = (plane, p) => Math.abs(dotProduct(plane.normal, p) - plane.k) / lengthOf(plane.normal);
  const skewFormula = (first, second) => { const n = crossProduct(first.direction, second.direction); return Math.abs(dotProduct(minus(second.point, first.point), n)) / lengthOf(n); };
  const lines = [[lineOf([1, 0, 2], [1, 2, 2]), [4, 0, 5]], [lineOf([0, 3, 1], [2, 2, 1]), [5, 5, 5]], [lineOf([2, 0, 1], [1, 1, 2]), [0, 3, 2]]];
  for (const [line, p] of lines) {
    assert.ok(near(distanceToLine(line, p), pointLineFormula(line, p)));
    assert.ok(noPointOfLineIsCloser(line, p));
    assert.ok(isNormalTo(minus(p, footOnLine(line, p).foot), line.direction), 'the segment to the foot is at right angles to the line');
  }
  const planes = [[planeThrough([2, 1, 2], [1, 1, 1]), [3, 2, 3]], [planeThrough([1, 2, 2], [1, 1, 0]), [2, 3, 2]], [{ normal: [2, -2, 1], k: 6 }, [4, -1, 5]]];
  for (const [plane, p] of planes) {
    assert.ok(near(distanceToPlane(plane, p), pointPlaneFormula(plane, p)));
    assert.ok(isOnPlane(plane, footOnPlane(plane, p).foot));
    assert.ok(isMultiple(minus(p, footOnPlane(plane, p).foot), plane.normal), 'the segment to the foot is along the normal');
  }
  const skews = [[lineOf([1, 0, 2], [0, -1, 1]), lineOf([0, 2, 5], [2, -1, 0])], [lineOf([2, 1, 0], [0, 1, -2]), lineOf([5, 2, 1], [1, 0, -2])], [lineOf([0, 0, 0], [1, 2, 2]), lineOf([1, 3, 0], [2, 1, -2])]];
  for (const [first, second] of skews) {
    const found = pointsOfTwoLinesClosest(first, second);
    assert.ok(near(distanceBetweenPoints(found.A, found.B), skewFormula(first, second)));
    assert.ok(isNormalTo(minus(found.B, found.A), first.direction, second.direction), 'the shortest segment is at right angles to both lines');
  }
  assert.ok(near(distanceBetweenParallelLines(lineOf([1, 0, 1], [3, 0, 4]), lineOf([4, 12, 5], [-6, 0, -8])), 12));
  assert.ok(near(distanceBetweenParallelPlanes({ normal: [1, 2, 2], k: 6 }, { normal: [1, 2, 2], k: -3 }), 3));
  assert.deepEqual(reflectionInPlane(planeThrough([2, -2, 1], [1, 0, 1]), [5, 0, 2]).map(Math.round), [1, 4, 0]);
});

// ---------------------------------------------------------------- the typed and grid questions, each worked out again
test('the warm-up and recap', () => {
  const [u, v] = [[1, 2, 2], [2, 0, 1]];
  check('{m:u=col(1, 2, 2)} and {m:v=col(2, 0, 1)}. Find {m:u*v}', crossProduct(u, v), [otherWayRound(u, v), [/lost the sign of the middle entry/, flipMiddle(crossProduct(u, v))]]);
  const w = [2, -3, 6];
  assert.equal(lengthOf(w), 7);
  check('{m:w=col(2, -3, 6)}. Find {m:abs(w)}', lengthOf(w), [forgotRoot(dotProduct(w, w)), [/without squaring/, sum(w)]]);
  const [n, a] = [[2, -1, 2], [1, 3, 2]];
  check('passes through {m:A(1, 3, 2)}', dotProduct(n, a), [[/dropped the minus sign/, 2 + 3 + 4], [/left out the last pair/, 2 * 1 + -1 * 3]]);
  const line = lineOf([1, 0, 2], [1, 2, 2]);
  const t = footOnLine(line, [3, 4, 6]).t;
  assert.deepEqual(pointAt(line, t), [3, 4, 6]);
  check('passes through the point {m:(3, 4, 6)}', t, [[/used the x-coordinate/, 3], [/lost a sign/, -t]]);
  check('between the points {m:(1, 2, 3)} and {m:(4, 6, 3)}', distanceBetweenPoints([1, 2, 3], [4, 6, 3]), [forgotRoot(25), [/added the differences/, 3 + 4]]);
});

test('1. the distance from a point to a line: every answer and slip', () => {
  const line = lineOf([1, 2, 0], [2, 1, 2]);
  const t = footOnLine(line, [5, 1, 1]).t;
  assert.equal(dotProduct(minus([5, 1, 1], line.point), line.direction), 9);
  check('{m:(5, 1, 1)}. The foot of the perpendicular', t, [[/stopped at/, 9], [/divided by/, 9 / lengthOf(line.direction)]]);
  const other = lineOf([1, 0, -1], [2, -1, 2]);
  const { t: otherT, foot } = footOnLine(other, [4, -4, 3]);
  assert.equal(otherT, 2);
  assert.deepEqual(foot, [5, -2, 3]);
  check('is the point {m:(4, -4, 3)}. Find the foot', foot, [[/forgot to add/, scaled(otherT, other.direction)], [/vec\(PF\)/, minus(foot, [4, -4, 3])]]);
  check('to find the distance from {m:P(4, 2, 5)} to the line', distanceToLine(lineOf([1, 0, 1], [3, 0, 4]), [4, 2, 5]), [[/forgot to divide by/, 10], [/scalar product/, 5]]);
  const third = lineOf([2, 0, 1], [1, 1, 2]);
  const p3 = [0, 3, 2];
  assert.ok(noPointOfLineIsCloser(third, p3));
  check('Find the distance from {m:P(0, 3, 2)} to the line', threeSignificantFigures(distanceToLine(third, p3)), [
    [/forgot to divide by/, threeSignificantFigures(lengthOf(crossProduct(minus(p3, third.point), third.direction)))],
    [/found abs\(p-a\)/, threeSignificantFigures(lengthOf(minus(p3, third.point)))],
  ]);
  const through = throughPoints([1, 1, 0], [3, 2, 2]);
  const p4 = [7, -2, 0];
  equalNumber(distanceToLine(through, p4), 6);
  check('passes through {m:A(1, 1, 0)} and {m:B(3, 2, 2)}', 6, [forgotRoot(36), [/gave the value of/, footOnLine(through, p4).t]]);
});

test('2. the distance from a point to a plane: every answer and slip', () => {
  const planeA = { normal: [0, 3, 4], k: 10 };
  const slipsA = planeSlips(planeA, [2, 1, 3]);
  check('Find the distance from {m:P(2, 1, 3)} to the plane', distanceToPlane(planeA, [2, 1, 3]), [slipsA.noDivision, slipsA.noK]);
  const planeB = { normal: [2, 1, -2], k: 4 };
  const slipsB = planeSlips(planeB, [1, -2, 4]);
  assert.equal(slipsB.top, -12);
  check('Find the distance from {m:P(1, -2, 4)} to the plane', distanceToPlane(planeB, [1, -2, 4]), [slipsB.negative, slipsB.noDivision]);
  const planeC = { normal: [2, -1, -2], k: 11 };
  assert.equal(dotProduct(planeC.normal, [3, 1, 0]) - planeC.k, -6);
  check('to the plane {m:r"."col(2, -1, -2)=11}', distanceToPlane(planeC, [3, 1, 0]), [[/took the length of the normal/, 6 / (2 + 1 + 2)], [/forgot to divide by/, 6]]);
  const planeD = { normal: [2, -2, 1], k: 12 };
  check('Find the distance from the origin to the plane {m:2x-2y+z=12}', distanceToPlane(planeD, [0, 0, 0]), [[/forgot to divide by/, 12], [/multiplied by/, 12 * 3]]);
  const planeE = { normal: [1, 2, 2], k: 3 };
  const { foot, s } = footOnPlane(planeE, [2, 3, 2]);
  assert.equal(s, 1);
  check('Find the foot of the perpendicular from {m:P(2, 3, 2)}', foot, [[/added/, plus([2, 3, 2], planeE.normal)], [/vec\(PF\)/, minus(foot, [2, 3, 2])]]);
});

test('3. parallel lines and parallel planes: every answer and slip', () => {
  const first = lineOf([1, 0, 1], [3, 0, 4]);
  const second = lineOf([4, 12, 5], [-6, 0, -8]);
  assert.ok(isMultiple(first.direction, second.direction), 'the directions are parallel');
  check('{m:l_2}: {m:r=col(4, 12, 5)+mu col(-6, 0, -8)} are parallel', distanceBetweenParallelLines(first, second), [[/found abs\(p-a\)/, lengthOf(minus(second.point, first.point))], [/forgot to divide by/, lengthOf(crossProduct(minus(second.point, first.point), first.direction))]]);
  const planeOne = { normal: [1, 2, 2], k: 6 };
  const planeTwo = { normal: [2, 4, 4], k: -6 };
  assert.ok(isMultiple(planeOne.normal, planeTwo.normal));
  const halved = { normal: planeOne.normal, k: planeTwo.k / 2 };
  check('Find the distance between the planes {m:x+2y+2z=6}', distanceBetweenParallelPlanes(planeOne, halved), [[/did not divide the second plane/, Math.abs(planeOne.k - planeTwo.k) / 3], [/forgot to divide by/, Math.abs(planeOne.k - halved.k)]]);
  const alongside = lineOf([1, 1, 2], [1, 0, -1]);
  const planeAlong = { normal: [2, 1, 2], k: 19 };
  assert.ok(near(dotProduct(alongside.direction, planeAlong.normal), 0), 'the line is parallel to the plane');
  const alongsideSlips = planeSlips(planeAlong, alongside.point);
  check('is parallel to the plane {m:2x+y+2z=19}', distanceToPlane(planeAlong, alongside.point), [alongsideSlips.noDivision, [/forgot to take away/, 7 / 3]]);
  const lineOne = lineOf([2, 1, 0], [0, 1, 1]);
  const lineTwo = lineOf([1, 5, 3], [0, 2, 2]);
  check('are parallel. Find the distance between them, to 3 significant figures.', threeSignificantFigures(distanceBetweenParallelLines(lineOne, lineTwo)), [
    [/forgot to divide by/, threeSignificantFigures(lengthOf(crossProduct(minus(lineTwo.point, lineOne.point), lineOne.direction)))],
    [/found abs\(p-a\)/, threeSignificantFigures(lengthOf(minus(lineTwo.point, lineOne.point)))],
  ]);
});

test('4. the distance between skew lines: every answer and slip', () => {
  const [d1, d2] = [[2, 1, 0], [1, 0, 3]];
  check('{m:d_1=col(2, 1, 0)} and {m:d_2=col(1, 0, 3)}. Find {m:n=d_1*d_2}', crossProduct(d1, d2), [otherWayRound(d1, d2), [/lost the sign of the middle entry/, flipMiddle(crossProduct(d1, d2))]]);
  const one = lineOf([2, 1, 0], [0, 1, -2]);
  const two = lineOf([5, 2, 1], [1, 0, -2]);
  const bMinusA = minus(two.point, one.point);
  const nOne = crossProduct(one.direction, two.direction);
  check('Find the shortest distance between {m:l_1}: {m:r=col(2, 1, 0)+lambda col(0, 1, -2)}', distanceBetweenSkewLines(one, two), [negativeDistance(dotProduct(bMinusA, nOne) / lengthOf(nOne)), [/forgot to divide by/, Math.abs(dotProduct(bMinusA, nOne))]]);
  const three = lineOf([0, 0, 0], [1, 2, 2]);
  const four = lineOf([1, 3, 0], [2, 1, -2]);
  const nThree = crossProduct(three.direction, four.direction);
  check('{m:l_1}: {m:r=lambda col(1, 2, 2)} and {m:l_2}', distanceBetweenSkewLines(three, four), [[/forgot to divide by/, Math.abs(dotProduct(minus(four.point, three.point), nThree))], [/length of a direction vector/, Math.abs(dotProduct(minus(four.point, three.point), nThree)) / lengthOf(three.direction)]]);
  const five = lineOf([0, 1, 0], [1, 0, 1]);
  const six = lineOf([4, 1, 1], [0, 1, 1]);
  const nFive = crossProduct(five.direction, six.direction);
  const topFive = Math.abs(dotProduct(minus(six.point, five.point), nFive));
  check('{m:l_1}: {m:r=col(0, 1, 0)+lambda col(1, 0, 1)}', threeSignificantFigures(distanceBetweenSkewLines(five, six)), [[/forgot to divide by/, topFive], [/took the length of/, topFive / dotProduct(nFive, nFive)]].map(([wording, value]) => [wording, threeSignificantFigures(value)]));
  checkChoice('Two lines have {m:n=d_1*d_2} not equal to the zero vector', /^The lines meet at one point$/);
  // the lines meet: n is not zero and (b - a) . n = 0, and the shortest distance is 0
  const meeting = [lineOf([0, 0, 1], [1, 1, 0]), lineOf([1, 0, 0], [0, 1, 1])];
  assert.ok(near(distanceBetweenSkewLines(...meeting), 0));
  const first = lineOf([0, -0, 0], [0, -1, 2]);
  const second = lineOf([0, 2, 5], [2, -2, 0]);
  const found = pointsOfTwoLinesClosest(first, second);
  assert.ok(sameVector(found.A, [0, -2, 4]) && sameVector(found.B, [2, 0, 5]));
  check('The shortest segment between them runs from {m:A} on {m:l_1}', found.A, [[/gave the point B/, found.B], [/gave the vector/, minus(found.B, found.A)]]);
});

test('5. feet of perpendiculars and reflections: every answer and slip', () => {
  const plane = { normal: [2, -2, 1], k: 3 };
  const { foot } = footOnPlane(plane, [5, 0, 2]);
  assert.deepEqual(foot, [3, 2, 1]);
  check('Find the reflection of {m:P(5, 0, 2)} in the plane', reflectionInPlane(plane, [5, 0, 2]), [[/found the foot/, foot], [/added 2n/, plus([5, 0, 2], scaled(2, plane.normal))]]);
  const planeThree = { normal: [1, 2, 2], k: 3 };
  equalNumber(distanceToPlane(planeThree, [2, 3, 2]), 3);
  check('The distance from {m:P(2, 3, 2)} to the plane {m:x+2y+2z=3} is 3', distanceBetweenPoints([2, 3, 2], reflectionInPlane(planeThree, [2, 3, 2])), [[/distance from P to the plane/, 3]]);
  const p = [1, 5, 3];
  const f = [3, 3, 2];
  const reflected = minus(scaled(2, f), p);
  check('The foot of the perpendicular from {m:P(1, 5, 3)} to a line', reflected, [[/vec\(PF\)/, minus(f, p)], [/added p/, plus(f, p)]]);
  assert.deepEqual(reflected, [5, 1, 1]);
  checkChoice('is the reflection of {m:P} in the plane. Which is correct?', /^\{m:p'=2f-p\}$/);
  // the plane x - y - z = k halfway between P(1, 2, 3) and P'(3, 0, 1)
  const midpoint = scaled(1 / 2, plus([1, 2, 3], [3, 0, 1]));
  const k = dotProduct([1, -1, -1], midpoint);
  assert.ok(isNormalTo([1, -1, -1], minus([3, 0, 1], [1, 2, 3])) || isMultiple([1, -1, -1], minus([3, 0, 1], [1, 2, 3])), 'P P\' is along the normal');
  check('is {m:P\'(3, 0, 1)}. Find {m:h}', k, [[/put P\(1, 2, 3\)/, dotProduct([1, -1, -1], [1, 2, 3])], [/put P'/, dotProduct([1, -1, -1], [3, 0, 1])]]);
  const yPlane = { normal: [0, 1, 0], k: 1 };
  assert.deepEqual(reflectionInPlane(yPlane, [3, 4, 5]), [3, -2, 5]);
  checkChoice('What is the reflection of {m:P(3, 4, 5)} in the plane {m:y=1}?', /^\{m:\(3, -2, 5\)\}$/);
});

test('6. putting it together: every answer and slip', () => {
  const [A, B, C] = [[3, 0, 0], [0, 3, 0], [0, 0, 6]];
  const normal = crossProduct(minus(B, A), minus(C, A));
  const plane = planeThrough([2, 2, 1], A);
  assert.ok(isMultiple(normal, plane.normal) && isOnPlane(plane, B) && isOnPlane(plane, C));
  const slips = planeSlips(plane, [3, 3, 3]);
  check('passes through {m:A(3, 0, 0)}, {m:B(0, 3, 0)} and {m:C(0, 0, 6)}', distanceToPlane(plane, [3, 3, 3]), [slips.noDivision, slips.noK]);
  // x + 2y + 2z = k is k / 3 from the origin
  const kOrigin = 4 * 3;
  equalNumber(distanceToPlane({ normal: [1, 2, 2], k: kOrigin }, [0, 0, 0]), 4);
  check('with {m:h>0}, is 4 units from the origin', kOrigin, [[/gave the distance itself/, 4], [/multiplied by/, 4 * 9]]);
  const cartesian = lineOf([0, 3, 1], [2, 2, 1]);
  const pointOnCartesian = [2, -1, 5];
  assert.ok(isOnLineAt(cartesian, [2, 5, 2]));
  check('to the line {m:frac(x, 2)=frac(y-3, 2)=z-1}', distanceToLine(cartesian, pointOnCartesian), [[/found lambda=0/, footOnLine(cartesian, pointOnCartesian).t], forgotRoot(36)]);
  checkChoice('For which pair of lines does this formula fail to give an answer?', /^Two parallel lines, because/);
  const planeLambda = { normal: [-2, -2, 1], k: 5 };
  assert.deepEqual(crossProduct([1, 0, 2], [0, 1, 2]), [-2, -2, 1]);
  const firstPlane = planeThrough([-2, -2, 1], [1, 1, 0]);
  assert.ok(isNormalTo(planeLambda.normal, [1, 0, 2], [0, 1, 2]), 'the vector-form plane has this normal');
  assert.equal(firstPlane.k, -4);
  check('The planes {m:r=col(1, 1, 0)+lambda col(1, 0, 2)+mu col(0, 1, 2)}', distanceBetweenParallelPlanes(firstPlane, planeLambda), [[/forgot to divide by/, 9], [/added the right-hand sides/, (-4 + 5) / 3]]);
  const lineHere = lineOf([1, 1, 0], [0, 1, 1]);
  check('Find the distance from {m:P(3, 2, 3)} to the line {m:r=col(1, 1, 0)+lambda col(0, 1, 1)}', threeSignificantFigures(distanceToLine(lineHere, [3, 2, 3])), [
    [/forgot to divide by/, threeSignificantFigures(lengthOf(crossProduct(minus([3, 2, 3], lineHere.point), lineHere.direction)))],
    [/found abs\(p-a\)/, threeSignificantFigures(lengthOf(minus([3, 2, 3], lineHere.point)))],
  ]);
});
/** Is the point on the line? Its vector from the line's point must be parallel to the direction. */
function isOnLineAt(line, point) { return isZeroVector(crossProduct(minus(point, line.point), line.direction)); }

test('flip it: every answer and slip', () => {
  // x - 2y + 2z = k is 4 from x - 2y + 2z = 1
  const kPlane = 13;
  equalNumber(distanceBetweenParallelPlanes({ normal: [1, -2, 2], k: 1 }, { normal: [1, -2, 2], k: kPlane }), 4);
  equalNumber(distanceBetweenParallelPlanes({ normal: [1, -2, 2], k: 1 }, { normal: [1, -2, 2], k: -11 }), 4);
  check('are 4 units apart. Find {m:h}', kPlane, [[/forgot to multiply 4 by/, 1 + 4], [/other side/, -11]]);
  // P(h, 1, 0) is 4 from 2x - 2y + z = 1
  const plane = { normal: [2, -2, 1], k: 1 };
  equalNumber(distanceToPlane(plane, [7.5, 1, 0]), 4);
  equalNumber(distanceToPlane(plane, [-4.5, 1, 0]), 4);
  check('is 4 units from the plane {m:2x-2y+z=1}. Find {m:m}', 7.5, [[/left out/, 6], [/other side/, -4.5]]);
  const flipPlane = { normal: [2, 2, 1], k: 4 };
  const F = [1, 0, 2];
  assert.ok(isOnPlane(flipPlane, F));
  const tip = plus(F, scaled(6 / lengthOf(flipPlane.normal), flipPlane.normal));
  assert.deepEqual(tip, [5, 4, 4]);
  equalNumber(distanceToPlane(flipPlane, tip), 6);
  assert.ok(dotProduct(flipPlane.normal, tip) > flipPlane.k, 'on the side the normal points to');
  assert.deepEqual(footOnPlane(flipPlane, tip).foot, F);
  check('on the side that {m:n=col(2, 2, 1)} points to', tip, [[/other side/, minus(F, scaled(2, flipPlane.normal))], [/added 6n/, plus(F, scaled(6, flipPlane.normal))]]);
  // l1 = s(2, 1, 0), l2 = (1, g, 3) + t(0, 1, 1): n = (1, -2, 2), (b - a) . n = 7 - 2g
  assert.deepEqual(crossProduct([2, 1, 0], [0, 1, 1]), [1, -2, 2]);
  const gSkew = 11;
  assert.ok(near(distanceBetweenSkewLines(lineOf([0, 0, 0], [2, 1, 0]), lineOf([1, gSkew, 3], [0, 1, 1])), 5));
  assert.ok(near(distanceBetweenSkewLines(lineOf([0, 0, 0], [2, 1, 0]), lineOf([1, -4, 3], [0, 1, 1])), 5), 'g = -4 is the other solution, ruled out by g > 0');
  assert.ok(near(distanceBetweenSkewLines(lineOf([0, 0, 0], [2, 1, 0]), lineOf([1, 6, 3], [0, 1, 1])), 5 / 3), 'g = 6 makes the distance 5/3, not 5');
  check('are 5 apart. Find {m:g}', gSkew, [[/gives a negative/, -4], [/forgot to multiply 5 by/, 6]]);
  checkChoice('How many planes parallel to {m:2x+y+2z=1} are exactly 6 units from it?', /^Two, one on each side$/);
});

test('mixed review: every answer and slip', () => {
  const line = lineOf([1, 3, 0], [2, 1, 2]);
  assert.deepEqual(footOnLine(line, [1, 9, 6]).foot, [5, 5, 4]);
  check('Find the distance from {m:P(1, 9, 6)} to the line', distanceToLine(line, [1, 9, 6]), [forgotRoot(36), [/gave the value of/, footOnLine(line, [1, 9, 6]).t]]);
  const plane = { normal: [3, -4, 0], k: 10 };
  check('to the plane {m:3x-4y=10}', distanceToPlane(plane, [5, -2, 7]), [[/forgot to divide by/, 13], [/lost the sign/, Math.abs(3 * 5 - 4 * 2 - 10) / 5]]);
  const planeTwo = { normal: [2, 1, -2], k: 0 };
  const { foot, s } = footOnPlane(planeTwo, [6, 2, -2]);
  assert.equal(s, 2);
  check('Find the foot of the perpendicular from {m:P(6, 2, -2)}', foot, [[/added/, plus([6, 2, -2], scaled(s, planeTwo.normal))], [/reflection/, reflectionInPlane(planeTwo, [6, 2, -2])], [/moved by one/, minus([6, 2, -2], planeTwo.normal)]]);
  checkChoice('What is the quickest way to find the distance between them?', /^Take any point of/);
  const one = lineOf([0, 0, 0], [0, 1, -1]);
  const two = lineOf([2, 2, 0], [2, 0, -1]);
  const nTwo = crossProduct(one.direction, two.direction);
  const topTwo = dotProduct(minus(two.point, one.point), nTwo);
  assert.equal(topTwo, -6);
  check('{m:l_1}: {m:r=lambda col(0, 1, -1)} and {m:l_2}', distanceBetweenSkewLines(one, two), [negativeDistance(topTwo / lengthOf(nTwo)), [/forgot to divide by/, Math.abs(topTwo)]]);
  check('to the plane {m:r"."col(2, 3, 6)=14}', distanceToPlane({ normal: [2, 3, 6], k: 14 }, [0, 0, 0]), [[/forgot to divide by/, 14], [/divided by/, 14 / 49]]);
  checkChoice('Which expression gives the shortest distance from {m:P} to the line', /^\{m:frac\(abs\(\(p-a\)\*d\), abs\(d\)\)\}$/);
  checkChoice('Which gives the distance from the origin to the plane', /^\{m:frac\(abs\(h\), sqrt\(n_1\^2\+n_2\^2\+n_3\^2\)\)\}$/);
  checkChoice('A line {m:r=a+lambda d} is always the same distance from a plane', /^\{m:d"\."n=0\}$/);
  const same = checkChoice('How far apart are the planes {m:x+2y+2z=3} and {m:3x+6y+6z=9}?', /^0, because they are the same plane$/);
  assert.ok(isMultiple([1, 2, 2], [3, 6, 6]) && 3 * 3 === 9, 'dividing the second plane by 3 gives the first');
  assert.equal(optionsOf(same).length, 3);
});

test('exam style: every part worked out again', () => {
  // question 1: the line (1, 1, 0) + t (2, -1, 2), A(1, 1, 0), P(7, 1, 3)
  const line = lineOf([1, 1, 0], [2, -1, 2]);
  const [A, P] = [[1, 1, 0], [7, 1, 3]];
  check('<b>(a)</b> [1 mark] Find {m:vec(AP)}', minus(P, A), [[/A minus P/, minus(A, P)]]);
  const product = crossProduct(minus(P, A), line.direction);
  assert.deepEqual(product, [3, -6, -6]);
  check('<b>(c)</b> [2 marks] Find the shortest distance from {m:P}', distanceToLine(line, P), [[/forgot to divide by/, lengthOf(product)], [/multiplied by/, lengthOf(product) * lengthOf(line.direction)]]);
  const { foot, t } = footOnLine(line, P);
  assert.equal(t, 2);
  check('<b>(d)</b> [2 marks] Find the foot {m:F} of the perpendicular from {m:P} to {m:l}', foot, [[/forgot to add/, scaled(t, line.direction)]]);
  check('<b>(e)</b> [1 mark] Find the reflection of {m:P} in {m:l}', reflectionInLine(line, P), [[/gave the foot/, foot]]);
  // question 2: the plane through A, B, C and the point D
  const [B, C, D, E] = [[1, -1, 1], [2, -1, 0], [3, 1, 0], [3, 0, 4]];
  const plane = planeThrough([2, -1, 2], B);
  assert.ok(isOnPlane(plane, B) && isOnPlane(plane, C) && isOnPlane(plane, D) && plane.k === 5);
  assert.ok(isMultiple(crossProduct(minus(C, B), minus(D, B)), plane.normal), 'the page\'s normal is a multiple of AB x AC');
  const slips = planeSlips(plane, E);
  check('<b>(b)</b> [2 marks] Find the shortest distance from {m:Q}', distanceToPlane(plane, E), [slips.noDivision, [/forgot to take away/, dotProduct(plane.normal, E) / 3]]);
  const footE = footOnPlane(plane, E).foot;
  check('<b>(c)</b> [2 marks] Find the foot {m:F} of the perpendicular from {m:Q}', footE, [[/added n to q/, plus(E, plane.normal)]]);
  check('<b>(d)</b> [1 mark] Find the reflection of {m:Q}', reflectionInPlane(plane, E), [[/gave the foot/, footE]]);
  // question 3: two skew lines
  const first = lineOf([0, 2, 1], [0, -2, 1]);
  const second = lineOf([1, 3, 4], [1, -2, 0]);
  const n = crossProduct(first.direction, second.direction);
  check('<b>(a)</b> [2 marks] Find {m:n=d_1*d_2}', n, [otherWayRound(first.direction, second.direction), [/lost the sign of the middle entry/, flipMiddle(n)]]);
  const top = dotProduct(minus(second.point, first.point), n);
  check('<b>(b)</b> [2 marks] Find the shortest distance between {m:l_1} and {m:l_2}', distanceBetweenSkewLines(first, second), [[/forgot to divide by/, Math.abs(top)], [/divided by n"\."n=9/, Math.abs(top) / dotProduct(n, n)]]);
  const [pointA, pointB] = [pointAt(first, 1), pointAt(second, 1)];
  assert.deepEqual([pointA, minus(pointB, pointA)], [[0, 0, 2], [2, 1, 2]]);
  assert.ok(isNormalTo(minus(pointB, pointA), first.direction, second.direction) && near(lengthOf(minus(pointB, pointA)), distanceBetweenSkewLines(first, second)));
  // question 4: the line (0, 1, 3) + t (1, 2, 0) and the plane 2x - y + 2z = k
  const lineFour = lineOf([0, 1, 3], [1, 2, 0]);
  assert.equal(dotProduct(lineFour.direction, [2, -1, 2]), 0);
  const level = dotProduct([2, -1, 2], lineFour.point);
  assert.equal(level, 5);
  check('<b>(b)</b> [2 marks] Given that {m:h=17}', distanceToPlane({ normal: [2, -1, 2], k: 17 }, lineFour.point), [[/forgot to divide by/, 12], [/forgot to take away/, level / 3]]);
  equalNumber(distanceToPlane({ normal: [2, -1, 2], k: 11 }, lineFour.point), 2);
  equalNumber(distanceToPlane({ normal: [2, -1, 2], k: -1 }, lineFour.point), 2);
  check('<b>(c)</b> [2 marks] The line {m:l} is 2 units from {m:alpha}', 11, [[/other side/, -1], [/forgot to multiply 2 by/, level + 2]]);
  check('<b>(d)</b> [1 mark] Write down the other value of {m:h}', -1, [[/sign slip/, 1], [/forgot to multiply 2 by/, level - 2]]);
});

test('the written exam parts: each is shown true when worked out again', () => {
  // (b) AP x d = (3, -6, -6)
  assert.deepEqual(crossProduct([6, 0, 3], [2, -1, 2]), [3, -6, -6]);
  assert.deepEqual([0 * 2 - 3 * -1, 3 * 2 - 6 * 2, 6 * -1 - 0 * 2], [3, -6, -6]);
  // question 2 (a): the plane through A, B and C is 2x - y + 2z = 5
  const [A, B, C] = [[1, -1, 1], [2, -1, 0], [3, 1, 0]];
  assert.deepEqual(crossProduct(minus(B, A), minus(C, A)), [2, -1, 2]);
  assert.ok(isOnPlane({ normal: [2, -1, 2], k: 5 }, A) && isOnPlane({ normal: [2, -1, 2], k: 5 }, B) && isOnPlane({ normal: [2, -1, 2], k: 5 }, C));
  // question 3 (c): A(0, 0, 2) is on l1 at s = 1 and B(2, 1, 4)... AB is at right angles to both, and |AB| = 3
  assert.deepEqual(plus([0, 2, 1], scaled(1, [0, -2, 1])), [0, 0, 2]);
  assert.deepEqual(plus([1, 3, 4], scaled(1, [1, -2, 0])), [2, 1, 4]);
  assert.equal(lengthOf([2, 1, 2]), 3);
  // question 4 (a): d . n = 0 for the line and the plane
  assert.equal(1 * 2 + 2 * -1 + 0 * 2, 0);
  for (const question of written) covered.add(question);
});

test('every typed question on the page was checked above', () => {
  const unvisited = typed.filter((question) => !covered.has(question)).map(nameOf);
  assert.deepEqual(unvisited, []);
});

// ---------------------------------------------------------------- the multiple-choice questions
test('spot the mistake: each slip is the one the right option names', () => {
  // Ana: P(4, 0, 5), line (1, 0, 2) + t (1, 2, 2): the foot is at t = 1, F(2, 2, 4), and the distance is 3, not |AP| = 3 sqrt 2
  const line = lineOf([1, 0, 2], [1, 2, 2]);
  const P = [4, 0, 5];
  assert.ok(near(lengthOf(minus(P, line.point)), 3 * Math.sqrt(2)));
  assert.deepEqual(footOnLine(line, P).foot, [2, 2, 4]);
  equalNumber(distanceToLine(line, P), 3);
  checkChoice('<b>Ana says:</b>', /is the distance to the point \{m:A\}, not the shortest distance\. The foot \{m:F\(2, 2, 4\)\} is nearer, and the distance is 3$/);
  // Ben: 2 * 3 + 2 + 2 * 3 - 5 = 9, so the distance is 9 / 3 = 3
  const plane = { normal: [2, 1, 2], k: 5 };
  assert.equal(dotProduct(plane.normal, [3, 2, 3]) - plane.k, 9);
  equalNumber(distanceToPlane(plane, [3, 2, 3]), 3);
  checkChoice('<b>Ben says:</b>', /^He did not divide by \{m:abs\(n\)=3\}\. The distance is \{m:frac\(9, 3\)=3\}$/);
  // Chloe: 2x + 4y + 4z = 18 is x + 2y + 2z = 9
  equalNumber(distanceBetweenParallelPlanes({ normal: [1, 2, 2], k: 3 }, { normal: [1, 2, 2], k: 9 }), 2);
  checkChoice('<b>Chloe says:</b>', /^The second plane must be divided by 2 first, to give \{m:x\+2y\+2z=9\}\. The distance is \{m:frac\(abs\(9-3\), 3\)=2\}$/);
  // Dev: -6 / 3 = -2 is not a distance
  checkChoice('<b>Dev says:</b>', /^A distance cannot be negative\. He should take the modulus: \{m:frac\(abs\(-6\), 3\)=2\}$/);
  const claims = QUESTIONS.filter((question) => /<b>(Ana|Ben|Chloe|Dev) says:<\/b>/.test(question.text));
  assert.equal(claims.length, 4);
  for (const claim of claims) assert.equal(optionsOf(claim).length, 3);
});

test('every multiple-choice question was checked, with its options and reasons in place', () => {
  const unvisited = choices.filter((question) => !covered.has(question)).map(nameOf);
  assert.deepEqual(unvisited, []);
  assert.ok(choices.length >= 12, `${choices.length} multiple-choice questions`);
});

// ---------------------------------------------------------------- the working written anywhere on the page
test('every sum, product, length, scalar product, vector product and column written anywhere on the page is true when worked out again', () => {
  let checked = 0;
  let vectorChains = 0;
  let dotChains = 0;
  let crossChains = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const text = decode(found[1]);
    if (!text.includes('=') || /!=|<=|>=/.test(text)) continue;
    const parts = text.split('=');
    if (parts.some((part) => part.trim() === '')) continue;
    const values = [];
    for (const part of parts) {
      try { values.push(evaluate(part)); } catch (error) { if (!(error instanceof Unreadable)) throw error; }
    }
    if (values.length < 2) continue;
    checked += 1;
    if (values.some(Array.isArray)) vectorChains += 1;
    if (text.includes('"."')) dotChains += 1;
    if (/col\([^()]*\)\s*\*\s*col\(/.test(text)) crossChains += 1;
    const roundedTo = /\d\.\d(?!\d)/.test(text) ? 0.051 : 0.0051 * (/\.\d\d/.test(text) ? 1 : 0);
    if (!values.every((value) => sameValue(value, values[0], roundedTo))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= MIN_CHAINS.checked, `only ${checked} equations were checked`);
  assert.ok(vectorChains >= MIN_CHAINS.vector, `only ${vectorChains} of them were columns`);
  assert.ok(dotChains >= MIN_CHAINS.dot, `only ${dotChains} of them were scalar products`);
  assert.ok(crossChains >= MIN_CHAINS.cross, `only ${crossChains} of them were vector products of two columns`);
});
const MIN_CHAINS = { checked: 150, vector: 30, dot: 20, cross: 5 };

test('every "which is about" value agrees with the working in front of it', () => {
  let about = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}, which is about \{m:([^{}]*)\}/g)) {
    const working = decode(found[1]).split('=').map((part) => { try { return evaluate(part); } catch { return undefined; } }).filter((value) => typeof value === 'number').pop();
    const stated = evaluate(decode(found[2]));
    const decimals = (/\.(\d+)/.exec(decode(found[2]))?.[1] ?? '').length;
    about += 1;
    if (working === undefined || Math.abs(working - stated) > 0.5 * 10 ** -decimals + 1e-9) wrong.push(`${found[1]} is about ${found[2]} (worked out ${working})`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(about >= 1, `only ${about} approximate values`);
});

test('every point written next to "Check" satisfies the plane or line it is said to be on', () => {
  let verified = 0;
  for (const found of SOURCE.matchAll(/Check \{m:[A-Z]\}: \{m:([^{}]*)\}/g)) {
    const values = decode(found[1]).split('=').map((part) => { try { return evaluate(part); } catch { return undefined; } }).filter((value) => typeof value === 'number');
    assert.ok(values.every((value) => near(value, values[0])), found[0]);
    verified += 1;
  }
  assert.ok(verified >= 1, `only ${verified} checks at a named point`);
});

test('the worked examples: distances, feet and reflections are right', () => {
  // 1: P(4, 0, 5), P(3, 2, 2), P(3, 1, 1) and the faded P(5, 5, 5)
  equalNumber(distanceToLine(lineOf([1, 0, 2], [1, 2, 2]), [4, 0, 5]), 3);
  assert.ok(near(distanceToLine(lineOf([0, 1, 1], [2, 1, 2]), [3, 2, 2]), Math.sqrt(2)));
  assert.ok(near(distanceToLine(throughPoints([1, 2, 3], [2, 4, 5]), [3, 1, 1]), Math.sqrt(65) / 3));
  equalNumber(distanceToLine(lineOf([0, 3, 1], [2, 2, 1]), [5, 5, 5]), lengthOf(minus([5, 5, 5], footOnLine(lineOf([0, 3, 1], [2, 2, 1]), [5, 5, 5]).foot)));
  assert.equal(footOnLine(lineOf([0, 3, 1], [2, 2, 1]), [5, 5, 5]).t, 2);
  // 2: planes
  equalNumber(distanceToPlane({ normal: [2, 1, 2], k: 5 }, [3, 2, 3]), 3);
  equalNumber(distanceToPlane({ normal: [1, -2, 2], k: 7 }, [1, 2, -1]), 4);
  equalNumber(distanceToPlane({ normal: [2, -1, 2], k: 1 }, [2, 1, 2]), 2);
  equalNumber(distanceToPlane({ normal: [2, -2, 1], k: 6 }, [4, -1, 5]), 3);
  // 3: parallel
  equalNumber(distanceBetweenParallelPlanes({ normal: [2, -1, 2], k: 3 }, { normal: [2, -1, 2], k: 9 }), 2);
  equalNumber(distanceToPlane({ normal: [1, 2, 2], k: 1 }, [3, 1, 1]), 2);
  equalNumber(distanceBetweenParallelPlanes({ normal: [3, 0, 4], k: 1 }, { normal: [3, 0, 4], k: 11 }), 2);
  // 4: skew
  equalNumber(distanceBetweenSkewLines(lineOf([1, 0, 2], [0, -1, 1]), lineOf([0, 2, 5], [2, -1, 0])), 3);
  assert.ok(near(distanceBetweenSkewLines(lineOf([0, 0, 0], [1, -1, 0]), lineOf([2, 3, 1], [1, 0, 2])), 3));
  // 5: reflections
  assert.ok(sameVector(reflectionInPlane({ normal: [1, 2, 2], k: 3 }, [2, 3, 2]), [0, -1, -2]));
  assert.ok(sameVector(reflectionInPlane({ normal: [1, -2, 2], k: 0 }, [2, -1, 7]), [-2, 7, -1]));
  assert.equal(footOnPlane({ normal: [1, -2, 2], k: 0 }, [2, -1, 7]).s, 2, 'this example has s = 2');
  equalNumber(distanceToPlane({ normal: [1, -2, 2], k: 0 }, [-2, 7, -1]), 6);
  // 6: the plane through (2, 0, 0), (0, 1, 0), (0, 0, 2), and the intercept plane of the faded example
  assert.deepEqual(crossProduct(minus([0, 1, 0], [2, 0, 0]), minus([0, 0, 2], [2, 0, 0])), [2, 4, 2]);
  const together = planeThrough([1, 2, 1], [2, 0, 0]);
  assert.equal(together.k, 2);
  assert.ok(isOnPlane(together, [0, 1, 0]) && isOnPlane(together, [0, 0, 2]));
  assert.ok(near(distanceToPlane(together, [3, 2, 2]), 7 / Math.sqrt(6)) && Number((7 / Math.sqrt(6)).toFixed(2)) === 2.86);
  const intercepts = planeThrough([2, 1, 2], [1, 0, 0]);
  assert.ok(isOnPlane(intercepts, [0, 2, 0]) && isOnPlane(intercepts, [0, 0, 1]));
  equalNumber(distanceToPlane(intercepts, [2, 2, 1]), 2);
  // 3 again: the meeting lines of the third worked example have distance 0
  assert.ok(near(distanceBetweenSkewLines(lineOf([0, 0, 1], [1, 1, 0]), lineOf([1, 0, 0], [0, 1, 1])), 0));
});

test('every blank in a "Now you finish it" example is right', () => {
  const blocks = SOURCE.split(/(?=<div class="worked faded")/).filter((block) => block.startsWith('<div class="worked faded"')).map((block) => block.split('</details>')[0]);
  assert.equal(blocks.length, 6);
  const answers = blocks.map((block) => [...block.matchAll(/data-answers="([^"]*)"/g)].map((found) => Number(found[1])));
  // 1: P(5, 5, 5), the line (0, 3, 1) + t (2, 2, 1): (p - a) . d = 18, d . d = 9, t = 2, then the distance 3
  const lineOne = lineOf([0, 3, 1], [2, 2, 1]);
  closeTo(answers[0], [dotProduct(minus([5, 5, 5], lineOne.point), lineOne.direction), dotProduct(lineOne.direction, lineOne.direction), footOnLine(lineOne, [5, 5, 5]).t, distanceToLine(lineOne, [5, 5, 5])]);
  // 2: P(4, -1, 5), the plane 2x - 2y + z = 6: n . p = 15, then 15 - 6 = 9, |n| = 3 and the distance 3
  const planeTwo = { normal: [2, -2, 1], k: 6 };
  closeTo(answers[1], [dotProduct(planeTwo.normal, [4, -1, 5]), dotProduct(planeTwo.normal, [4, -1, 5]) - 6, lengthOf(planeTwo.normal), distanceToPlane(planeTwo, [4, -1, 5])]);
  // 3: the planes 3x + 4z = 1 and 6x + 8z = 22 (11 once halved); the gap is 10, |n| = 5, the distance 2
  closeTo(answers[2], [22 / 2, 11 - 1, 5, distanceBetweenParallelPlanes({ normal: [3, 0, 4], k: 1 }, { normal: [3, 0, 4], k: 11 })]);
  // 4: l1 = s(1, -1, 0) and l2 = (2, 3, 1) + t(1, 0, 2): n = (-2, -2, 1), (b - a) . n = -9 and the distance 3
  const n = crossProduct([1, -1, 0], [1, 0, 2]);
  closeTo(answers[3].slice(0, 3), n);
  closeTo(answers[3].slice(3), [dotProduct([2, 3, 1], n), distanceBetweenSkewLines(lineOf([0, 0, 0], [1, -1, 0]), lineOf([2, 3, 1], [1, 0, 2]))]);
  // 5: the reflection of P(5, 5, 5) in the line of the first example, whose foot is F(4, 7, 3): the answer is (3, 9, 1)
  closeTo(answers[4], reflectionInLine(lineOne, [5, 5, 5]));
  assert.deepEqual(footOnLine(lineOne, [5, 5, 5]).foot, [4, 7, 3]);
  // 6: A(1, 0, 0), B(0, 2, 0), C(0, 0, 1): the plane 2x + y + 2z = 2, P(2, 2, 1): 8 - 2 = 6, |n| = 3 and the distance 2
  const intercepts = planeThrough([2, 1, 2], [1, 0, 0]);
  closeTo(answers[5], [intercepts.k, dotProduct(intercepts.normal, [2, 2, 1]), dotProduct(intercepts.normal, [2, 2, 1]) - intercepts.k, distanceToPlane(intercepts, [2, 2, 1])]);
});

// ---------------------------------------------------------------- the figures
function arrowsOf(svg) {
  return [...svg.matchAll(/<g class="vec" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)">/g)]
    .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), vec: found[3].split(',').map(Number) }));
}
const edgesOf = (svg) => [...svg.matchAll(/<(line) class="(line|guide)" data-edge="([^"]*)" data-from="([^"]*)" data-to="([^"]*)"/g)]
  .map((found) => ({ name: found[3], hidden: found[2] === 'guide', from: found[4].split(',').map(Number), to: found[5].split(',').map(Number) }));
const marksOf = (svg) => [...svg.matchAll(/<circle class="pt" data-name="([^"]*)"/g)].map((found) => found[1]);
const guidesOf = (svg) => [...svg.matchAll(/<line class="guide" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)"/g)]
  .map((found) => { const from = found[2].split(',').map(Number); return { name: found[1], hidden: true, from, to: plus(from, found[3].split(',').map(Number)) }; });
const shortestOf = (svg) => guidesOf(svg).find((found) => found.name === 'shortest');

test('the figures are drawn from the lines, planes and points they stand for', () => {
  const draw = (id) => FIGURES[id]();
  // a point and a line: the dashed segment runs from P to the foot, and is at right angles to the line
  const { line, P, foot } = SHAPES.pointLine;
  const lineSvg = draw('vector-distances-point-line');
  const segment = shortestOf(lineSvg);
  assert.ok(segment.hidden && sameVector(segment.from, P) && sameVector(segment.to, foot), 'the dashed segment joins P and F');
  assert.ok(sameVector(footOnLine(lineOf(line.point, line.direction), P).foot, foot), 'F is the foot of the perpendicular from P');
  assert.ok(isNormalTo(minus(foot, P), line.direction));
  assert.deepEqual(P, [4, 0, 5]);
  assert.deepEqual(marksOf(lineSvg).sort(), ['F', 'P']);
  const arrow = arrowsOf(lineSvg).find((found) => found.name === 'l');
  assert.ok(isMultiple(arrow.vec, line.direction) && isZeroVector(crossProduct(minus(arrow.from, line.point), line.direction)), 'the arrow lies along the line');
  equalNumber(distanceBetweenPoints(P, foot), 3);
  // a point and a plane: the patch is part of the plane, and the dashed segment is along the normal
  const { plane, P: planeP, foot: planeFoot } = SHAPES.pointPlane;
  const planeSvg = draw('vector-distances-point-plane');
  const planeSegment = shortestOf(planeSvg);
  assert.ok(planeSegment.hidden && sameVector(planeSegment.from, planeP) && sameVector(planeSegment.to, planeFoot));
  const equation = { normal: plane.normal, k: plane.k };
  assert.equal(equation.k, 5);
  assert.ok(isOnPlane(equation, planeFoot) && isOnPlane(equation, plane.point));
  assert.ok(sameVector(footOnPlane(equation, planeP).foot, planeFoot));
  assert.ok(isMultiple(minus(planeFoot, planeP), plane.normal));
  equalNumber(distanceBetweenPoints(planeP, planeFoot), 3);
  for (const patchEdge of edgesOf(planeSvg).filter((found) => found.name.startsWith('plane-'))) assert.ok(isOnPlane(equation, patchEdge.from) && isOnPlane(equation, patchEdge.to), 'every corner of the patch is on the plane');
  assert.equal(edgesOf(planeSvg).filter((found) => found.name.startsWith('plane-')).length, 4);
  // the question figure: the plane 2x + y + 2z = 19 and the line, which is parallel to it; P is the point of the line the page names
  const { plane: farPlane, line: farLine, P: farP } = SHAPES.alongside;
  const questionSvg = draw('vector-distances-alongside');
  const farEquation = { normal: farPlane.normal, k: farPlane.k };
  assert.equal(farEquation.k, 19);
  for (const patchEdge of edgesOf(questionSvg).filter((found) => found.name.startsWith('plane-'))) assert.ok(isOnPlane(farEquation, patchEdge.from) && isOnPlane(farEquation, patchEdge.to));
  assert.equal(dotProduct(farLine.direction, farPlane.normal), 0, 'the line is parallel to the plane');
  assert.deepEqual([farLine.point, farLine.direction, farP], [[1, 1, 2], [1, 0, -1], [1, 1, 2]]);
  equalNumber(distanceToPlane(farEquation, farP), 4);
  assert.deepEqual(marksOf(questionSvg), ['P']);
  assert.equal(guidesOf(questionSvg).length, 0, 'the question figure draws no shortest segment');
  // skew lines: A on l1 at s = 1, B on l2 at t = 1, and AB at right angles to both lines
  const { first, second, A, B } = SHAPES.skew;
  const skewSvg = draw('vector-distances-skew');
  assert.deepEqual([pointAt(lineOf(first.point, first.direction), 1), pointAt(lineOf(second.point, second.direction), 1)], [A, B]);
  assert.ok(isNormalTo(minus(B, A), first.direction, second.direction));
  const found = pointsOfTwoLinesClosest(lineOf(first.point, first.direction), lineOf(second.point, second.direction));
  assert.ok(sameVector(found.A, A) && sameVector(found.B, B), 'A and B are the closest points of the two lines');
  equalNumber(distanceBetweenPoints(A, B), 3);
  const skewSegment = shortestOf(skewSvg);
  assert.ok(skewSegment.hidden && sameVector(skewSegment.from, A) && sameVector(skewSegment.to, B));
  assert.deepEqual(marksOf(skewSvg).sort(), ['A', 'B']);
  assert.deepEqual(arrowsOf(skewSvg).map((found2) => found2.name).sort(), ['l1', 'l2']);
});

test('every figure has a title and a description, an id from the topic, and the question figure does not give the answer', () => {
  const ids = Object.keys(FIGURES);
  assert.equal(ids.length, 8);
  for (const id of ids) {
    assert.ok(id.startsWith('vector-distances-'), id);
    const svg = FIGURES[id]();
    assert.match(svg, /role="img"/);
    assert.match(svg, new RegExp(`aria-labelledby="${id}-t ${id}-d"`));
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)[1];
    const description = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)[1];
    assert.ok(title.length > 10 && description.length > 80, id);
    assert.doesNotMatch(svg, /<script|href="http|xlink:href/);
  }
  const svg = FIGURES['vector-distances-alongside']();
  const words = `${/<title[^>]*>([^<]*)</.exec(svg)[1]} ${/<desc[^>]*>([^<]*)</.exec(svg)[1]}`;
  assert.doesNotMatch(words, /\b4\b|\bunits\b|distance is/i, 'the question figure gives away its answer');
  // every figure the page uses exists, and every figure is used
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]).sort();
  assert.deepEqual(used, [...ids].sort());
  const question = find('is parallel to the plane {m:2x+y+2z=19}');
  assert.match(question.block, /\{fig:vector-distances-alongside\}/);
});

test('the page prints the lines, planes and points the figures draw', () => {
  const text = decode(SOURCE);
  assert.ok(text.includes('{m:r=col(1, 0, 2)+lambda col(1, 2, 2)}') && text.includes('{m:P(4, 0, 5)}') && text.includes('{m:F(2, 2, 4)}'), 'the point and line figure');
  assert.ok(text.includes('{m:2x+y+2z=5}') && text.includes('{m:P(3, 2, 3)}') && text.includes('{m:F(1, 1, 1)}'), 'the point and plane figure');
  assert.ok(text.includes('{m:r=col(1, 1, 2)+lambda col(1, 0, -1)}') && text.includes('{m:2x+y+2z=19}'), 'the question figure');
  assert.ok(text.includes('{m:r=col(1, 0, 2)+lambda col(0, -1, 1)}') && text.includes('{m:r=col(0, 2, 5)+mu col(2, -1, 0)}') && text.includes('{m:A(1, -1, 3)}') && text.includes('{m:B(2, 1, 5)}'), 'the skew lines figure');
});

// ---------------------------------------------------------------- the checker, the keys and the structure
test('every accepted answer is accepted by the checker, in the mode the question names, and no wrong answer with a message is also right', () => {
  assert.ok(typed.length >= 40, `the page has ${typed.length} typed questions`);
  const rejected = [];
  const clashes = [];
  for (const question of typed) {
    for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
    for (const wrong of question.wrongs) {
      for (const alternative of wrong.value.split(';')) if (matches(alternative, question.keys, question.mode)) clashes.push(`[${question.mode}] "${alternative}" is also right for ${question.keys.join(' ; ')}`);
    }
  }
  assert.deepEqual(rejected, []);
  assert.deepEqual(clashes, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))].sort(), ['matrix', 'value']);
  const fraction = typed.find((question) => question.keys[0] === '4/3');
  assert.ok(matches('4/3', fraction.keys, 'value') && !matches('3/4', fraction.keys, 'value') && !matches('4', fraction.keys, 'value'));
  const decimal = typed.find((question) => question.keys[0] === '3.54');
  assert.ok(matches('3.54', decimal.keys, 'value') && !matches('3.74', decimal.keys, 'value'));
});

test('the matrix keys are readable, the right size, within the box limit, and are columns of three', () => {
  for (const question of gridQuestions) {
    for (const key of question.keys) {
      const read = readMatrix(key);
      assert.ok(read.ok, `${key} is readable`);
      assert.equal(read.rows.length, question.rows, `${key}: rows`);
      assert.ok(read.rows.every((row) => row.length === question.cols), `${key}: columns`);
      assert.ok(read.rows.every((row) => row.every((entry) => entry.length <= MAX_ENTRY_LENGTH)), `${key}: an entry is longer than a grid box holds`);
    }
    for (const wrong of question.wrongs) assert.ok(readMatrix(wrong.value).ok, `${wrong.value} is readable as a matrix`);
    assert.equal(question.cols, 1, 'a column vector');
    assert.equal(question.rows, 3);
  }
  assert.ok(gridQuestions.length >= 12, `${gridQuestions.length} matrix questions`);
});

test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const rightOptions = question.block.match(/<li data-correct>/g) ?? [];
      const reasons = question.block.match(/<li data-why="[^"]+">/g) ?? [];
      if (rightOptions.length !== 1) problems.push(`${name}: ${rightOptions.length} right options`);
      if (reasons.length < 2) problems.push(`${name}: fewer than two reasons`);
      if (reasons.length !== question.options.length - 1) problems.push(`${name}: a reason for every other option`);
      for (const option of question.options) if (/\{m:/.test(option.why)) problems.push(`${name}: maths shorthand in an attribute`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every typed question has at least one named wrong answer, each with a different value', () => {
  for (const question of typed) {
    assert.ok(question.wrongs.length >= 1, nameOf(question));
    const values = question.wrongs.map((wrong) => wrong.value);
    assert.equal(new Set(values).size, values.length, nameOf(question));
  }
});

test('the real slips are all on the page: no division, no k, the sign, the foot, the reflection', () => {
  const everything = spoken(SOURCE);
  for (const slip of [/forgot to divide by/, /forgot to take away/, /distance cannot be negative/, /forgot the square root/, /other way round/, /lost the sign of the middle entry/, /moved the wrong way/, /found the foot|gave the foot/, /did not divide the second plane by 2/, /other side/]) {
    assert.match(everything, slip);
  }
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from a distance back to a position', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 12, `${choices.length} multiple-choice questions`);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 4);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.ok(written.length >= 4, 'written answers with a mark scheme');
});

test('every numbered lesson has a Key idea, three worked examples and a "Now you finish it" example, and they run 1 to 6', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.equal((chunk.match(/class="worked"/g) ?? []).length, 3, `${heading}: three worked examples`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  const order = [...SOURCE.matchAll(/<h2>(\d+\. [^<]*|Check your knowledge: [^<]*)<\/h2>/g)].map((found) => found[1]);
  order.forEach((heading, i) => { if (/^\d/.test(heading)) assert.match(order[i + 1], /^Check your knowledge: /, `${heading} is followed by its check set`); });
});

test('every exam part has a mark scheme with one line for each mark, and the marks in its text agree', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 200)));
  assert.equal(parts.length, 16, 'sixteen exam parts');
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.equal(totalMarks, 29);
  assert.equal(parts.filter((part) => part.type === 'show').length, 4, 'four written parts');
  assert.equal((examSection.match(/<p><b>Question \d\.<\/b>/g) ?? []).length, 4, 'four exam questions');
  const text = plain(examSection);
  assert.match(text, /skew|l_1/);
  assert.match(text, /plane/);
  assert.match(text, /reflection/);
});

test('the page names the calculator advice, the boards and the where-use words, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b>/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /<p class="where-use"><b>Where you will use this:<\/b> in mechanics/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'plain ASCII');
  assert.doesNotMatch(SOURCE, /\{know-more/);
});

test('the "Which exam boards need this?" claims are exactly what the syllabus table supports', () => {
  const syllabus = readFileSync(join(ROOT, 'docs', 'further-pure-syllabus.md'), 'utf8');
  const row = syllabus.split('\n').find((line) => line.startsWith('| `vector-distances`'));
  assert.ok(row, 'the syllabus has a row for this topic');
  assert.match(row, /AS for AQA \(point to line and between lines\) and Edexcel/);
  assert.match(row, /Given: point.plane and skew-line distances \[OCR, MEI\]; point.plane is in Edx's spec guidance/);
  assert.match(row, /booklet unchecked/);
  assert.match(row, /AQA F6/);
  assert.match(row, /Edx 6\.5/);
  assert.match(row, /OCR 4\.04h.j/);
  assert.match(row, /MEI Pv13, Pv16, Pv17/);
  const claim = plain(/<b>Which exam boards need this\?<\/b>([\s\S]*?)<\/p>/.exec(SOURCE)[1]);
  assert.match(claim, /listed by all four boards, AQA, Edexcel, OCR and MEI/);
  assert.match(claim, /AQA puts the distance from a point to a line, and the distance between lines, in its AS course/);
  assert.match(claim, /Edexcel's AS course includes this topic too/);
  assert.match(claim, /OCR and MEI print the distance from a point to a plane and the distance between skew lines in their formula booklets/);
  assert.match(claim, /this course has not checked Edexcel's booklet/);
  assert.match(claim, /do not list the distance between parallel planes, the foot of a perpendicular or the reflection of a point in a line or a plane as separate requests/);
  // the claim must not name a board's formula booklet beyond what the syllabus row records
  assert.doesNotMatch(claim, /AQA[^.]*formula booklet|compulsory for/);
});

test('a "How to type a matrix answer" list comes before the first matrix question', () => {
  const box = /<div class="key" id="how-to-type-matrix">([\s\S]*?)<\/div>/.exec(SOURCE);
  assert.ok(box, 'the box is there');
  assert.ok(SOURCE.indexOf('id="how-to-type-matrix"') < SOURCE.indexOf('data-mode="matrix"'));
  const bullets = box[1].match(/<li>/g) ?? [];
  assert.ok(bullets.length >= 4 && bullets.length <= 8, `${bullets.length} bullets`);
  for (const rule of ['Tab', 'arrow', 'Enter', '-3', '1/2', 'column']) assert.ok(box[1].includes(rule), rule);
});

test('a parameter is never written straight against a column, which would be read as a run of letters', () => {
  assert.doesNotMatch(SOURCE, /(?<![A-Za-z])(?:lambda|mu|t|s)col\(/);
});

test('the page covers what the syllabus lists for this topic and leaves the later topics alone', () => {
  const text = plain(SOURCE).toLowerCase();
  for (const word of ['distance from a point to a line', 'distance from a point to a plane', 'parallel lines', 'parallel planes', 'skew lines', 'foot of the perpendicular', 'reflection', 'shortest distance', 'normal', 'vector product']) {
    assert.ok(text.includes(word), word);
  }
  assert.doesNotMatch(SOURCE, /\u00d7/);
});

test('the reflection figure draws P, its foot and its image in the plane, with the two lengths equal', () => {
  const svg = FIGURES['vector-distances-reflection']();
  const { P, foot } = SHAPES.pointPlane;
  const segments = Object.fromEntries(guidesOf(svg).map((found) => [found.name, found]));
  assert.deepEqual([segments['to-foot'].from, segments['to-foot'].to], [P, foot]);
  assert.deepEqual([segments.beyond.from, segments.beyond.to], [foot, [-1, 0, -1]], 'the image the worked example finds');
  assert.ok(SOURCE.includes("The reflection is {m:P'(-1, 0, -1)}"));
  const corners = /data-face="plane" data-corners="([^"]*)"/.exec(svg)[1].split(' ').map((corner) => corner.split(',').map(Number));
  for (const [x, y, z] of corners) assert.ok(Math.abs(2 * x + y + 2 * z - 5) < 1e-6, 'the strip is on the plane');
  assert.deepEqual(segments['to-foot'].to.map((entry, axis) => entry - P[axis]), [-2, -1, -2], 'along the normal (2, 1, 2)');
  assert.equal((svg.match(/data-equal="/g) ?? []).length, 2);
});

test('the parallelogram on AP and d has PF as its height', () => {
  const { line, P, foot } = SHAPES.pointLine;
  const A = line.point;
  const svg = FIGURES['vector-distances-parallelogram']();
  const arrows = Object.fromEntries(arrowsOf(svg).map((arrow) => [arrow.name, arrow]));
  assert.deepEqual([arrows.d.from, arrows.d.vec, arrows.AP.from, arrows.AP.vec], [A, line.direction, A, minus(P, A)]);
  const corners = /data-face="parallelogram" data-corners="([^"]*)"/.exec(svg)[1].split(' ').map((corner) => corner.split(',').map(Number));
  assert.deepEqual(corners, [A, plus(A, line.direction), plus(P, line.direction), P]);
  const height = guidesOf(svg).find((found) => found.name === 'height');
  assert.deepEqual([height.from, height.to], [P, foot]);
  assert.ok(isNormalTo(minus(foot, P), line.direction), 'the height is at a right angle to the base');
  equalNumber(distanceBetweenPoints(P, foot) * Math.hypot(...line.direction), Math.hypot(...crossProduct(minus(P, A), line.direction)));
  assert.match(svg, /data-square="F"/);
  assert.deepEqual(marksOf(svg).sort(), ['A', 'F', 'P']);
});

test('the two parallel planes are drawn from their equations, with the distance along the normal they share', () => {
  assert.ok(SOURCE.includes('the planes {m:2x-y+2z=3} and {m:4x-2y+4z=18}'));
  const svg = FIGURES['vector-distances-parallel-planes']();
  const planes = { first: { normal: [2, -1, 2], k: 3 }, second: { normal: [2, -1, 2], k: 9 } };
  for (const [name, equation] of Object.entries(planes)) {
    const edges = edgesOf(svg).filter((found) => found.name.startsWith(`${name}-`));
    assert.equal(edges.length, 4, name);
    for (const { from } of edges) assert.ok(isOnPlane(equation, from), `${name}: a corner is on the plane`);
  }
  const { from: A, to: B } = shortestOf(svg);
  assert.ok(isOnPlane(planes.first, A) && isOnPlane(planes.second, B) && isMultiple(minus(B, A), [2, -1, 2]), 'from one plane to the other along the normal');
  assert.deepEqual(A, [1, 3, 2]);
  equalNumber(distanceBetweenPoints(A, B), 2); // the answer of the worked example
  const normalArrow = arrowsOf(svg).find((found) => found.name === 'n');
  assert.ok(sameVector(normalArrow.from, B) && isMultiple(normalArrow.vec, [2, -1, 2]));
});

test('the second picture of the skew lines shows b - a as longer than its part along n, which is as long as AB', () => {
  const svg = FIGURES['vector-distances-skew-component']();
  const segments = Object.fromEntries([...svg.matchAll(/data-segment="([^"]*)" data-from="([^"]*)" data-to="([^"]*)"/g)].map((found) => [found[1], { from: found[2].split(',').map(Number), to: found[3].split(',').map(Number) }]));
  assert.deepEqual(Object.keys(segments), ['l1', 'l2', 'shortest', 'across', 'n', 'b-a']);
  const { first, second, A, B } = SHAPES.skew;
  const run = (name) => minus(segments[name].to, segments[name].from);
  assert.ok(sameVector(segments['b-a'].from, first.point) && sameVector(segments['b-a'].to, second.point) && sameVector(run('b-a'), [-1, 2, 3]));
  assert.ok(sameVector(run('n'), [1, 2, 2]) && isNormalTo(run('n'), first.direction, second.direction) && sameVector(segments.n.from, first.point));
  assert.ok(sameVector(segments.across.from, segments.n.to) && sameVector(segments.across.to, second.point) && isNormalTo(run('across'), run('n')), 'a right angle at the tip of n');
  assert.ok(sameVector(segments.shortest.from, A) && sameVector(segments.shortest.to, B) && sameVector(run('shortest'), run('n')));
  assert.ok(Math.hypot(...run('b-a')) > Math.hypot(...run('n')));
  for (const [name, line] of [['l1', first], ['l2', second]]) {
    assert.ok(isMultiple(run(name), line.direction) && isZeroVector(crossProduct(minus(segments[name].from, line.point), line.direction).map((entry) => (Math.abs(entry) < 1e-5 ? 0 : entry))), name);
  }
  // in the picture n and AB point straight up, and the whole of l_2 is above the whole of l_1, so the two lines plainly do not meet
  for (const name of ['n', 'shortest']) assert.ok(Math.abs(turnedView(segments[name].from)[0] - turnedView(segments[name].to)[0]) < 1e-9, name);
  const heights = (name) => [segments[name].from, segments[name].to].map((end) => turnedView(end)[1]);
  assert.ok(Math.min(...heights('l2')) > Math.max(...heights('l1')) + 1);
});
