// The plain-text form (answer keys, search, some alttext) must not run a number into its neighbour:
// "log_10 0.001" once read "log_100.001" and "4nCr(6, 2)" read "46C2".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toLinear, toMathML, toInlineMathML } from '../scripts/book-math.mjs';

const altOf = (src) => /alttext="([^"]*)"/.exec(toMathML(src))[1];
const typed = (cases) => {
  for (const [src, expected] of Object.entries(cases)) assert.equal(toLinear(src), expected, src);
};

test('a number after a power or subscript is kept apart from it', () => {
  typed({
    'log_10 0.001': 'log_10 0.001',
    'log_2 8': 'log_2 8',
    'cos^2 30deg': 'cos^2 30°',
    'log_a 20': 'log_a 20',
    'log_x 49=2': 'log_x 49 = 2',
    'sin^(n-1) 0': 'sin^(n - 1) 0',
  });
  assert.equal(altOf('log_2 8'), 'log sub 2 8');
});

test('a number before a choose is bracketed off from it, and two chooses are spaced', () => {
  typed({
    '4nCr(6, 2)': '4(6C2)',
    'r nCr(10, r)': 'r(10Cr)',
    'x nCr(5, 2) + 1': 'x(5C2) + 1',
    'nCr(8, 2)nCr(6, 2)': '8C2 6C2',
    'nCr(4, 1)nCr(5, 2)+nCr(4, 2)nCr(5, 1)': '4C1 5C2 + 4C2 5C1',
  });
  assert.equal(altOf('4nCr(6, 2)'), '4(6C2)');
  assert.equal(altOf('nCr(8, 2)nCr(6, 2)'), '8C2 6C2');
});

test('a number after a letter is kept apart from it', () => {
  typed({ 'm 6^2': 'm 6^2', 'n 2^(n-1)': 'n 2^(n - 1)' });
  assert.equal(altOf('m 7^2'), 'm 7 squared');
});

test('letters after a subscript are kept apart from it', () => {
  typed({
    'log_a x': 'log_a x',
    'log_4 x': 'log_4 x',
    'log_a (x)': 'log_a(x)',
    'u_n theta': 'u_n theta',
    'a_1x + a_0': 'a_1 x + a_0',
    'u_n sqrt(2)': 'u_n sqrt(2)',
    'u_(n+1)x': 'u_(n + 1)x',
  });
  assert.equal(altOf('log_a x'), 'log sub a x');
});

test('formulas with nothing running together read as before', () => {
  typed({
    'x^2 y': 'x^2y',
    '2x': '2x',
    '(n-1)2^n': '(n - 1)2^n',
    'frac(1, 2) m v^2': '(1/2)mv^2',
    'nCr(5, 2)': '5C2',
    'sum(r=1, n) 2^r': 'sum from r = 1 to n of 2^r',
  });
});

test('the added spaces do not move where a long formula wraps', () => {
  // "log_232 = 5 + ab" was 16 characters, the longest that stays in one <math>.
  assert.equal(toInlineMathML('log_2 32=5+ab').split('<math').length - 1, 1);
});
