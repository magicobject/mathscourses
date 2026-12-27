// Pictures for the Further Pure vectors glossary (fp-vectors): { '<term id>': '<svg ...>' }. Keys are ids of terms in
// ../glossary/vectors.mjs. Drawn in pixels with the A-level helpers (../../alevel/term-figures/draw.mjs), y measured DOWN the
// picture. Three-dimensional pictures use one oblique projection (project() below): y runs right, z runs up and x comes
// towards the viewer, down and to the left. Hidden edges are dashed. Greek letters are built from character codes so the
// source stays plain ASCII.
import { frame, text, seg, dot, poly, arrow, TINT } from '../../alevel/term-figures/draw.mjs';

const THETA = String.fromCharCode(0x3b8);
const LAMBDA = String.fromCharCode(0x3bb);
const ALPHA = String.fromCharCode(0x3b1);
const BETA = String.fromCharCode(0x3b2);
const GAMMA = String.fromCharCode(0x3b3);
const DEG = String.fromCharCode(0xb0);
const DOT = String.fromCharCode(0xb7);
const TIMES = String.fromCharCode(0xd7);
const rad = (degrees) => (degrees * Math.PI) / 180;
const f = (n) => (Math.round(n * 100) / 100).toString();

/** A point at distance r from (x, y) in the direction of `degrees` (anticlockwise on the page). */
const polarPoint = (x, y, r, degrees) => [x + r * Math.cos(rad(degrees)), y - r * Math.sin(rad(degrees))];

/** An arc of a circle about (x, y), from one angle to another, anticlockwise on the page. */
function arc(x, y, r, fromDegrees, toDegrees, cls = 'line') {
  const [x0, y0] = polarPoint(x, y, r, fromDegrees);
  const [x1, y1] = polarPoint(x, y, r, toDegrees);
  const sweep = toDegrees > fromDegrees ? 0 : 1;
  return `<path class="${cls}" d="M${f(x0)} ${f(y0)} A${r} ${r} 0 0 ${sweep} ${f(x1)} ${f(y1)}"/>`;
}

/** The small square that marks a right angle at (x, y), between the unit directions u and v. */
function rightMark(x, y, u, v, size = 16) {
  const a = [x + u[0] * size, y + u[1] * size];
  const b = [a[0] + v[0] * size, a[1] + v[1] * size];
  const c = [x + v[0] * size, y + v[1] * size];
  return seg(a[0], a[1], b[0], b[1]) + seg(b[0], b[1], c[0], c[1]);
}

const unit = ([x, y]) => {
  const length = Math.hypot(x, y);
  return [x / length, y / length];
};

/** Oblique projection of (x, y, z): y to the right, z up, x towards the viewer (down and left). */
function projector(originX, originY, scale) {
  return ([x, y, z]) => [originX + scale * (y - 0.5 * x), originY - scale * (z - 0.35 * x)];
}

/** A line between two 3-D points. */
const edge = (project, p, q, cls = 'line') => {
  const [x1, y1] = project(p);
  const [x2, y2] = project(q);
  return seg(x1, y1, x2, y2, cls);
};

/** An arrow between two 3-D points. */
const vector = (project, p, q, options) => {
  const [x1, y1] = project(p);
  const [x2, y2] = project(q);
  return arrow(x1, y1, x2, y2, options);
};

/** A label placed at a 3-D point, nudged by (dx, dy) pixels. */
const note = (project, p, t, dx = 0, dy = 0, options = {}) => {
  const [x, y] = project(p);
  return text(x + dx, y + dy, t, options);
};

/** The three axes, with arrowheads and labels. */
function axes(project, [lengthX, lengthY, lengthZ]) {
  const origin = [0, 0, 0];
  return vector(project, origin, [lengthX, 0, 0], { colour: 'soft', width: 3 })
    + vector(project, origin, [0, lengthY, 0], { colour: 'soft', width: 3 })
    + vector(project, origin, [0, 0, lengthZ], { colour: 'soft', width: 3 })
    + note(project, [lengthX, 0, 0], 'x', -22, 22) + note(project, [0, lengthY, 0], 'y', 6, 28) + note(project, [0, 0, lengthZ], 'z', 22, 6);
}

