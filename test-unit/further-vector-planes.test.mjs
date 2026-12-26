// Checks for the Further Pure "Planes" page (src/pages/courses/further-pure/vector-planes.html) that a general test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here by code that shares nothing with the page's
// method: a plane is a normal n and a number k with n . r = k, and a point is on it when the dot product equals k; a normal to
// two directions is found with the cross product (the page solves two equations instead), and is then checked against both; a line
// meets a plane where a . n + t (d . n) = k is solved for t (or is parallel, or lies in it); an angle with a plane is Math.asin of
// the ratio and an angle between planes Math.acos, in degrees. Each question is found by a piece of its own wording, so the numbers
// printed in the question are the ones used. Every wrong answer that has its own message is shown to be the value its named slip
// gives (each slip is written out again here and matched to its message by wording). Every sum, product, length, scalar product and
// column written in a hint, message, solution or mark scheme is worked out again. The static 3-D figures are read back: every
// corner of every plane patch must satisfy the equation of its plane, and every line must run along its equation.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, PLANES, THREE_POINTS, patchCorners } from '../src/book/further/figures/vector-planes.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'vector-planes.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', deg: 'deg', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', middot: '.', prime: "'" };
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
const toDegrees = (radians) => (radians * 180) / Math.PI;
const toRadians = (degrees) => (degrees * Math.PI) / 180;
const angleBetween = (u, v) => toDegrees(Math.acos(dotProduct(u, v) / (lengthOf(u) * lengthOf(v))));
const acuteAngle = (u, v) => { const angle = angleBetween(u, v); return angle > 90 + 1e-9 ? 180 - angle : angle; };
const oneDecimal = (x) => Math.round(x * 10) / 10;
const minus = (u, v) => u.map((x, i) => x - v[i]);
const plus = (u, v) => u.map((x, i) => x + v[i]);
const scaled = (k, u) => u.map((x) => k * x);
const negated = (u) => scaled(-1, u);
const sameVector = (u, v) => u.length === v.length && u.every((x, i) => near(x, v[i]));
const keyEntry = (text) => Function(`return (${text.trim()});`)();
const keyColumn = (key) => key.split('|').map((row) => keyEntry(row));
const pointAt = (line, t) => plus(line.point, scaled(t, line.direction));
const crossProduct = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const isMultiple = (u, v) => crossProduct(u, v).every((x) => near(x, 0));
const throughPoints = (from, to) => ({ point: from, direction: minus(to, from) });
const lineOf = (point, direction) => ({ point, direction });
const toArcsin = (ratio) => toDegrees(Math.asin(ratio));
const toArccos = (ratio) => toDegrees(Math.acos(ratio));

/** A plane is a normal and the number k with normal . r = k. */
const planeOf = (normal, k) => ({ normal, k });
const planeThrough = (normal, point) => planeOf(normal, dotProduct(normal, point));
/** Is `point` on the plane? */
const isOnPlane = (plane, point) => near(dotProduct(plane.normal, point), plane.k);
/** The plane written the way the page writes it: 2x-y+4z=12 (a coefficient of 1 or -1 has no digit, and a zero term is left out). */
function cartesianText(plane) {
  const terms = ['x', 'y', 'z'].map((letter, axis) => {
    const coefficient = plane.normal[axis];
    if (coefficient === 0) return '';
    const size = Math.abs(coefficient) === 1 ? '' : String(Math.abs(coefficient));
    return `${coefficient < 0 ? '-' : '+'}${size}${letter}`;
  });
  return `${terms.join('').replace(/^\+/, '')}=${plane.k}`;
}
/** How a line meets a plane, found by solving a . n + t (d . n) = k for t. */
function meeting(line, plane) {
  const along = dotProduct(line.direction, plane.normal);
  const start = dotProduct(line.point, plane.normal);
  if (near(along, 0)) return { kind: near(start, plane.k) ? 'inside' : 'parallel' };
  const t = (plane.k - start) / along;
  return { kind: 'meet', t, point: pointAt(line, t) };
}
/** A vector at right angles to both directions, from the cross product (the page solves two equations instead). */
const normalTo = (b, c) => crossProduct(b, c);
/** Is `n` at right angles to every one of the directions? */
const isNormalTo = (n, ...directions) => directions.every((direction) => near(dotProduct(n, direction), 0));
/** The angle in degrees between a line and a plane: arcsin of |d . n| / (|d||n|). */
const lineToPlane = (direction, normal) => toArcsin(Math.abs(dotProduct(direction, normal)) / (lengthOf(direction) * lengthOf(normal)));
/** The acute angle in degrees between two planes: arccos of |n1 . n2| / (|n1||n2|). */
const planeToPlane = (first, second) => acuteAngle(first, second);
/** Is `point` on `line`? One value of t must fit all three components. */
function isOnLine(line, point) {
  const axis = line.direction.findIndex((entry) => entry !== 0);
  const t = (point[axis] - line.point[axis]) / line.direction[axis];
  return sameVector(pointAt(line, t), point);
}

