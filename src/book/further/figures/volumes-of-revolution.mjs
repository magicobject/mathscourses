// Figures for the Further Pure "Volumes of revolution" page (src/pages/courses/further-pure/volumes-of-revolution.html).
//
// Lesson 1 has the region under y = sqrt(x), the solid it sweeps out and one disc of that solid; lesson 2 has the bowl from y = x^2,
// with a disc lying flat. The solids are drawn by ../solid-lib.mjs from the same functions as the regions.
//
// Lesson 3, "a region between two curves", has two pictures drawn from the same two functions, y = x and y = x^2:
// the region with one thin strip, and the washer that strip sweeps out, seen face on. The washer's radii are the two heights
// of the strip, so the ring has the proportions of the region. Lesson 5 has the triangle that spins into a cone and the half-circle
// that spins into a sphere, with letters only. test-unit/further-volumes-of-revolution.test.mjs recomputes them.
import { plane } from '../../alevel/figure-lib.mjs';
import { solidOfRevolution, discSlice } from '../solid-lib.mjs';

/** Lesson 1: the region under y = sqrt(x) from 0 to 4, spun about the x-axis, and one thin slice of it. */
export const ROOT_SOLID = Object.freeze({ radius: Math.sqrt, from: 0, to: 4, slice: Object.freeze([2.1, 2.3]) });
/** Lesson 2: the bowl. The curve y = x^2 (x >= 0) between y = 1 and y = 9, spun about the y-axis: the radius at height y is sqrt(y). */
export const BOWL = Object.freeze({ radius: Math.sqrt, from: 1, to: 9, slice: Object.freeze([4.7, 5.3]) });
/** Lesson 5: the line y = (r/h)x from 0 to h and the half-circle y = root(r^2 - x^2) from -r to r. The lengths only set the shape; the pictures carry letters. */
export const CONE = Object.freeze({ r: 1.5, h: 2.8 });
export const coneLine = (x) => (CONE.r / CONE.h) * x;
export const SPHERE = Object.freeze({ r: 1.5, radiusAngle: 40 });
export const halfCircle = (x) => Math.sqrt(Math.max(0, SPHERE.r ** 2 - x * x));
const middleOf = ([low, high]) => (low + high) / 2;

export const upperCurve = (x) => x;
export const lowerCurve = (x) => x * x;
/** Where the two curves meet, and the thin strip drawn between them. */
export const MEETING_XS = Object.freeze([0, 1]);
export const STRIP = Object.freeze({ x: 0.7, width: 0.06 });

const WIDTH = 600;
const MARGIN = Object.freeze({ left: 40, right: 40, top: 50, bottom: 40 });
const fmt = (value) => (Math.round(value * 100) / 100).toString();

/** A plane at the same number of pixels per unit across and up. */
function equalPlane([xmin, xmax], [ymin, ymax], { width = WIDTH, ...options } = {}) {
  const unit = (width - MARGIN.left - MARGIN.right) / (xmax - xmin);
  const height = Math.round((ymax - ymin) * unit + MARGIN.top + MARGIN.bottom);
  return plane({ xmin, xmax, ymin, ymax, width, height, ...MARGIN, grid: false, ticks: false, ...options });
}

/** A measuring line with an arrowhead at each end, between two points in graph units. */
function measure(graph, from, to, name) {
  const [x1, y1, x2, y2] = [graph.X(from[0]), graph.Y(from[1]), graph.X(to[0]), graph.Y(to[1])];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const head = (tipX, tipY, way) => `<polygon class="arrowhead" points="${fmt(tipX)},${fmt(tipY)} ${fmt(tipX - way * 14 * ux - 6 * uy)},${fmt(tipY - way * 14 * uy + 6 * ux)} ${fmt(tipX - way * 14 * ux + 6 * uy)},${fmt(tipY - way * 14 * uy - 6 * ux)}"/>`;
  graph.raw(`<g data-measure="${name}" data-from="${from.join(',')}" data-to="${to.map((value) => +value.toFixed(6)).join(',')}"><line class="line" style="stroke-width:2.5" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>${head(x2, y2, 1)}${head(x1, y1, -1)}</g>`);
}

/** A line between two pixel points with an arrowhead at each end, for a length marked on a solid. */
function measurePixels(graph, [x1, y1], [x2, y2], name) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const size = Math.min(12, length * 0.4);
  const head = (tipX, tipY, way) => `<polygon class="arrowhead" points="${fmt(tipX)},${fmt(tipY)} ${fmt(tipX - way * size * ux - 0.45 * size * uy)},${fmt(tipY - way * size * uy + 0.45 * size * ux)} ${fmt(tipX - way * size * ux + 0.45 * size * uy)},${fmt(tipY - way * size * uy - 0.45 * size * ux)}"/>`;
  graph.raw(`<g data-length="${name}"><line class="line" style="stroke-width:2.5" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>${head(x2, y2, 1)}${head(x1, y1, -1)}</g>`);
}

