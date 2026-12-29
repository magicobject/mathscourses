// Figures for the Mixed problems: parametric calculus page (src/pages/courses/a-level/mixed-parametric-calculus.html).
//
// The one picture is a question figure: the curve x = 3t, y = 2/t (t > 0), the tangent at a point P and the triangle the
// tangent makes with the axes. It is drawn from the curve's own equations, and the tangent from its gradient at P. It carries no
// coordinate, length or area: those are what the question asks for.
import { clearPlane as plane } from '../figure-lib.mjs';

/** The curve, and the value of t at the marked point P. The test reads these. */
export const CURVE = { fx: (t) => 3 * t, fy: (t) => 2 / t, t0: 0.33, t1: 2.8 };
export const AT = 1;

const HALO = '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t';

export const FIGURES = {
  'mixed-parametric-calculus-q-triangle': () => {
    // 520 wide, so the labels stay large on a phone
    const p = plane({ grid: false, ticks: false, tickLabels: false, width: 520, height: 440, top: 56, xmin: -0.8, xmax: 9, ymin: -0.8, ymax: 6.4 });
    const [px, py] = [CURVE.fx(AT), CURVE.fy(AT)];
    // dy/dx = (dy/dt) / (dx/dt) = (-2/t^2) / 3
    const gradient = -2 / (3 * AT * AT);
    const tangentY = (x) => py + gradient * (x - px);
    const xAxisMeet = px - py / gradient;
    p.raw(`<polygon class="shade" points="${[[0, 0], [xAxisMeet, 0], [0, tangentY(0)]].map(([x, y]) => `${p.X(x)},${p.Y(y)}`).join(' ')}"/>`);
    // the shading would fade the two sides of the triangle that lie on the axes, so they are drawn again
    for (const [x, y] of [[xAxisMeet, 0], [0, tangentY(0)]]) p.raw(`<line class="axis" x1="${p.X(0)}" y1="${p.Y(0)}" x2="${p.X(x)}" y2="${p.Y(y)}"/>`);
    p.parametric(CURVE.fx, CURVE.fy, CURVE.t0, CURVE.t1, { cls: 'curve', samples: 400 });
    // the tangent runs a little past each axis
    p.line(-0.5, tangentY(-0.5), xAxisMeet + 0.5, tangentY(xAxisMeet + 0.5), { cls: 'tangent', clip: false });
    p.point(px, py, { label: 'P', dx: -12, dy: 28, anchor: 'end' });
    p.text(3.4, 4.6, 'x = 3t, y = 2/t', { cls: 'alt', anchor: 'start' });
    p.text(0, 0, 'O', { cls: 'alt', anchor: 'end', dx: -10, dy: 30 });
    return p.svg({
      id: 'mixed-parametric-calculus-q-triangle',
      title: 'A curve with the tangent at a point P, and the triangle that the tangent makes with the two axes',
      desc: 'A curve, x = 3t, y = 2/t for positive t, falls from the top left towards the x-axis. A point P is marked on it. A straight tangent touches the curve at P and is drawn on to meet both axes. The triangle between the tangent, the x-axis and the y-axis is shaded. No lengths are marked.',
    }).replaceAll('<text class="svg-t', HALO);
  },
};
