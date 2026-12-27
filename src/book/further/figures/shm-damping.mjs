// Figures for the Further Pure "Simple harmonic motion and damping" page
// (src/pages/courses/further-pure/shm-damping.html).
//
// Every curve is a solution that test-unit/further-shm-damping.test.mjs checks against its differential equation by solving the
// equation numerically (Runge-Kutta), so a wrong curve could not agree with the equation it is drawn for. All but one are lesson
// pictures and may give the numbers; "which-case" belongs to a question, so its title and description say what the curve does and
// never what kind of roots it has.
//   1. x'' = -9x, the motion x = 3 cos 3t + 4 sin 3t: amplitude 5, period 2 pi / 3, with two successive maxima marked.
//   2. x'' + b x' + 4x = 0 for b = 2, 4 and 5 (light, critical and heavy damping), all starting at x = 1 from rest.
//   3. x'' + 2x' + 10x = 0, the motion x = e^(-t)(2 cos 3t + sin 3t), inside its envelope x = +/- sqrt(5) e^(-t).
//   4. A solution x = 4 e^(-0.3t) cos 2t of x'' + 0.6x' + 4.09x = 0 (question figure: which kind of roots?).
//   The other pictures: the body on its line (the acceleration points back to O on both sides; what is greatest where), a crossing and
//   a push with critical damping, a forced motion with its steady state, and resonance.
import { plane } from '../../alevel/figure-lib.mjs';
import { numbersAtEdges } from '../graph-marks.mjs';

/** The motion 3 cos 3t + 4 sin 3t of x'' = -9x. */
export const shmMotion = (t) => 3 * Math.cos(3 * t) + 4 * Math.sin(3 * t);
export const SHM_AMPLITUDE = 5;
export const SHM_PERIOD = (2 * Math.PI) / 3;
/** The first time x is at its maximum: 3 cos 3t + 4 sin 3t = 5 cos(3t - alpha) with tan(alpha) = 4/3. */
export const SHM_FIRST_MAXIMUM_TIME = Math.atan2(4, 3) / 3;

/** Where the upright amplitude arrow stands: at a time when the curve is below the axis. */
export const AMPLITUDE_ARROW_TIME = SHM_FIRST_MAXIMUM_TIME + 1.5 * SHM_PERIOD;

/** The three motions of x'' + b x' + 4x = 0 that start at x = 1 from rest, for b = 2 (light), b = 4 (critical) and b = 5 (heavy). */
export const lightFromRest = (t) => Math.exp(-t) * (Math.cos(Math.sqrt(3) * t) + Math.sin(Math.sqrt(3) * t) / Math.sqrt(3));
export const criticalFromRest = (t) => (1 + 2 * t) * Math.exp(-2 * t);
export const heavyFromRest = (t) => (4 * Math.exp(-t) - Math.exp(-4 * t)) / 3;

/** The motion e^(-t)(2 cos 3t + sin 3t) of x'' + 2x' + 10x = 0, and the envelope sqrt(5) e^(-t) that holds it in. */
export const lightMotion = (t) => Math.exp(-t) * (2 * Math.cos(3 * t) + Math.sin(3 * t));
export const lightEnvelope = (t) => Math.sqrt(5) * Math.exp(-t);

/** The question figure: x = 4 e^(-0.3t) cos 2t. */
export const questionMotion = (t) => 4 * Math.exp(-0.3 * t) * Math.cos(2 * t);

/** Two motions with critical damping: one crosses x = 0 once, at t = 1/3; one is pushed from x = 0 and is furthest out at t = 1/2. */
export const criticalCrossing = (t) => (2 - 6 * t) * Math.exp(-3 * t);
export const criticalPush = (t) => 6 * t * Math.exp(-2 * t);
export const CROSSING_TIME = 1 / 3;
export const PUSH_MAXIMUM_TIME = 1 / 2;

/** The forced motion of x'' + 2x' + 5x = 10 cos t with x(0) = 3 and x'(0) = 0, and its steady state. */
export const steadyState = (t) => 2 * Math.cos(t) + Math.sin(t);
export const forcedMotion = (t) => Math.exp(-t) * Math.cos(2 * t) + steadyState(t);
/** Up to here the two curves can be told apart. After it they differ by less than 0.02. */
export const TRANSIENT_END = 4;

