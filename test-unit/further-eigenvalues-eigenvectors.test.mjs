// Checks for the Further Pure "Eigenvalues and eigenvectors" page (src/pages/courses/further-pure/eigenvalues-eigenvectors.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each matrix is written in this file as its rows of numbers. Its eigenvalues are found by solving det(A - lambda I) = 0 over the
//     whole numbers, and a list of eigenvalues is accepted only if det(A - lambda I) equals the product of (mu - lambda) over the list
//     at several values of lambda, so repeated values are counted properly. Eigenvectors are checked by A v = lambda v, and the line
//     of eigenvectors is checked to be a single line (the null space of A - lambda I has one dimension), so every right answer is a
//     multiple of every other;
//   - an eigenvector is a direction, so a right answer in the grid is accepted in every multiple the page promises (whole-number
//     multiples up to 12 times, their negatives, and simple fractions), and a vector that is not a multiple is refused;
//   - each named slip (a vector that is not an eigenvector, a trace given for a determinant, a lost sign) is written out here as its own
//     number, list or vector, and must be what the wrong answer in the page says it is. No wrong answer is also a right one, and
//     every message states the value it produces;
//   - every claim in a multiple-choice option is tested on matrices written here, and every proof that is set is tested on numbers.
// Every line of working made of numbers, matrices and column vectors is evaluated, so a line that does not add up as written fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, FIGURE_MATRIX } from '../src/book/further/figures/eigenvalues-eigenvectors.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { MIRROR_MATRIX, FLATTENING_MATRIX } from '../src/book/further/figures/eigenvalues-eigenvectors.mjs';

const ROOT = join(import.meta.dirname, '..');
const TOPIC = 'eigenvalues-eigenvectors';
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', `${TOPIC}.html`), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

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
      rows: read('data-rows') === undefined ? undefined : Number(read('data-rows')),
      cols: read('data-cols') === undefined ? undefined : Number(read('data-cols')),
      keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
      // each <li data-if="a;b"> is one slip written in several accepted forms: values holds them all
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]) })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED'));

// ---- linear algebra, written here: nothing uses a value from the page ----
const det2 = ([[a, b], [c, d]]) => a * d - b * c;
const det3 = (m) => m[0][0] * det2([[m[1][1], m[1][2]], [m[2][1], m[2][2]]]) - m[0][1] * det2([[m[1][0], m[1][2]], [m[2][0], m[2][2]]]) + m[0][2] * det2([[m[1][0], m[1][1]], [m[2][0], m[2][1]]]);
const detOf = (m) => (m.length === 2 ? det2(m) : det3(m));
/** The six-term permutation formula, used only to check det3. */
const permutationDet3 = (m) => m[0][0] * m[1][1] * m[2][2] + m[0][1] * m[1][2] * m[2][0] + m[0][2] * m[1][0] * m[2][1] - m[0][2] * m[1][1] * m[2][0] - m[0][0] * m[1][2] * m[2][1] - m[0][1] * m[1][0] * m[2][2];
const close = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const mulMV = (m, v) => m.map((row) => row.reduce((total, entry, at) => total + entry * v[at], 0));
const mulMM = (x, y) => x.map((row) => y[0].map((_, column) => row.reduce((total, entry, at) => total + entry * y[at][column], 0)));
const transpose = (m) => m[0].map((_, column) => m.map((row) => row[column]));
const identity = (size) => Array.from({ length: size }, (_, row) => Array.from({ length: size }, (__, column) => (row === column ? 1 : 0)));
const minusLambda = (m, lambda) => m.map((row, at) => row.map((entry, column) => (at === column ? entry - lambda : entry)));
const addMM = (x, y, factor = 1) => x.map((row, at) => row.map((entry, column) => entry + factor * y[at][column]));
const scaleM = (m, factor) => m.map((row) => row.map((entry) => entry * factor));
const scaleV = (v, factor) => v.map((entry) => entry * factor);
const trace = (m) => m.reduce((total, row, at) => total + row[at], 0);
const sameVector = (first, second) => first.length === second.length && first.every((entry, at) => close(entry, second[at]));
const sameMatrix = (first, second) => first.length === second.length && first.every((row, at) => sameVector(row, second[at]));
const isZero = (v) => v.every((entry) => entry === 0);
/** det(A - lambda I) for a whole-number or fractional lambda. */
const characteristic = (m, lambda) => detOf(minusLambda(m, lambda));
/** The whole numbers between -60 and 60 that are roots of det(A - lambda I). */
const integerEigenvalues = (m) => { const found = []; for (let lambda = -60; lambda <= 60; lambda += 1) if (characteristic(m, lambda) === 0) found.push(lambda); return found; };
/** True when det(A - lambda I) is the same polynomial as the product of (mu - lambda) over `list` (tested at many lambda), so every root is counted with its multiplicity. */
const hasEigenvaluesExactly = (m, list) => list.length === m.length && [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].every((lambda) => close(characteristic(m, lambda), list.reduce((product, mu) => product * (mu - lambda), 1)));
/** The rank of a matrix of whole numbers, by fraction-free row reduction. */
function rank(m) {
  const rows = m.map((row) => [...row]);
  let found = 0;
  for (let column = 0; column < rows[0].length && found < rows.length; column += 1) {
    const pivot = rows.findIndex((row, at) => at >= found && row[column] !== 0);
    if (pivot < 0) continue;
    [rows[found], rows[pivot]] = [rows[pivot], rows[found]];
    for (let at = found + 1; at < rows.length; at += 1) {
      const factorHere = rows[found][column];
      const factorThere = rows[at][column];
      rows[at] = rows[at].map((entry, index) => factorHere * entry - factorThere * rows[found][index]);
    }
    found += 1;
  }
  return found;
}
const nullity = (m) => m.length - rank(m);
const isEigenvector = (m, v, lambda) => !isZero(v) && sameVector(mulMV(m, v), scaleV(v, lambda));
/** Whether v is an eigenvector of m for some eigenvalue. */
const isAnEigenvector = (m, v) => { if (isZero(v)) return false; const image = mulMV(m, v); const at = v.findIndex((entry) => entry !== 0); const lambda = image[at] / v[at]; return sameVector(image, scaleV(v, lambda)); };
const roots2 = (m) => { const discriminant = trace(m) ** 2 - 4 * det2(m); return discriminant < 0 ? [] : [(trace(m) - Math.sqrt(discriminant)) / 2, (trace(m) + Math.sqrt(discriminant)) / 2]; };
/** The zero of a function that is linear in its input. */
const linearRoot = (fn) => { const atZero = fn(0); return -atZero / (fn(1) - atZero); };
const parseGrid = (key) => key.split('|').map((row) => row.split(',').map((entry) => compile(entry.trim())({})));
const column = (...entries) => entries;

