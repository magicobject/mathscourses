// Long formulas on the A-level Mechanics pages get somewhere to wrap (src/book/mech/wrap-formulas.mjs). That no page
// then scrolls sideways on a phone is measured in the browser (test/mech-scroll.spec.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boxLongFormulas, breakBeforeApprox } from '../src/book/mech/wrap-formulas.mjs';

const chain = '<math alttext="= 8 × 9.8 × 0.5592 ≈ 43.84"><mo form="infix">=</mo><mn>8</mn><mo>≈</mo><mn>43.84</mn></math>';

test('a long formula breaks before "≈", and its full stop stays with the last piece', () => {
  assert.equal(breakBeforeApprox(`<span class="mw">${chain}.</span>`),
    '<math alttext="= 8 × 9.8 × 0.5592"><mo form="infix">=</mo><mn>8</mn></math> <span class="mw"><math alttext="≈ 43.84"><mo form="infix">≈</mo><mn>43.84</mn></math>.</span>');
});

test('a short formula, and a "≈" inside a fraction, are left whole', () => {
  const short = '<math alttext="g ≈ 9.8"><mi>g</mi><mo>≈</mo><mn>9.8</mn></math>';
  const inside = '<math alttext="(a long fraction) ≈ one"><mfrac><mrow><mi>a</mi><mo>≈</mo><mi>b</mi></mrow><mn>2</mn></mfrac></math>';
  assert.equal(breakBeforeApprox(short + inside), short + inside);
});

test('only a formula listed as too wide gets a scrolling box the keyboard can reach', () => {
  const wide = '<math alttext="= -9.8 × (0.3420 + 0.4 × 0.9397)"><mo>=</mo></math>';
  assert.equal(boxLongFormulas(wide), `<span class="wide-formula" role="group" aria-label="Long formula, scrolls sideways" tabindex="0">${wide}</span>`);
  assert.equal(boxLongFormulas(chain), chain);
});
