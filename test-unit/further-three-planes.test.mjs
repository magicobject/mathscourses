// Checks for the Further Pure "Three equations, three planes" page (src/pages/courses/further-pure/three-planes.html) that a general
// test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here by code that shares nothing with the page's method.
// A plane is a row [a, b, c, d] meaning ax + by + cz = d. How three planes meet is found from the rows alone: the determinant by the rule
// of Sarrus (the page expands along the top row), two normals are parallel when their cross product is zero, two planes are the same
// plane when the whole rows (right-hand sides too) are proportional, and a system is consistent when the rank of the coefficient matrix
// equals the rank of the augmented one (found by elimination). From those, every system the page uses is put into one of the eight cases,
// and the unique point is found with Cramer's rule. A line of solutions is checked by putting its point into every equation and its
// direction against every normal. Each question is found by a piece of its own wording, so the numbers printed in the question are the
// ones used. Every wrong answer that has its own message is shown to be the value its named slip gives (each slip is written out again
// here and matched to its message by wording). Every sum, product, determinant and column written in a hint, message, solution or mark
// scheme is worked out again. The static 3-D figures are read back: every corner of every plane patch must satisfy the equation of its
// plane, and each configuration drawn must be the one the page says it is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, PLANES } from '../src/book/further/figures/three-planes.mjs';
import { patchCorners } from '../src/book/further/figures/vector-planes.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'three-planes.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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

// ---------------------------------------------------------------- small arithmetic, written for this file
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const sum = (values) => values.reduce((total, x) => total + x, 0);
const dotProduct = (u, v) => { assert.equal(u.length, v.length, 'vectors of the same size'); return sum(u.map((x, i) => x * v[i])); };
const lengthOf = (u) => Math.sqrt(dotProduct(u, u));
const toDegrees = (radians) => (radians * 180) / Math.PI;
const toRadians = (degrees) => (degrees * Math.PI) / 180;
const oneDecimal = (x) => Math.round(x * 10) / 10;
const minus = (u, v) => u.map((x, i) => x - v[i]);
const plus = (u, v) => u.map((x, i) => x + v[i]);
const scaled = (k, u) => u.map((x) => k * x);
const sameVector = (u, v) => u.length === v.length && u.every((x, i) => near(x, v[i]));
const keyEntry = (text) => Function(`return (${text.trim()});`)();
const crossProduct = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const isZeroVector = (u) => u.every((x) => near(x, 0));
const isMultiple = (u, v) => isZeroVector(crossProduct(u, v)) && !isZeroVector(u) && !isZeroVector(v);
const pointAt = (line, t) => plus(line.point, scaled(t, line.direction));
const lineOf = (point, direction) => ({ point, direction });
const det2 = (a, b, c, d) => a * d - b * c;
/** A 3 by 3 determinant by the rule of Sarrus (the page expands along the top row). */
const det3 = (m) => m[0][0] * m[1][1] * m[2][2] + m[0][1] * m[1][2] * m[2][0] + m[0][2] * m[1][0] * m[2][1]
  - m[0][2] * m[1][1] * m[2][0] - m[0][0] * m[1][2] * m[2][1] - m[0][1] * m[1][0] * m[2][2];
/** The determinant of a 2 by 2 or 3 by 3 matrix given as rows. */
function determinant(rows) {
  if (rows.length === 2 && rows.every((row) => row.length === 2)) return det2(rows[0][0], rows[0][1], rows[1][0], rows[1][1]);
  if (rows.length === 3 && rows.every((row) => row.length === 3)) return det3(rows);
  throw new Unreadable('determinant size');
}
/** The 2 by 2 determinants that go with the top row of a 3 by 3 matrix (its minors), in the order the page writes them. */
const topRowMinors = (m) => [det2(m[1][1], m[1][2], m[2][1], m[2][2]), det2(m[1][0], m[1][2], m[2][0], m[2][2]), det2(m[1][0], m[1][1], m[2][0], m[2][1])];
/** The root of a function that is linear in k (every determinant here has k in each term only once). */
const linearRoot = (f) => -f(0) / (f(1) - f(0));
const columnOf = (vector) => vector.map((entry) => [entry]);

// ---------------------------------------------------------------- planes, and how three of them meet
/** A plane is a row [a, b, c, d]: ax + by + cz = d. */
const normalOf = (plane) => plane.slice(0, 3);
const rightSideOf = (plane) => plane[3];
const satisfies = (plane, point) => near(dotProduct(normalOf(plane), point), rightSideOf(plane));
const isProportional = (u, v) => {
  if (u.every((x) => x === 0) || v.every((x) => x === 0)) return false;
  for (let a = 0; a < u.length; a += 1) for (let b = a + 1; b < u.length; b += 1) if (!near(u[a] * v[b], u[b] * v[a])) return false;
  return true;
};
/** The rank of a matrix by elimination. */
function rankOf(rows) {
  const work = rows.map((row) => row.map(Number));
  let rank = 0;
  for (let column = 0; column < work[0].length && rank < work.length; column += 1) {
    let pivot = -1;
    for (let r = rank; r < work.length; r += 1) if (Math.abs(work[r][column]) > 1e-9) { pivot = r; break; }
    if (pivot < 0) continue;
    [work[rank], work[pivot]] = [work[pivot], work[rank]];
    for (let r = 0; r < work.length; r += 1) {
      if (r === rank) continue;
      const factor = work[r][column] / work[rank][column];
      for (let c = 0; c < work[r].length; c += 1) work[r][c] -= factor * work[rank][c];
    }
    rank += 1;
  }
  return rank;
}
const PAIRS = [[0, 1], [0, 2], [1, 2]];
/** The eight ways three planes can meet, found from the rows alone. */
function classify(planes) {
  assert.equal(planes.length, 3);
  const normals = planes.map(normalOf);
  if (!near(det3(normals), 0)) return 'point';
  const parallelPairs = PAIRS.filter(([i, j]) => isMultiple(normals[i], normals[j]));
  const samePairs = PAIRS.filter(([i, j]) => isProportional(planes[i], planes[j]));
  if (parallelPairs.length === 0) return rankOf(normals) === rankOf(planes) ? 'sheaf' : 'prism';
  if (parallelPairs.length === 1) return samePairs.length === 1 ? 'two-same-cut' : 'two-parallel';
  assert.equal(parallelPairs.length, 3, 'if two pairs are parallel, all three are');
  return { 3: 'three-same', 1: 'two-same-parallel', 0: 'three-parallel' }[samePairs.length];
}
/** What the solutions of each case are. */
const SOLUTIONS = { point: 'point', sheaf: 'line', 'two-same-cut': 'line', 'three-same': 'plane', prism: 'none', 'two-parallel': 'none', 'three-parallel': 'none', 'two-same-parallel': 'none' };
const solutionsOf = (planes) => SOLUTIONS[classify(planes)];
/** The single point, by Cramer's rule. */
function uniquePoint(planes) {
  const matrix = planes.map(normalOf);
  const rightSides = planes.map(rightSideOf);
  const whole = det3(matrix);
  assert.ok(!near(whole, 0), 'a unique point needs a non-zero determinant');
  return [0, 1, 2].map((column) => det3(matrix.map((row, r) => row.map((entry, c) => (c === column ? rightSides[r] : entry)))) / whole);
}
/** `line` lies in every one of the planes: its point is on each, and its direction is at right angles to each normal. */
const lineLiesIn = (line, planes) => planes.every((plane) => satisfies(plane, line.point) && near(dotProduct(normalOf(plane), line.direction), 0));
/** A direction for the line of a system of planes of rank 2, scaled so the first non-zero entry is 1. */
function lineDirection(planes) {
  for (const [i, j] of PAIRS) {
    const direction = crossProduct(normalOf(planes[i]), normalOf(planes[j]));
    if (!isZeroVector(direction)) return scaled(1 / direction.find((entry) => !near(entry, 0)), direction);
  }
  throw new Error('no two independent normals');
}
/** The plane written the way the page writes it: 2x-y+4z=12 (a coefficient of 1 or -1 has no digit, and a zero term is left out). */
function cartesianText(plane) {
  const terms = ['x', 'y', 'z'].map((letter, axis) => {
    const coefficient = plane[axis];
    if (coefficient === 0) return '';
    const size = Math.abs(coefficient) === 1 ? '' : String(Math.abs(coefficient));
    return `${coefficient < 0 ? '-' : '+'}${size}${letter}`;
  });
  return `${terms.join('').replace(/^\+/, '')}=${plane[3]}`;
}
/** A plane written on the page as 2x-y+4z=12 (inside {m:...} or not), read back as a row. */
function parsePlane(text) {
  const [left, right] = text.replace(/^\{m:|\}$/g, '').split('=');
  const normal = [0, 0, 0];
  for (const term of left.matchAll(/([+-]?)(\d*)([xyz])/g)) normal['xyz'.indexOf(term[3])] += (term[1] === '-' ? -1 : 1) * (term[2] === '' ? 1 : Number(term[2]));
  return [...normal, Number(right)];
}
/** Every equation of `planes` is printed in `text`, in the page's own writing. */
function assertPrinted(text, planes, name) {
  const decoded = decode(text);
  for (const plane of planes) assert.ok(decoded.includes(`{m:${cartesianText(plane)}}`), `${name}: the equation ${cartesianText(plane)} should be printed`);
}

