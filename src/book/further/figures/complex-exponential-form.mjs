// Figures for the Euler's formula topic page (src/pages/courses/further-pure/complex-exponential-form.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer.
import { argand } from '../figure-lib.mjs';

/** The description every question figure starts with: the ranges, so a screen reader knows the size of the picture and not the answer. */
const axesDescription = (re, im) => `Axes marked Re and Im, with the same scale on both. The real axis runs from ${re[0]} to ${re[1]} and the imaginary axis from ${im[0]} to ${im[1]}, with one unit between ticks.`;

const SQRT3 = Math.sqrt(3);

export const FIGURES = {
  // ---- lesson 1: e^(i theta) is a point on the unit circle (the worked example gives the numbers, so the description does too) ----
  'complex-exponential-form-unit-circle': () => {
    const diagram = argand({ re: [-2, 2], im: [-2, 2] });
    diagram.circle([0, 0], 1);
    diagram.vector(0.5, SQRT3 / 2, { label: 'z', side: 1 });
    diagram.vector(0.5, 0, { side: -1 });
    diagram.vector(0, SQRT3 / 2, { from: [0.5, 0] });
    return diagram.svg({
      id: 'complex-exponential-form-unit-circle',
      title: 'The number e to the i pi over 3 drawn as an arrow from the origin to a point on the circle of radius 1',
      desc: 'Axes marked Re and Im with the same scale on both, and a circle of radius 1 centred on the origin. An arrow from the origin to a point on the circle, one third of the way from the positive real axis to the negative real axis, is labelled z. Under it, a horizontal arrow of length 0.5 along the real axis and a vertical arrow of length about 0.87 form a right-angled triangle with the arrow z as its longest side. The angle at the origin is pi over 3.',
    });
  },

  // ---- lesson 3: a product has the moduli multiplied and the arguments added (the worked example gives the numbers) ----
  'complex-exponential-form-product': () => {
    const diagram = argand({ re: [-1, 4], im: [-1, 7] });
    diagram.vector(SQRT3, 1, { label: 'z', side: -1 });
    diagram.vector(1.5, 3 * SQRT3 / 2, { label: 'w', side: 1 });
    diagram.vector(0, 6, { label: 'zw', side: 1 });
    return diagram.svg({
      id: 'complex-exponential-form-product',
      title: 'Two numbers z and w and their product zw drawn as arrows from the origin',
      desc: 'Axes marked Re and Im with the same scale on both. Three arrows start at the origin. The arrow z has length 2 and makes an angle of pi over 6 with the positive real axis. The arrow w has length 3 and makes an angle of pi over 3. The arrow zw points straight up the imaginary axis and has length 6: its length is the lengths of z and w multiplied, and its angle, pi over 2, is the two angles added.',
    });
  },

  // ---- questions: no answers in the title or description ----
  'complex-exponential-form-find-form': () => {
    const diagram = argand({ re: [-4, 4], im: [-4, 4] });
    diagram.point(-2, -2, { label: 'z', dx: -12, dy: 26, anchor: 'end' });
    return diagram.svg({
      id: 'complex-exponential-form-find-form',
      title: 'An Argand diagram with one point labelled z',
      desc: `${axesDescription([-4, 4], [-4, 4])} One point is marked and labelled z.`,
    });
  },

  'complex-exponential-form-choose-point': () => {
    const diagram = argand({ re: [-2, 2], im: [-2, 2] });
    diagram.circle([0, 0], 1);
    diagram.point(SQRT3 / 2, 0.5, { label: 'A' });
    diagram.point(-SQRT3 / 2, 0.5, { label: 'B', dx: -12, anchor: 'end' });
    diagram.point(-SQRT3 / 2, -0.5, { label: 'C', dx: -12, dy: 26, anchor: 'end' });
    diagram.point(SQRT3 / 2, -0.5, { label: 'D', dy: 26 });
    return diagram.svg({
      id: 'complex-exponential-form-choose-point',
      title: 'An Argand diagram with the unit circle and four points on it labelled A, B, C and D',
      desc: `${axesDescription([-2, 2], [-2, 2])} A circle is centred on the origin. Four points on the circle are marked and labelled A, B, C and D, one in each quarter of the plane.`,
    });
  },
};
