// Pictures for the Further Pure differential equations glossary terms (../glossary/diffeq.mjs): { '<term id>': '<svg ...>' }.
// Graphs are drawn from their functions with the A-level helpers (graph(), frame() in ../../alevel/term-figures/draw.mjs), in the
// classes public/css/book-alevel.css already checks for contrast. Solid, dashed and dotted lines tell the curves apart, never colour alone.
// docs/glossary-structure.md, section "Diagrams".
import { frame, graph, equal, opts, text, seg, dot, rect, arrow, garrow, TINT } from '../../alevel/term-figures/draw.mjs';

const OMEGA = '\u03c9';
const PI = '\u03c0';

/** A time graph: t across, x up, with no grid. */
const timeGraph = (o) => graph({ grid: false, xlabel: 't', ylabel: 'x', ...o });

function steadyValue() {
  const p = graph({ xmin: 0, xmax: 6, ymin: 0, ymax: 14, xstep: 1, ystep: 2, grid: false, xlabel: 't', ylabel: 'y' });
  p.hline(8, { cls: 'guide' });
  p.curve((t) => 8 + 5 * Math.exp(-0.5 * t), { cls: 'curve' });
  p.curve((t) => 8 - 6 * Math.exp(-0.5 * t), { cls: 'curve-b' });
  p.text(5.2, 8, 'steady value 8', { cls: 'small alt', dy: -16 });
  return p.svg(opts('steady-value', 'A steady value', 'Two solution curves of the same first-order model, drawn against time t. One starts above the dashed horizontal line y = 8 and falls towards it; the other starts below and rises towards it. Both get closer and closer to the line but never reach it. The line is the steady value.'));
}

function envelope() {
  const p = graph({ xmin: 0, xmax: 6, ymin: -3.5, ymax: 3.5, xstep: 1, ystep: 1, grid: false, ticks: false });
  const env = (x) => 3 * Math.exp(-0.4 * x);
  p.curve(env, { cls: 'curve-c' });
  p.curve((x) => -env(x), { cls: 'curve-c' });
  p.curve((x) => env(x) * Math.cos(3 * x), { cls: 'curve', samples: 600 });
  p.text(1.3, env(1.3), 'y = 3e^(-0.4x)', { cls: 'small tangent-t', anchor: 'start', dx: 14, dy: -14 });
  p.text(1.3, -env(1.3), 'y = -3e^(-0.4x)', { cls: 'small tangent-t', anchor: 'start', dx: 14, dy: 30 });
  return p.svg(opts('oscillation-envelope', 'The envelope of an oscillation', 'A solid wavy curve whose swings shrink as x grows. Two dotted curves, y = 3 e to the minus 0.4 x above and its negative below, close in on each other, and the wavy curve stays between them, touching the upper and lower curve in turn. The dotted curves are the envelope.'));
}

function shm() {
  // A particle on a line, with its acceleration pointing back towards the centre O.
  const y = 180;
  const O = 260;
  const P = 400;
  const body = seg(40, y, 480, y, 'axis')
    + seg(O, y - 14, O, y + 14, 'line') + text(O, y + 44, 'O', { cls: 'alt' })
    + dot(P, y, 12) + text(P, y + 44, 'P')
    + arrow(P, y - 46, P - 110, y - 46, { colour: 'red', width: 5 })
    + text(P - 55, y - 66, 'acceleration', { cls: 'small tangent-t' })
    + seg(O, y + 70, P, y + 70, 'guide') + text((O + P) / 2, y + 100, 'x (distance from O)', { cls: 'small' })
    + text(260, 50, `d^(2)x/dt^2 = \u2212${OMEGA}^2 x`, { cls: 'big' })
    + text(260, 330, 'always towards O, and proportional to x', { cls: 'small' });
  return frame('simple-harmonic-motion', 'Simple harmonic motion', `A straight line with a fixed centre point O and a particle P at distance x from O. A red arrow on P points back towards O and is labelled acceleration. Above is the equation d squared x by d t squared equals minus ${OMEGA} squared x: the acceleration always points towards O and is proportional to the distance x.`, body);
}

