// Checks for the Further Pure "Invariant points and lines" page (src/pages/courses/further-pure/invariant-points-lines.html)
// that a general test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here from the matrix printed in the question,
// with a solver written for this file that shares nothing with the page's own method (which reads the coefficients of
// (a-1)x + by = 0 and b m^2 + (a-d) m - c = 0): the invariant directions come from the EIGENVALUES of the matrix, the
// invariant points from the rank of M - I, and every claim about a line is tested by sending points of the line through the
// matrix. Unknown entries are found by scanning candidate values and keeping the ones that make the statement true.
// Every wrong answer that has its own message is shown to be the value its named slip gives, every sum of numbers or
// matrices written in a hint, message, solution or mark scheme is added up again, and every "the point (p, q) goes to (r, s)"
// in a message is checked against the question's matrix.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES } from '../src/book/further/figures/invariant-points-lines.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { LINES_MATRIX, SLIDING, STILL, LEAVING, FAMILY, OFF_POINT, REFLECTION, ENLARGEMENT, QUARTER_TURN, imageBy } from '../src/book/further/figures/invariant-points-lines.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'invariant-points-lines.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', deg: '\u00b0', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', middot: '.', prime: "'" };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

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
    figure: /\{fig:([a-z0-9-]+)\}/.exec(block)?.[1],
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const gridQuestions = QUESTIONS.filter((question) => question.mode === 'matrix' && question.type === undefined);

/** The one question whose text contains every fragment. */
const find = (...fragments) => {
  const hits = QUESTIONS.filter((question) => fragments.every((fragment) => question.text.includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question should contain ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

// ---------------------------------------------------------------- small linear algebra, written for this file
const near = (a, b) => (Number.isFinite(a) && Number.isFinite(b) ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) : a === b);
const sameMatrix = (a, b) => a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((x, j) => near(x, b[i][j])));
const mul = (a, b) => a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0)));
const scaleBy = (k, a) => a.map((row) => row.map((x) => k * x));
const cleaned = (a) => a.map((row) => row.map((x) => (Math.abs(x) < 1e-12 ? 0 : x)));
const radians = (degrees) => (degrees * Math.PI) / 180;
const transpose = (a) => a[0].map((_, j) => a.map((row) => row[j]));
const apply = (M, [x, y]) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
const samePoint = (p, q) => near(p[0], q[0]) && near(p[1], q[1]);

/** Reading numbers and matrices out of the page. */
const keyEntry = (text) => Function(`return (${text.trim()});`)();
const keyMatrix = (key) => key.split('|').map((row) => row.split(',').map(keyEntry));
/** Every number in a typed list key such as "1/2, -1" or "2 or 3". */
const listNumbers = (key) => key.split(/,| or | and /).map((part) => keyEntry(part)).sort((p, q) => p - q);
/** The first `mat(...)` in a text, with each entry worked out by the evaluator below (so `frac(3, 5)` is read). Letters left in it are replaced from `unknowns`. */
function firstMatrix(text, unknowns = {}) {
  const found = /mat\(((?:[^()]|\([^()]*\))*)\)/.exec(text);
  assert.ok(found, `no matrix in ${text}`);
  const filled = found[1].replace(/\b([a-z])\b/g, (whole, letter) => { assert.ok(letter in unknowns, `unknown ${letter}`); return `(${unknowns[letter]})`; });
  return evaluate(`mat(${filled})`);
}
const questionMatrix = (question, unknowns) => firstMatrix(decode(question.text), unknowns);

// ---------------------------------------------------------------- the solver
/** The invariant points of M, found from the rank of M - I. */
function fixedPoints(M) {
  const A = [[M[0][0] - 1, M[0][1]], [M[1][0], M[1][1] - 1]];
  const determinant = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  if (!near(determinant, 0)) return { kind: 'origin' };
  if (A.flat().every((x) => near(x, 0))) return { kind: 'plane' };
  const row = near(A[0][0], 0) && near(A[0][1], 0) ? A[1] : A[0];
  // the points (x, y) with row . (x, y) = 0 are the multiples of (row[1], -row[0])
  const direction = [row[1], -row[0]];
  return { kind: 'line', direction, gradient: near(direction[0], 0) ? Infinity : direction[1] / direction[0] };
}
/** The invariant lines through the origin, from the eigenvalues. Gradients are numbers; the y-axis is Infinity. */
function invariantDirections(M) {
  const [[a, b], [c, d]] = M;
  if (near(b, 0) && near(c, 0) && near(a, d)) return { all: true, gradients: [] };
  const trace = a + d;
  const determinant = a * d - b * c;
  const discriminant = trace * trace - 4 * determinant;
  if (discriminant < -1e-9) return { all: false, gradients: [] };
  const root = Math.sqrt(Math.max(discriminant, 0));
  const eigenvalues = near(root, 0) ? [trace / 2] : [(trace + root) / 2, (trace - root) / 2];
  const gradients = eigenvalues.map((lambda) => {
    const vector = near(a - lambda, 0) && near(b, 0) ? [lambda - d, c] : [b, lambda - a];
    return near(vector[0], 0) ? Infinity : vector[1] / vector[0];
  });
  return { all: false, gradients: gradients.sort((p, q) => p - q) };
}
const countInvariantLines = (M) => { const found = invariantDirections(M); return found.all ? Infinity : found.gradients.length; };
/** A line a x + b y = c, as a test on points. */
const onLine = (line, [x, y]) => near(line.a * x + line.b * y, line.c);
const linePoints = (line) => (line.b !== 0 ? [-3, -1, 0, 2, 5].map((x) => [x, (line.c - line.a * x) / line.b]) : [-3, -1, 0, 2, 5].map((y) => [line.c / line.a, y]));
/** Every point of the line goes to a point of the line (the line is sent onto itself). */
const lineIsInvariant = (M, line) => linePoints(line).every((p) => onLine(line, apply(M, p)));
/** Every point of the line stays where it is. */
const lineIsFixed = (M, line) => linePoints(line).every((p) => samePoint(apply(M, p), p));
const y_equals = (slope, intercept = 0) => ({ a: -slope, b: 1, c: intercept });
const x_equals = (h) => ({ a: 1, b: 0, c: h });
/** A line written the way the options write it: "y=2x", "y=-frac(1, 2)x", "y=x+3", "y=3", "x=3", or "the x-axis". */
function lineFromOption(html) {
  const text = decode(html.replace(/<[^>]+>/g, '')).replace(/^\{m:|\}$/g, '').trim();
  if (/^the x-axis$/i.test(text)) return y_equals(0);
  if (/^the y-axis$/i.test(text)) return x_equals(0);
  let found = /^x=(-?\d+)$/.exec(text);
  if (found) return x_equals(Number(found[1]));
  found = /^y=(-?)(?:frac\((\d+), (\d+)\)|(\d+))?x(?:([+-]\d+))?$/.exec(text);
  if (found) {
    const magnitude = found[2] ? Number(found[2]) / Number(found[3]) : (found[4] ? Number(found[4]) : 1);
    return y_equals((found[1] ? -1 : 1) * magnitude, found[5] ? Number(found[5]) : 0);
  }
  found = /^y=(-?\d+)$/.exec(text);
  if (found) return y_equals(0, Number(found[1]));
  throw new Error(`cannot read the line ${text}`);
}
const pointsOfOption = (html) => [...decode(html).matchAll(/\{m:\((-?\d+), (-?\d+)\)\}/g)].map((found) => [Number(found[1]), Number(found[2])]);
const matrixOfOption = (html) => firstMatrix(decode(html));
/** Scan candidate values for an unknown and keep the ones where the statement is true. */
const candidates = Array.from({ length: 241 }, (_, i) => (i - 120) / 4);
const solutions = (test) => candidates.filter((value) => { try { return test(value); } catch { return false; } });

