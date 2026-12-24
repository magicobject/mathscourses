// A decimal power or subscript must be drawn, read and written in full: "10^0.5" once appeared as 10^0 on live pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { toMathML, toLinear, toInlineMathML, expandMath, mathToLinear } from '../scripts/book-math.mjs';

const altOf = (html) => /alttext="([^"]*)"/.exec(html)[1];
// What the reader sees: the text of every <math> element (attributes dropped), one token per element.
const drawn = (html) => html.replace(/<(?:[^>"]|"[^"]*")*>/g, ' ').split(/\s+/).filter(Boolean);

test('an unbracketed decimal power keeps its decimal part', () => {
  assert.deepEqual(drawn(toMathML('10^0.5 + 1')), ['10', '0.5', '+', '1']);
  assert.equal(toLinear('10^0.5 + 1'), '10^0.5 + 1');
  assert.equal(altOf(toMathML('10^0.5 + 1')), '10 to the power of 0.5 + 1');
});

test('negative decimal powers, bracketed or not, are kept', () => {
  for (const src of ['e^-0.5', 'e^(-0.5)']) {
    assert.deepEqual(drawn(toMathML(src)), ['e', '−', '0.5'], src);
    assert.equal(toLinear(src), 'e^(-0.5)', src);
    assert.equal(altOf(toMathML(src)), 'e to the power of minus 0.5', src);
  }
});

test('a decimal subscript and a long decimal power are kept', () => {
  assert.equal(toLinear('t_0.975'), 't_0.975');
  assert.equal(toLinear('x^12.25'), 'x^12.25');
  assert.equal(altOf(toMathML('x^2.0')), 'x to the power of 2.0');
});

test('a full stop that ends a sentence stays outside the power', () => {
  for (const src of ['10^2', 'x^0.5']) {
    const html = expandMath(`Then {m:${src}}. Next`);
    assert.match(html, /<span class="mw"><math[^]*<\/math>\.<\/span> Next/);
    assert.equal(drawn(html.replace(/\.<\/span>[^]*/, '')).at(-1), src.split('^')[1]);
  }
  assert.equal(mathToLinear('It is {m:x^2}.'), 'It is x^2.');
});

test('a long formula split into pieces keeps every decimal', () => {
  const src = 'y = 3.98 x^1.5 = 10^0.6 x^1.5';
  assert.deepEqual(drawn(toInlineMathML(src)).filter((t) => /\d/.test(t)), ['3.98', '1.5', '10', '0.6', '1.5']);
});

// Sweep: every formula typed anywhere in src/ is drawn and every one of its numbers appears, in MathML and in plain text.
function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sourceFiles(join(dir, e.name)) : /\.(html|mjs|json|md)$/.test(e.name) ? [join(dir, e.name)] : []));
}
const numbers = (text) => (text.match(/\d+(\.\d+)?/g) ?? []).sort();

// The plain-text form can run neighbouring numbers together ("log_10 2" reads "log_102"), so it is compared digit by digit.
const digits = (text) => (text.match(/[\d.]/g) ?? []).filter((c) => c !== '.').sort().join('');

test('no formula in src/ loses a number when drawn or written out', () => {
  let checked = 0;
  const lost = [];
  for (const file of sourceFiles('src')) {
    // .mjs strings double their backslashes and build some formulas from ${...}: those holes have braces, so are skipped here and caught by the build's own check.
    for (const [, src] of readFileSync(file, 'utf8').matchAll(/\{md?:([^{}\n]+)\}/g)) {
      let math;
      let linear;
      try { math = toMathML(src); linear = toLinear(src); } catch (error) {
        if (/a number was lost/.test(error.message)) lost.push(`${file}: {m:${src}}`);
        continue; // not a real formula (a documented example); the build fails on a real one
      }
      checked += 1;
      if (String(numbers(drawn(math).join(' '))) !== String(numbers(src)) || digits(linear) !== digits(src)) lost.push(`${file}: {m:${src}}`);
    }
  }
  assert.deepEqual(lost, []);
  assert.ok(checked > 10000, `only ${checked} formulas found: the sweep is not reading the pages`);
});
