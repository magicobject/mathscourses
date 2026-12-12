// Figures for the Argand diagram and modulus-argument form topic page (src/pages/courses/further-pure/argand-modulus-argument.html).
// Each is an Argand diagram drawn from the complex numbers it shows, so a picture cannot disagree with the working.
// The titles and descriptions of the figures that go with a question do not give the answer.
import { argand } from '../figure-lib.mjs';

/** The description every question figure starts with: the ranges, so a screen reader knows the size of the picture and not the answer. */
const axesDescription = (re, im) => `Axes marked Re and Im, with the same scale on both. The real axis runs from ${re[0]} to ${re[1]} and the imaginary axis from ${im[0]} to ${im[1]}, with one unit between ticks.`;

/** Greek letters and the root sign for the figure labels, written as code points so this file stays plain ASCII. */
const THETA = String.fromCodePoint(0x3b8);
const PHI = String.fromCodePoint(0x3c6);
const ROOT = String.fromCodePoint(0x221a);

/** The arc of the circle about the origin with this `radius` (graph units), from angle `from` anticlockwise to angle `to` (radians, less than a half turn apart). */
const arcMarkup = (diagram, radius, from, to, className) => {
  const pointAt = (angle) => `${diagram.X(radius * Math.cos(angle)).toFixed(1)} ${diagram.Y(radius * Math.sin(angle)).toFixed(1)}`;
  const radiusInPixels = (radius * diagram.unit).toFixed(1);
  return `<path class="${className}" d="M${pointAt(from)} A${radiusInPixels} ${radiusInPixels} 0 0 0 ${pointAt(to)}"/>`;
};

/** A letter centred at the point `radius` graph units from the origin in the direction `angle`. */
const angleLabel = (diagram, radius, angle, text) => `<text class="svg-t alt" x="${diagram.X(radius * Math.cos(angle)).toFixed(1)}" y="${(diagram.Y(radius * Math.sin(angle)) + 8).toFixed(1)}" text-anchor="middle">${text}</text>`;

