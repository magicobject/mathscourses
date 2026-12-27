// Figures for the Further Pure "Arc length and surface area of revolution" page
// (src/pages/courses/further-pure/arc-length-surface-area.html).
//
// All belong to lessons, so they may give numbers. test-unit/further-arc-length-surface-area.test.mjs recomputes the numbers
// they carry (the chord total, the arch length 8, the radius at x = 2) by numerical integration. The polar step of lesson 3
// (polarStepCurve, POLAR_STEP) is drawn with an exaggerated angle, and carries letters only.
//   1. y = x^3/6 + 1/(2x) from x = 1 to 2 with four chords: the chords add up to about 1.4125, the curve is 17/12 = 1.4167.
//   2. One arch of the cycloid x = t - sin t, y = 1 - cos t: its length is 8.
//   3. y = sqrt(x) from x = 0 to 4 and its mirror image, with the radius y marked at x = 2.
//   4. One piece of the lesson 1 curve drawn large, with its chord and the steps dx and dy (letters only).
//   5. The band that a piece of y = sqrt(x) sweeps out, on the solid and then cut and unrolled into a strip (letters only).
import { plane } from '../../alevel/figure-lib.mjs';
import { ticksWithout, withoutEmptyText, yNameBesideAxis } from '../graph-marks.mjs';
import { solidOfRevolution, TILT } from '../solid-lib.mjs';

/** The lesson 1 curve y = x^3/6 + 1/(2x), whose length from x = 1 to 2 is 17/12. */
export const chordCurve = (x) => (x ** 3) / 6 + 1 / (2 * x);
/** The x-values of the four chords drawn on it. */
export const CHORD_XS = [1, 1.25, 1.5, 1.75, 2];

/** One arch of the cycloid of a wheel of radius 1. */
export const cycloidX = (t) => t - Math.sin(t);
export const cycloidY = (t) => 1 - Math.cos(t);

/**
 * The tiny step of lesson 3, drawn large: the curve r = f(theta), the angle of the first ray and the (exaggerated) step in angle.
 * The arc of radius f(start) between the two rays is r d theta long, and the rest of the second ray up to the curve is dr.
 */
export const polarStepCurve = (theta) => 2 + 3 * theta;
export const POLAR_STEP = Object.freeze({ start: (20 * Math.PI) / 180, step: (35 * Math.PI) / 180 });

/** The piece of the lesson 1 curve that is drawn large: long enough for the gap between the curve and its chord to show. */
export const PIECE = Object.freeze({ from: 1.25, to: 2 });
/** The band of lesson 4 on y = sqrt(x), drawn wide enough for the slanted width ds and the step dx to look different. */
export const BAND = Object.freeze({ curveTo: 1, from: 0.15, to: 0.45 });
/** The slanted width of the band, its middle radius, and the length of the strip it unrolls into. */
export const bandWidth = () => Math.hypot(BAND.to - BAND.from, Math.sqrt(BAND.to) - Math.sqrt(BAND.from));
export const bandRadius = () => (Math.sqrt(BAND.from) + Math.sqrt(BAND.to)) / 2;
export const stripLength = () => 2 * Math.PI * bandRadius();

