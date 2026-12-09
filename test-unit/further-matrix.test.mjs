// The Further Pure engine, build step E3 (docs/further-pure-engine-design.md): the matrix answer mode (data-mode="matrix"),
// the mat/dmat shorthand, and the way the other modes are left alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  matches, parseAnswerMode, ANSWER_MODES, matrixNearly, matrixNudge, matrixCellStates, feedbackFor,
} from '../public/js/book-answer.mjs';
import { readMatrix, checkMatrixKey, serializeMatrix, MAX_SIDE } from '../public/js/book-answer-matrix.mjs';
import { answerSummary } from '../public/js/book-review.mjs';
import { checkClosedAttributes } from '../scripts/book-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const matrix = (typed, ...keys) => matches(typed, keys, 'matrix');
const KEY = '3, -1 | 0, 2';

// ---------- the closed mode set ----------

test('matrix is in the closed mode set, read only by name', () => {
  assert.deepEqual([...ANSWER_MODES], ['value', 'exact', 'complex', 'matrix', 'modarg']);
  assert.equal(parseAnswerMode('matrix'), 'matrix');
  for (const bad of ['Matrix', 'matrices', ' matrix', 'matrix ', 'mat', 'grid']) assert.throws(() => parseAnswerMode(bad), /Unknown answer mode/, bad);
});

test('the reviewer summary describes a matrix answer', () => {
  const question = { dataset: { answers: KEY, mode: 'matrix' }, querySelectorAll: () => [] };
  assert.match(answerSummary(question), /matrix/);
});

test('the build accepts data-mode="matrix" and reads every key with the runtime parser', () => {
  assert.doesNotThrow(() => checkClosedAttributes(`<div class="q" data-mode="matrix" data-rows="2" data-cols="2" data-answers="${KEY}">`, 'page'));
  assert.doesNotThrow(() => checkClosedAttributes('<div class="q" data-mode="matrix" data-rows="1" data-cols="2" data-answers="1/2, sqrt(3)/2; 0.5, 0.25">', 'page'));
});

test('the build refuses a matrix key that cannot be read, a size that does not match the key, and a size outside 1 to 4', () => {
  const page = (attributes) => `<div class="q" data-mode="matrix" ${attributes}>`;
  assert.throws(() => checkClosedAttributes(page('data-rows="2" data-cols="2" data-answers="3, -1 | 0"'), 'p'), /matrix answer key/);
  assert.throws(() => checkClosedAttributes(page('data-rows="2" data-cols="2" data-answers="3, -1, 4 | 0, 2, 1"'), 'p'), /2 rows and 3 columns/);
  assert.throws(() => checkClosedAttributes(page('data-answers="3, -1 | 0, 2"'), 'p'), /data-rows and data-cols/);
  assert.throws(() => checkClosedAttributes(page('data-rows="5" data-cols="1" data-answers="1 | 2 | 3 | 4 | 5"'), 'p'), /1 to 4/);
  assert.throws(() => checkClosedAttributes(page('data-rows="2" data-cols="2" data-answers="3, , | 0, 2"'), 'p'), /matrix answer key/);
  assert.throws(() => checkClosedAttributes(page('data-rows="2" data-cols="2" data-answers=""'), 'p'), /matrix answer key|no key/);
  assert.throws(() => checkClosedAttributes(page('data-rows="2" data-cols="x" data-answers="1,2|3,4"'), 'p'), /data-rows and data-cols/);
});

test('the build checks data-rows and data-cols against EVERY alternative key', () => {
  assert.throws(() => checkClosedAttributes('<div class="q" data-mode="matrix" data-rows="1" data-cols="2" data-answers="1, 2; 1 | 2">', 'p'), /1 rows? and 2 columns|2 rows and 1 column/);
});

// ---------- reading ----------

test('readMatrix: rows split on |, entries on commas, spaces ignored', () => {
  assert.deepEqual(readMatrix('3, -1 | 0, 2'), { ok: true, rows: [['3', '-1'], ['0', '2']] });
  assert.deepEqual(readMatrix('3,-1|0,2'), { ok: true, rows: [['3', '-1'], ['0', '2']] });
  assert.deepEqual(readMatrix('1/2 , sqrt(3)/2'), { ok: true, rows: [['1/2', 'sqrt(3)/2']] });
  assert.deepEqual(readMatrix('7'), { ok: true, rows: [['7']] });
  assert.equal(MAX_SIDE, 4);
});

