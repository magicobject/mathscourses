// Figures for the Centre of mass of solids topic page (src/pages/courses/further-mechanics/centre-of-mass-solids.html).
// Each is drawn by lamina() (src/book/fmech/figure-lib.mjs) as the solid's profile: the section through its axis, which
// is the region under the curve together with its mirror image below the axis. A disc is an outline rectangle across
// the profile, a dot is the centre of a disc or of one piece, and a cross marks the centre of mass G. Curved edges are
// polygons through points worked out here from the curve's own equation. A figure on a question never carries G.
import { lamina } from '../figure-lib.mjs';

const CURVE_POINTS = 40;

/** Points along y = curve(x) from x = from to x = to, in order. */
export function curvePoints(curve, from, to, count = CURVE_POINTS) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / count;
    return [x, curve(x)];
  });
}

/** The profile of the solid made by turning the region under y = curve(x) about the x-axis: the curve, then its mirror. */
export const profileOf = (curve, from, to) => [...curvePoints(curve, from, to), ...curvePoints((x) => -curve(x), from, to).reverse()];

/** Points round a half circle of the given radius, centred at (cx, cy), from angle `start` to `end` (radians). */
const arc = (cx, cy, radius, start, end, count = CURVE_POINTS) => Array.from({ length: count + 1 }, (_, i) => {
  const angle = start + ((end - start) * i) / count;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
});

// the curves of the page's figures
export const rootCurve = (x) => Math.sqrt(x); // lessons 1 to 3: y = sqrt(x), 0 <= x <= 4
export const coneLine = (x) => x / 2; // lesson 4: y = x / 2, 0 <= x <= 4 (a cone of height 4 and radius 2)
export const hemisphereCurve = (x) => Math.sqrt(Math.max(0, 9 - x * x)); // lesson 5: radius 3

// the composite of lesson 6: a cylinder of radius 3 and height 10 with a cone of height 6 on top (centimetres)
export const CYLINDER_CONE_G = (90 * 5 + 18 * 11.5) / 108;
// the scooped cylinder of lesson 7: radius 5, height 12, a hemisphere of radius 5 taken out of the top
export const SCOOPED_G = (300 * 6 - (250 / 3) * 10.125) / (300 - 250 / 3);

