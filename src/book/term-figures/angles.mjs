// Glossary pictures: angles, parallel lines, polygons and the flat shapes. Keys are glossary term ids.
import { COL, FILL, pt, mid, lerp, line, poly, circle, rect, dot, arc, path, txt, polarTxt, rightMark, ticks, arrow, measure, chevron, fig, bearingOf, wedge, regular, marked } from './lib.mjs';

const DEG = '&deg;';
const GREY = { stroke: '#8793a3', w: 2, dash: '6 5' };

// ---- two parallel lines cut by a third line (alternate, corresponding and co-interior angles) ----
const TOP = 62;
const BOTTOM = 142;
const CUT_DEG = 60; // the cutting line leans at 60 degrees from the horizontal
const LOWER = [128, BOTTOM];
const UPPER = [LOWER[0] + (BOTTOM - TOP) / Math.tan((CUT_DEG * Math.PI) / 180), TOP];
const DOWN = CUT_DEG + 180;
const parallelLines = (body) => line([22, TOP], [298, TOP]) + line([22, BOTTOM], [298, BOTTOM])
  + chevron([62, TOP]) + chevron([62, BOTTOM]) + chevron([262, TOP]) + chevron([262, BOTTOM])
  + line(pt(LOWER[0], LOWER[1], 52, DOWN), pt(UPPER[0], UPPER[1], 52, CUT_DEG)) + body;

const pentagon = regular(5, [160, 102], 74);