// ---------------------------------------------------------------- checking one question against its slips
const covered = new Set();
function expectValue(question, answer, slips = []) {
  covered.add(question);
  const name = plain(question.text).slice(0, 60);
  assert.equal(question.mode, 'value', name);
  for (const key of question.keys) assert.ok(near(keyEntry(key), answer), `${name}: key "${key}" is not ${answer}`);
  assert.equal(question.wrongs.length, slips.length, `${name}: ${question.wrongs.length} wrong answers with messages against ${slips.length} slips`);
  slips.forEach(([value, wording], i) => {
    assert.ok(near(keyEntry(question.wrongs[i].value), value), `${name}: the wrong answer "${question.wrongs[i].value}" is not the slip ${value}`);
    assert.ok(!near(value, answer), `${name}: a slip equals the answer`);
    assert.match(plain(question.wrongs[i].message), wording, `${name}: the message for ${value} names the slip`);
  });
}
/** A typed list such as the two gradients: any order, all of them. */
function expectList(question, answer, slips = []) {
  covered.add(question);
  const name = plain(question.text).slice(0, 60);
  const expected = [...answer].sort((p, q) => p - q);
  for (const key of question.keys) {
    const numbers = listNumbers(key);
    assert.equal(numbers.length, expected.length, `${name}: key "${key}"`);
    numbers.forEach((x, i) => assert.ok(near(x, expected[i]), `${name}: key "${key}" is not ${expected}`));
  }
  assert.ok(question.keys.length >= 2 * (expected.length > 1 ? 1 : 0), `${name}: both orders are keys`);
  assert.equal(question.wrongs.length, slips.length, `${name}: wrong answers against slips`);
  slips.forEach(([values, wording], i) => {
    const given = question.wrongs[i].value.split(';').map((alternative) => listNumbers(alternative));
    const wanted = [...values].sort((p, q) => p - q);
    for (const numbers of given) numbers.forEach((x, k) => assert.ok(near(x, wanted[k]), `${name}: the wrong answer "${question.wrongs[i].value}" is not the slip ${values}`));
    assert.equal(given.length, wanted.length > 1 ? 2 : 1, `${name}: both orders of the wrong answer`);
    assert.match(plain(question.wrongs[i].message), wording, `${name}: the message names the slip`);
  });
}
function expectMatrix(question, answer, slips = []) {
  covered.add(question);
  const name = plain(question.text).slice(0, 60);
  assert.equal(question.mode, 'matrix', name);
  assert.equal(question.rows, answer.length, `${name}: rows`);
  assert.equal(question.cols, answer[0].length, `${name}: columns`);
  for (const key of question.keys) assert.ok(sameMatrix(keyMatrix(key), answer), `${name}: key "${key}" is not ${JSON.stringify(answer)}`);
  assert.equal(question.wrongs.length, slips.length, `${name}: wrong answers against slips`);
  slips.forEach(([slip, wording], i) => {
    assert.ok(sameMatrix(keyMatrix(question.wrongs[i].value), slip), `${name}: the wrong answer "${question.wrongs[i].value}" is not the slip ${JSON.stringify(slip)}`);
    assert.match(plain(question.wrongs[i].message), wording, `${name}: the message names the slip`);
  });
}
const column = (x, y) => [[x], [y]];
/** A matrix from where i and j go. */
const fromImages = (imageOfI, imageOfJ) => transpose([imageOfI, imageOfJ]);
const ONE_OF_THEM = (question) => { const right = question.options.filter((option) => option.correct); assert.equal(right.length, 1, 'one right option'); return right[0]; };

// ================================================================ the answers, worked out again
test('the warm-up and recap answers and their slips', () => {
  expectValue(find('bottom number of {m:mat(3, 1; 2, 4)mat(2; -1)}'), mul([[3, 1], [2, 4]], column(2, -1))[1][0], [[mul([[3, 1], [2, 4]], column(2, -1))[0][0], /top number/], [2 * 2 + 4 * 1, /ignored the minus/]]);
  expectValue(find('passes through the origin and the point {m:(2, 6)}'), 6 / 2, [[2 / 6, /upside down/]]);
  // 2x - 4y = 0 is y = x/2
  expectValue(find('{m:2x-4y=0} is the equation'), 2 / 4, [[2, /Divide by 4/], [-2 / 4, /across/]]);
  expectValue(find('{m:x+y=5} and {m:x-y=1}'), (5 + 1) / 2, [[(5 - 1) / 2, /That is/], [5 + 1, /Divide by the 2|2x=6/]]);
  expectList(find('Solve {m:m^2-m-2=0}'), [2, -1], [[[-2, 1], /opposite sign/]]);
  expectValue(find('{m:y=3x-2} is drawn'), 3 * 2 - 2, [[3 * 2 + 2, /added the 2/]]);
  for (const root of [2, -1]) assert.ok(near(root * root - root - 2, 0));
});

test('lesson 1: invariant points', () => {
  const M1 = [[4, -3], [1, 0]];
  const q1 = find('Which of these points is invariant under M?');
  covered.add(q1);
  assert.ok(sameMatrix(questionMatrix(q1), M1));
  for (const option of q1.options) {
    const [point] = pointsOfOption(option.html);
    assert.equal(samePoint(apply(M1, point), point), option.correct, `option ${option.html}`);
  }
  // unknown k with (3, 3) invariant
  const k1 = solutions((k) => samePoint(apply([[2, k], [1, 0]], [3, 3]), [3, 3]));
  assert.deepEqual(k1, [-1]);
  expectValue(find('{m:M=mat(2, k; 1, 0)}. The point {m:(3, 3)} is invariant'), -1, [[(3 + 6) / 3, /Take 6 across/], [(6 - 3) / 3, /equation is/]]);
  // kinds of invariant points
  const kindOf = (matrix) => fixedPoints(matrix).kind;
  const kindOption = (option) => (/^Only the origin$/.test(option.html) ? 'origin' : /one line through the origin/.test(option.html) ? 'line' : /Every point of the plane/.test(option.html) ? 'plane' : 'other');
  const stretch = find('a stretch in both directions');
  covered.add(stretch);
  assert.equal(kindOf(questionMatrix(stretch)), kindOption(ONE_OF_THEM(stretch)));
  // the line of invariant points of M = [[3, -2], [1, 0]]: the point (x, 4)
  const lineM = [[3, -2], [1, 0]];
  assert.equal(fixedPoints(lineM).gradient, 1);
  assert.deepEqual(solutions((x) => samePoint(apply(lineM, [x, 4]), [x, 4])), [4]);
  expectValue(find('The point {m:(x, 4)} is invariant'), 4, [[-4, /dropped the minus/]]);
  // the quarter turn and the swap
  const turn = find('rotation through {m:90deg} anticlockwise about the origin. Which statement describes its invariant points');
  covered.add(turn);
  assert.equal(fixedPoints(questionMatrix(turn)).kind, 'origin');
  assert.ok(!samePoint(apply(questionMatrix(turn), [1, 0]), [1, 0]) && !samePoint(apply(questionMatrix(turn), [1, 1]), [1, 1]));
  assert.equal(ONE_OF_THEM(turn).html, 'Only the origin');
  const swap = [[0, 1], [1, 0]];
  assert.deepEqual(solutions((y) => samePoint(apply(swap, [5, y]), [5, y])), [5]);
  expectValue(find('The point {m:(5, y)} is invariant'), 5, [[0, /origin/]]);
  assert.equal(fixedPoints(swap).gradient, 1);
});