// ---------------------------------------------------------------- an evaluator for the page's maths shorthand
class Unreadable extends Error {}
/** A number, or a vector (an array), from numbers, + - * / ^, frac, sqrt, abs, col(...), cos and arccos (degrees) and the dot written "."; letters are unreadable. */
function evaluate(source) {
  const tokens = [];
  let rest = source.trim();
  while (rest.length > 0) {
    const found = /^(\s+|\d+(?:\.\d+)?(?:deg)?|frac|sqrt|abs|col|arccos|arcsin|cos|sin|"\."|[+\-*/^(),])/.exec(rest);
    if (!found) throw new Unreadable(rest.slice(0, 12));
    if (found[1].trim() !== '') tokens.push(found[1]);
    rest = rest.slice(found[1].length);
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const expect = (token) => { if (take() !== token) throw new Unreadable(`expected ${token}`); };
  const isVector = Array.isArray;
  const isStart = (token) => token !== undefined && (/^\d/.test(token) || ['frac', 'sqrt', 'abs', 'col', 'cos', 'sin', 'arccos', 'arcsin', '('].includes(token));
  const times = (a, b) => {
    if (!isVector(a) && !isVector(b)) return a * b;
    if (isVector(a) && isVector(b)) throw new Unreadable('vector times vector');
    return isVector(a) ? a.map((x) => x * b) : b.map((x) => x * a);
  };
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
      if (peek() === '*') { take(); value = times(value, unary()); } else if (peek() === '/') { take(); const d = unary(); if (isVector(value) || isVector(d)) throw new Unreadable('division'); value /= d; } else if (peek() === '"."') {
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
    if (/^\d/.test(token)) return Number(token.replace('deg', ''));
    if (token === '(') { const v = expression(); expect(')'); return v; }
    if (token === 'frac') { expect('('); const a = expression(); expect(','); const b = expression(); expect(')'); return a / b; }
    if (token === 'sqrt') { expect('('); const a = expression(); expect(')'); return Math.sqrt(a); }
    if (token === 'abs') { expect('('); const a = expression(); expect(')'); return isVector(a) ? lengthOf(a) : Math.abs(a); }
    if (token === 'arccos') { expect('('); const a = expression(); expect(')'); return toDegrees(Math.acos(a)); }
    if (token === 'arcsin') { expect('('); const a = expression(); expect(')'); return toDegrees(Math.asin(a)); }
    if (token === 'cos') { const a = atom(); return Math.cos(toRadians(a)); }
    if (token === 'sin') { const a = atom(); return Math.sin(toRadians(a)); }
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
/** The two contradictions the page shows on purpose: a line parallel to a plane puts 5 = 9 (and 2 = 3) where a value of t should be. */
const DELIBERATELY_FALSE = ['5=9', '2=3'];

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
    const slipValue = hits[0][1];
    assert.ok(grid ? !sameVector(slipValue, expected) : !near(slipValue, expected), `${name}: a slip equals the answer`);
  }
  assert.ok(question.wrongs.length >= 1, `${name}: at least one named slip`);
  assert.equal(used.size, slips.length, `${name}: every slip written here is on the page`);
  return question;
}
const optionsOf = (question) => question.options.map((option) => ({ ...option, text: decode(option.html).trim() }));
const correctText = (question) => optionsOf(question).find((option) => option.correct).text;
const wrongTexts = (question) => optionsOf(question).filter((option) => !option.correct).map((option) => option.text);
/** The question is multiple choice, found by its wording; its right option reads `correct`. */
function checkChoice(snippet, correct) {
  const question = find(snippet);
  assert.equal(question.type, 'mc', `${nameOf(question)}: multiple choice`);
  covered.add(question);
  assert.match(correctText(question), correct, `${nameOf(question)}: the right option`);
  return question;
}

/** A plane written on the page as 2x-y+4z=12 (inside {m:...} or not), read back as a normal and a number. */
function parsePlane(text) {
  const [left, right] = text.replace(/^\{m:|\}$/g, '').split('=');
  const normal = [0, 0, 0];
  for (const term of left.matchAll(/([+-]?)(\d*)([xyz])/g)) normal['xyz'.indexOf(term[3])] += (term[1] === '-' ? -1 : 1) * (term[2] === '' ? 1 : Number(term[2]));
  return planeOf(normal, Number(right));
}
const sameDirection = (u, v) => isMultiple(u, v) && !u.every((x) => x === 0);
const GIVEN_MESSAGE = { radians: /calculator was in radians/, obtuse: /gave the obtuse angle/ };
const radiansSlip = (degrees) => [GIVEN_MESSAGE.radians, oneDecimal(toRadians(degrees))];

// ---------------------------------------------------------------- the typed and grid questions, each worked out again
test('the warm-up and recap', () => {
  const [n, b] = [[2, 3, -1], [1, -2, 4]];
  check('{m:n=col(2, 3, -1)} and {m:b=col(1, -2, 4)}. Find {m:n"."b}', dotProduct(n, b), [[/dropped the minus signs/, 2 + 6 + 4], [/left out the last pair/, 2 * 1 + 3 * -2]]);
  // 4 + 3t = 10
  const t = (10 - 4) / 3;
  check('{m:4+3t=10}. Find {m:t}', t, [[/did not divide by 3/, 10 - 4], [/took 10 away from 4/, (4 - 10) / 3]]);
  const m = [3, -4, 12];
  check('{m:n=col(3, -4, 12)}. Find {m:abs(n)}', lengthOf(m), [[/forgot the square root/, dotProduct(m, m)], [/did not square/, sum(m)]]);
  assert.equal(lengthOf(m), 13);
  const [u, v] = [[4, 4, 7], [6, -3, 2]];
  assert.equal(dotProduct(u, v), 26);
  assert.equal(lengthOf(u) * lengthOf(v), 63);
  check('the vectors {m:col(4, 4, 7)} and {m:col(6, -3, 2)}', oneDecimal(angleBetween(u, v)), [radiansSlip(angleBetween(u, v)), [/as the sine/, oneDecimal(toArcsin(26 / 63))]]);
  const line = lineOf([1, 0, 2], [2, 1, -1]);
  const tAtFive = (5 - line.point[0]) / line.direction[0];
  check('has a point whose x-coordinate is 5', tAtFive, [[/took 2 away from 5/, 5 - 2], [/stopped at/, 5 - 1]]);
});

test('1. a plane from a point and a normal: every answer and slip', () => {
  check('{m:2x-5y+z=9} is given. Write down a normal vector', [2, -5, 1], [[/lost the minus sign/, [2, 5, 1]], [/right-hand side/, [2, -5, 9]]]);
  const [a1, n1] = [[1, -2, 3], [2, 3, 1]];
  check('has normal {m:n=col(2, 3, 1)} and passes through {m:A(1, -2, 3)}', dotProduct(a1, n1), [[/dropped the minus sign/, 2 + 6 + 3], [/added the entries/, sum(a1) + sum(n1)]]);
  // (2, k, 2) on 3x - y + 2z = 9
  const plane3 = planeOf([3, -1, 2], 9);
  const k = 3 * 2 + 2 * 2 - plane3.k;
  assert.ok(isOnPlane(plane3, [2, k, 2]));
  check('The point {m:(2, m, 2)} is on the plane {m:3x-y+2z=9}', k, [[/turned/, plane3.k - 3 * 2 - 2 * 2], [/added 9 to 10/, 3 * 2 + 2 * 2 + plane3.k]]);
  const size = [2, -3, 6];
  check('{m:2x-3y+6z=10}. Find the length of its normal vector', lengthOf(size), [[/forgot the square root/, dotProduct(size, size)], [/did not square/, sum(size)]]);
  assert.deepEqual(parsePlane('2x-3y+6z=10').normal, size);
});

test('2. vector form and three points: every answer and slip', () => {
  const plane = { point: [2, 1, 0], b: [1, 0, 2], c: [3, 1, 1] };
  const at = (lambda, mu) => plus(plus(plane.point, scaled(lambda, plane.b)), scaled(mu, plane.c));
  check('has a point with {m:lambda=2} and {m:mu=-1}', at(2, -1), [[/swapped the two numbers/, at(-1, 2)], [/gave only/, minus(scaled(2, plane.b), plane.c)]]);
  // a normal to (1, 1, 2) and (1, -1, 0) with first entry 1
  const [b, c] = [[1, 1, 2], [1, -1, 0]];
  const crossed = normalTo(b, c);
  const firstEntryOne = crossed.map((entry) => entry / crossed[0]);
  assert.ok(isNormalTo(firstEntryOne, b, c));
  check('whose first entry is 1, using {m:n"."b=0} and {m:n"."c=0}', firstEntryOne, [[/4, not 0/, [1, 1, 1]], [/You took q=-p/, [1, -1, 0]]]);
  assert.ok(!isNormalTo([1, 1, 1], b, c) && !isNormalTo([1, -1, 0], b, c));
  // k for r = (4, 1, 2) + ... with n = (1, 1, -1)
  const n = [1, -2, 2];
  assert.ok(isNormalTo(n, [2, 1, 0], [0, 1, 1]));
  check('has normal {m:n=col(1, -2, 2)}. Its equation is {m:r"."n=h}', dotProduct([4, 1, 2], n), [[/middle product/, 4 + 2 + 4], [/instead of the point/, dotProduct([2, 1, 0], n)]]);
  // 2x + 3y + 6z = 12 on the x-axis
  const axisPlane = planeOf([2, 3, 6], 12);
  check('The plane {m:2x+3y+6z=12} meets the x-axis', axisPlane.k / axisPlane.normal[0], [[/did not divide by 2/, 12], [/divided by 3/, axisPlane.k / 3]]);
});

test('3. where a line meets a plane: every answer and slip', () => {
  const line1 = lineOf([0, 1, 2], [1, 1, -1]);
  const plane1 = planeOf([1, 2, 1], 8);
  const hit1 = meeting(line1, plane1);
  assert.equal(hit1.kind, 'meet');
  assert.deepEqual([hit1.t, hit1.point], [2, [2, 3, 0]]);
  check('meets the plane {m:x+2y+z=8}. Find the value of {m:t}', hit1.t, [[/stopped at/, plane1.k - dotProduct(line1.point, plane1.normal)], [/added 4 to 8/, (plane1.k + dotProduct(line1.point, plane1.normal)) / dotProduct(line1.direction, plane1.normal)]]);
  check('{m:x+2y+z=8}. Use the value of {m:t} where they meet', hit1.point, [[/gave only 2d/, scaled(2, line1.direction)]]);
  const parallelLine = lineOf([1, 1, 1], [2, -1, 0]);
  assert.equal(meeting(parallelLine, planeOf([1, 2, -1], 3)).kind, 'parallel');
  assert.equal(meeting(lineOf([1, 1, 0], [1, 3, 1]), planeOf([2, -1, 1], 1)).kind, 'inside');
  // a line parallel to 2x + ky + 3z = 5: 2 + k + 3 = 0
  const kParallel = -(2 + 3);
  assert.equal(meeting(lineOf([1, 0, 2], [1, 1, 1]), planeOf([2, kParallel, 3], 5)).kind, 'parallel');
  check('is parallel to the plane {m:2x+my+3z=5}', kParallel, [[/lost the minus sign/, -kParallel], [/left out the last pair/, -2]]);
  const line2 = lineOf([2, -1, 3], [1, 2, -2]);
  const plane2 = planeOf([3, 1, 2], 14);
  const hit2 = meeting(line2, plane2);
  assert.deepEqual([hit2.t, hit2.point], [3, [5, 5, -3]]);
  check('meets the plane {m:3x+y+2z=14}. Find the z-coordinate', hit2.point[2], [[/value of t/, hit2.t], [/added 2t/, line2.point[2] + 2 * hit2.t]]);
  const line3 = lineOf([1, 2, 3], [1, 0, -1]);
  const hit3 = meeting(line3, planeOf([0, 0, 1], 0));
  assert.deepEqual([hit3.t, hit3.point], [3, [4, 2, 0]]);
  check('meets the plane {m:z=0}. Find the x-coordinate', hit3.point[0], [[/value of t/, hit3.t], [/as t=-3/, line3.point[0] - hit3.t]]);
});

test('4. angles with planes: every answer and slip', () => {
  const [d1, n1] = [[2, 1, 2], [3, 0, -4]];
  assert.equal(dotProduct(d1, n1), -2);
  const sineRatio = Math.abs(dotProduct(d1, n1)) / (lengthOf(d1) * lengthOf(n1));
  assert.ok(near(sineRatio, 2 / 15));
  check('Find {m:sin theta}, where {m:theta} is the angle between the line and the plane', sineRatio, [[/acute, so its sine is positive/, dotProduct(d1, n1) / (lengthOf(d1) * lengthOf(n1))], [/added the lengths/, Math.abs(dotProduct(d1, n1)) / (lengthOf(d1) + lengthOf(n1))]]);
  const [d2, n2] = [[1, 2, 2], [2, 3, 6]];
  const angle2 = lineToPlane(d2, n2);
  assert.equal(oneDecimal(angle2), 72.2);
  check('has direction {m:d=col(1, 2, 2)} and a plane has equation {m:2x+3y+6z=1}', oneDecimal(angle2), [[/used the cosine/, oneDecimal(angleBetween(d2, n2))], radiansSlip(angle2)]);
  assert.ok(near(angle2 + angleBetween(d2, n2), 90), 'the line makes 90 degrees in all with the normal and the plane');
  const [n3, n4] = [[2, 1, -2], [2, -3, 6]];
  assert.ok(dotProduct(n3, n4) < 0);
  check('Find the acute angle between the planes {m:2x+y-2z=1} and {m:2x-3y+6z=4}', oneDecimal(planeToPlane(n3, n4)), [[GIVEN_MESSAGE.obtuse, oneDecimal(angleBetween(n3, n4))], radiansSlip(planeToPlane(n3, n4))]);
  assert.equal(oneDecimal(planeToPlane(n3, n4)), 58.4);
  assert.ok(sameDirection([2, 6, -4], [1, 3, -2]));
  assert.ok(sameDirection([6, 15, -3], [2, 5, -1]));
  check('is perpendicular to the plane {m:2x+5y-z=4}', 3 * 5, [[/y-entry of the normal/, 5]]);
  // 2x + ky - z = 1 and x + y + 3z = 2 are perpendicular: 2 + k - 3 = 0
  const kPerpendicular = 3 - 2;
  assert.equal(dotProduct([2, kPerpendicular, -1], [1, 1, 3]), 0);
  check('are perpendicular. Find {m:m}', kPerpendicular, [[/into \+3/, -(2 + 3)], [/left out the last pair/, -2]]);
  assert.equal(dotProduct([2, -5, -1], [1, 1, -3]), 0, 'the slip: with +3 for the last product, the equation is 2 + k + 3 = 0');
});

test('5. putting it together: every answer and slip', () => {
  const line = lineOf([0, 1, 3], [2, 1, 2]);
  const plane = planeOf([1, -2, 2], 12);
  const hit = meeting(line, plane);
  assert.deepEqual([hit.t, hit.point], [2, [4, 3, 7]]);
  check('meets the plane {m:x-2y+2z=12}. Find the value of {m:t}', hit.t, [[/stopped at/, 8], [/added 4 to 12/, (12 + 4) / 4]]);
  check('{m:x-2y+2z=12}. Use the value of {m:t} where they meet', hit.point, [[/gave only 2d/, scaled(2, line.direction)]]);
  check('Find the angle between the line {m:r=col(0, 1, 3)+t col(2, 1, 2)} and the plane', oneDecimal(lineToPlane(line.direction, plane.normal)), [[/used the cosine/, oneDecimal(angleBetween(line.direction, plane.normal))], radiansSlip(lineToPlane(line.direction, plane.normal))]);
  const coordinate = [0, 1, 0];
  const slanted = [2, -1, 2];
  assert.ok(dotProduct(slanted, coordinate) < 0);
  check('Find the acute angle between the planes {m:2x-y+2z=3} and {m:y=0}', oneDecimal(planeToPlane(slanted, coordinate)), [[GIVEN_MESSAGE.obtuse, oneDecimal(angleBetween(slanted, coordinate))], [/used the sine/, oneDecimal(toArcsin(1 / 3))]]);
  assert.equal(oneDecimal(planeToPlane(slanted, coordinate)), 70.5);
});

test('flip it: every answer and slip', () => {
  const zAxis = planeOf([4, -1, 2], 12);
  check('The plane {m:4x-y+2z=12} meets the z-axis', zAxis.k / zAxis.normal[2], [[/did not divide by 2/, zAxis.k], [/divided by 4/, zAxis.k / 4]]);
  const k = dotProduct([2, 3, -1], [1, -2, 3]);
  assert.equal(k, -7);
  check('The plane {m:2x+3y-z=h} passes through {m:(1, -2, 3)}', k, [[/dropped the minus signs/, 2 + 6 + 3], [/size is right/, -k]]);
  const [A, B] = [[1, 2, -1], [3, 4, 1]];
  const along = minus(B, A);
  const p = -dotProduct([2, 1, 0], along) / along[2];
  assert.equal(dotProduct([2, 1, p], along), 0);
  check('has normal {m:col(2, 1, m)} and also passes through', p, [[/lost the minus sign/, -p], [/forgot to multiply/, -dotProduct([2, 1, 0], along)]]);
  const intercepts = planeOf([2, 3, 6], 6);
  const found = intercepts.normal.map((coefficient) => intercepts.k / coefficient);
  assert.deepEqual(found, [3, 2, 1]);
  check('meets the x-axis at {m:(p, 0, 0)}', found, [[/divided by 6 each time/, [1, 1, 1]], [/paired the letters/, [6 / 6, 6 / 3, 6 / 2]]]);
});

test('mixed review: every answer and slip', () => {
  const [a, n] = [[3, -1, 2], [2, 5, -4]];
  check('{m:a=col(3, -1, 2)} and {m:n=col(2, 5, -4)}', dotProduct(a, n), [[/dropped the minus signs/, 6 + 5 + 8], [/left out the last pair/, 6 - 5]]);
  const [P, Q] = [[2, 0, 1], [3, 2, 4]];
  const kAlong = -2;
  assert.equal(dotProduct(minus(Q, P), [1, kAlong, 1]), 0);
  check('is parallel to the plane {m:x+my+z=6}', kAlong, [[/moved \{m:4\} the wrong way/, -kAlong], [/left out the last pair/, -0.5]]);
  const [e, f] = [[2, 3, 6], [2, -1, 2]];
  check('Two lines have direction vectors {m:col(2, 3, 6)} and {m:col(2, -1, 2)}', oneDecimal(angleBetween(e, f)), [[/used the sine/, oneDecimal(toArcsin(13 / 21))], radiansSlip(angleBetween(e, f))]);
  const [b, c] = [[1, 0, 1], [0, 1, 2]];
  const crossed = normalTo(b, c);
  const firstEntryOne = crossed.map((entry) => entry / crossed[0]);
  assert.deepEqual(firstEntryOne, [1, 2, -1]);
  check('A plane has directions {m:b=col(1, 0, 1)} and {m:c=col(0, 1, 2)}', firstEntryOne, [[/took s=1/, [1, -2, 1]]]);
  assert.ok(!isNormalTo([1, -2, 1], b, c));
  const origin = planeOf([2, -3, 1], 0);
  const kOrigin = 3;
  assert.ok(isOnPlane(origin, [3, kOrigin, 3]));
  check('A plane passes through the origin and has normal', kOrigin, [[/stopped at/, 9], [/lost a sign/, -kOrigin]]);
});

test('exam style: every part worked out again', () => {
  const [A, B, C] = [[1, 2, 0], [3, 1, 2], [2, 4, 3]];
  check('<b>(a)</b> [1 mark]', minus(B, A), [[/A minus B/, minus(A, B)]]);
  check('<b>(b)</b> [1 mark]', minus(C, A), [[/A minus C/, minus(A, C)]]);
  const normal = [7, 4, -5];
  assert.ok(isNormalTo(normal, minus(B, A), minus(C, A)) && !isMultiple(minus(B, A), minus(C, A)));
  assert.ok(sameDirection(normal, normalTo(minus(B, A), minus(C, A))));
  const planeABC = planeThrough(normal, A);
  assert.ok(isOnPlane(planeABC, B) && isOnPlane(planeABC, C));
  check('<b>(d)</b> [2 marks]', planeABC.k, [[/last product/, 2 * 7 + 4 * 4 - 3 * -5]]);
  assert.equal(planeABC.k, 15);

  const line = lineOf([2, 0, 1], [2, -2, 1]);
  const plane = planeOf([2, -1, 2], 22);
  const hit = meeting(line, plane);
  assert.deepEqual([hit.t, hit.point], [2, [6, -4, 3]]);
  check('<b>(e)</b> [2 marks]', hit.t, [[/stopped at/, 16], [/added 6 to 22/, (22 + 6) / 8]]);
  check('<b>(f)</b> [1 mark]', hit.point, [[/gave only 2d/, scaled(2, line.direction)]]);
  check('<b>(g)</b> [3 marks]', oneDecimal(lineToPlane(line.direction, plane.normal)), [[/used the cosine/, oneDecimal(angleBetween(line.direction, plane.normal))], radiansSlip(lineToPlane(line.direction, plane.normal))]);
  assert.equal(oneDecimal(lineToPlane(line.direction, plane.normal)), 62.7);

  const [first, second] = [planeOf([2, -1, 2], 6), planeOf([4, 0, 3], 10)];
  check('<b>(h)</b> [1 mark]', dotProduct(first.normal, second.normal), [[/left out the last pair/, 8]]);
  assert.ok(isOnPlane(first, [1, 0, 2]) && isOnPlane(second, [1, 0, 2]) && !isMultiple(first.normal, second.normal));
  check('<b>(i)</b> [2 marks]', oneDecimal(planeToPlane(first.normal, second.normal)), [[/squares of the lengths/, oneDecimal(toArccos(14 / (9 * 25)))], radiansSlip(planeToPlane(first.normal, second.normal))]);
  assert.equal(oneDecimal(planeToPlane(first.normal, second.normal)), 21);

  const lineOne = lineOf([1, 1, 0], [1, 2, 1]);
  const lineTwo = lineOf([0, 3, 1], [2, 1, 0]);
  assert.ok(!isMultiple(lineOne.direction, lineTwo.direction));
  // 1 + lambda = 2 mu, 1 + 2 lambda = 3 + mu, lambda = 1: so mu = 1, and the second equation reads 3 = 4
  const lambda = 1;
  const mu = (1 + lambda) / 2;
  assert.equal(mu, 1);
  assert.equal(1 + 2 * lambda, 3);
  assert.equal(3 + mu, 4);
  const direction = [1, -2, 3];
  assert.ok(isNormalTo(direction, lineOne.direction, lineTwo.direction));
  assert.ok(sameDirection(direction, normalTo(lineOne.direction, lineTwo.direction)));
  check('<b>(l)</b> [2 marks]', direction, [[/Check {m:n"\."d_1}|n"\."d_1/, [1, -2, -3]]]);
  assert.ok(!isNormalTo([1, -2, -3], lineOne.direction));
  const planeL = planeThrough(direction, lineOne.point);
  check('<b>(m)</b> [2 marks]', planeL.k, [[/into {m:\+2}|into \+2/, 1 + 2 + 0]]);
  assert.equal(planeL.k, -1);
  assert.equal(meeting(lineTwo, planeL).kind, 'parallel');
  assert.equal(dotProduct(lineTwo.point, direction), -3);

  const planeOne = planeOf([6, 3, 2], 6);
  for (const point of [[1, 0, 0], [0, 2, 0], [0, 0, 3]]) assert.ok(isOnPlane(planeOne, point));
  check('<b>(p)</b> [3 marks]', oneDecimal(planeToPlane(planeOne.normal, [0, 0, 1])), [[/used the sine/, oneDecimal(toArcsin(2 / 7))], radiansSlip(planeToPlane(planeOne.normal, [0, 0, 1]))]);
  const vertical = lineOf([1, 1, 0], [0, 0, 1]);
  const verticalHit = meeting(vertical, planeOne);
  assert.ok(near(verticalHit.t, -1.5));
  check('<b>(q)</b> [2 marks]', verticalHit.t, [[/lost the minus sign/, 1.5], [/did not divide by 2/, -3]]);
});

test('every typed question on the page was checked above', () => {
  const unvisited = typed.filter((question) => !covered.has(question)).map(nameOf);
  assert.deepEqual(unvisited, []);
});

// ---------------------------------------------------------------- the multiple-choice questions
const optionPlanes = (question) => optionsOf(question).map((option) => parsePlane(option.text));
/** `r=col(1, 0, 1)+lambda col(1, 2, 0)+mu col(2, 1, 1)` read as a point and two directions. */
function parseVectorPlane(text) {
  const found = /r=col\(([-\d, ]*)\)\+lambda col\(([-\d, ]*)\)\+mu col\(([-\d, ]*)\)/.exec(decode(text));
  assert.ok(found, `${text} is a vector equation of a plane`);
  const [point, b, c] = [1, 2, 3].map((index) => found[index].split(',').map(Number));
  return { point, b, c };
}

test('multiple choice: planes, normals and where a line meets a plane', () => {
  // the Cartesian equation through A with a normal
  const through = planeThrough([2, -1, 4], [1, 2, 3]);
  const q1 = checkChoice('Which is the Cartesian equation of the plane through', /^\{m:2x-y\+4z=12\}$/);
  const [right, forgotK, swapped] = optionPlanes(q1);
  assert.deepEqual(right, through);
  assert.deepEqual([forgotK.normal, forgotK.k], [through.normal, 0], 'k forgotten, so the plane goes through the origin');
  assert.deepEqual(swapped.normal, [1, 2, 3], 'the point used as the normal');
  assert.ok(!isOnPlane(forgotK, [1, 2, 3]) && !isOnPlane(swapped, [1, 2, 3]));
  // is B on x + 3y - 2z = 1
  const q2 = checkChoice('Is the point {m:B(2, 0, 1)} on the plane', /^No: /);
  assert.equal(dotProduct([1, 3, -2], [2, 0, 1]), 0);
  assert.equal(optionsOf(q2).length, 3);
  // a parallel plane
  const q3 = checkChoice('Which plane is parallel to {m:2x-y+3z=7}', /^\{m:4x-2y\+6z=5\}$/);
  const [parallel, flippedSign, otherNormal] = optionPlanes(q3);
  assert.ok(sameDirection(parallel.normal, [2, -1, 3]));
  assert.ok(!sameDirection(flippedSign.normal, [2, -1, 3]) && !sameDirection(otherNormal.normal, [2, -1, 3]));
  // the plane through three points
  const [A, B, C] = [[1, 0, 1], [2, 2, 1], [3, 1, 2]];
  const q4 = checkChoice('is a vector equation of the plane through them', /^\{m:r=col\(1, 0, 1\)\+lambda col\(1, 2, 0\)\+mu col\(2, 1, 1\)\}$/);
  const [good, positionVectors, doubled] = optionsOf(q4).map((option) => parseVectorPlane(option.text));
  assert.deepEqual([good.point, good.b, good.c], [A, minus(B, A), minus(C, A)]);
  const goodNormal = normalTo(good.b, good.c);
  assert.ok(isOnPlane(planeThrough(goodNormal, A), B) && isOnPlane(planeThrough(goodNormal, A), C));
  assert.deepEqual([positionVectors.b, positionVectors.c], [B, C]);
  assert.ok(!isOnPlane(planeThrough(normalTo(positionVectors.b, positionVectors.c), A), B), 'with the position vectors as directions B is not on the plane');
  assert.ok(isMultiple(doubled.b, doubled.c), 'the second direction is a multiple of the first, so it is only a line');
  // a normal to two directions
  const q5 = checkChoice('Which is a normal to the plane', /^\{m:col\(-2, 1, 1\)\}$/);
  const [b, c] = [[1, 0, 2], [0, 1, -1]];
  assert.ok(isNormalTo([-2, 1, 1], b, c));
  assert.ok(near(dotProduct([2, 1, -1], b), 0) && !near(dotProduct([2, 1, -1], c), 0), 'perpendicular to b only');
  assert.deepEqual(optionsOf(q5).slice(1).map((option) => option.text), ['{m:col(2, 1, -1)}', '{m:col(1, 0, 2)}']);
  // a line and a plane: none, all, or one
  checkChoice('How many points does the line', /^None: /);
  assert.equal(meeting(lineOf([1, 1, 1], [2, -1, 0]), planeOf([1, 2, -1], 3)).kind, 'parallel');
  checkChoice('The line {m:r=col(1, 1, 0)+t col(1, 3, 1)} and the plane {m:2x-y+z=1}. Which is true?', /^The line lies in the plane$/);
  assert.equal(meeting(lineOf([1, 1, 0], [1, 3, 1]), planeOf([2, -1, 1], 1)).kind, 'inside');
});

test('multiple choice: angles, parallel planes, the line that is perpendicular to a plane', () => {
  const q1 = checkChoice('Which formula gives the angle {m:theta} between a line with direction {m:d} and a plane with normal {m:n}', /^\{m:sin theta=frac\(abs\(d"\."n\), abs\(d\)abs\(n\)\)\}$/);
  const [d, n] = [[1, 2, 2], [2, 3, 6]];
  const ratio = Math.abs(dotProduct(d, n)) / (lengthOf(d) * lengthOf(n));
  const [right, cosine, missingLength] = optionsOf(q1).map((option) => option.text);
  assert.match(cosine, /^\{m:cos theta=frac\(abs\(d"\."n\), abs\(d\)abs\(n\)\)\}$/);
  assert.match(missingLength, /^\{m:sin theta=frac\(abs\(d"\."n\), abs\(n\)\)\}$/);
  assert.ok(near(toArcsin(ratio), lineToPlane(d, n)) && !near(toArccos(ratio), lineToPlane(d, n)), 'the sine gives the angle with the plane, the cosine the angle with the normal');
  assert.ok(Math.abs(dotProduct(d, n)) / lengthOf(n) > 1, 'without the length of d the "sine" is more than 1');
  assert.ok(right.length > 0);
  const q2 = checkChoice('Two planes have normals {m:col(1, -2, 3)} and {m:col(-2, 4, -6)}', /^The planes are parallel$/);
  assert.ok(sameDirection([1, -2, 3], [-2, 4, -6]) && dotProduct([1, -2, 3], [-2, 4, -6]) === -28);
  assert.equal(optionsOf(q2).length, 3);
  // the perpendicular line
  const q3 = checkChoice('The line {m:r=col(1, 0, 0)+t col(2, -2, 4)} and the plane {m:x-y+2z=7}', /^The line is perpendicular to the plane, and meets it at \{m:\(2, -1, 2\)\}$/);
  const line = lineOf([1, 0, 0], [2, -2, 4]);
  const plane = planeOf([1, -1, 2], 7);
  const hit = meeting(line, plane);
  assert.deepEqual([hit.t, hit.point], [0.5, [2, -1, 2]]);
  assert.ok(sameDirection(line.direction, plane.normal));
  assert.equal(dotProduct(line.direction, plane.normal), 12);
  assert.ok(!isOnPlane(plane, pointAt(line, 1)) && sameVector(pointAt(line, 1), [3, -2, 4]), 't = 1 gives a point that is not on the plane');
  assert.equal(optionsOf(q3).length, 3);
  // the flip: a parallel plane through a point
  const q4 = checkChoice('Which plane is parallel to {m:3x+y-2z=4} and passes through', /^\{m:3x\+y-2z=3\}$/);
  const [parallel, original, pointAsNormal] = optionPlanes(q4);
  const wanted = planeThrough([3, 1, -2], [1, 2, 1]);
  assert.deepEqual(parallel, wanted);
  assert.ok(!isOnPlane(original, [1, 2, 1]) && original.k === 4);
  assert.deepEqual(pointAsNormal.normal, [1, 2, 1]);
  // a direction parallel to a plane
  const q5 = checkChoice('Which direction vector gives a line parallel to the plane {m:x+y+z=3}', /^\{m:col\(1, -1, 0\)\}$/);
  assert.equal(dotProduct([1, -1, 0], [1, 1, 1]), 0);
  assert.equal(dotProduct([1, 2, -2], [1, 1, 1]), 1);
  assert.ok(sameDirection([1, 1, 1], [1, 1, 1]));
  assert.equal(optionsOf(q5).length, 3);
});

test('spot the mistake: each slip is the one the right option names', () => {
  // Ana: k = a . n = 3, not 1 + 2 + 3
  const [A, normalAna] = [[1, 2, 3], [2, -1, 1]];
  assert.equal(sum(A), 6);
  assert.equal(dotProduct(A, normalAna), 3);
  checkChoice('<b>Ana says:</b>', /not the sum of the coordinates/);
  // Ben: d . n = 0, but a . n = -1, not 3
  const ben = { line: lineOf([0, 1, 1], [2, 1, 0]), plane: planeOf([1, -2, 1], 3) };
  assert.equal(dotProduct(ben.line.direction, ben.plane.normal), 0);
  assert.equal(dotProduct(ben.line.point, ben.plane.normal), -1);
  assert.equal(meeting(ben.line, ben.plane).kind, 'parallel');
  checkChoice('<b>Ben says:</b>', /only makes the line parallel/);
  // Chloe: 42.0 is the angle with the normal, 48.0 the angle with the plane
  const [dChloe, nChloe] = [[2, 3, 6], [4, 0, 3]];
  assert.equal(dotProduct(dChloe, nChloe), 26);
  assert.equal(oneDecimal(angleBetween(dChloe, nChloe)), 42);
  assert.equal(oneDecimal(lineToPlane(dChloe, nChloe)), 48);
  checkChoice('<b>Dev says:</b>', /multiples of each other, so the planes are parallel/);
  checkChoice('<b>Chloe says:</b>', /angle between the line and the normal/);
  // Dev: the planes x + y + z = 3 and 2x + 2y + 2z = 7 are parallel and different
  const [first, second] = [planeOf([1, 1, 1], 3), planeOf([2, 2, 2], 7)];
  assert.ok(sameDirection(first.normal, second.normal));
  assert.ok(!near(first.k * 2, second.k), 'the right-hand sides are not in the same ratio, so the planes are different');
  const claims = QUESTIONS.filter((question) => /<b>(Ana|Ben|Chloe|Dev) says:<\/b>/.test(question.text));
  assert.equal(claims.length, 4);
  claims.forEach((question) => covered.add(question));
});

// ---------------------------------------------------------------- the working written anywhere on the page
test('every sum, product, length, scalar product and column written anywhere on the page is true when worked out again', () => {
  let checked = 0;
  let vectorChains = 0;
  let dotChains = 0;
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
    if (DELIBERATELY_FALSE.includes(text)) continue;
    const roundedTo = /\d\.\ddeg|\d\.\d(?!\d)/.test(text) ? 0.051 : 0;
    if (!values.every((value) => sameValue(value, values[0], roundedTo))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 200, `only ${checked} equations were checked`);
  assert.ok(vectorChains >= 30, `only ${vectorChains} of them were columns`);
  assert.ok(dotChains >= 25, `only ${dotChains} of them were scalar products`);
});

test('every "which is about" value agrees with the working in front of it', () => {
  let about = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}, which is about \{m:([^{}]*)\}/g)) {
    const working = decode(found[1]).split('=').map((part) => { try { return evaluate(part); } catch { return undefined; } }).filter((value) => typeof value === 'number').pop();
    const stated = evaluate(decode(found[2]));
    about += 1;
    const tolerance = Math.abs(stated) >= 10 || found[2].includes('deg') ? 0.06 : 0.00055;
    if (working === undefined || Math.abs(working - stated) > tolerance) wrong.push(`${found[1]} is about ${found[2]} (worked out ${working})`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(about >= 8, `only ${about} approximate values`);
});

