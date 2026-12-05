// The geometry behind argand()'s loci drawing (circle, ray, line, wedge, shaded regions): plain functions on graph units, no SVG,
// so they can be tested on their own. Design: docs/further-pure-engine-design.md ("E4").
//
// A "rect" is { xMin, xMax, yMin, yMax }, the picture's axis ranges. Everything drawn is clipped to it by arithmetic, never by a clip
// path, so a figure still has no ids except the ones made from the caller's `id`.

const EPSILON = 1e-9;
const TURN = 2 * Math.PI;

export const rectCorners = ({ xMin, xMax, yMin, yMax }) => [[xMin, yMin], [xMax, yMin], [xMax, yMax], [xMin, yMax]];

export const isInside = ([x, y], { xMin, xMax, yMin, yMax }, tolerance = EPSILON) =>
  x >= xMin - tolerance && x <= xMax + tolerance && y >= yMin - tolerance && y <= yMax + tolerance;

/**
 * The part of the path (x0, y0) + t (dx, dy), for t from tLow to tHigh (either may be infinite), that lies inside `rect`
 * (Liang-Barsky). Returns [t0, t1], or null when nothing of it is inside.
 */
export function clipParametric(x0, y0, dx, dy, tLow, tHigh, { xMin, xMax, yMin, yMax }) {
  let t0 = tLow;
  let t1 = tHigh;
  for (const [p, q] of [[-dx, x0 - xMin], [dx, xMax - x0], [-dy, y0 - yMin], [dy, yMax - y0]]) {
    if (Math.abs(p) < EPSILON) {
      if (q < 0) return null; // parallel to this edge and outside it
    } else {
      const t = q / p;
      if (p < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; }
    }
  }
  return t1 - t0 < EPSILON ? null : [t0, t1];
}

/** Keep the part of a polygon where a*x + b*y >= c when `sign` is 1, or <= c when it is -1 (Sutherland-Hodgman, one edge). */
export function clipPolygonToHalfPlane(points, a, b, c, sign) {
  const side = ([x, y]) => sign * (a * x + b * y - c);
  const kept = [];
  points.forEach((current, index) => {
    const previous = points[(index + points.length - 1) % points.length];
    const sideCurrent = side(current);
    const sidePrevious = side(previous);
    if ((sideCurrent >= 0) !== (sidePrevious >= 0)) {
      const share = sidePrevious / (sidePrevious - sideCurrent);
      kept.push([previous[0] + share * (current[0] - previous[0]), previous[1] + share * (current[1] - previous[1])]);
    }
    if (sideCurrent >= 0) kept.push(current);
  });
  return kept;
}

/** A polygon cut to the picture's rectangle. Returns [] when nothing is left. */
export function clipPolygonToRect(points, { xMin, xMax, yMin, yMax }) {
  let clipped = points;
  for (const [a, b, c, sign] of [[1, 0, xMin, 1], [1, 0, xMax, -1], [0, 1, yMin, 1], [0, 1, yMax, -1]]) {
    if (clipped.length === 0) break;
    clipped = clipPolygonToHalfPlane(clipped, a, b, c, sign);
  }
  return clipped.length < 3 ? [] : clipped;
}

/** The side of the line a*x + b*y = c where a*x + b*y > c (sign 1) or < c (sign -1), as a polygon inside the rectangle ([] if none). */
export function halfPlanePolygon(a, b, c, sign, rect) {
  const region = clipPolygonToHalfPlane(rectCorners(rect), a, b, c, sign);
  return region.length < 3 ? [] : region;
}

/** The disc (the circle and its inside) as a polygon of `samples` points, cut to the rectangle. */
export function discPolygon(centreX, centreY, radius, rect, samples = 240) {
  const points = Array.from({ length: samples }, (_, index) => {
    const angle = (TURN * index) / samples;
    return [centreX + radius * Math.cos(angle), centreY + radius * Math.sin(angle)];
  });
  return clipPolygonToRect(points, rect);
}

/**
 * The parts of the circle that lie inside the rectangle. Returns { full: true } when all of it does, otherwise { arcs: [[from, to], ...] },
 * each arc running anticlockwise from angle `from` to angle `to` (radians, to > from); the list is empty when none of the circle is inside.
 */
export function circleArcsInRect(centreX, centreY, radius, rect) {
  const { xMin, xMax, yMin, yMax } = rect;
  const crossings = [];
  for (const x of [xMin, xMax]) {
    const cosine = (x - centreX) / radius;
    if (Math.abs(cosine) <= 1) { const angle = Math.acos(cosine); crossings.push(angle, -angle); }
  }
  for (const y of [yMin, yMax]) {
    const sine = (y - centreY) / radius;
    if (Math.abs(sine) <= 1) { const angle = Math.asin(sine); crossings.push(angle, Math.PI - angle); }
  }
  const at = (angle) => [centreX + radius * Math.cos(angle), centreY + radius * Math.sin(angle)];
  const sorted = [...new Set(crossings.map((angle) => Math.round((((angle % TURN) + TURN) % TURN) * 1e9) / 1e9))].sort((first, second) => first - second);
  if (sorted.length === 0) return isInside(at(0), rect) ? { full: true } : { arcs: [] };
  const arcs = [];
  sorted.forEach((from, index) => {
    const to = index + 1 < sorted.length ? sorted[index + 1] : sorted[0] + TURN;
    if (to - from < EPSILON || !isInside(at((from + to) / 2), rect, 1e-7)) return;
    const last = arcs[arcs.length - 1];
    if (last && Math.abs(last[1] - from) < EPSILON) last[1] = to; else arcs.push([from, to]);
  });
  // The last arc runs on into the first (one turn later): they are one arc.
  if (arcs.length > 1 && Math.abs(arcs[arcs.length - 1][1] - TURN - arcs[0][0]) < EPSILON) {
    arcs[0][0] = arcs[arcs.length - 1][0] - TURN;
    arcs.pop();
  }
  // A ring that runs (all but) all the way round is the whole circle: as one arc its start and end would be the same point, and SVG draws nothing.
  if (arcs.length === 1 && arcs[0][1] - arcs[0][0] >= TURN - 1e-6) return { full: true };
  return { arcs };
}

/** True when every corner of the rectangle is inside the circle, so the rectangle lies wholly inside the disc. */
export const rectInsideCircle = (centreX, centreY, radius, rect) => rectCorners(rect).every(([x, y]) => Math.hypot(x - centreX, y - centreY) < radius);

/** The region between two rays from (fromX, fromY), turning anticlockwise from angle `start` to angle `end`, cut to the rectangle. */
export function wedgePolygon(fromX, fromY, start, end, rect) {
  const reach = 2 * (Math.hypot(rect.xMax - rect.xMin, rect.yMax - rect.yMin) + Math.hypot(fromX - rect.xMin, fromY - rect.yMin) + Math.hypot(fromX - rect.xMax, fromY - rect.yMax));
  const steps = Math.max(2, Math.ceil((end - start) / (Math.PI / 12)));
  const points = [[fromX, fromY]];
  for (let step = 0; step <= steps; step += 1) {
    const angle = start + ((end - start) * step) / steps;
    points.push([fromX + reach * Math.cos(angle), fromY + reach * Math.sin(angle)]);
  }
  return clipPolygonToRect(points, rect);
}
