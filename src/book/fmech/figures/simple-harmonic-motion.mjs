// Figures for the Simple harmonic motion topic page (src/pages/courses/further-mechanics/simple-harmonic-motion.html).
// The graphs are motionGraphs drawn from the formulas the lessons state, and the reference circles are drawn from the
// displacements the worked examples use (the angle of each point is the inverse cosine of x over the amplitude), so a
// picture cannot disagree with its working. No figure sits on a question.
import { motionGraph, motionLine, referenceCircle, largerTextOnPhones } from '../figure-lib.mjs';
import { curveThrough, dot, fmt, guideLine, plainAxes, sketch, solidLine, surface, words } from '../figure-parts.mjs';

/** Lesson 4: amplitude 0.5 metres and omega = pi/2 radians per second (period 4 seconds). */
export const SINE_START = (t) => 0.5 * Math.sin((Math.PI / 2) * t);
export const COSINE_START = (t) => 0.5 * Math.cos((Math.PI / 2) * t);
/** Lesson 6: v^2 = omega^2 (a^2 - x^2) with omega = 2 and amplitude 0.5. */
export const SPEED_AT = (x) => 2 * Math.sqrt(Math.max(0, 0.25 - x * x));
/** The angle, in degrees below the diameter, of the point on the reference circle whose shadow is at x. */
export const lowerAngle = (x, amplitude) => -(Math.acos(x / amplitude) * 180) / Math.PI;
const twoPlaces = (degrees) => Math.round(degrees * 100) / 100;

// ---------- pictures put together in this file ----------

/** Lesson 7's motion, x = 0.5 cos 2t: the displacement, the velocity and the acceleration at time t. */
export const LESSON_SEVEN = Object.freeze({
  omega: 2,
  quantities: Object.freeze([
    Object.freeze({ name: 'x', greatest: 0.5, at: (t) => 0.5 * Math.cos(2 * t) }),
    Object.freeze({ name: 'v', greatest: 1, at: (t) => -Math.sin(2 * t) }),
    Object.freeze({ name: 'acceleration', greatest: 2, at: (t) => -2 * Math.cos(2 * t) }),
  ]),
});

/** Three graphs on one time scale, with guides where the particle is at O and where it is at an end. */
function threeGraphsFigure(meta) {
  const { omega, quantities } = LESSON_SEVEN;
  const period = (2 * Math.PI) / omega;
  const [originX, width, half, rowHeight] = [46, 596, 58, 200];
  const x = (t) => originX + (t / period) * width;
  const axisY = (index) => 134 + rowHeight * index;
  const bottom = axisY(2) + half + 16;
  const moments = [[period / 4, 'at O'], [period / 2, 'at an end']];
  return sketch('threeGraphs', meta, 720, bottom + 50, [
    moments.map(([t, name]) => [guideLine([x(t), axisY(0) - half - 6], [x(t), bottom]), words([x(t), bottom + 28], name, { small: true })]),
    quantities.map(({ name, greatest, at }, index) => [
      plainAxes({ origin: [originX, axisY(index)], width: width + 30, height: half + 8, below: half + 8, xName: 't', yName: name, originName: '' }),
      curveThrough(Array.from({ length: 97 }, (_, step) => [x((period * step) / 96), axisY(index) - (at((period * step) / 96) / greatest) * half]), 'curve'),
      moments.map(([t]) => dot([x(t), axisY(index) - (at(t) / greatest) * half], 7)),
    ]),
  ], `data-period="${fmt(period)}"`);
}

/** Lesson 8's slip: the places in metres from the wall, and the same places measured from the centre O. */
export const FROM_THE_WALL = Object.freeze({ ends: [1.4, 2.6], centre: 2, place: 1.7 });
function wallAndCentreFigure(meta) {
  const { ends: [near, far], centre, place } = FROM_THE_WALL;
  const [wallX, unit, y] = [56, 226, 130];
  const at = (metres) => wallX + metres * unit;
  const marks = [[near, '-a'], [place, `-${fmt(centre - place)}`], [centre, 'O'], [far, 'a']];
  return sketch('wallAndCentre', meta, 720, 230, [
    surface([wallX, y - 60], [wallX, y + 60], [-14, 12]), solidLine([wallX, y], [at(far) + 30, y]), solidLine([at(near), y], [at(far), y], 'curve'),
    marks.map(([metres, fromCentre]) => [solidLine([at(metres), y - 10], [at(metres), y + 10], 'tick'), words([at(metres), y - 24], metres.toFixed(1), { small: true }), words([at(metres), y + 42], fromCentre, { small: true })]),
    dot([at(place), y], 9),
    words([wallX + 14, y - 24], 'from the wall (m)', { anchor: 'start', small: true, alt: true }), words([wallX + 14, y + 42], 'from the centre (m)', { anchor: 'start', small: true, alt: true }),
  ]);
}