function amplitude() {
  const p = timeGraph({ xmin: 0, xmax: 4.2, ymin: -3, ymax: 3, xstep: 1, ystep: 1, ticks: false });
  p.curve((t) => 2.2 * Math.cos(2 * t - 0.6), { cls: 'curve' });
  const tPeak = (0.6 + 2 * Math.PI) / 2;
  p.hline(2.2, { cls: 'guide' }).hline(-2.2, { cls: 'guide' });
  p.raw(arrow(p.X(tPeak), p.Y(0), p.X(tPeak), p.Y(2.2) + 2, { colour: 'red', width: 4 }));
  p.text(tPeak, 1.1, 'R', { cls: 'big tangent-t', anchor: 'start', dx: 12 });
  p.text(0.1, -2.2, '-R', { cls: 'small', anchor: 'start', dy: 28 });
  return p.svg(opts('oscillation-amplitude', 'The amplitude of an oscillation', 'A cosine wave of displacement x against time t, swinging between two dashed horizontal lines at R and minus R. A red arrow from the t-axis up to a peak is labelled R: the greatest distance from the centre, which is the amplitude.'));
}

function period() {
  const omega = 2;
  const T = (2 * Math.PI) / omega;
  const p = timeGraph({ xmin: 0, xmax: 7, ymin: -2.6, ymax: 2.6, xstep: 1, ystep: 1, ticks: false });
  p.curve((t) => 2 * Math.cos(omega * t), { cls: 'curve' });
  p.vline(T, { cls: 'guide' });
  p.raw(arrow(p.X(T / 2), p.Y(2.3), p.X(0) + 4, p.Y(2.3), { width: 3 }) + arrow(p.X(T / 2), p.Y(2.3), p.X(T) - 4, p.Y(2.3), { width: 3 }));
  p.text(T / 2, 2.3, 'one period', { cls: 'small alt', dy: -14 });
  p.text(T, -2.3, `T = 2${PI}/${OMEGA}`, { cls: 'small', anchor: 'start', dx: 10 });
  return p.svg(opts('oscillation-period', 'The period of an oscillation', `A wave of displacement x against time t. The y-axis and a dashed vertical line mark the start and the end of one complete cycle, from one peak to the next, and a double arrow between them is labelled one period. The period is T = 2 ${PI} over ${OMEGA}.`));
}

// The three kinds of damping, each released from rest at x = 1: x'' + c x' + 4x = 0 with c = 2, 4 and 5.
const light = (t) => Math.exp(-t) * (Math.cos(Math.sqrt(3) * t) + Math.sin(Math.sqrt(3) * t) / Math.sqrt(3));
const critical = (t) => (1 + 2 * t) * Math.exp(-2 * t);
const heavy = (t) => (4 * Math.exp(-t) - Math.exp(-4 * t)) / 3;
const dampingGraph = () => timeGraph({ xmin: 0, xmax: 5, ymin: -0.4, ymax: 1.2, xstep: 1, ystep: 0.5 });

function lightDamping() {
  const p = dampingGraph();
  p.curve(light, { cls: 'curve' });
  p.text(2.2, 0.75, 'swings that shrink', { cls: 'small alt', anchor: 'start' });
  return p.svg(opts('light-damping', 'Light damping', 'Displacement x against time t for a body released from rest at x = 1 with light damping. The curve falls, crosses the t-axis, dips below it, comes back above, and so on, with each swing smaller than the last: it oscillates as it dies away.'));
}

function criticalDamping() {
  const p = dampingGraph();
  p.curve(critical, { cls: 'curve' });
  p.text(1.0, 0.75, 'no oscillation, quickest return', { cls: 'small alt', anchor: 'start' });
  return p.svg(opts('critical-damping', 'Critical damping', 'Displacement x against time t for a body released from rest at x = 1 with critical damping. The curve falls smoothly towards the t-axis without crossing it, and gets very close to it quickly. It does not oscillate.'));
}

function heavyDamping() {
  const p = dampingGraph();
  p.curve(critical, { cls: 'guide' });
  p.curve(heavy, { cls: 'curve' });
  p.text(1.9, 0.95, 'solid: heavy, creeps back', { cls: 'small alt', anchor: 'start' });
  p.text(1.9, 0.72, 'dashed: critical', { cls: 'small', anchor: 'start' });
  return p.svg(opts('heavy-damping', 'Heavy damping', 'Displacement x against time t for a body released from rest at x = 1 with heavy damping, drawn solid. It falls towards the t-axis without crossing it, but slowly. A thin dashed curve shows critical damping from the same start, which gets close to the axis much sooner.'));
}

