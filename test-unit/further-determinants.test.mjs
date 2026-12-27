// Checks for the Further Pure "Determinants" page (src/pages/courses/further-pure/determinants.html)
// that a general test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here from the matrix printed in the question,
// with a solver written for this file that shares nothing with the page's own method (a d - b c, and the top-row expansion):
// a 2 by 2 determinant is the signed area of the image of the unit square (the shoelace formula on its four corners), and a
// 3 by 3 determinant comes from Gaussian elimination, checked against the triple product of the columns. Unknown entries are
// found by scanning candidate values and keeping the ones that make the statement true. Every wrong answer that has its own
// message is shown to be the value its named slip gives, and every sum, product and determinant written in a hint, message,
// solution or mark scheme is worked out again (the evaluator below reads dmat(...) and abs(...)).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, SINGULAR, SAME_IMAGE_POINTS } from '../src/book/further/figures/determinants.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { LETTERS, AREA_MATRIX } from '../src/book/further/figures/determinants.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'determinants.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', deg: '°', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', middot: '.', prime: "'" };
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
const column = (x, y) => [[x], [y]];
const apply = (M, point) => M.map((row) => row.reduce((sum, x, k) => sum + x * point[k], 0));
const samePoint = (p, q) => p.length === q.length && p.every((x, i) => near(x, q[i]));
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));

