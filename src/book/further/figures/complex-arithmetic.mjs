// Figures for the Complex numbers topic page (src/pages/courses/further-pure/complex-arithmetic.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer.
import { argand } from '../figure-lib.mjs';

const AXES_DESCRIPTION = 'Axes marked Re and Im, with the same scale on both, each running from -4 to 4 with one unit between ticks.';

export const FIGURES = {
  // ---- lesson 7: reading a point (the worked example gives the numbers, so the description does too) ----
  'complex-arithmetic-plot': () => {
    const diagram = argand({ re: [-4, 4], im: [-3, 3] });
    diagram.point(3, 2, { label: 'z' });
    diagram.point(-2, 1, { label: 'w' });
    diagram.point(0, -2, { label: 'u' });
    return diagram.svg({
      id: 'complex-arithmetic-plot',
      title: 'Three complex numbers plotted on an Argand diagram: z = 3 + 2i, w = -2 + i and u = -2i',
      desc: 'Axes marked Re and Im with the same scale on both. The point z is 3 across and 2 up, the point w is 2 to the left and 1 up, and the point u is on the imaginary axis, 2 below the origin.',
    });
  },

  // ---- lesson 7: the conjugate is a mirror image in the real axis ----
  'complex-arithmetic-conjugate': () => {
    const diagram = argand({ re: [-1, 5], im: [-3, 3] });
    diagram.point(3, 2, { label: 'z' });
    diagram.point(3, -2, { label: 'z*', dy: 26 });
    return diagram.svg({
      id: 'complex-arithmetic-conjugate',
      title: 'The complex number z = 3 + 2i and its conjugate z* = 3 - 2i on an Argand diagram',
      desc: 'Axes marked Re and Im with the same scale on both. The point z is 3 across and 2 up. The point z* is 3 across and 2 down, directly below z and the same distance from the real axis: the mirror image of z in the real axis.',
    });
  },

  // ---- questions in lesson 7's check: no answers in the title or description ----
  'complex-arithmetic-find-z': () => {
    const diagram = argand({ re: [-4, 4], im: [-4, 4] });
    diagram.point(-2, 3, { label: 'z' });
    return diagram.svg({
      id: 'complex-arithmetic-find-z',
      title: 'An Argand diagram with one point labelled z',
      desc: `${AXES_DESCRIPTION} One point is marked and labelled z.`,
    });
  },

  'complex-arithmetic-find-w': () => {
    const diagram = argand({ re: [-4, 4], im: [-4, 4] });
    diagram.point(-3, -2, { label: 'w' });
    return diagram.svg({
      id: 'complex-arithmetic-find-w',
      title: 'An Argand diagram with one point labelled w',
      desc: `${AXES_DESCRIPTION} One point is marked and labelled w.`,
    });
  },

  'complex-arithmetic-choose': () => {
    const diagram = argand({ re: [-4, 4], im: [-4, 4] });
    diagram.point(2, 3, { label: 'A' });
    diagram.point(2, -3, { label: 'B', dy: 26 });
    diagram.point(-2, 3, { label: 'C', dx: -12, anchor: 'end' });
    diagram.point(-2, -3, { label: 'D', dx: -12, dy: 26, anchor: 'end' });
    return diagram.svg({
      id: 'complex-arithmetic-choose',
      title: 'An Argand diagram with four points labelled A, B, C and D',
      desc: `${AXES_DESCRIPTION} Four points are marked and labelled A, B, C and D, one in each quarter of the plane.`,
    });
  },
};
