// Checks for the Further Pure "The vector product" page (src/pages/courses/further-pure/vector-product.html) that a general test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here by code that shares nothing with the page's
// method. The page uses the formula a2b3 - a3b2, a3b1 - a1b3, a1b2 - a2b1; this file finds a vector product by expanding the 3 by 3
// determinant along its top row (cofactors with alternating signs), and then proves the result is a vector product in the
// geometric sense: it is perpendicular to both vectors, its length is |u||v| sin(angle) with the angle from Math.acos, and it makes a
// right-handed set with the two vectors (the 3 by 3 determinant of u, v and the product is positive). Each question is found by a
// piece of its own wording, so the numbers printed in the question are the ones used. Every wrong answer that has its own message is
// shown to be the value its named slip gives (each slip is written out again here and matched to its message by wording). Every
// sum, product, length, scalar product, vector product, 2 by 2 and 3 by 3 determinant and column written in a hint, message,
// solution or mark scheme is worked out again, and so is every angle and area. The static 3-D figures are read back: every arrow
// must be the vector it stands for, and the vector product arrow must be the vector product of the two arrows beside it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, SHAPES } from '../src/book/further/figures/vector-product.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'vector-product.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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

// ---------------------------------------------------------------- the vector product is what it should be
test('the independent vector product agrees with the page\'s formula and is a vector product in the geometric sense', () => {
  const pageFormula = ([a1, a2, a3], [b1, b2, b3]) => [a2 * b3 - a3 * b2, a3 * b1 - a1 * b3, a1 * b2 - a2 * b1];
  const samples = [[[1, 2, 3], [4, 5, 6]], [[2, 1, 3], [1, 4, 2]], [[1, 0, 2], [3, 1, -1]], [[2, -1, 1], [1, 3, 0]], [[-3, 0, 2], [5, 5, -1]]];
  for (const [u, v] of samples) {
    const product = crossProduct(u, v);
    assert.deepEqual(product, pageFormula(u, v));
    assert.ok(isGeometricVectorProduct(u, v, product), `${u} x ${v}`);
    assert.deepEqual(crossProduct(v, u), negated(product), 'swapping the vectors reverses the product');
    assert.ok(!isGeometricVectorProduct(u, v, negated(product)), 'the reverse is not right-handed');
  }
  assert.deepEqual(crossProduct([1, 0, 0], [0, 1, 0]), [0, 0, 1]);
  // the 3 by 3 determinant written in the determinant form on the page
  assert.equal(determinant3([[1, 0, 2], [3, 1, -1], [0, 0, 1]]), 1);
});

// ---------------------------------------------------------------- the typed and grid questions, each worked out again
test('the warm-up and recap', () => {
  const [a, b] = [[3, 1, -2], [2, -1, 4]];
  check('{m:a=col(3, 1, -2)} and {m:b=col(2, -1, 4)}. Find {m:a"."b}', dotProduct(a, b), [[/dropped the minus signs/, 6 + 1 + 8], [/left out the last pair/, 3 * 2 + 1 * -1]]);
  const u = [2, 3, 6];
  check('{m:u=col(2, 3, 6)}. Find {m:abs(u)}', lengthOf(u), [[/forgot the square root/, dotProduct(u, u)], [/did not square/, sum(u)]]);
  assert.equal(lengthOf(u), 7);
  const matrix = [[3, -2], [1, 4]];
  check('Find {m:dmat(3, -2; 1, 4)}', determinant2(matrix), [[/subtracted 2/, 3 * 4 - 2], [/left out the second product/, 3 * 4]]);
  assert.equal(determinant2(matrix), 14);
  // (2, k, 3) . (1, -4, 2) = 2 - 4k + 6 = 0
  const k = (2 + 6) / 4;
  assert.equal(dotProduct([2, k, 3], [1, -4, 2]), 0);
  check('are perpendicular. Find {m:k}', k, [[/stopped at/, 8], [/lost a sign/, -k]]);
  // z-coordinate 2 - t = -1
  const line = lineOf([1, 0, 2], [2, 1, -1]);
  const t = (-1 - line.point[2]) / line.direction[2];
  assert.equal(pointAt(line, t)[2], -1);
  check('has a point whose z-coordinate is', t, [[/lost a sign/, -t], [/worked out/, 2 + -1]]);
});

test('1. working out the vector product: every answer and slip', () => {
  const [a, b] = [[1, 2, 0], [0, 1, 3]];
  check('{m:a=col(1, 2, 0)} and {m:b=col(0, 1, 3)}. Find {m:a*b}', crossProduct(a, b), [[/lost the sign of the middle entry/, flipMiddle(crossProduct(a, b))], otherWayRound(a, b)]);
  const [c, d] = [[3, 1, 2], [1, 4, 5]];
  check('Find the bottom entry of {m:a*b}', crossProduct(c, d)[2], [[/added the two products/, 3 * 4 + 1 * 1], [/wrong way round/, crossProduct(d, c)[2]]]);
  const [e, f] = [[2, 3, -1], [4, 1, 2]];
  check('Find the top entry of {m:a*b}', crossProduct(e, f)[0], [[/took 1 away from 6/, 3 * 2 - 1], [/wrong way round/, crossProduct(f, e)[0]]]);
  const [g, h] = [[1, -2, 3], [2, 0, -1]];
  check('Find the middle entry of {m:a*b}', crossProduct(g, h)[1], [[/sign it has before the minus/, -crossProduct(g, h)[1]], [/took 1 away from 6/, 3 * 2 - 1]]);
  const [i, j] = [[2, 0, 1], [1, 3, -1]];
  assert.deepEqual(crossProduct(i, j), [-3, 3, 6]);
  check('Use the determinant form to find {m:a*b}', crossProduct(i, j), [[/forgot the minus sign in front of the/, flipMiddle(crossProduct(i, j))], otherWayRound(i, j)]);
  assert.deepEqual([determinant2([[2, 1], [1, -1]]), determinant2([[0, 1], [3, -1]]), determinant2([[2, 0], [1, 3]])], [-3, -3, 6]);
});

test('2. direction and length: every answer and slip', () => {
  const [a, b] = [[1, 2, 2], [0, 2, 1]];
  assert.deepEqual(crossProduct(a, b), [-2, -1, 2]);
  check('{m:a=col(1, 2, 2)} and {m:b=col(0, 2, 1)}. Find {m:abs(a*b)}', lengthOf(crossProduct(a, b)), [[/forgot the square root/, 9], [/added the sizes/, 2 + 1 + 2]]);
  check('{m:abs(a)=4}, {m:abs(b)=5} and the angle between', 4 * 5 * Math.sin(toRadians(30)), [[/gave abs\(a\)abs\(b\)/, 20], [/divided by sin 30deg/, 20 / Math.sin(toRadians(30))]]);
  const [c, d] = [[3, 0, 0], [3, 4, 0]];
  assert.deepEqual(crossProduct(c, d), [0, 0, 12]);
  const sine = lengthOf(crossProduct(c, d)) / (lengthOf(c) * lengthOf(d));
  assert.ok(near(sine, 4 / 5) && near(dotProduct(c, d) / (lengthOf(c) * lengthOf(d)), 3 / 5), 'sin is 4/5 and cos is 3/5');
  check('The angle between them is {m:theta}. Find {m:sin theta} as a fraction', sine, [[/found cos theta/, dotProduct(c, d) / (lengthOf(c) * lengthOf(d))], [/added the lengths/, 12 / (3 + 5)]]);
  const [e, f] = [[2, 1, 2], [0, 1, 1]];
  const unit = unitVector(crossProduct(e, f));
  assert.ok(near(lengthOf(unit), 1) && isNormalTo(unit, e, f) && sameDirection(unit, crossProduct(e, f)));
  check('Find the vector of length 1 in the direction of {m:a*b}', unit, [[/itself/, crossProduct(e, f)], [/opposite way/, unitVector(crossProduct(f, e))]]);
  const [g, h] = [[1, 2, 2], [3, 0, 4]];
  assert.deepEqual(crossProduct(g, h), [8, 2, -6]);
  const sineGH = lengthOf(crossProduct(g, h)) / (lengthOf(g) * lengthOf(h));
  assert.ok(near(sineGH, Math.sqrt(104) / 15));
  const acute = toArcsin(sineGH);
  assert.equal(oneDecimal(acute), 42.8);
  assert.ok(dotProduct(g, h) > 0 && near(acute, angleBetween(g, h)), 'a . b is positive, so the sine gives the angle itself');
  check('Find the angle between them using', oneDecimal(acute), [[/as a cosine/, oneDecimal(toArccos(sineGH))], radiansSlip(acute)]);
  const [p, q] = [[1, 1, 0], [-1, 0, 1]];
  assert.ok(near(lengthOf(crossProduct(p, q)), Math.sqrt(3)) && dotProduct(p, q) < 0);
  const obtuse = angleBetween(p, q);
  assert.equal(oneDecimal(obtuse), 120);
  assert.equal(oneDecimal(toArcsin(lengthOf(crossProduct(p, q)) / (lengthOf(p) * lengthOf(q)))), 60, 'the sine alone gives the acute angle');
  check('The vector product has length {m:abs(a*b)=sqrt(3)}', oneDecimal(obtuse), [[/gave the acute angle/, 60], radiansSlip(obtuse)]);
});

