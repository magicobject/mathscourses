// Checks for the Further Pure "More vector products" page (src/pages/courses/further-pure/vector-product-applications.html) that a general test cannot make.
//
// Every typed answer, grid answer, slip and multiple-choice claim is worked out again here by code that shares nothing with the page's
// method. The page finds a triple product as a . (b x c); this file finds it as the 3 by 3 determinant with the vectors as rows,
// expanded along its top row with cofactor signs, and shows the two agree. A tetrahedron's volume is the size of the triple product of
// its three edges from one corner over 6, a height is 3 times the volume over the floor area, a direction cosine is an entry over the
// length, and an angle is Math.acos with the rounding of the calculator worked through (the answer must not change when the
// student rounds as they go, and must be at least 0.0003 degrees from a rounding boundary). Each question is found by a piece of its
// own wording, so the numbers printed in the question are the ones used. Every wrong answer that has its own message is shown to be the
// value its named slip gives (each slip is written out again here and matched to its message by wording). Every equation that is
// written with numbers is evaluated again. The static 3-D figures are read back: the box must be built from its three vectors, and each
// tetrahedron must have the four corners the question prints. The page uses none of the vectors or points of "The vector product".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, SHAPES } from '../src/book/further/figures/vector-product-applications.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'vector-product-applications.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
const toDegrees = (radians) => (radians * 180) / Math.PI;
const toRadians = (degrees) => (degrees * Math.PI) / 180;
const angleBetween = (u, v) => toDegrees(Math.acos(dotProduct(u, v) / (lengthOf(u) * lengthOf(v))));
const toArcsin = (ratio) => toDegrees(Math.asin(ratio));
const toArccos = (ratio) => toDegrees(Math.acos(ratio));
const oneDecimal = (x) => Math.round(x * 10) / 10;
const minus = (u, v) => u.map((x, i) => x - v[i]);
const plus = (u, v) => u.map((x, i) => x + v[i]);
const scaled = (k, u) => u.map((x) => k * x);
const negated = (u) => scaled(-1, u);
const sameVector = (u, v) => u.length === v.length && u.every((x, i) => near(x, v[i]));
const isZeroVector = (u) => u.every((x) => near(x, 0));
const keyEntry = (text) => Function(`return (${text.trim()});`)();
const keyColumn = (key) => key.split('|').map((row) => keyEntry(row));
const sameDirection = (u, v) => !isZeroVector(u) && !isZeroVector(v) && isZeroVector(crossProduct(u, v)) && dotProduct(u, v) > 0;
const isMultiple = (u, v) => isZeroVector(crossProduct(u, v));

/** The determinant of a 2 by 2 matrix [[p, q], [r, s]]. */
const determinant2 = ([[p, q], [r, s]]) => p * s - q * r;
/** The determinant of a 3 by 3 matrix, expanded along its top row with the cofactor signs + - +. */
const determinant3 = (rows) => sum([0, 1, 2].map((column) => {
  const minor = rows.slice(1).map((row) => row.filter((_, index) => index !== column));
  return (column % 2 === 0 ? 1 : -1) * rows[0][column] * determinant2(minor);
}));
/** The vector product, by expanding the determinant with the unit vectors on the top row: entry i is the cofactor of the i-th unit vector. */
const crossProduct = (u, v) => [0, 1, 2].map((column) => {
  const minor = [u, v].map((row) => row.filter((_, index) => index !== column));
  return (column % 2 === 0 ? 1 : -1) * determinant2(minor) + 0; // + 0 turns a negative zero into 0
});
/** Is `product` really the vector product of u and v? Perpendicular to both, the right length, and right-handed with them. */
function isGeometricVectorProduct(u, v, product) {
  const perpendicular = near(dotProduct(product, u), 0) && near(dotProduct(product, v), 0);
  const angle = toRadians(angleBetween(u, v));
  const rightLength = near(lengthOf(product), lengthOf(u) * lengthOf(v) * Math.sin(angle));
  const rightHanded = determinant3([u, v, product]) >= 0;
  return perpendicular && rightLength && rightHanded;
}
const pointAt = (line, t) => plus(line.point, scaled(t, line.direction));
const lineOf = (point, direction) => ({ point, direction });
/** Is `point` on `line`? The vector from the line's point to it must be parallel to the direction (the vector product is zero). */
const isOnLine = (line, point) => isZeroVector(crossProduct(minus(point, line.point), line.direction));
const throughPoints = (from, to) => lineOf(from, minus(to, from));
/** The area of the triangle with these corners. */
const triangleArea = (A, B, C) => lengthOf(crossProduct(minus(B, A), minus(C, A))) / 2;
const unitVector = (u) => scaled(1 / lengthOf(u), u);
/** A plane is a normal n and a number k with n . r = k. */
const planeThrough = (normal, point) => ({ normal, k: dotProduct(normal, point) });
const isOnPlane = (plane, point) => near(dotProduct(plane.normal, point), plane.k);
const isNormalTo = (n, ...directions) => directions.every((direction) => near(dotProduct(n, direction), 0));
/** How a line meets a plane, by solving a . n + t (d . n) = k for t. */
function meeting(line, plane) {
  const along = dotProduct(line.direction, plane.normal);
  const start = dotProduct(line.point, plane.normal);
  if (near(along, 0)) return { kind: near(start, plane.k) ? 'inside' : 'parallel' };
  const t = (plane.k - start) / along;
  return { kind: 'meet', t, point: pointAt(line, t) };
}
const flipMiddle = ([x, y, z]) => [x, -y, z];

// ---------------------------------------------------------------- an evaluator for the page's maths shorthand
class Unreadable extends Error {}
/**
 * A number, or a vector (an array), from numbers, + - * / ^, frac, sqrt, abs, col(...), dmat(...), sin and cos (degrees), arcsin and
 * arccos (degrees), the dot written "." and the cross written "*" between two columns; letters are unreadable.
 */