test('lesson 2: lines of invariant points', () => {
  // gradient of the line of invariant points of [[-1, 4], [-2, 5]]
  const A = [[-1, 4], [-2, 5]];
  assert.ok(near(fixedPoints(A).gradient, 0.5));
  assert.ok(lineIsFixed(A, y_equals(0.5)));
  expectValue(find('{m:M=mat(-1, 4; -2, 5)} has a line of invariant points'), 0.5, [[-0.5, /positive/], [2, /upside down/], [-2, /number in front/]]);
  // which line
  const q = find('{m:M=mat(3, 1; -2, 0)} has a line of invariant points. Which line is it?');
  covered.add(q);
  const M = questionMatrix(q);
  for (const option of q.options) assert.equal(lineIsFixed(M, lineFromOption(option.html)), option.correct, option.html);
  // k so that M has a line of invariant points
  const ks = solutions((k) => fixedPoints([[k, 2], [3, 4]]).kind === 'line');
  assert.deepEqual(ks, [3]);
  expectValue(find('{m:M=mat(k, 2; 3, 4)} has a line of invariant points'), 3, [[-1, /\+6|taken away|b c/], [2, /forgot to subtract 1/]]);
  // b so that the line contains (1, 1)
  const bs = solutions((b) => samePoint(apply([[4, b], [-6, 7]], [1, 1]), [1, 1]) && fixedPoints([[4, b], [-6, 7]]).kind === 'line');
  assert.deepEqual(bs, [-3]);
  expectValue(find('{m:M=mat(4, b; -6, 7)}'), -3, [[1 + 4, /1\+4/], [4 - 1, /4-1/]]);
  // the figure: the unit square and its image
  const figure = find('The figure shows the unit square (dashed) and its image (shaded) under a matrix M');
  covered.add(figure);
  assert.equal(figure.figure, 'invariant-points-lines-which-fixed');
  const drawn = /data-matrix="([^"]+)"/.exec(FIGURES[figure.figure]())[1].split(',').map(Number);
  const figureMatrix = [[drawn[0], drawn[1]], [drawn[2], drawn[3]]];
  assert.deepEqual(figureMatrix, [[1, 3], [0, 1]]);
  const found = fixedPoints(figureMatrix);
  assert.equal(found.kind, 'line');
  assert.ok(near(found.gradient, 0));
  assert.equal(ONE_OF_THEM(figure).html, 'Every point of the x-axis');
  assert.ok(!samePoint(apply(figureMatrix, [0, 1]), [0, 1]));
  assert.ok(samePoint(apply(figureMatrix, [1, 0]), [1, 0]));
  // the structural statement: a line of invariant points always goes through the origin, and the others are false
  const structural = find('A matrix other than the identity has a line of invariant points. Which statement must be true?');
  covered.add(structural);
  assert.equal(ONE_OF_THEM(structural).html, 'The line passes through the origin');
  assert.ok(near(fixedPoints([[1, 0], [0, -1]]).gradient, 0), 'a reflection in the x-axis has gradient 0');
  assert.equal(fixedPoints([[1, 2], [0, 1]]).kind, 'line');
});

test('lesson 3: invariant lines', () => {
  for (const [fragment, M] of [['the reflection in the y-axis. Which of these lines', [[-1, 0], [0, 1]]], ['{m:M=mat(5, 0; 0, 1)}. Which of these lines is invariant under M?', [[5, 0], [0, 1]]]]) {
    const q = find(fragment);
    covered.add(q);
    assert.ok(sameMatrix(questionMatrix(q), M));
    for (const option of q.options) assert.equal(lineIsInvariant(M, lineFromOption(option.html)), option.correct, option.html);
  }
  const lineM = [[3, 1], [2, 4]];
  assert.ok(lineIsInvariant(lineM, y_equals(2)));
  expectValue(find('Find the x-coordinate of the image of the point {m:(1, 2)}'), apply(lineM, [1, 2])[0], [[apply(lineM, [1, 2])[1], /y-coordinate/]]);
  const k = solutions((value) => lineIsInvariant([[2, 1], [value, 4]], y_equals(1)));
  assert.deepEqual(k, [-1]);
  expectValue(find('{m:M=mat(2, 1; k, 4)}. The line {m:y=x} is invariant'), -1, [[3 + 4, /3\+4/], [3, /x-coordinate/]]);
  const half = find('{m:M=mat(-1, 0; 0, -1)} is the rotation through {m:180deg} about the origin. Which statement describes the invariant lines');
  covered.add(half);
  assert.equal(invariantDirections(questionMatrix(half)).all, true);
  assert.equal(ONE_OF_THEM(half).html, 'Every line through the origin is invariant');
  const structural = find('Which statement about an invariant line is true?');
  covered.add(structural);
  assert.match(ONE_OF_THEM(structural).html, /may move/);
  // the stretch moves the points of y = 2, so that line is invariant but not a line of invariant points
  assert.ok(lineIsInvariant([[3, 0], [0, 1]], y_equals(0, 2)) && !lineIsFixed([[3, 0], [0, 1]], y_equals(0, 2)));
});

test('lesson 4: invariant lines through the origin', () => {
  const MC = [[2, 1], [-2, 5]];
  assert.deepEqual(invariantDirections(MC).gradients, [1, 2]);
  expectList(find('{m:M=mat(2, 1; -2, 5)}. Type your answers'), [1, 2], [[[-1, -2], /reversed/], [[1, 1 / 2], /y over x/]]);
  const M25 = [[0, 2], [3, 5]];
  assert.deepEqual(invariantDirections(M25).gradients, [-0.5, 3]);
  expectList(find('{m:M=mat(0, 2; 3, 5)}'), [-0.5, 3], [[[0.5, -3], /reversed/], [[1 / 3, -2], /upside down/]]);
  const M26 = [[5, 1], [-4, 1]];
  assert.deepEqual(invariantDirections(M26).gradients, [-2]);
  expectValue(find('the only invariant line through the origin of {m:M=mat(5, 1; -4, 1)}'), -2, [[2, /reversed/]]);
  const M27 = [[3, 0], [4, 1]];
  assert.deepEqual(invariantDirections(M27).gradients, [2, Infinity]);
  expectValue(find('has two invariant lines through the origin. One is the y-axis'), 2, [[-2, /reversed/], [1 / 2, /y over x/]]);
  const shear = find('{m:M=mat(1, 2; 0, 1)}. How many invariant lines through the origin does M have?');
  covered.add(shear);
  assert.equal(countInvariantLines(questionMatrix(shear)), 1);
  assert.equal(ONE_OF_THEM(shear).html, 'Exactly one');
  assert.equal(countInvariantLines([[1, -1], [1, 1]]), 0);
  expectValue(find('is an enlargement combined with a rotation'), 0, [[2, /\+c/]]);
  // k so that y = 2x is invariant under [[1, k], [6, 2]]
  assert.deepEqual(solutions((k) => lineIsInvariant([[1, k], [6, 2]], y_equals(2))), [2]);
  expectValue(find('{m:M=mat(1, k; 6, 2)}. The line {m:y=2x} is invariant'), 2, [[3, /10\+2/]]);
  const MA = [[2, 1], [2, 3]];
  assert.ok(lineIsInvariant(MA, y_equals(2)));
  const M32 = [[1, 2], [3, 2]];
  assert.ok(lineIsInvariant(M32, y_equals(1.5)));
  expectMatrix(find('Find the image of the point {m:(2, 3)}, which is on the invariant line'), column(...apply(M32, [2, 3])), [[mul(transpose(M32), column(2, 3)), /columns of M/]]);
  assert.deepEqual(invariantDirections(MA).gradients, [-1, 2]);
});