function pseudoPeriod() {
  const q = 3;
  const p = timeGraph({ xmin: 0, xmax: 5, ymin: -1.2, ymax: 1.4, xstep: 1, ystep: 0.5, ticks: false });
  const x = (t) => Math.exp(-0.35 * t) * Math.cos(q * t);
  p.curve(x, { cls: 'curve', samples: 600 });
  // Maxima of e^(-pt) cos(qt) are at qt = -atan(p/q) + 2 pi n.
  const shift = -Math.atan(0.35 / q) / q;
  const m1 = shift + (2 * Math.PI) / q;
  const m2 = shift + (4 * Math.PI) / q;
  p.vline(m1, { cls: 'guide' }).vline(m2, { cls: 'guide' });
  p.raw(arrow(p.X((m1 + m2) / 2), p.Y(1.15), p.X(m1) + 4, p.Y(1.15), { width: 3 }) + arrow(p.X((m1 + m2) / 2), p.Y(1.15), p.X(m2) - 4, p.Y(1.15), { width: 3 }));
  p.text((m1 + m2) / 2, 1.15, `2${PI}/q`, { cls: 'small alt', dy: -14 });
  p.point(m1, x(m1)).point(m2, x(m2));
  return p.svg(opts('pseudo-period', 'The pseudo-period', `A lightly damped oscillation of x against time t, with swings that shrink. Two neighbouring maxima are marked with dots, and dashed vertical lines through them are joined by a double arrow labelled 2 ${PI} over q: the time between successive maxima, which is the pseudo-period. The second maximum is lower than the first.`));
}

function transient() {
  const p = timeGraph({ xmin: 0, xmax: 12, ymin: -3, ymax: 4.5, xstep: 2, ystep: 1, ticks: false });
  const steady = (t) => 2 * Math.cos(t - 0.5);
  p.curve(steady, { cls: 'curve-b' });
  p.curve((t) => steady(t) + Math.exp(-0.6 * t) * (2.2 * Math.cos(3 * t) + 0.4 * Math.sin(3 * t)), { cls: 'curve', samples: 700 });
  p.text(1.1, 3.9, 'transient dies away', { cls: 'small alt', anchor: 'start' });
  p.text(8.7, -2.4, 'steady state', { cls: 'small', anchor: 'middle' });
  return p.svg(opts('transient', 'The transient and the steady state', 'A driven, damped motion of x against time t, drawn solid. At first it wobbles quickly and irregularly about a dashed wave; the extra wobble shrinks until the solid curve lies on the dashed wave. The wobble that dies away is the transient; the dashed wave that remains is the steady state.'));
}

function resonance() {
  const p = timeGraph({ xmin: 0, xmax: 6.4, ymin: -14, ymax: 14, xstep: 1, ystep: 4, ticks: false });
  p.curve((t) => 2 * t, { cls: 'curve-c' }).curve((t) => -2 * t, { cls: 'curve-c' });
  p.curve((t) => 2 * t * Math.sin(3 * t), { cls: 'curve', samples: 700 });
  p.text(4.4, 8.8, 'x = 2t', { cls: 'small tangent-t', anchor: 'end', dx: -6 });
  p.text(4.4, -8.8, 'x = -2t', { cls: 'small tangent-t', anchor: 'end', dx: -6, dy: 24 });
  return p.svg(opts('resonance', 'Resonance', 'The motion x = 2t sin 3t against time t, drawn solid. Its swings get bigger and bigger, staying between the dotted straight lines x = 2t and x = minus 2t, which spread apart. An undamped system driven at its natural frequency grows without limit like this.'));
}

function coupledTanks() {
  const tank = (x, name, amount) => rect(x, 130, 150, 150, { fill: TINT }) + text(x + 75, 120, name, { cls: 'alt' }) + text(x + 75, 215, amount, { cls: 'big' });
  const body = tank(50, 'tank 1', 'x') + tank(320, 'tank 2', 'y')
    + arrow(210, 175, 310, 175, { width: 4 }) + arrow(310, 240, 210, 240, { width: 4 })
    + text(260, 160, 'flow', { cls: 'small' }) + text(260, 272, 'flow', { cls: 'small' })
    + text(260, 40, 'dx/dt depends on x and y', { cls: 'small' }) + text(260, 70, 'dy/dt depends on x and y', { cls: 'small' })
    + text(260, 330, 'neither equation can be solved alone', { cls: 'small alt' });
  return frame('coupled-equations', 'Coupled differential equations', 'Two tanks side by side, holding amounts x and y of salt, with pipes carrying water from each tank to the other in both directions. Above them: dx by dt depends on x and y, and dy by dt depends on x and y. Because each rate needs both amounts, neither equation can be solved on its own.', body);
}

