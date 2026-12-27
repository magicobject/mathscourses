// Figures for the Centre of mass of solids topic page (src/pages/courses/further-mechanics/centre-of-mass-solids.html).
// The solid itself (lessons 1 and 3) is drawn by functions in this file. Every other figure is drawn by lamina()
// (src/book/fmech/figure-lib.mjs) as the solid's profile: the section through its axis, which
// is the region under the curve together with its mirror image below the axis. A disc is an outline rectangle across
// the profile, a dot is the centre of a disc or of one piece, and a cross marks the centre of mass G. Curved edges are
// polygons through points worked out here from the curve's own equation. A figure on a question never carries G.
import { lamina } from '../figure-lib.mjs';
import { cross, dimension, dot, fmt, guideLine, polygonOf, sketch, solidLine, toRadians, words } from '../figure-parts.mjs';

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

/** Lesson 3: x-bar of the solid under y = sqrt(x) from 0 to 4, the integral of x^2 over the integral of x. */
export const ROOT_SOLID_G = (4 ** 3 / 3) / (4 ** 2 / 2);

// ---------- the solid seen from the side, for lessons 1 and 3 ----------
// The solid is seen from a little to the right of side on: a circle of radius r across the axis is drawn as an ellipse r high
// and VIEW * r wide either side of its centre.
const VIEW = 0.3;
const SOLID_END = 4; // the region runs from x = 0 to x = 4
const DRAWN_DISC_AT = 2.5; // the disc of the section figure, so both pictures show the same one

const ellipseAt = ([cx, cy], radius, cls, data = '') => `<ellipse class="${cls}"${data ? ` ${data}` : ''} cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(VIEW * radius)}" ry="${fmt(radius)}"/>`;
/** Half of such an ellipse: the right-hand end face is in view, so the near half bulges to the left (drawn solid) and the far half to the right (hidden, drawn dashed). */
const halfEllipse = ([cx, cy], radius, half, cls) => `<path class="${cls}" fill="none" d="M ${fmt(cx)} ${fmt(cy - radius)} A ${fmt(VIEW * radius)} ${fmt(radius)} 0 0 ${half === 'right' ? 1 : 0} ${fmt(cx)} ${fmt(cy + radius)}"/>`;

/** Points on Y = sqrt(X - start) up to X = end, evenly spaced in Y so the round end at the start is smooth. */
const rootPoints = (start, end, count = 60) => Array.from({ length: count + 1 }, (_, i) => {
  const Y = (Math.sqrt(end - start) * i) / count;
  return [start + Y * Y, Y];
});

/**
 * The outline of the solid under y = sqrt(x) in this view. Its circles are ((X - x) / VIEW)^2 + Y^2 = x; the curve that touches
 * them all is Y^2 = X + VIEW^2 / 4, and it meets the end circle (x = 4) where X = 4 - VIEW^2 / 2.
 */
function solidOutline(toPage) {
  const [start, end] = [-(VIEW ** 2) / 4, SOLID_END - VIEW ** 2 / 2];
  const upper = rootPoints(start, end);
  return [...[...upper].reverse(), ...upper.map(([X, Y]) => [X, -Y])].map(toPage);
}