test('lesson 5: invariant lines not through the origin', () => {
  const shear = [[1, 2], [0, 1]];
  const leftShear = [[1, -2], [0, 1]];
  const q = find('{m:M=mat(1, -2; 0, 1)}. Which of these lines is invariant under M?');
  covered.add(q);
  for (const option of q.options) assert.equal(lineIsInvariant(leftShear, lineFromOption(option.html)), option.correct, option.html);
  // families: which gradient m has y = mx + k invariant for EVERY k
  const everyK = (M, m) => [-7, -2, 1, 3, 10].every((k) => lineIsInvariant(M, y_equals(m, k)));
  const MA = [[2, 1], [2, 3]];
  const M34 = [[3, 2], [1, 2]];
  const M73 = [[2, 1], [3, 4]];
  const M64 = [[3, 1], [6, 4]];
  const M52 = [[5, 2], [2, 2]];
  for (const [fragment, M, answer, other] of [['{m:M=mat(3, 1; 6, 4)} has an invariant line {m:y=mx+k} for every value', M64, 3, -2], ['{m:M=mat(5, 2; 2, 2)} has an invariant line {m:y=mx+k} for every value', M52, 0.5, -2], ['{m:M=mat(2, 1; 3, 4)} has an invariant line {m:y=mx+k} for every value', M73, 3, -1]]) {
    const gradients = invariantDirections(M).gradients;
    assert.deepEqual(gradients.filter((g) => everyK(M, g)), [answer], fragment);
    assert.ok(gradients.includes(other));
    expectValue(find(fragment), answer, [[other, /not 0/]]);
  }
  // d - 1 - b m
  const dMinus = (M, m) => M[1][1] - 1 - M[0][1] * m;
  expectValue(find('Work out {m:d-1-b m} for {m:m=-2}'), dMinus(M64, -2), [[4 - 1 - 2, /-1\*\(-2\)/], [4 - (1 * -2), /forgot/]]);
  assert.ok(near(dMinus(MA, 2), 0) && near(dMinus(M34, 0.5), 0) && near(dMinus(M64, 3), 0) && near(dMinus(M52, 0.5), 0));
  assert.ok(everyK(shear, 0));
  // the lesson's opening example: y = 2x + 3 is invariant under MA, y = -x + 3 is not, and the worked example's check line
  assert.ok(lineIsInvariant(MA, y_equals(2, 3)) && !lineIsInvariant(MA, y_equals(-1, 3)) && lineIsInvariant(MA, y_equals(2, -1)));
  assert.ok(samePoint(apply(MA, [0, -1]), [-1, -3]));
  // the image of (0, 2)
  assert.ok(lineIsInvariant(M64, y_equals(3, 2)));
  expectMatrix(find('The point {m:(0, 2)} is on the line {m:y=3x+2}. Find its image'), column(...apply(M64, [0, 2])), [[mul(transpose(M64), column(0, 2)), /columns of M/]]);
  // the structural statement
  const parallel = find('An invariant line does not pass through the origin. Which statement must be true?');
  covered.add(parallel);
  assert.match(ONE_OF_THEM(parallel).html, /parallel/);
  // vertical lines
  const verticals = (M) => { const set = [-3, -1, 0, 2, 4].filter((h) => lineIsInvariant(M, x_equals(h))); return set.length === 5 ? 'every' : set.length === 0 ? 'none' : set.length === 1 && set[0] === 0 ? 'y-axis' : 'other'; };
  const label = (option) => (/Every vertical line/.test(option.html) ? 'every' : /Only the y-axis/.test(option.html) ? 'y-axis' : /None/.test(option.html) ? 'none' : 'other');
  for (const fragment of ['{m:M=mat(1, 0; -2, 1)}. Which vertical lines', '{m:M=mat(2, 0; 1, 1)}. Which vertical lines', '{m:A=mat(3, 0; -2, 1)}. Which vertical lines']) {
    const question = find(fragment);
    covered.add(question);
    assert.equal(label(ONE_OF_THEM(question)), verticals(questionMatrix(question)), fragment);
  }
  assert.equal(verticals([[1, 0], [5, 1]]), 'every');
  assert.equal(verticals([[2, 0], [1, 1]]), 'y-axis');
});

test('lesson 6: the standard transformations', () => {
  const half = find('{m:M=mat(-1, 0; 0, -1)} is the rotation through {m:180deg} about the origin. Which statement describes its invariant points');
  covered.add(half);
  assert.equal(fixedPoints(questionMatrix(half)).kind, 'origin');
  assert.equal(ONE_OF_THEM(half).html, 'Only the origin');
  // a reflection in a line through the origin: gradient of the mirror, and M squared is the identity with determinant -1
  const R40 = [[3 / 5, 4 / 5], [4 / 5, -3 / 5]];
  const R71 = [[-3 / 5, 4 / 5], [4 / 5, 3 / 5]];
  for (const R of [R40, R71]) { assert.ok(sameMatrix(mul(R, R), [[1, 0], [0, 1]])); assert.ok(near(R[0][0] * R[1][1] - R[0][1] * R[1][0], -1)); }
  assert.ok(near(fixedPoints(R40).gradient, 0.5));
  assert.ok(near(fixedPoints(R71).gradient, 2));
  expectValue(find('{m:M=mat(frac(3, 5), frac(4, 5); frac(4, 5), -frac(3, 5))} is a reflection'), 0.5, [[-0.5, /positive/], [2, /upside down/]]);
  expectValue(find('{m:M=mat(-frac(3, 5), frac(4, 5); frac(4, 5), frac(3, 5))} is a reflection'), 2, [[-2, /positive/], [0.5, /upside down/]]);
  // the reflection in y = x: lines perpendicular to the mirror
  const mirror = find('reflects every point in the y-axis. Which of these lines');
  covered.add(mirror);
  assert.ok(sameMatrix(questionMatrix(mirror), [[-1, 0], [0, 1]]));
  for (const option of mirror.options) assert.equal(lineIsInvariant([[-1, 0], [0, 1]], lineFromOption(option.html)), option.correct, option.html);
  // the stretch: two invariant lines through the origin
  assert.deepEqual(invariantDirections([[3, 0], [0, 1]]).gradients, [0, Infinity]);
  assert.deepEqual(invariantDirections([[1, 0], [0, 3]]).gradients.map((gradient) => gradient + 0), [0, Infinity], '-0 read as 0');
  expectValue(find('is a stretch. How many invariant lines through the origin does it have'), 2, [[1, /x-axis/]]);
  // which matrix has no invariant line
  const none = find('Which of these matrices has no invariant line through the origin?');
  covered.add(none);
  for (const option of none.options) assert.equal(countInvariantLines(matrixOfOption(option.html)) === 0, option.correct, option.html);
  // a stretch parallel to the y-axis keeps the vertical lines
  const vertical = find('is a stretch parallel to the y-axis. Which of these lines is invariant under M?');
  covered.add(vertical);
  for (const option of vertical.options) assert.equal(lineIsInvariant([[1, 0], [0, 4]], lineFromOption(option.html)), option.correct, option.html);
  // the worked-example claims of the lesson
  assert.ok(lineIsFixed([[0, 1], [1, 0]], y_equals(1)));
  for (const k of [-3, 0, 4]) assert.ok(lineIsInvariant([[0, 1], [1, 0]], y_equals(-1, k)));
  assert.ok(!lineIsInvariant([[0, 1], [1, 0]], y_equals(1, 3)));
  assert.ok([-3, 0, 5].every((k) => lineIsInvariant([[3, 0], [0, 1]], y_equals(0, k))));
  assert.ok(lineIsFixed([[3, 0], [0, 1]], x_equals(0)));
  assert.equal(countInvariantLines([[0, -1], [1, 0]]), 0);
  assert.equal(countInvariantLines([[2, 0], [0, 2]]), Infinity);
  for (const k of [-3, 0, 4]) assert.ok(lineIsInvariant([[0, -1], [-1, 0]], y_equals(1, k)));
});

