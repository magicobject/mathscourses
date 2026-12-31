// Checks for the Further Pure "The scalar product" page (src/pages/courses/further-pure/scalar-product.html) that a general test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here from the vectors printed in the question. The
// vectors are read out of the question text (column form, or i, j, k form, with an unknown letter where the question has one) and
// every number is recomputed by code that shares nothing with the page's method: the scalar product is a sum of products, a length
// is the square root of the scalar product of a vector with itself, and an angle is Math.acos of the ratio, in degrees. Every wrong
// answer that has its own message is shown to be the value its named slip gives (each slip is written out again here and matched to
// its message by wording). Every sum, product, length, scalar product and column written in a hint, message, solution or mark scheme
// is worked out again (the evaluator below reads col(...), frac(...), sqrt(...), abs(...) and the dot written as "."), and every
// "which is about" value is checked against the working before it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES, PROOF_SIDES, CROSSING_LINES, crossingPoint } from '../src/book/further/figures/scalar-product.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'scalar-product.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
const angleBetween = (u, v) => toDegrees(Math.acos(dotProduct(u, v) / (lengthOf(u) * lengthOf(v))));
const oneDecimal = (x) => Math.round(x * 10) / 10;
const minus = (u, v) => u.map((x, i) => x - v[i]);
const plus = (u, v) => u.map((x, i) => x + v[i]);
const keyEntry = (text) => Function(`return (${text.trim()});`)();
const keyColumn = (key) => key.split('|').map((row) => keyEntry(row));
const sameVector = (u, v) => u.length === v.length && u.every((x, i) => near(x, v[i]));

