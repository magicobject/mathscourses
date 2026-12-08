// Figures for the Further Pure "Simple harmonic motion and damping" page
// (src/pages/courses/further-pure/shm-damping.html).
//
// Every curve is a solution that test-unit/further-shm-damping.test.mjs checks against its differential equation by solving the
// equation numerically (Runge-Kutta), so a wrong curve could not agree with the equation it is drawn for. The first three are lesson
// pictures and may give the numbers; the fourth belongs to a question, so its title and description say what the curve does and
// never what kind of roots it has.
//   1. x'' = -9x, the motion x = 3 cos 3t + 4 sin 3t: amplitude 5, period 2 pi / 3, with two successive maxima marked.
//   2. x'' + c x' + 4x = 0 for c = 2, 4 and 5 (light, critical and heavy damping), all starting at x = 1 from rest.
//   3. x'' + 2x' + 10x = 0, the motion x = e^(-t)(2 cos 3t + sin 3t), inside its envelope x = +/- sqrt(5) e^(-t).
//   4. A solution x = 4 e^(-0.3t) cos 2t of x'' + 0.6x' + 4.09x = 0 (question figure: which kind of roots?).
import { plane } from '../../alevel/figure-lib.mjs';

/** The motion 3 cos 3t + 4 sin 3t of x'' = -9x. */
export const shmMotion = (t) => 3 * Math.cos(3 * t) + 4 * Math.sin(3 * t);
export const SHM_AMPLITUDE = 5;
export const SHM_PERIOD = (2 * Math.PI) / 3;
/** The first time x is at its maximum: 3 cos 3t + 4 sin 3t = 5 cos(3t - alpha) with tan(alpha) = 4/3. */
export const SHM_FIRST_MAXIMUM_TIME = Math.atan2(4, 3) / 3;

/** The three motions of x'' + c x' + 4x = 0 that start at x = 1 from rest, for c = 2 (light), c = 4 (critical) and c = 5 (heavy). */
export const lightFromRest = (t) => Math.exp(-t) * (Math.cos(Math.sqrt(3) * t) + Math.sin(Math.sqrt(3) * t) / Math.sqrt(3));
export const criticalFromRest = (t) => (1 + 2 * t) * Math.exp(-2 * t);
export const heavyFromRest = (t) => (4 * Math.exp(-t) - Math.exp(-4 * t)) / 3;

/** The motion e^(-t)(2 cos 3t + sin 3t) of x'' + 2x' + 10x = 0, and the envelope sqrt(5) e^(-t) that holds it in. */
export const lightMotion = (t) => Math.exp(-t) * (2 * Math.cos(3 * t) + Math.sin(3 * t));
export const lightEnvelope = (t) => Math.sqrt(5) * Math.exp(-t);

/** The question figure: x = 4 e^(-0.3t) cos 2t. */
export const questionMotion = (t) => 4 * Math.exp(-0.3 * t) * Math.cos(2 * t);

