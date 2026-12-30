// Figures for the Further Pure "Surfaces and partial differentiation" page
// (src/pages/courses/further-pure/partial-differentiation.html).
//
// A surface z = f(x, y) cannot be drawn flat, so each picture is a flat view that can be checked against its function:
//   1. a slice: the surface z = x^2 + 2y^2 cut by the plane y = 1 is the curve z = x^2 + 2, and its tangent at x = 1 has gradient f_x(1, 1) = 2;
//   2. a contour map of z = x^2 + 2y^2: closed ovals round a minimum, labelled with the height of each (the rings are drawn from x^2 + 2y^2 = k);
//   3. a contour map of a question: the heights labelled round the origin say what kind of stationary point it is, so the title and
//      description list only the labels and never the answer.
// Before the slice comes the surface itself, as a mesh (../solid-lib.mjs), and beside the contour map of the bowl come the contour
// map and the mesh of a saddle, z = x^2 - 2y^2.
// Every curve is drawn FROM the function below, and test-unit/further-partial-differentiation.test.mjs recomputes the numbers
// the pictures carry (the tangent gradient, the heights on each ring). Plain inline SVG: no script and no request.
import { plane } from '../../alevel/figure-lib.mjs';
import { moveOriginName } from '../graph-marks.mjs';
import { surfacePicture } from '../solid-lib.mjs';

/** The surface of the first two pictures: z = x^2 + 2y^2. */
export const bowl = (x, y) => x * x + 2 * y * y;
/** The saddle of lesson 3: z = x^2 - 2y^2. */
export const saddle = (x, y) => x * x - 2 * y * y;
/** The surface of the question picture: z = x^2 - y^2. */
export const pass = (x, y) => x * x - y * y;

/** The slice y = 1 of the bowl, and its tangent where x = 1. */
export const SLICE_Y = 1;
export const sliceOfBowl = (x) => bowl(x, SLICE_Y);
export const SLICE_TANGENT_X = 1;
export const SLICE_TANGENT_GRADIENT = 2;

/** Lesson 4: the slice y = 3 of z = x^2 y, its tangent at x = 2, and a step in x (drawn far larger than a small change would be). */
export const smallChange = (x, y) => x * x * y;
export const SMALL_STEP = Object.freeze({ x: 2, y: 3, deltaX: 1.2 });
export const stepSlice = (x) => smallChange(x, SMALL_STEP.y);
/** The partial derivative with respect to x at the point of contact: 2xy. */
export const STEP_GRADIENT = 2 * SMALL_STEP.x * SMALL_STEP.y;
export const stepTangent = (x) => stepSlice(SMALL_STEP.x) + STEP_GRADIENT * (x - SMALL_STEP.x);

/** The heights of the rings in the bowl contour map, and of the curves in the question map. */
export const BOWL_RING_HEIGHTS = [2, 8, 18];
export const PASS_HEIGHTS = [1, 4, -1, -4];
/** The heights of the curves in the saddle contour map. The curves of height 0 are the two straight lines y = x/root 2 and y = -x/root 2. */
export const SADDLE_HEIGHTS = [2, 8, -2, -8];
/** Where each labelled curve of the question map crosses an axis: the x-axis for a positive height, the y-axis for a negative one. */
export const passCrossing = (height) => (height > 0 ? Math.sqrt(height) : Math.sqrt(-height));

/** The ring bowl(x, y) = height as x = ..., y = ... for an angle t: an oval of half-width sqrt(height) and half-height sqrt(height / 2). */
const ring = (height) => [(t) => Math.sqrt(height) * Math.cos(t), (t) => Math.sqrt(height / 2) * Math.sin(t)];