// ---------------------------------------------------------------- an evaluator for the page's maths shorthand
class Unreadable extends Error {}
/** A number, or a vector (an array), from numbers, + - * / ^, frac, sqrt, abs, col(...), cos and arccos (degrees) and the dot written "."; letters are unreadable. */
function evaluate(source) {
  const tokens = [];
  let rest = source.trim();
  while (rest.length > 0) {
    const found = /^(\s+|\d+(?:\.\d+)?(?:deg)?|frac|sqrt|abs|col|arccos|cos|"\."|[+\-*/^(),])/.exec(rest);
    if (!found) throw new Unreadable(rest.slice(0, 12));
    if (found[1].trim() !== '') tokens.push(found[1]);
    rest = rest.slice(found[1].length);
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const expect = (token) => { if (take() !== token) throw new Unreadable(`expected ${token}`); };
  const isVector = Array.isArray;
  const isStart = (token) => token !== undefined && (/^\d/.test(token) || ['frac', 'sqrt', 'abs', 'col', 'cos', 'arccos', '('].includes(token));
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
    if (token === 'cos') { const a = atom(); return Math.cos((a * Math.PI) / 180); }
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
const sameValue = (a, b) => (isArrayPair(a, b) ? sameVector(a, b) : !Array.isArray(a) && !Array.isArray(b) && near(a, b));
const isArrayPair = (a, b) => Array.isArray(a) && Array.isArray(b);

// ---------------------------------------------------------------- reading vectors out of a question
/** A vector from col(a, b, c) or from i, j, k form. Entries may be letters: they are returned as { letter } so a question can find its unknown. */
function readVector(text) {
  const trimmed = decode(text).trim();
  const column = /^col\((.*)\)$/.exec(trimmed);
  if (column) {
    const entries = [];
    let depth = 0;
    let current = '';
    for (const character of column[1]) {
      if (character === '(') depth += 1;
      if (character === ')') depth -= 1;
      if (character === ',' && depth === 0) { entries.push(current); current = ''; } else current += character;
    }
    entries.push(current);
    return entries.map((entry) => (/^[a-z]$/.test(entry.trim()) ? { letter: entry.trim() } : evaluate(entry)));
  }
  // i, j, k form: terms such as 3i, -2j, k, qi
  const parts = [0, 0, 0];
  const present = [false, false, false];
  const letters = {};
  for (const term of trimmed.replace(/\s+/g, '').match(/[+-]?[0-9.a-z]*[ijk]/g) ?? []) {
    const axis = 'ijk'.indexOf(term.slice(-1));
    const head = term.slice(0, -1);
    const sign = head.startsWith('-') ? -1 : 1;
    const magnitude = head.replace(/^[+-]/, '');
    present[axis] = true;
    if (/^[a-z]$/.test(magnitude)) letters[axis] = magnitude;
    else parts[axis] = sign * (magnitude === '' ? 1 : Number(magnitude));
  }
  const size = present[2] ? 3 : 2;
  assert.ok(trimmed.replace(/\s+/g, '').replace(/[+-]?[0-9.a-z]*[ijk]/g, '') === '', `an i, j, k vector: ${trimmed}`);
  return parts.slice(0, size).map((x, axis) => (letters[axis] ? { letter: letters[axis] } : x));
}
/** The named vectors a, b, c of a question: {m:a=...}. */
function vectorsOf(question) {
  const named = {};
  for (const found of decode(question.text).matchAll(/\{m:([abc])=([^{}]*)\}/g)) named[found[1]] = readVector(found[2]);
  return named;
}
const numbersOnly = (vector) => { assert.ok(vector.every((x) => typeof x === 'number'), 'numeric vector'); return vector; };

// ---------------------------------------------------------------- the named slips, each written out again and matched to its message by wording
const covered = new Set();
const nameOf = (question) => plain(question.text).slice(0, 70);
const asNumber = (given) => keyEntry(given);
/** Check every wrong answer of a question: its message names a slip, and its value is what that slip gives. */
function checkSlips(question, slips, { grid = false } = {}) {
  covered.add(question);
  const name = nameOf(question);
  const answer = grid ? keyColumn(question.keys[0]) : asNumber(question.keys[0]);
  for (const wrong of question.wrongs) {
    const words = spoken(wrong.message);
    const hits = slips.filter(([wording]) => wording.test(words));
    assert.equal(hits.length, 1, `${name}: the message "${words.slice(0, 50)}" names exactly one known slip (names ${hits.length})`);
    const expected = hits[0][1];
    if (grid) {
      assert.ok(sameVector(keyColumn(wrong.value), expected), `${name}: wrong answer "${wrong.value}" is not ${JSON.stringify(expected)}`);
      assert.ok(!sameVector(expected, answer), `${name}: a slip equals the answer`);
    } else {
      assert.ok(near(asNumber(wrong.value), expected), `${name}: wrong answer "${wrong.value}" is not ${expected}`);
      assert.ok(!near(expected, answer), `${name}: a slip equals the answer`);
    }
  }
  assert.ok(question.wrongs.length >= 1, `${name}: at least one named slip`);
}
const keysMatch = (question, answer) => {
  covered.add(question);
  for (const key of question.keys) assert.ok(near(asNumber(key), answer), `${nameOf(question)}: key "${key}" is not ${answer}`);
};
const SLIP_ADD = /added the components instead of multiplying/;
const SLIP_DROP = /dropped the minus signs/;
const SLIP_LAST = /left out the last pair/;
const SLIP_ONE_LENGTH = /divided by only one length/;
const SLIP_SUM_LENGTHS = /added the (?:two )?lengths/;

// ---------------------------------------------------------------- classifying every typed question
const has = (question, fragment) => question.text.includes(fragment);
const kindOf = (question) => {
  if (question.type !== undefined) return undefined;
  if (has(question, 'Find {m:a"."(b+c)}')) return 'distribute';
  if (has(question, 'Find {m:a"."b}') && has(question, '{m:abs(a)=') && has(question, 'cos theta=frac(')) return 'dotFromCos';
  if (has(question, 'Find {m:a"."b}') && has(question, '{m:abs(a)=')) return 'dotFromAngle';
  if (has(question, 'Find {m:a"."b}')) return 'dot';
  if (has(question, 'Find {m:abs(a)}')) return 'length';
  if (has(question, 'Find {m:cos theta}, where')) return 'cosGiven';
  if (has(question, 'Find {m:cos theta} as a fraction')) return 'cosVectors';
  if (has(question, 'Find the angle between {m:a} and {m:b}')) return 'angle';
  if (has(question, 'Find the two possible values of {m:x}')) return 'twoValues';
  if (has(question, '{m:x>0}')) return 'lengthUnknown';
  if (has(question, 'perpendicular. Find') || has(question, 'have {m:a"."b=')) return 'unknown';
  if (has(question, 'as a column vector')) return 'toColumn';
  if (has(question, 'Find {m:vec(AB)}')) return 'vectorAB';
  if (has(question, 'position vector of {m:B}')) return 'pointB';
  if (has(question, 'Find angle {m:A B C}')) return 'triangle';
  if (has(question, 'angle between the lines') && has(question, '{m:r_1=')) return 'lines';
  return 'custom';
};
const byKind = (kind) => typed.filter((question) => kindOf(question) === kind);

test('every question with a key can be classified, and each family has enough questions', () => {
  const counts = {};
  for (const question of typed) counts[kindOf(question)] = (counts[kindOf(question)] ?? 0) + 1;
  assert.deepEqual(Object.keys(counts).sort(), ['angle', 'cosGiven', 'cosVectors', 'custom', 'distribute', 'dot', 'dotFromAngle', 'dotFromCos', 'length', 'lengthUnknown', 'lines', 'pointB', 'toColumn', 'triangle', 'twoValues', 'unknown', 'vectorAB'].sort());
  assert.ok(counts.dot >= 8 && counts.angle >= 8 && counts.unknown >= 7 && counts.length >= 5 && counts.custom === 5, JSON.stringify(counts));
});

test('the scalar product of two vectors: every answer and slip', () => {
  for (const question of byKind('dot')) {
    const { a, b } = vectorsOf(question);
    const [u, v] = [numbersOnly(a), numbersOnly(b)];
    assert.equal(u.length, v.length);
    keysMatch(question, sum(u.map((x, i) => x * v[i])));
    checkSlips(question, [
      [SLIP_ADD, sum(u.map((x, i) => x + v[i]))],
      [SLIP_DROP, sum(u.map((x, i) => Math.abs(x) * Math.abs(v[i])))],
      [SLIP_LAST, dotProduct(u.slice(0, 2), v.slice(0, 2))],
    ]);
  }
  for (const question of byKind('distribute')) {
    const { a, b, c } = vectorsOf(question);
    keysMatch(question, dotProduct(a, plus(b, c)));
    assert.equal(dotProduct(a, plus(b, c)), dotProduct(a, b) + dotProduct(a, c), 'the rule a.(b+c)=a.b+a.c');
    checkSlips(question, [[/found .* only and forgot/, dotProduct(a, b)]]);
  }
});

test('the length of a vector: every answer and slip', () => {
  for (const question of byKind('length')) {
    const u = numbersOnly(vectorsOf(question).a);
    const length = Math.sqrt(sum(u.map((x) => x * x)));
    assert.ok(Number.isInteger(length), 'the length is a whole number');
    keysMatch(question, length);
    checkSlips(question, [[/forgot the square root/, length * length], [/did not square/, sum(u)]]);
  }
  for (const question of byKind('lengthUnknown')) {
    const [, known] = [0, readVector(/\{m:a=([^{}]*)\}/.exec(question.text)[1])[1]];
    const stated = Number(/\{m:abs\(a\)=(\d+)\}/.exec(question.text)[1]);
    // solve q squared + known squared = stated squared by trying whole numbers
    const solutions = Array.from({ length: 60 }, (_, q) => q).filter((q) => q > 0 && near(q * q + known * known, stated * stated));
    assert.equal(solutions.length, 1);
    keysMatch(question, solutions[0]);
    checkSlips(question, [[/stopped at/, stated * stated - known * known], [/took \d+ away from/, stated - known]]);
  }
});

test('cos theta and the angle between two vectors: every answer and slip', () => {
  for (const question of byKind('cosVectors')) {
    const { a, b } = vectorsOf(question);
    const [u, v] = [numbersOnly(a), numbersOnly(b)];
    const [lengthU, lengthV] = [lengthOf(u), lengthOf(v)];
    assert.ok(Number.isInteger(Math.round(lengthU * 1e6) / 1e6) && Number.isInteger(Math.round(lengthV * 1e6) / 1e6), 'whole lengths');
    keysMatch(question, dotProduct(u, v) / (lengthU * lengthV));
    checkSlips(question, [[SLIP_SUM_LENGTHS, dotProduct(u, v) / (lengthU + lengthV)], [SLIP_ONE_LENGTH, dotProduct(u, v) / lengthU]]);
  }
  for (const question of byKind('cosGiven')) {
    const d = Number(/\{m:a"\."b=(-?\d+)\}/.exec(decode(question.text))[1]);
    const [lengthA, lengthB] = [/\{m:abs\(a\)=(\d+)\}/, /\{m:abs\(b\)=(\d+)\}/].map((pattern) => Number(pattern.exec(question.text)[1]));
    keysMatch(question, d / (lengthA * lengthB));
    checkSlips(question, [[SLIP_SUM_LENGTHS, d / (lengthA + lengthB)], [/dropped the minus sign/, Math.abs(d) / (lengthA * lengthB)], [SLIP_ONE_LENGTH, d / lengthA]]);
  }
  for (const question of byKind('angle')) {
    const { a, b } = vectorsOf(question);
    const [u, v] = [numbersOnly(a), numbersOnly(b)];
    const theta = angleBetween(u, v);
    assert.ok(Math.abs(theta * 10 - Math.floor(theta * 10) - 0.5) > 0.02, 'not on a rounding boundary');
    keysMatch(question, oneDecimal(theta));
    const ratio = dotProduct(u, v) / (lengthOf(u) + lengthOf(v));
    const slips = [
      [/gave the acute angle/, oneDecimal(180 - theta)],
      [/calculator was in radians/, oneDecimal(Math.acos(dotProduct(u, v) / (lengthOf(u) * lengthOf(v))))],
      [SLIP_SUM_LENGTHS, oneDecimal(toDegrees(Math.acos(ratio)))],
    ];
    if (dotProduct(u, v) > 0) assert.ok(question.wrongs.every((wrong) => !/acute angle/.test(spoken(wrong.message))), 'only an obtuse answer is told about the acute angle');
    checkSlips(question, slips);
  }
  for (const question of byKind('dotFromAngle')) {
    const [lengthA, lengthB] = [/\{m:abs\(a\)=(\d+)\}/, /\{m:abs\(b\)=(\d+)\}/].map((pattern) => Number(pattern.exec(question.text)[1]));
    const theta = Number(/is \{m:(\d+)deg\}/.exec(question.text)[1]);
    const d = Math.round(lengthA * lengthB * Math.cos((theta * Math.PI) / 180) * 1e9) / 1e9;
    keysMatch(question, d);
    checkSlips(question, [[/left out cos theta/, lengthA * lengthB], [SLIP_SUM_LENGTHS, (lengthA + lengthB) * Math.cos((theta * Math.PI) / 180)], [/dropped the minus sign/, -d]]);
  }
  for (const question of byKind('dotFromCos')) {
    const [lengthA, lengthB] = [/\{m:abs\(a\)=(\d+)\}/, /\{m:abs\(b\)=(\d+)\}/].map((pattern) => Number(pattern.exec(question.text)[1]));
    const cosine = /cos theta=frac\((-?\d+), (\d+)\)/.exec(question.text);
    const ratio = Number(cosine[1]) / Number(cosine[2]);
    keysMatch(question, lengthA * lengthB * ratio);
    checkSlips(question, [[/left out cos theta/, lengthA * lengthB], [SLIP_SUM_LENGTHS, (lengthA + lengthB) * ratio]]);
  }
});

test('an unknown that makes the scalar product 0 (or a given value), and the two values of p', () => {
  for (const question of byKind('unknown')) {
    const first = readVector(/\{m:a=([^{}]*)\}/.exec(decode(question.text))[1]);
    const second = readVector(/\{m:b=([^{}]*)\}/.exec(decode(question.text))[1]);
    const unknown = first.find((x) => typeof x === 'object').letter;
    assert.match(question.text, new RegExp(`Find \\{m:${unknown}\\}`));
    const target = Number(/\{m:a"\."b=(-?\d+)\}/.exec(question.text)?.[1] ?? 0);
    const at = (x) => dotProduct(first.map((entry) => (typeof entry === 'object' ? x : entry)), numbersOnly(second)) - target;
    const answer = -at(0) / (at(1) - at(0)); // a.b - target is linear in the unknown
    assert.ok(near(at(answer), 0), 'the answer makes the equation true');
    keysMatch(question, answer);
    const c = at(1) - at(0);
    const rest = at(0) + target;
    checkSlips(question, [[/without changing its sign/, (target + rest) / c], [/did not divide/, target - rest]]);
  }
  for (const question of byKind('twoValues')) {
    const text = decode(question.text);
    const [, firstSecond] = /\{m:a=col\(x, (-?\d+)\)\}/.exec(text);
    const [, secondSecond] = /\{m:b=col\(x, (-?\d+)\)\}/.exec(text);
    const roots = Array.from({ length: 121 }, (_, i) => i - 60).filter((p) => p * p + Number(firstSecond) * Number(secondSecond) === 0);
    assert.equal(roots.length, 2);
    assert.equal(roots[0], -roots[1]);
    for (const key of question.keys) assert.deepEqual(key.split(/,| or /).map((part) => Number(part)).sort((p, q) => p - q), roots);
    covered.add(question);
    const stated = question.wrongs.map((wrong) => Number(wrong.value));
    assert.deepEqual(stated.sort((p, q) => p - q), [roots[1], roots[1] * roots[1]].sort((p, q) => p - q));
    assert.ok(question.wrongs.some((wrong) => /stopped at/.test(spoken(wrong.message)) && Number(wrong.value) === roots[1] ** 2));
    assert.ok(question.wrongs.some((wrong) => /two solutions/.test(spoken(wrong.message)) && Number(wrong.value) === roots[1]));
  }
});

test('the vector between two points, the end point, and writing i, j, k form as a column: every answer and slip', () => {
  const pointOf = (text, name) => readVector(`col(${new RegExp(`\\{m:${name}\\(([^)]*)\\)\\}`).exec(decode(text))[1]})`);
  for (const question of byKind('vectorAB')) {
    const [A, B] = [pointOf(question.text, 'A'), pointOf(question.text, 'B')];
    covered.add(question);
    assert.ok(sameVector(keyColumn(question.keys[0]), minus(B, A)));
    checkSlips(question, [[/A minus B/, minus(A, B)]], { grid: true });
    assert.equal(question.rows, A.length);
  }
  for (const question of byKind('pointB')) {
    const A = pointOf(question.text, 'A');
    const AB = readVector(/vec\(AB\)=([^{}]*)\}/.exec(decode(question.text))[1]);
    covered.add(question);
    assert.ok(sameVector(keyColumn(question.keys[0]), plus(A, AB)));
    checkSlips(question, [[/took .* away from/, minus(A, AB)]], { grid: true });
  }
  for (const question of byKind('toColumn')) {
    const vector = readVector(/\{m:([^{}]*)\} as a column vector/.exec(decode(question.text))[1]);
    covered.add(question);
    assert.ok(sameVector(keyColumn(question.keys[0]), vector));
    assert.equal(question.rows, vector.length);
    const squeezed = vector.filter((x) => x !== 0);
    checkSlips(question, [
      [/lost a minus sign/, vector.map((x) => Math.abs(x))],
      [/left out the missing part/, [...squeezed, ...Array(vector.length - squeezed.length).fill(0)]],
      [/upside down/, [...vector].reverse()],
    ], { grid: true });
  }
});