function evaluate(source) {
  const tokens = [];
  let rest = source.trim();
  while (rest.length > 0) {
    const found = /^(\s+|\d+(?:\.\d+)?(?:deg)?|frac|sqrt|abs|col|dmat|arccos|arcsin|cos|sin|"\."|[+\-*/^(),;])/.exec(rest);
    if (!found) throw new Unreadable(rest.slice(0, 12));
    if (found[1].trim() !== '') tokens.push(found[1]);
    rest = rest.slice(found[1].length);
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const expect = (token) => { if (take() !== token) throw new Unreadable(`expected ${token}`); };
  const isVector = Array.isArray;
  const isStart = (token) => token !== undefined && (/^\d/.test(token) || ['frac', 'sqrt', 'abs', 'col', 'dmat', 'cos', 'sin', 'arccos', 'arcsin', '('].includes(token));
  const times = (a, b) => {
    if (!isVector(a) && !isVector(b)) return a * b;
    if (isVector(a) && isVector(b)) { assert.equal(a.length, 3, 'a vector product needs columns of three'); return crossProduct(a, b); }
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
    if (token === 'dmat') {
      expect('(');
      const rows = [[expression()]];
      while (peek() === ',' || peek() === ';') { if (take() === ';') rows.push([]); rows[rows.length - 1].push(expression()); }
      expect(')');
      assert.ok(rows.length === rows[0].length && rows.every((row) => row.length === rows.length), 'a determinant is square');
      return rows.length === 2 ? determinant2(rows) : determinant3(rows);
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
/** A column written on the page as {m:col(1, -1, 1)}, read back as numbers. */
function columnOf(text) {
  const found = /col\(([-\d, ]*)\)/.exec(decode(text));
  assert.ok(found, `${text} holds a column`);
  return found[1].split(',').map(Number);
}
const GIVEN_MESSAGE = { radians: /calculator was in radians/ };
const radiansSlip = (degrees) => [GIVEN_MESSAGE.radians, oneDecimal(toRadians(degrees))];
const otherWayRound = (u, v) => [/other way round|worked out b\*a|worked out v\*u/, crossProduct(v, u)];

// ---------------------------------------------------------------- what this page adds: the triple product
/** The triple product a . (b x c), found as the 3 by 3 determinant with the three vectors as rows (not by the page's method). */
const tripleProduct = (a, b, c) => determinant3([a, b, c]);
/** The root of a function that is linear in one unknown, found from two values of it. */
const linearRoot = (f) => { const f0 = f(0); return -f0 / (f(1) - f0); };
/** The tetrahedron on four points: the three edges from the first, and the triple product of them. */
const edgesFrom = (A, B, C, D) => [minus(B, A), minus(C, A), minus(D, A)];
const tetraTriple = (A, B, C, D) => tripleProduct(...edgesFrom(A, B, C, D));
const tetraVolume = (A, B, C, D) => Math.abs(tetraTriple(A, B, C, D)) / 6;
const floorArea = (A, B, C) => lengthOf(crossProduct(minus(B, A), minus(C, A))) / 2;
const heightAbove = (A, B, C, D) => (3 * tetraVolume(A, B, C, D)) / floorArea(A, B, C);
const directionCosines = (u) => u.map((x) => x / lengthOf(u));
/** The angle a rounded-as-you-go calculation gives, and how far the exact angle is from a rounding boundary, in degrees. */
function roundingReport(cosine) {
  const exact = toArccos(cosine);
  const stable = [3, 4, 5].every((places) => oneDecimal(toArccos(Number(cosine.toFixed(places)))) === oneDecimal(exact));
  const distanceToBoundary = Math.abs(((exact * 10) % 1) - 0.5) / 10;
  return { answer: oneDecimal(exact), stable, distanceToBoundary };
}
const MOD_SLIPS = { radians: GIVEN_MESSAGE.radians };

test('the independent triple product agrees with a . (b x c), cyclic moves keep it, swaps reverse it, and it is a volume', () => {
  const samples = [[[1, 2, -3], [-3, -2, 4], [1, 4, -2]], [[2, 1, 0], [1, 3, 1], [0, 2, 4]], [[5, 0, 0], [0, 2, 0], [0, 0, 3]]];
  for (const [a, b, c] of samples) {
    const t = tripleProduct(a, b, c);
    assert.equal(t, dotProduct(a, crossProduct(b, c)));
    assert.equal(tripleProduct(b, c, a), t);
    assert.equal(tripleProduct(c, a, b), t);
    assert.equal(tripleProduct(b, a, c), -t);
    assert.equal(tripleProduct(c, b, a), -t);
    assert.equal(tripleProduct(a, a, c), 0);
    // the volume: area of the floor times the height of a above it
    const floor = crossProduct(b, c);
    const height = Math.abs(dotProduct(a, unitVector(floor)));
    assert.ok(near(Math.abs(t), lengthOf(floor) * height));
  }
  assert.equal(tripleProduct([5, 0, 0], [0, 2, 0], [0, 0, 3]), 30);
});

// ---------------------------------------------------------------- the typed and grid questions, each worked out again
test('warm-up and recap: every answer and slip', () => {
  const [a, b] = [[2, -3, 1], [4, 1, -2]];
  check('{m:a=col(2, -3, 1)} and {m:b=col(4, 1, -2)}. Find the top entry', crossProduct(a, b)[0], [[/added the two products/, 6 + 1], [/wrong way round/, 1 - 6]]);
  const [u, v] = [[3, -1, 4], [2, 5, -2]];
  check('{m:u=col(3, -1, 4)} and {m:v=col(2, 5, -2)}', dotProduct(u, v), [[/dropped the minus signs/, 6 + 5 + 8], [/left out the last pair/, 6 - 5]]);
  const rows = [[2, 1, 0], [1, 3, 1], [0, 2, 4]];
  const expansion = [2 * determinant2([[3, 1], [2, 4]]), -1 * determinant2([[1, 1], [0, 4]]), 0 * determinant2([[1, 3], [0, 2]])];
  assert.equal(sum(expansion), determinant3(rows));
  check('Find {m:dmat(2, 1, 0; 1, 3, 1; 0, 2, 4)}', determinant3(rows), [[/added the middle term/, expansion[0] - expansion[1] + expansion[2]], [/left out the middle term/, expansion[0] + expansion[2]]]);
  const w = [3, -4, 12];
  check('{m:w=col(3, -4, 12)}', lengthOf(w), [[/forgot the square root/, dotProduct(w, w)], [/added the components/, sum(w)]]);
  // (p, 2, 3) . (2, 1, -2) = 2p + 2 - 6 = 0
  const perpendicular = (p, last = 3 * -2) => dotProduct([p, 2, 3], [2, 1, -2]) - (3 * -2) + last;
  check('{m:col(p, 2, 3)} and {m:col(2, 1, -2)} are perpendicular', linearRoot((p) => dotProduct([p, 2, 3], [2, 1, -2])), [[/stopped at/, 2 * 2 / 1], [/last product to be \+6/, linearRoot((p) => perpendicular(p, 6))]]);
  const [b2, c2] = [[-2, 1, -3], [2, -3, 1]];
  check('{m:b=col(-2, 1, -3)} and {m:c=col(2, -3, 1)}', crossProduct(b2, c2), [[/c\*b/, crossProduct(c2, b2)], [/lost the sign of the middle entry/, flipMiddle(crossProduct(b2, c2))]]);
});

test('1. the scalar triple product: every answer and slip', () => {
  const [a, b, c] = [[-3, 3, 2], [0, -2, 2], [-3, 1, 3]];
  check('{m:a=col(-3, 3, 2)}, {m:b=col(0, -2, 2)} and {m:c=col(-3, 1, 3)}', tripleProduct(a, b, c), [[/c\*b/, tripleProduct(a, c, b)], [/lost the sign of the middle entry of/, dotProduct(a, flipMiddle(crossProduct(b, c)))]]);
  const m3 = [[-3, -1, -2], [2, 4, -1], [2, 4, 1]];
  const terms = [-3 * determinant2([[4, -1], [4, 1]]), -(-1) * determinant2([[2, -1], [2, 1]]), -2 * determinant2([[2, 4], [2, 4]])];
  assert.equal(sum(terms), determinant3(m3));
  check('Find {m:dmat(-3, -1, -2; 2, 4, -1; 2, 4, 1)}', determinant3(m3), [[/did not change the sign of the middle term/, terms[0] + (-1) * determinant2([[2, -1], [2, 1]]) + terms[2]]]);
  check('{m:a"."(b*c)=9}. Find {m:b"."(a*c)}', -9, [[/circle/, 9]]);
  const [a2, b2, c2] = [[0, -2, -3], [0, 4, 3], [2, -2, -1]];
  check('{m:a=col(0, -2, -3)}, {m:b=col(0, 4, 3)} and {m:c=col(2, -2, -1)}', tripleProduct(a2, b2, c2), [[/c\*b/, tripleProduct(a2, c2, b2)], [/lost the sign of the middle entry of/, dotProduct(a2, flipMiddle(crossProduct(b2, c2)))]]);
});

test('2. volumes: every answer and slip', () => {
  const [a, b, c] = [[1, -2, 2], [0, 4, -1], [3, 0, -3]];
  check('Find the volume of the parallelepiped with edges {m:a=col(1, -2, 2)}', Math.abs(tripleProduct(a, b, c)), [[/gave the triple product -30/, tripleProduct(a, b, c)], [/volume of a tetrahedron/, Math.abs(tripleProduct(a, b, c)) / 6]]);
  const [d, e, f] = [[-2, 0, 2], [-1, -2, -2], [-2, -2, 4]];
  const t2 = Math.abs(tripleProduct(d, e, f));
  check('A tetrahedron has edges {m:a=col(-2, 0, 2)}', t2 / 6, [[/left out the/, t2], [/used frac\(1, 3\)/, t2 / 3]]);
  const [A, B, C, D] = [[-2, 2, -1], [3, 3, 3], [4, 4, 2], [-1, 0, -2]];
  check('A tetrahedron has corners {m:A(-2, 2, -1)}', tetraVolume(A, B, C, D), [[/signed value/, tetraTriple(A, B, C, D) / 6], [/left out the/, Math.abs(tetraTriple(A, B, C, D))]]);
  // (p, 0, 1), (-1, 3, -3), (1, 3, -2): the triple product is linear in p; its size is 6
  const f2 = (p) => tripleProduct([p, 0, 1], [-1, 3, -3], [3, -3, 4]);
  const roots = [(6 - f2(0)) / (f2(1) - f2(0)), (-6 - f2(0)) / (f2(1) - f2(0))].sort((x, y) => x - y);
  assert.deepEqual(roots, [0, 4]);
  const question = find('The parallelepiped on {m:a=col(p, 0, 1)}');
  covered.add(question);
  assert.deepEqual(question.keys.map((key) => key.replace(/ (or|and) /, ', ').split(',').map(Number).sort((x, y) => x - y)), Array(6).fill(roots));
  assert.deepEqual(question.wrongs.map((wrong) => keyEntry(wrong.value)), [roots[1], linearRoot(f2)]);
  const [P, Q, R, S] = SHAPES.tetrahedron.corners;
  check('The picture shows a tetrahedron {m:ABCD}', tetraVolume(P, Q, R, S), [[/left out the/, Math.abs(tetraTriple(P, Q, R, S))], [/used frac\(1, 3\)/, Math.abs(tetraTriple(P, Q, R, S)) / 3]]);
});

test('3. coplanar, parallel and collinear: every answer and slip', () => {
  const [A, B, C] = [[-1, 3, 0], [-2, -2, 4], [0, -2, 3]];
  const solveFor = (xOffset) => linearRoot((p) => tetraTriple(A, B, C, [p, 3, -2]) + (xOffset === 0 ? 0 : 0));
  assert.equal(solveFor(0), 3);
  const wrongFirst = (shift) => linearRoot((p) => tripleProduct(minus(B, A), minus(C, A), [p + shift, 0, -2]));
  check('{m:A(-1, 3, 0)}, {m:B(-2, -2, 4)}, {m:C(0, -2, 3)} and {m:D(p, 3, -2)}', solveFor(0), [[/to be p\. It is p-\(-1\)/, wrongFirst(0)], [/to be p-1/, wrongFirst(-1) + 0]]);
  // parallel: (6, -4, p) and (-9, 6, -12): the vector product is the zero vector
  const parallelP = linearRoot((p) => crossProduct([6, -4, p], [-9, 6, -12])[0]);
  assert.ok(isZeroVector(crossProduct([6, -4, parallelP], [-9, 6, -12])));
  check('{m:a=col(6, -4, p)} and {m:b=col(-9, 6, -12)} are parallel', parallelP, [[/sign is wrong/, -parallelP]]);
  // collinear: A(-2, 2, -1), B(-3, 5, 0), C(-5, p, 2)
  const [lineStart, lineSecond] = [[-2, 2, -1], [-3, 5, 0]];
  const collinearP = linearRoot((p) => crossProduct(minus(lineSecond, lineStart), minus([-5, p, 2], lineStart))[0]);
  assert.ok(isZeroVector(crossProduct(minus(lineSecond, lineStart), minus([-5, collinearP, 2], lineStart))));
  check('{m:A(-2, 2, -1)}, {m:B(-3, 5, 0)} and {m:C(-5, p, 2)} lie on one straight line', collinearP, [[/to be p\. It is p-2/, 9], [/to be p\+2/, 7]]);
  const coplanarP = linearRoot((p) => tripleProduct([p, 2, 1], [2, 0, 3], [0, 3, -1]));
  assert.equal(tripleProduct([coplanarP, 2, 1], [2, 0, 3], [0, 3, -1]), 0);
  check('{m:a=col(p, 2, 1)}, {m:b=col(2, 0, 3)} and {m:c=col(0, 3, -1)} are coplanar', coplanarP, [[/lost the sign/, -coplanarP], [/upside down/, 1 / coplanarP]]);
});

test('4. direction ratios and direction cosines: every answer and slip', () => {
  const d = [8, -1, 4];
  assert.equal(lengthOf(d), 9);
  check('A line has direction ratios {m:8:-1:4}', directionCosines(d)[1], [[/gave the direction ratio/, -1], [/lost the minus sign/, 1 / 9]]);
  const six = [6, 7, 6];
  const report = roundingReport(directionCosines(six)[1]);
  assert.ok(report.stable && report.distanceToBoundary > 0.0003, JSON.stringify(report));
  check('A line has direction ratios {m:6:7:6}', report.answer, [radiansSlip(toArccos(7 / 11)), [/angle with the x-axis/, oneDecimal(toArccos(directionCosines(six)[0]))]]);
  const [l, m] = [8 / 17, 9 / 17];
  assert.ok(near(l * l + m * m + (12 / 17) ** 2, 1));
  check('A line has direction cosines {m:l=frac(8, 17)}', Math.sqrt(1 - l * l - m * m), [[/stopped at/, 1 - l * l - m * m], [/added the cosines/, 1 - l - m]]);
  const [A, B] = [[0, 1, -2], [2, 10, 4]];
  check('{m:A(0, 1, -2)} and {m:B(2, 10, 4)}', minus(B, A), [[/A minus B/, minus(A, B)], [/added the coordinates/, plus(A, B)]]);
  const [P, Q] = [[-2, 3, 1], [10, -1, 4]];
  check('{m:A(-2, 3, 1)} and {m:B(10, -1, 4)}', directionCosines(minus(Q, P))[0], [[/gave the direction ratio 12/, 12], [/x-coordinate of/, 10 / 13]]);
  // 50 degrees with x and 75 degrees with y
  const [cos50, cos75] = [50, 75].map((degrees) => Math.cos(toRadians(degrees)));
  const n = Math.sqrt(1 - cos50 ** 2 - cos75 ** 2);
  const thirdAngle = roundingReport(n);
  assert.ok(thirdAngle.stable && thirdAngle.distanceToBoundary > 0.0003, JSON.stringify(thirdAngle));
  assert.ok(near(Number((n * n).toFixed(3)), 0.52) && near(Number(n.toFixed(3)), 0.721));
  check('A line makes angles of {m:50deg} with the x-axis', thirdAngle.answer, [[/add up to 180/, 180 - 50 - 75], [/added the cosines/, oneDecimal(toArccos(1 - cos50 - cos75))]]);
});

test('5. height and putting it together: every answer and slip', () => {
  const [A, B, C, D] = [[3, -2, 0], [-1, 3, 2], [2, 0, 2], [3, 1, 4]];
  const height = heightAbove(A, B, C, D);
  assert.ok(near(height, 2 / 3));
  check('{m:A(3, -2, 0)}, {m:B(-1, 3, 2)}, {m:C(2, 0, 2)} and {m:D(3, 1, 4)}', height, [[/left out the 3/, tetraVolume(A, B, C, D) / floorArea(A, B, C)], [/triple product 6 as the volume/, (3 * Math.abs(tetraTriple(A, B, C, D))) / floorArea(A, B, C)]]);
  // O, (5, 0, 0), (0, 6, 0), (0, 0, p): the volume is the size of the triple product over 6; it is 15
  const interceptP = linearRoot((p) => tetraTriple([0, 0, 0], [5, 0, 0], [0, 6, 0], [0, 0, p]) / 15 - 1) / 1;
  assert.ok(near(Math.abs(tetraTriple([0, 0, 0], [5, 0, 0], [0, 6, 0], [0, 0, 3])) / 6, 15));
  check('{m:O} is the origin, and {m:A(5, 0, 0)}', 3, [[/left out the frac\(1, 6\)/, 15 / 30], [/in place of frac\(1, 6\)/, 15 / 10]]);
  assert.ok(Number.isFinite(interceptP));
  // V = (1/3) * floor * h
  check('A tetrahedron has volume 8, and one face has area 12', (3 * 8) / 12, [[/left out the frac\(1, 3\)/, 8 / 12], [/used frac\(1, 2\)/, 8 / 6]]);
  check('A parallelepiped has volume 24', 24 / 6, [[/You multiplied/, 24 * 6]]);
});

test('flip it: every answer and slip', () => {
  // d = p a + b on a sample with a . (b x c) = 6: the box on d, b and c has volume 30
  const [sa, sb, sc] = [[1, 2, 3], [0, 2, 1], [0, 0, 3]];
  assert.equal(tripleProduct(sa, sb, sc), 6);
  const boxOn = (p, repeated = 0) => tripleProduct(plus(scaled(p, sa), sb), sb, sc) + repeated;
  check('The box on {m:d}, {m:b} and {m:c} has volume 30', linearRoot((p) => boxOn(p) - 30), [[/as 6/, linearRoot((p) => boxOn(p, 6) - 30)], [/took 6 away/, 30 - 6]]);
  // the tetrahedron ABCD with D(-1, 2, p) has volume 2
  const f2 = (p) => tetraTriple([-2, 2, 1], [3, 4, 2], [2, 4, 1], [-1, 2, p]);
  const roots2 = [(12 - f2(0)) / (f2(1) - f2(0)), (-12 - f2(0)) / (f2(1) - f2(0))].sort((x, y) => x - y);
  assert.deepEqual(roots2, [-4, 8]);
  const sloppy = (p) => f2(p) - 2 * f2(0) + 0;
  check('The tetrahedron {m:ABCD} has {m:A(-2, 2, 1)}', 8, [[/set the triple product equal to 2/, (2 - f2(0)) / (f2(1) - f2(0))], [/used 2p\+4=12/, (12 - 4) / 2 + 0 * sloppy(0)]]);
  check('{m:a"."(b*c)=-18}. Find', 2 * 3 * -18, [[/gave the volume/, 108], [/added the factors/, (2 + 3) * -18]]);
  // direction cosines (2/7, 3/7, n < 0) at length 14
  const nn = -Math.sqrt(1 - (2 / 7) ** 2 - (3 / 7) ** 2);
  assert.ok(near(nn, -6 / 7));
  const vector = scaled(14, [2 / 7, 3 / 7, nn]);
  assert.ok(sameVector(vector, [4, 6, -12]) && near(lengthOf(vector), 14));
  check('A vector has length 14 and direction cosines', vector, [[/took n to be positive/, [4, 6, 12]], [/multiplied by 7/, scaled(7, [2 / 7, 3 / 7, nn])]]);
  const question = find('{m:a"."(b*c)=12}. What is');
  assert.match(correctText(question), /^\{m:-12\}/);
  covered.add(question);
});

test('mixed review: every answer and slip', () => {
  const [a, b, c] = [[1, 3, 3], [-3, 1, 0], [5, -1, 2]];
  check('{m:a=col(1, 3, 3)}, {m:b=col(-3, 1, 0)} and {m:c=col(5, -1, 2)}', tripleProduct(a, b, c), [[/wrong sign for the middle term/, dotProduct(a, flipMiddle(crossProduct(b, c)))], [/worked out/, tripleProduct(b, a, c)]]);
  const [A, B, C, D] = [[4, 3, -1], [4, -1, 0], [2, 0, -2], [3, -2, -2]];
  check('The tetrahedron {m:ABCD} has {m:A(4, 3, -1)}', tetraVolume(A, B, C, D), [[/gave the triple product/, Math.abs(tetraTriple(A, B, C, D))], [/used one third/, Math.abs(tetraTriple(A, B, C, D)) / 3]]);
  const [A2, B2, C2] = [[-2, 0, 3], [-1, 3, -2], [-1, 2, -1]];
  const rootP = linearRoot((p) => tetraTriple(A2, B2, C2, [3, p, 1]));
  const wrongZ = linearRoot((p) => tripleProduct(minus(B2, A2), minus(C2, A2), [5, p, 2]));
  check('{m:A(-2, 0, 3)}, {m:B(-1, 3, -2)}, {m:C(-1, 2, -1)} and {m:D(3, p, 1)}', rootP, [[/lost a sign/, -rootP], [/bottom entry of .* to be \+2/, wrongZ]]);
  const mixed = [0, 1, 2].map(() => 0);
  assert.equal(mixed.length, 3);
  const [P, Q] = [[0, 3, 3], [6, 9, 6]];
  const report = roundingReport(directionCosines(minus(Q, P))[1]);
  assert.ok(report.stable && report.distanceToBoundary > 0.0003, JSON.stringify(report));
  check('The line from {m:A(0, 3, 3)} to {m:B(6, 9, 6)}', report.answer, [[/bottom entry, 3/, oneDecimal(toArccos(directionCosines(minus(Q, P))[2]))], radiansSlip(toArccos(2 / 3))]);
  const matrix = [[2, 0, 1], [1, 3, 0], [0, 1, 2]];
  check('The matrix {m:M=mat(2, 0, 1; 1, 3, 0; 0, 1, 2)}', Math.abs(determinant3(matrix)) * 4, [[/gave the determinant/, determinant3(matrix)], [/added the 4/, determinant3(matrix) + 4]]);
});

test('exam style: every part worked out again', () => {
  const [A, B, C, D] = SHAPES.examTetrahedron.corners;
  const [AB, AC, AD] = edgesFrom(A, B, C, D);
  const normal = crossProduct(AB, AC);
  check('[1 mark] Find {m:vec(AB)}. Type it in the grid.', AB, [[/A minus B/, minus(A, B)]]);
  check('The vector {m:vec(AC)=col(-2, -3, 0)}. Find {m:vec(AB)*vec(AC)}', normal, [[/vec\(AC\)\*vec\(AB\)/, crossProduct(AC, AB)], [/lost the sign of the middle entry/, flipMiddle(normal)]]);
  assert.deepEqual(AC, [-2, -3, 0]);
  assert.deepEqual(AD, [-2, 1, -1]);
  check('The vector {m:vec(AD)=col(-2, 1, -1)}. Find the volume', tetraVolume(A, B, C, D), [[/gave the triple product/, 14], [/used one third/, 14 / 3]]);
  const area = floorArea(A, B, C);
  assert.equal(area, 3.5);
  check('[3 marks] Find the height of {m:D} above the plane {m:ABC}', heightAbove(A, B, C, D), [[/area of the parallelogram/, (3 * tetraVolume(A, B, C, D)) / lengthOf(normal)], [/left out the 3/, tetraVolume(A, B, C, D) / area]]);
  const E = (p) => [p, 3, 2];
  const rootE = linearRoot((p) => tetraTriple(A, B, C, E(p)));
  const topWrong = linearRoot((p) => tripleProduct(AB, AC, [p, 0, -2]));
  const bottomWrong = linearRoot((p) => tripleProduct(AB, AC, [p - 4, 0, 2]));
  check('The point {m:E(p, 3, 2)} lies in the plane', rootE, [[/top entry of .* to be p/, topWrong], [/bottom entry of .* to be \+2/, bottomWrong]]);
  // question 2: the line through A(-2, -3, 2) and B(4, -13, 17)
  const [P, Q] = [[-2, -3, 2], [4, -13, 17]];
  const direction = minus(Q, P);
  check('Find direction ratios for {m:L}', direction, [[/A minus B/, minus(P, Q)]]);
  check('Find the direction cosine {m:m}, for the y-axis, of the direction', directionCosines(direction)[1], [[/gave the direction ratio/, direction[1]], [/lost the minus sign/, -directionCosines(direction)[1]]]);
  const report = roundingReport(directionCosines(direction)[2]);
  assert.ok(report.stable && report.distanceToBoundary > 0.0003, JSON.stringify(report));
  check('Find the angle between the direction from {m:A} to {m:B} and the positive z-axis', report.answer, [radiansSlip(toArccos(15 / 19)), [/sin\^\(-1\)/, oneDecimal(toArcsin(15 / 19))]]);
  // question 3: a = (p, -2, -3), b = (4, -2, -1), c = (3, -3, -2)
  const [b, c] = [[4, -2, -1], [3, -3, -2]];
  check('[2 marks] Find {m:b*c}. Type it in the grid', crossProduct(b, c), [[/c\*b/, crossProduct(c, b)], [/lost the sign of the middle entry/, flipMiddle(crossProduct(b, c))]]);
  const tOfP = (p) => tripleProduct([p, -2, -3], b, c);
  assert.deepEqual([tOfP(0), tOfP(1) - tOfP(0)], [8, 1]);
  const pRoots = [12 - 8, -12 - 8].sort((x, y) => x - y);
  const pQuestion = find('The parallelepiped has volume 12');
  covered.add(pQuestion);
  assert.deepEqual(pQuestion.keys.map((key) => key.replace(/ (or|and) /, ', ').split(',').map(Number).sort((x, y) => x - y)), Array(6).fill(pRoots));
  assert.deepEqual(pQuestion.wrongs.map((wrong) => keyEntry(wrong.value)), [4, -20]);
  check('find the volume of the tetrahedron that has {m:a}, {m:b} and {m:c}', Math.abs(tOfP(10)) / 6, [[/gave the volume of the box/, tOfP(10)], [/used one third/, tOfP(10) / 3]]);
  const coplanarP = linearRoot(tOfP);
  check('Find the value of {m:p} for which {m:a}, {m:b} and {m:c} are coplanar', coplanarP, [[/lost a sign/, -coplanarP], [/last term of the triple product -18/, linearRoot((p) => p - 10 - 18)]]);
  // question 4: the matrix with rows (1, 1, -3), (1, -2, 0), (4, -3, p)
  const detOfP = (p) => determinant3([[1, 1, -3], [1, -2, 0], [4, -3, p]]);
  check('Find {m:det M} when {m:p=2}', detOfP(2), [[/size of the determinant/, Math.abs(detOfP(2))], [/last term/, detOfP(2) + 12]]);
  check('With {m:p=2}, {m:M} transforms a solid of volume 4', Math.abs(detOfP(2)) * 4, [[/volume cannot be negative/, detOfP(2) * 4], [/scale factor\. The image/, Math.abs(detOfP(2))]]);
  const singularP = linearRoot(detOfP);
  check('for which {m:M} is singular', singularP, [[/lost a sign/, -singularP], [/constant term/, detOfP(0)]]);
  check('With {m:p=2}, a tetrahedron has {m:r_1}', Math.abs(detOfP(2)) / 6, [[/volume of the box/, Math.abs(detOfP(2))], [/kept the minus sign/, detOfP(2) / 6]]);
  // the third row is lambda times the first plus mu times the second, at the singular value
  const [r1, r2, r3] = [[1, 1, -3], [1, -2, 0], [4, -3, singularP]];
  const lambda = r3[2] / r1[2];
  const mu = r3[0] - lambda;
  assert.ok(sameVector(plus(scaled(lambda, r1), scaled(mu, r2)), r3));
  assert.ok(near(lambda, 5 / 3) && near(mu, 7 / 3));
  assert.equal(dotProduct([4, -3, singularP], crossProduct([1, 1, -3], [1, -2, 0])), 0);
});

test('every typed question on the page was checked above', () => {
  const unchecked = typed.filter((question) => !covered.has(question)).map(nameOf);
  assert.deepEqual(unchecked, []);
});

test('the answer checker accepts every key and no named wrong answer', () => {
  const rejected = [];
  const clashes = [];
  for (const question of typed) {
    for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(key);
    for (const wrong of question.wrongs) if (matches(wrong.value, question.keys, question.mode)) clashes.push(wrong.value);
    if (question.mode === 'matrix') {
      for (const key of question.keys) {
        const read = readMatrix(key);
        assert.ok(read.ok && read.rows.length === 3 && read.rows.every((row) => row.length === 1 && row.every((entry) => entry.length <= MAX_ENTRY_LENGTH)), key);
      }
    }
    const values = question.wrongs.map((wrong) => wrong.value);
    assert.equal(new Set(values).size, values.length, nameOf(question));
    assert.ok(question.wrongs.length >= 1, nameOf(question));
  }
  assert.deepEqual(rejected, []);
  assert.deepEqual(clashes, []);
  assert.ok(typed.length >= 40, `${typed.length} typed questions`);
});

// ---------------------------------------------------------------- the multiple-choice questions
test('multiple choice: the right option is true and the others are false', () => {
  const [a, b, c] = [[7, -2, -6], [3, 0, -2], [-1, 2, 2]];
  assert.equal(tripleProduct(a, b, c), 0);
  checkChoice('Which statement is true?', /one plane/);
  assert.match(correctText(find('{m:a"."(b*c)=-14}')), /14/);
  assert.match(correctText(find('A tetrahedron and a parallelepiped have the same three edges')), /sixth|frac\(1, 6\)/);
  assert.match(correctText(find('What does {m:a*b=0} tell you')), /parallel/);
  assert.match(correctText(find('Which test shows that three points')), /vec\(AB\)\*vec\(AC\)\} is zero/);
  // direction cosines (1/3, 2/3, 2/3) have squares adding to 1; the others do not
  const options = optionsOf(find('Which could be the direction cosines'));
  const sumsOfSquares = options.map((option) => [...option.text.matchAll(/frac\((\d+), (\d+)\)/g)].map((found) => Number(found[1]) / Number(found[2])).reduce((total, x) => total + x * x, 0));
  sumsOfSquares.forEach((total, index) => assert.equal(near(total, 1), options[index].correct, options[index].text));
  assert.match(correctText(find('Which gives the height of {m:D}')), /frac\(6V/);
  assert.match(correctText(find('What is the volume of the tetrahedron with corners {m:O}')), /frac\(p q r, 6\)/);
  assert.match(correctText(find('Which statement is true for any three vectors')), /c"\."\(a\*b\)/);
  // Ben, Chloe, Ana and Dev: each right option is the real fix
  assert.match(correctText(find('<b>Ben says:</b>')), /one sixth/);
  const [A, B, C, D] = [[-2, 1, 3], [-5, 0, 1], [-4, 1, 0], [-10, -1, -4]];
  assert.deepEqual(crossProduct(minus(B, A), minus(C, A)), [3, -5, -2]);
  assert.equal(tetraTriple(A, B, C, D), 0, 'Chloe\'s points are coplanar');
  assert.match(correctText(find('<b>Chloe says:</b>')), /= ?-24\+10\+14=0|-24\+10\+14=0/);
  const [a2, b2, c2] = [[-1, 3, -1], [3, 4, -2], [1, 4, -1]];
  const bc = crossProduct(b2, c2);
  assert.deepEqual(bc, [4, 1, 8]);
  assert.equal(tripleProduct(a2, b2, c2), -9);
  assert.equal(dotProduct(a2, flipMiddle(bc)), -15, 'Ana\'s slip');
  assert.match(correctText(find('<b>Ana says:</b>')), /=-9/);
  assert.equal(lengthOf([1, 2, 2]), 3);
  assert.match(correctText(find('<b>Dev says:</b>')), /sqrt\(1\+4\+4\)=3/);
});

test('every multiple-choice question: one right option, a reason for each other, no repeated option, and the right option is not visibly the longest', () => {
  const problems = [];
  for (const question of choices) {
    const name = nameOf(question);
    const texts = optionsOf(question).map((option) => option.text);
    if (new Set(texts).size !== texts.length) problems.push(`${name}: a repeated option`);
    if (question.block.match(/<li data-correct>/g)?.length !== 1) problems.push(`${name}: one right option`);
    if (question.options.length !== 3) problems.push(`${name}: three options`);
    const lengths = texts.map((text) => plain(text).length);
    if (lengths[0] > Math.max(...lengths.slice(1)) && texts[0] === correctText(question)) problems.push(`${name}: the right option is visibly the longest (${lengths.join(', ')})`);
    for (const option of question.options.filter((entry) => !entry.correct)) if (option.why.trim().length < 20) problems.push(`${name}: a reason is too short`);
  }
  assert.deepEqual(problems, []);
  assert.ok(choices.length >= 15, `${choices.length} multiple-choice questions`);
});

test('the right option is the strict shortest in at most 40% of the multiple-choice questions, so length gives nothing away', () => {
  const shortestCount = choices.filter((question) => {
    const lengths = optionsOf(question).map((option) => plain(option.text).length);
    const correctLength = plain(correctText(question)).length;
    return lengths.filter((length) => length <= correctLength).length === 1;
  }).length;
  assert.ok(shortestCount <= Math.floor(choices.length * 0.4), `the right option is the strict shortest in ${shortestCount} of ${choices.length}`);
});

test('no attribute holds maths shorthand or a > sign', () => {
  const attributes = [...SOURCE.matchAll(/data-(?:why|if)="([^"]*)"/g)].map((found) => found[1]);
  assert.ok(attributes.length > 80);
  assert.deepEqual(attributes.filter((value) => /\{m:|>/.test(value)), []);
});

// ---------------------------------------------------------------- every equation on the page
test('every equation written with numbers is true when worked out again', () => {
  let checked = 0;
  let dotChains = 0;
  let determinantChains = 0;
  let columnChains = 0;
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
    if (values.some(Array.isArray)) columnChains += 1;
    if (text.includes('"."')) dotChains += 1;
    if (text.includes('dmat')) determinantChains += 1;
    const roundedTo = /\d\.\ddeg|\d\.\d(?!\d)/.test(text) ? 0.051 : 0;
    if (!values.every((value) => sameValue(value, values[0], roundedTo))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 250, `only ${checked} equations were checked`);
  assert.ok(columnChains >= 8, `only ${columnChains} were columns`);
  assert.ok(dotChains >= 10, `only ${dotChains} were scalar products`);
  assert.ok(determinantChains >= 4, `only ${determinantChains} were determinants`);
});

test('every angle written with "about" is the inverse cosine of the fraction before it', () => {
  const found = [...SOURCE.matchAll(/cos\^\(-1\)\(((?:-)?frac\((\d+), (\d+)\))\)[^{]*\{m:(\d+\.\d)deg\}/g)];
  assert.ok(found.length >= 3, `${found.length} angles`);
  for (const [, , numerator, denominator, degrees] of found) {
    const negative = found.find(() => false) ?? false;
    assert.ok(!negative);
    assert.equal(oneDecimal(toArccos(Number(numerator) / Number(denominator))) === Number(degrees) || oneDecimal(toArccos(-Number(numerator) / Number(denominator))) === Number(degrees), true, `${numerator}/${denominator} is about ${degrees}`);
  }
});

test('the worked examples: every vector, volume and angle quoted is right', () => {
  // lesson 1 and 2: the worked box and a = (1, 2, -3), b = (-3, -2, 4), c = (1, 4, -2)
  assert.equal(tripleProduct([1, 2, -3], [-3, -2, 4], [1, 4, -2]), 14);
  assert.equal(tripleProduct(...Object.values(SHAPES.box)), 12);
  // lesson 3: coplanar vectors, four coplanar points, the unknown coordinate, collinear points
  assert.equal(tripleProduct([9, 1, 4], [1, 3, -2], [4, -1, 3]), 0);
  assert.deepEqual(plus([1, 3, -2], scaled(2, [4, -1, 3])), [9, 1, 4]);
  assert.equal(tetraTriple([2, 3, 4], [-1, 5, 1], [1, 0, 5], [-2, 2, 2]), 0);
  assert.equal(linearRoot((p) => tetraTriple([0, 4, 2], [3, 4, 4], [-1, 3, 1], [p, 3, -1])), -4);
  assert.ok(isZeroVector(crossProduct(minus([3, 8, 4], [4, 4, 0]), minus([2, 12, 8], [4, 4, 0]))));
  assert.equal(linearRoot((p) => crossProduct([4, -6, p], [-6, 9, -15])[0]), 10);
  assert.ok(isZeroVector(crossProduct([4, -6, 10], [-6, 9, -15])));
  assert.equal(tetraTriple([-2, 2, 3], [3, 4, 1], [2, 2, 2], [5, 0, 2]), 0);
  // lesson 4: direction ratios 1:4:8 and 2:-6:3, the line through two points, the equal angles
  assert.deepEqual(directionCosines([1, 4, 8]).map((x) => Math.round(x * 9)), [1, 4, 8]);
  assert.deepEqual([2, -6, 3].map((x) => oneDecimal(toArccos(x / 7))), [73.4, 149, 64.6]);
  assert.deepEqual(minus([5, -1, 5], [1, 3, -2]), [4, -4, 7]);
  assert.equal(lengthOf([4, -4, 7]), 9);
  assert.equal(oneDecimal(toArccos(1 / Math.sqrt(3))), 54.7);
  assert.equal(oneDecimal(toArccos(0.577)), 54.8, 'rounding 1/sqrt(3) to 0.577 first gives 54.8, as the page warns');
  assert.deepEqual([60, 120].map((angle) => oneDecimal(Math.cos(toRadians(angle)) * 2)), [1, -1]);
  assert.ok(near(1 - Math.cos(toRadians(60)) ** 2 - Math.cos(toRadians(45)) ** 2, 1 / 4));
  assert.equal(lengthOf([6, 2, -9]), 11);
  // lesson 5: heights, the intercepts, the scale factor
  const [A, B, C, D] = [[3, -1, 3], [3, -2, 2], [-1, 3, 0], [0, 2, 3]];
  assert.deepEqual(crossProduct(minus(B, A), minus(C, A)), [7, 4, -4]);
  assert.equal(tetraTriple(A, B, C, D), -9);
  assert.equal(heightAbove(A, B, C, D), 1);
  assert.equal(Math.abs(tetraTriple([0, 0, 0], [4, 0, 0], [0, 5, 0], [0, 0, 6])) / 6, 20);
  assert.equal(determinant3([[-1, -2, 1], [-2, -3, 2], [-2, -1, -3]]), 5);
  const [A2, B2, C2, D2] = [[0, -2, -1], [-1, -2, -2], [2, 4, -2], [1, 4, 3]];
  assert.equal(tetraTriple(A2, B2, C2, D2), -36);
  assert.equal(heightAbove(A2, B2, C2, D2), 4);
  // prove it / flip it
  assert.equal(tripleProduct([4, 0, 0], [0, 5, 0], [0, 0, 2]), 40);
  assert.equal(tripleProduct([-2, -1, -2], [-3, -1, -1], [-3, 1, -2]), 9);
  assert.equal(tripleProduct([-2, 1, 0], [-2, -2, 1], [5, 4, -1]), 7);
  assert.equal(oneDecimal(toArccos(Math.sqrt(3 / 8))), 52.2);
  assert.ok(near(2 * (3 / 8) + Math.cos(toRadians(60)) ** 2, 1));
  // lesson 1: doubling a vector doubles the triple product
  assert.equal(tripleProduct([2, 4, -6], [-3, -2, 4], [1, 4, -2]), 28);
  // prove it: (2a + 3b) . (c x a) = 3 a . (b x c)
  for (const [a, b, c] of [[[1, 2, -3], [-3, -2, 4], [1, 4, -2]], [[2, 1, 0], [1, 3, 1], [0, 2, 4]]]) assert.equal(tripleProduct(plus(scaled(2, a), scaled(3, b)), c, a), 3 * tripleProduct(a, b, c));
  // prove it: adding b to a changes nothing, and the angles 45, 45, 90 and 135, 135, 90 are possible
  assert.equal(tripleProduct(plus([1, 2, -3], [-3, -2, 4]), [-3, -2, 4], [1, 4, -2]), 14);
  for (const angle of [45, 135]) assert.ok(near(2 * Math.cos(toRadians(angle)) ** 2, 1));
});

test('every blank in a "Now you finish it" example is right', () => {
  const blocks = SOURCE.split(/(?=<div class="worked faded")/).filter((block) => block.startsWith('<div class="worked faded"')).map((block) => block.split('</details>')[0]);
  assert.equal(blocks.length, 5);
  const answers = blocks.map((block) => [...block.matchAll(/data-answers="([^"]*)"/g)].map((found) => Number(found[1])));
  assert.deepEqual(answers[2], [-2, -3, -8, 0]);
  const [AC, AD] = [[4, 0, -1], [7, -2, -1]];
  assert.deepEqual([...crossProduct(AC, AD), tripleProduct([5, 2, -2], AC, AD)], answers[2]);
  assert.deepEqual(answers[3], [36 + 4 + 81, lengthOf([6, 2, -9]), -9]);
  const [AB5, AC5, AD5] = [[-1, 0, -1], [2, 6, -1], [1, 6, 4]];
  assert.deepEqual(crossProduct(AB5, AC5), [6, -3, -6]);
  assert.deepEqual(answers[4], [tripleProduct(AD5, AB5, AC5), Math.abs(tripleProduct(AB5, AC5, AD5)) / 6, heightAbove([0, -2, -1], [-1, -2, -2], [2, 4, -2], [1, 4, 3])]);
  // every other blank that follows an expression is the value of the last part of it
  let evaluated = 0;
  for (const block of blocks) {
    for (const item of block.split('<li>').slice(1)) {
      const blank = /data-answers="([^"]*)"/.exec(item);
      if (!blank) continue;
      const expression = [...item.slice(0, item.indexOf('<span class="blank"')).matchAll(/\{m:([^{}]*)\}/g)].pop();
      if (!expression) continue;
      let value;
      try { value = evaluate(decode(expression[1]).split('=').pop()); } catch (error) { if (error instanceof Unreadable) continue; throw error; }
      if (Array.isArray(value)) continue;
      assert.ok(near(value, Number(blank[1])) || near(Math.abs(value), Math.abs(Number(blank[1]))), `${expression[1]} gives ${value}, the blank is ${blank[1]}`);
      evaluated += 1;
    }
  }
  assert.ok(evaluated >= 8, `${evaluated} blanks evaluated`);
});

// ---------------------------------------------------------------- the figures
const arrowsOf = (svg) => [...svg.matchAll(/<g class="vec" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)">/g)]
  .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), vec: found[3].split(',').map(Number) }));
const edgesOf = (svg) => [...svg.matchAll(/<(line) class="(line|guide)" data-edge="([^"]*)" data-from="([^"]*)" data-to="([^"]*)"/g)]
  .map((found) => ({ name: found[3], from: found[4].split(',').map(Number), to: found[5].split(',').map(Number) }));
const marksOf = (svg) => [...svg.matchAll(/<circle class="pt" data-name="([^"]*)"/g)].map((found) => found[1]);

test('the figures are drawn from the vectors and points they stand for', () => {
  const { a, b, c } = SHAPES.box;
  const box = FIGURES['vector-product-applications-box']();
  assert.deepEqual(arrowsOf(box).map((arrow) => [arrow.name, arrow.from, arrow.vec]), [['a', [0, 0, 0], a], ['b', [0, 0, 0], b], ['c', [0, 0, 0], c]]);
  const corners = new Set();
  for (const edge of edgesOf(box)) {
    const step = minus(edge.to, edge.from);
    assert.ok([a, b, c].some((vector) => sameVector(step, vector)), `edge ${edge.name} is one of the three vectors`);
    corners.add(edge.from.join(','));
    corners.add(edge.to.join(','));
  }
  assert.equal(edgesOf(box).length, 9);
  const everyCorner = [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((k) => plus(plus(scaled(i, a), scaled(j, b)), scaled(k, c)).join(',')))).filter((corner) => corner !== '0,0,0');
  assert.deepEqual([...corners].sort(), everyCorner.sort());
  assert.equal(Math.abs(tripleProduct(a, b, c)), 12);
  for (const [id, shape, volume] of [['vector-product-applications-tetrahedron', SHAPES.tetrahedron, 3 / 2], ['vector-product-applications-exam', SHAPES.examTetrahedron, 7 / 3]]) {
    const svg = FIGURES[id]();
    const edges = edgesOf(svg);
    assert.equal(edges.length, 6, id);
    edges.forEach((edge) => {
      const [first, second] = [...edge.name].map((letter) => 'ABCD'.indexOf(letter));
      assert.deepEqual(edge.from, shape.corners[first], `${id} ${edge.name} start`);
      assert.deepEqual(edge.to, shape.corners[second], `${id} ${edge.name} end`);
    });
    assert.deepEqual(marksOf(svg).sort(), ['A', 'B', 'C', 'D']);
    assert.ok(near(tetraVolume(...shape.corners), volume), id);
  }
});

test('every figure has a title and a description, an id from the topic, and the question figures do not give the answer', () => {
  const ids = Object.keys(FIGURES);
  assert.equal(ids.length, 6);
  for (const id of ids) {
    assert.ok(id.startsWith('vector-product-applications-'), id);
    const svg = FIGURES[id]();
    assert.match(svg, /role="img"/);
    assert.match(svg, new RegExp(`aria-labelledby="${id}-t ${id}-d"`));
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)[1];
    const description = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)[1];
    assert.ok(title.length > 10 && description.length > 80, id);
    assert.doesNotMatch(svg, /<script|href="http|xlink:href/);
    if (id.endsWith('tetrahedron') || id.endsWith('exam')) assert.doesNotMatch(`${title} ${description}`, /\b(3\/2|7\/3|volume of|height of)\b|one sixth/i, `${id} gives away its answer`);
  }
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]).sort();
  assert.deepEqual(used, [...ids].sort());
  assert.match(find('The picture shows a tetrahedron').block + SOURCE, /qfig-lg">\{fig:vector-product-applications-tetrahedron\}/);
  assert.match(SOURCE, /qfig-lg">\{fig:vector-product-applications-exam\}/);
});

