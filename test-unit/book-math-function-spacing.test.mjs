// A named function (sin, ln, cosh ...) is set off from its neighbours by a thin space, as in printed maths:
// "a sin ωt", never "asinωt", which reads as inverse sine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toMathML, toInlineMathML, toLinear } from '../scripts/book-math.mjs';

const THIN_SPACE = '<mspace width="0.1667em"></mspace>';

/** What is drawn, with each thin space shown as "_" and every tag dropped. */
const drawn = (mathml) => mathml.replaceAll(THIN_SPACE, '_').replace(/<(?:[^>"]|"[^"]*")*>/g, '');

const assertDrawn = (cases) => {
  for (const [shorthand, expected] of cases) assert.equal(drawn(toMathML(shorthand)), expected, shorthand);
};

test('a thin space comes before a function that follows a number, letter or closing bracket', () => {
  assertDrawn([
    ['2 sin(x)', '2_sin(x)'],
    ['a sin(x)', 'a_sin(x)'],
    ['omega cos(x)', 'ω_cos(x)'],
    ['(x+1) ln(x)', '(x+1)_ln(x)'],
    ['f(x) cosh(x)', 'f(x)_cosh(x)'],
    ['x^2 sin(x)', 'x2_sin(x)'],
    ['u_1 sin(x)', 'u1_sin(x)'],
    ['frac(1, 2) ln(x)', '12_ln(x)'],
    ['sqrt(2) cos(x)', '2_cos(x)'],
    ['abs(x) ln(x)', '|x|_ln(x)'],
    ['30deg sin(x)', '30°_sin(x)'],
    ["y' sin(x)", 'y′_sin(x)'],
    ['n! ln(x)', 'n!_ln(x)'],
    ['2 sin^2(x)', '2_sin2(x)'],
  ]);
});

test('a thin space comes after a function whose argument is not in brackets', () => {
  assertDrawn([
    ['sin omega t', 'sin_ωt'],
    ['ln 2', 'ln_2'],
    ['sin^2 x', 'sin2_x'],
    ['log_10 x', 'log10_x'],
    ['tan^(-1) x', 'tan−1_x'],
    ['ln sqrt(x)', 'ln_x'],
    ['ln frac(1, 2)', 'ln_12'],
    ['det A', 'det_A'],
  ]);
});

test('the formula that was read as inverse sine has both spaces', () => {
  assert.equal(drawn(toMathML('x=a sin omega t')), 'x=a_sin_ωt');
});

test('no space before an opening bracket, a power, modulus bars or a matrix', () => {
  assertDrawn([
    ['sin(x)', 'sin(x)'],
    ['sin^2(x)', 'sin2(x)'],
    ['log_10(x)', 'log10(x)'],
    ['sin[x]', 'sin[x]'],
    ['sin (x)^2', 'sin(x)2'],
    ['ln abs(x)', 'ln|x|'],
    ['det mat(1, 2; 3, 4)', 'det(1234)'],
  ]);
});

test('no space at the start of an expression, a bracket, a fraction or a power', () => {
  assertDrawn([
    ['sin(x)', 'sin(x)'],
    ['(sin(x))', '(sin(x))'],
    ['frac(sin(x), cos(x))', 'sin(x)cos(x)'],
    ['e^(sin(x))', 'esin(x)'],
    ['sqrt(sin(x))', 'sin(x)'],
  ]);
});

test('no space straight after or before an operator, nor at the end', () => {
  assertDrawn([
    ['1+sin(x)', '1+sin(x)'],
    ['y=-cos(x)', 'y=−cos(x)'],
    ['a, sin(x)', 'a,sin(x)'],
    ['2*sin(x)', '2×sin(x)'],
    ['x elementof ln(x)', 'x∈ln(x)'],
    ['int() sin(x) dx', '∫sin(x)dx'],
    ['y=sin', 'y=sin'],
    ['Var=28', 'Var=28'],
    ['sin^(-1)', 'sin−1'],
    ["sin'(x)", 'sin′(x)'],
  ]);
});

test('two functions side by side have one space between them, and a typed gap is not widened', () => {
  assertDrawn([
    ['ln sin x', 'ln_sin_x'],
    ['sin x cos x', 'sin_x_cos_x'],
    ['sin(x) cos(x)', 'sin(x)_cos(x)'],
    ['x~sin(x)', 'xsin(x)'],
    ['sin~x', 'sinx'],
  ]);
});

test('every function name the shorthand knows is spaced', () => {
  const functionNames = [
    'sin', 'cos', 'tan', 'sec', 'cosec', 'cot', 'arcsin', 'arccos', 'arctan',
    'sinh', 'cosh', 'tanh', 'sech', 'cosech', 'coth', 'arsinh', 'arcosh', 'artanh', 'arcsinh', 'arccosh', 'arctanh',
    'ln', 'log', 'exp', 'lim', 'max', 'min', 'det', 'Var',
  ];
  for (const name of functionNames) assert.equal(drawn(toMathML(`2 ${name} x`)), `2_${name}_x`, name);
});

test('letters that are not functions, and the unit rad, get no extra space', () => {
  assertDrawn([['2x y', '2xy'], ['2 rad', '2rad'], ['3 pi r', '3πr']]);
});

test('the spoken text and the plain text are unchanged', () => {
  const cases = [
    ['x=a sin omega t', 'x = a sin omega t', 'x = a sin omega t'],
    ['2 sin^2 x', '2 sin squared x', '2sin^2x'],
    ['3 ln(x)', '3 ln(x)', '3ln(x)'],
  ];
  for (const [shorthand, alttext, linear] of cases) {
    assert.ok(toMathML(shorthand).startsWith(`<math alttext="${alttext}">`), shorthand);
    assert.equal(toLinear(shorthand), linear, shorthand);
  }
});

test('a long formula still breaks where it did, with the spaces inside its pieces', () => {
  const pieces = toInlineMathML('x=a sin omega t+b cos omega t+c').match(/<math .*?<\/math>/g).map(drawn);
  assert.deepEqual(pieces, ['x', '=a_sin_ωt', '+b_cos_ωt', '+c']);
});