test('readMatrix: says why not for ragged rows, blank entries, big sizes, long text and stray characters', () => {
  const reason = (text) => readMatrix(text).reason;
  assert.equal(reason(''), 'empty');
  assert.equal(reason('   '), 'empty');
  assert.equal(reason('1, 2 | 3'), 'ragged');
  assert.equal(reason('1, | 3, 4'), 'empty-cell');
  assert.equal(reason('1, 2 | 3, 4 | '), 'empty-cell');
  assert.equal(reason('1,2,3,4,5'), 'too-big');
  assert.equal(reason('1|2|3|4|5'), 'too-big');
  assert.equal(reason('1'.repeat(261)), 'too-long');
  assert.equal(reason('1, 2� | 3, 4'), 'bad-character');
});

test('serializeMatrix writes the canonical text, and a comma, bar or semicolon typed into one box cannot make a different matrix', () => {
  assert.equal(serializeMatrix([['3', '-1'], ['0', '2']]), '3, -1 | 0, 2');
  assert.equal(serializeMatrix([[' 3 ', ''], ['0', '2']]), '3,  | 0, 2');
  assert.equal(readMatrix(serializeMatrix([['1,5', '2'], ['3', '4']])).reason, 'bad-character');
  assert.equal(readMatrix(serializeMatrix([['1|5', '2'], ['3', '4']])).reason, 'bad-character');
  assert.equal(readMatrix(serializeMatrix([['1;5', '2'], ['3', '4']])).reason, 'bad-character');
});

// ---------- matching ----------

test('the right matrix is accepted with sensible spacing', () => {
  for (const typed of ['3, -1 | 0, 2', '3,-1|0,2', ' 3 , -1 |  0 , 2 ', '3, −1 | 0, 2']) assert.equal(matrix(typed, KEY), true, typed);
});

test('every entry takes the forms exact mode takes: fractions, surds, negatives, zero', () => {
  const key = '1/2, -sqrt(3)/2 | sqrt(3)/2, 1/2';
  assert.equal(matrix('1/2, -sqrt(3)/2 | sqrt(3)/2, 1/2', key), true);
  assert.equal(matrix('1/2, -sqrt(3)/2 | sqrt(3)/2, 1/3', key), false);
  assert.equal(matrix('0, 0 | 0, 0', '0, 0 | 0, 0'), true);
  assert.equal(matrix('-2/3', '-2/3'), true);
});

test('a wrong entry, a wrong size, a missing entry or an empty answer is wrong', () => {
  assert.equal(matrix('3, -1 | 0, 3', KEY), false);
  assert.equal(matrix('3, -1', KEY), false);
  assert.equal(matrix('3, -1, 0 | 0, 2, 1', KEY), false);
  assert.equal(matrix('3, -1 | 0', KEY), false);
  assert.equal(matrix('', KEY), false);
  assert.equal(matrix('3, -1 | 0, ', KEY), false);
  assert.equal(matrix('2', KEY), false);
});

test('transposed, negated and scaled matrices are not accepted', () => {
  assert.equal(matrix('3, 0 | -1, 2', KEY), false);
  assert.equal(matrix('-3, 1 | 0, -2', KEY), false);
  assert.equal(matrix('6, -2 | 0, 4', KEY), false);
});

test('any one of several keys may match; a key of another shape never does', () => {
  assert.equal(matrix('1, 2 | 3, 4', '1, 2 | 3, 5', '1, 2 | 3, 4'), true);
  assert.equal(matrix('1, 2', '1, 2 | 3, 4'), false);
  assert.equal(matrix('1, 2 | 3, 4', '1, 2'), false);
});

test('unreadable keys never match anything', () => {
  assert.equal(matrix('1, 2 | 3, 4', '1, 2 | 3'), false);
});

test('a 4 by 4 matrix is read and matched, and stays under the 200-character cap with the grid’s own box limit', () => {
  const entries = Array.from({ length: 4 }, (_, row) => Array.from({ length: 4 }, (_, column) => `-${row + 1}${column + 1}/7`));
  const text = serializeMatrix(entries);
  assert.ok(text.length < 200, `${text.length} characters`);
  assert.equal(matrix(text, text), true);
});

