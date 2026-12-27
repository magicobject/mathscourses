// Figures for the Momentum and impulse in two dimensions topic page
// (src/pages/courses/further-mechanics/momentum-vectors.html). Every figure is drawn by momentumTriangle()
// (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot disagree with the working on the page.
// A figure on a question carries only the question's given values: no title or description gives an answer.
import { momentumTriangle } from '../figure-lib.mjs';
import { cross, arrowSvg, dot, guideLine, pointAlong, sketch, squaredPaper, toDegrees, words } from '../figure-parts.mjs';

/** Lesson 4's sledge: the velocity before, and the change that the push gives it, in metres per second. */
export const PUSHED_SLEDGE = Object.freeze({ before: [2, 0], change: [-4, 3] });
/** Lesson 5's opening example: the masses in kilograms and the velocities in metres per second. */
export const COALESCING = Object.freeze({ massA: 2, velocityA: [4, 3], massB: 3, velocityB: [-1, 2] });

const plus = ([x1, y1], [x2, y2]) => [x1 + x2, y1 + y2];
const times = (factor, [x, y]) => [factor * x, factor * y];
const vectorData = (name, [x, y]) => ` data-vector="${name}" data-x="${x}" data-y="${y}"`;

/** The velocity before, the change drawn from its end, and the velocity after closing the triangle. */
function changeTriangleFigure(meta) {
  const { before, change } = PUSHED_SLEDGE;
  const after = plus(before, change);
  const { at, drawing } = squaredPaper({ origin: [340, 370], unit: 80, x: [-3, 3], y: [-1, 4] });
  const [start, beforeTip, afterTip] = [at([0, 0]), at(before), at(after)];
  return sketch('velocityChange', meta, 720, 470, [
    drawing,
    arrowSvg(...start, ...beforeTip, { kind: 'velocity', data: vectorData('before', before) }),
    arrowSvg(...beforeTip, ...afterTip, { kind: 'acceleration', data: vectorData('change', change) }),
    arrowSvg(...start, ...afterTip, { kind: 'velocity', data: vectorData('after', after) }),
    dot(start, 6),
    words([(start[0] + beforeTip[0]) / 2, start[1] + 34], 'u'), words([(start[0] + afterTip[0]) / 2 - 24, (start[1] + afterTip[1]) / 2 + 24], 'v'),
    words([(beforeTip[0] + afterTip[0]) / 2 + 22, (beforeTip[1] + afterTip[1]) / 2 - 14], 'I \u00f7 m', { anchor: 'start' }),
  ]);
}

/** The momentum of A, then the momentum of B from its end, and their total as the third side. */
function totalMomentumFigure(meta) {
  const { massA, velocityA, massB, velocityB } = COALESCING;
  const [momentumA, momentumB] = [times(massA, velocityA), times(massB, velocityB)];
  const total = plus(momentumA, momentumB);
  const { at, drawing } = squaredPaper({ origin: [230, 464], unit: 30, x: [-2, 12], y: [-2, 14] });
  const [start, middle, end] = [at([0, 0]), at(momentumA), at(total)];
  const arrow = (from, to, name, vector) => arrowSvg(...from, ...to, { kind: 'velocity', data: vectorData(name, vector) });
  return sketch('momentumSum', meta, 720, 544, [
    drawing, arrow(start, middle, 'A', momentumA), arrow(middle, end, 'B', momentumB), arrow(start, end, 'total', total), dot(start, 6),
    words([(start[0] + middle[0]) / 2 + 24, (start[1] + middle[1]) / 2 + 30], 'A: 8i + 6j', { anchor: 'start', small: true }),
    words([(middle[0] + end[0]) / 2 + 20, (middle[1] + end[1]) / 2 + 4], 'B: \u22123i + 6j', { anchor: 'start', small: true }),
    words([start[0] - 12, (start[1] + end[1]) / 2 - 10], 'total: 5i + 12j', { anchor: 'end', small: true }),
  ]);
}

/** The table from above: A and B moving towards one point, then the one body they make leaving it. */
function coalesceFigure(meta) {
  const { massA, velocityA, massB, velocityB } = COALESCING;
  const totalMass = massA + massB;
  const together = times(1 / totalMass, plus(times(massA, velocityA), times(massB, velocityB)));
  const [arrowScale, timeBefore] = [32, 52]; // drawing units for 1 m s^-1, and how far back along its path each particle is drawn
  const meet = [262, 90];
  const [placeA, placeB] = [velocityA, velocityB].map(([x, y]) => [meet[0] - x * timeBefore, meet[1] + y * timeBefore]);
  const [radiusA, radiusB, radiusTogether] = [13, 15, 19];
  const movement = (from, [x, y], radius, name) => {
    const direction = toDegrees(Math.atan2(y, x));
    return arrowSvg(...pointAlong(from, radius + 4, direction), ...pointAlong(from, radius + 4 + Math.hypot(x, y) * arrowScale, direction), { kind: 'velocity', data: vectorData(name, [x, y]) });
  };
  const pathLeft = (from, [x, y], radius) => guideLine(pointAlong(from, radius + 8 + Math.hypot(x, y) * arrowScale, toDegrees(Math.atan2(y, x))), meet);
  const after = [500, 230];
  return sketch('coalesce', meta, 720, 330, [
    words([24, 34], 'Before', { anchor: 'start' }), words([420, 34], 'After', { anchor: 'start' }),
    pathLeft(placeA, velocityA, radiusA), pathLeft(placeB, velocityB, radiusB), cross(meet),
    dot(placeA, radiusA), dot(placeB, radiusB), dot(after, radiusTogether),
    movement(placeA, velocityA, radiusA, 'A'), movement(placeB, velocityB, radiusB, 'B'), movement(after, together, radiusTogether, 'together'),
    words([placeA[0] - 14, placeA[1] + 46], `A, ${massA} kg`, { anchor: 'start', small: true }), words([placeB[0], placeB[1] + 46], `B, ${massB} kg`, { small: true }),
    words([after[0], after[1] + 52], `${totalMass} kg`, { small: true }), words([after[0] + 52, after[1] - 90], 'v', { anchor: 'start' }),
  ]);
}