export const FIGURES = {
  // ---- lessons 1 and 2: a stack of discs ----
  'centre-of-mass-solids-disc': () => lamina({
    id: 'centre-of-mass-solids-disc',
    title: 'The solid made by turning y = the square root of x about the x-axis, with one thin disc',
    desc: 'Axes from 0 to 5 metres along and from minus 2.5 to 2.5 metres across. The shaded shape is the section through the axis of the solid made by turning the region under y = the square root of x, from x = 0 to x = 4, a full turn about the x-axis: the curve above the axis and its mirror image below. One thin outline disc stands across the solid at x = 2.5, of thickness delta x, reaching from the curve below the axis to the curve above it. Its centre, marked C, is a dot on the x-axis.',
    axes: { xmin: 0, xmax: 5, ymin: -2.5, ymax: 2.5, step: 1, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'polygon', points: profileOf(rootCurve, 0, 4), style: 'lamina' },
      { kind: 'rectangle', from: [2.4, -rootCurve(2.5)], to: [2.6, rootCurve(2.5)], style: 'frame' },
    ],
    particles: [{ at: [2.5, 0], label: 'C', side: 'above' }],
  }),

  // ---- lesson 4: the cone, from the vertex and from the base ----
  'centre-of-mass-solids-cone-vertex': () => lamina({
    id: 'centre-of-mass-solids-cone-vertex',
    title: 'A solid cone lying along the x-axis with its vertex at the origin, and its centre of mass',
    desc: 'Axes from 0 to 5 metres along and from minus 2.5 to 2.5 metres across. The shaded triangle is the section of a solid cone made by turning the line y = x over 2, from x = 0 to x = 4, about the x-axis. Its vertex is at the origin and its circular base, of radius 2, is the vertical edge at x = 4. One thin outline disc stands across the cone at x = 2.5. The centre of mass G is on the x-axis at x = 3, three quarters of the way from the vertex to the base.',
    axes: { xmin: 0, xmax: 5, ymin: -2.5, ymax: 2.5, step: 1, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'triangle', points: [[0, 0], [4, 2], [4, -2]], style: 'lamina' },
      { kind: 'rectangle', from: [2.4, -coneLine(2.5)], to: [2.6, coneLine(2.5)], style: 'frame' },
    ],
    marks: [{ at: [3, 0], label: 'G', side: 'below' }],
  }),
  'centre-of-mass-solids-cone-base': () => lamina({
    id: 'centre-of-mass-solids-cone-base',
    title: 'The same cone standing on its base, with its centre of mass one quarter of the way up',
    desc: 'Axes from minus 3 to 3 metres across and 0 to 5 metres up. The shaded triangle is the section of the same solid cone, now standing on its circular base of radius 2 on the horizontal axis, with its vertex at (0, 4). The dashed line is its axis of symmetry, from the centre of the base up to the vertex. The centre of mass G is on that line at a height of 1 metre, one quarter of the height of the cone.',
    axes: { xmin: -3, xmax: 3, ymin: 0, ymax: 5, step: 1, xLabel: 'x (m)', yLabel: 'height (m)' },
    shapes: [{ kind: 'triangle', points: [[-2, 0], [2, 0], [0, 4]], style: 'lamina' }],
    lines: [[[0, 0], [0, 4]]],
    marks: [{ at: [0, 1], label: 'G', side: 'right' }],
  }),

  // ---- lesson 5: the hemisphere ----
  'centre-of-mass-solids-hemisphere': () => lamina({
    id: 'centre-of-mass-solids-hemisphere',
    title: 'A solid hemisphere of radius 3 with its plane face on the y-axis, one disc and its centre of mass',
    desc: 'Axes from 0 to 4 metres along and from minus 3.5 to 3.5 metres across. The shaded half disc is the section of a solid hemisphere made by turning the quarter circle y = the square root of 9 minus x squared, from x = 0 to x = 3, about the x-axis. Its plane face lies along the y-axis and its curved surface meets the x-axis at x = 3. One thin outline disc stands across it at x = 1.5. The centre of mass G is on the x-axis at x = 1.125, three eighths of the radius from the plane face.',
    axes: { xmin: 0, xmax: 4, ymin: -3.5, ymax: 3.5, step: 1, xLabel: 'x (m)', yLabel: 'y (m)' },
    shapes: [
      { kind: 'polygon', points: profileOf(hemisphereCurve, 0, 3), style: 'lamina' },
      { kind: 'rectangle', from: [1.4, -hemisphereCurve(1.5)], to: [1.6, hemisphereCurve(1.5)], style: 'frame' },
    ],
    marks: [{ at: [1.125, 0], label: 'G', side: 'below' }],
  }),

  // ---- lesson 6: a composite solid ----
  'centre-of-mass-solids-cylinder-cone': () => lamina({
    id: 'centre-of-mass-solids-cylinder-cone',
    title: 'A cylinder with a cone on top, with the centre of each piece and the centre of mass of the whole',
    desc: 'The shaded shape is the section through the axis of a solid cylinder of radius 3 and height 10 standing on its base, with a solid cone of radius 3 and height 6 on top, so the vertex is 16 centimetres up. Dot 1, the centre of the cylinder, is 5 centimetres up. Dot 2, the centre of the cone, is 11.5 centimetres up, one quarter of the cone&rsquo;s height above its base. The centre of mass G of the whole solid is on the axis at about 6.08 centimetres up.',
    axes: { xmin: -4, xmax: 4, ymin: 0, ymax: 18, hidden: true },
    shapes: [
      { kind: 'rectangle', from: [-3, 0], to: [3, 10], style: 'lamina' },
      { kind: 'triangle', points: [[-3, 10], [3, 10], [0, 16]], style: 'lamina' },
    ],
    particles: [{ at: [0, 5], label: '1', side: 'left' }, { at: [0, 11.5], label: '2', side: 'left' }],
    marks: [{ at: [0, CYLINDER_CONE_G], label: 'G', side: 'right' }],
  }),

  // ---- lesson 7: a piece taken out ----
  'centre-of-mass-solids-scooped': () => lamina({
    id: 'centre-of-mass-solids-scooped',
    title: 'A cylinder with a hemisphere scooped out of its top, with the centres of both pieces and of the solid left',
    desc: 'Axes from minus 6 to 6 centimetres across and 0 to 14 centimetres up. The shaded shape is the section through the axis of a solid cylinder of radius 5 and height 12 standing on its base, with a hemisphere of radius 5 scooped out of its top face, so the top is a bowl whose lowest point is 7 centimetres up. Dot 1, the centre of the whole cylinder, is 6 centimetres up. Dot 2, the centre of the hemisphere that was taken out, is 10.125 centimetres up, inside the bowl. The centre of mass G of what is left is on the axis at about 4.41 centimetres up, below the centre of the whole cylinder.',
    axes: { xmin: -6, xmax: 6, ymin: 0, ymax: 14, step: 2, xLabel: 'x (cm)', yLabel: 'height (cm)' },
    shapes: [{ kind: 'polygon', points: [[-5, 0], [5, 0], ...arc(0, 12, 5, 0, -Math.PI)], style: 'lamina' }],
    particles: [{ at: [0, 6], label: '1', side: 'right' }, { at: [0, 10.125], label: '2', side: 'right' }],
    marks: [{ at: [0, SCOOPED_G], label: 'G', side: 'right' }],
  }),

  // ---- exam question 2: the toy ----
  'centre-of-mass-solids-q-toy': () => lamina({
    id: 'centre-of-mass-solids-q-toy',
    title: 'A toy made of a solid hemisphere with a solid cone on its plane face',
    desc: 'The shaded shape is the section through the axis of a toy: a solid hemisphere of radius 5 centimetres with its plane face horizontal and its curved surface below, and a solid cone of radius 5 and height 6 standing on that face, with its vertex 6 centimetres above it. No centre of mass is marked.',
    axes: { xmin: -6, xmax: 6, ymin: -6, ymax: 7, hidden: true },
    shapes: [{ kind: 'polygon', points: [...arc(0, 0, 5, Math.PI, 2 * Math.PI), [0, 6]], style: 'lamina' }],
  }),

  // ---- exam question 3: the frustum ----
  'centre-of-mass-solids-q-frustum': () => lamina({
    id: 'centre-of-mass-solids-q-frustum',
    title: 'A frustum of a cone, with the small cone that was cut off drawn dashed above it',
    desc: 'The shaded shape is the section through the axis of a frustum standing on its larger face: its base has radius 6, its top face has radius 3 and is 6 centimetres up. Dashed lines continue its sloping sides up to the vertex of the original cone, 12 centimetres above the base, showing the small cone that was cut off. No centre of mass is marked.',
    axes: { xmin: -7, xmax: 7, ymin: 0, ymax: 13, hidden: true },
    shapes: [{ kind: 'polygon', points: [[-6, 0], [6, 0], [3, 6], [-3, 6]], style: 'lamina' }],
    lines: [[[3, 6], [0, 12]], [[-3, 6], [0, 12]]],
  }),
};