const DRAWN_FIGURES = {
  // ---- lesson 1: back and forth about a centre ----
  'simple-harmonic-motion-line': () => motionLine({
    id: 'simple-harmonic-motion-line',
    title: 'One particle at four moments of its motion between the two ends',
    desc: 'A horizontal line with the centre O in the middle and the two ends marked minus a and a. The particle is shown at four moments, numbered 1 to 4, while it moves from the right-hand end to the left. At 1, at the right-hand end, it is at rest and its acceleration (dotted) points left, towards O. At 2, between the right-hand end and O, it moves left (dashed) and its acceleration points left, towards O. At 3, at O, it moves left and has no acceleration. At 4, left of O, it still moves left but its acceleration now points right, towards O, so it is slowing down.',
    range: [-0.5, 0.5],
    axisLabel: 'x',
    positions: [{ at: -0.5, label: '-a' }, { at: 0.5, label: 'a' }],
    bodies: [
      { label: '1', at: 0.5, acceleration: { label: 'acc', direction: 'left' } },
      { label: '2', at: 0.22, velocity: { label: 'v', direction: 'left' }, acceleration: { label: 'acc', direction: 'left' } },
      { label: '3', at: 0, velocity: { label: 'v', direction: 'left' } },
      { label: '4', at: -0.3, velocity: { label: 'v', direction: 'left' }, acceleration: { label: 'acc', direction: 'right' } },
    ],
    key: true,
  }),

  // ---- lesson 3: the shadow of circular motion ----
  'simple-harmonic-motion-shadow': () => referenceCircle({
    id: 'simple-harmonic-motion-shadow',
    title: 'A point going round a circle, and its shadow on the diameter',
    desc: 'A dashed circle of radius a with centre O, and its horizontal diameter running from minus a to a. A point on the circle has turned through the angle omega t from the right-hand end of the diameter. A dotted line drops straight from the point to its shadow on the diameter, at x. The point moves along the circle (dashed arrow labelled a omega) and its acceleration points to O (dotted arrow labelled a omega squared). Under the diameter, the shadow’s acceleration (dotted arrow labelled omega squared x) points along the diameter towards O: it is the horizontal part of the point’s acceleration.',
    points: [{ angle: 50, shadowLabel: 'x' }],
    angleLabel: 'ωt',
    arrows: { velocity: 'aω', acceleration: 'aω^2', shadow: 'ω^2x' },
  }),

  // ---- lesson 4: sine or cosine? ----
  'simple-harmonic-motion-sine-cosine': () => motionGraph({
    id: 'simple-harmonic-motion-sine-cosine',
    title: 'Displacement against time for a start at the centre and a start at an end',
    desc: 'A graph of displacement x in metres against time t in seconds, from 0 to 8 seconds, for two particles with amplitude 0.5 metres and period 4 seconds. The solid curve, labelled sine, starts at 0 when t is 0 and rises to 0.5 at t = 1: this particle starts at the centre, moving in the positive direction. The dashed curve, labelled cosine, starts at 0.5, at an end, and falls to 0 at t = 1. Both curves repeat every 4 seconds, and both stay between minus 0.5 and 0.5.',
    kind: 'displacement-time',
    yName: 'x',
    curve: SINE_START,
    domain: [0, 8],
    x: [0, 9, 1],
    y: [-0.6, 0.6, 0.2],
    lineLabel: 'sine',
    labelAt: { dx: 8, dy: -10, anchor: 'start' },
    second: { curve: COSINE_START, domain: [0, 8], label: 'cosine', labelAt: { dx: 8, dy: -4, anchor: 'start' } },
    marks: [{ t: 0, y: 0.5, label: 'amplitude', style: 'cross' }, { t: 4, y: 0.5, label: 'one period later', style: 'cross' }],
    tickHalo: true,
  }),

  // ---- lesson 6: speed in terms of displacement ----
  'simple-harmonic-motion-speed-ellipse': () => motionGraph({
    id: 'simple-harmonic-motion-speed-ellipse',
    title: 'Velocity against displacement when v squared = 4(0.25 − x squared)',
    desc: 'A graph of velocity v in metres per second against displacement x in metres. The solid curve is the upper half of an oval, from x = minus 0.5 to x = 0.5, highest at x = 0 where v is 1. The dashed curve is the lower half, its mirror image, for the particle moving the other way. The oval meets the x axis at the two ends, minus 0.5 and 0.5, where the particle is at rest.',
    kind: 'velocity-time',
    xName: 'x',
    xUnit: 'm',
    curve: SPEED_AT,
    domain: [-0.5, 0.5],
    x: [-0.6, 0.6, 0.3],
    y: [-1.2, 1.4, 0.6],
    lineLabel: 'moving right',
    labelAt: { dx: -150, dy: -60, anchor: 'start' },
    second: { curve: (x) => -SPEED_AT(x), domain: [-0.5, 0.5], label: 'moving left', labelAt: { dx: -150, dy: 74, anchor: 'start' } },
    tickHalo: true,
  }),

  // ---- lesson 8: how long between two positions? ----
  'simple-harmonic-motion-same-side': () => referenceCircle({
    id: 'simple-harmonic-motion-same-side',
    title: 'The reference circle for moving from x = 0.1 to x = 0.4, on the same side of O',
    desc: 'A dashed circle of radius 0.5 with centre O and its horizontal diameter from minus 0.5 to 0.5. Two points below the diameter have shadows at 0.1 and 0.4. The point turns anticlockwise from the first to the second, and the arc between their two radii is labelled angle turned. The arc is small compared with a quarter turn, although the shadow covers more than half the distance from O to the end.',
    points: [{ angle: twoPlaces(lowerAngle(0.1, 0.5)), shadowLabel: '0.1' }, { angle: twoPlaces(lowerAngle(0.4, 0.5)), shadowLabel: '0.4' }],
    amplitudeLabel: '0.5',
    endLabels: ['-0.5', '0.5'],
    sweep: { label: 'angle turned' },
  }),
  'simple-harmonic-motion-opposite-sides': () => referenceCircle({
    id: 'simple-harmonic-motion-opposite-sides',
    title: 'The reference circle for moving from x = −0.2 to x = 0.3, through O',
    desc: 'A dashed circle of radius 0.5 with centre O and its horizontal diameter from minus 0.5 to 0.5. Two points below the diameter have shadows at minus 0.2, left of O, and 0.3, right of O. The point turns anticlockwise from the first to the second, passing straight below O, and the arc between their two radii is labelled angle turned.',
    points: [{ angle: twoPlaces(lowerAngle(-0.2, 0.5)), shadowLabel: '-0.2' }, { angle: twoPlaces(lowerAngle(0.3, 0.5)), shadowLabel: '0.3' }],
    amplitudeLabel: '0.5',
    endLabels: ['-0.5', '0.5'],
    sweep: { label: 'angle turned' },
  }),
};

