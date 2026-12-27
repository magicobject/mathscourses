// Figures for the "Variable acceleration" topic page (src/pages/courses/a-level-mechanics/kinematics-calculus.html).
// Every figure is a motion graph drawn by motionGraph() from the rule written here, so a picture can never disagree with
// its numbers. A figure on a worked example or a question carries the GIVEN rule or data only: its title and description
// never say the answer (a velocity, a time, a position), and its marks, when it has any, are points the text gives.
// Where a figure draws a particle's displacement, velocity or acceleration from a rule, the rule is also written as a
// plain function in RULES, so the unit test can read it back and check the page's numbers against it.
// The one picture that is not a graph is the journey along the line (journey.mjs), drawn from the same rules.
import { motionGraph } from '../figure-lib.mjs';
import { journey } from '../journey.mjs';

/** The rules the page's figures draw, as functions of t in seconds. */
export const RULES = {
  introDisplacement: (t) => 2 * t * t + 3 * t,
  cubicDisplacement: (t) => t ** 3 - 6 * t * t + 9 * t,
  restingDisplacement: (t) => 2 * t ** 3 - 15 * t * t + 24 * t,
  fadedDisplacement: (t) => 4 * t ** 3 - 3 * t * t + 5,
  questionDisplacement: (t) => 3 * t * t + 2 * t,
  workedAcceleration: (t) => 12 * t * t - 6 * t,
  rootAcceleration: (t) => 3 * Math.sqrt(t),
  fadedAcceleration: (t) => 4 + 3 * t * t,
  crossingVelocity: (t) => 3 * t * t - 18 * t + 15,
  fadedCrossingVelocity: (t) => 3 * t * t - 24 * t + 36,
  questionVelocity: (t) => t * t - 9,
  cyclistVelocity: (t) => 0.3 * t * t,
  flipVelocity: (t) => 2 * t * t,
  flipDisplacement: (t) => t ** 3 - 3 * t * t,
  flipFadedVelocity: (t) => 12 * t - 3 * t * t,
};

const curveGraph = ({ id, kind, rule, domain, x, y, title, desc, marks = [], shade = null, xLabelShift = {} }) => () => motionGraph({
  kind, curve: RULES[rule], domain, x, y, id, title, desc, marks, shade, xLabelShift,
});

const lineGraph = ({ id, kind, points, x, y, title, desc, marks = [], shade = null }) => () => motionGraph({
  kind, points, x, y, id, title, desc, marks, shade,
});

/** The two ends of the straight line through (t0, s0) with the given gradient, from one time to another. */
const lineThrough = ([t0, s0], gradient, start, end) => [start, end].map((t) => [t, s0 + gradient * (t - t0)]);

const SECOND_LINE = '<polyline class="curve curve-b"';
/** The graph `main` with the dashed second line of `other` drawn on it too. Both must have the same axes, so the line falls in the right place. */
function withSecondLineOf(main, other) {
  const start = other.indexOf(SECOND_LINE);
  const line = other.slice(start, other.indexOf('>', start) + 1);
  return main.replace(SECOND_LINE, () => `${line}${SECOND_LINE}`);
}

const displacementCurve = (spec) => curveGraph({ kind: 'displacement-time', ...spec });
const velocityCurve = (spec) => curveGraph({ kind: 'velocity-time', ...spec });
const accelerationCurve = (spec) => curveGraph({ kind: 'acceleration-time', ...spec });

/** The position of the particle in the worked example, in metres from where it starts: the integral of crossingVelocity from 0. */
export const crossingPosition = (t) => t ** 3 - 9 * t * t + 15 * t;

