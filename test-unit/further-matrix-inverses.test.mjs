// Checks for the Further Pure "Inverse matrices" page (src/pages/courses/further-pure/matrix-inverses.html)
// that a general test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here from the matrices printed in the question,
// with a solver written for this file that shares nothing with the page's method (the swap-and-negate formula and the
// cofactor method): an inverse is found by Gauss-Jordan elimination with partial pivoting, a determinant by elimination, and
// both are checked against the rules the page teaches. Unknown entries are found by scanning candidate values and keeping the
// ones that make the statement true. Every wrong answer that has its own message is shown to be the value its named slip gives
// (each slip is written out again here), and every sum, product, determinant, inverse and matrix equation written in a hint,
// message, solution or mark scheme is worked out again (the evaluator below reads dmat(...), abs(...) and M^(-1)).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES, WORKED, SIGNS, EXAMPLE, SWAPS } from '../src/book/further/figures/matrix-inverses.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'matrix-inverses.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
const transpose = (a) => a[0].map((_, j) => a.map((row) => row[j]));
const apply = (M, point) => M.map((row) => row.reduce((sum, x, k) => sum + x * point[k], 0));
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
const add = (a, b) => a.map((row, i) => row.map((x, j) => x + b[i][j]));

/** The determinant of a square matrix by Gaussian elimination with partial pivoting. */
function det(M) {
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
/** The inverse by Gauss-Jordan elimination, or null for a singular matrix. */
function inverse(M) {
  const n = M.length;
  const work = M.map((row, i) => [...row, ...identity(n)[i]]);
  for (let c = 0; c < n; c += 1) {
    let pivot = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(work[r][c]) > Math.abs(work[pivot][c])) pivot = r;
    if (Math.abs(work[pivot][c]) < 1e-12) return null;
    [work[pivot], work[c]] = [work[c], work[pivot]];
    const lead = work[c][c];
    work[c] = work[c].map((x) => x / lead);
    for (let r = 0; r < n; r += 1) {
      if (r === c) continue;
      const factor = work[r][c];
      work[r] = work[r].map((x, k) => x - factor * work[c][k]);
    }
  }
  return cleaned(work.map((row) => row.slice(n)));
}
const submatrix = (M, i, j) => M.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));
const minorOf = (M, i, j) => det(submatrix(M, i, j));
const cofactorOf = (M, i, j) => ((i + j) % 2 === 0 ? 1 : -1) * minorOf(M, i, j);
const cofactorMatrix = (M) => M.map((row, i) => row.map((_, j) => cofactorOf(M, i, j)));
const minorMatrix = (M) => M.map((row, i) => row.map((_, j) => minorOf(M, i, j)));

// the named slips for a 2 by 2 inverse, each written out from what a student does wrong
const slip = {
  keepDiagonal: (A) => scaleBy(1 / det(A), [[A[0][0], -A[0][1]], [-A[1][0], A[1][1]]]),
  keepSigns: (A) => scaleBy(1 / det(A), [[A[1][1], A[0][1]], [A[1][0], A[0][0]]]),
  noDivide: (A) => [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]],
  timesDet: (A) => scaleBy(det(A), [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]]),
  swapBC: (A) => scaleBy(1 / det(A), [[A[1][1], A[1][0]], [A[0][1], A[0][0]]]),
  wrongDetSign: (A) => scaleBy(-1 / det(A), [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]]),
};
const SLIP_WORDS = {
  keepDiagonal: /where they were/,
  keepSigns: /did not change the signs/,
  noDivide: /left out the division by the determinant/,
  timesDet: /multiplied by the determinant/,
  swapBC: /in place of changing their signs/,
  wrongDetSign: /determinant the wrong way round/,
};

/** Reading numbers and matrices out of the page. */
const keyEntry = (text) => Function(`return (${text.trim()});`)();
const keyMatrix = (key) => key.split('|').map((row) => row.split(',').map(keyEntry));
const listNumbers = (key) => key.split(/,| or | and /).map((part) => keyEntry(part)).sort((p, q) => p - q);
/** Every `mat(...)` in a text, worked out by the evaluator below. Letters left in them are replaced from `unknowns`. */
function matricesIn(text, unknowns = {}) {
  const found = [...text.matchAll(/\bmat\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g)];
  assert.ok(found.length > 0, `no matrix in ${text}`);
  return found.map((one) => {
    const filled = one[1].replace(/\b([a-z])\b/g, (whole, letter) => { assert.ok(letter in unknowns, `unknown ${letter} in ${text}`); return `(${unknowns[letter]})`; });
    return evaluate(`mat(${filled})`);
  });
}
const questionMatrices = (question, unknowns) => matricesIn(decode(question.text), unknowns);
const optionMatrix = (html) => matricesIn(decode(html))[0];
/** Scan candidate values for an unknown and keep the ones where the statement is true. */
const candidates = Array.from({ length: 321 }, (_, i) => (i - 160) / 4);
const solutions = (statement) => candidates.filter((value) => { try { return statement(value); } catch { return false; } });

// ---------------------------------------------------------------- checking one question against its slips
const covered = new Set();
const nameOf = (question) => plain(question.text).slice(0, 60);
function expectValue(question, answer, slips = []) {
  covered.add(question);
  const name = nameOf(question);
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
  const name = nameOf(question);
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
  const name = nameOf(question);
  assert.equal(question.mode, 'matrix', name);
  assert.equal(question.rows, answer.length, `${name}: rows`);
  assert.equal(question.cols, answer[0].length, `${name}: columns`);
  for (const key of question.keys) assert.ok(sameMatrix(keyMatrix(key), answer), `${name}: key "${key}" is not ${JSON.stringify(answer)}`);
  assert.equal(question.wrongs.length, slips.length, `${name}: wrong answers against slips`);
  slips.forEach(([value, wording], i) => {
    assert.ok(sameMatrix(keyMatrix(question.wrongs[i].value), value), `${name}: the wrong answer "${question.wrongs[i].value}" is not the slip ${JSON.stringify(value)}`);
    assert.ok(!sameMatrix(value, answer), `${name}: a slip equals the answer`);
    assert.match(plain(question.wrongs[i].message), wording, `${name}: the message names the slip`);
  });
}
const onlyRight = (question) => { const right = question.options.filter((option) => option.correct); assert.equal(right.length, 1, 'one right option'); return right[0]; };
/** A multiple-choice question whose options are matrices: the right option is exactly the ones that pass `test`. */
function expectMatrixOptions(question, test) {
  covered.add(question);
  assert.equal(question.options.length, 3);
  for (const option of question.options) assert.equal(test(optionMatrix(option.html)), option.correct, `option ${option.html}`);
}
/** The inverse of the first matrix in a question, typed in a grid, with its named slips. */
function gridInverse(fragment, slipNames, unknowns) {
  const question = find(fragment);
  const M = questionMatrices(question, unknowns)[0];
  expectMatrix(question, inverse(M), slipNames.map((name) => [slip[name](M), SLIP_WORDS[name]]));
  return M;
}
/** One entry of the inverse of the first matrix in a question, with its named slips. */
function entryInverse(fragment, i, j, slipNames) {
  const question = find(fragment);
  const M = questionMatrices(question)[0];
  expectValue(question, inverse(M)[i][j], slipNames.map((name) => [slip[name](M)[i][j], SLIP_WORDS[name]]));
}
const reflectionMatrix = (image10, image01) => transpose([image10, image01]);
/** Two numbers, points or matrices are equal to within rounding. */
const closeTo = (a, b) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => closeTo(x, b[i])) : near(a, b));
const assertClose = (actual, expected, message) => assert.ok(closeTo(actual, expected), message ?? `${JSON.stringify(actual)} is not ${JSON.stringify(expected)}`);

