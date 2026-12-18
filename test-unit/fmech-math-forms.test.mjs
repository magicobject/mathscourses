// Stage E1 (docs/further-mechanics-plan.md): the maths shorthand (scripts/book-math.mjs) already draws every form this
// course needs, so it is not changed. This pins how each is written, so a page never reaches for a form that draws
// wrongly. Whether each fits a 320px screen is checked in the browser (test/fmech-book.spec.ts).
//  - derivatives are written in full (no dot notation): frac(dv, dx), frac(d^2x, dt^2);
//  - a vector's i and j are bold HTML (<b>i</b>) outside the shorthand, as in A-level Mechanics; vec(i) is an arrow;
//  - a dimension is quoted text, one letter at a time, so it is upright and a power binds to its own letter:
//    "M" "L" "T"^(-2), never M L T^(-2) (italic letters, read as variables) or "M L T"^(-2) (the power on all three).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toMathML, toLinear } from '../scripts/book-math.mjs';
import { FMECH_FORMS } from './support/fmech-math-forms.mjs';


test('every form this course needs is drawn as MathML and reads as the plain text expected', () => {
  for (const [form, linear] of Object.entries(FMECH_FORMS)) {
    assert.match(toMathML(form), /^<math[\s>]/, form);
    assert.equal(toLinear(form), linear, form);
  }
});

test('a derivative is a fraction of d-pieces, never a dot', () => {
  assert.match(toMathML('frac(d^2x, dt^2)'), /<mfrac><mrow><msup><mi>d<\/mi><mn>2<\/mn><\/msup><mi>x<\/mi><\/mrow><mrow><mi>d<\/mi><msup><mi>t<\/mi><mn>2<\/mn><\/msup><\/mrow><\/mfrac>/);
});

test('a dimension written one quoted letter at a time is upright, with the power on its own letter', () => {
  const good = toMathML('"M" "L" "T"^(-2)');
  assert.match(good, /<mtext>M<\/mtext><mtext>L<\/mtext><msup><mtext>T<\/mtext>/);
  assert.match(toMathML('M L T^(-2)'), /<mi>M<\/mi>/, 'unquoted, the letters are italic variables');
  assert.match(toMathML('"M L T"^(-2)'), /<msup><mtext>M L T<\/mtext>/, 'quoted together, the power covers all three');
});

test('vec(i) is an arrow over i, so the bold unit vectors are written in HTML, outside the shorthand', () => {
  assert.match(toMathML('vec(i)'), /<mover><mrow><mi>i<\/mi><\/mrow><mo>→<\/mo><\/mover>/);
});