export const FIGURES = {
  // ---- lesson 1: the motion of x'' = -9x ----
  'shm-damping-shm': () => {
    const graph = plane({ xmin: -0.5, xmax: 5, ymin: -6, ymax: 6, xstep: 0.5, ystep: 2, xlabel: 't', ylabel: 'x' });
    graph.curve(shmMotion, { from: 0, to: 5 });
    graph.point(0, 3, { label: '(0, 3)', dx: 14, dy: -10 });
    graph.point(SHM_FIRST_MAXIMUM_TIME, SHM_AMPLITUDE, { label: '(0.31, 5)', dx: 12, dy: -14 });
    graph.point(SHM_FIRST_MAXIMUM_TIME + SHM_PERIOD, SHM_AMPLITUDE, { label: '(2.40, 5)', dx: 12, dy: -14 });
    return graph.svg({
      id: 'shm-damping-shm',
      title: 'The motion x equals 3 cos 3t plus 4 sin 3t of simple harmonic motion, with two successive maxima of height 5 marked',
      desc: 'A graph with t from minus a half to 5 and x from minus 6 to 6. A smooth wave starts at the dot at 0, 3, rises to its first maximum at the dot at 0.31, 5, falls through the t-axis to a minimum of minus 5, and rises again to a second maximum at the dot at 2.40, 5. The swings are the same size every time, five above and five below the axis, and the distance between the two maxima is the period, about 2.09.',
    });
  },
  // ---- lesson 4: light, critical and heavy damping, all released from rest at x = 1 ----
  'shm-damping-three-cases': () => {
    const graph = plane({ xmin: -0.5, xmax: 6, ymin: -0.5, ymax: 1.5, xstep: 0.5, ystep: 0.5, xlabel: 't', ylabel: 'x' });
    graph.curve(lightFromRest, { from: 0, to: 6 });
    graph.curve(criticalFromRest, { cls: 'curve-b', from: 0, to: 6 });
    graph.curve(heavyFromRest, { cls: 'curve-c', from: 0, to: 6 });
    graph.point(0, 1, { label: '(0, 1)', dx: 14, dy: -10 });
    graph.text(2.3, 0.8, 'dotted: c = 5', { anchor: 'start' });
    graph.text(2.3, 0.62, 'dashed: c = 4', { anchor: 'start' });
    graph.text(3.0, -0.28, 'solid: c = 2', { anchor: 'start' });
    return graph.svg({
      id: 'shm-damping-three-cases',
      title: 'Three solutions of the equation x double-prime plus c times x-prime plus 4x equals 0, for c equal to 2, 4 and 5, all starting at the point 0, 1 from rest',
      desc: 'A graph with t from minus a half to 6 and x from minus a half to 1.5. Three curves start at the dot at 0, 1 with zero slope. The solid curve, for c equal to 2, falls through the t-axis, dips below it and then rises across it again, swinging to and fro with smaller and smaller swings. The dashed curve, for c equal to 4, falls smoothly to the axis and gets closer and closer to it without ever crossing it. The dotted curve, for c equal to 5, also falls without crossing, but it stays above the dashed curve, so it reaches the axis more slowly.',
    });
  },
  // ---- lesson 3: light damping inside an envelope ----
  'shm-damping-light-envelope': () => {
    const graph = plane({ xmin: -0.5, xmax: 5, ymin: -2.5, ymax: 2.5, xstep: 0.5, ystep: 0.5, xlabel: 't', ylabel: 'x' });
    graph.curve(lightEnvelope, { cls: 'curve-c', from: 0, to: 5 });
    graph.curve((t) => -lightEnvelope(t), { cls: 'curve-c', from: 0, to: 5 });
    graph.curve(lightMotion, { from: 0, to: 5 });
    graph.point(0, 2, { label: '(0, 2)', dx: 14, dy: -10 });
    graph.text(2.2, 1.5, 'x = e^(-t)(2cos 3t + sin 3t)', { anchor: 'start' });
    return graph.svg({
      id: 'shm-damping-light-envelope',
      title: 'The motion x equals e to the minus t times 2 cos 3t plus sin 3t, between the curves x equals plus and minus the square root of 5 times e to the minus t',
      desc: 'A graph with t from minus a half to 5 and x from minus 2.5 to 2.5. Two dotted curves, one above the axis and one below it, start at about 2.24 and minus 2.24 and close in on the t-axis. The solid curve starts at the dot at 0, 2, rises a little, then oscillates about the axis, touching each dotted curve in turn, with its swings shrinking towards zero. It crosses the axis about every 1.05 units of time, which is half of the time for one full swing.',
    });
  },
  // ---- lesson 2, question: which kind of roots? (nothing in the picture says) ----
  'shm-damping-which-case': () => {
    const graph = plane({ xmin: -0.5, xmax: 8, ymin: -4.5, ymax: 4.5, xstep: 1, ystep: 1, xlabel: 't', ylabel: 'x' });
    graph.curve(questionMotion, { from: 0, to: 8 });
    graph.point(0, 4, { label: '(0, 4)', dx: 14, dy: -10 });
    return graph.svg({
      id: 'shm-damping-which-case',
      title: 'The displacement of an oscillator against time, starting at the point 0, 4',
      desc: 'A graph with t from minus a half to 8 and x from minus 4.5 to 4.5. A curve starts at the dot at 0, 4 and falls through the t-axis, then goes below it and comes back up through it, and keeps swinging above and below the axis. Each swing is smaller than the one before, so the curve settles towards the axis.',
    });
  },
};