test('lesson 7: finding unknown entries', () => {
  // (1, 2) is invariant under [[s, 1], [t, 0]]
  const pairs = [];
  for (const s of candidates) for (const t of [-8, -4, -2, 0, 2, 4, 8]) if (samePoint(apply([[s, 1], [t, 0]], [1, 2]), [1, 2])) pairs.push([s, t]);
  assert.deepEqual(pairs, [[-1, 2]]);
  const q45 = find('{m:M=mat(s, 1; t, 0)}');
  covered.add(q45);
  assert.deepEqual(q45.keys, ['-1, 2']);
  assert.deepEqual(q45.wrongs.map((wrong) => wrong.value), ['1, 2', '3, 2']);
  assert.match(plain(q45.wrongs[0].message), /s=2-1/);
  assert.match(plain(q45.wrongs[1].message), /s=1\+2/);
  assert.deepEqual(solutions((k) => lineIsInvariant([[2, k], [3, 4]], y_equals(1))), [5]);
  expectValue(find('{m:M=mat(2, k; 3, 4)}. The line {m:y=x} is invariant'), 5, [[9, /7\+2/]]);
  assert.deepEqual(solutions((c) => lineIsInvariant([[1, 1], [c, 4]], y_equals(3))), [0]);
  expectValue(find('{m:M=mat(1, 1; c, 4)}'), 0, [[-8, /equal to the x-coordinate/]]);
  assert.deepEqual(solutions((k) => lineIsInvariant([[k, 1], [2, 3]], y_equals(2))), [2]);
  expectValue(find('{m:M=mat(k, 1; 2, 3)}. The line {m:y=2x} is invariant'), 2, [[6, /y-coordinate equal/], [4, /k\+2/]]);
  const statement = find('Which equation do you use to find {m:k}?');
  covered.add(statement);
  assert.equal(statement.options.findIndex((option) => option.correct), 0);
  assert.equal(statement.options[0].html, '{m:M P=P}');
  // the image of (4, 5)
  const N = [[3, -1], [2, 1]];
  expectMatrix(find('Find the image of the point {m:(4, 5)}'), column(...apply(N, [4, 5])), [[mul(transpose(N), column(4, 5)), /columns of M/]]);
  // the worked examples
  assert.ok(samePoint(apply([[-2, 2], [0, 1]], [2, 3]), [2, 3]));
  assert.ok(lineIsInvariant([[3, 1], [2, 4]], y_equals(2)));
  assert.ok(lineIsFixed([[-1, 2], [-2, 3]], y_equals(1)));
  assert.ok(samePoint(apply([[-2, 3], [2, -1]], [1, 1]), [1, 1]));
});

test('flip it: building a matrix from what it leaves alone', () => {
  const cases = [
    ['leaves every point of the x-axis where it is, and sends the point {m:(0, 1)} to {m:(4, 1)}', fromImages([1, 0], [4, 1])],
    ['leaves every point of the y-axis where it is, and sends the point {m:(1, 0)} to {m:(1, 3)}', fromImages([1, 3], [0, 1])],
    ['leaves every point of the line {m:y=x} where it is, and sends the point {m:(1, 0)} to {m:(3, 1)}', fromImages([3, 1], [1 - 3, 1 - 1])],
    ['leaves the point {m:(1, 0)} where it is and sends the point {m:(0, 1)} to {m:(3, 2)}', fromImages([1, 0], [3, 2])],
  ];
  for (const [fragment, answer] of cases) expectMatrix(find(fragment), answer, [[transpose(answer), /rows/]]);
  // what the answers do: every point of the named line stays, and the named image is right
  assert.ok(lineIsFixed(fromImages([1, 0], [4, 1]), y_equals(0)));
  assert.ok(lineIsFixed(fromImages([1, 3], [0, 1]), x_equals(0)));
  assert.ok(lineIsFixed(fromImages([3, 1], [-2, 0]), y_equals(1)));
  // two invariant lines y = x and y = 3x for [[a, 2], [c, d]]
  const triples = [];
  for (let a = -9; a <= 9; a += 1) for (let c = -9; c <= 9; c += 1) for (let d = -9; d <= 9; d += 1) {
    const M = [[a, 2], [c, d]];
    const lines = invariantDirections(M);
    if (!lines.all && lines.gradients.length === 2 && near(lines.gradients[0], 1) && near(lines.gradients[1], 3)) triples.push([a, c, d]);
  }
  assert.ok(triples.length > 0 && triples.every(([, c]) => c === -6) && triples.every(([a, , d]) => d - a === 8));
  assert.ok(lineIsInvariant([[1, 2], [-6, 9]], y_equals(1)) && lineIsInvariant([[1, 2], [-6, 9]], y_equals(3)));
  expectValue(find('Find {m:c}. Type only the number.', 'invariant lines {m:y=x} and {m:y=3x}'), -6, [[6, /last number/], [-3, /in front of/]]);
  expectValue(find('Find {m:d-a}. Type only the number.'), 8, [[-8, /a-d/], [4, /in front of/]]);
  const matrices = find('has a line of invariant points that is the line {m:y=x}');
  covered.add(matrices);
  for (const option of matrices.options) {
    const found = fixedPoints(matrixOfOption(option.html));
    assert.equal(found.kind === 'line' && near(found.gradient, 1), option.correct, option.html);
  }
  // the two worked examples in the flip section
  assert.ok(lineIsInvariant([[1, 1], [-2, 4]], y_equals(1)) && lineIsInvariant([[1, 1], [-2, 4]], y_equals(2)));
  assert.ok(lineIsFixed([[2, -1], [1, 0]], y_equals(1)));
});

test('spot the mistake: every claim in the reasons is true', () => {
  const spot = QUESTIONS.slice(QUESTIONS.findIndex((question) => question.text.includes('<b>Ana says:</b>')), QUESTIONS.findIndex((question) => question.text.includes('<b>Ana says:</b>')) + 7);
  assert.equal(spot.length, 7);
  spot.forEach((question) => { covered.add(question); assert.equal(ONE_OF_THEM(question).correct, true); assert.equal(question.options.length, 3); });
  // Ana
  const A = [[3, 1], [0, 1]];
  assert.ok(samePoint(apply(A, [1, -2]), [1, -2]));
  assert.ok(near(fixedPoints(A).gradient, -2));
  assert.match(spot[0].options[0].html, /y=-2x/);
  // Ben
  const B = [[4, 1], [6, 3]];
  assert.deepEqual(invariantDirections(B).gradients, [-3, 2]);
  assert.ok(!lineIsInvariant(B, y_equals(3)) && samePoint(apply(B, [1, 3]), [7, 15]));
  assert.deepEqual([3, -2].map((m) => m * m - m - 6), [0, 0], 'his wrong equation has roots 3 and -2');
  assert.match(spot[1].options[0].html, /m=2/);
  // Cara
  const C = [[3, 1], [4, 3]];
  assert.ok(samePoint(apply(C, [1, 2]), [5, 10]) && lineIsInvariant(C, y_equals(2)));
  // Dev
  assert.equal(invariantDirections([[-1, 0], [0, -1]]).all, true);
  assert.ok(samePoint(apply([[-1, 0], [0, -1]], [1, 1]), [-1, -1]));
  // Eve
  assert.ok(!lineIsInvariant([[1, 3], [0, 1]], x_equals(0)));
  assert.ok(samePoint(apply([[1, 3], [0, 1]], [0, 1]), [3, 1]));
  // Finn
  const mirror = [[1, 0], [0, -1]];
  assert.ok(samePoint(apply(mirror, [0, 3]), [0, -3]) && samePoint(apply(mirror, [2, 5]), [2, -5]));
  assert.ok(!lineIsInvariant(mirror, y_equals(0, 3)) && lineIsInvariant(mirror, x_equals(2)));
  // Gina
  const G = [[3, 1], [1, 2]];
  assert.equal((G[0][0] - 1) * (G[1][1] - 1) - G[0][1] * G[1][0], 1);
  assert.equal(fixedPoints(G).kind, 'origin');
  assert.ok(samePoint(apply(G, [1, 1]), [4, 3]));
});

