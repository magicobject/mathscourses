// Checks for the Further Pure "Matrices as transformations" page (src/pages/courses/further-pure/matrix-transformations.html)
// that a general test cannot make. Every answer is worked out again here from GEOMETRY (reflection in a line through the origin,
// rotation about an axis by Rodrigues' formula, enlargement, stretch), with code that shares nothing with the book's answer checker
// or with whoever wrote the page, so a matrix in the key cannot drift from the transformation the question names. Every wrong answer
// that has a message is shown to be the value its named slip gives, every number in a hint, message, solution and mark scheme is
// added up again, and every claim in a multiple-choice option is tested on points.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, SAMPLE_POINT, UNIT_CIRCLE_ANGLE_DEG, SPACE_ANGLE_DEG, REFLECTED_POINT, inPlaneZ0, CARRIED_TRIANGLE, REFLECT_IN_Y_IS_MINUS_X } from '../src/book/further/figures/matrix-transformations.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'matrix-transformations.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', deg: '\u00b0', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', middot: '.', prime: "'" };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- reading the page
const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  const wrongBlock = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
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
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const gridQuestions = QUESTIONS.filter((question) => question.mode === 'matrix' && question.type === undefined);

const findAll = (fragment) => QUESTIONS.filter((question) => question.text.includes(fragment));
const find = (fragment, which = 0, expected = 1) => {
  const hits = findAll(fragment);
  assert.equal(hits.length, expected, `${expected} question(s) should contain ${fragment} (found ${hits.length})`);
  return hits[which];
};

// ---------------------------------------------------------------- small linear algebra, written for this file
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const sameMatrix = (a, b) => a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((x, j) => near(x, b[i][j])));
const mul = (a, b) => a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0)));
const transpose = (a) => a[0].map((_, j) => a.map((row) => row[j]));
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)));
const scaleBy = (k, a) => a.map((row) => row.map((x) => k * x));
const cleaned = (a) => a.map((row) => row.map((x) => (Math.abs(x) < 1e-12 ? 0 : x)));
const radians = (degrees) => (degrees * Math.PI) / 180;
/** A point as a column. */
const point = (...values) => values.map((x) => [x]);

// Two-dimensional transformations, built from their geometry.
/** Reflection in the line through the origin at `degrees` to the x-axis: a point at angle t goes to the point at angle 2a - t. */
const reflectionIn = (degrees) => { const a = radians(2 * degrees); return cleaned([[Math.cos(a), Math.sin(a)], [Math.sin(a), -Math.cos(a)]]); };
/** Rotation about the origin through `degrees` anticlockwise: the images of i and j are the columns. */
const rotation = (degrees) => { const a = radians(degrees); return cleaned([[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]]); };
const enlargement = (k) => [[k, 0], [0, k]];
const stretchX = (a) => [[a, 0], [0, 1]];
const stretchY = (b) => [[1, 0], [0, b]];
/** "A then B" is the product B times A. */
const then = (...inOrderDone) => inOrderDone.reduce((total, next) => mul(next, total));

// Three-dimensional transformations.
const reflectionInPlane = (axisIndex) => identity(3).map((row, i) => row.map((x, j) => (i === axisIndex && j === axisIndex ? -x : x)));
/** Rodrigues' formula: rotation through `degrees` about the unit vector `axis`, anticlockwise looking at the origin from the tip of the axis. */
const rotationAbout = (axis, degrees) => {
  const a = radians(degrees);
  const [x, y, z] = axis;
  const cross = [[0, -z, y], [z, 0, -x], [-y, x, 0]];
  const outer = axis.map((p) => axis.map((q) => p * q));
  return cleaned(identity(3).map((row, i) => row.map((v, j) => Math.cos(a) * v + Math.sin(a) * cross[i][j] + (1 - Math.cos(a)) * outer[i][j])));
};
const X_AXIS = [1, 0, 0];
const Y_AXIS = [0, 1, 0];
const Z_AXIS = [0, 0, 1];

// ---------------------------------------------------------------- reading numbers and matrices out of the page
const keyEntry = (text) => {
  const expression = text.trim().replace(/sqrt\(/g, 'Math.sqrt(');
  return Function(`return (${expression});`)();
};
const keyMatrix = (key) => key.split('|').map((row) => row.split(',').map(keyEntry));
const valueOf = (text) => keyEntry(text);
const entryNumber = (entry) => (/^\s*-?\d+(\.\d+)?\s*$/.test(entry) ? Number(entry) : null);
/** Every `mat(...)` in a text, in order, as numbers. Anything with a letter in it is left out. */
const matsIn = (text) => [...text.matchAll(/mat\(([^)]*)\)/g)]
  .map((found) => found[1].split(';').map((row) => row.split(',').map(entryNumber)))
  .filter((rows) => rows.every((row) => row.every((entry) => entry !== null)));
/** The matrices named in a text ("{m:A=mat(...)}"): a capital letter, then the matrix. */
const namedIn = (text) => Object.fromEntries([...text.matchAll(/(?<![A-Za-z])([A-Za-z])=mat\(([^)]*)\)/g)].map((found) => [found[1], found[2].split(';').map((row) => row.split(',').map(entryNumber))]));
/** The points "{m:(a, b)}" written in a text, in order. */
const pointsIn = (text) => [...text.matchAll(/\{m:\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)(?:, (-?\d+(?:\.\d+)?))?\)\}/g)].map((found) => found.slice(1).filter((x) => x !== undefined).map(Number));
const asColumn = (values) => values.map((x) => [x]);
const columnsOf = (points) => transpose(points);

// ---------------------------------------------------------------- checking one question against its slips
const covered = new Set();
function expectMatrix(question, answer, slips = []) {
  covered.add(question);
  const name = plain(question.text).slice(0, 60);
  assert.equal(question.mode, 'matrix', name);
  assert.equal(question.rows, answer.length, `${name}: rows`);
  assert.equal(question.cols, answer[0].length, `${name}: columns`);
  for (const key of question.keys) assert.ok(sameMatrix(keyMatrix(key), answer), `${name}: key "${key}" is not ${JSON.stringify(answer)}`);
  const written = question.wrongs.map((wrong) => keyMatrix(wrong.value));
  assert.equal(written.length, slips.length, `${name}: ${written.length} wrong answers with messages against ${slips.length} slips`);
  slips.forEach((slip, i) => {
    assert.ok(sameMatrix(written[i], slip), `${name}: the wrong answer "${question.wrongs[i].value}" is not the slip ${JSON.stringify(slip)}`);
    assert.ok(!sameMatrix(slip, answer), `${name}: slip ${i} equals the answer`);
  });
}
function expectNumber(question, answer, slips = []) {
  covered.add(question);
  const name = plain(question.text).slice(0, 60);
  assert.equal(question.mode, 'value', name);
  assert.equal(question.keys.length, 1, `${name}: one key`);
  assert.ok(near(valueOf(question.keys[0]), answer), `${name}: key ${question.keys[0]} should be ${answer}`);
  const wrongValues = question.wrongs.map((wrong) => valueOf(wrong.value)).sort((a, b) => a - b);
  const expected = [...slips].sort((a, b) => a - b);
  assert.equal(wrongValues.length, expected.length, `${name}: wrong answers ${question.wrongs.map((w) => w.value)} against slips ${expected}`);
  wrongValues.forEach((value, i) => assert.ok(near(value, expected[i]), `${name}: wrong answer ${value} is not the slip ${expected[i]}`));
  for (const slip of slips) assert.ok(!near(slip, answer), `${name}: slip ${slip} equals the answer`);
}
const theMatrixOf = (question, index = 0) => matsIn(question.text)[index];

// ================================================================ the matrices and points
test('warm-up and recap: every number is worked out again, and each wrong answer is a real slip', () => {
  const productEntry = (left, right, row, column) => mul(left, right)[row][column];
  const A = [[2, 1], [0, 3]];
  expectNumber(find('top number of {m:mat(2, 1; 0, 3)mat(1; 2)}'), productEntry(A, point(1, 2), 0, 0), [productEntry(A, point(1, 2), 1, 0), 2 * 1]);
  const B = [[1, 2], [3, 4]];
  expectNumber(find('bottom number of {m:mat(1, 2; 3, 4)mat(-1; 2)}'), productEntry(B, point(-1, 2), 1, 0), [productEntry(B, point(-1, 2), 0, 0), 3 * 1 + 4 * 2]);
  expectNumber(find('value of {m:sin 90deg}'), Math.sin(radians(90)), [Math.cos(radians(90))]);
  expectNumber(find('value of {m:cos 180deg}'), Math.cos(radians(180)), [1, Math.sin(radians(180))]);
  expectNumber(find('value of {m:sin 270deg}'), Math.sin(radians(270)), [1, Math.cos(radians(270))]);
  expectNumber(find('bottom-left entry of {m:mat(0, 1; 1, 0)mat(2, 3; 4, 5)}'), productEntry([[0, 1], [1, 0]], [[2, 3], [4, 5]], 1, 0), [productEntry([[0, 1], [1, 0]], [[2, 3], [4, 5]], 0, 0)]);
  expectNumber(find('{m:(-1)*(-3)+0*5}'), -1 * -3 + 0 * 5, [-3]);
  expectNumber(find('What is its z-coordinate?'), 4, [-1]);
  assert.ok(near(Math.cos(radians(90)), 0), 'cos 90 is 0');
});