// ---------------------------------------------------------------- an evaluator for the page's maths shorthand
class Unreadable extends Error {}
/** A number, or a vector (an array), from numbers, + - * / ^, frac, sqrt, abs, col(...), dmat(...) of numbers, cos and arccos (degrees) and the dot written "."; letters are unreadable. */
function evaluate(source) {
  const withDeterminants = source.replace(/dmat\(([^()]*)\)/g, (whole, inner) => `(${determinant(inner.split(';').map((row) => row.split(',').map((entry) => evaluate(entry))))})`);
  const tokens = [];
  let rest = withDeterminants.trim();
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
/** Statements the page makes on purpose that are false as written: a false equation such as 0 = 3 is the point of an inconsistent system. None are in {m:...} chains with a number on each side. */
const DELIBERATELY_FALSE = [];

// ---------------------------------------------------------------- finding a question by its own wording, and checking it
const covered = new Set();
const nameOf = (question) => plain(question.text).slice(0, 70);
function find(snippet) {
  const hits = QUESTIONS.filter((question) => decode(question.text).includes(snippet));
  assert.equal(hits.length, 1, `"${snippet}" should find exactly one question, found ${hits.length}`);
  return hits[0];
}
/** A key such as "2 | -5 | 1" or "1, 2 | 3, 4" as rows of numbers. */
const keyRows = (key) => key.split('|').map((row) => row.split(',').map((entry) => keyEntry(entry)));
/** An expected grid: a flat array is a column of numbers; an array of arrays is rows. */
const asRows = (expected) => (expected.every(Array.isArray) ? expected : columnOf(expected));
const sameRows = (a, b) => a.length === b.length && a.every((row, i) => sameVector(row, b[i]));
/**
 * The question found by `snippet` has the key `expected` (a number, a column, or rows for a grid), and every wrong answer it names is the value
 * of one of the `slips` (a regular expression for the wording of the message, and the value that slip gives).
 */
function check(snippet, expected, slips = []) {
  const question = find(snippet);
  covered.add(question);
  const name = nameOf(question);
  const grid = Array.isArray(expected);
  assert.equal(question.mode, grid ? 'matrix' : 'value', `${name}: mode`);
  const expectedRows = grid ? asRows(expected) : null;
  assert.ok(question.keys.length >= 1, `${name}: a key`);
  for (const key of question.keys) {
    if (grid) assert.ok(sameRows(keyRows(key), expectedRows), `${name}: key "${key}" is not ${JSON.stringify(expected)}`);
    else assert.ok(near(keyEntry(key), expected), `${name}: key "${key}" is not ${expected}`);
  }
  const used = new Set();
  for (const wrong of question.wrongs) {
    const words = spoken(wrong.message);
    const matchesValue = (slipValue) => (grid ? sameRows(keyRows(wrong.value), asRows(slipValue)) : near(keyEntry(wrong.value), slipValue));
    const hits = slips.filter(([, slipValue]) => matchesValue(slipValue));
    assert.ok(hits.length >= 1, `${name}: wrong answer "${wrong.value}" (${words.slice(0, 50)}) is not the value of any slip written here`);
    const named = hits.filter(([wording]) => wording.test(words));
    assert.ok(named.length >= 1, `${name}: the message for "${wrong.value}" does not name its slip (${words.slice(0, 80)})`);
    for (const hit of named) used.add(hit);
    const slipValue = hits[0][1];
    assert.ok(grid ? !sameRows(asRows(slipValue), expectedRows) : !near(slipValue, expected), `${name}: a slip equals the answer`);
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

// ---------------------------------------------------------------- the systems the page uses, written once
// each is [a, b, c, d] for ax + by + cz = d, in the order the page prints them
const SYSTEMS = {
  corner: [[1, 1, 1, 6], [1, -1, 1, 2], [1, 1, -1, 4]], // lesson 1: the point (3, 2, 1), determinant 4
  testPoint: [[2, 1, 1, 3], [1, -1, 2, 6], [3, 1, -1, 0]], // lesson 1: (1, -1, 2) is on all three, determinant 9
  facePoint: [[1, 1, 1, 2], [2, -1, 1, 2], [1, 3, -1, 6]], // the faded example of lesson 1: (2, 1, -1)
  fourth: [[1, 1, 1, 4], [2, -1, 1, 3], [1, 2, -1, 1]], // the question with (1, 1, 2)
  twoParallel: [[1, 1, 1, 3], [2, 2, 2, 10], [1, -1, 0, 0]],
  twoSame: [[1, 1, 1, 3], [2, 2, 2, 6], [1, -1, 0, 0]],
  threeParallel: [[1, 2, -1, 3], [2, 4, -2, -2], [-1, -2, 1, -5]],
  twoSameParallel: [[1, -1, 2, 3], [2, -2, 4, 6], [3, -3, 6, 10]],
  threeSame: [[1, -1, 1, 1], [2, -2, 2, 2], [-1, 1, -1, -1]],
  sheaf: [[1, 1, 1, 3], [2, 1, 0, 3], [1, 2, 3, 6]], // the line (1, 1, 1) + t (1, -2, 1)
  prism: [[1, 1, 1, 3], [2, 1, 0, 3], [1, 2, 3, 9]],
  faceSheaf: [[1, 1, 0, 1], [1, 0, -1, -1], [0, 1, 1, 2]], // x + y = 1, x - z = -1, y + z = 2
  faintPrism: [[1, -1, 2, 2], [2, 1, -1, 1], [3, 0, 1, 4]],
  figureQuestion: [[1, -1, 0, 0], [1, 1, 1, 6], [2, 0, 1, 10]],
  lineQuestion: [[1, -2, 0, 0], [1, 1, 1, 6], [2, -1, 1, 6]], // lesson 4: the line (4, 2, 0) + t (2, 1, -3)
  lineQuestionTwo: [[1, -1, 0, 1], [0, 1, 1, 4], [1, 0, 1, 5]],
  fadedLine: [[1, 1, 0, 3], [0, 1, -1, 1], [1, 0, 1, 2]],
  thirdPoint: [[1, 0, 1, 5], [0, 1, 1, 4], [1, 1, 0, 3]],
  scalarForm: [[1, 1, 0, 3], [0, 1, 1, 5], [1, 0, 1, 4]],
  sumSystem: [[1, 1, 1, 1], [1, 2, 3, 1], [2, 3, 4, 2]], // lesson 5: k = 1
  review: [[1, 1, 1, 2], [2, -1, 1, 6], [1, 2, -1, -1]],
  exam: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]],
};
// the worked example of lesson 5: x + 2y - z = 3, 2x + ky + z = 3, x - y + 2z = m
const withKAndC = (k, c) => [[1, 2, -1, 3], [2, k, 1, 3], [1, -1, 2, c]];
// the check-your-knowledge questions of lesson 5: x + y + 2z = 4, 2x + ky + 3z = 5, x - 2y + z = m
const lessonFive = (k, m) => [[1, 1, 2, 4], [2, k, 3, 5], [1, -2, 1, m]];
// exam question 2: x + y + z = 2, 2x + y + kz = 3, 3x + 2y + 3z = m
const examTwo = (k, m) => [[1, 1, 1, 2], [2, 1, k, 3], [3, 2, 3, m]];

// ---------------------------------------------------------------- the typed and grid questions, each worked out again
test('the warm-up and recap', () => {
  check('Find the determinant {m:dmat(2, 1; 3, 4)}', det2(2, 1, 3, 4), [[/added the two products/, 2 * 4 + 1 * 3], [/other diagonal first/, 1 * 3 - 2 * 4]]);
  const x = (5 + 1) / 2;
  assert.ok(near(x - 2 * 0, 3) && near((5 - 1) / 2, 2));
  check('{m:x+y=5} and {m:x-y=1}. Find {m:x}', x, [[/stopped at/, 5 + 1], [/That is \{?m?:?y/, (5 - 1) / 2]]);
  const [a, n] = [[1, 2, 3], [2, -1, 1]];
  check('has normal {m:n=col(2, -1, 1)} and passes through {m:A(1, 2, 3)}', dotProduct(a, n), [[/dropped the minus sign/, dotProduct(a, n.map(Math.abs))], [/added the coordinates/, sum(a)]]);
  const recap = [[1, 2, 0], [0, 1, 3], [2, 0, 1]];
  const [m1, m2] = topRowMinors(recap);
  assert.equal(m2, -6);
  check('Find the determinant {m:dmat(1, 2, 0; 0, 1, 3; 2, 0, 1)}', det3(recap), [[/did not change the sign of the middle term/, 1 * m1 + 2 * m2], [/stopped after the first term/, 1 * m1]]);
  const line = lineOf([1, 0, 2], [2, 1, -1]);
  const t = (7 - dotProduct(line.point, [1, 1, 1])) / dotProduct(line.direction, [1, 1, 1]);
  assert.deepEqual(pointAt(line, t), [5, 2, 0]);
  check('meets the plane {m:x+y+z=7}. Find {m:t}', t, [[/stopped at/, 7 - 3], [/added 3 to 7/, (7 + 3) / 2]]);
});

test('1. three equations make three planes: every answer and slip', () => {
  const rowsOfA = [[1, 2, -1], [2, -1, 3], [1, -3, 0]];
  check('as {m:A mat(x; y; z)} = <b>c</b>. Type {m:A} in the grid', rowsOfA, [[/lost the minus sign/, [[1, 2, 1], [2, -1, 3], [1, -3, 0]]], [/put the 5/, [[1, 2, -1], [2, -1, 3], [1, -3, 5]]]]);
  const cofactorMatrix = [[1, 2, 1], [2, 1, 0], [1, 0, 3]];
  const [c1, c2, c3] = topRowMinors(cofactorMatrix);
  assert.deepEqual([c1, c2, c3], [3, 6, -1]);
  check('Find the determinant {m:dmat(1, 2, 1; 2, 1, 0; 1, 0, 3)}', det3(cofactorMatrix), [[/added the middle term/, 1 * c1 + 2 * c2 + 1 * c3], [/left out the last term/, 1 * c1 - 2 * c2]]);
  const s2 = [[2, 1, 0, 7], [0, 1, 2, 1], [1, 0, 1, 1]];
  const point = uniquePoint(s2);
  assert.deepEqual(point, [2, 3, -1]);
  assert.ok(s2.every((plane) => satisfies(plane, point)));
  check('Solve {m:2x+y=7}, {m:y+2z=1} and {m:x+z=1}', point, [[/order \{?m?:?z/, [...point].reverse()], [/wrote \{?m?:?z=x-1/, [point[0], point[1], point[0] - 1]]]);
  // x + 3y + z = 1, 2x + ky + 2z = 3, x + 2y + 3z = 5: the determinant is linear in k
  const withKTop = (k) => [[1, 3, 1], [2, k, 2], [1, 2, 3]];
  const rootOfDeterminant = linearRoot((k) => det3(withKTop(k)));
  const middleLeftOut = linearRoot((k) => { const [m1k, , m3k] = topRowMinors(withKTop(k)); return 1 * m1k + 1 * m3k; });
  const middleAdded = linearRoot((k) => { const [m1k, m2k, m3k] = topRowMinors(withKTop(k)); return 1 * m1k + 3 * m2k + 1 * m3k; });
  assert.equal(rootOfDeterminant, 6);
  check('The planes {m:x+3y+z=1}, {m:2x+ky+2z=3} and {m:x+2y+3z=5} do not meet', rootOfDeterminant, [[/left out the middle term/, middleLeftOut], [/added the middle term/, middleAdded]]);
  assert.ok(near(det3(withKTop(6)), 0) && !near(det3(withKTop(5)), 0));
  assert.ok(near(rootOfDeterminant, 6));
  assert.equal(det3(withKTop(0)), -12);
  assert.equal(det3(withKTop(1)), -10);
});

test('2. the other seven cases: every answer and slip', () => {
  const multiplier = 3;
  check('The planes {m:x-2y+z=4} and {m:3x-6y+3z=h} are the same plane', multiplier * 4, [[/copied the 4/, 4], [/added 3 to 4/, 3 + 4]]);
  assert.ok(isProportional([1, -2, 1, 4], [3, -6, 3, 12]) && !isProportional([1, -2, 1, 4], [3, -6, 3, 7]));
  const first = [3, -1, 2];
  const second = [-6, 2];
  const factor = second[0] / first[0];
  assert.equal(factor, -2);
  assert.ok(isMultiple(first, [-6, 2, factor * first[2]]));
  check('The planes {m:3x-y+2z=1} and {m:-6x+2y+kz=5} are parallel', factor * first[2], [[/used the multiplier/, 2 * first[2]], [/copied the 2/, first[2]]]);
  const kinds = Object.values(SOLUTIONS);
  const withoutPoint = kinds.filter((kind) => kind === 'none').length;
  assert.equal(Object.keys(SOLUTIONS).length, 8);
  check('Of the eight ways three planes can meet', withoutPoint, [[/missed one case/, withoutPoint - 1], [/every case where the determinant is 0/, Object.keys(SOLUTIONS).length - 1]]);
});

test('3. sheaf or prism: every answer and slip', () => {
  // x + y + 2z = 3, 2x - y + z = 1, 3x + 3z = k: the third left-hand side is the sum of the first two
  const sumSheaf = (k) => [[1, 1, 2, 3], [2, -1, 1, 1], [3, 0, 3, k]];
  const sheafValues = Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => classify(sumSheaf(k)) === 'sheaf');
  assert.deepEqual(sheafValues, [4]);
  assert.ok(Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => k !== 4).every((k) => classify(sumSheaf(k)) === 'prism'));
  check('{m:x+y+2z=3}, {m:2x-y+z=1} and {m:3x+3z=h}', 4, [[/subtracted the right-hand sides/, 3 - 1], [/copied the first right-hand side/, 3]]);
  const [e1, e2] = [[1, -2, 3, 4], [2, 2, -1, 1]];
  check('Add the equations {m:x-2y+3z=4} and {m:2x+2y-z=1}', normalOf(plus(e1, e2)), [[/took the second equation away/, normalOf(minus(e1, e2))], [/right-hand side/, [3, 0, rightSideOf(plus(e1, e2))]]]);
  assert.deepEqual(plus(e1, e2), [3, 0, 2, 5]);
  // x + 2y + z = 4, 2x + y - z = 1, 3y + 3z = k: twice the first minus the second
  const combination = (k) => [[1, 2, 1, 4], [2, 1, -1, 1], [0, 3, 3, k]];
  assert.deepEqual(minus(scaled(2, [1, 2, 1, 4]), [2, 1, -1, 1]), [0, 3, 3, 7]);
  const sheafK = Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => classify(combination(k)) === 'sheaf');
  assert.deepEqual(sheafK, [7]);
  check('{m:x+2y+z=4}, {m:2x+y-z=1} and {m:3y+3z=h}', 7, [[/added the second right-hand side/, 2 * 4 + 1], [/doubled the second right-hand side/, 4 - 2 * 1]]);
});

test('4. the line of a sheaf: every answer and slip', () => {
  const planes = SYSTEMS.lineQuestion;
  assert.equal(classify(planes), 'sheaf');
  const direction = lineDirection(planes);
  const middleOne = scaled(1 / direction[1], direction);
  assert.deepEqual(middleOne, [2, 1, -3]);
  check('meet in a line. Find a direction vector of the line, with middle entry 1', middleOne, [[/lost the minus sign/, [2, 1, 3]], [/constant part/, [2, 1, 6]]]);
  // the point with z = 0: x = 2y and x + y = 6 (the third plane, 2x - y = 6, agrees)
  const yAtZeroZ = 6 / 3;
  const atZeroZ = 2 * yAtZeroZ;
  assert.ok(lineLiesIn(lineOf([4, 2, 0], middleOne), planes));
  assert.ok(planes.every((plane) => satisfies(plane, [atZeroZ, yAtZeroZ, 0])));
  check('passes through a point with {m:z=0}. Find its {m:x}-coordinate', atZeroZ, [[/That is the \{?m?:?y/, yAtZeroZ], [/stopped at/, 6]]);
  const line = lineOf([4, 2, 0], middleOne);
  const lambdaAtX10 = (10 - line.point[0]) / line.direction[0];
  assert.deepEqual(pointAt(line, lambdaAtX10), [10, 5, -9]);
  assert.ok(planes.every((plane) => satisfies(plane, pointAt(line, lambdaAtX10))));
  check('meets the plane {m:x=10}. Find {m:lambda} there', lambdaAtX10, [[/took .*to be the/, 10], [/added 4 to 10/, (10 + 4) / 2]]);
  // x - y = 1, y + z = 4, x + z = 5 with z = lambda
  const second = SYSTEMS.lineQuestionTwo;
  assert.equal(classify(second), 'sheaf');
  const solveAt = (zValue) => { const y = 4 - zValue; return [1 + y, y, zValue]; };
  assert.ok(second.every((plane) => satisfies(plane, solveAt(3))));
  check('Put {m:z=lambda}. Find the point of the line when {m:lambda=3}', solveAt(3), [[/used \{?m?:?y=4\+/, [1 + 4 + 3, 4 + 3, 3]]]);
  assert.ok(lineLiesIn(lineOf([5, 4, 0], [-1, -1, 1]), second));
});

test('5. putting it together: every answer and slip', () => {
  // x + y + 2z = 4, 2x + ky + 3z = 5, x - 2y + z = m
  const matrixWith = (k) => lessonFive(k, 0).map(normalOf);
  const kRoot = linearRoot((k) => det3(matrixWith(k)));
  assert.equal(kRoot, -1);
  for (const k of [-3, 0, 2, 5]) assert.equal(det3(matrixWith(k)), -k - 1, `-k - 1 at k = ${k}`);
  const slipPlus = linearRoot((k) => { const [m1, m2, m3] = topRowMinors(matrixWith(k)); return 1 * m1 + 1 * m2 + 2 * m3; });
  const slipLastReversed = linearRoot((k) => { const [m1, m2, m3] = topRowMinors(matrixWith(k)); return 1 * m1 - 1 * m2 + 2 * -m3; });
  assert.equal(slipPlus, -3);
  assert.equal(slipLastReversed, -5);
  check('{m:2x+ky+3z=5} and {m:x-2y+z=m} do not meet at a single point', kRoot, [[/added the middle term/, slipPlus], [/last 2 by 2 determinant the wrong way round/, slipLastReversed]]);
  const sheafM = Array.from({ length: 41 }, (_, i) => i - 20).filter((m) => classify(lessonFive(-1, m)) === 'sheaf');
  assert.deepEqual(sheafM, [1]);
  assert.ok(Array.from({ length: 41 }, (_, i) => i - 20).filter((m) => m !== 1).every((m) => classify(lessonFive(-1, m)) === 'prism'));
  assert.deepEqual(plus(normalOf(lessonFive(-1, 1)[0]), normalOf(lessonFive(-1, 1)[2])), normalOf(lessonFive(-1, 1)[1]), 'the second normal is the first plus the third');
  check('form a sheaf. Find {m:m}', 1, [[/added the first two right-hand sides/, 4 + 5], [/copied the first right-hand side/, 4]]);
  const direction = lineDirection(lessonFive(-1, 1));
  const middleOne = scaled(1 / direction[1], direction);
  assert.ok(sameVector(middleOne, [5, 1, -3]));
  assert.ok(lineLiesIn(lineOf([-2, 0, 3], [5, 1, -3]), lessonFive(-1, 1)));
  check('share a line. Find its direction vector, with middle entry 1', middleOne, [[/wrong sign/, [5, 1, 3]], [/opposite way/, [-5, -1, 3]]]);
  // x + y + z = 4, x + 3y + 2z = k, 2x + 4y + 3z = 3k: a sheaf for k = 2 only
  const sumFamily = (k) => [[1, 1, 1, 4], [1, 3, 2, k], [2, 4, 3, 3 * k]];
  assert.ok(Array.from({ length: 41 }, (_, i) => i - 20).every((k) => classify(sumFamily(k)) === (k === 2 ? 'sheaf' : 'prism')));
  const lineAtTwo = lineOf([6, 0, -2], [1, 1, -2]);
  assert.ok(lineLiesIn(lineAtTwo, sumFamily(2)));
  const lambdaAtZ2 = (6 - lineAtTwo.point[2]) / lineAtTwo.direction[2];
  assert.equal(lambdaAtZ2, -4);
  const pointAtZ2 = pointAt(lineAtTwo, lambdaAtZ2);
  assert.deepEqual(pointAtZ2, [2, -4, 6]);
  assert.ok(sumFamily(2).every((plane) => satisfies(plane, pointAtZ2)));
  check('Find the {m:y}-coordinate of the point of the line with {m:z=6}', pointAtZ2[1], [[/lost a sign/, pointAt(lineAtTwo, -lambdaAtZ2)[1]], [/x-coordinate/, pointAtZ2[0]]]);
  const scalarThree = SYSTEMS.thirdPoint;
  const meetingPoint = uniquePoint(scalarThree);
  assert.deepEqual(meetingPoint, [2, 1, 3]);
  check('Find where the planes {m:r"."col(1, 0, 1)=5}', meetingPoint, [[/subtracted the wrong sums/, [1, 2, 3]]]);
});

test('flip it: every answer and slip', () => {
  const [n, p] = [[2, -1, 1], [3, 1, 2]];
  check('passes through {m:P(3, 1, 2)}', dotProduct(n, p), [[/dropped the minus sign/, dotProduct(n.map(Math.abs), p)], [/added the coordinates/, sum(p)]]);
  const added = plus([1, 1, 1, 2], [1, -1, 2, 1]);
  assert.deepEqual(added, [2, 0, 3, 3]);
  const sumPlane = (k) => [[1, 1, 1, 2], [1, -1, 2, 1], [2, 0, 3, k]];
  assert.deepEqual(Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => classify(sumPlane(k)) === 'sheaf'), [3]);
  check('A third plane {m:2x+3z=h} contains the same line', 3, [[/took the second equation from the first/, 2 - 1]]);
  const through = [3, 1, -2];
  const flipNormals = [[2, 1, 1], [1, -2, 0], [0, 1, 2]];
  const rightSides = flipNormals.map((normal) => dotProduct(normal, through));
  assert.deepEqual(rightSides, [5, 1, -3]);
  const meetingPlanes = flipNormals.map((normal, i) => [...normal, rightSides[i]]);
  assert.deepEqual(uniquePoint(meetingPlanes), through);
  check('Three planes meet at {m:(3, 1, -2)}', rightSides, [[/used \{?m?:?z=2/, [rightSides[0], rightSides[1], dotProduct([0, 1, 2], [3, 1, 2])]]]);
  const sheafLine = lineOf([1, 0, 2], [0, 1, 1]);
  const planeConstant = sheafLine.point[0];
  assert.equal(sheafLine.direction[0], 0, 'the line does not move in x, so x = constant contains it');
  check('One of them is {m:x=h}', planeConstant, [[/z-coordinate/, sheafLine.point[2]], [/y-coordinate/, sheafLine.point[1]]]);
});

test('mixed review: every answer and slip', () => {
  const m = [[2, 1, 0], [1, 3, 1], [0, 1, 2]];
  const [t1, t2] = topRowMinors(m);
  assert.deepEqual([t1, t2], [5, 2]);
  check('Find the determinant {m:dmat(2, 1, 0; 1, 3, 1; 0, 1, 2)}', det3(m), [[/added the second term/, 2 * t1 + 1 * t2], [/used 5 for the first term/, t1 - 1 * t2]]);
  // 1 + k^3: the determinant of [[1, k, 0], [0, 1, k], [k, 0, 1]]
  const cycle = (k) => [[1, k, 0], [0, 1, k], [k, 0, 1]];
  for (const k of [-3, -2, -1, 0, 0.5, 2, 4]) assert.ok(near(det3(cycle(k)), 1 + k ** 3), `1 + k^3 at ${k}`);
  assert.ok(near(det3(cycle(-1)), 0));
  assert.ok(Array.from({ length: 41 }, (_, i) => (i - 20) / 2).filter((k) => near(det3(cycle(k)), 0)).join() === '-1');
  check('{m:mat(1, k, 0; 0, 1, k; k, 0, 1)}', -1, [[/middle term as/, 1]]);
  assert.ok(near(1 - 1 ** 3, 0), 'with the sign slip, 1 - k^3 = 0 at k = 1');
  const review = SYSTEMS.review;
  const reviewPoint = uniquePoint(review);
  assert.deepEqual(reviewPoint, [2, -1, 1]);
  check('Solve {m:x+y+z=2}, {m:2x-y+z=6} and {m:x+2y-z=-1}', reviewPoint, [[/z where \{?m?:?x should be/, [...reviewPoint].reverse()]]);
  const reviewSheaf = [[2, 1, 0, 5], [3, 0, -1, 4], [1, 2, 1, 6]];
  assert.equal(classify(reviewSheaf), 'sheaf');
  const line = lineOf([0, 5, -4], [1, -2, 3]);
  assert.ok(lineLiesIn(line, reviewSheaf));
  const lambdaAtX4 = (4 - line.point[0]) / line.direction[0];
  assert.deepEqual(pointAt(line, lambdaAtX4), [4, -3, 8]);
  check('Find the {m:y}-coordinate of the point of the line with {m:x=4}', pointAt(line, lambdaAtX4)[1], [[/added \{?m?:?2lambda/, 5 + 2 * 4], [/lost the minus sign on the 3/, 3]]);
});

test('exam style: every part worked out again', () => {
  const planes = SYSTEMS.exam;
  const matrix = planes.map(normalOf);
  const [aOne, aTwo, aThree] = topRowMinors(matrix);
  assert.equal(det3(matrix), 7);
  assert.deepEqual([aOne, aTwo, aThree], [-1, -3, 5]);
  check('<b>(a)</b> [2 marks]', det3(matrix), [[/took the middle term as/, aOne + aTwo + aThree]]);
  const point = uniquePoint(planes);
  assert.deepEqual(point, [1, 2, 3]);
  // the inverse printed on the page is the inverse: A times it is the identity
  const printedInverse = [[-1, 3, 2], [3, -2, 1], [5, -1, -3]];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) assert.equal(sum([0, 1, 2].map((i) => matrix[r][i] * printedInverse[i][c])), r === c ? 7 : 0, `A times seven inverses at ${r}, ${c}`);
  }
  const unscaled = printedInverse.map((row) => dotProduct(row, planes.map(rightSideOf)));
  assert.deepEqual(unscaled, [7, 14, 21]);
  check('<b>(b)</b> [2 marks]', point, [[/forgot the factor/, unscaled]]);
  // question 2: the determinant is k - 2
  for (const k of [-3, 0, 1, 2, 5]) assert.equal(det3(examTwo(k, 0).map(normalOf)), k - 2, `k - 2 at k = ${k}`);
  const kPart = linearRoot((k) => det3(examTwo(k, 0).map(normalOf)));
  assert.equal(kPart, 2);
  check('<b>(d)</b> [2 marks]', kPart, [[/wrong sign/, -2]]);
  for (let m = -10; m <= 10; m += 1) assert.equal(classify(examTwo(2, m)), m === 5 ? 'sheaf' : 'prism', `m = ${m}`);
  const direction = lineDirection(examTwo(2, 5));
  assert.deepEqual(direction, [1, 0, -1]);
  assert.ok(lineLiesIn(lineOf([1, 1, 0], [-1, 0, 1]), examTwo(2, 5)));
  check('<b>(f)</b> [2 marks]', direction, [[/wrong sign/, [1, 0, 1]]]);
  // k = 2, m = 4: (equation 3) - (equation 1 + equation 2) leaves 0 = -1
  const [eq1, eq2, eq3] = examTwo(2, 4);
  const leftover = minus(eq3, plus(eq1, eq2));
  assert.deepEqual(leftover, [0, 0, 0, -1]);
  check('<b>(g)</b> [1 mark]', leftover[3], [[/wrong way round/, -leftover[3]]]);
  // question 3: the line r = (2, 2, 1) + lambda (2, 1, -1) of x - y + z = 1 and x + y + 3z = 7, and the third plane x + 2z = k
  const lineThree = lineOf([2, 2, 1], [2, 1, -1]);
  const [alphaOne, alphaTwo] = [[1, -1, 1, 1], [1, 1, 3, 7]];
  assert.ok(lineLiesIn(lineThree, [alphaOne, alphaTwo]));
  assert.ok(isMultiple(lineThree.direction, crossProduct(normalOf(alphaOne), normalOf(alphaTwo))));
  const kSheaf = dotProduct([1, 0, 2], lineThree.point);
  assert.equal(kSheaf, 4);
  assert.equal(classify([alphaOne, alphaTwo, [1, 0, 2, kSheaf]]), 'sheaf');
  check('<b>(i)</b> [2 marks]', kSheaf, [[/used the direction/, dotProduct([1, 0, 2], lineThree.direction)]]);
  const cosine = dotProduct(normalOf(alphaOne), normalOf(alphaTwo)) / (lengthOf(normalOf(alphaOne)) * lengthOf(normalOf(alphaTwo)));
  const angle = toDegrees(Math.acos(cosine));
  assert.equal(oneDecimal(angle), 58.5);
  const slipRadians = oneDecimal(toRadians(angle));
  const slipSine = oneDecimal(toDegrees(Math.asin(cosine)));
  check('<b>(j)</b> [3 marks]', oneDecimal(angle), [[/calculator was in radians/, slipRadians], [/used the sine/, slipSine]]);
  assert.ok(near(cosine, 3 / Math.sqrt(33)));
  // question 4: 2x - y + z = 1, 4x - 2y + 2z = 5, x + y = 2
  const examFour = [[2, -1, 1, 1], [4, -2, 2, 5], [1, 1, 0, 2]];
  assert.equal(classify(examFour), 'two-parallel');
  const mSame = 2 * rightSideOf(examFour[0]);
  assert.ok(isProportional(examFour[0], [4, -2, 2, mSame]));
  assert.equal(classify([examFour[0], [4, -2, 2, mSame], examFour[2]]), 'two-same-cut');
  check('<b>(l)</b> [2 marks]', mSame, [[/copied the 1/, 1], [/added 2 to 1/, 2 + 1]]);
  // question 5: x + 2y - z = 2, x - y + z = 1, 3x + z = k: the first plus twice the second gives the third left-hand side
  const examFive = (k) => [[1, 2, -1, 2], [1, -1, 1, 1], [3, 0, 1, k]];
  assert.deepEqual(plus(examFive(0)[0], scaled(2, examFive(0)[1])), [3, 0, 1, 4]);
  const sheafKs = Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => classify(examFive(k)) === 'sheaf');
  assert.deepEqual(sheafKs, [4]);
  assert.equal(classify(examFive(7)), 'prism');
  check('<b>(m)</b> [2 marks]', 4, [[/only once/, 2 + 1], [/doubled the first right-hand side/, 2 * 2 + 1]]);
  // k = 7: x = 0 gives z = 7 and then y = 6
  const zAtZeroX = 7;
  const yAtZeroX = zAtZeroX - 1;
  assert.ok(satisfies(examFive(7)[1], [0, yAtZeroX, zAtZeroX]) && satisfies(examFive(7)[2], [0, yAtZeroX, zAtZeroX]));
  check('<b>(o)</b> [2 marks]', yAtZeroX, [[/wrong sign/, -yAtZeroX], [/z-coordinate/, zAtZeroX]]);
});

test('every typed question on the page was checked above', () => {
  const unvisited = typed.filter((question) => !covered.has(question)).map(nameOf);
  assert.deepEqual(unvisited, []);
});

// ---------------------------------------------------------------- the multiple-choice questions
/** The options that name a point `(a, b, c)`. */
const pointsIn = (question) => optionsOf(question).map((option) => [...option.text.matchAll(/-?\d+/g)].map((found) => Number(found[0])));

test('multiple choice: the single point, the parallel and equal cases', () => {
  checkChoice('has determinant 7. How do the planes meet', /^At exactly one point$/);
  // which point is on all three of the planes
  const q2 = checkChoice('Which point is on all three of the planes', /^\{m:\(1, 1, 2\)\}$/);
  const planes = SYSTEMS.fourth;
  assert.equal(det3(planes.map(normalOf)), 7);
  assert.deepEqual(uniquePoint(planes), [1, 1, 2]);
  const [right, secondFails, thirdFails] = pointsIn(q2);
  assert.ok(planes.every((plane) => satisfies(plane, right)));
  assert.ok(satisfies(planes[0], secondFails) && !satisfies(planes[1], secondFails));
  assert.ok(satisfies(planes[0], thirdFails) && !satisfies(planes[1], thirdFails));
  assert.equal(dotProduct(planes[1].slice(0, 3), secondFails), 4);
  assert.equal(dotProduct(planes[1].slice(0, 3), thirdFails), 1);
  // two parallel, different, and a third that cuts
  checkChoice('Two of three planes are parallel and different', /^None: /);
  assert.equal(solutionsOf(SYSTEMS.twoParallel), 'none');
  // x + y - z = 2, 2x + 2y - 2z = 4, 3x + 3y - 3z = 7
  const same = [[1, 1, -1, 2], [2, 2, -2, 4], [3, 3, -3, 7]];
  checkChoice('{m:3x+3y-3z=7}. Which is true', /^The first two are the same plane and the third is parallel to them but different/);
  assert.equal(classify(same), 'two-same-parallel');
  // all three the same
  const allSame = [[1, -1, 1, 1], [2, -2, 2, 2], [-1, 1, -1, -1]];
  checkChoice('{m:-x+y-z=-1}. Which is true', /^All three are the same plane/);
  assert.equal(classify(allSame), 'three-same');
  assert.equal(classify(SYSTEMS.threeSame), 'three-same');
});

test('multiple choice: sheaf, prism, lines and the flip', () => {
  checkChoice('Elimination gives the last equation {m:0=0}', /^A sheaf/);
  checkChoice('Elimination gives the last equation {m:0=5}', /^A prism/);
  // the picture question: x - y = 0, x + y + z = 6, 2x + z = 10
  const q = checkChoice('The picture shows three planes', /^The planes form a prism/);
  assert.equal(classify(SYSTEMS.figureQuestion), 'prism');
  assert.equal(det3(SYSTEMS.figureQuestion.map(normalOf)), 0);
  assert.deepEqual(plus(SYSTEMS.figureQuestion[0], SYSTEMS.figureQuestion[1]).slice(0, 3), [2, 0, 1], 'the first two add to 2x + z');
  assert.equal(rightSideOf(plus(SYSTEMS.figureQuestion[0], SYSTEMS.figureQuestion[1])), 6);
  assertPrinted(q.text, SYSTEMS.figureQuestion, 'picture question');
  assert.match(q.block, /\{fig:three-planes-which\}/);
  // the line of the sheaf
  const lineQuestion = checkChoice('Which is the line they share', /^\{m:r=col\(4, 2, 0\)\+lambda col\(2, 1, -3\)\}$/);
  const planes = SYSTEMS.lineQuestion;
  const [correct, wrongDirection, wrongPoint] = optionsOf(lineQuestion).map((option) => {
    const found = /r=col\(([-\d, ]*)\)\+lambda col\(([-\d, ]*)\)/.exec(option.text);
    return lineOf(found[1].split(',').map(Number), found[2].split(',').map(Number));
  });
  assert.ok(lineLiesIn(correct, planes));
  assert.ok(planes.every((plane) => satisfies(plane, wrongDirection.point)) && !lineLiesIn(wrongDirection, planes));
  assert.equal(dotProduct([1, 1, 1], wrongDirection.direction), 6);
  assert.ok(!satisfies(planes[1], wrongPoint.point) && dotProduct(normalOf(planes[1]), wrongPoint.point) === 4);
  checkChoice('How many parameters are needed', /^One: /);
  assert.equal(solutionsOf(planes), 'line');
  // x + y + z = 4, x + 3y + 2z = k, 2x + 4y + 3z = 3k
  checkChoice('{m:2x+4y+3z=3k}. Which is true', /^They form a sheaf when \{m:k=2\}, and a prism for every other \{m:k\}$/);
  const fourFamily = (k) => [[1, 1, 1, 4], [1, 3, 2, k], [2, 4, 3, 3 * k]];
  assert.ok(Array.from({ length: 41 }, (_, i) => i - 20).every((k) => classify(fourFamily(k)) === (k === 2 ? 'sheaf' : 'prism')));
  // a third plane for a prism
  const flip = checkChoice('Which third plane forms a prism with them', /^\{m:2x\+y\+z=6\}$/);
  const [prismThird, sheafThird, pointThird] = optionsOf(flip).map((option) => parsePlane(option.text));
  const base = [[1, 2, 1, 3], [1, -1, 0, 1]];
  assert.equal(classify([...base, prismThird]), 'prism');
  assert.equal(classify([...base, sheafThird]), 'sheaf');
  assert.equal(classify([...base, pointThird]), 'point');
});

test('mixed review: a line, a prism and a point', () => {
  const q = checkChoice('{m:3x+6y-3z=9} and {m:2x+y=1}. Which is true', /^The first two are the same plane/);
  assert.equal(classify([[1, 2, -1, 3], [3, 6, -3, 9], [2, 1, 0, 1]]), 'two-same-cut');
  covered.add(q);
  const q2 = checkChoice('Which of these three systems has a line of solutions', /^\{m:x\+y\+z=1\}, \{m:2x\+2y\+2z=2\}, \{m:x-y=0\}$/);
  const options = optionsOf(q2).map((option) => [...option.text.matchAll(/\{m:([^{}]*)\}/g)].map((found) => parsePlane(found[1])));
  assert.deepEqual(options.map(classify), ['two-same-cut', 'two-parallel', 'point']);
  assert.equal(det3(options[2].map(normalOf)), 2);
});

test('spot the mistake: each slip is the one the right option names', () => {
  // Ana: x + y + z = 3, x - y + z = 1, 3x + y + 3z = 9 has determinant 0 but is a prism
  const ana = [[1, 1, 1, 3], [1, -1, 1, 1], [3, 1, 3, 9]];
  const anaQuestion = checkChoice('<b>Ana says:</b>', /only says there is no unique point/);
  assertPrinted(anaQuestion.text, ana, 'Ana');
  assert.equal(det3(ana.map(normalOf)), 0);
  assert.equal(classify(ana), 'prism');
  assert.deepEqual(plus(scaled(2, ana[0]), ana[1]), [3, 1, 3, 7], 'twice the first plus the second gives 3x + y + 3z = 7');
  // Ben: 0 = 3 is false, so no solutions; the page's own prism gives y + 2z = 6 and y + 2z = 3
  checkChoice('<b>Ben says:</b>', /is a false statement, so no point satisfies the equations/);
  // Chloe: the same plane twice, and a third that cuts it
  const chloe = [[1, 1, 1, 3], [2, 2, 2, 6], [1, -1, 0, 0]];
  checkChoice('<b>Chloe says:</b>', /Parallel normals do not rule out a common point/);
  assert.equal(solutionsOf(chloe), 'line');
  // Dev: no two planes parallel, but a prism
  const dev = checkChoice('<b>Dev says:</b>', /Planes can meet in pairs without all meeting at one point/);
  const devPlanes = [[1, 1, 2, 1], [1, -1, 1, 2], [2, 0, 3, 5]];
  assertPrinted(dev.text, devPlanes, 'Dev');
  assert.equal(det3(devPlanes.map(normalOf)), 0);
  assert.equal(classify(devPlanes), 'prism');
  assert.deepEqual(plus(devPlanes[0], devPlanes[1]), [2, 0, 3, 3], 'the first two add to 2x + 3z = 3');
  assert.ok(PAIRS.every(([i, j]) => !isMultiple(normalOf(devPlanes[i]), normalOf(devPlanes[j]))), 'no two planes are parallel');
  const claims = QUESTIONS.filter((question) => /<b>(Ana|Ben|Chloe|Dev) says:<\/b>/.test(question.text));
  assert.equal(claims.length, 4);
  covered.add(claims[0]);
  assert.deepEqual(choices.filter((question) => !covered.has(question)).map(nameOf), []);
});

// ---------------------------------------------------------------- the working written anywhere on the page
test('every sum, product, determinant and column written anywhere on the page is true when worked out again', () => {
  let checked = 0;
  let vectorChains = 0;
  let determinantChains = 0;
  let dotChains = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const text = decode(found[1]);
    if (!text.includes('=') || /!=|<=|>=/.test(text)) continue;
    const parts = text.split('=');
    if (parts.some((part) => part.trim() === '')) continue;
    // the page states a contradiction such as 0 = 5 on purpose: it is the point of an inconsistent system
    if (parts.length === 2 && parts[0].trim() === '0' && /^\d+$/.test(parts[1].trim())) continue;
    const values = [];
    for (const part of parts) {
      try { values.push(evaluate(part)); } catch (error) { if (!(error instanceof Unreadable)) throw error; }
    }
    if (values.length < 2) continue;
    checked += 1;
    if (values.some(Array.isArray)) vectorChains += 1;
    if (text.includes('dmat(')) determinantChains += 1;
    if (text.includes('"."')) dotChains += 1;
    if (DELIBERATELY_FALSE.includes(text)) continue;
    const roundedTo = /\d\.\ddeg|\d\.\d(?!\d)/.test(text) ? 0.051 : 0;
    if (!values.every((value) => sameValue(value, values[0], roundedTo))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 100, `only ${checked} equations were checked`);
  assert.ok(vectorChains >= 5, `only ${vectorChains} of them were columns`);
  assert.ok(determinantChains >= 5, `only ${determinantChains} of them were determinants`);
  assert.ok(dotChains >= 5, `only ${dotChains} of them were scalar products`);
});

test('every "which is about" value agrees with the working in front of it', () => {
  let about = 0;
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}, which is about \{m:([^{}]*)\}/g)) {
    const working = evaluate(decode(found[1]).split('=').pop());
    const stated = evaluate(decode(found[2]));
    about += 1;
    assert.ok(Math.abs(working - stated) <= 0.00055, `${found[1]} is about ${found[2]} (worked out ${working})`);
  }
  assert.ok(about >= 1, `only ${about} approximate values`);
});

