// Checks for the Further Pure "Solving equations with matrices" page (src/pages/courses/further-pure/simultaneous-equations-matrices.html)
// that a general test cannot make.
//
// Every typed answer, grid answer and multiple-choice claim is worked out again here from the equations printed in the question,
// with a solver written for this file that shares nothing with the page's method (the inverse formula): the equations are read
// out of the question text (a small parser that moves every term to the left and reads a coefficient such as k or (k+1)), the
// solution is found by Gauss-Jordan elimination with partial pivoting, and the number of solutions by comparing the rank of the
// matrix of coefficients with the rank of the augmented matrix. Unknown values of k are found by scanning candidate values. Every
// wrong answer that has its own message is shown to be the value its named slip gives (each slip is written out again here and
// matched to its message by wording), and every sum, product, determinant, inverse and matrix equation written in a hint, message,
// solution or mark scheme is worked out again (the evaluator below reads dmat(...), frac(...) and M^(-1)).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readMatrix, MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';
import { FIGURES, PAIRS } from '../src/book/further/figures/simultaneous-equations-matrices.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'simultaneous-equations-matrices.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', deg: 'Â°', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', middot: '.', prime: "'" };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
/** What a reader would say: the tags gone and every {m:...} replaced by its text. */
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
const apply = (M, vector) => M.map((row) => row.reduce((sum, x, k) => sum + x * vector[k], 0));
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
const columnOf = (vector) => vector.map((x) => [x]);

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
/** The rank of a matrix by elimination. */
function rank(M) {
  const rows = M.map((row) => [...row]);
  let found = 0;
  for (let c = 0; c < rows[0].length && found < rows.length; c += 1) {
    let pivot = found;
    for (let r = found + 1; r < rows.length; r += 1) if (Math.abs(rows[r][c]) > Math.abs(rows[pivot][c])) pivot = r;
    if (Math.abs(rows[pivot][c]) < 1e-9) continue;
    [rows[pivot], rows[found]] = [rows[found], rows[pivot]];
    for (let r = found + 1; r < rows.length; r += 1) {
      const factor = rows[r][c] / rows[found][c];
      rows[r] = rows[r].map((x, k) => x - factor * rows[found][k]);
    }
    found += 1;
  }
  return found;
}
/** How many solutions: 'unique', 'none' or 'infinite'. */
function howMany(A, b) {
  const augmented = A.map((row, i) => [...row, b[i]]);
  const rankA = rank(A);
  if (rankA < rank(augmented)) return 'none';
  return rankA === A.length ? 'unique' : 'infinite';
}
/** The solution of A x = b, or null when the matrix is singular. */
const solve = (A, b) => { const inv = inverse(A); return inv === null ? null : apply(inv, b); };

// ---------------------------------------------------------------- reading equations out of the text of a question
/** The terms of one side of an equation, split at a + or - that is not inside brackets. */
function splitTerms(side) {
  const terms = [];
  let depth = 0;
  let current = '';
  for (const character of side.replace(/\s+/g, '')) {
    if (character === '(') depth += 1;
    if (character === ')') depth -= 1;
    if ((character === '+' || character === '-') && depth === 0 && current !== '') { terms.push(current); current = ''; }
    current += character;
  }
  if (current !== '') terms.push(current);
  return terms;
}
const numberFrom = (expression, k) => Function('k', `return (${expression});`)(k);
/** Coefficients of each named unknown and the constant, for one side. A coefficient may use k, such as k or (k+1). */
function readSide(side, names, k) {
  const coefficients = Object.fromEntries(names.map((name) => [name, 0]));
  let constant = 0;
  const pattern = new RegExp(`^([+-]?)(.*?)([${names.join('')}])$`);
  for (const term of splitTerms(side)) {
    const found = pattern.exec(term);
    if (found) coefficients[found[3]] += (found[1] === '-' ? -1 : 1) * (found[2] === '' ? 1 : numberFrom(found[2], k));
    else constant += numberFrom(term.replace(/^\+/, ''), k);
  }
  return { coefficients, constant };
}
/** One equation as { row, rhs }, with every unknown moved to the left and every number to the right. */
function readEquation(text, names, k = 0) {
  const [left, right] = text.split('=');
  const l = readSide(left, names, k);
  const r = readSide(right, names, k);
  return { row: names.map((name) => l.coefficients[name] - r.coefficients[name]), rhs: r.constant - l.constant };
}
/** Every {m:...} in the html that is an equation in the named unknowns (and k, when allowed), as its text. */
function equationTexts(html, names, allowK = false) {
  const letters = new Set([...names, ...(allowK ? ['k'] : [])]);
  return [...decode(html).matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]).filter((text) => {
    if ((text.match(/=/g) ?? []).length !== 1 || !/^[-+0-9a-z(). =]*$/.test(text)) return false;
    const used = text.match(/[a-z]/g) ?? [];
    return used.every((letter) => letters.has(letter)) && used.some((letter) => names.includes(letter)) && !/\s\s/.test(text) && !/[a-z] [a-z0-9]/.test(text);
  });
}
/** The system in a question's text: the matrix of coefficients and the column of right-hand sides. */
function systemOf(html, names, k = 0, allowK = false, minUnknowns = 1) {
  const readings = equationTexts(html, names, allowK).map((text) => readEquation(text, names, k)).filter((reading) => reading.row.filter((c) => c !== 0).length >= minUnknowns);
  return { A: readings.map((reading) => reading.row), b: readings.map((reading) => reading.rhs), count: readings.length };
}
const NAMES_BY_SIZE = { 2: ['x', 'y'], 3: ['x', 'y', 'z'] };
/** Read matrices out of text. Letters left in them are replaced from `unknowns`. */
function matricesIn(text, unknowns = {}) {
  const found = [...text.matchAll(/\bmat\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g)];
  assert.ok(found.length > 0, `no matrix in ${text}`);
  return found.map((one) => {
    const filled = one[1].replace(/\b([a-z])\b/g, (whole, letter) => { assert.ok(letter in unknowns, `unknown ${letter} in ${text}`); return `(${unknowns[letter]})`; });
    return evaluate(`mat(${filled})`);
  });
}
const keyEntry = (text) => Function(`return (${text.trim()});`)();
const keyMatrix = (key) => key.split('|').map((row) => row.split(',').map(keyEntry));
const listNumbers = (key) => key.split(/,| or | and /).map((part) => keyEntry(part)).sort((p, q) => p - q);
/** Scan candidate values for an unknown and keep the ones where the statement is true. */
const candidates = Array.from({ length: 321 }, (_, i) => (i - 160) / 4);
const solutions = (statement) => candidates.filter((value) => { try { return statement(value); } catch { return false; } });