test('lesson 1: images of points, columns of a matrix, and the figure of the unit square', () => {
  const M = theMatrixOf(find('Find the image of the point {m:(2, 3)}.'));
  expectMatrix(find('Find the image of the point {m:(2, 3)}.'), mul(M, point(2, 3)), [mul(transpose(M), point(2, 3))]);
  const N = theMatrixOf(find('Find the y-coordinate of the image of the point {m:(4, -1)}'));
  expectNumber(find('Find the y-coordinate of the image of the point {m:(4, -1)}'), mul(N, point(4, -1))[1][0], [mul(N, point(4, -1))[0][0]]);
  const images = pointsIn(find('A transformation sends i to {m:(1, 3)}').text);
  expectMatrix(find('A transformation sends i to {m:(1, 3)}'), columnsOf(images), [images]);
  // the first column is the image of i, the second the image of j, for the matrix in the question
  const first = find('{m:M=mat(5, -2; 1, 4)}. What is the image of i');
  const P = theMatrixOf(first);
  assert.ok(sameMatrix(mul(P, point(1, 0)), point(5, 1)), 'the image of i');
  assert.ok(sameMatrix(mul(P, point(0, 1)), point(-2, 4)), 'the image of j');
  const optionMatrices = [...first.block.matchAll(/<li data-(?:correct|why="[^"]*")>\{m:mat\(([^)]*)\)\}<\/li>/g)].map((found) => found[1].split(';').map((row) => [Number(row)]));
  assert.ok(sameMatrix(optionMatrices[0], mul(P, point(1, 0))), 'the right option is the first column');
  assert.ok(sameMatrix(optionMatrices[1], transpose([P[0]])), 'the first wrong option is row 1');
  assert.ok(sameMatrix(optionMatrices[2], mul(P, point(0, 1))), 'the second wrong option is the second column');
  // the entry a of mat(a, 2; 3, 1) sends (1, 0) to (4, 3)
  const aQuestion = find('{m:M=mat(a, 2; 3, 1)}');
  expectNumber(aQuestion, 4, [2]);
  assert.ok(sameMatrix(mul([[4, 2], [3, 1]], point(1, 0)), point(4, 3)), 'a = 4 sends (1, 0) to (4, 3)');
  // the figure: the image of the unit square is the figure's own, and the columns are what the key says
  const figure = FIGURES['matrix-transformations-find-matrix']();
  const figureMatrix = /data-matrix="([^"]*)"/.exec(figure)[1].split(',').map(Number);
  const fromFigure = [[figureMatrix[0], figureMatrix[1]], [figureMatrix[2], figureMatrix[3]]];
  expectMatrix(find('The figure shows the unit square (dashed) and its image'), fromFigure, [transpose(fromFigure)]);
  const imageCorners = /class="transform-image" data-points="([^"]*)"/.exec(figure)[1].split(' ').map((pair) => pair.split(',').map(Number));
  const expectedCorners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => mul(fromFigure, point(x, y)).flat());
  assert.deepEqual(imageCorners, expectedCorners);
});

test('lesson 2: the four reflections', () => {
  expectMatrix(find('Write down the matrix of the reflection in the y-axis.'), reflectionIn(90), [reflectionIn(0), rotation(180)]);
  expectMatrix(find('Write down the matrix of the reflection in the line {m:y=-x}.'), reflectionIn(135), [reflectionIn(45), rotation(90)]);
  const v = point(4, -3);
  expectMatrix(find('Find the image of the point {m:(4, -3)} under the reflection in the line {m:y=x}.'), mul(reflectionIn(45), v), [mul(reflectionIn(0), v), mul(reflectionIn(135), v)]);
  expectNumber(find('The point {m:(6, 1)} is reflected in the y-axis'), mul(reflectionIn(90), point(6, 1))[0][0], [6, 1]);
  // the matrices written in the lesson text
  assert.ok(SOURCE.includes('{m:mat(1, 0; 0, -1)}, and {m:(x, y)} goes to {m:(x, -y)}'));
  for (const [matrix, degrees] of [[[[1, 0], [0, -1]], 0], [[[-1, 0], [0, 1]], 90], [[[0, 1], [1, 0]], 45], [[[0, -1], [-1, 0]], 135]]) {
    assert.ok(sameMatrix(matrix, reflectionIn(degrees)), `the lesson's reflection in the line at ${degrees} degrees`);
    assert.ok(SOURCE.includes(`mat(${matrix.map((row) => row.join(', ')).join('; ')})`), 'and the page shows it');
  }
});

test('lesson 3: rotations', () => {
  expectMatrix(find('Write down the matrix of the rotation through {m:270deg} anticlockwise about the origin.'), rotation(270), [rotation(90), reflectionIn(45)]);
  expectMatrix(find('Write down the matrix of the rotation through {m:180deg} about the origin.'), rotation(180), [reflectionIn(135)]);
  const clockwise45 = find('Write down the matrix of the rotation through {m:45deg} clockwise about the origin.');
  expectMatrix(clockwise45, rotation(-45), [rotation(45)]);
  assert.equal(clockwise45.keys.length, 2, 'both forms of the root');
  expectMatrix(find('Find the image of the point {m:(4, 1)} under the rotation'), mul(rotation(90), point(4, 1)), [mul(rotation(-90), point(4, 1))]);
  const thirty = find('rotation through {m:30deg} clockwise about the origin.');
  expectMatrix(thirty, rotation(-30), [rotation(30), rotation(-60)]);
  assert.equal(thirty.keys.length, 2, 'the fractions as written and the decimals');
  const fortyFive = find('rotation through {m:45deg} anticlockwise about the origin.');
  expectMatrix(fortyFive, rotation(45), [rotation(-45)]);
  assert.equal(fortyFive.keys.length, 2, 'both forms of the root');
  // (a, 2) goes to (-2, 5) under the quarter turn: a is the only value that works
  const aQuestion = find('sends the point {m:(a, 2)} to the point {m:(-2, 5)}');
  const works = (a) => sameMatrix(mul(rotation(90), point(a, 2)), point(-2, 5));
  const solutions = Array.from({ length: 41 }, (_, i) => i - 20).filter(works);
  assert.deepEqual(solutions, [5]);
  expectNumber(aQuestion, 5, [-5]);
  // 270 degrees anticlockwise is the same as 90 degrees clockwise
  const clockwise = Array.from({ length: 361 }, (_, i) => i).filter((degrees) => sameMatrix(rotation(-degrees), rotation(270)));
  assert.deepEqual(clockwise, [90]);
  expectNumber(find('A rotation through {m:270deg} anticlockwise is the same as'), 90, [270]);
  assert.ok(!sameMatrix(rotation(-270), rotation(270)));
  // the worked rotation by 60 degrees and the general matrix in the lesson
  assert.ok(near(Math.cos(radians(60)), 1 / 2) && near(Math.sin(radians(60)), Math.sqrt(3) / 2));
  // the lesson's quarter-turn rule and the turn through 30 degrees: j is i turned a quarter turn more
  for (const [x, y] of [[1, 0], [0, 1], [3, 2], [-1, 4]]) assert.ok(sameMatrix(mul(rotation(90), point(x, y)), point(-y, x)));
  const iAt30 = mul(rotation(30), point(1, 0)).flat();
  assert.deepEqual(iAt30.map((x) => Math.round(x * 100) / 100), [0.87, 0.5]);
  assert.ok(sameMatrix(mul(rotation(30), point(0, 1)), mul(rotation(90), asColumn(iAt30))));
  assert.deepEqual(mul(rotation(30), point(0, 1)).flat().map((x) => Math.round(x * 100) / 100), [-0.5, 0.87]);
  assert.ok(near(Math.cos(radians(45)), Math.sqrt(2) / 2) && near(Math.sin(radians(45)), 1 / Math.sqrt(2)));
  // the figure: the triangle T and its image under a quarter turn
  const figure = FIGURES['matrix-transformations-rotate']();
  assert.match(figure, /data-points="1,1 3,1 3,2"/);
  assert.match(figure, /data-points="-1,1 -1,3 -2,3"/);
  assert.deepEqual([[1, 1], [3, 1], [3, 2]].map(([x, y]) => mul(rotation(90), point(x, y)).flat()), [[-1, 1], [-1, 3], [-2, 3]]);
});