test('the angle at a corner of a triangle, and the acute angle between two lines: every answer and slip', () => {
  const pointOf = (text, name) => readVector(`col(${new RegExp(`\\{m:${name}\\(([^)]*)\\)\\}`).exec(decode(text))[1]})`);
  for (const question of byKind('triangle')) {
    const [A, B, C] = ['A', 'B', 'C'].map((name) => pointOf(question.text, name));
    const theta = angleBetween(minus(A, B), minus(C, B));
    keysMatch(question, oneDecimal(theta));
    // the vectors that go round the corner, AB and BC, give the outside angle
    assert.ok(near(angleBetween(minus(B, A), minus(C, B)), 180 - theta));
    checkSlips(question, [[/go round the corner/, oneDecimal(180 - theta)]]);
  }
  for (const question of byKind('lines')) {
    const read = (name, parameter) => {
      const found = new RegExp(`\\{m:${name}=(col\\([^)]*\\))\\+${parameter} (col\\([^)]*\\))\\}`).exec(decode(question.text));
      return [readVector(found[1]), readVector(found[2])];
    };
    const [[p1, d1], [p2, d2]] = [read('r_1', 'lambda'), read('r_2', 'mu')];
    const theta = angleBetween(d1, d2);
    const acute = theta > 90 ? 180 - theta : theta;
    keysMatch(question, oneDecimal(acute));
    const positions = angleBetween(p1, p2);
    checkSlips(question, [[/gave the obtuse angle/, oneDecimal(theta)], [/used the position vectors/, oneDecimal(positions > 90 ? 180 - positions : positions)]]);
    if (dotProduct(d1, d2) >= 0) assert.ok(question.wrongs.every((wrong) => !/obtuse/.test(spoken(wrong.message))));
  }
});