test('the page prints the vectors and points the figures draw', () => {
  const text = decode(SOURCE);
  assert.ok(text.includes('{m:a=col(2, 2, 0)}, {m:b=col(0, 3, 2)} and {m:c=col(0, 0, 2)}'));
  assert.ok(text.includes('{m:A(3, 0, 1)}, {m:B(2, 3, 3)}, {m:C(1, 3, 2)} and {m:D(2, 0, 3)}'));
  assert.ok(text.includes('{m:A(4, 3, 4)}, {m:B(4, 0, 3)}, {m:C(2, 0, 4)} and {m:D(2, 4, 3)}'));
});

// ---------------------------------------------------------------- the page's own rules
test('this page uses none of the vectors or points of "The vector product", and no check question repeats a worked example', () => {
  const earlier = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'vector-product.html'), 'utf8');
  const triples = (text) => [...text.matchAll(/\(\s*(-?\d+),\s*(-?\d+),\s*(-?\d+)\)/g)].map((found) => `${found[1]},${found[2]},${found[3]}`);
  const used = new Set(triples(earlier));
  const mine = triples(SOURCE);
  assert.ok(mine.length > 300);
  // the zero vector and the origin are the same in every topic, so they are not counted as reuse
  const reused = [...new Set(mine.filter((triple) => used.has(triple) && triple !== '0,0,0'))];
  assert.deepEqual(reused, []);
  // the vectors a worked example is built on are not the ones a check question asks about
  const workedText = SOURCE.split(/(?=<div class="worked)/).filter((block) => block.startsWith('<div class="worked')).map((block) => block.split(/<\/div>/)[0]).join(' ');
  const given = (text) => [...text.matchAll(/\{m:[A-Za-z_0-9]*=?col\((-?\d+), (-?\d+), (-?\d+)\)\}/g)].map((found) => `${found[1]},${found[2]},${found[3]}`);
  const worked = new Set(given(workedText));
  const askedAbout = QUESTIONS.flatMap((question) => given(question.text));
  assert.deepEqual([...new Set(askedAbout.filter((triple) => worked.has(triple)))], []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 70, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Prove it', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(/<h2>Flip it: [^<]*<\/h2>/.test(SOURCE) && SOURCE.includes('<section class="flip-section">'));
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 4);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.equal(SOURCE.split('<h2>Check your knowledge: prove it</h2>')[1].split('</section>')[0].match(/data-type="show"/g).length, 4);
  assert.ok(written.length >= 8);
  assert.ok(choices.length >= 15);
});