test('3. areas: every answer and slip', () => {
  const [a, b] = [[2, 0, 1], [2, 3, 0]];
  assert.deepEqual(crossProduct(a, b), [-3, 2, 6]);
  check('A parallelogram has sides {m:a=col(2, 0, 1)} and {m:b=col(2, 3, 0)}', lengthOf(crossProduct(a, b)), [[/forgot the square root/, 49], [/added the sizes/, 3 + 2 + 6]]);
  check('A triangle has sides {m:a=col(2, 0, 1)} and {m:b=col(2, 3, 0)}', lengthOf(crossProduct(a, b)) / 2, [[/area of the parallelogram/, 7], [/halved/, 49 / 2]]);
  const [A, B, C] = [[0, 2, 2], [3, 2, 5], [-1, 4, 0]];
  assert.deepEqual([minus(B, A), minus(C, A)], [[3, 0, 3], [-1, 2, -2]]);
  assert.deepEqual(crossProduct(minus(B, A), minus(C, A)), [-6, 3, 6]);
  check('Find the area of the triangle with corners {m:A(0, 2, 2)}', triangleArea(A, B, C), [[/forgot the half/, 9], [/halved the squared length/, 81 / 2]]);
  const [P, Q, R] = [[0, 1, 1], [1, 2, 3], [2, 1, 0]];
  check('{m:A(0, 1, 1)}, {m:B(1, 2, 3)} and {m:C(2, 1, 0)} are three points', crossProduct(minus(Q, P), minus(R, P)), [[/other way round/, crossProduct(minus(R, P), minus(Q, P))], [/position vectors/, crossProduct(Q, R)]]);
  assert.deepEqual(crossProduct(minus(Q, P), minus(R, P)), [-1, 5, -2]);
  const [s, t, u] = SHAPES.triangle.corners;
  assert.deepEqual([s, t, u], [[0, 1, 0], [2, -1, 3], [3, 3, 2]]);
  assert.equal(triangleArea(s, t, u), 7.5);
  check('The triangle {m:ABC} has {m:A(0, 1, 0)}', triangleArea(s, t, u), [[/forgot the half/, 15], [/added the entries/, (-10 + 5 + 10) / 2]]);
});

test('4. normals and planes: every answer and slip', () => {
  const [A, B, C] = [[1, 0, 0], [0, 2, 1], [1, 1, 3]];
  const normal = crossProduct(minus(B, A), minus(C, A));
  assert.deepEqual(normal, [5, 3, -1]);
  check('{m:A(1, 0, 0)}, {m:B(0, 2, 1)} and {m:C(1, 1, 3)} are three points', normal, [[/other way round/, crossProduct(minus(C, A), minus(B, A))], [/lost the sign of the middle entry/, flipMiddle(normal)]]);
  const plane = planeThrough(normal, C);
  assert.ok(isOnPlane(plane, A) && isOnPlane(plane, B) && isOnPlane(plane, C));
  check('A plane has normal {m:n=col(5, 3, -1)} and passes through {m:C(1, 1, 3)}', plane.k, [[/made the last product/, 5 + 3 + 3], [/left out the last product/, 5 + 3]]);
  const [A2, B2, C2] = [[2, 1, 0], [3, 3, 1], [1, 2, 3]];
  const normal2 = crossProduct(minus(B2, A2), minus(C2, A2));
  assert.deepEqual(normal2, [5, -4, 3]);
  const plane2 = planeThrough(normal2, A2);
  assert.ok(isOnPlane(plane2, B2) && isOnPlane(plane2, C2));
  check('has normal {m:col(5, -4, 3)}. Its equation is', plane2.k, [[/lost the minus sign on the middle product/, 10 + 4], [/stopped after the first product/, 10]]);
  const [b, c] = [[1, 1, 0], [0, 1, 1]];
  const planeVector = { point: [2, 1, 3], b, c };
  const normal3 = crossProduct(b, c);
  assert.deepEqual(normal3, [1, -1, 1]);
  check('has normal {m:n=col(1, -1, 1)}. Its equation is {m:x-y+z=h}', dotProduct(planeVector.point, normal3), [[/added the coordinates of the point/, sum(planeVector.point)], [/used a direction/, dotProduct(b, normal3)]]);
  const [n1, n2] = [[2, -1, 1], [1, 1, -2]];
  assert.deepEqual(crossProduct(n1, n2), [1, 5, 3]);
  assert.ok(isNormalTo(crossProduct(n1, n2), n1, n2));
  check('Work out {m:n_1*n_2}, where {m:n_1=col(2, -1, 1)}', crossProduct(n1, n2), [[/n_2\*n_1/, crossProduct(n2, n1)], [/added the two normals/, plus(n1, n2)]]);
});

test('5. the line (r - a) x d = 0: every answer and slip', () => {
  check('Write down its direction vector exactly as it appears in the equation', [1, -2, 3], [[/position vector/, [2, 1, 0]]]);
  const line = lineOf([0, 1, 4], [3, 1, -1]);
  check('Find the position vector of its point with {m:lambda=2}', pointAt(line, 2), [[/gave only 2d/, scaled(2, line.direction)]]);
  assert.deepEqual(pointAt(line, 2), [6, 3, 2]);
  // the point (3, k, 2) on the line through (1, 2, 0) with direction (1, -1, 1): (2, k - 2, 2) must be twice the direction
  const other = lineOf([1, 2, 0], [1, -1, 1]);
  const k = 0;
  assert.ok(isOnLine(other, [3, k, 2]));
  assert.ok(!isOnLine(other, [3, 4, 2]) && !isOnLine(other, [3, -2, 2]));
  check('The point {m:(3, k, 2)} is on the line', k, [[/stopped at/, -2], [/made the middle entry/, 4]]);
  const [A, B] = [[2, 0, 1], [3, 2, -1]];
  check('The line through {m:A(2, 0, 1)} and {m:B(3, 2, -1)}', minus(B, A), [[/vec\(BA\)/, minus(A, B)], [/added the position vectors/, plus(A, B)]]);
});