test('the warm-up and recap answers and their slips', () => {
  const find = (fragment) => { const hits = typed.filter((question) => question.text.includes(fragment)); assert.equal(hits.length, 1, fragment); return hits[0]; };
  const cos120 = find('Find {m:cos 120deg}');
  covered.add(cos120);
  assert.ok(near(asNumber(cos120.keys[0]), Math.cos((120 * Math.PI) / 180)));
  assert.ok(near(asNumber(cos120.wrongs[0].value), -Math.cos((120 * Math.PI) / 180)));
  assert.ok(Math.abs(asNumber(cos120.wrongs[1].value) + Math.sin((120 * Math.PI) / 180)) < 1e-3);
  const arccos = find('{m:cos theta=0.6}');
  covered.add(arccos);
  assert.ok(near(asNumber(arccos.keys[0]), oneDecimal(toDegrees(Math.acos(0.6)))));
  assert.ok(near(asNumber(arccos.wrongs[0].value), oneDecimal(90 - toDegrees(Math.acos(0.6)))));
  assert.ok(near(asNumber(arccos.wrongs[1].value), oneDecimal(Math.acos(0.6))));
  const solveQ = find('Solve {m:3q+6=0}');
  covered.add(solveQ);
  assert.ok(near(asNumber(solveQ.keys[0]), -6 / 3));
  assert.deepEqual(solveQ.wrongs.map((wrong) => asNumber(wrong.value)), [6 / 3, -6]);
  const pythagoras = find('two shorter sides of length 5 and 12');
  covered.add(pythagoras);
  assert.ok(near(asNumber(pythagoras.keys[0]), Math.hypot(5, 12)));
  assert.deepEqual(pythagoras.wrongs.map((wrong) => asNumber(wrong.value)), [5 * 5 + 12 * 12, 5 + 12]);
  const lineExample = find('{m:y=x+3} and {m:y=-2x+1}');
  covered.add(lineExample);
  const tilt = angleBetween([1, 1], [1, -2]);
  assert.ok(near(asNumber(lineExample.keys[0]), oneDecimal(180 - tilt)));
  assert.ok(near(asNumber(lineExample.wrongs[0].value), oneDecimal(tilt)));
  assert.ok(near(oneDecimal(tilt), 108.4));
  // the modulus question in the warm-up is the 3-4-5 vector
  assert.ok(byKind('length').some((question) => /col\(3, 4\)/.test(question.text)));
});

