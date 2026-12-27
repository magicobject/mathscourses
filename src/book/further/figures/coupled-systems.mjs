// Figures for the Further Pure "Coupled first-order systems" page (src/pages/courses/further-pure/coupled-systems.html).
//
// Both go with the worked example "predator and prey", after its answer, so they may give the numbers. They are drawn from the
// same solution, x = 3 cos 2t and y = (3/2) sin 2t, so the waves and the loop cannot disagree with each other.
// test-unit/further-coupled-systems.test.mjs checks the solution against the two equations of the example.
import { plane } from '../../alevel/figure-lib.mjs';
import { withoutEmptyText } from '../graph-marks.mjs';

const PI_SIGN = String.fromCodePoint(0x3c0);

/** The solution of dx/dt = -4y, dy/dt = x with x = 3 and y = 0 at t = 0: prey and predators, measured from the equilibrium. */
export const prey = (t) => 3 * Math.cos(2 * t);
export const predators = (t) => 1.5 * Math.sin(2 * t);
export const PERIOD = Math.PI;
/** The four quarter-period points of one turn round the loop. */
export const QUARTER_TIMES = Object.freeze([0, PERIOD / 4, PERIOD / 2, (3 * PERIOD) / 4]);

/** A time as a multiple of pi: 0, pi/4, pi/2, 3pi/4, pi ... */
function timeName(t) {
  const quarters = Math.round((4 * t) / Math.PI);
  if (quarters === 0) return '0';
  const divisor = quarters % 4 === 0 ? 4 : quarters % 2 === 0 ? 2 : 1;
  const [count, parts] = [quarters / divisor, 4 / divisor];
  return `${count === 1 ? '' : count}${PI_SIGN}${parts === 1 ? '' : `/${parts}`}`;
}

/** The solution of the two tanks of lesson 4, x = e^(-t) + 2e^(-4t) + 5 and y = 2e^(-t) - 2e^(-4t) + 5, and where they settle. */
export const tankOne = (t) => Math.exp(-t) + 2 * Math.exp(-4 * t) + 5;
export const tankTwo = (t) => 2 * Math.exp(-t) - 2 * Math.exp(-4 * t) + 5;
export const EQUILIBRIUM = 5;
/** The three shapes of lesson 5: roots -1 and -4, a positive root, and the complex pair -1 +- 2i of lesson 3. */
export const dying = (t) => Math.exp(-t) + 2 * Math.exp(-4 * t);
export const growing = (t) => 2 * Math.exp(4 * t) + Math.exp(-t);
export const swinging = (t) => Math.exp(-t) * (4 * Math.cos(2 * t) + 3 * Math.sin(2 * t));
export const envelope = (t) => Math.hypot(4, 3) * Math.exp(-t);

/** A small graph of x against t with no numbers: only its shape matters. */
const shape = ({ to, ymin, ymax, height = 270 }) => plane({ xmin: 0, xmax: to, ymin, ymax, width: 500, height, left: 40, right: 40, top: 44, bottom: 20, grid: false, ticks: false, xlabel: 't', ylabel: 'x' });