/** Points of the circular arc between two 3-D directions, as a path, at radius r. */
function arc3d(project, u, w, r, cls = 'line') {
  const dotProduct = u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  const angle = Math.acos(dotProduct / (Math.hypot(...u) * Math.hypot(...w)));
  const un = u.map((c) => c / Math.hypot(...u));
  const wn = w.map((c) => c / Math.hypot(...w));
  let d = '';
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const a = Math.sin((1 - t) * angle) / Math.sin(angle);
    const b = Math.sin(t * angle) / Math.sin(angle);
    const [px, py] = project([0, 1, 2].map((k) => r * (a * un[k] + b * wn[k])));
    d += `${i === 0 ? 'M' : 'L'}${f(px)} ${f(py)} `;
  }
  return `<path class="${cls}" d="${d.trim()}"/>`;
}

/** A label just outside the middle of the arc between two 3-D directions. */
function arcLabel(project, u, w, r, symbol, dx = 0, dy = 0) {
  const un = u.map((c) => c / Math.hypot(...u));
  const wn = w.map((c) => c / Math.hypot(...w));
  const middle = un.map((c, i) => c + wn[i]);
  const length = Math.hypot(...middle);
  const [x, y] = project(middle.map((c) => (c / length) * r * 1.3));
  return text(x + dx, y + dy, symbol, { cls: 'big' });
}

// ---------------------------------------------------------------------------------------------------------------------

function scalarProduct() {
  const o = [80, 290];
  const bTip = polarPoint(o[0], o[1], 230, 38);
  const body = seg(bTip[0], bTip[1], bTip[0], o[1], 'guide')
    + rightMark(bTip[0], o[1], [-1, 0], [0, -1])
    + arrow(o[0], o[1], 440, o[1], { colour: 'strand', width: 5 })
    + arrow(o[0], o[1], bTip[0], bTip[1], { colour: 'ink', width: 5 })
    + seg(o[0], 318, bTip[0], 318, 'tangent') + seg(o[0], 306, o[0], 330, 'tangent') + seg(bTip[0], 306, bTip[0], 330, 'tangent')
    + text((o[0] + bTip[0]) / 2, 356, `|b| cos ${THETA}`, { cls: 'tangent-t' })
    + arc(o[0], o[1], 62, 0, 38)
    + text(o[0] + 92, o[1] - 22, THETA, { cls: 'big' })
    + text(452, 298, 'a', { cls: 'big alt', anchor: 'start' })
    + text(bTip[0] - 14, bTip[1] - 8, 'b', { cls: 'big', anchor: 'end' })
    + text(260, 44, `a ${DOT} b = |a| |b| cos ${THETA}`, { cls: 'alt' })
    + text(260, 78, 'length of a times the part of b along a', { cls: 'small', anchor: 'middle' });
  return frame('scalar-product', 'The scalar product from lengths and angle',
    'Two vectors a and b drawn from the same point with an angle theta between them. A dashed line drops from the tip of b at a right angle to a, and the stretch of a it reaches has length mod b times cosine theta, marked in red below. The scalar product is the length of a times that stretch.', body);
}

function angleBetweenTwoVectors() {
  const o = [210, 300];
  const aTip = polarPoint(o[0], o[1], 250, 15);
  const bTip = polarPoint(o[0], o[1], 215, 125);
  const body = arrow(o[0], o[1], aTip[0], aTip[1], { colour: 'strand', width: 5 })
    + arrow(o[0], o[1], bTip[0], bTip[1], { colour: 'ink', width: 5 })
    + arc(o[0], o[1], 76, 15, 125)
    + text(o[0] + 40, o[1] - 110, THETA, { cls: 'big' })
    + text(aTip[0] + 8, aTip[1] + 12, 'a', { cls: 'big alt', anchor: 'start' })
    + text(bTip[0] - 10, bTip[1] - 4, 'b', { cls: 'big', anchor: 'end' })
    + text(260, 40, `cos ${THETA} = (a ${DOT} b) / (|a| |b|)`, { cls: 'alt' })
    + text(260, 346, `${THETA} is between 0${DEG} and 180${DEG}`, {});
  return frame('angle-between-two-vectors', 'The angle between two vectors',
    'Two vectors a and b drawn from the same point. A curved arc between them is labelled theta. This angle, between 0 and 180 degrees, is the angle between the vectors. Here it is obtuse.', body);
}