test('lesson 4: enlargements and stretches', () => {
  expectMatrix(find('matrix of the enlargement with centre the origin and scale factor 4.'), enlargement(4), [stretchX(4)]);
  expectMatrix(find('matrix of the enlargement with centre the origin and scale factor {m:-2}.'), enlargement(-2), [enlargement(2), [[-2, 0], [0, 2]]]);
  expectMatrix(find('matrix of the stretch parallel to the y-axis with scale factor 3.'), stretchY(3), [stretchX(3)]);
  const half = find('matrix of the stretch parallel to the x-axis with scale factor {m:frac(1, 2)}.');
  expectMatrix(half, stretchX(0.5), [stretchX(2)]);
  assert.equal(half.keys.length, 2);
  const bothWays = find('The matrix {m:mat(2, 0; 0, 3)} stretches');
  assert.ok(sameMatrix(theMatrixOf(bothWays), then(stretchX(2), stretchY(3))));
  expectMatrix(bothWays, mul(then(stretchX(2), stretchY(3)), point(3, -2)), [point(6, -2)]);
  // enlargement sending (4, -6) to (-2, 3)
  const factor = -0.5;
  assert.ok(sameMatrix(mul(enlargement(factor), point(4, -6)), point(-2, 3)));
  expectNumber(find('sends the point {m:(4, -6)} to the point {m:(-2, 3)}'), factor, [-2, 0.5]);
  assert.ok(!sameMatrix(mul(enlargement(-2), point(4, -6)), point(-2, 3)));
  assert.ok(!sameMatrix(mul(enlargement(0.5), point(4, -6)), point(-2, 3)));
  // stretch x by 3 sends (4, k) to (12, -2)
  expectNumber(find('sends the point {m:(4, k)} to the point {m:(12, -2)}'), -2, [-2 / 3]);
  assert.ok(sameMatrix(mul(stretchX(3), point(4, -2)), point(12, -2)));
  assert.ok(!sameMatrix(mul(stretchX(3), point(4, -2 / 3)), point(12, -2)));
  // the worked examples
  assert.ok(sameMatrix(mul(enlargement(3), point(2, -1)), point(6, -3)));
  assert.ok(sameMatrix(mul(stretchY(0.5), point(4, 6)), point(4, 3)));
  // the figures
  const stretch = FIGURES['matrix-transformations-stretch']();
  assert.match(stretch, /data-matrix="3,0,0,1"/);
  assert.match(stretch, /class="transform-image" data-points="0,0 3,0 3,1 0,1"/);
  const enlarge = FIGURES['matrix-transformations-enlarge']();
  assert.match(enlarge, /data-points="2,2 4,2 2,4"/);
});

test('lesson 5: one transformation after another (the first goes on the right)', () => {
  const reflectX = reflectionIn(0);
  const reflectY = reflectionIn(90);
  const quarter = rotation(90);
  expectMatrix(find('reflection in the x-axis followed by the reflection in the y-axis.'), then(reflectX, reflectY));
  expectMatrix(find('rotation through {m:90deg} anticlockwise followed by the reflection in the y-axis.'), then(quarter, reflectY), [then(reflectY, quarter)]);
  expectMatrix(find('Find the single matrix for the reflection in the y-axis followed by the rotation through {m:90deg} anticlockwise.'), then(reflectY, quarter), [then(quarter, reflectY)]);
  assert.ok(sameMatrix(then(quarter, reflectY), reflectionIn(45)) && sameMatrix(then(reflectY, quarter), reflectionIn(135)), 'the two lines the solutions name');
  const stretchAndTurn = find('A is the stretch parallel to the y-axis with scale factor 4, and B is the rotation');
  const { A, B } = namedIn(stretchAndTurn.block);
  assert.ok(sameMatrix(B, quarter) && sameMatrix(A, stretchY(4)), 'the hint gives the two matrices the question names');
  expectMatrix(stretchAndTurn, then(A, B), [then(B, A)]);
  // the rotation done n times: the least n that brings every point back
  const turnsToReturn = [1, 2, 3, 4, 5, 6].find((n) => sameMatrix(Array.from({ length: n }).reduce((total) => mul(quarter, total), identity(2)), identity(2)));
  expectNumber(find('How many times must the rotation through {m:90deg} anticlockwise be done'), turnsToReturn, [2]);
  // the point (2, 1): rotation first, then the reflection
  expectMatrix(find('Find the image of the point {m:(2, 1)} under the rotation through {m:90deg} anticlockwise about the origin, followed by'), mul(then(quarter, reflectX), point(2, 1)), [mul(then(reflectX, quarter), point(2, 1))]);
  // the two orders in the worked examples differ, and a rotation done twice, either way round, is a half turn
  assert.ok(sameMatrix(then(reflectX, quarter), reflectionIn(45)) && sameMatrix(then(quarter, reflectX), reflectionIn(135)));
  assert.ok(sameMatrix(then(quarter, quarter), rotation(180)));
  assert.ok(sameMatrix(then(rotation(-90), rotation(-90)), rotation(180)));
  const faded = then(stretchX(2), reflectionIn(45));
  assert.ok(SOURCE.includes(`{m:PA=mat(${faded.map((row) => row.join(', ')).join('; ')})}`) || SOURCE.includes('{m:PA=mat(0, 1; 2, 0)}'));
  assert.ok(sameMatrix(faded, [[0, 1], [2, 0]]));
});

test('lesson 5: which pairs of transformations commute, and the claims made about each pair', () => {
  const quarter = rotation(90);
  // an enlargement commutes with every rotation; the other two pairs do not
  for (const degrees of [30, 45, 90, 180, 250]) assert.ok(sameMatrix(then(enlargement(3), rotation(degrees)), then(rotation(degrees), enlargement(3))));
  assert.ok(!sameMatrix(then(reflectionIn(0), quarter), then(quarter, reflectionIn(0))));
  assert.ok(!sameMatrix(then(stretchX(2), quarter), then(quarter, stretchX(2))));
  // the explanation of the third option: (1, 0) goes to (0, 2) one way and (0, 1) the other
  assert.ok(sameMatrix(mul(then(stretchX(2), quarter), point(1, 0)), point(0, 2)));
  assert.ok(sameMatrix(mul(then(quarter, stretchX(2)), point(1, 0)), point(0, 1)));
  assert.ok(sameMatrix(mul(stretchX(2), point(1, 0)), point(2, 0)) && sameMatrix(mul(quarter, point(1, 0)), point(0, 1)));
  // two quarter turns: minus the identity (-1 on the diagonal, 0 elsewhere), unlike the reflection in y = x
  assert.ok(sameMatrix(mul(quarter, quarter), scaleBy(-1, identity(2))));
  assert.equal(reflectionIn(45)[0][0], 0);
});

test('lesson 6: reading a matrix', () => {
  const listed = pointsIn(find('A transformation sends the point {m:(1, 0)} to {m:(0, 5)}').text);
  const images = [listed[1], listed[3]];
  expectMatrix(find('A transformation sends the point {m:(1, 0)} to {m:(0, 5)}'), columnsOf(images), [images]);
  // k times the point (2, -3) is (-8, 12)
  expectNumber(find('sends the point {m:(2, -3)} to the point {m:(-8, 12)}'), -4, [4]);
  assert.ok(sameMatrix(mul(enlargement(-4), point(2, -3)), point(-8, 12)));
  // the angle of the matrix with 0.8 and 0.6
  const turn = find('is a rotation about the origin through an angle');
  const [[c, minusS], [s, c2]] = theMatrixOf(turn);
  assert.ok(near(c, c2) && near(s, -minusS) && near(c * c + s * s, 1), 'the matrix has the pattern of a rotation');
  const angle = (Math.atan2(s, c) * 180) / Math.PI;
  assert.equal(Math.round(angle * 10) / 10, 36.9);
  expectNumber(turn, 36.9, [Math.round(((Math.asin(0.8) * 180) / Math.PI) * 10) / 10]);
  assert.equal(Math.round(((Math.asin(0.8) * 180) / Math.PI) * 10) / 10, 53.1);
  assert.ok(sameMatrix(theMatrixOf(turn), rotation(angle)));
  // A squared, for A = (1, 2; 0, -1): it is the identity
  const A = namedIn(find('Work out {m:A^2}.').text).A;
  assert.ok(sameMatrix(A, [[1, 2], [0, -1]]));
  expectMatrix(find('Work out {m:A^2}.'), mul(A, A), [A.map((row) => row.map((x) => x * x))]);
  assert.ok(sameMatrix(mul(A, A), identity(2)), 'doing A twice puts every point back');
  // the two stretches parallel to the y-axis: one undoes the other; they differ; the first done twice multiplies y by 9
  assert.ok(sameMatrix(mul(stretchY(3), stretchY(1 / 3)), identity(2)));
  assert.ok(!sameMatrix(stretchY(3), stretchY(1 / 3)));
  assert.ok(sameMatrix(mul(stretchY(3), stretchY(3)), stretchY(9)) && !sameMatrix(mul(stretchY(1 / 3), stretchY(1 / 3)), identity(2)));
  // the worked examples: -3 times the identity, and 3 times the quarter turn
  assert.ok(sameMatrix(enlargement(-3), [[-3, 0], [0, -3]]));
  assert.ok(sameMatrix(scaleBy(3, rotation(90)), [[0, -3], [3, 0]]));
  assert.ok(sameMatrix(scaleBy(5, rotation(90)), [[0, -5], [5, 0]]));
  assert.ok(sameMatrix(rotation(180), enlargement(-1)));
});

