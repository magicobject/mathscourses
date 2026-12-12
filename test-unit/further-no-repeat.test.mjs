// Decision (12 Dec 2026, Further Pure clarity review batch 2): on the matrix pages a question must not set a
// matrix that a worked example on the same page has already worked through, or the answer is on screen and the
// question tests nothing. A matrix may come back only when it is the lesson's running example and the question
// asks something new: those are listed in ALLOWED_REUSE below, each with its reason.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const pagesFolder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'further-pure');

const MATRIX_PAGES = [
  'matrix-transformations',
  'determinants',
  'matrix-inverses',
  'simultaneous-equations-matrices',
  'invariant-points-lines',
];

// Intended reuse: the page, the matrix as the page writes it (spaces ignored), a piece of the one question's text
// that may set it again, and why that question asks something new.
const ALLOWED_REUSE = [
  {
    page: 'matrix-transformations',
    matrix: 'mat(0, -1; -1, 0)',
    question: 'Which transformation has matrix {m:mat(0, -1; -1, 0)}?',
    reason: 'a standard reflection matrix: the worked example uses it to move a point, the question asks which reflection it is',
  },
  {
    page: 'matrix-transformations',
    matrix: 'mat(-1, 0; 0, 1)',
    question: '<b>Ben says:</b>',
    reason: 'spot the mistake: Ben gives the y-axis reflection for the x-axis one, and the student explains why i stays put',
  },
  {
    page: 'matrix-inverses',
    matrix: 'mat(0, -1; -1, 0)',
    question: 'inverse of the reflection in the line {m:y=-x}, which has matrix',
    reason: 'it is only the swapped matrix in the working for the reflection in y = x; the question inverts a different reflection',
  },
  {
    page: 'matrix-inverses',
    matrix: 'mat(1, 1; 0, 1)',
    question: '{m:A=mat(1, 1; 0, 1)} and {m:A B=mat(3, 4; 1, 2)}',
    reason: 'it is only one of the nine 2 by 2 minors in the 3 by 3 worked example; here it is a matrix to undo',
  },
  {
    page: 'matrix-inverses',
    matrix: 'mat(1, 1; 0, 1)',
    question: '<b>Chloe says:</b>',
    reason: 'it is only one of the nine 2 by 2 minors in the 3 by 3 worked example; here the question is the order of an inverse of a product',
  },
];

const withoutSpaces = (text) => text.replace(/\s+/g, '');
const isAllowed = (page, matrix, questionText) =>
  ALLOWED_REUSE.some(
    (entry) => entry.page === page && withoutSpaces(entry.matrix) === matrix && questionText.includes(entry.question),
  );

/** Every mat(...) or dmat(...) in a piece of page source, balanced brackets and all, with dmat read as mat and the spaces taken out. */
export function matricesIn(source) {
  const found = [];
  for (const start of source.matchAll(/\bd?mat\(/g)) {
    let depth = 0;
    let end = start.index + start[0].length - 1;
    for (; end < source.length; end += 1) {
      if (source[end] === '(') depth += 1;
      if (source[end] === ')') depth -= 1;
      if (depth === 0) break;
    }
    found.push(source.slice(start.index, end + 1).replace(/^d/, '').replace(/\s+/g, ''));
  }
  return found;
}

/** A matrix worth comparing: at least two columns (not a single point written as a column) and at least one number in it. */
export const isSquareishMatrixWithNumbers = (matrix) => /\d/.test(matrix) && matrix.split(';')[0].includes(',');

/** Each worked example (faded ones too) as its whole block, up to the next example or the end of its section, with where it starts. */
const workedBlocksOf = (html) =>
  [...html.matchAll(/<div class="worked[^"]*"[^>]*>([\s\S]*?)(?=<div class="worked|<\/section>)/g)].map((match) => ({
    block: match[1],
    start: match.index,
  }));