function perpendicularVectors() {
  const o = [140, 300];
  const body = arrow(o[0], o[1], 420, o[1], { colour: 'strand', width: 5 })
    + arrow(o[0], o[1], o[0], 90, { colour: 'ink', width: 5 })
    + rightMark(o[0], o[1], [1, 0], [0, -1], 28)
    + text(430, 296, 'a', { cls: 'big alt', anchor: 'start' })
    + text(o[0] - 22, 96, 'b', { cls: 'big', anchor: 'end' })
    + text(210, 262, `90${DEG}`, {})
    + text(360, 160, `a ${DOT} b = 0`, { cls: 'big alt' });
  return frame('perpendicular-vectors', 'Perpendicular vectors',
    'Two vectors a and b drawn from the same point at right angles, with the right angle marked by a small square. For vectors at a right angle the scalar product a dot b is 0.', body);
}

function vectorEquationOfALine() {
  const project = projector(120, 300, 70);
  const a = [0.5, 1.0, 1.2];
  const d = [0.5, 1.6, 0.7];
  const at = (t) => a.map((c, i) => c + t * d[i]);
  const rPoint = at(1);
  const [ax, ay] = project(a);
  const [rx, ry] = project(rPoint);
  const body = axes(project, [1.6, 5.2, 3.6])
    + edge(project, at(-0.4), at(2.8), 'curve')
    + vector(project, [0, 0, 0], a, { colour: 'ink', width: 4, dash: '8 6' })
    + vector(project, a, rPoint, { colour: 'red', width: 6 })
    + dot(ax, ay) + dot(rx, ry)
    + text(ax - 12, ay - 14, 'A', { anchor: 'end' })
    + text(rx + 14, ry + 34, `R (${LAMBDA} = 1)`, { anchor: 'start' })
    + text((ax + rx) / 2 + 12, (ay + ry) / 2 + 36, 'd', { cls: 'big tangent-t', anchor: 'start' })
    + text(ax / 2 + 70, (ay + 300) / 2 + 14, 'a', { cls: 'big', anchor: 'start' })
    + text(496, 42, `r = a + ${LAMBDA}d`, { cls: 'big alt', anchor: 'end' });
  return frame('vector-equation-of-a-line', 'A line in three dimensions from a point and a direction',
    'A line in three dimensions drawn in perspective with the x, y and z axes. A dashed arrow a goes from the origin to a point A on the line. A thick red arrow d, along the line, goes from A to a second point R. Every point of the line is reached by going to A and then some number lambda of steps of d.', body, { height: 376 });
}

/** Two skew lines: the x-axis, and a line parallel to the y-axis at height `gap`. */
function skewPair(id, title, description, { gap, showPerpendicular }) {
  const project = showPerpendicular ? projector(150, 270, 48) : projector(150, 250, 64);
  const [ox, oy] = project([0, 0, 0]);
  const [tx, ty] = project([0, 0, gap]);
  let body = edge(project, [-1.2, 0, 0], [3.4, 0, 0], 'curve')
    + edge(project, [0, -0.8, gap], [0, 5.4, gap], 'curve-b')
    + note(project, [3.4, 0, 0], 'l_1', 10, 24, { cls: 'alt', anchor: 'start' })
    + note(project, [0, 5.4, gap], 'l_2', -4, -14, { anchor: 'end' });
  if (showPerpendicular) {
    body += seg(ox, oy, tx, ty, 'tangent')
      + rightMark(ox, oy, [0, -1], unit(project([1, 0, 0]).map((c, i) => c - [ox, oy][i])), 16)
      + rightMark(tx, ty, [0, 1], [1, 0], 16)
      + text(tx + 30, (oy + ty) / 2 - 6, 'common', { cls: 'tangent-t', anchor: 'start' })
      + text(tx + 30, (oy + ty) / 2 + 24, 'perpendicular', { cls: 'tangent-t', anchor: 'start' });
  } else {
    body += seg(ox, oy, tx, ty, 'guide')
      + text(tx - 16, (oy + ty) / 2 + 8, 'a gap', { anchor: 'end' })
      + text(260, 40, 'not parallel, and they never meet', {});
  }
  return frame(id, title, description, body);
}