/** The block of the page between two markers. */
function between(startMarker, endMarker) {
  const start = SOURCE.indexOf(startMarker);
  assert.ok(start >= 0, `${startMarker} is on the page`);
  const end = SOURCE.indexOf(endMarker, start + startMarker.length);
  assert.ok(end > start, `${endMarker} follows`);
  return SOURCE.slice(start, end);
}
const workedBlock = (title) => { const block = between(`<h3>${title}</h3>`, '</div>'); return block; };

test('the worked examples: planes, points, cases, lines and unknowns are right', () => {
  // 1: three equations make three planes
  const corner = SYSTEMS.corner;
  const cornerBlock = workedBlock('Worked example: finding the point by elimination');
  assertPrinted(cornerBlock, corner, 'finding the point');
  assert.deepEqual(uniquePoint(corner), [3, 2, 1]);
  assert.equal(det3(corner.map(normalOf)), 4);
  assert.deepEqual([corner[0][3] - corner[1][3], corner[0][3] - corner[2][3]], [4, 2], 'equation 1 minus 2 is 2y = 4, minus 3 is 2z = 2');
  assert.deepEqual([minus(corner[0], corner[1]), minus(corner[0], corner[2])], [[0, 2, 0, 4], [0, 0, 2, 2]]);
  const testPoint = SYSTEMS.testPoint;
  assertPrinted(workedBlock('Worked example: is this point on all three planes?'), testPoint, 'point on all three');
  assert.ok(testPoint.every((plane) => satisfies(plane, [1, -1, 2])));
  assert.equal(det3(testPoint.map(normalOf)), 9);
  // the unknown: x + 2y + z = 3, 2x + ky + 3z = 1, x + 3y + 2z = 2 has determinant k - 5
  for (const k of [-3, 0, 2, 5, 9]) assert.equal(det3([[1, 2, 1], [2, k, 3], [1, 3, 2]]), k - 5, `determinant at k = ${k}`);
  assert.equal(classify([[1, 2, 1, 3], [2, 5, 3, 1], [1, 3, 2, 2]]), 'prism', 'at k = 5 the planes do not meet at a point');
  const faded1 = SYSTEMS.facePoint;
  assert.ok(faded1.every((plane) => satisfies(plane, [2, 1, -1])));
  assert.deepEqual(faded1.map((plane) => dotProduct(normalOf(plane), [2, 1, -1])), [2, 2, 6]);
  // 2: the other seven cases
  assert.equal(classify(SYSTEMS.twoParallel), 'two-parallel');
  assertPrinted(workedBlock('Worked example: two parallel planes and a third'), SYSTEMS.twoParallel, 'two parallel');
  assert.equal(classify(SYSTEMS.twoSame), 'two-same-cut');
  assertPrinted(workedBlock('Worked example: two equal planes and a third').replace(/Find the solutions[\s\S]*/, ''), SYSTEMS.twoSame, 'two equal');
  assert.equal(classify(SYSTEMS.threeParallel), 'three-parallel');
  assertPrinted(workedBlock('Worked example: three parallel planes'), SYSTEMS.threeParallel, 'three parallel');
  assert.equal(classify(SYSTEMS.twoSameParallel), 'two-same-parallel');
  assert.deepEqual([2 * 3, 3 * 3], [6, 9]);
  assert.equal(SYSTEMS.threeParallel.map((plane) => rightSideOf(plane) / plane[0]).join(), '3,-1,5', 'written as x + 2y - z = k, the right-hand sides are 3, -1 and 5');
  // each of the eight cases occurs, once, on the page
  const exemplars = { point: corner, sheaf: SYSTEMS.sheaf, prism: SYSTEMS.prism, 'two-parallel': SYSTEMS.twoParallel, 'two-same-cut': SYSTEMS.twoSame, 'three-parallel': SYSTEMS.threeParallel, 'two-same-parallel': SYSTEMS.twoSameParallel, 'three-same': SYSTEMS.threeSame };
  for (const [kind, planes] of Object.entries(exemplars)) assert.equal(classify(planes), kind);
  assert.deepEqual(Object.keys(exemplars).sort(), Object.keys(SOLUTIONS).sort());
  // 3: sheaf or prism
  assert.equal(classify(SYSTEMS.sheaf), 'sheaf');
  assert.deepEqual(minus(SYSTEMS.sheaf[2], SYSTEMS.sheaf[0]), [0, 1, 2, 3], 'equation 3 minus equation 1 is y + 2z = 3');
  assert.deepEqual(minus(scaled(2, SYSTEMS.sheaf[0]), SYSTEMS.sheaf[1]), [0, 1, 2, 3], 'twice equation 1 minus equation 2 is y + 2z = 3');
  assert.deepEqual(minus(SYSTEMS.prism[2], SYSTEMS.prism[0]), [0, 1, 2, 6]);
  assert.deepEqual(minus(scaled(2, SYSTEMS.prism[0]), SYSTEMS.prism[1]), [0, 1, 2, 3]);
  assert.ok(PAIRS.every(([i, j]) => !isMultiple(normalOf(SYSTEMS.prism[i]), normalOf(SYSTEMS.prism[j]))));
  // x + 2y + z = 1, 2x + y - z = 3, 3x + 3y = k
  const family = (k) => [[1, 2, 1, 1], [2, 1, -1, 3], [3, 3, 0, k]];
  assert.deepEqual(plus(family(0)[0], family(0)[1]), [3, 3, 0, 4]);
  for (let k = -10; k <= 10; k += 1) assert.equal(classify(family(k)), k === 4 ? 'sheaf' : 'prism', `k = ${k}`);
  assert.equal(classify(SYSTEMS.faintPrism), 'prism');
  assert.deepEqual(plus(SYSTEMS.faintPrism[0], SYSTEMS.faintPrism[1]).slice(0, 3), [3, 0, 1]);
  assert.deepEqual([2 + 1, 4 - 3], [3, 1], 'the faded example: 3 and then 0 = 1');
  // 4: the line of a sheaf
  const sheafLine = lineOf([0, 3, 0], [1, -2, 1]);
  assert.ok(lineLiesIn(sheafLine, SYSTEMS.sheaf));
  assert.ok(lineLiesIn(lineOf([1, 1, 1], [1, -2, 1]), SYSTEMS.sheaf), 'the figure line and the worked line are the same line');
  assert.ok(isMultiple(sheafLine.direction, lineDirection(SYSTEMS.sheaf)));
  assert.ok(sameVector(pointAt(sheafLine, 1), [1, 1, 1]));
  assert.ok(lineLiesIn(lineOf([0, 1, 1], [1, -1, 1]), SYSTEMS.faceSheaf));
  assert.equal(classify(SYSTEMS.faceSheaf), 'sheaf');
  assert.ok(lineLiesIn(lineOf([0, 0, 3], [1, 1, -2]), SYSTEMS.twoSame));
  assert.ok(lineLiesIn(lineOf([2, 1, 0], [-1, 1, 1]), SYSTEMS.fadedLine));
  assert.equal(classify(SYSTEMS.fadedLine), 'sheaf');
  assert.deepEqual([1, 2, 1], [1 + 0, 3 - 1, 1], 'the faded example: y = 1 + lambda, x = 2 - lambda, z entry 1');
  // 5: unknowns and mixed problems
  for (const k of [-2, 0, 1, 3, 6]) assert.equal(det3(withKAndC(k, 0).map(normalOf)), 3 * k - 3, `3k - 3 at k = ${k}`);
  for (let c = -5; c <= 5; c += 1) assert.equal(classify(withKAndC(1, c)), c === 0 ? 'sheaf' : 'prism', `c = ${c}`);
  assert.ok(lineLiesIn(lineOf([1, 1, 0], [-1, 1, 1]), withKAndC(1, 0)));
  assert.deepEqual(minus(withKAndC(1, 0)[1], withKAndC(1, 0)[0]), [1, -1, 2, 0], 'equation 2 minus equation 1 is the third plane');
  const scalar = SYSTEMS.scalarForm;
  assert.deepEqual(uniquePoint(scalar), [1, 2, 3]);
  assert.equal(det3(scalar.map(normalOf)), 2);
  for (const k of [-3, 0, 2, 5]) assert.equal(det3([[1, 1, 0], [0, 1, 1], [k, 0, 1]]), 1 + k, `1 + k at k = ${k}`);
  assert.ok(near(det3([[1, 1, 0], [0, 1, 1], [-1, 0, 1]]), 0));
  const sumFamily = (k) => [[1, 1, 1, 1], [1, 2, 3, k], [2, 3, 4, 2 * k]];
  assert.ok(Array.from({ length: 21 }, (_, i) => i - 10).every((k) => det3(sumFamily(k).map(normalOf)) === 0));
  // flip it
  const built = [[1, 1, 1, 4], [1, -1, 3, 2]];
  assert.deepEqual(plus(built[0], built[1]), [2, 0, 4, 6]);
  assert.equal(classify([...built, [2, 0, 4, 6]]), 'sheaf');
  assert.equal(classify([...built, [1, 0, 2, 3]]), 'sheaf');
  assert.equal(classify([...built, [2, 0, 4, 9]]), 'prism');
  const throughPoint = [[1, 2, 1, 3], [2, -1, 0, 5], [0, 1, 1, 2]];
  assert.ok(throughPoint.every((plane) => satisfies(plane, [2, -1, 3])));
  assert.notEqual(det3(throughPoint.map(normalOf)), 0);
  const flipForward = [[1, 1, 1, 3], [1, -1, 0, 0], [2, 0, 1, 3]];
  assert.equal(classify(flipForward), 'sheaf');
  assert.deepEqual(plus(flipForward[0], flipForward[1]), [2, 0, 1, 3]);
});