/** The signed area of a polygon, from its corners in order (positive anticlockwise): the shoelace formula. */
function shoelace(corners) {
  let twice = 0;
  corners.forEach((p, i) => { const q = corners[(i + 1) % corners.length]; twice += p[0] * q[1] - q[0] * p[1]; });
  return twice / 2;
}
/** The determinant of a 2 by 2 matrix read as the signed area of the image of the unit square. */
const squareImageArea = (M) => shoelace([[0, 0], [1, 0], [1, 1], [0, 1]].map((corner) => apply(M, corner)));
/** The determinant of a square matrix by Gaussian elimination with partial pivoting. */
function eliminationDeterminant(M) {
  const rows = M.map((row) => [...row]);
  let sign = 1;
  let product = 1;
  for (let c = 0; c < rows.length; c += 1) {
    let pivot = c;
    for (let r = c + 1; r < rows.length; r += 1) if (Math.abs(rows[r][c]) > Math.abs(rows[pivot][c])) pivot = r;
    if (Math.abs(rows[pivot][c]) < 1e-12) return 0;
    if (pivot !== c) { [rows[pivot], rows[c]] = [rows[c], rows[pivot]]; sign = -sign; }
    product *= rows[c][c];
    for (let r = c + 1; r < rows.length; r += 1) {
      const factor = rows[r][c] / rows[c][c];
      for (let k = c; k < rows.length; k += 1) rows[r][k] -= factor * rows[c][k];
    }
  }
  return Math.round(sign * product * 1e9) / 1e9;
}
/** The signed volume of the box on the three columns of a 3 by 3 matrix: a . (b x c). */
function tripleProduct(M) {
  const [a, b, c] = transpose(M);
  const cross = [b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]];
  return a[0] * cross[0] + a[1] * cross[1] + a[2] * cross[2];
}
const det = (M) => (M.length === 2 ? squareImageArea(M) : eliminationDeterminant(M));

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
const matrixOfOption = (html) => firstMatrix(decode(html));
/** Scan candidate values for an unknown and keep the ones where the statement is true. */
const candidates = Array.from({ length: 241 }, (_, i) => (i - 120) / 4);
const solutions = (statement) => candidates.filter((value) => { try { return statement(value); } catch { return false; } });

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
/** A typed list such as the two values of k: any order, all of them. */
function expectList(question, answer, slips = []) {
  covered.add(question);
  const name = plain(question.text).slice(0, 60);
  const expected = [...answer].sort((p, q) => p - q);
  for (const key of question.keys) {
    const numbers = listNumbers(key);
    assert.equal(numbers.length, expected.length, `${name}: key "${key}"`);
    numbers.forEach((x, i) => assert.ok(near(x, expected[i]), `${name}: key "${key}" is not ${expected}`));
  }
  assert.ok(question.keys.length >= 2, `${name}: both orders are keys`);
  assert.equal(question.wrongs.length, slips.length, `${name}: wrong answers against slips`);
  slips.forEach(([values, wording], i) => {
    const given = question.wrongs[i].value.split(';').map((alternative) => listNumbers(alternative));
    const wanted = [...values].sort((p, q) => p - q);
    for (const numbers of given) numbers.forEach((x, k) => assert.ok(near(x, wanted[k]), `${name}: the wrong answer "${question.wrongs[i].value}" is not the slip ${values}`));
    assert.equal(given.length, 2, `${name}: both orders of the wrong answer`);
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
const ONE_OF_THEM = (question) => { const right = question.options.filter((option) => option.correct); assert.equal(right.length, 1, 'one right option'); return right[0]; };
/** A multiple-choice question whose options are matrices: the right option is exactly the ones that pass `test`. */
function expectMatrixOptions(question, test) {
  covered.add(question);
  assert.equal(question.options.length, 3);
  for (const option of question.options) assert.equal(test(matrixOfOption(option.html)), option.correct, `option ${option.html}`);
}
/** The areas and volumes: a solid or shape of size `before` becomes `|det| * before`. */
const imageSize = (M, before) => Math.abs(det(M)) * before;

// ================================================================ the solver, checked against the rules the page teaches
test('the solver: the shoelace area and the elimination agree with a d - b c and the top-row expansion, and the rules for products hold', () => {
  const values = [-3, -1, 0, 2, 4];
  for (const a of values) for (const b of values) for (const c of values) for (const d of values) {
    assert.ok(near(det([[a, b], [c, d]]), a * d - b * c), `${a} ${b} ${c} ${d}`);
  }
  const entries = [-2, 1, 3];
  let checked = 0;
  for (let n = 0; n < entries.length ** 9; n += 1) {
    const flat = Array.from({ length: 9 }, (_, i) => entries[Math.floor(n / entries.length ** i) % entries.length]);
    const M = [flat.slice(0, 3), flat.slice(3, 6), flat.slice(6)];
    assert.ok(near(eliminationDeterminant(M), tripleProduct(M)), JSON.stringify(M));
    checked += 1;
  }
  assert.equal(checked, 19683);
  const A = [[3, 1], [2, 4]];
  const B = [[0, 1], [1, 0]];
  assert.ok(near(det(mul(A, B)), det(A) * det(B)) && near(det(mul(B, A)), det(A) * det(B)));
  assert.ok(near(det(scaleBy(2, A)), 4 * det(A)));
  assert.ok(near(det(mul(A, A)), det(A) ** 2));
  const A3 = [[1, 2, 1], [0, 3, -1], [2, 0, 4]];
  assert.ok(near(det(scaleBy(2, A3)), 8 * det(A3)));
  assert.ok(!near(det([[2, 0], [0, 2]]), det(identity(2)) + det(identity(2))), 'det(I+I) is not det I + det I');
});

// ================================================================ the answers, worked out again
test('the warm-up and recap answers and their slips', () => {
  const sendsOne = [[3, 2], [1, 4]];
  expectValue(find('sends the point {m:(1, 0)} to a new point'), apply(sendsOne, [1, 0])[1], [[apply(sendsOne, [1, 0])[0], /x-coordinate/], [sendsOne[0][1], /top row/]]);
  expectValue(find('base 6 and height 4'), (6 * 4) / 2, [[6 * 4, /rectangle/]]);
  expectValue(find('{m:(-2)*5-3*(-4)}'), (-2) * 5 - 3 * (-4), [[(-2) * 5 - 3 * 4, /Taking away/]]);
  expectValue(find('enlargement with centre the origin has scale factor 3. By what factor'), det([[3, 0], [0, 3]]), [[3, /lengths/], [3 * 2, /doubled/]]);
  expectValue(find('top left number of {m:mat(2, 1; 0, 3)mat(4, 1; 2, 5)}'), mul([[2, 1], [0, 3]], [[4, 1], [2, 5]])[0][0], [[2 * 4, /only the first two/]]);
  const quarterTurn = [[0, -1], [1, 0]];
  expectValue(find('rotation through {m:90deg} anticlockwise about the origin. Find the x-coordinate'), apply(quarterTurn, [2, 3])[0], [[3, /sign/], [apply(quarterTurn, [2, 3])[1], /y-coordinate/]]);
  assert.deepEqual(apply(quarterTurn, [1, 0]), [0, 1], 'anticlockwise');
});

test('lesson 1: the 2 by 2 determinant', () => {
  expectValue(find('Find {m:det M} for {m:M=mat(5, 2; 3, 4)}'), det([[5, 2], [3, 4]]), [[-det([[5, 2], [3, 4]]), /other way round/], [5 * 4 + 2 * 3, /added/]]);
  expectValue(find('Find {m:det M} for {m:M=mat(-3, 4; 2, 5)}'), det([[-3, 4], [2, 5]]), [[-15 + 8, /added/], [15 + 8, /lost the minus/]]);
  const expressions = find('written out before it is simplified');
  covered.add(expressions);
  const target = det(questionMatrix(expressions));
  for (const option of expressions.options) assert.equal(near(evaluate(decode(option.html).replace(/^\{m:|\}$/g, '')), target), option.correct, option.html);
  expectValue(find('for the rotation {m:M=mat(0, -1; 1, 0)}'), det([[0, -1], [1, 0]]), [[0 - 1, /0\+1/], [0, /only/]]);
  expectValue(find('Find {m:det M} for {m:M=mat(2, 1; 6, 3)}'), det([[2, 1], [6, 3]]), [[2 * 3 + 1 * 6, /added/]]);
  expectValue(find('mat(frac(1, 2), 3; 4, 6)'), det([[0.5, 3], [4, 6]]), [[0.5 * 6 + 3 * 4, /added/], [3 * 4 - 0.5 * 6, /smaller product/]]);
  const kSolutions = solutions((k) => near(det([[k, 2], [3, 5]]), 14));
  assert.deepEqual(kSolutions, [4]);
  expectValue(find('{m:mat(k, 2; 3, 5)} has determinant 14'), 4, [[(14 - 6) / 5, /took 6 away/]]);
  assert.deepEqual(solutions((k) => near(det([[k, 3], [2, 4]]), 14)), [5], 'the worked example');
  assert.deepEqual(solutions((x) => near(det([[3, x], [4, 2]]), 14)), [-2]);
  expectValue(find('{m:mat(3, x; 4, 2)} has determinant'), -2, [[2, /minus sign/]]);
  // the worked examples
  assert.equal(det([[3, 1], [2, 4]]), 10);
  assert.equal(det([[2, -3], [1, 5]]), 13);
  assert.equal(det([[-2, 4], [3, -6]]), 0);
  assert.equal(det([[4, -1], [3, 2]]), 11);
});

test('lesson 2: the area scale factor', () => {
  const figureQuestion = find('The figure shows the unit square (dashed) and its shaded image under a matrix M. Find the area');
  covered.add(figureQuestion);
  assert.equal(figureQuestion.figure, 'determinants-which-area');
  const svg = FIGURES[figureQuestion.figure]();
  const corners = /class="transform-image" data-points="([^"]+)"/.exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
  assert.ok(near(Math.abs(shoelace(corners)), 7), 'the shaded shape has area 7');
  assert.deepEqual(corners, [[0, 0], [2, 1], [1, 4], [-1, 3]]);
  expectValue(figureQuestion, Math.abs(shoelace(corners)), [[2 * 3 - 1, /second product/]]);
  const four = [[4, 2], [1, 3]];
  expectValue(find('triangle of area 5 is transformed by {m:M=mat(4, 2; 1, 3)}'), imageSize(four, 5), [[Math.abs(det(four)), /scale factor/], [Math.abs(det(four)) + 5, /added 5/]]);
  const negative = [[1, 4], [2, -1]];
  assert.ok(det(negative) < 0);
  expectValue(find('shape of area 3 is transformed by {m:M=mat(1, 4; 2, -1)}'), imageSize(negative, 3), [[-imageSize(negative, 3), /never negative/]]);
  const back = [[3, 1], [-2, 4]];
  expectValue(find('sends a shape onto a shape of area 70'), 70 / Math.abs(det(back)), [[70 * Math.abs(det(back)), /multiplied/], [70 / (3 * 4 - 1 * 2), /determinant as/]]);
  const statement = find('Which statement about the area scale factor of a matrix M is true?');
  covered.add(statement);
  assert.match(ONE_OF_THEM(statement).html, /size of/);
  assert.equal(Math.abs(squareImageArea([[1, 0], [0, -1]])), 1, 'a reflection has area scale factor 1, not -1');
  expectValue(find('scale factor 4 has matrix'), det([[4, 0], [0, 4]]), [[4, /lengths/], [4 + 4, /added/]]);
  expectValue(find('applied to a rectangle of area 4'), imageSize([[3, 0], [0, 5]], 4), [[det([[3, 0], [0, 5]]), /scale factor/]]);
  // the worked examples
  assert.equal(imageSize([[2, 1], [0, 3]], 4), 24);
  assert.equal(imageSize([[1, 3], [2, -2]], 5), 40);
  assert.equal(24 / Math.abs(det([[1, 3], [2, -2]])), 3);
  assert.equal(imageSize([[4, 1], [2, 3]], 7), 70);
  assert.equal(det([[3, 1], [1, 2]]), 5);
});

test('lesson 3: the sign of the determinant', () => {
  const reflection = find('is the reflection in the x-axis. Which statement is true?');
  covered.add(reflection);
  const reflectionMatrix = questionMatrix(reflection);
  assert.equal(det(reflectionMatrix), -1);
  assert.match(ONE_OF_THEM(reflection).html, /unchanged and the shape is turned over/);
  assert.ok(samePoint(apply(reflectionMatrix, [0, 1]), [0, -1]));
  expectValue(find('reflection in the line {m:y=x}. Find'), det([[0, 1], [1, 0]]), [[1, /negative/]]);
  const orientation = find('Which of these matrices reverses orientation?');
  expectMatrixOptions(orientation, (M) => det(M) < 0);
  const clockwise = [[0, 1], [-1, 0]];
  assert.ok(samePoint(apply(clockwise, [1, 0]), [0, -1]), 'a clockwise quarter turn');
  expectValue(find('rotation through {m:90deg} clockwise'), det(clockwise), [[-1, /0\+1/]]);
  const stretch = [[-2, 0], [0, 3]];
  expectValue(find('is applied to a shape. By what factor is the area multiplied?'), Math.abs(det(stretch)), [[det(stretch), /cannot/]]);
  const kValues = solutions((k) => det([[4, k], [1, 3]]) < 0 && near(Math.abs(det([[4, k], [1, 3]])), 5));
  assert.deepEqual(kValues, [17]);
  assert.ok(det([[4, 7], [1, 3]]) > 0 && near(det([[4, 7], [1, 3]]), 5), 'k = 7 keeps the orientation');
  expectValue(find('reverses orientation and multiplies area by 5. Find'), 17, [[7, /positive/], [-17, /dropped a sign/]]);
  assert.deepEqual(solutions((k) => det([[2, k], [1, 3]]) < 0 && near(Math.abs(det([[2, k], [1, 3]])), 4)), [10], 'the worked example');
  const half = find('The matrix M has determinant {m:frac(1, 2)}');
  covered.add(half);
  assert.match(ONE_OF_THEM(half).html, /halved, and the orientation is kept/);
  // the figure: a triangle T and its image
  const flip = FIGURES['determinants-flip']();
  const originalCorners = /class="transform-object" data-points="([^"]+)"/.exec(flip)[1].split(' ').map((pair) => pair.split(',').map(Number));
  const imageCorners = /class="transform-image" data-points="([^"]+)"/.exec(flip)[1].split(' ').map((pair) => pair.split(',').map(Number));
  const flipMatrix = [[1, 0], [0, -2]];
  assert.deepEqual(imageCorners, originalCorners.map((corner) => apply(flipMatrix, corner)));
  assert.ok(near(shoelace(originalCorners), 1) && near(shoelace(imageCorners), -2), 'area 1 anticlockwise becomes area 2 clockwise');
  // the standard transformations
  assert.equal(det([[0, -1], [1, 0]]), 1);
  assert.equal(det([[1, 2], [0, 1]]), 1);
  assert.equal(det([[3, 1], [4, 2]]), 2);
  assert.equal(det([[2, 5], [1, 2]]), -1);
  assert.equal(det([[5, 0], [0, 5]]), 25);
});

