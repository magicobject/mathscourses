// Figure for step-inequalities-amgm: a lowest point that the question does not allow.
import { graph } from '../../alevel/term-figures/draw.mjs';

const fn = (x) => x + 16 / x;

function restricted() {
  const p = graph({ xmin: 0, xmax: 13, ymin: 0, ymax: 20, grid: false, ticks: false, height: 420 });
  p.curve(fn, { from: 0.9, to: 8, cls: 'curve-b' });
  p.curve(fn, { from: 8, to: 13 });
  p.line(8, 0, 8, fn(8), { cls: 'guide' });
  p.point(4, fn(4), { open: true }).point(8, fn(8));
  p.text(4, fn(4), '(4, 8)', { dy: 34 });
  p.text(8, fn(8), '(8, 10)', { dy: -18, dx: -10 });
  p.text(4, 0, '4', { cls: 'small', dy: 28 }).text(8, 0, '8', { cls: 'small', dy: 28 });
  p.text(12, fn(12), 'allowed', { cls: 'alt', dy: -22, dx: -10 });
  return `<figure class="figure-lg">${p.svg({
    id: 'fig-amgm-restricted',
    title: 'The curve y = x + 16/x for positive x, with the part x at least 8 drawn thick',
    desc: 'The curve falls to a lowest point at (4, 8), marked with a hollow dot, then rises. Only the part to the right of the dashed upright at x = 8 is drawn solid and thick, starting at the point (8, 10).',
  })}<figcaption>The lowest point of the whole curve lies outside the part the question allows.</figcaption></figure>`;
}

export const FIGURES = { 'step-inequalities-amgm-restricted': restricted };
