// Figures for the Further Pure "Area in polar coordinates" page (src/pages/courses/further-pure/polar-area.html).
//
// Every curve and every shaded region is drawn FROM its polar equation r = f(theta): a region is the polygon between the outer curve and the
// inner curve (or the pole) over a range of theta, so the picture cannot disagree with the integral beside it. The grid, the rings and the equal
// scale on both axes come from the polar-coordinates figures (polarPlane), which this file imports rather than copies.
// The figures that sit beside a question have titles and descriptions that do not give the answer; the others may give the numbers.
import { polarPlane, drawCurve, finish } from './polar-coordinates.mjs';
import { yNameBesideAxis } from '../graph-marks.mjs';

const SHADE_SAMPLES = 240;
const THIRD = Math.PI / 3;
const noRadius = () => 0;

/** The one thin sector drawn between the two curves of the ring: it turns from theta = from to theta = to. */
export const SLICE = Object.freeze({ from: 0.62, to: 0.97 });

/** The equations the figures draw, so the unit test can check each picture against the same function. */
export const CURVES = Object.freeze({
  spiral: (theta) => theta / 2,
  cardioid: (theta) => 1 + Math.cos(theta),
  rose: (theta) => 2 * Math.cos(3 * theta),
  bigCardioid: (theta) => 2 + 2 * Math.cos(theta),
  ringCircle: () => 2,
  circle: (theta) => 3 * Math.cos(theta),
  loop: (theta) => 1 + 2 * Math.cos(theta),
  cutCircle: (theta) => 2 * Math.cos(theta),
  cutLine: (theta) => 1 / (2 * Math.cos(theta)),
  readRose: (theta) => 3 * Math.cos(3 * theta),
});

/** The ranges of theta over which each curve is drawn (r is not negative on any of them, except the inner loop). */
export const RANGES = Object.freeze({
  spiral: [[0, Math.PI]],
  cardioid: [[-Math.PI, Math.PI]],
  rose: [[-Math.PI / 6, Math.PI / 6], [Math.PI / 2, 5 * Math.PI / 6], [7 * Math.PI / 6, 3 * Math.PI / 2]],
  bigCardioid: [[-Math.PI, Math.PI]],
  ringCircle: [[-Math.PI, Math.PI]],
  circle: [[-Math.PI / 2, Math.PI / 2]],
  outerLoop: [[-2 * Math.PI / 3, 2 * Math.PI / 3]],
  innerLoop: [[2 * Math.PI / 3, 4 * Math.PI / 3]],
  cutCircle: [[-Math.PI / 2, Math.PI / 2]],
  readRose: [[-Math.PI / 6, Math.PI / 6], [Math.PI / 2, 5 * Math.PI / 6], [7 * Math.PI / 6, 3 * Math.PI / 2]],
});

/** The regions the figures shade, each a list of pieces { outer, inner, from, to }: between two curves, or between a curve and the pole. */
export const REGIONS = Object.freeze({
  sweep: [{ outer: CURVES.spiral, inner: noRadius, from: 0, to: Math.PI }],
  cardioid: [{ outer: CURVES.cardioid, inner: noRadius, from: -Math.PI, to: Math.PI }],
  petal: [{ outer: CURVES.rose, inner: noRadius, from: -Math.PI / 6, to: Math.PI / 6 }],
  ring: [{ outer: CURVES.bigCardioid, inner: CURVES.ringCircle, from: -Math.PI / 2, to: Math.PI / 2 }],
  common: [
    { outer: CURVES.circle, inner: noRadius, from: -Math.PI / 2, to: -THIRD },
    { outer: CURVES.cardioid, inner: noRadius, from: -THIRD, to: THIRD },
    { outer: CURVES.circle, inner: noRadius, from: THIRD, to: Math.PI / 2 },
  ],
  lune: [{ outer: CURVES.circle, inner: CURVES.cardioid, from: -THIRD, to: THIRD }],
  innerLoop: [{ outer: CURVES.loop, inner: noRadius, from: 2 * Math.PI / 3, to: 4 * Math.PI / 3 }],
  slice: [{ outer: CURVES.bigCardioid, inner: CURVES.ringCircle, from: SLICE.from, to: SLICE.to }],
  lineCut: [{ outer: CURVES.cutCircle, inner: CURVES.cutLine, from: -THIRD, to: THIRD }],
});