// ---------------------------------------------------------------- checking one question against its slips
const covered = new Set();
const nameOf = (question) => plain(question.text).slice(0, 60);
function checkSlips(question, name, answerIsEqual, slips, equalTo) {
  assert.equal(question.wrongs.length, slips.length, `${name}: ${question.wrongs.length} wrong answers with messages against ${slips.length} slips`);
  slips.forEach(([value, wording], i) => {
    assert.ok(equalTo(question.wrongs[i].value, value), `${name}: the wrong answer "${question.wrongs[i].value}" is not the slip ${JSON.stringify(value)}`);
    assert.ok(!answerIsEqual(value), `${name}: a slip equals the answer`);
    assert.match(spoken(question.wrongs[i].message), wording,`${name}: the message for ${JSON.stringify(value)} names the slip`);
  });
}
function expectValue(question, answer, slips = []) {
  covered.add(question);
  const name = nameOf(question);
  assert.equal(question.mode, 'value', name);
  for (const key of question.keys) assert.ok(near(keyEntry(key), answer), `${name}: key "${key}" is not ${answer}`);
  checkSlips(question, name, (value) => near(value, answer), slips, (given, value) => near(keyEntry(given), value));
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
  checkSlips(question, name, (values) => values.length === expected.length && values.every((x, i) => near(x, expected[i])), slips.map(([values, wording]) => [[...values].sort((p, q) => p - q), wording]),
    (given, values) => given.split(';').every((alternative) => { const numbers = listNumbers(alternative); return numbers.length === values.length && numbers.every((x, i) => near(x, values[i])); }));
}
function expectMatrix(question, answer, slips = []) {
  covered.add(question);
  const name = nameOf(question);
  assert.equal(question.mode, 'matrix', name);
  assert.equal(question.rows, answer.length, `${name}: rows`);
  assert.equal(question.cols, answer[0].length, `${name}: columns`);
  for (const key of question.keys) assert.ok(sameMatrix(keyMatrix(key), answer), `${name}: key "${key}" is not ${JSON.stringify(answer)}`);
  checkSlips(question, name, (value) => sameMatrix(value, answer), slips, (given, value) => sameMatrix(keyMatrix(given), value));
}
const onlyRight = (question) => { const right = question.options.filter((option) => option.correct); assert.equal(right.length, 1, 'one right option'); return right[0]; };
const closeTo = (a, b) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => closeTo(x, b[i])) : near(a, b));
const assertClose = (actual, expected, message) => assert.ok(closeTo(actual, expected), message ?? `${JSON.stringify(actual)} is not ${JSON.stringify(expected)}`);
/** A note that this question has been checked by a test that does not go through the helpers above. */
const visit = (question) => { covered.add(question); return question; };

// ---------------------------------------------------------------- the named slips of a solving question, each written out again
const SLIPS = {
  useA: (A, b) => apply(A, b),
  noDivide: (A, b) => apply([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]], b),
  keepDiagonal: (A, b) => apply(scaleBy(1 / det(A), [[A[0][0], -A[0][1]], [-A[1][0], A[1][1]]]), b),
  keepSigns: (A, b) => apply(scaleBy(1 / det(A), [[A[1][1], A[0][1]], [A[1][0], A[0][0]]]), b),
  wrongDetSign: (A, b) => apply(inverse(A), b).map((x) => -x),
  swapUnknowns: (A, b) => [...apply(inverse(A), b)].reverse(),
  transposeInv: (A, b) => apply(transpose(inverse(A)), b),
};
// the order matters: "the determinant the wrong way round" must be tried before "the solution the wrong way round"
const SLIP_WORDS = [
  ['useA', /multiplied the right-hand column by A itself/],
  ['noDivide', /left out the division by the determinant/],
  ['keepDiagonal', /did not swap the two numbers on the main diagonal/],
  ['keepSigns', /did not change the signs of the other two entries/],
  ['wrongDetSign', /determinant the wrong way round/],
  ['swapUnknowns', /solution the wrong way round|value of another unknown/],
  ['transposeInv', /transpose of the inverse/],
];
const slipNamed = (message) => SLIP_WORDS.find(([, wording]) => wording.test(message))?.[0];

// ================================================================ placeholder for the evaluator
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