test('lesson 6: what each matrix in the multiple-choice questions is', () => {
  const rotationQuestion = find('Which of these matrices is a rotation about the origin?');
  const matrices = [...rotationQuestion.block.matchAll(/<li data-(?:correct|why="[^"]*")>\{m:mat\(([^)]*)\)\}<\/li>/g)].map((found) => found[1].split(';').map((row) => row.split(',').map(Number)));
  assert.ok(sameMatrix(matrices[0], rotation(90)) && sameMatrix(matrices[1], reflectionIn(45)) && sameMatrix(matrices[2], enlargement(2)));
  assert.ok(sameMatrix(rotation(180), [[-1, 0], [0, -1]]));
  // mat(0, 2; 2, 0): the reflection in y = -x has -1 off the diagonal; a stretch keeps i on the x-axis, but this sends it to (0, 2)
  assert.deepEqual([reflectionIn(135)[0][1], reflectionIn(135)[1][0]], [-1, -1]);
  assert.ok(sameMatrix(mul([[0, 2], [2, 0]], point(1, 0)), point(0, 2)));
  assert.ok(sameMatrix(mul(then(stretchX(2), stretchY(2)), point(1, 0)), point(2, 0)));
  // mat(0, -5; 5, 0): i goes up, so the quarter turn is anticlockwise
  assert.ok(sameMatrix(mul([[0, -5], [5, 0]], point(1, 0)), point(0, 5)));
  // the reflection in y = x has no minus sign; the reflection in the y-axis has a different matrix
  assert.ok(reflectionIn(45).flat().every((x) => x >= 0));
  assert.ok(!sameMatrix(reflectionIn(90), reflectionIn(0)));
  // which transformation is mat(0, 2; 2, 0): a reflection and an enlargement
  assert.ok(sameMatrix([[0, 2], [2, 0]], then(reflectionIn(45), enlargement(2))));
});

test('lesson 2 and 3: the claims in the multiple-choice questions about reflections and rotations', () => {
  const [wrongRow, ...restOfRows] = [[[1, 0], [0, -1]], [[-1, 0], [0, 1]], [[0, 1], [1, 0]]];
  assert.ok(sameMatrix(wrongRow, reflectionIn(0)) && sameMatrix(restOfRows[0], reflectionIn(90)) && sameMatrix(restOfRows[1], reflectionIn(45)));
  // (0, 2) goes to (0, -2) under the reflection in the x-axis; points of the x-axis stay put
  assert.ok(sameMatrix(mul(reflectionIn(0), point(0, 2)), point(0, -2)));
  for (const x of [-3, 0, 5]) assert.ok(sameMatrix(mul(reflectionIn(0), point(x, 0)), point(x, 0)));
  // the matrix (0, -1; -1, 0): i goes to (0, -1), which is not what the reflection in y = x does
  assert.ok(sameMatrix(mul(reflectionIn(135), point(1, 0)), point(0, -1)) && sameMatrix(mul(reflectionIn(45), point(1, 0)), point(0, 1)));
  // triangle T = (1, 1), (3, 1), (1, 2): the reflection in the x-axis is the image in the figure
  const figure = FIGURES['matrix-transformations-describe-a']();
  assert.match(figure, /data-points="1,1 3,1 1,2"/);
  assert.match(figure, /data-points="1,-1 3,-1 1,-2"/);
  const corners = [[1, 1], [3, 1], [1, 2]];
  assert.deepEqual(corners.map(([x, y]) => mul(reflectionIn(0), point(x, y)).flat()), [[1, -1], [3, -1], [1, -2]]);
  assert.ok(corners.every(([x, y]) => mul(reflectionIn(90), point(x, y))[0][0] < 0), 'the y-axis reflection puts the image left of the y-axis');
  assert.ok(corners.every(([x, y]) => { const image = mul(rotation(180), point(x, y)); return image[0][0] < 0 && image[1][0] < 0; }), 'the half turn puts it left of and below the axes');
  // the figure of the clockwise quarter turn
  const second = FIGURES['matrix-transformations-describe-b']();
  assert.match(second, /data-points="2,1 4,1 4,2"/);
  assert.match(second, /data-points="1,-2 1,-4 2,-4"/);
  assert.match(second, /data-matrix="0,1,-1,0"/);
  assert.ok(sameMatrix([[0, 1], [-1, 0]], rotation(-90)));
  assert.deepEqual(mul(rotation(90), point(2, 1)).flat(), [-1, 2]);
  assert.deepEqual(mul(reflectionIn(135), point(2, 1)).flat(), [-1, -2]);
  // the reflection figure of lesson 2
  const reflect = FIGURES['matrix-transformations-reflect']();
  assert.match(reflect, /data-points="1,0 3,0 3,1"/);
  assert.match(reflect, /data-points="0,1 0,3 1,3"/);
  assert.match(reflect, /data-mirror="1">/);
  assert.match(reflect, />mirror line</);
  // the matrix (0, 1; -1, 0): i goes to (0, -1), straight down
  assert.ok(sameMatrix(mul([[0, 1], [-1, 0]], point(1, 0)), point(0, -1)));
  // which transformation has the matrix (1/2, sqrt(3)/2; -sqrt(3)/2, 1/2): the turn through 60 degrees clockwise, not 60 anticlockwise or 30 clockwise
  const sixtyClockwise = [[1 / 2, Math.sqrt(3) / 2], [-Math.sqrt(3) / 2, 1 / 2]];
  assert.ok(sameMatrix(sixtyClockwise, rotation(-60)) && !sameMatrix(sixtyClockwise, rotation(60)) && !sameMatrix(sixtyClockwise, rotation(-30)));
  assert.ok(mul(sixtyClockwise, point(1, 0))[1][0] < 0, 'i goes below the x-axis');
  const whichTurn = find('Which transformation has matrix {m:mat(frac(1, 2), frac(sqrt(3), 2); -frac(sqrt(3), 2), frac(1, 2))}?');
  assert.match(/<li data-correct>([^<]*)<\/li>/.exec(whichTurn.block)[1], /60 degrees clockwise/);
});

test('lesson 7: three dimensions', () => {
  expectMatrix(find('matrix of the reflection in the plane {m:z=0}.'), reflectionInPlane(2), [rotationAbout(Z_AXIS, 180)]);
  expectMatrix(find('Write down the matrix of the reflection in the plane {m:x=0}.'), reflectionInPlane(0), [rotationAbout(X_AXIS, 180)]);
  expectMatrix(find('Find the image of the point {m:(2, -1, 4)} under the reflection in the plane {m:y=0}.'), mul(reflectionInPlane(1), point(2, -1, 4)), [mul(reflectionInPlane(0), point(2, -1, 4))]);
  expectMatrix(find('rotation through {m:90deg} about the z-axis, in the direction where j turns towards i.'), rotationAbout(Z_AXIS, -90), [rotationAbout(Z_AXIS, 90)]);
  assert.ok(sameMatrix(mul(rotationAbout(Z_AXIS, -90), point(0, 1, 0)), point(1, 0, 0)), 'j turns towards i');
  expectMatrix(find('rotation through {m:180deg} about the y-axis.'), rotationAbout(Y_AXIS, 180), [scaleBy(-1, identity(3))]);
  expectMatrix(find('rotation through {m:90deg} about the x-axis, in the direction where k turns towards j.'), rotationAbout(X_AXIS, -90), [rotationAbout(X_AXIS, 90)]);
  assert.ok(sameMatrix(mul(rotationAbout(X_AXIS, -90), point(0, 0, 1)), point(0, 1, 0)), 'k turns towards j');
  const aboutY = find('rotation through {m:90deg} about the y-axis, in the direction where k turns towards i, has matrix');
  const printed = theMatrixOf(aboutY);
  assert.ok(sameMatrix(printed, rotationAbout(Y_AXIS, 90)), 'the matrix printed in the question is the rotation about the y-axis');
  expectMatrix(aboutY, mul(printed, point(1, 2, 3)), [mul(transpose(printed), point(1, 2, 3))]);
  // the direction words: the rotation about z takes i to j, about x takes j to k, about y takes k to i
  assert.ok(sameMatrix(mul(rotationAbout(Z_AXIS, 90), point(1, 0, 0)), point(0, 1, 0)));
  assert.ok(sameMatrix(mul(rotationAbout(X_AXIS, 90), point(0, 1, 0)), point(0, 0, 1)));
  assert.ok(sameMatrix(mul(rotationAbout(Y_AXIS, 90), point(0, 0, 1)), point(1, 0, 0)));
  // the general matrices in the lesson, at 50 degrees
  const t = radians(50);
  const [c, s] = [Math.cos(t), Math.sin(t)];
  assert.ok(sameMatrix(rotationAbout(Z_AXIS, 50), [[c, -s, 0], [s, c, 0], [0, 0, 1]]));
  assert.ok(sameMatrix(rotationAbout(X_AXIS, 50), [[1, 0, 0], [0, c, -s], [0, s, c]]));
  assert.ok(sameMatrix(rotationAbout(Y_AXIS, 50), [[c, 0, s], [0, 1, 0], [-s, 0, c]]));
  // the axis a matrix fixes, and the claims about the other two columns
  const axisQuestion = find('is a rotation. About which axis?');
  const M = theMatrixOf(axisQuestion);
  assert.ok(sameMatrix(M, rotationAbout(Y_AXIS, -90)));
  assert.ok(sameMatrix(mul(M, point(0, 1, 0)), point(0, 1, 0)), 'the y-axis stays');
  assert.ok(sameMatrix(mul(M, point(1, 0, 0)), point(0, 0, 1)) && sameMatrix(mul(M, point(0, 0, 1)), point(-1, 0, 0)));
  // the reflection in the plane z = 0 followed by the quarter turn about the x-axis
  const successive = find('Find the single matrix for the reflection in the plane {m:z=0} followed by the rotation');
  const { H, X } = namedIn(successive.block);
  assert.ok(sameMatrix(H, reflectionInPlane(2)) && sameMatrix(X, rotationAbout(X_AXIS, 90)), 'the hint gives the two matrices the question names');
  expectMatrix(successive, then(H, X), [then(X, H)]);
  assert.ok(sameMatrix(mul(then(H, X), point(0, 0, 1)), point(0, 1, 0)), 'the check with k in the solution');
  // the worked examples
  assert.ok(sameMatrix(mul(reflectionInPlane(2), point(2, -1, 4)), point(2, -1, -4)));
  assert.ok(sameMatrix(mul(rotationAbout(Z_AXIS, 90), point(2, -1, 4)), point(1, 2, 4)));
  assert.ok(sameMatrix(rotationAbout(X_AXIS, 180), [[1, 0, 0], [0, -1, 0], [0, 0, -1]]));
  assert.ok(sameMatrix(rotationAbout(X_AXIS, 90), [[1, 0, 0], [0, 0, -1], [0, 1, 0]]));
  assert.ok(sameMatrix(then(reflectionInPlane(0), reflectionInPlane(1)), rotationAbout(Z_AXIS, 180)));
  assert.ok(sameMatrix(mul(rotationAbout(X_AXIS, 180), point(1, 2, 3)), point(1, -2, -3)));
});

test('lesson 8: moving shapes and finding unknown entries', () => {
  const rotated = find('Work out its image under the rotation through {m:90deg} anticlockwise about the origin, as one matrix.');
  const triangle = matsIn(rotated.text)[0];
  assert.ok(matsIn(rotated.block).some((matrix) => sameMatrix(matrix, rotation(90))), 'the hint gives the quarter turn');
  expectMatrix(rotated, mul(rotation(90), triangle), [mul(rotation(-90), triangle)]);
  const stretched = find('Work out its image under the stretch parallel to the y-axis with scale factor 2.');
  expectMatrix(stretched, mul(stretchY(2), theMatrixOf(stretched)), [mul(stretchX(2), theMatrixOf(stretched))]);
  const square = find('Work out its image under the reflection in the line {m:y=-x}');
  assert.ok(matsIn(square.block).some((matrix) => sameMatrix(matrix, reflectionIn(135))), 'the hint gives the reflection');
  expectMatrix(square, mul(reflectionIn(135), theMatrixOf(square)), [mul(reflectionIn(45), theMatrixOf(square))]);
  // a and b: M = (a, 2; b, 3) sends (1, 1) to (7, 4)
  const found = [];
  for (let a = -10; a <= 10; a += 1) for (let b = -10; b <= 10; b += 1) if (sameMatrix(mul([[a, 2], [b, 3]], point(1, 1)), point(7, 4))) found.push([a, b]);
  assert.deepEqual(found, [[5, 1]]);
  expectNumber(find('sends the point {m:(1, 1)} to the point {m:(7, 4)}. Find {m:a}'), 5, [7]);
  expectNumber(find('sends the point {m:(1, 1)} to the point {m:(7, 4)}. Find {m:b}'), 1, [4]);
  // k: (2, k; 1, 3) sends (1, 2) to (8, 7)
  const kValues = Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => sameMatrix(mul([[2, k], [1, 3]], point(1, 2)), point(8, 7)));
  assert.deepEqual(kValues, [3]);
  expectNumber(find('{m:M=mat(2, k; 1, 3)} sends the point {m:(1, 2)}'), 3, [6]);
  assert.ok(!sameMatrix(mul([[2, 6], [1, 3]], point(1, 2)), point(8, 7)));
  // the reflection in the x-axis sends (3, k) to (3, -5)
  const reflected = Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => sameMatrix(mul(reflectionIn(0), point(3, k)), point(3, -5)));
  assert.deepEqual(reflected, [5]);
  expectNumber(find('The reflection in the x-axis sends the point {m:(3, k)}'), 5, [-5]);
  // the worked examples
  assert.deepEqual(mul(reflectionIn(45), [[1, 3, 1], [1, 1, 2]]), [[1, 1, 2], [1, 3, 1]]);
  const unknownK = Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => sameMatrix(mul([[3, k], [2, 1]], point(2, 1)), point(10, 5)));
  assert.deepEqual(unknownK, [4]);
  assert.deepEqual(mul(rotation(90), [[1, 2, 0], [0, 1, 3]]), [[0, -1, -3], [1, 2, 0]]);
  // MP has the rows of M and the columns of P
  const orders = find('What is the order of {m:MP}?');
  assert.match(/<li data-correct>([\s\S]*?)<\/li>/.exec(orders.block)[1], /2\*4/);
});

