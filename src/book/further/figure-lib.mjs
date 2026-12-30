// Drawing helpers for the Further Pure course's figures. Built on the A-level course's plane() (which is not changed), so a
// Further figure looks like an A-level one. Design: docs/further-pure-engine-design.md ("Figures").
//
//   const a = argand({ re: [-3, 4], im: [-3, 3] });
//   a.point(3, -2, { label: 'z' });                       // the complex number 3 - 2i as a point
//   a.vector(1, 2, { label: 'w' });                       // the complex number 1 + 2i as an arrow from the origin
//   a.vector(1, 1, { from: [3, -2], label: 'u' });         // the same kind of arrow, from another point
//   a.segment([1, 2], [1, -2]);                           // a dashed join between two numbers (class 'curve-b'; { cls } for another)
//   a.arc(1.5, 0, Math.PI / 6);                           // part of the circle of that radius about 0 (or { centre }), from one angle to the other
//   a.text(2, 1, 'z', { anchor: 'start', dx: 8 });        // words at a complex number
//   return a.svg({ id: 'complex-arithmetic-sum', title: '...', desc: '...' });
//   (argand({ hideTicks: { re: [1] } }) leaves out the number beside a tick that a line has to run through.)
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
//
// Loci (E4): boundaries of regions such as |z - 1| < 2, arg(z - 1) = pi/4, Re z >= 3 or |z - 1| = |z - i|. Each one is clipped to the axis ranges
// by arithmetic (no clip paths), drawn solid when the boundary is included and DASHED when the inequality is strict, and a dashed boundary must
// have a text label (dashing is never the only cue). The labels are listed in a legend under the plot, each beside a sample of its line, so they
// never sit on the curves. `shade` tints the side the inequality describes; the label (and the figure's desc) must say which side that is in words. Each carries data-kind, data-strict and its numbers, so a test can read the figure back.
//   a.circle([1, 0], 2, { strict: true, shade: 'inside', label: '|z - 1| < 2' });   // shade: 'inside' | 'outside'
//   a.ray([1, 0], Math.PI / 4, { label: 'arg(z - 1) = pi/4' });                      // a half-line; { unit: 'degrees' } for degrees; an open dot at its start
//   a.line({ re: 3 }, { shade: 'right', label: 'Re z >= 3' });                       // { im: c }: shade 'above' | 'below'; { re: c }: 'left' | 'right'
//   a.line({ bisector: [[0, 0], [2, 2]] }, { shade: 'second', label: '|z| = |z - 2 - 2i|' });   // the perpendicular bisector; shade 'first' | 'second' (nearer that point)
//   a.line({ through: [0, 1], to: [3, 2] }, { shade: 'left', label: '...' });        // a line through two points; shade 'left' | 'right' of the direction of travel
//   a.wedge([1, 0], Math.PI / 6, Math.PI / 3, { strict: true, label: 'pi/6 < arg(z - 1) < pi/3' });   // two rays and the region between, turning anticlockwise
// A locus that lies wholly outside the axis ranges is an error: widen the ranges.
import { plane, label } from '../alevel/figure-lib.mjs';
import { clipParametric, circleArcsInRect, discPolygon, halfPlanePolygon, wedgePolygon, isInside, rectCorners, rectInsideCircle } from './loci-geometry.mjs';
import { scaleNumbersOnTop } from './scale-numbers.mjs';

const fmt = (n) => (Math.round(n * 100) / 100).toString();

const MARGIN = Object.freeze({ left: 64, right: 48, top: 44, bottom: 52 });
const MAX_TICKS_PER_AXIS = 40;
// An Argand diagram's "Re" label sits just past the end of the real axis, in large type, so it needs more room on the right than
// transform()'s short "x" does; with the smaller margin it was clipped on a 375px screen.
const ARGAND_RIGHT_MARGIN = 72;
// Locus labels (E4) are a legend under the plot: one row for each boundary, with a sample of its line (dashed or solid, shaded or not) and its words, in the
// figure's 24-unit bold type (see estimateTextWidth). A legend never sits on the curves, so nothing overlaps at any width.
const LEGEND_ROW_HEIGHT = 36;
const LEGEND_SWATCH_WIDTH = 48;
const LEGEND_GAP = 14;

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
function arrowMarkup(name, p, { fromX, fromY, dx, dy, text, side, offset, along = 0.5, groupAttributes, zeroLengthHint = '' }) {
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
    out += `<text class="svg-t" x="${fmt(startX + (tipX - startX) * along + normalX * offset)}" y="${fmt(startY + (tipY - startY) * along + normalY * offset + 8)}" text-anchor="${anchor}">${label(text)}</text>`;
  }
  return `${out}</g>`;
}

