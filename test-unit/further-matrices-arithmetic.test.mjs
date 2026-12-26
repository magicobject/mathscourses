// Checks for the Further Pure "Matrices" page (src/pages/courses/further-pure/matrices-arithmetic.html) that a general test
// cannot make. Every matrix answer is worked out again here, from the matrices printed in the question itself, with a small
// matrix calculator written for this file (it shares nothing with the book's answer checker or with the script that wrote the
// page), every typed number is recomputed, and every list of wrong answers is checked against the checker so that no "wrong"
// answer is also a right one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES, P, Q, product, FIRST_ORDER, SECOND_ORDER } from '../src/book/further/figures/matrices-arithmetic.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-pure', 'matrices-arithmetic.html');
const SOURCE = withoutPushIt(readFileSync(PAGE, 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    rows: Number(read('data-rows')),
    cols: Number(read('data-cols')),
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/data-if="([^"]*)"/g)].flatMap((found) => decode(found[1]).split(';').map((x) => x.trim()).filter(Boolean)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc');
const gridQuestions = QUESTIONS.filter((question) => question.mode === 'matrix');

// ---- a matrix calculator, independent of the book's code ----
const mul = (a, b) => a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0)));
const add = (a, b) => a.map((row, i) => row.map((x, j) => x + b[i][j]));
const sub = (a, b) => a.map((row, i) => row.map((x, j) => x - b[i][j]));
const scale = (k, a) => a.map((row) => row.map((x) => k * x));
const power = (a, n) => { let result = a; for (let step = 1; step < n; step += 1) result = mul(result, a); return result; };
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)));
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const sameMatrix = (a, b) => a.length === b.length && a[0].length === b[0].length && a.every((row, i) => row.every((x, j) => near(x, b[i][j])));
/** A typed entry such as "-3", "1/2" or "0.5" as a number. */
const entryValue = (text) => { const [top, bottom] = text.split('/'); return bottom === undefined ? Number(top) : Number(top) / Number(bottom); };
const keyMatrix = (key) => key.split('|').map((row) => row.split(',').map((entry) => entryValue(entry.trim())));

/** Every `mat(...)` in a question's text, in order, with numbers where an entry is a number and null where it is not. */
const matsIn = (text) => [...text.matchAll(/mat\(([^)]*)\)/g)].map((found) => found[1].split(';').map((row) => row.split(',').map((entry) => (/^\s*-?\d+\s*$/.test(entry) ? Number(entry) : null))));
/** The matrices named in a text ("{m:A=mat(...)}", or a bold small letter as in "<b>v</b> = {m:mat(...)}"), one letter each. */
const namedIn = (text) => Object.fromEntries([...text.matchAll(/(?<![A-Za-z])([A-Za-z])=mat\(([^)]*)\)/g), ...text.matchAll(/<b>([a-z])<\/b> = \{m:mat\(([^)]*)\)/g)].map((found) => {
  const rows = found[2].split(';').map((row) => row.split(',').map((entry) => (/^\s*-?\d+\s*$/.test(entry) ? Number(entry) : null)));
  // a matrix with a letter in it is recorded as null, so a later question cannot quietly use an older matrix of the same name
  return [found[1], rows.every((row) => row.every((entry) => entry !== null)) ? rows : null];
}));