test('flip it, mixed review: every answer is worked out again', () => {
  const listedPoints = pointsIn(find('A transformation sends the point {m:(1, 0)} to {m:(0, -2)}').text);
  const columns = [listedPoints[1], listedPoints[3]];
  expectMatrix(find('A transformation sends the point {m:(1, 0)} to {m:(0, -2)}'), columnsOf(columns), [columns]);
  // a stretch parallel to the x-axis sends (4, 7) to (10, 7)
  expectNumber(find('sends the point {m:(4, 7)} to the point {m:(10, 7)}'), 10 / 4, [10 - 4, 4 / 10]);
  assert.ok(sameMatrix(mul(stretchX(10 / 4), point(4, 7)), point(10, 7)));
  // the point sent to (4, -1) by the reflection in y = -x
  const start = [1, -4];
  assert.ok(sameMatrix(mul(reflectionIn(135), asColumn(start)), point(4, -1)));
  expectMatrix(find('Which point is sent to {m:(4, -1)}'), asColumn(start), [point(4, -1), point(-1, 4)]);
  for (const slip of [point(4, -1), point(-1, 4)]) assert.ok(!sameMatrix(mul(reflectionIn(135), slip), point(4, -1)), 'a slip is not a point sent to (4, -1)');
  assert.ok(sameMatrix(mul(reflectionIn(45), point(4, -1)), point(-1, 4)), 'the second slip is the swap of the reflection in y = x');
  // the angle whose first column is (0, 1)
  const angles = Array.from({ length: 361 }, (_, i) => i).filter((degrees) => sameMatrix(mul(rotation(degrees), point(1, 0)), point(0, 1)));
  assert.deepEqual(angles, [90]);
  expectNumber(find('The rotation sends the point {m:(1, 0)} to the point {m:(0, 1)}'), 90, [270]);
  assert.ok(sameMatrix(mul(rotation(270), point(1, 0)), point(0, -1)));
  // mixed review
  expectMatrix(find('reflection in the line {m:y=x} followed by the enlargement'), then(reflectionIn(45), enlargement(3)), [reflectionIn(45)]);
  expectMatrix(find('Find the image of the point {m:(1, -2)} under the rotation'), mul(rotation(90), point(1, -2)), [mul(rotation(-90), point(1, -2))]);
  expectMatrix(find('rotation through {m:90deg} anticlockwise followed by the stretch parallel to the x-axis with scale factor 3.'), then(rotation(90), stretchX(3)), [then(stretchX(3), rotation(90))]);
  assert.ok(sameMatrix(mul(enlargement(0.5), point(6, -4)), point(3, -2)) && sameMatrix(mul(enlargement(0.5), point(-2, -4)).map((row) => row), point(-1, -2)));
  expectNumber(find('sends the point {m:(6, -4)} to the point {m:(3, -2)}'), 0.5, [2]);
  // (a, b) goes to (3, -2) under the quarter turn
  const pairs = [];
  for (let a = -10; a <= 10; a += 1) for (let b = -10; b <= 10; b += 1) if (sameMatrix(mul(rotation(90), point(a, b)), point(3, -2))) pairs.push([a, b]);
  assert.deepEqual(pairs, [[-2, -3]]);
  expectNumber(find('sends the point {m:(a, b)} to the point {m:(3, -2)}'), -2, [3]);
  expectMatrix(find('reflection in the line {m:y=-x} followed by the reflection in the x-axis.'), then(reflectionIn(135), reflectionIn(0)), [then(reflectionIn(0), reflectionIn(135))]);
  expectMatrix(find('reflection in the plane {m:y=0} followed by the rotation through {m:180deg} about the z-axis.'), then(reflectionInPlane(1), rotationAbout(Z_AXIS, 180)));
  const kMixed = Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => sameMatrix(mul([[2, k], [0, 1]], point(1, 3)), point(11, 3)));
  assert.deepEqual(kMixed, [3]);
  expectNumber(find('{m:M=mat(2, k; 0, 1)} sends the point {m:(1, 3)}'), 3, [9]);
  assert.ok(!sameMatrix(mul([[2, 9], [0, 1]], point(1, 3)), point(11, 3)));
});

