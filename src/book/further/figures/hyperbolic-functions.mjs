// Figures for the Further Pure "Hyperbolic functions" page (src/pages/courses/further-pure/hyperbolic-functions.html).
//
// Every picture is drawn FROM the functions they show, built from e^x as the page defines them. They carry no question, so
// their descriptions may give the numbers.
//   0. Near x = 1: y = cosh(x) halfway between y = e^x and y = e^(-x), with a gap of sinh(1) on each side. The curves are drawn
//      only from 0.7 to 1.5, so that the least value of cosh, which a question asks about, is not on the picture.
//   1. y = cosh(x) and y = sinh(x) with the curve y = e^x / 2 that both approach, and the two dots at x = ln 2 (sinh 3/4, cosh 5/4).
//   2. y = tanh(x) between its asymptotes y = 1 and y = -1, and an unlabelled dot at x = ln 2 (its value is a question on the page).
import { plane } from '../../alevel/figure-lib.mjs';
import { numbersAtEdges } from '../graph-marks.mjs';

/** The three functions, built from e^x (not from Math.sinh), so the picture shows what the page defines. */
export const sinh = (x) => (Math.exp(x) - Math.exp(-x)) / 2;
export const cosh = (x) => (Math.exp(x) + Math.exp(-x)) / 2;
export const tanh = (x) => sinh(x) / cosh(x);
/** The curve that sinh and cosh both approach for large x. */
export const halfExponential = (x) => Math.exp(x) / 2;

/** The x-value of the marked dots: ln 2, where e^x is 2 and e^(-x) is 1/2. */
export const MARKED_X = Math.LN2;

/** The stretch of x drawn in the picture of cosh halfway between the two powers of e, and the place where the gaps are marked. */
export const NEAR_ONE = Object.freeze({ from: 0.7, to: 1.5, at: 1 });

/** The height of the level line in the three pictures that count solutions. */
export const MEETING_HEIGHT = 3;

/** One graph, the line y = 3 and a dot at each place where they meet. No scale numbers: a question asks for the least value of cosh. */
function countPicture({ name, curve, ymin, ymax, meetings, asymptote = null, title, desc }) {
  const graph = plane({ xmin: -3, xmax: 3.4, ymin, ymax, width: 520, height: 420, left: 20, right: 44, top: 44, bottom: 24, grid: false, ticks: false });
  graph.line(-3, MEETING_HEIGHT, 3, MEETING_HEIGHT, { cls: 'curve-b' });
  if (asymptote !== null) {
    graph.line(-3, asymptote, 3, asymptote, { cls: 'guide-dot' });
    graph.text(-3, asymptote, `y = ${asymptote}`, { anchor: 'start', dy: -14 });
  }
  graph.curve(curve, { from: -2.4, to: 2.4 });
  for (const x of meetings) graph.point(x, MEETING_HEIGHT);
  graph.text(-3, MEETING_HEIGHT, `y = ${MEETING_HEIGHT}`, { anchor: 'start', dy: -14 });
  graph.text(1.2, ymin, `y = ${name} x`, { anchor: 'start', dy: -16 });
  return graph.svg({ id: `hyperbolic-functions-count-${name}`, title, desc });
}

/** A plane with 120 units to 1 along both axes, so that a circle looks like a circle and the two pictures compare. */
function equalScale({ xmin, xmax, ymin, ymax }) {
  const scale = 120;
  return plane({ xmin, xmax, ymin, ymax, width: Math.round((xmax - xmin) * scale) + 60, height: Math.round((ymax - ymin) * scale) + 80, left: 20, right: 40, top: 48, bottom: 32, grid: false, ticks: false });
}

