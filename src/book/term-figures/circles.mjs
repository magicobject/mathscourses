// Glossary pictures: circles and the circle theorems. Keys are glossary term ids.
import { COL, FILL, pt, line, poly, circle, dot, arc, arcData, path, sectorPath, txt, polarTxt, rightMark, ticks, arrow, fig, wedgeLabel, wedge } from './lib.mjs';

const C = [160, 100];
const R = 78;
const ON = (deg, r = R, c = C) => pt(c[0], c[1], r, deg);
const outline = (o = {}) => circle(C, R, { fill: FILL.blue, ...o });
const centre = () => dot(C, COL.navy, 5.5);

export const FIGS = {
  'circle': fig('A circle with its centre marked and four lines from the centre to the edge, all marked as the same length',
    `${outline()}${[20, 110, 200, 290].map((d) => line(C, ON(d), { w: 2.5 }) + ticks(C, ON(d), 1, {}, 0.55)).join('')}${centre()}${polarTxt(C, 52, 335, 'centre', { size: 15 })}${txt(160, 192, 'all the same distance from the centre', { size: 14, color: COL.grey, bold: false, halo: false })}`),

  'radius': fig('A circle with a thick pink line from the centre out to the edge, labelled as the radius',
    `${outline()}${line(C, ON(0), { stroke: COL.pink, w: 5 })}${centre()}${dot(ON(0), COL.pink, 5.5)}${txt(C[0] + R / 2, C[1] - 12, 'radius', { color: COL.pink, size: 18 })}${txt(C[0] - 10, C[1] + 24, 'centre', { anchor: 'end', size: 15 })}`),

  'diameter': fig('A circle with a thick pink line right across it through the centre, labelled as the diameter',
    `${outline()}${line(ON(180), ON(0), { stroke: COL.pink, w: 5 })}${centre()}${dot(ON(0), COL.pink, 5.5)}${dot(ON(180), COL.pink, 5.5)}${txt(C[0], C[1] - 12, 'diameter', { color: COL.pink, size: 18 })}${txt(C[0], C[1] + 30, 'through the centre', { size: 14, color: COL.grey, bold: false, halo: false })}`),

  'chord': (() => {
    const [P, Q] = [ON(205), ON(335)];
    return fig('A circle with a straight line joining two points on its edge, labelled as a chord; the line does not go through the centre',
      `${outline()}${line(P, Q, { stroke: COL.pink, w: 5 })}${dot(P, COL.pink, 5.5)}${dot(Q, COL.pink, 5.5)}${centre()}${txt(160, P[1] + 24, 'chord', { color: COL.pink, size: 18 })}`);
  })(),

  'tangent': (() => {
    const T = ON(0);
    return fig('A circle with a straight line that just touches the edge at one point, labelled as a tangent; a dashed radius to that point meets the tangent at a right angle',
      `${outline()}${line([T[0], 14], [T[0], 186], { stroke: COL.pink, w: 4.5 })}${line(C, T, { dash: '7 6', w: 2.5 })}${rightMark(T, [T[0], T[1] - 30], [T[0] - 30, T[1]], 14)}${centre()}${dot(T, COL.pink, 6)}${txt(T[0] + 10, T[1] - 52, 'tangent', { anchor: 'start', color: COL.pink, size: 18 })}${txt(T[0] + 10, T[1] + 36, 'touches at', { anchor: 'start', size: 13, color: COL.grey, halo: false })}${txt(T[0] + 10, T[1] + 52, 'one point', { anchor: 'start', size: 13, color: COL.grey, halo: false })}`);
  })(),

  'circumference': fig('A circle with its edge drawn thick and pink, and small arrows showing that the line goes all the way round',
    `${outline({ stroke: COL.pink, w: 7 })}${[45, 150, 255, 345].map((d) => arrow(ON(d - 14, R - 10), ON(d + 14, R - 10), { stroke: COL.navy, w: 3 })).join('')}${txt(C[0], C[1] - 4, 'line', { size: 17, halo: false })}${txt(C[0], C[1] + 18, 'round', { size: 17, halo: false })}`),

  'arc': (() => {
    const [a0, a1] = [20, 110];
    return fig('A circle with one part of its edge drawn thick and pink between two marked points, labelled as an arc',
      `${outline()}${path(arcData(C, R, a0, a1), { stroke: COL.pink, w: 7 })}${dot(ON(a0), COL.pink, 5.5)}${dot(ON(a1), COL.pink, 5.5)}${centre()}${txt(...ON(65, R + 22).map((n, i) => (i ? n + 10 : n + 10)), 'arc', { color: COL.pink, size: 19 })}`);
  })(),

  'sector': (() => {
    const [a0, a1] = [15, 105];
    return fig('A circle with a slice shaded, like a slice of pie, between two radii and the part of the edge between them, labelled as a sector',
      `${outline({ fill: '#fff' })}${sectorPath(C, R, a0, a1, { fill: FILL.pink, stroke: COL.pink, w: 4 })}${centre()}${txt(...ON(60, 40).map((n, i) => (i ? n + 5 : n)), 'sector', { color: COL.pink, size: 17, halo: false })}`);
  })(),

  'segment': (() => {
    const [P, Q] = [ON(30), ON(150)];
    return fig('A circle cut by a straight chord; the part between the chord and the edge on one side is shaded and labelled as a segment',
      `${outline({ fill: '#fff' })}${path(`${arcData(C, R, 30, 150)} Z`, { fill: FILL.pink, stroke: COL.pink, w: 4 })}${line(P, Q, { stroke: COL.pink, w: 4 })}${centre()}${txt(C[0], 50, 'segment', { color: COL.pink, size: 16, halo: false })}`);
  })(),

  'semicircle': fig('Half of a circle, cut across along a diameter, with the flat edge at the bottom, labelled as a semicircle',
    `${path(`M${C[0] - 90} 140 A90 90 0 0 1 ${C[0] + 90} 140 Z`, { fill: FILL.blue, w: 3.5 })}${dot([C[0], 140], COL.navy, 5.5)}${txt(C[0], 112, 'semicircle', { size: 19, color: COL.pink, halo: false })}${txt(C[0], 170, 'half a circle', { size: 14, color: COL.grey, bold: false, halo: false })}`),

  'cyclic-quadrilateral': (() => {
    const pts = [ON(100), ON(195), ON(285), ON(25)];
    const names = ['A', 'B', 'C', 'D'];
    const shift = [[-14, -6], [-16, 6], [12, 16], [16, 2]];
    return fig('A circle with four points on its edge joined to make a four-sided shape; the corners facing each other, A and C, are marked pink and the other two, B and D, teal',
      `${outline({ fill: '#fff' })}${poly(pts, { fill: FILL.blue })}${[0, 1, 2, 3].map((i) => wedge(pts[i], pts[(i + 3) % 4], pts[(i + 1) % 4], 22, i % 2 ? { fill: FILL.green, stroke: COL.teal } : {})).join('')}${pts.map((q, i) => txt(q[0] + shift[i][0], q[1] + shift[i][1] + 5, names[i], { size: 18 })).join('')}`);
  })(),

  'angle-in-semicircle': (() => {
    const [A, B, X] = [ON(180), ON(0), ON(68)];
    return fig('A circle with a diameter from A to B and a point C on the edge joined to both ends; the angle at C is marked with a right-angle square',
      `${outline()}${line(A, B)}${poly([A, B, X], { fill: FILL.green, w: 3.5 })}${rightMark(X, A, B, 14)}${dot(A, COL.navy, 5)}${dot(B, COL.navy, 5)}${dot(X, COL.navy, 5)}${txt(A[0] - 14, A[1] + 6, 'A', { size: 18 })}${txt(B[0] + 14, B[1] + 6, 'B', { size: 18 })}${txt(X[0] + 4, X[1] - 12, 'C', { size: 18 })}`);
  })(),

  'angle-at-centre': (() => {
    const [A, B, X] = [ON(205), ON(335), ON(85)];
    return fig('A circle with two points A and B on its edge; lines from A and B to the centre make one angle, marked 2x, and lines from A and B to a third point C on the edge make a smaller angle, marked x',
      `${outline({ fill: '#fff' })}${line(C, A)}${line(C, B)}${line(X, A, { stroke: COL.teal })}${line(X, B, { stroke: COL.teal })}${wedgeLabel(C, A, B, 24, '2x', { fill: FILL.pink, gap: 14 })}${wedgeLabel(X, A, B, 22, 'x', { fill: FILL.green, stroke: COL.teal, gap: 14 })}${dot(A, COL.navy, 5)}${dot(B, COL.navy, 5)}${dot(X, COL.navy, 5)}${centre()}${txt(A[0] - 14, A[1] + 12, 'A', { size: 18 })}${txt(B[0] + 14, B[1] + 12, 'B', { size: 18 })}${txt(X[0] + 14, X[1] - 4, 'C', { size: 18 })}`);
  })(),

  'alternate-segment-theorem': (() => {
    const centreHigh = [160, 90];
    const [P, Q, S] = [270, 150, 30].map((d) => ON(d, 72, centreHigh));
    const T = [P[0] - 105, P[1]];
    const U = [P[0] + 105, P[1]];
    return fig('A circle with a tangent touching it at P and a chord from P to Q; the angle between the tangent and the chord is marked x, and an angle x is also marked at R on the other side of the chord, in the opposite segment',
      `${circle(centreHigh, 72, { fill: '#fff' })}${line(T, U, { stroke: COL.pink, w: 4 })}${line(P, Q)}${line(S, P, { stroke: COL.teal })}${line(S, Q, { stroke: COL.teal })}${wedgeLabel(P, T, Q, 28, 'x', { fill: FILL.pink, gap: 14 })}${wedgeLabel(S, P, Q, 26, 'x', { fill: FILL.green, stroke: COL.teal, gap: 14 })}${dot(P, COL.navy, 5)}${dot(Q, COL.navy, 5)}${dot(S, COL.navy, 5)}${txt(P[0] + 8, P[1] + 18, 'P', { size: 18, anchor: 'start' })}${txt(Q[0] - 14, Q[1] - 4, 'Q', { size: 18 })}${txt(S[0] + 14, S[1] - 6, 'R', { size: 18 })}${txt(T[0] + 4, T[1] - 10, 'tangent', { size: 14, anchor: 'start', color: COL.pink })}`);
  })(),
};