function normalToAPlane() {
  const corners = [[70, 262], [380, 262], [470, 192], [160, 192]];
  const foot = [270, 228];
  const body = poly(corners, { cls: 'guide', fill: TINT })
    + seg(foot[0], foot[1], foot[0] + 120, foot[1] - 26, 'line')
    + seg(foot[0], foot[1], foot[0] - 110, foot[1] + 24, 'line')
    + arrow(foot[0], foot[1], foot[0], 70, { colour: 'strand', width: 6 })
    + rightMark(foot[0], foot[1], [1, 0], [0, -1], 22)
    + dot(foot[0], foot[1], 6)
    + text(foot[0] + 20, 90, 'n', { cls: 'big alt', anchor: 'start' })
    + text(80, 296, 'plane', { cls: '', anchor: 'start' })
    + text(foot[0] - 26, 130, `90${DEG} to every line`, { anchor: 'end' })
    + text(foot[0] - 26, 160, 'in the plane', { anchor: 'end' });
  return frame('normal-to-a-plane', 'A normal to a plane',
    'A flat tilted plane drawn as a shaded four-sided shape. An arrow n starts at a point of the plane and points straight up, at a right angle to the plane. Two lines drawn on the plane through that point are both at a right angle to the arrow.', body);
}

function angleBetweenALineAndAPlane() {
  const p = [250, 262];
  const theta = 40;
  const tip = polarPoint(p[0], p[1], 190, theta);
  const tail = polarPoint(p[0], p[1], -80, theta);
  const body = seg(40, p[1], 480, p[1], 'line')
    + text(470, p[1] + 34, 'plane', { anchor: 'end' })
    + seg(p[0], p[1], p[0], 80, 'guide')
    + rightMark(p[0], p[1], [-1, 0], [0, -1], 20)
    + arrow(tail[0], tail[1], tip[0], tip[1], { colour: 'strand', width: 5 })
    + dot(p[0], p[1], 7)
    + arc(p[0], p[1], 64, 0, theta)
    + text(p[0] + 98, p[1] - 22, THETA, { cls: 'big' })
    + arc(p[0], p[1], 104, theta, 90, 'curve-c')
    + text(p[0] + 76, p[1] - 138, `90${DEG} - ${THETA}`, { cls: 'tangent-t', anchor: 'start' })
    + text(tip[0] + 6, tip[1] + 24, 'd', { cls: 'big alt', anchor: 'start' })
    + text(p[0] - 14, 76, 'n', { cls: 'big', anchor: 'end' });
  return frame('angle-between-a-line-and-a-plane', 'The angle between a line and a plane',
    'A side view with the plane seen edge-on as a horizontal line. A line with direction d crosses it at a point, and the small arc marked theta is the angle between the line and the plane. A dashed normal n stands up from the plane at a right angle. The angle between the line and the normal is 90 degrees minus theta, which is why the formula uses a sine.', body);
}

function angleBetweenTwoPlanes() {
  const q = [270, 262];
  const theta = 50;
  const far = polarPoint(q[0], q[1], 190, theta);
  const near = polarPoint(q[0], q[1], -60, theta);
  // The two normals are copied to one point on the left, where the angle between them can be seen.
  const c = [130, 190];
  const n1 = polarPoint(c[0], c[1], 100, 90);
  const n2 = polarPoint(c[0], c[1], 100, 90 + theta);
  const body = seg(300, q[1], 490, q[1], 'line') + seg(190, q[1], 300, q[1], 'line')
    + seg(near[0], near[1], far[0], far[1], 'line')
    + arc(q[0], q[1], 70, 0, theta)
    + text(q[0] + 104, q[1] - 22, THETA, { cls: 'big' })
    + text(480, q[1] + 34, 'plane 1', { anchor: 'end' })
    + text(far[0] + 8, far[1] + 26, 'plane 2', { anchor: 'start' })
    + arrow(c[0], c[1], n1[0], n1[1], { colour: 'strand', width: 5 })
    + arrow(c[0], c[1], n2[0], n2[1], { colour: 'ink', width: 5 })
    + arc(c[0], c[1], 54, 90, 90 + theta)
    + text(c[0] - 6, c[1] - 62, THETA, { cls: 'big', anchor: 'end' })
    + text(n1[0] + 12, n1[1] + 6, 'n_1', { cls: 'alt', anchor: 'start' })
    + text(n2[0] - 8, n2[1] - 6, 'n_2', { anchor: 'end' })
    + text(30, 346, 'the normals make the same angle', { anchor: 'start' });
  return frame('angle-between-two-planes', 'The angle between two planes',
    'Two planes seen edge-on as two lines that cross, with the angle between them marked theta. On the left, a normal to each plane is drawn from one point, and the angle between those two normals is also theta. The angle between two planes equals the angle between their normals.', body);
}