// ================================================================ the solver, checked against the rules the page teaches
test('the solver: the inverse method, Gaussian elimination and the rank test agree, and the facts the page teaches hold', () => {
  const values = [-3, -1, 0, 2, 4];
  let unique = 0;
  let none = 0;
  let infinite = 0;
  for (const a of values) for (const b of values) for (const c of values) for (const d of values) {
    const A = [[a, b], [c, d]];
    for (const rhs of [[1, 2], [3, 6], [0, 0]]) {
      const kind = howMany(A, rhs);
      if (a * d - b * c !== 0) {
        assert.equal(kind, 'unique');
        unique += 1;
        const x = solve(A, rhs);
        assert.ok(closeTo(apply(A, x), rhs), 'A x = b');
        const formula = apply(scaleBy(1 / (a * d - b * c), [[d, -b], [-c, a]]), rhs);
        assert.ok(closeTo(x, formula), 'the swap-and-negate formula agrees');
      } else {
        assert.notEqual(kind, 'unique');
        if (kind === 'none') none += 1; else infinite += 1;
      }
    }
  }
  assert.ok(unique > 1000 && none > 100 && infinite > 100, `${unique} unique, ${none} none, ${infinite} infinite`);
  // the page's picture: a singular matrix with b on the line it squashes the plane onto gives infinitely many, off it gives none
  assert.equal(howMany([[1, 2], [2, 4]], [3, 6]), 'infinite');
  assert.equal(howMany([[1, 2], [2, 4]], [3, 7]), 'none');
  assert.equal(howMany([[1, 2], [1, 2]], [3, 5]), 'none');
  // the order matters: A^-1 on the left
  const A = [[3, 1], [5, 2]];
  assert.ok(closeTo(solve(A, [5, 9]), [1, 2]));
  assert.ok(!closeTo(apply(A, [5, 9]), [1, 2]), 'multiplying by A is not multiplying by A^-1');
  // a 3 by 3 inverse is two-sided, and the equations with a non-zero determinant have exactly one solution
  const B = [[1, 2, 3], [0, 1, 4], [5, 6, 0]];
  assert.ok(closeTo(cleaned(mul(B, inverse(B))), identity(3)) && closeTo(cleaned(mul(inverse(B), B)), identity(3)));
  assert.equal(det(B), 1);
  assert.equal(det([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), 0);
  assert.equal(inverse([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), null);
  // the parser: a coefficient with k, brackets, an unknown on the right and a missing unknown
  assert.deepEqual(readEquation('kx+(k+1)y=6', ['x', 'y'], 3), { row: [3, 4], rhs: 6 });
  assert.deepEqual(readEquation('y=2x-1', ['x', 'y']), { row: [-2, 1], rhs: -1 });
  assert.deepEqual(readEquation('2y+x=5', ['x', 'y']), { row: [1, 2], rhs: 5 });
  assert.deepEqual(readEquation('x-3z=-4', ['x', 'y', 'z']), { row: [1, 0, -3], rhs: -4 });
  assert.deepEqual(readEquation('-x+2y=12', ['x', 'y']), { row: [-1, 2], rhs: 12 });
});

// ================================================================ every solving question, worked out again from its own equations
test('every solving question: the answer is the solution of the equations in its text, and every wrong answer is the value its named slip gives', () => {
  const solving = QUESTIONS.filter((question) => question.type === undefined && question.text.includes('Use matrices to solve'));
  assert.ok(solving.length >= 37, `${solving.length} solving questions`);
  let withGivenInverse = 0;
  let threeByThree = 0;
  let slipsChecked = 0;
  for (const question of solving) {
    covered.add(question);
    const name = nameOf(question);
    const letters = /Type \{m:mat\(([a-z]); ([a-z])(?:; ([a-z]))?\)\}/.exec(question.text);
    const names = letters ? letters.slice(1).filter(Boolean) : null;
    const asked = /Find \{m:([a-z])\}\. Type only the number/.exec(question.text)?.[1];
    // the equations: two or three, in x, y, z or in the letters named in the grid
    const unknowns = names ?? (equationTexts(question.text, ['x', 'y', 'z']).length === 3 ? ['x', 'y', 'z'] : ['x', 'y']);
    const { A, b, count } = systemOf(question.text, unknowns);
    assert.equal(count, unknowns.length, `${name}: one equation for each unknown`);
    const x = solve(A, b);
    assert.ok(x !== null, `${name}: the matrix has an inverse`);
    assert.ok(closeTo(apply(A, x), b), `${name}: the solution satisfies the equations`);
    if (unknowns.length === 3) threeByThree += 1;
    const askedIndex = asked === undefined ? -1 : unknowns.indexOf(asked);
    if (asked === undefined) {
      assert.equal(question.mode, 'matrix', name);
      assert.equal(question.rows, unknowns.length);
      assert.equal(question.cols, 1);
      for (const key of question.keys) assert.ok(sameMatrix(keyMatrix(key), columnOf(x)), `${name}: key ${key} is not ${x}`);
    } else {
      assert.ok(askedIndex >= 0, `${name}: the unknown asked for`);
      assert.equal(question.mode, 'value', name);
      for (const key of question.keys) assert.ok(near(keyEntry(key), x[askedIndex]), `${name}: key ${key} is not ${x[askedIndex]}`);
    }
    // a given inverse is the inverse of the matrix of the equations
    const given = /\{m:A\^\(-1\)=([^{}]*)\}/.exec(decode(question.text));
    if (given) {
      withGivenInverse += 1;
      assert.ok(sameMatrix(cleaned(evaluate(given[1])), inverse(A)), `${name}: the printed inverse is the inverse`);
    }
    // the slips
    const seen = new Set();
    for (const wrong of question.wrongs) {
      const message = spoken(wrong.message);
      const slipName = slipNamed(message);
      assert.ok(slipName, `${name}: a message that names a slip: ${message}`);
      const slipValue = SLIPS[slipName](A, b);
      if (asked === undefined) {
        assert.ok(sameMatrix(keyMatrix(wrong.value), columnOf(slipValue)), `${name}: "${wrong.value}" is not the slip ${slipName} = ${slipValue}`);
        assert.ok(!closeTo(slipValue, x), `${name}: the slip ${slipName} equals the answer`);
      } else {
        assert.ok(near(keyEntry(wrong.value), slipValue[askedIndex]), `${name}: "${wrong.value}" is not the slip ${slipName} = ${slipValue[askedIndex]}`);
        assert.ok(!near(slipValue[askedIndex], x[askedIndex]), `${name}: the slip ${slipName} equals the answer`);
      }
      assert.ok(!seen.has(slipName), `${name}: ${slipName} twice`);
      seen.add(slipName);
      slipsChecked += 1;
      // the numbers in the message
      if (slipName === 'noDivide') assert.equal(Number(/determinant, \{m:(-?\d+)\}/.exec(wrong.message)[1]), det(A), `${name}: the determinant in the message`);
      if (slipName === 'wrongDetSign') {
        const [, shown, truth] = /as \{m:(-?\d+)\} in place of \{m:(-?\d+)\}/.exec(wrong.message);
        assert.equal(Number(truth), det(A), `${name}: the determinant in the message`);
        assert.equal(Number(shown), -det(A), `${name}: the wrong-way-round determinant in the message`);
      }
      if (slipName === 'transposeInv' || slipName === 'keepDiagonal' || slipName === 'keepSigns') assert.ok(A.length >= 2);
    }
  }
  assert.ok(withGivenInverse >= 10, `${withGivenInverse} questions give the inverse`);
  assert.ok(threeByThree >= 7, `${threeByThree} questions with three equations`);
  assert.ok(slipsChecked >= 80, `${slipsChecked} slips checked`);
});

// ================================================================ the answers of the other questions, worked out again
test('the warm-up and recap answers and their slips', () => {
  const [[a, b], [c, d]] = matricesIn(decode(find('Find the determinant of {m:mat(5, 2; 3, 2)}').text))[0];
  expectValue(find('Find the determinant of {m:mat(5, 2; 3, 2)}'), det([[a, b], [c, d]]), [[-det([[a, b], [c, d]]), /other way round/], [a * d + b * c, /added/]]);
  const [P, v] = matricesIn(decode(find('top entry of {m:mat(3, -1; 2, 4)mat(2; 5)}').text));
  expectValue(find('top entry of {m:mat(3, -1; 2, 4)mat(2; 5)}'), mul(P, v)[0][0], [[P[0][0] * v[0][0] + Math.abs(P[0][1]) * v[1][0], /treated/]]);
  const pair = find('{m:x+y=5} and {m:x-y=1}. Find {m:x}');
  const system = systemOf(pair.text, ['x', 'y']);
  const answer = solve(system.A, system.b);
  expectValue(pair, answer[0], [[answer[1], /value of {m:y}|value of y/], [system.b[0] + system.b[1], /2x=6/]]);
  const recap = find('Find the top right entry of {m:M^(-1)} for {m:M=mat(3, 1; 5, 2)}');
  const M = matricesIn(decode(recap.text))[0];
  expectValue(recap, inverse(M)[0][1], [[M[0][1] / det(M), /did not change the signs/], [M[1][0] / det(M), /in place of changing their signs/]]);
  const singular = find('The matrix {m:mat(k, 3; 2, 6)} has no inverse');
  const singularAt = (k) => matricesIn(decode(singular.text), { k })[0];
  assert.deepEqual(solutions((k) => det(singularAt(k)) === 0), [1]);
  expectValue(singular, 1, [[-det(singularAt(0)), /6k=6/]]);
});

test('lesson 1: writing a matrix equation', () => {
  const entry = find('{m:2y+x=5} and {m:3x-y=4} are written as');
  const S1 = systemOf(entry.text, ['x', 'y']);
  expectValue(entry, S1.A[0][0], [[S1.A[0][1], /coefficient of/]]);
  const typedAnswerA = (fragment, names, slipsOf) => {
    const question = find(fragment);
    const S = systemOf(question.text, names);
    expectMatrix(question, S.A, slipsOf(S));
    return S;
  };
  typedAnswerA('{m:3x+2y=5} and {m:x-4y=9} as', ['x', 'y'], (S) => [[transpose(S.A), /columns as rows/], [S.A.map((row) => row.map(Math.abs)), /lost the minus sign/]]);
  const rightHand = find('{m:x+2y=6} and {m:5x-y=3} as');
  const S2 = systemOf(rightHand.text, ['x', 'y']);
  expectMatrix(rightHand, columnOf(S2.b), [[columnOf([...S2.b].reverse()), /wrong order/]]);
  const rearranged = typedAnswerA('Rearrange {m:y=2x-1} and {m:3x+y=9}', ['x', 'y'], (S) => [[[[-S.A[0][0], S.A[0][1]], S.A[1]], /did not change the sign of/], [S.A.map((row) => [row[1], row[0]]), /put the {m:y} column first|put the y column first/]]);
  assert.deepEqual(rearranged.A, [[-2, 1], [3, 1]]);
  const missing = typedAnswerA('Write {m:2x+y=4} and {m:y=3} as', ['x', 'y'], (S) => [[S.A.map((row) => row.map((x) => (x === 0 ? 1 : x))), /missing {m:x}|missing x/]]);
  assert.deepEqual(missing.A, [[2, 1], [0, 1]]);
  const three = typedAnswerA('Write {m:x+y+z=6}, {m:2y-z=1} and {m:x-3z=-4}', ['x', 'y', 'z'], (S) => [[S.A.map((row) => row.map((x) => (x === 0 ? 1 : x))), /missing unknown has coefficient 0/], [transpose(S.A), /columns as rows/]]);
  assert.deepEqual(three.A, [[1, 1, 1], [0, 2, -1], [1, 0, -3]]);
  // reading a matrix equation back as equations
  const reading = find('Which pair of equations is the matrix equation');
  covered.add(reading);
  const [M, , b] = matricesIn(decode(reading.text), { x: 0, y: 0 });
  assert.equal(reading.options.length, 3);
  for (const option of reading.options) {
    const S = systemOf(option.html, ['x', 'y']);
    assert.equal(sameMatrix(S.A, M) && closeTo(S.b, b.map((row) => row[0])), option.correct, `option ${option.html}`);
  }
  // is a given point a solution
  const satisfy = find('Does {m:x=2}, {m:y=1} satisfy');
  covered.add(satisfy);
  const [Ms, , bs] = matricesIn(decode(satisfy.text), { x: 2, y: 1 });
  assert.ok(sameMatrix(mul(Ms, [[2], [1]]), bs), 'the point satisfies the equation');
  assert.match(onlyRight(satisfy).html, /^Yes/);
  const rows = mul(Ms, [[2], [1]]).map((row) => row[0]);
  const claims = satisfy.options.filter((option) => !option.correct).map((option) => Number(/gives (\d+)/.exec(option.html)[1]));
  claims.forEach((claim) => assert.ok(!rows.includes(claim), `${claim} is not a row of the product`));
  assert.deepEqual(rows, [5, 6]);
  // the worked examples
  assert.deepEqual(readEquation('3x+2y=5', ['x', 'y']), { row: [3, 2], rhs: 5 });
  assert.deepEqual(readEquation('y=2x-1', ['x', 'y']), { row: [-2, 1], rhs: -1 });
  assert.deepEqual(readEquation('x+3y=7', ['x', 'y']), { row: [1, 3], rhs: 7 });
  assert.deepEqual(['x+y+z=6', 'y-2z=-1', '2x+z=4'].map((text) => readEquation(text, ['x', 'y', 'z']).row), [[1, 1, 1], [0, 1, -2], [2, 0, 1]]);
});

test('lessons 2 and 3: the multiple-choice questions about the method', () => {
  const side = find('Which line gives <b>x</b>?');
  covered.add(side);
  assert.equal(onlyRight(side).html, '<b>x</b> = {m:A^(-1)}<b>c</b>');
  assert.match(side.options.find((option) => option.html.includes('<b>c</b>{m:A^(-1)}')).why, /left.*not defined/);
  const which = find('Which of these is the solution of {m:2x+y=7} and {m:3x+2y=12}?');
  covered.add(which);
  const S = systemOf(which.text, ['x', 'y']);
  const truth = solve(S.A, S.b);
  assertClose(truth, [2, 3]);
  const reading = (html) => [...decode(html).matchAll(/\{m:x=(-?\d+)\}, \{m:y=(-?\d+)\}/g)].map((found) => [Number(found[1]), Number(found[2])])[0];
  for (const option of which.options) {
    const point = reading(option.html);
    assert.equal(closeTo(point, truth), option.correct, `option ${option.html}`);
    if (!option.correct) assert.ok(!closeTo(apply(S.A, point), S.b), 'a wrong option fails at least one equation');
  }
  assert.ok(closeTo(apply(S.A, [1, 5]).slice(0, 1), [7]) && !near(apply(S.A, [1, 5])[1], 12), 'the third option fits the first equation only');
  const working = find('Which of these is the correct working for {m:x}?');
  covered.add(working);
  const [Mw, , bw] = matricesIn(decode(working.text), { x: 0, y: 0 });
  for (const option of working.options) {
    const right = decode(option.html).replace(/^\{m:mat\(x; y\)=/, '').replace(/\}$/, '');
    const value = evaluate(right);
    assert.equal(sameMatrix(cleaned(mul(Mw, value)), bw), option.correct, `option ${option.html}`);
  }
  const negative = find('has determinant {m:-3}. What does this tell you');
  covered.add(negative);
  assert.match(onlyRight(negative).html, /exactly one solution/);
  assert.equal(det([[2, 1], [1, -1]]), -3);
});

test('lesson 4: the inverse is found once', () => {
  const teacher = find('twenty different columns');
  covered.add(teacher);
  assert.match(onlyRight(teacher).html, /found once/);
  // the worked examples and the faded one: one inverse, three right-hand sides at once
  const A = [[3, 2], [4, 3]];
  assertClose(solve(A, [1, 2]), [-1, 2]);
  assertClose(solve(A, [0, 1]), [-2, 3]);
  assertClose(mul(inverse(A), [[1, 0], [2, 1]]), [[-1, -2], [2, 3]]);
  assertClose(solve([[2, 3], [3, 5]], [4, 6]), [2, 0]);
});

test('lesson 5: no unique solution', () => {
  const zero = find('For two equations in two unknowns, {m:det A=0}');
  covered.add(zero);
  assert.match(onlyRight(zero).html, /no unique solution/);
  const infinite = find('How many solutions do {m:x+2y=3} and {m:3x+6y=9} have?');
  const S3 = systemOf(infinite.text, ['x', 'y']);
  assert.equal(det(S3.A), 0);
  assert.equal(howMany(S3.A, S3.b), 'infinite');
  covered.add(infinite);
  assert.equal(onlyRight(infinite).html, 'Infinitely many');
  const none = find('How many solutions do {m:3x+y=2} and {m:3x+y=7} have?');
  const S4 = systemOf(none.text, ['x', 'y']);
  assert.equal(howMany(S4.A, S4.b), 'none');
  covered.add(none);
  assert.equal(onlyRight(none).html, 'None');
  const withK = (fragment) => { const question = find(fragment); return { question, at: (k) => systemOf(question.text, ['x', 'y'], k, true) }; };
  const firstK = withK('{m:kx+4y=1} and {m:3x+6y=2} do not have a unique solution');
  assert.deepEqual(solutions((k) => det(firstK.at(k).A) === 0), [2]);
  expectValue(firstK.question, 2, [[-det(firstK.at(0).A), /6k=12/]]);
  const squares = withK('{m:kx+3y=1} and {m:12x+ky=2}');
  assert.deepEqual(solutions((k) => det(squares.at(k).A) === 0), [-6, 6]);
  expectList(squares.question, [6, -6], [[[-det(squares.at(0).A)], /k\^2=36|square root of 36/]]);
  const same = withK('Find {m:k} so that {m:3x-y=4} and {m:6x-2y=k}');
  assert.deepEqual(solutions((k) => howMany(same.at(k).A, same.at(k).b) === 'infinite'), [8]);
  assert.ok(candidates.filter((k) => k !== 8).every((k) => howMany(same.at(k).A, same.at(k).b) === 'none'), 'every other k has no solution');
  expectValue(same.question, 8, [[same.at(0).b[0], /copied the/]]);
  const statement = withK('Look at {m:2x+y=3} and {m:6x+3y=k}');
  covered.add(statement.question);
  assert.deepEqual(solutions((k) => howMany(statement.at(k).A, statement.at(k).b) === 'infinite'), [9]);
  assert.ok(candidates.filter((k) => k !== 9).every((k) => howMany(statement.at(k).A, statement.at(k).b) === 'none'));
  assert.ok(candidates.every((k) => det(statement.at(k).A) === 0), 'never a unique solution');
  assert.match(onlyRight(statement.question).html, /infinitely many solutions when {m:k=9}, and none for any other/);
  const gradient = find('Find the gradient of both lines');
  const SG = systemOf(gradient.text, ['x', 'y']);
  const gradients = SG.A.map((row) => -row[0] / row[1]);
  assert.ok(near(gradients[0], gradients[1]) && howMany(SG.A, SG.b) === 'none', 'parallel and different');
  expectValue(gradient, gradients[0], [[-gradients[0], /lost the minus sign/], [SG.b[0] / SG.A[0][1], /intercept/]]);
  // the worked examples
  assert.equal(howMany([[1, 2], [2, 4]], [3, 6]), 'infinite');
  assert.equal(howMany([[1, 2], [2, 4]], [3, 7]), 'none');
  assert.deepEqual(solutions((k) => det([[k, 3], [4, 6]]) === 0), [2]);
  assert.equal(howMany([[2, 3], [4, 6]], [5, 7]), 'none');
  assert.equal(howMany([[3, 6], [1, 2]], [9, 4]), 'none');
  assert.equal(3 * 4, 12);
});

test('lesson 6: three equations in three unknowns', () => {
  const expansion = find('Find the determinant of {m:mat(2, 1, 0; 1, 3, 1; 0, 1, 4)}');
  const M3 = matricesIn(decode(expansion.text))[0];
  const minor = (j) => det([1, 2].map((r) => [0, 1, 2].filter((c) => c !== j).map((c) => M3[r][c])));
  const noAlternation = M3[0][0] * minor(0) + M3[0][1] * minor(1) + M3[0][2] * minor(2);
  expectValue(expansion, det(M3), [[noAlternation, /added the middle term/]]);
  const zero = find('matrix of coefficients of three equations is {m:mat(1, 2, 3; 4, 5, 6; 7, 8, 9)}');
  covered.add(zero);
  assert.equal(det(matricesIn(decode(zero.text))[0]), 0);
  assert.match(onlyRight(zero).html, /no inverse/);
  const withK = find('The matrix {m:mat(1, k, 2; 0, 1, 1; 1, 0, 3)} has no inverse');
  const at = (k) => matricesIn(decode(withK.text), { k })[0];
  assert.deepEqual(solutions((k) => det(at(k)) === 0), [-1]);
  // the slip: every term of the top-row expansion added, so the middle sign is lost
  const middleAdded = (k) => { const M = at(k); return M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) + M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]); };
  expectValue(withK, -1, [[solutions((k) => middleAdded(k) === 0)[0], /added the middle term/]]);
  const nonzero = find('determinant {m:-4}. How many solutions do they have?');
  covered.add(nonzero);
  assert.equal(onlyRight(nonzero).html, 'Exactly one');
  // the worked examples: the inverses printed, and the solutions
  assertClose(inverse([[1, 2, 3], [0, 1, 4], [5, 6, 0]]), [[-24, 18, 5], [20, -15, -4], [-5, 4, 1]]);
  assertClose(solve([[1, 2, 3], [0, 1, 4], [5, 6, 0]], [5, 7, -1]), [1, -1, 2]);
  assertClose(inverse([[1, 1, 1], [1, 2, 3], [1, 3, 6]]), [[3, -3, 1], [-3, 5, -2], [1, -2, 1]]);
  assertClose(solve([[1, 1, 1], [1, 2, 3], [1, 3, 6]], [6, 14, 25]), [1, 2, 3]);
  assert.deepEqual(solutions((k) => det([[1, 2, k], [0, 1, 1], [1, 0, 1]]) === 0), [3]);
  assertClose(inverse([[1, 0, 2], [0, 1, 1], [0, 0, 1]]), [[1, 0, -2], [0, 1, -1], [0, 0, 1]]);
  assertClose(solve([[1, 0, 2], [0, 1, 1], [0, 0, 1]], [7, 3, 1]), [5, 2, 1]);
  assert.equal(howMany([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [1, 2, 3]), 'infinite', 'a singular matrix can still give infinitely many: the page only says no unique solution');
});