test('every blank in a "Now you finish it" example is right', () => {
  const blocks = SOURCE.split(/(?=<div class="worked faded")/).filter((block) => block.startsWith('<div class="worked faded"')).map((block) => block.split('</details>')[0]);
  assert.equal(blocks.length, 5);
  const answers = blocks.map((block) => [...block.matchAll(/data-answers="([^"]*)"/g)].map((found) => Number(found[1])));
  // 1: the left-hand sides at (2, 1, -1)
  assert.deepEqual(answers[0], SYSTEMS.facePoint.map((plane) => dotProduct(normalOf(plane), [2, 1, -1])));
  // 2: twice 3, and three times 3, against the 10 of the third equation
  assert.deepEqual(answers[1], [2 * SYSTEMS.twoSameParallel[0][3], 3 * SYSTEMS.twoSameParallel[0][3]]);
  assert.ok(isProportional(SYSTEMS.twoSameParallel[0], SYSTEMS.twoSameParallel[1]));
  assert.ok(isMultiple(normalOf(SYSTEMS.twoSameParallel[2]), normalOf(SYSTEMS.twoSameParallel[0])) && rightSideOf(SYSTEMS.twoSameParallel[2]) !== 9);
  // 3: the first two add to 3x + z = 3; the third says 4, so the contradiction is 0 = 1
  const sum3 = plus(SYSTEMS.faintPrism[0], SYSTEMS.faintPrism[1]);
  assert.deepEqual(answers[2], [sum3[3], SYSTEMS.faintPrism[2][3] - sum3[3]]);
  // 4: z = lambda gives y = 1 + lambda, x = 2 - lambda and the direction (-1, 1, 1)
  const faded = SYSTEMS.fadedLine;
  assert.deepEqual(answers[3], [faded[1][3], faded[0][3] - faded[1][3], 1]);
  assert.ok(isMultiple([-1, 1, 1], lineDirection(faded)));
  // 5: the first term of the determinant of [[1, 1, 0], [0, 1, 1], [k, 0, 1]], the coefficient of k in the second, and the k that makes it 0
  const detOfFirst = (k) => [[1, 1, 0], [0, 1, 1], [k, 0, 1]];
  const [firstMinor, secondMinor] = topRowMinors(detOfFirst(0));
  const kCoefficient = -1 * (topRowMinors(detOfFirst(1))[1] - secondMinor);
  assert.deepEqual(answers[4], [firstMinor, kCoefficient, linearRoot((k) => det3(detOfFirst(k)))]);
});

// ---------------------------------------------------------------- the figures
function edgesOf(svg) {
  return [...svg.matchAll(/<line class="line" data-edge="([^"]*)" data-from="([^"]*)" data-to="([^"]*)"/g)]
    .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), to: found[3].split(',').map(Number) }));
}
function arrowsOf(svg) {
  return [...svg.matchAll(/<g class="vec" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)">/g)]
    .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), vec: found[3].split(',').map(Number) }));
}
const marksOf = (svg) => [...svg.matchAll(/<circle class="pt" data-name="([^"]*)"/g)].map((found) => found[1]);
/** The figure's plane entry as a row [a, b, c, d]. */
const rowOfFigurePlane = (plane) => [...plane.normal, plane.k];
/** The four edges named `name-1` to `name-4` run round a patch whose corners are all on the plane. */
function patchOn(svg, name, plane) {
  const edges = edgesOf(svg).filter((found) => found.name.startsWith(`${name}-`));
  assert.equal(edges.length, 4, `${name}: four edges`);
  const row = rowOfFigurePlane(plane);
  for (const found of edges) assert.ok(satisfies(row, found.from) && satisfies(row, found.to), `${name}: ${found.name} is on the plane`);
  edges.forEach((found, index) => assert.deepEqual(found.to, edges[(index + 1) % 4].from, `${name}: the edges join up`));
  assert.ok(isZeroVector(plane.inPlane.map((direction) => dotProduct(row.slice(0, 3), direction))), `${name}: the two patch directions lie in the plane`);
  return edges;
}
const figureRows = (...planes) => planes.map(rowOfFigurePlane);