test('every plane written in a question or an example is satisfied by the point it is said to contain', () => {
  // each "plane {m:...} through {m:A(...)}" style claim is spelled out in the worked-example test below; here, every equation of a plane
  // that is printed next to "Check {m:B}" or "Check {m:A}" is evaluated at that point
  let verified = 0;
  for (const found of SOURCE.matchAll(/Check \{m:[A-Z]\}: \{m:([^{}]*)\}/g)) {
    const working = decode(found[1]).split('=');
    const values = working.map((part) => { try { return evaluate(part); } catch { return undefined; } }).filter((value) => typeof value === 'number');
    assert.ok(values.every((value) => near(value, values[0])), found[0]);
    verified += 1;
  }
  assert.ok(verified >= 5, `only ${verified} checks at a named point`);
});

test('the worked examples: planes, points, angles and unknowns are right', () => {
  // 1: a plane from a point and a normal
  assert.equal(cartesianText(planeThrough([1, 2, -2], [2, 1, 3])), 'x+2y-2z=-2');
  const w2 = planeOf([3, -1, 2], 7);
  assert.ok(isOnPlane(w2, [2, -1, 0]) && !isOnPlane(w2, [1, 1, 2]) && dotProduct(w2.normal, [1, 1, 2]) === 6);
  assert.equal(cartesianText(planeThrough([2, -1, 3], [1, 0, 2])), '2x-y+3z=8');
  assert.equal(cartesianText(planeThrough([2, 1, -1], [3, -1, 2])), '2x+y-z=3');
  // 2: vector form, three points
  const [A, B, C] = [[1, 0, 2], [3, 1, 1], [2, 2, 4]];
  const [b, c] = [minus(B, A), minus(C, A)];
  assert.deepEqual([b, c], [[2, 1, -1], [1, 2, 2]]);
  const n = [4, -5, 3];
  assert.ok(isNormalTo(n, b, c) && sameDirection(n, normalTo(b, c)));
  const abc = planeThrough(n, A);
  assert.equal(cartesianText(abc), '4x-5y+3z=10');
  assert.ok(isOnPlane(abc, B) && isOnPlane(abc, C));
  assert.equal(5 * 4 + 4 * -5, 0, '5p + 4q = 0 with p = 4 and q = -5');
  const w2b = planeOf([2, 1, -1], 4);
  const points = [[2, 0, 0], [0, 4, 0], [0, 0, -4]];
  points.forEach((point) => assert.ok(isOnPlane(w2b, point)));
  assert.deepEqual([minus(points[1], points[0]), minus(points[2], points[0])], [[-2, 4, 0], [-2, 0, -4]]);
  assert.ok(isNormalTo(w2b.normal, [-1, 2, 0], [-1, 0, -2]));
  const lineIn = lineOf([1, 2, 0], [1, -1, 2]);
  const P = [3, 1, 1];
  const throughLineAndPoint = [1, 3, 1];
  assert.ok(isNormalTo(throughLineAndPoint, lineIn.direction, minus(P, lineIn.point)));
  assert.equal(cartesianText(planeThrough(throughLineAndPoint, lineIn.point)), 'x+3y+z=7');
  assert.deepEqual(minus(P, lineIn.point), [2, -1, 1]);
  assert.ok(isOnPlane(planeThrough(throughLineAndPoint, lineIn.point), P));
  // 3: a line and a plane
  const w3 = meeting(lineOf([1, 2, 0], [1, -1, 2]), planeOf([2, 1, -1], 2));
  assert.deepEqual([w3.t, w3.point], [2, [3, 0, 4]]);
  assert.deepEqual([w3.t, w3.point], [2, PLANES.meet.meetsAt]);
  assert.equal(meeting(lineOf([1, 0, 1], [1, 2, 0]), planeOf([2, -1, 3], 9)).kind, 'parallel');
  assert.equal(meeting(lineOf([1, 0, 1], [1, 2, 0]), planeOf([2, -1, 3], 5)).kind, 'inside');
  assert.equal(dotProduct([1, 2, 0], [2, -1, 3]), 0);
  const w3d = meeting(lineOf([1, 1, -1], [2, 1, 1]), planeOf([1, -2, 2], 3));
  assert.deepEqual([w3d.t, w3d.point], [3, [7, 4, 2]]);
  assert.equal(dotProduct([1, 1, -1], [1, -2, 2]), -3);
  const w3e = meeting(lineOf([2, 1, -1], [1, 2, 3]), planeOf([2, -1, 1], 8));
  assert.deepEqual([w3e.t, w3e.point], [2, [4, 5, 5]]);
  // 4: angles
  const [dFirst, nFirst] = [[1, 0, 2], [1, 2, 2]];
  assert.equal(oneDecimal(lineToPlane(dFirst, nFirst)), 48.2);
  assert.ok(near(Math.sqrt(5) / 3, 0.7453559925));
  assert.equal(oneDecimal(angleBetween(dFirst, nFirst)), 41.8);
  assert.deepEqual([PLANES.angle.line.direction, PLANES.angle.plane.normal], [dFirst, nFirst]);
  assert.equal(oneDecimal(planeToPlane([2, -2, 1], [2, -2, -1])), 38.9);
  assert.equal(dotProduct([2, -2, 1], [2, -2, -1]), 7);
  const negative = [[1, 2, 2], [4, -3, 0]];
  assert.equal(dotProduct(...negative), -2);
  assert.equal(oneDecimal(angleBetween(...negative)), 97.7);
  assert.equal(oneDecimal(planeToPlane(...negative)), 82.3);
  assert.ok(sameDirection([2, -4, 6], [1, -2, 3]));
  assert.equal(oneDecimal(lineToPlane([2, 1, 2], [1, 4, 8])), 54.6);
  assert.deepEqual([dotProduct([2, 1, 2], [1, 4, 8]), lengthOf([1, 4, 8]), lengthOf([2, 1, 2]) * lengthOf([1, 4, 8])], [22, 9, 27]);
  // 5: putting it together
  assert.equal(oneDecimal(lineToPlane([1, -1, 2], [2, 1, -1])), 9.6);
  assert.equal(dotProduct([1, -1, 2], [2, 1, -1]), -1);
  assert.equal(oneDecimal(planeToPlane([4, -5, 3], [1, 1, 1])), 80.6);
  assert.equal(dotProduct([4, -5, 3], [1, 1, 1]), 2);
  const fadedFive = meeting(lineOf([1, 1, 2], [1, 2, -1]), planeOf([3, -2, 1], 5));
  assert.deepEqual([fadedFive.t, fadedFive.point], [-1, [0, -1, 3]]);
  assert.deepEqual([dotProduct([1, 1, 2], [3, -2, 1]), dotProduct([1, 2, -1], [3, -2, 1])], [3, -2]);
  // flip it
  assert.equal(cartesianText(planeThrough([2, 1, -1], [1, 2, 3])), '2x+y-z=1');
  assert.ok(isOnPlane(planeOf([2, 1, -1], 1), [0, 0, -1]));
  assert.ok(isOnPlane(planeOf([3, -2, 1], 6), [2, 0, 0]));
  const fromIntercepts = planeOf([3, 2, 1], 6);
  for (const point of [[2, 0, 0], [0, 3, 0], [0, 0, 6]]) assert.ok(isOnPlane(fromIntercepts, point));
  assert.equal(cartesianText(planeThrough([2, -1, 1], [2, 1, 2])), '2x-y+z=5');
});