test('lesson 7: putting it together', () => {
  const unknowns = find('Find {m:a} and {m:b}');
  const text = decode(unknowns.text);
  const [coefficientOfY, firstRight] = /\{m:a x\+(\d+)y=(\d+)\}/.exec(text).slice(1).map(Number);
  const [coefficientOfX, secondRight] = /\{m:(\d*)x\+b y=(\d+)\}/.exec(text).slice(1).map((found) => Number(found || 1));
  const [solutionX, solutionY] = /\{m:x=(-?\d+)\}, \{m:y=(-?\d+)\}/.exec(text).slice(1).map(Number);
  const a = (firstRight - coefficientOfY * solutionY) / solutionX;
  const b = (secondRight - coefficientOfX * solutionX) / solutionY;
  const slipA = (firstRight - coefficientOfY * -solutionY) / solutionX;
  const slipB = (secondRight - coefficientOfX * solutionX) / -solutionY;
  expectMatrix(unknowns, columnOf([a, b]), [[columnOf([slipA, slipB]), /y=1/]]);
  assert.deepEqual([a, b], [4, -4]);
  assert.equal(a * 2 + 3 * -1, 5);
  assert.equal(2 * 2 + b * -1, 8);
  const cannot = find('cannot be solved with the inverse of the matrix of coefficients');
  covered.add(cannot);
  for (const option of cannot.options) {
    const S = systemOf(option.html, ['x', 'y']);
    assert.equal(det(S.A) === 0, option.correct, `option ${option.html}`);
  }
  // the worked examples
  assertClose(solve([[1, 2], [2, 3]], [8, 13]), [2, 3]);
  assertClose(solve([[-2, 1], [1, 1]], [1, 7]), [2, 5]);
  assertClose(solve([[4, 1], [7, 2]], [7, 13]), [1, 3]);
  assertClose(solve([[2, 1], [1, 1]], [5, 3]), [2, 1]);
  assertClose(solve([[1, 1, 1], [4, 2, 1], [9, 3, 1]], [6, 11, 18]), [1, 2, 3]);
  for (const x of [1, 2, 3]) assert.equal(x * x + 2 * x + 3, [6, 11, 18][x - 1], 'the curve y = x^2 + 2x + 3 passes through the points');
  assertClose(solve([[3, 2], [1, -1]], [12, 1]), [14 / 5, 9 / 5]);
});