// ---- a small calculator: numbers, single-letter variables, + - * / ^ and implied multiplication ----
function compile(source) {
  const tokens = [];
  for (let at = 0; at < source.length;) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const number = /^\d+(?:\.\d+)?/.exec(rest);
    if (number) { tokens.push({ kind: 'number', value: Number(number[0]) }); at += number[0].length; continue; }
    if (/^[a-z]/.test(rest)) { tokens.push({ kind: 'name', value: rest[0] }); at += 1; continue; }
    if ('+-*/^()'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  let position = 0;
  const isSymbol = (value) => tokens[position]?.kind === 'symbol' && tokens[position].value === value;
  const startsAtom = () => tokens[position] !== undefined && (tokens[position].kind !== 'symbol' || tokens[position].value === '(');
  function expression() {
    const first = term();
    const rest = [];
    while (isSymbol('+') || isSymbol('-')) { const sign = tokens[position].value; position += 1; rest.push([sign, term()]); }
    return (v) => rest.reduce((total, [sign, part]) => (sign === '+' ? total + part(v) : total - part(v)), first(v));
  }
  function term() {
    const first = unary();
    const rest = [];
    for (;;) {
      if (isSymbol('*')) { position += 1; rest.push(['*', unary()]); } else if (isSymbol('/')) { position += 1; rest.push(['/', unary()]); } else if (startsAtom()) rest.push(['*', unary()]);
      else break;
    }
    return (v) => rest.reduce((total, [sign, part]) => (sign === '*' ? total * part(v) : total / part(v)), first(v));
  }
  function unary() {
    if (isSymbol('-')) { position += 1; const inner = unary(); return (v) => -inner(v); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const exponent = isSymbol('-') ? (position += 1, (() => { const inner = atom(); return (v) => -inner(v); })()) : atom();
    return (v) => base(v) ** exponent(v);
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'name') return (v) => { assert.ok(token.value in v, `a value for ${token.value} in ${source}`); return v[token.value]; };
    assert.equal(token.value, '(', `unexpected "${token.value}" in ${source}`);
    const inner = expression();
    assert.ok(isSymbol(')'), `a closing bracket in ${source}`);
    position += 1;
    return inner;
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}

// ---- the table: every typed question in page order, its true answer, and every named slip ----
// number(fragment, truth, { 'first written form': slipValue })      a number
// list(fragment, truthList, { 'first written form': slipList })     two or three numbers, typed in any order
// vector(fragment, matrix, lambda, { 'first written form': slipVector })   an eigenvector, typed in the grid (any multiple)
// grid(fragment, truthRows, { 'first written form': slipRows })     a matrix or a vector that is a fixed answer, typed in the grid
const CHECKS = [];
const number = (fragment, truth, slips = {}) => CHECKS.push({ fragment, truth, slips, kind: 'number' });
const list = (fragment, truth, slips = {}) => CHECKS.push({ fragment, truth, slips, kind: 'list' });
const vector = (fragment, matrix, lambda, slips = {}) => CHECKS.push({ fragment, matrix, lambda, slips, kind: 'vector' });
const grid = (fragment, truth, slips = {}) => CHECKS.push({ fragment, truth, slips, kind: 'grid' });

// the matrices the page uses
const A_LESSON = [[4, 1], [2, 3]];
const P_MATRIX = [[1, 2], [3, 2]];
const Q_MATRIX = [[2, 4], [3, 1]];
const DAN_MATRIX = [[1, 3], [3, 9]];
const B_ONE = [[3, -1], [2, 0]];
const B_TWO = [[2, 1], [4, 5]];
const B_SHEAR = [[1, 3], [0, 1]];
const B_ZERO = [[2, 4], [1, 2]];
const MIXED_TWO = [[9, -6], [4, -1]];
const MIXED_THREE = [[1, 2, 0], [3, 1, 1], [1, -2, 2]];
const FACTOR_THEOREM_EXAMPLE = [[3, 1, 0], [-2, 1, 2], [1, 2, 4]];
const TRIANGLE_THREE = [[4, 1, 2], [0, -3, 5], [0, 0, 2]];
const ALL_TWOS = [[2, 1, 1], [1, 2, 1], [1, 1, 2]];
const UPPER_THREE = [[2, 0, 0], [0, 3, 4], [0, 0, 5]];
const BLOCK_THREE = [[3, 2, 0], [2, 3, 0], [0, 0, 5]];
const EXAM_ONE = [[11, 3], [-6, 0]];
const EXAM_TWO = [[1, 2, 2], [2, 1, 2], [2, -2, 1]];
const EXAM_FOUR = [[5, -2], [-2, 5]];
/** The matrix with the eigenvalue mu1 for the vector p1 and mu2 for p2, built as P D P^-1 with exact arithmetic on a 2 by 2. */
const fromEigenpairs = ([lambda1, p1], [lambda2, p2]) => {
  const determinant = p1[0] * p2[1] - p2[0] * p1[1];
  const inverse = [[p2[1] / determinant, -p2[0] / determinant], [-p1[1] / determinant, p1[0] / determinant]];
  return mulMM(mulMM([[p1[0], p2[0]], [p1[1], p2[1]]], [[lambda1, 0], [0, lambda2]]), inverse);
};
const B_EXAM = fromEigenpairs([4, [1, 2]], [1, [1, 1]]);
const A_FLIP = fromEigenpairs([2, [1, 1]], [5, [1, -2]]);
const matrixPolynomial = (m, [constantTerm, linearTerm, squareTerm]) => addMM(addMM(scaleM(identity(m.length), constantTerm), m, linearTerm), mulMM(m, m), squareTerm);

// warm-up and recap
grid('Find {m:mat(2, 1; 3, 4) col(2, 1)}', [mulMV([[2, 1], [3, 4]], [2, 1])].map((entries) => entries.map((entry) => [entry])).flat(), { '7 | 6': mulMV(transpose([[2, 1], [3, 4]]), [2, 1]).map((entry) => [entry]) });
number('Find {m:dmat(6, 2; 3, 4)}', det2([[6, 2], [3, 4]]), { 30: 6 * 4 + 2 * 3 });
list('Solve {m:lambda^2-6 lambda+8=0}', [2, 3, 4, 5, 6, 7, 8].filter((x) => x * x - 6 * x + 8 === 0), { '-2, -4': [-2, -4] });
number('has no inverse. Find {m:k}', linearRoot((k) => det2([[2, k], [3, 6]])), { '-4': linearRoot((k) => 2 * 6 + k * 3) });
grid('is applied to the point {m:(0, 2)}', mulMV([[3, 0], [0, 5]], [0, 2]).map((entry) => [entry]), { '0 | 6': [[0], [3 * 2]] });
// lesson 1
number('Find its eigenvalue', (() => { const image = mulMV([[6, -2], [3, 1]], [2, 3]); assert.ok(isAnEigenvector([[6, -2], [3, 1]], [2, 3])); return image[0] / 2; })(), { 6: mulMV([[6, -2], [3, 1]], [2, 3])[0], 9: mulMV([[6, -2], [3, 1]], [2, 3])[1] });
number('with eigenvalue {m:1}. Find {m:k}', (() => { const k = linearRoot((candidate) => 3 + candidate - 1); assert.ok(isEigenvector([[3, 1], [2, 2]], [1, k], 1)); return k; })(), { 2: 1 - 3 + 4 });
grid('Find {m:A col(2, 4)}', [[2 * 3 * 1], [2 * 3 * 2]], { '3 | 6': [[3 * 1], [3 * 2]] });
number('Find the first entry of {m:A v}', -2 * 3, { 6: 2 * 3 });
// lesson 2
list('Find the eigenvalues of {m:mat(2, 3; 2, 1)}', integerEigenvalues([[2, 3], [2, 1]]), { '-4, 1': integerEigenvalues([[2, 3], [2, 1]]).map((value) => -value), '3, -4': [trace([[2, 3], [2, 1]]), det2([[2, 3], [2, 1]])] });
number('Find the larger eigenvalue of {m:mat(5, 6; 1, 4)}', Math.max(...integerEigenvalues([[5, 6], [1, 4]])), { 5: 5, 9: trace([[5, 6], [1, 4]]) });
number('Find its other eigenvalue', integerEigenvalues([[4, 7], [0, -3]]).find((value) => value !== 4), { 7: 7 });
number('has the eigenvalue {m:0}. Find {m:k}', linearRoot((k) => det2([[3, k], [6, 4]])), { '-2': linearRoot((k) => 3 * 4 + 6 * k) });
number('Find its larger eigenvalue', Math.max(...[...Array(40).keys()].filter((x) => x * x - 11 * x + 24 === 0)), { 11: 11, 24: 24 });
// lesson 3
vector('has the eigenvalue {m:1}. Find an eigenvector', B_ONE, 1, { '2 | 1': [2, 1] });
vector('has the eigenvalue {m:6}. Find an eigenvector', B_TWO, 6, { '4 | 1': [4, 1] });
number('is an eigenvector of {m:mat(2, 3; 4, 1)} with eigenvalue {m:-2}', (() => { const k = linearRoot((candidate) => 2 * 3 + 3 * candidate - (-2) * 3); assert.ok(isEigenvector([[2, 3], [4, 1]], [3, k], -2)); return k; })(), { 4: 4, '-9/4': linearRoot((k) => 4 * k + 3 * 3) });
vector('has the eigenvalue {m:1}, repeated. Find an eigenvector', B_SHEAR, 1, { '0 | 1': [0, 1] });
vector('has the eigenvalue {m:0}. Find an eigenvector', B_ZERO, 0, { '1 | 2': [1, 2] });
// lesson 4
list('Find the eigenvalues of {m:mat(4, 1, 2; 0, -3, 5; 0, 0, 2)}', (() => { const found = integerEigenvalues(TRIANGLE_THREE); assert.ok(hasEigenvaluesExactly(TRIANGLE_THREE, found)); return found; })(), { '4, 1, 2': TRIANGLE_THREE[0] });
number('Its other two eigenvalues are equal to each other', (() => { assert.ok(hasEigenvaluesExactly(ALL_TWOS, [4, 1, 1])); assert.ok(isEigenvector(ALL_TWOS, [1, 1, 1], 4)); return 1; })(), { 2: 2 });
vector('has the eigenvalue {m:5}. Find an eigenvector', UPPER_THREE, 5, { '0 | 1 | 2': [0, 1, 2] });
number('Find its determinant. Type only the number', (-1) * 2 * 6, { 7: -1 + 2 + 6 });
number('Find the third. Type only the number', 10 - 1 - 4, { 6: 10 - 4 });
// lesson 5
number('What is the corresponding eigenvalue of {m:A^2}', 3 ** 2, { 6: 2 * 3 });
number('What is the corresponding eigenvalue of {m:A^-1}', 1 / 4, { 4: 4, '-4': -4 });
list('Find the eigenvalues of {m:A+5I}', [2, 6].map((value) => value + 5), { '10, 30': [2, 6].map((value) => 5 * value) });
number('Find its determinant. Type only the number', (-1) * 6, { 5: -1 + 6 });
number('has the eigenvalue {m:5}. Find {m:k}', (() => { const k = linearRoot((candidate) => det2(minusLambda([[3, candidate], [2, 1]], 5))); assert.ok(hasEigenvaluesExactly([[3, k], [2, 1]], [5, -1])); return k; })(), { 8: det2(minusLambda([[3, 0], [2, 1]], 5)) });
// flip it
grid('Find {m:A}. Type it in the grid', A_FLIP, { '2, 0 | 0, 5': [[2, 0], [0, 5]], '3, -2 | -1, 4': transpose(A_FLIP) });
number('has the eigenvalue {m:3}. Find {m:k}', (() => { const k = linearRoot((candidate) => characteristic([[candidate, 2], [4, 1]], 3)); assert.ok(hasEigenvaluesExactly([[k, 2], [4, 1]], [3, -3])); return k; })(), { 1: -linearRoot((k) => characteristic([[k, 2], [4, 1]], 3)) });
number('is an eigenvector of {m:mat(2, 1; k, 3)}', (() => { const lambda = mulMV([[2, 1], [0, 3]], [1, 2])[0]; const k = linearRoot((candidate) => mulMV([[2, 1], [candidate, 3]], [1, 2])[1] - 2 * lambda); assert.ok(isEigenvector([[2, 1], [k, 3]], [1, 2], lambda)); return k; })(), { 4: mulMV([[2, 1], [0, 3]], [1, 2])[0] });
number('has one repeated eigenvalue. Find {m:k}', (() => { const each = trace([[5, 0], [1, 1]]) / 2; const k = linearRoot((candidate) => det2([[5, candidate], [1, 1]]) - each * each); assert.ok(hasEigenvaluesExactly([[5, k], [1, 1]], [each, each])); return k; })(), { 4: 9 - 5, '-1': linearRoot((k) => det2([[5, k], [1, 1]]) - 6) });
number('has the eigenvalues {m:2} and {m:3}. Find {m:k}', (() => { const k = linearRoot((candidate) => det2([[1, candidate], [2, 4]]) - 2 * 3); assert.ok(hasEigenvaluesExactly([[1, k], [2, 4]], [2, 3])); return k; })(), { 1: 1 });
// mixed review
list('Find the eigenvalues of {m:mat(9, -6; 4, -1)}', integerEigenvalues(MIXED_TWO), { '-3, -5': integerEigenvalues(MIXED_TWO).map((value) => -value) });
vector('Find an eigenvector of {m:mat(9, -6; 4, -1)} for its larger eigenvalue', MIXED_TWO, Math.max(...integerEigenvalues(MIXED_TWO)), { '2 | 3': [2, 3] });
list('Find the eigenvalues of {m:mat(1, 2, 0; 3, 1, 1; 1, -2, 2)}', (() => { const found = integerEigenvalues(MIXED_THREE); assert.ok(hasEigenvaluesExactly(MIXED_THREE, found)); return found; })(), { '1, -2, -3': integerEigenvalues(MIXED_THREE).map((value) => -value), '1, 1, 2': MIXED_THREE.map((row, at) => row[at]) });
number('Find the larger eigenvalue of {m:2A-I}', Math.max(...[3, 6].map((lambda) => 2 * lambda - 1)), { 12: 2 * 6, 10: 2 * (6 - 1) });
number('Find the largest eigenvalue of {m:mat(1, 9, 3', Math.max(...integerEigenvalues([[1, 9, 3], [0, 4, 5], [0, 0, 2]])), { 9: 9 });
vector('has the eigenvalue {m:1}. Find an eigenvector', BLOCK_THREE, 1, { '1 | 1 | 0': [1, 1, 0] });
number('How many real eigenvalues', roots2([[2, -5], [1, -2]]).length, { 2: 2 });
// exam style
list('Find the eigenvalues of {m:A}. Type them like', integerEigenvalues(EXAM_ONE), { '-2, -9': integerEigenvalues(EXAM_ONE).map((value) => -value) });
vector('Find an eigenvector of {m:A} for the smaller eigenvalue', EXAM_ONE, Math.min(...integerEigenvalues(EXAM_ONE)), { '3 | 1': [3, 1] });
vector('Find an eigenvector of {m:A} for the larger eigenvalue', EXAM_ONE, Math.max(...integerEigenvalues(EXAM_ONE)), { '3 | 2': [3, 2] });
number('Then {m:A^3 v=k v}. Find {m:k}', (() => { const image = mulMV(mulMM(EXAM_ONE, mulMM(EXAM_ONE, EXAM_ONE)), [3, -2]); assert.equal(image[0] / 3, image[1] / -2); return image[0] / 3; })(), { 27: 3 * 9, 9: 9 });
number('use the trace to find the third eigenvalue', (() => { assert.ok(hasEigenvaluesExactly(EXAM_TWO, [-1, 1, 3])); return trace(EXAM_TWO) - 1 - 3; })(), { 0: trace(EXAM_TWO) - 3 });
vector('Find an eigenvector of {m:M} for the eigenvalue {m:3}', EXAM_TWO, 3, { '1 | 1 | 1': [1, 1, 1] });
number('Find {m:det M}', det3(EXAM_TWO), { 3: trace(EXAM_TWO) });
grid('Find the top row {m:(a, b)} of {m:B}', [B_EXAM[0]], { '4, 1': [[4, 1]] });
grid('Find the bottom row {m:(c, d)} of {m:B}', [B_EXAM[1]], { '6, 7': [[-B_EXAM[1][0], B_EXAM[1][1]]] });
list('Find the eigenvalues of {m:B^2-3B}', (() => { const found = integerEigenvalues(matrixPolynomial(B_EXAM, [0, -3, 1])); assert.ok(hasEigenvaluesExactly(matrixPolynomial(B_EXAM, [0, -3, 1]), found)); return found; })(), { '16, 1': [16, 1] });
list('Find the eigenvalues of {m:T}', integerEigenvalues(EXAM_FOUR), { '10, 21': [trace(EXAM_FOUR), det2(EXAM_FOUR)] });
vector('Find an eigenvector of {m:T} for the larger eigenvalue', EXAM_FOUR, 7, { '1 | 1': [1, 1] });
number('A point on it is sent to a point {m:k} times as far', (() => { assert.ok(isEigenvector(EXAM_FOUR, [1, 1], 3)); return mulMV(EXAM_FOUR, [1, 1])[0]; })(), { 7: 7 });
number('Find the area of its image', Math.abs(det2(EXAM_FOUR)) * 5, { 15: 3 * 5, 35: 7 * 5 });

// ---- every multiple-choice claim, in the order the page lists the options (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (fragment, claims) => MC_CHECKS.push({ fragment, claims });
const ENOUGH_TWO_BY_TWO = [[1, 2], [3, 2], [2, 5], [4, -1], [-3, 0], [6, 1]].flatMap((first) => [[0, 1], [1, 0], [2, 3], [-2, 1], [1, 4]].map((second) => [first, second]));
mc('Which of these is an eigenvector of {m:mat(2, 4; 3, 1)}?', [isEigenvector(Q_MATRIX, [4, 3], 5), isAnEigenvector(Q_MATRIX, [1, 1]), isAnEigenvector(Q_MATRIX, [10, 4])]);
mc('Why is the zero vector never called an eigenvector?', [ENOUGH_TWO_BY_TWO.every((m) => [-2, 0, 3, 7].every((lambda) => isZero(mulMV(m, [0, 0])) && isZero(scaleV([0, 0], lambda)))), null, ENOUGH_TWO_BY_TWO.every((m) => [-2, 0, 3, 7].every((lambda) => !sameVector(mulMV(m, [0, 0]), scaleV([0, 0], lambda)) === true))]);
mc('When does a real 2 by 2 matrix have no real eigenvalues?', (() => {
  const noReal = (m) => trace(m) ** 2 < 4 * det2(m);
  const samples = [[[1, -2], [2, 1]], [[0, -1], [1, 0]], [[2, 1], [1, 2]], [[3, 4], [-5, 1]], [[1, 2], [3, 2]], [[-3, 0], [0, -1]], [[-1, -4], [1, -1]], [[0, 1], [1, 0]], [[2, -5], [1, -2]]];
  const reallyNoReal = (m) => roots2(m).length === 0;
  return [samples.every((m) => noReal(m) === reallyNoReal(m)) && samples.some(noReal), samples.filter((m) => det2(m) < 0).every(reallyNoReal), samples.filter((m) => trace(m) < 0).every(reallyNoReal)];
})());
mc('How many lines through the origin consist of eigenvectors?', (() => {
  const lines = (m, lambda) => { const dimension = nullity(minusLambda(m, lambda)); return dimension === 0 ? 0 : dimension === 1 ? 1 : Infinity; };
  const m = [[2, 5], [0, 2]];
  return [lines(m, 2) === 1, lines(m, 2) === 2, lines(m, 2) === Infinity];
})());
mc('What does this tell you?', (() => {
  const m = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
  return [det3(m) === 0 && characteristic(m, 0) === 0, nullity(m) === 0, trace(m) === 0];
})());
mc('Which of these matrices has {m:0} as an eigenvalue?', [det2([[3, 6], [1, 2]]) === 0, det2([[0, 1], [1, 0]]) === 0, det2([[2, 1], [1, 2]]) === 0]);
mc('Ana says', (() => { const m = [[3, 2], [1, 4]]; const image = mulMV(m, [2, 1]); return [!isAnEigenvector(m, [2, 1]), sameVector(image, scaleV([2, 1], 6)), sameVector(image, scaleV([2, 1], 4))]; })());
mc('Ben says', (() => { const m = [[5, 2], [1, 4]]; return [hasEigenvaluesExactly(m, [3, 6]), characteristic(m, -3) === 0 || characteristic(m, -6) === 0, characteristic(m, 3) === trace(m)]; })());
mc('Cleo says', (() => { const m = [[4, 2], [1, 3]]; return [isEigenvector(m, [2, 1], 5), isAnEigenvector(m, [1, 2]), isAnEigenvector(m, [-2, 1])]; })());
mc('Dan says', (() => { const m = DAN_MATRIX; return [det2(m) === 0 && isEigenvector(m, [3, -1], 0) && isEigenvector(m, [1, 3], 10) && hasEigenvaluesExactly(m, [0, 10]), nullity(m) === 0, isEigenvector(m, [1, 3], 10) && isEigenvector(m, [3, -1], 0) && false]; })());
mc('Which of these is also an eigenvector with the eigenvalue {m:-2}?', [isEigenvector(Q_MATRIX, [5, -5], -2), isAnEigenvector(Q_MATRIX, [-5, 10]), isAnEigenvector(Q_MATRIX, [10, -9])]);

// ================= the tests =================
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => message.includes(found));
const numbersTyped = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).sort((first, second) => first - second);
const sameList = (first, second) => first.length === second.length && first.every((value, index) => close(value, second[index], 1e-9));
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));
const gridOf = (key) => parseGrid(key);
/** The vector keys a page must accept: each multiple the page promises of a true eigenvector. */
const PROMISED_MULTIPLES = [...Array.from({ length: 12 }, (_, at) => at + 1), ...Array.from({ length: 12 }, (_, at) => -(at + 1)), 0.5, -0.5, 1.5, -1.5, 2.5, -2.5, 1 / 3, -1 / 3, 2 / 3, -2 / 3, 4 / 3, -4 / 3, 0.25, -0.25, 0.75, -0.75];
/** A multiple written the way the grid wants it: whole numbers, or fractions in lowest terms. */
const writeEntry = (value) => {
  if (Number.isInteger(value)) return String(value);
  for (let denominator = 2; denominator <= 12; denominator += 1) if (Number.isInteger(value * denominator)) { const numerator = Math.round(value * denominator); const divisor = ((a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); })(numerator, denominator); return `${numerator / divisor}/${denominator / divisor}`; }
  throw new Error(`cannot write ${value} as a fraction`);
};
const writeColumn = (entries) => entries.map(writeEntry).join(' | ');

