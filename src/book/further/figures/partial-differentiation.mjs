// Figures for the Further Pure "Surfaces and partial differentiation" page
// (src/pages/courses/further-pure/partial-differentiation.html).
//
// A surface z = f(x, y) cannot be drawn flat, so each picture is a flat view that can be checked against its function:
//   1. a slice: the surface z = x^2 + 2y^2 cut by the plane y = 1 is the curve z = x^2 + 2, and its tangent at x = 1 has gradient f_x(1, 1) = 2;
//   2. a contour map of z = x^2 + 2y^2: closed ovals round a minimum, labelled with the height of each (the rings are drawn from x^2 + 2y^2 = k);
//   3. a contour map of a question: the heights labelled round the origin say what kind of stationary point it is, so the title and
//      description list only the labels and never the answer.
// Every curve is drawn FROM the function below, and test-unit/further-partial-differentiation.test.mjs recomputes the numbers
// the pictures carry (the tangent gradient, the heights on each ring). Plain inline SVG: no script and no request.
import { plane } from '../../alevel/figure-lib.mjs';

/** The surface of the first two pictures: z = x^2 + 2y^2. */
export const bowl = (x, y) => x * x + 2 * y * y;
/** The surface of the question picture: z = x^2 - y^2. */
export const pass = (x, y) => x * x - y * y;

/** The slice y = 1 of the bowl, and its tangent where x = 1. */
export const SLICE_Y = 1;
export const sliceOfBowl = (x) => bowl(x, SLICE_Y);
export const SLICE_TANGENT_X = 1;
export const SLICE_TANGENT_GRADIENT = 2;

/** The heights of the rings in the bowl contour map, and of the curves in the question map. */
export const BOWL_RING_HEIGHTS = [2, 8, 18];
export const PASS_HEIGHTS = [1, 4, -1, -4];
/** Where each labelled curve of the question map crosses an axis: the x-axis for a positive height, the y-axis for a negative one. */
export const passCrossing = (height) => (height > 0 ? Math.sqrt(height) : Math.sqrt(-height));

/** The ring bowl(x, y) = height as x = ..., y = ... for an angle t: an oval of half-width sqrt(height) and half-height sqrt(height / 2). */
const ring = (height) => [(t) => Math.sqrt(height) * Math.cos(t), (t) => Math.sqrt(height / 2) * Math.sin(t)];

export const FIGURES = {
  // ---- lesson 1: slicing the surface to get one variable ----
  'partial-differentiation-slice': () => {
    const graph = plane({ xmin: -2, xmax: 4.5, ymin: -1, ymax: 13, xstep: 1, ystep: 4, xlabel: 'x', ylabel: 'z' });
    graph.curve(sliceOfBowl, { from: -2, to: 3.5 });
    graph.line(0.2, 1.4, 3, 7, { cls: 'tangent' });
    graph.point(SLICE_TANGENT_X, sliceOfBowl(SLICE_TANGENT_X), { label: '(1, 3)', dx: 14, dy: 26 });
    graph.text(0.2, 11, 'slice y = 1:', { anchor: 'start' });
    graph.text(0.2, 9.2, 'z = x^2 + 2', { anchor: 'start' });
    graph.text(2.5, 4.2, 'gradient 2', { anchor: 'start' });
    return graph.svg({
      id: 'partial-differentiation-slice',
      title: 'The curve z equals x squared plus 2, and its tangent at the point 1, 3 with gradient 2',
      desc: 'A graph with x from minus 2 to 4.5 and z from minus 1 to 13. A U-shaped curve with its lowest point at x equal to 0 and z equal to 2 rises on both sides. A straight line touches the curve at the dot at 1, 3 and rises to the right with gradient 2. The curve is the slice y equal to 1 of the surface z equals x squared plus 2 y squared.',
    });
  },
  // ---- lesson 3: closed rings round a minimum ----
  'partial-differentiation-contours': () => {
    const graph = plane({ xmin: -5, xmax: 5, ymin: -4, ymax: 4, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', ticks: false, grid: false });
    for (const height of BOWL_RING_HEIGHTS) {
      const [horizontal, vertical] = ring(height);
      graph.parametric(horizontal, vertical, 0, 2 * Math.PI);
      graph.text(Math.sqrt(height), 0, String(height), { anchor: 'start', dx: 10, dy: -14 });
    }
    graph.point(0, 0, { label: '' });
    return graph.svg({
      id: 'partial-differentiation-contours',
      title: 'Contour lines of z equals x squared plus 2 y squared: three ovals round the origin, labelled 2, 8 and 18',
      desc: 'A graph of x and y with no scale. Three ovals, one inside the next, are centred on the origin and wider than they are tall. The labels 2, 8 and 18 sit just to the right of the point where each oval crosses the x-axis, from the smallest oval to the largest. The labels are the value of z on each oval, and z gets larger going outwards.',
    });
  },
  // ---- lesson 3 check set, question: what kind of stationary point? (the title and description list the labels only) ----
  'partial-differentiation-which-point': () => {
    const graph = plane({ xmin: -5, xmax: 5, ymin: -3.5, ymax: 3.5, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', ticks: false, grid: false });
    for (const height of [1, 4]) {
      // the branches x = +/- sqrt(height + y^2), where x^2 - y^2 = height; each label sits just outside its branch, above the x-axis
      for (const sign of [1, -1]) graph.parametric((t) => sign * Math.sqrt(height + t * t), (t) => t, -3.4, 3.4);
      graph.text(Math.sqrt(height), 0, String(height), { anchor: 'start', dx: 22, dy: -10 });
      graph.text(-Math.sqrt(height), 0, String(height), { anchor: 'end', dx: -22, dy: -10 });
    }
    for (const height of [-1, -4]) {
      // the branches y = +/- sqrt(-height + x^2), where x^2 - y^2 = height; each label sits right of the y-axis: the -1 labels in the gap between the two branches, the -4 labels outside them (above one and below the other, clear of the -1 curves)
      const reach = Math.sqrt(3.4 * 3.4 + height);
      for (const sign of [1, -1]) graph.parametric((t) => t, (t) => sign * Math.sqrt(-height + t * t), -reach, reach);
      graph.text(0, Math.sqrt(-height), String(height), { anchor: 'start', dx: 14, dy: height === -1 ? 33 : -28 });
      graph.text(0, -Math.sqrt(-height), String(height), { anchor: 'start', dx: 14, dy: height === -1 ? -13 : 46 });
    }
    graph.point(0, 0, { label: '' });
    return graph.svg({
      id: 'partial-differentiation-which-point',
      title: 'Contour lines of a function of x and y, labelled with its value, round the origin',
      desc: 'A graph of x and y with no scale and a dot at the origin. Two curves on the right of the origin are labelled 1 and 4, the smaller label nearer the origin, and two matching curves on the left carry the same labels. Two curves above the origin are labelled minus 1 and minus 4, the label minus 1 nearer the origin, and two matching curves below it carry the same labels. No curve passes through the origin.',
    });
  },
};