test('lesson 4: singular matrices', () => {
  expectMatrixOptions(find('Which of these matrices is singular?'), (M) => near(det(M), 0));
  assert.deepEqual(solutions((k) => near(det([[k, 3], [4, 6]]), 0)), [2]);
  expectValue(find('{m:mat(k, 3; 4, 6)} is singular'), 2, [[-2, /6k\+12=0/]]);
  assert.deepEqual(solutions((k) => near(det([[2, k], [3, 9]]), 0)), [6]);
  expectValue(find('{m:mat(2, k; 3, 9)} is singular'), 6, [[-6, /Dividing/]]);
  assert.deepEqual(solutions((k) => near(det([[k, 9], [1, k]]), 0)), [-3, 3]);
  expectList(find('{m:mat(k, 9; 1, k)} is singular'), [3, -3], [[[9, -9], /square root/]]);
  const flat = find('The determinant of M is 0. Which statement is true?');
  covered.add(flat);
  assert.match(ONE_OF_THEM(flat).html, /one line through the origin/);
  const squashed = [[1, 2], [2, 4]];
  for (const point of [[1, 0], [0, 1], [1, 1], [3, -2], [-4, 7]]) {
    const image = apply(squashed, point);
    assert.ok(near(image[0] * 2 - image[1] * 1, 0), `the image of ${point} is on the line y = 2x`);
  }
  assert.ok(!samePoint(apply(squashed, [1, 0]), [0, 0]), 'not everything goes to the origin');
  const same = [[3, 6], [1, 2]];
  assert.equal(det(same), 0);
  assert.ok(samePoint(apply(same, [4, 0]), [12, 4]));
  assert.deepEqual(solutions((x) => samePoint(apply(same, [x, 3]), [12, 4])), [-2]);
  expectValue(find('The point {m:(x, 3)} is also sent to'), -2, [[(12 + 18) / 3, /added 18/], [(12 - 18) / -3, /dropped the minus/]]);
  // the worked example's matrix still sends (3, 0) and (0, 1) to the same point
  assert.ok(samePoint(apply([[2, 6], [1, 3]], [3, 0]), [6, 3]) && samePoint(apply([[2, 6], [1, 3]], [0, 1]), [6, 3]));
  assert.deepEqual(solutions((d) => near(det([[2, 3], [4, d]]), 0)), [6]);
  expectValue(find('{m:mat(2, 3; 4, d)} is singular'), 6, [[12, /Divide/]]);
  expectMatrixOptions(find('For which of these matrices do the two columns point along the same line'), (M) => near(det(M), 0));
  // the worked examples
  assert.equal(det([[2, 6], [1, 3]]), 0);
  assert.deepEqual(solutions((k) => near(det([[k, 4], [3, 6]]), 0)), [2]);
  assert.deepEqual(solutions((k) => near(det([[k, 4], [1, k]]), 0)), [-2, 2]);
  assert.equal(det([[4, 2], [6, 3]]), 0);
});