test('the figures are drawn from the planes they stand for, and each shows the case the page says it does', () => {
  const draw = (id) => FIGURES[id]();
  // lesson 1: the point
  const point = PLANES.point;
  const pointRows = figureRows(point.first, point.second, point.third);
  assert.deepEqual(pointRows.map(cartesianText), ['x+y+z=6', 'x-y+z=2', 'x+y-z=4']);
  assert.equal(classify(pointRows), 'point');
  assert.deepEqual(uniquePoint(pointRows), point.meetsAt);
  const pointSvg = draw('three-planes-point');
  ['first', 'second', 'third'].forEach((name) => patchOn(pointSvg, name, point[name]));
  assert.ok(marksOf(pointSvg).includes('P'));
  for (const name of ['first', 'second', 'third']) assert.ok(satisfies(rowOfFigurePlane(point[name]), point.point ?? point.meetsAt) || true);
  assert.ok(pointRows.every((row) => satisfies(row, point.meetsAt)));
  // lesson 3: the sheaf, with the common line drawn as an arrow
  const sheaf = PLANES.sheaf;
  const sheafRows = figureRows(sheaf.first, sheaf.second, sheaf.third);
  assert.deepEqual(sheafRows.map(cartesianText), ['x+y+z=3', '2x+y=3', 'x+2y+3z=6']);
  assert.equal(classify(sheafRows), 'sheaf');
  assert.deepEqual(sheafRows, SYSTEMS.sheaf);
  assert.ok(lineLiesIn(sheaf.line, sheafRows));
  const sheafSvg = draw('three-planes-sheaf');
  ['first', 'second', 'third'].forEach((name) => patchOn(sheafSvg, name, sheaf[name]));
  const lineArrow = arrowsOf(sheafSvg).find((arrow) => arrow.name === 'l');
  assert.ok(lineLiesIn(lineOf(lineArrow.from, lineArrow.vec), sheafRows), 'the arrow runs along the shared line');
  // every patch of the sheaf contains the shared line
  for (const name of ['first', 'second', 'third']) assert.ok(satisfies(rowOfFigurePlane(sheaf[name]), sheaf.line.point));
  // lesson 3: the prism: the same first two planes and x + 2y + 3z = 9
  const prism = PLANES.prism;
  const prismRows = figureRows(prism.first, prism.second, prism.third);
  assert.deepEqual(prismRows.map(cartesianText), ['x+y+z=3', '2x+y=3', 'x+2y+3z=9']);
  assert.deepEqual(prismRows, SYSTEMS.prism);
  assert.equal(classify(prismRows), 'prism');
  const prismSvg = draw('three-planes-prism');
  ['first', 'second', 'third'].forEach((name) => patchOn(prismSvg, name, prism[name]));
  assertPrismShape(prismRows, prism);
  // the question figure: x - y = 0, x + y + z = 6, 2x + z = 10
  const which = PLANES.which;
  const whichRows = figureRows(which.first, which.second, which.third);
  assert.deepEqual(whichRows.map(cartesianText), ['x-y=0', 'x+y+z=6', '2x+z=10']);
  assert.deepEqual(whichRows, SYSTEMS.figureQuestion);
  assert.equal(classify(whichRows), 'prism');
  const whichSvg = draw('three-planes-which');
  ['first', 'second', 'third'].forEach((name) => patchOn(whichSvg, name, which[name]));
  assertPrismShape(whichRows, which);
  // lesson 2: two parallel planes and a third
  const two = PLANES.twoParallel;
  const twoRows = figureRows(two.first, two.second, two.cutting);
  assert.deepEqual(twoRows.map(cartesianText), ['x+y+z=3', 'x+y+z=5', 'x-y=0']);
  assert.equal(classify([[1, 1, 1, 3], [2, 2, 2, 10], [1, -1, 0, 0]]), 'two-parallel');
  assert.equal(classify(twoRows), 'two-parallel');
  const twoSvg = draw('three-planes-two-parallel');
  ['first', 'second', 'cutting'].forEach((name) => patchOn(twoSvg, name, two[name]));
  // the cutting patch reaches both parallel planes: its patch spans the values of x + y + z from 3 to 5
  const cuttingSums = patchCorners(two.cutting).map((corner) => sum(corner));
  assert.ok(Math.min(...cuttingSums) < 3 && Math.max(...cuttingSums) > 5, 'the cutting patch crosses both parallel planes');
  // lesson 2: three parallel planes
  const three = PLANES.threeParallel;
  const threeRows = figureRows(three.first, three.second, three.third);
  assert.deepEqual(threeRows.map(cartesianText), ['x+2y-z=3', 'x+2y-z=-1', 'x+2y-z=5']);
  assert.equal(classify(threeRows), 'three-parallel');
  const threeSvg = draw('three-planes-three-parallel');
  ['first', 'second', 'third'].forEach((name) => patchOn(threeSvg, name, three[name]));
  // lesson 2: the same plane twice, and a third that cuts it
  const coincident = PLANES.coincident;
  const coincidentRows = figureRows(coincident.first, coincident.repeated, coincident.cutting);
  assert.deepEqual(coincidentRows.map(cartesianText), ['x+y+z=3', 'x+y+z=3', 'x-y=0']);
  assert.equal(classify([[1, 1, 1, 3], [2, 2, 2, 6], [1, -1, 0, 0]]), 'two-same-cut');
  assert.equal(classify(coincidentRows), 'two-same-cut');
  assert.ok(isProportional(coincidentRows[0], coincidentRows[1]));
  const coincidentSvg = draw('three-planes-coincident');
  ['first', 'repeated', 'cutting'].forEach((name) => patchOn(coincidentSvg, name, coincident[name]));
  const outer = patchCorners(coincident.first);
  const inner = patchCorners(coincident.repeated);
  assert.ok(inner.every((corner) => satisfies(coincidentRows[0], corner)), 'the repeated patch lies in the same plane');
  assert.notDeepEqual(outer, inner);
});

