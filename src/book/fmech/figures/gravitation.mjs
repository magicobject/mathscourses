// Figures for the Newton's law of gravitation topic page (src/pages/courses/further-mechanics/gravitation.html).
// The planet pictures are planetLine() with the body drawn at its distance in planet radii, the work graph is forceGraph()
// drawn from the pull of the Earth on a 1 kg mass (the same law the page states), and the orbit is circleFromAbove().
// No figure sits on a question.
import { circleFromAbove, forceGraph, planetLine } from '../figure-lib.mjs';
import { curveThrough, dot, fmt, guideLine, plainAxes, sketch, solidLine, words } from '../figure-parts.mjs';

/** The Earth on this page: radius in millions of metres, and g at the surface. */
export const EARTH_RADIUS_MILLIONS = 6.4;
export const EARTH_G = 9.8;
/** The pull of the Earth, in newtons, on a 1 kg mass at x million metres from the centre: g R^2 / x^2. */
export const PULL_ON_ONE_KILOGRAM = (x) => (EARTH_G * EARTH_RADIUS_MILLIONS ** 2) / (x * x);

// ---------- pictures put together in this file ----------

/** Three launches from the surface: the square of the launch speed divided by 2gR, so 1 is the escape speed. */
export const LAUNCHES = Object.freeze({ above: 1.4, escape: 1, below: 0.7 });
/** The square of the speed, divided by 2gR, at a distance of `radii` planet radii from the centre. */
export const squaredSpeedAt = (launch, radii) => launch - 1 + 1 / radii;

/** The square of the speed against the distance from the centre for the three launches. */
function escapeFigure(meta) {
  const { above, escape, below } = LAUNCHES;
  const [originX, originY, unitX, unitY, farthest] = [146, 366, 88, 200, 6];
  const at = (launch, radii) => [originX + radii * unitX, originY - squaredSpeedAt(launch, radii) * unitY];
  const greatest = 1 / (1 - below);
  const curve = (launch, end, cls, name) => `<g data-launch="${name}">${curveThrough(Array.from({ length: 81 }, (_, step) => at(launch, 1 + ((end - 1) * step) / 80)), cls)}</g>`;
  const levelY = originY - (above - 1) * unitY;
  const key = [['curve', 'above the escape speed'], ['curve-b', 'at the escape speed'], ['curve-c', 'below the escape speed']];
  return sketch('escapeGraph', meta, 720, 576, [
    plainAxes({ origin: [originX, originY], width: farthest * unitX + 14, height: 300, xName: 'x', yName: 'v^2' }),
    guideLine([originX, levelY], [originX + farthest * unitX, levelY]), words([originX - 12, levelY + 8], 'u^2 - 2gR', { anchor: 'end', small: true }),
    solidLine([originX + unitX, originY - 7], [originX + unitX, originY + 7], 'tick'), words([originX + unitX, originY + 34], 'R', { small: true }),
    curve(above, farthest, 'curve', 'above'), curve(escape, farthest, 'curve-b', 'escape'), curve(below, greatest, 'curve-c', 'below'),
    dot(at(below, greatest), 8), words([at(below, greatest)[0], originY + 34], 'greatest distance', { small: true }),
    key.map(([cls, name], index) => [curveThrough([[originX, originY + 88 + 40 * index], [originX + 80, originY + 88 + 40 * index]], cls), words([originX + 100, originY + 96 + 40 * index], name, { anchor: 'start', small: true })]),
  ], `data-greatest="${fmt(greatest)}" data-level="${fmt(above - 1)}"`);
}