/** The flat region under y = sqrt(x), with a curved arrow round the x-axis. */
function regionToTurnFigure(meta) {
  const unit = 110;
  const origin = [90, 290];
  const toPage = ([x, y]) => [origin[0] + x * unit, origin[1] - y * unit];
  const turnAt = toPage([4.75, 0]);
  const [turnWidth, turnHeight] = [17, 46];
  const tail = [turnAt[0] + turnWidth * Math.cos(toRadians(150)), turnAt[1] - turnHeight * Math.sin(toRadians(150))];
  const tip = [turnAt[0] + turnWidth * Math.cos(toRadians(205)), turnAt[1] - turnHeight * Math.sin(toRadians(205))];
  return sketch('solidView', meta, 720, 380, [
    polygonOf([...rootPoints(0, SOLID_END), [SOLID_END, 0]].map(toPage), 'wedge', 'data-region="flat"'),
    solidLine(toPage([-0.3, 0]), toPage([5.1, 0])), solidLine(toPage([0, -0.4]), toPage([0, 2.3])),
    `<path class="axis" data-turn="x-axis" d="M ${fmt(tail[0])} ${fmt(tail[1])} A ${turnWidth} ${turnHeight} 0 1 1 ${fmt(tip[0])} ${fmt(tip[1])}"/>`,
    `<polygon class="arrowhead" points="${fmt(tip[0] + 1)},${fmt(tip[1] - 16)} ${fmt(tip[0] - 8)},${fmt(tip[1] + 3)} ${fmt(tip[0] + 10)},${fmt(tip[1] + 1)}"/>`,
    words([toPage([1.6, 1.6])[0], toPage([1.6, 1.6])[1]], 'y = \u221ax', { anchor: 'end' }),
    solidLine([toPage([4, 0])[0], origin[1] - 6], [toPage([4, 0])[0], origin[1] + 6], 'tick'), words([toPage([4, 0])[0], origin[1] + 34], '4', { small: true }),
    words([origin[0] - 12, origin[1] + 32], 'O', { anchor: 'end', small: true }),
    words([origin[0] + 14, toPage([0, 2.3])[1] + 10], 'y (m)', { anchor: 'start', small: true }),
    words([toPage([5.1, 0])[0], origin[1] + 74], 'x (m)', { anchor: 'middle', small: true }),
  ]);
}

/** The solid itself, with its circular end face and one circle round it. */
function solidFigure(meta) {
  const unit = 100;
  const origin = [110, 240];
  const toPage = ([x, y]) => [origin[0] + x * unit, origin[1] - y * unit];
  const middleCircle = [toPage([2, 0]), rootCurve(2) * unit];
  return sketch('solidView', meta, 720, 480, [
    polygonOf(solidOutline(toPage), 'wedge', 'data-solid="root"'),
    halfEllipse(...middleCircle, 'right', 'guide'), halfEllipse(...middleCircle, 'left', 'axis'),
    ellipseAt(toPage([SOLID_END, 0]), rootCurve(SOLID_END) * unit, 'body-block', 'data-end-face="4"'),
    guideLine(toPage([0, 0]), toPage([SOLID_END, 0])),
    solidLine(toPage([-0.7, 0]), toPage([0, 0])), solidLine(toPage([SOLID_END, 0]), toPage([5.1, 0])),
    words([toPage([5.1, 0])[0] + 12, origin[1] + 8], 'x', { anchor: 'start', small: true }),
    words([toPage([1, 1.45])[0] - 18, toPage([1, 1.45])[1]], 'y = \u221ax', { anchor: 'middle' }),
  ]);
}

