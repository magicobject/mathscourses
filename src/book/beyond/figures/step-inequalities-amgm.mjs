// Figures for step-inequalities-amgm: the half-circle picture of the two means, and a lowest point that is not allowed.
import { dot, frame, graph, seg, text } from '../../alevel/term-figures/draw.mjs';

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

/** A half circle on a diameter of length a + b: the radius is the mean, the upright at the split is the square root of ab. */
function halfCircle() {
  const [a, b] = [2, 8];
  const unit = 40;
  const [left, base] = [60, 270];
  const radius = (a + b) / 2;
  const upright = Math.sqrt(a * b);
  const centreX = left + radius * unit;
  const splitX = left + a * unit;
  const [meanTop, rootTop] = [base - radius * unit, base - upright * unit];
  let body = `<path class="line" d="M${left} ${base} A${radius * unit} ${radius * unit} 0 0 1 ${left + (a + b) * unit} ${base} Z"/>`;
  body += seg(centreX, base, centreX, meanTop, 'curve-b') + seg(splitX, base, splitX, rootTop, 'curve');
  body += seg(splitX, base - 16, splitX + 16, base - 16) + seg(splitX + 16, base - 16, splitX + 16, base);
  body += dot(centreX, base, 6) + dot(splitX, rootTop, 6);
  body += seg(left, base - 9, left, base + 9, 'tick') + seg(splitX, base - 9, splitX, base + 9, 'tick') + seg(left + (a + b) * unit, base - 9, left + (a + b) * unit, base + 9, 'tick');
  body += text((left + splitX) / 2, base + 34, `a = ${a}`, { cls: 'small' }) + text((splitX + left + (a + b) * unit) / 2, base + 34, `b = ${b}`, { cls: 'small' });
  body += text(centreX, meanTop - 20, `(a + b)/2 = ${radius}`, { cls: 'small' });
  body += text(splitX - 4, rootTop - 14, `√(ab) = ${upright}`, { cls: 'small alt', anchor: 'end' });
  return `<figure class="figure-lg">${frame('fig-amgm-half-circle', 'A half circle on a diameter split into lengths 2 and 8',
    'A dashed radius stands on the centre of the diameter, labelled with the mean of a and b. A thick upright stands on the point where the two lengths meet and reaches the arc, labelled with the square root of ab. The upright is shorter than the radius.',
    body, { height: 320 })}<figcaption>The upright is the square root of the product and the radius is the mean. The upright is never longer than the radius, and is as long only when a = b.</figcaption></figure>`;
}

export const FIGURES = { 'step-inequalities-amgm-half-circle': halfCircle, 'step-inequalities-amgm-restricted': restricted };