const fmt = (value) => (Math.round(value * 100) / 100).toString();
const EQUAL_MARGIN = Object.freeze({ left: 34, right: 34, top: 50, bottom: 34 });
/** A plane at the same number of pixels per unit across and up. */
function equalPlane([xmin, xmax], [ymin, ymax], options = {}) {
  const width = 540;
  const unit = (width - EQUAL_MARGIN.left - EQUAL_MARGIN.right) / (xmax - xmin);
  const height = Math.round((ymax - ymin) * unit + EQUAL_MARGIN.top + EQUAL_MARGIN.bottom);
  return plane({ xmin, xmax, ymin, ymax, width, height, ...EQUAL_MARGIN, grid: false, ticks: false, ...options });
}
/** A measuring line with an arrowhead at each end, moved `offset` pixels sideways (to the left of its direction) from the length it measures. */
function measure(graph, from, to, name, offset = 0) {
  const start = [graph.X(from[0]), graph.Y(from[1])];
  const end = [graph.X(to[0]), graph.Y(to[1])];
  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const [ux, uy] = [(end[0] - start[0]) / length, (end[1] - start[1]) / length];
  const [x1, y1, x2, y2] = [start[0] + offset * uy, start[1] - offset * ux, end[0] + offset * uy, end[1] - offset * ux];
  const head = (tipX, tipY, way) => `<polygon class="arrowhead" points="${fmt(tipX)},${fmt(tipY)} ${fmt(tipX - way * 12 * ux - 5.5 * uy)},${fmt(tipY - way * 12 * uy + 5.5 * ux)} ${fmt(tipX - way * 12 * ux + 5.5 * uy)},${fmt(tipY - way * 12 * uy - 5.5 * ux)}"/>`;
  graph.raw(`<g data-measure="${name}" data-from="${from.map((value) => +value.toFixed(6)).join(',')}" data-to="${to.map((value) => +value.toFixed(6)).join(',')}"><line class="line" style="stroke-width:2.5" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>${head(x2, y2, 1)}${head(x1, y1, -1)}</g>`);
}
/** The oval that the point (x, radius) sweeps out: half of it as a path piece. The near half bulges to the left, as in ../solid-lib.mjs. */
function halfOval(graph, x, radius, side) {
  const ry = graph.Y(0) - graph.Y(radius);
  return `A${fmt(TILT * ry)} ${fmt(ry)} 0 0 ${side === 'near' ? 0 : 1} ${fmt(graph.X(x))} ${fmt(graph.Y(-radius))}`;
}
/** The near half of the band between two circles, shaded, with its edges drawn. */
function nearBand(graph) {
  const [low, high] = [BAND.from, BAND.to].map((x) => ({ x, radius: Math.sqrt(x) }));
  const top = ({ x, radius }) => `${fmt(graph.X(x))} ${fmt(graph.Y(radius))}`;
  const back = graph.Y(0) - graph.Y(high.radius);
  // the outline of the band follows the curve, above the axis (side 1) and below it (side -1), 3 pixels inside it so the curve is not covered
  const edge = (side) => Array.from({ length: 13 }, (_, index) => low.x + ((high.x - low.x) * index) / 12).map((x) => `${fmt(graph.X(x))} ${fmt(graph.Y(side * Math.sqrt(x)) + (x > high.x - 1e-9 ? 0 : 3 * side))}`);
  graph.raw(`<g data-band="${BAND.from},${BAND.to}"><path class="shade strip" style="stroke:none" d="M${top(low)} ${halfOval(graph, low.x, low.radius, 'near')} L${edge(-1).join(' L')} A${fmt(TILT * back)} ${fmt(back)} 0 0 1 ${top(high)} L${edge(1).reverse().join(' L')} Z"/>`
    + [low, high].map((circle) => `<path class="line" d="M${top(circle)} ${halfOval(graph, circle.x, circle.radius, 'near')}"/>`).join('') + '</g>');
}

const POLAR_WIDTH = 600;
const POLAR_MARGIN = Object.freeze({ left: 30, right: 30, top: 30, bottom: 30 });

