// Figures for the Acceleration that depends on velocity or displacement topic page
// (src/pages/courses/further-mechanics/further-kinematics.html). Each is a motionGraph (src/book/fmech/figure-lib.mjs)
// drawn from the formula the worked example finds, so the picture cannot disagree with the working. The choosing table
// of lesson 3 is an HTML table on the page, not a figure. No figure sits on a question.
import { motionGraph } from '../figure-lib.mjs';

/** Lesson 5: a = -0.4v from 15 metres per second, solved for v in terms of t. */
export const decaySpeed = (t) => 15 * Math.exp(-0.4 * t);
/** Lesson 6: the same law solved for v in terms of x: a straight line. */
export const decaySpeedByDistance = (x) => 15 - 0.4 * x;
/** Lesson 7: a = 6 - 2v from rest, solved for v in terms of t; it never reaches its limiting speed of 3. */
export const risingSpeed = (t) => 3 * (1 - Math.exp(-2 * t));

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
};