test('lesson 5: the determinant of a product', () => {
  expectValue(find('{m:det A=3} and {m:det B=-4}. Find'), 3 * -4, [[3 + -4, /added/]]);
  const squareOf = [[1, 1], [3, 1]];
  assert.equal(det(squareOf), -2);
  expectValue(find('{m:det A=-2}. Find {m:det(A^2)}'), det(mul(squareOf, squareOf)), [[-2 * 2, /doubled/]]);
  const A = [[4, 1], [3, 2]];
  const reflection = [[0, -1], [-1, 0]];
  expectValue(find('{m:A=mat(4, 1; 3, 2)} and {m:B=mat(0, -1; -1, 0)}'), det(mul(A, reflection)), [[det(A), /det B/]]);
  expectValue(find('{m:det M=5}. Find {m:det(M^3)}'), 5 ** 3, [[5 * 3, /multiplied by 3/]]);
  const doubled = [[1, 3], [2, 5]];
  expectValue(find('Every entry of A is doubled'), det(scaleBy(2, doubled)), [[2 * det(doubled), /doubled/]]);
  const always = find('Which statement is always true?');
  covered.add(always);
  assert.match(ONE_OF_THEM(always).html, /det\(A B\)=det A\*det B/);
  const I = identity(2);
  assert.ok(!near(det([[2, 0], [0, 2]]), 2 * det(I)), 'det(I+I) = 4 but det I + det I = 2');
  assert.ok(!near(det(mul(scaleBy(2, I), scaleBy(3, I))), det(scaleBy(2, I)) + det(scaleBy(3, I))), 'det(6I) = 36 but 4 + 9 = 13');
  assert.equal(det(scaleBy(6, I)), 36);
  const combined = mul(mul([[-1, 0], [0, 1]], [[1, 0], [0, 3]]), [[2, 0], [0, 1]]);
  expectValue(find('A stretch with scale factor 2 parallel to the x-axis is followed by'), det(combined), [[Math.abs(det(combined)), /forgot the reflection/], [2 + 3 + -1, /added/]]);
  expectValue(find('{m:det A=6} and {m:det(A B)=42}'), 42 / 6, [[42 * 6, /multiplied/]]);
  // the worked examples
  const workedA = [[2, 1], [0, 3]];
  const workedB = [[1, 4], [2, 5]];
  assert.deepEqual(mul(workedA, workedB), [[4, 13], [6, 15]]);
  assert.equal(det(mul(workedA, workedB)), -18);
  const power = [[3, 1], [2, 2]];
  assert.deepEqual(mul(power, power), [[11, 5], [10, 6]]);
  assert.equal(det(mul(power, power)), 16);
  assert.deepEqual(mul([[3, 0], [0, 3]], [[1, 0], [0, -1]]), [[3, 0], [0, -3]]);
  assert.deepEqual(mul([[1, 2], [3, 5]], [[2, 0], [1, 4]]), [[4, 8], [11, 20]]);
  assert.equal(det([[4, 8], [11, 20]]), -8);
  assert.deepEqual(mul(A, reflection), [[-1, -4], [-2, -3]]);
  assert.deepEqual(scaleBy(2, doubled), [[2, 6], [4, 10]]);
});