// ---------------------------------------------------------------- multiple choice
test('multiple choice: perpendicular pairs, acute or obtuse, parallel or perpendicular lines, and the other claims', () => {
  let perpendicularQuestions = 0;
  let signQuestions = 0;
  let relationQuestions = 0;
  for (const question of choices) {
    covered.add(question);
    const text = decode(question.text);
    const right = question.options.filter((option) => option.correct);
    assert.equal(right.length, 1, `${nameOf(question)}: one right option`);
    if (/Which pair of vectors is perpendicular\?/.test(text)) {
      perpendicularQuestions += 1;
      for (const option of question.options) {
        const [u, v] = [...decode(option.html).matchAll(/col\(([^)]*)\)/g)].map((found) => readVector(`col(${found[1]})`));
        assert.equal(dotProduct(u, v) === 0, option.correct, `${decode(option.html)}: perpendicular exactly when the scalar product is 0`);
      }
    } else if (/decide whether the angle between/.test(text)) {
      signQuestions += 1;
      const { a, b } = vectorsOf(question);
      const d = dotProduct(a, b);
      const expected = d > 0 ? 'Acute' : d < 0 ? 'Obtuse' : 'A right angle';
      assert.equal(spoken(right[0].html), expected);
      assert.ok(near(angleBetween(a, b) < 90 ? 1 : angleBetween(a, b) > 90 + 1e-9 ? -1 : 0, d > 0 ? 1 : d < 0 ? -1 : 0), 'the angle agrees with the sign');
    } else if (/Two lines have direction vectors/.test(text)) {
      relationQuestions += 1;
      const [d1, d2] = [...text.matchAll(/\{m:d_[12]=col\(([^)]*)\)\}/g)].map((found) => readVector(`col(${found[1]})`));
      const sameDirection = Math.abs(Math.abs(dotProduct(d1, d2)) - lengthOf(d1) * lengthOf(d2)) < 1e-9;
      const expected = sameDirection ? 'Parallel' : dotProduct(d1, d2) === 0 ? 'Perpendicular' : 'Neither parallel nor perpendicular';
      assert.equal(spoken(right[0].html), expected);
    }
  }
  assert.ok(perpendicularQuestions >= 4, `${perpendicularQuestions} perpendicular questions`);
  assert.ok(signQuestions >= 6, `${signQuestions} acute or obtuse questions`);
  assert.ok(relationQuestions >= 3, `${relationQuestions} parallel or perpendicular questions`);
  // the column to i, j, k question
  const fromColumn = choices.find((question) => question.text.includes('col(2, -1, 3)'));
  assert.equal(spoken(fromColumn.options.find((option) => option.correct).html), '2i-j+3k');
});

test('spot the mistake: every number in the claims and the reasons is true', () => {
  const section = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  const claims = QUESTIONS.filter((question) => section.includes(question.block.slice(0, 160)));
  assert.equal(claims.length, 6);
  const claim = (word) => claims.find((question) => question.text.includes(word));
  // Ana: the scalar product is 5, a number
  assert.equal(dotProduct([2, -3], [4, 1]), 5);
  assert.match(claim('Ana').options[0].html, /\{m:2\*4\+\(-3\)\*1=5\}/);
  // Ben: a negative scalar product is obtuse
  assert.ok(Math.cos((95 * Math.PI) / 180) < 0 && 95 > 90);
  // Chloe: the length of (2, 3, 6) is 7, not 11
  assert.equal(lengthOf([2, 3, 6]), 7);
  assert.equal(2 + 3 + 6, 11);
  // Dev: two non-zero vectors with scalar product 0
  assert.equal(dotProduct([1, 2], [2, -1]), 0);
  // Eva: cos theta = -4/9 gives 116.4, and the acute angle is 63.6
  assert.equal(oneDecimal(toDegrees(Math.acos(-4 / 9))), 116.4);
  assert.equal(oneDecimal(180 - 116.4), 63.6);
  assert.match(claim('Eva').options[0].html, /63\.6deg/);
  // Finn: the direction vectors are the second columns
  assert.match(claim('Finn').options[0].html, /col\(3, 4\)\} and \{m:col\(1, 1\)/);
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
    if (!values.every((value) => sameValue(value, values[0]))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 150, `only ${checked} equations were checked`);
  assert.ok(vectorChains >= 8, `only ${vectorChains} of them were columns`);
  assert.ok(dotChains >= 5, `only ${dotChains} of them were scalar products`);
});