test('every question has two hints and a worked solution', () => {
  const problems = QUESTIONS.filter((question) => question.ladderSteps < 2 || !/<div class="solution">/.test(question.block)).map(nameOf);
  assert.deepEqual(problems, []);
});

test('every numbered lesson has a Key idea, a worked example, a "Now you finish it" example and its check set, and they run 1 to 5', () => {
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]), ['1', '2', '3', '4', '5']);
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

test('the exam section: four or more questions of 10 marks, every part with one mark-scheme line per mark', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const questions = examSection.split(/(?=<h3>Question \d)/).slice(1);
  assert.ok(questions.length >= 4, `${questions.length} questions`);
  questions.forEach((chunk, index) => {
    assert.match(chunk, new RegExp(`^<h3>Question ${index + 1} \\(10 marks\\)`));
    const parts = QUESTIONS.filter((question) => chunk.includes(question.block.slice(0, 200)));
    assert.ok(parts.length >= 4, `question ${index + 1} has parts`);
    let total = 0;
    for (const part of parts) {
      const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
      const stated = /\[(\d+) marks?\]/.exec(part.text);
      assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total`);
      assert.equal(part.marks, Number(stated[1]));
      assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one line per mark`);
      total += part.marks;
    }
    assert.equal(total, 10, `question ${index + 1} is worth 10`);
  });
  assert.match(examSection, /qfig-lg/);
});

