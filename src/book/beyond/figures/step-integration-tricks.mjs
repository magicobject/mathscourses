// Figures for step-integration-tricks: signed areas either side of zero.
import { graph } from '../../alevel/term-figures/draw.mjs';

const pair = (first, second) => `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px"><div style="flex:1 1 280px;max-width:380px">${first}</div><div style="flex:1 1 280px;max-width:380px">${second}</div></div>`;
const frameOptions = { width: 380, height: 340, xmin: -2.4, xmax: 2.4, grid: false, ticks: false, left: 30, right: 36 };
const limits = (p, { leftDy = 28 } = {}) => p.text(-2, 0, '−2', { cls: 'small', dy: leftDy }).text(2, 0, '2', { cls: 'small', dy: 28 });

function oddFunction() {
  const fn = (x) => x ** 3 + x;
  const p = graph({ ...frameOptions, ymin: -13, ymax: 13 });
  p.shade(fn, () => 0, 0, 2).shade(fn, () => 0, -2, 0);
  // hatching drawn as strips (with a gap for the minus sign), so it takes the stylesheet's colours
  for (const i of [1, 2, 3, 4, 5, 6, 9]) p.line(-i / 5, 0, -i / 5, fn(-i / 5), { cls: 'tick' });
  p.curve(fn, { from: -2.2, to: 2.2 });
  p.line(2, 0, 2, fn(2), { cls: 'guide' }).line(-2, 0, -2, fn(-2), { cls: 'guide' });
  limits(p, { leftDy: -12 }); // above the axis: the region on this side is below it
  p.text(1.55, 2.2, '+', { cls: 'big' }).text(-1.5, -3.6, '−', { cls: 'big' });
  p.text(-1.2, 11, 'odd', { cls: 'alt' });
  return p.svg({
    id: 'fig-integrals-odd',
    title: 'The odd function y = x cubed + x between −2 and 2',
    desc: 'The region under the curve to the right of zero is tinted and marked plus. The region of the same shape, turned half a turn, to the left of zero is below the axis, hatched and marked minus.',
  });
}

function evenFunction() {
  const fn = (x) => 3 * x * x;
  const p = graph({ ...frameOptions, ymin: -2, ymax: 15 });
  p.shade(fn, () => 0, -2, 2);
  p.curve(fn, { from: -2.2, to: 2.2 });
  p.line(2, 0, 2, fn(2), { cls: 'guide' }).line(-2, 0, -2, fn(-2), { cls: 'guide' });
  limits(p);
  p.text(1.55, 2, '+', { cls: 'big' }).text(-1.55, 2, '+', { cls: 'big' });
  p.text(0, 12, 'the same twice', { cls: 'alt', dy: 0 });
  return p.svg({
    id: 'fig-integrals-even',
    title: 'The even function y = 3x squared between −2 and 2',
    desc: 'The regions under the curve on both sides of zero are tinted alike. Each is the mirror image of the other in the y-axis, and both are marked plus.',
  });
}

export const FIGURES = {
  'step-integration-tricks-areas': () => `<figure class="figure-lg">${pair(oddFunction(), evenFunction())}<figcaption>Left: the two areas cancel. Right: the two areas add, so one side can be worked out and doubled.</figcaption></figure>`,
};