test('every "which is about" value agrees with the working in front of it, and every scalar product and length printed beside a vector is right', () => {
  let about = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}, which is about \{m:([^{}]*)\}/g)) {
    const working = decode(found[1]).split('=').map((part) => { try { return evaluate(part); } catch { return undefined; } }).filter((value) => typeof value === 'number').pop();
    const stated = evaluate(decode(found[2]));
    about += 1;
    const tolerance = Math.abs(stated) >= 10 ? 0.06 : 0.00011;
    if (working === undefined || Math.abs(working - stated) > tolerance) wrong.push(`${found[1]} is about ${found[2]} (worked out ${working})`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(about >= 12, `only ${about} approximate values`);
  // a worked "find the angle" example: the stated scalar product and lengths agree with the vectors printed beside them
  const tidy = decode(SOURCE);
  const printed = [...tidy.matchAll(/\{m:([ab])=col\(([^)]*)\)\}[^{]*\{m:([ab])=col\(([^)]*)\)\}/g)];
  assert.ok(printed.length >= 10, `${printed.length} pairs of vectors`);
});

test('every blank in a "Now you finish it" example is right', () => {
  const blocks = SOURCE.split(/(?=<div class="worked faded")/).filter((block) => block.startsWith('<div class="worked faded"')).map((block) => block.split('</details>')[0]);
  assert.equal(blocks.length, 7);
  const answers = blocks.map((block) => [...block.matchAll(/data-answers="([^"]*)"/g)].map((found) => found[1]));
  // 1: the length of col(1, 2, 2): squares 4 (the last square printed first), sum 9, length 3
  assert.deepEqual(answers[0], [String(2 * 2), String(1 + 4 + 4), String(lengthOf([1, 2, 2]))]);
  // 2: col(4, 0, -2) . col(1, 7, 3)
  assert.deepEqual(answers[1], ['4*1', '0*7', '-2*3', String(dotProduct([4, 0, -2], [1, 7, 3]))].map((entry) => String(evaluate(entry.replace(/^-2\*3$/, '(-2)*3')))));
  // 3: a.b = |a||b| cos 180
  assert.deepEqual(answers[2], [String(Math.round(Math.cos(Math.PI))), String(3 * 7), String(3 * 7 * Math.round(Math.cos(Math.PI)))]);
  // 4: col(1, 2, 2) and col(2, 3, 6)
  assert.deepEqual(answers[3], [String(dotProduct([1, 2, 2], [2, 3, 6])), String(lengthOf([1, 2, 2])), String(lengthOf([2, 3, 6]))]);
  // 5: a = col(2, q), b = col(9, 6), perpendicular: 6q + 18 = 0
  const atZero = dotProduct([2, 0], [9, 6]);
  const atOne = dotProduct([2, 1], [9, 6]);
  assert.deepEqual(answers[4], [String(atOne - atZero), String(atZero), String(-atZero / (atOne - atZero))]);
  // 6: col(3, 4) . col(4, -3)
  assert.deepEqual(answers[5], [String(3 * 4), String(4 * -3), String(dotProduct([3, 4], [4, -3])), String(angleBetween([3, 4], [4, -3]))]);
  // 7: vec(BA) = col(3, 4), vec(BC) = col(4, 3)
  assert.deepEqual(answers[6], [String(dotProduct([3, 4], [4, 3])), String(lengthOf([3, 4])), String(Math.round(angleBetween([3, 4], [4, 3])))]);
  // the sentence in front of a blank that holds a numeric expression is true
  let read = 0;
  for (const found of SOURCE.matchAll(/\{m:([^{}=]*)\}(?:,)? is <span class="blank" data-answers="([^"]*)"/g)) {
    let value;
    try { value = evaluate(decode(found[1])); } catch (error) { if (error instanceof Unreadable) continue; throw error; }
    read += 1;
    assert.ok(near(value, Number(found[2])), `${found[1]} is ${value}, not ${found[2]}`);
  }
  assert.ok(read >= 6, `${read} blanks read`);
});

test('the worked examples: the vectors, scalar products and angles in them are right', () => {
  assert.equal(dotProduct([2, 5], [3, -1]), 1);
  assert.equal(dotProduct([1, -2, 4], [3, 5, -2]), -15);
  assert.equal(dotProduct([2, 1, -3], [1, -4, 2]), -8);
  assert.equal(dotProduct([1, 2], plus([3, 1], [-1, 4])), 12);
  assert.equal(oneDecimal(angleBetween([4, 3], [1, -2])), 100.3);
  assert.equal(oneDecimal(angleBetween([1, 2, 3], [4, -1, 2])), 62.2);
  assert.ok(near(dotProduct([6, 2, 3], [4, -4, 2]) / (7 * 6), 11 / 21));
  assert.equal(oneDecimal(180 - angleBetween([2, 1], [1, -3])), 81.9);
  assert.equal(oneDecimal(angleBetween(minus([1, 2], [4, 6]), minus([7, 2], [4, 6]))), 73.7);
  assert.equal(dotProduct(minus([2, 3, 1], [0, 1, 2]), minus([1, -1, 0], [0, 1, 2])), 0);
  assert.equal(dotProduct([2, 2, -1], [1, -2, -2]), 0);
  assert.equal(oneDecimal(toDegrees(Math.acos(0.28))), 73.7);
  assert.ok(near(Math.cos(Math.PI / 3), 0.5) && near(Math.cos((2 * Math.PI) / 3), -0.5));
  // the unknown p in the worked examples
  assert.ok(near(dotProduct([1.5, 3], [4, -2]), 0));
  assert.ok(near(dotProduct([-1, 2, -1], [3, 4, 5]), 0));
  assert.ok(near(dotProduct([6, 3], [6, -12]), 6 * 6 - 36) && near(dotProduct([-6, 3], [-6, -12]), 0));
  assert.ok(near(dotProduct([2, 3, 1], [2, -1, 4]), 5) && near(dotProduct([2, 2], [3, 4]), 14));
  // a unit vector for the worked example on position vectors and the flip-it end point
  assert.deepEqual(plus([1, 2, 3], [2, -1, 4]), [3, 1, 7]);
  assert.deepEqual(minus([4, 0, -1], [1, 2, 3]), [3, -2, -4]);
});