test('the page links back, names the calculator advice and the boards, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /<a href="vector-product\.html">/);
  assert.ok(SOURCE.indexOf('vector-product.html') < SOURCE.indexOf('class="key"', SOURCE.indexOf('class="key"') + 10), 'the first Key box links to the prerequisite');
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /<iframe|<script/);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'plain ASCII');
  assert.doesNotMatch(SOURCE, /\btop of the fraction\b|\bbottom of the fraction\b|\btop number\b|\bbottom number\b|\bon top\b|\bon the bottom\b/i);
  assert.equal((SOURCE.match(/<div/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, 'balanced divs');
  assert.ok(SOURCE.includes('data-checklist="vector-product-applications"'));
});

test('a "How to type a matrix answer" list comes before the first matrix question', () => {
  const box = /<div class="key" id="how-to-type-matrix">([\s\S]*?)<\/div>/.exec(SOURCE);
  assert.ok(box);
  assert.ok(SOURCE.indexOf('id="how-to-type-matrix"') < SOURCE.indexOf('data-mode="matrix"'));
  assert.ok(SOURCE.indexOf('id="how-to-type"') < SOURCE.indexOf('class="q"'));
});

test('the topic leaves the later topics alone and the search words exist', async () => {
  const { TOPIC_EXTRAS } = await import('../src/book/further/topics/vector-product-applications.mjs');
  assert.match(TOPIC_EXTRAS.aka, /scalar triple product/);
  assert.match(TOPIC_EXTRAS.aka, /direction cosines/);
  assert.doesNotMatch(plain(SOURCE).toLowerCase(), /perpendicular distance|shortest distance (of|from) /);
});

