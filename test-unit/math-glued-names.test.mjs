// A name glued to its neighbour, or a word without quotes, draws as separate italic letters ("2kpi", "trace").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { toMathML } from '../scripts/book-math.mjs';

test('Omega is the Greek letter', () => {
  assert.match(toMathML('F cos Omega t'), /<mi>Ω<\/mi>/);
});

test('one letter stuck to pi or theta is the letter, then the Greek letter', () => {
  assert.equal(toMathML('2kpi'), toMathML('2k pi'));
  assert.equal(toMathML('cos^2 theta dtheta'), toMathML('cos^2 theta d theta'));
});

test('one letter stuck to a sum or a selection keeps the sign', () => {
  assert.equal(toMathML('csum(r=1, n)f(r)'), toMathML('c sum(r=1, n)f(r)'));
  assert.equal(toMathML('xnCr(n, x)'), toMathML('x nCr(n, x)'));
  assert.equal(toMathML('tcol(-3, 2)'), toMathML('t col(-3, 2)'));
});

test('div is the divide sign', () => {
  assert.match(toMathML('12 div frac(3, 5)'), /<mo>÷<\/mo>/);
});

test('sqrt without brackets fails the build', () => {
  assert.throws(() => toMathML('U (sqrt D) U^-1'), /sqrt\(x\)/);
});

test('no page draws a word letter by letter: quote it, as "trace"', () => {
  // Runs of letters that really are separate symbols: products in a group, and names the converter knows.
  const lettersOnPurpose = new Set(['abab']);
  const known = new Set('cosec arcsin arccos arctan sinh cosh tanh sech coth cosech arsinh arcosh artanh arcsinh arccosh arctanh sqrt root frac dmat beta theta alpha gamma delta lambda sigma omega epsilon infinity partial deg reals integers rationals naturals elementof notelementof union intersect implies iff mapsto therefore prop plusminus given div'.split(' '));
  const sources = readdirSync('src', { recursive: true }).filter((name) => /\.(html|mjs)$/.test(name));
  const words = [];
  for (const name of sources) {
    for (const [, maths] of readFileSync(join('src', name), 'utf8').matchAll(/\{md?:((?:[^{}\n$]|\{[^{}\n]*\})*)\}/g)) {
      for (const [word] of maths.replace(/"[^"]*"/g, ' ').matchAll(/(?<![A-Za-z])(?:and|arg|div|so|or|for|the|if|[a-z]{4,})(?![A-Za-z])/g)) {
        const gluedSum = /^[a-z](sum|col|theta)$/.test(word);
        if (!known.has(word) && !lettersOnPurpose.has(word) && !gluedSum) words.push(`${name}: ${word} in {m:${maths}}`);
      }
    }
  }
  assert.deepEqual(words, []);
});
