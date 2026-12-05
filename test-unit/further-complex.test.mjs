// The Further Pure engine, build step E2 (docs/further-pure-engine-design.md): parseAnswerMode, the complex Cartesian
// answer mode, and the way the old value and exact modes are left alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  matches, parseAnswerMode, ANSWER_MODES, complexNearly, complexNudge, feedbackFor, rightValueWrongForm,
} from '../public/js/book-answer.mjs';
import { readComplexAnswer, checkComplexKey } from '../public/js/book-answer-complex.mjs';
import { answerSummary } from '../public/js/book-review.mjs';
import { checkClosedAttributes } from '../scripts/book-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const complex = (typed, ...keys) => matches(typed, keys, 'complex');

// ---------- parseAnswerMode: no silent fallback ----------

test('parseAnswerMode: no attribute is value; every known mode is itself', () => {
  assert.equal(parseAnswerMode(undefined), 'value');
  assert.equal(parseAnswerMode(null), 'value');
  for (const mode of ANSWER_MODES) assert.equal(parseAnswerMode(mode), mode);
  assert.deepEqual([...ANSWER_MODES], ['value', 'exact', 'complex', 'matrix', 'modarg']);
});

test('parseAnswerMode throws on anything else: misspellings, other case, spaces, empty, a mode that does not exist yet', () => {
  for (const bad of ['exat', 'Exact', 'COMPLEX', ' exact', 'exact ', '', 'matrices', 'count', 'value,exact', 'complex2', '0', 'null', 'undefined']) {
    assert.throws(() => parseAnswerMode(bad), /Unknown answer mode/, `"${bad}" must be refused`);
  }
});

test('no reader in public/js still turns an unknown data-mode into value', () => {
  for (const file of ['book.mjs', 'book-blanks.mjs', 'book-review.mjs']) {
    const source = readFileSync(join(root, 'public/js', file), 'utf8');
    assert.doesNotMatch(source, /===\s*'exact'\s*\?\s*'exact'\s*:\s*'value'/, `${file} must use parseAnswerMode`);
    assert.match(source, /parseAnswerMode/, `${file} must read the mode with parseAnswerMode`);
  }
});

test('the reviewer summary describes every answer mode and refuses an unknown one', () => {
  const question = (mode) => ({ dataset: { answers: '3-2i', mode }, querySelectorAll: () => [] });
  for (const mode of ANSWER_MODES) assert.match(answerSummary(question(mode)), /^Keyed answer: 3-2i \(.+\)$/);
  assert.match(answerSummary(question('complex')), /complex number/);
  assert.throws(() => answerSummary(question('exat')), /Unknown answer mode/);
});

// ---------- complex Cartesian answers ----------

test('a + bi is accepted in any order and with sensible spacing, a name before "=", and brackets', () => {
  for (const typed of ['3-2i', '3 - 2i', '-2i+3', '-2i + 3', 'z = 3 - 2i', 'z=3-2i', 'w = -2i + 3', '(3-2i)', 'Z = 3 \u2212 2i', '3\u22122i', '3-2*i', '3-2 i', '3.0-2.00i']) {
    assert.equal(complex(typed, '3-2i'), true, typed);
  }
});

test('a real number, an imaginary number and plain i are complex answers too', () => {
  assert.equal(complex('5', '5'), true);
  assert.equal(complex('-3i', '-3i'), true);
  assert.equal(complex('i', 'i'), true);
  assert.equal(complex('-i', '0-1i'), true);
  assert.equal(complex('0', '0'), true);
  assert.equal(complex('5', '5i'), false);
  assert.equal(complex('5i', '5'), false);
});

test('coefficients can be whole numbers, decimals, fractions or surds', () => {
  assert.equal(complex('0.5+1.5i', '1/2+3i/2'), true);
  assert.equal(complex('1/2 + 3/2 i', '0.5+1.5i'), true);
  assert.equal(complex('sqrt(3)/2 + i/2', '1/2 i + sqrt(3)/2'), true);
  assert.equal(complex('\u221a3/2 + 1/2 i', 'sqrt(3)/2+0.5i'), true);
  assert.equal(complex('2sqrt(2)+3i', '2*sqrt(2)+3i'), true);
  assert.equal(complex('(1+sqrt(5))/2', '1.6180339887498949'), true);
  assert.equal(complex('1/3-2i/3', '0.3333333333333333-0.6666666666666666i'), true);
});