function vectorProduct() {
  const project = projector(180, 236, 54);
  const a = [2.6, 0.6, 0];
  const b = [0, 2.4, 0];
  const c = [2.6, 3.0, 0];
  const up = [0, 0, 2.6];
  const corner = project([0, 0, 0]);
  const body = poly([[0, 0, 0], a, c, b].map((pt) => project(pt)), { cls: 'guide', fill: TINT })
    + vector(project, [0, 0, 0], up, { colour: 'red', width: 6 })
    + vector(project, [0, 0, 0], a, { colour: 'strand', width: 5 })
    + vector(project, [0, 0, 0], b, { colour: 'ink', width: 5 })
    + rightMark(corner[0], corner[1], [0, -1], [1, 0], 18)
    + note(project, up, `a ${TIMES} b`, 18, 8, { cls: 'big tangent-t', anchor: 'start' })
    + note(project, a, 'a', -16, 30, { cls: 'big alt', anchor: 'end' })
    + note(project, b, 'b', 14, 12, { cls: 'big', anchor: 'start' })
    + text(496, 40, `a ${TIMES} b is at a right angle`, { cls: '', anchor: 'end' })
    + text(496, 74, 'to both a and b', { cls: '', anchor: 'end' });
  return frame('vector-product', 'The vector product',
    'Two vectors a and b drawn from one point in a flat shaded surface, in perspective. A third arrow, in red and labelled a cross b, stands straight up from that point at a right angle to both of them. The vector product is perpendicular to both vectors.', body);
}

function rightHandRule() {
  const project = projector(130, 262, 52);
  const radius = 2.0;
  let curl = '';
  for (let i = 0; i <= 20; i += 1) {
    const t = (i / 20) * (Math.PI / 2);
    const [px, py] = project([radius * Math.cos(t), radius * Math.sin(t), 0]);
    curl += `${i === 0 ? 'M' : 'L'}${f(px)} ${f(py)} `;
  }
  const [endX, endY] = project([0, radius, 0]);
  const [beforeX, beforeY] = project([radius * Math.sin(0.2), radius * Math.cos(0.2), 0]);
  const body = axes(project, [2.4, 4.4, 3.8])
    + `<path class="curve-c" d="${curl.trim()}"/>`
    + arrow(beforeX, beforeY, endX, endY, { colour: 'red', width: 4 })
    + vector(project, [0, 0, 0], [0, 0, 3.0], { colour: 'strand', width: 7 })
    + note(project, [0, 0, 3.0], 'thumb', -14, 8, { cls: 'alt', anchor: 'end' })
    + text(496, 40, 'fingers curl from x towards y', { cls: 'tangent-t', anchor: 'end' })
    + text(496, 76, 'thumb points along z', { cls: 'alt', anchor: 'end' });
  return frame('right-hand-rule', 'The right-hand rule',
    'Three axes drawn in perspective. A curved red arrow in the flat x-y plane turns from the x-axis towards the y-axis, showing how the fingers of the right hand curl. A thick arrow along the z-axis, labelled thumb, shows where the thumb points: the direction of i cross j.', body);
}

function areaByTheVectorProduct() {
  const o = [70, 290];
  const a = polarPoint(0, 0, 250, 0);
  const b = polarPoint(0, 0, 170, 60);
  const at = [o[0] + a[0], o[1] + a[1]];
  const bt = [o[0] + b[0], o[1] + b[1]];
  const sum = [at[0] + b[0], at[1] + b[1]];
  const body = poly([o, at, sum, bt], { cls: 'guide', fill: TINT })
    + poly([o, at, bt], { cls: 'line', fill: 'none' })
    + seg(bt[0], bt[1], bt[0], o[1], 'tangent') + rightMark(bt[0], o[1], [-1, 0], [0, -1], 16)
    + arrow(o[0], o[1], at[0], at[1], { colour: 'strand', width: 5 })
    + arrow(o[0], o[1], bt[0], bt[1], { colour: 'ink', width: 5 })
    + arc(o[0], o[1], 56, 0, 60)
    + text(o[0] + 82, o[1] - 24, THETA, { cls: 'big' })
    + text((o[0] + at[0]) / 2, o[1] + 40, 'a', { cls: 'big alt' })
    + text(o[0] + 12, (o[1] + bt[1]) / 2 - 26, 'b', { cls: 'big', anchor: 'end' })
    + text(bt[0] - 10, (o[1] + bt[1]) / 2 + 8, 'h', { cls: 'tangent-t', anchor: 'end' })
    + text(280, 38, `parallelogram area = |a ${TIMES} b|`, { cls: 'alt' })
    + text(280, 74, 'the triangle is half of that', {})
    + text(280, 110, `h = |b| sin ${THETA}`, { cls: 'tangent-t' });
  return frame('area-by-the-vector-product', 'Area by the vector product',
    'A shaded parallelogram with sides a and b drawn from one corner, and the angle theta between them. A dashed red line marks its height h, which is the length of b times sine theta. The parallelogram has area mod a cross b, and the triangle drawn inside it, with the same two sides, has half that area.', body);
}