// ---- the questions that ask for a matrix: each answer is recomputed from the matrices printed in the question ----
// [text that finds the question (they run in page order), what the key must be, given the named matrices S and every matrix printed in the question].
const GRID_ANSWERS = [
  ['Work out {m:A+B}.', (S) => add(S.A, S.B)],
  ['Work out {m:A-B}.', (S) => sub(S.A, S.B)],
  ['Work out {m:C+D}.', (S) => add(S.C, S.D)],
  ['Work out {m:E+F}.', (S) => add(S.E, S.F)],
  ['Work out {m:A+B-C}.', (S) => sub(add(S.A, S.B), S.C)],
  ['Work out {m:3A}.', (S) => scale(3, S.A)],
  ['Work out {m:-2B}.', (S) => scale(-2, S.B)],
  ['Work out {m:frac(1, 2)B}.', (S) => scale(0.5, S.B)],
  ['Work out {m:2A-3B}.', (S) => sub(scale(2, S.A), scale(3, S.B))],
  ['Work out {m:AB}.', (S) => mul(S.A, S.B)],
  ['Work out {m:C}<b>v</b>.', (S) => mul(S.C, S.v)],
  ['Work out {m:PQ}.', (S) => mul(S.P, S.Q)],
  ['Work out {m:R}<b>t</b>.', (S) => mul(S.R, S.t)],
  ['Work out {m:BA}.', (S) => mul(S.B, S.A)],
  ['Work out {m:ABC}.', (S) => mul(mul(S.A, S.B), S.C)],
  ['Work out {m:AI}', (S) => mul(S.A, identity(2))],
  ['Write down the {m:3*3} identity matrix', () => identity(3)],
  ['so that {m:A+X=O}', (S) => scale(-1, S.A)],
  ['Work out {m:PQ}.', (S) => mul(S.P, S.Q)],
  ['Work out {m:A^2}.', (S) => power(S.A, 2)],
  ['Work out {m:D^3}.', (S) => power(S.D, 3)],
  ['Work out {m:M^4}.', (S) => power(S.M, 4)],
  ['Work out {m:A^2+A}.', (S) => add(power(S.A, 2), S.A)],
  ['Work out {m:N^2}.', (S) => power(S.N, 2)],
  ['for which {m:A+X=B}', (S) => sub(S.B, S.A)],
  ['for which {m:2X=C}', (S) => scale(0.5, S.C)],
  // the unknown column: found here by Cramer's rule from the two matrices printed in the question, not read from the key
  ['Find the column matrix', (S, all) => {
    const [[a, b], [c, d]] = all[0];
    const [[p], [q]] = all[2];
    const det = a * d - b * c;
    return [[(p * d - b * q) / det], [(a * q - c * p) / det]];
  }],
  ['Work out {m:2A+B}.', (S) => add(scale(2, S.A), S.B)],
  ['Work out {m:AB}.', (S) => mul(S.A, S.B)],
  ['Work out {m:BA}.', (S) => mul(S.B, S.A)],
  ['Work out {m:A^2}.', (S) => power(S.A, 2)],
  ['Work out {m:A^3}.', (S) => power(S.A, 3)],
  ['Work out {m:PQ}.', (S) => mul(S.P, S.Q)],
  ['Work out {m:AB}.', (S) => mul(S.A, S.B)],
  ['Work out {m:BA}.', (S) => mul(S.B, S.A)],
  ['Work out {m:AB-BA}.', (S) => sub(mul(S.A, S.B), mul(S.B, S.A))],
  // the three with a letter in the printed matrix are checked at several values of the letter in the next test
  ['Find {m:A^2} in terms of {m:k}', null],
  ['Find {m:PQ}, in terms of {m:a}', null],
  ['Find {m:QP}, in terms of {m:a}', null],
];

test('the typed answer of every matrix question equals the matrix the question asks for, worked out from the matrices in the question', () => {
  // the page puts the question's own matrices in the text, so a key cannot drift from what the student is shown
  let scope = {};
  let nextCheck = 0;
  for (const question of QUESTIONS) {
    scope = { ...scope, ...namedIn(question.text) };
    if (question.mode !== 'matrix') continue;
    const [fragment, expected] = GRID_ANSWERS[nextCheck];
    nextCheck += 1;
    assert.ok(question.text.includes(fragment), `question ${nextCheck} should contain ${fragment}: ${question.text.slice(0, 80)}`);
    if (expected === null) continue;
    const answer = expected(scope, matsIn(question.text));
    assert.equal(question.rows, answer.length, `${fragment}: rows`);
    assert.equal(question.cols, answer[0].length, `${fragment}: columns`);
    for (const key of question.keys) assert.ok(sameMatrix(keyMatrix(key), answer), `${fragment}: key "${key}" is not ${JSON.stringify(answer)}`);
  }
  assert.equal(nextCheck, GRID_ANSWERS.length, 'every check was used, so no question was skipped or added without a check');
  assert.ok(gridQuestions.length >= 35, `${gridQuestions.length} matrix questions`);
});