// ================================================================ the solver, checked against the rules the page teaches
test('the solver: the inverse is two-sided, agrees with the swap-and-negate formula and the cofactor method, and the rules for products and inverses hold', () => {
  const values = [-3, -1, 0, 2, 4];
  let invertible = 0;
  for (const a of values) for (const b of values) for (const c of values) for (const d of values) {
    const M = [[a, b], [c, d]];
    const D = a * d - b * c;
    const inv = inverse(M);
    if (D === 0) { assert.equal(inv, null, `${a} ${b} ${c} ${d}`); continue; }
    invertible += 1;
    assert.ok(sameMatrix(inv, scaleBy(1 / D, [[d, -b], [-c, a]])), `${a} ${b} ${c} ${d}`);
    assert.ok(sameMatrix(cleaned(mul(M, inv)), identity(2)) && sameMatrix(cleaned(mul(inv, M)), identity(2)));
    assert.ok(near(det(inv), 1 / D), 'det of the inverse');
  }
  assert.ok(invertible > 400);
  const entries = [-2, 1, 3];
  let checked = 0;
  for (let n = 0; n < entries.length ** 9; n += 1) {
    const flat = Array.from({ length: 9 }, (_, i) => entries[Math.floor(n / entries.length ** i) % entries.length]);
    const M = [flat.slice(0, 3), flat.slice(3, 6), flat.slice(6)];
    const D = det(M);
    const cofactorInverse = D === 0 ? null : cleaned(scaleBy(1 / D, transpose(cofactorMatrix(M))));
    const inv = inverse(M);
    if (D === 0) assert.equal(inv, null, JSON.stringify(M));
    else assert.ok(sameMatrix(inv, cofactorInverse), JSON.stringify(M));
    checked += 1;
  }
  assert.equal(checked, 19683);
  const A = [[1, 2], [0, 1]];
  const B = [[1, 0], [3, 1]];
  assert.ok(sameMatrix(inverse(mul(A, B)), cleaned(mul(inverse(B), inverse(A)))), '(AB)^-1 = B^-1 A^-1');
  assert.ok(!sameMatrix(inverse(mul(A, B)), cleaned(mul(inverse(A), inverse(B)))), 'not A^-1 B^-1');
  assert.ok(sameMatrix(inverse(inverse(A)), A), '(A^-1)^-1 = A');
  const C = [[2, 1], [1, 1]];
  const X = mul(inverse(A), C);
  assert.ok(sameMatrix(cleaned(mul(A, X)), C), 'A X = C gives X = A^-1 C');
  const Y = mul(C, inverse(A));
  assert.ok(sameMatrix(cleaned(mul(Y, A)), C), 'Y A = C gives Y = C A^-1');
  assert.ok(!sameMatrix(X, Y), 'the two sides give different matrices');
});

// ================================================================ the answers, worked out again
test('the warm-up and recap answers and their slips', () => {
  expectValue(find('Find the determinant of {m:mat(4, 3; 2, 5)}'), det([[4, 3], [2, 5]]), [[-det([[4, 3], [2, 5]]), /other way round/], [4 * 5 + 3 * 2, /added/]]);
  const product = mul([[2, 1], [1, 1]], [[1, -1], [-1, 2]]);
  expectValue(find('top left entry of {m:mat(2, 1; 1, 1)mat(1, -1; -1, 2)}'), product[0][0], [[2 * 1 + 1 * 1, /treated/]]);
  expectValue(find('The 2 by 2 identity matrix is'), apply(identity(2), [3, -2])[1], [[3, /x-coordinate/], [2, /lost the minus/]]);
  const quarterTurn = reflectionMatrix([0, 1], [-1, 0]);
  expectValue(find('rotation through {m:90deg} anticlockwise about the origin. Find the y-coordinate'), apply(quarterTurn, [1, 0])[1], [[0, /x-coordinate/], [quarterTurn[0][1], /top right entry/]]);
  const xAxisReflection = reflectionMatrix([1, 0], [0, -1]);
  expectValue(find('bottom right entry of the matrix of the reflection in the x-axis'), xAxisReflection[1][1], [[xAxisReflection[0][0], /top left entry/]]);
});

test('lesson 1: the 2 by 2 inverse', () => {
  entryInverse('top right entry of {m:M^(-1)} for {m:M=mat(2, 1; 3, 2)}', 0, 1, ['keepSigns', 'swapBC']);
  gridInverse('Find the inverse of {m:M=mat(5, 2; 7, 3)}', ['keepDiagonal', 'keepSigns']);
  gridInverse('Find the inverse of {m:M=mat(1, 3; 2, 7)}', ['keepSigns', 'keepDiagonal']);
  const options = find('Which of these is the inverse of {m:mat(4, 3; 1, 1)}?');
  const target = questionMatrices(options)[0];
  expectMatrixOptions(options, (candidate) => sameMatrix(cleaned(mul(target, candidate)), identity(2)));
  const [M, N] = questionMatrices(find('{m:M=mat(3, 4; 2, 3)} and {m:N=mat(3, -4; -2, 3)}'));
  expectValue(find('{m:M=mat(3, 4; 2, 3)} and {m:N=mat(3, -4; -2, 3)}'), mul(M, N)[0][0], [[3 * 3 + 4 * 2, /treated/]]);
  assert.ok(sameMatrix(N, inverse(M)), 'N is the inverse of M');
  const identityQuestion = find('What is {m:M M^(-1)}?');
  covered.add(identityQuestion);
  assert.match(onlyRight(identityQuestion).html, /identity matrix/);
  gridInverse('Find the inverse of {m:M=mat(0, 1; -1, 0)}', ['keepSigns']);
  entryInverse('bottom right entry of {m:M^(-1)} for {m:M=mat(3, 5; 1, 2)}', 1, 1, ['keepDiagonal', 'wrongDetSign']);
  // the worked examples
  assertClose(inverse([[3, 1], [5, 2]]), [[2, -1], [-5, 3]]);
  assertClose(inverse([[2, -3], [-1, 2]]), [[2, 3], [1, 2]]);
  assertClose(inverse([[1, 0], [5, 1]]), [[1, 0], [-5, 1]]);
  assertClose(inverse([[5, 3], [3, 2]]), [[2, -3], [-3, 5]]);
});

test('lesson 2: the inverse when the determinant is not 1', () => {
  gridInverse('Find the inverse of {m:M=mat(3, 1; 4, 2)}', ['noDivide', 'keepSigns', 'timesDet']);
  gridInverse('Find the inverse of {m:M=mat(2, 4; 1, 3)}', ['noDivide', 'keepDiagonal']);
  gridInverse('Find the inverse of {m:M=mat(1, 2; 3, 5)}', ['wrongDetSign', 'keepSigns']);
  gridInverse('Find the inverse of {m:M=mat(2, 1; -3, 1)}', ['noDivide', 'keepSigns']);
  const multiplier = find('Find {m:frac(1, det M)} for');
  const Mm = questionMatrices(multiplier)[0];
  expectValue(multiplier, 1 / det(Mm), [[det(Mm), /determinant/], [-1 / det(Mm), /wrong way round/]]);
  entryInverse('top left entry of {m:M^(-1)} for {m:M=mat(4, 1; 6, 3)}', 0, 0, ['noDivide', 'timesDet', 'keepDiagonal']);
  entryInverse('top left entry of {m:M^(-1)} for {m:M=mat(1, 2; 4, 3)}', 0, 0, ['noDivide', 'wrongDetSign']);
  const diagonal = find('Which of these is the inverse of {m:mat(2, 0; 0, 4)}?');
  const D4 = questionMatrices(diagonal)[0];
  expectMatrixOptions(diagonal, (candidate) => sameMatrix(cleaned(mul(D4, candidate)), identity(2)));
  // the worked examples
  assert.ok(sameMatrix(inverse([[3, 1], [2, 4]]), [[0.4, -0.1], [-0.2, 0.3]]));
  assert.ok(sameMatrix(inverse([[2, 1], [4, 3]]), [[1.5, -0.5], [-2, 1]]));
  assert.ok(sameMatrix(inverse([[1, 2], [3, 4]]), [[-2, 1], [1.5, -0.5]]));
  assert.ok(sameMatrix(inverse([[4, 2], [3, 2]]), [[1, -1], [-1.5, 2]]));
});