export const FIGURES = {
  // ---- lesson 1: the modulus is the length of the arrow (the worked example gives the numbers, so the description does too) ----
  'argand-modulus-argument-length': () => {
    const diagram = argand({ re: [-1, 5], im: [-1, 5] });
    diagram.vector(3, 4, { label: 'z', side: -1 });
    diagram.vector(3, 0, { label: '3', side: -1 });
    diagram.vector(0, 4, { from: [3, 0], label: '4' });
    return diagram.svg({
      id: 'argand-modulus-argument-length',
      title: 'The complex number z = 3 + 4i drawn as an arrow from the origin, with a right-angled triangle under it',
      desc: 'Axes marked Re and Im with the same scale on both. An arrow from the origin to the point 3 across and 4 up is labelled z. Under it, a horizontal arrow of length 3 along the real axis and a vertical arrow of length 4 form a right-angled triangle, and the arrow z is its longest side.',
    });
  },

  // ---- lesson 2: a sum is the diagonal of a parallelogram ----
  'argand-modulus-argument-sum': () => {
    const diagram = argand({ re: [-1, 5], im: [-1, 4] });
    diagram.vector(3, 1, { label: 'z', side: -1 });
    diagram.vector(1, 2, { label: 'w' });
    diagram.vector(1, 2, { from: [3, 1] });
    diagram.vector(3, 1, { from: [1, 2] });
    diagram.vector(4, 3, { label: 'z+w', side: -1 });
    return diagram.svg({
      id: 'argand-modulus-argument-sum',
      title: 'The sum of z = 3 + i and w = 1 + 2i drawn as the diagonal of a parallelogram',
      desc: 'Axes marked Re and Im with the same scale on both. Arrows from the origin show z, 3 across and 1 up, and w, 1 across and 2 up. Copies of each arrow, started at the tip of the other, complete a parallelogram. The arrow from the origin to the far corner, 4 across and 3 up, is z + w.',
    });
  },

  // ---- lesson 3: a number in the second quarter (the worked example gives the numbers, so the description does too) ----
  'argand-modulus-argument-quadrant': () => {
    const diagram = argand({ re: [-3, 2], im: [-1, 2] });
    const argument = (5 * Math.PI) / 6;
    diagram.vector(-Math.sqrt(3), 1, { label: 'z', side: 1 });
    diagram.vector(-Math.sqrt(3), 0, { label: `${ROOT}3`, side: -1, offset: 62 });
    diagram.vector(0, 1, { from: [-Math.sqrt(3), 0], label: '1', side: -1 });
    const angleMarks = [
      arcMarkup(diagram, 0.5, argument, Math.PI, 'curve'),
      angleLabel(diagram, 0.82, (argument + Math.PI) / 2, PHI),
      arcMarkup(diagram, 1.5, 0, argument, 'curve-b'),
      angleLabel(diagram, 1.8, Math.PI / 4, THETA),
    ].join('');
    return diagram.svg({
      id: 'argand-modulus-argument-quadrant',
      title: 'The complex number z = -sqrt(3) + i as an arrow from the origin, in the second quarter of the plane, with its two angles marked',
      desc: 'Axes marked Re and Im with the same scale on both. An arrow from the origin, labelled z, points up and to the left: about 1.73 to the left and 1 up. Under it, a horizontal side of length root 3 along the real axis and a vertical side of length 1 form a right-angled triangle. The small angle at the origin, between the arrow and the negative real axis, is the acute angle: it is marked with a short arc and labelled phi. The whole angle, from the positive real axis anticlockwise round to the arrow, is marked with a longer arc and labelled theta.',
    }).replace(/<\/svg>$/, `${angleMarks}</svg>`);
  },

  // ---- questions: no answers in the title or description ----
  'argand-modulus-argument-find-modulus': () => {
    const diagram = argand({ re: [-5, 3], im: [-1, 4] });
    diagram.point(-4, 3, { label: 'z', dx: 12, dy: -12 });
    return diagram.svg({
      id: 'argand-modulus-argument-find-modulus',
      title: 'An Argand diagram with one point labelled z',
      desc: `${axesDescription([-5, 3], [-1, 4])} One point is marked and labelled z.`,
    });
  },

  'argand-modulus-argument-find-argument': () => {
    const diagram = argand({ re: [-4, 4], im: [-4, 4] });
    diagram.point(-3, -3, { label: 'z', dx: -12, dy: 26, anchor: 'end' });
    return diagram.svg({
      id: 'argand-modulus-argument-find-argument',
      title: 'An Argand diagram with one point labelled z',
      desc: `${axesDescription([-4, 4], [-4, 4])} One point is marked and labelled z.`,
    });
  },

  'argand-modulus-argument-choose-argument': () => {
    const diagram = argand({ re: [-4, 4], im: [-4, 4] });
    diagram.point(1, 1, { label: 'A' });
    diagram.point(-2, 2, { label: 'B', dx: -12, anchor: 'end' });
    diagram.point(-3, -3, { label: 'C', dx: -12, dy: 26, anchor: 'end' });
    diagram.point(2, -2, { label: 'D', dy: 26 });
    return diagram.svg({
      id: 'argand-modulus-argument-choose-argument',
      title: 'An Argand diagram with four points labelled A, B, C and D',
      desc: `${axesDescription([-4, 4], [-4, 4])} Four points are marked and labelled A, B, C and D, one in each quarter of the plane.`,
    });
  },

  'argand-modulus-argument-choose-sum': () => {
    const diagram = argand({ re: [-6, 6], im: [-5, 5] });
    diagram.point(2, 3, { label: 'z' });
    diagram.point(-3, 1, { label: 'w', dx: -12, anchor: 'end' });
    diagram.point(-1, 4, { label: 'A', dx: -12, anchor: 'end' });
    diagram.point(5, 2, { label: 'B' });
    diagram.point(-5, -2, { label: 'C', dx: -12, dy: 26, anchor: 'end' });
    diagram.point(1, -4, { label: 'D', dy: 26 });
    return diagram.svg({
      id: 'argand-modulus-argument-choose-sum',
      title: 'An Argand diagram with two points labelled z and w and four more labelled A, B, C and D',
      desc: `${axesDescription([-6, 6], [-5, 5])} Two points are marked and labelled z and w. Four more points are marked and labelled A, B, C and D.`,
    });
  },
};