test('6. putting it together: every answer and slip', () => {
  const [A, B, C] = [[2, 0, 0], [0, 4, 0], [0, 0, 6]];
  assert.deepEqual(crossProduct(minus(B, A), minus(C, A)), [24, 12, 8]);
  assert.equal(lengthOf([24, 12, 8]), 28);
  check('A plane meets the axes at {m:A(2, 0, 0)}, {m:B(0, 4, 0)}', triangleArea(A, B, C), [[/forgot the half/, 28], [/halved the squared length/, 784 / 2]]);
  const [d1, d2] = [[2, 1, 0], [1, -1, 2]];
  assert.deepEqual(crossProduct(d1, d2), [2, -4, -3]);
  assert.ok(isNormalTo(crossProduct(d1, d2), d1, d2));
  check('Two lines have directions {m:d_1=col(2, 1, 0)}', crossProduct(d1, d2), [[/d_2\*d_1/, crossProduct(d2, d1)], [/lost the sign of the middle entry/, flipMiddle(crossProduct(d1, d2))]]);
  const area = 3 * 4 * Math.sin(toRadians(150));
  assert.ok(near(area, 6));
  check('A parallelogram has sides of length 3 and 4', area, [[/gave abs\(a\)abs\(b\)/, 12], [/halved the area/, 3]]);
});

test('flip it: every answer and slip', () => {
  // (2, 3, 1) x (k, 1, 4) has bottom entry 2 - 3k = -10
  const k = 4;
  assert.equal(crossProduct([2, 3, 5], [k, 1, 4])[2], -10);
  assert.ok([-5, -4, 3, 5].every((other) => crossProduct([2, 3, 5], [other, 1, 4])[2] !== -10));
  check('The bottom entry of {m:a*b} is {m:-10}', k, [[/stopped at/, 12], [/lost a sign/, -k]]);
  const [a, b] = [[2, 0, 1], [2, 3, 0]];
  const stretched = scaled(14 / lengthOf(crossProduct(a, b)), crossProduct(a, b));
  assert.deepEqual(stretched, [-6, 4, 12]);
  assert.equal(lengthOf(stretched), 14);
  check('Find a vector of length 14 in the direction of {m:a*b}', stretched, [[/That is a\*b, which has length 7/, crossProduct(a, b)], [/vector of length 1/, unitVector(crossProduct(a, b))]]);
  // the parallelogram on (1, 0, 2) and (k, 2, 0) has area 6 for k > 0
  const kArea = 2;
  assert.equal(lengthOf(crossProduct([1, 0, 2], [kArea, 2, 0])), 6);
  assert.ok(lengthOf(crossProduct([1, 0, 2], [4, 2, 0])) !== 6);
  check('has area 6. Find {m:k}', kArea, [[/stopped at/, 4]]);
  const sine = 12 / (3 * 8);
  check('The angle {m:theta} between {m:a} and {m:b} is acute', toArcsin(sine), [[/used the cosine/, toArccos(sine)], radiansSlip(toArcsin(sine))]);
  assert.ok(near(toArcsin(sine), 30));
});

test('mixed review: every answer and slip', () => {
  const [a, b] = [[1, 2, 2], [2, -2, 1]];
  assert.deepEqual(crossProduct(a, b), [6, 3, -6]);
  assert.equal(dotProduct(a, b), 0);
  check('{m:a=col(1, 2, 2)} and {m:b=col(2, -2, 1)}. Find {m:abs(a*b)}', lengthOf(crossProduct(a, b)), [[/That is a"\."b/, dotProduct(a, b)], [/forgot the square root/, 81]]);
  // bottom entry of (1, k, 2) x (2, 1, 0) is 1 - 2k = 7
  const k = (1 - 7) / 2;
  assert.equal(crossProduct([1, k, 2], [2, 1, 0])[2], 7);
  check('The bottom entry of {m:a*b} is 7', k, [[/lost a sign/, -k], [/added 1 to 7/, -(7 + 1) / 2]]);
  const line = lineOf([1, 0, 2], [1, 2, -1]);
  const plane = { normal: [2, 1, 1], k: 10 };
  const hit = meeting(line, plane);
  assert.deepEqual([hit.kind, hit.t], ['meet', 2]);
  check('meets the plane {m:2x+y+z=10}', hit.t, [[/stopped at/, plane.k - dotProduct(line.point, plane.normal)], [/added 4 to 10/, (plane.k + dotProduct(line.point, plane.normal)) / dotProduct(line.direction, plane.normal)]]);
  const [b2, c2] = [[1, 2, 0], [0, 2, 1]];
  check('has a normal {m:b*c}, where {m:b} and {m:c} are the two directions', crossProduct(b2, c2), [[/c\*b/, crossProduct(c2, b2)], [/lost the sign of the middle entry/, flipMiddle(crossProduct(b2, c2))]]);
  const sine = 4 / 5;
  const triangle = 0.5 * 10 * 6 * sine;
  check('A triangle has two sides of length 10 and 6', triangle, [[/forgot the half/, 10 * 6 * sine], [/forgot the sine/, 0.5 * 10 * 6]]);
  assert.equal(triangle, 24);
});

test('exam style: every part worked out again', () => {
  const [P, Q, R] = [[1, 1, 0], [-1, 4, 0], [1, 2, 3]];
  check('<b>(a)</b> [1 mark]', minus(Q, P), [[/P minus Q/, minus(P, Q)]]);
  check('<b>(b)</b> [1 mark]', minus(R, P), [[/P minus R/, minus(P, R)]]);
  const product = crossProduct(minus(Q, P), minus(R, P));
  assert.deepEqual(product, [9, 6, -2]);
  assert.ok(isGeometricVectorProduct(minus(Q, P), minus(R, P), product));
  check('<b>(d)</b> [2 marks]', triangleArea(P, Q, R), [[/forgot the half/, 11], [/halved the squared length/, 121 / 2]]);
  const plane = planeThrough([9, 6, -2], P);
  assert.ok(isOnPlane(plane, Q) && isOnPlane(plane, R) && sameDirection([9, 6, -2], product));
  check('<b>(e)</b> [2 marks]', plane.k, [[/added the entries of the normal/, 9 + 6 - 2], [/a direction in the plane/, dotProduct(minus(Q, P), product)]]);
  const [u, v] = [[1, 0, 1], [1, 1, 0]];
  check('<b>(f)</b> [2 marks]', crossProduct(u, v), [[/v\*u/, crossProduct(v, u)], [/lost the sign of the middle entry/, flipMiddle(crossProduct(u, v))]]);
  assert.ok(near(lengthOf(crossProduct(u, v)) / (lengthOf(u) * lengthOf(v)), Math.sqrt(3) / 2));
  assert.equal(dotProduct(u, v), 1);
  check('<b>(h)</b> [2 marks]', oneDecimal(angleBetween(u, v)), [[/gave the obtuse angle/, 120], radiansSlip(angleBetween(u, v))]);
  const [n1, n2] = [[1, 1, 2], [2, -1, 1]];
  check('<b>(i)</b> [2 marks]', crossProduct(n1, n2), [[/n_2\*n_1/, crossProduct(n2, n1)], [/added the two normals/, plus(n1, n2)]]);
  assert.deepEqual(crossProduct(n1, n2), [3, 3, -3]);
  const meetingLine = lineOf([3, 3, -1], scaled(1 / 3, crossProduct(n1, n2)));
  assert.deepEqual(meetingLine.direction, [1, 1, -1]);
  for (const [normal, k] of [[n1, 4], [n2, 2]]) assert.ok(isOnPlane({ normal, k }, meetingLine.point) && isNormalTo(normal, meetingLine.direction));
  const hit = meeting(meetingLine, { normal: [1, -1, 1], k: 3 });
  assert.deepEqual([hit.t, hit.point], [-4, [-1, -1, 3]]);
  check('<b>(k)</b> [2 marks]', hit.t, [[/lost a sign/, -hit.t], [/left out the/, meeting(lineOf([3, 3, 0], [1, 1, -1]), { normal: [1, -1, 1], k: 3 }).t]]);
  const exam4 = lineOf([2, 1, 0], [1, -1, 2]);
  assert.ok(isOnLine(exam4, [5, -2, 6]));
  assert.ok(isZeroVector(crossProduct(minus([5, -2, 6], exam4.point), exam4.direction)));
  check('<b>(m)</b> [1 mark]', pointAt(exam4, -1),[[/used lambda=1/, pointAt(exam4, 1)]]);
  const hit4 = meeting(exam4, { normal: [1, 1, 1], k: 7 });
  assert.deepEqual([hit4.t, hit4.point], [2, [4, -1, 4]]);
  check('<b>(n)</b> [2 marks]', hit4.t, [[/stopped at/, 4], [/added 3 to 7/, (7 + 3) / 2]]);
  const [a, c] = [[2, 3, -2], [2, -2, 3]];
  assert.deepEqual(crossProduct(a, c), [5, -10, -10]);
  check('<b>(o)</b> [1 mark]', crossProduct(a, c), [[/lost the sign of the middle entry/, flipMiddle(crossProduct(a, c))]]);
  check('<b>(p)</b> [2 marks]', lengthOf(crossProduct(a, c)), [[/forgot the square root/, 225], [/halved it/, 7.5]]);
  assert.equal(lengthOf(crossProduct(a, c)), 15);
  // the plane through O, A and C: x - 2y - 2z = 0
  const throughOrigin = { normal: [1, -2, -2], k: 0 };
  assert.ok(isOnPlane(throughOrigin, a) && isOnPlane(throughOrigin, c) && sameDirection(throughOrigin.normal, crossProduct(a, c)));
});