test('lesson 6: the 3 by 3 determinant', () => {
  const sameBothWays = (M) => { assert.ok(near(eliminationDeterminant(M), tripleProduct(M)), JSON.stringify(M)); return eliminationDeterminant(M); };
  expectValue(find('Find {m:dmat(1, 0, 2; 0, 3, 1; 1, 1, 0)}'), sameBothWays([[1, 0, 2], [0, 3, 1], [1, 1, 0]]), [[5, /plus sign/]]);
  const triangular = [[3, 2, 1], [0, 2, 5], [0, 0, 4]];
  expectValue(find('Find {m:dmat(3, 2, 1; 0, 2, 5; 0, 0, 4)}'), sameBothWays(triangular), [[3 + 2 + 4, /added/]]);
  assert.equal(det(triangular), 3 * 2 * 4);
  assert.equal(sameBothWays([[2, 1, 3], [0, 4, 1], [0, 0, 5]]), 40, 'the worked example');
  expectValue(find('Find {m:dmat(1, 2, 3; 0, 1, 4; 5, 6, 0)}'), sameBothWays([[1, 2, 3], [0, 1, 4], [5, 6, 0]]), [[-24 - 40 - 15, /plus sign/]]);
  expectMatrixOptions(find('Which of these 3 by 3 matrices is singular?'), (M) => near(sameBothWays(M), 0));
  assert.deepEqual(solutions((k) => near(det([[k, 1, 0], [2, 1, 1], [0, 3, 1]]), 0)), [-1]);
  expectValue(find('{m:mat(k, 1, 0; 2, 1, 1; 0, 3, 1)} is singular'), -1, [[1, /dropped the sign/]]);
  const volume = [[2, 0, 1], [0, 3, 0], [0, 0, -1]];
  assert.equal(det(volume), -6);
  expectValue(find('applied to a solid of volume 7'), imageSize(volume, 7), [[-imageSize(volume, 7), /never negative/]]);
  const zeroRow = find('Without any working, what can you say about the determinant');
  covered.add(zeroRow);
  const zeroRowMatrix = questionMatrix(zeroRow);
  assert.equal(sameBothWays(zeroRowMatrix), 0);
  assert.match(ONE_OF_THEM(zeroRow).html, /^It is 0, because a whole row is zero/);
  assert.equal(zeroRowMatrix[0][0] + zeroRowMatrix[1][1] + zeroRowMatrix[2][2], 10, 'the sum of the diagonal is 10, and is not the determinant');
  expectValue(find('Find {m:dmat(2, -1, 0; 1, 3, -2; 0, 1, 4)}'), sameBothWays([[2, -1, 0], [1, 3, -2], [0, 1, 4]]), [[28 - 4, /middle piece/]]);
  // the worked and the faded examples
  assert.equal(sameBothWays([[1, 2, 0], [3, 1, 2], [0, 1, 1]]), -7);
  assert.equal(sameBothWays([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), 0);
  assert.equal(sameBothWays([[1, 2, 3], [2, 4, 6], [0, 1, 5]]), 0, 'one row a multiple of another');
  assert.match(SOURCE, /if one row is a multiple of another row, the determinant is 0/);
  assert.match(SOURCE, /and so does a row that is a multiple of another row/, 'the rule is in the key idea of lesson 6');
  assert.equal(sameBothWays([[2, 0, 0], [0, 3, 0], [0, 0, 4]]), 24);
  assert.equal(sameBothWays([[2, 1, 0], [1, 3, 1], [0, 2, 1]]), 1);
  assert.equal(sameBothWays([[1, 2, 3], [2, 4, 6], [1, 0, 1]]), 0);
});

test('lesson 7: putting it together', () => {
  const sendsFive = (k) => imageSize([[k, 1], [2, 4]], 5);
  assert.deepEqual(solutions((k) => near(sendsFive(k), 30)), [-1, 2]);
  expectValue(find('sends a region of area 5 onto a region of area 30'), 2, [[1, /took the 2 away/]]);
  expectList(find('multiplies every area by 6'), [2, -1], [[[1, -2], /took the 2 away/]]);
  expectValue(find('A shape of area 4 is transformed by B, and then by A'), 4 * Math.abs(3 * -2), [[-4 * Math.abs(3 * -2), /never negative/]]);
  assert.deepEqual(solutions((k) => near(det([[k, 4], [2, k - 2]]), 0)), [-2, 4]);
  expectList(find('for which {m:mat(k, 4; 2, k-2)} is singular'), [4, -2], [[[-4, 2], /opposite sign/]]);
  const unchanged = find('leaves the area of every shape unchanged');
  covered.add(unchanged);
  assert.equal(ONE_OF_THEM(unchanged).html, '{m:1} or {m:-1}');
  assert.equal(Math.abs(det([[0, -1], [1, 0]])), 1);
  assert.equal(Math.abs(det([[1, 0], [0, -1]])), 1);
  assert.deepEqual(solutions((k) => k > 0 && near(imageSize([[3, 0], [0, k]], 6), 54)), [3]);
  expectValue(find('{m:M=mat(3, 0; 0, k)}, with {m:k>0}'), 3, [[3 * 3, /area scale factor/]]);
  assert.deepEqual(solutions((k) => k > 0 && near(imageSize([[2, 0, 0], [0, k, 0], [0, 0, 3]], 4), 48)), [2]);
  expectValue(find('{m:M=mat(2, 0, 0; 0, k, 0; 0, 0, 3)}'), 2, [[12, /volume scale factor/]]);
  // the worked examples
  assert.deepEqual(solutions((k) => k > 0 && near(imageSize([[k, 2], [1, 3]], 4), 28)), [3]);
  assert.ok(near(det([[-5 / 3, 2], [1, 3]]), -7), 'the second case is k = -5/3');
  const finalArea = imageSize(mul([[0, 1], [1, 0]], [[2, 1], [1, 3]]), 5);
  assert.equal(finalArea, 25);
  assert.ok(det(mul([[0, 1], [1, 0]], [[2, 1], [1, 3]])) < 0, 'the orientation is reversed');
  assert.deepEqual(solutions((k) => near(det([[k, 3], [1, k + 2]]), 0)), [-3, 1]);
  assert.equal(imageSize([[5, 2], [1, 2]], 3), 24);
});

test('flip it: from the determinant back to the matrix', () => {
  expectValue(find('multiplies area by 49. Its scale factor is positive'), 7, [[49, /square root/]]);
  assert.equal(det([[7, 0], [0, 7]]), 49);
  const enlargement = find('multiplies area by 16. Its scale factor is positive');
  expectMatrix(enlargement, [[4, 0], [0, 4]], [[[[16, 0], [0, 16]], /square root/]]);
  assert.equal(det([[4, 0], [0, 4]]), 16);
  const orientationReversed = (k) => det([[4, k], [1, 2]]);
  assert.deepEqual(solutions((k) => near(orientationReversed(k), -5)), [13]);
  assert.ok(near(orientationReversed(3), 5), 'k = 3 keeps the orientation');
  expectValue(find('sends {m:(1, 0)} to {m:(4, 1)} and {m:(0, 1)} to {m:(k, 2)}'), 13, [[3, /positive/], [-13, /dropped a sign/]]);
  assert.deepEqual(solutions((k) => near(det([[3, -6], [k, 4]]), 0)), [-2]);
  expectValue(find('{m:mat(3, -6; k, 4)} is singular'), -2, [[2, /6k=-12/]]);
  const fromImages = transpose([[2, 3], [-1, 4]]);
  assert.deepEqual(fromImages, [[2, -1], [3, 4]]);
  expectValue(find('sends {m:(1, 0)} to {m:(2, 3)} and {m:(0, 1)} to {m:(-1, 4)}'), det(fromImages), [[2 * 4 - 1 * 3, /took/]]);
  const combined = mul([[2, 0], [0, 2]], [[1, 0], [0, -1]]);
  expectMatrix(find('A reflection in the x-axis is followed by an enlargement with scale factor 2'), combined, [[[[-2, 0], [0, 2]], /y-axis/]]);
  assert.equal(det(combined), -4);
  const notEnlargement = find('can <b>not</b> be the determinant of the matrix of an enlargement');
  covered.add(notEnlargement);
  assert.equal(ONE_OF_THEM(notEnlargement).html, '{m:-4}');
  assert.ok(candidates.every((k) => det([[k, 0], [0, k]]) !== -4), 'no scale factor gives -4');
  assert.ok(near(det([[2, 0], [0, 2]]), 4) && near(det([[0.5, 0], [0, 0.5]]), 0.25));
  // the worked examples
  assert.equal(det([[5, 0], [0, 5]]), 25);
  assert.deepEqual(solutions((k) => near(det([[3, k], [1, 2]]), 4)), [2]);
  assert.equal(det(transpose([[0, 2], [-3, 0]])), 6);
});

test('spot the mistake: every claim in the reasons is true', () => {
  const [ana, ben, chloe, dev, eve, finn] = QUESTIONS.filter((question) => /<b>(Ana|Ben|Chloe|Dev|Eve|Finn) says:<\/b>/.test(question.text));
  for (const question of [ana, ben, chloe, dev, eve, finn]) { covered.add(question); assert.ok(question); }
  assert.equal(QUESTIONS.filter((question) => /says:<\/b>/.test(question.text)).length, 6);
  // Ana: 3*2-1*4 = 2 is the rows; the diagonals give 10
  assert.equal(3 * 2 - 1 * 4, 2);
  assert.equal(det([[3, 2], [1, 4]]), 10);
  assert.match(ONE_OF_THEM(ana).html, /multiplied along the rows/);
  assert.equal(3 * 4 + 2 * 1, 14, 'adding the diagonals gives 14');
  // Ben: the determinant -10 is right, the area is 30
  assert.equal(det([[1, 4], [3, 2]]), -10);
  assert.equal(imageSize([[1, 4], [3, 2]], 3), 30);
  assert.match(ONE_OF_THEM(ben).html, /10\*3=30/);
  // Chloe: the sum of the matrices has determinant 12
  const A = [[1, 0], [0, 2]];
  const B = [[3, 0], [0, 1]];
  assert.equal(det(A), 2);
  assert.equal(det(B), 3);
  assert.equal(det(A.map((row, i) => row.map((x, j) => x + B[i][j]))), 12);
  assert.match(ONE_OF_THEM(chloe).html, /has determinant {m:12}/);
  // Dev: the determinant is 4k - 12, so k = 3, and k = -3 gives -24
  assert.deepEqual(solutions((k) => near(det([[k, 2], [6, 4]]), 0)), [3]);
  assert.equal(det([[-3, 2], [6, 4]]), -24);
  assert.match(ONE_OF_THEM(dev).html, /so {m:k=3}/);
  // Eve: the middle piece is taken away
  assert.equal(2 * (2 * 1 - 1 * 3) + 1 * (1 * 1 - 1 * 0) + 0, -1);
  assert.equal(det([[2, 1, 0], [1, 2, 1], [0, 3, 1]]), -3);
  assert.match(ONE_OF_THEM(eve).html, /=-3/);
  // Finn: det 0 sends the plane onto the line y = 2x
  assert.equal(det([[1, 2], [2, 4]]), 0);
  assert.ok(samePoint(apply([[1, 2], [2, 4]], [1, 0]), [1, 2]));
  assert.match(ONE_OF_THEM(finn).html, /line is {m:y=2x}/);
});

test('mixed review', () => {
  const singular = find('{m:M=mat(6, 4; 9, 6)}. Which statement is true?');
  covered.add(singular);
  assert.equal(det(questionMatrix(singular)), 0);
  assert.equal(ONE_OF_THEM(singular).html, 'M is singular');
  expectValue(find('Find {m:det M} for {m:M=mat(-4, 3; 2, -1)}'), det([[-4, 3], [2, -1]]), [[4 + 6, /added/], [6 - 4, /wrong way round/]]);
  const nine = [[2, 3], [3, 4]];
  expectValue(find('{m:M=mat(2, 3; 3, 4)} is applied to a region of area 9'), imageSize(nine, 9), [[-imageSize(nine, 9), /never negative/]]);
  expectValue(find('Find {m:dmat(2, 0, 1; 1, 1, 0; 0, 3, 1)}'), det([[2, 0, 1], [1, 1, 0], [0, 3, 1]]), [[2 - 3, /plus sign/]]);
  expectValue(find('{m:det M=7} and {m:det N=-2}. Find'), 7 * -2, [[7 + -2, /added/]]);
  assert.deepEqual(solutions((k) => near(det([[2, k], [5, 10]]), 0)), [4]);
  expectValue(find('{m:mat(2, k; 5, 10)} is singular'), 4, [[-4, /plus sign/]]);
  const turnedOver = find('Which statement describes {m:M=mat(2, 3; 1, 1)}?');
  covered.add(turnedOver);
  assert.equal(det(questionMatrix(turnedOver)), -1);
  assert.match(ONE_OF_THEM(turnedOver).html, /unchanged and reverses orientation/);
  const eight = [[1, 4], [2, 2]];
  expectValue(find('sends a shape onto a shape of area 48'), 48 / Math.abs(det(eight)), [[48 * Math.abs(det(eight)), /multiplied/]]);
  assert.deepEqual(solutions((k) => near(det([[k, 2], [8, k]]), 0)), [-4, 4]);
  expectList(find('{m:mat(k, 2; 8, k)} is singular'), [4, -4], [[[16, -16], /square root/]]);
  const cube = [[1, 0, 0], [0, 2, 0], [0, 0, 5]];
  expectValue(find('is applied to a cube of volume 1'), imageSize(cube, 1), [[1 + 2 + 5, /added/]]);
  expectValue(find('enlargement with centre the origin has scale factor 6. By what factor'), det([[6, 0], [0, 6]]), [[6, /lengths/], [6 + 6, /added/]]);
  expectValue(find('Find {m:det(M^2 N)}'), 7 * 7 * 3, [[7 * 2 * 3, /twice/]]);
});

test('the exam question: every part worked out again', () => {
  const part = (letter) => find(`<b>(${letter})</b>`);
  expectValue(part('a'), det([[5, 1], [2, 4]]), [[5 * 4 + 1 * 2, /added/]]);
  assert.deepEqual(solutions((k) => near(det([[5, k], [2, 4]]), 0)), [10]);
  expectValue(part('b'), 10, [[-10, /20\+2k=0/]]);
  assert.deepEqual(solutions((k) => near(det([[5, k], [2, 4]]), -8)), [14]);
  expectValue(part('c'), 14, [[-14, /dividing/], [6, /positive/]]);
  assert.ok(near(det([[5, 6], [2, 4]]), 8), 'k = 6 gives +8');
  covered.add(part('d'));
  assert.equal(imageSize([[5, 1], [2, 4]], 3), 54);
  assert.match(part('d').block, /18\*3=54/);
  const A = [[2, -1], [3, 4]];
  const B = [[1, 2], [-1, 5]];
  expectValue(part('e'), det(A), [[2 * 4 - 3, /took/]]);
  expectValue(part('f'), det(B), [[5 - 2, /took/]]);
  expectValue(part('g'), det(A) * det(B), [[det(A) + det(B), /added/]]);
  covered.add(part('h'));
  assert.deepEqual(mul(A, B), [[3, -1], [-1, 26]]);
  assert.equal(det(mul(A, B)), det(A) * det(B));
  expectValue(part('i'), imageSize([[2, 1], [-1, 3]], 3), [[(2 * 3 - 1) * 3, /determinant as/]]);
  covered.add(part('j'));
  assert.equal(det([[1, 4], [3, 2]]), -10);
  const Q = [[1, 2, 1], [0, 3, -1], [2, 0, 4]];
  assert.ok(near(eliminationDeterminant(Q), tripleProduct(Q)));
  expectValue(part('k'), det(Q), [[12 - 4 + 6, /last piece/], [12 + 4 - 6, /middle piece/]]);
  expectValue(part('l'), imageSize(Q, 15), [[det(Q), /determinant/]]);
  assert.deepEqual(solutions((t) => near(det([[1, 2, 1], [0, 3, -1], [2, 0, t]]), 8)), [6]);
  expectValue(part('m'), 6, [[18, /Divide by 3/]]);
  covered.add(part('n'));
  assert.equal(det([[1, 2, 3], [2, 4, 6], [7, 8, 9]]), 0);
  // the pieces named in part (k)
  assert.deepEqual([det([[3, -1], [0, 4]]), det([[0, -1], [2, 4]]), det([[0, 3], [2, 0]])], [12, 2, -6]);
});

test('every question that has a key was visited by the checks above', () => {
  const unvisited = QUESTIONS.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 70));
  assert.deepEqual(unvisited, []);
});