test('the answers with a letter in them are right for every value of the letter', () => {
  const [squareOfA, productPQ, productQP] = gridQuestions.slice(-3);
  const evaluate = (entry, letter, value) => Function(letter, `return ${entry.replace(/(\d)([a-z])/g, '$1*$2')};`)(value);
  const evaluateKey = (key, letter, value) => key.split('|').map((row) => row.split(',').map((entry) => evaluate(entry.trim(), letter, value)));
  for (const k of [-3, 0, 2, 5]) {
    const A = [[2, k], [1, -1]];
    for (const key of squareOfA.keys) assert.ok(sameMatrix(evaluateKey(key, 'k', k), power(A, 2)), `A squared at k = ${k}: ${key}`);
  }
  for (const a of [-3, 0, 2, 5]) {
    const P = [[2, 1], [0, 1]];
    const Q = [[1, a], [0, 3]];
    for (const key of productPQ.keys) assert.ok(sameMatrix(evaluateKey(key, 'a', a), mul(P, Q)), `PQ at a = ${a}: ${key}`);
    for (const key of productQP.keys) assert.ok(sameMatrix(evaluateKey(key, 'a', a), mul(Q, P)), `QP at a = ${a}: ${key}`);
  }
  // every form of each entry the author expects is listed: both orders of a sum
  assert.ok(squareOfA.keys.length >= 4 && productPQ.keys.length >= 2 && productQP.keys.length >= 2);
});

// ---- the typed numbers ----
const find = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};
const only = (fragment) => { const question = find(fragment); assert.equal(question.mode, 'value', fragment); assert.equal(question.keys.length, 1, `${fragment}: one key`); return entryValue(question.keys[0]); };

test('the typed number of every number question equals what the question asks for', () => {
  // column vectors and equations
  assert.equal(only('Work out the top number of <b>a</b> + <b>b</b>'), 2 + 3);
  assert.equal(only('Work out the bottom number of 3<b>a</b>'), 3 * -1);
  assert.equal(only('Solve {m:2x+y=7} and {m:x-y=2} together'), (7 * -1 - 1 * 2) / (2 * -1 - 1 * 1)); // Cramer's rule
  assert.equal(only('Work out {m:3*(-2)+4*5}'), 3 * -2 + 4 * 5);
  assert.equal(only('Work out {m:(-1)*(-4)+2*3}'), -1 * -4 + 2 * 3);
  assert.equal(only('Solve {m:3x-2=10}'), (10 + 2) / 3);
  assert.equal(only('{m:2x+3y=8} and {m:x=1}'), (8 - 2 * 1) / 3);
  // lesson 1: read from the matrices printed in the questions
  const B = namedIn(find('How many columns does B have').text).B;
  assert.equal(only('How many columns does B have'), B[0].length);
  const C = namedIn(find('Write down the entry in row 2, column 3').text).C;
  assert.equal(only('Write down the entry in row 2, column 3'), C[1][2]);
  assert.equal(only('A matrix has order {m:3*5}'), 3 * 5);
  // lesson 2
  const GH = namedIn(find('Find the entry in row 2, column 1 of {m:G-H}').text);
  assert.equal(only('Find the entry in row 2, column 1 of {m:G-H}'), GH.G[1][0] - GH.H[1][0]);
  // lesson 3: k with kA = C, checked on every entry
  const kA = namedIn(find('for which {m:kA=C}').text);
  assert.ok(sameMatrix(scale(only('for which {m:kA=C}'), kA.A), kA.C));
  // lesson 4
  assert.equal(only('How many rows does {m:PQ} have'), 4);
  const AB = namedIn(find('Find the entry in row 1, column 2 of {m:AB}').text);
  assert.equal(only('Find the entry in row 1, column 2 of {m:AB}'), mul(AB.A, AB.B)[0][1]);
  const wc = namedIn(find('has a single entry').text);
  assert.equal(only('has a single entry'), mul(wc.w, wc.c)[0][0]);
  // lesson 5: the k that makes AB = BA, and no other
  const commute = (k) => { const A = [[2, 1], [0, 1]]; const B = [[1, k], [0, 3]]; return sameMatrix(mul(A, B), mul(B, A)); };
  const kCommute = only('find the value of {m:k}');
  assert.ok(commute(kCommute));
  for (const other of [-3, -1, 0, 1, 2]) if (other !== kCommute) assert.ok(!commute(other), `k = ${other} should not make them commute`);
  // lesson 7: the bottom-left entry of M^20, found by multiplying out
  const M = namedIn(find('bottom-left entry of {m:M^20}').text).M;
  assert.equal(only('bottom-left entry of {m:M^20}'), power(M, 20)[1][0]);
  // lesson 8
  assert.equal(only('{m:mat(3x+1, 2; y-4, 5)=mat(10, 2; 1, 5)}. Find {m:x}'), (10 - 1) / 3);
  assert.equal(only('The same equation, {m:mat(3x+1, 2; y-4, 5)=mat(10, 2; 1, 5)}. Find {m:y}'), 1 + 4);
  // a + 2b = 11 and a - b = 2
  const a = only('{m:mat(a+2b, 1; 0, a-b)=mat(11, 1; 0, 2)}. Find {m:a}');
  const b = only('The same equation, {m:mat(a+2b, 1; 0, a-b)=mat(11, 1; 0, 2)}. Find {m:b}');
  assert.deepEqual({ sum: a + 2 * b, difference: a - b }, { sum: 11, difference: 2 });
  // flip it: mat(2, k; 1, 3) times (1; 2) is (8; 7)
  const k = only('{m:mat(2, k; 1, 3)mat(1; 2)=mat(8; 7)}. Find {m:k}');
  assert.ok(sameMatrix(mul([[2, k], [1, 3]], [[1], [2]]), [[8], [7]]));
});