test('the written exam parts: each is shown true when worked out again', () => {
  // (c) the vector product of PQ and PR
  assert.deepEqual(crossProduct([-2, 3, 0], [0, 1, 3]), [9, 6, -2]);
  assert.deepEqual([3 * 3 - 0 * 1, 0 * 0 - -2 * 3, -2 * 1 - 3 * 0], [9, 6, -2]);
  // (g) sin theta = sqrt(3) / 2 for (1, 0, 1) and (1, 1, 0)
  const [u, v] = [[1, 0, 1], [1, 1, 0]];
  assert.ok(near(lengthOf(crossProduct(u, v)), Math.sqrt(3)) && near(lengthOf(u), Math.sqrt(2)) && near(lengthOf(v), Math.sqrt(2)));
  // (j) the point (2, 2, 0) lies on both planes
  assert.deepEqual([2 + 2 + 2 * 0, 2 * 2 - 2 + 0], [4, 2]);
  // (l) P(5, -2, 6) is on (r - (2, 1, 0)) x (1, -1, 2) = 0
  assert.deepEqual(minus([5, -2, 6], [2, 1, 0]), [3, -3, 6]);
  assert.deepEqual(crossProduct([3, -3, 6], [1, -1, 2]), [0, 0, 0]);
  // (q) the plane through O, A and C
  assert.deepEqual([2 - 6 + 4, 2 + 4 - 6], [0, 0]);
  assert.ok(sameDirection([5, -10, -10], [1, -2, -2]) && isMultiple([5, -10, -10], [1, -2, -2]));
  for (const question of written) covered.add(question);
});

test('every typed question on the page was checked above', () => {
  const unvisited = typed.filter((question) => !covered.has(question)).map(nameOf);
  assert.deepEqual(unvisited, []);
});

// ---------------------------------------------------------------- the multiple-choice questions
test('multiple choice: products, perpendicular vectors, normals and points on a line', () => {
  const swapped = checkChoice('{m:a*b=col(2, -1, 4)}. What is {m:b*a}?', /^\{m:col\(-2, 1, -4\)\}$/);
  const [rightSwap, sameSwap, someSigns] = optionsOf(swapped).map((option) => columnOf(option.text));
  assert.deepEqual(rightSwap, negated([2, -1, 4]));
  assert.deepEqual(sameSwap, [2, -1, 4]);
  assert.ok(!sameVector(someSigns, rightSwap) && sameVector(someSigns.slice(0, 2), rightSwap.slice(0, 2)), 'only the first two signs changed');

  const units = checkChoice('{m:i=col(1, 0, 0)} and {m:j=col(0, 1, 0)}. What is {m:i*j}?', /^\{m:col\(0, 0, 1\)\}$/);
  const [right, reversed, sumOfBoth] = optionsOf(units).map((option) => columnOf(option.text));
  assert.deepEqual(right, crossProduct([1, 0, 0], [0, 1, 0]));
  assert.deepEqual(reversed, crossProduct([0, 1, 0], [1, 0, 0]));
  assert.deepEqual(sumOfBoth, plus([1, 0, 0], [0, 1, 0]));

  const perpendicular = checkChoice('Which vector is perpendicular to both {m:a=col(1, 1, 0)} and {m:b=col(0, 1, 1)}?', /^\{m:col\(1, -1, 1\)\}$/);
  const [good, notEither, onlyFirst] = optionsOf(perpendicular).map((option) => columnOf(option.text));
  const [a, b] = [[1, 1, 0], [0, 1, 1]];
  assert.ok(isNormalTo(good, a, b) && sameDirection(good, crossProduct(a, b)));
  assert.ok(!isNormalTo(notEither, a) && dotProduct(notEither, a) === 2);
  assert.ok(isNormalTo(onlyFirst, a) && !isNormalTo(onlyFirst, b) && dotProduct(onlyFirst, b) === -1);

  const ninety = checkChoice('For two vectors, {m:abs(a*b)=abs(a)abs(b)}. What is the angle between them?', /^\{m:90deg\}$/);
  assert.equal(optionsOf(ninety).length, 3);
  assert.ok(near(Math.sin(toRadians(90)), 1) && near(Math.sin(0), 0) && !near(Math.sin(toRadians(45)), 1));

  const triangleChoice = checkChoice('{m:vec(AB)*vec(AC)=col(4, -3, 12)}. What is the area of the triangle {m:ABC}?', /^6\.5$/);
  assert.deepEqual(optionsOf(triangleChoice).map((option) => option.text), ['6.5', '13', '84.5']);
  assert.equal(lengthOf([4, -3, 12]) / 2, 6.5);
  assert.equal(lengthOf([4, -3, 12]), 13);
  assert.equal(lengthOf([4, -3, 12]) ** 2 / 2, 84.5);
  checkChoice('Which expression gives the area of the triangle {m:ABC}?', /^\{m:frac\(1, 2\)abs\(vec\(AB\)\*vec\(AC\)\)\}$/);

  const planeChoice = checkChoice('Which is a normal to the plane {m:r=col(1, 1, 1)+lambda col(2, 1, 0)+mu col(1, 0, 3)}?', /^\{m:col\(3, -6, -1\)\}$/);
  const [goodNormal, wrongSign, notNormal] = optionsOf(planeChoice).map((option) => columnOf(option.text));
  const [d, e] = [[2, 1, 0], [1, 0, 3]];
  assert.ok(isNormalTo(goodNormal, d, e) && sameVector(goodNormal, crossProduct(d, e)));
  assert.deepEqual(wrongSign, flipMiddle(goodNormal));
  assert.ok(!isNormalTo(wrongSign, d, e) && !isNormalTo(notNormal, d) && dotProduct(notNormal, d) === 5);

  checkChoice('Why is {m:n_1*n_2} a direction of the line where two planes meet?', /^The line lies in both planes, so it is perpendicular to both normals/);
  const pointChoice = checkChoice('Which point is on the line {m:(r-col(1, 0, 2))*col(1, 1, -1)=0}?', /^\{m:\(3, 2, 0\)\}$/);
  const lineChoice = lineOf([1, 0, 2], [1, 1, -1]);
  const [onLine, notOne, notTwo] = optionsOf(pointChoice).map((option) => decode(option.text).match(/-?\d+/g).map(Number));
  assert.ok(isOnLine(lineChoice, onLine) && !isOnLine(lineChoice, notOne) && !isOnLine(lineChoice, notTwo));
  assert.deepEqual([minus(notOne, lineChoice.point), minus(notTwo, lineChoice.point)], [[1, 1, 0], [2, 2, -1]]);
  checkChoice('In the equation {m:(r-a)*d=0}, what is the 0 on the right-hand side?', /^The zero vector/);
});