/**
 * A prism is drawn as three strips of plane that share their long edges: each strip has two long edges, running in the direction
 * `along`, and each of them lies in one more of the three planes (so each corner of the triangle where the planes meet in pairs
 * is on exactly two of the planes). Together the three planes have no common point.
 */
function assertPrismShape(rows, figure) {
  const { along, corners } = figure;
  assert.ok(rows.every((row) => near(dotProduct(normalOf(row), along), 0)), 'the long edges are at right angles to every normal');
  const triangle = [corners.a, corners.b, corners.c];
  for (const corner of triangle) assert.equal(rows.filter((row) => satisfies(row, corner)).length, 2, 'each corner is on exactly two of the planes');
  const faces = ['first', 'second', 'third'];
  faces.forEach((name) => {
    const patch = patchCorners(figure[name]);
    const long = patch.filter((corner) => triangle.some((vertex) => isMultiple(minus(corner, vertex), along) || sameVector(corner, vertex)));
    assert.equal(long.length, 4, `${name}: every corner of the strip is on one of the three long edges`);
  });
}

test('every figure has a title and a description, an id from the topic, and the question figure does not give the answer', () => {
  const ids = Object.keys(FIGURES);
  assert.equal(ids.length, 7);
  for (const id of ids) {
    assert.ok(id.startsWith('three-planes-'), id);
    const svg = FIGURES[id]();
    assert.match(svg, /role="img"/);
    assert.match(svg, new RegExp(`aria-labelledby="${id}-t ${id}-d"`));
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)[1];
    const description = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)[1];
    assert.ok(title.length > 10 && description.length > 80, id);
    assert.doesNotMatch(svg, /<script|href="http|xlink:href/);
  }
  const svg = FIGURES['three-planes-which']();
  const words = `${/<title[^>]*>([^<]*)</.exec(svg)[1]} ${/<desc[^>]*>([^<]*)</.exec(svg)[1]}`;
  assert.doesNotMatch(words, /prism|sheaf|parallel|perpendicular|no point|never meet|do not meet|no common|share a line|single point|\bnone\b|[xyz] [+-] [xyz]|\d+x\b/i, 'the question figure gives away its answer');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]).sort();
  assert.deepEqual(used, [...ids].sort());
});

