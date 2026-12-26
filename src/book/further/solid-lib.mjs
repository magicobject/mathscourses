// Drawing helpers for pictures of solids and surfaces in the Further Pure course: a solid of revolution with its circular
// sections and its thin discs, and a surface z = f(x, y) drawn as a mesh. Used by the topic files in ./figures/.
//
//   const graph = plane({ xmin: -1, xmax: 5, ymin: -3, ymax: 3 });      // an ordinary A-level plane
//   solidOfRevolution(graph, { radius: Math.sqrt, axis: 'x', from: 0, to: 4, sections: [1.5] });
//   discSlice(graph, { radius: Math.sqrt(2), axis: 'x', from: 1.9, to: 2.1 });
//
//   const picture = surfacePicture({ f: (x, y) => x * x + 2 * y * y, x: [-2, 2], y: [-1.5, 1.5], heightScale: 0.4 });
//   picture.cut({ y: 1 });                                               // the curve where the plane y = 1 meets the surface
//   picture.point(1, 1, { label: '(1, 1, 3)' });
//   return picture.svg({ id: 'partial-differentiation-surface', title: '...', desc: '...' });
//
// THE VIEW OF A SOLID. The outline is the curve itself and its mirror image in the axis. A circular section is a circle seen
// nearly edge on, so it is drawn as an oval: its long half-width is the radius the function gives, its short one TILT times that.
// We look from a little to the right of a solid lying along the x-axis (so its right-hand end faces us), and from a little above
// one standing on the y-axis (so its upper rim faces us). The near half of a section is solid and the far half is dashed.
//
// THE VIEW OF A SURFACE has x to the right, z up and y going away from us, up and to the right. A cut by a plane y = c is then seen
// face on, exactly as the flat graph of z against x that a page draws next to it. (The vector pages draw space another way, with x
// towards us; no page mixes the two.) Heights may be scaled (`heightScale`); the caption must say the picture is not to scale. The mesh squares are painted from the back to the front, so a near part of the surface covers a far part. The side
// seen from above is tinted and the side seen from below is plain. A cut or an axis is worked out against the surface point by
// point: where the surface is in front of it, the line is dashed.
//
// Every shape carries the numbers it was drawn from as data attributes, so a test can read the picture back.
import { plane, label } from '../alevel/figure-lib.mjs';

/** How open the oval of a circular section is: its short half-width as a part of its long one. */
export const TILT = 0.28;

const px = (n) => (Math.round(n * 100) / 100).toString();
const num = (n) => String(Math.round(n * 1e6) / 1e6);
const HALO = 'paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round';

function checkSpan(name, axis, from, to) {
  if (axis !== 'x' && axis !== 'y') throw new Error(`${name}: axis must be 'x' or 'y'`);
  if (!Number.isFinite(from) || !Number.isFinite(to) || !(to > from)) throw new Error(`${name}: from and to must be numbers, with to above from`);
}

/**
 * The oval of the circular section at `at` along the axis: its centre and half-widths in pixels, and the two halves as path pieces.
 * The long half-width is measured on the graph's own scale across the axis.
 */
function sectionOval(graph, axis, at, radius) {
  const across = axis === 'x' ? Math.abs(graph.Y(radius) - graph.Y(0)) : Math.abs(graph.X(radius) - graph.X(0));
  const along = TILT * across;
  if (axis === 'x') {
    const cx = graph.X(at);
    const cy = graph.Y(0);
    const [rx, ry] = [along, across];
    const [first, last] = [`${px(cx)} ${px(cy - ry)}`, `${px(cx)} ${px(cy + ry)}`]; // the highest and the lowest point
    return { cx, cy, rx, ry, first, last, near: `A${px(rx)} ${px(ry)} 0 0 0 ${last}`, far: `A${px(rx)} ${px(ry)} 0 0 1 ${last}` }; // seen from the right: the near half bulges to the left
  }
  const cx = graph.X(0);
  const cy = graph.Y(at);
  const [rx, ry] = [across, along];
  const [first, last] = [`${px(cx - rx)} ${px(cy)}`, `${px(cx + rx)} ${px(cy)}`]; // the left-hand and the right-hand point
  return { cx, cy, rx, ry, first, last, near: `A${px(rx)} ${px(ry)} 0 0 0 ${last}`, far: `A${px(rx)} ${px(ry)} 0 0 1 ${last}` }; // seen from above: the near half bulges downwards
}