function lineOfIntersectionOfTwoPlanes() {
  const body = poly([[40, 282], [380, 282], [480, 208], [140, 208]], { cls: 'guide', fill: TINT })
    + poly([[100, 245], [430, 245], [470, 92], [140, 92]], { cls: 'guide', fill: 'none' })
    + poly([[100, 245], [430, 245], [400, 330], [70, 330]], { cls: 'guide', fill: 'none' })
    + seg(100, 245, 430, 245, 'tangent')
    + arrow(210, 268, 210, 190, { colour: 'ink', width: 5 })
    + arrow(360, 160, 296, 192, { colour: 'strand', width: 5 })
    + text(226, 196, 'n_1', { anchor: 'start' })
    + text(372, 160, 'n_2', { cls: 'alt', anchor: 'start' })
    + text(24, 40, 'the red line is where', { cls: 'tangent-t', anchor: 'start' })
    + text(24, 74, 'the two planes meet', { cls: 'tangent-t', anchor: 'start' });
  return frame('line-of-intersection-of-two-planes', 'The line where two planes meet',
    'Two planes drawn in perspective, one flat and one upright, crossing along a thick red line. Each plane has an arrow standing at a right angle to it, its normal. The line is at a right angle to both normals, so its direction is their vector product.', body);
}

function footOfThePerpendicular() {
  const foot = [290, 268];
  const p = [290, 92];
  const farther = [440, 268];
  const body = seg(40, foot[1], 490, foot[1], 'line')
    + seg(p[0], p[1], farther[0], farther[1], 'guide')
    + seg(p[0], p[1], foot[0], foot[1], 'tangent')
    + rightMark(foot[0], foot[1], [-1, 0], [0, -1], 20)
    + dot(p[0], p[1]) + dot(foot[0], foot[1], 7)
    + text(p[0] + 18, p[1] + 4, 'P', { cls: 'big', anchor: 'start' })
    + text(foot[0] - 12, foot[1] + 38, 'F', { cls: 'big', anchor: 'end' })
    + text(foot[0] - 16, 176, 'shortest', { cls: 'tangent-t', anchor: 'end' })
    + text(foot[0] - 16, 206, 'distance', { cls: 'tangent-t', anchor: 'end' })
    + text(412, 190, 'longer', { anchor: 'start' })
    + text(70, 300, 'the line or plane', { cls: 'small', anchor: 'start' });
  return frame('foot-of-the-perpendicular', 'The foot of the perpendicular',
    'A point P above a line seen from the side. A red line drops from P to the line at a right angle, meeting it at the point F, the foot of the perpendicular. A dashed line from P to any other point of the line is longer.', body);
}

function distanceFromAPointToAPlane() {
  const u = unit([440, -70]);
  const n = [u[1], -u[0]];
  const onPlane = (x) => [x, 300 - 70 * ((x - 40) / 440)];
  const foot = onPlane(270);
  const p = [foot[0] + 160 * n[0], foot[1] + 160 * n[1]];
  const start = onPlane(40);
  const end = onPlane(480);
  const arrowStart = onPlane(400);
  const body = seg(start[0], start[1], end[0], end[1], 'line')
    + text(470, end[1] + 38, 'plane', { anchor: 'end' })
    + seg(p[0], p[1], foot[0], foot[1], 'tangent')
    + rightMark(foot[0], foot[1], u, n, 18)
    + dot(p[0], p[1]) + dot(foot[0], foot[1], 7)
    + arrow(arrowStart[0], arrowStart[1], arrowStart[0] + 100 * n[0], arrowStart[1] + 100 * n[1], { colour: 'strand', width: 5 })
    + text(arrowStart[0] + 100 * n[0] + 14, arrowStart[1] + 100 * n[1] + 4, 'n', { cls: 'big alt', anchor: 'start' })
    + text(p[0] - 14, p[1] - 6, 'P', { cls: 'big', anchor: 'end' })
    + text(foot[0] - 14, foot[1] + 38, 'F', { cls: 'big', anchor: 'end' })
    + text(foot[0] - 20, (p[1] + foot[1]) / 2 + 8, 'd', { cls: 'big tangent-t', anchor: 'end' })
    + text(30, 330, 'd is measured along the normal', { cls: 'small', anchor: 'start' });
  return frame('shortest-distance-from-a-point-to-a-plane', 'The shortest distance from a point to a plane',
    'A plane seen edge-on as a sloping line, with a point P above it. A red line d drops from P to the plane at a right angle, meeting it at F, so it runs along the normal n, which is also drawn as an arrow. The shortest distance from P to the plane is the length of that line.', body);
}