test('lesson 3: matrices with no inverse', () => {
  expectValue(find('Find {m:det M} for {m:M=mat(6, 9; 4, 6)}'), det([[6, 9], [4, 6]]), [[6 * 6 + 9 * 4, /added/]]);
  const none = find('Which of these matrices has no inverse?');
  expectMatrixOptions(none, (candidate) => inverse(candidate) === null);
  assert.deepEqual(solutions((k) => inverse([[2, k], [5, 15]]) === null), [6]);
  expectValue(find('{m:mat(2, k; 5, 15)} has no inverse'), 6, [[-6, /30\+5k=0/]]);
  assert.deepEqual(solutions((k) => inverse([[k, 1], [6, k - 1]]) === null), [-2, 3]);
  expectList(find('{m:mat(k, 1; 6, k-1)} has no inverse'), [3, -2], [[[-3, 2], /wrong way round/]]);
  assert.deepEqual(solutions((k) => inverse([[k, 2], [8, k]]) === null), [-4, 4]);
  expectValue(find('{m:mat(k, 2; 8, k)} has no inverse and'), 4, [[16, /square root/], [-4, /positive/]]);
  const dependsOnK = find('depends on {m:k}. For which values');
  covered.add(dependsOnK);
  assert.deepEqual(solutions((k) => inverse([[3, k], [2, 4]]) === null), [6]);
  assert.equal(onlyRight(dependsOnK).html, 'Every value of {m:k} except {m:6}');
  assert.ok(candidates.filter((k) => inverse([[3, k], [2, 4]]) !== null).length === candidates.length - 1, 'every other k has an inverse');
  const reasons = dependsOnK.options.filter((option) => !option.correct).map((option) => option.why);
  assert.match(reasons[0], /k is 6 the determinant is 12-12=0/);
  assert.match(reasons[1], /12-2k\. Setting it to 0 gives k=6, not 12/);
  assert.match(reasons[2], /3\*4-6\*2=0/);
  const why = find('Why does a matrix with determinant 0, such as {m:mat(3, 6; 2, 4)}, have no inverse?');
  covered.add(why);
  const S = [[3, 6], [2, 4]];
  assert.equal(det(S), 0);
  assertClose(apply(S, [2, 0]), apply(S, [0, 1]), 'two points with the same image');
  assertClose(apply(S, [2, 0]), [6, 4]);
  assert.match(onlyRight(why).html, /same point/);
  assert.equal(3 + 6 + 2 + 4, 15, 'the entries add up to 15, not 0');
  assert.match(why.options.find((option) => /add up to zero/.test(option.html)).why, /add up to 15/);
  const gridK = find('For {m:k=5}, find {m:M^(-1)}');
  const kMatrix = questionMatrices(gridK, { k: 5 })[0];
  expectMatrix(gridK, inverse(kMatrix), [[slip.noDivide(kMatrix), SLIP_WORDS.noDivide], [slip.keepDiagonal(kMatrix), SLIP_WORDS.keepDiagonal]]);
  assert.deepEqual(solutions((k) => inverse([[k, 1], [3, 2]]) === null), [1.5], 'the one value that fails');
  // the worked examples
  assert.equal(inverse([[2, 6], [1, 3]]), null);
  assert.deepEqual(solutions((k) => inverse([[k, 6], [2, 3]]) === null), [4]);
  assert.deepEqual(solutions((k) => inverse([[k, 3], [2, k + 1]]) === null), [-3, 2]);
  assert.deepEqual(solutions((k) => inverse([[2, k], [3, 6]]) === null), [4]);
});

test('lesson 4: inverses of products and matrix equations', () => {
  const product = find('{m:A=mat(4, 7; 1, 2)} and {m:B=mat(1, 1; 0, 1)}. Find {m:(A B)^(-1)}');
  const [A, B] = questionMatrices(product);
  expectMatrix(product, inverse(mul(A, B)), [[cleaned(mul(inverse(A), inverse(B))), /order/]]);
  const given = find('{m:A^(-1)=mat(1, 4; 0, 1)} and {m:B^(-1)=mat(1, 0; 2, 1)}');
  const [Ai, Bi] = questionMatrices(given);
  expectMatrix(given, mul(Bi, Ai), [[mul(Ai, Bi), /order/]]);
  assert.ok(sameMatrix(mul(Bi, Ai), inverse(mul(inverse(Ai), inverse(Bi)))), 'B^-1 A^-1 is the inverse of A B');
  const socks = find('Which of these is {m:(A B)^(-1)}?');
  covered.add(socks);
  assert.equal(onlyRight(socks).html, '{m:B^(-1) A^(-1)}');
  const sampleA = [[1, 2], [3, 5]];
  const sampleB = [[2, 1], [5, 3]];
  assert.ok(sameMatrix(inverse(mul(sampleA, sampleB)), cleaned(mul(inverse(sampleB), inverse(sampleA)))));
  assert.ok(!sameMatrix(inverse(mul(sampleA, sampleB)), cleaned(mul(inverse(sampleA), inverse(sampleB)))));
  assert.ok(!sameMatrix(inverse(mul(sampleA, sampleB)), add(inverse(sampleA), inverse(sampleB))));
  const detInverse = find('Find {m:det(M^(-1))}. Type a fraction or a decimal.', '{m:M=mat(4, 1; 2, 3)}');
  const Md = questionMatrices(detInverse)[0];
  const reversedDeterminant = Md[0][1] * Md[1][0] - Md[0][0] * Md[1][1];
  expectValue(detInverse, det(inverse(Md)), [[det(Md), /determinant/], [1 / reversedDeterminant, /wrong way round/]]);
  const inverseOfInverse = find('What is {m:(A^(-1))^(-1)}?');
  covered.add(inverseOfInverse);
  assert.equal(onlyRight(inverseOfInverse).html, '{m:A}');
  const sampleInverseOfInverse = inverse(inverse(sampleA));
  assert.ok(sameMatrix(sampleInverseOfInverse, sampleA));
  const leftEquation = find('Find {m:X} when {m:A X=B}.', '{m:A=mat(1, 2; 1, 3)}');
  const [AL, BL] = questionMatrices(leftEquation);
  expectMatrix(leftEquation, mul(inverse(AL), BL), [[cleaned(mul(BL, inverse(AL))), /on the right/]]);
  assert.ok(sameMatrix(cleaned(mul(AL, mul(inverse(AL), BL))), BL), 'A X = B holds');
  const rightEquation = find('Find {m:X} when {m:X A=B}.', '{m:A=mat(5, 4; 1, 1)}');
  const [AR, BR] = questionMatrices(rightEquation);
  expectMatrix(rightEquation, mul(BR, inverse(AR)), [[cleaned(mul(inverse(AR), BR)), /on the left/]]);
  assert.ok(sameMatrix(cleaned(mul(mul(BR, inverse(AR)), AR)), BR), 'X A = B holds');
  expectValue(find('{m:det A=4} and {m:det B=20}'), (1 / 4) * 20, [[4 * 20, /multiplied by/], [20 - 4, /took/]]);
  const squared = find('Find {m:(M^2)^(-1)}');
  const Ms = questionMatrices(squared)[0];
  const Msquared = mul(Ms, Ms);
  const swappedUnsigned = scaleBy(1 / det(Msquared), [[Msquared[1][1], Msquared[0][1]], [Msquared[1][0], Msquared[0][0]]]);
  expectMatrix(squared, inverse(Msquared), [[inverse(Ms).map((row) => row.map((x) => x * x)), /squared each entry/], [swappedUnsigned, /did not change the signs/]]);
  assert.ok(sameMatrix(inverse(Msquared), cleaned(mul(inverse(Ms), inverse(Ms)))), '(M^2)^-1 = (M^-1)^2');
  // the worked examples
  assertClose(mul([[1, 2], [0, 1]], [[1, 0], [3, 1]]), [[7, 2], [3, 1]]);
  assertClose(inverse([[7, 2], [3, 1]]), [[1, -2], [-3, 7]]);
  assertClose(mul(inverse([[2, 1], [1, 1]]), [[4, 1], [3, 2]]), [[1, -1], [2, 3]]);
  assertClose(mul([[4, 1], [3, 2]], inverse([[2, 1], [1, 1]])), [[3, -2], [1, 1]]);
  assertClose(mul([[1, -1], [-2, 3]], [[1, 0], [0, 2]]), [[1, -2], [-2, 6]]);
});