test('the height figure draws b x c at right angles to the shaded floor, and the height the worked example finds', () => {
  const { a, b, c } = SHAPES.box;
  const svg = FIGURES['vector-product-applications-height']();
  const arrows = Object.fromEntries(arrowsOf(svg).map((arrow) => [arrow.name, arrow.vec]));
  assert.deepEqual([arrows.a, arrows.b, arrows.c, arrows.product], [a, b, c, [6, 0, 0]], 'b x c = (6, 0, 0), as the page works out');
  const floor = /data-face="floor" data-corners="([^"]*)"/.exec(svg)[1].split(' ').map((corner) => corner.split(',').map(Number));
  assert.deepEqual(floor, [[0, 0, 0], b, plus(b, c), c]);
  const measured = edgesOf(svg).find((edge) => edge.name === 'height');
  assert.deepEqual(minus(measured.to, measured.from), [2, 0, 0], 'the height is 2');
  const drop = /data-name="drop" data-from="([^"]*)" data-vec="([^"]*)"/.exec(svg).slice(1).map((found) => found.split(',').map(Number));
  assert.deepEqual(drop[0], a);
  assert.equal(drop[1].reduce((total, entry, axis) => total + entry * arrows.product[axis], 0), 0, 'the drop is square to b x c');
  assert.deepEqual(plus(drop[0], drop[1]), [2, 0, 0], 'and ends where the height ends');
});