test('every blank in a "Now you finish it" example is right', () => {
  const blocks = SOURCE.split(/(?=<div class="worked faded")/).filter((block) => block.startsWith('<div class="worked faded"')).map((block) => block.split('</details>')[0]);
  assert.equal(blocks.length, 5);
  const answers = blocks.map((block) => [...block.matchAll(/data-answers="([^"]*)"/g)].map((found) => Number(found[1])));
  // 1: the products of A(3, -1, 2) and n = (2, 1, -1)
  const [a1, n1] = [[3, -1, 2], [2, 1, -1]];
  assert.deepEqual(answers[0], a1.map((entry, axis) => entry * n1[axis]));
  // 2: n = (1, q, s) for directions (1, 1, 0) and (0, 1, 1), and k = a . n for A(0, 1, 2)
  const normal2 = normalTo([1, 1, 0], [0, 1, 1]);
  assert.deepEqual(answers[1], [normal2[1], normal2[2], dotProduct([0, 1, 2], normal2)]);
  assert.equal(normal2[0], 1);
  // 3: where the line meets the plane
  const hit = meeting(lineOf([2, 1, -1], [1, 2, 3]), planeOf([2, -1, 1], 8));
  assert.deepEqual(answers[2], [dotProduct([2, 1, -1], [2, -1, 1]), dotProduct([1, 2, 3], [2, -1, 1]), hit.t]);
  // 4: the scalar product and the lengths
  assert.deepEqual(answers[3], [dotProduct([2, 1, 2], [1, 4, 8]), lengthOf([1, 4, 8]), lengthOf([2, 1, 2]) * lengthOf([1, 4, 8])]);
  // 5: the line and the plane at the end
  const fifth = meeting(lineOf([1, 1, 2], [1, 2, -1]), planeOf([3, -2, 1], 5));
  assert.deepEqual(answers[4], [dotProduct([1, 1, 2], [3, -2, 1]), dotProduct([1, 2, -1], [3, -2, 1]), fifth.t]);
});

// ---------------------------------------------------------------- the figures
function arrowsOf(svg) {
  return [...svg.matchAll(/<g class="vec" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)">/g)]
    .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), vec: found[3].split(',').map(Number) }));
}
const edgesOf = (svg) => [...svg.matchAll(/<line class="line" data-edge="([^"]*)" data-from="([^"]*)" data-to="([^"]*)"/g)]
  .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), to: found[3].split(',').map(Number) }));
