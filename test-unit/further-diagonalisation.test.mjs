// Checks for the Further Pure "Diagonalisation" page (src/pages/courses/further-pure/diagonalisation.html) that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each matrix is written in this file as its rows of numbers; the answer is found by multiplying, powering, inverting or solving with
//     the small matrix tools below, and the key on the page must be that value;
//   - an eigenvector (and so the matrix U) is not unique, so every question about U fixes the order of the eigenvalues and the size of
//     each eigenvector, or asks for a value that is the same whichever U is used (an entry of D, of U D, of a power or of an inverse);
//   - each named slip is written out here as its own number, list or matrix, and must be what the wrong answer in the page says it is.
//     No wrong answer is also a right one, and every message states the value it produces;
//   - every claim in a multiple-choice option is tested on matrices written here, and every proof that is set is tested on numbers;
//   - the page has no typed decimal answer and no decimal in its working, so nothing can change when a student rounds as they go.
// Every line of working made of numbers, matrices and column vectors is evaluated, so a line that does not add up as written fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, AXES_MATRIX, AXES_EIGENPAIRS, SETTLING_MATRIX, SETTLING_POWERS, SETTLING_LIMIT, settlingPoint } from '../src/book/further/figures/diagonalisation.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { SPLIT_POINT, AMOUNTS } from '../src/book/further/figures/diagonalisation.mjs';