test('multiple choice: skew or not, and a vector product of two vectors in a plane', () => {
  const [first, second] = [lineOf([0, 0, 1], [1, 1, 0]), lineOf([1, 0, 0], [0, 1, 1])];
  const normal = crossProduct(first.direction, second.direction);
  assert.deepEqual(normal, [1, -1, 1]);
  const plane = planeThrough(normal, first.point);
  assert.equal(plane.k, 1);
  assert.ok(isOnPlane(plane, second.point) && isNormalTo(normal, second.direction), 'the second line lies in the plane of the first');
  assert.ok(!isMultiple(first.direction, second.direction), 'and they are not parallel');
  const meet = [1, 1, 1];
  assert.ok(isOnLine(first, meet) && isOnLine(second, meet), 'so they meet, at (1, 1, 1)');
  assert.deepEqual([pointAt(first, 1), pointAt(second, 1)], [meet, meet]);
  checkChoice('What does that tell you?', /^The lines are in one plane and are not parallel, so they meet$/);

  const inPlane = checkChoice('Two vectors both lie in the plane {m:3x-y+2z=6}. Which could be their vector product?', /^\{m:col\(6, -2, 4\)\}$/);
  const [good, flipped, other] = optionsOf(inPlane).map((option) => columnOf(option.text));
  const planeNormal = [3, -1, 2];
  assert.ok(isMultiple(good, planeNormal) && !isMultiple(flipped, planeNormal) && !isMultiple(other, planeNormal));
  assert.deepEqual(flipped, flipMiddle(planeNormal));
  // any two vectors in the plane have a vector product that is a multiple of the normal
  const [d, e] = [[1, 0, -1.5], [0, 2, 1]];
  assert.ok(isNormalTo(planeNormal, d, e) && isMultiple(crossProduct(d, e), planeNormal));

  checkChoice('Which statement about {m:a*b} is always true?', /^It is perpendicular to both/);
  const [u, v] = [[2, 1, 3], [1, 4, 2]];
  assert.ok(isNormalTo(crossProduct(u, v), u, v) && !sameVector(crossProduct(u, v), crossProduct(v, u)));
});

test('spot the mistake: each slip is the one the right option names', () => {
  // Ana: the middle entry is a3 b1 - a1 b3 = 12 - 5 = 7, not 1 * 5 - 4 * 3 = -7
  const [a, b] = [[1, 3, 4], [3, 1, 5]];
  assert.deepEqual(crossProduct(a, b), [11, 7, -8]);
  assert.equal(a[0] * b[2] - a[2] * b[0], -7);
  // the lesson's example of the determinant entries
  assert.deepEqual(crossProduct([1, 2, 3], [4, 5, 6]), [-3, 6, -3]);
  checkChoice('<b>Ana says:</b>', /She used the reversed products/);
  // Ben: |(2, 2, 1)| = 3 is the parallelogram, the triangle is 3/2
  assert.equal(lengthOf([2, 2, 1]), 3);
  checkChoice('<b>Ben says:</b>', /3 is the area of the parallelogram/);
  // Chloe: b x a = -(a x b)
  assert.deepEqual(negated([1, -2, 3]), [-1, 2, -3]);
  checkChoice('<b>Chloe says:</b>', /The order does matter/);
  // Dev: 12 / (5 * 4) = 3/5 gives 36.9 or 143.1; a . b = -16 is negative, so the angle is obtuse
  const sine = 12 / (5 * 4);
  assert.ok(near(sine, 3 / 5));
  assert.equal(oneDecimal(toArcsin(sine)), 36.9);
  assert.equal(oneDecimal(180 - toArcsin(sine)), 143.1);
  assert.equal(oneDecimal(toArccos(3 / 5)), 53.1);
  const cosine = -16 / (5 * 4);
  assert.ok(near(cosine, -4 / 5));
  assert.equal(oneDecimal(toArccos(cosine)), 143.1);
  assert.ok(near(Math.sin(toArccos(cosine) * Math.PI / 180), sine), 'the obtuse angle has the same sine');
  checkChoice('<b>Dev says:</b>', /a"\."b\} is negative, so the angle is obtuse|negative, so the angle is obtuse/);
  const claims = QUESTIONS.filter((question) => /<b>(Ana|Ben|Chloe|Dev) says:<\/b>/.test(question.text));
  assert.equal(claims.length, 4);
  claims.forEach((question) => covered.add(question));
});

// ---------------------------------------------------------------- the working written anywhere on the page
test('every sum, product, length, scalar product, vector product, determinant and column written anywhere on the page is true when worked out again', () => {
  let checked = 0;
  let vectorChains = 0;
  let dotChains = 0;
  let crossChains = 0;
  let determinantChains = 0;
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
    if (text.includes('dmat')) determinantChains += 1;
    const roundedTo = /\d\.\ddeg|\d\.\d(?!\d)/.test(text) ? 0.051 : 0;
    if (!values.every((value) => sameValue(value, values[0], roundedTo))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 200, `only ${checked} equations were checked`);
  assert.ok(vectorChains >= 45, `only ${vectorChains} of them were columns`);
  assert.ok(dotChains >= 25, `only ${dotChains} of them were scalar products`);
  assert.ok(crossChains >= 6, `only ${crossChains} of them were vector products of two columns`);
  assert.ok(determinantChains >= 5, `only ${determinantChains} of them were determinants`);
});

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
  assert.ok(about >= 2, `only ${about} approximate values`);
});

test('every plane written next to "Check" is satisfied by the point it is said to contain', () => {
  let verified = 0;
  for (const found of SOURCE.matchAll(/Check \{m:[A-Z]\}: \{m:([^{}]*)\}/g)) {
    const working = decode(found[1]).split('=');
    const values = working.map((part) => { try { return evaluate(part); } catch { return undefined; } }).filter((value) => typeof value === 'number');
    assert.ok(values.every((value) => near(value, values[0])), found[0]);
    verified += 1;
  }
  assert.ok(verified >= 6, `only ${verified} checks at a named point`);
});