const marksOf = (svg) => [...svg.matchAll(/<circle class="pt" data-name="([^"]*)"/g)].map((found) => found[1]);
/** The arrow lies along the line: it starts on it and runs in its direction. */
const liesAlong = (arrow, line) => isOnLine(line, arrow.from) && isMultiple(arrow.vec, line.direction);
/** The four edges named `name-1` to `name-4` run round a patch whose corners are all on the plane. */
function patchOn(svg, name, plane) {
  const edges = edgesOf(svg).filter((found) => found.name.startsWith(`${name}-`));
  assert.equal(edges.length, 4, `${name}: four edges`);
  for (const found of edges) assert.ok(isOnPlane(plane, found.from) && isOnPlane(plane, found.to), `${name}: ${found.name} is on the plane`);
  edges.forEach((found, index) => assert.deepEqual(found.to, edges[(index + 1) % 4].from, `${name}: the edges join up`));
  return edges;
}

test('the figures are drawn from the planes and lines they stand for', () => {
  const draw = (id) => FIGURES[id]();
  // the normal figure: the plane, the point A, the normal, and a short arrow lying in the plane
  const normalPlane = planeOf(PLANES.normal.normal, PLANES.normal.k);
  assert.equal(cartesianText(normalPlane), 'x+2y+2z=8');
  assert.ok(isOnPlane(normalPlane, PLANES.normal.point));
  const normalSvg = draw('vector-planes-normal');
  patchOn(normalSvg, 'plane', normalPlane);
  const normalArrows = arrowsOf(normalSvg);
  assert.ok(sameVector(normalArrows.find((arrow) => arrow.name === 'a').vec, PLANES.normal.point));
  const normalArrow = normalArrows.find((arrow) => arrow.name === 'n');
  assert.ok(sameVector(normalArrow.from, PLANES.normal.point) && sameVector(normalArrow.vec, PLANES.normal.normal));
  const inPlane = normalArrows.find((arrow) => arrow.name === 'in');
  assert.ok(isOnPlane(normalPlane, inPlane.from) && isOnPlane(normalPlane, plus(inPlane.from, inPlane.vec)), 'the short arrow joins two points of the plane');
  assert.ok(isNormalTo(normalPlane.normal, ...PLANES.normal.inPlane), 'the two patch directions lie in the plane');
  // the meet figure
  const meetPlane = planeOf(PLANES.meet.plane.normal, PLANES.meet.plane.k);
  assert.equal(cartesianText(meetPlane), '2x+y-z=2');
  const meetSvg = draw('vector-planes-meet');
  patchOn(meetSvg, 'plane', meetPlane);
  assert.ok(liesAlong(arrowsOf(meetSvg).find((arrow) => arrow.name === 'l'), PLANES.meet.line));
  const meetHit = meeting(PLANES.meet.line, meetPlane);
  assert.deepEqual(meetHit.point, PLANES.meet.meetsAt);
  assert.ok(isOnPlane(meetPlane, PLANES.meet.meetsAt) && isOnLine(PLANES.meet.line, PLANES.meet.meetsAt));
  assert.ok(marksOf(meetSvg).includes('P'));
  // the angle figure
  const anglePlane = planeOf(PLANES.angle.plane.normal, PLANES.angle.plane.k);
  assert.equal(cartesianText(anglePlane), 'x+2y+2z=6');
  const angleSvg = draw('vector-planes-line-angle');
  patchOn(angleSvg, 'plane', anglePlane);
  assert.ok(liesAlong(arrowsOf(angleSvg).find((arrow) => arrow.name === 'l'), PLANES.angle.line));
  assert.deepEqual(meeting(PLANES.angle.line, anglePlane).point, PLANES.angle.plane.point);
  const angleNormal = arrowsOf(angleSvg).find((arrow) => arrow.name === 'n');
  assert.ok(sameVector(angleNormal.from, PLANES.angle.plane.point) && sameVector(angleNormal.vec, anglePlane.normal));
  // the shadow PF lies in the plane and the drop QF runs along the normal, so the triangle has its right angle at F (lesson 4's theta and phi)
  const guidesOf = (svg) => [...svg.matchAll(/<line class="guide" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)"/g)]
    .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), vec: found[3].split(',').map(Number) }));
  const shadow = guidesOf(angleSvg).find((found) => found.name === 'shadow');
  const drop = guidesOf(angleSvg).find((found) => found.name === 'drop');
  assert.ok(sameVector(shadow.from, PLANES.angle.plane.point), 'the shadow starts at P');
  assert.ok(isOnPlane(anglePlane, plus(shadow.from, shadow.vec)) && near(dotProduct(shadow.vec, anglePlane.normal), 0), 'the shadow lies in the plane');
  assert.ok(isOnLine(PLANES.angle.line, drop.from) && isMultiple(drop.vec, anglePlane.normal), 'the drop starts on the line and runs along the normal');
  assert.ok(sameVector(plus(drop.from, drop.vec), plus(shadow.from, shadow.vec)), 'the drop ends where the shadow ends');
  assert.match(angleSvg, /data-for="shadow"[^>]*>\u03b8</);
  assert.match(angleSvg, /data-for="drop"[^>]*>\u03c6</);
  // the two-planes figure
  const [firstPlane, secondPlane] = [PLANES.twoPlanes.first, PLANES.twoPlanes.second].map((plane) => planeOf(plane.normal, plane.k));
  assert.deepEqual([cartesianText(firstPlane), cartesianText(secondPlane)], ['2x-2y+z=4', '2x-2y-z=0']);
  const twoSvg = draw('vector-planes-two-planes');
  patchOn(twoSvg, 'first', firstPlane);
  patchOn(twoSvg, 'second', secondPlane);
  assert.ok(isOnPlane(firstPlane, [1, 0, 2]) && isOnPlane(secondPlane, [1, 0, 2]), 'C is on both planes');
  const twoArrows = arrowsOf(twoSvg);
  assert.ok(sameVector(twoArrows.find((arrow) => arrow.name === 'n1').vec, firstPlane.normal) && sameVector(twoArrows.find((arrow) => arrow.name === 'n2').vec, secondPlane.normal));
  assert.ok(isNormalTo(firstPlane.normal, ...PLANES.twoPlanes.first.inPlane) && isNormalTo(secondPlane.normal, ...PLANES.twoPlanes.second.inPlane));
  // the question figure
  const whichPlane = planeOf(PLANES.which.plane.normal, PLANES.which.plane.k);
  const whichSvg = draw('vector-planes-which');
  patchOn(whichSvg, 'plane', whichPlane);
  assert.ok(liesAlong(arrowsOf(whichSvg).find((arrow) => arrow.name === 'l'), PLANES.which.line));
  assert.equal(meeting(PLANES.which.line, whichPlane).kind, 'parallel', 'the question line is parallel to the plane and misses it');
  // every patch has four corners as drawn
  assert.equal(patchCorners(PLANES.normal).length, 4);
});