test('the flip-it, spot and exam numbers are right when put back into the question', () => {
  // {m:mat(3, 1; 2, a)mat(b; 1)=mat(7; 1)}: b from the top entry, a from the bottom
  const flipB = find('mat(3, 1; 2, a)mat(b; 1)=mat(7; 1)}. Find {m:b}');
  const flipA = find('and you have found {m:b=2}. Now find {m:a}');
  const bValue = entryValue(flipB.keys[0]);
  const aValue = entryValue(flipA.keys[0]);
  assert.ok(sameMatrix(mul([[3, 1], [2, aValue]], [[bValue], [1]]), [[7], [1]]));
  assert.equal(bValue, 2, 'the question for a says b = 2');
  // M = (1, a; 0, 1) with M squared = (1, 6; 0, 1)
  const aSquare = entryValue(find('{m:M^2=mat(1, 6; 0, 1)}. Find {m:a}').keys[0]);
  assert.ok(sameMatrix(power([[1, aSquare], [0, 1]], 2), [[1, 6], [0, 1]]));
  // orders: A (3 by 2) and AB (3 by 3), so B has 2 rows
  assert.equal(entryValue(find('How many rows does B have').keys[0]), 2);
  // the mixed review: A times (k, 1) is (3, 8)
  const review = find('and {m:A*mat(k; 1)=mat(3; 8)}');
  const A = namedIn(review.text).A;
  assert.ok(sameMatrix(mul(A, [[entryValue(review.keys[0])], [1]]), [[3], [8]]));
  // exam: A squared equals (6, 2; 1, 3), with A = (2, k; 1, -1)
  const examK = entryValue(find('Given that {m:A^2=mat(6, 2; 1, 3)}, find {m:k}').keys[0]);
  assert.ok(sameMatrix(power([[2, examK], [1, -1]], 2), [[6, 2], [1, 3]]));
  // exam: PQ = QP
  const examA = entryValue(find('Given that {m:PQ=QP}, find the value of {m:a}').keys[0]);
  const P = [[2, 1], [0, 1]];
  const Q = [[1, examA], [0, 3]];
  assert.ok(sameMatrix(mul(P, Q), mul(Q, P)));
  // exam: orders. A is 2 by 3, B is 3 by 4, C is 4 by 5
  assert.equal(entryValue(find('How many rows does {m:AB} have').keys[0]), 2);
  assert.equal(entryValue(find('How many columns does {m:AB} have').keys[0]), 4);
  assert.equal(entryValue(find('How many columns does the matrix {m:ABC} have').keys[0]), 5);
  // exam: x + y = 9 and x - y = 3
  const x = entryValue(find('{m:mat(x+y, 5; 2, x-y)=mat(9, 5; 2, 3)}. Find {m:x}').keys[0]);
  const y = entryValue(find('[1 mark] Find {m:y}').keys[0]);
  assert.deepEqual({ sum: x + y, difference: x - y }, { sum: 9, difference: 3 });
});