const ROOT = join(import.meta.dirname, '..');
const TOPIC = 'diagonalisation';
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
/** The words of a question or a table fragment with the maths markers taken out, so the two can be compared. */
const visibleText = (text) => plain(text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/\{m:|\{|\}/g, '').replace(/\s+/g, ' ');

// ---- linear algebra, written here: nothing uses a value from the page ----
const det2 = ([[a, b], [c, d]]) => a * d - b * c;
const det3 = (m) => m[0][0] * det2([[m[1][1], m[1][2]], [m[2][1], m[2][2]]]) - m[0][1] * det2([[m[1][0], m[1][2]], [m[2][0], m[2][2]]]) + m[0][2] * det2([[m[1][0], m[1][1]], [m[2][0], m[2][1]]]);
/** The six-term permutation formula, used only to check det3. */
const permutationDet3 = (m) => m[0][0] * m[1][1] * m[2][2] + m[0][1] * m[1][2] * m[2][0] + m[0][2] * m[1][0] * m[2][1] - m[0][2] * m[1][1] * m[2][0] - m[0][0] * m[1][2] * m[2][1] - m[0][1] * m[1][0] * m[2][2];
const detOf = (m) => (m.length === 2 ? det2(m) : det3(m));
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
const diagonal = (...entries) => entries.map((entry, row) => entries.map((_, column) => (row === column ? entry : 0)));
const sameVector = (first, second) => first.length === second.length && first.every((entry, at) => close(entry, second[at]));
const sameMatrix = (first, second) => first.length === second.length && first.every((row, at) => sameVector(row, second[at]));
const isZero = (v) => v.every((entry) => entry === 0);
const power = (m, times) => { let result = identity(m.length); for (let step = 0; step < times; step += 1) result = mulMM(result, m); return result; };
/** The inverse by the adjugate: 2 by 2 and 3 by 3, with exact division at the end. */
function inverse(m) {
  const determinant = detOf(m);
  assert.notEqual(determinant, 0, 'the matrix has an inverse');
  if (m.length === 2) return [[m[1][1] / determinant, -m[0][1] / determinant], [-m[1][0] / determinant, m[0][0] / determinant]];
  const minor = (row, column) => det2(m.filter((_, at) => at !== row).map((line) => line.filter((_, at) => at !== column)));
  return m.map((_, row) => m.map((__, column) => ((row + column) % 2 === 0 ? 1 : -1) * minor(column, row) / determinant));
}
/** det(A - lambda I). */
const characteristic = (m, lambda) => detOf(minusLambda(m, lambda));
/** The whole numbers between -60 and 60 that are roots of det(A - lambda I). */
const integerEigenvalues = (m) => { const found = []; for (let lambda = -60; lambda <= 60; lambda += 1) if (characteristic(m, lambda) === 0) found.push(lambda); return found; };
/** True when det(A - lambda I) is the same polynomial as the product of (mu - lambda) over `list`, so every root is counted with its multiplicity. */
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
const roots2 = (m) => { const discriminant = trace(m) ** 2 - 4 * det2(m); return discriminant < 0 ? [] : [(trace(m) - Math.sqrt(discriminant)) / 2, (trace(m) + Math.sqrt(discriminant)) / 2]; };
/** Whether a real 2 by 2 matrix can be diagonalised over the real numbers: two real roots, or a repeated root with every vector an eigenvector. */
const canDiagonalise2 = (m) => { const discriminant = trace(m) ** 2 - 4 * det2(m); return discriminant > 0 || (discriminant === 0 && m[0][1] === 0 && m[1][0] === 0 && m[0][0] === m[1][1]); };
/** The eigenvalues of a matrix whose eigenvalues are all whole numbers, each repeated as often as it is a root, found by trying every count. */
function eigenvalueList(m) {
  const distinct = integerEigenvalues(m);
  const counts = (size) => (size === 0 ? [[]] : counts(size - 1).flatMap((rest) => [1, 2, 3].map((times) => [...rest, times])));
  for (const times of counts(distinct.length)) {
    const candidate = distinct.flatMap((lambda, at) => Array(times[at]).fill(lambda));
    if (hasEigenvaluesExactly(m, candidate)) return candidate;
  }
  throw new Error('the eigenvalues are not all whole numbers');
}
/** Whether a 3 by 3 matrix with whole-number eigenvalues can be diagonalised: the eigenvector directions add up to three. */
const canDiagonalise3 = (m) => { eigenvalueList(m); return integerEigenvalues(m).reduce((total, lambda) => total + nullity(minusLambda(m, lambda)), 0) === 3; };
/** The zero of a function that is linear in its input. */
const linearRoot = (fn) => { const atZero = fn(0); return -atZero / (fn(1) - atZero); };
const parseGrid = (key) => key.split('|').map((row) => row.split(',').map((entry) => compile(entry.trim())({})));
const fromEigenpairs = (eigenvectors, eigenvalues) => { const U = transpose(eigenvectors); return mulMM(mulMM(U, diagonal(...eigenvalues)), inverse(U)); };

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
// grid(fragment, truthRows, { 'first written form': slipRows })     a matrix, typed in the grid
const CHECKS = [];
const number = (fragment, truth, slips = {}) => CHECKS.push({ fragment, truth, slips, kind: 'number' });
const list = (fragment, truth, slips = {}) => CHECKS.push({ fragment, truth, slips, kind: 'list' });
const grid = (fragment, truth, slips = {}) => CHECKS.push({ fragment, truth, slips, kind: 'grid' });

// the matrices the page uses
const LESSON = [[7, -2], [4, 1]];
const LESSON_U = [[1, 1], [2, 1]];
const DIAG_LESSON = diagonal(3, 5);
const SQUARE_ROOT_MATRIX = [[-1, 5], [-10, 14]];
const MARKOV = [[0.7, 0.4], [0.3, 0.6]];
const FRACTION_MARKOV = scaleM([[8, 3], [2, 7]], 1 / 10);
const EXAM_FOUR = [[10, 3], [3, 2]];
const ALL_ONES_OFF = [[3, -1, -1], [-1, 3, -1], [-1, -1, 3]];
const MIXED_TWO = [[-1, 4], [-2, 5]];
const EXAM_ONE = [[4, 3], [1, 2]];
const EXAM_TWO = [[2, 0], [1, 3]];
const MAGIC_THREE = [[0, 1, 1], [1, 0, 1], [1, 1, 0]];
const QUESTION_TEN = [[11, -3], [18, -4]];
/** Reduce a polynomial in M by M^2 = trace M - det I: [constant, coefficient of M] after multiplying by M `times` more times. */
const reduceByCayleyHamilton = (traceValue, detValue, times) => { let [constant, linear] = [1, 0]; for (let step = 0; step < times; step += 1) { [constant, linear] = [-detValue * linear, constant + traceValue * linear]; } return { constant, linear }; };

// warm-up and recap
grid('Find {m:mat(2, 3; 0, 1) mat(3, 0; 1, 2)}', mulMM([[2, 3], [0, 1]], [[3, 0], [1, 2]]), { '6, 9 | 2, 5': mulMM([[3, 0], [1, 2]], [[2, 3], [0, 1]]) });
list('Find the eigenvalues of {m:mat(5, 3; 2, 4)}', integerEigenvalues([[5, 3], [2, 4]]), { '-2, -7': integerEigenvalues([[5, 3], [2, 4]]).map((value) => -value) });
grid('Find the inverse of {m:mat(2, 1; 5, 3)}', inverse([[2, 1], [5, 3]]), { '3, 1 | 5, 2': [[3, 1], [5, 2]] });
number('Find its eigenvalue', (() => { assert.ok(isEigenvector([[2, 1], [4, 2]], [1, 2], 4)); return mulMV([[2, 1], [4, 2]], [1, 2])[0]; })(), { 8: mulMV([[2, 1], [4, 2]], [1, 2])[1] });
// lesson 1
grid('has the eigenvalue {m:6} with the eigenvector', diagonal(6, 2), { '2, 0 | 0, 6': diagonal(2, 6) });
grid('Find {U D}', mulMM([[1, 2], [1, 3]], diagonal(4, 1)), { '4, 8 | 1, 3': mulMM(diagonal(4, 1), [[1, 2], [1, 3]]) });
grid('Find {U^-1}', inverse([[1, 1], [1, -1]]), { '-1, -1 | -1, 1': [[-1, -1], [-1, 1]] });
number('Find {det M}', det2(fromEigenpairs([[1, 1], [1, -1]], [5, -1])), { 4: 5 + -1 });
number('Find the trace of {M}', trace(fromEigenpairs([[1, 1], [1, -1]], [7, 4])), { 28: 7 * 4 });
grid('has the eigenvalues {2} and {5}', (() => { assert.ok(isEigenvector(QUESTION_TEN, [1, 3], 2) && isEigenvector(QUESTION_TEN, [1, 2], 5)); return [[1, 1], [3, 2]]; })(), { '1, 1 | 2, 3': [[1, 1], [2, 3]], '1, 3 | 1, 2': [[1, 3], [1, 2]] });
// lesson 2
number('bottom-right entry of {D^5}', power(diagonal(2, -3), 5)[1][1], { 243: 3 ** 5, '-15': -3 * 5 });
grid('Find {D^6}', power(diagonal(2, -1), 6), { '12, 0 | 0, -6': diagonal(2 * 6, -1 * 6), '64, 0 | 0, -1': diagonal(2 ** 6, -1) });
number('Find the top-left entry of {M^3}', (() => { const U = [[1, 1], [3, 2]]; assert.ok(sameMatrix(inverse(U), [[-2, 1], [3, -1]])); const M = mulMM(mulMM(U, diagonal(2, 5)), inverse(U)); return power(M, 3)[0][0]; })(), { 8: 2 ** 3, 375: 125 * 3 });
number('As {n} grows, {M^n} approaches a fixed matrix', (() => { assert.ok(isEigenvector(FRACTION_MARKOV, [3, 2], 1) && isEigenvector(FRACTION_MARKOV, [1, -1], 0.5)); return power(FRACTION_MARKOV, 200)[0][0]; })(), { '4/5': FRACTION_MARKOV[0][0], '1/2': 0.5 });
number('Find the first entry of {M^4 col(2, 2)}', 2 * 2 ** 4, { 16: 2 ** 4 });
// lesson 3
grid('{M=mat(1, 5; 0, 1)}. Find {M^4}', power([[1, 5], [0, 1]], 4), { '1, 5 | 0, 1': [[1, 5], [0, 1]], '1, 625 | 0, 1': [[1, 5 ** 4], [0, 1]] });
number('Use it to find the top-right entry of {M^5}', power([[2, 1], [0, 2]], 5)[0][1], { 160: 5 * 2 ** 5, 10: 5 * 2 });
number('Find the bottom-left entry of {M^7}', power([[1, 0], [-2, 1]], 7)[1][0], { 14: 14, '-128': (-2) ** 7 });
number('Find the top-right entry of {M^4}', power([[2, 1], [0, 1]], 4)[0][1], { 16: 2 ** 4, 7: 2 ** 3 - 1 });
number('For which value of {n} is the top-right entry', (() => { const found = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((n) => power([[1, 7], [0, 1]], n)[0][1] === 63); assert.equal(found.length, 1); return found[0]; })(), { 7: 7 });
// lesson 4
number('Find the trace of {M^4}', [1, 2, 3].reduce((total, lambda) => total + lambda ** 4, 0), { 1296: 6 ** 4, 24: 6 * 4 });
number('cannot be diagonalised. Find it', (() => { const found = [-3, -2, -1, 0, 1, 2, 3, 4].filter((t) => !canDiagonalise2([[2, 1], [0, t]])); assert.deepEqual(found, [2]); return found[0]; })(), { 0: 0 });
number('Find the top-left entry of {M^4}', (() => { const U = [[1, 1, 0], [1, -1, 1], [1, 0, -1]]; const D = diagonal(2, -1, -1); assert.ok(sameMatrix(mulMM(mulMM(U, D), inverse(U)), MAGIC_THREE)); assert.ok(sameMatrix(inverse(U), scaleM([[1, 1, 1], [2, -1, -1], [1, 1, -2]], 1 / 3))); return power(MAGIC_THREE, 4)[0][0]; })(), { 18: 16 + 2 });
number('Find {det(M^5)}', (() => { const eigenvalues = [1, 2, -1]; return eigenvalues.reduce((product, lambda) => product * lambda ** 5, 1); })(), { 32: 2 ** 5, '-10': -2 * 5 });
// lesson 5
number('Find the larger eigenvalue of {M^-1}', Math.max(...[4, -2].map((lambda) => 1 / lambda)), { 4: 4, '-1/2': 1 / -2 });
grid('Find {R=U (sqrt(D)) U^-1}', (() => { const U = [[2, 1], [3, 2]]; const root = mulMM(mulMM(U, diagonal(2, 4)), inverse(U)); assert.ok(sameMatrix(inverse(U), [[2, -1], [-3, 2]])); const M = mulMM(mulMM(U, diagonal(4, 16)), inverse(U)); assert.ok(sameMatrix(mulMM(root, root), M)); return root; })(), { '2, 0 | 0, 4': diagonal(2, 4), '4, 4 | 6, 8': mulMM([[2, 1], [3, 2]], diagonal(2, 4)) });
number('Then {M^3=cM-20I}', (() => { const { constant, linear } = reduceByCayleyHamilton(5, 4, 3); assert.equal(constant, -20); return linear; })(), { 25: 5 * 5 });
number('Divide it by its length', 5 / Math.hypot(5, 12), { 5: 5, '5/17': 5 / (5 + 12) });
number('M^-1=cM+dI}. Find {c}', (() => {
  // any matrix with M^2 - 6M + 8I = 0, such as the one with the eigenvalues 2 and 4; c is read from an entry that I does not touch, d from the diagonal
  const M = fromEigenpairs([[1, 1], [1, 2]], [2, 4]);
  assert.ok(sameMatrix(addMM(addMM(power(M, 2), M, -6), scaleM(identity(2), 8)), [[0, 0], [0, 0]]));
  const c = inverse(M)[0][1] / M[0][1];
  const d = inverse(M)[0][0] - c * M[0][0];
  assert.ok(sameMatrix(inverse(M), addMM(scaleM(M, c), scaleM(identity(2), d))), 'M^-1 is cM + dI for this c and d');
  assert.ok(close(d, 3 / 4));
  return c;
})(), { '1/8': 1 / 8, '3/4': 3 / 4 });
// flip it
grid('Find {M=U D U^-1}', fromEigenpairs([[1, 2], [1, 3]], [2, 5]), { '2, 5 | 4, 15': mulMM([[1, 1], [2, 3]], diagonal(2, 5)) });
number('Find the real eigenvalue of {M} that goes with it', Math.cbrt(64), { 8: Math.sqrt(64) });
number('Find the trace of {M}. Type only the number', (() => { const M = fromEigenpairs([[3, 2], [1, 1]], [2, 7]); for (let n = 1; n <= 5; n += 1) assert.ok(close(power(M, n)[0][0], 3 * 2 ** n - 2 * 7 ** n)); assert.ok(close(M[1][1], 17)); return trace(M); })(), { '-8': 3 * 2 - 2 * 7, 1: 3 - 2, 14: 2 * 7 });
number('Find {t}', (() => { const t = linearRoot((candidate) => det2([[4, candidate], [1, 5]]) - 3 * 6); assert.ok(hasEigenvaluesExactly([[4, t], [1, 5]], [3, 6])); return t; })(), { '-2': linearRoot((t) => 20 + t - 18) });
grid('Find {S}. Type it in the grid', (() => { const U = scaleM([[3, -4], [4, 3]], 1 / 5); assert.ok(sameMatrix(mulMM(transpose(U), U), identity(2))); return mulMM(mulMM(U, diagonal(50, 0)), transpose(U)); })(), { '30, 0 | 40, 0': mulMM(scaleM([[3, -4], [4, 3]], 1 / 5), diagonal(50, 0)) });
// mixed review
list('Find the eigenvalues of {mat(-1, 4; -2, 5)}', integerEigenvalues(MIXED_TWO), { '-1, -3': integerEigenvalues(MIXED_TWO).map((value) => -value) });
grid('Find {U^-1}', inverse([[3, 1], [2, 1]]), { '1, 1 | 2, 3': [[1, 1], [2, 3]] });
number('Find the top-right entry of {M^3}', (() => { assert.ok(isEigenvector(MIXED_TWO, [2, 1], 1) && isEigenvector(MIXED_TWO, [1, 1], 3)); return power(MIXED_TWO, 3)[0][1]; })(), { 64: MIXED_TWO[0][1] ** 3 });
number('Find the trace of {M^3}', 2 ** 3 + (-3) ** 3, { '-1': (2 + -3) ** 3, '-6': 2 * -3 });
number('Then {M^4=cM+dI}', (() => { const { linear } = reduceByCayleyHamilton(4, 3, 4); return linear; })(), { 13: reduceByCayleyHamilton(4, 3, 3).linear });
number('Find {det(M^-1)}', [1, 2, 3].reduce((product, lambda) => product * (1 / lambda), 1), { 6: 6 });
number('Find {y}', linearRoot((y) => 1 * 2 + 2 * y), { 1: 1, 4: 4 });
// exam style
list('(a) [2 marks] Find the eigenvalues of {m:M}', integerEigenvalues(EXAM_ONE), { '-1, -5': integerEigenvalues(EXAM_ONE).map((value) => -value) });
grid('with a bottom entry of', (() => { assert.ok(isEigenvector(EXAM_ONE, [-1, 1], 1) && isEigenvector(EXAM_ONE, [3, 1], 5)); return [[-1, 3], [1, 1]]; })(), { '-1, 1 | 3, 1': [[-1, 1], [3, 1]], '3, -1 | 1, 1': [[3, -1], [1, 1]] });
grid('(c) [5 marks] Find {m:M^3}', power(EXAM_ONE, 3), { '64, 27 | 1, 8': EXAM_ONE.map((row) => row.map((entry) => entry ** 3)), '1, 0 | 0, 125': diagonal(1, 5 ** 3) });
list('(a) [2 marks] Find the eigenvalues of {m:M}', integerEigenvalues(EXAM_TWO), { '1, 3': [1, 3] });
number('Find the bottom-left entry of {m:M^6}', power(EXAM_TWO, 6)[1][0], { 729: 3 ** 6, 793: 3 ** 6 + 2 ** 6 });
number('Find its eigenvalue', (() => { assert.ok(isEigenvector(ALL_ONES_OFF, [1, 1, 1], 1)); return mulMV(ALL_ONES_OFF, [1, 1, 1])[0]; })(), { 3: 3 });
number('Use the trace of {m:M} to find them', (() => { assert.ok(hasEigenvaluesExactly(ALL_ONES_OFF, [1, 4, 4])); return (trace(ALL_ONES_OFF) - 1) / 2; })(), { 8: trace(ALL_ONES_OFF) - 1, 16: det3(ALL_ONES_OFF) });
number('Find the trace of {m:M^5}', trace(power(ALL_ONES_OFF, 5)), { 59049: trace(ALL_ONES_OFF) ** 5, 1025: 1 + 4 ** 5 });
list('(a) [2 marks] Find the eigenvalues of {m:S}', integerEigenvalues(EXAM_FOUR), { '10, 2': [10, 2] });
grid('Use the Cayley-Hamilton equation to find', inverse(EXAM_FOUR), { '2, -3 | -3, 10': [[2, -3], [-3, 10]] });
number('Given that {m:S^3=aS+bI}', (() => { const { linear, constant } = reduceByCayleyHamilton(12, 11, 3); const S3 = power(EXAM_FOUR, 3); assert.ok(sameMatrix(S3, addMM(scaleM(EXAM_FOUR, linear), scaleM(identity(2), constant)))); return linear; })(), { 144: 12 * 12, 12: 12 });

// ---- every multiple-choice claim, in the order the page lists the options (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (fragment, claims) => MC_CHECKS.push({ fragment, claims });
const SYMMETRIC_SAMPLES = [
  [[[10, 3], [3, 2]], [[3, 1], [1, -3]]],
  [[[10, 6], [6, 5]], [[3, 2], [2, -3]]],
  [[[2, 2], [2, -1]], [[2, 1], [-1, 2]]],
  [[[3, -1], [-1, 3]], [[1, 1], [1, -1]]],
];
const dot = (first, second) => first.reduce((total, entry, at) => total + entry * second[at], 0);
mc('In a proof by induction, once the base case has been checked', [null, null, null]);
mc('Which of these matrices cannot be diagonalised?', [!canDiagonalise2([[5, 2], [0, 5]]), !canDiagonalise2([[6, 1], [2, 3]]), !canDiagonalise2([[4, 0], [0, 4]])]);
mc('Which of these is equal to {m:M^n}', (() => {
  const M = fromEigenpairs([[1, 2], [1, 1]], [3, 5]);
  assert.ok(sameMatrix(M, LESSON));
  const U = transpose([[1, 2], [1, 1]]);
  return [sameMatrix(power(M, 3), mulMM(mulMM(U, power(diagonal(3, 5), 3)), inverse(U))), sameMatrix(power(M, 3), mulMM(mulMM(power(U, 3), power(diagonal(3, 5), 3)), inverse(U))), sameMatrix(power(M, 3), power(diagonal(3, 5), 3))];
})());
mc('For large {n}, which of these decides how big', [[...Array(25).keys()].every((n) => Math.abs((-5) ** (n + 2)) > Math.abs(4 ** (n + 2))), 4 ** 10 > 5 ** 10, (-5) ** 10 + 4 ** 10 === 0]);
mc('What must the step of an induction proof show?', [null, null, null]);
mc('What can you say about it?', (() => { const sample = [[2, 1, 1], [0, 5, 1], [0, 0, 9]]; return [canDiagonalise3(sample), !canDiagonalise3(sample), !canDiagonalise3(sample)]; })());
mc('Which of these matrices cannot be diagonalised?', [!canDiagonalise3([[5, 1, 0], [0, 5, 0], [0, 0, 9]]), !canDiagonalise3([[5, 0, 0], [0, 5, 1], [0, 0, 9]]), !canDiagonalise3([[5, 0, 0], [0, 9, 0], [0, 0, 5]])]);
mc('What is true of its two eigenvectors?', [SYMMETRIC_SAMPLES.every(([m, [first, second]]) => isEigenvector(m, first, mulMV(m, first)[0] / first[0]) && isEigenvector(m, second, mulMV(m, second)[0] / second[0]) && dot(first, second) === 0), SYMMETRIC_SAMPLES.some(([, [first, second]]) => first[0] * second[1] - first[1] * second[0] === 0), SYMMETRIC_SAMPLES.some(([, [first, second]]) => dot(first, second) !== 0)]);
mc('Ana says', (() => { const M = [[4, 2], [2, 4]]; const U = [[1, 1], [-1, 1]]; const flipped = [[-1, -1], [1, -1]]; return [sameMatrix(mulMM(M, U), mulMM(U, diagonal(2, 6))) && !sameMatrix(mulMM(M, U), mulMM(U, diagonal(6, 2))), sameMatrix(mulMM(M, flipped), mulMM(flipped, diagonal(6, 2))), null]; })());
mc('Ben says', (() => { const M = [[4, 2], [0, 4]]; const cube = power(M, 3); return [sameMatrix(cube, [[64, 96], [0, 64]]) && !sameMatrix(cube, [[64, 8], [0, 64]]), sameMatrix(cube, M.map((row) => row.map((entry) => entry ** 3))), sameMatrix(cube, [[64, 2], [0, 64]])]; })());
mc('Cleo says', (() => { const M = [[6, 0], [0, 6]]; return [nullity(minusLambda(M, 6)) === 2 && canDiagonalise2(M), nullity(minusLambda(M, 6)) === 1, roots2(M).length === 0]; })());
mc('Dan says', (() => { const M = [[5, -2], [4, -1]]; const columns = [[1, 1], [2, 1]]; const rows = [[1, 2], [1, 1]]; return [sameMatrix(mulMM(M, columns), mulMM(columns, diagonal(1, 3))) && !sameMatrix(mulMM(M, rows), mulMM(rows, diagonal(1, 3))), sameMatrix(mulMM(M, rows), mulMM(rows, diagonal(3, 1))), !canDiagonalise2(M)]; })());
mc('{M} has the eigenvalues {m:1} and {m:0}. Which of these is true of', (() => { const M = fromEigenpairs([[1, 1], [1, 2]], [1, 0]); const fifth = power(M, 5); return [sameMatrix(fifth, M), sameMatrix(fifth, [[0, 0], [0, 0]]), sameMatrix(fifth, scaleM(M, 5))]; })());

// ================= the tests =================
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
/** A fraction may be written 4/5 or as frac(4, 5) in the message. */
const mentionsFraction = (message, found) => message.includes(found) || (found.includes('/') && message.includes(`frac(${found.replace('/', ', ')})`));
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => mentionsFraction(message, found));
const numbersTyped = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).sort((first, second) => first - second);
const sameList = (first, second) => first.length === second.length && first.every((value, index) => close(value, second[index], 1e-9));
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));

