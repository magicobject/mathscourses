// Drawing helpers for the Further Pure book's figures. Built on the A-level book's plane() (which is not changed), so a
// Further figure looks like an A-level one. Design: docs/further-pure-engine-design.md ("Figures").
//
//   const a = argand({ re: [-3, 4], im: [-3, 3] });
//   a.point(3, -2, { label: 'z' });                       // the complex number 3 - 2i as a point
//   a.vector(1, 2, { label: 'w' });                       // the complex number 1 + 2i as an arrow from the origin
//   a.vector(1, 1, { from: [3, -2], label: 'u' });         // the same kind of arrow, from another point
//   return a.svg({ id: 'complex-arithmetic-sum', title: '...', desc: '...' });
//
//   const t = transform([[0, -1], [1, 0]]);                // a transformation drawn FROM its 2 by 2 matrix: the unit square (dashed),
//   t.shape([[1, 1], [3, 1], [2, 3]], { label: 'T' });     // its image (shaded) and the images of i and j (arrows); and a shape of your own
//   return t.svg({ id: 'matrices-rotation', title: '...', desc: '...' });
//
// An Argand diagram has the SAME scale on both axes. plane() scales x and y separately, so argand() works out the height
// from the width and the two ranges, and throws if the picture would come out with different scales: a circle must look
// like a circle and an angle like the angle. transform() has the same rule, so a rotation looks like a rotation. Every point and arrow is drawn FROM its complex number and carries it as
// data-z="re,im" (data-from="re,im" for an arrow that does not start at the origin), so a test can read the figure back.
// The figure has no clip paths, so there are no ids in it except the ones made from the `id` the caller gives.
import { plane, label } from '../alevel/figure-lib.mjs';

const fmt = (n) => (Math.round(n * 100) / 100).toString();

const MARGIN = Object.freeze({ left: 64, right: 48, top: 44, bottom: 52 });
const MAX_TICKS_PER_AXIS = 40;
// An Argand diagram's "Re" label sits just past the end of the real axis, in large type, so it needs more room on the right than
// transform()'s short "x" does; with the smaller margin it was clipped on a 375px screen.
const ARGAND_RIGHT_MARGIN = 72;

/** The imaginary-axis tick words: 1 is "i", -1 is "-i", 2 is "2i". */
const imaginaryTick = (value) => {
  if (value === 1) return 'i';
  if (value === -1) return '-i';
  return `${value}i`;
};

/**
 * A plane with the SAME scale on both axes: the height is worked out from the width and the two ranges, and the function throws if
 * one unit along x and one unit along y would come out a different number of pixels. Shared by argand() and transform().
 * `name` starts every error message. Returns the plane and the pixels per unit.
 */
function equalScalePlane(name, { x, y, step, width, xlabel, ylabel, xtickFormat = null, ytickFormat = null, rightMargin = MARGIN.right }) {
  const [xMin, xMax] = x;
  const [yMin, yMax] = y;
  for (const [what, value] of Object.entries({ xMin, xMax, yMin, yMax, step, width })) {
    if (!Number.isFinite(value)) throw new Error(`${name}: ${what} must be a number`);
  }
  if (!(xMax > xMin) || !(yMax > yMin) || !(step > 0) || !(width > MARGIN.left + rightMargin)) throw new Error(`${name}: each range must run upwards, step must be above 0 and width must leave room for the axes`);
  if ((xMax - xMin) / step > MAX_TICKS_PER_AXIS || (yMax - yMin) / step > MAX_TICKS_PER_AXIS) throw new Error(`${name}: too many ticks: use a bigger step`);

  const unit = (width - MARGIN.left - rightMargin) / (xMax - xMin); // pixels per unit, on BOTH axes
  const height = Math.round((unit * (yMax - yMin) + MARGIN.top + MARGIN.bottom) * 100) / 100; // to 2 places, like every number in the figure
  const p = plane({
    xmin: xMin, xmax: xMax, ymin: yMin, ymax: yMax, xstep: step, ystep: step,
    width, height, ...MARGIN, right: rightMargin, xlabel, ylabel, xtickFormat, ytickFormat,
  });
  // The guard that makes "equal scale" a fact and not a hope: one unit along each axis must be the same number of pixels.
  const unitAlongX = p.X(1) - p.X(0);
  const unitAlongY = p.Y(0) - p.Y(1);
  if (Math.abs(unitAlongX - unitAlongY) > 0.01 * unit / 100) throw new Error(`${name}: unequal scale (${unitAlongX} against ${unitAlongY})`);
  return { p, unit };
}