test('flip it: from the solution back to the right-hand side', () => {
  const rhs = find('is {m:x=2}, {m:y=1}, where {m:A=mat(2, 3; 1, 4)}');
  const Ar = matricesIn(decode(rhs.text))[0];
  const ArTransposed = [[Ar[0][0], Ar[1][0]], [Ar[0][1], Ar[1][1]]];
  assert.notDeepEqual(apply(Ar, [2, 1]), [2, 1], 'the right-hand side is not the given solution, so it cannot be typed back');
  expectMatrix(rhs, columnOf(apply(Ar, [2, 1])), [[columnOf(apply(ArTransposed, [2, 1])), /columns of/], [columnOf(apply(Ar, [1, 2])), /wrong way round/]]);
  const unknownP = find('{m:4x-3y=h} and {m:x+y=1} is');
  const rowP = readEquation('4x-3y=0', ['x', 'y']).row;
  const secondEquation = readEquation('x+y=1', ['x', 'y']);
  assert.equal(secondEquation.row[0] * 2 + secondEquation.row[1] * -1, secondEquation.rhs, 'the other equation holds');
  expectValue(unknownP, rowP[0] * 2 + rowP[1] * -1, [[rowP[0] * 2 + rowP[1] * 1, /treated/]]);
  const unknownK = find('{m:kx+2y=8} and {m:x+3y=5} is');
  const kSolutions = solutions((k) => k * 2 + 2 * 1 === 8);
  assert.deepEqual(kSolutions, [3]);
  assert.equal(2 + 3 * 1, 5, 'the second equation holds');
  expectValue(unknownK, 3, [[solutions((k) => k * 1 + 2 * 2 === 8)[0], /swapped/]]);
  const pairs = find('Which pair of equations has the solution');
  covered.add(pairs);
  for (const option of pairs.options) {
    const S = systemOf(option.html, ['x', 'y']);
    assert.equal(closeTo(apply(S.A, [1, 2]), S.b), option.correct, `option ${option.html}`);
  }
  const fromInverse = find('The inverse of {m:A} is {m:mat(3, -1; -5, 2)}, and the solution');
  const given = matricesIn(decode(fromInverse.text))[0];
  expectMatrix(fromInverse, columnOf(apply(inverse(given), [1, 3])), [[columnOf(apply(given, [1, 3])), /multiplied the solution by the inverse/]]);
  const three = find('where {m:A=mat(1, 2, 0; 0, 1, 3; 2, 0, 1)}');
  const A3 = matricesIn(decode(three.text))[0];
  expectMatrix(three, columnOf(apply(A3, [2, -1, 1])), [[columnOf(apply(A3, [2, 1, 1])), /treated/], [columnOf(apply(A3, [1, -1, 2])), /wrong way round/]]);
  // the worked examples
  assertClose(apply([[3, 1], [2, 4]], [2, -1]), [5, 0]);
  assert.equal(4 - 2, 2);
  assert.deepEqual(solutions((k) => k * 4 + 2 === 10), [2]);
  assertClose(apply(inverse([[2, -1], [-5, 3]]), [1, 2]), [3 * 1 + 1 * 2, 5 * 1 + 2 * 2]);
  assertClose(apply([[2, -1], [-5, 3]], [5, 9]), [1, 2]);
});