test('every figure has a title and a description, an id from the topic, and the question figure does not give the answer', () => {
  const ids = Object.keys(FIGURES);
  assert.equal(ids.length, 9);
  for (const id of ids) {
    assert.ok(id.startsWith('vector-planes-'), id);
    const svg = FIGURES[id]();
    assert.match(svg, /role="img"/);
    assert.match(svg, new RegExp(`aria-labelledby="${id}-t ${id}-d"`));
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)[1];
    const description = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)[1];
    assert.ok(title.length > 10 && description.length > 80, id);
    assert.doesNotMatch(svg, /<script|href="http|xlink:href/);
  }
  const svg = FIGURES['vector-planes-which']();
  const words = `${/<title[^>]*>([^<]*)</.exec(svg)[1]} ${/<desc[^>]*>([^<]*)</.exec(svg)[1]}`;
  assert.doesNotMatch(words, /parallel|perpendicular|acute|degrees|\b\d+\.\d\b|never meet|do not meet|does not meet|lies in|misses/i, 'the question figure gives away its answer');
  // every figure the page uses exists, and every figure is used
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]).sort();
  assert.deepEqual(used, [...ids].sort());
});

test('the page prints the planes and lines the figures draw', () => {
  const text = decode(SOURCE);
  assert.ok(text.includes('{m:x+2y+2z=8}'), 'the normal figure');
  assert.ok(text.includes('{m:2x+y-z=2}') && text.includes('r=col(1, 2, 0)+t col(1, -1, 2)'), 'the meet figure');
  assert.ok(text.includes('{m:x+2y+2z=6}') && text.includes('r=col(2, 1, 1)+t col(1, 0, 2)'), 'the angle figure');
  assert.ok(text.includes('{m:2x-2y+z=4}') && text.includes('{m:2x-2y-z=0}'), 'the two-planes figure');
  const question = find('The line {m:r=col(0, 1, 2)+t col(1, 3, 1)} and the plane {m:x-y+2z=7}');
  assert.match(question.block, /\{fig:vector-planes-which\}/);
  assert.equal(question.type, 'mc');
  covered.add(question);
  checkChoice('The line {m:r=col(0, 1, 2)+t col(1, 3, 1)} and the plane {m:x-y+2z=7}', /^The line is parallel to the plane and does not meet it$/);
  assert.equal(meeting(lineOf([0, 1, 2], [1, 3, 1]), planeOf([1, -1, 2], 7)).kind, 'parallel');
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
  const fraction = typed.find((question) => question.keys[0] === '2/15');
  assert.ok(matches('2/15', fraction.keys, 'value') && !matches('0.13', fraction.keys, 'value'), 'a rounded decimal is not the fraction');
  const angle = typed.find((question) => question.keys[0] === '72.2');
  assert.ok(matches('72.2', angle.keys, 'value') && !matches('72.3', angle.keys, 'value'));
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
  assert.ok(gridQuestions.length >= 10, `${gridQuestions.length} matrix questions`);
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

test('the real slips are all on the page: sign of k, point as normal, parallel is not inside, cosine for sine, obtuse for acute', () => {
  const everything = spoken(SOURCE);
  for (const slip of [/not the sum of the coordinates/, /only makes the line parallel/, /angle between the line and the normal/, /multiples of each other, so the planes are parallel/, /calculator was in radians/, /gave the obtuse angle/, /used the cosine/, /A minus B/, /lost the minus sign/, /gave only 2d/]) {
    assert.match(everything, slip);
  }
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 7);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the plane back to its pieces', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 15, `${choices.length} multiple-choice questions`);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 4);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.ok(written.length >= 4, 'written answers with a mark scheme');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, and they run 1 to 5', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  const order = [...SOURCE.matchAll(/<h2>(\d+\. [^<]*|Check your knowledge: [^<]*)<\/h2>/g)].map((found) => found[1]);
  order.forEach((heading, i) => { if (/^\d/.test(heading)) assert.match(order[i + 1], /^Check your knowledge: /, `${heading} is followed by its check set`); });
});

test('every exam part has a mark scheme with one line for each mark, and the marks in its text agree', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 200)));
  assert.equal(parts.length, 17, 'seventeen exam parts');
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.equal(totalMarks, 36);
  assert.ok(parts.filter((part) => part.type === 'show').length >= 4, 'written parts');
  assert.deepEqual(parts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)?.[1]), 'abcdefghijklmnopq'.split(''));
  assert.equal((examSection.match(/<p><b>Question \d\.<\/b>/g) ?? []).length, 5, 'five exam questions');
  // at least two questions use another topic: the scalar product and angles, and the lines topic (skew lines, parameters)
  assert.ok(parts.filter((part) => /angle|skew|meet/.test(plain(part.text))).length >= 6);
  assert.match(plain(examSection), /skew/);
});