/** The spiral r = theta of the worked example with the chord PQ: P at theta = pi/3 and Q at theta = 2 pi/3. */
export const CHORD = Object.freeze({ spiral: (theta) => theta, from: THIRD, to: 2 * THIRD });

/** The picture's box in graph units (x then y), the radii of the dashed rings and the length of the rays, per figure. */
export const BOXES = Object.freeze({
  sweep: { x: [-2, 2], y: [-0.5, 1.5], radii: [0.5, 1, 1.5], rayLength: 2.2 },
  cardioid: { x: [-1, 2.5], y: [-1.5, 1.5], radii: [1, 2], rayLength: 3, hideX: [2], hideY: [-1] },
  petal: { x: [-2.5, 2.5], y: [-2.5, 2.5], radii: [1, 2], rayLength: 3, hideX: [2] },
  ring: { x: [-1.5, 4.5], y: [-3, 3], radii: [1, 2, 3, 4], rayLength: 5, hideX: [2, 4], hideY: [-2, 2] },
  twoCurves: { x: [-1, 3.5], y: [-2, 2], radii: [1, 2, 3], rayLength: 4, hideX: [2, 3], hideY: [-1] },
  common: { x: [-0.6, 3.4], y: [-2.3, 2.3], radii: [], rayLength: 5, width: 520, ticks: false },
  chord: { x: [-1.3, 0.8], y: [-0.3, 2.25], radii: [], rayLength: 3, width: 520, ticks: false, axes: false },
  loop: { x: [-1, 3.5], y: [-2, 2], radii: [1, 2, 3], rayLength: 4 },
  slice: { x: [-0.5, 3], y: [-0.5, 3], radii: [1, 2, 3], rayLength: 3 },
  lineCut: { x: [-0.5, 2.5], y: [-1.25, 1.25], radii: [1, 2], rayLength: 3, hideX: [2] },
  readRose: { x: [-3.5, 3.5], y: [-3.5, 3.5], radii: [1, 2, 3], rayLength: 4, hideY: [-2] },
});

/** Shades one region: for each piece, the points of the outer curve from `from` to `to`, then the points of the inner curve back again. */
function shade(graph, pieces, attributes = 'class="shade"') {
  for (const { outer, inner, from, to } of pieces) {
    const pointAt = (radius, theta) => `${graph.X(radius(theta) * Math.cos(theta)).toFixed(2)},${graph.Y(radius(theta) * Math.sin(theta)).toFixed(2)}`;
    const angleAt = (sample) => from + ((to - from) * sample) / SHADE_SAMPLES;
    const there = Array.from({ length: SHADE_SAMPLES + 1 }, (_, sample) => pointAt(outer, angleAt(sample)));
    const back = Array.from({ length: SHADE_SAMPLES + 1 }, (_, sample) => pointAt(inner, angleAt(SHADE_SAMPLES - sample)));
    graph.raw(`<polygon ${attributes} points="${[...there, ...back].join(' ')}"/>`);
  }
}

/** A key under a finished picture: one row for each style of shading, a sample of it beside the words. */
function withKey(picture, rows) {
  const [, width, height] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(picture);
  const ROW = 48;
  const key = rows.map(([attributes, words], index) => {
    const middle = Number(height) + ROW * index + ROW / 2 - 16;
    return `<g class="shade-key"><rect ${attributes} x="80" y="${middle - 15}" width="48" height="30"/><text class="svg-t" x="144" y="${middle + 10}" text-anchor="start">${words}</text></g>`;
  }).join('');
  return picture
    .replace(/viewBox="0 0 [\d.]+ [\d.]+"/, `viewBox="0 0 ${width} ${Number(height) + ROW * rows.length - 16}"`)
    .replace(/<\/svg>$/, `${key}</svg>`);
}