test('the cofactor expansion and inverse used here agree with the six-term formula and with I, and the matrix tools work', () => {
  for (const m of [[[1, 2, 3], [4, 5, 6], [7, 8, 10]], [[2, -1, 4], [0, 3, 5], [1, 1, -2]], MAGIC_THREE]) {
    assert.equal(det3(m), permutationDet3(m));
    assert.ok(sameMatrix(mulMM(m, inverse(m)), identity(3)));
  }
  assert.ok(sameMatrix(mulMM(LESSON, inverse(LESSON)), identity(2)));
  assert.equal(rank([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), 2);
  assert.equal(nullity([[0, 1], [0, 0]]), 1);
  assert.deepEqual(integerEigenvalues(LESSON), [3, 5]);
  assert.ok(!canDiagonalise2([[5, 1], [0, 5]]) && canDiagonalise2([[3, 0], [0, 3]]) && canDiagonalise2([[1, 2], [3, 2]]));
  assert.ok(canDiagonalise3([[2, 1, 0], [0, 3, 1], [0, 0, 5]]) && !canDiagonalise3([[2, 1, 0], [0, 2, 0], [0, 0, 3]]) && canDiagonalise3([[1, 2, 2], [2, 1, 2], [2, 2, 1]]));
  assert.deepEqual(reduceByCayleyHamilton(5, 4, 2), { constant: -4, linear: 5 });
  assert.deepEqual(reduceByCayleyHamilton(5, 4, 3), { constant: -20, linear: 21 });
});

test('every typed question has a truth in the table, and the keys are that truth', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table, in page order');
  CHECKS.forEach((check, index) => {
    const question = typed[index];
    const label = `question ${index + 1} (${check.fragment})`;
    assert.ok(visibleText(question.text).includes(visibleText(check.fragment)), `${label}: the table is about the question on the page`);
    assert.ok(question.keys.length > 0, `${label}: has keys`);
    if (check.kind === 'number') {
      assert.equal(question.mode, 'value', label);
      for (const key of question.keys) assert.ok(close(compile(key)({}), check.truth, 1e-9) || Math.abs(compile(key)({}) - check.truth) < 1e-6, `${label}: key ${key} is ${check.truth}`);
    } else if (check.kind === 'list') {
      assert.equal(question.mode, 'value', label);
      for (const key of question.keys) assert.ok(sameList(numbersTyped(key), [...check.truth].sort((first, second) => first - second)), `${label}: key ${key} is the values ${check.truth}`);
      const permutations = (items) => (items.length <= 1 ? [items] : items.flatMap((item, at) => permutations([...items.slice(0, at), ...items.slice(at + 1)]).map((rest) => [item, ...rest])));
      for (const order of permutations(check.truth)) for (const joiner of [', ', ' or ']) assert.ok(matches(order.join(joiner), question.keys, 'value'), `${label}: ${order.join(joiner)} is accepted`);
    } else {
      assert.equal(question.mode, 'matrix', label);
      assert.ok(question.rows === check.truth.length && question.cols === check.truth[0].length, `${label}: the grid is ${check.truth.length} by ${check.truth[0].length}`);
      for (const key of question.keys) assert.ok(sameMatrix(parseGrid(key), check.truth), `${label}: key ${key} is the matrix ${JSON.stringify(check.truth)}`);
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
          assert.ok(Math.abs(compile(value)({}) - slip) < 1e-9, `${label}: the slip ${value} is ${slip}`);
          assert.ok(!close(slip, check.truth, 1e-9), `${label}: the slip ${value} differs from the truth`);
        } else if (check.kind === 'list') {
          assert.ok(sameList(numbersTyped(value), [...slip].sort((first, second) => first - second)), `${label}: the slip ${value} is the values ${slip}`);
          assert.ok(!sameList(numbersTyped(value), [...check.truth].sort((first, second) => first - second)), `${label}: the slip differs from the truth`);
        } else {
          assert.ok(sameMatrix(parseGrid(value), slip), `${label}: the slip ${value} is ${JSON.stringify(slip)}`);
          assert.ok(!sameMatrix(slip, check.truth), `${label}: the slip differs from the truth`);
        }
      }
    }
  });
});