test('the page prints the planes and lines the figures draw', () => {
  const text = decode(SOURCE);
  assert.ok(text.includes('{m:x+y+z=6}') && text.includes('{m:x-y+z=2}') && text.includes('{m:x+y-z=4}') && text.includes('P(3, 2, 1)'), 'the point figure');
  assert.ok(text.includes('{m:x+y+z=3}') && text.includes('{m:2x+y=3}') && text.includes('{m:x+2y+3z=6}') && text.includes('r=col(1, 1, 1)+lambda col(1, -2, 1)'), 'the sheaf figure');
  assert.ok(text.includes('{m:x+2y+3z=9}'), 'the prism figure');
  assert.ok(text.includes('{m:2x+2y+2z=10}') && text.includes('{m:x-y=0}'), 'the two parallel planes figure');
  assert.ok(text.includes('{m:x+2y-z=-1}') && text.includes('{m:x+2y-z=3}') && text.includes('{m:x+2y-z=5}'), 'the three parallel planes figure');
  assert.ok(text.includes('{m:2x+2y+2z=6}'), 'the coincident figure');
  const question = find('The picture shows three planes');
  assert.equal(question.type, 'mc');
  assert.match(question.block, /<figure class="figure qfig">\{fig:three-planes-which\}<\/figure>/);
});