export const FIGURES = {
  // ---- lesson 4: two tanks settling at their equilibrium (after the worked answers) ----
  'coupled-systems-tanks': () => {
    const graph = plane({ xmin: 0, xmax: 4, ymin: 0, ymax: 9, xstep: 1, ystep: 2, width: 500, height: 500, left: 50, right: 40, xlabel: 't', ylabel: 'x, y' });
    graph.hline(EQUILIBRIUM);
    graph.curve(tankOne, { from: 0, to: 4 });
    graph.curve(tankTwo, { from: 0, to: 4, cls: 'curve-b' });
    graph.point(0, tankOne(0), { label: `x = ${tankOne(0)}`, dx: 16, dy: -6 });
    graph.point(0, tankTwo(0), { label: `y = ${tankTwo(0)}`, dx: 16, dy: 36 });
    graph.text(1.7, 5.75, 'y (dashed)', { anchor: 'start' });
    graph.text(0.85, 7.3, 'x (solid)', { anchor: 'start' });
    graph.text(4, EQUILIBRIUM, 'equilibrium', { anchor: 'end', dy: 36 });
    return graph.svg({
      id: 'coupled-systems-tanks',
      title: 'The salt in the two tanks against time, both levelling off at the equilibrium',
      desc: 'Axes t across, from 0 to 4, and x and y up. A solid curve for x starts at 8 and falls towards 5. A dashed curve for y starts at 5, rises a little, and comes back down towards 5. A thin dashed line at height 5 is labelled equilibrium.',
    });
  },
  // ---- lesson 5: the shape of the solution for each kind of root ----
  'coupled-systems-decay': () => {
    const graph = shape({ to: 4, ymin: 0, ymax: 3.3 });
    graph.curve(dying);
    graph.text(4, 2.4, 'both roots negative', { anchor: 'end' });
    return graph.svg({
      id: 'coupled-systems-decay',
      title: 'Both roots negative: x dies away',
      desc: 'A graph of x against t with no numbers. The curve starts high, falls steeply and then more gently, and gets closer and closer to the t axis.',
    });
  },
  'coupled-systems-growth': () => {
    const graph = shape({ to: 0.75, ymin: 0, ymax: 42 });
    graph.curve(growing);
    graph.text(0.04, 30, 'a positive root', { anchor: 'start' });
    return graph.svg({
      id: 'coupled-systems-growth',
      title: 'A positive root: x grows without limit',
      desc: 'A graph of x against t with no numbers. The curve starts low near the t axis and climbs more and more steeply.',
    });
  },
  'coupled-systems-swing': () => {
    const graph = shape({ to: 4, ymin: -5.4, ymax: 8, height: 440 });
    graph.curve(envelope, { cls: 'guide' });
    graph.curve((t) => -envelope(t), { cls: 'guide' });
    graph.curve(swinging);
    graph.text(4, 6.2, 'complex roots with', { anchor: 'end' });
    graph.text(4, 6.2, 'negative real part', { anchor: 'end', dy: 40 });
    return graph.svg({
      id: 'coupled-systems-swing',
      title: 'Complex roots with a negative real part: swings that shrink',
      desc: 'A graph of x against t with no numbers. The curve swings above and below the t axis, each swing smaller than the one before. Two dashed curves, one above and one below, close in on the t axis and hold the swings between them.',
    });
  },

  'coupled-systems-waves': () => {
    const graph = plane({ xmin: 0, xmax: 2 * PERIOD + 0.25, ymin: -3.6, ymax: 3.9, xstep: PERIOD / 2, ystep: 1, width: 600, height: 480, xlabel: 't', ylabel: 'x, y', tickLabels: false });
    // The waves cross the t-axis at every tick, so the times are written along the foot of the picture instead.
    for (let half = 0; half <= 4; half += 1) graph.text((half * PERIOD) / 2, graph.ymin, timeName((half * PERIOD) / 2), { cls: 'small', dy: 30 });
    for (const height of [-3, -2, -1, 1, 2, 3]) graph.text(0, height, String(height), { cls: 'small', anchor: 'end', dx: -12, dy: 7 });
    const [preyPeak, predatorPeak] = [PERIOD, (5 * PERIOD) / 4];
    graph.line(preyPeak, 0, preyPeak, prey(preyPeak), { cls: 'guide' });
    graph.line(predatorPeak, 0, predatorPeak, predators(predatorPeak), { cls: 'guide' });
    graph.curve(prey, { from: 0, to: 2 * PERIOD });
    graph.curve(predators, { from: 0, to: 2 * PERIOD, cls: 'curve-b' });
    for (const peak of [0, PERIOD, 2 * PERIOD]) graph.point(peak, prey(peak));
    for (const peak of [PERIOD / 4, (5 * PERIOD) / 4]) graph.point(peak, predators(peak));
    graph.text(preyPeak, prey(preyPeak), 'prey', { anchor: 'start', dx: 18, dy: -10 });
    graph.text(predatorPeak, predators(predatorPeak), 'predators', { anchor: 'start', dx: 10, dy: -16 });
    return graph.svg({
      id: 'coupled-systems-waves',
      title: 'Prey and predators against time: two waves with the same period, the predators peaking a quarter of a period after the prey',
      desc: 'Axes t across, from 0 to 2 pi, and x and y up. A solid wave labelled prey, for x, starts at its highest value, 3, and returns to it at t = pi and t = 2 pi. A dashed wave labelled predators, for y, starts at 0 and has its highest value, 1.5, at t = pi/4 and t = 5 pi/4. Dots mark the peaks. Each time the predators peak, the prey wave is crossing the t-axis on its way down.',
    });
  },
  'coupled-systems-cycle': () => {
    const [xmin, xmax, ymin, ymax] = [-5, 5, -2.6, 2.6];
    const [width, left, right, top, bottom] = [600, 24, 44, 50, 24];
    const unit = (width - left - right) / (xmax - xmin);
    const graph = plane({ xmin, xmax, ymin, ymax, width, height: Math.round((ymax - ymin) * unit) + top + bottom, left, right, top, bottom, xtickFormat: (x) => (Math.abs(x) > 2.5 || x === -1 ? '' : String(x)), ytickFormat: (y) => (y === -1 ? '' : String(y)) });
    // The oval runs through the usual places of 3 and -3, the last numbers needed, so these two are written just outside it.
    graph.text(3, 0, '3', { cls: 'small', dx: 15, dy: 32 }).text(-3, 0, '-3', { cls: 'small', dx: -19, dy: 32 });
    graph.parametric(prey, predators, 0, PERIOD);
    // A long arrowhead with a notch at the back, half way along each quarter, pointing the way (x, y) moves as t grows.
    for (const quarter of QUARTER_TIMES) {
      const t = quarter + PERIOD / 8;
      const [tipX, tipY] = [graph.X(prey(t)), graph.Y(predators(t))];
      const [alongX, alongY] = [-6 * Math.sin(2 * t), -3 * Math.cos(2 * t)]; // the velocity in pixels: y goes down the picture
      const speed = Math.hypot(alongX, alongY);
      const [ux, uy] = [alongX / speed, alongY / speed];
      const corners = [[18, 0], [-12, 9], [-5, 0], [-12, -9]].map(([along, across]) => `${(tipX + along * ux - across * uy).toFixed(1)},${(tipY + along * uy + across * ux).toFixed(1)}`);
      graph.raw(`<polygon class="arrowhead" data-time="${t.toFixed(6)}" points="${corners.join(' ')}"/>`);
    }
    const places = [{ dx: 14, dy: -16 }, { dx: 14, dy: -16 }, { dx: -14, dy: -16, anchor: 'end' }, { dx: 14, dy: 34 }];
    QUARTER_TIMES.forEach((t, index) => graph.point(prey(t), predators(t), { label: `t = ${timeName(t)}`, ...places[index] }));
    const picture = graph.svg({
      id: 'coupled-systems-cycle',
      title: 'The same populations as one point moving anticlockwise round an oval',
      desc: 'Axes x for prey and y for predators, with the same scale on both. An oval centred on the origin crosses the x-axis at 3 and minus 3 and the y-axis at 1.5 and minus 1.5. Arrowheads show the point moving anticlockwise. Dots mark where it is at four times: t = 0 on the right at 3, 0; t = pi/4 at the highest point, 0, 1.5; t = pi/2 on the left at minus 3, 0; and t = 3 pi/4 at the lowest point, 0, minus 1.5.',
    });
    return withoutEmptyText(picture);
  },
};