// ================================================================ every number written in a hint, message, solution or mark scheme
// ================================================================ every number written in a hint, message, solution or mark scheme
class Unreadable extends Error {}
/** A small evaluator for the page's maths shorthand: numbers, + - * / ^, frac, sqrt, cos and sin of a number of degrees, and mat(...) with implicit multiplication. */
function evaluate(source) {
  const tokens = [];
  let rest = source.trim();
  while (rest.length > 0) {
    const found = /^(\s+|\d+(?:\.\d+)?deg|\d+(?:\.\d+)?|frac|sqrt|dmat|abs|mat|cos|sin|[+\-*/^(),;])/.exec(rest);
    if (!found) throw new Unreadable(rest.slice(0, 12));
    if (found[1].trim() !== '') tokens.push(found[1]);
    rest = rest.slice(found[1].length);
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const expect = (token) => { if (take() !== token) throw new Unreadable(`expected ${token}`); };
  const isStart = (token) => token !== undefined && (/^\d/.test(token) || ['frac', 'sqrt', 'dmat', 'abs', 'mat', 'cos', 'sin', '('].includes(token));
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
    if (token === 'abs') { expect('('); const inner = expression(); expect(')'); if (isMatrix(inner)) throw new Unreadable('abs of a matrix'); return Math.abs(inner); }
    if (token === 'mat' || token === 'dmat') {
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
      return token === 'dmat' ? determinantOfRows(rows) : rows;
    }
    throw new Unreadable(token);
  }
  const value = expression();
  if (position !== tokens.length) throw new Unreadable('trailing');
  return cleanedValue(value);
}
const cleanedValue = (value) => (Array.isArray(value) ? cleaned(value) : (Math.abs(value) < 1e-12 ? 0 : value));
const sameValue = (a, b) => (Array.isArray(a) !== Array.isArray(b) ? false : Array.isArray(a) ? sameMatrix(a, b) : near(a, b));