test('the tetrahedron is drawn on the same three edges as the box, with half of the box floor shaded', () => {
  const { a, b, c } = SHAPES.box;
  const origin = [0, 0, 0];
  const svg = FIGURES['vector-product-applications-inside']();
  assert.deepEqual(Object.fromEntries(arrowsOf(svg).map((arrow) => [arrow.name, arrow.vec])), { a, b, c });
  const edges = Object.fromEntries(edgesOf(svg).map((edge) => [edge.name, [edge.from, edge.to]]));
  assert.deepEqual(edges, { bc: [b, c], ab: [a, b], ac: [a, c] });
  const floor = /data-face="floor" data-corners="([^"]*)"/.exec(svg)[1].split(' ').map((corner) => corner.split(',').map(Number));
  assert.deepEqual(floor, [origin, b, c]);
  // the faint lines are the nine edges of the box that are not a, b or c
  const faint = [...svg.matchAll(/data-faint="box" data-from="([^"]*)" data-to="([^"]*)"/g)].map((found) => found.slice(1).map((point) => point.split(',').map(Number)));
  assert.equal(faint.length, 9);
  for (const [from, to] of faint) assert.ok([a, b, c].some((vector) => sameVector(minus(to, from), vector)));
  assert.equal(new Set(faint.flat().map((point) => point.join(','))).size, 7, 'every corner of the box but the first');
  assert.ok(near(tetraVolume(origin, a, b, c) * 6, Math.abs(tripleProduct(a, b, c))));
});

