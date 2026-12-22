// What a screen reader says for typed maths signs (-> <= >= != ^ _ / +- =>): the MathML alttext is words, never the typed
// characters, while toLinear (answer keys, search, the narration recordings) keeps the typed form.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toMathML, toLinear } from '../scripts/book-math.mjs';

const alt = (src) => /alttext="([^"]*)"/.exec(toMathML(src))[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>');

test('-> in a limit, or tending to a value, is "tends to"', () => {
  assert.equal(alt('lim(x -> 0) frac(sin(x), x)'), 'limit as x tends to 0 of ((sin(x)) over x)');
  assert.equal(alt('h -> 0'), 'h tends to 0');
  assert.equal(alt('frac(sin(h), h) -> 1'), '(sin(h)) over h tends to 1');
});

test('-> in a row or column operation is "becomes"', () => {
  assert.equal(alt('R_2 -> R_2 - R_1'), 'R sub 2 becomes R sub 2 - R sub 1');
  assert.equal(alt('C_3 -> C_3 + C_2'), 'C sub 3 becomes C sub 3 + C sub 2');
});

test('the named "mapsto" sign is "maps to"', () => {
  assert.equal(alt('z mapsto 2z'), 'z maps to 2z');
});

test('<= and >= are "is less than or equal to" and "is greater than or equal to"', () => {
  assert.equal(alt('x <= 3'), 'x is less than or equal to 3');
  assert.equal(alt('x >= 0'), 'x is greater than or equal to 0');
});

test('a chain of inequalities drops the "is" so it reads as one phrase', () => {
  assert.equal(alt('0 <= t <= 2'), '0 less than or equal to t less than or equal to 2');
  assert.equal(alt('x >= 0, y >= 0'), 'x is greater than or equal to 0, y is greater than or equal to 0');
});

test('!= is "is not equal to"', () => {
  assert.equal(alt('x != 0'), 'x is not equal to 0');
});

test('+-, => and <=> are words too', () => {
  assert.equal(alt('x = 1 +- i'), 'x = 1 plus or minus i');
  assert.equal(alt('P(k) => P(k+1)'), 'P(k) implies P(k + 1)');
  assert.equal(alt('a <=> b'), 'a if and only if b');
});

test('^ reads as squared, cubed or to the power', () => {
  assert.equal(alt('x^2'), 'x squared');
  assert.equal(alt('x^3'), 'x cubed');
  assert.equal(alt('x^n'), 'x to the power of n');
  assert.equal(alt('x^(n+1)'), 'x to the power of (n + 1)');
  assert.equal(alt('e^(-x)'), 'e to the power of minus x');
  assert.equal(alt('x^-1'), 'x to the power of minus 1');
  assert.equal(alt('x^(1/2)'), 'x to the power of (1 over 2)');
  assert.equal(alt('x^2 + y^2'), 'x squared + y squared');
  assert.equal(alt('(x+1)^2'), '(x + 1) squared');
  assert.equal(alt('cosh^2(x)'), 'cosh squared (x)');
});

test('a fraction whose numerator ends in a power says "all over", so it cannot sound like a power of a fraction', () => {
  assert.equal(alt('frac(x^4, 16)'), 'x to the power of 4, all over 16');
  assert.equal(alt('frac(u_n, 2)'), 'u sub n, all over 2');
  assert.notEqual(alt('frac(e^(-x), 2)'), alt('e^(-x/2)'));
  assert.equal(alt('frac(e^(-x), 2)'), 'e to the power of minus x, all over 2');
  assert.equal(alt('frac(x^2+1, 2)'), '(x squared + 1) over 2');
});

test('a power of T is "transpose"', () => {
  assert.equal(alt('U^T'), 'U transpose');
  assert.equal(alt('v_1^T v_2'), 'v sub 1 transpose v sub 2');
});

test('a chain of inequalities is cut at => and <=>, so "is" stays', () => {
  assert.equal(alt('x <= 1 => y > 2'), 'x is less than or equal to 1 implies y > 2');
  assert.equal(alt('x <= 1 <=> y >= 2'), 'x is less than or equal to 1 if and only if y is greater than or equal to 2');
});

test('a power is never run into the next letter', () => {
  assert.equal(alt('x^2y'), 'x squared y');
  assert.equal(alt('e^x dx'), 'e to the power of x dx');
});

test('_ reads as "sub"', () => {
  assert.equal(alt('u_n'), 'u sub n');
  assert.equal(alt('u_(n+1)'), 'u sub (n + 1)');
  assert.equal(alt('x_1^2'), 'x sub 1 squared');
});

