// The Further Pure engine, build step E3: mat(...) and dmat(...) in the maths shorthand (scripts/book-math.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toMathML, toLinear, expandMath } from '../scripts/book-math.mjs';

test('mat: a rectangular grid, rows split on ";" and entries on ",", drawn as a bracketed table', () => {
  const ml = toMathML('mat(1, 2; 3, 4)');
  assert.match(ml, /<mtable>(<mtr>(<mtd><mn>\d<\/mn><\/mtd>){2}<\/mtr>){2}<\/mtable>/);
  assert.match(ml, /^<math alttext="[^"]+"><mrow><mo>\(<\/mo><mtable>/);
  assert.match(ml, /<\/mtable><mo>\)<\/mo><\/mrow><\/math>$/);
});

test('mat: the text alternative says it is a matrix, row by row', () => {
  assert.equal(toLinear('mat(1, 2; 3, 4)'), 'matrix with rows (1, 2) and (3, 4)');
  assert.equal(toLinear('mat(1, -2, 3)'), 'matrix with row (1, -2, 3)');
  assert.equal(toLinear('mat(1; 2; 3)'), 'matrix with rows (1), (2) and (3)');
  assert.equal(toLinear('mat(frac(1, 2), sqrt(3); 0, x^2)'), 'matrix with rows (1/2, sqrt(3)) and (0, x^2)');
});

test('dmat: the determinant form, drawn between bars', () => {
  const ml = toMathML('dmat(1, 2; 3, 4)');
  assert.match(ml, /^<math alttext="determinant of the matrix with rows \(1, 2\) and \(3, 4\)"><mrow><mo>\|<\/mo><mtable>/);
  assert.match(ml, /<\/mtable><mo>\|<\/mo><\/mrow><\/math>$/);
});

test('mat and dmat sit in running text and next to other maths, and entries can have powers, fractions and signs', () => {
  assert.match(expandMath('Let {m:A = mat(2, 1; 1, 1)} be a matrix.'), /<math alttext="= matrix with rows \(2, 1\) and \(1, 1\)">/);
  assert.equal(toLinear('det A = dmat(1, 2; 3, 4)'), 'det A = determinant of the matrix with rows (1, 2) and (3, 4)');
  assert.equal(toLinear('frac(1, 2) mat(4, -2; 0, 2)'), '(1/2) matrix with rows (4, -2) and (0, 2)');
  assert.equal(toLinear('mat(cos theta, -sin theta; sin theta, cos theta)'), 'matrix with rows (cos theta, -sin theta) and (sin theta, cos theta)');
});

test('mat and dmat are 1 to 4 by 1 to 4 and rectangular, or the build fails with a plain message', () => {
  for (const good of ['mat(1)', 'mat(1, 2, 3, 4)', 'mat(1; 2; 3; 4)', 'dmat(1, 2, 3, 4; 5, 6, 7, 8; 9, 1, 2, 3; 4, 5, 6, 7)']) assert.doesNotThrow(() => toMathML(good), good);
  assert.throws(() => toMathML('mat(1, 2; 3)'), /every row needs the same number of entries/);
  assert.throws(() => toMathML('mat(1, 2, 3, 4, 5)'), /no bigger than 4 by 4/);
  assert.throws(() => toMathML('mat(1; 2; 3; 4; 5)'), /no bigger than 4 by 4/);
  assert.throws(() => toMathML('mat(1, , 2)'), /empty entry/);
  assert.throws(() => toMathML('mat(1, 2;)'), /empty entry/);
  assert.throws(() => toMathML('mat()'), /empty entry/);
  assert.throws(() => toMathML('mat(1, 2'), /never closed/);
  assert.throws(() => toMathML('dmat(1, 2; 3)'), /every row needs the same number of entries/);
});

test('"det", "col" and a plain "mat" are unchanged', () => {
  assert.equal(toLinear('det A'), 'det A');
  assert.equal(toLinear('col(1, 2)'), 'column vector (1, 2)');
  assert.equal(toLinear('mat'), 'mat');
});