function reflectionOfAPointInAPlane() {
  const planeY = 200;
  const x = 270;
  const tick = (y) => seg(x - 10, y, x + 10, y, 'line');
  const body = seg(40, planeY, 490, planeY, 'line')
    + text(470, planeY - 14, 'plane', { anchor: 'end' })
    + seg(x, 70, x, 330, 'guide')
    + seg(x, 70, x, planeY, 'tangent') + seg(x, planeY, x, 330, 'curve-c')
    + tick(135) + tick(265)
    + rightMark(x, planeY, [1, 0], [0, -1], 18)
    + dot(x, 70) + dot(x, 330) + dot(x, planeY, 7)
    + text(x + 22, 78, 'P', { cls: 'big', anchor: 'start' })
    + text(x + 22, 340, "P'", { cls: 'big', anchor: 'start' })
    + text(x - 18, planeY - 12, 'F', { cls: 'big', anchor: 'end' })
    + text(x - 24, 140, 'same', { cls: 'small', anchor: 'end' })
    + text(x - 24, 270, 'same', { cls: 'small', anchor: 'end' });
  return frame('reflection-of-a-point-in-a-plane', 'The reflection of a point in a plane',
    'A plane seen edge-on as a horizontal line. A point P above it, and its reflection P prime the same distance below it, are joined by a vertical line that meets the plane at a right angle at F. Small tick marks show that P and its reflection are the same distance from F.', body);
}

/** A slanted box (parallelepiped) on three edge vectors from one corner. */
function boxCorners() {
  const o = [100, 312];
  const a = [200, 0];
  const b = [80, -58];
  const c = [32, -150];
  const add = (...v) => v.reduce(([x, y], [dx, dy]) => [x + dx, y + dy], o);
  return {
    o, a, b, c,
    A: add(a), B: add(b), C: add(c), AB: add(a, b), AC: add(a, c), BC: add(b, c), ABC: add(a, b, c),
  };
}

function parallelepiped() {
  const k = boxCorners();
  const line = (p, q, cls = 'line') => seg(p[0], p[1], q[0], q[1], cls);
  const body = poly([k.C, k.AC, k.ABC, k.BC], { cls: 'line', fill: TINT })
    + poly([k.A, k.AB, k.ABC, k.AC], { cls: 'line', fill: TINT })
    + poly([k.o, k.A, k.AC, k.C], { cls: 'line', fill: 'none' })
    + line(k.o, k.B, 'guide') + line(k.B, k.AB, 'guide') + line(k.B, k.BC, 'guide')
    + arrow(k.o[0], k.o[1], k.A[0], k.A[1], { colour: 'strand', width: 5 })
    + arrow(k.o[0], k.o[1], k.B[0], k.B[1], { colour: 'ink', width: 5 })
    + arrow(k.o[0], k.o[1], k.C[0], k.C[1], { colour: 'red', width: 5 })
    + text((k.o[0] + k.A[0]) / 2, k.o[1] + 36, 'a', { cls: 'big alt' })
    + text(k.B[0] + 8, k.B[1] + 26, 'b', { cls: 'big', anchor: 'start' })
    + text(k.o[0] - 8, (k.o[1] + k.C[1]) / 2, 'c', { cls: 'big tangent-t', anchor: 'end' })
    + text(300, 44, `volume = |a ${DOT} (b ${TIMES} c)|`, { cls: 'alt', anchor: 'middle' });
  return frame('parallelepiped', 'A parallelepiped',
    'A slanted box with six faces that are all parallelograms. Three edges from one corner are drawn as arrows and labelled a, b and c. Edges hidden behind the box are dashed. Its volume is the size of a dot (b cross c).', body);
}

