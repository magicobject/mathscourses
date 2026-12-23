// "int y^2 dx" (no brackets) is an integral, not the letters i, n, t. Limits are written int(a, b).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toLinear, toMathML } from '../scripts/book-math.mjs';

test('int without brackets draws the integral sign', () => {
  for (const source of ['int y^2 dx', 'pi int y^2 dx', 'frac(1, 2)int r^2 d theta', 'int x f(x) dx', 'M=rho int y dx', 'int (x + 1) dx']) {
    const mathml = toMathML(source);
    assert.match(mathml, /<mo>∫<\/mo>/, source);
    assert.doesNotMatch(mathml, /<mi>i<\/mi><mi>n<\/mi>/, source);
  }
});

test('it reads and types the same as int()', () => {
  assert.equal(toMathML('pi int y^2 dx'), toMathML('pi int() y^2 dx'));
  assert.equal(toLinear('pi int y^2 dx'), toLinear('pi int() y^2 dx'));
  assert.match(toMathML('int y^2 dx'), /alttext="integral of /);
});

test('limits must be written int(a, b): a subscript or power on a bare int fails the build', () => {
  assert.throws(() => toMathML('int_0^x f(x) dx'), /int\(lower, upper\)/);
  assert.throws(() => toMathML('int^2 x dx'), /int\(lower, upper\)/);
  assert.throws(() => toMathML('int _0^x f(x) dx'), /int\(lower, upper\)/);
});

test('a fraction after the sign keeps its space in the typed form', () => {
  assert.equal(toLinear('int frac(1, 2) y^2 dx'), 'integral of (1/2)y^2 dx');
});