test('the unique-answer design: a different valid U gives the same answer to every question that asks for a matrix product or power', () => {
  // U is not unique: scale a column or swap the columns (with D swapped to match) and M, a power of M and U D U^-1 stay the same
  const M = LESSON;
  const variants = [[[1, 2], [1, 1]], [[2, 4], [1, 1]], [[1, 2], [-3, -3]], [[1, 1], [1, 2]]];
  for (const columns of variants) {
    const U = transpose(columns);
    const D = diagonal(...columns.map((column) => mulMV(M, column)[0] / column[0]));
    assert.ok(sameMatrix(mulMM(mulMM(U, D), inverse(U)), M), 'every valid U gives the same M');
    assert.ok(sameMatrix(mulMM(mulMM(U, power(D, 4)), inverse(U)), power(M, 4)), 'and the same M^4');
  }
});

test('the numbers quoted in wrong-answer messages and reasons are true', () => {
  assert.deepEqual(mulMM(mulMM(LESSON_U, diagonal(9, 25)), [[-1, 1], [2, -1]]), [[41, -16], [32, -7]]);
  assert.deepEqual(power(LESSON, 2), [[41, -16], [32, -7]]);
  assert.deepEqual(power(LESSON, 4), [[1169, -544], [1088, -463]]);
  assert.deepEqual(power(LESSON, 3), [[223, -98], [196, -71]]);
  assert.deepEqual(power([[0, 3], [2, 1]], 5), [[78, 165], [110, 133]]);
  assert.deepEqual(power([[5, 4], [1, 2]], 2), [[29, 28], [7, 8]]);
  assert.deepEqual(power([[5, 4], [1, 2]], 3), [[173, 172], [43, 44]]);
  assert.deepEqual(power([[4, 2], [0, 4]], 3), [[64, 96], [0, 64]]);
  assert.deepEqual(power([[5, 1], [0, 5]], 2), [[25, 10], [0, 25]]);
  assert.deepEqual(power([[5, 1], [0, 5]], 3), [[125, 75], [0, 125]]);
  // the faded Cayley-Hamilton example: trace 9, determinant 18, and 9I - M gives the inverse
  assert.ok(sameMatrix(mulMM([[5, 1], [2, 4]], scaleM([[4, -1], [-2, 5]], 1 / 18)), identity(2)));
  assert.ok(sameMatrix(addMM(addMM(power([[5, 1], [2, 4]], 2), scaleM([[5, 1], [2, 4]], -9)), scaleM(identity(2), 18)), [[0, 0], [0, 0]]));
  assert.deepEqual(power([[1, 0], [3, 1]], 3), [[1, 0], [9, 1]]);
  assert.equal(3 ** 10, 59049);
  assert.equal(5 ** 10, 9765625);
  assert.ok(3 ** 10 / 5 ** 10 < 0.01);
  assert.equal(4 ** 10, 1048576);
  assert.equal(6 ** 3, 216);
  assert.equal(4 * 216, 864);
  assert.equal((1 + 864) / 5, 173);
  assert.ok(sameMatrix(mulMM(mulMM([[1, 4], [-1, 1]], diagonal(1, 6)), inverse([[1, 4], [-1, 1]])), [[5, 4], [1, 2]]));
  assert.ok(sameMatrix(mulMM(mulMM(scaleM([[3, -4], [4, 3]], 1 / 5), diagonal(50, 0)), transpose(scaleM([[3, -4], [4, 3]], 1 / 5))), [[18, 24], [24, 32]]));
  assert.deepEqual(mulMM(scaleM([[3, -4], [4, 3]], 1 / 5), diagonal(50, 0)).map((row) => row.map((entry) => Math.round(entry))), [[30, 0], [40, 0]]);
  assert.ok(sameMatrix(inverse([[1, 4], [-1, 1]]), scaleM([[1, -4], [1, 1]], 1 / 5)));
  // M^n for the symmetric and the Markov examples
  assert.ok(sameMatrix(power(MARKOV, 400), scaleM([[4, 4], [3, 3]], 1 / 7)));
  assert.ok(sameMatrix(inverse([[7, -2], [4, 1]]), scaleM([[1, 2], [-4, 7]], 1 / 15)));
  assert.ok(sameMatrix(fromEigenpairs([[1, 1], [1, 2]], [4, 9]), SQUARE_ROOT_MATRIX));
  assert.ok(sameMatrix(mulMM([[1, 1], [-2, 4]], [[1, 1], [-2, 4]]), SQUARE_ROOT_MATRIX));
  // Cayley-Hamilton for the lesson matrix
  assert.deepEqual(addMM(addMM(power(LESSON, 2), LESSON, -8), scaleM(identity(2), 15)), [[0, 0], [0, 0]]);
  assert.deepEqual(addMM(scaleM(LESSON, 49), scaleM(identity(2), -120)), power(LESSON, 3));
  // the orthogonal diagonalisation
  const S = [[2, 2], [2, -1]];
  const U = scaleM([[2, -1], [1, 2]], 1 / Math.sqrt(5));
  assert.ok(sameMatrix(mulMM(mulMM(U, diagonal(3, -2)), transpose(U)), S));
  assert.ok(sameMatrix(mulMM(transpose(U), U), identity(2)));
  assert.ok(sameMatrix(mulMM(mulMM(scaleM([[4, -3], [3, 4]], 1 / 5), diagonal(25, 0)), transpose(scaleM([[4, -3], [3, 4]], 1 / 5))), [[16, 12], [12, 9]]));
  assert.ok(sameMatrix(mulMM(mulMM([[2, 1], [1, 1]], diagonal(1, 5)), inverse([[2, 1], [1, 1]])), [[-3, 8], [-4, 9]]));
  // the worked 3 by 3 diagonalisations
  const UPPER = [[2, 1, 0], [0, 3, 1], [0, 0, 5]];
  assert.ok(isEigenvector(UPPER, [1, 0, 0], 2) && isEigenvector(UPPER, [1, 1, 0], 3) && isEigenvector(UPPER, [1, 3, 6], 5));
  assert.equal(det3([[1, 1, 1], [0, 1, 3], [0, 0, 6]]), 6);
  const ALL_SAME_ROW_SUM = [[1, 2, 2], [2, 1, 2], [2, 2, 1]];
  assert.ok(hasEigenvaluesExactly(ALL_SAME_ROW_SUM, [5, -1, -1]));
  assert.equal(det3(ALL_SAME_ROW_SUM), 5);
  assert.equal(det3([[1, 1, 1], [1, -1, 0], [1, 0, -1]]), 3);
  assert.ok(sameMatrix(inverse([[1, 1, 1], [1, -1, 0], [1, 0, -1]]), scaleM([[1, 1, 1], [1, -2, 1], [1, 1, -2]], 1 / 3)));
  assert.equal(power(ALL_SAME_ROW_SUM, 2)[0][0], (5 ** 2 + 2 * (-1) ** 2) / 3);
  assert.equal(nullity(minusLambda([[2, 1, 0], [0, 2, 0], [0, 0, 3]], 2)), 1);
  assert.equal(nullity(minusLambda(ALL_ONES_OFF, 4)), 2);
  assert.equal(det2(power(LESSON, 2)), 15 ** 2);
  assert.equal(trace(power(LESSON, 2)), 3 ** 2 + 5 ** 2);
  assert.deepEqual(power([[7, 4], [3, 6]].map((row) => row.map((entry) => entry / 10)), 1), MARKOV);
  assert.deepEqual(mulMM(mulMM([[4, 1], [3, -1]], diagonal(1, 0.3)), inverse([[4, 1], [3, -1]])).map((row) => row.map((entry) => Math.round(entry * 100) / 100)), MARKOV);
  assert.deepEqual(mulMM([[11, -3], [18, -4]], [[1, 1], [3, 2]]), mulMM([[1, 1], [3, 2]], diagonal(2, 5)));
  // Ana, Ben, Cleo, Dan
  assert.deepEqual(mulMM([[4, 2], [2, 4]], [[1, 1], [-1, 1]]), [[2, 6], [-2, 6]]);
  assert.deepEqual(mulMM([[1, 1], [-1, 1]], diagonal(6, 2)), [[6, 2], [-6, 2]]);
  assert.deepEqual(mulMM([[5, -2], [4, -1]], [[1, 2], [1, 1]]), [[3, 8], [3, 7]]);
  assert.deepEqual(mulMM([[1, 2], [1, 1]], diagonal(1, 3)), [[1, 6], [1, 3]]);
  assert.deepEqual(mulMM([[5, -2], [4, -1]], [[1, 1], [2, 1]]), mulMM([[1, 1], [2, 1]], diagonal(1, 3)));
  // the quoted multiples and the sums in the flip-it and exam messages
  assert.equal(5 ** 4, 625);
  assert.equal((-2) ** 7, -128);
  assert.equal(729 - 64, 665);
  assert.equal(1 + 1024 + 1024, 2049);
  assert.equal(9 ** 5, 59049);
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table, in page order');
  MC_CHECKS.forEach((check, index) => {
    const question = choices[index];
    assert.ok(visibleText(question.text).includes(visibleText(check.fragment)), `${check.fragment}: the table is about question ${index + 1}`);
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

test('the claims in the proof questions are true: tested with numbers', () => {
  // M^2 = U D^2 U^-1, M U = U D, and M^n = U D^n U^-1 for several matrices, several n, and different choices of U
  for (const [vectors, eigenvalues] of [[[[1, 2], [1, 1]], [3, 5]], [[[1, 1], [1, -1]], [6, 2]], [[[2, 1], [1, 1]], [1, 5]], [[[3, 2], [1, 1]], [-2, 4]]]) {
    const U = transpose(vectors);
    const D = diagonal(...eigenvalues);
    const M = mulMM(mulMM(U, D), inverse(U));
    assert.ok(sameMatrix(mulMM(M, U), mulMM(U, D)), 'M U = U D');
    assert.ok(close(det2(M), det2(D)), 'det M = det D');
    assert.ok(sameMatrix(mulMM(mulMM(U, scaleM(identity(2), 7)), inverse(U)), scaleM(identity(2), 7)), 'U (7I) U^-1 = 7I');
    for (const n of [1, 2, 3, 4, 5, 6]) assert.ok(sameMatrix(power(M, n), mulMM(mulMM(U, power(D, n)), inverse(U))), `M^${n} = U D^${n} U^-1`);
  }
  // symmetric matrices: eigenvectors for different eigenvalues are at right angles, and (S v1) . v2 is lambda1 (v1 . v2) and lambda2 (v1 . v2)
  for (const [S, [first, second]] of SYMMETRIC_SAMPLES) {
    const lambda1 = mulMV(S, first)[0] / first[0];
    const lambda2 = mulMV(S, second)[0] / second[0];
    assert.notEqual(lambda1, lambda2);
    assert.ok(close(dot(mulMV(S, first), second), lambda1 * dot(first, second)));
    assert.ok(close(dot(first, mulMV(S, second)), lambda2 * dot(first, second)));
    assert.ok(close(dot(mulMV(S, first), second), dot(first, mulMV(S, second))), 'S is symmetric, so S moves across the dot product');
    assert.ok(close(dot(first, second), 0));
  }
  // the exam induction: the formula for M^n, and its step, tested for several n
  for (let n = 1; n <= 8; n += 1) assert.ok(sameMatrix(power(EXAM_TWO, n), [[2 ** n, 0], [3 ** n - 2 ** n, 3 ** n]]));
  for (let n = 1; n <= 8; n += 1) assert.ok(sameMatrix(power(LESSON, n), [[2 * 5 ** n - 3 ** n, 3 ** n - 5 ** n], [2 * 5 ** n - 2 * 3 ** n, 2 * 3 ** n - 5 ** n]]));
  for (let n = 1; n <= 8; n += 1) {
    assert.ok(sameMatrix(power([[1, 2], [0, 1]], n), [[1, 2 * n], [0, 1]]));
    assert.ok(sameMatrix(power([[5, 1], [0, 5]], n), [[5 ** n, n * 5 ** (n - 1)], [0, 5 ** n]]));
    assert.ok(sameMatrix(power([[1, 0], [3, 1]], n), [[1, 0], [3 * n, 1]]));
    assert.ok(sameMatrix(power([[1, 4], [0, 1]], n), [[1, 4 * n], [0, 1]]));
    assert.ok(sameMatrix(power([[2, 1], [0, 2]], n), [[2 ** n, n * 2 ** (n - 1)], [0, 2 ** n]]));
    assert.ok(sameMatrix(power([[2, 1], [0, 1]], n), [[2 ** n, 2 ** n - 1], [0, 1]]));
    assert.ok(sameMatrix(power([[1, 7], [0, 1]], n), [[1, 7 * n], [0, 1]]));
    assert.ok(sameMatrix(power([[1, 0], [-2, 1]], n), [[1, 0], [-2 * n, 1]]));
  }
  // exam 3(c): M - 4I has every row the same, so a plane of eigenvectors, and (1, 1, 1) is not in it
  assert.deepEqual(minusLambda(ALL_ONES_OFF, 4), [[-1, -1, -1], [-1, -1, -1], [-1, -1, -1]]);
  assert.ok(isEigenvector(ALL_ONES_OFF, [1, -1, 0], 4) && isEigenvector(ALL_ONES_OFF, [1, 0, -1], 4) && isEigenvector(ALL_ONES_OFF, [1, 1, 1], 1));
  assert.notEqual(det3([[1, 1, 1], [-1, 0, 1], [0, -1, 1]]), 0);
  // exam 4(b)
  assert.ok(isEigenvector(EXAM_FOUR, [3, 1], 11) && isEigenvector(EXAM_FOUR, [1, -3], 1) && dot([3, 1], [1, -3]) === 0);
  // the size of eigenvalues decides: 5^n beats 4^n and 3^n for large n, and 0.3^n goes to zero
  assert.ok(5 ** 20 > 1000 * 3 ** 20 && 0.3 ** 30 < 1e-15);
  // the real eigenvalue of M with M^3 eigenvalue 64, and Cayley-Hamilton's c and d
  assert.equal(Math.cbrt(64), 4);
  assert.deepEqual(reduceByCayleyHamilton(4, 3, 3), { constant: -12, linear: 13 });
  assert.deepEqual(reduceByCayleyHamilton(4, 3, 4), { constant: -39, linear: 40 });
  assert.deepEqual(reduceByCayleyHamilton(12, 11, 3), { constant: -132, linear: 133 });
  assert.deepEqual(reduceByCayleyHamilton(5, 4, 3), { constant: -20, linear: 21 });
  const inverseOfSix = { c: -1 / 8, d: 6 / 8 };
  const M = [[2, 0], [0, 4]];
  assert.ok(sameMatrix(mulMM(M, addMM(scaleM(M, inverseOfSix.c), scaleM(identity(2), inverseOfSix.d))), identity(2)), 'M^2-6M+8I=0 gives M^-1 = -M/8 + 3I/4 (tested on a matrix with the eigenvalues 2 and 4)');
});

test('the figures show the lesson matrices: every labelled point is recomputed here, and each dashed line is kept in place by the matrix', () => {
  const axes = FIGURES['diagonalisation-axes']();
  assert.ok(axes.includes('<svg') && axes.includes('<title') && axes.includes('<desc'));
  assert.deepEqual(AXES_MATRIX, LESSON);
  for (const [lambda, vector] of AXES_EIGENPAIRS) assert.ok(isEigenvector(AXES_MATRIX, vector, lambda));
  assert.deepEqual(mulMV(LESSON, [1, 2]), [3, 6]);
  assert.deepEqual(mulMV(LESSON, [1, 1]), [5, 5]);
  for (const text of ['v_1', 'Mv_1', 'v_2', 'Mv_2', 'y = 2x', 'y = x', '(1, 2)', '(3, 6)', '(1, 1)', '(5, 5)']) assert.ok(axes.includes(text), `the first figure says ${text}`);
  const settling = FIGURES['diagonalisation-settling']();
  assert.ok(settling.includes('<svg') && settling.includes('<title') && settling.includes('<desc'));
  assert.ok(sameMatrix(SETTLING_MATRIX, MARKOV));
  assert.deepEqual(SETTLING_POWERS, [0, 1, 2]);
  assert.ok(sameVector(settlingPoint(0), [1, 0]) && sameVector(settlingPoint(1), [0.7, 0.3]) && sameVector(settlingPoint(2), [0.61, 0.39]));
  // every point stays on x + y = 1, and each step cuts the distance to the limit to three tenths
  for (const times of SETTLING_POWERS) assert.ok(close(settlingPoint(times)[0] + settlingPoint(times)[1], 1));
  assert.ok(sameVector(SETTLING_LIMIT, [4 / 7, 3 / 7]) && sameVector(mulMV(MARKOV, SETTLING_LIMIT), SETTLING_LIMIT));
  for (const times of [0, 1]) assert.ok(close(settlingPoint(times + 1)[0] - SETTLING_LIMIT[0], 0.3 * (settlingPoint(times)[0] - SETTLING_LIMIT[0])));
  for (const text of ['p_0', 'p_1', 'p_2', 'limit', 'x + y = 1']) assert.ok(settling.includes(text), `the second figure says ${text}`);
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
        const numerator = asNumber(expression());
        if (!isSymbol(',')) throw new Skip();
        position += 1;
        result = numerator / asNumber(expression());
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
  assert.ok(withVectors > 60, `many lines with matrices and column vectors are checked (${withVectors})`);
});

test('nothing on the page depends on how a student rounds: no decimal number in the working or in a key', () => {
  for (const found of SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)) assert.ok(!/\d\.\d/.test(found[1]), `no decimal in the working: ${found[1]}`);
  for (const question of typed) for (const key of question.keys) assert.ok(!/\d\.\d/.test(key), `the key ${key} is a whole number or a fraction`);
  // a fraction that does not end as a decimal within three places is only ever asked for as a fraction, so no rounding can enter
  for (const question of typed) for (const key of question.keys) for (const found of key.matchAll(/(-?\d+)\/(\d+)/g)) {
    const value = Number(found[1]) / Number(found[2]);
    if (!close(value * 1000, Math.round(value * 1000))) assert.ok(/as a fraction|fractions like/.test(readableText(question).replace(/TYPED/g, '') + question.text), `${found[0]} is asked for as a fraction: ${readableText(question)}`);
  }
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(choices.length, 13, 'multiple-choice questions');
  assert.equal(written.length, 7, 'written show-that questions');
  assert.equal(typed.length, 52, 'typed questions');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const countUnder = (heading) => QUESTIONS.filter((question) => question.heading === heading).length;
  for (const heading of ['what diagonalising means', 'high powers of a matrix', 'power formulae by induction', 'bigger matrices, and when it works', 'inverses, square roots, Cayley-Hamilton and symmetric matrices']) assert.ok(countUnder(`Check your knowledge: ${heading}`) >= 6, `${heading}: at least 6 questions`);
  assert.equal(countUnder('Warm-up: what do you remember?'), 5);
  assert.equal(countUnder('Check your knowledge: prove it'), 4);
  assert.equal(countUnder('Check your knowledge: flip it'), 5);
  assert.equal(countUnder('Spot the mistake'), 4);
  assert.equal(countUnder('Check your knowledge: mixed review'), 8);
  assert.equal(countUnder('Exam style'), 14);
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
  for (const question of QUESTIONS.filter((candidate) => candidate.heading === 'Check your knowledge: prove it')) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, question.marks, 'a prove-it mark scheme has one line per mark');
  }
});

test('one letter has one meaning: the names the page fixes are used the same way throughout', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  // the letters the page fixes are named once in the first key box or lesson and never redefined
  assert.ok(!/\blet \{m:U\} be/i.test(words));
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  // D is only ever a diagonal matrix: wherever D is set equal to a matrix, that matrix is diagonal
  for (const text of shorthand) for (const found of text.matchAll(/(?<!\w )(?<!\w)D=mat\(([^()]*)\)/g)) {
    if (/[a-z]/.test(found[1])) continue;
    const rows = found[1].split(';').map((row) => row.split(',').map((entry) => compile(entry.trim())({})));
    assert.ok(rows.every((row, at) => row.every((entry, column) => at === column || entry === 0)), `D is diagonal: ${text}`);
  }
  // I is only ever the identity: wherever it is set equal to a matrix, that matrix is the identity
  for (const text of shorthand) for (const found of text.matchAll(/(?<![\w+\-*] ?)I=mat\(([^()]*)\)/g)) assert.equal(found[1].replace(/\s/g, ''), '1,0;0,1');
  // U is only ever a matrix of eigenvectors, never a unit vector or a number: it is never set equal to a plain number or a column
  for (const text of shorthand) assert.ok(!/(?<!\w )(?<!\w)U=(?:col|\d)/.test(text), `U is a matrix: ${text}`);
  // the symmetric matrix is S throughout its lesson and the other matrices are M, so S is never a square-root or a sum
  assert.ok(!/\bS=sqrt/.test(SOURCE));
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  assert.ok(!/\b(?:top|bottom) (?:of|number)\b/i.test(words), 'no "top" or "bottom" for the parts of a fraction');
  for (const banned of ['simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII');
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.ok(!/\b(?:AQA|OCR|Edexcel|MEI)\b/.test(SOURCE), 'no exam board is named on the page');
  assert.ok(!/\bsin\^-1|\barcsin/.test(SOURCE), 'no inverse trigonometric functions in the source');
  assert.ok(!/@/.test(SOURCE), 'no email address');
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

test('the page builds on the two topics in its row and nothing else, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['eigenvalues-eigenvectors.html', 'induction.html']);
  assert.match(SOURCE, /^<main class="book strand-fp-matrices" data-calc="scientific" data-book-page="topic" data-topic="diagonalisation">/);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('diagonalisation', 'Diagonalisation', 'matrices', 3, \['eigenvalues-eigenvectors', 'induction'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', `${TOPIC}.mjs`), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /Cayley-Hamilton/);
  assert.match(SOURCE, /\{fig:diagonalisation-axes\}/);
  assert.match(SOURCE, /\{fig:diagonalisation-settling\}/);
  assert.match(SOURCE, /data-checklist="diagonalisation"/);
  assert.ok(SOURCE.includes('href="#s-1-what-diagonalising-means"'), 'the skip link goes to the first lesson heading');
});

// ---- this page and eigenvalues-eigenvectors share no matrix that is not a diagonal matrix or an identity ----
const isDiagonalOrIdentity = (rows) => rows.every((row, at) => row.every((entry, column) => at === column || entry === '0'));
const matricesOf = (text) => [...text.matchAll(/mat\(([^()]*)\)/g)]
  .map((found) => found[1].split(';').map((row) => row.split(',').map((entry) => entry.trim())))
  .filter((rows) => rows.length > 1 && !isDiagonalOrIdentity(rows))
  .map((rows) => rows.map((row) => row.join(',')).join(';'));
test('this page shares no non-diagonal matrix with eigenvalues-eigenvectors', () => {
  const sibling = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'eigenvalues-eigenvectors.html'), 'utf8');
  const siblingMatrices = new Set(matricesOf(sibling));
  assert.ok(siblingMatrices.size > 10, 'the sibling page has matrices to compare with');
  assert.deepEqual([...new Set(matricesOf(SOURCE))].filter((matrix) => siblingMatrices.has(matrix)), []);
});

// ---- no check question repeats the matrix of a worked example ----
const MATRIX_LITERAL = /mat\(([^()]*)\)/g;
const literalsIn = (text) => new Set([...text.matchAll(MATRIX_LITERAL)].map((found) => found[1].replace(/\s+/g, '')));
const DELIBERATE_REUSE = {
  // the diagonal matrix 3, 0 / 0, 5 and the lesson U are the worked example's own; a check question may quote D for the matrix it names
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

test('the split point is made of the two amounts, and the matrix stretches each amount by its eigenvalue', () => {
  const movesIn = (id) => [...FIGURES[id]().matchAll(/<g data-from="([^"]+)" data-to="([^"]+)"/g)].map(([, from, to]) => [from.split(',').map(Number), to.split(',').map(Number)]);
  const before = movesIn('diagonalisation-split');
  const after = movesIn('diagonalisation-stretched');
  assert.deepEqual(before.at(-1)[1], SPLIT_POINT);
  assert.deepEqual(after.at(-1)[1], mulMV(LESSON, SPLIT_POINT));
  assert.deepEqual(before[0][1], [AMOUNTS[0] * 1, AMOUNTS[0] * 2]);
  assert.deepEqual(after[0][1], mulMV(LESSON, before[0][1]));
  for (const id of ['diagonalisation-split', 'diagonalisation-stretched']) assert.ok(SOURCE.includes(`{fig:${id}}`), id);
});