test('the multiple-choice questions about orders and definitions have the right option marked', () => {
  const correct = (fragment) => {
    const question = find(fragment);
    assert.equal(question.type, 'mc', fragment);
    return /<li data-correct>([\s\S]*?)<\/li>/.exec(question.block)[1];
  };
  const matrixOrderOf = (rows) => rows.length + 'x' + rows[0].length;
  assert.equal(matrixOrderOf(namedIn(find('What is the order of {m:A=').text).A), '2x3');
  assert.match(correct('What is the order of {m:A='), /^\{m:2\*3\}$/);
  assert.match(correct('P has order {m:3*2} and Q has order {m:2*5}'), /order \{m:3\*5\}/); // (3 by 2)(2 by 5) is 3 by 5
  assert.match(correct('R has order {m:3*2} and S has order {m:3*2}'), /not defined/); // columns 2, rows 3
  assert.match(correct('Which of the products {m:PQ} and {m:QP} are defined'), /^\{m:PQ\} only$/); // (2 by 3)(3 by 3) is defined, (3 by 3)(2 by 3) is not
  assert.match(correct('P has order {m:2*3} and Q has order {m:3*2}. Which statement is true?'), /order \{m:2\*2\}[\s\S]*order \{m:3\*3\}/); // PQ is 2 by 2, QP is 3 by 3
  assert.match(correct('The matrix A has order {m:2*3}. Which statement is true?'), /not defined/);
  assert.match(correct('{m:AB} has order {m:4*3}. What is the order of B?'), /\{m:2\*3\}/); // A is 4 by 2 so B has 2 rows; AB has 3 columns
  assert.match(correct('Are {m:mat(1, 2, 3)} and {m:mat(1; 2; 3)} equal?'), /^No/);
  assert.match(correct('{m:PQ=O}, but P and Q are not the zero matrix'), /does not mean/);
  // the example in the Dev question really is a product of two non-zero matrices that is zero
  assert.ok(sameMatrix(mul([[1, 1], [1, 1]], [[1, -1], [-1, 1]]), [[0, 0], [0, 0]]));
  // Ana's wrong answer is the product of the matching entries
  const [anaA, anaB, anaClaim] = matsIn(find('<b>Ana says:</b>').text);
  assert.ok(sameMatrix(anaClaim, anaA.map((row, i) => row.map((x, j) => x * anaB[i][j]))), "Ana's matrix is the entry-by-entry product");
  assert.ok(!sameMatrix(anaClaim, mul(anaA, anaB)), 'and it is not the product');
});

test('the worked examples and the Key idea boxes state numbers that are true', () => {
  // each "{m:name=mat(...)}" sum or product written in the lessons, checked by multiplying out
  const examples = [
    // [matrices, claimed result, what to do]
    [[[3, -2], [1, 5]], [[4, 1], [-6, 2]], 'add', [[7, -1], [-5, 7]]],
    [[[3, -2], [1, 5]], [[4, 1], [-6, 2]], 'sub', [[-1, -3], [7, 3]]],
    [[[1, 3], [2, -1]], [[4, 0], [2, 5]], 'mul', [[10, 15], [6, -5]]],
    [[[1, 2, 0], [3, -1, 4]], [[2, 1], [0, 5], [-1, 3]], 'mul', [[2, 11], [2, 10]]],
    [[[1, 2], [0, 1]], [[3, 0], [1, 4]], 'mul', [[5, 8], [1, 4]]],
    [[[3, 0], [1, 4]], [[1, 2], [0, 1]], 'mul', [[3, 6], [1, 6]]],
    [[[1, 1], [1, 1]], [[1, -1], [-1, 1]], 'mul', [[0, 0], [0, 0]]],
    [[[1, 2], [3, 4]], [[0, 1], [1, 0]], 'mul', [[2, 1], [4, 3]]],
  ];
  const operations = { add, sub, mul };
  for (const [left, right, operation, claimed] of examples) assert.ok(sameMatrix(operations[operation](left, right), claimed), `${operation} ${JSON.stringify(left)} ${JSON.stringify(right)}`);
  // each claimed result appears in the page as a matrix
  for (const claimed of [[[7, -1], [-5, 7]], [[10, 15], [6, -5]], [[2, 11], [2, 10]], [[5, 8], [1, 4]], [[3, 6], [1, 6]]]) {
    assert.ok(SOURCE.includes(`mat(${claimed.map((row) => row.join(', ')).join('; ')})`), `the page shows ${JSON.stringify(claimed)}`);
  }
  // associativity example, grouped both ways
  const A = [[1, 1], [0, 1]];
  const B = [[2, 0], [1, 1]];
  const C = [[1, 2], [0, 1]];
  assert.ok(sameMatrix(mul(mul(A, B), C), mul(A, mul(B, C))));
  // diagonal powers and the pattern of M
  assert.ok(sameMatrix(power([[2, 0], [0, -1]], 4), [[16, 0], [0, 1]]));
  for (let n = 2; n <= 8; n += 1) assert.ok(sameMatrix(power([[1, 1], [0, 1]], n), [[1, n], [0, 1]]));
  // (A + B)^2 is not A^2 + 2AB + B^2 for the matrices of the first example
  const P = [[1, 2], [0, 1]];
  const Q = [[3, 0], [1, 4]];
  assert.ok(!sameMatrix(power(add(P, Q), 2), add(add(power(P, 2), scale(2, mul(P, Q))), power(Q, 2))));
  assert.ok(sameMatrix(power(add(P, Q), 2), add(add(power(P, 2), add(mul(P, Q), mul(Q, P))), power(Q, 2))));
});