test('adversarial input: nothing is evaluated, nothing is slow, and nothing throws', () => {
  const nasty = [
    '__proto__, constructor | toString, valueOf', 'a'.repeat(5000), '|'.repeat(50), ','.repeat(50), '1,'.repeat(90),
    'process.exit()', '1, 2 | 3, 4'.repeat(30), '\u0000, \u0000', '\n1,\n2', '(((((((((((((((((((((((((, 1', 'sqrt(sqrt(sqrt(', '9'.repeat(190),
    '1,2|3,4|5,6|7,8|9,0', '[[1,2],[3,4]]', 'null', 'undefined', '{}',
  ];
  const started = Date.now();
  for (const typed of nasty) {
    assert.doesNotThrow(() => matrix(typed, KEY), typed.slice(0, 30));
    assert.equal(matrix(typed, KEY), false);
    assert.doesNotThrow(() => matrixNudge(typed, [KEY]));
    assert.doesNotThrow(() => matrixNearly(typed, [KEY]));
    assert.doesNotThrow(() => matrixCellStates(typed, [KEY]));
  }
  assert.ok(Date.now() - started < 2000, 'must finish quickly');
  assert.equal(matches(undefined, [KEY], 'matrix'), false);
  assert.equal(matches('1, 2', undefined, 'matrix'), false);
});

test('checkMatrixKey: names what is wrong with a key', () => {
  assert.doesNotThrow(() => checkMatrixKey('1, 2 | 3, 4'));
  assert.throws(() => checkMatrixKey('1, 2 | 3'), /matrix answer key/);
  assert.throws(() => checkMatrixKey(''), /matrix answer key/);
});

// ---------- the other modes are untouched ----------

test('the other modes mark exactly as they did', () => {
  assert.equal(matches('3', ['3'], 'value'), true);
  assert.equal(matches('6/8', ['3/4'], 'value'), true);
  assert.equal(matches('6/8', ['3/4'], 'exact'), false);
  assert.equal(matches('3-2i', ['3-2i'], 'complex'), true);
  // A comma list or a bar is only ever read as a matrix when the question says data-mode="matrix".
  assert.equal(matches('1, 2', ['1, 2'], 'exact'), true);
  assert.equal(matches('1, 2 | 3, 4', ['1, 2 | 3, 4'], 'exact'), true);
  assert.equal(matches('1, 2 | 3, 4', ['1, 2 | 3, 5'], 'value'), false);
});

