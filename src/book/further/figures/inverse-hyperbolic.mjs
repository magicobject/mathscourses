// Figures for the Further Pure "Inverse hyperbolic functions" page (src/pages/courses/further-pure/inverse-hyperbolic.html).
//
// Every picture is a lesson picture and carries no question, so their descriptions may give the numbers. They are drawn from the
// logarithm forms the page derives; test-unit/further-inverse-hyperbolic.test.mjs checks the curves against inverses found by
// searching for the input of sinh, cosh and tanh built from e^x, so a wrong form could not agree with itself.
//   1. y = sinh(x) and y = arsinh(x), with the line y = x between them and one pair of dots that swap their coordinates.
//   Then two pictures for cosh: a horizontal line that meets y = cosh(x) twice, and the kept half with its inverse. They have no scale
//      numbers: questions ask where the inverse starts, so that corner is not labelled.
//   2. y = arcosh(x) from (1, 0), the dotted mirror-image branch that is not part of arcosh, and y = artanh(x) between x = -1 and x = 1.
import { plane } from '../../alevel/figure-lib.mjs';
import { numbersAtEdges } from '../graph-marks.mjs';

export const sinh = (x) => (Math.exp(x) - Math.exp(-x)) / 2;
export const arsinh = (x) => Math.log(x + Math.sqrt(x * x + 1));
export const arcosh = (x) => Math.log(x + Math.sqrt(x * x - 1));
export const artanh = (x) => 0.5 * Math.log((1 + x) / (1 - x));

/** The marked pair of dots in the first picture: sinh(ln 2) is 3/4, so (ln 2, 3/4) is on sinh and (3/4, ln 2) is on arsinh. */
export const MARKED_INPUT = Math.LN2;
export const MARKED_OUTPUT = 3 / 4;

export const cosh = (x) => (Math.exp(x) + Math.exp(-x)) / 2;
/** The worked example's value: cosh(x) = 5/3 has the two solutions ln 3 and -ln 3. */
export const COSH_VALUE = 5 / 3;
export const COSH_SOLUTION = Math.log(3);

