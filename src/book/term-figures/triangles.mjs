// Glossary pictures: right-angled triangles, trigonometry, Pythagoras, and similar and congruent shapes.
// Keys are glossary term ids.
import { COL, FILL, pt, mid, line, poly, rect, dot, path, arcData, txt, polarTxt, rightMark, ticks, arrow, fig, wedge, wedgeLabel, arcMarks, sideLabel, circle } from './lib.mjs';

const THETA = '&theta;';
const SIDE = { opp: COL.pink, adj: COL.teal, hyp: COL.orange };
const WORD = { opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse' };

/** A right-angled triangle with the angle theta at B and the right angle at C. The sides named in `focus` are drawn thick in their colour. */
const rightTriangle = ({ B, C, A }, { focus = ['opp', 'adj', 'hyp'], labels = true, theta = true, size = 16 } = {}) => {
  const side = (name, p, q) => line(p, q, { stroke: focus.includes(name) ? SIDE[name] : COL.navy, w: focus.includes(name) ? 6 : 3 });
  let s = poly([A, B, C], { fill: FILL.blue, w: 2.5, stroke: '#7c8aa0' });
  s += side('adj', B, C) + side('opp', C, A) + side('hyp', B, A) + rightMark(C, B, A, 14);
  if (theta) s += wedgeLabel(B, A, C, 36, THETA, { fill: '#fff', gap: 14, size });
  if (labels) {
    // positive offsets go to the left of the direction of travel on screen
    const tag = (name, p, q, off) => (focus.includes(name) ? sideLabel(p, q, WORD[name], off, { color: SIDE[name], size }) : '');
    s += tag('adj', B, C, -18) + tag('opp', C, A, -18) + tag('hyp', B, A, 18);
  }
  return s;
};
const LARGE = { B: [45, 162], C: [255, 162], A: [255, 52] };
const COMPACT = { B: [22, 166], C: [160, 166], A: [160, 58] };

/** sin, cos or tan: the small triangle on the left, the ratio written as a fraction on the right. */
const ratioPicture = (name, top, bottom) => {
  const x = 238;
  return `${rightTriangle(COMPACT, { focus: [top, bottom], labels: false })}`
    + `${txt(x, 66, `${name} ${THETA}`, { size: 24, halo: false })}${txt(x, 94, '=', { size: 22, halo: false, color: COL.grey })}`
    + `${txt(x, 122, WORD[top], { color: SIDE[top], size: 16, halo: false })}${line([x - 50, 132], [x + 50, 132], { w: 3 })}${txt(x, 152, WORD[bottom], { color: SIDE[bottom], size: 16, halo: false })}`;
};

/** Enlarges the point p by scale factor k from the centre o. */
const enlarged = (k, o, p) => [o[0] + k * (p[0] - o[0]), o[1] + k * (p[1] - o[1])];

export const FIGS = {
  'hypotenuse': fig('A right-angled triangle with its longest side, the one opposite the right angle, drawn thick and orange and labelled as the hypotenuse',
    rightTriangle(LARGE, { focus: ['hyp'], theta: false })),

  'opposite': fig('A right-angled triangle with an angle marked theta; the side facing that angle, across the triangle from it, is drawn thick and pink and labelled opposite',
    rightTriangle(LARGE, { focus: ['opp'] })),

  'adjacent': fig('A right-angled triangle with an angle marked theta; the side next to that angle, other than the longest side, is drawn thick and teal and labelled adjacent',
    rightTriangle(LARGE, { focus: ['adj'] })),

  'sine': fig('A right-angled triangle with an angle theta, its opposite side in pink and its hypotenuse in orange, beside the sine ratio written as a fraction of those two sides',
    ratioPicture('sin', 'opp', 'hyp')),

  'cosine': fig('A right-angled triangle with an angle theta, its adjacent side in teal and its hypotenuse in orange, beside the cosine ratio written as a fraction of those two sides',
    ratioPicture('cos', 'adj', 'hyp')),

  'tan-ratio': fig('A right-angled triangle with an angle theta, its opposite side in pink and its adjacent side in teal, beside the tangent ratio written as a fraction of those two sides',
    ratioPicture('tan', 'opp', 'adj')),

  'soh-cah-toa': (() => {
    const row = (y, name, ratio, top, bottom) => `${txt(176, y - 24, name, { anchor: 'start', size: 13, halo: false, color: COL.grey })}${txt(176, y + 6, ratio, { anchor: 'start', size: 19, halo: false })}${txt(232, y + 6, '=', { size: 19, halo: false, color: COL.grey })}`
      + `${txt(270, y - 2, top, { size: 18, halo: false, color: SIDE[{ O: 'opp', A: 'adj', H: 'hyp' }[top]] })}${line([254, y + 4], [286, y + 4], { w: 2.5 })}${txt(270, y + 22, bottom, { size: 18, halo: false, color: SIDE[{ O: 'opp', A: 'adj', H: 'hyp' }[bottom]] })}`;
    return fig('A right-angled triangle with its three sides labelled O for opposite, A for adjacent and H for hypotenuse, beside the three memory rules SOH, CAH and TOA',
      `${rightTriangle({ B: [20, 164], C: [140, 164], A: [140, 62] }, { labels: false })}${txt(156, 118, 'O', { size: 18, color: SIDE.opp, halo: false })}${txt(80, 186, 'A', { size: 18, color: SIDE.adj, halo: false })}${txt(66, 98, 'H', { size: 18, color: SIDE.hyp, halo: false })}${row(50, 'SOH', 'sin', 'O', 'H')}${row(108, 'CAH', 'cos', 'A', 'H')}${row(166, 'TOA', 'tan', 'O', 'A')}`);
  })(),

  'pythagoras-theorem': (() => {
    const u = 16;
    const C = [92, 120];
    const B = [C[0] + 4 * u, C[1]];
    const A = [C[0], C[1] - 3 * u];
    const away = [3 * u, -4 * u]; // at right angles to AB, pointing away from C
    const square = (p, q, shift, fill) => poly([p, q, [q[0] + shift[0], q[1] + shift[1]], [p[0] + shift[0], p[1] + shift[1]]], { fill, w: 2.5 });
    const m = mid(A, B);
    return fig('A right-angled triangle with a square drawn on each of its three sides; the squares are labelled a squared, b squared and c squared, beside the sentence that links them',
      `${square(C, B, [0, 4 * u], FILL.orange)}${square(C, A, [-3 * u, 0], FILL.green)}${square(A, B, away, FILL.pink)}${poly([A, B, C], { fill: FILL.blue })}${rightMark(C, A, B, 12)}`
      + `${txt(C[0] + 2 * u, C[1] + 2 * u + 7, 'b&sup2;', { size: 22, halo: false })}${txt(C[0] - 1.5 * u, C[1] - 1.5 * u + 7, 'a&sup2;', { size: 22, halo: false })}${txt(m[0] + 1.5 * u, m[1] - 2 * u + 7, 'c&sup2;', { size: 22, halo: false })}`
      + `${txt(262, 112, 'a&sup2; + b&sup2;', { size: 20, halo: false })}${txt(262, 140, '= c&sup2;', { size: 20, halo: false })}`);
  })(),

  'pythagorean-triple': (() => {
    const triangle = (u, C, a, b, c) => {
      const B = [C[0] + b * u, C[1]];
      const A = [C[0], C[1] - a * u];
      return `${poly([A, B, C], { fill: FILL.blue })}${rightMark(C, A, B, 11)}${txt(C[0] - 10, C[1] - (a * u) / 2 + 6, String(a), { anchor: 'end', size: 18 })}${txt(C[0] + (b * u) / 2, C[1] + 22, String(b), { size: 18 })}${txt(mid(A, B)[0] + 10, mid(A, B)[1] - 6, String(c), { anchor: 'start', size: 18, color: COL.orange })}`;
    };
    return fig('Two right-angled triangles whose three sides are all whole numbers: one with sides 3, 4 and 5, the other with sides 5, 12 and 13',
      `${triangle(24, [24, 164], 3, 4, 5)}${triangle(9.6, [158, 164], 5, 12, 13)}`);
  })(),

  'angle-of-elevation': (() => {
    const eye = [52, 116];
    const top = [256, 42];
    return fig('A person standing on the ground looks up at the top of a tower: a dashed horizontal line from their eye and the line of sight up to the top of the tower make an angle, shaded and labelled as the angle of elevation',
      `${line([15, 176], [305, 176], { stroke: '#8793a3', w: 3 })}${rect(256, 42, 30, 134, { fill: FILL.grey, w: 3 })}${line([eye[0], eye[1] + 10], [eye[0], 176], { w: 4 })}${circle(eye, 10, { fill: '#fff', w: 3 })}`
      + `${line(eye, [256, eye[1]], { dash: '7 6', w: 2.5, stroke: '#8793a3' })}${wedge(eye, [256, eye[1]], top, 64, { fill: FILL.pink })}${line(eye, top, { stroke: COL.pink, w: 3.5 })}${dot(top, COL.pink, 5)}`
      + `${txt(150, 80, 'elevation', { color: COL.pink, size: 17 })}${txt(170, 140, 'horizontal', { color: COL.grey, size: 14 })}`);
  })(),

  'angle-of-depression': (() => {
    const eye = [50, 50];
    const boat = [262, 154];
    return fig('A person on a cliff top looks down at a boat on the sea: a dashed horizontal line from their eye and the line of sight down to the boat make an angle, shaded and labelled as the angle of depression',
      `${poly([[10, 70], [70, 70], [70, 192], [10, 192]], { fill: FILL.grey, w: 3 })}${line([70, 172], [310, 172], { stroke: COL.teal, w: 3 })}${line([eye[0], eye[1] + 10], [eye[0], 70], { w: 4 })}${circle(eye, 10, { fill: '#fff', w: 3 })}`
      + `${line(eye, [296, eye[1]], { dash: '7 6', w: 2.5, stroke: '#8793a3' })}${wedge(eye, [296, eye[1]], boat, 72, { fill: FILL.pink })}${line(eye, boat, { stroke: COL.pink, w: 3.5 })}${poly([[240, 160], [286, 160], [276, 172], [250, 172]], { fill: '#fff', w: 3 })}`
      + `${txt(160, 74, 'depression', { color: COL.pink, size: 16 })}${txt(240, 40, 'horizontal', { color: COL.grey, size: 14 })}`);
  })(),

  'included-angle': (() => {
    const [P, Q, R] = [[50, 160], [270, 160], [205, 40]];
    return fig('A triangle with two sides drawn thick and teal and the third side thin; the angle shaded at the corner where the two thick sides meet is the included angle',
      `${poly([P, Q, R], { fill: FILL.blue, w: 2.5, stroke: '#7c8aa0' })}${line(P, Q, { stroke: COL.teal, w: 6 })}${line(P, R, { stroke: COL.teal, w: 6 })}${wedge(P, Q, R, 48, { fill: FILL.pink })}`
      + `${txt(160, 186, 'side', { color: COL.teal, size: 16 })}${txt(112, 84, 'side', { color: COL.teal, size: 16, anchor: 'end' })}${txt(150, 128, 'included', { color: COL.pink, size: 15 })}${txt(150, 145, 'angle', { color: COL.pink, size: 15 })}`);
  })(),

  'sine-rule': (() => {
    const [A, B, C] = [[172, 24], [46, 140], [276, 150]];
    return fig('A triangle with corners A, B and C, each side labelled with the lowercase letter of the corner opposite it, and each angle marked with its capital letter',
      `${poly([A, B, C], { fill: FILL.blue })}${wedgeLabel(A, B, C, 28, 'A', { fill: FILL.pink, gap: 16 })}${wedgeLabel(B, A, C, 30, 'B', { fill: FILL.pink, gap: 16 })}${wedgeLabel(C, A, B, 30, 'C', { fill: FILL.pink, gap: 16 })}`
      + `${sideLabel(B, C, 'a', -16, { size: 18, color: COL.teal })}${sideLabel(A, C, 'b', 16, { size: 18, color: COL.teal })}${sideLabel(A, B, 'c', -16, { size: 18, color: COL.teal })}`
      + `${txt(160, 190, 'a / sin A = b / sin B = c / sin C', { size: 15, halo: false })}`);
  })(),

  'cosine-rule': (() => {
    const [top, left, right] = [[160, 28], [50, 138], [270, 138]];
    return fig('A triangle with corner C at the top; the two sides a and b that meet at C are drawn thick and teal, the side c opposite C is drawn thick and orange at the bottom, and the angle C is shaded',
      `${poly([top, left, right], { fill: FILL.blue, w: 2.5, stroke: '#7c8aa0' })}${line(left, top, { stroke: COL.teal, w: 5 })}${line(right, top, { stroke: COL.teal, w: 5 })}${line(left, right, { stroke: COL.orange, w: 5 })}${wedge(top, left, right, 34, { fill: FILL.pink })}`
      + `${txt(160, 56, 'C', { color: COL.pink, size: 16, halo: false })}${txt(92, 74, 'b', { size: 19, color: COL.teal })}${txt(228, 74, 'a', { size: 19, color: COL.teal })}${txt(160, 162, 'c', { size: 19, color: COL.orange })}${txt(160, 190, 'c&sup2; = a&sup2; + b&sup2; &minus; 2ab cos C', { size: 15, halo: false })}`);
  })(),

  'ambiguous-case': (() => {
    const A = [34, 166];
    const top = pt(A[0], A[1], 170, 30);
    const reach = 100;
    const drop = A[1] - top[1];
    const along = Math.sqrt(reach * reach - drop * drop);
    const [B1, B2] = [[top[0] - along, A[1]], [top[0] + along, A[1]]];
    const aimB1 = (Math.atan2(B1[1] - top[1], B1[0] - top[0]) * -180) / Math.PI;
    const aimB2 = (Math.atan2(B2[1] - top[1], B2[0] - top[0]) * -180) / Math.PI;
    return fig('A base line with an angle at A and a fixed side from A up to C; a dashed arc drawn about C cuts the base line in two places, B1 and B2, so two different triangles fit the same measurements',
      `${line(A, [306, A[1]], { stroke: '#8793a3', w: 3 })}${path(arcData(top, reach, 360 + aimB1 - 14, 360 + aimB2 + 14), { stroke: COL.grey, w: 2, dash: '6 5' })}`
      + `${line(A, top, { w: 4 })}${line(top, B1, { stroke: COL.pink, w: 4 })}${line(top, B2, { stroke: COL.teal, w: 4 })}${wedge(A, [A[0] + 80, A[1]], top, 32, { fill: FILL.orange, stroke: COL.orange })}`
      + `${dot(A, COL.navy, 5)}${dot(top, COL.navy, 5)}${dot(B1, COL.pink, 6)}${dot(B2, COL.teal, 6)}${txt(A[0], A[1] + 24, 'A', { size: 18 })}${txt(top[0] - 4, top[1] - 12, 'C', { size: 18 })}${txt(B1[0] - 16, B1[1] - 10, 'B1', { size: 17, color: COL.pink })}${txt(B2[0] + 18, B2[1] - 10, 'B2', { size: 17, color: COL.teal })}`);
  })(),

  'exact-trig-values': (() => {
    const half = { C: [24, 176], u: 80 };
    const A1 = [half.C[0], half.C[1] - half.u];
    const B1 = [half.C[0] + half.u, half.C[1]];
    const third = { C: [150, 176], u: 72 };
    const A2 = [third.C[0], third.C[1] - third.u];
    const B2 = [third.C[0] + Math.sqrt(3) * third.u, third.C[1]];
    return fig('Two right-angled triangles: one with two equal sides and two angles of 45 degrees, the other with angles of 30, 60 and 90 degrees, each with its side lengths marked using square roots',
      `${poly([A1, B1, half.C], { fill: FILL.blue })}${rightMark(half.C, A1, B1, 11)}${txt(half.C[0] - 8, half.C[1] - 28, '1', { anchor: 'end', size: 18 })}${txt(half.C[0] + 40, half.C[1] + 20, '1', { size: 18 })}${txt(mid(A1, B1)[0] + 10, mid(A1, B1)[1] - 8, '&radic;2', { anchor: 'start', size: 18, color: COL.orange })}`
      + `${wedgeLabel(B1, A1, half.C, 26, '45&deg;', { fill: '#fff', gap: 24, size: 13 })}${wedgeLabel(A1, B1, half.C, 24, '45&deg;', { fill: '#fff', gap: 26, size: 13 })}`
      + `${poly([A2, B2, third.C], { fill: FILL.green })}${rightMark(third.C, A2, B2, 11)}${txt(third.C[0] - 8, third.C[1] - 26, '1', { anchor: 'end', size: 18 })}${txt(mid(third.C, B2)[0], third.C[1] + 20, '&radic;3', { size: 18 })}${txt(mid(A2, B2)[0] + 8, mid(A2, B2)[1] - 12, '2', { anchor: 'start', size: 18, color: COL.orange })}`
      + `${wedgeLabel(B2, A2, third.C, 38, '30&deg;', { fill: '#fff', gap: 20, size: 13 })}${wedgeLabel(A2, B2, third.C, 26, '60&deg;', { fill: '#fff', gap: 24, size: 13 })}`);
  })(),

  'similar-shapes': (() => {
    const small = [[22, 166], [92, 166], [68, 118]];
    const large = small.map((p) => enlarged(2, small[0], p)).map(([x, y]) => [x + 130, y]);
    const corner = (tri, i, r) => arcMarks(tri[i], tri[(i + 2) % 3], tri[(i + 1) % 3], i + 1, r);
    return fig('Two triangles with the same shape but different sizes, with matching corner angles marked with the same number of arcs on each',
      `${poly(small, { fill: FILL.blue })}${poly(large, { fill: FILL.green })}${[0, 1, 2].map((i) => corner(small, i, 14) + corner(large, i, 22)).join('')}${txt(160, 192, 'same shape, different size', { size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'corresponding-sides': (() => {
    const small = [[22, 166], [92, 166], [68, 118]];
    const large = small.map((p) => enlarged(2, small[0], p)).map(([x, y]) => [x + 130, y]);
    const colours = [COL.pink, COL.teal, COL.orange]; // one colour per pair of matching sides
    const sides = (tri) => tri.map((p, i) => line(p, tri[(i + 1) % 3], { stroke: colours[i], w: 5 })).join('');
    return fig('Two triangles of the same shape but different sizes; each side of the small triangle and the matching side of the large triangle are drawn in the same colour',
      `${poly(small, { fill: FILL.blue, stroke: 'none', w: 0 })}${poly(large, { fill: FILL.green, stroke: 'none', w: 0 })}${sides(small)}${sides(large)}${txt(160, 192, 'matching sides share a colour', { size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),

  'scale-factor': fig('A small rectangle and a larger rectangle with the same shape, with an arrow between them showing that every length is multiplied by the same number',
    `${rect(28, 112, 66, 44, { fill: FILL.blue })}${rect(150, 56, 132, 88, { fill: FILL.green })}${txt(61, 104, '3', { size: 18 })}${txt(18, 139, '2', { size: 18, anchor: 'end' })}${txt(216, 48, '6', { size: 18 })}${txt(294, 105, '4', { size: 18, anchor: 'start' })}`
    + `${arrow([102, 134], [142, 134], { stroke: COL.pink, w: 4 })}${txt(122, 122, '&times; 2', { size: 19, color: COL.pink })}${txt(160, 184, 'every length is multiplied by the same number', { size: 13, color: COL.grey, bold: false, halo: false })}`),

  'enlargement': (() => {
    const o = [32, 176];
    const object = [[76, 150], [126, 150], [96, 110]];
    const image = object.map((p) => enlarged(2, o, p));
    return fig('A small triangle and a larger copy of it, with dashed lines from a marked centre point through each corner of the small triangle to the matching corner of the large one',
      `${image.map((p) => line(o, p, { dash: '6 6', w: 2, stroke: '#8793a3' })).join('')}${poly(image, { fill: FILL.green })}${poly(object, { fill: FILL.blue })}${dot(o, COL.pink, 6.5)}`
      + `${txt(o[0] + 12, o[1] + 14, 'centre', { anchor: 'start', color: COL.pink, size: 15 })}${txt(101, 170, 'object', { size: 15 })}${txt(168, 112, 'image', { size: 15, halo: false })}`);
  })(),

  'congruent': (() => {
    const left = [[26, 156], [118, 156], [92, 86]];
    const right = left.map(([x, y]) => [320 - x, y]);
    const tick = (tri) => `${ticks(tri[0], tri[1], 1)}${ticks(tri[1], tri[2], 2)}${ticks(tri[2], tri[0], 3)}`;
    return fig('Two triangles that are exact mirror images of each other, with the sides that match marked with the same number of ticks, so they are the same size and shape',
      `${line([160, 30], [160, 176], { stroke: '#8793a3', w: 2, dash: '6 6' })}${poly(left, { fill: FILL.blue })}${poly(right, { fill: FILL.green })}${tick(left)}${tick(right)}${txt(160, 194, 'same size, same shape', { size: 14, color: COL.grey, bold: false, halo: false })}`);
  })(),
};