/** Resonance: the particular integral 2t sin 2t of x'' + 4x = 8 cos 2t. */
export const resonantMotion = (t) => 2 * t * Math.sin(2 * t);

const blank = (width, height) => plane({ width, height, left: 0, right: 0, top: 0, bottom: 0, grid: false, axes: false, ticks: false });

/** A straight arrow from (x1, y) to (x2, y). */
function levelArrow(p, x1, x2, y, name) {
  const way = Math.sign(x2 - x1);
  p.raw(`<line class="line" data-arrow="${name}" data-from="${x1}" data-to="${x2}" x1="${x1}" y1="${y}" x2="${x2 - 13 * way}" y2="${y}"/><polygon class="arrowhead" points="${x2},${y} ${x2 - 15 * way},${y - 7} ${x2 - 15 * way},${y + 7}"/>`);
}

/** The line that the body moves along. */
function bodyLine(p, y) {
  p.raw(`<line class="axis" x1="14" y1="${y}" x2="526" y2="${y}"/>`);
}

export const FIGURES = {
  // ---- lesson 1: on both sides of O the acceleration points back to O ----
  'shm-damping-towards-centre': () => {
    const p = blank(540, 370);
    const centre = 270;
    for (const [y, displacement, words] of [[90, 190, 'x is positive'], [275, -190, 'x is negative']]) {
      const body = centre + displacement;
      bodyLine(p, y);
      p.raw(`<line class="line" x1="${centre}" y1="${y - 11}" x2="${centre}" y2="${y + 11}"/>`);
      p.raw(`<circle class="pt" data-body="${displacement}" cx="${body}" cy="${y}" r="11"/>`);
      levelArrow(p, centre, body, y - 36, 'displacement');
      p.note((centre + body) / 2, y - 56, words, { anchor: 'middle' });
      levelArrow(p, body, body - Math.sign(displacement) * 120, y + 36, 'acceleration');
      p.note(body - Math.sign(displacement) * 60, y + 78, 'acceleration', { anchor: 'middle' });
      p.note(centre - Math.sign(displacement) * 22, y + 40, 'O', { anchor: 'middle' });
    }
    return p.svg({
      id: 'shm-damping-towards-centre',
      title: 'A body on a line through the fixed point O, drawn once on each side of O, with its acceleration pointing back to O both times',
      desc: 'Two pictures of the same straight line, with the fixed point O at its centre. In the first, the body is to the right of O. An arrow from O to the body is labelled x is positive, and an arrow from the body back towards O is labelled acceleration. In the second, the body is to the left of O. An arrow from O to the body is labelled x is negative, and the acceleration arrow again points from the body back towards O.',
    });
  },
  // ---- lesson 1: where the speed and the acceleration are greatest ----
  'shm-damping-ends-and-centre': () => {
    const p = blank(540, 320);
    const [left, centre, right, y] = [92, 270, 448, 146];
    bodyLine(p, y);
    for (const [x, name] of [[left, '-R'], [centre, 'O'], [right, 'R']]) {
      p.raw(`<circle class="pt" data-place="${name}" cx="${x}" cy="${y}" r="9"/>`);
      p.note(x, x === centre ? y + 42 : y - 24, name, { anchor: 'middle' });
    }
    p.note(centre, 40, 'speed greatest', { anchor: 'middle' });
    p.note(centre, 80, 'acceleration zero', { anchor: 'middle' });
    for (const x of [left, right]) ['speed zero', 'acceleration', 'greatest'].forEach((words, line) => p.note(x, y + 46 + 42 * line, words, { anchor: 'middle' }));
    return p.svg({
      id: 'shm-damping-ends-and-centre',
      title: 'The line of the motion, with the greatest speed at the centre O and the greatest acceleration at the two ends',
      desc: 'A straight line with three dots: minus R at the left-hand end, O at the centre and R at the right-hand end. Above O is written: speed greatest, acceleration zero. Below each end is written: speed zero, acceleration greatest.',
    });
  },
  // ---- lesson 1: the motion of x'' = -9x ----
  'shm-damping-shm': () => {
    const graph = plane({ xmin: -0.5, xmax: 5, ymin: -6, ymax: 8.6, xstep: 1, ystep: 5, xlabel: 't', ylabel: 'x', width: 540, height: 560, left: 40, right: 40, ticks: false });
    for (const height of [SHM_AMPLITUDE, -SHM_AMPLITUDE]) graph.line(0, height, 5, height, { cls: 'guide-dot' });
    graph.curve(shmMotion, { from: 0, to: 5 });
    graph.point(0, 3);
    for (const [height, words] of [[SHM_AMPLITUDE, '5'], [-SHM_AMPLITUDE, '\u22125']]) graph.text(0, height, words, { anchor: 'end', dx: -10, dy: 8 });
    const [first, second] = [SHM_FIRST_MAXIMUM_TIME, SHM_FIRST_MAXIMUM_TIME + SHM_PERIOD];
    for (const time of [first, second]) graph.point(time, SHM_AMPLITUDE);
    // the period, from one maximum to the next, and the amplitude, from the t-axis up to the maximum height
    const head = (x, y, dx, dy) => graph.raw(`<polygon class="arrowhead" points="${x},${y} ${x - 14 * dx - 7 * dy},${y - 14 * dy - 7 * dx} ${x - 14 * dx + 7 * dy},${y - 14 * dy + 7 * dx}"/>`);
    const level = graph.Y(6.3);
    graph.raw(`<line class="line" data-arrow="period" x1="${graph.X(first)}" y1="${level}" x2="${graph.X(second)}" y2="${level}"/>`);
    head(graph.X(first), level, -1, 0);
    head(graph.X(second), level, 1, 0);
    for (const time of [first, second]) graph.line(time, SHM_AMPLITUDE, time, 6.7, { cls: 'guide' });
    graph.text((first + second) / 2, 6.3, 'period 2\u03c0/3', { dy: -18 });
    const upright = graph.X(AMPLITUDE_ARROW_TIME);
    graph.raw(`<line class="line" data-arrow="amplitude" x1="${upright}" y1="${graph.Y(0)}" x2="${upright}" y2="${graph.Y(SHM_AMPLITUDE)}"/>`);
    head(upright, graph.Y(0), 0, 1);
    head(upright, graph.Y(SHM_AMPLITUDE), 0, -1);
    graph.text(AMPLITUDE_ARROW_TIME, SHM_AMPLITUDE, 'amplitude 5', { dy: -16 });
    return graph.svg({
      id: 'shm-damping-shm',
      title: 'The motion x equals 3 cos 3t plus 4 sin 3t of simple harmonic motion, with its amplitude 5 and its period 2 pi over 3 marked',
      desc: 'A graph of x against t, with 5 and minus 5 marked on the x-axis and a dotted level line at each. A smooth wave starts at a dot on the x-axis, below 5, and swings between the two lines. Two neighbouring high points are dots, and a double arrow from one to the other is labelled period 2 pi over 3. An upright double arrow from the t-axis up to the line at 5 is labelled amplitude 5.',
    });
  },
  // ---- lesson 2, question: which kind of roots? (nothing in the picture says) ----
  'shm-damping-which-case': () => {
    const graph = plane({ xmin: -0.5, xmax: 8, ymin: -4.5, ymax: 4.5, xstep: 1, ystep: 1, xlabel: 't', ylabel: 'x', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 2 });
    graph.curve(questionMotion, { from: 0, to: 8 });
    graph.point(0, 4, { label: '(0, 4)', dx: 14, dy: -10 });
    return graph.svg({
      id: 'shm-damping-which-case',
      title: 'The displacement of an oscillator against time, starting at the point 0, 4',
      desc: 'A graph with t from minus a half to 8 and x from minus 4.5 to 4.5. A curve starts at the dot at 0, 4 and falls through the t-axis, then goes below it and comes back up through it, and keeps swinging above and below the axis. Each swing is smaller than the one before, so the curve settles towards the axis.',
    });
  },
  // ---- lesson 3: light damping inside an envelope ----
  'shm-damping-light-envelope': () => {
    const graph = plane({ xmin: -0.5, xmax: 5, ymin: -2.5, ymax: 2.5, xstep: 0.5, ystep: 0.5, xlabel: 't', ylabel: 'x', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1 });
    graph.curve(lightEnvelope, { cls: 'curve-c', from: 0, to: 5 });
    graph.curve((t) => -lightEnvelope(t), { cls: 'curve-c', from: 0, to: 5 });
    graph.curve(lightMotion, { from: 0, to: 5 });
    graph.point(0, 2, { label: '(0, 2)', dx: 14, dy: -10 });
    graph.text(5, 1.5, 'x = e^(-t)(2cos 3t + sin 3t)', { anchor: 'end' });
    return graph.svg({
      id: 'shm-damping-light-envelope',
      title: 'The motion x equals e to the minus t times 2 cos 3t plus sin 3t, between the curves x equals plus and minus the square root of 5 times e to the minus t',
      desc: 'A graph with t from minus a half to 5 and x from minus 2.5 to 2.5. Two dotted curves, one above the axis and one below it, start at about 2.24 and minus 2.24 and close in on the t-axis. The solid curve starts at the dot at 0, 2, rises a little, then oscillates about the axis, touching each dotted curve in turn, with its swings shrinking towards zero. It crosses the axis about every 1.05 units of time, which is half of the time for one full swing.',
    });
  },
  // ---- lesson 4: light, critical and heavy damping, all released from rest at x = 1 ----
  'shm-damping-three-cases': () => {
    const graph = plane({ xmin: -0.5, xmax: 6, ymin: -0.5, ymax: 1.5, xstep: 0.5, ystep: 0.5, xlabel: 't', ylabel: 'x', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 0.5 });
    graph.curve(lightFromRest, { from: 0, to: 6 });
    graph.curve(criticalFromRest, { cls: 'curve-b', from: 0, to: 6 });
    graph.curve(heavyFromRest, { cls: 'curve-c', from: 0, to: 6 });
    graph.point(0, 1, { label: '(0, 1)', dx: 14, dy: -10 });
    graph.text(2.3, 1.05, 'dotted: b = 5', { anchor: 'start' });
    graph.text(2.3, 0.72, 'dashed: b = 4', { anchor: 'start' });
    graph.text(3.0, -0.28, 'solid: b = 2', { anchor: 'start' });
    return graph.svg({
      id: 'shm-damping-three-cases',
      title: 'Three solutions of the equation x double-prime plus b times x-prime plus 4x equals 0, for b equal to 2, 4 and 5, all starting at the point 0, 1 from rest',
      desc: 'A graph with t from minus a half to 6 and x from minus a half to 1.5. Three curves start at the dot at 0, 1 with zero slope. The solid curve, for b equal to 2, falls through the t-axis, dips below it and then rises across it again, swinging to and fro with smaller and smaller swings. The dashed curve, for b equal to 4, falls smoothly to the axis and gets closer and closer to it without ever crossing it. The dotted curve, for b equal to 5, also falls without crossing, but it stays above the dashed curve, so it reaches the axis more slowly.',
    });
  },
  // ---- lesson 4: critical damping, a single crossing and a push from x = 0 ----
  'shm-damping-critical-crossing': () => {
    const graph = plane({ width: 540, height: 490, left: 56, right: 40, top: 48, bottom: 62, xmin: 0, xmax: 2.5, ymin: -1, ymax: 2.5, xstep: 0.5, ystep: 0.5, xlabel: 't', ylabel: 'x', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1, skipY: [2] });
    graph.curve(criticalCrossing);
    graph.curve(criticalPush, { cls: 'curve-b' });
    graph.point(0, 2, { label: '(0, 2)', dx: 16, dy: -2 });
    graph.point(CROSSING_TIME, 0, { label: '(1/3, 0)', dx: 0, dy: 70, anchor: 'middle' });
    graph.point(PUSH_MAXIMUM_TIME, criticalPush(PUSH_MAXIMUM_TIME), { label: '(1/2, 1.10)', dx: -8, dy: -18 });
    graph.text(1.25, 0.86, 'x = 6te^(-2t)', { anchor: 'start' });
    graph.text(1.0, -0.62, 'x = (2 - 6t)e^(-3t)', { anchor: 'start' });
    return graph.svg({
      id: 'shm-damping-critical-crossing',
      title: 'Two motions with critical damping: one crosses the t-axis once and creeps back, and one is pushed from 0, rises and returns',
      desc: 'A graph with t from 0 to 2.5 and x from minus 1 to 2.5. The solid curve x equals (2 minus 6t) e to the minus 3t starts at the dot at 0, 2, falls through the t-axis at the dot at one third, 0, dips a little below the axis and then creeps back up towards it without reaching it again. The dashed curve x equals 6t e to the minus 2t starts at 0, rises to its greatest value at the dot at one half, 1.10, and then falls back towards the axis without crossing it.',
    });
  },
  // ---- lesson 5: the transient dies away and the steady state is left ----
  'shm-damping-transient': () => {
    const graph = plane({ width: 540, height: 550, left: 56, right: 40, top: 100, bottom: 140, xmin: 0, xmax: 12, ymin: -3, ymax: 3.5, xstep: 2, ystep: 1, xlabel: 't', ylabel: 'x', tickLabels: false });
    numbersAtEdges(graph, { xstep: 2, ystep: 1, skipY: [3] });
    graph.curve(forcedMotion);
    graph.curve(steadyState, { cls: 'curve-b' });
    graph.point(0, 3, { label: '(0, 3)', dx: 16, dy: 0 });
    const [start, end] = [graph.X(0) + 22, graph.X(TRANSIENT_END)];
    graph.raw(`<path class="line" fill="none" data-transient="0,${TRANSIENT_END}" d="M${start} 88 v-14 H${end} v14"/>`);
    graph.note((start + end) / 2 + 6, 58, 'transient', { anchor: 'middle' });
    graph.note(graph.X(8.2), 58, 'only the steady state', { anchor: 'middle' });
    graph.note(graph.X(6), 492, 'solid: the motion', { anchor: 'middle' });
    graph.note(graph.X(6), 530, 'dashed: the steady state', { anchor: 'middle' });
    return graph.svg({
      id: 'shm-damping-transient',
      title: 'The motion x equals e to the minus t times cos 2t, plus 2 cos t plus sin t, settling onto its steady state 2 cos t plus sin t',
      desc: 'A graph with t from 0 to 12 and x from minus 3 to 3.5. The solid curve is the motion and starts at the dot at 0, 3. The dashed curve is the steady state, a wave whose swings are all the same size, and it starts lower, at 2. The two curves are apart at first. A bracket over t from 0 to 4 is labelled transient. After that the curves run together, and the words there are: only the steady state.',
    });
  },
  // ---- lesson 5: resonance ----
  'shm-damping-resonance': () => {
    const graph = plane({ width: 540, height: 550, left: 70, right: 40, top: 48, bottom: 102, xmin: 0, xmax: 8, ymin: -16, ymax: 16, xstep: 1, ystep: 4, xlabel: 't', ylabel: 'x', tickLabels: false });
    numbersAtEdges(graph, { xstep: 2, ystep: 8, skipY: [16] });
    graph.line(0, 0, 8, 16, { cls: 'curve-c' });
    graph.line(0, 0, 8, -16, { cls: 'curve-c' });
    graph.curve(resonantMotion, { samples: 600 });
    graph.text(4.2, 11.4, 'x = 2t', { anchor: 'end' });
    graph.text(4.2, -13, 'x = -2t', { anchor: 'end' });
    graph.note(285, 534, 'solid: x = 2t sin 2t', { anchor: 'middle' });
    return graph.svg({
      id: 'shm-damping-resonance',
      title: 'The curve x equals 2t sin 2t, whose swings grow between the straight lines x equals 2t and x equals minus 2t',
      desc: 'A graph with t from 0 to 8 and x from minus 16 to 16. Two dotted straight lines start at the origin, one rising as x equals 2t and one falling as x equals minus 2t. The solid curve x equals 2t sin 2t starts at the origin and swings above and below the t-axis. Each swing reaches out to a dotted line, so every swing is larger than the one before.',
    });
  },
};