function tetrahedron() {
  const k = boxCorners();
  const line = (p, q, cls = 'line') => seg(p[0], p[1], q[0], q[1], cls);
  const body = poly([k.A, k.B, k.C], { cls: 'line', fill: TINT })
    + poly([k.o, k.A, k.C], { cls: 'line', fill: 'none' })
    + line(k.o, k.B, 'guide')
    + arrow(k.o[0], k.o[1], k.A[0], k.A[1], { colour: 'strand', width: 5 })
    + arrow(k.o[0], k.o[1], k.B[0], k.B[1], { colour: 'ink', width: 5 })
    + arrow(k.o[0], k.o[1], k.C[0], k.C[1], { colour: 'red', width: 5 })
    + text((k.o[0] + k.A[0]) / 2, k.o[1] + 36, 'a', { cls: 'big alt' })
    + text(k.B[0] + 10, k.B[1] + 26, 'b', { cls: 'big', anchor: 'start' })
    + text(k.o[0] - 8, (k.o[1] + k.C[1]) / 2, 'c', { cls: 'big tangent-t', anchor: 'end' })
    + text(320, 52, `volume = 1/6 |a ${DOT} (b ${TIMES} c)|`, { cls: 'alt', anchor: 'middle' });
  return frame('tetrahedron', 'A tetrahedron',
    'A solid with four triangular faces and four corners, drawn from three edges a, b and c that meet at one corner. The edge hidden behind the solid is dashed. Its volume is one sixth of the volume of the parallelepiped on the same three edges.', body);
}

function directionCosines() {
  const project = projector(160, 292, 62);
  const direction = [1.6, 2.8, 2.2];
  const tip = project(direction);
  const body = axes(project, [1.9, 4.4, 3.6])
    + vector(project, [0, 0, 0], direction, { colour: 'red', width: 6 })
    + arc3d(project, [1, 0, 0], direction, 1.0)
    + arc3d(project, [0, 1, 0], direction, 1.3)
    + arc3d(project, [0, 0, 1], direction, 1.6)
    + arcLabel(project, [1, 0, 0], direction, 1.0, ALPHA, -22, 8)
    + arcLabel(project, [0, 1, 0], direction, 1.3, BETA, 8, 28)
    + arcLabel(project, [0, 0, 1], direction, 1.6, GAMMA, -22, 0)
    + text(tip[0] + 14, tip[1] - 4, '(l, m, n)', { cls: 'tangent-t', anchor: 'start' })
    + text(496, 40, `l = cos ${ALPHA}, m = cos ${BETA}, n = cos ${GAMMA}`, { cls: 'alt', anchor: 'end' });
  return frame('direction-cosines', 'Direction cosines',
    'A red arrow from the origin in three dimensions, with the x, y and z axes. Three small arcs mark the angles alpha, beta and gamma that the arrow makes with the x-axis, the y-axis and the z-axis. The cosines of these three angles are the direction cosines l, m and n.', body);
}

export const FIGS = {
  'scalar-product': scalarProduct(),
  'angle-between-two-vectors': angleBetweenTwoVectors(),
  'perpendicular-vectors': perpendicularVectors(),
  'vector-equation-of-a-line': vectorEquationOfALine(),
  'skew-lines': skewPair('skew-lines', 'Skew lines',
    'Two lines in three dimensions drawn in perspective. One runs along the x-axis and the other runs parallel to the y-axis, higher up. They are not parallel, and a dashed vertical line shows a gap between them, so they never meet.',
    { gap: 1, showPerpendicular: false }),
  'common-perpendicular': skewPair('common-perpendicular', 'The common perpendicular of two skew lines',
    'Two skew lines drawn in perspective, one solid and one dashed. A thick red line joins them and meets each at a right angle, marked by small squares. It is the common perpendicular, and its length is the shortest distance between the lines.',
    { gap: 3, showPerpendicular: true }),
  'normal-to-a-plane': normalToAPlane(),
  'angle-between-a-line-and-a-plane': angleBetweenALineAndAPlane(),
  'angle-between-two-planes': angleBetweenTwoPlanes(),
  'vector-product': vectorProduct(),
  'right-hand-rule': rightHandRule(),
  'area-by-the-vector-product': areaByTheVectorProduct(),
  'line-of-intersection-of-two-planes': lineOfIntersectionOfTwoPlanes(),
  'foot-of-the-perpendicular': footOfThePerpendicular(),
  'shortest-distance-from-a-point-to-a-plane': distanceFromAPointToAPlane(),
  'reflection-of-a-point-in-a-plane': reflectionOfAPointInAPlane(),
  'parallelepiped': parallelepiped(),
  'tetrahedron': tetrahedron(),
  'direction-cosines': directionCosines(),
};