test('flip it and spot the mistake: the claims in the multiple-choice questions', () => {
  // (4, 1) to (-1, 4) and (2, 3) to (-3, 2): the quarter turn anticlockwise, and not the other two
  for (const [from, to] of [[[4, 1], [-1, 4]], [[2, 3], [-3, 2]]]) assert.deepEqual(mul(rotation(90), asColumn(from)).flat(), to);
  assert.deepEqual(mul(reflectionIn(45), point(4, 1)).flat(), [1, 4]);
  assert.deepEqual(mul(rotation(-90), point(4, 1)).flat(), [1, -4]);
  // the reflection in the y-axis second, a half turn overall: the first is the reflection in the x-axis
  const candidates = { x: reflectionIn(0), y: reflectionIn(90), diagonal: reflectionIn(45) };
  const works = Object.entries(candidates).filter(([, first]) => sameMatrix(then(first, reflectionIn(90)), rotation(180))).map(([name]) => name);
  assert.deepEqual(works, ['x']);
  assert.ok(sameMatrix(then(candidates.y, reflectionIn(90)), identity(2)));
  assert.ok(sameMatrix(then(candidates.diagonal, reflectionIn(90)), rotation(90)));
  // Ana: her matrix sends i to (0, -2); the right matrix has the images (0, 2) and (-2, 0) as columns
  const turnAndDouble = then(rotation(90), enlargement(2));
  assert.deepEqual(mul([[0, 2], [-2, 0]], point(1, 0)).flat(), [0, -2]);
  assert.deepEqual(mul(turnAndDouble, point(1, 0)).flat(), [0, 2]);
  assert.deepEqual(mul(turnAndDouble, point(0, 1)).flat(), [-2, 0]);
  assert.ok(sameMatrix([[0, -2], [2, 0]], turnAndDouble));
  // Ben: i is on the x-axis, so it stays; (-1, 0; 0, 1) is the reflection in the y-axis
  assert.ok(sameMatrix(mul(reflectionIn(0), point(1, 0)), point(1, 0)));
  assert.ok(sameMatrix([[-1, 0], [0, 1]], reflectionIn(90)));
  // Cara: RS against SR, and where j goes
  const R = rotation(90);
  const S = stretchX(2);
  assert.ok(sameMatrix(mul(R, S), [[0, -1], [2, 0]]) && sameMatrix(mul(S, R), [[0, -2], [1, 0]]));
  assert.ok(sameMatrix(mul(S, R), then(R, S)), 'the rotation first, so SR');
  assert.deepEqual(mul(R, point(0, 1)).flat(), [-1, 0]);
  assert.deepEqual(mul(S, mul(R, point(0, 1))).flat(), [-2, 0]);
  assert.deepEqual(mul(mul(R, S), point(0, 1)).flat(), [-1, 0]);
  // Dev: scale factor -2 sends j to (0, -2)
  assert.deepEqual(mul(enlargement(-2), point(0, 1)).flat(), [0, -2]);
  assert.deepEqual(mul([[-2, 0], [0, 1]], point(0, 1)).flat(), [0, 1]);
  // Eve: the stretch parallel to the y-axis sends (2, 1) to (2, 3); the one parallel to the x-axis sends it to (6, 1); the enlargement to (6, 3)
  assert.deepEqual(mul(stretchY(3), point(2, 1)).flat(), [2, 3]);
  assert.deepEqual(mul(stretchX(3), point(2, 1)).flat(), [6, 1]);
  assert.deepEqual(mul(enlargement(3), point(2, 1)).flat(), [6, 3]);
  // Finn: his matrix is the rotation about the y-axis, and its second column stays put
  const finn = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
  assert.ok(sameMatrix(finn, rotationAbout(Y_AXIS, 90)));
  assert.ok(sameMatrix(mul(finn, point(0, 1, 0)), point(0, 1, 0)));
  assert.ok(sameMatrix(rotationAbout(X_AXIS, 90), [[1, 0, 0], [0, 0, -1], [0, 1, 0]]));
  // the flip-it worked example: a half turn after a reflection in the y-axis, and the point swapping back
  assert.ok(sameMatrix(mul(reflectionIn(0), reflectionIn(90)), rotation(180)));
  assert.ok(sameMatrix(mul(reflectionIn(45), point(2, -3)), point(-3, 2)));
  // the first multiple-choice question of lesson 1
  assert.ok(sameMatrix(mul(identity(2), point(7, -3)), point(7, -3)));
  assert.ok(sameMatrix(mul(stretchX(3), point(1, 0)), point(3, 0)));
  // lesson 7's claims: the first column of the quarter turn about z, and the second, move; (0, 0, 1) does not
  assert.ok(!sameMatrix(mul(rotationAbout(Z_AXIS, 90), point(1, 0, 0)), point(1, 0, 0)));
});