/** What each question sets: every qtext, and every exam stem ("<b>Question 1.</b> ..."), with its line number. */
function questionTextsOf(html) {
  const texts = [];
  for (const match of html.matchAll(/<p class="qtext">([\s\S]*?)<\/p>|<p><b>Question \d+\.<\/b>([\s\S]*?)<\/p>/g)) {
    texts.push({ text: match[1] ?? match[2], start: match.index, line: html.slice(0, match.index).split('\n').length });
  }
  return texts;
}

/** Each question that sets a matrix already worked in an example above it on the same page, other than the allowed reuse. */
export function repeatedMatricesOn(page, html) {
  const workedBlocks = workedBlocksOf(html);
  const repeats = [];
  for (const { text, start, line } of questionTextsOf(html)) {
    const worked = new Set(workedBlocks.filter((example) => example.start < start).flatMap((example) => matricesIn(example.block)));
    for (const matrix of matricesIn(text).filter(isSquareishMatrixWithNumbers)) {
      if (worked.has(matrix) && !isAllowed(page, matrix, text)) repeats.push(`${page}.html:${line} sets ${matrix}, which a worked example above it has worked`);
    }
  }
  return repeats;
}

const pageSource = (page) => readFileSync(join(pagesFolder, `${page}.html`), 'utf8');

test('the matrix reader finds nested matrices, reads dmat as mat and ignores spaces', () => {
  assert.deepEqual(matricesIn('{m:dmat(frac(1, 2), 3; 4, 6)} and {m:mat(1; 2)}'), ['mat(frac(1,2),3;4,6)', 'mat(1;2)']);
  assert.ok(isSquareishMatrixWithNumbers('mat(k,3;2,4)'));
  assert.ok(!isSquareishMatrixWithNumbers('mat(1;2)'), 'a column is a point, not a matrix to compare');
  assert.ok(!isSquareishMatrixWithNumbers('mat(a,b;c,d)'), 'the general matrix in letters is not data');
});

test('the check flags a question that sets a worked example matrix, and leaves a new matrix alone', () => {
  const worked = '<section><div class="worked"><h3>Worked example</h3><p>Find {m:dmat(3, 1; 2, 4)}.</p></div></section>';
  assert.equal(repeatedMatricesOn('x', `${worked}<p class="qtext">Find {m:det M} for {m:M=mat(3, 1; 2, 4)}.</p>`).length, 1);
  assert.equal(repeatedMatricesOn('x', `${worked}<p><b>Question 1.</b> {m:M=mat(3,1;2,4)}.</p>`).length, 1);
  assert.equal(repeatedMatricesOn('x', `${worked}<p class="qtext">Find {m:det M} for {m:M=mat(4, 1; 3, 2)}.</p>`).length, 0);
});

test('every allowed reuse names a matrix page, has a reason and is still needed', () => {
  for (const entry of ALLOWED_REUSE) {
    assert.ok(MATRIX_PAGES.includes(entry.page), `${entry.page} is one of the matrix pages`);
    assert.ok(entry.reason.length > 20, `${entry.matrix} on ${entry.page} has a reason`);
    const html = pageSource(entry.page);
    const matrix = withoutSpaces(entry.matrix);
    const question = questionTextsOf(html).find(({ text }) => text.includes(entry.question));
    assert.ok(question, `the question "${entry.question}" is on ${entry.page}`);
    const workedAbove = workedBlocksOf(html).filter((example) => example.start < question.start);
    const inQuestion = matricesIn(question.text).includes(matrix);
    const inWorked = workedAbove.some((example) => matricesIn(example.block).includes(matrix));
    assert.ok(inQuestion && inWorked, `${entry.matrix} on ${entry.page} is still reused (otherwise take it off the list)`);
  }
});

test('the scan finds the worked examples and questions on each matrix page (a guard against finding none)', () => {
  for (const page of MATRIX_PAGES) {
    const html = pageSource(page);
    assert.ok(workedBlocksOf(html).length >= 10, `${page} has worked examples`);
    assert.ok(questionTextsOf(html).length >= 50, `${page} has questions`);
  }
});

test('no question on a matrix page sets a matrix that a worked example above it has already worked', () => {
  assert.deepEqual(MATRIX_PAGES.flatMap((page) => repeatedMatricesOn(page, pageSource(page))), []);
});