test('mixed review', () => {
  const shear = find('{m:M=mat(1, 0; -4, 1)}. Which statement describes the invariant points of M?');
  covered.add(shear);
  assert.equal(fixedPoints(questionMatrix(shear)).kind, 'line');
  assert.ok(lineIsFixed(questionMatrix(shear), x_equals(0)));
  assert.match(ONE_OF_THEM(shear).html, /one line through the origin/);
  assert.deepEqual(solutions((k) => samePoint(apply([[k, 1], [2, -3]], [2, 1]), [2, 1])), [0.5]);
  expectValue(find('{m:M=mat(k, 1; 2, -3)}'), 0.5, [[1.5, /2k=2\+1/]]);
  assert.deepEqual(invariantDirections([[3, 1], [2, 2]]).gradients, [-2, 1]);
  expectList(find('{m:M=mat(3, 1; 2, 2)}'), [1, -2], [[[2, -1], /reversed/]]);
  const MA = [[2, 1], [4, 5]];
  const lines = find('{m:M=mat(2, 1; 4, 5)}. Which of these lines is invariant under M?');
  covered.add(lines);
  for (const option of lines.options) assert.equal(lineIsInvariant(MA, lineFromOption(option.html)), option.correct, option.html);
  const enlargement = find('is an enlargement with scale factor 3');
  covered.add(enlargement);
  assert.equal(invariantDirections(questionMatrix(enlargement)).all, true);
  assert.match(ONE_OF_THEM(enlargement).html, /Every line through the origin/);
  assert.equal(countInvariantLines([[1, -1], [2, 1]]), 0);
  expectValue(find('{m:M=mat(1, -1; 2, 1)}. How many invariant lines'), 0, [[2, /\+c/]]);
  assert.deepEqual(solutions((k) => lineIsInvariant([[2, k], [-1, 0]], y_equals(-1))), [1]);
  expectValue(find('{m:M=mat(2, k; -1, 0)}. The line {m:y=-x} is invariant'), 1, [[3, /y-coordinate equal/]]);
  const point = [3, 2];
  assert.ok(samePoint(apply([[-1, 3], [-2, 4]], point), point));
  assert.deepEqual(solutions((y) => samePoint(apply([[-1, 3], [-2, 4]], [3, y]), [3, y])), [2]);
  assert.equal(fixedPoints([[-1, 3], [-2, 4]]).kind, 'line');
  expectValue(find('The point {m:(3, y)} is on it. Find {m:y}.'), 2, [[9 / 2, /wrong way round/], [-2, /changing its sign/]]);
  const thetaTwo = find('is an enlargement with scale factor 3');
  assert.ok(thetaTwo);
  // the "which statement" about the figure-free mixed questions use no unknown cases
  assert.ok(lineIsInvariant([[2, 1], [3, 4]], y_equals(3, 5)) && !lineIsInvariant([[2, 1], [3, 4]], y_equals(-1, 5)));
});

test('the exam question: every part worked out again', () => {
  const M = [[4, 3], [2, 3]];
  expectValue(find('Work out {m:(a-1)(d-1)-b c} for the matrix'), (M[0][0] - 1) * (M[1][1] - 1) - M[0][1] * M[1][0], [[(M[0][0] - 1) * (M[1][1] - 1) + M[0][1] * M[1][0], /added/]]);
  assert.ok(near(fixedPoints(M).gradient, -1));
  expectValue(find('The matrix M has a line of invariant points through the origin. Find its gradient'), -1, [[1, /changing its sign/]]);
  assert.deepEqual(invariantDirections(M).gradients.map((gradient) => Math.round(gradient * 1e9) / 1e9), [-1, Math.round((2 / 3) * 1e9) / 1e9]);
  expectList(find('Find the gradients of the invariant lines of M that pass through the origin'), [2 / 3, -1], [[[-2 / 3, 1], /reversed/], [[3 / 2, -1], /upside down/]]);
  assert.ok(lineIsInvariant(M, y_equals(2 / 3, 3)));
  const k = [-6, -3, 0, 2, 4].filter((value) => lineIsInvariant(M, y_equals(-1, value)));
  assert.deepEqual(k, [0]);
  expectValue(find('is invariant for one value of {m:k} only'), 0, [[5, /d-1-b m=5/]]);
  const pairs = [];
  for (const s of candidates.filter((x) => Number.isInteger(x))) for (const t of candidates.filter((x) => Number.isInteger(x))) if (samePoint(apply([[s, 1], [t, 3]], [1, 2]), [1, 2])) pairs.push([s, t]);
  assert.deepEqual(pairs, [[-1, -4]]);
  expectValue(find('<b>(f)</b>'), -1, [[1, /s=2-1/], [3, /s=1\+2/]]);
  expectValue(find('<b>(g)</b>'), -4, [[4, /t=6-2/], [8, /t=2\+6/]]);
  const N = [[-1, 1], [-4, 3]];
  assert.equal(countInvariantLines(N), 1);
  assert.deepEqual(invariantDirections(N).gradients, [2]);
  expectValue(find('<b>(h)</b>'), 1, [[2, /repeated/]]);
  const T = fromImages([1, 0], [4, 1]);
  expectMatrix(find('<b>(i)</b>'), T, [[transpose(T), /rows/]]);
  assert.ok(lineIsInvariant(T, y_equals(0, 5)));
  assert.ok(samePoint(apply(T, [3, 5]), [23, 5]));
  expectMatrix(find('<b>(k)</b>'), column(...apply(T, [2, 3])), [[mul(transpose(T), column(2, 3)), /columns of the matrix/]]);
  const P = find('<b>(l)</b>');
  covered.add(P);
  assert.deepEqual([-3, -1, 0, 2, 4].filter((h) => lineIsInvariant(questionMatrix(P), x_equals(h))), [0]);
  assert.equal(ONE_OF_THEM(P).html, 'Only the y-axis');
  assert.deepEqual(solutions((value) => lineIsInvariant([[1, 2], [value, 5]], y_equals(3))), [6]);
  expectValue(find('<b>(m)</b>'), 6, [[21, /y-coordinate that the image must have/], [36, /21\+15/]]);
  assert.equal(countInvariantLines([[0, 1], [-1, 0]]), 0);
  assert.ok(samePoint(apply([[0, 1], [-1, 0]], [0, 1]), [1, 0]));
  for (const question of written) covered.add(question);
});

test('every question that has a key was visited by the checks above', () => {
  const unvisited = QUESTIONS.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 70));
  assert.deepEqual(unvisited, []);
});

test('every "the point (p, q) goes to (r, s)" in a hint, message or solution is true for the question\'s matrix', () => {
  let checked = 0;
  const wrong = [];
  for (const question of QUESTIONS) {
    const named = /\{m:M=mat\(([^()]*)\)\}/.exec(question.text);
    if (!named) continue;
    let M;
    try { M = evaluate(`mat(${named[1]})`); } catch { continue; }
    if (!Array.isArray(M) || M.length !== 2 || M[0].length !== 2) continue;
    const ownText = question.block.split(/\r?\n    <\/div>\r?\n/)[0]; // CRLF on a Windows checkout
    const text = decode(ownText.replace(/\{m:/g, '').replace(/\}/g, ''));
    for (const found of text.matchAll(/(?:point )?\((-?\d+), (-?\d+)\) goes to \((-?\d+), (-?\d+)\)/g)) {
      checked += 1;
      if (!samePoint(apply(M, [Number(found[1]), Number(found[2])]), [Number(found[3]), Number(found[4])])) wrong.push(`${plain(question.text).slice(0, 40)}: ${found[0]}`);
    }
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 20, `only ${checked} claims were checked`);
});