function equilibrium() {
  const p = graph({ xmin: 0, xmax: 4, ymin: 3.5, ymax: 8.5, xstep: 1, ystep: 1, grid: false, ticks: false, xlabel: 't', ylabel: '' });
  p.text(0, 5, '5', { cls: 'small', anchor: 'end', dx: -12, dy: 7 }).text(0, 8, '8', { cls: 'small', anchor: 'end', dx: -12, dy: 7 });
  p.hline(5, { cls: 'guide' });
  p.curve((t) => Math.exp(-t) + 2 * Math.exp(-4 * t) + 5, { cls: 'curve' });
  p.curve((t) => 2 * Math.exp(-t) - 2 * Math.exp(-4 * t) + 5, { cls: 'curve-b' });
  p.text(0.15, 6.96, 'x', { cls: 'alt', anchor: 'start', dx: 14 }).text(1.2, 5.59, 'y', { dy: -14 });
  p.text(3.2, 5, 'equilibrium', { cls: 'small', dy: -14 });
  return p.svg(opts('system-equilibrium', 'An equilibrium of a system', 'Two curves against time t: x, drawn solid, starts at 8 and falls; y, drawn dashed, starts at 5, rises a little and comes back down. Both settle on the dashed horizontal line at 5, where both rates of change are zero. That pair of values is the equilibrium.'));
}

function predatorPrey() {
  const p = equal({ xmin: -4.5, xmax: 4.5, cy: 0, right: 110, xstep: 1, ystep: 1, grid: false, ticks: false, xlabel: 'x (prey)', ylabel: 'y (predators)' });
  p.parametric((t) => 3.5 * Math.cos(t), (t) => 2 * Math.sin(t), 0, 2 * Math.PI, { cls: 'curve' });
  garrow(p, 2.56, 1.36, 1.89, 1.68, { colour: 'strand', width: 4 });
  garrow(p, -2.56, -1.36, -1.89, -1.68, { colour: 'strand', width: 4 });
  p.point(0, 0, { label: 'equilibrium', dx: 10, dy: -12, cls: 'small' });
  return p.svg(opts('predator-prey-model', 'A predator-prey cycle', 'The numbers of prey x and predators y, measured from their equilibrium levels, drawn against each other. The points go round a closed oval anticlockwise about the equilibrium at the centre: when prey is high, predators rise; then prey falls, then predators fall, then prey rises again, and the cycle repeats.'));
}

function taylorSolution() {
  const p = graph({ xmin: 0, xmax: 3, ymin: 0, ymax: 4.5, xstep: 1, ystep: 1, grid: false });
  const exact = (x) => 2 * x - 2 + 5 * Math.exp(-x);
  const two = (x) => 3 - 3 * x + 2.5 * x * x;
  const four = (x) => two(x) - (5 / 6) * x ** 3 + (5 / 24) * x ** 4;
  p.curve(exact, { cls: 'curve' });
  p.curve(two, { cls: 'curve-b' });
  p.curve(four, { cls: 'curve-c' });
  p.point(0, 3, { label: '(0, 3)', dx: 14, dy: -14 });
  p.text(2.95, exact(2.95), 'solution', { cls: 'small alt', anchor: 'end', dy: 34 });
  return p.svg(opts('taylor-series-solution', 'A Taylor series solution', 'The solution of a first-order equation through the point (0, 3), drawn solid, with two polynomials from its Taylor series: three terms, dashed, and five terms, dotted. All three start together at (0, 3) and agree near x = 0. Further out the polynomials drift away from the solution, the shorter one first.'));
}

export const FIGS = {
  'steady-value': steadyValue(),
  'oscillation-envelope': envelope(),
  'simple-harmonic-motion': shm(),
  'oscillation-amplitude': amplitude(),
  'oscillation-period': period(),
  'light-damping': lightDamping(),
  'critical-damping': criticalDamping(),
  'heavy-damping': heavyDamping(),
  'pseudo-period': pseudoPeriod(),
  transient: transient(),
  resonance: resonance(),
  'coupled-equations': coupledTanks(),
  'system-equilibrium': equilibrium(),
  'predator-prey-model': predatorPrey(),
  'taylor-series-solution': taylorSolution(),
};