test('book-answer.mjs reaches the matrix module only through data-mode="matrix"', () => {
  const source = readFileSync(join(root, 'public/js/book-answer.mjs'), 'utf8');
  const calls = source.split('\n').filter((line) => /matchesMatrix\(/.test(line) && !/^import|^export|^\s*\/\//.test(line.trim()));
  assert.equal(calls.length, 1, calls.join('\n'));
  assert.match(calls[0], /mode === 'matrix'/);
});

// ---------- wrong-answer messages ----------

test('nudge: the transpose', () => {
  assert.match(matrixNudge('3, 0 | -1, 2', [KEY]), /rows and columns/);
});

test('nudge: the transpose of a symmetric matrix is the right answer, so there is no such message', () => {
  assert.equal(matrixNudge('1, 2 | 2, 1', ['1, 2 | 2, 1']), null);
});

test('nudge: one entry with the wrong sign says where', () => {
  assert.match(matrixNudge('3, 1 | 0, 2', [KEY]), /sign of the entry in row 1, column 2/);
  assert.match(matrixNudge('3, -1 | 0, -2', [KEY]), /sign of the entry in row 2, column 2/);
});

test('nudge: one entry wrong in some other way says where', () => {
  assert.match(matrixNudge('3, -1 | 0, 5', [KEY]), /Every other entry is right.*row 2, column 2/);
});

test('nudge: every sign wrong', () => {
  assert.match(matrixNudge('-3, 1 | 0, -2', [KEY]), /opposite sign/);
});

test('nudge: every entry a multiple of the right one (the determinant not divided by)', () => {
  assert.match(matrixNudge('6, -2 | 0, 4', [KEY]), /same number.*determinant/);
  assert.match(matrixNudge('1.5, -0.5 | 0, 1', [KEY]), /same number/);
  assert.equal(matrixNudge('6, -2 | 0, 5', [KEY]), null);
});

test('nudge: the right rows or columns in the wrong order', () => {
  assert.match(matrixNudge('0, 2 | 3, -1', [KEY]), /rows.*wrong order/);
  assert.match(matrixNudge('-1, 3 | 2, 0', [KEY]), /columns.*wrong order/);
});

test('nudge: an empty box, ragged rows, a stray character, a different size', () => {
  assert.match(matrixNudge('3, -1 | 0, ', [KEY]), /Every box needs an entry.*0/);
  assert.match(matrixNudge('3, -1 | 0', [KEY]), /same number of entries/);
  assert.match(matrixNudge(serializeMatrix([['1,5', '2'], ['3', '4']]), [KEY]), /comma, bar or semicolon/);
  assert.match(matrixNudge('1, 2, 3 | 4, 5, 6', [KEY]), /2 rows and 2 columns/);
  assert.equal(matrixNudge('', [KEY]), null);
});

test('nudge: nothing to say for an ordinary wrong matrix', () => {
  assert.equal(matrixNudge('9, 8 | 7, 6', [KEY]), null);
});

test('nearly: right values, not in the form asked for (an equal decimal or fraction is right, not nearly)', () => {
  assert.match(matrixNearly('3, -1 | 0, 50%', ['3, -1 | 0, 1/2']), /Right values/);
  assert.equal(matrixNearly('3, -1 | 0, 50%', ['3, -1 | 0, 1/2']), 'Right values! The question wants each entry in a different form (for example, a plain number, not a percentage). One more step.');
  assert.equal(matrixNearly('3, -1 | 0, 2.0', [KEY]), null);
  assert.equal(matrixNearly('2/4, 0 | 0, 1', ['1/2, 0 | 0, 1']), null);
  assert.equal(matrixNearly(KEY, [KEY]), null);
  assert.equal(matrixNearly('3, -1 | 0, 5', [KEY]), null);
  assert.equal(matrixNearly('3, -1', [KEY]), null);
});

// ---------- marking one box at a time ----------

test('cell states: right, nearly and wrong per box, against the closest key of the same shape', () => {
  assert.deepEqual(matrixCellStates('3, 5 | 0, 2.0', [KEY]), { rows: 2, cols: 2, states: [['right', 'wrong'], ['right', 'right']] });
  assert.deepEqual(matrixCellStates('3, 5 | 0, 50%', ['3, 5 | 0, 1/2']).states, [['right', 'right'], ['right', 'nearly']]);
  assert.deepEqual(matrixCellStates('1, 2 | 3, 4', ['1, 2 | 3, 5', '9, 9 | 9, 9']).states, [['right', 'right'], ['right', 'wrong']]);
});

test('cell states: null when the typed matrix cannot be read or has another shape, so nothing is marked', () => {
  assert.equal(matrixCellStates('3, -1', [KEY]), null);
  assert.equal(matrixCellStates('3, -1 | 0', [KEY]), null);
  assert.equal(matrixCellStates('', [KEY]), null);
});

// ---------- E3 review fixes ----------

import { MAX_ENTRY_LENGTH } from '../public/js/book-answer-matrix.mjs';

test('the longest entry a box takes is one number, shared by the grid and the build, and a surd like -3sqrt(2)/4 fits', () => {
  assert.ok(MAX_ENTRY_LENGTH >= '-3sqrt(2)/4'.length);
  const grid = readFileSync(join(root, 'public/js/book-matrix-grid.mjs'), 'utf8');
  assert.match(grid, /import \{[^}]*MAX_ENTRY_LENGTH[^}]*\} from '\.\/book-answer-matrix\.mjs/);
  assert.doesNotMatch(grid, /const MAX_ENTRY_LENGTH\s*=/);
  assert.doesNotThrow(() => checkMatrixKey('-3sqrt(2)/4, 1 | 0, 1'));
});

test('the build refuses a key entry longer than a box takes', () => {
  const long = 'x'.repeat(MAX_ENTRY_LENGTH + 1);
  assert.throws(() => checkMatrixKey(`${long}, 1 | 0, 1`), /longer than/);
  assert.throws(() => checkClosedAttributes(`<div class="q" data-mode="matrix" data-rows="1" data-cols="2" data-answers="1, ${long}">`, 'p'), /longer than/);
});

test('a full 4 by 4 grid of the longest entries can still be answered', () => {
  const entry = '-3sqrt(2)/4';
  const text = serializeMatrix(Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => entry)));
  assert.ok(text.length > 200, 'longer than the ordinary 200-character limit');
  assert.equal(matrix(text, text), true);
  assert.equal(readMatrix('1'.repeat(400)).reason, 'too-long');
});

test('no scalar or determinant message for a 1 by 1, 1 by n or n by 1 answer', () => {
  assert.equal(matrixNudge('3', ['5']), null);
  assert.equal(matrixNudge('10', ['5']), null);
  assert.equal(matrixNudge('2, 4', ['1, 2']), null);
  assert.equal(matrixNudge('2 | 4', ['1 | 2']), null);
  assert.match(matrixNudge('6, -2 | 0, 4', [KEY]), /determinant/);
});