/** The solid with the disc at x = 2.5 lifted out above it. Its thickness is drawn larger than thin, so it can be seen. */
function liftedDiscFigure(meta) {
  const unit = 84;
  const origin = [120, 500];
  const toPage = ([x, y]) => [origin[0] + x * unit, origin[1] - y * unit];
  const radius = rootCurve(DRAWN_DISC_AT) * unit;
  const halfThickness = 12;
  const place = toPage([DRAWN_DISC_AT, 0]);
  const lifted = [place[0], 176];
  const [backFace, frontFace] = [[lifted[0] - halfThickness, lifted[1]], [lifted[0] + halfThickness, lifted[1]]];
  const rim = `<path class="body-block" d="M ${fmt(frontFace[0])} ${fmt(frontFace[1] - radius)} L ${fmt(backFace[0])} ${fmt(backFace[1] - radius)} A ${fmt(VIEW * radius)} ${fmt(radius)} 0 0 0 ${fmt(backFace[0])} ${fmt(backFace[1] + radius)} L ${fmt(frontFace[0])} ${fmt(frontFace[1] + radius)} Z"/>`;
  const slot = [-halfThickness, halfThickness].map((shift) => halfEllipse([place[0] + shift, place[1]], rootCurve(DRAWN_DISC_AT + shift / unit) * unit, 'left', 'axis'));
  const dimensionY = lifted[1] - radius - 18;
  return sketch('solidView', meta, 720, 736, [
    polygonOf(solidOutline(toPage), 'wedge', 'data-solid="root"'),
    ellipseAt(toPage([SOLID_END, 0]), rootCurve(SOLID_END) * unit, 'wedge', 'data-end-face="4"'),
    slot,
    guideLine(toPage([0, 0]), toPage([SOLID_END, 0])), solidLine(toPage([-0.7, 0]), toPage([0, 0])), solidLine(toPage([SOLID_END, 0]), toPage([5.1, 0])),
    guideLine([place[0], lifted[1] + radius + 6], [place[0], place[1] - radius]),
    rim, ellipseAt(frontFace, radius, 'body-block', `data-disc-at="${DRAWN_DISC_AT}" data-disc-radius="${fmt(rootCurve(DRAWN_DISC_AT))}"`),
    solidLine(frontFace, [frontFace[0], frontFace[1] - radius]), dot(frontFace, 7),
    words([frontFace[0] + 60, lifted[1] - radius / 2 + 8], 'y', { anchor: 'start' }), guideLine([frontFace[0] + 54, lifted[1] - radius / 2], [frontFace[0] + 4, lifted[1] - radius / 2]),
    solidLine([backFace[0], dimensionY], [frontFace[0], dimensionY]), solidLine([backFace[0], dimensionY - 7], [backFace[0], dimensionY + 7], 'tick'), solidLine([frontFace[0], dimensionY - 7], [frontFace[0], dimensionY + 7], 'tick'),
    words([frontFace[0] + 14, dimensionY + 6], '\u03b4x', { anchor: 'start' }),
    dot(toPage([0, 0]), 5), words([origin[0] - 12, origin[1] + 34], 'O', { anchor: 'end', small: true }),
    dimension(toPage([0, 0]), place, -(rootCurve(SOLID_END) * unit + 16), 'x', [0, 34, 'middle'], { guideGap: 6 }),
  ]);
}

const DOT_COUNT = 8; // the discs of lesson 3's picture, each 0.5 m thick
/** The solid's discs as particles on the axis: each dot's area goes with the mass of its disc (y^2 = x), and the row balances at G. */
function discsAsParticlesFigure(meta) {
  const unit = 130;
  const origin = [90, 60];
  const thickness = SOLID_END / DOT_COUNT;
  const centres = Array.from({ length: DOT_COUNT }, (_, i) => (i + 0.5) * thickness);
  const balance = origin[0] + ROOT_SOLID_G * unit;
  const top = origin[1] + 20;
  return sketch('solidView', meta, 720, 170, [
    solidLine(origin, [origin[0] + 4.3 * unit, origin[1]]),
    [0, 1, 2, 3, 4].map((x) => [solidLine([origin[0] + x * unit, origin[1] - 7], [origin[0] + x * unit, origin[1] + 7], 'tick'), words([origin[0] + x * unit, origin[1] + 48], x === 0 ? 'O' : String(x), { small: true })]),
    centres.map((x) => dot([origin[0] + x * unit, origin[1]], 18 * Math.sqrt(x / SOLID_END)).replace('<circle ', `<circle data-disc-centre="${x}" `)),
    polygonOf([[balance, top], [balance - 16, top + 30], [balance + 16, top + 30]], 'support-triangle', `data-balance="${fmt(ROOT_SOLID_G)}"`),
    words([balance, top + 62], 'G'),
    words([origin[0] + 4.3 * unit + 10, origin[1] + 8], 'x', { anchor: 'start', small: true }),
  ]);
}

/** Lesson 8's rod: 3 m long, 2x kilograms in each metre at x from A, so its centre of mass is 2 m from A. */
export const DENSER_ROD = Object.freeze({ length: 3, massPerMetre: (x) => 2 * x, centre: 18 / 9 });