test('lesson 5: inverse transformations', () => {
  const yAxis = reflectionMatrix([-1, 0], [0, 1]);
  assert.ok(sameMatrix(cleaned(mul(yAxis, yAxis)), identity(2)), 'a reflection is its own inverse');
  expectMatrix(find('inverse of the reflection in the y-axis'), inverse(yAxis), [[reflectionMatrix([1, 0], [0, -1]), /x-axis/]]);
  const clockwise = reflectionMatrix([0, -1], [1, 0]);
  expectMatrix(find('inverse of the rotation through {m:90deg} clockwise'), inverse(clockwise), [[clockwise, /clockwise itself/]]);
  assertClose(inverse(clockwise), reflectionMatrix([0, 1], [-1, 0]), 'a quarter turn anticlockwise');
  expectMatrix(find('enlargement with centre the origin and scale factor 4'), inverse([[4, 0], [0, 4]]), [[[[4, 0], [0, 4]], /enlargement itself/]]);
  const stretch = find('is a stretch by a factor of 3 parallel to the y-axis');
  const S = questionMatrices(stretch)[0];
  expectMatrix(stretch, inverse(S), [[[[3, 0], [0, 1]], /x-axis/], [S, /itself/]]);
  const pointQuestion = find('sends the point {m:P} to {m:(8, 3)}');
  const Mp = questionMatrices(pointQuestion)[0];
  expectValue(pointQuestion, apply(inverse(Mp), [8, 3])[0], [[apply(Mp, [8, 3])[0], /applied/], [apply(inverse(Mp), [8, 3])[1], /y-coordinate/]]);
  assertClose(apply(Mp, apply(inverse(Mp), [8, 3])), [8, 3], 'M sends P to (8, 3)');
  const shear = find('The shear {m:M=mat(1, 3; 0, 1)}');
  const Msh = questionMatrices(shear)[0];
  expectValue(shear, apply(inverse(Msh), [8, 2])[0], [[8 + 3 * 2, /added/]]);
  const area = find('sends a shape of area 30 onto another shape');
  const Ma = questionMatrices(area)[0];
  expectValue(area, 30 / Math.abs(det(Ma)),[[Math.abs(det(Ma)) * 30, /multiplied by/]]);
  const undo = find('Which matrix undoes it?');
  covered.add(undo);
  assert.equal(onlyRight(undo).html, '{m:A^(-1) B^(-1)}');
  const A = [[1, 2], [3, 5]];
  const B = [[2, 1], [1, 1]];
  assert.ok(sameMatrix(inverse(mul(B, A)), cleaned(mul(inverse(A), inverse(B)))), '(BA)^-1 = A^-1 B^-1');
  assert.ok(!sameMatrix(inverse(mul(B, A)), cleaned(mul(inverse(B), inverse(A)))), 'not B^-1 A^-1');
  // the worked examples
  const yEqualsX = reflectionMatrix([0, 1], [1, 0]);
  assert.ok(sameMatrix(inverse(yEqualsX), yEqualsX));
  assert.ok(sameMatrix(inverse(reflectionMatrix([0, 1], [-1, 0])), reflectionMatrix([0, -1], [1, 0])), 'a quarter turn anticlockwise is undone by one clockwise');
  assertClose(apply(inverse([[2, 1], [1, 1]]), [7, 4]), [3, 1]);
  assert.equal(det(inverse([[2, 0], [0, 1]])), 0.5);
});