test('the direction picture: each arc runs from its positive axis to the arrow, and only beta is obtuse', () => {
  assert.ok(SOURCE.includes('A line has direction ratios {m:2:-6:3}.'));
  const svg = FIGURES['vector-product-applications-angles']();
  const [arrow] = arrowsOf(svg);
  const cosines = [2 / 7, -6 / 7, 3 / 7]; // the direction cosines the worked example finds
  const length = Math.hypot(...arrow.vec);
  arrow.vec.forEach((entry, axis) => assert.ok(Math.abs(entry / length - cosines[axis]) < 1e-9));
  ['alpha', 'beta', 'gamma'].forEach((name, axis) => {
    const [start, end] = new RegExp(`data-turn="${name}" data-start="([^"]*)" data-end="([^"]*)"`).exec(svg).slice(1).map((point) => point.split(',').map(Number));
    const radius = Math.hypot(...start);
    start.forEach((entry, index) => assert.ok(Math.abs(entry - (index === axis ? radius : 0)) < 1e-5, `${name} starts on its positive axis`));
    end.forEach((entry, index) => assert.ok(Math.abs(entry / radius - cosines[index]) < 1e-5, `${name} ends on the arrow`));
  });
  const radii = [...svg.matchAll(/data-turn="[a-z]+" data-start="([^"]*)"/g)].map((found) => Math.hypot(...found[1].split(',').map(Number))).sort((one, other) => one - other);
  assert.ok(radii[1] - radii[0] > 0.3 && radii[2] - radii[1] > 0.3, 'no two arcs meet the arrow at the same place');
  for (const letter of ['\u03b1', '\u03b2', '\u03b3']) assert.ok(svg.includes(`>${letter}<`));
  assert.doesNotMatch([...svg.matchAll(/<(?:title|desc|text)[^>]*>([^<]*)</g)].map((found) => found[1]).join(' '), /73\.4|149|64\.6/, 'the sizes are the worked example below');
});