export const FIGURES = {
  // ---- lesson 1: differentiating ----
  'kinematics-calculus-intro-displacement': displacementCurve({
    id: 'kinematics-calculus-intro-displacement', rule: 'introDisplacement', domain: [0, 4], x: [0, 5, 1], y: [0, 50, 10],
    title: 'Displacement against time for a particle whose displacement is 2t squared plus 3t',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin, rises steeply and gets steeper as time goes on, for the first 4 seconds.',
  }),
  'kinematics-calculus-intro-chords': () => {
    // Each chord is drawn on a little past its two points, because the chord itself lies very close to the curve.
    const graph = (points, name, labelAt, marks) => motionGraph({
      kind: 'displacement-time', curve: RULES.introDisplacement, domain: [0, 3.2], x: [0, 4, 1], y: [0, 35, 5], tickHalo: true,
      lineLabel: 'curve', labelAt: { dx: -14, dy: 4, anchor: 'end' }, second: { points, label: name, labelAt }, marks,
      id: 'kinematics-calculus-intro-chords', title: 'Two chords of the displacement curve, before and after 2 seconds',
      desc: 'The curve of displacement against time, with the points at 1, 2 and 3 seconds marked, at 5, 14 and 27 metres. Two dashed straight lines are drawn through pairs of these points, and on a little past them. The line through the points at 1 and 2 seconds is less steep, and is labelled 9 metres per second. The line through the points at 2 and 3 seconds is steeper, and is labelled 13 metres per second.',
    });
    const points = [{ t: 1, y: 5 }, { t: 2, y: 14 }, { t: 3, y: 27 }];
    const main = graph(lineThrough([1, 5], 9, 0.5, 3.4), '9 m s^-1', { dx: -4, dy: 36, anchor: 'start' }, [...points, { t: 3.4, y: 32.2, label: '13 m s^-1', style: 'none', dx: 6, dy: -6 }]);
    return withSecondLineOf(main, graph(lineThrough([2, 14], 13, 1.2, 3.4), 'later', {}, points));
  },
  'kinematics-calculus-intro-tangent': () => motionGraph({
    kind: 'displacement-time', curve: RULES.introDisplacement, domain: [0, 3.2], x: [0, 4, 1], y: [0, 35, 5], tickHalo: true,
    lineLabel: 'curve', labelAt: { dx: -14, dy: 4, anchor: 'end' }, second: { points: lineThrough([2, 14], 11, 0.8, 3.4), label: 'tangent', labelAt: { dx: -20, dy: 40, anchor: 'start' } },
    marks: [{ t: 2, y: 14, label: '(2, 14)', dx: 16, dy: 22 }],
    id: 'kinematics-calculus-intro-tangent', title: 'The tangent to the displacement curve at 2 seconds',
    desc: 'The same curve of displacement against time, with only the point at 2 seconds, 14 metres, marked. A dashed straight line, the tangent, touches the curve there. Its gradient is the velocity at 2 seconds.',
  }),
  'kinematics-calculus-cubic-displacement': displacementCurve({
    id: 'kinematics-calculus-cubic-displacement', rule: 'cubicDisplacement', domain: [0, 5], x: [0, 6, 1], y: [0, 24, 4],
    marks: [{ t: 4, y: 4, label: '(4, 4)', dx: 14, dy: 24 }],
    title: 'Displacement against time for a particle whose displacement is a cubic in t, with the point at 4 seconds marked',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin, rises, bends over, dips back to the time axis, then rises steeply. The point where the time is 4 seconds is marked, at a displacement of 4 metres.',
  }),
  'kinematics-calculus-resting-displacement': displacementCurve({
    id: 'kinematics-calculus-resting-displacement', rule: 'restingDisplacement', domain: [0, 5], x: [0, 6, 1], y: [-20, 15, 5],
    title: 'Displacement against time for a particle that goes out, comes back past O and goes further on',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin and rises to a high point above the time axis. It then falls, crosses the time axis and falls to a low point well below it. At the right it rises again.',
  }),
  'kinematics-calculus-resting-journey': () => journey({
    id: 'kinematics-calculus-resting-journey', times: [0, 1, 4, 5], position: RULES.restingDisplacement, range: [-20, 14],
    title: 'The journey along the line: out to 11 metres, back to minus 16 metres, then forwards again',
    desc: 'A straight track measured in metres from O. Three dashed arrows above it, one below another, show the three parts of the journey. The first runs forward 11 metres, from O at time 0 to 11 at 1 second. The second runs back 27 metres, through O, to minus 16 at 4 seconds. The third runs forward 11 metres, to minus 5 at 5 seconds.',
  }),
  'kinematics-calculus-faded-displacement': displacementCurve({
    id: 'kinematics-calculus-faded-displacement', rule: 'fadedDisplacement', domain: [0, 3], x: [0, 4, 1], y: [0, 90, 10],
    title: 'Displacement against time for a particle that starts 5 metres from O',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts on the displacement axis at 5 metres, dips very slightly, then climbs steeply over the first 3 seconds.',
  }),
  'kinematics-calculus-question-displacement': displacementCurve({
    id: 'kinematics-calculus-question-displacement', rule: 'questionDisplacement', domain: [0, 5], x: [0, 6, 1], y: [0, 90, 10],
    title: 'Displacement against time for a particle that starts at O and moves away faster and faster',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin, gets steeper as time goes on, and ends at the right after 5 seconds.',
  }),

  // ---- lesson 2: integrating ----
  'kinematics-calculus-family': () => motionGraph({
    kind: 'velocity-time', curve: (t) => t * t + 3, domain: [0, 3], x: [0, 4, 1], y: [0, 14, 2], tickHalo: true,
    lineLabel: 'v = t^2 + 3', labelAt: { dx: -14, dy: 0, anchor: 'end' }, second: { curve: (t) => t * t, domain: [0, 3], label: 'v = t^2', labelAt: { dx: 12, dy: 10, anchor: 'start' } },
    marks: [{ t: 0, y: 3, label: '(0, 3)', dx: 14, dy: -20 }],
    id: 'kinematics-calculus-family', title: 'Two velocity curves with the same gradient at every time, one 3 higher than the other',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A solid curve, v = t squared + 3, starts at the marked point (0, 3) and gets steeper. A dashed curve, v = t squared, has exactly the same shape but starts at the origin, 3 lower. At every time the two curves have the same gradient.',
  }),
  'kinematics-calculus-intro-acceleration': lineGraph({
    id: 'kinematics-calculus-intro-acceleration', kind: 'acceleration-time', points: [[0, 0], [4, 8]], x: [0, 5, 1], y: [0, 10, 2],
    title: 'Acceleration against time for a particle whose acceleration is 2t',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A straight line rises from the origin to the point (4 seconds, 8 metres per second squared), so the acceleration grows steadily.',
  }),
  'kinematics-calculus-worked-acceleration': accelerationCurve({
    id: 'kinematics-calculus-worked-acceleration', rule: 'workedAcceleration', domain: [0, 2], x: [0, 3, 1], y: [-10, 40, 10],
    title: 'Acceleration against time for a particle that starts from rest at O',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A curve starts at the origin, dips a little below the time axis, then rises steeply, over the first 2 seconds.',
  }),
  'kinematics-calculus-start-acceleration': lineGraph({
    id: 'kinematics-calculus-start-acceleration', kind: 'acceleration-time', points: [[0, -2], [3, 16]], x: [0, 4, 1], y: [-4, 20, 4],
    title: 'Acceleration against time for a particle whose acceleration starts at minus 2 and grows steadily',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A straight line starts below the time axis, at an acceleration of -2, and rises steeply to the right, for 3 seconds.',
  }),
  'kinematics-calculus-falling-acceleration': lineGraph({
    id: 'kinematics-calculus-falling-acceleration', kind: 'acceleration-time', points: [[0, 4], [3, -14]], x: [0, 4, 1], y: [-16, 8, 4],
    title: 'Acceleration against time for a particle whose acceleration starts at 4 and falls steadily',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A straight line starts above the time axis, at an acceleration of 4, and falls steeply, crossing the time axis, for 3 seconds.',
  }),
  'kinematics-calculus-faded-acceleration': lineGraph({
    id: 'kinematics-calculus-faded-acceleration', kind: 'acceleration-time', points: [[0, 4], [2, 40]], x: [0, 3, 1], y: [0, 40, 10],
    title: 'Acceleration against time for a particle whose acceleration starts at 4 and rises steadily',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A straight line starts at an acceleration of 4 and rises steeply to the right, for 2 seconds.',
  }),
  'kinematics-calculus-question-root': accelerationCurve({
    id: 'kinematics-calculus-question-root', rule: 'rootAcceleration', domain: [0, 9], x: [0, 10, 1], y: [0, 10, 2],
    title: 'Acceleration against time for a particle whose acceleration grows quickly at first and then more slowly',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A curve starts at the origin, rises steeply and bends over, so that it keeps rising but flattens out, for 9 seconds.',
  }),

  // ---- lesson 3: between two times ----
  'kinematics-calculus-intro-velocity': lineGraph({
    id: 'kinematics-calculus-intro-velocity', kind: 'velocity-time', points: [[0, 1], [5, 11]], x: [0, 6, 1], y: [0, 12, 2], shade: { from: 1, to: 4 },
    title: 'Velocity against time for a particle whose velocity is 2t plus 1, with the area from 1 second to 4 seconds hatched',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A straight line rises from a velocity of 1 on the velocity axis. The area under it, between the times 1 second and 4 seconds, is hatched.',
  }),
  'kinematics-calculus-crossing-velocity': velocityCurve({
    id: 'kinematics-calculus-crossing-velocity', rule: 'crossingVelocity', domain: [0, 6], x: [0, 7, 2], y: [-15, 20, 5], shade: { from: 0, to: 6 },
    title: 'Velocity against time for a particle whose velocity falls below the time axis and then rises above it again, with the area hatched',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A curve starts above the time axis at a velocity of 15, falls below the axis to a low point, then rises above it again by 6 seconds. The regions between the curve and the time axis are hatched.',
  }),
  'kinematics-calculus-crossing-regions': velocityCurve({
    id: 'kinematics-calculus-crossing-regions', rule: 'crossingVelocity', domain: [0, 6], x: [0, 7, 1], y: [-15, 20, 5], shade: { from: 0, to: 6 },
    xLabelShift: { 1: -18, 5: 18 }, // the curve passes through these two numbers' ticks: each steps to the side it is clear on
    marks: [
      { t: 0.5, y: 5, label: '+7 m', style: 'none', dx: 26, dy: -26 },
      { t: 3, y: -6, label: '\u221232 m', style: 'none', dx: 0, dy: 20, anchor: 'middle' },
      { t: 5.5, y: 5, label: '+7 m', style: 'none', dx: -14, dy: -26, anchor: 'end' },
    ],
    title: 'The same velocity graph, with the displacement of each part on its region',
    desc: 'The velocity curve again, with the three hatched regions labelled. The region above the time axis from 0 to 1 second is labelled plus 7 metres. The region below the axis from 1 to 5 seconds is labelled minus 32 metres. The region above the axis from 5 to 6 seconds is labelled plus 7 metres.',
  }),
  'kinematics-calculus-crossing-journey': () => journey({
    id: 'kinematics-calculus-crossing-journey', times: [0, 1, 5, 6], position: crossingPosition, range: [-30, 10],
    title: 'The journey along the line: forward 7 metres, back 32 metres, forward 7 metres',
    desc: 'A straight track measured in metres from O, where the particle starts. Three dashed arrows above it, one below another, show the three parts of the journey. The first runs forward 7 metres, from O at time 0 to 7 at 1 second. The second runs back 32 metres, from 7 to minus 25 at 5 seconds. The third runs forward 7 metres, from minus 25 to minus 18 at 6 seconds.',
  }),
  'kinematics-calculus-faded-velocity': velocityCurve({
    id: 'kinematics-calculus-faded-velocity', rule: 'fadedCrossingVelocity', domain: [0, 7], x: [0, 8, 4], y: [-20, 40, 10], shade: { from: 0, to: 7 },
    title: 'Velocity against time for a particle whose velocity falls from a high start, dips below the time axis and rises again, with the area hatched',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A curve starts high above the time axis at a velocity of 36, falls below the axis to a low point, then rises above it again by 7 seconds. The regions between the curve and the time axis are hatched.',
  }),
  'kinematics-calculus-question-velocity': velocityCurve({
    id: 'kinematics-calculus-question-velocity', rule: 'questionVelocity', domain: [0, 6], x: [0, 7, 2], y: [-10, 30, 10], shade: { from: 0, to: 6 },
    title: 'Velocity against time for a particle that starts below the time axis and rises above it, with the area hatched',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A curve starts below the time axis, at a velocity of -9, rises through the axis and climbs steeply to 6 seconds. The regions between the curve and the time axis are hatched.',
  }),

  // ---- lesson 4: when the formulae stop working ----
  'kinematics-calculus-constant-velocity': lineGraph({
    id: 'kinematics-calculus-constant-velocity', kind: 'velocity-time', points: [[0, 2], [5, 17]], x: [0, 6, 1], y: [0, 18, 2],
    title: 'Velocity against time for a particle that starts at 2 metres per second with a constant acceleration',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A straight line starts at a velocity of 2 and rises steadily to the right, for 5 seconds.',
  }),
  'kinematics-calculus-falling-to-zero': lineGraph({
    id: 'kinematics-calculus-falling-to-zero', kind: 'acceleration-time', points: [[0, 6], [3, 0]], x: [0, 4, 1], y: [0, 8, 2],
    title: 'Acceleration against time for a particle whose acceleration falls steadily from 6 to 0',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A straight line starts at an acceleration of 6 and falls steadily to the time axis, which it meets after 3 seconds.',
  }),
  'kinematics-calculus-two-stage-acceleration': lineGraph({
    id: 'kinematics-calculus-two-stage-acceleration', kind: 'acceleration-time', points: [[0, 2], [4, 2], [9, -8]], x: [0, 10, 1], y: [-10, 4, 2],
    title: 'Acceleration against time for a particle: level for 4 seconds, then falling steadily',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A level line at an acceleration of 2 runs for 4 seconds. It then falls steadily, crossing the time axis, to an acceleration of -8 at 9 seconds.',
  }),
  'kinematics-calculus-two-stage-velocity': () => motionGraph({
    kind: 'velocity-time', curve: (t) => (t <= 4 ? 2 * t : 10 * t - t * t - 16), domain: [0, 8], x: [0, 9, 1], y: [0, 10, 2], tickHalo: true,
    marks: [{ t: 4, y: 8, label: '(4, 8)', dx: -14, dy: -8, anchor: 'end' }, { t: 8, y: 0, label: 'at rest', dx: -18, dy: -20, anchor: 'end' }],
    id: 'kinematics-calculus-two-stage-velocity', title: 'Velocity against time for the two stages, joined at 4 seconds',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A straight line rises from the origin to the point (4, 8), which is marked. There a curve carries on from the same point with no jump: it rises a little more, to 9 at 5 seconds, then falls to the time axis at 8 seconds, marked at rest.',
  }),
  'kinematics-calculus-faded-quadratic-acceleration': accelerationCurve({
    id: 'kinematics-calculus-faded-quadratic-acceleration', rule: 'fadedAcceleration', domain: [0, 2], x: [0, 3, 1], y: [0, 16, 4],
    title: 'Acceleration against time for a particle whose acceleration starts at 4 and grows faster and faster',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A curve starts at an acceleration of 4 and gets steeper as time goes on, for 2 seconds.',
  }),
  'kinematics-calculus-question-two-stage': lineGraph({
    id: 'kinematics-calculus-question-two-stage', kind: 'acceleration-time', points: [[0, 4], [2, 4], [8, -8]], x: [0, 9, 2], y: [-12, 8, 4],
    title: 'Acceleration against time for a particle: level for 2 seconds, then falling steadily',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A level line at an acceleration of 4 runs for 2 seconds. It then falls steadily, crossing the time axis, to an acceleration of -8 at 8 seconds.',
  }),

  // ---- flip it ----
  'kinematics-calculus-flip-velocity': velocityCurve({
    id: 'kinematics-calculus-flip-velocity', rule: 'flipVelocity', domain: [0, 4], x: [0, 5, 1], y: [0, 35, 5],
    marks: [{ t: 3, y: 18, label: '(3, 18)', dx: -14, dy: -10, anchor: 'end' }],
    title: 'Velocity against time for a particle that starts from rest, with the point at 3 seconds marked',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A curve starts at the origin, nearly flat, and gets steeper as time goes on, for 4 seconds. The point where the time is 3 seconds is marked, at a velocity of 18.',
  }),
  'kinematics-calculus-flip-displacement': displacementCurve({
    id: 'kinematics-calculus-flip-displacement', rule: 'flipDisplacement', domain: [0, 2.5], x: [0, 4, 1], y: [-6, 6, 2],
    marks: [{ t: 2, y: -4, label: 'at rest', dx: 12, dy: 28 }],
    title: 'Displacement against time for a particle that is at rest when the time is 2 seconds',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin and dips below the time axis. It reaches its lowest point where the time is 2 seconds, marked as at rest, then starts to rise again.',
  }),
  'kinematics-calculus-flip-faded-velocity': velocityCurve({
    id: 'kinematics-calculus-flip-faded-velocity', rule: 'flipFadedVelocity', domain: [0, 4], x: [0, 5, 1], y: [0, 14, 2],
    marks: [{ t: 4, y: 0, label: 'at rest', dx: -12, dy: -14, anchor: 'end' }],
    title: 'Velocity against time for a particle that starts from rest and is at rest again after 4 seconds',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A curve starts at the origin, rises to a high point, then falls back to the time axis, which it meets after 4 seconds, marked as at rest.',
  }),

  // ---- mixed review and exam style ----
  'kinematics-calculus-cyclist-velocity': velocityCurve({
    id: 'kinematics-calculus-cyclist-velocity', rule: 'cyclistVelocity', domain: [0, 10], x: [0, 11, 1], y: [0, 30, 5], shade: { from: 0, to: 10 },
    title: 'Velocity against time for a cyclist who starts from rest, with the area under the graph hatched',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A curve starts at the origin, nearly flat, and gets steeper over 10 seconds. The area under it is hatched.',
  }),
  'kinematics-calculus-exam-acceleration': lineGraph({
    id: 'kinematics-calculus-exam-acceleration', kind: 'acceleration-time', points: [[0, -30], [10, 30]], x: [0, 11, 5], y: [-30, 30, 10],
    title: 'Acceleration against time for particle P, which has an acceleration of -30 at the start',
    desc: 'A graph with time in seconds across and acceleration in metres per second squared up. A straight line starts well below the time axis, at an acceleration of -30, and rises steadily, crossing the time axis, to an acceleration of 30 at 10 seconds.',
  }),
};