/**
 * An Argand diagram with equal scale on both axes.
 * @param {{ re?: [number, number], im?: [number, number], step?: number, width?: number }} options
 *   `re` and `im` are the ranges shown on the real and imaginary axes (each must contain 0 or lie to one side of it, and be wider than 0),
 *   `step` the distance between ticks on both axes, `width` the picture's width in SVG units.
 */
export function argand({ re = [-4, 4], im = [-4, 4], step = 1, width = 600, hideTicks = {} } = {}) {
  const { re: hiddenRe = [], im: hiddenIm = [] } = hideTicks;
  const tickWords = (hidden, words) => (value) => (hidden.includes(value) ? '' : words(value));
  const { p, unit } = equalScalePlane('argand', { x: re, y: im, step, width, xlabel: 'Re', ylabel: 'Im', xtickFormat: tickWords(hiddenRe, (value) => String(Math.round(value * 1000) / 1000)), ytickFormat: tickWords(hiddenIm, imaginaryTick), rightMargin: ARGAND_RIGHT_MARGIN });

  // ---- helpers for the loci methods (all work in graph units, and draw on plane `p`) ----
  const rect = { xMin: re[0], xMax: re[1], yMin: im[0], yMax: im[1] };
  const pixelPoints = (points) => points.map(([x, y]) => `${fmt(p.X(x))},${fmt(p.Y(y))}`).join(' ');
  /** The tint is see-through, so the grid and axes show through it. */
  const regionMarkup = (points) => (points.length === 0 ? '' : `<polygon class="shade locus-shade" fill-opacity="0.55" points="${pixelPoints(points)}"/>`);
  /** Everything in the picture except the disc: the picture's rectangle with the disc cut out (even-odd fill). */
  const outsideMarkup = (discPoints) => {
    const corner = rectCorners(rect);
    const ring = (points) => `M${pixelPoints(points).replaceAll(' ', ' L')} Z`;
    return `<path class="shade locus-shade" fill-opacity="0.55" fill-rule="evenodd" d="${ring(corner)}${discPoints.length ? ` ${ring(discPoints)}` : ''}"/>`;
  };
  /** The line along the path from (fromRe, fromIm) at `radians`, for the parameters in `along` (graph units). */
  const segmentMarkup = (fromRe, fromIm, radians, [t0, t1], cls) => {
    const at = (t) => [fromRe + t * Math.cos(radians), fromIm + t * Math.sin(radians)];
    const [startRe, startIm] = at(t0);
    const [endRe, endIm] = at(t1);
    return `<line class="${cls}" x1="${fmt(p.X(startRe))}" y1="${fmt(p.Y(startIm))}" x2="${fmt(p.X(endRe))}" y2="${fmt(p.Y(endIm))}"/>`;
  };
  /** The words that go with a boundary, shown in the legend under the figure (see legendMarkup). */
  const legend = [];
  const addToLegend = (text, { strict, shaded }) => {
    if (text.trim() === '') return;
    if (estimateTextWidth(text) > width - MARGIN.left - LEGEND_SWATCH_WIDTH - LEGEND_GAP - 8) throw new Error(`argand: the label "${text}" is too long for the picture: shorten it`);
    legend.push({ text, strict, shaded });
  };
  /** The legend rows, drawn below the plot starting at y = `top`. */
  const legendMarkup = (top) => legend.map(({ text, strict, shaded }, index) => {
    const middle = top + LEGEND_ROW_HEIGHT * index + LEGEND_ROW_HEIGHT / 2;
    const swatch = shaded ? `<rect class="shade locus-shade" fill-opacity="0.55" x="${MARGIN.left}" y="${fmt(middle - 13)}" width="${LEGEND_SWATCH_WIDTH}" height="26"/>` : '';
    return `<g class="argand-legend" data-strict="${strict}">${swatch}<line class="${boundaryClass(strict)}" x1="${MARGIN.left}" y1="${fmt(middle)}" x2="${MARGIN.left + LEGEND_SWATCH_WIDTH}" y2="${fmt(middle)}"/>`
      + `<text class="svg-t" x="${MARGIN.left + LEGEND_SWATCH_WIDTH + LEGEND_GAP}" y="${fmt(middle + 8)}" text-anchor="start">${label(text)}</text></g>`;
  }).join('');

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
    /** A straight join from one complex number to another ([re, im] each), dashed unless `cls` says otherwise. */
    segment(from, to, { cls = 'curve-b' } = {}) {
      checkPair('segment', 'from', from);
      checkPair('segment', 'to', to);
      p.raw(`<line class="${cls} argand-segment" data-from="${from.map(number)}" data-to="${to.map(number)}" x1="${fmt(p.X(from[0]))}" y1="${fmt(p.Y(from[1]))}" x2="${fmt(p.X(to[0]))}" y2="${fmt(p.Y(to[1]))}"/>`);
      return api;
    },
    /** Part of the circle of radius `radius` about `centre`, turning anticlockwise from `start` to `end` (radians, less than one turn): an angle mark, or part of a curve. */
    arc(radius, start, end, { centre = [0, 0], cls = 'curve' } = {}) {
      checkNumbers('arc', radius, start, end);
      checkPair('arc', 'centre', centre);
      if (!(radius > 0) || !(end > start) || end - start >= 2 * Math.PI) throw new Error('argand.arc: the radius must be above 0 and end above start by less than one turn');
      const at = (angle) => `${fmt(p.X(centre[0] + radius * Math.cos(angle)))} ${fmt(p.Y(centre[1] + radius * Math.sin(angle)))}`;
      const pixels = fmt(radius * unit);
      p.raw(`<path class="${cls} argand-arc" data-centre="${centre.map(number)}" data-r="${number(radius)}" data-start="${number(start)}" data-end="${number(end)}" d="M${at(start)} A${pixels} ${pixels} 0 ${end - start > Math.PI ? 1 : 0} 0 ${at(end)}"/>`);
      return api;
    },
    /** Words at the complex number re + im i, moved by `dx`, `dy` pixels. */
    text(reValue, imValue, words, { dx = 0, dy = 0, anchor = 'middle' } = {}) {
      checkNumbers('text', reValue, imValue);
      p.raw(`<text class="svg-t" x="${fmt(p.X(reValue) + dx)}" y="${fmt(p.Y(imValue) + dy)}" text-anchor="${anchor}">${label(words)}</text>`);
      return api;
    },
    /**
     * The circle |z - centre| = r. `strict` draws it dashed (the boundary is not included) and then needs a `label`; `shade` is 'inside' or 'outside'.
     */
    circle(centre, radius, options = {}) {
      checkOptions('circle', options);
      checkPair('circle', 'centre', centre);
      if (!Number.isFinite(radius) || !(radius > 0)) throw new Error('argand.circle: the radius must be a number above 0');
      const { strict = false, shade = null, label: text = '' } = options;
      checkLocusOptions('circle', { strict, shade, text, shaded: shade !== null }, ['inside', 'outside']);
      const [centreRe, centreIm] = centre;
      const arcs = circleArcsInRect(centreRe, centreIm, radius, rect);
      const hidden = !arcs.full && arcs.arcs.length === 0; // no part of the ring is inside the picture
      if (hidden && !rectInsideCircle(centreRe, centreIm, radius, rect)) throw new Error('argand.circle: the circle is outside the picture: widen the ranges');
      if (hidden && shade !== 'inside') {
        throw new Error(`argand.circle: the whole picture is inside the circle, so ${shade === 'outside' ? "nothing is left to shade outside it" : "nothing of the circle is drawn: use shade: 'inside' to tint the picture"}: widen the ranges`);
      }
      let out = `<g class="argand-locus" data-kind="circle" data-centre="${centreRe},${centreIm}" data-r="${radius}" data-strict="${strict}"${shadeAttribute(shade)}>`;
      if (shade === 'inside') out += regionMarkup(discPolygon(centreRe, centreIm, radius, rect));
      if (shade === 'outside') out += outsideMarkup(discPolygon(centreRe, centreIm, radius, rect));
      const radiusPixels = radius * unit;
      const ring = `<circle class="${boundaryClass(strict)}" cx="${fmt(p.X(centreRe))}" cy="${fmt(p.Y(centreIm))}" r="${fmt(radiusPixels)}"/>`;
      if (arcs.full) {
        out += ring;
      } else if (!hidden) {
        const pointAt = (angle) => `${fmt(p.X(centreRe + radius * Math.cos(angle)))} ${fmt(p.Y(centreIm + radius * Math.sin(angle)))}`;
        const pieces = arcs.arcs.map(([from, to]) => ({ start: pointAt(from), end: pointAt(to), large: to - from > Math.PI ? 1 : 0 }));
        // An arc whose drawn start and end are the same point is not drawn at all by SVG: a lone one is the whole ring, a tiny one is a gap in it.
        if (pieces.length === 1 && pieces[0].start === pieces[0].end) out += ring;
        else {
          const path = pieces.filter(({ start, end }) => start !== end).map(({ start, end, large }) => `M${start} A${fmt(radiusPixels)} ${fmt(radiusPixels)} 0 ${large} 0 ${end}`).join(' ');
          if (path) out += `<path class="${boundaryClass(strict)}" d="${path}"/>`;
        }
      }
      addToLegend(text, { strict, shaded: shade !== null });
      p.raw(`${out}</g>`);
      return api;
    },
    /**
     * The half-line from `from` ([re, im]) in the direction `angle` (radians, or degrees with `unit: 'degrees'`), such as arg(z - from) = angle.
     * It starts with an open dot (the point itself is not on the locus) unless `open: false`. `strict` draws it dashed and then needs a `label`.
     */
    ray(from, angle, options = {}) {
      checkOptions('ray', options);
      checkPair('ray', 'from', from);
      if (!Number.isFinite(angle)) throw new Error('argand.ray: angle must be a number');
      const { strict = false, label: text = '', unit: angleUnit = 'radians', open = true } = options;
      checkLocusOptions('ray', { strict, shade: null, text, shaded: false }, []);
      const radians = toRadians('ray', angle, angleUnit);
      const [fromRe, fromIm] = from;
      const along = clipParametric(fromRe, fromIm, Math.cos(radians), Math.sin(radians), 0, Infinity, rect);
      if (!along) throw new Error('argand.ray: the ray is outside the picture: widen the ranges');
      let out = `<g class="argand-locus" data-kind="ray" data-from="${fromRe},${fromIm}" data-angle="${number(radians)}" data-strict="${strict}">`;
      out += segmentMarkup(fromRe, fromIm, radians, along, boundaryClass(strict));
      if (open && isInside(from, rect)) out += `<circle class="pt-open" cx="${fmt(p.X(fromRe))}" cy="${fmt(p.Y(fromIm))}" r="7"/>`;
      addToLegend(text, { strict, shaded: false });
      p.raw(`${out}</g>`);
      return api;
    },
    /**
     * A whole line, given as ONE of { re: c } (Re z = c), { im: c } (Im z = c), { through: [re, im], to: [re, im] } or
     * { bisector: [[re, im], [re, im]] } (the perpendicular bisector of the two points, |z - first| = |z - second|).
     * `shade` names the side: 'left' or 'right' for Re = c and for through/to (as you travel from the first point towards the second), 'above' or 'below' for Im = c,
     * 'first' or 'second' for a bisector (the side nearer that point). `strict` draws it dashed and then needs a `label`.
     */
    line(spec, options = {}) {
      checkOptions('line', options);
      const { strict = false, shade = null, label: text = '' } = options;
      const { a, b, c, sides } = lineCoefficients(spec);
      checkLocusOptions('line', { strict, shade, text, shaded: shade !== null }, Object.keys(sides));
      const length = Math.hypot(a, b);
      const [pointRe, pointIm] = Math.abs(a) >= Math.abs(b) ? [c / a, 0] : [0, c / b]; // any point on the line
      const directionRe = -b / length;
      const directionIm = a / length;
      const along = clipParametric(pointRe, pointIm, directionRe, directionIm, -Infinity, Infinity, rect);
      if (!along) throw new Error('argand.line: the line is outside the picture: widen the ranges');
      let out = `<g class="argand-locus" data-kind="line" data-coefficients="${number(a / length)},${number(b / length)},${number(c / length)}" data-strict="${strict}"${shadeAttribute(shade)}>`;
      if (shade) out += regionMarkup(halfPlanePolygon(a, b, c, sides[shade], rect));
      out += segmentMarkup(pointRe, pointIm, Math.atan2(directionIm, directionRe), along, boundaryClass(strict));
      addToLegend(text, { strict, shaded: shade !== null });
      p.raw(`${out}</g>`);
      return api;
    },
    /**
     * Two rays from `from` and the region between them, turning anticlockwise from angle `start` to angle `end` (at most one turn): the locus
     * start < arg(z - from) < end. `strict` draws both rays dashed (and then needs a `label`); the region is always shaded.
     */
    wedge(from, start, end, options = {}) {
      checkOptions('wedge', options);
      checkPair('wedge', 'from', from);
      if (!Number.isFinite(start) || !Number.isFinite(end)) throw new Error('argand.wedge: start and end must be numbers');
      const { strict = false, label: text = '', unit: angleUnit = 'radians', open = true } = options;
      checkLocusOptions('wedge', { strict, shade: null, text, shaded: true }, []);
      const startRadians = toRadians('wedge', start, angleUnit);
      const endRadians = toRadians('wedge', end, angleUnit);
      if (!(endRadians > startRadians) || endRadians - startRadians >= 2 * Math.PI) throw new Error('argand.wedge: end must be above start, by less than one turn: if the region crosses the cut at angle 0, add 2*pi (or 360 degrees) to end');
      const [fromRe, fromIm] = from;
      const rays = [startRadians, endRadians].map((radians) => [radians, clipParametric(fromRe, fromIm, Math.cos(radians), Math.sin(radians), 0, Infinity, rect)]);
      const region = wedgePolygon(fromRe, fromIm, startRadians, endRadians, rect);
      if (region.length === 0) throw new Error('argand.wedge: the region is outside the picture: widen the ranges');
      let out = `<g class="argand-locus" data-kind="wedge" data-from="${fromRe},${fromIm}" data-start="${number(startRadians)}" data-end="${number(endRadians)}" data-strict="${strict}" data-shade="between">`;
      out += regionMarkup(region);
      for (const [radians, along] of rays) if (along) out += segmentMarkup(fromRe, fromIm, radians, along, boundaryClass(strict));
      if (open && isInside(from, rect)) out += `<circle class="pt-open" cx="${fmt(p.X(fromRe))}" cy="${fmt(p.Y(fromIm))}" r="7"/>`;
      addToLegend(text, { strict, shaded: true });
      p.raw(`${out}</g>`);
      return api;
    },
    /** The finished <svg>; `id` makes its title and description ids unique on the page. The title and description must not give away an answer. */
    svg({ id, title, desc }) {
      if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('argand: id must be lower-case letters, digits and hyphens');
      requireTitleAndDescription('argand', title, desc);
      const picture = p.svg({ id, title, desc, cls: 'graph-svg argand' });
      const height = Number(/viewBox="0 0 [\d.]+ ([\d.]+)"/.exec(picture)[1]);
      const legendHeight = LEGEND_ROW_HEIGHT * legend.length;
      return scaleNumbersOnTop(picture.replace(/<text [^>]*><\/text>/g, '')) // a hidden tick number
        .replace('<svg ', `<svg data-unit="${fmt(unit)}" `)
        .replace(/viewBox="0 0 ([\d.]+) [\d.]+"/, `viewBox="0 0 $1 ${fmt(height + legendHeight)}"`)
        .replace(/<\/svg>$/, `${legendMarkup(height)}</svg>`);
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
 * @param {{ x?: [number, number], y?: [number, number], step?: number, width?: number, square?: boolean, basis?: boolean, basisLabels?: [string, string], basisLabelAlong?: number | [number, number] }} options
 *   `x` and `y` are the ranges shown; `square: false` leaves the unit square out; `basis: false` leaves the two arrows out;
 *   `basisLabels` names the two arrows, each name `basisLabelAlong` of the way from the origin to the tip (0.5 is half way; two numbers give each its own). A shape or image outside the ranges is an error: widen the ranges.
 */
export function transform(matrix, { x = [-4, 4], y = [-4, 4], step = 1, width = 600, square = true, basis = true, basisLabels = ['', ''], basisLabelAlong = 0.5 } = {}) {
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
    /** A shape of your own (3 or more corners, in order, as [x, y]) and its image. `label` names the shape; its image is named `imageLabel` (default the same with a prime).
     * `labelAt` moves the middle of the name of the shape itself (default the mean of its corners), for a shape too thin there to hold it. */
    shape(points, { label: text = '', imageLabel = text ? `${text}\u2032` : '', labelAt = null } = {}) {
      if (!Array.isArray(points) || points.length < 3) throw new Error('transform.shape: a shape needs at least 3 points');
      if (!points.every((point) => Array.isArray(point) && point.length === 2 && point.every((value) => Number.isFinite(value)))) throw new Error('transform.shape: every point must be [x, y] with two numbers');
      const moved = points.map(image);
      [...points, ...moved].forEach(checkInside);
      let out = `<g class="transform-image" data-points="${pointsText(moved)}">${polygon(moved, 'shade')}${polygon(moved, 'curve')}`;
      if (imageLabel) out += caption(centre(moved), imageLabel);
      out += `</g><g class="transform-object" data-points="${pointsText(points)}">${polygon(points, 'curve-b')}`;
      if (text) out += caption(labelAt ?? centre(points), text);
      p.raw(`${out}</g>`);
      return api;
    },
    /** The mirror line y = slope x of a reflection, dashed and named, from one side of the picture to the other. `at` is the middle of its name.
     * `gap` is a stretch of x where the line is left out, so that it does not run through the O of the origin. */
    mirrorLine(slope, { label: text = 'mirror line', at, gap = null }) {
      if (!Number.isFinite(slope) || !Array.isArray(at)) throw new Error('transform.mirrorLine: give the gradient and the place of the name');
      p.raw(`<g data-mirror="${number(slope)}">`);
      for (const [from, to] of gap ? [[x[0], gap[0]], [gap[1], x[1]]] : [x]) p.line(from, slope * from, to, slope * to, { cls: 'guide' });
      p.raw(`</g>${caption(at, text)}`);
      return api;
    },
    /** The finished <svg>; `id` makes its title and description ids unique on the page. The title and description must not give away an answer. */
    svg({ id, title, desc }) {
      if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('transform: id must be lower-case letters, digits and hyphens');
      requireTitleAndDescription('transform', title, desc);
      return scaleNumbersOnTop(p.svg({ id, title, desc, cls: 'graph-svg transform' }))
        .replace('<svg ', `<svg data-unit="${fmt(unit)}" data-matrix="${matrix.flat().map(number).join(',')}" `);
    },
  };
  if (square) api.shape([[0, 0], [1, 0], [1, 1], [0, 1]]);
  if (basis) {
    [[a, c], [b, d]].forEach(([dx, dy], index) => {
      checkInside([dx, dy]);
      if (Math.hypot(p.X(dx) - p.X(0), p.Y(dy) - p.Y(0)) < 1) return; // a column of zeros: nothing to draw
      p.raw(arrowMarkup('transform', p, {
        fromX: 0, fromY: 0, dx, dy, text: basisLabels[index], side: 1, offset: 22, along: Array.isArray(basisLabelAlong) ? basisLabelAlong[index] : basisLabelAlong,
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

/** Dashed means "the boundary is not included", and colour or dashing alone must never carry that: a dashed boundary needs words. */
const boundaryClass = (strict) => (strict ? 'curve-b' : 'curve');
const shadeAttribute = (shade) => (shade ? ` data-shade="${shade}"` : '');

function checkLocusOptions(what, { strict, shade, text, shaded }, allowedShades) {
  if (typeof strict !== 'boolean') throw new Error(`argand.${what}: strict must be true or false`);
  if (typeof text !== 'string') throw new Error(`argand.${what}: label must be text`);
  if (strict && text.trim() === '') throw new Error(`argand.${what}: a dashed (strict) boundary needs a label: dashing must not be the only cue`);
  if (shaded && text.trim() === '') throw new Error(`argand.${what}: a shaded boundary needs a label that says what the shading means`);
  if (shade !== null && !allowedShades.includes(shade)) throw new Error(`argand.${what}: shade must be ${allowedShades.length ? allowedShades.map((side) => `'${side}'`).join(' or ') : 'left out'}, not ${JSON.stringify(shade)}`);
  if (text.trim() === '') return;
  // The words and the drawing must agree: dashed means "not included", which is < or > and never an "=".
  const saysIncluded = /<=|>=|=|\u2264|\u2265/.test(text);
  const saysStrict = /[<>]/.test(text) && !saysIncluded;
  if (strict && !saysStrict) throw new Error(`argand.${what}: the boundary is strict (dashed), so its label must have < or > and no "=" (not ${JSON.stringify(text)})`);
  if (!strict && !saysIncluded) throw new Error(`argand.${what}: the boundary is not strict (solid), so its label must have <=, >=, \u2264, \u2265 or "=" (not ${JSON.stringify(text)})`);
}

function checkOptions(what, options) {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) throw new Error(`argand.${what}: options must be an object, such as { strict: true, label: '...' }`);
}

/** A point of the Argand diagram is exactly two finite numbers, [re, im]. */
function checkPair(what, name, value) {
  if (!Array.isArray(value) || value.length !== 2 || !value.every(Number.isFinite)) throw new Error(`argand.${what}: ${name} must be [re, im], exactly two numbers`);
}

const NARROW_CHARACTERS = "il.,:;'|!() ";
const WIDEST_CAPITALS = 'WM@%';

/**
 * About how wide `text` is in the figure's 24-unit bold type, a little on the generous side: the widest capitals are a little over an em (W measures about 26 units), lower-case about
 * 0.55 em, a few letters and marks much narrower. A label whose estimate does not fit under the legend's room is refused, so it cannot run past the picture.
 */
function estimateTextWidth(text) {
  let total = 0;
  for (const character of text) {
    if (WIDEST_CAPITALS.includes(character)) total += 28;
    else if (character === 'm') total += 22;
    else if (character === 'w') total += 24;
    else if (NARROW_CHARACTERS.includes(character)) total += 8;
    else if (/[A-Z]/.test(character)) total += 17;
    else if (character.charCodeAt(0) > 126) total += 16;
    else total += 14;
  }
  return total * 1.05;
}

function toRadians(what, angle, angleUnit) {
  if (angleUnit === 'radians') return angle;
  if (angleUnit === 'degrees') return (angle * Math.PI) / 180;
  throw new Error(`argand.${what}: unit must be 'radians' or 'degrees'`);
}

/**
 * A line a*re + b*im = c from one of the four ways of naming it, and the sign (+1 means a*re + b*im > c) of each side's name.
 */
function lineCoefficients(spec) {
  const keys = spec && typeof spec === 'object' ? Object.keys(spec).filter((name) => name !== 'to') : [];
  if (keys.length !== 1 || ('to' in spec && keys[0] !== 'through')) throw new Error('argand.line: give exactly one of re, im, through (with to) or bisector');
  const [key] = keys;
  const pair = (value, what) => {
    if (!Array.isArray(value) || value.length !== 2 || !value.every(Number.isFinite)) throw new Error(`argand.line: ${what} must be [re, im] with two numbers`);
    return value;
  };
  if (key === 're') { checkNumbers('line', spec.re); return { a: 1, b: 0, c: spec.re, sides: { right: 1, left: -1 } }; }
  if (key === 'im') { checkNumbers('line', spec.im); return { a: 0, b: 1, c: spec.im, sides: { above: 1, below: -1 } }; }
  if (key === 'through') {
    const [fromRe, fromIm] = pair(spec.through, 'through');
    const [toRe, toIm] = pair(spec.to, 'to');
    if (fromRe === toRe && fromIm === toIm) throw new Error('argand.line: the two points must be different');
    const a = -(toIm - fromIm);
    const b = toRe - fromRe;
    return { a, b, c: a * fromRe + b * fromIm, sides: { left: 1, right: -1 } };
  }
  if (key === 'bisector') {
    if (!Array.isArray(spec.bisector) || spec.bisector.length !== 2) throw new Error('argand.line: bisector must be two points, [[re, im], [re, im]]');
    const [firstRe, firstIm] = pair(spec.bisector[0], 'the first point of bisector');
    const [secondRe, secondIm] = pair(spec.bisector[1], 'the second point of bisector');
    if (firstRe === secondRe && firstIm === secondIm) throw new Error('argand.line: the two points must be different');
    const a = secondRe - firstRe;
    const b = secondIm - firstIm;
    return { a, b, c: (secondRe ** 2 + secondIm ** 2 - firstRe ** 2 - firstIm ** 2) / 2, sides: { second: 1, first: -1 } };
  }
  throw new Error('argand.line: give exactly one of re, im, through (with to) or bisector');
}

function checkNumbers(what, ...values) {
  if (!values.every((value) => Number.isFinite(value))) throw new Error(`argand.${what}: every coordinate must be a number`);
}

/**
 * A right-angled triangle for a lesson picture, drawn to the shape given: the corner A at the bottom left, the right angle at B at the
 * bottom right and C above B. `across` and `up` are the lengths of AB and BC (any unit: only their ratio matters); `acrossPixels` is how
 * wide AB is drawn. `sides` names the three sides, `angles` the angle at A and, if wanted, the angle at C. `reach` is how far from its
 * corner the name of the angle at A sits (along the line that halves it), and how far below C the name of the angle at C sits (midway
 * between the two sides there).
 */
export function rightTriangle({ id, title, desc, across, up, acrossPixels = 400, width = 520, sides, angles, reach = {} }) {
  const upPixels = (acrossPixels * up) / across;
  const left = (width - acrossPixels) / 2 - 20;
  const height = upPixels + 112;
  const graph = plane({ xmin: 0, xmax: width, ymin: 0, ymax: height, width, height, left: 0, right: 0, top: 0, bottom: 0, grid: false, axes: false, ticks: false });
  const a = [left, 64];
  const b = [left + acrossPixels, 64];
  const c = [left + acrossPixels, 64 + upPixels];
  for (const [from, to] of [[a, b], [b, c], [c, a]]) graph.line(...from, ...to, { cls: 'line', clip: false });
  const corner = (value) => Math.round(value * 100) / 100;
  graph.raw(`<path class="right-angle" style="fill:none;stroke:var(--ink);stroke-width:2.5" d="M${corner(b[0] - 20)} ${corner(height - b[1])} L${corner(b[0] - 20)} ${corner(height - b[1] - 20)} L${corner(b[0])} ${corner(height - b[1] - 20)}"/>`);
  const angleA = Math.atan2(up, across);
  const arc = (centre, radius, from, to) => graph.parametric((t) => centre[0] + radius * Math.cos(t), (t) => centre[1] + radius * Math.sin(t), from, to, { cls: 'line', samples: 40 });
  // each angle's arc is drawn just inside its name, so that it is plain which angle the name belongs to
  arc(a, Math.max(56, (reach.a ?? 130) - 80), 0, angleA);
  const reachA = reach.a ?? 130;
  graph.text(a[0] + reachA * Math.cos(angleA / 2), a[1] + reachA * Math.sin(angleA / 2), angles.a, { dy: 8 });
  if (angles.c) {
    // at C the angle lies between CB (straight down) and CA
    const down = -Math.PI / 2;
    const toA = -Math.PI + angleA;
    arc(c, Math.max(42, (reach.c ?? 140) - 45), toA, down);
    const depth = reach.c ?? 140;
    graph.text(c[0] - (depth * across) / up / 2, c[1] - depth, angles.c, { dy: 8 });
  }
  graph.text((a[0] + b[0]) / 2, a[1], sides.across, { dy: 44 });
  graph.text(b[0], (b[1] + c[1]) / 2, sides.up, { anchor: 'start', dx: 14, dy: 8 });
  graph.text((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, sides.slope, { anchor: 'end', dx: -12, dy: -12 });
  return graph.svg({ id, title, desc });
}

