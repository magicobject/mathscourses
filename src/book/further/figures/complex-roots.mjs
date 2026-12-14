// Figures for the nth roots and roots of unity topic page (src/pages/courses/further-pure/complex-roots.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer, but they do say where every
// marked point is, so a reader who cannot see the picture has what the question needs.
import { argand } from '../figure-lib.mjs';

/** The description every question figure starts with: the ranges, so a screen reader knows the size of the picture and not the answer. */
const axesDescription = (re, im) => `Axes marked Re and Im, with the same scale on both. The real axis runs from ${re[0]} to ${re[1]} and the imaginary axis from ${im[0]} to ${im[1]}, with one unit between ticks.`;

const SQRT3 = Math.sqrt(3);

export const FIGURES = {
  // ---- lesson 1: the three cube roots of 8 (the worked example gives the numbers, so the description does too) ----
  'complex-roots-cube-roots': () => {
    const diagram = argand({ re: [-3, 3], im: [-3, 3] });
    diagram.circle([0, 0], 2);
    diagram.vector(2, 0, { label: 'z0', side: -1 });
    diagram.vector(-1, SQRT3, { label: 'z1', side: 1 });
    diagram.vector(-1, -SQRT3, { label: 'z2', side: 1 });
    return diagram.svg({
      id: 'complex-roots-cube-roots',
      title: 'The three cube roots of 8 drawn as arrows from the origin to points on a circle of radius 2',
      desc: 'Axes marked Re and Im with the same scale on both, and a circle of radius 2 centred on the origin. Three arrows start at the origin. The arrow z0 goes along the positive real axis to the point 2. The arrow z1 goes to the point minus 1 plus root 3 i, one third of a turn anticlockwise from z0. The arrow z2 goes to the point minus 1 minus root 3 i, another third of a turn on. The three points are the corners of an equilateral triangle.',
    });
  },

  // ---- lesson 3: the six sixth roots of 64 are the corners of a regular hexagon (the worked example gives the numbers) ----
  'complex-roots-hexagon': () => {
    const diagram = argand({ re: [-3, 3], im: [-3, 3] });
    diagram.circle([0, 0], 2);
    diagram.vector(2, 0, { label: 'A', side: -1 });
    diagram.vector(1, SQRT3, { label: 'B', side: 1 });
    diagram.vector(-1, SQRT3, { label: 'C', side: 1 });
    diagram.vector(-2, 0, { label: 'D', side: 1 });
    diagram.vector(-1, -SQRT3, { label: 'E', side: 1 });
    diagram.vector(1, -SQRT3, { label: 'F', side: 1 });
    return diagram.svg({
      id: 'complex-roots-hexagon',
      title: 'The six sixth roots of 64 drawn as arrows from the origin to the corners of a regular hexagon',
      desc: 'Axes marked Re and Im with the same scale on both, and a circle of radius 2 centred on the origin. Six arrows start at the origin and end on the circle, each a sixth of a turn anticlockwise from the one before. A is the point 2 on the positive real axis. B is the point 1 plus root 3 i. C is the point minus 1 plus root 3 i. D is the point minus 2. E is the point minus 1 minus root 3 i. F is the point 1 minus root 3 i. The six points are the corners of a regular hexagon.',
    });
  },

  // ---- questions: no answers in the title or description ----
  'complex-roots-find-vertex': () => {
    const diagram = argand({ re: [-5, 5], im: [-5, 5] });
    diagram.circle([0, 0], 4);
    diagram.point(0, 4, { label: 'P', dx: 12 });
    return diagram.svg({
      id: 'complex-roots-find-vertex',
      title: 'An Argand diagram with a circle centred on the origin and one point P on it',
      desc: `${axesDescription([-5, 5], [-5, 5])} A circle of radius 4 is centred on the origin. One point on the circle is marked and labelled P, at 4i, where the circle crosses the positive imaginary axis.`,
    });
  },

  'complex-roots-choose-vertex': () => {
    const diagram = argand({ re: [-3, 3], im: [-3, 3] });
    diagram.circle([0, 0], 2);
    diagram.point(1, SQRT3, { label: 'A' });
    diagram.point(SQRT3, 1, { label: 'B', dy: 26 });
    diagram.point(0, 2, { label: 'C', dx: -12, anchor: 'end' });
    diagram.point(-SQRT3, 1, { label: 'D', dx: -12, anchor: 'end' });
    return diagram.svg({
      id: 'complex-roots-choose-vertex',
      title: 'An Argand diagram with a circle centred on the origin and four points on it labelled A, B, C and D',
      desc: `${axesDescription([-3, 3], [-3, 3])} A circle of radius 2 is centred on the origin. Four points on the circle are marked, all in the upper half of the plane. A is at the point (1, root 3). B is at (root 3, 1). C is at (0, 2). D is at (minus root 3, 1).`,
    });
  },
};