/**
 * An arrow from (fromX, fromY) by (dx, dy), in graph units, drawn on plane `p`, inside a <g> with `groupAttributes` (class and data).
 * `side` is 1 or -1 for the side of the arrow its label sits on. Throws (starting with `name`) for an arrow of length 0.
 */
function arrowMarkup(name, p, { fromX, fromY, dx, dy, text, side, offset, groupAttributes, zeroLengthHint = '' }) {
  const startX = p.X(fromX);
  const startY = p.Y(fromY);
  const tipX = p.X(fromX + dx);
  const tipY = p.Y(fromY + dy);
  const length = Math.hypot(tipX - startX, tipY - startY);
  if (length < 1) throw new Error(`${name}: an arrow of length 0 cannot be drawn${zeroLengthHint}`);
  const unitX = (tipX - startX) / length;
  const unitY = (tipY - startY) / length;
  const head = Math.min(24, length / 2);
  const baseX = tipX - head * unitX;
  const baseY = tipY - head * unitY;
  const half = head * 0.4;
  let out = `<g ${groupAttributes}>`;
  out += `<line class="curve" x1="${fmt(startX)}" y1="${fmt(startY)}" x2="${fmt(baseX)}" y2="${fmt(baseY)}"/>`;
  out += `<polygon points="${fmt(tipX)},${fmt(tipY)} ${fmt(baseX - half * unitY)},${fmt(baseY + half * unitX)} ${fmt(baseX + half * unitY)},${fmt(baseY - half * unitX)}" style="fill:var(--strand,var(--navy))"/>`;
  if (text) {
    const normalX = -unitY * side;
    const normalY = unitX * side;
    const anchor = Math.abs(normalX) > 0.5 ? (normalX > 0 ? 'start' : 'end') : 'middle';
    out += `<text class="svg-t" x="${fmt((startX + tipX) / 2 + normalX * offset)}" y="${fmt((startY + tipY) / 2 + normalY * offset + 8)}" text-anchor="${anchor}">${label(text)}</text>`;
  }
  return `${out}</g>`;
}

/**
 * An Argand diagram with equal scale on both axes.
 * @param {{ re?: [number, number], im?: [number, number], step?: number, width?: number }} options
 *   `re` and `im` are the ranges shown on the real and imaginary axes (each must contain 0 or lie to one side of it, and be wider than 0),
 *   `step` the distance between ticks on both axes, `width` the picture's width in SVG units.
 */
export function argand({ re = [-4, 4], im = [-4, 4], step = 1, width = 600 } = {}) {
  const { p, unit } = equalScalePlane('argand', { x: re, y: im, step, width, xlabel: 'Re', ylabel: 'Im', ytickFormat: imaginaryTick, rightMargin: ARGAND_RIGHT_MARGIN });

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
      const origin = fromRe === 0 && fromIm === 0 ? '' : ` data-from="${fromRe},${fromIm}"`;
      p.raw(arrowMarkup('argand', p, {
        fromX: fromRe, fromY: fromIm, dx: reValue, dy: imValue, text, side, offset, zeroLengthHint: ': use point()',
        groupAttributes: `class="argand-vector" data-z="${reValue},${imValue}"${origin}`,
      }));
      return api;
    },
    /** The finished <svg>; `id` makes its title and description ids unique on the page. The title and description must not give away an answer. */
    svg({ id, title, desc }) {
      if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('argand: id must be lower-case letters, digits and hyphens');
      requireTitleAndDescription('argand', title, desc);
      return p.svg({ id, title, desc, cls: 'graph-svg argand' })
        .replace('<svg ', `<svg data-unit="${fmt(unit)}" `);
    },
  };
  return api;
}

const number = (value) => String(Math.round(value * 1000) / 1000);
const pointsText = (points) => points.map(([x, y]) => `${number(x)},${number(y)}`).join(' ');

/**
 * A transformation of the plane drawn from its 2 by 2 matrix [[a, b], [c, d]], which sends (x, y) to (ax + by, cx + dy).
 * It draws the unit square (dashed outline) and its image (shaded), and the images of i and j, which are the matrix's two columns (arrows),
 * with the SAME scale on both axes. Every object and image carries its points as data-points="x,y x,y ..." so a test can read the figure back.
 * @param {number[][]} matrix 2 by 2
 * @param {{ x?: [number, number], y?: [number, number], step?: number, width?: number, square?: boolean, basis?: boolean, basisLabels?: [string, string] }} options
 *   `x` and `y` are the ranges shown; `square: false` leaves the unit square out; `basis: false` leaves the two arrows out;
 *   `basisLabels` names the two arrows. A shape or image outside the ranges is an error: widen the ranges.
 */