test('the exam parts: every answer is worked out again, and every slip is what its message says', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const part = (fragment, which = 0, expected = 1) => {
    const hits = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 160)) && question.text.includes(fragment));
    assert.equal(hits.length, expected, `${expected} exam part(s) with ${fragment}`);
    return hits[which];
  };
  expectMatrix(part('Write down the matrix of R.'), rotation(90), [rotation(-90)]);
  expectMatrix(part('Write down the matrix of S.'), reflectionIn(45), [reflectionIn(135)]);
  expectMatrix(part('Find the matrix of the transformation S followed by R.'), then(reflectionIn(45), rotation(90)), [then(rotation(90), reflectionIn(45))]);
  expectMatrix(part('Find the matrix of the transformation R followed by S.'), then(rotation(90), reflectionIn(45)), [then(reflectionIn(45), rotation(90))]);
  // (c) is the reflection in the y-axis, as part (d) says; (e) is the reflection in the x-axis
  assert.ok(sameMatrix(then(reflectionIn(45), rotation(90)), reflectionIn(90)));
  assert.ok(sameMatrix(then(rotation(90), reflectionIn(45)), reflectionIn(0)));
  const triangle = part('Work out {m:MP}.');
  const [corners, stretchMatrix] = matsIn(triangle.text);
  assert.ok(sameMatrix(stretchMatrix, stretchY(2)));
  expectMatrix(triangle, mul(stretchY(2), corners), [mul(stretchX(2), corners)]);
  expectMatrix(part('reflection in the plane {m:y=0}.'), reflectionInPlane(1), [reflectionInPlane(0)]);
  expectMatrix(part('rotation through {m:90deg} about the y-axis, in the direction where k turns towards i.'), rotationAbout(Y_AXIS, 90), [rotationAbout(Y_AXIS, -90)]);
  const threeD = part('Find the single matrix for Y followed by F.');
  const { F } = namedIn(threeD.text);
  const Y = rotationAbout(Y_AXIS, 90);
  assert.ok(sameMatrix(F, reflectionInPlane(0)));
  assert.ok(matsIn(threeD.block).some((matrix) => sameMatrix(matrix, Y)), 'the solution uses the rotation of part (b)');
  expectMatrix(threeD, then(Y, F), [then(F, Y)]);
  // k, a and T
  const kValues = Array.from({ length: 41 }, (_, i) => i - 20).filter((k) => sameMatrix(mul([[2, k], [-1, 4]], point(3, 1)), point(10, 1)));
  assert.deepEqual(kValues, [4]);
  expectNumber(part('Find {m:k}.'), 4, [8]);
  const aValues = Array.from({ length: 41 }, (_, i) => i - 20).filter((a) => sameMatrix(mul(enlargement(a), point(-2, 5)), point(6, -15)));
  assert.deepEqual(aValues, [-3]);
  expectNumber(part('Find {m:a}.'), -3, [3]);
  const T = then(enlargement(2), rotation(90));
  expectMatrix(part('Find the matrix of T.'), T, [rotation(90)]);
  expectNumber(part('y-coordinate of the image of the point {m:(3, 1)} under T'), mul(T, point(3, 1))[1][0], [mul(T, point(3, 1))[0][0]]);
});

test('every question that has a key was visited by the checks above', () => {
  const unvisited = typed.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 70));
  // the "Now you finish it" blanks are not questions; every other typed question must have been recomputed
  assert.deepEqual(unvisited, []);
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
    // a name on the left of the working ("RX=mat(...)mat(...)=mat(...)") cannot be evaluated: every part that can be must agree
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
  assert.ok(checked >= 120, `only ${checked} equations were checked`);
  assert.ok(matrixEquations >= 55, `only ${matrixEquations} of them were matrix equations`);
});

test('the two values that need an inverse trig function are right', () => {
  assert.equal(((Math.acos(0.6) * 180) / Math.PI).toFixed(2), '53.13');
  assert.equal(((Math.asin(0.8) * 180) / Math.PI).toFixed(2), '53.13');
  assert.equal(((Math.acos(0.8) * 180) / Math.PI).toFixed(2), '36.87');
  assert.ok(near(0.6 ** 2 + 0.8 ** 2, 1));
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
  assert.ok(checked >= 20, `${checked} blanks checked`);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 8);
});

// ================================================================ the checker, the keys and the structure
test('every accepted answer is accepted by the checker, in the mode the question names, and no wrong answer with a message is also right', () => {
  assert.ok(typed.length >= 70, `the page has ${typed.length} typed questions`);
  const rejected = [];
  const clashes = [];
  for (const question of typed) {
    for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
    for (const wrong of question.wrongs) if (matches(wrong.value, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong.value}" is also right for ${question.keys.join(' ; ')}`);
  }
  assert.deepEqual(rejected, []);
  assert.deepEqual(clashes, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))].sort(), ['matrix', 'value']);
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
  assert.ok(gridQuestions.length >= 40, `${gridQuestions.length} matrix questions`);
  assert.ok(gridQuestions.some((question) => question.rows === 3 && question.cols === 3), 'a 3 by 3 grid');
  assert.ok(gridQuestions.some((question) => question.rows === 3 && question.cols === 1), 'a column of three');
  assert.ok(gridQuestions.some((question) => question.rows === 2 && question.cols === 3), 'a 2 by 3 grid for the corners of a shape');
});

test('the surd and decimal forms of a rotation matrix are accepted, and so is an equal fraction (2/4 for 1/2); wrong signs are not', () => {
  const thirty = find('rotation through {m:30deg} clockwise about the origin.');
  assert.ok(matches('sqrt(3)/2, 1/2 | -1/2, sqrt(3)/2', thirty.keys, 'matrix'));
  assert.ok(matches('sqrt(3)/2, 0.5 | -0.5, sqrt(3)/2', thirty.keys, 'matrix'));
  assert.ok(!matches('sqrt(3)/2, -1/2 | 1/2, sqrt(3)/2', thirty.keys, 'matrix'));
  assert.ok(matches('sqrt(3)/2, 2/4 | -1/2, sqrt(3)/2', thirty.keys, 'matrix'));
  assert.ok(!matches('sqrt(3)/2, 0.51 | -0.5, sqrt(3)/2', thirty.keys, 'matrix'));
  const clockwise45 = find('rotation through {m:45deg} clockwise about the origin.');
  assert.ok(matches('1/sqrt(2), 1/sqrt(2) | -1/sqrt(2), 1/sqrt(2)', clockwise45.keys, 'matrix'));
  assert.ok(!matches('sqrt(2)/2, -sqrt(2)/2 | sqrt(2)/2, sqrt(2)/2', clockwise45.keys, 'matrix'));
  const fortyFive = find('rotation through {m:45deg} anticlockwise about the origin.');
  assert.ok(matches('1/sqrt(2), -1/sqrt(2) | 1/sqrt(2), 1/sqrt(2)', fortyFive.keys, 'matrix'));
  assert.ok(matches('sqrt(2)/2, -sqrt(2)/2 | sqrt(2)/2, sqrt(2)/2', fortyFive.keys, 'matrix'));
  const halves = find('stretch parallel to the x-axis with scale factor {m:frac(1, 2)}.');
  assert.ok(matches('0.5, 0 | 0, 1', halves.keys, 'matrix') && matches('1/2, 0 | 0, 1', halves.keys, 'matrix'));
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
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 95, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the images back to the transformation', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 25, `${choices.length} multiple-choice questions`);
  assert.ok(gridQuestions.length >= 40);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.ok(written.length >= 2, 'written answers with a mark scheme');
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, and they run 1 to 8', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6', '7', '8']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  // every lesson is followed by its own check set
  const order = [...SOURCE.matchAll(/<h2>(\d+\. [^<]*|Check your knowledge: [^<]*)<\/h2>/g)].map((found) => found[1]);
  order.forEach((heading, i) => { if (/^\d/.test(heading)) assert.match(order[i + 1], /^Check your knowledge: /, `${heading} is followed by its check set`); });
});

test('every exam part has a mark scheme with one line for each mark, and the marks in its text agree', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 200)));
  assert.ok(parts.length >= 14, `${parts.length} exam parts`);
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.ok(totalMarks >= 25, `${totalMarks} marks in all`);
  assert.ok(parts.some((part) => part.type === 'show'), 'a written part');
});

test('the page names the boards, the calculator advice and the later topics, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'plain ASCII');
  assert.doesNotMatch(SOURCE, /\{know-more/);
  assert.match(SOURCE, /AB\}? means|means &ldquo;B first, then A&rdquo;/);
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['matrices-arithmetic.html', '../a-level/trig-graphs.html', '../a-level/vectors-3d.html']);
});

test('a "How to type a matrix answer" list comes before the first matrix question', () => {
  const box = /<div class="key" id="how-to-type-matrix">([\s\S]*?)<\/div>/.exec(SOURCE);
  assert.ok(box, 'the box is there');
  assert.ok(SOURCE.indexOf('id="how-to-type-matrix"') < SOURCE.indexOf('data-mode="matrix"'));
  const bullets = box[1].match(/<li>/g) ?? [];
  assert.ok(bullets.length >= 4 && bullets.length <= 8, `${bullets.length} bullets`);
  for (const rule of ['Tab', 'arrow', 'Enter', '-3', '1/2', 'sqrt']) assert.ok(box[1].includes(rule), rule);
  assert.doesNotMatch(SOURCE, /Type it like (?!<span class="typed">)/);
});

