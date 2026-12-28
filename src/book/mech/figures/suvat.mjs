// Figures for the Constant acceleration topic page (src/pages/courses/a-level-mechanics/suvat.html), all drawn by
// src/book/mech/figure-lib.mjs from the numbers they show, so a picture cannot disagree with the working on the page.
// A figure for a question carries only the question's given values: an unknown is written as a letter, never a number.
// Velocity-time graphs show the velocity as a straight line (constant acceleration); a motion sketch shows velocity as a dashed arrow
// and acceleration as a dotted arrow with a double head, each pointing the way it acts, so a slowing body has them pointing opposite ways.
import { motionGraph, forceDiagram, inclinedPlane } from '../figure-lib.mjs';

/** A velocity-time graph through `points` (time in seconds, velocity in metres per second), with the given axes. */
const velocityGraph = ({ id, title, desc, points, x, y, shade = null, marks = [], rightMargin = undefined }) => motionGraph({ kind: 'velocity-time', points, x, y, shade, marks, tickHalo: true, rightMargin, id, title, desc });

/** A body moving in the positive direction while slowing: a dashed velocity arrow forwards, a dashed acceleration arrow back. */
const slowingSketch = ({ id, title, desc, bodyLabel, velocity, acceleration }) => forceDiagram({
  body: 'block', bodyLabel, id, title, desc,
  forces: [{ label: velocity, angle: 0, kind: 'velocity' }, { label: acceleration, angle: 180, kind: 'acceleration' }],
  key: true,
});

const START = { dx: 14, dy: -14 };
// a rising line would strike through a label above-right of its start, so the label goes below the line
const START_BELOW = { dx: 14, dy: 26 };
const END = { dx: -14, dy: -14, anchor: 'end' };

