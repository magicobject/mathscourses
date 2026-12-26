// Figures for step-integration-tricks: signed areas either side of zero, and the reflection trick.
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

/** A lopsided curve on 0 to a, or its mirror image in x = a/2, with the area under it tinted. */
function mirrorPanel({ id, fn, a, cls, name, nameAt, title, desc }) {
  const p = graph({ height: 250, xmin: 0, xmax: a * 1.13, ymin: 0, ymax: 4.6, grid: false, ticks: false });
  p.shade(fn, () => 0, 0, a);
  p.line(a / 2, 0, a / 2, 4.2, { cls: 'guide-dot' });
  p.curve(fn, { from: 0, to: a, cls });
  p.line(a, 0, a, fn(a), { cls: 'guide' });
  p.text(0, 0, '0', { cls: 'small', dy: 28 }).text(a / 2, 0, 'a/2', { cls: 'small', dy: 28 }).text(a, 0, 'a', { cls: 'small', dy: 28 });
  p.text(nameAt, 3.4, name, { cls: 'small' });
  return p.svg({ id, title, desc });
}

function mirrorImages() {
  const a = 6;
  const fn = (x) => 0.4 + (x * x * (a - x)) / 10;
  const first = mirrorPanel({
    id: 'fig-integrals-mirror-first', fn, a, cls: 'curve', name: 'y = f(x)', nameAt: 1.3,
    title: 'A lopsided curve y = f(x) from 0 to a',
    desc: 'The curve is highest to the right of the dotted line at a/2. The area under it is tinted.',
  });
  const second = mirrorPanel({
    id: 'fig-integrals-mirror-second', fn: (x) => fn(a - x), a, cls: 'curve-b', name: 'y = f(a − x)', nameAt: 4.7,
    title: 'The mirror image y = f(a − x) from 0 to a',
    desc: 'The same shape turned over in the dotted line at a/2, so it is highest to the left of it. The area under it is tinted.',
  });
  return `<figure class="figure-lg">${first}${second}<figcaption>The second graph is the first one reflected in the line x = a/2, so the two tinted areas are equal.</figcaption></figure>`;
}

function stackToOne() {
  const a = 6;
  const first = (x) => (x * x) / (x * x + (a - x) ** 2);
  const reflected = (x) => first(a - x);
  const p = graph({ height: 320, xmin: 0, xmax: a * 1.1, ymin: 0, ymax: 1.3, grid: false, ticks: false });
  p.shade(first, () => 0, 0, a);
  p.line(0, 1, a, 1, { cls: 'line' }).line(a, 0, a, 1, { cls: 'line' });
  p.curve(first, { from: 0, to: a }).curve(reflected, { from: 0, to: a, cls: 'curve-b' });
  p.text(0, 0, '0', { cls: 'small', dy: 28 }).text(a, 0, String(a), { cls: 'small', dy: 28 }).text(0, 1, '1', { cls: 'small', dx: -20, dy: 8 });
  p.text(4.9, 0.55, 'first', { cls: 'small alt' }).text(1.15, 0.55, 'reflected', { cls: 'small' });
  return `<figure class="figure-lg">${p.svg({
    id: 'fig-integrals-stack',
    title: 'The two integrands from 0 to 6 inside a rectangle of height 1',
    desc: 'The solid curve, the first integrand, rises from 0 to 1. The dashed curve, the reflected integrand, falls from 1 to 0. The area under the solid curve is tinted.',
  })}<figcaption>The curves are mirror images, and at every x their heights add to 1. So the space above the solid curve matches the area under the dashed one, and the two equal areas fill the rectangle.</figcaption></figure>`;
}

export const FIGURES = {
  'step-integration-tricks-mirror': mirrorImages,
  'step-integration-tricks-stack': stackToOne,
  'step-integration-tricks-areas': () => `<figure class="figure-lg">${pair(oddFunction(), evenFunction())}<figcaption>Left: the two areas cancel. Right: the two areas add, so one side can be worked out and doubled.</figcaption></figure>`,
};