test('every accepted answer is accepted by the checker, in the mode the question names', () => {
  assert.ok(typed.length >= 55, `the page has ${typed.length} typed questions`);
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
});

test('the matrix keys are readable, the right size, within the box limit, and a grid never gives away an order question', () => {
  for (const question of gridQuestions) {
    for (const key of question.keys) {
      const read = readMatrix(key);
      assert.ok(read.ok, `${key} is readable`);
      assert.equal(read.rows.length, question.rows, `${key}: rows`);
      assert.ok(read.rows.every((row) => row.length === question.cols), `${key}: columns`);
      assert.ok(read.rows.every((row) => row.every((entry) => entry.length <= MAX_ENTRY_LENGTH)), `${key}: an entry is longer than a grid box holds`);
    }
    // "is AB defined" and "what order is AB" are typed or multiple choice, never a grid (design rule 6)
    const plain = question.text.replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(plain, /\b(order of|what order|is defined|are defined|conformable)\b/i, plain.slice(0, 80));
  }
});

test('the decimal form of a fraction in a matrix key is accepted, and so is 2/4 for 1/2 (an equal value, 9 Dec 2026)', () => {
  const halves = gridQuestions.find((question) => question.text.includes('Work out {m:frac(1, 2)B}'));
  assert.equal(halves.keys.length, 2, 'the fractions as written, and the decimals');
  assert.ok(matches('2, 0.5 | -1, 3', halves.keys, 'matrix'));
  assert.ok(matches('2, 1/2 | -1, 3', halves.keys, 'matrix'));
  assert.ok(matches('2, 2/4 | -1, 3', halves.keys, 'matrix'));
  assert.ok(!matches('2, 0.33 | -1, 3', halves.keys, 'matrix'));
});

test('no wrong answer with its own message is also a right answer, and every message has a written answer to match', () => {
  const clashes = [];
  let withMessages = 0;
  for (const question of typed) {
    if (question.wrongs.length > 0) withMessages += 1;
    for (const wrong of question.wrongs) if (matches(wrong, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong}" is a right answer for ${question.keys.join(' ; ')}`);
  }
  assert.deepEqual(clashes, []);
  assert.ok(withMessages >= typed.length - 25, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('every wrong-answer message of a matrix question is readable as a matrix', () => {
  const unreadable = [];
  for (const question of gridQuestions) for (const wrong of question.wrongs) if (!readMatrix(wrong).ok) unreadable.push(wrong);
  assert.deepEqual(unreadable, []);
});

test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = question.text.replace(/<[^>]+>/g, '').slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const options = question.block.match(/<li data-correct>/g) ?? [];
      const reasons = question.block.match(/<li data-why="[^"]+">/g) ?? [];
      if (options.length !== 1) problems.push(`${name}: ${options.length} right options`);
      if (reasons.length < 2) problems.push(`${name}: fewer than two reasons`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 80, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the answer back to the matrices', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examQuestions = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0].match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 10, `${examQuestions.length} exam-style parts`);
  assert.ok((SOURCE.match(/<ul class="markscheme">/g) ?? []).length >= 10);
  assert.ok(gridQuestions.length >= 35, 'most check questions use the matrix grid');
  assert.ok(QUESTIONS.filter((question) => question.type === 'mc').length >= 20);
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, and they run 1, 2, 3 ...', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6', '7', '8']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
});

test('the page says which exam boards need it and what to do about calculators, and links nowhere outside the site', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
});

test('the first Key box links the A-level topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]), ['../a-level/vectors-2d.html', '../a-level/simultaneous.html']);
});