test('the worked examples: products, angles, areas, planes and lines are right', () => {
  // 1: from the components, the determinant form, the other way round
  assert.deepEqual(crossProduct([2, 1, 3], [1, 4, 2]), [-10, -1, 7]);
  assert.deepEqual(crossProduct([1, 0, 2], [3, 1, -1]), [-2, 7, 1]);
  assert.deepEqual([determinant2([[0, 2], [1, -1]]), determinant2([[1, 2], [3, -1]]), determinant2([[1, 0], [3, 1]])], [-2, -7, 1]);
  assert.deepEqual(crossProduct([1, 4, 2], [2, 1, 3]), [10, 1, -7]);
  assert.deepEqual(crossProduct([2, -1, 1], [1, 3, 0]), [-3, 1, 7]);
  assert.ok(isNormalTo([-3, 1, 7], [2, -1, 1], [1, 3, 0]));
  // 2: perpendicular, an acute angle, an obtuse angle, a unit vector
  assert.ok(isNormalTo([-10, -1, 7], [2, 1, 3], [1, 4, 2]));
  const [a, b] = [[2, 1, 2], [2, 0, 1]];
  assert.deepEqual(crossProduct(a, b), [1, 2, -2]);
  assert.equal(oneDecimal(toArcsin(3 / (3 * Math.sqrt(5)))), 26.6);
  assert.equal(dotProduct(a, b), 6);
  const [c, d] = [[1, 0, 2], [1, 0, -1]];
  assert.deepEqual(crossProduct(c, d), [0, 3, 0]);
  assert.equal(dotProduct(c, d), -1);
  assert.equal(oneDecimal(toArcsin(3 / Math.sqrt(10))), 71.6);
  assert.equal(oneDecimal(180 - toArcsin(3 / Math.sqrt(10))), 108.4);
  assert.equal(oneDecimal(angleBetween(c, d)), 108.4);
  const [e, f] = [[2, 2, 1], [1, 0, 1]];
  assert.deepEqual(crossProduct(e, f), [2, -1, -2]);
  assert.equal(lengthOf([2, -1, -2]), 3);
  assert.ok(isNormalTo([2, -1, -2], e, f));
  // 3: areas
  assert.deepEqual(crossProduct([2, 1, 2], [2, -1, 0]), [2, 4, -4]);
  assert.equal(lengthOf([2, 4, -4]), 6);
  assert.equal(triangleArea([2, 1, 2], [5, 5, 2], [2, 1, 6]), 10);
  assert.deepEqual(crossProduct([3, 4, 0], [0, 0, 4]), [16, -12, 0]);
  assert.ok(near(triangleArea([1, 0, 2], [3, 1, 1], [2, 2, 4]), 5 * Math.sqrt(2) / 2));
  assert.ok(Math.abs(triangleArea([1, 0, 2], [3, 1, 1], [2, 2, 4]) - 3.54) < 0.005);
  assert.equal(triangleArea([1, 1, 1], [2, 1, 0], [0, 3, 1]), 1.5);
  assert.deepEqual(crossProduct([1, 0, -1], [-1, 2, 0]), [2, 1, 2]);
  // 4: planes
  const fromPoints = (A, B, C) => crossProduct(minus(B, A), minus(C, A));
  assert.deepEqual(fromPoints([2, 0, 0], [0, 2, 0], [0, 0, 1]), [2, 2, 4]);
  assert.deepEqual(SHAPES.plane.normal, [1, 1, 2]);
  assert.equal(planeThrough([1, 1, 2], [2, 0, 0]).k, 2);
  assert.deepEqual(fromPoints([1, 0, 2], [3, 1, 1], [2, 2, 4]), [4, -5, 3]);
  assert.equal(planeThrough([4, -5, 3], [1, 0, 2]).k, 10);
  assert.deepEqual(crossProduct([1, -1, 2], [2, 1, 1]), [-3, 3, 3]);
  assert.equal(planeThrough([-1, 1, 1], [1, 2, 0]).k, 1);
  assert.ok(isNormalTo([-1, 1, 1], [1, -1, 2], [2, 1, 1]));
  const [n1, n2] = [[1, 2, -1], [2, -1, 1]];
  assert.deepEqual(crossProduct(n1, n2), [1, -3, -5]);
  const seam = lineOf([1, 1, 0], [1, -3, -5]);
  assert.ok(isOnPlane({ normal: n1, k: 3 }, seam.point) && isOnPlane({ normal: n2, k: 1 }, seam.point));
  assert.ok(isOnPlane({ normal: n1, k: 3 }, pointAt(seam, 2)) && isOnPlane({ normal: n2, k: 1 }, pointAt(seam, 2)), 'every point of the line is on both planes');
  assert.deepEqual(fromPoints([1, 2, 0], [2, 3, 2], [0, 3, 1]), [-1, -3, 2]);
  const faded = planeThrough([-1, -3, 2], [1, 2, 0]);
  assert.equal(faded.k, -7);
  assert.ok(isOnPlane(faded, [2, 3, 2]) && isOnPlane(faded, [0, 3, 1]));
  // 5: lines
  const line = lineOf([1, 2, 3], [2, 0, 1]);
  assert.ok(isOnLine(line, [3, 2, 4]) && !isOnLine(line, [3, 3, 4]));
  assert.deepEqual(crossProduct([2, 1, 1], [2, 0, 1]), [1, 0, -2]);
  assert.deepEqual(crossProduct([1, 2, 3], [2, 0, 1]), [2, 5, -4]);
  assert.deepEqual(crossProduct([3, 2, 4], [2, 0, 1]), [2, 5, -4], 'r x b is the same for every point of the line');
  assert.deepEqual(minus([3, 1, 1], [1, 0, 2]), [2, 1, -1]);
  const test2 = lineOf([2, 1, 0], [1, -1, 3]);
  assert.ok(!isOnLine(test2, [4, 0, 6]));
  assert.deepEqual(crossProduct(minus([4, 0, 6], [2, 1, 0]), [1, -1, 3]), [3, 0, -1]);
  // 6: putting it together
  assert.deepEqual(fromPoints([1, 0, 0], [0, 2, 0], [0, 0, 3]), [6, 3, 2]);
  assert.equal(lengthOf([6, 3, 2]), 7);
  const together = planeThrough([6, 3, 2], [1, 0, 0]);
  assert.ok(isOnPlane(together, [0, 2, 0]) && isOnPlane(together, [0, 0, 3]));
  const [l1, l2] = [lineOf([1, 1, 0], [1, 2, 1]), lineOf([0, 3, 1], [2, 1, 0])];
  const skewNormal = crossProduct(l1.direction, l2.direction);
  assert.deepEqual(skewNormal, [-1, 2, -3]);
  const skewPlane = planeThrough(skewNormal, l1.point);
  assert.equal(skewPlane.k, 1);
  assert.equal(meeting(l2, skewPlane).kind, 'parallel', 'l2 is parallel to the plane of l1 but not in it, so the lines are skew');
  // the unknown from an area: k = 4
  assert.deepEqual(crossProduct([2, 0, 0], [0, 3, 4]), [0, -8, 6]);
  assert.equal(triangleArea([0, 0, 0], [2, 0, 0], [0, 3, 4]), 5);
  assert.notEqual(triangleArea([0, 0, 0], [2, 0, 0], [0, 3, 3]), 5);
  // flip it
  assert.deepEqual(crossProduct([2, 1, 0], [1, 3, 2]), [2, -4, 5]);
  assert.equal(triangleArea([0, 0, 0], [0, 3, 0], [3, 0, 4]), 7.5);
  assert.deepEqual(crossProduct([0, 3, 0], [3, 0, 4]), [12, 0, -9]);
  assert.deepEqual(crossProduct([2, 1, 0], [0, 2, -2]), [-2, 4, 4]);
  const longer = scaled(2, crossProduct([2, 1, 0], [0, 2, -2]));
  assert.deepEqual(longer, [-4, 8, 8]);
  assert.equal(lengthOf(longer), 12);
  assert.deepEqual(crossProduct([0, 0, 1], [1, 0, 0]).length, 3);
  assert.deepEqual(crossProduct([1, 0, 0], [0, 1, 1]), [0, -1, 1]);
  assert.ok(near(lengthOf([0, -1, 1]), Math.sqrt(2)));
  // the intercept triangle in the faded example of lesson 6
  assert.deepEqual(fromPoints([1, 0, 0], [0, 2, 0], [0, 0, 4]), [8, 4, 2]);
  const intercept = planeThrough([4, 2, 1], [1, 0, 0]);
  assert.equal(intercept.k, 4);
  assert.ok(isOnPlane(intercept, [0, 2, 0]) && isOnPlane(intercept, [0, 0, 4]));
  assert.ok(near(triangleArea([1, 0, 0], [0, 2, 0], [0, 0, 4]), Math.sqrt(21)));
});