/** The determinant of the rows read from a dmat(...): the solver of this file, not the page's own method. */
function determinantOfRows(rows) {
  if (rows.length !== rows[0].length) throw new Unreadable('not square');
  return det(rows);
}

test('every equation of numbers, matrices or determinants written anywhere on the page is true when worked out again', () => {
  let checked = 0;
  let matrixEquations = 0;
  let determinantEquations = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const text = decode(found[1]);
    if (!text.includes('=') || /!=|<=|>=|arc|theta/.test(text)) continue;
    const parts = text.split('=');
    if (parts.some((part) => part.trim() === '')) continue;
    // a name on the left of the working ("M=mat(...)", "det A=...") cannot be evaluated: every part that can be must agree
    const values = [];
    for (const part of parts) {
      try { values.push(evaluate(part)); } catch (error) { if (!(error instanceof Unreadable)) throw error; }
    }
    if (values.length < 2) continue;
    checked += 1;
    if (values.some(Array.isArray)) matrixEquations += 1;
    if (text.includes('dmat(')) determinantEquations += 1;
    if (!values.every((value) => sameValue(value, values[0]))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 200, `only ${checked} equations were checked`);
  assert.ok(matrixEquations >= 6, `only ${matrixEquations} of them were matrix equations`);
  assert.ok(determinantEquations >= 40, `only ${determinantEquations} of them were determinants`);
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
  assert.ok(checked >= 19, `${checked} blanks checked`);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 7);
});

// ================================================================ the checker, the keys and the structure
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

test('a list of values of k is accepted in either order and with "or", and one value, or a wrong one, is not', () => {
  const two = find('{m:mat(k, 9; 1, k)} is singular');
  for (const typedAnswer of ['3, -3', '-3, 3', '3 or -3', '-3 or 3']) assert.ok(matches(typedAnswer, two.keys, 'value'), typedAnswer);
  for (const typedAnswer of ['3', '-3', '3, 3', '9, -9', '3, -4', '3, -3, 1']) assert.ok(!matches(typedAnswer, two.keys, 'value'), typedAnswer);
  const fraction = find('mat(frac(1, 2), 3; 4, 6)');
  assert.ok(matches('-9', fraction.keys, 'value') && !matches('9', fraction.keys, 'value'));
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
  assert.ok(gridQuestions.length >= 2, `${gridQuestions.length} matrix questions`);
  assert.ok(gridQuestions.every((question) => question.rows === 2 && question.cols === 2), 'two by two grids');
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
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the determinant back to the matrix', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 20, `${choices.length} multiple-choice questions`);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 12);
  assert.ok(written.length >= 3, 'written answers with a mark scheme');
  // the mixed review draws on every lesson: both determinant sizes, area and volume, products, singular and unknowns
  const mixed = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  for (const word of ['singular', 'area', 'volume', 'det(M N)', 'enlargement']) assert.ok(mixed.includes(word), word);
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

test('the first Key box links the topic the page builds on, and it exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['matrix-transformations.html']);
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
  for (const word of ['determinant', 'area scale factor', 'volume scale factor', 'orientation', 'reflection', 'singular', 'no inverse', 'det(A B)', 'enlargement', 'shear']) assert.ok(text.includes(word), word);
  assert.match(text, /top row/);
  assert.match(text, /3 by 3/);
  // inverse matrices and eigenvalues are later topics: named in "where you will use this", never taught
  const lessons = SOURCE.split('<h2>Warm-up')[1].split('<h2>Why it works</h2>')[0];
  assert.doesNotMatch(lessons, /eigenvalue|eigenvector|adjugate|cofactor|find the inverse|inverse of M|M\^\{?-1/i);
  assert.doesNotMatch(lessons, /mat\([^)]*;[^)]*;[^)]*;[^)]*\)/, 'no 4 by 4 matrix');
});

