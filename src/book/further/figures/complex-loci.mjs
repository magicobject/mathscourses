// Figures for the Loci and regions topic page (src/pages/courses/further-pure/complex-loci.html).
// Each is an Argand diagram drawn from the numbers it shows, so a picture cannot disagree with the working.
// The lesson figures label each boundary with its inequality. The question figures never do: their legend rows say only whether the
// boundary is dashed or solid, and their titles and descriptions say which side is shaded (a screen reader needs that) but give no numbers.
import { argand } from '../figure-lib.mjs';
import { argandWithEdgeNumbers } from '../graph-marks.mjs';

const PI = Math.PI;

/** The description every question figure starts with: the ranges, so a screen reader knows the size of the picture and not the answer. */
const axesDescription = (re, im) => `Axes marked Re and Im, with the same scale on both. The real axis runs from ${re[0]} to ${re[1]} and the imaginary axis from ${im[0]} to ${im[1]}, with one unit between ticks.`;

/** The words a question figure puts in its key: whether the boundary is dashed or solid, and nothing about where it is. */
const DASHED_KEY = 'dashed: not included (< or >)';
const SOLID_KEY = 'solid: included (<= or >=)';

export const FIGURES = {
  // ---- lesson 1: a circle (the worked example gives the numbers, so the description does too) ----
  'complex-loci-circle': () => {
    const diagram = argand({ re: [-1, 7], im: [-1, 5] });
    diagram.circle([3, 2], 2, { label: '|z - 3 - 2i| = 2' });
    diagram.point(3, 2, { label: 'a', dx: -14, dy: 28, anchor: 'end' });
    diagram.vector(0, 2, { from: [3, 2], label: 'r' });
    return diagram.svg({
      id: 'complex-loci-circle',
      title: 'The circle |z - 3 - 2i| = 2 on an Argand diagram, with its centre and a radius',
      desc: 'Axes marked Re and Im with the same scale on both. A circle with its centre at the point 3 across and 2 up, labelled a, and radius 2. An arrow labelled r goes from the centre straight up to the circle. The circle is a solid line.',
    });
  },

  // ---- lesson 2: a half-line ----
  'complex-loci-ray': () => {
    const diagram = argand({ re: [-2, 6], im: [-2, 5] });
    diagram.ray([2, 0], PI / 4, { label: 'arg(z - 2) = π/4' });
    return diagram.svg({
      id: 'complex-loci-ray',
      title: 'The half-line arg(z - 2) = pi/4 on an Argand diagram',
      desc: 'Axes marked Re and Im with the same scale on both. A half-line starts at the point 2 on the real axis, where there is an open dot, and goes up and to the right at 45 degrees to the real axis. The open dot shows that the point 2 itself is not on the half-line.',
    });
  },

  'complex-loci-ray-both': () => {
    const diagram = argand({ re: [-3, 5], im: [-3, 4] });
    diagram.ray([1, 1], PI / 6, { label: 'arg(z - 1 - i) = π/6' });
    diagram.ray([1, 1], -5 * PI / 6, { label: 'arg(z - 1 - i) = -5π/6' });
    return diagram.svg({
      id: 'complex-loci-ray-both',
      title: 'Two half-lines from the point 1 + i that make one straight line',
      desc: 'Axes marked Re and Im with the same scale on both. Two half-lines start at the point 1 across and 1 up, where there is an open dot. One goes up and to the right at 30 degrees to the real axis. The other goes down and to the left, in exactly the opposite direction, so together they lie on one straight line with the point 1 + i missing.',
    });
  },

  // ---- lesson 3: a perpendicular bisector ----
  'complex-loci-bisector': () => {
    const diagram = argand({ re: [-3, 6], im: [-2, 6] });
    diagram.point(2, 0, { label: 'a', dx: 4, dy: -14 });
    diagram.point(0, 4, { label: 'b', dx: 14, dy: -8 });
    diagram.line({ bisector: [[2, 0], [0, 4]] }, { label: '|z - 2| = |z - 4i|' });
    return diagram.svg({
      id: 'complex-loci-bisector',
      title: 'The points 2 and 4i, and the line |z - 2| = |z - 4i| that is their perpendicular bisector',
      desc: 'Axes marked Re and Im with the same scale on both. The point a is 2 on the real axis and the point b is 4i on the imaginary axis. A straight line crosses the segment between them at its midpoint, 1 + 2i, at right angles. It slopes upwards from left to right.',
    });
  },

  // ---- lesson 4: Re and Im lines ----
  'complex-loci-lines': () => {
    const diagram = argand({ re: [-2, 6], im: [-3, 3] });
    diagram.line({ re: 3 }, { label: 'Re z = 3' });
    diagram.line({ im: -1 }, { label: 'Im z = -1' });
    diagram.point(3, -1, { label: '3 - i', dx: 12, dy: 26 });
    return diagram.svg({
      id: 'complex-loci-lines',
      title: 'The vertical line Re z = 3 and the horizontal line Im z = -1',
      desc: 'Axes marked Re and Im with the same scale on both. A vertical line crosses the real axis at 3. A horizontal line crosses the imaginary axis at minus 1. They meet at the point 3 across and 1 down, labelled 3 - i.',
    });
  },

  // ---- lesson 5: regions ----
  'complex-loci-region-circle': () => {
    const diagram = argand({ re: [-2, 7], im: [-4, 4] });
    diagram.circle([2, 0], 3, { strict: true, shade: 'inside', label: '|z - 2| < 3' });
    return diagram.svg({
      id: 'complex-loci-region-circle',
      title: 'The region |z - 2| < 3: the inside of a dashed circle',
      desc: 'Axes marked Re and Im with the same scale on both. A circle centred on the point 2 on the real axis, with radius 3, is drawn with a dashed line, and the region inside it is shaded. The dashed line shows that the points on the circle are not in the region.',
    });
  },

  'complex-loci-region-outside': () => {
    const diagram = argand({ re: [-2, 7], im: [-4, 4] });
    diagram.circle([2, 0], 3, { shade: 'outside', label: '|z - 2| ≥ 3' });
    return diagram.svg({
      id: 'complex-loci-region-outside',
      title: 'The region |z - 2| >= 3: the outside of a solid circle',
      desc: 'Axes marked Re and Im with the same scale on both. A circle centred on the point 2 on the real axis, with radius 3, is drawn with a solid line, and the region outside it is shaded. The solid line shows that the points on the circle are in the region.',
    });
  },

  'complex-loci-region-wedge': () => {
    const diagram = argand({ re: [-1, 6], im: [-1, 5] });
    diagram.wedge([0, 0], PI / 6, PI / 3, { strict: true, label: 'π/6 < arg z < π/3' });
    return diagram.svg({
      id: 'complex-loci-region-wedge',
      title: 'The region pi/6 < arg z < pi/3: a wedge between two dashed half-lines',
      desc: 'Axes marked Re and Im with the same scale on both. Two half-lines start at the origin, where there is an open dot, one at 30 degrees to the real axis and one at 60 degrees. Both are dashed, and the region between them is shaded.',
    });
  },

  'complex-loci-region-bisector': () => {
    const diagram = argandWithEdgeNumbers({ re: [-3, 7], im: [-3, 3], keepLowestName: true });
    diagram.line({ bisector: [[0, 0], [4, 0]] }, { strict: true, shade: 'first', label: '|z| < |z - 4|' });
    diagram.point(0, 0, { label: 'O', dx: -14, dy: 28, anchor: 'end' });
    diagram.point(4, 0, { label: '4', dx: 12, dy: 28 });
    return diagram.svg({
      id: 'complex-loci-region-bisector',
      title: 'The region |z| < |z - 4|: one side of a dashed vertical line',
      desc: 'Axes marked Re and Im with the same scale on both. The origin O and the point 4 on the real axis are marked. A dashed vertical line crosses the real axis halfway between them, at 2. The region to the left of this line, on the same side as the origin, is shaded.',
    });
  },

  'complex-loci-region-both': () => {
    const diagram = argand({ re: [-4, 5], im: [-4, 4] });
    diagram.circle([0, 0], 3, { shade: 'inside', label: '|z| ≤ 3' });
    diagram.line({ re: 1 }, { strict: true, shade: 'right', label: 'Re z > 1' });
    return diagram.svg({
      id: 'complex-loci-region-both',
      title: 'The region |z| <= 3 and Re z > 1: where two shaded regions overlap',
      desc: 'Axes marked Re and Im with the same scale on both. A solid circle centred on the origin with radius 3, with its inside shaded. A dashed vertical line crossing the real axis at 1, with the region to its right shaded. The two shaded regions overlap in a curved segment of the disc, to the right of the dashed line, and that overlap is the region.',
    });
  },

  // ---- lesson 6: where loci meet, and the nearest and farthest points ----
  'complex-loci-meet': () => {
    const diagram = argand({ re: [-3, 5], im: [-2, 4] });
    diagram.circle([1, 0], 2, { label: '|z - 1| = 2' });
    diagram.line({ im: 1 }, { label: 'Im z = 1' });
    diagram.point(1 + Math.sqrt(3), 1, { label: 'A', dx: 12, dy: -12 });
    diagram.point(1 - Math.sqrt(3), 1, { label: 'B', dx: -12, dy: -12, anchor: 'end' });
    return diagram.svg({
      id: 'complex-loci-meet',
      title: 'The circle |z - 1| = 2 and the line Im z = 1 meet at two points, A and B',
      desc: 'Axes marked Re and Im with the same scale on both. A circle centred on the point 1 on the real axis, with radius 2, and a horizontal line through the point i. The line crosses the circle at two points. A is on the right, at about 2.73 across and 1 up. B is on the left, at about 0.73 to the left of the imaginary axis and 1 up.',
    });
  },

  'complex-loci-nearest': () => {
    const diagram = argand({ re: [-1, 7], im: [-1, 7] });
    diagram.circle([3, 4], 2, { label: '|z - 3 - 4i| = 2' });
    diagram.vector(3, 4, { label: 'a', side: -1 });
    diagram.point(1.8, 2.4, { label: 'P', dx: 4, dy: 44 });
    diagram.point(4.2, 5.6, { label: 'Q', dx: 14, dy: -12 });
    return diagram.svg({
      id: 'complex-loci-nearest',
      title: 'The circle |z - 3 - 4i| = 2, with the points on it nearest to and farthest from the origin',
      desc: 'Axes marked Re and Im with the same scale on both. A circle with its centre at the point 3 across and 4 up, radius 2. An arrow from the origin to the centre is labelled a. Where the arrow, extended, meets the circle there are two points. P is where it first meets the circle, nearest the origin, and Q is where it leaves the circle, farthest from the origin.',
    });
  },

  // ---- questions: numbers are left out of the title and the description ----
  'complex-loci-find-centre': () => {
    const diagram = argandWithEdgeNumbers({ re: [-6, 3], im: [-3, 5], keepOriginName: true, keepLowestName: true });
    diagram.circle([-2, 1], 3);
    return diagram.svg({
      id: 'complex-loci-find-centre',
      title: 'An Argand diagram with one circle',
      desc: `${axesDescription([-6, 3], [-3, 5])} One circle is drawn with a solid line.`,
    });
  },

  'complex-loci-find-radius': () => {
    const diagram = argandWithEdgeNumbers({ re: [-4, 5], im: [-5, 3] });
    diagram.circle([1, -1], 3);
    return diagram.svg({
      id: 'complex-loci-find-radius',
      title: 'An Argand diagram with one circle',
      desc: `${axesDescription([-4, 5], [-5, 3])} One circle is drawn with a solid line.`,
    });
  },

  'complex-loci-find-start': () => {
    const diagram = argand({ re: [-4, 4], im: [-2, 4] });
    diagram.ray([-1, 1], PI / 4);
    return diagram.svg({
      id: 'complex-loci-find-start',
      title: 'An Argand diagram with one half-line',
      desc: `${axesDescription([-4, 4], [-2, 4])} One half-line is drawn with a solid line, starting at an open dot and going up and to the right.`,
    });
  },

  'complex-loci-find-angle': () => {
    const diagram = argand({ re: [-4, 4], im: [-2, 4] });
    diagram.ray([1, 0], 3 * PI / 4);
    return diagram.svg({
      id: 'complex-loci-find-angle',
      title: 'An Argand diagram with one half-line',
      desc: `${axesDescription([-4, 4], [-2, 4])} One half-line is drawn with a solid line, starting at an open dot on the real axis and going up and to the left.`,
    });
  },

  'complex-loci-find-line': () => {
    const diagram = argandWithEdgeNumbers({ re: [-5, 4], im: [-3, 3] });
    diagram.line({ re: -3 });
    return diagram.svg({
      id: 'complex-loci-find-line',
      title: 'An Argand diagram with one straight line',
      desc: `${axesDescription([-5, 4], [-3, 3])} One straight vertical line is drawn with a solid line.`,
    });
  },

  'complex-loci-find-lines-meet': () => {
    const diagram = argandWithEdgeNumbers({ re: [-3, 5], im: [-3, 3] });
    diagram.line({ re: 2 });
    diagram.line({ im: -1 });
    return diagram.svg({
      id: 'complex-loci-find-lines-meet',
      title: 'An Argand diagram with a vertical line and a horizontal line',
      desc: `${axesDescription([-3, 5], [-3, 3])} A vertical line and a horizontal line are drawn with solid lines, and they cross at one point.`,
    });
  },

  'complex-loci-choose-bisector': () => {
    const diagram = argand({ re: [-1, 7], im: [-1, 6] });
    diagram.point(1, 1, { label: 'a', dx: -12, dy: 26, anchor: 'end' });
    diagram.point(5, 3, { label: 'b', dx: 14, dy: -8 });
    diagram.line({ bisector: [[1, 1], [5, 3]] });
    return diagram.svg({
      id: 'complex-loci-choose-bisector',
      title: 'An Argand diagram with two points labelled a and b and one straight line',
      desc: `${axesDescription([-1, 7], [-1, 6])} Two points are marked and labelled a and b. A straight line slopes down from left to right, between the two points.`,
    });
  },

  'complex-loci-choose-circle-region': () => {
    const diagram = argand({ re: [-2, 6], im: [-4, 3] });
    diagram.circle([2, -1], 2, { strict: true, shade: 'inside', label: DASHED_KEY });
    return diagram.svg({
      id: 'complex-loci-choose-circle-region',
      title: 'An Argand diagram with a shaded region bounded by a dashed circle',
      desc: `${axesDescription([-2, 6], [-4, 3])} A circle is drawn with a dashed line, and the region inside it is shaded.`,
    });
  },

  'complex-loci-choose-outside': () => {
    const diagram = argand({ re: [-5, 4], im: [-2, 5] });
    diagram.circle([-1, 2], 2, { shade: 'outside', label: SOLID_KEY });
    return diagram.svg({
      id: 'complex-loci-choose-outside',
      title: 'An Argand diagram with a shaded region bounded by a solid circle',
      desc: `${axesDescription([-5, 4], [-2, 5])} A circle is drawn with a solid line, and the region outside it is shaded.`,
    });
  },

  'complex-loci-choose-wedge': () => {
    const diagram = argand({ re: [-3, 5], im: [-1, 5] });
    diagram.wedge([1, 0], PI / 4, 3 * PI / 4, { label: SOLID_KEY });
    return diagram.svg({
      id: 'complex-loci-choose-wedge',
      title: 'An Argand diagram with a shaded wedge between two half-lines',
      desc: `${axesDescription([-3, 5], [-1, 5])} Two half-lines start at the same open dot on the real axis and are drawn with solid lines. The region between them, above the real axis, is shaded.`,
    });
  },

  'complex-loci-choose-two-lines': () => {
    const diagram = argandWithEdgeNumbers({ re: [-4, 4], im: [-3, 4], keepOriginName: true, keepLowestName: true });
    diagram.line({ re: -1 }, { shade: 'right', label: SOLID_KEY });
    diagram.line({ im: 2 }, { strict: true, shade: 'below', label: DASHED_KEY });
    return diagram.svg({
      id: 'complex-loci-choose-two-lines',
      title: 'An Argand diagram with two straight lines and the region where two shaded sides overlap',
      desc: `${axesDescription([-4, 4], [-3, 4])} A vertical line is drawn with a solid line, with the region to its right shaded. A horizontal line is drawn with a dashed line, with the region below it shaded. The two shaded regions overlap, and that overlap is the region.`,
    });
  },

  'complex-loci-choose-bisector-region': () => {
    const diagram = argand({ re: [-4, 4], im: [-5, 3] });
    diagram.line({ bisector: [[0, 0], [0, -4]] }, { strict: true, shade: 'first', label: DASHED_KEY });
    diagram.point(0, 0, { label: 'O', dx: 12, dy: -12 });
    diagram.point(0, -4, { label: 'P', dx: 12, dy: -12 });
    return diagram.svg({
      id: 'complex-loci-choose-bisector-region',
      title: 'An Argand diagram with the origin O, a point P and a shaded region bounded by a dashed line',
      desc: `${axesDescription([-4, 4], [-5, 3])} The origin O and a point P on the imaginary axis are marked. A horizontal line is drawn with a dashed line, and the region above it, on the same side as O, is shaded.`,
    });
  },
};