test('2i/3 and 2/3 i are two thirds of i; 2/3i and i2 are refused as ambiguous', () => {
  assert.equal(complex('2i/3', '2/3 i'), true);
  assert.equal(complex('2/3 i', '2i/3'), true);
  assert.equal(complex('(2/3)i', '2i/3'), true);
  assert.equal(complex('2/3i', '2i/3'), false);
  assert.equal(complex('2/3i', '0-3/2i'), false, 'not read as 2/(3i) either');
  assert.equal(complex('i2', '2i'), false);
  assert.deepEqual(readComplexAnswer('2/3i'), { ok: false, reason: 'ambiguous-fraction' });
  assert.deepEqual(readComplexAnswer('i2'), { ok: false, reason: 'i-then-number' });
  assert.deepEqual(readComplexAnswer('1/2sqrt(3)'), { ok: false, reason: 'ambiguous-fraction' });
  assert.match(complexNudge('2/3i', ['2i/3'], (a, b) => a === b), /2i\/3 or \(2\/3\)i/);
  assert.match(complexNudge('i2', ['2i'], (a, b) => a === b), /number before the i/);
});

test('every wrong value is wrong: the conjugate, the negative, swapped parts, one part, other numbers', () => {
  for (const typed of ['3+2i', '-3-2i', '-3+2i', '2-3i', '3', '2i', '-2i', '3-i', '3-2', '4-2i', '3-2.001i', '', ' ', '3 - 2 i i', 'abc']) {
    assert.equal(complex(typed, '3-2i'), false, JSON.stringify(typed));
  }
});

test('the two parts are compared with the book\'s own close(): a tolerance, not exact text', () => {
  assert.equal(complex('0.3333333333-0.6666666667i', '1/3-2i/3'), true);
  assert.equal(complex('0.33-0.67i', '1/3-2i/3'), false);
});

test('a name before "=" must agree when both the answer and the key have one', () => {
  assert.equal(complex('z = 3-2i', 'z = 3-2i'), true);
  assert.equal(complex('w = 3-2i', 'z = 3-2i'), false);
  assert.equal(complex('3-2i', 'z = 3-2i'), true);
  assert.equal(complex('z_1 = 3-2i', 'z_1 = 3-2i'), true);
});

test('several keys: any one will do', () => {
  assert.equal(complex('3+2i', '3-2i', '3+2i'), true);
  assert.equal(complex('1', '3-2i', '3+2i'), false);
});

test('a list of roots is right in any order, with commas, "and", "or" or plus-minus, and only with every root once', () => {
  const roots = '1+2i, 1-2i';
  for (const typed of ['1+2i, 1-2i', '1-2i, 1+2i', '1-2i and 1+2i', '1+2i or 1-2i', '1+2i,1-2i', '(1+2i, 1-2i)', 'z = 1+2i, 1-2i', '1 \u00b1 2i', '1 +/- 2i', '1\u00b12i']) {
    assert.equal(complex(typed, roots), true, typed);
  }
  for (const typed of ['1+2i', '1+2i, 1+2i', '1-2i, 1-2i', '1+2i, 1-2i, 1', '1+2i, 3-2i', '1+2i 1-2i', '1 \u00b1 3i', '\u00b12i', '1\u00b12i\u00b13']) {
    assert.equal(complex(typed, roots), false, typed);
  }
  assert.equal(complex('2i, -2i', '\u00b12i'), true);
  assert.equal(complex('3, -2', '3, -2'), true, 'a list of two real roots is a list, not a pair');
  assert.equal(complex('-2 and 3', '3, -2'), true);
});

test('a key with repeated roots needs the repeat', () => {
  assert.equal(complex('2, 2', '2, 2'), true);
  assert.equal(complex('2', '2, 2'), false);
});

test('a zero i part is a complex number in a + bi form: 5+0i, 5-0i, 0i+5 for 5 and 0+0i, 0i for 0', () => {
  for (const typed of ['5+0i', '5-0i', '0i+5', '5 + 0i', 'z = 5+0i', '5+0*i']) assert.equal(complex(typed, '5'), true, typed);
  for (const typed of ['0+0i', '0i', '0-0i', '0i+0', '-0i']) assert.equal(complex(typed, '0'), true, typed);
  assert.equal(complexNearly('5+0i', ['5']), null, 'a right answer is not nearly');
  assert.equal(complex('5+0i', '5i'), false);
  assert.equal(complex('0i', '5'), false);
  assert.equal(complex('5+0i', '3'), false);
  assert.equal(complex('5+0i+0i', '5'), false, 'two i terms are still not simplified');
});

// ---------- right value, wrong form ("nearly") ----------