test('spot the mistake: every claim in the reasons is true', () => {
  const spots = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  const six = QUESTIONS.filter((question) => spots.includes(question.block.slice(0, 120)));
  assert.equal(six.length, 6);
  six.forEach((question) => { covered.add(question); onlyRight(question); });
  // Ana: the columns were written as rows
  const ana = find('Ana says');
  const [Mana] = matricesIn(decode(ana.text), { x: 0, y: 0 });
  const equations = systemOf(ana.text, ['x', 'y']);
  assert.ok(sameMatrix(Mana, transpose(equations.A)), 'her matrix is the transpose of the matrix of the equations');
  assert.ok(sameMatrix(matricesIn(decode(onlyRight(ana).html))[0], equations.A), 'the right option gives the matrix of the equations');
  // Ben: A^-1 on the left; b a column
  assert.match(onlyRight(find('Ben says')).html, /<b>x<\/b> = \{m:A\^\(-1\)\}<b>c<\/b>/);
  // Chloe: determinant 0 can give infinitely many or none
  assert.equal(howMany([[1, 2], [2, 4]], [3, 6]), 'infinite');
  assert.equal(howMany([[1, 2], [2, 4]], [3, 7]), 'none');
  assert.match(onlyRight(find('Chloe says')).html, /no unique solution/);
  // Dev: (3, -1) fits the first equation only
  const dev = find('Dev says');
  const D = systemOf(dev.text, ['x', 'y'], 0, false, 2);
  assert.ok(near(apply(D.A, [3, -1])[0], D.b[0]) && !near(apply(D.A, [3, -1])[1], D.b[1]));
  assert.equal(apply(D.A, [3, -1])[1], 1);
  assertClose(solve(D.A, D.b), [2, 1]);
  // Finn: -3 is not 0
  const finn = find('Finn says');
  assert.match(onlyRight(finn).html, /Only a determinant of 0/);
  // Gina: 14/5 and 9/5, and 3*14+2*9 = 60
  const gina = find('Gina says');
  const G = systemOf(gina.text, ['x', 'y'], 0, false, 2);
  assert.equal(det(G.A), -5);
  assertClose(solve(G.A, G.b), [14 / 5, 9 / 5]);
  assert.equal(3 * 14 + 2 * 9, 60);
  assertClose(apply([[-1, -2], [-1, 3]], G.b), [-14, -9]);
});

test('mixed review', () => {
  const rearranged = find('Rearrange {m:y=3x-2} and {m:x+4y=11}');
  const S = systemOf(rearranged.text, ['x', 'y']);
  expectMatrix(rearranged, S.A, [[[[-S.A[0][0], S.A[0][1]], S.A[1]], /did not change the sign of/], [S.A.map((row) => [row[1], row[0]]), /put the {m:y} column first|put the y column first/]]);
  assert.deepEqual(S.A, [[-3, 1], [1, 4]]);
  const none = find('How many solutions do {m:2x-4y=6} and {m:x-2y=5} have?');
  const SN = systemOf(none.text, ['x', 'y']);
  assert.equal(howMany(SN.A, SN.b), 'none');
  covered.add(none);
  assert.equal(onlyRight(none).html, 'None');
  const k = find('{m:kx+6y=2} and {m:2x+3y=5}');
  const atK = (value) => systemOf(k.text, ['x', 'y'], value, true);
  assert.deepEqual(solutions((value) => det(atK(value).A) === 0), [4]);
  expectValue(k, 4, [[-det(atK(0).A), /3k=12/]]);
  const p = find('The solution of {m:5x-2y=h}');
  const rowP = readEquation('5x-2y=0', ['x', 'y']).row;
  expectValue(p, rowP[0] * 3 + rowP[1] * -4, [[rowP[0] * 3 + rowP[1] * 4, /lost the sign/]]);
  assert.equal(3 + -4, -1, 'the other equation holds');
  const letters = find('Which is {m:A}?');
  covered.add(letters);
  const T = systemOf(letters.text, ['x', 'y', 'z']);
  assert.deepEqual(T.A, [[1, 0, 3], [0, 2, -1], [1, 1, 1]]);
  for (const option of letters.options) assert.equal(sameMatrix(matricesIn(decode(option.html))[0], T.A), option.correct, `option ${option.html}`);
  const squared = find('{m:kx+y=2} and {m:4x+ky=1}');
  const atS = (value) => systemOf(squared.text, ['x', 'y'], value, true);
  assert.deepEqual(solutions((value) => det(atS(value).A) === 0), [-2, 2]);
  expectList(squared, [2, -2], [[[-det(atS(0).A)], /k\^2=4|square root of 4/]]);
  const threeK = find('{m:mat(1, 0, 2; 0, 1, 1; k, 0, 1)}');
  const atT = (value) => matricesIn(decode(threeK.text), { k: value })[0];
  assert.deepEqual(solutions((value) => det(atT(value)) === 0), [0.5]);
  expectValue(threeK, 0.5, [[-0.5, /1\+2k=0/]]);
});