export const FIGURES = {
  // ---- lesson 1: the surface that the slice is cut from ----
  'partial-differentiation-surface': () => {
    const picture = surfacePicture({ f: bowl, x: [-2, 2], y: [-1.5, 1.5], lines: [8, 6], heightScale: 0.2, axes: { x: 2.9, y: 3.4, z: 12 } });
    picture.cut({ y: SLICE_Y });
    picture.point(SLICE_TANGENT_X, SLICE_Y, { label: '(1, 1, 3)', dx: 0, dy: 44, anchor: 'middle' });
    picture.text([2, SLICE_Y, bowl(2, SLICE_Y)], 'y = 1', { anchor: 'start', dx: 14, dy: 4 });
    return picture.svg({
      id: 'partial-differentiation-surface',
      title: 'The surface z equals x squared plus 2 y squared, a bowl, with the curve where the plane y equals 1 cuts it',
      desc: 'Three axes meet at the origin: x to the right, z up, and y going away from you. A bowl stands on the origin, drawn as a net of curved lines. A heavy U-shaped curve, labelled y = 1, runs across the bowl from left to right, behind the lowest point. A dot on it is labelled (1, 1, 3).',
    });
  },
  // ---- lesson 1: slicing the surface to get one variable ----
  'partial-differentiation-slice': () => {
    const graph = plane({ xmin: -2, xmax: 4.5, ymin: -1, ymax: 13, xstep: 1, ystep: 4, xlabel: 'x', ylabel: 'z' });
    graph.curve(sliceOfBowl, { from: -2, to: 3.5 });
    graph.line(0.2, 1.4, 3, 7, { cls: 'tangent' });
    graph.point(SLICE_TANGENT_X, sliceOfBowl(SLICE_TANGENT_X), { label: '(1, 3)', dx: 14, dy: 42 });
    graph.text(0.2, 11.3, 'slice y = 1:', { anchor: 'start' });
    graph.text(0.2, 9, 'z = x^2 + 2', { anchor: 'start' });
    graph.text(2.5, 4.2, 'gradient 2', { anchor: 'start' });
    return moveOriginName(graph.svg({
      id: 'partial-differentiation-slice',
      title: 'The curve z equals x squared plus 2, and its tangent at the point 1, 3 with gradient 2',
      desc: 'A graph with x from minus 2 to 4.5 and z from minus 1 to 13. A U-shaped curve with its lowest point at x equal to 0 and z equal to 2 rises on both sides. A straight line touches the curve at the dot at 1, 3 and rises to the right with gradient 2. The curve is the slice y equal to 1 of the surface z equals x squared plus 2 y squared.',
    }), { dy: 6 });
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
  // ---- lesson 3: a saddle, as a contour map and as a surface ----
  'partial-differentiation-saddle-contours': () => {
    const [across, up] = [3.6, 2.9];
    const graph = plane({ xmin: -across, xmax: across, ymin: -up, ymax: up, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', ticks: false, grid: false });
    for (const sign of [1, -1]) graph.curve((x) => (sign * x) / Math.SQRT2, { from: -across, to: across, cls: 'curve-b' });
    for (const height of SADDLE_HEIGHTS) {
      for (const sign of [1, -1]) {
        if (height > 0) {
          // x = +/- sqrt(height + 2y^2), as far as the edge of the picture
          const reach = Math.min(up, Math.sqrt((across * across - height) / 2));
          graph.parametric((t) => sign * Math.sqrt(height + 2 * t * t), (t) => t, -reach, reach);
          graph.text(sign * Math.sqrt(height), 0, String(height), { anchor: sign > 0 ? 'start' : 'end', dx: sign * 40, dy: -14 });
        } else {
          // y = +/- sqrt((x^2 - height) / 2)
          const reach = Math.min(across, Math.sqrt(2 * up * up + height));
          graph.parametric((t) => t, (t) => sign * Math.sqrt((t * t - height) / 2), -reach, reach);
          graph.text(0, sign * Math.sqrt(-height / 2), String(height), { anchor: 'start', dx: 12, dy: sign > 0 ? -21 : 39 });
        }
      }
    }
    graph.text(across, across / Math.SQRT2, '0', { anchor: 'start', dx: 10, dy: 8 });
    graph.point(0, 0, { label: '' });
    return graph.svg({
      id: 'partial-differentiation-saddle-contours',
      title: 'Contour lines of z equals x squared minus 2 y squared: two crossing lines at height 0, and curves on either side of them',
      desc: 'A graph of x and y with no scale. Two dashed straight lines, labelled 0, cross at the origin. To the left and to the right of the origin, between the lines, are curves labelled 2 and 8, with 8 further out. Above and below the origin, between the lines, are curves labelled minus 2 and minus 8, with minus 8 further out. So z rises along the x-axis, both ways from the origin, and falls along the y-axis, both ways.',
    });
  },
  'partial-differentiation-saddle': () => {
    const picture = surfacePicture({ f: saddle, x: [-2, 2], y: [-1.5, 1.5], lines: [8, 6], heightScale: 0.3, depth: { right: 0.5, up: 0.4 }, axes: { x: 2.9, y: 3, z: 5 } });
    picture.cut({ x: 0 }, { cls: 'curve-c', behind: 'curve-c' });
    picture.cut({ y: 0 });
    picture.point(0, 0);
    picture.text([-2, 0, saddle(-2, 0)], 'up', { anchor: 'end', dx: -14, dy: 0 });
    picture.text([0, -1.5, saddle(0, -1.5)], 'down', { dx: 0, dy: 36 });
    return picture.svg({
      id: 'partial-differentiation-saddle',
      title: 'The surface z equals x squared minus 2 y squared, a saddle, with the two curves through the origin',
      desc: 'Three axes meet at the origin: x to the right, z up, and y going away from you. The surface, drawn as a net of curved lines, is shaped like a saddle or the middle of a mountain pass. A heavy solid curve, above the x-axis, goes through the origin and bends up on both sides. A short stretch of it on the right is dashed, where the surface hides it. A heavy dotted curve, below the y-axis, goes through the origin and bends down on both sides. A dot marks the origin, where both curves are level.',
    });
  },
  // ---- lesson 4: a step along the tangent, and what it misses ----
  'partial-differentiation-small-change': () => {
    const graph = plane({ xmin: 0, xmax: 4, ymin: 0, ymax: 32, width: 540, height: 560, left: 40, right: 40, top: 52, bottom: 50, xlabel: 'x', ylabel: 'z', ticks: false, grid: false });
    const { x, deltaX } = SMALL_STEP;
    const end = x + deltaX;
    const [start, along, up] = [stepSlice(x), stepTangent(end), stepSlice(end)];
    graph.line(x, start, end, start, { cls: 'line' });
    graph.line(end, start, end, along, { cls: 'line' });
    graph.line(end, along, end, up, { cls: 'curve-c' });
    graph.curve(stepSlice, { from: 0, to: end });
    graph.line(x - 0.75, stepTangent(x - 0.75), end, along, { cls: 'tangent' });
    graph.raw(`<g data-step="${[x, start, end, along, up].join(',')}"></g>`);
    graph.point(x, start);
    graph.text(x + deltaX / 2, start, '\u03b4x', { dy: 34 });
    graph.text(end, (start + along) / 2, 'f_x \u03b4x', { anchor: 'start', dx: 16, dy: 8 });
    graph.text(end, (along + up) / 2, 'error', { anchor: 'start', dx: 18, dy: 8 });
    graph.text(2.5, 23.5, 'curve', { anchor: 'end' });
    graph.text(1.68, 4.2, 'tangent', { cls: 'tangent-t', anchor: 'start' });
    graph.text(x, start, 'x = 2', { anchor: 'end', dx: -26, dy: -4 });
    return graph.svg({
      id: 'partial-differentiation-small-change',
      title: 'A curve and its tangent at x equals 2, a step delta x to the right, and the gap between them at the end of the step',
      desc: 'Axes x and z. The curve z = 3 x squared bends upwards from the origin. A straight tangent touches it at a dot labelled x = 2. A step straight across from the dot is labelled delta x. From the end of the step, a line straight up to the tangent is labelled f x times delta x. Above that, a short dotted gap from the tangent up to the curve is labelled error.',
    });
  },
  // ---- lesson 3 check set, question: what kind of stationary point? (the title and description list the labels only) ----
  'partial-differentiation-which-point': () => {
    const graph = plane({ xmin: -5, xmax: 5, ymin: -3.5, ymax: 3.5, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', ticks: false, grid: false });
    for (const height of [1, 4]) {
      // the branches x = +/- sqrt(height + y^2), where x^2 - y^2 = height; each label sits just outside its branch, above the x-axis
      for (const sign of [1, -1]) graph.parametric((t) => sign * Math.sqrt(height + t * t), (t) => t, -3.4, 3.4);
      graph.text(Math.sqrt(height), 0, String(height), { anchor: 'start', dx: height === 4 ? 34 : 27, dy: -10 });
      graph.text(-Math.sqrt(height), 0, String(height), { anchor: 'end', dx: height === 4 ? -34 : -27, dy: -10 });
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