export const FIGURES = {
  // ---- lesson 1 ----
  'suvat-cyclist': () => velocityGraph({
    id: 'suvat-cyclist', points: [[0, 3], [4, 11]], x: [0, 5, 1], y: [0, 12, 2],
    marks: [{ t: 0, y: 3, label: 'u = 3', ...START_BELOW }, { t: 4, y: 11, label: 'v = 11', ...END }],
    title: 'A velocity-time graph: a cyclist speeding up steadily',
    desc: 'A straight line sloping upwards from 3 metres per second at time 0 to 11 metres per second at 4 seconds. The starting point is labelled u = 3 and the end point v = 11. The velocity rises by the same amount every second.',
  }),
  'suvat-braking-car': () => slowingSketch({
    id: 'suvat-braking-car', bodyLabel: 'car', velocity: 'u = 20 m s^-1', acceleration: 'a = -4 m s^-2',
    title: 'A motion sketch of a car that is braking',
    desc: 'A block labelled car, with a dashed arrow pointing forwards for its velocity, u = 20 metres per second, and a dotted double-headed arrow pointing backwards for its acceleration, a = minus 4 metres per second squared. The car stops, so its final velocity is zero. Forces are not drawn.',
  }),
  // ---- lesson 2 ----
  'suvat-motorbike': () => velocityGraph({
    id: 'suvat-motorbike', points: [[0, 6], [8, 18]], x: [0, 10, 2], y: [0, 20, 4],
    marks: [{ t: 0, y: 6, label: 'u = 6', ...START_BELOW }, { t: 8, y: 18, label: 'v', ...END }],
    title: 'A velocity-time graph: a motorbike speeding up',
    desc: 'A straight line sloping upwards from 6 metres per second at time 0 to 18 metres per second at 8 seconds. The starting point is labelled u = 6 and the end point v.',
  }),
  'suvat-tram': () => velocityGraph({
    id: 'suvat-tram', points: [[0, 4], [10, 12]], x: [0, 12, 2], y: [0, 14, 2],
    marks: [{ t: 0, y: 4, label: 'u = 4', ...START_BELOW }, { t: 10, y: 12, label: 'v = 12', ...END }],
    title: 'A velocity-time graph: a tram speeding up',
    desc: 'A straight line sloping upwards from 4 metres per second at time 0 to 12 metres per second at 10 seconds. The starting point is labelled u = 4 and the end point v = 12.',
  }),
  // ---- lesson 3 ----
  'suvat-trapezium': () => velocityGraph({
    id: 'suvat-trapezium', points: [[0, 3], [4, 11]], x: [0, 5, 1], y: [0, 12, 2], shade: { from: 0, to: 4 },
    marks: [{ t: 0, y: 3, label: 'u', ...START_BELOW }, { t: 4, y: 11, label: 'v', ...END }, { t: 4, y: 0, label: 't', dx: 12, dy: 28 }],
    title: 'The area under a velocity-time graph is a trapezium',
    desc: 'The straight line from 3 metres per second at time 0 to 11 metres per second at 4 seconds, with the region between the line and the time axis hatched. The hatched region is a trapezium. Its parallel sides are the initial velocity u and the final velocity v, and its width is the time t.',
  }),
  'suvat-car-speeds-up': () => velocityGraph({
    id: 'suvat-car-speeds-up', points: [[0, 10], [7, 18]], x: [0, 8, 1], y: [0, 20, 5], shade: { from: 0, to: 7 },
    marks: [{ t: 0, y: 10, label: 'u = 10', ...START_BELOW }, { t: 7, y: 18, label: 'v = 18', ...END }],
    title: 'A velocity-time graph: a car speeding up, with the distance hatched',
    desc: 'A straight line sloping upwards from 10 metres per second at time 0 to 18 metres per second at 7 seconds, with the area under it hatched. That area is the distance travelled.',
  }),
  'suvat-runner': () => velocityGraph({
    id: 'suvat-runner', points: [[0, 3], [18, 7]], x: [0, 20, 5], y: [0, 8, 2], shade: { from: 0, to: 18 },
    marks: [{ t: 0, y: 3, label: 'u = 3', ...START_BELOW }, { t: 18, y: 7, label: 'v = 7', ...END }],
    title: 'A velocity-time graph: a runner speeding up, with the distance hatched',
    desc: 'A straight line sloping upwards from 3 metres per second at time 0 to 7 metres per second, with the area under it hatched. The hatched area is 90 metres. The time at the end of the line is the unknown.',
  }),
  // ---- lesson 4 ----
  'suvat-two-parts': () => motionGraph({
    kind: 'velocity-time', points: [[0, 3], [4, 11]], x: [0, 5, 1], y: [0, 12, 2], shade: { from: 0, to: 4 }, tickHalo: true,
    lineLabel: 'v', second: { points: [[0, 3], [4, 3]], label: 'u' },
    marks: [{ t: 2, y: 1.5, label: 'rectangle: ut', dx: 0, dy: 4, anchor: 'middle', style: 'cross' }, { t: 3.3, y: 5, label: 'triangle', dx: 0, dy: 4, anchor: 'middle', style: 'cross' }, { t: 4, y: 11, label: 'u + at', ...END }],
    id: 'suvat-two-parts', title: 'The area under the graph is a rectangle plus a triangle',
    desc: 'The straight line from 3 metres per second at time 0 to 11 metres per second at 4 seconds, with the region under it hatched. A dashed horizontal line at the starting velocity u cuts the region in two: the part below it is a rectangle of area ut, and the part above it is a triangle, each labelled. The velocity at the end is u + at.',
  }),
  'suvat-worked-displacement': () => velocityGraph({
    id: 'suvat-worked-displacement', points: [[0, 5], [6, 17]], x: [0, 8, 2], y: [0, 20, 5], shade: { from: 0, to: 6 },
    marks: [{ t: 0, y: 5, label: 'u = 5', ...START_BELOW }, { t: 6, y: 17, label: 'v', ...END }],
    title: 'A velocity-time graph: a car with initial velocity 5 and acceleration 2',
    desc: 'A straight line sloping upwards from 5 metres per second at time 0, rising 2 metres per second every second for 6 seconds. The area under it is hatched, and the end point is labelled v.',
  }),
  'suvat-worked-square': () => velocityGraph({
    id: 'suvat-worked-square', points: [[0, 7], [3, 13]], x: [0, 4, 1], y: [0, 14, 2],
    marks: [{ t: 0, y: 7, label: 'u = 7', ...START_BELOW }, { t: 3, y: 13, label: 'v', ...END }],
    title: 'A velocity-time graph: a trolley with initial velocity 7 and acceleration 2',
    desc: 'A straight line sloping upwards from 7 metres per second at time 0, rising 2 metres per second every second. The starting point is labelled u = 7 and the end point v. The distance travelled is 30 metres.',
  }),
  'suvat-worked-last-velocity': () => velocityGraph({
    id: 'suvat-worked-last-velocity', points: [[0, 8], [20, 18]], x: [0, 25, 5], y: [0, 20, 5], shade: { from: 0, to: 20 },
    marks: [{ t: 0, y: 8, label: 'u', ...START_BELOW }, { t: 20, y: 18, label: 'v = 18', ...END }],
    title: 'A velocity-time graph: a train whose initial velocity is not given',
    desc: 'A straight line sloping upwards to 18 metres per second at 20 seconds, with the area under it hatched. The starting velocity is labelled u, because the question does not give it.',
  }),
  // ---- lesson 5 ----
  'suvat-braking-graph': () => velocityGraph({
    id: 'suvat-braking-graph', points: [[0, 20], [5, 0]], x: [0, 6, 1], y: [0, 24, 4], shade: { from: 0, to: 5 },
    marks: [{ t: 0, y: 20, label: 'u = 20', ...START }, { t: 5, y: 0, label: 'v = 0', dx: 14, dy: -14 }],
    title: 'A velocity-time graph: a car braking to a stop, with the distance hatched',
    desc: 'A straight line sloping downwards from 20 metres per second at time 0 to 0 metres per second at 5 seconds, with the triangle under it hatched. The hatched area is the stopping distance.',
  }),
  'suvat-sprinter': () => velocityGraph({
    id: 'suvat-sprinter', points: [[0, 0], [5, 8]], x: [0, 6, 1], y: [0, 10, 2], shade: { from: 0, to: 5 },
    marks: [{ t: 0, y: 0, label: 'u = 0', dx: 10, dy: -44 }, { t: 5, y: 8, label: 'v = 8', ...END }],
    title: 'A velocity-time graph: a sprinter starting from rest',
    desc: 'A straight line sloping upwards from 0 at time 0 to 8 metres per second at 5 seconds, with the triangle under it hatched. The hatched area is 20 metres.',
  }),
  // ---- lesson 6 ----
  'suvat-slope-ball': () => inclinedPlane({
    angle: 20,
    forces: [{ label: 'u = 8', angle: 0, frame: 'slope', kind: 'velocity' }, { label: 'a = -2', angle: 180, frame: 'slope', kind: 'acceleration' }],
    id: 'suvat-slope-ball', title: 'A ball rolled up a slope',
    desc: 'A block on a slope that rises to the right. A dashed arrow points up the slope for the velocity, u = 8 metres per second, and a dotted double-headed arrow points down the slope for the acceleration, a = minus 2 metres per second squared. Up the slope is positive. Forces are not drawn.',
  }),
  'suvat-slope-ball-graph': () => motionGraph({
    kind: 'displacement-time', curve: (t) => 8 * t - t * t, domain: [0, 8], x: [0, 10, 2], y: [0, 20, 4], tickHalo: true,
    lineLabel: 'ball', labelAt: { dx: -20, dy: -110, anchor: 'start' }, second: { points: [[0, 12], [8.6, 12]], label: '12 m', labelAt: { dx: -440, dy: -16, anchor: 'start' } },
    marks: [{ t: 2, y: 12, label: 't = 2, going up', dx: 14, dy: 30 }, { t: 6, y: 12, label: 't = 6, coming back', dx: 14, dy: -16 }],
    id: 'suvat-slope-ball-graph', title: 'A displacement-time graph of the ball on the slope, with the 12 metre mark',
    desc: 'A curve that starts at the origin, rises to a peak of 16 metres at 4 seconds and falls back to the time axis at 8 seconds. A dashed level line is drawn at 12 metres. The curve crosses it twice: at 2 seconds, marked going up, and at 6 seconds, marked coming back.',
  }),
  'suvat-quadratic-car': () => velocityGraph({
    id: 'suvat-quadratic-car', points: [[0, 5], [4.3426, 18.0278]], x: [0, 5, 1], y: [0, 20, 4],
    marks: [{ t: 0, y: 5, label: 'u = 5', ...START_BELOW }, { t: 4.3426, y: 18.0278, label: 'v', ...END }],
    title: 'A velocity-time graph: a car with initial velocity 5 and acceleration 3',
    desc: 'A straight line sloping upwards from 5 metres per second at time 0, rising 3 metres per second every second, for a little over 4 seconds. The starting point is labelled u = 5 and the end point v.',
  }),
  // ---- lesson 7 ----
  'suvat-train-journey': () => velocityGraph({
    rightMargin: 130,
    id: 'suvat-train-journey', points: [[0, 0], [30, 15], [90, 15], [115, 0]], x: [0, 120, 20], y: [0, 20, 5], shade: { from: 0, to: 115 },
    marks: [{ t: 30, y: 15, label: '15', dx: -10, dy: -14, anchor: 'end' }],
    title: 'A velocity-time graph for a train journey in three stages',
    desc: 'A graph that rises in a straight line from 0 to 15 metres per second at 30 seconds, stays at 15 metres per second until 90 seconds, and then falls in a straight line to 0 at 115 seconds. The area under the whole graph is hatched.',
  }),
  'suvat-catch-up': () => motionGraph({
    kind: 'displacement-time', curve: (t) => 0.75 * t * t, domain: [0, 18], x: [0, 20, 4], y: [0, 250, 50], tickHalo: true,
    lineLabel: 'motorbike', labelAt: { dx: -14, dy: -12, anchor: 'end' }, second: { points: [[0, 0], [18, 216]], label: 'car' },
    marks: [{ t: 16, y: 192, label: 'caught up', dx: -14, dy: -14, anchor: 'end' }],
    id: 'suvat-catch-up', title: 'A displacement-time graph for a motorbike starting from rest',
    desc: 'A curve that starts at the origin and bends upwards, the displacement of a motorbike that starts from rest with constant acceleration. A point on the curve at 16 seconds is marked as the place where the motorbike catches the car. The car, moving at constant velocity, is a dashed straight line from the origin that meets the curve at that point.',
  }),
  'suvat-head-start': () => motionGraph({
    kind: 'displacement-time', curve: (t) => t * t, domain: [0, 13.5], x: [0, 16, 4], y: [0, 200, 40], tickHalo: true,
    lineLabel: 'car', labelAt: { dx: -14, dy: 0, anchor: 'end' }, second: { points: [[0, 36], [14.5, 166.5]], label: 'van', labelAt: { dx: 8, dy: 22, anchor: 'start' } },
    marks: [{ t: 0, y: 36, label: '36 m', dx: 14, dy: 26 }, { t: 12, y: 144, label: 'caught up', dx: -16, dy: -14, anchor: 'end' }],
    id: 'suvat-head-start', title: 'A displacement-time graph for a car that sets off after a van',
    desc: 'The time is measured from when the car leaves O. The van is a dashed straight line that starts at 36 metres, marked 36 m, the head start, and rises steadily. The car is a curve that starts at the origin and gets steeper. The curve meets the line at 12 seconds, 144 metres from O, marked caught up.',
  }),
  // ---- flip it ----
  'suvat-flip-curve': () => motionGraph({
    kind: 'displacement-time', curve: (t) => 4 * t + 1.5 * t * t, domain: [0, 4], x: [0, 5, 1], y: [0, 40, 10], tickHalo: true,
    marks: [{ t: 2, y: 14, label: 't = 2', dx: -14, dy: -14, anchor: 'end' }],
    id: 'suvat-flip-curve', title: 'A displacement-time graph of s = 4t + 1.5t squared',
    desc: 'A curve that starts at the origin and bends upwards, for a particle with displacement s = 4t + 1.5t squared. The point at 2 seconds is marked. The curve gets steeper because the velocity keeps increasing.',
  }),
  // ---- modelling assumptions ----
  'suvat-real-braking': () => motionGraph({
    kind: 'velocity-time', curve: (t) => 20 - 0.3 * t * t, domain: [0, 8], x: [0, 10, 2], y: [0, 24, 4], tickHalo: true,
    id: 'suvat-real-braking', title: 'A velocity-time graph that is a curve',
    desc: 'A curve that starts at 20 metres per second and falls, getting steeper as time goes on, to a little under 1 metre per second at 8 seconds. Because the gradient changes, the acceleration is not constant.',
  }),
  // ---- figures for questions: given values only ----
  'suvat-q-car-stopping': () => slowingSketch({
    id: 'suvat-q-car-stopping', bodyLabel: 'car', velocity: 'u = 30 m s^-1', acceleration: '5 m s^-2',
    title: 'A motion sketch of a car braking to a stop',
    desc: 'A block labelled car, with a dashed arrow pointing forwards for its velocity, u = 30 metres per second, and a dotted double-headed arrow pointing backwards for its acceleration, 5 metres per second squared, and it slows the car. The distance travelled while braking is the unknown.',
  }),
  'suvat-q-van': () => slowingSketch({
    id: 'suvat-q-van', bodyLabel: 'van', velocity: 'u = 18 m s^-1', acceleration: 'a (slowing)',
    title: 'A motion sketch of a van that slows to a stop',
    desc: 'A block labelled van, with a dashed arrow pointing forwards for its velocity, u = 18 metres per second, and a dotted double-headed arrow pointing backwards for its acceleration, which is not given. The van stops after 6 seconds.',
  }),
  'suvat-q-toy-car': () => inclinedPlane({
    angle: 25,
    forces: [{ label: 'u = 9', angle: 0, frame: 'slope', kind: 'velocity' }, { label: '2 m s^-2', angle: 180, frame: 'slope', kind: 'acceleration' }],
    id: 'suvat-q-toy-car', title: 'A toy car pushed up a slope',
    desc: 'A block on a slope that rises to the right. A dashed arrow points up the slope for the velocity, u = 9 metres per second, and a dotted double-headed arrow points down the slope for the acceleration, 2 metres per second squared. Up the slope is positive. The angle of the slope is not needed. Forces are not drawn.',
  }),
  'suvat-take-away': () => motionGraph({
    kind: 'velocity-time', points: [[0, 3], [4, 11]], x: [0, 5, 1], y: [0, 14, 2], shade: { from: 0, to: 4 }, tickHalo: true,
    lineLabel: 'velocity', labelAt: { dx: 6, dy: 44 }, second: { points: [[0, 11], [4, 11]], label: 'v' },
    marks: [{ t: 0, y: 3, label: 'u', ...START_BELOW }, { t: 1.25, y: 8.9, label: 'triangle', dx: 0, dy: 4, anchor: 'middle', style: 'cross' }, { t: 2.6, y: 3, label: 's', dx: 0, dy: 4, anchor: 'middle', style: 'cross' }],
    id: 'suvat-take-away', title: 'The area under the graph is a large rectangle with a triangle taken away',
    desc: 'The straight line from u, 3 metres per second at time 0, to v, 11 metres per second at 4 seconds, with the region under it hatched and labelled s. A dashed horizontal line at the final velocity v is the top of a large rectangle of area vt. The part of that rectangle above the sloping line is not hatched, and is labelled triangle: it is the part to take away.',
  }),
};