test('every blank in a "Now you finish it" example is right', () => {
  const blocks = SOURCE.split(/(?=<div class="worked faded")/).filter((block) => block.startsWith('<div class="worked faded"')).map((block) => block.split('</details>')[0]);
  assert.equal(blocks.length, 6);
  const answers = blocks.map((block) => [...block.matchAll(/data-answers="([^"]*)"/g)].map((found) => Number(found[1])));
  const fromPoints = (A, B, C) => crossProduct(minus(B, A), minus(C, A));
  // 1: the three entries of (2, -1, 1) x (1, 3, 0)
  assert.deepEqual(answers[0], crossProduct([2, -1, 1], [1, 3, 0]));
  // 2: the entries of (2, 2, 1) x (1, 0, 1) and its length
  assert.deepEqual(answers[1], [...crossProduct([2, 2, 1], [1, 0, 1]), lengthOf(crossProduct([2, 2, 1], [1, 0, 1]))]);
  // 3: the entries of AB x AC for A(1, 1, 1), B(2, 1, 0), C(0, 3, 1) and the length
  const triangle = fromPoints([1, 1, 1], [2, 1, 0], [0, 3, 1]);
  assert.deepEqual(answers[2], [...triangle, lengthOf(triangle)]);
  // 4: the entries of AB x AC for A(1, 2, 0), B(2, 3, 2), C(0, 3, 1) and k = a . n
  const normal = fromPoints([1, 2, 0], [2, 3, 2], [0, 3, 1]);
  assert.deepEqual(answers[3], [...normal, dotProduct([1, 2, 0], normal)]);
  // 5: (p - a) x b for P(4, 0, 6) and the line through (2, 1, 0) with direction (1, -1, 3)
  assert.deepEqual(answers[4], crossProduct(minus([4, 0, 6], [2, 1, 0]), [1, -1, 3]));
  // 6: AB x AC for A(1, 0, 0), B(0, 2, 0), C(0, 0, 4), and k = a . n with the normal divided by 2
  const intercepts = fromPoints([1, 0, 0], [0, 2, 0], [0, 0, 4]);
  assert.deepEqual(answers[5], [...intercepts, dotProduct([1, 0, 0], scaled(1 / 2, intercepts))]);
});

// ---------------------------------------------------------------- the figures
function arrowsOf(svg) {
  return [...svg.matchAll(/<g class="vec" data-name="([^"]*)" data-from="([^"]*)" data-vec="([^"]*)">/g)]
    .map((found) => ({ name: found[1], from: found[2].split(',').map(Number), vec: found[3].split(',').map(Number) }));
}
const edgesOf = (svg) => [...svg.matchAll(/<(line) class="(line|guide)" data-edge="([^"]*)" data-from="([^"]*)" data-to="([^"]*)"/g)]
  .map((found) => ({ name: found[3], hidden: found[2] === 'guide', from: found[4].split(',').map(Number), to: found[5].split(',').map(Number) }));
const marksOf = (svg) => [...svg.matchAll(/<circle class="pt" data-name="([^"]*)"/g)].map((found) => found[1]);
/** The edges whose names start with `name-` run round a closed outline through exactly `corners`, in order. */
function outlineOf(svg, name, corners) {
  const edges = edgesOf(svg).filter((found) => found.name.startsWith(`${name}-`));
  assert.equal(edges.length, corners.length, `${name}: ${corners.length} edges`);
  edges.forEach((found, index) => {
    assert.deepEqual(found.from, corners[index], `${name}: edge ${index + 1} starts at its corner`);
    assert.deepEqual(found.to, corners[(index + 1) % corners.length], `${name}: edge ${index + 1} ends at the next corner`);
  });
}

test('the figures are drawn from the vectors and points they stand for', () => {
  const draw = (id) => FIGURES[id]();
  const origin = [0, 0, 0];
  // the direction figure: a, b, the face between them, and a third arrow that is their vector product
  const { a, b, product } = SHAPES.direction;
  const directionSvg = draw('vector-product-direction');
  outlineOf(directionSvg, 'face', [origin, a, plus(a, b), b]);
  const directionArrows = arrowsOf(directionSvg);
  const find3 = (name) => directionArrows.find((found) => found.name === name);
  assert.deepEqual([find3('a').from, find3('a').vec, find3('b').from, find3('b').vec], [origin, a, origin, b]);
  assert.deepEqual(find3('c').vec, crossProduct(find3('a').vec, find3('b').vec), 'the third arrow is the vector product of the first two');
  assert.deepEqual(product, crossProduct(a, b));
  assert.ok(isGeometricVectorProduct(a, b, find3('c').vec));
  assert.deepEqual(a, [2, 0, 0]);
  assert.deepEqual(b, [0, 2, 1]);
  // the parallelogram figure: the page prints a = (2, 1, 2) and b = (2, -1, 0), and the area 6
  const { a: pa, b: pb } = SHAPES.parallelogram;
  assert.deepEqual([pa, pb], [[2, 1, 2], [2, -1, 0]]);
  assert.equal(lengthOf(crossProduct(pa, pb)), 6);
  const parallelogramSvg = draw('vector-product-parallelogram');
  outlineOf(parallelogramSvg, 'shape', [origin, pa, plus(pa, pb), pb]);
  const diagonal = edgesOf(parallelogramSvg).find((found) => found.name === 'diagonal');
  assert.ok(diagonal.hidden && sameVector(diagonal.from, pa) && sameVector(diagonal.to, pb), 'the dashed line joins the ends of a and b');
  assert.deepEqual(arrowsOf(parallelogramSvg).map((found) => [found.name, found.vec]), [['a', pa], ['b', pb]]);
  // the plane figure: the triangle, and a normal from A that is the vector product halved
  const { corners, normal } = SHAPES.plane;
  const [A, B, C] = corners;
  const planeSvg = draw('vector-product-plane');
  outlineOf(planeSvg, 'triangle', corners);
  const fromPoints = crossProduct(minus(B, A), minus(C, A));
  assert.deepEqual(fromPoints, [2, 2, 4]);
  assert.deepEqual(normal, scaled(1 / 2, fromPoints));
  const normalArrow = arrowsOf(planeSvg).find((found) => found.name === 'n');
  assert.deepEqual([normalArrow.from, normalArrow.vec], [A, normal]);
  assert.ok(isNormalTo(normal, minus(B, A), minus(C, A)) && sameDirection(normal, fromPoints));
  assert.deepEqual(marksOf(planeSvg).sort(), ['A', 'B', 'C']);
  assert.ok(isOnPlane(planeThrough(normal, A), B) && isOnPlane(planeThrough(normal, A), C));
  // the question figure: the triangle the question gives, and its area
  const questionSvg = draw('vector-product-triangle');
  outlineOf(questionSvg, 'triangle', SHAPES.triangle.corners);
  assert.deepEqual(marksOf(questionSvg).sort(), ['A', 'B', 'C']);
  assert.equal(triangleArea(...SHAPES.triangle.corners), 7.5);
});

test('every figure has a title and a description, an id from the topic, and the question figure does not give the answer', () => {
  const ids = Object.keys(FIGURES);
  assert.equal(ids.length, 6);
  for (const id of ids) {
    assert.ok(id.startsWith('vector-product-'), id);
    const svg = FIGURES[id]();
    assert.match(svg, /role="img"/);
    assert.match(svg, new RegExp(`aria-labelledby="${id}-t ${id}-d"`));
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)[1];
    const description = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)[1];
    assert.ok(title.length > 10 && description.length > 80, id);
    assert.doesNotMatch(svg, /<script|href="http|xlink:href/);
  }
  const svg = FIGURES['vector-product-triangle']();
  const words = `${/<title[^>]*>([^<]*)</.exec(svg)[1]} ${/<desc[^>]*>([^<]*)</.exec(svg)[1]}`;
  assert.doesNotMatch(words, /\b7\.5\b|15|area of|half|vector product|right angle|isosceles|equilateral/i, 'the question figure gives away its answer');
  // every figure the page uses exists, and every figure is used
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]).sort();
  assert.deepEqual(used, [...ids].sort());
  const question = find('The triangle {m:ABC} has {m:A(0, 1, 0)}');
  assert.match(question.block, /\{fig:vector-product-triangle\}/);
});