test('a right value that is not written as a + bi gets the nearly message, and is not accepted', () => {
  const near = (typed, key) => complexNearly(typed, [key]);
  for (const typed of ['2+3i+1', '(1+i)^2 + 3', '3-2i+0i', '1+2-2i', '(3-2i)(1)', '6/2-2i', 'i^2+4-2i', '3+-2i']) {
    assert.equal(complex(typed, '3-2i'), typed === '6/2-2i', typed); // 6/2 is a plain fraction, still accepted
  }
  assert.match(near('1+2-2i', '3-2i'), /^Right value!.*real part plus an i part/);
  assert.match(near('i^2+4-2i', '3-2i'), /i squared is -1/);
  assert.match(near('i*i+4-2i', '3-2i'), /i squared is -1/);
  assert.match(near('0+0i+0i', '0'), /^Right value!/); // two i terms: collect them
  assert.equal(near('3-2i', '3-2i'), null, 'a correct answer is not nearly');
  assert.equal(near('4-2i+0', '3-2i'), null, 'a wrong value is not nearly');
  assert.equal(near('abc', '3-2i'), null);
});

test('i squared left in is never accepted as a value of 1 or as a typed unit vector', () => {
  assert.equal(complex('i^2', '-1'), false, 'right value, not simplified: nearly');
  assert.equal(complex('i^2', '1'), false);
  assert.match(complexNearly('i^2', ['-1']), /i squared is -1/);
  assert.equal(complexNearly('i^2', ['1']), null);
});

// ---------- wrong-answer messages ----------

test('complexNudge names the common slips', () => {
  const nudge = (typed, ...keys) => complexNudge(typed, keys);
  assert.equal(nudge('3+2i', '3-2i'), 'Check the sign of the i part.');
  assert.equal(nudge('-3-2i', '3-2i'), 'Check the sign of the real part.');
  assert.match(nudge('-3+2i', '3-2i'), /negative of the right one/);
  assert.match(nudge('-2+3i', '3-2i'), /which part is real/);
  assert.match(nudge('3', '3-2i'), /only the real part/);
  assert.match(nudge('-2i', '3-2i'), /only the i part/);
  assert.match(nudge('(3, -2)', '3-2i'), /not as a pair of numbers/);
  assert.match(nudge('3, -2', '3-2i'), /not as a pair of numbers/);
  assert.equal(nudge('3 -2', '3-2i'), null);
  assert.match(nudge('sqrt(-1)', '3-2i'), /square root of a negative/);
  assert.match(nudge('i^2+3', '3-2i'), /i squared is -1/);
  assert.match(nudge('hello', '3-2i'), /real part and an i part/);
  assert.equal(nudge('7-9i', '3-2i'), 'That is in the right form but not the right value. Try the clue.', 'no guess where there is no known slip, and no telling a well-formed answer to change shape');
  assert.match(nudge('1+i', ['3-2i, 3+2i']), /more than one answer/);
  assert.match(nudge('1+i, 2', ['3-2i, 3+2i']), /Check each number in your list/);
  assert.equal(nudge('3, -2', '3, -2'), null, 'a correct list of real roots is not a pair slip');
});

// ---------- the old modes are untouched ----------

test('value and exact modes: answers with an i are still ordinary text or numbers, never complex', () => {
  assert.equal(matches('3i+4j', ['3i+4j'], 'value'), true);
  assert.equal(matches('3i+4j', ['3i + 4j'], 'value'), true);
  assert.equal(matches('4j+3i', ['3i+4j'], 'value'), false, 'an A-level vector answer is not reordered as a complex number');
  assert.equal(matches('2i', ['2i'], 'value'), true);
  assert.equal(matches('-2i+3', ['3-2i'], 'value'), false, 'value mode does not read it as complex');
  assert.equal(matches('-2i+3', ['3-2i'], 'exact'), true, 'exact has always read i as an algebra letter: unchanged');
  assert.equal(matches('3-2i', ['3-2i'], 'exact'), true);
  assert.equal(matches('3-2i', ['3-2i']), true);
  assert.equal(matches('6/8', ['3/4'], 'value'), true);
  assert.equal(matches('6/8', ['3/4'], 'exact'), false);
  assert.equal(matches('0.75', ['3/4'], 'value'), true);
});