export const FIGURES = {
  // ---- lesson 3: a step along a polar curve ----
  'arc-length-surface-area-polar-step': () => {
    const [xmin, xmax, ymin, ymax] = [-0.4, 5.2, -0.4, 5];
    const unit = (POLAR_WIDTH - POLAR_MARGIN.left - POLAR_MARGIN.right) / (xmax - xmin);
    const height = Math.round((ymax - ymin) * unit + POLAR_MARGIN.top + POLAR_MARGIN.bottom);
    const graph = plane({ xmin, xmax, ymin, ymax, width: POLAR_WIDTH, height, ...POLAR_MARGIN, grid: false, ticks: false, axes: false });
    const { start, step } = POLAR_STEP;
    const end = start + step;
    const [r, rEnd] = [polarStepCurve(start), polarStepCurve(end)];
    const at = (radius, angle) => [radius * Math.cos(angle), radius * Math.sin(angle)];
    const arc = (radius, cls) => graph.parametric((t) => radius * Math.cos(t), (t) => radius * Math.sin(t), start, end, { cls });
    graph.line(0, 0, 4.9, 0, { cls: 'guide' });
    graph.line(0, 0, ...at(4.5, start), { cls: 'line' });
    // the second ray is left out along dr, so that the dotted step shows by itself
    graph.line(0, 0, ...at(r, end), { cls: 'line' });
    graph.line(...at(rEnd, end), ...at(rEnd + 0.55, end), { cls: 'line' });
    arc(1, 'line');
    arc(r, 'curve-b');
    graph.line(...at(r, end), ...at(rEnd, end), { cls: 'curve-c' });
    graph.parametric((t) => polarStepCurve(t) * Math.cos(t), (t) => polarStepCurve(t) * Math.sin(t), start, end, { cls: 'curve' });
    // the right angle where the arc meets the second ray: one side out along the ray, one back along the arc
    const corner = at(r, end);
    const outwards = at(0.3, end);
    const back = [0.3 * Math.sin(end), -0.3 * Math.cos(end)];
    const points = [[corner[0] + outwards[0], corner[1] + outwards[1]], [corner[0] + outwards[0] + back[0], corner[1] + outwards[1] + back[1]], [corner[0] + back[0], corner[1] + back[1]]];
    graph.raw(`<path class="guide" style="stroke-dasharray:none" d="${points.map(([x, y], index) => `${index ? 'L' : 'M'}${+graph.X(x).toFixed(2)} ${+graph.Y(y).toFixed(2)}`).join(' ')}"/>`);
    graph.raw(`<g data-polar-step="${[start, end, r, rEnd].map((value) => +value.toFixed(6)).join(',')}"></g>`);
    graph.point(...at(r, start));
    graph.point(...at(rEnd, end));
    graph.point(0, 0);
    const middle = start + step / 2;
    graph.text(...at(1.45, middle), 'd\u03b8', { dy: 8 });
    graph.text(...at(r - 0.6, middle), 'r d\u03b8', { dy: 8 });
    graph.text(...at((r + rEnd) / 2, end), 'dr', { anchor: 'end', dx: -16 });
    graph.text(...at(polarStepCurve(middle), middle), 'ds', { anchor: 'start', dx: 16, dy: 8 });
    graph.text(1.7, 0.2, 'r');
    graph.text(4.7, 1.15, 'angle \u03b8', { anchor: 'middle' });
    graph.text(...at(rEnd + 0.4, end), 'angle \u03b8 + d\u03b8', { anchor: 'end', dx: -18 });
    graph.text(-0.1, -0.35, 'pole', { anchor: 'start' });
    return graph.svg({
      id: 'arc-length-surface-area-polar-step',
      title: 'A small step along a polar curve: an arc of length r d theta, a step dr along the ray, and the piece of curve ds',
      desc: 'Two straight rays start at the pole, one at angle theta and one at angle theta plus d theta. A curve crosses from the first ray to the second, further from the pole on the second. A dashed circular arc of radius r goes from the curve on the first ray across to the second ray and is labelled r d theta. From there a dotted step along the second ray, labelled dr, reaches the curve. The piece of curve joining the two points is labelled ds. A small square marks the right angle between the arc and the ray. The angle between the rays is drawn much larger than it would be.',
    });
  },
  // ---- lesson 1: chords close in on the curve ----
  'arc-length-surface-area-chords': () => {
    const graph = plane({ xmin: 0, xmax: 2.4, ymin: 0, ymax: 2, xstep: 0.5, ystep: 0.5, xlabel: 'x', ylabel: 'y' });
    graph.curve(chordCurve, { from: 1, to: 2 });
    for (let i = 0; i + 1 < CHORD_XS.length; i += 1) {
      graph.line(CHORD_XS[i], chordCurve(CHORD_XS[i]), CHORD_XS[i + 1], chordCurve(CHORD_XS[i + 1]), { cls: 'curve-b' });
    }
    for (const x of CHORD_XS.slice(1, -1)) graph.point(x, chordCurve(x));
    graph.point(1, chordCurve(1), { label: '(1, 2/3)', dx: -12, dy: -12, anchor: 'end' });
    graph.point(2, chordCurve(2), { label: '(2, 19/12)', dx: -12, dy: -14, anchor: 'end' });
    graph.text(1.35, 0.5, 'chords: 1.4125', { anchor: 'start' });
    graph.text(1.35, 0.2, 'curve: 1.4167', { anchor: 'start' });
    return yNameBesideAxis(graph.svg({
      id: 'arc-length-surface-area-chords',
      title: 'The curve y equals x cubed over 6 plus 1 over 2x from x equals 1 to 2, with four straight chords joining points on it',
      desc: 'A graph with x from 0 to 2.4 and y from 0 to 2. A curve runs from the dot at 1, 2/3, where it is flat, rising more and more steeply to the dot at 2, 19/12. Five dots mark points on the curve, at x equal to 1, 1.25, 1.5, 1.75 and 2. Four short straight chords, drawn dashed, join the dots in turn and sit just above the curve. The chords add up to about 1.4125, and the exact length of the curve is 17/12, about 1.4167, so the chords are a little shorter than the curve.',
    }));
  },
  // ---- lesson 1: one piece of the curve and its chord, drawn large ----
  'arc-length-surface-area-piece': () => {
    const graph = equalPlane([0.96, 2.3], [0.5, 1.75], { axes: false });
    const { from, to } = PIECE;
    const [low, high] = [chordCurve(from), chordCurve(to)];
    graph.line(from, low, to, low, { cls: 'line' });
    graph.line(to, low, to, high, { cls: 'line' });
    const mark = 0.05;
    graph.raw(`<path class="guide" style="stroke-dasharray:none" d="M${fmt(graph.X(to - mark))} ${fmt(graph.Y(low))} L${fmt(graph.X(to - mark))} ${fmt(graph.Y(low + mark))} L${fmt(graph.X(to))} ${fmt(graph.Y(low + mark))}"/>`);
    graph.curve(chordCurve, { from: from - 0.24, to: to + 0.05 });
    graph.raw(`<g data-chord="${[from, low, to, high].map((value) => +value.toFixed(6)).join(',')}"></g>`);
    graph.line(from, low, to, high, { cls: 'curve-b' });
    graph.point(from, low);
    graph.point(to, high);
    graph.text((from + to) / 2, low, 'dx', { dy: 40 });
    graph.text(to, (low + high) / 2, 'dy', { anchor: 'start', dx: 16, dy: 8 });
    graph.text((from + to) / 2, (low + high) / 2, 'ds', { anchor: 'end', dx: -18, dy: -10 });
    graph.text(1.09, 0.775, 'curve');
    return graph.svg({
      id: 'arc-length-surface-area-piece',
      title: 'A small piece of a curve drawn large, with a right-angled triangle whose sides are dx and dy and whose hypotenuse is the chord ds',
      desc: 'A solid curve rises to the right through two dots. A dashed straight chord joins the dots and is labelled ds. From the lower dot a line goes straight across and is labelled dx. From its end a line goes straight up to the higher dot and is labelled dy. A small square marks the right angle between dx and dy, so the chord is the hypotenuse of a right-angled triangle. The curve bends slightly away from the chord, inside the triangle.',
    });
  },
  // ---- lesson 2: one arch of a cycloid ----
  'arc-length-surface-area-cycloid': () => {
    const graph = plane({ xmin: 0, xmax: 7, ymin: 0, ymax: 3, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y' });
    graph.parametric(cycloidX, cycloidY, 0, 2 * Math.PI);
    graph.text(Math.PI, 2.6, 'arch length = 8');
    return yNameBesideAxis(graph.svg({
      id: 'arc-length-surface-area-cycloid',
      title: 'One arch of the cycloid x equals t minus sin t, y equals 1 minus cos t, for t from 0 to 2 pi',
      desc: 'A graph with x from 0 to 7 and y from 0 to 3. A single arch starts at the origin, where it comes up steeply from the x-axis, rises to a smooth peak of height 2 above x equal to pi, and comes down steeply to touch the x-axis again at x equal to 2 pi, about 6.28. The length of the arch, measured along the curve, is 8.',
    }));
  },
  // ---- lesson 4: a curve spun about the x-axis ----
  'arc-length-surface-area-spin': () => {
    const graph = plane({ xmin: -0.5, xmax: 5, ymin: -3, ymax: 3, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', ytickFormat: ticksWithout(-1) });
    graph.curve(Math.sqrt, { from: 0, to: 4 });
    graph.curve((x) => -Math.sqrt(x), { cls: 'curve-b', from: 0, to: 4 });
    graph.line(2, 0, 2, Math.sqrt(2), { cls: 'guide' });
    graph.point(2, Math.sqrt(2));
    graph.text(2.1, 0.6, 'radius y', { anchor: 'start' });
    graph.text(3.6, 2.45, 'y = sqrt(x)');
    graph.text(3.5, -2.75, 'mirror image');
    const picture = graph.svg({
      id: 'arc-length-surface-area-spin',
      title: 'The curve y equals the square root of x from x equals 0 to 4, with its mirror image below the x-axis, and the height y marked at x equals 2',
      desc: 'A graph with x from minus a half to 5 and y from minus 3 to 3. A solid curve starts at the origin and rises to the point 4, 2, getting flatter as it goes. Its mirror image in the x-axis is drawn dashed, falling to the point 4, minus 2. At x equal to 2 a vertical dashed line runs from the x-axis up to a dot on the solid curve, at height the square root of 2, about 1.41. This height is the radius of the circle that the dot sweeps out when the curve is spun about the x-axis.',
    });
    return yNameBesideAxis(withoutEmptyText(picture));
  },
  // ---- lesson 4: the band on the solid, then unrolled ----
  'arc-length-surface-area-band': () => {
    const { from, to, curveTo } = BAND;
    const graph = equalPlane([-0.13, 1.38], [-1.05, 1.08]);
    solidOfRevolution(graph, { radius: Math.sqrt, axis: 'x', from: 0, to: curveTo });
    const [low, high] = [Math.sqrt(from), Math.sqrt(to)];
    graph.raw(`<path class="guide" d="M${fmt(graph.X(to))} ${fmt(graph.Y(high))} ${halfOval(graph, to, high, 'far')}"/>`);
    nearBand(graph);
    graph.line(to, 0, to, high, { cls: 'line' });
    graph.raw(`<circle class="pt" cx="${fmt(graph.X(to))}" cy="${fmt(graph.Y(0))}" r="5"/>`);
    graph.text(to, high / 3, 'y', { dx: 20, dy: 8 });
    measure(graph, [from, low], [to, high], 'ds', 20);
    graph.text((from + to) / 2, (low + high) / 2, 'ds', { anchor: 'end', dx: -34, dy: -26 });
    // the triangle: dx straight across from the left-hand end of ds to the line y, so that ds is its hypotenuse
    graph.raw(`<line class="curve-b" data-across="${from},${to},${+low.toFixed(6)}" x1="${fmt(graph.X(from))}" y1="${fmt(graph.Y(low))}" x2="${fmt(graph.X(to))}" y2="${fmt(graph.Y(low))}"/>`);
    const mark = 0.03;
    graph.raw(`<path class="guide" style="stroke-dasharray:none" d="M${fmt(graph.X(to - mark))} ${fmt(graph.Y(low))} L${fmt(graph.X(to - mark))} ${fmt(graph.Y(low + mark))} L${fmt(graph.X(to))} ${fmt(graph.Y(low + mark))}"/>`);
    graph.text(0.212, low, 'dx', { dy: 36 });
    graph.text(0.62, 0.95, 'y = \u221ax', { anchor: 'end' });
    return graph.svg({
      id: 'arc-length-surface-area-band',
      title: 'The solid from the curve y equals the square root of x, with one band of its surface picked out',
      desc: 'The curve y = root x above the x-axis is solid and its mirror image below the axis is dashed. Together they are the outline of a solid lying on its side, pointed at the origin and open to the right. A slanted band round the solid is shaded. Its distance from the axis is labelled y. Its width, measured along the slanting curve, is labelled ds. A dashed line goes straight across from the lower end of ds to the line y, meets it at a right angle, and is labelled dx. So ds is the hypotenuse of a right-angled triangle with dx as one of its shorter sides, and ds is longer than dx.',
    });
  },
  'arc-length-surface-area-strip': () => {
    // the band by itself, at the same scale as the strip under it, so the two have the same width
    const [length, width] = [stripLength(), bandWidth()];
    const half = length / 2;
    const graph = equalPlane([-half - 0.03, half + 0.45], [-0.88, 1.55], { axes: false });
    const centreY = graph.Y(0.86);
    const edges = [BAND.from, BAND.to].map((x) => {
      const ry = graph.Y(0) - graph.Y(Math.sqrt(x));
      const cx = graph.X(x - (BAND.from + BAND.to) / 2);
      return { cx, rx: TILT * ry, ry, first: `${fmt(cx)} ${fmt(centreY - ry)}`, last: `${fmt(cx)} ${fmt(centreY + ry)}` };
    });
    const [low, high] = edges;
    const near = ({ rx, ry, last }) => `A${fmt(rx)} ${fmt(ry)} 0 0 0 ${last}`;
    graph.raw(`<g data-loose-band="${BAND.from},${BAND.to}"><ellipse class="shade" fill-opacity="0.6" cx="${fmt(high.cx)}" cy="${fmt(centreY)}" rx="${fmt(high.rx)}" ry="${fmt(high.ry)}"/>`
      + `<path class="line" d="M${high.first} A${fmt(high.rx)} ${fmt(high.ry)} 0 0 1 ${high.last}"/>`
      + `<path class="shade strip" d="M${low.first} ${near(low)} L${high.last} A${fmt(high.rx)} ${fmt(high.ry)} 0 0 1 ${high.first} Z"/>`
      + edges.map((edge) => `<path class="line" d="M${edge.first} ${near(edge)}"/>`).join('')
      + `<path class="line" d="M${low.first} L${high.first} M${low.last} L${high.last}"/>`
      + `<line class="tangent" x1="${fmt(low.cx - low.rx)}" y1="${fmt(centreY)}" x2="${fmt(high.cx - high.rx)}" y2="${fmt(centreY)}"/></g>`);
    graph.note(low.cx - low.rx - 16, centreY + 8, 'cut here', { anchor: 'end' });
    const floor = -0.45;
    const corners = [[-half, floor], [half, floor], [half, floor + width], [-half, floor + width]];
    graph.raw(`<polygon class="shade strip" data-strip="${[length, width].map((value) => +value.toFixed(6)).join(',')}" points="${corners.map(([x, y]) => `${fmt(graph.X(x))},${fmt(graph.Y(y))}`).join(' ')}"/>`);
    for (const y of [floor, floor + width]) graph.line(-half, y, half, y, { cls: 'line' });
    for (const x of [-half, half]) graph.line(x, floor, x, floor + width, { cls: 'tangent' });
    measure(graph, [-half, floor], [half, floor], 'length', -20);
    graph.text(0, floor, '2\u03c0y', { dy: 54 });
    measure(graph, [half, floor], [half, floor + width], 'width', -16);
    graph.text(half, floor + width / 2, 'ds', { anchor: 'start', dx: 30, dy: 8 });
    return graph.svg({
      id: 'arc-length-surface-area-strip',
      title: 'The band by itself, and the long thin strip it becomes when it is cut and laid flat',
      desc: 'Above, a slanted band shaped like a ring, with a short line across it labelled cut here. Below it, a long thin strip, nearly a rectangle. The long side of the strip is labelled 2 pi y and the short side is labelled ds. The two short ends of the strip are drawn in red, like the cut. They are the two sides of the cut.',
    });
  },
};