export const FIGURES = {
  // ---- lesson 2: impulse as a vector ----
  'momentum-vectors-triangle': () => momentumTriangle({
    id: 'momentum-vectors-triangle',
    title: 'The momentum triangle for a cart that is hit by a mallet',
    desc: 'A grid with the i direction to the right and the j direction up. A dashed arrow from the origin to the point (6, 4) shows the cart’s momentum before the hit, in kilogram metres per second. A second dashed arrow from the origin to the point (−2, 10) shows its momentum after. A solid arrow from the end of the first to the end of the second shows the impulse, which is the vector (−8, 6) in newton seconds.',
    before: { x: 6, y: 4, label: 'mu' },
    after: { x: -2, y: 10, label: 'mv' },
    impulseLabel: 'I',
    step: 2,
  }),

  // ---- lesson 3: the size and direction of an impulse ----
  'momentum-vectors-components': () => momentumTriangle({
    id: 'momentum-vectors-components',
    title: 'An impulse of minus 8 i plus 6 j, with its two components and its angle',
    desc: 'A grid with the i direction to the right and the j direction up. A solid arrow from the origin points up and to the left to the point (−8, 6). A dashed line runs 8 units along the i axis to the left of the origin and a dashed line goes 6 units up from its end, making a right-angled triangle. The acute angle between the arrow and the i axis is marked as 36.9 degrees.',
    mode: 'components',
    before: { x: -8, y: 6, label: 'I' },
    legLabels: ['8', '6'],
    angleLabel: '36.9°',
    angleLabelRadius: 118,
    step: 2,
  }),

  // ---- lesson 6: the angle a path turns through ----
  'momentum-vectors-turn': () => momentumTriangle({
    id: 'momentum-vectors-turn',
    title: 'A puck’s velocity before and after, drawn from one point, with the angle between them',
    desc: 'A grid with the i direction to the right and the j direction up. Two dashed arrows start at the origin. The velocity before, u, goes to the point (5, 2). The velocity after, v, goes to the point (4, 4). The angle between the two arrows is marked as 23.2 degrees.',
    mode: 'turn',
    before: { x: 5, y: 2, label: 'u' },
    after: { x: 4, y: 4, label: 'v' },
    angleLabel: '23.2°',
    angleLabelRadius: 150,
    step: 1,
  }),
  'momentum-vectors-q-puck': () => momentumTriangle({
    id: 'momentum-vectors-q-puck',
    title: 'An ice hockey puck that is deflected through a right angle',
    desc: 'The i direction is to the right and the j direction is up. Two dashed arrows start at one point. The velocity before points along i and its speed is 24 metres per second. The velocity after points along j and its speed is 7 metres per second. The angle between the two arrows is a right angle.',
    mode: 'turn',
    before: { x: 24, y: 0, label: '24 m s^-1' },
    after: { x: 0, y: 7, label: '7 m s^-1' },
    angleLabel: '90°',
    step: 3,
    hideTickLabels: true,
  }),

  // ---- lesson 4: the velocity after a given impulse ----
  'momentum-vectors-known-direction': () => changeTriangleFigure({
    id: 'momentum-vectors-known-direction',
    title: 'The velocity of a sledge before a push, the change in its velocity, and its velocity after',
    desc: 'A grid with the i direction to the right and the j direction up. A dashed arrow u, the velocity before, goes from the origin to the point (2, 0). A dotted arrow, the impulse divided by the mass, goes from there up and to the left to the point (\u22122, 3). A dashed arrow v, the velocity after, goes from the origin to the same point and closes the triangle.',
  }),

  // ---- lesson 5: collisions in a plane ----
  'momentum-vectors-coalesce': () => coalesceFigure({
    id: 'momentum-vectors-coalesce',
    title: 'Two particles on a smooth table before they collide, and the one body they make afterwards, seen from above',
    desc: 'Two pictures side by side. Before: particle A, of mass 2 kilograms, moves up and to the right, and particle B, of mass 3 kilograms, moves up and slightly to the left, towards the same point. After: one body of mass 5 kilograms moves up and slightly to the right with velocity v. Each velocity is a dashed arrow, drawn to one scale.',
  }),
  'momentum-vectors-total': () => totalMomentumFigure({
    id: 'momentum-vectors-total',
    title: 'The momentum of A and the momentum of B drawn end to end, with their total as the third side',
    desc: 'A grid with the i direction to the right and the j direction up, in kilogram metres per second. A dashed arrow, the momentum of A, goes from the origin to the point (8, 6). The momentum of B, minus 3 i plus 6 j, goes from there to the point (5, 12). The total goes straight from the origin to the same point.',
  }),
};