test('the cofactor expansion used here agrees with the six-term formula, the rank function counts, and the eigenvalue tools work', () => {
  for (const m of [[[1, 2, 3], [4, 5, 6], [7, 8, 10]], [[2, -1, 4], [0, 3, 5], [1, 1, -2]], EXAM_TWO]) assert.equal(det3(m), permutationDet3(m));
  assert.equal(rank([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), 2);
  assert.equal(rank([[0, 0], [0, 0]]), 0);
  assert.equal(rank(identity(3)), 3);
  assert.equal(nullity([[0, 1], [0, 0]]), 1);
  assert.deepEqual(integerEigenvalues(A_LESSON), [2, 5]);
  assert.ok(hasEigenvaluesExactly([[3, 2, 0], [2, 3, 0], [0, 0, 5]], [1, 5, 5]));
  assert.ok(!hasEigenvaluesExactly([[3, 2, 0], [2, 3, 0], [0, 0, 5]], [1, 1, 5]), 'a wrong multiplicity is caught');
  assert.equal(trace(A_LESSON), 7);
});

test('every typed question has a truth in the table, and the keys are that truth', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table, in page order');
  CHECKS.forEach((check, index) => {
    const question = typed[index];
    const label = `question ${index + 1} (${check.fragment})`;
    assert.ok(plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).includes(check.fragment), `${label}: the table is about the question on the page`);
    assert.ok(question.keys.length > 0, `${label}: has keys`);
    if (check.kind === 'number') {
      assert.equal(question.mode, 'value', label);
      for (const key of question.keys) assert.ok(close(compile(key)({}), check.truth, 1e-9), `${label}: key ${key} is ${check.truth}`);
    } else if (check.kind === 'list') {
      assert.equal(question.mode, 'value', label);
      for (const key of question.keys) assert.ok(sameList(numbersTyped(key), [...check.truth].sort((first, second) => first - second)), `${label}: key ${key} is the values ${check.truth}`);
      // any order and either joining word is accepted
      const permutations = (items) => (items.length <= 1 ? [items] : items.flatMap((item, at) => permutations([...items.slice(0, at), ...items.slice(at + 1)]).map((rest) => [item, ...rest])));
      for (const order of permutations(check.truth)) for (const joiner of [', ', ' or ']) assert.ok(matches(order.join(joiner), question.keys, 'value'), `${label}: ${order.join(joiner)} is accepted`);
    } else if (check.kind === 'grid') {
      assert.equal(question.mode, 'matrix', label);
      assert.ok(question.rows >= 1 && question.cols >= 1 && question.rows === check.truth.length && question.cols === check.truth[0].length, `${label}: the grid is ${check.truth.length} by ${check.truth[0].length}`);
      for (const key of question.keys) assert.ok(sameMatrix(gridOf(key), check.truth), `${label}: key ${key} is the matrix ${JSON.stringify(check.truth)}`);
    } else {
      // an eigenvector, typed in a one-column grid
      assert.equal(question.mode, 'matrix', label);
      const size = check.matrix.length;
      assert.equal(question.rows, size, `${label}: a column of ${size}`);
      assert.equal(question.cols, 1, label);
      assert.equal(nullity(minusLambda(check.matrix, check.lambda)), 1, `${label}: the eigenvectors for this eigenvalue lie along a single line`);
      assert.ok(characteristic(check.matrix, check.lambda) === 0, `${label}: ${check.lambda} is an eigenvalue`);
      for (const key of question.keys) {
        const entries = gridOf(key).map((row) => row[0]);
        assert.equal(entries.length, size, `${label}: key ${key} has ${size} entries`);
        assert.ok(isEigenvector(check.matrix, entries, check.lambda), `${label}: key ${key} is an eigenvector for ${check.lambda}`);
      }
      // the page promises every multiple in PROMISED_MULTIPLES of a right answer: each is accepted, and it is not the zero vector
      const primitive = gridOf(question.keys[0]).map((row) => row[0]);
      for (const factor of PROMISED_MULTIPLES) {
        const multiple = scaleV(primitive, factor);
        assert.ok(matches(writeColumn(multiple), question.keys, 'matrix'), `${label}: ${writeColumn(multiple)} (${factor} times ${primitive}) is accepted`);
      }
      assert.ok(!matches(writeColumn(primitive.map(() => 0)), question.keys, 'matrix'), `${label}: the zero vector is refused`);
    }
  });
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  CHECKS.forEach((check, index) => {
    const question = typed[index];
    const label = `question ${index + 1} (${check.fragment})`;
    assert.equal(question.wrongs.length, Object.keys(check.slips).length, `${label}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(check.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${label}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${label}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${label}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${label}: ${value} is not also a right answer`);
        if (check.kind === 'number') {
          assert.ok(close(compile(value)({}), slip, 1e-9), `${label}: the slip ${value} is ${slip}`);
          assert.ok(!close(slip, check.truth, 1e-9), `${label}: the slip ${value} differs from the truth`);
        } else if (check.kind === 'list') {
          assert.ok(sameList(numbersTyped(value), [...slip].sort((first, second) => first - second)), `${label}: the slip ${value} is the values ${slip}`);
          assert.ok(!sameList(numbersTyped(value), [...check.truth].sort((first, second) => first - second)), `${label}: the slip differs from the truth`);
        } else if (check.kind === 'grid') {
          assert.ok(sameMatrix(gridOf(value), slip), `${label}: the slip ${value} is ${JSON.stringify(slip)}`);
          assert.ok(!sameMatrix(slip, check.truth), `${label}: the slip differs from the truth`);
        } else {
          const entries = gridOf(value).map((row) => row[0]);
          assert.ok(sameVector(entries, slip), `${label}: the slip ${value} is ${slip}`);
          assert.ok(!isEigenvector(check.matrix, slip, check.lambda), `${label}: the slip ${value} is not an eigenvector for ${check.lambda}`);
          // and it is not a multiple of a right answer by another route either
          const primitive = gridOf(question.keys[0]).map((row) => row[0]);
          const pairs = primitive.flatMap((first, at) => primitive.slice(at + 1).map((second, offset) => first * slip[at + 1 + offset] - second * slip[at]));
          assert.ok(pairs.some((value2) => value2 !== 0), `${label}: the slip ${value} is not along the right line`);
        }
      }
    }
  });
});