test('the exam question: every part worked out again', () => {
  const intro = SOURCE.split('<b>Question 1.</b>')[1].split('</p>')[0];
  const Q1 = matricesIn(decode(intro), { x: 0, y: 0 })[1];
  const part = (letter) => find(`<b>(${letter})</b>`);
  expectValue(part('a'), det(Q1), [[-det(Q1), /other way round/], [Q1[0][0] * Q1[1][1] + Q1[0][1] * Q1[1][0], /added/]]);
  expectMatrix(part('b'), inverse(Q1), [[[[Q1[0][0], -Q1[0][1]], [-Q1[1][0], Q1[1][1]]].map((row) => row.map((x) => x / det(Q1))), /where they were/], [[[Q1[1][1], Q1[0][1]], [Q1[1][0], Q1[0][0]]], /did not change the signs/]]);
  const showD = part('d');
  covered.add(showD);
  const S1 = systemOf(intro, ['x', 'y']);
  assert.ok(sameMatrix(S1.A, Q1), 'the equations of question 1 have the matrix A');
  assertClose(solve(S1.A, S1.b), [2, -1]);
  assertClose(apply(S1.A, [2, -1]), S1.b);
  const k = part('e');
  const intro2 = SOURCE.split('<b>Question 2.</b>')[1].split('</p>')[0];
  const atK = (value) => systemOf(intro2, ['x', 'y'], value, true);
  assert.deepEqual(atK(3).A, [[3, 3], [4, 4]]);
  assert.deepEqual(solutions((value) => det(atK(value).A) === 0), [-4, 3]);
  expectList(k, [3, -4], [[[-3, 4], /wrong way round/]]);
  covered.add(part('g'));
  assert.equal(howMany(atK(3).A, atK(3).b), 'none');
  assert.ok(near(5 / 3, atK(3).b[0] / atK(3).A[0][0]) && near(3 / 2, atK(3).b[1] / atK(3).A[1][0]));
  const c = part('h');
  const hText = decode(c.text);
  const firstRight = Number(/\{m:3x\+3y=(\d+)\}/.exec(hText)[1]);
  assert.deepEqual(solutions((value) => howMany([[3, 3], [4, 4]], [firstRight, value]) === 'infinite'), [8]);
  expectValue(c, 8, [[firstRight, /copied the/]]);
  covered.add(part('j'));
  const B = matricesIn(decode(part('j').text))[0];
  assert.equal(det(B), 0);
  const intro3 = SOURCE.split('<b>Question 3.</b>')[1].split('</p>')[0];
  const [A3, inverse3] = matricesIn(decode(intro3));
  assert.ok(sameMatrix(cleaned(inverse3), inverse(A3)), 'the printed inverse is the inverse');
  const intro4 = SOURCE.split('<b>Question 4.</b>')[1].split('</p>')[0];
  const S4 = systemOf(intro4, ['x', 'y']);
  expectMatrix(part('k'), S4.A, [[[[-S4.A[0][0], S4.A[0][1]], S4.A[1]], /did not change the sign of/]]);
  expectValue(part('l'), det(S4.A), [[-det(S4.A), /other way round/], [S4.A[0][0] * S4.A[1][1] + S4.A[0][1] * S4.A[1][0], /added/]]);
  covered.add(part('n'));
  assert.notEqual(det(S4.A), 0);
  assertClose(solve(S4.A, S4.b), [2, 5]);
  assert.notEqual(-S4.A[0][0] / S4.A[0][1], -S4.A[1][0] / S4.A[1][1], 'the gradients differ');
});

test('every question that has a key was visited by the checks above', () => {
  const unvisited = QUESTIONS.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 70));
  assert.deepEqual(unvisited, []);
});




test('every equation of numbers, matrices, inverses or determinants written anywhere on the page is true when worked out again', () => {
  let checked = 0;
  let matrixEquations = 0;
  let determinantEquations = 0;
  let inverseEquations = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const text = decode(found[1]);
    if (!text.includes('=') || /!=|<=|>=/.test(text)) continue;
    const parts = text.split('=');
    if (parts.some((part) => part.trim() === '')) continue;
    // a name on the left of the working ("A^(-1)=mat(...)", "x=...") cannot be evaluated: every part that can be must agree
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
  assert.ok(checked >= 300, `only ${checked} equations were checked`);
  assert.ok(matrixEquations >= 50, `only ${matrixEquations} of them were matrix equations`);
  assert.ok(determinantEquations >= 40, `only ${determinantEquations} of them were determinants`);
  assert.ok(inverseEquations >= 3, `only ${inverseEquations} of them used an inverse`);
});

test('every worked example that solves equations has the right solution in its last line, and prints the right inverse', () => {
  const blocks = SOURCE.split(/(?=<div class="worked")/).filter((block) => block.startsWith('<div class="worked">')).map((block) => block.split('</div>')[0]);
  let solved = 0;
  let inverses = 0;
  for (const block of blocks) {
    const intro = /<p>([\s\S]*?)<\/p>/.exec(block)?.[1];
    if (!intro?.includes('Solve')) continue;
    if (!intro || intro.includes(' also ')) continue;
    const text = decode(intro);
    const unknowns = equationTexts(text, ['x', 'y', 'z']).length === 3 ? ['x', 'y', 'z'] : ['x', 'y'];
    const { A, b, count } = systemOf(text, unknowns);
    assert.equal(count, unknowns.length, `the equations in ${plain(intro).slice(0, 50)}`);
    const x = solve(A, b);
    const conclusion = decode(block.split('</ol>')[1] ?? '');
    unknowns.forEach((name, i) => {
      const stated = new RegExp(`\\{m:${name}=([^{}]*)\\}`).exec(conclusion);
      assert.ok(stated, `${name} is stated in ${plain(intro).slice(0, 50)}`);
      assert.ok(near(evaluate(stated[1]), x[i]), `${name}=${stated[1]} is not ${x[i]} in ${plain(intro).slice(0, 50)}`);
    });
    const printed = /\{m:A\^\(-1\)=([^{}]*)\}/.exec(text);
    if (printed) { inverses += 1; assert.ok(sameMatrix(cleaned(evaluate(printed[1])), inverse(A)), 'the printed inverse is the inverse'); }
    solved += 1;
  }
  assert.ok(solved >= 9, `${solved} worked examples that solve equations`);
  assert.ok(inverses >= 2, `${inverses} of them print an inverse`);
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
  assert.ok(checked >= 14, `${checked} blanks checked`);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 7);
});

