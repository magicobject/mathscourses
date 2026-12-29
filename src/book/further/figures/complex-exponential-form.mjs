// Figures for the Euler's formula topic page (src/pages/courses/further-pure/complex-exponential-form.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer.
import { argand } from '../figure-lib.mjs';
import { argandWithEdgeNumbers } from '../graph-marks.mjs';

/** The description every question figure starts with: the ranges, so a screen reader knows the size of the picture and not the answer. */
const axesDescription = (re, im) => `Axes marked Re and Im, with the same scale on both. The real axis runs from ${re[0]} to ${re[1]} and the imaginary axis from ${im[0]} to ${im[1]}, with one unit between ticks.`;

const SQRT3 = Math.sqrt(3);
const PI_SIGN = String.fromCodePoint(0x3c0);
const THETA = String.fromCodePoint(0x3b8);

/** The angle of the worked example 1 + e^(i theta) in lesson 5. */
export const HALF_ANGLE_THETA = (2 * Math.PI) / 3;

/** A part of a computed number, rounded so that the figure's data attributes read 0.5 and not 0.4999999999. */
const tidy = (value) => Math.round(value * 1000) / 1000 + 0;

export const FIGURES = {
  // ---- lesson 1: e^(i theta) is a point on the unit circle (the worked example gives the numbers, so the description does too) ----
  'complex-exponential-form-unit-circle': () => {
    // numbers at the edges: the circle passes through -i's own tick and would hide its minus sign
    const diagram = argandWithEdgeNumbers({ re: [-2, 2], im: [-2, 2], keepOriginName: true, keepLowestName: true });
    diagram.circle([0, 0], 1);
    diagram.vector(0.5, SQRT3 / 2);
    diagram.text(0.5, SQRT3 / 2, 'z', { dx: 16, dy: -8, anchor: 'start' }); // just outside the circle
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

  // ---- lesson 5: 1 + e^(i theta) is the diagonal of a rhombus, at half the angle (after the worked example, which gives the numbers) ----
  'complex-exponential-form-half-angle': () => {
    const diagram = argand({ re: [-1, 1.75], im: [-0.5, 1.9], width: 590, hideTicks: { im: [1] } });
    const one = [1, 0];
    const other = [tidy(Math.cos(HALF_ANGLE_THETA)), tidy(Math.sin(HALF_ANGLE_THETA))];
    const sum = [tidy(one[0] + other[0]), tidy(one[1] + other[1])];
    // the side from 1 starts a little way up, clear of the number 1 on the axis
    diagram.segment([one[0] + 0.18 * other[0], one[1] + 0.18 * other[1]], sum).segment(other, sum);
    diagram.vector(...one);
    diagram.vector(...other);
    diagram.vector(...sum);
    // two equal arcs, one each side of the diagonal, each with a short stroke across it (mirror images in the diagonal, and clear of the imaginary axis): the diagonal halves the angle
    const half = HALF_ANGLE_THETA / 2;
    diagram.arc(0.25, 0, half).arc(0.25, half, HALF_ANGLE_THETA);
    for (const middle of [0.3 * half, 1.7 * half]) diagram.segment([0.2 * Math.cos(middle), 0.2 * Math.sin(middle)], [0.3 * Math.cos(middle), 0.3 * Math.sin(middle)], { cls: 'line' });
    diagram.text(0.575 * Math.cos(half * 0.5), 0.575 * Math.sin(half * 0.5), `${PI_SIGN}/3`, { dy: 8 });
    diagram.text(...other, `e^(2${PI_SIGN}i/3)`, { dx: -12, dy: 8, anchor: 'end' });
    // beside the far corner, where the diagonal ends
    diagram.text(...sum, 'diagonal:', { dx: 14, dy: -52, anchor: 'start' });
    diagram.text(...sum, `2cos(${THETA}/2)`, { dx: 14, dy: -8, anchor: 'start' });
    return diagram.svg({
      id: 'complex-exponential-form-half-angle',
      title: 'One plus e to the 2 pi i over 3 drawn as the diagonal of a rhombus',
      desc: 'Axes marked Re and Im with the same scale on both. Arrows of length 1 from the origin go to the point 1 and to the point e to the 2 pi i over 3. Two dashed sides of length 1 complete a rhombus. The diagonal arrow from the origin to the far corner is the sum, of length 2 cos of theta over 2. Two equal arcs, one each side of it, show that it makes an angle of pi over 3 with the positive real axis, half of the angle 2 pi over 3.',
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
    const diagram = argandWithEdgeNumbers({ re: [-2, 2], im: [-2, 2] });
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
