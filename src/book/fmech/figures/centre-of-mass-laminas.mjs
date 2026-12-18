// Figures for the Centre of mass of laminas topic page (src/pages/courses/further-mechanics/centre-of-mass-laminas.html).
// Each is drawn by lamina() (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot disagree with
// the working on the page. A centre of mass G is marked only on a figure that belongs to a worked example; a figure on
// a question carries the given shape and never G. A filled shape is a lamina; an outline is a wire framework, or, drawn
// inside a lamina, the place a piece has been cut out.
import { lamina } from '../figure-lib.mjs';

export const FIGURES = {
  // ---- lesson 2: triangles ----
  'centre-of-mass-laminas-triangle': () => lamina({
    id: 'centre-of-mass-laminas-triangle',
    title: 'A right-angled triangular lamina with its centre of mass marked',
    desc: 'A triangle with vertices at (0, 0), (9, 0) and (0, 6), the right angle at the origin. Its three medians are drawn as dashed lines, each from a vertex to the midpoint of the opposite side. They cross at the centre of mass G, marked at (3, 2), one third of the way up from the base and one third of the way across from the vertical side.',
    axes: { xmin: -1, xmax: 9, ymin: -1, ymax: 7, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [{ kind: 'triangle', points: [[0, 0], [9, 0], [0, 6]], style: 'lamina' }],
    lines: [[[0, 0], [4.5, 3]], [[9, 0], [0, 3]], [[0, 6], [4.5, 0]]],
    marks: [{ at: [3, 2], label: 'G', side: 'right' }],
  }),

  // ---- lesson 4: built-up shapes ----
  'centre-of-mass-laminas-l-shape': () => lamina({
    id: 'centre-of-mass-laminas-l-shape',
    title: 'An L-shaped lamina made of two rectangles, with the centre of each piece and of the whole marked',
    desc: 'An L-shape on axes from minus 1 to 9 metres across and minus 1 to 7 metres up. A horizontal rectangle runs from (0, 0) to (8, 2) and a vertical rectangle from (0, 2) to (2, 6). The centre of the horizontal rectangle, marked 1, is at (4, 1). The centre of the vertical rectangle, marked 2, is at (1, 4). The centre of mass of the whole L, marked G, is at (3, 2).',
    axes: { xmin: -1, xmax: 9, ymin: -1, ymax: 7, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [8, 2], style: 'lamina' },
      { kind: 'rectangle', from: [0, 2], to: [2, 6], style: 'lamina' },
    ],
    marks: [{ at: [4, 1], label: '1', side: 'below' }, { at: [1, 4], label: '2', side: 'right' }, { at: [3, 2], label: 'G', side: 'above' }],
  }),
  'centre-of-mass-laminas-rectangle-triangle': () => lamina({
    id: 'centre-of-mass-laminas-rectangle-triangle',
    title: 'A rectangle with a triangle above it, with the centre of each piece and of the whole marked',
    desc: 'Axes from 0 to 7 metres across and 0 to 10 metres up. A rectangle from (0, 0) to (6, 3) with a triangle above it, with vertices at (0, 3), (6, 3) and (3, 9). The centre of the rectangle, marked 1, is at (3, 1.5). The centre of the triangle, marked 2, is at (3, 5). The centre of mass of the whole shape, marked G, is at (3, 3.25).',
    axes: { xmin: 0, xmax: 7, ymin: 0, ymax: 10, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [6, 3], style: 'lamina' },
      { kind: 'triangle', points: [[0, 3], [6, 3], [3, 9]], style: 'lamina' },
    ],
    marks: [{ at: [3, 1.5], label: '1', side: 'left' }, { at: [3, 5], label: '2', side: 'left' }, { at: [3.6, 3.25], label: 'G', side: 'right' }],
  }),
  'centre-of-mass-laminas-q-l': () => lamina({
    id: 'centre-of-mass-laminas-q-l',
    title: 'An L-shaped lamina made of two rectangles',
    desc: 'An L-shape on axes from minus 1 to 7 metres across and minus 1 to 6 metres up. A wide rectangle runs from (0, 0) to (6, 3). A second rectangle sits on its right-hand part, from (3, 3) to (6, 5). No centre of mass is marked.',
    axes: { xmin: -1, xmax: 7, ymin: -1, ymax: 6, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [6, 3], style: 'lamina' },
      { kind: 'rectangle', from: [3, 3], to: [6, 5], style: 'lamina' },
    ],
  }),

  // ---- lesson 5: a piece cut out ----
  'centre-of-mass-laminas-notch': () => lamina({
    id: 'centre-of-mass-laminas-notch',
    title: 'A rectangle with a square cut from one corner, with the centre of mass of what is left marked',
    desc: 'A rectangle from (0, 0) to (8, 6) with a square from (4, 0) to (8, 4) cut out of its bottom right corner, shown as an outline. The lamina that is left is filled. Its centre of mass G is marked at (3, 3.5).',
    axes: { xmin: -1, xmax: 9, ymin: -1, ymax: 7, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'rectangle', from: [0, 0], to: [4, 6], style: 'lamina' },
      { kind: 'rectangle', from: [4, 4], to: [8, 6], style: 'lamina' },
      { kind: 'rectangle', from: [4, 0], to: [8, 4], style: 'frame' },
    ],
    marks: [{ at: [3, 3.5], label: 'G', side: 'left' }],
  }),

  // ---- lesson 6: frameworks ----
  'centre-of-mass-laminas-wire': () => lamina({
    id: 'centre-of-mass-laminas-wire',
    title: 'A wire bent into a right-angled triangle, with its centre of mass marked',
    desc: 'An outline triangle of wire with vertices at (0, 0), (4, 0) and (0, 3). Its three sides have lengths 4, 3 and 5 metres. The centre of mass G of the wire is marked at (1.5, 1), which is not at the centre of the triangular lamina with the same corners.',
    axes: { xmin: -1, xmax: 5, ymin: -1, ymax: 4, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [{ kind: 'triangle', points: [[0, 0], [4, 0], [0, 3]], style: 'frame' }],
    marks: [{ at: [1.5, 1], label: 'G', side: 'right' }],
  }),
};