export const FIGURES = {
  // ---- lesson 1: the inverse square law ----
  'gravitation-planet': () => planetLine({
    id: 'gravitation-planet',
    title: 'A body outside a planet, at distance x from the centre, pulled towards the centre',
    desc: 'A planet drawn as a circle with its centre O marked and its radius labelled R. A straight line runs from O out to the right, through the surface. A body A sits on the line 3 radii from O; a dimension line under it, from O to A, is labelled x, the distance from the centre. A solid force arrow from A points back towards O and is labelled k over x squared, the pull of the planet. An arrow at the top says the positive direction is away from O.',
    radiusLabel: 'R',
    bodies: [{ at: 3, label: 'A', distanceLabel: 'x', force: 'k/x^2' }],
  }),

  // ---- lesson 3: rising a long way ----
  'gravitation-rising': () => planetLine({
    id: 'gravitation-rising',
    title: 'A body leaving the surface at speed u, and later at distance x moving at speed v',
    desc: 'A planet drawn as a circle with centre O and radius R, and a line from O out to the right. The body is shown twice. On the surface, at distance R from O, it moves outwards (dashed arrow labelled u). Further out, at distance x from O (a dimension line under the line), it still moves outwards (dashed arrow labelled v), and a solid force arrow labelled m g R squared over x squared points back towards O. An arrow at the top says the positive direction is away from O, so the pull is negative.',
    radiusLabel: 'R',
    bodies: [
      { at: 1, velocity: { label: 'u', direction: 'out' } },
      { at: 4.4, distanceLabel: 'x', force: 'mgR^2/x^2', velocity: { label: 'v', direction: 'out' } },
    ],
  }),

  // ---- lesson 6: work against the pull, the area under the force graph ----
  'gravitation-work': () => forceGraph({
    id: 'gravitation-work',
    against: 'distance',
    xUnit: 'Mm',
    rightMargin: 124,
    curve: PULL_ON_ONE_KILOGRAM,
    domain: [EARTH_RADIUS_MILLIONS, 24],
    x: [0, 24, 4],
    y: [0, 10, 2],
    shade: { from: EARTH_RADIUS_MILLIONS, to: 2 * EARTH_RADIUS_MILLIONS },
    marks: [
      { t: EARTH_RADIUS_MILLIONS, y: EARTH_G, label: 'surface', style: 'point' },
      { t: 2 * EARTH_RADIUS_MILLIONS, y: PULL_ON_ONE_KILOGRAM(2 * EARTH_RADIUS_MILLIONS), label: '2R', style: 'point' },
    ],
    title: 'The pull of the Earth on a 1 kg mass against its distance from the centre, with the work from R to 2R hatched',
    desc: 'A graph of force in newtons against distance x from the centre of the Earth, in megametres (Mm, millions of metres). The curve starts at 9.8 newtons at the surface, x = 6.4, and falls steeply, to 2.45 newtons at x = 12.8 (2R) and about 0.7 newtons at x = 24. The area under the curve from x = 6.4 to x = 12.8 is hatched: the work done against the pull in lifting the mass from the surface to 2R, which is about half of the rectangle 9.8 newtons high over the same distance.',
  }),

  // ---- lesson 7: a circular orbit ----
  'gravitation-orbit': () => circleFromAbove({
    id: 'gravitation-orbit',
    title: 'A satellite in a circular orbit of radius x, with the pull of the planet towards the centre',
    desc: 'A dashed circle seen from above with its centre O, the centre of the planet, and its radius labelled x. The satellite is on the circle, moving along the tangent (dashed arrow labelled v). Two arrows from the satellite point to O: a solid force arrow, the pull of the planet, labelled m g R squared over x squared, and a dotted acceleration arrow labelled v squared over x.',
    radiusLabel: 'x',
    speedLabel: 'v',
    forces: [{ label: 'mgR^2/x^2' }],
    accelerationLabel: 'v^2/x',
  }),

  // ---- lesson 5: escape speed ----
  'gravitation-escape': () => escapeFigure({
    id: 'gravitation-escape',
    title: 'The square of the speed against the distance from the centre of the planet for three launch speeds',
    desc: 'A graph of v squared against the distance x from the centre, starting at x equals R, the surface. Three curves fall as x grows, each less and less steeply. A dotted curve, launched below the escape speed, meets the x axis at a marked point, the greatest distance. A dashed curve, launched at the escape speed, gets closer and closer to the axis and never meets it. A solid curve, launched above the escape speed, levels off towards a dashed horizontal line at u squared minus 2 g R, for the solid curve\u2019s launch speed u, which is above the axis.',
  }),
};