/**
 * The solid swept out by spinning the region between the axis and a curve, about that axis.
 * `radius(t)` is the distance from the axis to the curve at t along the axis: y as a function of x for the x-axis, x as a function
 * of y for the y-axis. `sections` lists where to draw circular sections between the two ends. The end at `to` faces us.
 * The curve itself is drawn solid ('curve') and its mirror image dashed ('curve-b'). With `region`, the flat shape that is spun
 * (between the axis and the curve) is shaded darker inside the solid.
 */
export function solidOfRevolution(graph, { radius, axis, from, to, sections = [], shade = true, region = false, samples = 160 }) {
  checkSpan('solidOfRevolution', axis, from, to);
  const at = (t, side) => (axis === 'x' ? [graph.X(t), graph.Y(side * radius(t))] : [graph.X(side * radius(t)), graph.Y(t)]);
  const outline = (side) => Array.from({ length: samples + 1 }, (_, index) => {
    const t = from + ((to - from) * index) / samples;
    if (!(radius(t) >= 0)) throw new Error(`solidOfRevolution: the radius at ${num(t)} is not a number that is 0 or more`);
    return at(t, side).map(px).join(' ');
  });
  for (const t of sections) if (!(t > from && t < to)) throw new Error(`solidOfRevolution: the section at ${num(t)} is not between the ends`);
  const start = radius(from) > 0 ? sectionOval(graph, axis, from, radius(from)) : null;
  const end = radius(to) > 0 ? sectionOval(graph, axis, to, radius(to)) : null;
  // the edge that the ovals' `first` point is on: the upper edge for the x-axis, the left-hand one for the y-axis
  const [firstSide, lastSide] = axis === 'x' ? [1, -1] : [-1, 1];

  let out = `<g class="solid-of-revolution" data-axis="${axis}" data-from="${num(from)}" data-to="${num(to)}">`;
  if (shade) {
    const there = outline(firstSide);
    const back = outline(lastSide).reverse();
    out += `<path class="shade" fill-opacity="0.6" d="M${there.join(' L')}${end ? ` ${end.far}` : ''} L${back.join(' L')} Z"/>`;
    if (start) out += `<path class="shade" fill-opacity="0.6" d="M${start.first} ${start.near} Z"/>`;
  }
  if (region) {
    const onAxis = (t) => (axis === 'x' ? [graph.X(t), graph.Y(0)] : [graph.X(0), graph.Y(t)]).map(px).join(' ');
    out += `<path class="shade strip" data-region="${num(from)},${num(to)}" style="fill-opacity:.75;stroke:none" d="M${onAxis(from)} L${outline(1).join(' L')} L${onAxis(to)} Z"/>`;
  }
  const section = (t, oval, isEnd) => `<g class="solid-section" data-at="${num(t)}" data-radius="${num(radius(t))}">`
    + `<path class="${isEnd ? 'line' : 'guide'}" fill="none" d="M${oval.first} ${oval.far}"/><path class="line" fill="none" d="M${oval.first} ${oval.near}"/></g>`;
  if (start) out += section(from, start, false);
  for (const t of sections) out += section(t, sectionOval(graph, axis, t, radius(t)), false);
  if (end) out += section(to, end, true);
  out += `<path class="curve-b" d="M${outline(-1).join(' L')}"/><path class="curve" d="M${outline(1).join(' L')}"/></g>`;
  graph.raw(out);
  return graph;
}