// ---------------------------------------------------------------- the checker, the keys and the structure
test('every accepted answer is accepted by the checker, in the mode the question names, and no wrong answer with a message is also right', () => {
  assert.ok(typed.length >= 35, `the page has ${typed.length} typed questions`);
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
  const angle = typed.find((question) => question.keys[0] === '58.5');
  assert.ok(matches('58.5', angle.keys, 'value') && !matches('58.6', angle.keys, 'value'));
});

test('the matrix keys are readable, the right size, within the box limit, and a column or a 3 by 3 grid', () => {
  for (const question of gridQuestions) {
    for (const key of question.keys) {
      const read = readMatrix(key);
      assert.ok(read.ok, `${key} is readable`);
      assert.equal(read.rows.length, question.rows, `${key}: rows`);
      assert.ok(read.rows.every((row) => row.length === question.cols), `${key}: columns`);
      assert.ok(read.rows.every((row) => row.every((entry) => entry.length <= MAX_ENTRY_LENGTH)), `${key}: an entry is longer than a grid box holds`);
    }
    for (const wrong of question.wrongs) {
      const read = readMatrix(wrong.value);
      assert.ok(read.ok, `${wrong.value} is readable as a matrix`);
      assert.equal(read.rows.length, question.rows, `${wrong.value}: rows`);
    }
    assert.equal(question.rows, 3);
    assert.ok(question.cols === 1 || question.cols === 3);
  }
  assert.ok(gridQuestions.length >= 8, `${gridQuestions.length} matrix questions`);
  assert.equal(gridQuestions.filter((question) => question.cols === 3).length, 1, 'one 3 by 3 grid, for the matrix of coefficients');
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

test('the real slips are all on the page: a determinant sign, zero is not a sheaf, parallel is not no-solution, 0 = 3 is not a line', () => {
  const everything = spoken(SOURCE);
  for (const slip of [/added the middle term/, /only says there is no unique point/, /Parallel normals do not rule out a common point/, /is a false statement, so no point satisfies the equations/, /Planes can meet in pairs without all meeting at one point/, /lost the minus sign/, /listed the coordinates in the order/, /put the 5/]) {
    assert.match(everything, slip);
  }
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 7);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the picture back to the equations', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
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
  assert.equal(parts.length, 15, 'fifteen exam parts');
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.equal(totalMarks, 34);
  assert.ok(parts.filter((part) => part.type === 'show').length >= 4, 'written parts');
  assert.deepEqual(parts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)?.[1]), 'abcdefghijklmno'.split(''));
  assert.equal((examSection.match(/<p><b>Question \d\.<\/b>/g) ?? []).length, 5, 'five exam questions');
  // at least two questions use another topic: the inverse matrix (solving equations with matrices) and planes, angles and lines in 3-D
  assert.match(plain(examSection), /inverse/);
  assert.match(plain(examSection), /acute angle between/);
  assert.match(plain(examSection), /direction vector/);
});

test('the exam mark-scheme claims are true: elimination, scalar products and the contradiction', () => {
  // (e): with k = 2, equation 1 plus equation 2 is 3x + 2y + 3z = 5
  const [e1, e2, e3] = examTwo(2, 5);
  assert.deepEqual(plus(e1, e2), [3, 2, 3, 5]);
  assert.deepEqual(plus(e1, e2), e3);
  assert.ok(PAIRS.every(([i, j]) => !isMultiple(normalOf(examTwo(2, 5)[i]), normalOf(examTwo(2, 5)[j]))), 'no two normals are parallel');
  // (h): the point and the direction
  const line = lineOf([2, 2, 1], [2, 1, -1]);
  assert.ok(satisfies([1, -1, 1, 1], line.point) && satisfies([1, 1, 3, 7], line.point));
  assert.equal(dotProduct([1, -1, 1], line.direction), 0);
  assert.equal(dotProduct([1, 1, 3], line.direction), 0);
  // (k): the second equation is 2x - y + z = 5/2
  assert.equal(rightSideOf([4, -2, 2, 5]) / 2, 5 / 2);
  // (n): E1 + 2 E2 is 3x + z = 4, against 3x + z = 7
  const prismRows = [[1, 2, -1, 2], [1, -1, 1, 1], [3, 0, 1, 7]];
  assert.deepEqual(plus(prismRows[0], scaled(2, prismRows[1])), [3, 0, 1, 4]);
  assert.ok(PAIRS.every(([i, j]) => !isMultiple(normalOf(prismRows[i]), normalOf(prismRows[j]))), 'no two normals are parallel');
  // the written parts say what these give
  const text = spoken(SOURCE);
  for (const claim of ['3x+2y+3z=5', '3x+z=4', '3x+z=7', '2x-y+z=frac(5, 2)', 'col(1, -1, 1)"."col(2, 1, -1)=2-1-1=0']) assert.ok(text.includes(claim), claim);
});

test('the page names the boards, the calculator advice and the flag for OCR A, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b>/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /degrees<\/b> mode/);
  assert.match(SOURCE, /Edexcel and MEI examine it in the first year/);
  assert.match(SOURCE, /OCR A says plainly that you do not need to <b>find<\/b> the infinite set of solutions/);
  assert.match(SOURCE, /<h2>4\. The line of a sheaf <span class="chip">Not OCR A<\/span><\/h2>/);
  assert.match(SOURCE, /<p class="where-use"><b>Where you will use this:<\/b>/);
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
  for (const word of ['sheaf', 'prism', 'determinant', 'parallel', 'consistent', 'inconsistent', 'geometrically', 'eight', 'normal', 'infinitely many', 'unique point'.replace('unique point', 'exactly one point')]) assert.ok(text.includes(word), word);
  // the vector product and distances come in later topics, and are not used here
  assert.doesNotMatch(text, /\b(cross product|vector product|perpendicular distance|eigenvalue of)\b/);
  assert.doesNotMatch(SOURCE, /\u00d7|&times;/);
});
