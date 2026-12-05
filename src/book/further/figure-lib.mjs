// Drawing helpers for the Further Pure book's figures. Built on the A-level book's plane() (which is not changed), so a
// Further figure looks like an A-level one. Design: docs/further-pure-engine-design.md ("Figures").
//
//   const a = argand({ re: [-3, 4], im: [-3, 3] });
//   a.point(3, -2, { label: 'z' });                       // the complex number 3 - 2i as a point
//   a.vector(1, 2, { label: 'w' });                       // the complex number 1 + 2i as an arrow from the origin
//   a.vector(1, 1, { from: [3, -2], label: 'u' });         // the same kind of arrow, from another point
//   return a.svg({ id: 'complex-arithmetic-sum', title: '...', desc: '...' });
//
// An Argand diagram has the SAME scale on both axes. plane() scales x and y separately, so argand() works out the height
// from the width and the two ranges, and throws if the picture would come out with different scales: a circle must look
// like a circle and an angle like the angle. Every point and arrow is drawn FROM its complex number and carries it as
// data-z="re,im" (data-from="re,im" for an arrow that does not start at the origin), so a test can read the figure back.
// The figure has no clip paths, so there are no ids in it except the ones made from the `id` the caller gives.
import { plane, label } from '../alevel/figure-lib.mjs';

const fmt = (n) => (Math.round(n * 100) / 100).toString();

const MARGIN = Object.freeze({ left: 64, right: 48, top: 44, bottom: 52 });
const MAX_TICKS_PER_AXIS = 40;

/** The imaginary-axis tick words: 1 is "i", -1 is "-i", 2 is "2i". */
const imaginaryTick = (value) => {
  if (value === 1) return 'i';
  if (value === -1) return '-i';
  return `${value}i`;
};

/**
 * An Argand diagram with equal scale on both axes.
 * @param {{ re?: [number, number], im?: [number, number], step?: number, width?: number }} options
 *   `re` and `im` are the ranges shown on the real and imaginary axes (each must contain 0 or lie to one side of it, and be wider than 0),
 *   `step` the distance between ticks on both axes, `width` the picture's width in SVG units.
 */
export function argand({ re = [-4, 4], im = [-4, 4], step = 1, width = 600 } = {}) {
  const [reMin, reMax] = re;
  const [imMin, imMax] = im;
  for (const [name, value] of Object.entries({ reMin, reMax, imMin, imMax, step, width })) {
    if (!Number.isFinite(value)) throw new Error(`argand: ${name} must be a number`);
  }
  if (!(reMax > reMin) || !(imMax > imMin) || !(step > 0) || !(width > MARGIN.left + MARGIN.right)) throw new Error('argand: each range must run upwards, step must be above 0 and width must leave room for the axes');
  if ((reMax - reMin) / step > MAX_TICKS_PER_AXIS || (imMax - imMin) / step > MAX_TICKS_PER_AXIS) throw new Error('argand: too many ticks: use a bigger step');

  const unit = (width - MARGIN.left - MARGIN.right) / (reMax - reMin); // pixels per unit, on BOTH axes
  const height = Math.round((unit * (imMax - imMin) + MARGIN.top + MARGIN.bottom) * 100) / 100; // to 2 places, like every number in the figure
  const p = plane({
    xmin: reMin, xmax: reMax, ymin: imMin, ymax: imMax, xstep: step, ystep: step,
    width, height, ...MARGIN, xlabel: 'Re', ylabel: 'Im', ytickFormat: imaginaryTick,
  });
  // The guard that makes "equal scale" a fact and not a hope: one unit along each axis must be the same number of pixels.
  const unitAlongRe = p.X(1) - p.X(0);
  const unitAlongIm = p.Y(0) - p.Y(1);
  if (Math.abs(unitAlongRe - unitAlongIm) > 0.01 * unit / 100) throw new Error(`argand: unequal scale (${unitAlongRe} against ${unitAlongIm})`);

  const api = {
    unit,
    X: p.X,
    Y: p.Y,
    /** The complex number re + im i as a dot, with an optional label (set `dx`, `dy` pixels away from the dot). */
    point(reValue, imValue, { label: text = '', dx = 12, dy = -12, anchor = 'start' } = {}) {
      checkNumbers('point', reValue, imValue);
      let out = `<g class="argand-point" data-z="${reValue},${imValue}"><circle class="pt" cx="${fmt(p.X(reValue))}" cy="${fmt(p.Y(imValue))}" r="7"/>`;
      if (text) out += `<text class="svg-t" x="${fmt(p.X(reValue) + dx)}" y="${fmt(p.Y(imValue) + dy)}" text-anchor="${anchor}">${label(text)}</text>`;
      p.raw(`${out}</g>`);
      return api;
    },
    /**
     * The complex number re + im i as an arrow from `from` (default the origin, given as [re, im]) to from + (re, im).
     * `side` is 1 or -1 for the side of the arrow the label sits on.
     */
    vector(reValue, imValue, { from = [0, 0], label: text = '', side = 1, offset = 22 } = {}) {
      checkNumbers('vector', reValue, imValue, ...from);
      const [fromRe, fromIm] = from;
      const startX = p.X(fromRe);
      const startY = p.Y(fromIm);
      const tipX = p.X(fromRe + reValue);
      const tipY = p.Y(fromIm + imValue);
      const length = Math.hypot(tipX - startX, tipY - startY);
      if (length < 1) throw new Error('argand: an arrow of length 0 cannot be drawn: use point()');
      const unitX = (tipX - startX) / length;
      const unitY = (tipY - startY) / length;
      const head = Math.min(24, length / 2);
      const baseX = tipX - head * unitX;
      const baseY = tipY - head * unitY;
      const half = head * 0.4;
      const origin = fromRe === 0 && fromIm === 0 ? '' : ` data-from="${fromRe},${fromIm}"`;
      let out = `<g class="argand-vector" data-z="${reValue},${imValue}"${origin}>`;
      out += `<line class="curve" x1="${fmt(startX)}" y1="${fmt(startY)}" x2="${fmt(baseX)}" y2="${fmt(baseY)}"/>`;
      out += `<polygon points="${fmt(tipX)},${fmt(tipY)} ${fmt(baseX - half * unitY)},${fmt(baseY + half * unitX)} ${fmt(baseX + half * unitY)},${fmt(baseY - half * unitX)}" style="fill:var(--strand,var(--navy))"/>`;
      if (text) {
        const normalX = -unitY * side;
        const normalY = unitX * side;
        const anchor = Math.abs(normalX) > 0.5 ? (normalX > 0 ? 'start' : 'end') : 'middle';
        out += `<text class="svg-t" x="${fmt((startX + tipX) / 2 + normalX * offset)}" y="${fmt((startY + tipY) / 2 + normalY * offset + 8)}" text-anchor="${anchor}">${label(text)}</text>`;
      }
      p.raw(`${out}</g>`);
      return api;
    },
    /** The finished <svg>; `id` makes its title and description ids unique on the page. The title and description must not give away an answer. */
    svg({ id, title, desc }) {
      if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('argand: id must be lower-case letters, digits and hyphens');
      return p.svg({ id, title, desc, cls: 'graph-svg argand' })
        .replace('<svg ', `<svg data-unit="${fmt(unit)}" `);
    },
  };
  return api;
}

function checkNumbers(what, ...values) {
  if (!values.every((value) => Number.isFinite(value))) throw new Error(`argand.${what}: every coordinate must be a number`);
}