export function transform(matrix, { x = [-4, 4], y = [-4, 4], step = 1, width = 600, square = true, basis = true, basisLabels = ['', ''] } = {}) {
  if (!Array.isArray(matrix) || matrix.length !== 2 || matrix.some((row) => !Array.isArray(row) || row.length !== 2)) throw new Error('transform: the matrix must be 2 by 2, like [[1, 0], [0, 1]]');
  if (!matrix.flat().every((entry) => Number.isFinite(entry))) throw new Error('transform: every entry of the matrix must be a number');
  const [[a, b], [c, d]] = matrix;
  const { p, unit } = equalScalePlane('transform', { x, y, step, width, xlabel: 'x', ylabel: 'y' });
  const image = ([px, py]) => [a * px + b * py, c * px + d * py];
  const checkInside = ([px, py]) => {
    if (px < x[0] || px > x[1] || py < y[0] || py > y[1]) throw new Error(`transform: the point (${number(px)}, ${number(py)}) is outside the picture: widen the ranges`);
  };
  const centre = (points) => [points.reduce((sum, [px]) => sum + px, 0) / points.length, points.reduce((sum, [, py]) => sum + py, 0) / points.length];
  const polygon = (points, cls) => `<polygon class="${cls}" points="${points.map(([px, py]) => `${fmt(p.X(px))},${fmt(p.Y(py))}`).join(' ')}"/>`;
  const caption = ([px, py], text) => `<text class="svg-t" x="${fmt(p.X(px))}" y="${fmt(p.Y(py) + 8)}" text-anchor="middle">${label(text)}</text>`;

  const api = {
    unit,
    X: p.X,
    Y: p.Y,
    /** A shape of your own (3 or more corners, in order, as [x, y]) and its image. `label` names the shape; its image is named `imageLabel` (default the same with a prime). */
    shape(points, { label: text = '', imageLabel = text ? `${text}\u2032` : '' } = {}) {
      if (!Array.isArray(points) || points.length < 3) throw new Error('transform.shape: a shape needs at least 3 points');
      if (!points.every((point) => Array.isArray(point) && point.length === 2 && point.every((value) => Number.isFinite(value)))) throw new Error('transform.shape: every point must be [x, y] with two numbers');
      const moved = points.map(image);
      [...points, ...moved].forEach(checkInside);
      let out = `<g class="transform-image" data-points="${pointsText(moved)}">${polygon(moved, 'shade')}${polygon(moved, 'curve')}`;
      if (imageLabel) out += caption(centre(moved), imageLabel);
      out += `</g><g class="transform-object" data-points="${pointsText(points)}">${polygon(points, 'curve-b')}`;
      if (text) out += caption(centre(points), text);
      p.raw(`${out}</g>`);
      return api;
    },
    /** The finished <svg>; `id` makes its title and description ids unique on the page. The title and description must not give away an answer. */
    svg({ id, title, desc }) {
      if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('transform: id must be lower-case letters, digits and hyphens');
      requireTitleAndDescription('transform', title, desc);
      return p.svg({ id, title, desc, cls: 'graph-svg transform' })
        .replace('<svg ', `<svg data-unit="${fmt(unit)}" data-matrix="${matrix.flat().map(number).join(',')}" `);
    },
  };
  if (square) api.shape([[0, 0], [1, 0], [1, 1], [0, 1]]);
  if (basis) {
    [[a, c], [b, d]].forEach(([dx, dy], index) => {
      checkInside([dx, dy]);
      if (Math.hypot(p.X(dx) - p.X(0), p.Y(dy) - p.Y(0)) < 1) return; // a column of zeros: nothing to draw
      p.raw(arrowMarkup('transform', p, {
        fromX: 0, fromY: 0, dx, dy, text: basisLabels[index], side: 1, offset: 22,
        groupAttributes: `class="transform-basis" data-column="${index + 1}" data-z="${number(dx)},${number(dy)}"`,
      }));
    });
  }
  return api;
}

/** A figure without a title and a description is invisible to a screen reader: refuse to draw it. */
function requireTitleAndDescription(name, title, desc) {
  if (typeof title !== 'string' || title.trim() === '' || typeof desc !== 'string' || desc.trim() === '') throw new Error(`${name}: a figure needs a title and a description`);
}

function checkNumbers(what, ...values) {
  if (!values.every((value) => Number.isFinite(value))) throw new Error(`argand.${what}: every coordinate must be a number`);
}