export const FIGURES = {
  // ---- lesson 1: the region, the solid it sweeps out, and one disc ----
  'volumes-of-revolution-region': () => {
    const { radius, from, to, slice } = ROOT_SOLID;
    const graph = equalPlane([-0.4, 5], [-0.5, 2.5]);
    graph.shade(radius, () => 0, from, to);
    const [left, right] = slice;
    const at = middleOf(slice);
    const corners = [[left, 0], [right, 0], [right, radius(at)], [left, radius(at)]];
    graph.raw(`<polygon class="shade strip" data-strip="${at}" points="${corners.map(([px, py]) => `${fmt(graph.X(px))},${fmt(graph.Y(py))}`).join(' ')}"/>`);
    graph.line(to, 0, to, radius(to), { cls: 'line' });
    graph.curve(radius, { from, to: 4.7 });
    measure(graph, [left - 0.16, 0], [left - 0.16, radius(left - 0.16)], 'y');
    graph.text(left - 0.34, 0.55, 'y', { anchor: 'end' });
    graph.text(at, 0, '\u03b4x', { dy: 32 });
    graph.text(to, 0, '4', { cls: 'small', dy: 32 });
    graph.text(2.6, 2.1, 'y = \u221ax', { anchor: 'end' });
    return graph.svg({
      id: 'volumes-of-revolution-region',
      title: 'The region under the curve y equals root x from x equals 0 to 4, with one thin upright strip',
      desc: 'Axes x and y with the same scale on both. The curve y = root x starts at the origin and rises to the right. The region between the curve and the x-axis, from 0 to 4, is shaded. One thin upright strip goes from the x-axis up to the curve. Its height is labelled y and its width is labelled delta x.',
    });
  },
  'volumes-of-revolution-solid': () => {
    const { radius, from, to, slice } = ROOT_SOLID;
    const graph = equalPlane([-0.4, 5], [-2.3, 2.5]);
    solidOfRevolution(graph, { radius, axis: 'x', from, to });
    discSlice(graph, { radius: radius(middleOf(slice)), axis: 'x', from: slice[0], to: slice[1] });
    graph.text(1.9, 2.1, 'y = \u221ax', { anchor: 'end' });
    return graph.svg({
      id: 'volumes-of-revolution-solid',
      title: 'The solid swept out by spinning the region about the x-axis, with one thin disc inside it',
      desc: 'The curve y = root x above the x-axis, drawn as a solid line, and its mirror image below the axis, drawn as a dashed line, make the outline of a solid lying on its side. It is pointed at the origin and widest at x = 4, where its round end faces to the right. Inside it one thin disc, standing upright, reaches from the lower outline to the upper one. The disc is where the strip of the last picture was.',
    });
  },
  'volumes-of-revolution-disc': () => {
    const graph = equalPlane([-1.7, 1.7], [-1.5, 1.45], { axes: false });
    const { centre, faceEdges, behindEdges } = discSlice(graph, { radius: 1, axis: 'x', from: -0.2, to: 0.2 });
    measurePixels(graph, centre, faceEdges[0], 'y');
    const lift = 16;
    measurePixels(graph, [behindEdges[0][0], behindEdges[0][1] - lift], [faceEdges[0][0], faceEdges[0][1] - lift], 'delta-x');
    graph.raw(`<circle class="pt" cx="${fmt(centre[0])}" cy="${fmt(centre[1])}" r="6"/>`);
    graph.note(centre[0] + 14, (centre[1] + faceEdges[0][1]) / 2 + 8, 'y');
    graph.note((behindEdges[0][0] + faceEdges[0][0]) / 2, faceEdges[0][1] - lift - 14, '\u03b4x', { anchor: 'middle' });
    graph.text(0, -1.38, 'volume = \u03c0y^2 \u03b4x');
    return graph.svg({
      id: 'volumes-of-revolution-disc',
      title: 'One disc drawn large: a short cylinder with radius y and thickness delta x',
      desc: 'A short cylinder standing on its edge, with its round face turned a little towards the right. The distance from the centre of the face to its edge is labelled y. The thickness of the cylinder, from one round face to the other, is labelled delta x. Underneath: volume equals pi y squared delta x.',
    });
  },

  // ---- lesson 2: the bowl, with a disc lying flat ----
  'volumes-of-revolution-bowl': () => {
    const { radius, from, to, slice } = BOWL;
    const graph = plane({ xmin: -4, xmax: 4, ymin: 0, ymax: 10.6, width: WIDTH, height: 720, ...MARGIN, grid: false, ticks: false });
    solidOfRevolution(graph, { radius, axis: 'y', from, to });
    const { centre, faceEdges, behindEdges } = discSlice(graph, { radius: radius(middleOf(slice)), axis: 'y', from: slice[0], to: slice[1] });
    measurePixels(graph, centre, faceEdges[1], 'x');
    const out = 22;
    measurePixels(graph, [behindEdges[1][0] + out, behindEdges[1][1]], [faceEdges[1][0] + out, faceEdges[1][1]], 'delta-y');
    graph.note((centre[0] + faceEdges[1][0]) / 2, centre[1] - 12, 'x', { anchor: 'middle' });
    graph.note(faceEdges[1][0] + out + 14, (behindEdges[1][1] + faceEdges[1][1]) / 2 + 8, '\u03b4y');
    graph.text(-radius(from), from, '1', { cls: 'small', anchor: 'end', dx: -16, dy: 8 });
    graph.text(-radius(to), to, '9', { cls: 'small', anchor: 'end', dx: -14, dy: 8 });
    graph.text(2.75, 6.6, 'y = x^2', { anchor: 'start', dx: 8 });
    return graph.svg({
      id: 'volumes-of-revolution-bowl',
      title: 'The bowl made by spinning part of the curve y equals x squared about the y-axis, with one thin disc lying flat inside it',
      desc: 'The curve y = x squared on the right, drawn as a solid line, and its mirror image on the left, drawn as a dashed line, make the outline of a bowl standing on the y-axis. Its lower rim is a small oval at the height 1 and its upper rim is a large oval at the height 9. Between them one thin disc lies flat. The distance from the y-axis to the edge of the disc is labelled x, and the thickness of the disc is labelled delta y. The scales on the two axes are different.',
    });
  },

  // ---- lesson 5: the flat shapes that spin into a cone and a sphere ----
  'volumes-of-revolution-cone': () => {
    const { r, h } = CONE;
    const graph = equalPlane([-0.5, 3.75], [-2.3, 1.85], { width: 540 });
    solidOfRevolution(graph, { radius: coneLine, axis: 'x', from: 0, to: h, region: true });
    graph.line(0, 0, h, 0, { cls: 'line' });
    graph.line(h, 0, h, r, { cls: 'line' });
    graph.text(h, r / 2, 'r', { dx: 24, dy: 8 });
    // h is measured under the solid, where nothing crosses it
    graph.line(h, -r, h, -1.98, { cls: 'guide' });
    measure(graph, [0, -1.85], [h, -1.85], 'h');
    graph.text(h / 2, -1.85, 'h', { dy: 34 });
    graph.text(1.45, 1.15, 'y = (r/h)x', { anchor: 'end' });
    return graph.svg({
      id: 'volumes-of-revolution-cone',
      title: 'A right-angled triangle under a sloping line, and the cone it sweeps out about the x-axis',
      desc: 'Axes x and y with the same scale on both. A solid line labelled y = r over h times x slopes up from the origin. The triangle between the line, the x-axis and an upright side is shaded. The upright side is labelled r. The mirror image of the line, below the axis, is dashed. The two lines and an oval round the upright side are the outline of a cone lying on its side, with its point at the origin and its round base facing to the right. Under the cone, the distance along the axis from its point to its base is labelled h.',
    });
  },
  'volumes-of-revolution-sphere': () => {
    const { r, radiusAngle } = SPHERE;
    const graph = equalPlane([-2.1, 2.1], [-1.8, 1.95], { width: 540 });
    solidOfRevolution(graph, { radius: halfCircle, axis: 'x', from: -r, to: r, sections: [0], region: true, samples: 720 });
    graph.line(-r, 0, r, 0, { cls: 'line' });
    const angle = (radiusAngle * Math.PI) / 180;
    graph.line(0, 0, r * Math.cos(angle), r * Math.sin(angle), { cls: 'line' });
    graph.point(0, 0);
    graph.text(0.72 * r * Math.cos(angle), 0.72 * r * Math.sin(angle), 'r', { dx: -14, dy: -14 });
    graph.text(-r, 0, '-r', { anchor: 'end', dx: -8, dy: 34 });
    graph.text(r, 0, 'r', { anchor: 'start', dx: 10, dy: 34 });
    return graph.svg({
      id: 'volumes-of-revolution-sphere',
      title: 'A half-circle on the x-axis, and the sphere it sweeps out about the axis',
      desc: 'Axes x and y with the same scale on both. A solid half-circle stands on the x-axis with its centre at the origin, and the region inside it is shaded. It meets the axis at the points labelled minus r and r. A straight line from the centre to the half-circle is labelled r. The mirror image of the half-circle, below the axis, is dashed. An upright oval through the centre shows that the full outline is a round ball.',
    });
  },

  'volumes-of-revolution-between-curves': () => {
    const graph = equalPlane([-0.12, 1.4], [-0.12, 1.22]);
    const [start, end] = MEETING_XS;
    graph.shade(upperCurve, lowerCurve, start, end);
    const { x, width } = STRIP;
    const [left, right] = [x - width / 2, x + width / 2];
    const corners = [[left, lowerCurve(x)], [right, lowerCurve(x)], [right, upperCurve(x)], [left, upperCurve(x)]];
    graph.raw(`<polygon class="shade strip" data-strip="${x}" points="${corners.map(([px, py]) => `${fmt(graph.X(px))},${fmt(graph.Y(py))}`).join(' ')}"/>`);
    graph.curve(upperCurve, { from: start, to: 1.14 });
    graph.curve(lowerCurve, { from: start, to: 1.09, cls: 'curve-b' });
    for (const meeting of MEETING_XS) graph.point(meeting, upperCurve(meeting));
    // thin lines carry the two ends of the strip across to the arrows that measure their heights
    graph.line(left - 0.075, upperCurve(x), left, upperCurve(x), { cls: 'guide' });
    graph.line(right, lowerCurve(x), right + 0.075, lowerCurve(x), { cls: 'guide' });
    measure(graph, [left - 0.045, 0], [left - 0.045, upperCurve(x)], 'y1');
    measure(graph, [right + 0.045, 0], [right + 0.045, lowerCurve(x)], 'y2');
    graph.text(left - 0.085, 0.07, 'y_1', { anchor: 'end' });
    graph.text(right + 0.085, 0.07, 'y_2', { anchor: 'start' });
    graph.text(0.96, 1.1, 'y = x', { anchor: 'end' });
    graph.text(1.0, 0.76, 'y = x^2', { anchor: 'start' });
    return graph.svg({
      id: 'volumes-of-revolution-between-curves',
      title: 'The region between the line y equals x and the curve y equals x squared, with one thin upright strip',
      desc: 'Axes x and y with the same scale on both. A solid line y = x and a dashed curve y = x squared start together at the origin and cross again further up, at the two dots. The region between them is shaded, the line above the curve. One thin upright strip fills the gap between the curve and the line. The height from the x-axis to the top of the strip is labelled y 1, and the height from the x-axis to the bottom of the strip is labelled y 2. A short thin line joins each end of the strip to the arrow that measures its height.',
    });
  },

  'volumes-of-revolution-washer': () => {
    const outer = 1;
    const inner = lowerCurve(STRIP.x) / upperCurve(STRIP.x);
    const graph = equalPlane([-1.7, 1.7], [-1.5, 1.08], { axes: false });
    const [cx, cy] = [graph.X(0), graph.Y(0)];
    const [outerPixels, innerPixels] = [graph.X(outer) - cx, graph.X(inner) - cx];
    const circlePath = (radius) => `M${fmt(cx - radius)} ${fmt(cy)} a${fmt(radius)} ${fmt(radius)} 0 1 0 ${fmt(2 * radius)} 0 a${fmt(radius)} ${fmt(radius)} 0 1 0 ${fmt(-2 * radius)} 0Z`;
    graph.raw(`<path class="shade" fill-rule="evenodd" d="${circlePath(outerPixels)} ${circlePath(innerPixels)}"/>`);
    graph.raw(`<circle class="curve" data-radius="${outer}" cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(outerPixels)}"/>`);
    graph.raw(`<circle class="curve-b" data-radius="${+inner.toFixed(6)}" cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(innerPixels)}"/>`);
    const at = (radius, degrees) => [radius * Math.cos((degrees * Math.PI) / 180), radius * Math.sin((degrees * Math.PI) / 180)];
    measure(graph, [0, 0], at(outer, 145), 'y1');
    measure(graph, [0, 0], at(inner, 35), 'y2');
    graph.point(0, 0);
    graph.text(...at(0.4, 172), 'y_1', { dy: 8 });
    graph.text(...at(0.4, 8), 'y_2', { dy: 8 });
    graph.text(0, -1.36, 'area = πy_1^2 - πy_2^2');
    return graph.svg({
      id: 'volumes-of-revolution-washer',
      title: 'One slice of the solid seen face on: a flat ring with outer radius y 1 and inner radius y 2',
      desc: 'Two circles with the same centre. The ring between them is shaded and the middle is an empty hole. A radius from the centre to the outer circle is labelled y 1. A shorter radius from the centre to the inner circle is labelled y 2. Underneath: area equals pi y 1 squared minus pi y 2 squared.',
    });
  },
};