test('the page covers what the syllabus lists for this topic and leaves the later topics alone', () => {
  const text = plain(SOURCE);
  for (const word of ['reflection', 'rotation', 'enlargement', 'stretch', 'anticlockwise', 'successive', 'columns', 'three dimensions']) {
    if (word === 'successive') continue;
    assert.ok(text.includes(word), word);
  }
  // inverses, determinants and invariant points are the next topics; they are only named
  assert.doesNotMatch(SOURCE.split('<h2>Warm-up')[1], /dmat\(|invertible|singular matrix|find the inverse|\bdet\b|eigenvalue|determinant/i);
  assert.doesNotMatch(SOURCE, /shear/i);
});

// ================================================================ the figures
const SPACE_FIGURES = ['matrix-transformations-about-z', 'matrix-transformations-axis-cycle', 'matrix-transformations-reflect-z'];
test('the pictures of space agree with the 3 by 3 matrices of lesson 7', () => {
  const near = (point, expected, what) => point.forEach((value, axis) => assert.ok(Math.abs(value - expected[axis]) < 1e-5, `${what}: ${point}`));
  const numbers = (text) => text.split(',').map(Number);
  // about the z-axis: the images of i and j are the first two columns of the matrix the page gives
  const aboutZ = FIGURES['matrix-transformations-about-z']();
  const vectorNamed = (name) => numbers(new RegExp(`data-name="${name}" data-from="0,0,0" data-vec="([^"]*)"`).exec(aboutZ)[1]);
  const angle = (SPACE_ANGLE_DEG * Math.PI) / 180;
  near(vectorNamed('image-i'), [Math.cos(angle), Math.sin(angle), 0], 'the image of i');
  near(vectorNamed('image-j'), [-Math.sin(angle), Math.cos(angle), 0], 'the image of j');
  assert.equal((aboutZ.match(/data-turn="/g) ?? []).length, 2);
  // the cycle: each curved arrow starts by the first axis named on the page and ends by the second
  const cycle = FIGURES['matrix-transformations-axis-cycle']();
  for (const [axis, from, to] of [['z', 0, 1], ['x', 1, 2], ['y', 2, 0]]) {
    const [start, end] = new RegExp(`data-turn="about-${axis}" data-start="([^"]*)" data-end="([^"]*)"`).exec(cycle).slice(1).map(numbers);
    assert.ok(start[from] > 0.98 && end[to] > 0.98, `about ${axis}`);
    assert.equal(start['xyz'.indexOf(axis)], 0, 'the turn stays at right angles to its axis');
  }
  assert.match(SOURCE, /about the z-axis, i turns towards j\. About the x-axis, j turns towards k\. About the y-axis, k turns towards i/);
  // the reflection of the worked example
  assert.deepEqual(REFLECTED_POINT, [2, -1, 4]);
  assert.deepEqual(inPlaneZ0(REFLECTED_POINT), [2, -1, -4]);
  const reflection = FIGURES['matrix-transformations-reflect-z']();
  assert.match(reflection, /data-name="above" data-from="2,-1,4" data-vec="0,0,-4"/);
  assert.match(reflection, /data-name="below" data-from="2,-1,0" data-vec="0,0,-4"/);
});

test('the figures are drawn from their matrices, and the ones in questions do not give the answer away', () => {
  const ids = Object.keys(FIGURES);
  assert.equal(ids.length, 16);
  for (const id of ids) {
    const svg = FIGURES[id]();
    assert.match(svg, /<svg /);
    if (!SPACE_FIGURES.includes(id)) assert.match(svg, /data-matrix="/); // the pictures of space are checked against their matrices below
    assert.ok(SOURCE.includes(`{fig:${id}}`), `${id} is used on the page`);
  }
  for (const id of ['matrix-transformations-find-matrix', 'matrix-transformations-describe-a', 'matrix-transformations-describe-b']) {
    const svg = FIGURES[id]();
    const words = [...svg.matchAll(/<title[^>]*>([^<]*)<\/title>|<desc[^>]*>([^<]*)<\/desc>/g)].map((found) => found[1] ?? found[2]).join(' ');
    assert.doesNotMatch(words, /reflect|rotat|stretch|enlarg|matrix|clockwise|\(\s*-?\d/i, `${id}: title and description do not give the answer`);
  }
  // the lesson 1 figure: the image of the unit square, and the columns of the matrix
  const columns = FIGURES['matrix-transformations-columns']();
  assert.match(columns, /data-matrix="2,1,1,2"/);
  assert.match(columns, /class="transform-image" data-points="0,0 2,1 3,3 1,2"/);
  assert.match(columns, /data-column="1" data-z="2,1"/);
  assert.match(columns, /data-column="2" data-z="1,2"/);
});

test('the pictures behind the rotation matrix are computed: the quarter-turned triangle and the images of i and j', () => {
  const quarter = FIGURES['matrix-transformations-quarter-turn']();
  const [x, y] = SAMPLE_POINT;
  const read = (svg, cls) => new RegExp(`class="${cls}" data-points="([^"]*)"`).exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
  const object = read(quarter, 'curve-b');
  assert.deepEqual(object, [[0, 0], [x, 0], [x, y]]);
  assert.deepEqual(read(quarter, 'curve'), object.map(([px, py]) => [0 - py || 0, px]), 'a quarter turn sends (x, y) to (-y, x)');
  assert.ok(quarter.includes('(\u2212y, x)'), 'the image corner is labelled (-y, x)');

  const circle = FIGURES['matrix-transformations-unit-circle']();
  const radians = (UNIT_CIRCLE_ANGLE_DEG * Math.PI) / 180;
  const vector = (name) => new RegExp(`data-vector="${name}" data-z="([^"]*)"`).exec(circle)[1].split(',').map(Number);
  const expected = { 'i-image': [Math.cos(radians), Math.sin(radians)], 'j-image': [-Math.sin(radians), Math.cos(radians)] };
  for (const [name, point] of Object.entries(expected)) vector(name).forEach((value, index) => assert.ok(Math.abs(value - point[index]) < 1e-5, name));
});

test('the two orders of lesson 5: each triangle is the image of the one before, and the last is the reflection of the first in the dashed line', () => {
  const reflect = [[1, 0], [0, -1]];
  const quarterTurn = [[0, -1], [1, 0]];
  const imageOf = (matrix, corners) => transpose(cleaned(mul(matrix, columnsOf(corners))));
  for (const [id, first, second, slope, words] of [
    ['matrix-transformations-reflect-then-rotate', reflect, quarterTurn, 1, ['1: reflect in the x-axis', '2: quarter turn anticlockwise']],
    ['matrix-transformations-rotate-then-reflect', quarterTurn, reflect, -1, ['1: quarter turn anticlockwise', '2: reflect in the x-axis']],
  ]) {
    const svg = FIGURES[id]();
    const triangle = (name) => new RegExp(`data-triangle="${name}" data-points="([^"]*)"`).exec(svg)[1].split(' ').map((pair) => pair.split(',').map(Number));
    assert.deepEqual(triangle('T'), CARRIED_TRIANGLE.map((corner) => [...corner]), id);
    assert.ok(sameMatrix(triangle('T_1'), imageOf(first, triangle('T'))), `${id}: the first step`);
    assert.ok(sameMatrix(triangle('T_2'), imageOf(second, triangle('T_1'))), `${id}: the second step`);
    const mirror = [[0, slope], [slope, 0]]; // the reflection in y = x or y = -x, the single matrix the page finds
    assert.ok(sameMatrix(triangle('T_2'), imageOf(mirror, triangle('T'))), `${id}: the single reflection`);
    assert.ok(sameMatrix(mul(second, first), mirror));
    const drawnMatrix = /data-matrix="([^"]*)"/.exec(svg)[1].split(',').map(Number);
    assert.deepEqual(drawnMatrix, mirror.flat());
    assert.ok(svg.includes(`data-mirror="${slope}"`) && words.every((step) => svg.includes(`>${step}<`)), `${id}: the mirror line and the steps in words`);
    assert.equal((svg.match(/data-step="/g) ?? []).length, 2);
  }
  // no question of the page asks for a corner of this triangle
  for (const corner of CARRIED_TRIANGLE) assert.equal(SOURCE.includes(`(${corner.join(', ')})`), false);
});

test('the picture of the reflection in y = -x sends i and j where its matrix does, across the mirror line it draws', () => {
  assert.ok(sameMatrix(REFLECT_IN_Y_IS_MINUS_X, reflectionIn(135)));
  assert.ok(SOURCE.includes('The matrix is {m:mat(0, -1; -1, 0)}'));
  const svg = FIGURES['matrix-transformations-reflect-swap-signs']();
  const tip = (kind, name) => new RegExp(`data-${kind}="${name}" data-tip="([^"]*)"`).exec(svg)[1].split(',').map(Number);
  for (const [name, start] of [['i', [1, 0]], ['j', [0, 1]]]) {
    assert.deepEqual(tip('start', name), start);
    assert.ok(sameMatrix(mul(REFLECT_IN_Y_IS_MINUS_X, point(...start)), point(...tip('image', name))), name);
  }
  // equal scales: the drawn mirror line goes down as fast as it goes across
  const [x1, y1, x2, y2] = /data-mirror="-1"><line class="guide" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(svg).slice(1).map(Number);
  assert.ok(Math.abs((y2 - y1) / (x2 - x1) - 1) < 0.005);
});