test('lesson 6: the 3 by 3 inverse', () => {
  const minorQuestion = find('Find the minor of the entry in row 2, column 3');
  const C = questionMatrices(minorQuestion)[0];
  expectValue(minorQuestion, minorOf(C, 1, 2), [[cofactorOf(C, 1, 2), /cofactor/]]);
  const cofactorQuestion = find('Find the cofactor of the entry in row 2, column 3');
  expectValue(cofactorQuestion, cofactorOf(C, 1, 2), [[minorOf(C, 1, 2), /minor/]]);
  assert.equal(det(C), 1);
  const detQuestion = find('Find {m:det M} for {m:M=mat(2, 3, 0; 1, 2, 0; 0, 2, -1)}');
  const E = questionMatrices(detQuestion)[0];
  expectValue(detQuestion, det(E), [[E[0][0] * minorOf(E, 0, 0) + E[0][1] * minorOf(E, 0, 1) + E[0][2] * minorOf(E, 0, 2), /added the middle piece/]]);
  const noTranspose = (M) => cleaned(scaleBy(1 / det(M), cofactorMatrix(M)));
  const noSigns = (M) => cleaned(scaleBy(1 / det(M), transpose(minorMatrix(M))));
  const wrongDeterminantSign = (M) => cleaned(scaleBy(-1 / det(M), transpose(cofactorMatrix(M))));
  const first = find('{m:M=mat(1, 3, -1; 0, 1, 3; 0, 0, -1)}');
  const G = questionMatrices(first)[0];
  assert.equal(det(G), -1);
  expectMatrix(first, inverse(G), [[noTranspose(G), /did not transpose/], [wrongDeterminantSign(G), /every entry has the wrong sign/], [noSigns(G), /chequerboard of signs/]]);
  const second = find('{m:M=mat(2, -1, 1; 0, 1, 0; 1, -1, 0)}');
  const H = questionMatrices(second)[0];
  expectMatrix(second, inverse(H), [[noTranspose(H), /did not transpose/], [noSigns(H), /chequerboard of signs/]]);
  const entry = find('row 1, column 2 of {m:M^(-1)}');
  const J = questionMatrices(entry)[0];
  assert.equal(det(J), 2);
  expectValue(entry, inverse(J)[0][1], [[noTranspose(J)[0][1], /moves it/], [transpose(cofactorMatrix(J))[0][1], /left out the division/]]);
  const singular = find('Which of these 3 by 3 matrices has no inverse?');
  expectMatrixOptions(singular, (candidate) => det(candidate) === 0);
  const Z = optionMatrix(onlyRight(singular).html);
  assert.deepEqual(Z[1], Z[0].map((x) => 2 * x), 'row 2 is twice row 1');
  const wrongOptions = singular.options.filter((option) => !option.correct);
  assert.match(wrongOptions[0].why, /1\*2\*3=6/);
  assert.equal(det(optionMatrix(wrongOptions[0].html)), 6);
  assert.match(wrongOptions[1].why, /1\*\(1-0\)-1\*\(0-1\)\+0=2/);
  assert.equal(det(optionMatrix(wrongOptions[1].html)), 2);
  const diagonal = find('{m:M=mat(2, 0, 0; 0, 3, 0; 0, 0, 4)}');
  const Dg = questionMatrices(diagonal)[0];
  expectMatrix(diagonal, inverse(Dg), [[cleaned(transpose(cofactorMatrix(Dg))), /left out the division/]]);
  // the worked examples
  assert.equal(det([[1, 2, 1], [0, 2, 1], [0, 1, 1]]), 1);
  assert.equal(det([[2, 1, 1], [0, 2, 1], [0, 3, 2]]), 2);
  assert.equal(det([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), 0);
  assert.equal(det([[2, 1, 0], [3, 1, 0], [2, 2, -1]]), 1);
  assert.deepEqual([minorOf([[2, 1, 0], [3, 1, 0], [2, 2, -1]], 0, 0), minorOf([[2, 1, 0], [3, 1, 0], [2, 2, -1]], 0, 1), minorOf([[2, 1, 0], [3, 1, 0], [2, 2, -1]], 0, 2)], [-1, -3, 4]);
});

test('lesson 7: putting it together', () => {
  const kTwo = find('When {m:k=2}, find {m:M^(-1)}');
  const K = questionMatrices(kTwo, { k: 2 })[0];
  expectMatrix(kTwo, inverse(K), [[slip.noDivide(K), SLIP_WORDS.noDivide], [slip.keepSigns(K), SLIP_WORDS.keepSigns]]);
  assert.deepEqual(solutions((k) => inverse([[1, k], [2, 3]]) === null), [1.5]);
  expectValue(find('{m:M=mat(1, k; 2, 3)} has an inverse for every value'), 1.5, [[-1.5, /lost the sign/], [3, /forgot to divide/]]);
  const equation = find('{m:A=mat(2, 1; 5, 3)} and {m:B=mat(1, 4; 2, 0)}');
  const [A, B] = questionMatrices(equation);
  expectMatrix(equation, mul(inverse(A), B), [[cleaned(mul(B, inverse(A))), /on the right/]]);
  const quarterTurn = reflectionMatrix([0, 1], [-1, 0]);
  const enlargement = [[3, 0], [0, 3]];
  const combined = mul(enlargement, quarterTurn);
  const combinedQuestion = find('followed by the enlargement with scale factor 3');
  expectValue(combinedQuestion, apply(inverse(combined), [-6, 9])[0], [[apply(combined, [-6, 9])[0], /applied/], [apply(inverse(combined), [-6, 9])[1], /y-coordinate/]]);
  assertClose(apply(combined, apply(inverse(combined), [-6, 9])), [-6, 9]);
  const must = find('Which statement must be true?');
  covered.add(must);
  assert.equal(onlyRight(must).html, '{m:det M != 0}');
  assert.equal(det([[2, 0], [0, 1]]), 2);
  assertClose(inverse([[2, 0], [0, 1]]), [[0.5, 0], [0, 1]]);
  const triangle = find('maps a triangle {m:T} onto a triangle of area 24');
  const Mt = questionMatrices(triangle)[0];
  expectValue(triangle, 24 / Math.abs(det(Mt)), [[24 * Math.abs(det(Mt)), /multiplied by/]]);
  const selfInverse = find('{m:M=mat(5, k; 6, -5)} satisfies {m:M^(-1)=M}');
  assert.deepEqual(solutions((k) => { const inv = inverse([[5, k], [6, -5]]); return inv !== null && sameMatrix(inv, [[5, k], [6, -5]]); }), [-4]);
  expectValue(selfInverse, -4, [[4, /25\+24=49/]]);
  assert.equal(25 + 24, 49);
  // the worked examples
  assert.deepEqual(solutions((k) => inverse([[k, 2], [3, 4]]) === null), [1.5]);
  assert.ok(sameMatrix(inverse([[2, 2], [3, 4]]), [[2, -1], [-1.5, 1]]));
  assertClose(apply(inverse(mul([[2, 0], [0, 2]], reflectionMatrix([0, 1], [1, 0]))), [6, 4]), [2, 3]);
  assert.deepEqual(solutions((k) => { const inv = inverse([[3, k], [2, -3]]); return inv !== null && sameMatrix(inv, [[3, k], [2, -3]]); }), [-4]);
  assert.equal(det([[4, 1], [2, 3]]), 10);
});

test('flip it: from the inverse back to the matrix', () => {
  const back = find('The inverse of {m:M} is {m:M^(-1)=mat(4, -1; -7, 2)}');
  const N = questionMatrices(back)[0];
  expectMatrix(back, inverse(N), [[N, /matrix you were given/], [slip.keepSigns(N), SLIP_WORDS.keepSigns], [slip.keepDiagonal(N), SLIP_WORDS.keepDiagonal]]);
  assert.ok(sameMatrix(cleaned(mul(inverse(N), N)), identity(2)));
  const fractions = find('M^(-1)=mat(1, -frac(1, 2); -2, frac(3, 2))');
  const Nf = questionMatrices(fractions)[0];
  expectMatrix(fractions, inverse(Nf), [[Nf, /matrix you were given/], [slip.noDivide(Nf), SLIP_WORDS.noDivide]]);
  assertClose(inverse(Nf), [[3, 1], [4, 2]]);
  assert.deepEqual(solutions((k) => { const inv = inverse([[5, 2], [k, 3]]); return inv !== null && sameMatrix(inv, [[3, -2], [-7, 5]]); }), [7]);
  expectValue(find('{m:mat(5, 2; k, 3)} is {m:mat(3, -2; -7, 5)}'), 7, [[-7, /lost a sign/], [8, /determinant of/]]);
  assert.equal(det([[5, 2], [8, 3]]), 15 - 16, 'k = 8 gives determinant -1');
  const givenDeterminant = 1 / 4;
  expectValue(find('{m:M^(-1)} has determinant {m:frac(1, 4)}'), 1 / givenDeterminant, [[givenDeterminant, /determinant you were given/], [-1 / givenDeterminant, /sign does not change/]]);
  assert.ok(near(det([[4, 0], [0, 1]]) * det(inverse([[4, 0], [0, 1]])), 1), 'the determinants multiply to 1');
  const flipB = find('{m:A=mat(1, 1; 0, 1)} and {m:A B=mat(3, 4; 1, 2)}');
  const [Af, Cf] = questionMatrices(flipB);
  expectValue(flipB, mul(inverse(Af), Cf)[0][0], [[mul(Cf, inverse(Af))[0][0], /on the right/]]);
  const whichMatrix = find('as its inverse?');
  const Nw = questionMatrices(whichMatrix)[0];
  expectMatrixOptions(whichMatrix, (candidate) => sameMatrix(cleaned(mul(candidate, Nw)), identity(2)));
  const images = find('sends {m:(1, 0)} to {m:(4, 3)} and {m:(0, 1)} to {m:(1, 1)}');
  const T = transpose([[4, 3], [1, 1]]);
  expectMatrix(images, inverse(T), [[inverse(transpose(T)), /images as rows/], [T, /matrix of \{m:T\} itself/]]);
  // the worked examples
  assertClose(inverse([[3, -2], [-4, 3]]), [[3, 2], [4, 3]]);
  assert.deepEqual(solutions((k) => { const inv = inverse([[3, 1], [k, 2]]); return inv !== null && sameMatrix(inv, [[2, -1], [-5, 3]]); }), [5]);
  assertClose(inverse([[3, 2], [1, 1]]), [[1, -2], [-1, 3]]);
});

test('spot the mistake: every claim in the reasons is true', () => {
  const [ana, ben, chloe, dev, eve, finn] = QUESTIONS.filter((question) => /<b>(Ana|Ben|Chloe|Dev|Eve|Finn) says:<\/b>/.test(question.text));
  assert.equal(QUESTIONS.filter((question) => /says:<\/b>/.test(question.text)).length, 6);
  for (const question of [ana, ben, chloe, dev, eve, finn]) { covered.add(question); assert.ok(question); }
  // Ana: the signs of 1 and 7 should have changed
  const anaM = [[2, 1], [7, 4]];
  assertClose(inverse(anaM), [[4, -1], [-7, 2]]);
  assert.equal(det(anaM), 1);
  assert.equal(mul([[4, 1], [7, 2]], anaM)[0][0], 15);
  assert.match(onlyRight(ana).html, /did not change the signs of {m:1} and {m:7}/);
  assert.match(onlyRight(ana).html, /mat\(4, -1; -7, 2\)/);
  // Ben: the determinant is 0, so there is no inverse; the zero matrix is no inverse either
  assert.equal(det([[5, 10], [2, 4]]), 0);
  assert.equal(inverse([[5, 10], [2, 4]]), null);
  assertClose(mul([[5, 10], [2, 4]], [[0, 0], [0, 0]]), [[0, 0], [0, 0]]);
  assert.match(onlyRight(ben).html, /no inverse at all/);
  // Chloe: A^-1 B^-1 is the matrix she wrote and it is not the inverse of A B
  const chloeA = [[1, 1], [0, 1]];
  const chloeB = [[1, 0], [1, 1]];
  assertClose(mul(inverse(chloeA), inverse(chloeB)), [[2, -1], [-1, 1]]);
  assertClose(inverse(mul(chloeA, chloeB)), [[1, -1], [-1, 2]]);
  assertClose(mul(inverse(chloeB), inverse(chloeA)), [[1, -1], [-1, 2]]);
  assert.equal(mul([[2, -1], [-1, 1]], mul(chloeA, chloeB))[0][0], 3);
  assert.match(onlyRight(chloe).html, /mat\(1, -1; -1, 2\)/);
  // Dev: X = A^-1 B, and the other order is a different matrix
  const devA = [[1, 2], [1, 3]];
  const devB = [[2, 0], [1, 1]];
  assert.ok(!sameMatrix(mul(inverse(devA), devB), mul(devB, inverse(devA))));
  assert.match(onlyRight(dev).html, /X=A\^\(-1\) B/);
  // Eve: the determinants multiply to 1
  assert.ok(near(det(inverse([[4, 0], [0, 1]])), 1 / 4));
  assert.equal(4 * 4, 16);
  assert.match(onlyRight(eve).html, /frac\(1, 4\)/);
  // Finn: scale factor 3 then -3 gives -9, and 3 then 3 gives 9; one third undoes 3
  assert.equal(3 * -3, -9);
  assert.equal(3 * 3, 9);
  assertClose(inverse([[3, 0], [0, 3]]).map((row) => row.map((x) => Math.round(x * 3))), [[1, 0], [0, 1]]);
  assert.match(onlyRight(finn).html, /frac\(1, 3\)/);
});

test('mixed review', () => {
  gridInverse('Find the inverse of {m:M=mat(2, -1; 3, 1)}', ['noDivide', 'keepSigns']);
  assert.deepEqual(solutions((k) => inverse([[k, 5], [4, 10]]) === null), [2]);
  expectValue(find('{m:mat(k, 5; 4, 10)} has no inverse'), 2, [[-2, /10k\+20=0/]]);
  const ownInverse = find('Which of these transformations is its own inverse?');
  covered.add(ownInverse);
  const yMinusX = reflectionMatrix([0, -1], [-1, 0]);
  assert.ok(sameMatrix(cleaned(mul(yMinusX, yMinusX)), identity(2)), 'the reflection in y = -x is its own inverse');
  const quarter = reflectionMatrix([0, 1], [-1, 0]);
  assert.ok(!sameMatrix(cleaned(mul(quarter, quarter)), identity(2)), 'two quarter turns are a half turn');
  assert.ok(!sameMatrix(cleaned(mul([[2, 0], [0, 2]], [[2, 0], [0, 2]])), identity(2)), 'two enlargements by 2 are an enlargement by 4');
  assert.match(onlyRight(ownInverse).html, /reflection in the line {m:y=-x}/);
  const threeByThree = find('Find {m:det M} for {m:M=mat(1, 2, 1; 3, 1, 0; 0, 1, 1)}');
  const K = questionMatrices(threeByThree)[0];
  expectValue(threeByThree, det(K), [[K[0][0] * minorOf(K, 0, 0) + K[0][1] * minorOf(K, 0, 1) + K[0][2] * minorOf(K, 0, 2), /added the middle piece/]]);
  const point = find('sends the point {m:P} to {m:(4, 9)}');
  const Mp = questionMatrices(point)[0];
  expectValue(point, apply(inverse(Mp), [4, 9])[0], [[apply(Mp, [4, 9])[0], /applied/], [apply(inverse(Mp), [4, 9])[1], /y-coordinate/]]);
  const reflect = find('inverse of the reflection in the line {m:y=-x}');
  const Rm = questionMatrices(reflect)[0];
  expectMatrix(reflect, inverse(Rm), [[reflectionMatrix([0, 1], [1, 0]), /y=x/]]);
  expectValue(find('{m:det M=-5}. Find {m:det(M^(-1))}'), -1 / 5, [[1 / 5, /lost the sign/], [-5, /That is/]]);
  const rightEquation = find('Find {m:X} when {m:X A=B}. Type the matrix in the grid.', '{m:A=mat(1, 1; 2, 3)}');
  const [A, B] = questionMatrices(rightEquation);
  expectMatrix(rightEquation, mul(B, inverse(A)), [[cleaned(mul(inverse(A), B)), /on the left/]]);
  const kQuestion = find('{m:M=mat(k, 4; 3, 6)} has no inverse. What is {m:k}?');
  covered.add(kQuestion);
  assert.deepEqual(solutions((k) => inverse([[k, 4], [3, 6]]) === null), [2]);
  assert.equal(onlyRight(kQuestion).html, '{m:k=2}');
  assert.equal(det([[-2, 4], [3, 6]]), -24);
  assert.equal(det([[4, 4], [3, 6]]), 12);
  entryInverse('bottom left entry of {m:M^(-1)} for {m:M=mat(5, 3; 4, 3)}', 1, 0, ['keepSigns', 'noDivide']);
  assert.deepEqual(solutions((k) => { const inv = inverse([[2, k], [3, -2]]); return inv !== null && sameMatrix(inv, [[2, k], [3, -2]]); }), [-1]);
  expectValue(find('{m:M=mat(2, k; 3, -2)} satisfies'), -1, [[1, /4\+3k=1/]]);
  gridInverse('Find the inverse of {m:M=mat(5, 3; 2, 1)}', ['wrongDetSign', 'keepSigns']);
});

/** The matrices printed in the paragraph that introduces exam question `n`. */
function examMatrices(n, unknowns) {
  const paragraph = new RegExp(`<p><b>Question ${n}\\.</b>([^\\n]*)</p>`).exec(SOURCE);
  assert.ok(paragraph, `question ${n}`);
  return matricesIn(decode(paragraph[1]), unknowns);
}
test('the exam question: every part worked out again', () => {
  const part = (letter) => find(`<b>(${letter})</b>`);
  const [M, N] = examMatrices(1);
  expectValue(part('a'), det(M), [[7 * 1 + 3 * 2, /added/], [-det(M), /other way round/]]);
  expectMatrix(part('b'), inverse(M), [[slip.keepDiagonal(M), SLIP_WORDS.keepDiagonal], [slip.keepSigns(M), SLIP_WORDS.keepSigns]]);
  expectMatrix(part('c'), inverse(mul(M, N)), [[cleaned(mul(inverse(M), inverse(N))), /order reverses/]]);
  covered.add(part('d'));
  assert.ok(near(det(mul(M, N)), 1) && near(det(M) * det(N), 1));
  assert.deepEqual(solutions((k) => det([[k, 4], [1, k]]) === 0), [-2, 2]);
  expectList(part('e'), [2, -2], [[[4, -4], /square root/]]);
  const A3 = [[3, 4], [1, 3]];
  assert.deepEqual(examMatrices(2, { k: 3 })[0], A3);
  expectMatrix(part('f'), inverse(A3), [[slip.noDivide(A3), SLIP_WORDS.noDivide], [slip.swapBC(A3), SLIP_WORDS.swapBC]]);
  covered.add(part('g'));
  assert.equal(35 / det(A3), 7);
  const rotation = reflectionMatrix([0, 1], [-1, 0]);
  const enlargement = [[2, 0], [0, 2]];
  const combined = mul(enlargement, rotation);
  expectMatrix(part('h'), combined, [[scaleBy(-1, combined), /clockwise/], [rotation, /left out the enlargement/]]);
  expectMatrix(part('i'), inverse(combined), [[slip.noDivide(combined), SLIP_WORDS.noDivide], [slip.keepSigns(combined), SLIP_WORDS.keepSigns]]);
  covered.add(part('j'));
  assert.ok(sameMatrix(inverse(combined), scaleBy(0.5, reflectionMatrix([0, -1], [1, 0]))), 'half of the quarter turn clockwise');
  assertClose(apply(reflectionMatrix([0, -1], [1, 0]), [1, 0]), [0, -1], 'clockwise sends (1, 0) to (0, -1)');
  const [AX, BX] = examMatrices(4);
  expectMatrix(part('k'), mul(inverse(AX), BX), [[cleaned(mul(BX, inverse(AX))), /on the right/]]);
  assert.ok(sameMatrix(cleaned(mul(AX, mul(inverse(AX), BX))), BX));
  const [C, D] = examMatrices(5);
  const topRowSum = C[0][0] * minorOf(C, 0, 0) - C[0][1] * minorOf(C, 0, 1) + C[0][2] * minorOf(C, 0, 2);
  expectValue(part('l'), det(C), [[C[0][0] * minorOf(C, 0, 0) + C[0][1] * minorOf(C, 0, 1) + C[0][2] * minorOf(C, 0, 2), /added the middle piece/]]);
  assert.equal(topRowSum, det(C));
  expectValue(part('m'), inverse(C)[0][2], [[cleaned(scaleBy(1 / det(C), cofactorMatrix(C)))[0][2], /moves it/], [cofactorMatrix(C)[2][0], /left out the division/]]);
  covered.add(part('n'));
  assert.equal(det(D), 0);
  assert.deepEqual(D[2], D[0].map((x, i) => x + D[1][i]), 'row 3 is row 1 plus row 2');
  assert.equal(inverse(D), null);
});

test('a message that says two entries were swapped in place of changing their signs belongs to the value that swaps them and leaves their signs alone', () => {
  const swappedWithoutSigns = (A) => scaleBy(1 / det(A), [[A[1][1], A[1][0]], [A[0][1], A[0][0]]]);
  const twoByTwoMatricesIn = (block) => [...decode(block).matchAll(/\bmat\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g)].flatMap((one) => {
    try { const value = evaluate(`mat(${one[1]})`); return value.length === 2 && value[0].length === 2 && Math.abs(det(value)) > 1e-9 ? [value] : []; } catch { return []; }
  });
  const withMessage = QUESTIONS.flatMap((question) => question.wrongs.filter((wrong) => /in place of changing their signs/.test(wrong.message)).map((wrong) => ({ question, wrong })));
  assert.ok(withMessage.length >= 2, 'the page has two swap-without-signs messages');
  for (const { question, wrong } of withMessage) {
    const [firstNumber, secondNumber] = [...wrong.message.matchAll(/\{m:(-?\d+)\}/g)].slice(0, 2).map((found) => Number(found[1]));
    const sources = twoByTwoMatricesIn(question.block).filter((A) => (A[0][1] === firstNumber && A[1][0] === secondNumber) || (A[0][1] === secondNumber && A[1][0] === firstNumber));
    assert.ok(sources.length > 0, `no matrix in the question has ${firstNumber} and ${secondNumber} as its top right and bottom left entries: ${nameOf(question)}`);
    const isGridSlip = wrong.value.includes('|');
    const expected = sources.map((A) => (isGridSlip ? swappedWithoutSigns(A) : swappedWithoutSigns(A)[0][1]));
    const given = isGridSlip ? keyMatrix(wrong.value) : keyEntry(wrong.value);
    assert.ok(expected.some((one) => (isGridSlip ? sameMatrix(one, given) : near(one, given))), `the value ${wrong.value} is not what swapping ${firstNumber} and ${secondNumber} without changing signs gives: ${nameOf(question)}`);
  }
});

test('every question that has a key was visited by the checks above', () => {
  const unvisited = QUESTIONS.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 70));
  assert.deepEqual(unvisited, []);
});