test('the page names the calculator advice, the boards and the next topics, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b>/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /degrees<\/b> mode/);
  assert.match(SOURCE, /check your own specification/);
  assert.match(SOURCE, /<p class="where-use"><b>Where you will use this:<\/b> in the next topics/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'plain ASCII');
  assert.doesNotMatch(SOURCE, /\{know-more/);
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
  assert.doesNotMatch(SOURCE, /(?<![A-Za-z])(?:lambda|mu|t)col\(/);
});

test('the page covers what the syllabus lists for this topic and leaves the later topics alone', () => {
  const text = plain(SOURCE).toLowerCase();
  for (const word of ['normal', 'scalar product form', 'cartesian equation', 'vector equation', 'three points', 'parallel', 'angle between a line and a plane', 'angle between two planes', 'perpendicular', 'degrees']) assert.ok(text.includes(word), word);
  // distances and three planes together are later topics, only named; the vector product is named as a later topic, never used
  assert.doesNotMatch(text, /\b(three planes meet|sheaf|prism|cross product)\b/);
  assert.doesNotMatch(text, /\bperpendicular distance\b|\bshortest distance of\b/);
  assert.doesNotMatch(SOURCE, /\u00d7|&times;/);
});

test('the grid figure draws the plane through the three points of the worked example, and R one step along each direction', () => {
  const { A, B, C } = THREE_POINTS;
  assert.ok(SOURCE.includes('{m:A(1, 0, 2)}, {m:B(3, 1, 1)} and {m:C(2, 2, 4)}'));
  assert.deepEqual([A, B, C], [[1, 0, 2], [3, 1, 1], [2, 2, 4]]);
  const svg = FIGURES['vector-planes-two-directions']();
  const leftSide = ([x, y, z]) => 4 * x - 5 * y + 3 * z; // the page's equation: 4x - 5y + 3z = 10
  const corners = /data-face="plane" data-corners="([^"]*)"/.exec(svg)[1].split(' ').map((corner) => corner.split(',').map(Number));
  assert.equal(corners.length, 4);
  for (const corner of corners) assert.ok(Math.abs(leftSide(corner) - 10) < 1e-6, `${corner} is on the plane`);
  const faint = [...svg.matchAll(/data-faint="along-([bc])" data-from="([^"]*)" data-to="([^"]*)"/g)].map((found) => ({ name: found[1], from: found[2].split(',').map(Number), to: found[3].split(',').map(Number) }));
  assert.equal(faint.length, 10);
  for (const { name, from, to } of faint) assert.ok(isMultiple(to.map((entry, axis) => entry - from[axis]), name === 'b' ? [2, 1, -1] : [1, 2, 2]), `a grid line along ${name}`);
  const arrows = Object.fromEntries(arrowsOf(svg).map((arrow) => [arrow.name, arrow]));
  assert.deepEqual([arrows.b.from, arrows.b.vec, arrows.c.from, arrows.c.vec], [A, [2, 1, -1], A, [1, 2, 2]]);
  const tip = ({ from, vec }) => from.map((entry, axis) => entry + vec[axis]);
  assert.deepEqual(tip(arrows['c-from-B']), [4, 3, 3], 'R, by b then c');
  assert.deepEqual(tip(arrows['b-from-C']), [4, 3, 3], 'R, by c then b');
  assert.deepEqual(marksOf(svg), ['A', 'B', 'C', 'R']);
});