export const FIGURES = {
  // ---- lesson 1: cosh is halfway between e^x and e^(-x), and sinh is the gap ----
  'hyperbolic-functions-halfway': () => {
    const { from, to, at } = NEAR_ONE;
    const graph = plane({ width: 540, height: 540, left: 92, right: 36, top: 48, bottom: 48, xmin: 0, xmax: 2.2, ymin: 0, ymax: 5, xstep: 1, ystep: 1, grid: false, ticks: false });
    const heights = [Math.exp(at), cosh(at), Math.exp(-at)];
    for (const height of heights) {
      graph.line(0, height, at, height, { cls: 'guide' });
      graph.note(graph.X(0) - 10, graph.Y(height) + 9, height.toFixed(3), { anchor: 'end' });
    }
    graph.line(at, 0, at, heights[0], { cls: 'guide' });
    graph.curve(Math.exp, { cls: 'curve-b', from, to });
    graph.curve((x) => Math.exp(-x), { cls: 'curve-c', from, to });
    graph.curve(cosh, { from, to });
    for (const height of heights) graph.point(at, height);
    // the two equal gaps, each with an arrowhead at both ends
    const x = graph.X(0.1);
    for (const [upper, lower] of [[heights[0], heights[1]], [heights[1], heights[2]]]) {
      const [y1, y2] = [graph.Y(upper) + 4, graph.Y(lower) - 4];
      graph.raw(`<line class="line" data-gap="${(upper - lower).toFixed(6)}" x1="${x}" y1="${(y1 + 9).toFixed(1)}" x2="${x}" y2="${(y2 - 9).toFixed(1)}"/><polygon class="arrowhead" points="${x},${y1.toFixed(1)} ${x - 6},${(y1 + 12).toFixed(1)} ${x + 6},${(y1 + 12).toFixed(1)}"/><polygon class="arrowhead" points="${x},${y2.toFixed(1)} ${x - 6},${(y2 - 12).toFixed(1)} ${x + 6},${(y2 - 12).toFixed(1)}"/>`);
      graph.note(x + 14, (y1 + y2) / 2 + 9, 'sinh(1)');
    }
    for (const [name, value] of [['y = e^x', Math.exp(to)], ['y = cosh x', cosh(to)], ['y = e^(-x)', Math.exp(-to)]]) graph.note(graph.X(to) + 12, graph.Y(value) + 9, name);
    graph.note(graph.X(at), graph.Y(0) + 34, '1', { anchor: 'middle' });
    return graph.svg({
      id: 'hyperbolic-functions-halfway',
      title: 'Near x equals 1, the curve y equals cosh x runs halfway between y equals e to the x and y equals e to the minus x',
      desc: 'Three curves near x equals 1. The dashed curve y equals e to the x is the highest and climbs. The dotted curve y equals e to the minus x is the lowest and falls. The solid curve y equals cosh x runs halfway between them. At x equals 1 there is a dot on each curve, at the heights 2.718, 1.543 and 0.368. The gap from the cosh dot up to the highest dot and the gap down to the lowest dot are equal, and each is labelled sinh(1).',
    });
  },
  // ---- lesson 2: sinh and cosh together ----
  'hyperbolic-functions-sinh-cosh-graph': () => {
    const graph = plane({ xmin: -2.5, xmax: 2.5, ymin: -4, ymax: 6, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 2 });
    graph.curve(halfExponential, { cls: 'curve-c', from: -2.5, to: 2.5 });
    graph.curve(cosh);
    graph.curve(sinh, { cls: 'curve-b' });
    // the two dots at x = ln 2 are not labelled on the picture (the caption gives their values): their labels would run into the curves
    graph.point(0, 1, { label: '(0, 1)', dx: -36, dy: -40, anchor: 'end' });
    graph.point(MARKED_X, sinh(MARKED_X));
    graph.point(MARKED_X, cosh(MARKED_X));
    graph.text(-1.9, 4.6, 'y = cosh x', { anchor: 'start' });
    graph.text(1.2, -2.6, 'y = sinh x', { anchor: 'start' });
    graph.text(-2.4, 0.95, 'y = e^x/2', { anchor: 'start' });
    return graph.svg({
      id: 'hyperbolic-functions-sinh-cosh-graph',
      title: 'The graphs of y equals cosh x and y equals sinh x, with the curve y equals e to the x over 2',
      desc: 'A graph with x along the bottom, from minus 2.5 to 2.5, and y up the side, from minus 4 to 6. The cosh curve is a U shape, symmetric about the y-axis, with its lowest point at 0, 1. The sinh curve is an S shape through the origin that rises all the way, with rotational symmetry about the origin. For large positive x the cosh curve lies just above the dotted curve e to the x over 2 and the sinh curve just under it, and both close in on it. Two dots at x equals ln 2 mark sinh at 3 over 4 and cosh at 5 over 4.',
    });
  },
  // ---- lesson 2: tanh between its asymptotes ----
  'hyperbolic-functions-tanh-graph': () => {
    const graph = plane({ xmin: -4, xmax: 4, ymin: -1.5, ymax: 1.5, xstep: 1, ystep: 0.5, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1 });
    graph.hline(1);
    graph.hline(-1);
    graph.curve(tanh);
    graph.point(MARKED_X, tanh(MARKED_X), {});
    graph.text(-3.9, 1.12, 'y = 1', { anchor: 'start' });
    graph.text(3.9, -1.38, 'y = -1', { anchor: 'end' });
    return graph.svg({
      id: 'hyperbolic-functions-tanh-graph',
      title: 'The graph of y equals tanh x between the lines y equals 1 and y equals minus 1',
      desc: 'A graph with x along the bottom, from minus 4 to 4, and y up the side, from minus 1.5 to 1.5. Two dashed horizontal lines mark y equals 1 and y equals minus 1. The tanh curve is an S shape through the origin. It rises steadily in the middle, then flattens, getting closer to y equals 1 on the right and to y equals minus 1 on the left without reaching either. A dot marks one point on the curve, in the first quarter.',
    });
  },

  // ---- lesson 2: the line y = 3 and each of the three graphs ----
  'hyperbolic-functions-count-cosh': () => countPicture({
    name: 'cosh', curve: cosh, ymin: -1, ymax: 5.5, meetings: [-Math.acosh(MEETING_HEIGHT), Math.acosh(MEETING_HEIGHT)],
    title: 'The graph of y equals cosh x and the dashed line y equals 3, which meet twice',
    desc: 'The U-shaped graph of y equals cosh x, symmetrical about the y-axis, and a dashed level line labelled y equals 3. There are two dots where they meet, one on each side of the y-axis.',
  }),
  'hyperbolic-functions-count-sinh': () => countPicture({
    name: 'sinh', curve: sinh, ymin: -5, ymax: 5, meetings: [Math.asinh(MEETING_HEIGHT)],
    title: 'The graph of y equals sinh x and the dashed line y equals 3, which meet once',
    desc: 'The graph of y equals sinh x, rising all the way through the origin, and a dashed level line labelled y equals 3. There is one dot where they meet, to the right of the y-axis.',
  }),
  'hyperbolic-functions-count-tanh': () => countPicture({
    name: 'tanh', curve: tanh, ymin: -2, ymax: 4, meetings: [], asymptote: 1,
    title: 'The graph of y equals tanh x stays below the line y equals 1, so it does not meet the dashed line y equals 3',
    desc: 'The graph of y equals tanh x, rising through the origin and flattening out below a dotted level line labelled y equals 1. A dashed level line labelled y equals 3 is well above it. There is no meeting point.',
  }),

  // ---- why the name: the same pattern on the circle and on the hyperbola, at one scale ----
  'hyperbolic-functions-on-circle': () => {
    const graph = equalScale({ xmin: -1.4, xmax: 2.4, ymin: -1.5, ymax: 1.6 });
    graph.parametric(Math.cos, Math.sin, 0, 2 * Math.PI);
    graph.point(Math.cos(MARKED_X), Math.sin(MARKED_X));
    graph.text(Math.cos(MARKED_X), Math.sin(MARKED_X), '(cos t, sin t)', { anchor: 'start', dx: 18, dy: -12 });
    graph.text(0.35, -1.3, 'x\u00b2 + y\u00b2 = 1', { anchor: 'start', dx: 24 });
    return graph.svg({
      id: 'hyperbolic-functions-on-circle',
      title: 'The point cos t, sin t on the circle x squared plus y squared equals 1',
      desc: 'Axes x and y with the same scale on both, and the circle x squared plus y squared equals 1 about the origin. A dot on the circle, above and to the right of the origin, is labelled cos t, sin t.',
    });
  },
  'hyperbolic-functions-on-hyperbola': () => {
    const graph = equalScale({ xmin: -0.3, xmax: 3.5, ymin: -2.2, ymax: 2.2 });
    for (const sign of [1, -1]) graph.line(0, 0, 2.05, 2.05 * sign, { cls: 'guide' });
    graph.parametric(cosh, sinh, -1.35, 1.35);
    graph.point(cosh(MARKED_X), sinh(MARKED_X));
    graph.text(cosh(MARKED_X), sinh(MARKED_X), '(cosh t, sinh t)', { anchor: 'start', dx: 18, dy: 30 });
    graph.text(2.05, 2.05, 'y = x', { anchor: 'start', dx: 12 });
    graph.text(2.05, -2.05, 'y = \u2212x', { anchor: 'start', dx: 12, dy: 12 });
    graph.text(2, -0.6, 'x\u00b2 \u2212 y\u00b2 = 1', { anchor: 'start' });
    return graph.svg({
      id: 'hyperbolic-functions-on-hyperbola',
      title: 'The point cosh t, sinh t on the right-hand branch of the hyperbola x squared minus y squared equals 1',
      desc: 'Axes x and y with the same scale on both. The right-hand branch of the hyperbola x squared minus y squared equals 1 crosses the x-axis at 1 and opens to the right, between the dashed lines y equals x and y equals minus x. A dot on it, above the x-axis, is labelled cosh t, sinh t.',
    });
  },
};