test('the three blanks in the lesson 1 example read the coefficients and right-hand side of the equations they name', () => {
  const faded = /<div class="worked faded">([\s\S]*?)<\/details>/.exec(SOURCE.split('<h2>1. From equations')[1])[1];
  const [first, second] = equationTexts(faded, ['x', 'y']).map((text) => readEquation(text, ['x', 'y']));
  const blanks = [...faded.matchAll(/data-answers="([^"]*)"/g)].map((found) => Number(found[1]));
  assert.deepEqual(blanks, [first.row[1], second.row[1], second.rhs]);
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
  const fractions = find('{m:3x+y=1} and {m:2x+4y=3}');
  assert.ok(matches('1/10 | 7/10', fractions.keys, 'matrix'));
  assert.ok(matches('2/20 | 7/10', fractions.keys, 'matrix'), 'an equal unsimplified fraction is right');
  assert.ok(!matches('0.09 | 7/10', fractions.keys, 'matrix'), 'a rounded decimal is not right');
  assert.ok(!matches('7/10 | 1/10', fractions.keys, 'matrix'), 'the solution the wrong way round is not right');
  const two = find('{m:kx+3y=1} and {m:12x+ky=2}');
  for (const typedAnswer of ['6, -6', '-6, 6', '6 or -6', '-6 or 6']) assert.ok(matches(typedAnswer, two.keys, 'value'), typedAnswer);
  for (const typedAnswer of ['6', '-6', '6, 6', '-6, -6', '36', '6, -6, 1']) assert.ok(!matches(typedAnswer, two.keys, 'value'), typedAnswer);
  const half = find('The matrix of coefficients of three equations is {m:mat(1, 0, 2; 0, 1, 1; k, 0, 1)}');
  assert.ok(matches('1/2', half.keys, 'value') && matches('0.5', half.keys, 'value') && !matches('2', half.keys, 'value'));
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
  assert.ok(gridQuestions.length >= 35, `${gridQuestions.length} matrix questions`);
  assert.ok(gridQuestions.some((question) => question.rows === 3 && question.cols === 3), 'a 3 by 3 grid');
  assert.ok(gridQuestions.some((question) => question.rows === 3 && question.cols === 1), 'a column of three');
  assert.ok(gridQuestions.some((question) => question.rows === 2 && question.cols === 1), 'a column of two');
  assert.ok(gridQuestions.every((question) => (question.rows === 2 || question.rows === 3) && (question.cols === 1 || question.cols === question.rows)), 'columns of two or three, or square grids');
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
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the solution back to the equations', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.ok(choices.length >= 20, `${choices.length} multiple-choice questions`);
  assert.equal(SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 6);
  assert.equal(SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0].match(/<div class="q"/g).length, 12);
  assert.ok(written.length >= 3, 'written answers with a mark scheme');
  const mixed = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  for (const word of ['no unique', 'How many solutions', 'Rearrange', 'Use matrices to solve', 'the inverse of the matrix of coefficients', 'meet']) assert.ok(mixed.includes(word) || mixed.toLowerCase().includes(word.toLowerCase()), word);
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
  assert.equal(totalMarks, 25);
  assert.ok(parts.filter((part) => part.type === 'show').length >= 3, 'written parts');
  assert.deepEqual(parts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)?.[1]), 'abcdefghijklmn'.split(''));
});

test('the page names the boards, the calculator advice and the later topics, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /where a matrix with no inverse tells you how three planes meet/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'plain ASCII');
  assert.doesNotMatch(SOURCE, /\{know-more/);
});

test('the first Key box links the topic the page builds on, and it exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['matrix-inverses.html']);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'matrix-inverses.html'), 'utf8').length > 0);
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
  const text = plain(SOURCE);
  for (const word of ['matrix equation', 'matrix of coefficients', 'inverse', 'determinant', 'no unique solution', 'no solution', 'infinitely many', 'two equations', 'three equations', 'singular', 'inconsistent']) {
    assert.ok(text.toLowerCase().includes(word.toLowerCase()), word);
  }
  assert.match(text, /Lesson 6 is the three-equation case/);
  // how three planes meet, and eigenvalues, are only named as later topics
  assert.doesNotMatch(text, /\b(sheaf|prism|eigenvector)\b/i);
  assert.doesNotMatch(text, /\bnormal vector\b/i);
});

// ================================================================ the figures of section 5
test('the three figures draw the three pairs of lines the section names, each line where its equation says', () => {
  const lesson = SOURCE.slice(SOURCE.indexOf('<h2>5. When the matrix has no inverse</h2>'));
  assert.ok(SOURCE.includes('Take {m:2x+3y=7} and {m:x-y=1}'), 'the crossing pair is the page\'s first example');
  assert.match(lesson, /For example \{m:x\+2y=3\} and \{m:x\+2y=5\}/);
  assert.match(lesson, /For example \{m:x\+2y=3\} and \{m:2x\+4y=6\}/);
  assert.deepEqual(JSON.parse(JSON.stringify(PAIRS)), { crossing: [[2, 3, 7], [1, -1, 1]], parallel: [[1, 2, 3], [1, 2, 5]], same: [[1, 2, 3], [2, 4, 6]] });
  assert.deepEqual(Object.keys(FIGURES), ['crossing', 'parallel', 'same'].map((name) => `simultaneous-equations-matrices-${name}`));

  for (const [name, pair] of Object.entries(PAIRS)) {
    const id = `simultaneous-equations-matrices-${name}`;
    const svg = FIGURES[id]();
    assert.ok(SOURCE.includes(`{fig:${id}}`), `${id} is used on the page`);
    assert.match(svg, /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/);
    // pixels to graph units, read from the x-axis (y = 0) and y-axis (x = 0) of the picture
    const unit = Number(/data-unit="([\d.]+)"/.exec(svg)[1]);
    const [horizontal, vertical] = [...svg.matchAll(/<line class="axis" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((found) => found.slice(1).map(Number));
    const origin = [vertical[0], horizontal[1]];
    const drawn = [...svg.matchAll(/<g data-line="([^"]+)"><line class="[^"]+" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)];
    assert.equal(drawn.length, 2);
    drawn.forEach((found, index) => {
      const [a, b, c] = pair[index];
      assert.equal(found[1], `${a},${b},${c}`);
      for (const [px, py] of [[found[2], found[3]], [found[4], found[5]]]) {
        const x = (Number(px) - origin[0]) / unit;
        const y = (origin[1] - Number(py)) / unit;
        assert.ok(Math.abs(a * x + b * y - c) < 0.01, `${id}: (${x}, ${y}) is on line ${index + 1}`);
      }
    });
    const [[a, b, c], [d, e, f]] = pair;
    const determinant = a * e - b * d;
    assert.equal(determinant === 0, name !== 'crossing');
    if (name !== 'crossing') assert.equal(f * a === c * d, name === 'same', 'the right-hand sides are in the same ratio only for one line');
    if (name === 'crossing') {
      const [x, y] = [(c * e - b * f) / determinant, (a * f - c * d) / determinant];
      assert.ok(svg.includes(`>(${x}, ${y})</text>`), 'the crossing point is marked');
    }
  }
});