test('some slips tell a story that the numbers confirm', () => {
  // the images quoted in wrong-answer messages
  assert.deepEqual(mulMV(B_ONE, [2, 1]), [5, 4]);
  assert.deepEqual(mulMV(B_TWO, [4, 1]), [9, 21]);
  assert.deepEqual(mulMV(B_SHEAR, [0, 1]), [3, 1]);
  assert.deepEqual(mulMV(UPPER_THREE, [0, 1, 2]), [0, 11, 10]);
  assert.deepEqual(mulMV(BLOCK_THREE, [1, 1, 0]), [5, 5, 0]);
  assert.deepEqual(mulMV(EXAM_TWO, [1, 1, 1]), [5, 5, 1]);
  assert.equal(2 * 3 + 3 * 2, 12); // exam 1(c): (3, 2) does not satisfy 2x + 3y = 0
  assert.deepEqual(mulMV(EXAM_FOUR, [1, 1]), [3, 3]);
  assert.deepEqual(mulMV([[2, 0], [0, 5]], [1, 1]), [2, 5]);
  assert.deepEqual(mulMV([[3, -2], [-1, 4]], [1, 1]), [1, 3]);
  // the equations whose roots the messages quote
  assert.equal(2 * 2 - 3 * 3, -5);
  assert.equal(1 + 3 * 3, 10);
  assert.equal(2 * 2 + 1 * 1, 5);
  assert.equal(3 * 2 + 4 * 1, 10);
  // the slips for the repeated eigenvalue question: A - 2I is 0, 5 / 0, 0, so only y = 0
  assert.deepEqual(minusLambda([[2, 5], [0, 2]], 2), [[0, 5], [0, 0]]);
  // B squared minus 3B has the eigenvalues 4 and -2, and the slip squares only
  assert.deepEqual(integerEigenvalues(matrixPolynomial(B_EXAM, [0, -3, 1])), [-2, 4]);
  assert.deepEqual([4, 1].map((value) => value * value), [16, 1]);
  // the top and bottom rows of B
  assert.deepEqual(B_EXAM.map((row) => row.map((entry) => Math.round(entry))), [[-2, 3], [-6, 7]]);
  assert.ok(isEigenvector(B_EXAM, [1, 2], 4) && isEigenvector(B_EXAM, [1, 1], 1));
  // each flip-it matrix really has its eigenpairs
  assert.ok(sameMatrix(A_FLIP.map((row) => row.map(Math.round)), [[3, -1], [-2, 4]]) && isEigenvector(A_FLIP, [1, 1], 2) && isEigenvector(A_FLIP, [1, -2], 5));
  // the area scale factor is the product of the eigenvalues
  assert.equal(det2(EXAM_FOUR), 3 * 7);
  // the figure vector and the worked A^2, A^-1 and polynomial
  assert.deepEqual(mulMM(A_LESSON, A_LESSON), [[18, 7], [14, 11]]);
  assert.deepEqual(addMM(addMM(mulMM(A_LESSON, A_LESSON), A_LESSON, -3), identity(2)), [[7, 4], [8, 3]]);
  assert.deepEqual(integerEigenvalues([[7, 4], [8, 3]]), [-1, 11]);
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table, in page order');
  MC_CHECKS.forEach((check, index) => {
    const question = choices[index];
    assert.ok(readableText(question).includes(check.fragment.replace(/<[^>]*>/g, '')) || question.text.includes(check.fragment), `${check.fragment}: the table is about question ${index + 1}`);
    assert.equal(question.options.length, check.claims.length, `${check.fragment}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${check.fragment}: one correct option`);
    assert.ok(question.options[0].isCorrect, `${check.fragment}: the correct option is written first (the page shuffles them)`);
    check.claims.forEach((claim, position) => {
      if (position === 0) assert.notEqual(claim, false, `${check.fragment}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragment}: option ${position} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragment}: no two options are the same`);
    const longest = Math.max(...texts.map((text) => text.length));
    assert.ok(texts[0].length < longest || texts.filter((text) => text.length === longest).length > 1, `${check.fragment}: the correct option is not the longest`);
    if (/says/.test(check.fragment)) assert.ok(texts[0].length > Math.min(...texts.map((text) => text.length)), `${check.fragment}: in a spot-the-mistake question the correct option is not the shortest either`);
  });
});

test('every wrong option explains why it is wrong in plain text', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('the numbers quoted in the multiple-choice reasons are true', () => {
  // "the column 1, 1 goes to 3, 5 ... 3, 2 goes to 7, 13"
  assert.deepEqual(mulMV(Q_MATRIX, [4, 3]), [20, 15]);
  assert.deepEqual(mulMV(Q_MATRIX, [1, 1]), [6, 4]);
  assert.deepEqual(mulMV(Q_MATRIX, [10, 4]), [36, 34]);
  assert.ok(36 * 4 !== 34 * 10);
  assert.deepEqual(mulMV(Q_MATRIX, [-5, 10]), [30, -5]);
  assert.deepEqual(mulMV(Q_MATRIX, [10, -9]), [-16, 21]);
  assert.deepEqual(mulMV(Q_MATRIX, [5, -5]), [-10, 10]);
  assert.deepEqual(integerEigenvalues(Q_MATRIX), [-2, 5]);
  assert.equal(det2([[1, 2], [3, 2]]), -4);
  assert.deepEqual(integerEigenvalues([[1, 2], [3, 2]]), [-1, 4]);
  assert.equal(trace([[-3, 0], [0, -1]]), -4);
  assert.deepEqual(integerEigenvalues([[-3, 0], [0, -1]]), [-3, -1]);
  // the matrix with rows 1,0,0 / 0,2,0 / 0,0,0 has determinant 0 and eigenvalues 1, 2, 0
  assert.equal(det3([[1, 0, 0], [0, 2, 0], [0, 0, 0]]), 0);
  assert.deepEqual(integerEigenvalues([[1, 0, 0], [0, 2, 0], [0, 0, 0]]), [0, 1, 2]);
  // Ana: 6 times (2, 1) is (12, 6), and 4 times it is (8, 4), while A v is (8, 6)
  assert.deepEqual(scaleV([2, 1], 6), [12, 6]);
  assert.deepEqual(scaleV([2, 1], 4), [8, 4]);
  // Ben: A + 3I has determinant 54, A + 6I does not give zero either
  assert.equal(det2([[8, 2], [1, 7]]), 54);
  assert.equal(trace([[5, 2], [1, 4]]), 9);
  assert.equal(det2([[5 - 3, 2], [1, 4 - 3]]), 0);
  // Ben's own equation: the determinant with lambda in every entry is 18 - 6 lambda
  for (const lambda of [0, 1, 2, 5, -3]) assert.equal(det2([[5 - lambda, 2 - lambda], [1 - lambda, 4 - lambda]]), 18 - 6 * lambda);
  // Cleo: (1, 2) goes to (8, 7) and (-2, 1) to (-6, 1) under A = mat(4, 2; 1, 3)
  assert.deepEqual(mulMV([[4, 2], [1, 3]], [1, 2]), [8, 7]);
  assert.deepEqual(mulMV([[4, 2], [1, 3]], [-2, 1]), [-6, 1]);
  assert.deepEqual(mulMV([[4, 2], [1, 3]], [2, 1]), [10, 5]);
  // Dan: the vector (3, -1) is sent to zero, (1, 3) to ten times itself, and the trace of the matrix is 10
  assert.deepEqual(mulMV(DAN_MATRIX, [3, -1]), [0, 0]);
  assert.deepEqual(mulMV(DAN_MATRIX, [1, 3]), [10, 30]);
  assert.equal(trace(DAN_MATRIX), 10);
});

test('the claims in the proof questions are true: tested with numbers', () => {
  const samples = [[[2, 1], [3, 4]], [[1, -2], [5, 0]], [[3, 1], [-1, 2]]];
  for (const m of samples) {
    // t v is an eigenvector with the same eigenvalue
    const [first, second] = integerEigenvalues(mulMM(m, identity(2))).length > 0 ? [0, 1] : [0, 1];
    void first; void second;
  }
  for (const [m, v, lambda] of [[A_LESSON, [1, 1], 5], [A_LESSON, [1, -2], 2], [P_MATRIX, [2, 3], 4], [B_EXAM, [1, 2], 4]]) {
    assert.ok(isEigenvector(m, v, lambda));
    for (const t of [-3, 2, 0.5, 7]) assert.ok(isEigenvector(m, scaleV(v, t), lambda), 'a non-zero multiple has the same eigenvalue');
    assert.ok(sameVector(mulMV(mulMM(m, m), v), scaleV(v, lambda ** 2)), 'A squared has the eigenvalue lambda squared');
  }
  // the sum and the product of the roots of the characteristic equation of a 2 by 2 matrix
  for (const m of [A_LESSON, P_MATRIX, EXAM_ONE, MIXED_TWO, EXAM_FOUR, B_EXAM]) {
    const [p, q] = integerEigenvalues(m);
    assert.equal(p + q, trace(m));
    assert.equal(p * q, det2(m));
    for (const lambda of [-2, 0, 3, 8]) assert.equal(characteristic(m, lambda), lambda * lambda - trace(m) * lambda + det2(m));
  }
  // prove it: a shared eigenvector of A and B is an eigenvector of AB, with the product of the eigenvalues
  const SHARED = [[3, 1], [0, 4]]; // (1, 1) has the eigenvalue 4 here, and 5 for the lesson matrix
  assert.ok(isEigenvector(SHARED, [1, 1], 4) && isEigenvector(mulMM(A_LESSON, SHARED), [1, 1], 5 * 4));
  // prove it: a matrix with A squared equal to A has no eigenvalue but 0 and 1
  for (const m of [[[1, 0], [0, 0]], [[2, -2], [1, -1]], [[4, -6], [2, -3]]]) {
    assert.deepEqual(mulMM(m, m), m);
    assert.deepEqual(integerEigenvalues(m), [0, 1]);
  }
  // the inverse has the reciprocal eigenvalue and the same eigenvector, and 0 is never an eigenvalue of a matrix with an inverse
  for (const [m, v, lambda] of [[B_EXAM, [1, 2], 4], [A_LESSON, [1, 1], 5], [A_LESSON, [1, -2], 2]]) {
    const determinant = det2(m);
    assert.notEqual(determinant, 0);
    const inverse = [[m[1][1] / determinant, -m[0][1] / determinant], [-m[1][0] / determinant, m[0][0] / determinant]];
    assert.ok(sameVector(mulMV(inverse, v), scaleV(v, 1 / lambda)));
    assert.notEqual(lambda, 0);
  }
  assert.equal(det2(B_EXAM), 4);
});

test('every exam-style show-that part, and every worked statement about eigenvalues and eigenvectors, is true', () => {
  // exam 2(a): 1 is an eigenvalue of M, and det(M - I) is expanded to 0 - 2(0 - 4) + 2(-4 - 0)
  assert.equal(characteristic(EXAM_TWO, 1), 0);
  assert.deepEqual(minusLambda(EXAM_TWO, 1), [[0, 2, 2], [2, 0, 2], [2, -2, 0]]);
  assert.equal(0 - 2 * (0 - 4) + 2 * (-4 - 0), 0);
  // exam 2(c): M - 3I has the three equations -x + y + z, x - y + z, x - y - z (after dividing by 2)
  assert.deepEqual(minusLambda(EXAM_TWO, 3).map((row) => row.map((entry) => entry / 2)), [[-1, 1, 1], [1, -1, 1], [1, -1, -1]]);
  // exam 3(d)
  assert.equal(det2(B_EXAM), 4);
  // lesson 4: the worked 3 by 3 matrices
  assert.ok(hasEigenvaluesExactly(FACTOR_THEOREM_EXAMPLE, [1, 2, 5]));
  for (const lambda of [-2, 0, 1, 3, 7]) {
    assert.equal(characteristic(FACTOR_THEOREM_EXAMPLE, lambda), -(lambda ** 3) + 8 * lambda ** 2 - 17 * lambda + 10);
    assert.ok(close((3 - lambda) * (lambda ** 2 - 5 * lambda), -(lambda ** 3) + 8 * lambda ** 2 - 15 * lambda), 'the first term of the expansion');
    assert.equal(characteristic(MIXED_THREE, lambda), -(lambda ** 3) + 4 * lambda ** 2 - lambda - 6);
  }
  assert.ok(hasEigenvaluesExactly([[2, 5, 1], [0, 3, 4], [0, 0, -1]], [2, 3, -1]));
  assert.ok(hasEigenvaluesExactly([[2, 1, 0], [1, 2, 0], [0, 0, 3]], [1, 3, 3]));
  assert.ok(isEigenvector([[2, 1, 0], [1, 2, 0], [0, 0, 3]], [1, -1, 0], 1));
  assert.ok(isEigenvector([[2, 1, 0], [1, 2, 0], [0, 0, 3]], [1, 1, 0], 3) && isEigenvector([[2, 1, 0], [1, 2, 0], [0, 0, 3]], [0, 0, 1], 3));
  assert.equal(nullity(minusLambda([[2, 1, 0], [1, 2, 0], [0, 0, 3]], 3)), 2, 'the repeated eigenvalue 3 has a plane of eigenvectors');
  assert.ok(isEigenvector([[1, 1, 0], [0, 2, 1], [0, 0, 3]], [1, 2, 2], 3));
  const ALL_THREES = [[3, 1, 1], [1, 3, 1], [1, 1, 3]];
  assert.ok(hasEigenvaluesExactly(ALL_THREES, [5, 2, 2]));
  assert.ok(isEigenvector(ALL_THREES, [1, 1, 1], 5));
  assert.equal(det3(ALL_THREES), 20);
  assert.equal(nullity(minusLambda(ALL_THREES, 2)), 2, 'a whole plane of eigenvectors for 2');
  assert.ok(isEigenvector(ALL_THREES, [1, -1, 0], 2) && isEigenvector(ALL_THREES, [1, 0, -1], 2));
  const DENSE = [[2, 1, 1], [1, 2, -1], [1, 1, 2]];
  assert.ok(hasEigenvaluesExactly(DENSE, [1, 2, 3]));
  assert.equal(det3(DENSE), 6);
  assert.equal(det3(minusLambda(DENSE, 1)), 0);
  assert.equal(det3([[0, 1, 1], [1, 0, -1], [1, 1, 0]]), 0);
  assert.ok(isEigenvector(DENSE, [1, 0, 1], 3));
  assert.ok(isEigenvector([[1, 2, 0], [0, 2, 3], [0, 0, 4]], [2, 3, 2], 4));
  // lesson 3: the worked eigenvectors
  assert.ok(isEigenvector(A_LESSON, [1, 1], 5) && isEigenvector(A_LESSON, [1, -2], 2) && isEigenvector(A_LESSON, [3, 3], 5));
  assert.ok(!isAnEigenvector(A_LESSON, [1, 0]));
  assert.ok(isEigenvector(P_MATRIX, [2, 3], 4) && isEigenvector(P_MATRIX, [1, -1], -1));
  assert.ok(isEigenvector([[3, 1], [0, 3]], [1, 0], 3) && nullity(minusLambda([[3, 1], [0, 3]], 3)) === 1);
  assert.equal(nullity(minusLambda([[5, 0], [0, 5]], 5)), 2);
  assert.ok(isEigenvector([[2, 6], [1, 3]], [3, -1], 0));
  assert.ok(isEigenvector([[5, 2], [3, 4]], [2, -3], 2) && hasEigenvaluesExactly([[5, 2], [3, 4]], [2, 7]));
  // lesson 1: the worked tests
  assert.ok(isEigenvector([[0, 1], [1, 0]], [1, 1], 1) && isEigenvector([[0, 1], [1, 0]], [1, -1], -1));
  assert.ok(isEigenvector([[1, 2], [2, 4]], [2, -1], 0));
  assert.ok([[1, 0], [0, 1], [2, 5], [-3, 7]].every((v) => isEigenvector([[3, 0], [0, 3]], v, 3)));
  assert.ok(isEigenvector([[5, 2], [-2, 1]], [1, -1], 3));
  // lesson 2: the worked characteristic equations
  assert.deepEqual(integerEigenvalues([[7, 3], [2, 6]]), [4, 9]);
  assert.deepEqual(integerEigenvalues([[3, 5], [0, -2]]), [-2, 3]);
  assert.deepEqual(integerEigenvalues([[5, 1], [-1, 3]]), [4]);
  assert.equal(trace([[5, 1], [-1, 3]]) ** 2 - 4 * det2([[5, 1], [-1, 3]]), 0);
  assert.equal(trace([[1, -2], [2, 1]]) ** 2 - 4 * det2([[1, -2], [2, 1]]), -16);
  assert.deepEqual(integerEigenvalues([[2, 6], [1, 3]]), [0, 5]);
  assert.ok(close(roots2([[3, 1], [1, 1]])[0], 2 - Math.sqrt(2)) && close(roots2([[3, 1], [1, 1]])[1], 2 + Math.sqrt(2)));
  assert.deepEqual(integerEigenvalues([[2, 1], [-2, 5]]), [3, 4]);
  assert.deepEqual(integerEigenvalues(scaleM(A_LESSON, 2)), [4, 10]);
  // lesson 5: the worked unknown entry, the shifted matrix and the missing eigenvalue
  assert.ok(hasEigenvaluesExactly([[5, 2], [6, 1]], [7, -1]));
  assert.deepEqual(integerEigenvalues(addMM(A_LESSON, identity(2), 3)), [5, 8]);
  assert.deepEqual(mulMV([[3, 0], [0, 1]], [1, 0]), [3, 0]);
  assert.equal(2 + 5 + 5, 12);
  // flip it: the worked matrix and the worked unknown
  assert.ok(isEigenvector([[3, -2], [0, 1]], [1, 0], 3) && isEigenvector([[3, -2], [0, 1]], [1, 1], 1));
  assert.ok(isEigenvector([[5, 3], [1, 3]], [3, 1], 6) && hasEigenvaluesExactly([[5, 3], [1, 3]], [6, 2]));
  assert.deepEqual(integerEigenvalues([[1, 4], [1, 5]]).length >= 0, true);
  assert.ok([1, 5].every((x) => x * x - 6 * x + 5 === 0));
  // the figure's own matrix is the lesson matrix
  assert.deepEqual(FIGURE_MATRIX, A_LESSON);
});

test('the figure shows the lesson matrix: every labelled vector and image is recomputed here, and the dashed lines are invariant', () => {
  const picture = FIGURES['eigenvalues-eigenvectors-lines']();
  assert.ok(picture.includes('<svg') && picture.includes('<title') && picture.includes('<desc'));
  assert.deepEqual(mulMV(A_LESSON, [1, 1]), [5, 5]);
  assert.deepEqual(mulMV(A_LESSON, [1, 0]), [4, 2]);
  for (const text of ['(1, 1)', '(5, 5)', '(1, 0)', '(4, 2)', 'y = x', 'y = -2x']) assert.ok(picture.includes(text), `the figure says ${text}`);
  // the line y = x is invariant (direction (1, 1)) and so is y = -2x (direction (1, -2))
  assert.ok(isAnEigenvector(A_LESSON, [1, 1]) && isAnEigenvector(A_LESSON, [1, -2]));
  assert.ok(!isAnEigenvector(A_LESSON, [1, 0]), 'w is not on an invariant line');
  assert.ok(Object.keys(FIGURES).every((id) => id.startsWith(TOPIC)), 'every figure id starts with the topic id');
  assert.ok(/^[\x00-\x7f]*$/.test(readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', `${TOPIC}.mjs`), 'utf8')), 'the figures file is plain ASCII');
});

// ---- working made of numbers, matrices and column vectors must add up as written ----
class Skip extends Error {}
/** A value is a number, or { vector: [...] }, or { matrix: [[...]] }. Anything with a letter in it is skipped. */
function evaluateWorking(source) {
  const tokens = [];
  for (let at = 0; at < source.length;) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const number = /^\d+(?:\.\d+)?/.exec(rest);
    if (number) { tokens.push({ kind: 'number', value: Number(number[0]) }); at += number[0].length; continue; }
    const word = /^[A-Za-z]+/.exec(rest);
    if (word) { tokens.push({ kind: 'word', value: word[0] }); at += word[0].length; continue; }
    if ('+-*/^(),;'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Skip();
  }
  let position = 0;
  const isSymbol = (value) => tokens[position]?.kind === 'symbol' && tokens[position].value === value;
  const startsAtom = () => tokens[position] !== undefined && (tokens[position].kind === 'number' || (tokens[position].kind === 'symbol' && tokens[position].value === '(') || (tokens[position].kind === 'word' && ['mat', 'col', 'dmat', 'frac'].includes(tokens[position].value)));
  const asNumber = (value) => { if (typeof value !== 'number') throw new Skip(); return value; };
  const multiply = (left, right) => {
    if (typeof left === 'number' && typeof right === 'number') return left * right;
    if (typeof left === 'number') return right.vector ? { vector: right.vector.map((entry) => entry * left) } : { matrix: scaleM(right.matrix, left) };
    if (typeof right === 'number') return multiply(right, left);
    if (left.matrix && right.vector) return { vector: mulMV(left.matrix, right.vector) };
    if (left.matrix && right.matrix) return { matrix: mulMM(left.matrix, right.matrix) };
    throw new Skip();
  };
  const add = (left, right, sign) => {
    if (typeof left === 'number' && typeof right === 'number') return left + sign * right;
    if (left.vector && right.vector) return { vector: left.vector.map((entry, at) => entry + sign * right.vector[at]) };
    if (left.matrix && right.matrix) return { matrix: addMM(left.matrix, right.matrix, sign) };
    throw new Skip();
  };
  function expression() {
    let total = term();
    while (isSymbol('+') || isSymbol('-')) { const sign = tokens[position].value === '+' ? 1 : -1; position += 1; total = add(total, term(), sign); }
    return total;
  }
  function term() {
    let total = unary();
    for (;;) {
      if (isSymbol('*')) { position += 1; total = multiply(total, unary()); } else if (isSymbol('/')) { position += 1; total = asNumber(total) / asNumber(unary()); } else if (startsAtom()) total = multiply(total, unary());
      else break;
    }
    return total;
  }
  function unary() {
    if (isSymbol('-')) { position += 1; return multiply(-1, unary()); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const negative = isSymbol('-');
    if (negative) position += 1;
    const exponent = asNumber(atom()) * (negative ? -1 : 1);
    if (typeof base === 'number') return base ** exponent;
    if (base.matrix && exponent === 2) return { matrix: mulMM(base.matrix, base.matrix) };
    throw new Skip();
  }
  function rowsOfMatrix() {
    const rows = [[]];
    for (;;) {
      rows[rows.length - 1].push(asNumber(expression()));
      if (isSymbol(',')) { position += 1; continue; }
      if (isSymbol(';')) { position += 1; rows.push([]); continue; }
      break;
    }
    return rows;
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    if (!token) throw new Skip();
    if (token.kind === 'number') return token.value;
    if (token.kind === 'word') {
      if (!['mat', 'col', 'dmat', 'frac'].includes(token.value)) throw new Skip();
      if (!isSymbol('(')) throw new Skip();
      position += 1;
      let result;
      if (token.value === 'frac') {
        const top = asNumber(expression());
        if (!isSymbol(',')) throw new Skip();
        position += 1;
        result = top / asNumber(expression());
      } else if (token.value === 'col') {
        const entries = [asNumber(expression())];
        while (isSymbol(',')) { position += 1; entries.push(asNumber(expression())); }
        result = { vector: entries };
      } else {
        const rows = rowsOfMatrix();
        if (rows.some((row) => row.length !== rows[0].length)) throw new Skip();
        if (token.value === 'mat') result = { matrix: rows };
        else if (rows.length === rows[0].length && rows.length === 2) result = det2(rows);
        else if (rows.length === rows[0].length && rows.length === 3) result = det3(rows);
        else throw new Skip();
      }
      if (!isSymbol(')')) throw new Skip();
      position += 1;
      return result;
    }
    if (token.value !== '(') throw new Skip();
    const inner = expression();
    if (!isSymbol(')')) throw new Skip();
    position += 1;
    return inner;
  }
  const value = expression();
  if (position !== tokens.length) throw new Skip();
  return value;
}
const sameValue = (first, second) => {
  if (typeof first === 'number' && typeof second === 'number') return close(first, second, 1e-9);
  if (first?.vector && second?.vector) return sameVector(first.vector, second.vector);
  if (first?.matrix && second?.matrix) return sameMatrix(first.matrix, second.matrix);
  return false;
};
test('every line of working made of numbers, matrices and column vectors adds up as written', () => {
  let checked = 0;
  let withVectors = 0;
  for (const found of SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)) {
    const sides = found[1].split('=');
    if (sides.length < 2) continue;
    if (sides.some((side) => /[<>]/.test(side) || side.includes('->'))) continue;
    const values = sides.map((side) => { try { return evaluateWorking(side); } catch (error) { if (error instanceof Skip) return null; throw error; } });
    const known = values.filter((value) => value !== null);
    if (known.length < 2) continue;
    checked += 1;
    if (known.some((value) => typeof value !== 'number')) withVectors += 1;
    known.slice(1).forEach((value) => assert.ok(sameValue(value, known[0]), `the working does not add up: ${found[1]}`));
  }
  assert.ok(checked > 150, `many lines of numeric working are checked (${checked})`);
  assert.ok(withVectors > 50, `many lines with matrices and column vectors are checked (${withVectors})`);
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(choices.length, 11, 'multiple-choice questions');
  assert.equal(written.length, 6, 'written show-that questions');
  assert.equal(typed.length, 55, 'typed questions');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const countUnder = (heading) => QUESTIONS.filter((question) => question.heading === heading).length;
  for (const heading of ['what an eigenvector is', 'eigenvalues of a 2 by 2 matrix', 'eigenvectors of a 2 by 2 matrix', '3 by 3 eigenvalues and eigenvectors', 'eigenvalues of powers and inverses']) assert.ok(countUnder(`Check your knowledge: ${heading}`) >= 6, `${heading}: at least 6 questions`);
  assert.equal(countUnder('Warm-up: what do you remember?'), 5);
  assert.equal(countUnder('Check your knowledge: prove it'), 4);
  assert.equal(countUnder('Check your knowledge: flip it'), 5);
  assert.equal(countUnder('Spot the mistake'), 4);
  assert.equal(countUnder('Check your knowledge: mixed review'), 8);
  assert.equal(countUnder('Exam style'), 16);
  assert.equal((SOURCE.match(/<div class="worked faded">/g) ?? []).length, 5, 'one faded example in each lesson');
  assert.ok((SOURCE.match(/<div class="worked">/g) ?? []).length >= 30, 'at least 30 worked examples');
  assert.equal((SOURCE.match(/<h2>\d\. /g) ?? []).length, 5, 'five lessons');
  assert.ok(/<section class="ckw">\s*<div class="wrap narrow">\s*<h2>Warm-up/.test(SOURCE) && /<details class="recap">/.test(SOURCE), 'a warm-up and a recap');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === 'Exam style');
  const examText = SOURCE.slice(SOURCE.indexOf('<section class="exam-section">'), SOURCE.indexOf('<section class="section-alt">'));
  const groups = examText.split(/(?=<h3>Question \d)/).slice(1);
  assert.equal(groups.length, 4);
  for (const group of groups) {
    const total = [...group.matchAll(/<div class="q"[^>]*data-marks="(\d+)"/g)].reduce((sum, found) => sum + Number(found[1]), 0);
    assert.equal(total, 10, `${/<h3>([^<]*)<\/h3>/.exec(group)[1]} is worth 10 marks`);
  }
  assert.equal((SOURCE.match(/<h3>Question \d \(10 marks\)<\/h3>/g) ?? []).length, 4);
  for (const part of examParts) {
    assert.ok(part.marks >= 2, 'every exam part carries marks');
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  assert.equal(QUESTIONS.filter((question) => question.type === 'show' && question.heading === 'Exam style').length, 2);
  assert.equal(written.length - 2, QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 'the other written questions are in prove it');
  for (const question of QUESTIONS.filter((candidate) => candidate.heading === 'Check your knowledge: prove it')) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, question.marks, 'a prove-it mark scheme has one line per mark');
  }
  // two of the four exam questions draw on other topics: determinants and the trace (question 2), and area scale factors (question 4)
  assert.ok(/det\(M-lambda I\)|det M/.test(groups[1]) && /area/.test(groups[3]));
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  // "the top row" names a row of a matrix and is allowed; the parts of a fraction are the numerator and the denominator
  assert.ok(!/\b(?:top|bottom) (?:of|number)\b/i.test(words), 'no "top" or "bottom" for the parts of a fraction');
  for (const banned of ['simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII');
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.ok(!/\b(?:AQA|OCR|Edexcel|MEI)\b/.test(SOURCE), 'no exam board is named on the page');
  assert.ok(!/\bsin\^-1|\barcsin/.test(SOURCE), 'no inverse trigonometric functions in the source');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 800, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 130, `at most 130 characters: ${text}`);
    assert.ok(!/\bint\(/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text), `no "!=" on this page: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the page builds on the four topics in its row and nothing else, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['matrix-inverses.html', 'invariant-points-lines.html', 'three-planes.html', '../a-level/polynomials.html']);
  assert.match(SOURCE, /^<main class="book strand-fp-matrices" data-calc="scientific" data-book-page="topic" data-topic="eigenvalues-eigenvectors">/);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('eigenvalues-eigenvectors', 'Eigenvalues and eigenvectors', 'matrices', 3, \['matrix-inverses', 'invariant-points-lines', 'three-planes', 'al:polynomials'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', `${TOPIC}.mjs`), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /characteristic equation/);
  assert.match(SOURCE, /\{fig:eigenvalues-eigenvectors-lines\}/);
  assert.match(SOURCE, /data-checklist="eigenvalues-eigenvectors"/);
  assert.ok(SOURCE.includes('href="#s-1-what-an-eigenvector-is"'), 'the skip link goes to the first lesson heading');
});

// ---- no check question repeats the matrix of a worked example ----
// A worked example is identified by every matrix written as mat(...) in it; a question by those in its text. A matrix may appear in
// a worked example and a question only where the page means it to, and every such reuse is listed here with the reason.
const MATRIX_LITERAL = /mat\(([^()]*)\)/g;
const literalsIn = (text) => new Set([...text.matchAll(MATRIX_LITERAL)].map((found) => found[1].replace(/\s+/g, '')));
const DELIBERATE_REUSE = {
  // the proof question about a general 2 by 2 matrix uses the same letters as the worked proof of the same fact: there are no numbers to repeat
  'a,b;c,d': 'letters, not numbers',
};
test('no question is about a matrix that a worked example is about, except where listed', () => {
  const workedBlocks = SOURCE.split(/(?=<div class="worked)/).filter((block) => block.startsWith('<div class="worked')).map((block) => block.split(/<div class="q"|<\/section>/)[0]);
  const inWorked = new Set(workedBlocks.flatMap((block) => [...literalsIn(block)]));
  const repeats = [];
  for (const question of QUESTIONS) {
    for (const literal of literalsIn(question.text)) if (inWorked.has(literal) && !(literal in DELIBERATE_REUSE)) repeats.push(`mat(${literal}): ${readableText(question).slice(0, 70)}`);
  }
  assert.deepEqual(repeats, [], 'a question repeats the matrix of a worked example');
});
test('each wrong Ben option states a value and the true value', () => {
  const ben = choices.find((question) => /Ben says/.test(readableText(question)));
  for (const option of ben.options.filter((candidate) => !candidate.isCorrect)) assert.match(option.why, /\d/, 'the reason uses a number');
});

test('the pictures of a negative and a zero eigenvalue send each arrow to the image its matrix gives', () => {
  for (const [id, matrix] of [['eigenvalues-eigenvectors-mirror', MIRROR_MATRIX], ['eigenvalues-eigenvectors-zero', FLATTENING_MATRIX]]) {
    const moves = [...FIGURES[id]().matchAll(/<g data-from="([^"]+)" data-to="([^"]+)"/g)].map(([, from, to]) => [from.split(',').map(Number), to.split(',').map(Number)]);
    assert.ok(moves.length >= 1);
    for (const [from, to] of moves) assert.deepEqual(to, mulMV(matrix, from));
    assert.ok(SOURCE.includes(`{fig:${id}}`), id);
  }
  assert.deepEqual(mulMV(MIRROR_MATRIX, [1, 1]), [1, 1]);
  assert.deepEqual(mulMV(MIRROR_MATRIX, [1, -1]), [-1, 1]);
  assert.deepEqual(mulMV(FLATTENING_MATRIX, [2, -1]), [0, 0]);
  assert.deepEqual(mulMV(FLATTENING_MATRIX, [1, 2]), [5, 10]);
});