export const FIGURES = {
  // ---- lesson 1: a thin sector, and the region swept out by the spiral r = theta / 2 ----
  'polar-area-sweep': () => {
    const graph = polarPlane(BOXES.sweep);
    shade(graph, REGIONS.sweep);
    drawCurve(graph, CURVES.spiral, RANGES.spiral);
    const from = 1.2;
    const to = 1.55;
    graph.line(0, 0, CURVES.spiral(from) * Math.cos(from), CURVES.spiral(from) * Math.sin(from), { cls: 'curve-b' });
    graph.line(0, 0, CURVES.spiral(to) * Math.cos(to), CURVES.spiral(to) * Math.sin(to), { cls: 'curve-b' });
    graph.text(-0.1, 0.42, 'r', { cls: 'alt', anchor: 'end' }); // left of the two radii: to the right the curve runs through it
    graph.text(0.55, 1.12, '\u03b4\u03b8', { cls: 'alt' });
    graph.point(-CURVES.spiral(Math.PI), 0, { label: '(\u03c0/2, \u03c0)', dx: -2, dy: -16, anchor: 'end' });
    graph.point(0, 0, { open: true });
    return finish(graph, {
      id: 'polar-area-sweep',
      title: 'The region swept out by the spiral r equals theta over 2, from theta 0 to pi, with one thin sector marked',
      desc: 'A polar grid with the initial line along the positive x axis. A spiral starts at the origin and curves anticlockwise through the upper half plane, getting further from the origin as it turns, and ends on the negative x axis at distance pi over 2, about 1.57. The whole region between the spiral and the origin, above the x axis, is shaded. Two dashed lines from the origin, a small angle apart (called delta theta), mark one thin sector of the region, with the length r of the line to the spiral marked.',
    });
  },

  // ---- lesson 2: the cardioid r = 1 + cos(theta), shaded ----
  'polar-area-cardioid': () => {
    const graph = polarPlane(BOXES.cardioid);
    shade(graph, REGIONS.cardioid);
    drawCurve(graph, CURVES.cardioid, RANGES.cardioid);
    graph.point(2, 0, { label: '(2, 0)', dx: -12, dy: -14, anchor: 'end' });
    graph.point(0, 0, { open: true });
    return finish(graph, {
      id: 'polar-area-cardioid',
      title: 'The cardioid r equals 1 plus cos theta, with the whole region it encloses shaded',
      desc: 'A heart-shaped closed curve on a polar grid with dashed rings at distances 1 and 2, and the whole region inside it shaded. It is symmetrical about the initial line (the positive x axis). It reaches distance 2 from the origin on the positive x axis, where theta is 0, and comes to a point (a cusp) at the origin, where theta is pi. The area of the shaded region is 3 pi over 2.',
    });
  },

  // ---- lesson 3: one petal of the rose r = 2 cos(3 theta), between the two angles where r = 0 ----
  'polar-area-petal': () => {
    const graph = polarPlane(BOXES.petal);
    shade(graph, REGIONS.petal);
    drawCurve(graph, CURVES.rose, RANGES.rose);
    for (const angle of [-Math.PI / 6, Math.PI / 6]) graph.line(0, 0, 2.6 * Math.cos(angle), 2.6 * Math.sin(angle), { cls: 'curve-b' });
    graph.text(2.6, 1.7, '\u03b8 = \u03c0/6', { cls: 'alt', anchor: 'end' });
    graph.text(2.6, -1.95, '\u03b8 = \u2212\u03c0/6', { cls: 'alt', anchor: 'end' });
    graph.point(2, 0, { label: '(2, 0)', dx: 8, dy: -14 });
    return finish(graph, {
      id: 'polar-area-petal',
      title: 'The rose r equals 2 cos 3 theta, with the petal along the positive x axis shaded and the two half-lines that bound it',
      desc: 'A rose of three equal petals on a polar grid with dashed rings at distances 1 and 2. The petal along the positive x axis is shaded: it runs from the origin out to distance 2 on the x axis and back to the origin. Two dashed half-lines from the origin, at the angles minus pi over 6 and pi over 6, touch the petal at the origin and mark where r is 0 on either side of it. The other two petals point to the upper left and the lower left and are not shaded. The area of the shaded petal is pi over 3.',
    });
  },

  // ---- lesson 4: one thin sector between the two curves, with R and r measured along its two sides ----
  'polar-area-slice': () => {
    const graph = polarPlane(BOXES.slice);
    shade(graph, REGIONS.slice);
    // only the arcs near the sector, so that it is drawn large
    drawCurve(graph, CURVES.bigCardioid, [[0.59, 1.3]]);
    drawCurve(graph, CURVES.ringCircle, [[0, 1.45]], 'curve-b');
    const { from, to } = SLICE;
    const at = (radius, theta) => [radius * Math.cos(theta), radius * Math.sin(theta)];
    for (const angle of [from, to]) graph.line(0, 0, ...at(CURVES.bigCardioid(angle), angle), { cls: 'line' });
    // a measuring line beside one side of the sector: below the lower side for r, above the upper side for R
    const measure = (angle, length, side, name, labelAlong) => {
      const offset = (along, out) => {
        const [x, y] = at(along, angle);
        return [x - side * out * Math.sin(angle), y + side * out * Math.cos(angle)];
      };
      graph.line(...offset(0, 0.22), ...offset(length, 0.22), { cls: 'tangent' });
      for (const end of [0, length]) graph.line(...offset(end, 0.12), ...offset(end, 0.32), { cls: 'tangent' });
      graph.text(...offset(labelAlong, 0.42), name, { cls: 'alt', dy: 8 });
    };
    measure(from, CURVES.ringCircle(from), -1, 'r', 1.15);
    measure(to, CURVES.bigCardioid(to), 1, 'R', 2.3);
    graph.parametric((t) => 0.7 * Math.cos(t), (t) => 0.7 * Math.sin(t), from, to, { cls: 'line', samples: 40 });
    graph.text(...at(1.4, (from + to) / 2), '\u03b4\u03b8', { cls: 'alt', dy: 8 });
    graph.point(0, 0, { open: true });
    const picture = finish(graph, {
      id: 'polar-area-slice',
      title: 'One thin sector between the circle r equals 2 and the cardioid r equals 2 plus 2 cos theta, with only its outer part shaded',
      desc: 'Part of a cardioid, drawn as a solid curve, and part of a circle of radius 2 about the origin, drawn as a dashed curve, in the first quarter of a polar grid. Two straight lines from the origin, a small angle apart (called delta theta), run out to the cardioid and make one thin sector. The part of the sector inside the circle is not shaded. The part between the circle and the cardioid is shaded. A measuring line beside the lower side, from the origin to the circle, is labelled r. A measuring line beside the upper side, from the origin to the cardioid, is labelled capital R.',
    });
    return yNameBesideAxis(picture);
  },

  // ---- lesson 4: inside the cardioid r = 2 + 2 cos(theta) and outside the circle r = 2 ----
  'polar-area-ring': () => {
    const graph = polarPlane(BOXES.ring);
    shade(graph, REGIONS.ring);
    drawCurve(graph, CURVES.bigCardioid, RANGES.bigCardioid);
    drawCurve(graph, CURVES.ringCircle, RANGES.ringCircle, 'curve-b');
    for (const angle of [-Math.PI / 2, Math.PI / 2]) graph.point(0, 2 * Math.sin(angle), { label: angle > 0 ? '\u03b8 = \u03c0/2' : '\u03b8 = \u2212\u03c0/2', dx: -14, dy: angle > 0 ? -14 : 32, anchor: 'end' });
    graph.point(4, 0, { label: '(4, 0)', dx: -12, dy: -14, anchor: 'end' });
    return finish(graph, {
      id: 'polar-area-ring',
      title: 'The cardioid r equals 2 plus 2 cos theta and the circle r equals 2, with the region inside the cardioid and outside the circle shaded',
      desc: 'A cardioid, drawn as a solid line, and a circle of radius 2 about the origin, drawn as a dashed line, on a polar grid with dashed rings at distances 1 to 4. They cross at two points on the y axis, where theta is pi over 2 and minus pi over 2. The region that is inside the cardioid and outside the circle is shaded: a crescent on the right, between the two crossing points, which is widest on the x axis, where the cardioid reaches distance 4. The area of the shaded region is 8 plus pi.',
    });
  },

  // ---- lesson 4: the region inside both the cardioid r = 1 + cos(theta) and the circle r = 3 cos(theta) ----
  'polar-area-common': () => {
    const graph = polarPlane(BOXES.common);
    const hatched = 'class="shade-hatch" fill="url(#hatch)"';
    const [lowerCircle, cardioidPart, upperCircle] = REGIONS.common;
    shade(graph, [cardioidPart]);
    shade(graph, [lowerCircle, upperCircle], hatched);
    drawCurve(graph, CURVES.cardioid, RANGES.cardioid);
    drawCurve(graph, CURVES.circle, RANGES.circle, 'curve-b');
    for (const angle of [-THIRD, THIRD]) graph.line(0, 0, 2.1 * Math.cos(angle), 2.1 * Math.sin(angle), { cls: 'line' });
    graph.text(1.2, 1.95, '\u03b8 = \u03c0/3', { anchor: 'start' });
    graph.text(1.2, -1.95, '\u03b8 = \u2212\u03c0/3', { anchor: 'start', dy: 12 });
    graph.point(1.5 * Math.cos(THIRD), 1.5 * Math.sin(THIRD));
    graph.point(1.5 * Math.cos(THIRD), -1.5 * Math.sin(THIRD));
    const picture = finish(graph, {
      id: 'polar-area-common',
      title: 'The cardioid r equals 1 plus cos theta and the circle r equals 3 cos theta, with the region inside both shaded',
      desc: 'A solid cardioid and a dashed circle through the origin. They cross at two points, one above and one below the x axis, at distance 3 over 2 from the origin, and solid half-lines from the origin at the angles pi over 3 and minus pi over 3 run through them. The region inside both curves is shaded in two styles, explained by a key under the picture. Plain shading, between the two half-lines: bounded by the cardioid. Striped shading, outside the half-lines, towards the y axis: bounded by the circle. The area of the shaded region is 5 pi over 4.',
    });
    // level stripes, closer together: they cross both slivers, where sloping stripes would run along the upper one
    const levelStripes = picture.replace('width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12"', 'width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(90)"><rect width="7" height="7"').replace('x2="0" y2="12"', 'x2="0" y2="7"');
    return withKey(levelStripes, [['class="shade" style="stroke:var(--ink);stroke-width:1.5"', 'bounded by the cardioid'], ['fill="url(#polar-area-common-hatch)" style="stroke:var(--ink);stroke-width:1.5"', 'bounded by the circle']]);
  },

  // ---- beside a question (lesson 4): inside the circle r = 3 cos(theta) and outside the cardioid r = 1 + cos(theta) ----
  'polar-area-lune': () => {
    const graph = polarPlane(BOXES.twoCurves);
    shade(graph, REGIONS.lune);
    drawCurve(graph, CURVES.cardioid, RANGES.cardioid);
    drawCurve(graph, CURVES.circle, RANGES.circle, 'curve-b');
    graph.point(0, 0, { open: true });
    return finish(graph, {
      id: 'polar-area-lune',
      title: 'A cardioid and a circle through the origin, with a region between them shaded',
      desc: 'A solid heart-shaped curve (a cardioid) and a dashed circle, both passing through the origin, drawn on a polar grid with dashed rings at distances 1 to 3. The circle reaches further from the origin than the cardioid along the x axis, and the two curves cross at two points, one above and one below the x axis. The shaded region is the part between the two curves on the right: it is inside the circle and outside the cardioid.',
    });
  },

  // ---- lesson 5: the limacon r = 1 + 2 cos(theta), with its inner loop shaded ----
  'polar-area-inner-loop': () => {
    const graph = polarPlane(BOXES.loop);
    shade(graph, REGIONS.innerLoop);
    drawCurve(graph, CURVES.loop, RANGES.outerLoop);
    drawCurve(graph, CURVES.loop, RANGES.innerLoop, 'curve-b');
    graph.point(3, 0, { label: '(3, 0)', dx: 12, dy: -14 });
    graph.point(1, 0, { label: '(\u22121, \u03c0)', dx: 4, dy: 70 });
    graph.point(0, 0, { open: true });
    return finish(graph, {
      id: 'polar-area-inner-loop',
      title: 'The curve r equals 1 plus 2 cos theta, a large loop with a small loop inside it, and the small loop shaded',
      desc: 'A curve on a polar grid with dashed rings at distances 1 to 3, symmetrical about the initial line. The large outer loop, drawn as a solid line, starts and ends at the origin and reaches the point at distance 3 on the positive x axis. A small loop inside it, drawn as a dashed line, also starts and ends at the origin and reaches the point 1 unit to the right of the origin, which is the point with r equal to minus 1 and theta equal to pi. The small inner loop is shaded. It is traced when theta goes from 2 pi over 3 to 4 pi over 3, where r is negative. The area of the shaded loop is pi minus 3 root 3 over 2.',
    });
  },

  // ---- lesson 5: the region between the chord PQ and the spiral r = theta (inside the worked example) ----
  'polar-area-chord': () => {
    const graph = polarPlane(BOXES.chord);
    const { spiral, from, to } = CHORD;
    const at = (theta) => [spiral(theta) * Math.cos(theta), spiral(theta) * Math.sin(theta)];
    const [p, q] = [at(from), at(to)];
    const arc = Array.from({ length: SHADE_SAMPLES + 1 }, (_, sample) => at(from + ((to - from) * sample) / SHADE_SAMPLES));
    graph.raw(`<polygon class="shade" points="${arc.map(([x, y]) => `${graph.X(x).toFixed(2)},${graph.Y(y).toFixed(2)}`).join(' ')}"/>`);
    graph.line(-1.2, 0, 0.7, 0, { cls: 'axis' });
    drawCurve(graph, spiral, [[from, to]]);
    graph.line(0, 0, ...p, { cls: 'line' });
    graph.line(0, 0, ...q, { cls: 'line' });
    graph.line(...p, ...q, { cls: 'line' });
    graph.parametric((t) => 0.3 * Math.cos(t), (t) => 0.3 * Math.sin(t), from, to, { cls: 'line', samples: 40 });
    graph.text(0.13, 0.62, '\u03c0/3');
    graph.text(-0.2, 1.88, 'r = \u03b8', { dy: -8 });
    graph.point(...p, { label: 'P', dx: 16, dy: 6 });
    graph.point(...q, { label: 'Q', dx: -16, dy: 0, anchor: 'end' });
    graph.text(-0.1, -0.21, 'O');
    return finish(graph, {
      id: 'polar-area-chord',
      title: 'The triangle OPQ and the region between the chord PQ and the spiral r = theta',
      desc: 'The initial line runs through the pole O. The part of the spiral r = theta from theta = pi over 3 to theta = 2 pi over 3 is a solid curve from the point P, on the right, up and over to the point Q, on the left. Straight lines OP, OQ and the chord PQ make a triangle, with the angle pi over 3 marked at O. The thin region between the chord PQ and the spiral is shaded.',
    });
  },

  // ---- lesson 5: the part of the circle r = 2 cos(theta) to the right of the line x = 1/2 ----
  'polar-area-line-cut': () => {
    const graph = polarPlane(BOXES.lineCut);
    shade(graph, REGIONS.lineCut);
    drawCurve(graph, CURVES.cutCircle, RANGES.cutCircle);
    graph.line(0.5, -1.25, 0.5, 1.25, { cls: 'curve-b' });
    graph.text(0.6, -1.22, 'x = 1/2', { cls: 'alt', anchor: 'start' });
    graph.point(0.5, 0.5 * Math.sqrt(3), { label: '', dx: 0, dy: 0 });
    graph.point(0.5, -0.5 * Math.sqrt(3), { label: '', dx: 0, dy: 0 });
    graph.point(0, 0, { open: true });
    return finish(graph, {
      id: 'polar-area-line-cut',
      title: 'The circle r equals 2 cos theta and the straight line x equals one half, with the part of the circle to the right of the line shaded',
      desc: 'A circle through the origin, with its centre on the positive x axis at distance 1, on a polar grid with dashed rings at distances 1 and 2. A dashed vertical line crosses it at x equal to one half, at two points marked by dots, where theta is pi over 3 and minus pi over 3. The part of the circle to the right of the line is shaded. It is the larger part, because the line is to the left of the centre. The area of the shaded region is 2 pi over 3 plus root 3 over 4.',
    });
  },

  // ---- beside a question (flip it): a rose r = a cos(n theta), to be read off the picture ----
  'polar-area-read-rose': () => {
    const graph = polarPlane(BOXES.readRose);
    drawCurve(graph, CURVES.readRose, RANGES.readRose);
    return finish(graph, {
      id: 'polar-area-read-rose',
      title: 'A curve of equal petals meeting at the origin, on a polar grid with rings at distances 1 to 3',
      desc: 'A curve made of equal petals that all meet at the origin, drawn on a polar grid with dashed rings at distances 1 to 3. The petals are evenly spaced round the origin and all the same size, and the tip of one of them is on the positive x axis. The curve is drawn only where r is not negative.',
    });
  },
};