test('the two other cases of lesson 3: the same line beside one plane and in the other', () => {
  assert.ok(SOURCE.includes('Does the line {m:r=col(1, 0, 1)+t col(1, 2, 0)} meet the plane {m:2x-y+3z=9}?'));
  assert.ok(SOURCE.includes('The same line {m:r=col(1, 0, 1)+t col(1, 2, 0)} and the plane {m:2x-y+3z=5}.'));
  const line = lineOf([1, 0, 1], [1, 2, 0]);
  const apartPlane = planeOf([2, -1, 3], 9);
  const apart = FIGURES['vector-planes-apart']();
  patchOn(apart, 'plane', apartPlane);
  assert.ok(liesAlong(arrowsOf(apart).find((arrow) => arrow.name === 'l'), line));
  assert.equal(meeting(line, apartPlane).kind, 'parallel');
  const guides = Object.fromEntries([...apart.matchAll(/<line class="guide" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)"/g)]
    .map((found) => [found[1], { from: found[2].split(',').map(Number), vec: found[3].split(',').map(Number) }]));
  const { above } = guides;
  assert.ok(isOnPlane(apartPlane, above.from) && isOnPlane(apartPlane, plus(above.from, above.vec)) && isMultiple(above.vec, line.direction), 'the dashed line is in the plane and parallel to l');
  for (const name of ['upright-1', 'upright-2']) {
    const seen = edgesOf(apart).find((found) => found.name === name);
    const hidden = guides[`${name}-hidden`];
    const top = plus(hidden.from, hidden.vec);
    assert.ok(isOnLine(line, seen.from) && sameVector(seen.to, hidden.from), `${name} starts on l, and its hidden part goes on from the part that is seen`);
    assert.ok(isOnPlane(apartPlane, top) && isMultiple(minus(top, above.from), line.direction), `${name} ends on the dashed line`);
    assert.ok(sameVector(minus(top, seen.from), [0, 0, 4 / 3]), `${name} is upright, and both have the same height`);
    assert.ok(seen.to[2] > seen.from[2] && hidden.vec[2] > 0, `${name}: a part is seen and a part is hidden`);
  }
  assert.deepEqual(marksOf(apart), ['A', 'B']);
  const withinPlane = planeOf([2, -1, 3], 5);
  const within = FIGURES['vector-planes-within']();
  patchOn(within, 'plane', withinPlane);
  const drawn = arrowsOf(within).find((arrow) => arrow.name === 'l');
  assert.ok(liesAlong(drawn, line) && isOnPlane(withinPlane, drawn.from) && isOnPlane(withinPlane, plus(drawn.from, drawn.vec)), 'the line lies in the plane');
});

test('the edge-on picture has the true angle between the planes, twice, and each normal at a right angle to its plane', () => {
  const svg = FIGURES['vector-planes-edge-on']();
  const angleOf = (kind, name) => toDegrees(Number(new RegExp(`data-${kind}="${name}" data-angle="([^"]*)"`).exec(svg)[1]));
  const expected = planeToPlane([2, -2, 1], [2, -2, -1]); // the planes 2x - 2y + z = 4 and 2x - 2y - z = 0
  assert.ok(Math.abs(angleOf('plane', 'first') - angleOf('plane', 'second') - expected) < 1e-3, 'between the planes');
  assert.ok(Math.abs(angleOf('normal', 'first') - angleOf('normal', 'second') - expected) < 1e-3, 'between the normals');
  for (const name of ['first', 'second']) {
    assert.ok(Math.abs(angleOf('normal', name) - angleOf('plane', name) - 90) < 1e-3, name);
    // the drawn line has the slope its data says, so the two axes have the same scale
    const [x1, y1, x2, y2] = new RegExp(`data-plane="${name}"[^>]*><line class="curve" x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"`).exec(svg).slice(1).map(Number);
    assert.ok(Math.abs(toDegrees(Math.atan2(y1 - y2, x2 - x1)) - angleOf('plane', name)) < 0.05, `${name}: as drawn`);
  }
  assert.equal((svg.match(/>\u03b8</g) ?? []).length, 2, 'theta is marked at both angles');
  assert.doesNotMatch([...svg.matchAll(/<(?:title|desc|text)[^>]*>([^<]*)</g)].map((found) => found[1]).join(' '), /38\.9|7\/9/, 'the size of the angle is the worked example below');
});