export const FIGS = {
  'angle': (() => {
    const v = [70, 150];
    return fig('Two lines meet at a point; the turn between them is marked by an arc and the meeting point is marked as the vertex',
      `${line(v, [270, 150])}${line(v, pt(v[0], v[1], 190, 38))}${arc(v, 50, 0, 38)}${polarTxt(v, 84, 19, 'angle', { color: COL.pink, size: 17 })}${dot(v, COL.navy, 6)}${txt(v[0], v[1] + 30, 'vertex', { size: 16 })}${txt(215, 176, 'arm', { size: 16 })}${txt(...pt(v[0], v[1], 105, 38).map((n, i) => (i ? n - 14 : n + 20)), 'arm', { size: 16 })}`);
  })(),

  'acute-angle': (() => {
    const v = [90, 165];
    return fig('An angle smaller than a right angle, drawn next to a dashed upright line that marks a right angle',
      `${line(v, [v[0], 40], GREY)}${line(v, [270, 165])}${line(v, pt(v[0], v[1], 150, 50))}${arc(v, 56, 0, 50)}${polarTxt(v, 92, 25, 'acute', { color: COL.pink, size: 17 })}${txt(v[0] + 8, 32, 'less than a right angle', { anchor: 'start', size: 14 })}`);
  })(),

  'right-angle': (() => {
    const v = [95, 160];
    return fig('A right angle: two lines meeting at a square corner, marked with a small square',
      `${line(v, [270, 160])}${line(v, [95, 28])}${rightMark(v, [95, 100], [160, 160], 30)}${txt(163, 123, '90' + DEG, { color: COL.pink, size: 20 })}${txt(150, 188, 'a square corner', { anchor: 'start', size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'obtuse-angle': (() => {
    const v = [135, 165];
    return fig('An angle bigger than a right angle but smaller than a straight line; the dashed lines show a right angle and a straight line for comparison',
      `${line(v, [v[0], 38], GREY)}${line(v, [v[0] - 105, v[1]], GREY)}${line(v, [285, 165])}${line(v, pt(v[0], v[1], 135, 135))}${arc(v, 48, 0, 135)}${polarTxt(v, 82, 112, 'obtuse', { color: COL.pink, size: 17 })}${txt(v[0] + 8, 32, 'right angle', { anchor: 'start', color: COL.grey, size: 14 })}${txt(v[0] - 100, v[1] - 10, 'straight line', { anchor: 'start', color: COL.grey, size: 14 })}`);
  })(),

  'reflex-angle': (() => {
    const c = [165, 100];
    return fig('An angle bigger than half a turn, marked by a long arc going the long way round; a dashed straight line shows half a turn',
      `${line(c, [c[0] - 135, c[1]], GREY)}${line(c, [c[0] + 125, c[1]])}${line(c, pt(c[0], c[1], 100, 125))}${arc(c, 44, 125, 360)}${polarTxt(c, 70, 242, 'reflex', { color: COL.pink, size: 17 })}${txt(c[0] - 132, c[1] - 10, 'half a turn', { anchor: 'start', color: COL.grey, size: 14 })}${dot(c, COL.navy, 5)}`);
  })(),

  'perpendicular': (() => {
    const c = [160, 100];
    const a = 25;
    return fig('Two lines that cross at a right angle, marked with a small square',
      `${line(pt(c[0], c[1], 125, a), pt(c[0], c[1], 125, a + 180))}${line(pt(c[0], c[1], 88, a + 90), pt(c[0], c[1], 88, a + 270))}${rightMark(c, pt(c[0], c[1], 40, a), pt(c[0], c[1], 40, a + 90), 22)}${txt(215, 52, '90' + DEG, { color: COL.pink, size: 19 })}`);
  })(),

  'parallel': fig('Two straight lines that stay the same distance apart and never meet; the arrow marks show that they are parallel',
    `${line([25, 55], [295, 55])}${line([25, 145], [295, 145])}${chevron([160, 55], 0, 10)}${chevron([160, 145], 0, 10)}${measure([75, 61], [75, 139], { stroke: COL.teal })}${measure([245, 61], [245, 139], { stroke: COL.teal })}${txt(86, 106, 'same', { anchor: 'start', color: COL.teal, size: 16 })}${txt(256, 106, 'same', { anchor: 'start', color: COL.teal, size: 16 })}`),

  'vertically-opposite': (() => {
    const c = [160, 100];
    const [a, b] = [20, 105];
    return fig('Two straight lines cross; the angles facing each other across the crossing point are marked with the same letter, in two pairs',
      `${line(pt(c[0], c[1], 130, a), pt(c[0], c[1], 130, a + 180))}${line(pt(c[0], c[1], 92, b), pt(c[0], c[1], 92, b + 180))}${marked(c, a, b, 'a', COL.pink, 36)}${marked(c, a + 180, b + 180, 'a', COL.pink, 36)}${marked(c, b, a + 180, 'b', COL.teal, 36)}${marked(c, b + 180, a + 360, 'b', COL.teal, 36)}`);
  })(),

  'alternate-angles': fig('Two parallel lines cut by a third line; the two equal angles are on opposite sides of the cutting line and between the parallels, making a Z shape',
    parallelLines(`${marked(UPPER, 180, DOWN, 'a')}${marked(LOWER, 0, CUT_DEG, 'a')}`)),

  'corresponding-angles': fig('Two parallel lines cut by a third line; the two equal angles are in the same position at each crossing, making an F shape',
    parallelLines(`${marked(UPPER, 0, CUT_DEG, 'a')}${marked(LOWER, 0, CUT_DEG, 'a')}`)),

  'co-interior-angles': fig('Two parallel lines cut by a third line; two angles between the parallels on the same side of the cutting line, making a C shape',
    parallelLines(`${marked(UPPER, DOWN, 360, 'a')}${marked(LOWER, 0, CUT_DEG, 'b', COL.teal)}`)),

  'interior-angle': (() => {
    const p = pentagon;
    return fig('A five-sided shape with the angle inside one corner shaded',
      `${poly(p, { fill: FILL.blue })}${wedge(p[3], p[2], p[4], 40)}${txt(160, 106, 'inside', { color: COL.pink, size: 18 })}`);
  })(),

  'exterior-angle': (() => {
    const p = pentagon;
    const out = pt(p[3][0], p[3][1], 75, bearingOf(p[2], p[3]));
    return fig('A five-sided shape with one side stretched out beyond a corner; the angle outside the shape, between that stretched line and the next side, is shaded',
      `${poly(p, { fill: FILL.blue })}${line(p[3], out, { dash: '7 6' })}${wedge(p[3], out, p[4], 40, { fill: FILL.orange, stroke: COL.orange })}${txt(p[3][0] + 52, p[3][1] - 22, 'outside', { anchor: 'start', color: COL.orange, size: 17 })}`);
  })(),

  'polygon': (() => {
    const p = [[70, 150], [58, 85], [118, 36], [215, 44], [268, 108], [222, 168]];
    return fig('A flat shape made only of straight sides that closes up all the way round, with one side and one corner labelled',
      `${poly(p, { fill: FILL.blue })}${p.map((q) => dot(q, COL.navy, 5)).join('')}${txt(168, 26, 'side', { color: COL.pink, size: 17 })}${txt(70, 186, 'corner', { color: COL.pink, size: 17 })}${txt(160, 108, 'closed shape', { size: 17, color: COL.grey, halo: false })}`);
  })(),

  'regular-polygon': (() => {
    const p = regular(6, [160, 100], 84, 90);
    return fig('A six-sided shape where every side has the same length, shown by ticks, and every corner has the same angle, shown by matching shading',
      `${poly(p, { fill: FILL.green })}${p.map((q, i) => ticks(q, p[(i + 1) % 6])).join('')}${p.map((q, i) => wedge(q, p[(i + 5) % 6], p[(i + 1) % 6], 22, { fill: FILL.pink })).join('')}`);
  })(),

  'isosceles-triangle': (() => {
    const [A, B, C] = [[160, 22], [64, 168], [256, 168]];
    return fig('A triangle whose two sloping sides have the same length, shown by ticks, with equal angles marked at the base',
      `${poly([A, B, C], { fill: FILL.green })}${ticks(A, B)}${ticks(A, C)}${wedge(B, A, C, 36)}${wedge(C, A, B, 36)}${txt(160, 190, 'two equal sides, two equal angles', { size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'quadrilateral': (() => {
    const p = [[62, 150], [248, 166], [276, 62], [112, 30]];
    const letters = ['a', 'b', 'c', 'd'];
    return fig('A shape with four straight sides and four corners, each corner angle marked with a letter',
      `${poly(p, { fill: FILL.blue })}${p.map((q, i) => wedge(q, p[(i + 3) % 4], p[(i + 1) % 4], 26)).join('')}${p.map((q, i) => txt(...lerp(q, [165, 100], 0.4).map((n, k) => (k ? n + 5 : n)), letters[i], { color: COL.pink, size: 18 })).join('')}`);
  })(),

  'rhombus': (() => {
    const p = [[45, 100], [160, 28], [275, 100], [160, 172]];
    return fig('A four-sided shape with four equal sides, shown by ticks; the dashed diagonals cross at a right angle',
      `${poly(p, { fill: FILL.green })}${p.map((q, i) => ticks(q, p[(i + 1) % 4])).join('')}${line(p[0], p[2], { dash: '7 6', w: 2.5 })}${line(p[1], p[3], { dash: '7 6', w: 2.5 })}${rightMark([160, 100], [160, 70], [190, 100], 15)}`);
  })(),

  'kite': (() => {
    const p = [[160, 16], [240, 76], [160, 186], [80, 76]];
    return fig('A four-sided shape with two pairs of equal sides next to each other, shown with one and two ticks; the dashed lines are the diagonals, which cross at a right angle',
      `${poly(p, { fill: FILL.orange })}${ticks(p[0], p[1], 1)}${ticks(p[0], p[3], 1)}${ticks(p[1], p[2], 2)}${ticks(p[3], p[2], 2)}${line(p[0], p[2], { dash: '7 6', w: 2.5 })}${line(p[1], p[3], { dash: '7 6', w: 2.5 })}${rightMark([160, 76], [160, 46], [190, 76], 14)}`);
  })(),

  'parallelogram': (() => {
    const p = [[55, 160], [215, 160], [270, 42], [110, 42]];
    return fig('A four-sided shape with two pairs of parallel sides, shown by arrow marks, and opposite sides the same length, shown by ticks',
      `${poly(p, { fill: FILL.blue })}${chevron(mid(p[0], p[1]))}${chevron(mid(p[2], p[3]))}${chevron(mid(p[1], p[2]), bearingOf(p[1], p[2]))}${chevron(mid(p[0], p[3]), bearingOf(p[1], p[2]))}${ticks(p[0], p[1], 1, {}, 0.25)}${ticks(p[2], p[3], 1, {}, 0.75)}${ticks(p[1], p[2], 2, {}, 0.3)}${ticks(p[0], p[3], 2, {}, 0.7)}`);
  })(),

  'trapezium': (() => {
    const p = [[38, 162], [282, 162], [218, 48], [102, 48]];
    return fig('A four-sided shape with one pair of parallel sides, shown by arrow marks, and a dashed line showing the distance between them',
      `${poly(p, { fill: FILL.green })}${chevron(mid(p[2], p[3]))}${chevron(mid(p[0], p[1]))}${line([102, 48], [102, 162], { dash: '7 6', w: 2.5 })}${rightMark([102, 162], [102, 132], [132, 162], 14)}${txt(92, 110, 'height', { anchor: 'end', color: COL.teal, size: 16 })}${txt(160, 34, 'parallel', { color: COL.pink, size: 16 })}${txt(160, 186, 'parallel', { color: COL.pink, size: 16 })}`);
  })(),

  'perpendicular-height': (() => {
    const [A, B, C] = [[215, 26], [45, 160], [275, 160]];
    return fig('A triangle with a dashed line from the top corner straight down to the base at a right angle, labelled as the height, and the sloping side labelled as not the height',
      `${poly([A, B, C], { fill: FILL.blue })}${line(A, [215, 160], { dash: '7 6', stroke: COL.pink, w: 3.5 })}${rightMark([215, 160], [215, 130], [185, 160], 14)}${txt(203, 84, 'height', { anchor: 'end', color: COL.pink, size: 17 })}${txt(122, 88, 'slant side', { anchor: 'end', color: COL.grey, size: 15 })}${txt(130, 184, 'base', { size: 16 })}`);
  })(),

  'diagonal': fig('A rectangle with one diagonal drawn thick and pink between two opposite corners, and the other diagonal thin and dashed',
    `${rect(55, 40, 210, 120, { fill: FILL.green })}${line([55, 40], [265, 160], { dash: '7 6', w: 2, stroke: '#8793a3' })}${line([55, 160], [265, 40], { stroke: COL.pink, w: 5 })}${dot([55, 160], COL.navy, 6)}${dot([265, 40], COL.navy, 6)}${txt(160, 190, 'joins two opposite corners', { size: 15, color: COL.grey, bold: false, halo: false })}`),

  'perimeter': (() => {
    const [x, y, w, h] = [58, 42, 204, 112];
    const o = { stroke: COL.navy, w: 3.5 };
    return fig('A rectangle with a thick pink line all the way round its edge and small arrows showing the direction of travel round it',
      `${rect(x, y, w, h, { fill: FILL.green, stroke: COL.pink, w: 7 })}${arrow([135, y + 20], [195, y + 20], o)}${arrow([x + w - 20, 75], [x + w - 20, 125], o)}${arrow([185, y + h - 20], [125, y + h - 20], o)}${arrow([x + 20, 125], [x + 20, 75], o)}${txt(160, 105, 'all the way round', { size: 18, halo: false })}`);
  })(),

  'area': (() => {
    const [x, y, s] = [55, 28, 42];
    let g = '';
    for (let i = 0; i < 5; i += 1) for (let j = 0; j < 3; j += 1) g += rect(x + i * s, y + j * s, s, s, { fill: (i + j) % 2 ? FILL.orange : '#fff', w: 1.5 });
    return fig('A rectangle covered by a grid of small equal squares, showing the space inside the shape',
      `${g}${rect(x, y, 5 * s, 3 * s, { fill: 'none', w: 4 })}${txt(160, 186, 'the space inside, counted in squares', { size: 15, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'compound-shape': fig('An L-shaped figure split by a dashed line into two rectangles, labelled A and B',
    `${poly([[55, 28], [150, 28], [150, 100], [268, 100], [268, 172], [55, 172]], { fill: FILL.blue })}${line([150, 100], [55, 100], { dash: '7 6', w: 2.5 })}${txt(102, 74, 'A', { size: 24, color: COL.pink, halo: false })}${txt(162, 146, 'B', { size: 24, color: COL.teal, halo: false })}`),

  'bearing': (() => {
    const A = [95, 160];
    const B = pt(A[0], A[1], 175, 28);
    return fig('A start point with a line pointing north and a second line to a place; an arc shows the angle measured clockwise from north to that line',
      `${arrow(A, [A[0], 22], { w: 3 })}${txt(A[0], 16, 'N', { size: 18 })}${line(A, B)}${dot(A, COL.navy, 5.5)}${dot(B, COL.pink, 7)}${arc(A, 56, 28, 90)}${polarTxt(A, 90, 59, 'bearing', { color: COL.pink, size: 17 })}${txt(A[0] - 10, A[1] + 28, 'start', { anchor: 'end', size: 16 })}${txt(B[0] - 2, B[1] - 16, 'place', { size: 16 })}${txt(230, 190, 'clockwise from north', { size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'back-bearing': (() => {
    const A = [60, 165];
    const B = pt(A[0], A[1], 160, 28);
    return fig('Two places A and B each with a line pointing north; a short arc goes clockwise from north at A to the line to B, and a longer arc goes clockwise from north at B all the way round to the line back to A',
      `${arrow(A, [A[0], 100], { w: 3 })}${txt(A[0], 92, 'N', { size: 16 })}${arrow(B, [B[0], B[1] - 58], { w: 3 })}${txt(B[0], B[1] - 66, 'N', { size: 16 })}${line(A, B)}${arc(A, 36, 28, 90)}${arc(B, 32, 208, 90, { stroke: COL.teal })}${dot(A, COL.navy, 5.5)}${dot(B, COL.navy, 5.5)}${txt(A[0] - 10, A[1] + 22, 'A', { anchor: 'end', size: 19 })}${txt(B[0] + 14, B[1] + 8, 'B', { anchor: 'start', size: 19 })}${txt(A[0] + 38, A[1] - 44, 'A to B', { anchor: 'start', color: COL.pink, size: 14 })}${txt(B[0] - 10, B[1] + 60, 'B back to A', { color: COL.teal, size: 14 })}`);
  })(),

  'compass-point': (() => {
    const c = [160, 102];
    const names = ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE'];
    let s = circle(c, 44, { fill: FILL.blue });
    for (let i = 0; i < 8; i += 1) s += line(c, pt(c[0], c[1], i % 2 ? 44 : 64, i * 45), { w: i % 2 ? 2 : 4 });
    for (let i = 0; i < 8; i += 1) s += polarTxt(c, i % 2 ? 76 : 82, i * 45, names[i], { size: i % 2 ? 17 : 22, color: i % 2 ? COL.grey : COL.pink, halo: false });
    return fig('A compass with eight points: north, east, south and west, and the four points between them', s);
  })(),

  'angle-bisector': (() => {
    const v = [50, 165];
    return fig('An angle with a dashed line through the middle that cuts it into two equal smaller angles, each marked with the same arc',
      `${line(v, pt(v[0], v[1], 240, 0))}${line(v, pt(v[0], v[1], 190, 60))}${line(v, pt(v[0], v[1], 225, 30), { dash: '7 6', stroke: COL.teal })}${arc(v, 64, 0, 30)}${arc(v, 76, 30, 60)}${polarTxt(v, 100, 15, '=', { size: 22, color: COL.pink, halo: false })}${polarTxt(v, 112, 45, '=', { size: 22, color: COL.pink, halo: false })}${txt(265, 110, 'bisector', { color: COL.teal, size: 16 })}`);
  })(),

  'perpendicular-bisector': (() => {
    const [A, B] = [[45, 100], [275, 100]];
    return fig('A line from A to B cut exactly in half by a second line that crosses it at a right angle; the two halves are marked with matching ticks',
      `${line(A, B)}${line([160, 22], [160, 178], { stroke: COL.pink, w: 4 })}${ticks(A, [160, 100])}${ticks([160, 100], B)}${rightMark([160, 100], [160, 70], [190, 100], 14)}${dot(A, COL.navy, 5.5)}${dot(B, COL.navy, 5.5)}${txt(A[0], 126, 'A', { size: 19 })}${txt(B[0], 126, 'B', { size: 19 })}${txt(172, 38, 'perpendicular', { anchor: 'start', color: COL.pink, size: 15 })}${txt(172, 56, 'bisector', { anchor: 'start', color: COL.pink, size: 15 })}`);
  })(),

  'equidistant': (() => {
    const [A, B, P] = [[55, 150], [265, 150], [160, 38]];
    return fig('Two points A and B and a third point P directly above the middle between them; dashed lines from P to A and from P to B have matching ticks',
      `${line(A, P, { dash: '7 6' })}${line(B, P, { dash: '7 6' })}${ticks(A, P, 2)}${ticks(B, P, 2)}${dot(A, COL.navy, 6.5)}${dot(B, COL.navy, 6.5)}${dot(P, COL.pink, 7.5)}${txt(A[0], 178, 'A', { size: 19 })}${txt(B[0], 178, 'B', { size: 19 })}${txt(176, 46, 'P', { anchor: 'start', size: 19, color: COL.pink })}${txt(160, 156, 'same distance from A and B', { size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'construction': (() => {
    const [A, B] = [[55, 100], [265, 100]];
    const R = 130;
    const h = Math.sqrt(R * R - 105 * 105);
    const half = Math.atan2(h, 105) * (180 / Math.PI);
    const o = { stroke: COL.teal, w: 2.5 };
    return fig('A line with compass arcs drawn from each end; the arcs cross above and below the line, and a ruler line joins the two crossing points',
      `${line(A, B)}${arc(A, R, half - 12, half + 12, o)}${arc(A, R, -half - 12, -half + 12, o)}${arc(B, R, 180 - half - 12, 180 - half + 12, o)}${arc(B, R, 180 + half - 12, 180 + half + 12, o)}${line([160, 100 - h - 6], [160, 100 + h + 6], { stroke: COL.pink, w: 3.5 })}${dot(A, COL.navy, 5.5)}${dot(B, COL.navy, 5.5)}${dot([160, 100 - h], COL.teal, 5)}${dot([160, 100 + h], COL.teal, 5)}${txt(A[0], 126, 'A', { size: 19 })}${txt(B[0], 126, 'B', { size: 19 })}${txt(176, 100 - h + 4, 'arcs cross', { anchor: 'start', color: COL.teal, size: 14 })}${txt(176, 100 + h + 6, 'arcs cross', { anchor: 'start', color: COL.teal, size: 14 })}${txt(176, 84, 'ruler line', { anchor: 'start', color: COL.pink, size: 14 })}`);
  })(),

  'locus': (() => {
    const [A, B] = [[110, 100], [210, 100]];
    const d = 56;
    return fig('A short line with a dashed track drawn all round it at the same distance from it; the track is the locus of points that distance away',
      `${path(`M${A[0]} ${A[1] - d} L${B[0]} ${B[1] - d} A${d} ${d} 0 0 1 ${B[0]} ${B[1] + d} L${A[0]} ${A[1] + d} A${d} ${d} 0 0 1 ${A[0]} ${A[1] - d} Z`, { stroke: COL.pink, w: 3.5, dash: '9 6', fill: FILL.pink })}${line(A, B, { w: 5 })}${dot(A, COL.navy, 5.5)}${dot(B, COL.navy, 5.5)}${measure([160, 98], [160, 46], { stroke: COL.teal })}${txt(168, 78, 'same distance', { anchor: 'start', color: COL.teal, size: 13 })}`);
  })(),

  'line-of-symmetry': fig('A house shape with a dashed mirror line down the middle; the left half and the right half are mirror images of each other',
    `${poly([[160, 24], [58, 82], [58, 176], [160, 176]], { fill: FILL.blue })}${poly([[160, 24], [262, 82], [262, 176], [160, 176]], { fill: FILL.pink })}${rect(86, 112, 40, 52, { fill: '#fff', w: 2.5 })}${rect(194, 112, 40, 52, { fill: '#fff', w: 2.5 })}${line([160, 8], [160, 192], { stroke: COL.teal, w: 3, dash: '8 6' })}`),

  'rotational-symmetry': (() => {
    const c = [160, 100];
    const blade = (deg, fill) => poly([c, pt(c[0], c[1], 74, deg), pt(c[0], c[1], 56, deg + 40)], { fill });
    return fig('A three-bladed propeller with one blade shaded; a curved arrow shows it turning a third of a turn to fit exactly onto itself',
      `${blade(90, FILL.pink)}${blade(210, FILL.blue)}${blade(330, FILL.blue)}${dot(c, COL.navy, 5)}${arc(c, 90, 10, 80, { stroke: COL.teal, w: 3.5 })}${arrow(pt(c[0], c[1], 90, 70), pt(c[0], c[1], 90, 85), { stroke: COL.teal, w: 3.5 })}${txt(160, 192, 'fits onto itself 3 times in a full turn', { size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'tessellation': (() => {
    const R = 32;
    const gap = R * Math.sqrt(3);
    const centres = [[160, 100], ...Array.from({ length: 6 }, (_, i) => pt(160, 100, gap, i * 60))];
    const fills = [FILL.pink, FILL.blue, FILL.green, FILL.blue, FILL.green, FILL.blue, FILL.green];
    return fig('Regular hexagons fitted together edge to edge with no gaps and no overlaps',
      centres.map((c, i) => poly(regular(6, c, R, 30), { fill: fills[i], w: 3 })).join(''));
  })(),
};