export const FIGURES = {
  // ---- lesson 1: an inverse is the reflection in y = x ----
  'inverse-hyperbolic-arsinh-graph': () => {
    const graph = plane({ xmin: -4, xmax: 4, ymin: -4, ymax: 4, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1 });
    graph.straight(1, 0, { cls: 'guide' });
    graph.curve(sinh, { cls: 'curve-b' });
    graph.curve(arsinh);
    graph.point(MARKED_INPUT, MARKED_OUTPUT);
    graph.point(MARKED_OUTPUT, MARKED_INPUT);
    graph.text(-0.15, -3.35, 'y = sinh x', { anchor: 'end' });
    graph.text(3.9, 0.35, 'y = sinh^-1 x', { anchor: 'end' });
    graph.text(3.25, 3.55, 'y = x', { anchor: 'end' });
    return graph.svg({
      id: 'inverse-hyperbolic-arsinh-graph',
      title: 'The graphs of y equals sinh x and y equals inverse sinh x, with the line y equals x between them',
      desc: 'A graph with both axes from minus 4 to 4. The sinh curve is a dashed S shape through the origin that climbs steeply on the right and falls steeply on the left. The inverse sinh curve is a solid S shape through the origin that rises slowly: it is the mirror image of the sinh curve in the dotted line y equals x. Two dots are marked, one on each curve, where the first dot at x equals ln 2 and y equals 3 over 4 on the sinh curve swaps its coordinates with the second dot on the inverse sinh curve.',
    });
  },
  // ---- lesson 1: a horizontal line meets y = cosh x twice, so only half of the curve is kept ----
  'inverse-hyperbolic-cosh-twice': () => {
    const graph = plane({ width: 540, height: 500, left: 24, right: 44, top: 48, bottom: 60, xmin: -2.2, xmax: 2.2, ymin: 0, ymax: 4.4, xstep: 1, ystep: 1, grid: false, ticks: false });
    graph.line(-2.2, COSH_VALUE, 2.2, COSH_VALUE, { cls: 'line' });
    for (const x of [-COSH_SOLUTION, COSH_SOLUTION]) graph.line(x, 0, x, COSH_VALUE, { cls: 'guide' });
    graph.curve(cosh, { cls: 'curve-b', from: -2.2, to: 0 });
    graph.curve(cosh, { from: 0, to: 2.2 });
    for (const x of [-COSH_SOLUTION, COSH_SOLUTION]) graph.point(x, COSH_VALUE);
    graph.note(graph.X(-COSH_SOLUTION), graph.Y(0) + 36, '-ln 3', { anchor: 'middle' });
    graph.note(graph.X(COSH_SOLUTION), graph.Y(0) + 36, 'ln 3', { anchor: 'middle' });
    graph.note(graph.X(0) + 12, graph.Y(COSH_VALUE) - 14, 'y = 5/3');
    graph.note(graph.X(-1.6), graph.Y(3.3), 'not used');
    graph.note(graph.X(1.8), graph.Y(3.85), 'y = cosh x', { anchor: 'end' });
    graph.note(graph.X(1.6), graph.Y(3.3), 'kept', { anchor: 'end' });
    return graph.svg({
      id: 'inverse-hyperbolic-cosh-twice',
      title: 'The curve y equals cosh x and the horizontal line y equals 5 over 3, which meet at two points',
      desc: 'The curve y equals cosh x is a U shape that is its own mirror image in the y-axis. A horizontal line at y equals 5 over 3 meets it at two dots, one directly above minus ln 3 on the x-axis and one directly above ln 3. The right-hand half of the curve is solid and is labelled kept. The left-hand half is dashed and is labelled not used.',
    });
  },
  // ---- lesson 1: the kept half and its mirror image ----
  'inverse-hyperbolic-kept-half': () => {
    const graph = plane({ width: 540, height: 540, left: 36, right: 48, top: 48, bottom: 36, xmin: -0.3, xmax: 3, ymin: -0.3, ymax: 3, xstep: 1, ystep: 1, grid: false, ticks: false });
    graph.line(-0.3, -0.3, 3, 3, { cls: 'guide-dot' });
    graph.curve(cosh, { cls: 'curve-b', from: 0, to: 3 });
    graph.curve(arcosh, { from: 1, to: 3 });
    graph.point(COSH_SOLUTION, COSH_VALUE);
    graph.point(COSH_VALUE, COSH_SOLUTION);
    graph.note(graph.X(COSH_SOLUTION) - 14, graph.Y(COSH_VALUE) - 14, '(ln 3, 5/3)', { anchor: 'end' });
    graph.note(graph.X(COSH_VALUE) + 6, graph.Y(COSH_SOLUTION) + 52, '(5/3, ln 3)');
    graph.note(graph.X(1.38), graph.Y(2.5), 'y = cosh x', { anchor: 'end' });
    graph.note(graph.X(2.08), graph.Y(1.04), 'y = cosh^-1 x');
    graph.note(graph.X(2.5), graph.Y(2.02), 'y = x');
    return graph.svg({
      id: 'inverse-hyperbolic-kept-half',
      title: 'The right-hand half of y equals cosh x and its mirror image in the line y equals x, which is y equals inverse cosh x',
      desc: 'The right-hand half of the curve y equals cosh x is dashed and climbs more and more steeply. A dotted line y equals x slopes up below it. The mirror image in that line is a solid curve, y equals inverse cosh x, which rises more and more slowly. A dot on the dashed curve is labelled ln 3, 5 over 3. Its mirror image on the solid curve is labelled 5 over 3, ln 3.',
    });
  },
  // ---- lesson 3: inverse cosh, and the mirror image that is not part of it (no scale numbers, as in the two cosh pictures) ----
  'inverse-hyperbolic-arcosh-graph': () => {
    const graph = plane({ xmin: -0.5, xmax: 4.1, ymin: -2.6, ymax: 2.6, width: 520, height: 460, left: 20, right: 40, top: 48, bottom: 24, grid: false, ticks: false });
    graph.curve((x) => -arcosh(x), { cls: 'curve-c', from: 1, to: 4 });
    graph.curve(arcosh, { from: 1, to: 4 });
    graph.point(1, 0, { label: '(1, 0)', dx: -12, dy: -16, anchor: 'end' });
    graph.text(1.3, 2.2, 'y = cosh\u207b\u00b9 x', { anchor: 'start' });
    graph.text(1.3, -2.3, 'y = -cosh\u207b\u00b9 x', { anchor: 'start' });
    return graph.svg({
      id: 'inverse-hyperbolic-arcosh-graph',
      title: 'The graph of y equals inverse cosh x, with its mirror image in the x-axis',
      desc: 'Axes x and y without scale numbers. A solid curve labelled y equals inverse cosh x starts at the dot at 1, 0, leaves the axis steeply and then rises more slowly to the right. A dotted curve below the axis, its mirror image, is labelled y equals minus inverse cosh x. It is not part of inverse cosh.',
    });
  },
  // ---- lesson 3: inverse tanh is tanh reflected in y = x, between x = -1 and x = 1 (equal scales) ----
  'inverse-hyperbolic-artanh-graph': () => {
    const graph = plane({ xmin: -2.5, xmax: 2.5, ymin: -2.5, ymax: 2.5, width: 520, height: 548, left: 20, right: 40, top: 48, bottom: 40, grid: false, ticks: false });
    for (const x of [-1, 1]) graph.vline(x);
    // the line stops short of the corner, where the name of the solid curve stands
    graph.line(-2.5, -2.5, 1.6, 1.6, { cls: 'guide-dot' });
    graph.curve((x) => Math.tanh(x), { cls: 'curve-b', from: -2.4, to: 2.4 });
    graph.curve(artanh, { from: -0.9999, to: 0.9999 });
    graph.text(1, -1.6, 'x = 1', { anchor: 'start', dx: 12 });
    graph.text(-1, 1.6, 'x = -1', { anchor: 'end', dx: -12 });
    graph.text(1, 2.3, 'y = tanh\u207b\u00b9 x', { anchor: 'start', dx: 14 });
    graph.text(1.3, 0.4, 'y = tanh x', { anchor: 'start' });
    graph.text(1.6, 1.6, 'y = x', { anchor: 'start', dx: 10 });
    return graph.svg({
      id: 'inverse-hyperbolic-artanh-graph',
      title: 'The graph of y equals inverse tanh x between the lines x equals minus 1 and x equals 1, with y equals tanh x and the line y equals x',
      desc: 'Axes x and y with the same scale on both. Two dashed upright lines are labelled x equals minus 1 and x equals 1. A solid curve labelled y equals inverse tanh x lies between them, passes through the origin, and rises steeply near x equals 1 and falls steeply near x equals minus 1 without reaching either line. A dashed curve labelled y equals tanh x is its reflection in the dotted line y equals x.',
    });
  },
};