test('a "How to type a matrix answer" bulleted list comes before the first matrix question', () => {
  const box = /<div class="key" id="how-to-type-matrix">([\s\S]*?)<\/div>/.exec(SOURCE);
  assert.ok(box, 'the box is there');
  const boxStart = SOURCE.indexOf('id="how-to-type-matrix"');
  const firstGrid = SOURCE.indexOf('data-mode="matrix"');
  assert.ok(boxStart > 0 && boxStart < firstGrid, 'the box sits before the first matrix question');
  assert.match(box[1], /How to type a matrix answer/);
  const bullets = box[1].match(/<li>/g) ?? [];
  assert.ok(bullets.length >= 4 && bullets.length <= 8, `${bullets.length} bullets`);
  for (const rule of ['Tab', 'arrow', 'Enter', '-3', '1/2']) assert.ok(box[1].includes(rule), rule);
  assert.doesNotMatch(SOURCE, /Type it like (?!<span class="typed">)/);
});

test('the page covers what the syllabus lists for this topic and nothing from the later matrix topics', () => {
  const plain = SOURCE.replace(/<[^>]+>/g, ' ');
  for (const word of ['order', 'conformable', 'scalar', 'zero matrix', 'identity matrix', 'commutative', 'associative']) assert.ok(plain.includes(word), word);
  // determinants, inverses and transformations belong to later topics (they are only named as "later")
  assert.doesNotMatch(SOURCE, /dmat\(|find the inverse|invertible|singular matrix/i);
});

// ================================================================ the figures
const cellsOf = (svg, grid) => [...svg.matchAll(/<text class="svg-t" data-grid="([^"]+)" data-row="(\d)" data-col="(\d)"[^>]*>([^<]*)<\/text>/g)]
  .filter(([, name]) => name === grid)
  .map(([, , row, col, value]) => ({ row: Number(row), col: Number(col), value: Number(value.replace('\u2212', '-')) }));
const asMatrix = (cells) => { const rows = []; for (const { row, col, value } of cells) (rows[row - 1] ??= [])[col - 1] = value; return rows; };

test('the figure of the product reads back as P, Q and PQ, with the row, the column and the entry they make shaded', () => {
  const svg = FIGURES['matrices-arithmetic-row-column']();
  assert.deepEqual(asMatrix(cellsOf(svg, 'P')), P.map((row) => [...row]));
  assert.deepEqual(asMatrix(cellsOf(svg, 'Q')), Q.map((row) => [...row]));
  assert.deepEqual(asMatrix(cellsOf(svg, 'PQ')), product(P, Q));
  assert.deepEqual(product(P, Q), [[10, 15], [6, -5]]);
  const tinted = [...svg.matchAll(/data-tinted="(\w+)" data-row="(\d)" data-col="(\d)"/g)].map(([, name, row, col]) => `${name} ${row},${col}`);
  assert.deepEqual(tinted, ['P 1,1', 'P 1,2', 'Q 1,2', 'Q 2,2', 'PQ 1,2']);
  assert.ok(svg.includes('1(0) + 3(5) = 15'));
  assert.ok(SOURCE.indexOf('{fig:matrices-arithmetic-row-column}') > SOURCE.indexOf('Worked example: a 2 by 2 product'));
});

test('the figure of the orders draws each rectangle with the shape of its order, and both figures are on the page', () => {
  const svg = FIGURES['matrices-arithmetic-orders']();
  const rectangles = [...svg.matchAll(/data-order="(\d),(\d)" points="([^"]+)"/g)].map(([, rows, cols, points]) => {
    const corners = points.split(' ').map((pair) => pair.split(',').map(Number));
    return { rows: Number(rows), cols: Number(cols), width: corners[1][0] - corners[0][0], height: corners[2][1] - corners[1][1] };
  });
  assert.deepEqual(rectangles.map(({ rows, cols }) => [rows, cols]), [[...FIRST_ORDER], [...SECOND_ORDER]]);
  for (const { rows, cols, width, height } of rectangles) assert.equal(width / cols, height / rows);
  assert.equal(FIRST_ORDER[1], SECOND_ORDER[0]);
  assert.ok(svg.includes(`order of the product: ${FIRST_ORDER[0]} by ${SECOND_ORDER[1]}`));
  for (const id of Object.keys(FIGURES)) assert.ok(SOURCE.includes(`{fig:${id}}`), id);
});