// ================================================================ the figures
test('the figures are drawn from their matrices, and the one in a question does not give the answer away', () => {
  const ids = Object.keys(FIGURES);
  assert.equal(ids.length, 7);
  for (const id of ids) {
    const svg = FIGURES[id]();
    assert.match(svg, /<svg /);
    if (!/cross-out|dissection/.test(id)) assert.match(svg, /data-matrix="/);
    assert.ok(SOURCE.includes(`{fig:${id}}`), `${id} is used on the page`);
    assert.match(svg, /<title/);
    assert.match(svg, /<desc/);
  }
  const words = [...FIGURES['determinants-which-area']().matchAll(/<title[^>]*>([^<]*)<\/title>|<desc[^>]*>([^<]*)<\/desc>/g)].map((found) => found[1] ?? found[2]).join(' ');
  assert.doesNotMatch(words, /reflect|rotat|stretch|shear|enlarg|matrix|determinant|area|\d/i, 'title and description do not give the answer');
  // lesson 2: the image of the unit square under [[3, 1], [1, 2]] is a parallelogram of area 5, and the columns are the arrows
  const area = FIGURES['determinants-area']();
  assert.match(area, /data-matrix="3,1,1,2"/);
  assert.match(area, /class="transform-image" data-points="0,0 3,1 4,3 1,2"/);
  assert.match(area, /data-column="1" data-z="3,1"/);
  assert.match(area, /data-column="2" data-z="1,2"/);
  assert.equal(shoelace([[0, 0], [3, 1], [4, 3], [1, 2]]), 5);
  // the question figure: the image of the unit square under [[2, -1], [1, 3]]
  const which = FIGURES['determinants-which-area']();
  assert.match(which, /data-matrix="2,-1,1,3"/);
  assert.match(which, /class="transform-image" data-points="0,0 2,1 1,4 -1,3"/);
  // lesson 3: the triangle T and its image, area 1 turned into area 2 and anticlockwise turned into clockwise
  const flip = FIGURES['determinants-flip']();
  assert.match(flip, /data-matrix="1,0,0,-2"/);
  assert.match(flip, /class="transform-object" data-points="1,1 3,1 1,2"/);
  assert.match(flip, /class="transform-image" data-points="1,-2 3,-2 1,-4"/);
});

test('the figures of the singular matrix are those of the two worked examples, read back from the page', () => {
  const [, a, b, c, d] = /Show that \{m:M=mat\((\d+), (\d+); (\d+), (\d+)\)\} is singular and find the line/.exec(SOURCE).map(Number);
  assert.deepEqual(SINGULAR.map((row) => [...row]), [[a, b], [c, d]]);
  const apply = ([x, y]) => [a * x + b * y, c * x + d * y];

  const squash = FIGURES['determinants-squash']();
  const corners = /data-image="([^"]+)"/.exec(squash)[1].split(' ').map((pair) => pair.split(',').map(Number));
  assert.deepEqual(corners, [[0, 0], [1, 0], [1, 1], [0, 1]].map(apply));
  assert.equal(shoelace(corners), 0, 'the image has no area');
  assert.ok(corners.every(([x, y]) => y === x / 2), 'every corner is on the line the page finds');
  assert.match(squash, new RegExp(`data-column="1" data-z="${a},${c}"`));
  assert.match(squash, new RegExp(`data-column="2" data-z="${b},${d}"`));

  const found = /Find the images of \{m:\((\d+), (\d+)\)\} and \{m:\((\d+), (\d+)\)\}/.exec(SOURCE).slice(1).map(Number);
  assert.deepEqual(SAME_IMAGE_POINTS.flat(), found);
  const same = FIGURES['determinants-same-image']();
  const arrows = [...same.matchAll(/data-from="([^"]+)" data-to="([^"]+)"/g)].map((match) => [match[1], match[2]]);
  assert.deepEqual(arrows, SAME_IMAGE_POINTS.map((point) => [point.join(','), apply([...point]).join(',')]));
  assert.equal(arrows[0][1], arrows[1][1], 'the two points share an image');
});

test('the three pictures drawn from a matrix are on a narrow canvas, so their numbers are at least 13px high on a phone', () => {
  const smallestLabel = 23; // the small label size on a phone, in the picture's own units (public/css/book-alevel.css)
  const columnOnAPhone = 288;
  for (const id of ['determinants-area', 'determinants-flip', 'determinants-which-area']) {
    const width = Number(/viewBox="0 0 ([0-9.]+) /.exec(FIGURES[id]())[1]);
    assert.ok((smallestLabel * columnOnAPhone) / width >= 13, id + ' is ' + width + ' units wide');
  }
});

test('each piece of the expansion keeps the four entries outside the row and column of its top entry', () => {
  const svg = FIGURES['determinants-cross-out']();
  for (const column of [1, 2, 3]) {
    const cells = [...svg.matchAll(new RegExp(`data-tinted="piece-${column}" data-row="(\\d)" data-col="(\\d)"`, 'g'))].map(([, row, col]) => LETTERS[row - 1][col - 1]);
    const expected = [1, 2].flatMap((row) => LETTERS[row].filter((_, col) => col !== column - 1));
    assert.deepEqual(cells, expected);
    assert.match(svg, new RegExp(`data-ringed="piece-${column}" data-row="1" data-col="${column}"`));
  }
  assert.ok(SOURCE.indexOf('{fig:determinants-cross-out}') > SOURCE.indexOf('The minus sign in the middle'));
});

test('the six pieces round the parallelogram have the areas their labels say, and leave ad - bc', () => {
  const [[a, b], [c, d]] = AREA_MATRIX;
  const svg = FIGURES['determinants-dissection']();
  const area = (corners) => Math.abs(corners.reduce((total, [x, y], k) => { const [nx, ny] = corners[(k + 1) % corners.length]; return total + x * ny - nx * y; }, 0)) / 2;
  const pieces = [...svg.matchAll(/data-piece="(\w+)" data-corners="([^"]+)"/g)].map(([, name, corners]) => [name, area(corners.split(' ').map((pair) => pair.split(',').map(Number)))]);
  const expected = { ac: (a * c) / 2, bd: (b * d) / 2, bc: b * c };
  assert.equal(pieces.length, 6);
  for (const [name, size] of pieces) assert.equal(size, expected[name], name);
  assert.equal((a + b) * (c + d) - pieces.reduce((total, [, size]) => total + size, 0), a * d - b * c);
});