test('the page prints the vectors and points the figures draw', () => {
  const text = decode(SOURCE);
  assert.ok(text.includes('{m:a=col(2, 0, 0)} and {m:b=col(0, 2, 1)}') && text.includes('{m:c=a*b=col(0, -2, 4)}'), 'the direction figure');
  assert.ok(text.includes('{m:a=col(2, 1, 2)} and {m:b=col(2, -1, 0)}'), 'the parallelogram figure');
  assert.ok(text.includes('{m:A(2, 0, 0)}, {m:B(0, 2, 0)} and {m:C(0, 0, 1)}') && text.includes('{m:n=col(1, 1, 2)}'), 'the plane figure');
  assert.ok(text.includes('{m:A(0, 1, 0)}, {m:B(2, -1, 3)} and {m:C(3, 3, 2)}'), 'the question figure');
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
  const fraction = typed.find((question) => question.keys[0] === '4/5');
  assert.ok(matches('4/5', fraction.keys, 'value') && matches('0.8', fraction.keys, 'value') && !matches('3/5', fraction.keys, 'value'));
  const angle = typed.find((question) => question.keys[0] === '42.8');
  assert.ok(matches('42.8', angle.keys, 'value') && !matches('42.7', angle.keys, 'value'));
  const unit = gridQuestions.find((question) => question.keys[0] === '-1/3 | -2/3 | 2/3');
  assert.ok(matches('-1/3 | -2/3 | 2/3', unit.keys, 'matrix'), 'fractions are accepted in a grid');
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

test('the real slips are all on the page: the middle sign, the other way round, the half, the sine and the cosine, obtuse for acute', () => {
  const everything = spoken(SOURCE);
  for (const slip of [/lost the sign of the middle entry/, /the other way round/, /forgot the half/, /forgot the square root/, /used the cosine|as a cosine/, /gave the acute angle/, /calculator was in radians/, /position vectors/, /added the two normals/, /lost the minus sign/, /unsimplified normal/]) {
    assert.match(everything, slip);
  }
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 7);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the vector product back to its parts', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 15, `${choices.length} multiple-choice questions`);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 4);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.ok(written.length >= 4, 'written answers with a mark scheme');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, and they run 1 to 6', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6']);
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
  assert.equal(totalMarks, 32);
  assert.ok(parts.filter((part) => part.type === 'show').length >= 4, 'written parts');
  assert.deepEqual(parts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)?.[1]), 'abcdefghijklmnopq'.split(''));
  assert.equal((examSection.match(/<p><b>Question \d\.<\/b>/g) ?? []).length, 5, 'five exam questions');
  // at least two questions use another topic: the scalar product and angles, a line meeting a plane, a plane through three points
  const text = plain(examSection);
  assert.match(text, /meets the plane/);
  assert.match(text, /scalar product/);
  assert.ok(parts.filter((part) => /angle|meet|plane/.test(plain(part.text))).length >= 6);
});

test('the page names the calculator advice, the boards and the next topics, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b>/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /degrees<\/b> mode/);
  assert.match(SOURCE, /compulsory for AQA, OCR and MEI, and Edexcel puts it in its optional Further Pure 1 paper/);
  assert.match(SOURCE, /<p class="where-use"><b>Where you will use this:<\/b> in the next topic/);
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
  for (const word of ['vector product', 'cross product', 'determinant form', 'perpendicular', 'right-hand rule', 'parallelogram', 'area of the triangle', 'normal', 'three points', 'where two planes meet', '(r - a) x d = 0', 'zero vector', 'degrees']) assert.ok(text.includes(word), word);
  // distances and the triple product are later topics, only named; none of their working appears here
  assert.doesNotMatch(text, /\btriple product\b[^.]*\b(find|work out)\b|\bvolume of a (tetrahedron|parallelepiped)\b[^.]*\bfind\b/);
  assert.doesNotMatch(text, /\bperpendicular distance\b|\bshortest distance (of|from) /);
  assert.doesNotMatch(SOURCE, /\u00d7/);
});

test('the flat parallelogram has the true lengths and angle of a and b, and its height is |b| sin theta', () => {
  const { a, b } = SHAPES.parallelogram;
  const svg = FIGURES['vector-product-base-height']();
  const tipOf = (name) => new RegExp(`data-side="${name}" data-to="([^"]*)"`).exec(svg)[1].split(',').map(Number);
  const [flatA, flatB] = [tipOf('a'), tipOf('b')];
  const close = (value, expected) => Math.abs(value - expected) < 1e-5;
  assert.ok(close(Math.hypot(...flatA), lengthOf(a)) && close(Math.hypot(...flatB), lengthOf(b)), 'the lengths');
  assert.ok(close(flatA[0] * flatB[0] + flatA[1] * flatB[1], dotProduct(a, b)), 'the angle between them');
  const [height, foot] = /data-height="([^"]*)" data-foot="([^"]*)"/.exec(svg).slice(1).map(Number);
  assert.ok(close(height * lengthOf(a), lengthOf(crossProduct(a, b))), 'base times height is the length of the vector product');
  assert.ok(close(foot, flatB[0]) && foot < flatA[0], 'the height drops from the tip of b on to the base');
  assert.ok(svg.includes('>height: |b| sin \u03b8<') && svg.includes('>base: |a|<'));
  const words = [...svg.matchAll(/<(?:title|desc|text)[^>]*>([^<]*)</g)].map((found) => found[1]).join(' ');
  assert.doesNotMatch(words, /\d/, 'no number, because the area is the worked example below');
});

test('the two crossing planes are drawn from their equations, with the vector product of the normals along the line where they meet', () => {
  assert.ok(SOURCE.includes('where the planes {m:x+2y-z=3} and {m:2x-y+z=1} meet'));
  const svg = FIGURES['vector-product-two-planes']();
  const point = [1, 1, 0];
  const planes = { first: { normal: [1, 2, -1], k: 3 }, second: { normal: [2, -1, 1], k: 1 } };
  const arrows = Object.fromEntries(arrowsOf(svg).map((arrow) => [arrow.name, arrow]));
  assert.deepEqual([arrows.n1.vec, arrows.n2.vec], [planes.first.normal, planes.second.normal]);
  for (const arrow of Object.values(arrows)) assert.deepEqual(arrow.from, point);
  assert.deepEqual(crossProduct(planes.first.normal, planes.second.normal), [1, -3, -5]);
  assert.ok(isNormalTo(arrows.direction.vec, planes.first.normal, planes.second.normal) && dotProduct(arrows.direction.vec, [1, -3, -5]) > 0, 'along n1 x n2, the same way round');
  const closeTo = (value, expected) => Math.abs(value - expected) < 1e-5;
  const faces = [...svg.matchAll(/data-face="(first|second)-[ab]" data-corners="([^"]*)"/g)].map((found) => ({ name: found[1], corners: found[2].split(' ').map((corner) => corner.split(',').map(Number)) }));
  assert.equal(faces.length, 4, 'two halves of each plane');
  for (const { name, corners } of faces) for (const corner of corners) assert.ok(closeTo(dotProduct(planes[name].normal, corner), planes[name].k), `${name}: a corner is on the plane`);
  const meeting = edgesOf(svg).find((edge) => edge.name === 'meeting');
  for (const end of [meeting.from, meeting.to]) for (const { normal, k } of Object.values(planes)) assert.ok(closeTo(dotProduct(normal, end), k), 'the line where they meet is on both planes');
  assert.ok(SOURCE.indexOf('{fig:vector-product-two-planes}') > SOURCE.indexOf('The line is {m:r=col(1, 1, 0)+lambda col(1, -3, -5)}'), 'the picture comes after the answer it shows');
});