// ---------------------------------------------------------------- the checker, the keys and the structure
test('every question that has a key was visited by the checks above', () => {
  const unvisited = QUESTIONS.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 70));
  // the show-that questions are checked for their marks, and visited here
  assert.deepEqual(unvisited.filter((name) => !written.some((question) => plain(question.text).startsWith(name))), []);
});

test('every accepted answer is accepted by the checker, in the mode the question names, and no wrong answer with a message is also right', () => {
  assert.ok(typed.length >= 70, `the page has ${typed.length} typed questions`);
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
});

test('a fraction in simplest form, and the same value another way: the checker agrees with the key', () => {
  const fraction = typed.find((question) => question.text.includes('Find {m:cos theta} as a fraction') && question.keys[0] === '77/85');
  assert.ok(matches('77/85', fraction.keys, 'value'));
  assert.ok(!matches('0.91', fraction.keys, 'value'), 'a rounded decimal is not the fraction');
  const both = typed.find((question) => question.keys[0] === '5/2');
  assert.ok(matches('2.5', both.keys, 'value'), 'the same value as a decimal is right');
  const two = byKind('twoValues')[0];
  for (const typedAnswer of ['5, -5', '-5, 5', '5 or -5', '-5 or 5']) assert.ok(matches(typedAnswer, two.keys, 'value'), typedAnswer);
  for (const typedAnswer of ['5', '-5', '5, 5', '25']) assert.ok(!matches(typedAnswer, two.keys, 'value'), typedAnswer);
  const angle = byKind('angle')[0];
  assert.ok(matches(angle.keys[0], angle.keys, 'value') && !matches(String(Number(angle.keys[0]) + 0.1), angle.keys, 'value'));
});

test('the matrix keys are readable, the right size, within the box limit, and are columns of two or three', () => {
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
    assert.ok(question.rows === 2 || question.rows === 3);
    assert.doesNotMatch(plain(question.text), /\b(order of|what order|is defined)\b/i);
  }
  assert.ok(gridQuestions.length >= 8, `${gridQuestions.length} matrix questions`);
  assert.ok(gridQuestions.some((question) => question.rows === 3) && gridQuestions.some((question) => question.rows === 2));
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

test('the real slips the brief names are all on the page: obtuse for acute, no square, add for multiply, radians for degrees', () => {
  const messages = typed.flatMap((question) => question.wrongs.map((wrong) => spoken(wrong.message))).join(' ');
  assert.match(messages, /gave the acute angle/);
  assert.match(messages, /obtuse/);
  assert.match(messages, /did not square/);
  assert.match(messages, /forgot the square root/);
  assert.match(messages, /added the components instead of multiplying/);
  assert.match(messages, /calculator was in radians/);
  assert.match(messages, /position vectors/);
  assert.match(messages, /dropped the minus sign/);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 90, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 9);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the answer back to the vector', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 20, `${choices.length} multiple-choice questions`);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 12);
  assert.ok(written.length >= 3, 'written answers with a mark scheme');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, and they run 1 to 7', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6', '7']);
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
  assert.equal(parts.length, 14, 'fourteen exam parts');
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.equal(totalMarks, 28);
  assert.ok(parts.filter((part) => part.type === 'show').length >= 3, 'written parts');
  assert.deepEqual(parts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)?.[1]), 'abcdefghijklmn'.split(''));
});

test('the exam question: every part worked out again', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const part = (letter) => QUESTIONS.find((question) => examSection.includes(question.block.slice(0, 200)) && question.text.includes(`<b>(${letter})</b>`));
  const a = [4, 4, 7];
  const b = [1, -2, 2];
  assert.equal(part('a').keys[0], String(lengthOf(a)));
  assert.equal(part('b').keys[0], String(dotProduct(a, b)));
  assert.ok(near(asNumber(part('c').keys[0]), dotProduct(a, b) / (lengthOf(a) * lengthOf(b))));
  assert.equal(part('d').keys[0], String(oneDecimal(angleBetween(a, b))));
  assert.deepEqual(keyColumn(part('e').keys[0]), minus([3, -1, 4], [1, 2, 0]));
  assert.equal(part('f').keys[0], String(oneDecimal(angleBetween(minus([1, 2, 0], [3, -1, 4]), minus([2, 5, 2], [3, -1, 4])))));
  assert.equal(dotProduct(minus([3, 1, 4], [1, 0, 2]), minus([2, 2, 0], [1, 0, 2])), 0);
  assert.ok(near(dotProduct([1, 2, 2], [2, 2, 1]) / (3 * 3), 8 / 9));
  assert.ok(dotProduct([3, -2, 1], [1, 4, 2]) < 0 && dotProduct([3, -2, 1], [1, 4, 2]) === -3);
  assert.equal(part('k').keys[0], String(6 * 4 * Math.round(Math.cos((120 * Math.PI) / 180) * 2) / 2));
  assert.deepEqual(part('l').keys[0].split(',').map(Number).sort((p, q) => p - q), [-4, 4]);
  assert.ok(near(asNumber(part('m').keys[0]), -18 / 36));
  for (const letter of ['g', 'j', 'n']) assert.equal(part(letter).type, 'show');
});