/** Every figure on this page. The ones from figure-lib.mjs take the larger phone text (largerTextOnPhones); the ones put together here have it already. */
export const FIGURES = {
  ...Object.fromEntries(Object.entries(DRAWN_FIGURES).map(([name, draw]) => [name, () => largerTextOnPhones(draw())])),

  // ---- lesson 7: where each quantity is greatest ----
  'simple-harmonic-motion-three-graphs': () => threeGraphsFigure({
    id: 'simple-harmonic-motion-three-graphs',
    title: 'The displacement, the velocity and the acceleration against time for one period, one above the other',
    desc: 'Three graphs against time t, one above the other on the same time scale, for a particle that starts at rest at its greatest displacement. Two dashed vertical lines run through all three. At the first, marked at O, the displacement x is zero, the velocity v has its greatest size, and the acceleration is zero. At the second, marked at an end, the displacement has its greatest size, the velocity is zero, and the acceleration has its greatest size, with the opposite sign to the displacement.',
  }),

  // ---- lesson 8: distances measured from the wrong point ----
  'simple-harmonic-motion-wall': () => wallAndCentreFigure({
    id: 'simple-harmonic-motion-wall',
    title: 'The same four places measured from a wall and from the centre of the motion',
    desc: 'A line runs to the right from a wall. Above it the distances from the wall are marked, in metres: 1.4 at the nearer end, 1.7 at the point, 2.0 at the centre and 2.6 at the further end. Below it the same places are marked by their displacement from the centre O: minus a, minus 0.3, O and a, where a is the amplitude.',
  }),
};