test('[F]_a^b is "evaluated from a to b"', () => {
  assert.equal(alt('[x^2/2]_0^4'), '[x squared over 2] evaluated from 0 to 4');
  assert.equal(alt('[sinh(x)]_0^(ln 2)'), '[sinh(x)] evaluated from 0 to (ln 2)');
});

test('/ is "over", for a fraction and for a typed slash', () => {
  assert.equal(alt('frac(x^2+5x+4, x-1)'), '(x squared + 5x + 4) over (x - 1)');
  assert.equal(alt('frac(dy, dx)'), 'dy over dx');
  assert.equal(alt('3/2'), '3 over 2');
});

test('the typed form is unchanged for answer keys, search and the recordings', () => {
  assert.equal(toLinear('x^2 + y_1'), 'x^2 + y_1');
  assert.equal(toLinear('x <= 3'), 'x <= 3');
  assert.equal(toLinear('h -> 0'), 'h -> 0');
  assert.equal(toLinear('x != 0'), 'x != 0');
  assert.equal(toLinear('frac(a, b)'), 'a/b');
});

test('a quoted star and the times sign are as before', () => {
  assert.equal(alt('z*z^("*")'), 'z × z to the power of *');
  assert.equal(alt('3*4'), '3 × 4');
});

// ---------- every built Further Pure page ----------

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUILT = join(ROOT, 'public', 'courses', 'further-pure');
const RAW_SIGNS = ['->', '<=', '>=', '!=', '^', '_'];

test('no built Further Pure maths alt text holds a raw typed sign', { skip: !existsSync(BUILT) && 'run npm run build first' }, () => {
  const offenders = [];
  let checked = 0;
  for (const name of readdirSync(BUILT).filter((file) => file.endsWith('.html'))) {
    const html = readFileSync(join(BUILT, name), 'utf8');
    for (const [, raw] of html.matchAll(/alttext="([^"]*)"/g)) {
      checked += 1;
      const text = raw.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
      // A quoted text node such as the conjugate star may hold anything; only the maths signs matter here.
      const sign = RAW_SIGNS.find((candidate) => text.includes(candidate));
      if (sign) offenders.push(`${name}: "${sign}" in "${text}"`);
    }
  }
  assert.ok(checked > 1000, `expected thousands of formulas, found ${checked}`);
  assert.deepEqual(offenders.slice(0, 10), []);
});

test('a name read as a word is kept apart from what is beside it ("k ln a", not "kln a")', () => {
  const cases = {
    'k ln a': 'k ln a',
    'e ln e': 'e ln e',
    '3 sin(x)': '3 sin(x)',
    'x cos(x)': 'x cos(x)',
    'sin(x) cos(x)': 'sin(x) cos(x)',
    'u Delta v': 'u Delta v',
    'Delta u Delta v': 'Delta u Delta v',
    '2 pi r': '2 pi r',
    'r theta': 'r theta',
    '2 sqrt(3)': '2 sqrt(3)',
    '(x+1) ln x': '(x + 1) ln x',
    'omega t': 'omega t',
    '3 d theta': '3 d theta',
    'r d theta': 'r d theta',
    "u' cosh(u)": "u' cosh(u)",
    'x! ln x': 'x! ln x',
  };
  for (const [source, spoken] of Object.entries(cases)) assert.equal(alt(source), spoken, source);
});

test('letters and numbers written side by side stay together, and a function keeps its bracket', () => {
  for (const [source, spoken] of Object.entries({ '2x': '2x', 'uv': 'uv', 'k x': 'kx', 'sin(2 theta)': 'sin(2 theta)', 'ln(x)': 'ln(x)' })) assert.equal(alt(source), spoken, source);
});

test('the typed plain-text form (answer keys, search) keeps the same space, so "a sin(x)" never reads as "asin(x)"', () => {
  const cases = { 'a sin(x)': 'a sin(x)', 'k ln a': 'k ln a', 'u Delta v': 'u Delta v', 'e^c e^(2x)': 'e^c e^(2x)', 'lambda x': 'lambda x', '2 pi r': '2pi r', 'm g cos theta': 'mg cos theta' };
  for (const [source, typed] of Object.entries(cases)) assert.equal(toLinear(source), typed, source);
  assert.equal(toLinear('d theta'), 'dtheta', 'a differential stays whole');
  assert.equal(toLinear('d theta^2'), 'dtheta^2', 'a squared differential stays whole');
  assert.equal(toLinear('x^2 y'), 'x^2y');
});