/** The rod drawn as thick as its mass per metre, with one short piece at x marked out. */
function denserRodFigure(meta) {
  const { length, massPerMetre, centre } = DENSER_ROD;
  const [endA, metre, middleY] = [80, 185, 140];
  const x = (metres) => endA + metres * metre;
  const halfThickness = (metres) => 7 * massPerMetre(metres);
  const [pieceFrom, pieceTo] = [1.1, 1.3];
  const slice = (from, to) => [[x(from), middleY - halfThickness(from)], [x(to), middleY - halfThickness(to)], [x(to), middleY + halfThickness(to)], [x(from), middleY + halfThickness(from)]];
  const edge = halfThickness(pieceTo);
  return sketch('denserRod', meta, 720, 290, [
    polygonOf(slice(0, length), 'beam-bar'), polygonOf(slice(pieceFrom, pieceTo), 'wedge', `data-piece="${pieceFrom},${pieceTo}"`),
    words([x(0) - 14, middleY + 8], 'A', { anchor: 'end' }), words([x(length) + 14, middleY + 8], 'B', { anchor: 'start' }),
    dimension([x(pieceFrom), middleY - edge], [x(pieceTo), middleY - edge], 28, '\u03b4x', [0, -16, 'middle']),
    dimension([x(0), middleY], [x(pieceFrom), middleY], -70, 'x', [0, 34, 'middle'], { guideGap: [8, edge + 2] }),
    cross([x(centre), middleY], 'G'), words([x(centre), middleY - halfThickness(centre) - 16], 'G'),
  ], `data-length="${length}" data-centre="${fmt(centre)}"`);
}

export const FIGURES = {
  // ---- lesson 1: from the flat region to the solid ----
  'centre-of-mass-solids-region': () => regionToTurnFigure({
    id: 'centre-of-mass-solids-region',
    title: 'The flat region under y = the square root of x, about to be turned round the x-axis',
    desc: 'The flat region under the curve y = the square root of x, above the x-axis, from the origin O to x = 4 metres. A curved arrow goes round the x-axis at its right-hand end, to show the region being turned a full turn about that axis.',
  }),
  'centre-of-mass-solids-solid': () => solidFigure({
    id: 'centre-of-mass-solids-solid',
    title: 'The solid made by turning the region about the x-axis',
    desc: 'The solid seen from the side and a little from its right-hand end. It is rounded at the origin, on the left, and widens to a flat circular end face on the right, drawn as an ellipse. The x-axis runs through the middle, dashed inside the solid. One circle is drawn round the solid half way along, with its far side dashed. The upper edge of the solid is the curve y = the square root of x.',
  }),
  'centre-of-mass-solids-lifted-disc': () => liftedDiscFigure({
    id: 'centre-of-mass-solids-lifted-disc',
    title: 'One thin disc lifted out of the solid',
    desc: 'The same solid, with the place of one thin slice marked at a distance x from the origin O. Above it is that slice, a disc like a coin standing on its edge. The radius of the disc is labelled y, the height of the curve at that place, and its thickness is labelled delta x. A dot marks the centre of the disc, which belongs on the x-axis.',
  }),

  // ---- lesson 3: the discs as particles ----
  'centre-of-mass-solids-particles': () => discsAsParticlesFigure({
    id: 'centre-of-mass-solids-particles',
    title: 'The discs of the solid as a row of particles on the axis',
    desc: 'The x-axis alone, marked from O to 4 metres. Eight dots sit on it at equal spacings, one for the centre of each of eight discs cut from the solid. The dots grow from left to right, because the discs grow heavier. A small triangle under the axis marks G, the point where the row balances: it is to the right of the middle, towards the larger dots.',
  }),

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
    desc: 'The shaded shape is the section through the axis of a solid cylinder of radius 3 and height 10 standing on its base, with a solid cone of radius 3 and height 6 on top, so the vertex is 16 centimetres up. Dot 1, the centre of the cylinder, is 5 centimetres up. Dot 2, the centre of the cone, is 11.5 centimetres up, one quarter of the cone’s height above its base. The centre of mass G of the whole solid is on the axis at about 6.08 centimetres up.',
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

  // ---- lesson 8: a rod that is denser at one end ----
  'centre-of-mass-solids-denser-rod': () => denserRodFigure({
    id: 'centre-of-mass-solids-denser-rod',
    title: 'A rod that is heavier towards one end, with one short piece marked out',
    desc: 'A horizontal rod from A on the left to B on the right, drawn thicker and thicker towards B to show that each metre is heavier there. One short piece is marked out: it is a distance x from A and its length is labelled delta x. The centre of mass G is marked on the rod, past the middle and nearer B.',
  }),
};
