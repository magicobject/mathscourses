// More pictures for vector glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/vectors.mjs. Vectors are arrows (draw.mjs) on a plane with the same scale on both axes; the
// cuboid uses a simple oblique projection with the hidden edges dashed.
import { frame, clearEqual as equal, opts, text, seg, garrow, poly, TINT } from './draw.mjs';

function parallelogramLaw() {
  const p = equal({ xmin: -1.5, xmax: 7.5, cy: 2, ticks: false, grid: false, axes: false });
  const a = [4, 1];
  const b = [1.5, 3];
  const sum = [a[0] + b[0], a[1] + b[1]];
  p.raw(poly([[0, 0], a, sum, b].map(([x, y]) => [p.X(x), p.Y(y)]), { cls: 'line', fill: TINT }).replace('class="line"', 'class="guide"'));
  garrow(p, 0, 0, a[0], a[1], { colour: 'strand', width: 5 });
  garrow(p, 0, 0, b[0], b[1], { colour: 'ink', width: 5 });
  garrow(p, 0, 0, sum[0], sum[1], { colour: 'red', width: 5 });
  p.text(a[0] / 2, a[1] / 2, 'a', { cls: 'big alt', dy: 34 }).text(b[0] / 2, b[1] / 2, 'b', { cls: 'big', dx: -22, dy: 6 });
  p.text(sum[0] / 2, sum[1] / 2, 'a + b', { cls: 'big tangent-t', dx: 18, dy: -30, anchor: 'start' });
  p.text(a[0] + b[0] / 2, a[1] + b[1] / 2, 'b', { cls: 'small', dx: 18, dy: 8 }).text(b[0] + a[0] / 2, b[1] + a[1] / 2, 'a', { cls: 'small', dy: -12 });
  return p.svg(opts('parallelogram-law', 'The parallelogram law', 'Two vectors a and b drawn from the same point, with the parallelogram they make completed by dashed sides, which are copies of a and b. The diagonal from the starting point to the opposite corner, drawn in red, is the sum a plus b.'));
}

function spaceDiagonal() {
  const x0 = 130;
  const y0 = 300;
  const w = 4 * 28;
  const h = 12 * 15;
  const d = [3 * 16, -3 * 12];
  const f = (x, y) => [x, y];
  const FBL = f(x0, y0);
  const FBR = f(x0 + w, y0);
  const FTL = f(x0, y0 - h);
  const FTR = f(x0 + w, y0 - h);
  const add = ([x, y]) => [x + d[0], y + d[1]];
  const BBL = add(FBL);
  const BBR = add(FBR);
  const BTL = add(FTL);
  const BTR = add(FTR);
  const edge = (a, b, cls = 'line') => seg(a[0], a[1], b[0], b[1], cls);
  const body = edge(FBL, FBR) + edge(FBR, FTR) + edge(FTR, FTL) + edge(FTL, FBL)
    + edge(FTL, BTL) + edge(FTR, BTR) + edge(BTL, BTR) + edge(FBR, BBR) + edge(BBR, BTR)
    + edge(FBL, BBL, 'guide') + edge(BBL, BBR, 'guide') + edge(BBL, BTL, 'guide')
    + seg(FBL[0], FBL[1], BTR[0], BTR[1], 'curve').replace('class="curve"', 'class="curve" style="stroke:var(--c-oops);stroke-width:6"')
    + text((FBL[0] + FBR[0]) / 2, y0 + 34, '4') + text(FBR[0] + 34, (FBR[1] + BBR[1]) / 2 + 30, '3', {}) + text(FBR[0] + d[0] + 28, (FBR[1] + BTR[1]) / 2 + 40, '12')
    + text(FBL[0] - 22, FBL[1] + 6, 'O', { cls: 'alt' }) + text(BTR[0] + 18, BTR[1] - 8, 'F', { cls: 'alt', anchor: 'start' })
    + text(14, 110, 'space', { cls: 'tangent-t', anchor: 'start' }) + text(14, 142, 'diagonal', { cls: 'tangent-t', anchor: 'start' })
    + text(330, 120, '\u221a(4^2 + 3^2 + 12^2)', { cls: 'small', anchor: 'start' }) + text(330, 150, '= \u221a169 = 13', { cls: 'small', anchor: 'start' });
  return frame('space-diagonal', 'The space diagonal of a cuboid', 'A cuboid 4 by 3 by 12, drawn in perspective with its hidden edges dashed. A thick red line runs from the bottom front left corner O right through the inside of the box to the opposite top back right corner F. This is the space diagonal. Its length is the square root of 4 squared plus 3 squared plus 12 squared, which is 13.', body);
}

function directionAngle() {
  const p = equal({ xmin: -1.5, xmax: 7.5, cy: 2, xstep: 1, ystep: 1, ticks: false, grid: false });
  const v = [4, 3];
  const alpha = Math.atan2(v[1], v[0]);
  garrow(p, 0, 0, v[0], v[1], { colour: 'strand', width: 5 });
  p.parametric((t) => 1.7 * Math.cos(t), (t) => 1.7 * Math.sin(t), 0, alpha, { cls: 'line' });
  p.text(2.0, 0.55, '\u03b1', { cls: 'big alt', dx: 10, dy: 4 });
  p.text(v[0] / 2, v[1] / 2, 'a', { cls: 'big alt', dx: -18, dy: -4 });
  p.line(v[0], 0, v[0], v[1], { cls: 'guide' });
  p.text(5.6, 3.9, 'the angle with the', { cls: 'small', anchor: 'start', dx: -64 }).text(5.6, 3.3, 'positive x-axis', { cls: 'small', anchor: 'start', dx: -52 });
  return p.svg(opts('direction-angle', 'A direction angle', 'A vector a drawn from the origin, pointing up and to the right. A small arc between the vector and the positive x-axis is labelled alpha. This angle, from the axis to the vector, is the direction angle of the vector with that axis. In three dimensions there is one such angle for each axis.'));
}

export const FIGS = {
  'parallelogram-law': parallelogramLaw(),
  'space-diagonal': spaceDiagonal(),
  'direction-angle': directionAngle(),
};