// ================================================================ every number written in a hint, message, solution or mark scheme
class Unreadable extends Error {}
/** A small evaluator for the page's maths shorthand: numbers, + - * / ^, frac, sqrt, cos and sin of a number of degrees, and mat(...) with implicit multiplication. */
function evaluate(source) {
  const tokens = [];
  let rest = source.trim();
  while (rest.length > 0) {
    const found = /^(\s+|\d+(?:\.\d+)?deg|\d+(?:\.\d+)?|frac|sqrt|mat|cos|sin|[+\-*/^(),;])/.exec(rest);
    if (!found) throw new Unreadable(rest.slice(0, 12));
    if (found[1].trim() !== '') tokens.push(found[1]);
    rest = rest.slice(found[1].length);
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const expect = (token) => { if (take() !== token) throw new Unreadable(`expected ${token}`); };
  const isStart = (token) => token !== undefined && (/^\d/.test(token) || ['frac', 'sqrt', 'mat', 'cos', 'sin', '('].includes(token));
  const isMatrix = (value) => Array.isArray(value);
  const product = (a, b) => {
    if (!isMatrix(a) && !isMatrix(b)) return a * b;
    if (!isMatrix(a)) return scaleBy(a, b);
    if (!isMatrix(b)) return scaleBy(b, a);
    if (a[0].length !== b.length) throw new Unreadable('matrix sizes');
    return mul(a, b);
  };
  const sum = (a, b, sign) => {
    if (!isMatrix(a) && !isMatrix(b)) return a + sign * b;
    if (!isMatrix(a) || !isMatrix(b) || a.length !== b.length || a[0].length !== b[0].length) throw new Unreadable('matrix sizes');
    return a.map((row, i) => row.map((x, j) => x + sign * b[i][j]));
  };
  function expression() {
    let value = term();
    while (peek() === '+' || peek() === '-') { const sign = take() === '+' ? 1 : -1; value = sum(value, term(), sign); }
    return value;
  }
  function term() {
    let value = unary();
    for (;;) {
      if (peek() === '*') { take(); value = product(value, unary()); } else if (peek() === '/') { take(); const d = unary(); if (isMatrix(value) || isMatrix(d)) throw new Unreadable('division'); value /= d; } else if (isStart(peek())) value = product(value, power());
      else return value;
    }
  }
  function unary() {
    if (peek() === '-') { take(); const v = unary(); return isMatrix(v) ? scaleBy(-1, v) : -v; }
    return power();
  }
  function power() {
    const base = atom();
    if (peek() !== '^') return base;
    take();
    const exponent = atom();
    if (isMatrix(exponent) || !Number.isInteger(exponent)) throw new Unreadable('power');
    if (!isMatrix(base)) return base ** exponent;
    return Array.from({ length: exponent - 1 }).reduce((total) => mul(total, base), base);
  }
  function atom() {
    const token = take();
    if (token === undefined) throw new Unreadable('end');
    if (/^\d+(?:\.\d+)?deg$/.test(token)) return radians(Number(token.slice(0, -3)));
    if (/^\d/.test(token)) return Number(token);
    if (token === '(') { const v = expression(); expect(')'); return v; }
    if (token === 'frac') { expect('('); const a = expression(); expect(','); const b = expression(); expect(')'); if (isMatrix(a) || isMatrix(b)) throw new Unreadable('fraction of matrices'); return a / b; }
    if (token === 'sqrt') { expect('('); const a = expression(); expect(')'); if (isMatrix(a)) throw new Unreadable('root of a matrix'); return Math.sqrt(a); }
    if (token === 'cos' || token === 'sin') {
      const angle = power();
      if (isMatrix(angle)) throw new Unreadable('trig of a matrix');
      return token === 'cos' ? Math.cos(angle) : Math.sin(angle);
    }
    if (token === 'mat') {
      expect('(');
      const rows = [[]];
      for (;;) {
        rows[rows.length - 1].push(expression());
        const next = take();
        if (next === ',') continue;
        if (next === ';') { rows.push([]); continue; }
        if (next === ')') break;
        throw new Unreadable('inside mat');
      }
      if (rows.some((row) => row.length !== rows[0].length) || rows.flat().some((x) => isMatrix(x))) throw new Unreadable('ragged');
      return rows;
    }
    throw new Unreadable(token);
  }
  const value = expression();
  if (position !== tokens.length) throw new Unreadable('trailing');
  return cleanedValue(value);
}
const cleanedValue = (value) => (Array.isArray(value) ? cleaned(value) : (Math.abs(value) < 1e-12 ? 0 : value));
const sameValue = (a, b) => (Array.isArray(a) !== Array.isArray(b) ? false : Array.isArray(a) ? sameMatrix(a, b) : near(a, b));



test('every equation of numbers or matrices written anywhere on the page is true when worked out again', () => {
  let checked = 0;
  let matrixEquations = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const text = decode(found[1]);
    if (!text.includes('=') || /!=|<=|>=|arc|theta/.test(text)) continue;
    const parts = text.split('=');
    if (parts.some((part) => part.trim() === '')) continue;
    // a name on the left of the working ("M=mat(...)") cannot be evaluated: every part that can be must agree
    const values = [];
    for (const part of parts) {
      try { values.push(evaluate(part)); } catch (error) { if (!(error instanceof Unreadable)) throw error; }
    }
    if (values.length < 2) continue;
    checked += 1;
    if (values.some(Array.isArray)) matrixEquations += 1;
    if (!values.every((value) => sameValue(value, values[0]))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 100, `only ${checked} equations were checked`);
  assert.ok(matrixEquations >= 30, `only ${matrixEquations} of them were matrix equations`);
});

test('every blank in a "Now you finish it" example is the value of the sum written just before it', () => {
  let checked = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)=\}<span class="blank" data-answers="([^"]*)">/g)) {
    let value;
    try { value = evaluate(decode(found[1]).split('=').pop()); } catch { wrong.push(`unreadable: ${found[1]}`); continue; }
    checked += 1;
    if (!near(value, Number(found[2]))) wrong.push(`${found[1]} = ${value}, not ${found[2]}`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 14, `${checked} blanks checked`);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 7);
});

// ================================================================ the checker, the keys and the structure
test('every accepted answer is accepted by the checker, in the mode the question names, and no wrong answer with a message is also right', () => {
  assert.ok(typed.length >= 50, `the page has ${typed.length} typed questions`);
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

test('a list of gradients is accepted in either order and with "or", and one gradient, or a wrong one, is not', () => {
  const two = find('{m:M=mat(2, 1; -2, 5)}. Type your answers');
  for (const typedAnswer of ['1, 2', '2, 1', '1 or 2', '2 or 1']) assert.ok(matches(typedAnswer, two.keys, 'value'), typedAnswer);
  for (const typedAnswer of ['1', '2', '1, 4', '-1, -2', '1, 2, 2']) assert.ok(!matches(typedAnswer, two.keys, 'value'), typedAnswer);
  const half = find('{m:M=mat(0, 2; 3, 5)}');
  for (const typedAnswer of ['3, -1/2', '-0.5, 3', '-1/2 or 3']) assert.ok(matches(typedAnswer, half.keys, 'value'), typedAnswer);
  assert.ok(!matches('3, 1/2', half.keys, 'value'));
  const fraction = find('{m:M=mat(-1, 4; -2, 5)} has a line of invariant points');
  assert.ok(matches('1/2', fraction.keys, 'value') && matches('0.5', fraction.keys, 'value'));
  assert.ok(!matches('2', fraction.keys, 'value'));
});

test('the matrix keys are readable, the right size, within the box limit, and no grid asks about the order of an answer', () => {
  for (const question of gridQuestions) {
    for (const key of question.keys) {
      const read = readMatrix(key);
      assert.ok(read.ok, `${key} is readable`);
      assert.equal(read.rows.length, question.rows, `${key}: rows`);
      assert.ok(read.rows.every((row) => row.length === question.cols), `${key}: columns`);
      assert.ok(read.rows.every((row) => row.every((entry) => entry.length <= MAX_ENTRY_LENGTH)), `${key}: an entry is longer than a grid box holds`);
    }
    for (const wrong of question.wrongs) assert.ok(readMatrix(wrong.value).ok, `${wrong.value} is readable as a matrix`);
    assert.doesNotMatch(plain(question.text), /\b(order of|what order|is defined|are defined|conformable)\b/i);
  }
  assert.ok(gridQuestions.length >= 9, `${gridQuestions.length} matrix questions`);
  assert.ok(gridQuestions.some((question) => question.rows === 2 && question.cols === 1), 'a column for an image');
  assert.ok(gridQuestions.some((question) => question.rows === 2 && question.cols === 2), 'a 2 by 2 grid');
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
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 90, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 9);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the invariant lines back to the matrix', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 30, `${choices.length} multiple-choice questions`);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 7);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 12);
  assert.ok(written.length >= 3, 'written answers with a mark scheme');
  // the mixed review and the flip set draw on more than one lesson: a spread of matrices
  assert.ok(new Set(QUESTIONS.map((question) => /\{m:[A-Z]=mat\(([^{}]*)\)\}/.exec(question.text)?.[1]).filter(Boolean)).size >= 25);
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
  assert.equal(totalMarks, 27);
  assert.ok(parts.filter((part) => part.type === 'show').length >= 3, 'written parts');
  // the parts are lettered (a) to (n) in order
  assert.deepEqual(parts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)?.[1]), 'abcdefghijklmn'.split(''));
});