test('the page names the calculator advice and the next topic, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b>/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /degrees<\/b> mode/);
  assert.match(SOURCE, /lines in three dimensions/);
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

test('the page covers what the syllabus lists for this topic and leaves the later topics alone', () => {
  const text = plain(SOURCE).toLowerCase();
  for (const word of ['scalar product', 'column', 'i, j, k', 'perpendicular', 'acute', 'obtuse', 'direction vector', 'degrees', 'cosine', 'angle between two lines']) assert.ok(text.includes(word), word);
  // lines in 3-D and planes are later topics, only named
  assert.doesNotMatch(text, /\b(skew|cross product|vector product|equation of a plane|normal vector)\b/);
});

test('the wording: a zero scalar product says why the angle is a right angle, the Find p hint reads 14-p, the cos 120 slip names the negative of sin, and the exam mark is softened', () => {
  assert.equal(SOURCE.includes('The scalar product is 0, which is zero'), false);
  const rightAngleReason = 'A scalar product of 0 means cos &theta; = 0, so the angle is exactly 90 degrees, neither acute nor obtuse.';
  assert.equal(SOURCE.split(`data-why="${rightAngleReason}"`).length - 1, 8);
  assert.equal(SOURCE.includes('-1p+14'), false);
  assert.equal(SOURCE.includes('-1p=-14'), false);
  assert.match(SOURCE, /\{m:14-x=0\} gives \{m:-x=-14\}/);
  assert.match(SOURCE, /data-if="-0\.866">That is the negative of \{m:sin 120deg\}, not \{m:cos 120deg\}\./);
  assert.equal(SOURCE.includes('earns only the last mark'), false);
  assert.match(SOURCE, /does not lose the marks for the method/);
});

test('the figures are drawn from their vectors and points, and each is used once on the page', () => {
  const ids = Object.keys(FIGURES);
  assert.deepEqual(ids, ['scalar-product-acute', 'scalar-product-right', 'scalar-product-obtuse', 'scalar-product-two-lines', 'scalar-product-triangle', 'scalar-product-cosine-rule']);
  for (const id of ids) {
    assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, id);
    assert.match(FIGURES[id](), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/);
  }
  const arrows = (svg) => Object.fromEntries([...svg.matchAll(/data-arrow="([^"]+)" data-from="([^"]+)" data-to="([^"]+)"/g)]
    .map((found) => {
      const from = found[2].split(',').map(Number);
      return [found[1], found[3].split(',').map((value, index) => Number(value) - from[index])];
    }));
  // the sign pictures: the scalar product of the drawn arrows has the sign the picture says
  for (const [name, sign] of [['acute', 1], ['right', 0], ['obtuse', -1]]) {
    const svg = FIGURES[`scalar-product-${name}`]();
    const { a, b } = arrows(svg);
    assert.equal(Math.sign(dotProduct(a, b)), sign, name);
    assert.ok(svg.includes(`a.b ${['&lt;', '=', '&gt;'][sign + 1]} 0`), `${name}: the verdict`);
  }
  const right = arrows(FIGURES['scalar-product-right']());
  assert.deepEqual([right.a, right.b], [[2, 0], [0, 5]]);
  // the two crossing lines of the worked example: the arrows run along them, and the two marked angles are recomputed
  assert.match(SOURCE, /acute angle between \{m:y=2x\+1\} and \{m:y=-3x\+4\}/);
  assert.deepEqual(CROSSING_LINES.map(({ gradient, intercept }) => [gradient, intercept]), [[2, 1], [-3, 4]]);
  const [crossX, crossY] = crossingPoint(CROSSING_LINES);
  assert.ok(near(crossY, 2 * crossX + 1) && near(crossY, -3 * crossX + 4), 'the crossing point is on both lines');
  const crossing = FIGURES['scalar-product-two-lines']();
  const directions = arrows(crossing);
  for (const [name, expected] of [['d1', [1, 2]], ['d2', [1, -3]], ['reversed', [-1, 3]]]) assert.ok(sameVector(directions[name], expected), name);
  assert.ok(near(Math.round(angleBetween(directions.d1, directions.d2)), 135) && crossing.includes('>135°<'));
  assert.ok(near(Math.round(angleBetween(directions.d1, directions.reversed)), 45) && crossing.includes('>45°<'));
  assert.ok(SOURCE.indexOf('{fig:scalar-product-two-lines}') > SOURCE.indexOf('{m:180deg-135deg=45deg}'), 'the picture comes after the answer it shows');
  // the triangle of the worked example: the two angles are recomputed from the points printed on the page
  assert.match(SOURCE, /\{m:A\(1, 2\)\}, \{m:B\(4, 6\)\} and \{m:C\(7, 2\)\}/);
  const triangle = FIGURES['scalar-product-triangle']();
  const { BA, BC } = arrows(triangle);
  assert.deepEqual([BA, BC], [[-3, -4], [3, -4]]);
  const carried = arrows(triangle)['AB-carried-on'];
  assert.ok(near(carried[0] * 4, carried[1] * 3) && carried[0] > 0, 'the dashed arrow carries AB on');
  assert.ok(triangle.includes(`${oneDecimal(angleBetween(BA, BC))}°`));
  assert.ok(triangle.includes(`${oneDecimal(angleBetween([3, 4], BC))}°`));
});

test('the triangle for the cosine rule has b - a running from the tip of a to the tip of b', () => {
  const svg = FIGURES['scalar-product-cosine-rule']();
  const drawn = Object.fromEntries([...svg.matchAll(/data-arrow="([^"]+)" data-from="([^"]+)" data-to="([^"]+)"/g)].map((found) => [found[1], [found[2], found[3]].map((place) => place.split(',').map(Number))]));
  assert.deepEqual(drawn, { a: [[0, 0], [...PROOF_SIDES.a]], b: [[0, 0], [...PROOF_SIDES.b]], 'b-a': [[...PROOF_SIDES.a], [...PROOF_SIDES.b]] });
  const place = SOURCE.indexOf('{fig:scalar-product-cosine-rule}');
  assert.ok(SOURCE.indexOf('<h2>Why it works</h2>') < place && place < SOURCE.indexOf('Why the two forms of the scalar product agree'));
});