// ================================================================ every number written in a hint, message, solution or mark scheme
class Unreadable extends Error {}
/** A small evaluator for the page's maths shorthand: numbers, + - * / ^, frac, sqrt, abs, mat(...) and dmat(...), M^(-1) for a matrix, and implicit multiplication. */
function evaluate(source) {
  const tokens = [];
  let rest = source.trim();
  while (rest.length > 0) {
    const found = /^(\s+|\d+(?:\.\d+)?deg|\d+(?:\.\d+)?|frac|sqrt|dmat|abs|mat|[+\-*/^(),;])/.exec(rest);
    if (!found) throw new Unreadable(rest.slice(0, 12));
    if (found[1].trim() !== '') tokens.push(found[1]);
    rest = rest.slice(found[1].length);
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const expect = (token) => { if (take() !== token) throw new Unreadable(`expected ${token}`); };
  const isStart = (token) => token !== undefined && (/^\d/.test(token) || ['frac', 'sqrt', 'dmat', 'abs', 'mat', '('].includes(token));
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
    if (exponent === -1) { const inv = inverse(base); if (inv === null) throw new Unreadable('singular'); return inv; }
    return Array.from({ length: exponent - 1 }).reduce((total) => mul(total, base), base);
  }
  function atom() {
    const token = take();
    if (token === undefined) throw new Unreadable('end');
    if (/^\d+(?:\.\d+)?deg$/.test(token)) return (Number(token.slice(0, -3)) * Math.PI) / 180;
    if (/^\d/.test(token)) return Number(token);
    if (token === '(') { const v = expression(); expect(')'); return v; }
    if (token === 'frac') { expect('('); const a = expression(); expect(','); const b = expression(); expect(')'); if (isMatrix(a) || isMatrix(b)) throw new Unreadable('fraction of matrices'); return a / b; }
    if (token === 'sqrt') { expect('('); const a = expression(); expect(')'); if (isMatrix(a)) throw new Unreadable('root of a matrix'); return Math.sqrt(a); }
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
      if (token === 'dmat') { if (rows.length !== rows[0].length) throw new Unreadable('not square'); return det(rows); }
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

test('every equation of numbers, matrices, inverses or determinants written anywhere on the page is true when worked out again', () => {
  let checked = 0;
  let matrixEquations = 0;
  let determinantEquations = 0;
  let inverseEquations = 0;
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
    if (text.includes('^(-1)')) inverseEquations += 1;
    if (!values.every((value) => sameValue(value, values[0]))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 200, `only ${checked} equations were checked`);
  // 70, not 80: fourteen equations that printed the same inverse twice (=mat(A)=mat(A)) were cut to one (Dec 2026)
  assert.ok(matrixEquations >= 70, `only ${matrixEquations} of them were matrix equations`);
  assert.ok(determinantEquations >= 60, `only ${determinantEquations} of them were determinants`);
  assert.ok(inverseEquations >= 5, `only ${inverseEquations} of them used an inverse`);
});

test('every plain sum written in a multiple-choice reason, such as "2*3-6*1=0", is true', () => {
  const sums = [];
  for (const question of choices) {
    for (const option of question.options) for (const found of option.why.matchAll(/(?<![\w.])(-?\d[\d.*+\- ()]*?)\s*=\s*(-?\d+(?:\.\d+)?)(?![\w.])/g)) sums.push([found[1], found[2], option.why]);
  }
  assert.ok(sums.length >= 8, `${sums.length} plain sums in the reasons`);
  const wrong = sums.filter(([left, right]) => { try { return !near(evaluate(left), Number(right)); } catch { return false; } }).map(([left, right]) => `${left} = ${right}`);
  assert.deepEqual(wrong, []);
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

test('a fraction in simplest form is right in a grid box, and so is the same value written another way (an equal fraction or decimal, 9 Dec 2026); the lists of values of k work in either order', () => {
  const half = find('{m:M=mat(3, 1; 4, 2)}. Type the matrix in the grid');
  assert.ok(matches('1, -1/2 | -2, 3/2', half.keys, 'matrix'));
  assert.ok(matches('1, -2/4 | -2, 3/2', half.keys, 'matrix'), 'an equal unsimplified fraction is right');
  assert.ok(!matches('1, -0.33 | -2, 3/2', half.keys, 'matrix'), 'a different value is not right');
    assert.ok(!matches('2, -1 | -4, 3', half.keys, 'matrix'), 'the swapped matrix with no division is not right');
  const two = find('{m:mat(k, 1; 6, k-1)} has no inverse');
  for (const typedAnswer of ['3, -2', '-2, 3', '3 or -2', '-2 or 3']) assert.ok(matches(typedAnswer, two.keys, 'value'), typedAnswer);
  for (const typedAnswer of ['3', '-2', '3, 3', '-3, 2', '3, -2, 1']) assert.ok(!matches(typedAnswer, two.keys, 'value'), typedAnswer);
  const fraction = find('Find the top left entry of {m:M^(-1)} for {m:M=mat(4, 1; 6, 3)}');
  assert.ok(matches('1/2', fraction.keys, 'value') && matches('0.5', fraction.keys, 'value') && !matches('2', fraction.keys, 'value'));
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
  assert.ok(gridQuestions.length >= 30, `${gridQuestions.length} matrix questions`);
  assert.ok(gridQuestions.some((question) => question.rows === 3 && question.cols === 3), 'a 3 by 3 grid');
  assert.ok(gridQuestions.every((question) => question.rows === question.cols && (question.rows === 2 || question.rows === 3)), 'square grids, 2 by 2 or 3 by 3');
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

test('every wrong answer that has a message has a different value from every other one in its question', () => {
  for (const question of typed) {
    const values = question.wrongs.map((wrong) => wrong.value);
    assert.equal(new Set(values).size, values.length, nameOf(question));
  }
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 90, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 9);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the inverse back to the matrix', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 20, `${choices.length} multiple-choice questions`);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 12);
  assert.ok(written.length >= 3, 'written answers with a mark scheme');
  const mixed = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  for (const word of ['no inverse', 'transformation', 'det(M^(-1))', 'X A=B', 'M^(-1)=M', 'det M']) assert.ok(mixed.includes(word), word);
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
  assert.deepEqual(parts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)?.[1]), 'abcdefghijklmn'.split(''));
});

test('the page names the boards, the calculator advice and the later topics, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /next topic, solving equations with matrices/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'plain ASCII');
  assert.doesNotMatch(SOURCE, /\{know-more/);
});

test('the first Key box links the topic the page builds on, and it exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['determinants.html']);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'determinants.html'), 'utf8').length > 0);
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
  for (const word of ['inverse', 'identity matrix', 'singular', 'no inverse', 'determinant', '(A B)^(-1)=B^(-1) A^(-1)', 'adjugate', 'cofactor', 'minor', 'transpose', 'inverse transformation', 'enlargement', 'rotation', 'reflection']) {
    assert.ok(text.includes(word) || text.toLowerCase().includes(word.toLowerCase()), word);
  }
  assert.match(text, /3 by 3 inverse is lesson 6/);
  // simultaneous equations, eigenvalues and planes are only named as later topics
  assert.doesNotMatch(text, /\beigenvector\b/i);
  assert.doesNotMatch(SOURCE, /simultaneous equations?\b[^.]*\bsolve/i);
});

// ================================================================ the figures
const entries = (svg, grid) => {
  const rows = [];
  for (const [, row, col, value] of svg.matchAll(new RegExp(`<text class="svg-t" data-grid="${grid}" data-row="(\\d)" data-col="(\\d)"[^>]*>([^<]*)</text>`, 'g'))) (rows[row - 1] ??= [])[col - 1] = value;
  return rows;
};

test('the picture of two points with one image is worked out from the singular matrix of the worked example', () => {
  const svg = FIGURES['matrix-inverses-same-image']();
  assert.match(svg, /data-matrix="2,6,1,3"/);
  const images = [...svg.matchAll(/data-from="([^"]+)" data-to="([^"]+)"/g)].map(([, from, to]) => [from, to]);
  assert.deepEqual(images, [['3,0', '6,3'], ['0,1', '6,3']]);
  assert.deepEqual([...svg.matchAll(/data-back="([^"]+)"/g)].map((found) => found[1]), ['3,0', '0,1']);
  assert.ok(svg.includes('>?</text>'));
});

test('the three grids of lesson 6: the worked matrix, the signs and the transpose', () => {
  const minor = FIGURES['matrix-inverses-minor']();
  assert.deepEqual(entries(minor, 'minor'), WORKED.map((row) => row.map(String)));
  assert.deepEqual([...minor.matchAll(/data-tinted="minor" data-row="(\d)" data-col="(\d)"/g)].map(([, row, col]) => `${row},${col}`), ['1,1', '1,3', '3,1', '3,3']);
  assert.deepEqual(SIGNS.map((row) => row.join('')), ['+\u2212+', '\u2212+\u2212', '+\u2212+']);
  assert.deepEqual(entries(FIGURES['matrix-inverses-signs'](), 'signs'), SIGNS.map((row) => [...row]));
  assert.deepEqual(entries(FIGURES['matrix-inverses-transpose'](), 'transpose'), EXAMPLE.map((row) => row.map(String)));
  for (const [from, to] of SWAPS) assert.deepEqual([...from].reverse(), [...to]);
  assert.equal(SWAPS.length, 3);
  for (const id of Object.keys(FIGURES)) assert.ok(SOURCE.includes(`{fig:${id}}`), id);
});