test('the page names the boards, the calculator advice and the later topics, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'plain ASCII');
  assert.doesNotMatch(SOURCE, /\{know-more/);
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['matrix-transformations.html', '../a-level/straight-lines.html']);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'matrix-transformations.html'), 'utf8').length > 0);
});

test('a "How to type a matrix answer" list comes before the first matrix question', () => {
  const box = /<div class="key" id="how-to-type-matrix">([\s\S]*?)<\/div>/.exec(SOURCE);
  assert.ok(box, 'the box is there');
  assert.ok(SOURCE.indexOf('id="how-to-type-matrix"') < SOURCE.indexOf('data-mode="matrix"'));
  const bullets = box[1].match(/<li>/g) ?? [];
  assert.ok(bullets.length >= 4 && bullets.length <= 8, `${bullets.length} bullets`);
  for (const rule of ['Tab', 'arrow', 'Enter', '-3', '1/2']) assert.ok(box[1].includes(rule), rule);
});

test('the page covers what the syllabus lists for this topic and leaves the later topics alone', () => {
  const text = plain(SOURCE);
  for (const word of ['invariant point', 'line of invariant points', 'invariant line', 'perpendicular', 'reflection', 'rotation', 'enlargement', 'stretch', 'gradient']) assert.ok(text.includes(word), word);
  // 3-D invariance is not asked (OCR 4.03g), and determinants, inverses and eigenvalues are later topics that are only named
  assert.match(text, /not asked/);
  assert.doesNotMatch(SOURCE, /dmat\(|\{m:det|invertible|singular|find the inverse/i);
  assert.doesNotMatch(SOURCE.split('<h2>Warm-up')[1].split('<h2>Why it works</h2>')[0], /eigenvalue|eigenvector|determinant/i);
});

// ================================================================ the figures
test('the figures are drawn from their matrices, and the one in a question does not give the answer away', () => {
  const ids = Object.keys(FIGURES);
  assert.equal(ids.length, 8);
  for (const id of ids) {
    const svg = FIGURES[id]();
    assert.match(svg, /<svg /);
    if (/shear|stretch|which/.test(id)) assert.match(svg, /data-matrix="/);
    assert.ok(SOURCE.includes(`{fig:${id}}`), `${id} is used on the page`);
    assert.match(svg, /<title/);
    assert.match(svg, /<desc/);
  }
  const words = [...FIGURES['invariant-points-lines-which-fixed']().matchAll(/<title[^>]*>([^<]*)<\/title>|<desc[^>]*>([^<]*)<\/desc>/g)].map((found) => found[1] ?? found[2]).join(' ');
  assert.doesNotMatch(words, /reflect|rotat|stretch|shear|enlarg|matrix|invariant|x-axis|y-axis|\(\s*-?\d/i, 'title and description do not give the answer');
  // the lesson 2 figure: the image of the unit square under [[1, 2], [0, 1]], and the columns of the matrix
  const shear = FIGURES['invariant-points-lines-shear']();
  assert.match(shear, /data-matrix="1,2,0,1"/);
  assert.match(shear, /class="transform-image" data-points="0,0 1,0 3,1 2,1"/);
  assert.match(shear, /data-column="1" data-z="1,0"/);
  assert.match(shear, /data-column="2" data-z="2,1"/);
  // the stretch figure: the corner on the y-axis stays where it is
  const stretch = FIGURES['invariant-points-lines-stretch']();
  assert.match(stretch, /data-matrix="3,0,0,1"/);
  assert.match(stretch, /class="transform-image" data-points="0,1 3,1 3,2"/);
  assert.match(stretch, /class="transform-object" data-points="0,1 1,1 1,2"/);
});

const movesIn = (svg) => [...svg.matchAll(/<g data-from="([^"]+)" data-to="([^"]+)"/g)].map(([, from, to]) => [from.split(',').map(Number), to.split(',').map(Number)]);

test('every arrow of the line pictures goes from a point to its image, on or off its line as the picture says', () => {
  assert.deepEqual(LINES_MATRIX.map((row) => [...row]), [[2, 1], [2, 3]]);
  const slide = movesIn(FIGURES['invariant-points-lines-slide']());
  assert.equal(slide.length, 2);
  for (const [from, to] of slide) assert.deepEqual(to, imageBy(LINES_MATRIX, from));
  assert.equal(SLIDING[1], 2 * SLIDING[0]);
  assert.equal(imageBy(LINES_MATRIX, SLIDING)[1], 2 * imageBy(LINES_MATRIX, SLIDING)[0]);
  assert.equal(LEAVING[1], LEAVING[0]);
  assert.deepEqual(imageBy(LINES_MATRIX, STILL), [...STILL]);
  assert.notEqual(imageBy(LINES_MATRIX, LEAVING)[1], imageBy(LINES_MATRIX, LEAVING)[0]);

  const family = movesIn(FIGURES['invariant-points-lines-family']());
  assert.equal(family.length, 4);
  for (const [from, to] of family) assert.deepEqual(to, imageBy(LINES_MATRIX, from));
  for (const { k, point } of FAMILY) { const [x, y] = imageBy(LINES_MATRIX, point); assert.equal(point[1], 2 * point[0] + k); assert.equal(y, 2 * x + k); }
  const [offX, offY] = imageBy(LINES_MATRIX, OFF_POINT);
  assert.equal(OFF_POINT[1], 3 - OFF_POINT[0]);
  assert.notEqual(offY, 3 - offX);
});

test('the reflection, enlargement and quarter turn pictures follow their matrices', () => {
  for (const [id, { matrix, points }] of [['invariant-points-lines-mirror', REFLECTION], ['invariant-points-lines-enlarge', ENLARGEMENT]]) {
    const moves = movesIn(FIGURES[id]());
    assert.equal(moves.length, points.length);
    for (const [from, to] of moves) assert.deepEqual(to, imageBy(matrix, from));
  }
  // a reflection keeps each point on its line x + y = k
  for (const [x, y] of REFLECTION.points) { const [imageX, imageY] = imageBy(REFLECTION.matrix, [x, y]); assert.equal(imageX + imageY, x + y); }
  const [x, y] = QUARTER_TURN.point;
  const [imageX, imageY] = imageBy(QUARTER_TURN.matrix, QUARTER_TURN.point);
  assert.equal(x * imageX + y * imageY, 0);
  const turn = FIGURES['invariant-points-lines-turn']();
  assert.ok(turn.includes('(2, 1)') && turn.includes('no line'));
});