/**
 * One thin slice of a solid of revolution, drawn as a short cylinder from `from` to `to` along the axis: the curved side and the
 * round face that is turned towards us (at `to`). Returns the pixel points a label or a radius line needs: the centre of that face, its two
 * edge points, and the edge points of the face behind.
 */
export function discSlice(graph, { radius, axis, from, to, faceOpacity = 1 }) {
  checkSpan('discSlice', axis, from, to);
  if (!(radius > 0)) throw new Error('discSlice: the radius must be above 0');
  const behind = sectionOval(graph, axis, from, radius);
  const face = sectionOval(graph, axis, to, radius);
  graph.raw(`<g class="disc-slice" data-axis="${axis}" data-from="${num(from)}" data-to="${num(to)}" data-radius="${num(radius)}">`
    + `<path class="shade strip" fill-opacity="${faceOpacity}" d="M${behind.first} ${behind.near} L${face.last} A${px(face.rx)} ${px(face.ry)} 0 0 0 ${face.first} Z"/>`
    + `<ellipse class="shade strip" fill-opacity="${faceOpacity}" cx="${px(face.cx)}" cy="${px(face.cy)}" rx="${px(face.rx)}" ry="${px(face.ry)}"/></g>`);
  const point = (text) => text.split(' ').map(Number);
  return { centre: [face.cx, face.cy], faceEdges: [point(face.first), point(face.last)], behindEdges: [point(behind.first), point(behind.last)] };
}

/** One unit of y moves the picture this far to the right and this far up: we look down on the surface from the front. */
export const DEPTH = Object.freeze({ right: 0.35, up: 0.7 });

/**
 * A surface z = f(x, y) above a rectangle of the x, y-plane, as a mesh of curves of constant x and constant y.
 * `lines` is the number of mesh squares each way, `heightScale` what one unit of height is drawn as (1 is true scale).
 * `depth` changes the view (see DEPTH): a bigger `right` shows a cut along y more from the side.
 * `axes` gives how far to draw each axis from the origin, with the z-axis from `axes.zFrom` (default 0).
 */
