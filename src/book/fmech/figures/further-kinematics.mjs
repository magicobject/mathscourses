// Figures for the Acceleration that depends on velocity or displacement topic page
// (src/pages/courses/further-mechanics/further-kinematics.html). Each is a motionGraph (src/book/fmech/figure-lib.mjs)
// drawn from the formula the worked example finds, so the picture cannot disagree with the working. The choosing table
// of lesson 3 is an HTML table on the page, not a figure. No figure sits on a question.
import { motionGraph } from '../figure-lib.mjs';
import { dot, fmt, guideLine, plainAxes, polygonOf, sketch, solidLine, words } from '../figure-parts.mjs';

/** Lesson 5: a = -0.4v from 15 metres per second, solved for v in terms of t. */
export const decaySpeed = (t) => 15 * Math.exp(-0.4 * t);
/** Lesson 6: the same law solved for v in terms of x: a straight line. */
export const decaySpeedByDistance = (x) => 15 - 0.4 * x;
/** Lesson 7: a = 6 - 2v from rest, solved for v in terms of t; it never reaches its limiting speed of 3. */
export const risingSpeed = (t) => 3 * (1 - Math.exp(-2 * t));

/** Lesson 2: v = 2x + 1, whose gradient is not the acceleration. */
export const speedByDistance = (x) => 2 * x + 1;

/** The line v = 2x + 1 with its gradient triangle from x = 3: 2 metres per second more for each metre. */
function gradientFigure(meta) {
  const [origin, metre, speedUnit] = [[90, 400], 118, 33];
  const at = (x, v) => [origin[0] + x * metre, origin[1] - v * speedUnit];
  const [point, across, next] = [at(3, speedByDistance(3)), at(4, speedByDistance(3)), at(4, speedByDistance(4))];
  return sketch('speedByDistance', meta, 720, 450, [
    plainAxes({ origin, width: 580, height: 330, xName: 'x (m)', yName: 'v (m s^-1)' }),
    guideLine(at(3, 0), point), guideLine(at(0, speedByDistance(3)), point),
    words([point[0], origin[1] + 32], '3', { small: true }), words([origin[0] - 14, point[1] + 8], '7', { anchor: 'end', small: true }),
    solidLine([point[0], origin[1] - 7], [point[0], origin[1] + 7], 'tick'), solidLine([origin[0] - 7, point[1]], [origin[0] + 7, point[1]], 'tick'),
    solidLine(at(0, speedByDistance(0)), at(4.3, speedByDistance(4.3)), 'curve'),
    solidLine(point, across, 'line'), solidLine(across, next, 'line'),
    words([(point[0] + across[0]) / 2 + 6, across[1] + 34], '1 m', { small: true }), words([across[0] + 14, (across[1] + next[1]) / 2 + 10], '2 m s^-1', { anchor: 'start', small: true }),
    dot(point, 8),
  ], `data-point="3,${fmt(speedByDistance(3))}" data-gradient="${fmt(speedByDistance(4) - speedByDistance(3))}"`);
}

export const FIGURES = {
  // ---- lesson 5: acceleration in terms of velocity, finding time ----
  'further-kinematics-decay-time': () => motionGraph({
    id: 'further-kinematics-decay-time',
    title: 'Speed against time when a = −0.4v, starting at 15 metres per second',
    desc: 'A graph of speed v in metres per second against time t in seconds. The curve starts at 15 when t is 0 and falls more and more slowly, getting closer to the t axis without ever reaching it. The steeper the curve, the larger the speed, because the slowing down is 0.4 times the speed.',
    kind: 'velocity-time',
    curve: decaySpeed,
    domain: [0, 9],
    x: [0, 10, 1],
    y: [0, 16, 5],
    marks: [{ t: 0, y: 15, label: '15' }],
    tickHalo: true,
  }),

  // ---- lesson 6: acceleration in terms of velocity, finding distance ----
  'further-kinematics-decay-distance': () => motionGraph({
    id: 'further-kinematics-decay-distance',
    title: 'Speed against distance for the same law, a = −0.4v',
    desc: 'A graph of speed v in metres per second against displacement x in metres. It is a straight line starting at 15 when x is 0 and falling steadily to 0 when x is 37.5: the speed drops by 0.4 metres per second for every metre travelled.',
    kind: 'velocity-time',
    xName: 'x',
    xUnit: 'm',
    points: [[0, 15], [37.5, 0]],
    x: [0, 40, 10],
    y: [0, 16, 5],
    tickHalo: true,
  }),

  // ---- lesson 7: the starting conditions, and a limiting speed ----
  'further-kinematics-limit': () => motionGraph({
    id: 'further-kinematics-limit',
    title: 'Speed against time when a = 6 − 2v, starting from rest',
    desc: 'A graph of speed v in metres per second against time t in seconds. The solid curve starts at 0 and rises steeply, then levels off. A dashed horizontal line at v = 3 is the limiting speed: the curve gets closer and closer to it but never reaches it.',
    kind: 'velocity-time',
    curve: risingSpeed,
    domain: [0, 3],
    x: [0, 3.5, 0.5],
    y: [0, 4, 1],
    lineLabel: 'v',
    labelAt: { dx: -10, dy: 26, anchor: 'end' },
    second: { curve: () => 3, domain: [0, 3], label: 'limit' },
    tickHalo: true,
  }),

  // ---- lesson 2: the gradient of v against x is not the acceleration ----
  'further-kinematics-gradient': () => gradientFigure({
    id: 'further-kinematics-gradient',
    title: 'Speed against distance for v = 2x + 1, with the gradient at x = 3',
    desc: 'A graph of speed v in metres per second against distance x in metres: a straight line rising from 1 on the v axis. The point where x is 3 and v is 7 is marked, with dashed lines to both axes. From that point a triangle goes 1 metre across and 2 metres per second up to meet the line again.',
  }),
};