test('the complex parser is not reached by value and exact: only data-mode="complex" calls it', () => {
  const source = readFileSync(join(root, 'public/js/book-answer.mjs'), 'utf8');
  const calls = source.split('\n').filter((line) => /matchesComplex\(/.test(line));
  assert.equal(calls.length, 1);
  assert.match(calls[0], /mode === 'complex'/);
});

test('feedbackFor and rightValueWrongForm give the same answers as before for ordinary questions', () => {
  assert.equal(feedbackFor('0.53', ['0.35']), 'Check the order of your digits.');
  assert.equal(rightValueWrongForm('6/8', ['3/4']), true);
  assert.equal(rightValueWrongForm('3/4', ['3/4']), false);
});

// ---------- adversarial input ----------

test('hostile or silly input is refused quickly and never throws', () => {
  const nasty = [
    '9'.repeat(5000), 'i'.repeat(200), '('.repeat(200), ')'.repeat(200), '('.repeat(100) + '1' + ')'.repeat(100),
    '1+'.repeat(99) + '1', 'sqrt('.repeat(60) + '1' + ')'.repeat(60), '2^2^2^2^2', 'i^99', 'i^-1', '1/0', '1/(1-1)', '1/(i-i)', '1/0i',
    '1e999', '1e5i', '0x10', 'NaN', 'Infinity', '-Infinity', '__proto__', 'constructor', 'eval(1)', 'alert(1)', '1;2;3', ',', ',,,', 'and', 'or and or',
    '+', '-', '--', '+-', '\u00b1', '1\u00b1', '(', ')', '()', '(())', '1()', '.', '..', '1.2.3', '1..2', 'i.', '2 3', '1 2 3', '\u0000', '\n',
    '<script>', '3-2i<', '\u202e3-2i', 'z==3-2i', '=3-2i', 'z=', 'z = z = 3', 'sqrt', 'sqrt()', 'sqrt(i)', 'sqrt(-4)', 'sqrt(2', 'sqrt2sqrt2', '3\u00d7i', '3i\u00f72',
  ];
  const started = Date.now();
  for (const typed of nasty) {
    assert.doesNotThrow(() => complex(typed, '3-2i'), JSON.stringify(typed).slice(0, 40));
    assert.doesNotThrow(() => complexNudge(typed, ['3-2i']));
    assert.doesNotThrow(() => complexNearly(typed, ['3-2i']));
    assert.equal(complex(typed, '3-2i'), false, JSON.stringify(typed).slice(0, 40));
  }
  assert.ok(Date.now() - started < 2000, 'a few hundred refusals take well under two seconds');
});

test('input of 201 characters or more is refused, at the same cap as the other modes', () => {
  const long = `${'0+'.repeat(95)}3-2i`;
  assert.ok(long.length <= 200);
  assert.equal(complex(long, '3-2i'), false, 'not a strict a + bi');
  assert.equal(complex(`${' '.repeat(190)}3-2i${' '.repeat(10)}`, '3-2i'), false, 'over 200 characters');
  assert.deepEqual(readComplexAnswer('1'.repeat(201)), { ok: false, reason: 'too-long' });
});

test('the typed text is never run: no eval, no property lookups', () => {
  const globalBefore = Object.keys(globalThis).length;
  complex('globalThis.x=1', '1');
  complex('process.exit()', '1');
  assert.equal(Object.keys(globalThis).length, globalBefore);
  assert.doesNotMatch(readFileSync(join(root, 'public/js/book-answer-complex.mjs'), 'utf8'), /\beval\b|new Function|Function\(/);
});

// ---------- the build reads every complex key ----------

test('checkComplexKey accepts a + bi keys and lists of them, and refuses keys no student could match', () => {
  for (const key of ['3-2i', '5', '-3i', 'i', '1+2i, 1-2i', 'z = 3-2i', '1 \u00b1 2i', '\u221a3/2 + i/2', '2i/3']) assert.doesNotThrow(() => checkComplexKey(key), key);
  for (const key of ['2/3i', 'i2', 'x', '', '2+3i+1', '(1+i)^2', '1+2i, (1+i)^2', '1\u00b1']) assert.throws(() => checkComplexKey(key), /complex answer key/, JSON.stringify(key));
});

test('checkClosedAttributes reads each complex key in a page, so a bad key fails the build', () => {
  assert.doesNotThrow(() => checkClosedAttributes('<div class="q" data-mode="complex" data-answers="3-2i;-2i+3">', 'p'));
  assert.doesNotThrow(() => checkClosedAttributes('<div class="q" data-mode="exact" data-answers="2/3i">', 'p'), 'only complex keys are read as complex');
  assert.throws(() => checkClosedAttributes('<div class="q" data-mode="complex" data-answers="3-2i;2/3i">', 'page-z'), /page-z: complex answer key "2\/3i"/);
  assert.throws(() => checkClosedAttributes('<span class="blank" data-mode="complex" data-answers="1+i+i">', 'p'), /not in the form a \+ bi/);
});