export function surfacePicture({ f, x, y, lines = [8, 8], heightScale = 1, depth = DEPTH, axes, width = 600, maxHeight = 520 }) {
  const [xLow, xHigh] = x;
  const [yLow, yHigh] = y;
  if (!(xHigh > xLow) || !(yHigh > yLow) || !(heightScale > 0)) throw new Error('surfacePicture: each range must run upwards and heightScale must be above 0');
  const inUnits = ([across, away, up]) => [across + depth.right * away, up * heightScale + depth.up * away];
  const towardsEye = [depth.right, -1, depth.up]; // the one direction this rule squashes to a single point
  const surfacePoint = (u, v) => [u, v, f(u, v)];

  // ---- fit: every corner of the mesh, and the ends of the axes, inside the margins ----
  const { x: xAxis, y: yAxis, z: zAxis, zFrom = 0 } = axes;
  const DENSE = 24;
  const extent = [[xAxis, 0, 0], [0, yAxis, 0], [0, 0, zAxis], [0, 0, zFrom]].map(inUnits);
  for (let i = 0; i <= DENSE; i += 1) for (let j = 0; j <= DENSE; j += 1) extent.push(inUnits(surfacePoint(xLow + ((xHigh - xLow) * i) / DENSE, yLow + ((yHigh - yLow) * j) / DENSE)));
  const [uMin, uMax] = [Math.min(...extent.map(([u]) => u)), Math.max(...extent.map(([u]) => u))];
  const [vMin, vMax] = [Math.min(...extent.map(([, v]) => v)), Math.max(...extent.map(([, v]) => v))];
  const marginX = 58;
  const marginY = 52;
  const unit = Math.min((width - 2 * marginX) / (uMax - uMin), (maxHeight - 2 * marginY) / (vMax - vMin));
  const height = Math.round(unit * (vMax - vMin) + 2 * marginY);
  const offsetX = width / 2 - (unit * (uMin + uMax)) / 2;
  const at = (point) => { const [u, v] = inUnits(point); return [offsetX + unit * u, marginY + unit * (vMax - v)]; };
  const canvas = plane({ axes: false, grid: false, ticks: false, tickLabels: false, width, height });

  /** True when some of the surface lies between the point and the eye. */
  const isHidden = ([x0, y0, z0]) => {
    const gapAt = (t) => { // the height of the line of sight above the surface, t along it
      const [u, v] = [x0 + t * towardsEye[0], y0 + t * towardsEye[1]];
      if (u < xLow || u > xHigh || v < yLow || v > yHigh) return null;
      return z0 + (t * towardsEye[2]) / heightScale - f(u, v);
    };
    const step = (xHigh - xLow) / 200;
    let previous = null;
    for (let t = 2 * step; t <= y0 - yLow + step; t += step) {
      const gap = gapAt(t);
      if (gap === null) { previous = null; continue; }
      if (previous !== null && Math.sign(gap) !== Math.sign(previous)) return true;
      previous = gap;
    }
    return false;
  };

  /** A curve in space, drawn in runs: `seen` is the class where nothing is in front, `behind` where the surface is ('' leaves that part out). */
  const curveMarkup = (points, { seen, behind }) => {
    let out = '';
    let run = [];
    let runHidden = null;
    const flush = () => {
      const cls = runHidden ? behind : seen;
      if (run.length > 1 && cls) out += `<path class="${cls}" d="M${run.map((point) => at(point).map(px).join(' ')).join(' L')}"/>`;
    };
    for (const point of points) {
      const hidden = isHidden(point);
      if (runHidden !== null && hidden !== runHidden) { run.push(point); flush(); run = []; }
      runHidden = hidden;
      run.push(point);
    }
    flush();
    return out;
  };
  const sampled = (pointAt, from, to, samples = 160) => Array.from({ length: samples + 1 }, (_, index) => pointAt(from + ((to - from) * index) / samples));

  // ---- the mesh: squares from the back (large y) to the front, and from left to right in each row ----
  const [xCount, yCount] = lines;
  const SMOOTH = 4; // each edge of a mesh square is drawn as this many short pieces, so the mesh curves are curves
  const seenFromAbove = (u, v) => { // the upper side faces the eye when the direction to the eye points up out of the surface
    const h = 1e-4;
    const slopeX = (f(u + h, v) - f(u - h, v)) / (2 * h);
    const slopeY = (f(u, v + h) - f(u, v - h)) / (2 * h);
    return towardsEye[2] / heightScale - slopeX * towardsEye[0] - slopeY * towardsEye[1] > 0;
  };
  let mesh = `<g class="surface-mesh" data-x="${num(xLow)},${num(xHigh)}" data-y="${num(yLow)},${num(yHigh)}" data-height-scale="${num(heightScale)}">`;
  for (let j = yCount - 1; j >= 0; j -= 1) {
    for (let i = 0; i < xCount; i += 1) {
      const [u0, u1] = [i, i + 1].map((k) => xLow + ((xHigh - xLow) * k) / xCount);
      const [v0, v1] = [j, j + 1].map((k) => yLow + ((yHigh - yLow) * k) / yCount);
      const edge = (from, to) => Array.from({ length: SMOOTH }, (_, k) => surfacePoint(from[0] + ((to[0] - from[0]) * k) / SMOOTH, from[1] + ((to[1] - from[1]) * k) / SMOOTH));
      const outline = [...edge([u0, v0], [u1, v0]), ...edge([u1, v0], [u1, v1]), ...edge([u1, v1], [u0, v1]), ...edge([u0, v1], [u0, v0])];
      const upper = seenFromAbove((u0 + u1) / 2, (v0 + v1) / 2);
      mesh += `<polygon class="${upper ? 'shade' : ''}" data-side="${upper ? 'upper' : 'lower'}" style="${upper ? '' : 'fill:var(--paper);'}stroke:var(--ink-soft);stroke-width:1.2;stroke-linejoin:round" points="${outline.map((point) => at(point).map(px).join(',')).join(' ')}"/>`;
    }
  }
  mesh += '</g>';

  let axisLines = '';
  for (const [name, from, to] of [['x', [0, 0, 0], [xAxis, 0, 0]], ['y', [0, 0, 0], [0, yAxis, 0]], ['z', [0, 0, zFrom], [0, 0, zAxis]]]) {
    const [startX, startY] = at(from);
    const [tipX, tipY] = at(to);
    const length = Math.hypot(tipX - startX, tipY - startY);
    const [ux, uy] = [(tipX - startX) / length, (tipY - startY) / length];
    axisLines += `<g data-axis="${name}">${curveMarkup(sampled((t) => from.map((entry, index) => entry + t * (to[index] - entry)), 0, 1), { seen: 'axis', behind: 'guide' })}`
      + `<polygon class="arrowhead" points="${px(tipX + 10 * ux)},${px(tipY + 10 * uy)} ${px(tipX - 4 * ux - 7 * uy)},${px(tipY - 4 * uy + 7 * ux)} ${px(tipX - 4 * ux + 7 * uy)},${px(tipY - 4 * uy - 7 * ux)}"/>`
      + `<text class="svg-t alt" x="${px(tipX + 28 * ux)}" y="${px(tipY + 28 * uy + 8)}" text-anchor="middle">${name}</text></g>`;
  }
  canvas.raw(mesh).raw(axisLines);

  const api = {
    at,
    isHidden,
    /**
     * The curve in which the plane { x: c } or { y: c } cuts the surface, drawn heavy. Where the surface hides it, it is dashed.
     * `cls` is the class of the part that can be seen.
     */
    cut(planeOfCut, { cls = 'curve', behind = 'curve-b' } = {}) {
      const keys = Object.keys(planeOfCut);
      if (keys.length !== 1 || !['x', 'y'].includes(keys[0])) throw new Error('surfacePicture.cut: give one of { x: c } or { y: c }');
      const [held] = keys;
      const c = planeOfCut[held];
      const points = held === 'y' ? sampled((t) => surfacePoint(t, c), xLow, xHigh) : sampled((t) => surfacePoint(c, t), yLow, yHigh);
      canvas.raw(`<g class="surface-cut" data-held="${held}" data-value="${num(c)}">${curveMarkup(points, { seen: cls, behind })}</g>`);
      return api;
    },
    /** The point of the surface above (u, v), as a dot, with a label `dx`, `dy` pixels away. */
    point(u, v, { label: text = '', dx = 14, dy = -14, anchor = 'start' } = {}) {
      const [cx, cy] = at(surfacePoint(u, v));
      canvas.raw(`<g class="surface-point" data-point="${surfacePoint(u, v).map(num).join(',')}"><circle class="pt" cx="${px(cx)}" cy="${px(cy)}" r="7"/></g>`);
      if (text) api.text(surfacePoint(u, v), text, { dx, dy, anchor });
      return api;
    },
    /** Words beside a point of space, with an edge in the page colour so they stay readable over the mesh. */
    text(point, words, { dx = 0, dy = 0, anchor = 'middle', cls = '' } = {}) {
      const [baseX, baseY] = at(point);
      canvas.raw(`<text class="svg-t ${cls}" style="${HALO}" x="${px(baseX + dx)}" y="${px(baseY + dy)}" text-anchor="${anchor}">${label(words)}</text>`);
      return api;
    },
    raw(markup) { canvas.raw(markup); return api; },
    svg({ id, title, desc }) {
      if (!title?.trim() || !desc?.trim()) throw new Error('surfacePicture: a figure needs a title and a description');
      return canvas.svg({ id, title, desc });
    },
  };
  return api;
}
