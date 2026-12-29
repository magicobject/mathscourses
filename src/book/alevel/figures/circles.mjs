// Figures for the Circles topic page (src/pages/courses/a-level/circles.html).
// Every circle is drawn from its centre and radius, and every line from its equation or its points.
// Both axes use the SAME scale (see eq() below), so a circle looks round and a right angle looks like one.
// Axes have no scale numbers: the points that matter are labelled on the picture itself.
import { clearPlane as plane } from '../figure-lib.mjs';

const W = 640;
const H = 640;
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 52;
const DEG = '°';

/**
 * A plane with no grid and no scale numbers and the SAME scale on both axes.
 * x runs from xmin to xmax, and y is centred on ymid. `top` leaves a band above the graph for the equation.
 */
function eq({ xmin, xmax, ymid, top = 130, height = H, width = W, ...rest }) {
  const w = width - LEFT - RIGHT;
  const h = height - top - BOTTOM;
  const yr = ((xmax - xmin) * h) / w;
  return plane({ grid: false, ticks: false, tickLabels: false, width, height, top, xmin, xmax, ymin: ymid - yr / 2, ymax: ymid + yr / 2, ...rest });
}

/** The equation on the first line and a note on the second, above the graph (the y-axis label sits below both). */
function band(p, left, right = '') {
  p.note(LEFT, 34, left, { cls: 'alt' });
  if (right) p.note(LEFT, 76, right);
}

/**
 * Labels get a halo in the page colour, so a label that crosses an axis or a guide line stays readable.
 * A label with a superscript gets none: the halo of the small raised digit would cut into the letter before it.
 */
const HALO = 'paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round';
const finish = (p, meta) => p.svg(meta).replace(/<text class="svg-t([^>]*)>([\s\S]*?)<\/text>/g, (whole, attrs, body) => (body.includes('<tspan') ? whole : `<text style="${HALO}" class="svg-t${attrs}>${body}</text>`));

/** The circle with centre (a, b) and radius r. */
function circle(p, a, b, r, cls = 'curve') {
  return p.parametric((t) => a + r * Math.cos(t), (t) => b + r * Math.sin(t), 0, 2 * Math.PI, { cls });
}

/** A small square marking a right angle at (x, y), between the directions d1 and d2 (in graph coordinates). */
function rightAngle(p, x, y, d1, d2, size = 20) {
  const unit = ([dx, dy]) => {
    const px = dx * (p.X(1) - p.X(0));
    const py = -dy * (p.X(1) - p.X(0));
    const n = Math.hypot(px, py);
    return [px / n, py / n];
  };
  const [a, b] = [unit(d1), unit(d2)];
  const o = [p.X(x), p.Y(y)];
  const pts = [[o[0] + a[0] * size, o[1] + a[1] * size], [o[0] + (a[0] + b[0]) * size, o[1] + (a[1] + b[1]) * size], [o[0] + b[0] * size, o[1] + b[1] * size]];
  p.raw(`<polyline points="${pts.map(([u, v]) => `${u.toFixed(1)},${v.toFixed(1)}`).join(' ')}" fill="none" style="stroke:var(--ink);stroke-width:3"/>`);
}

/** A short tick across the segment at (x, y), whose direction is d: equal ticks mark equal lengths. */
function tick(p, x, y, [dx, dy]) {
  const n = Math.hypot(dx, dy);
  const nx = (-dy / n) * 10;
  const ny = (dx / n) * 10;
  p.raw(`<line x1="${(p.X(x) - nx).toFixed(1)}" y1="${(p.Y(y) + ny).toFixed(1)}" x2="${(p.X(x) + nx).toFixed(1)}" y2="${(p.Y(y) - ny).toFixed(1)}" style="stroke:var(--ink);stroke-width:3"/>`);
}

/**
 * An arc marking the angle at (x, y) between the lines to (x1, y1) and (x2, y2), which is less than a half turn.
 * `rings` is 1 for one arc or 2 for a double arc, so two different angles are told apart without colour.
 * The letter is written on the line that halves the angle, `reach` pixels from the corner.
 */
function angleArc(p, [x, y], [x1, y1], [x2, y2], { letter, rings = 1, radius = 34, reach = radius + 26 }) {
  const [ox, oy] = [p.X(x), p.Y(y)];
  const a = Math.atan2(p.Y(y1) - oy, p.X(x1) - ox);
  let turn = Math.atan2(p.Y(y2) - oy, p.X(x2) - ox) - a;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  const at = (angle, r) => `${(ox + r * Math.cos(angle)).toFixed(1)} ${(oy + r * Math.sin(angle)).toFixed(1)}`;
  for (let k = 0; k < rings; k += 1) {
    const r = radius + k * 8;
    p.raw(`<path d="M${at(a, r)} A${r} ${r} 0 0 ${turn > 0 ? 1 : 0} ${at(a + turn, r)}" fill="none" style="stroke:var(--ink);stroke-width:3"/>`);
  }
  const mid = a + turn / 2;
  p.raw(`<text class="svg-t" x="${(ox + reach * Math.cos(mid)).toFixed(1)}" y="${(oy + reach * Math.sin(mid) + 8).toFixed(1)}" text-anchor="middle">${letter}</text>`);
}

/** Two circles for the list of cases: centres (marked), the line of centres labelled d, and one radius in each. */
function pair({ xmin, xmax, ymid, height, big, small, angles }) {
  const p = eq({ xmin, xmax, ymid, top: 100, height, axes: false });
  circle(p, big.x, big.y, big.r);
  circle(p, small.x, small.y, small.r, 'curve-b');
  p.line(big.x, big.y, small.x, small.y, { cls: 'guide' });
  for (const [c, angle] of [[big, angles[0]], [small, angles[1]]]) {
    const t = (angle * Math.PI) / 180;
    p.line(c.x, c.y, c.x + c.r * Math.cos(t), c.y + c.r * Math.sin(t), { cls: 'line', clip: false });
  }
  return p;
}

export const FIGURES = {
  // ---- 1. the equation of a circle ----
  'circles-standard': () => {
    const p = eq({ xmin: -5, xmax: 9, ymid: 1 });
    band(p, '(x - 2)^2 + (y - 1)^2 = r^2', 'centre (2, 1)');
    circle(p, 2, 1, 5);
    p.line(2, 1, 5, 5, { cls: 'curve-b', clip: false });
    p.line(2, 1, 2, 5, { cls: 'guide' });
    p.line(2, 5, 5, 5, { cls: 'guide' });
    rightAngle(p, 2, 5, [0, -1], [1, 0]);
    p.text(0.9, 3, 'y - 1', { cls: 'alt', anchor: 'middle', dy: 8 });
    p.text(3.1, 5, 'x - 2', { cls: 'alt', dy: 34 });
    p.text(3.9, 2.8, 'r', { cls: 'alt', anchor: 'start', dx: 6 });
    p.point(2, 1, { label: 'C (2, 1)', dx: 16, dy: 10 });
    p.point(5, 5, { label: 'P (x, y)', dx: 14, dy: -10 });
    return finish(p, {
      id: 'circles-standard',
      title: 'A circle with centre C (2, 1) and a point P (x, y) on it',
      desc: 'A circle with centre C at (2, 1). A dashed radius r runs from C to a point P with coordinates x and y on the circle. Dashed guides make a right-angled triangle: the horizontal side has length x minus 2 and the vertical side has length y minus 1. Pythagoras on this triangle gives the equation of the circle.',
    });
  },

  'circles-signs': () => {
    const p = eq({ xmin: -9, xmax: 5, ymid: 2 });
    band(p, '(x + 3)^2 + (y - 2)^2 = 16', 'centre (-3, 2), radius 4');
    circle(p, -3, 2, 4);
    p.line(-3, 2, 1, 2, { cls: 'curve-b', clip: false });
    p.text(-1, 2, 'r = 4', { cls: 'alt', dy: 36 });
    p.point(-3, 2, { label: 'C (-3, 2)', dx: -14, dy: -14, anchor: 'end' });
    return finish(p, {
      id: 'circles-signs',
      title: 'The circle (x + 3)^2 + (y - 2)^2 = 16',
      desc: 'A circle with centre C at (-3, 2). A dashed radius runs from the centre to the right, labelled r equals 4. The circle lies to the left of the y-axis, because its centre has a negative x-coordinate.',
    });
  },

  // on, inside or outside: the worked example's three points and their distances squared from the centre
  'circles-points': () => {
    const p = eq({ xmin: -6, xmax: 9, ymid: -1.5 });
    band(p, '(x - 1)^2 + (y + 2)^2 = 25', 'after each point: distance squared');
    circle(p, 1, -2, 5);
    for (const [x, y] of [[4, 2], [2, -1], [5, 3]]) p.line(1, -2, x, y, { cls: 'guide' });
    p.point(1, -2, { label: 'centre (1, -2)', dx: 12, dy: 34 });
    p.point(4, 2, { label: '(4, 2): 25', dx: -18, dy: 10, anchor: 'end' });
    p.point(2, -1, { label: '(2, -1): 2', dx: 16, dy: 24 });
    p.point(5, 3, { label: '(5, 3): 41', dx: 8, dy: -18, anchor: 'middle' });
    return finish(p, {
      id: 'circles-points',
      title: 'Three points and their distances squared from the centre of the circle (x - 1)^2 + (y + 2)^2 = 25',
      desc: 'A circle with its centre at (1, -2) and radius 5. Dashed lines run from the centre to three points. Each point is labelled with its distance from the centre, squared. The point (4, 2) is on the circle and has 25. The point (2, -1) is inside and has 2. The point (5, 3) is outside and has 41.',
    });
  },

  // ---- 2. the general form ----
  'circles-general': () => {
    const p = eq({ xmin: -5, xmax: 11, ymid: -2 });
    band(p, 'x^2 + y^2 - 6x + 4y - 12 = 0');
    circle(p, 3, -2, 5);
    p.line(3, -2, 8, -2, { cls: 'curve-b', clip: false });
    p.text(5.5, -2, 'r = 5', { cls: 'alt', dy: 36 });
    p.point(3, -2, { label: 'C (3, -2)', dx: 14, dy: -16 });
    return finish(p, {
      id: 'circles-general',
      title: 'The circle x^2 + y^2 - 6x + 4y - 12 = 0',
      desc: 'A circle with centre C at (3, -2) and radius 5, found by completing the square. A dashed radius runs from the centre to the right and is labelled r equals 5.',
    });
  },

  // ---- 3. the three circle properties ----
  'circles-semicircle': () => {
    const p = eq({ xmin: -6, xmax: 8, ymid: 2 });
    band(p, 'AB is a diameter', `angle APB = 90${DEG}`);
    circle(p, 1, 2, 5);
    p.line(-4, 2, 6, 2, { cls: 'curve-b', clip: false });
    p.line(-4, 2, 4, 6, { cls: 'line', clip: false });
    p.line(4, 6, 6, 2, { cls: 'line', clip: false });
    rightAngle(p, 4, 6, [-8, -4], [2, -4]);
    p.point(-4, 2, { label: 'A', dx: -14, dy: 8, anchor: 'end' });
    p.point(6, 2, { label: 'B', dx: 14, dy: 8 });
    p.point(4, 6, { label: 'P', dx: 12, dy: -12 });
    p.point(1, 2, { label: 'C', dx: -6, dy: 34, anchor: 'end' });
    return finish(p, {
      id: 'circles-semicircle',
      title: 'The angle in a semicircle',
      desc: 'A circle with a dashed diameter AB through its centre C. A point P is on the circle above the diameter. Solid lines join P to A and P to B. They meet at P at a right angle, marked with a small square.',
    });
  },

  // the proof of the angle in a semicircle: the radius CP makes two isosceles triangles
  'circles-semicircle-proof': () => {
    const p = eq({ xmin: -6.5, xmax: 6.5, ymid: 0, top: 30, axes: false });
    const point = [5 * Math.cos((65 * Math.PI) / 180), 5 * Math.sin((65 * Math.PI) / 180)];
    const [a, b, c] = [[-5, 0], [5, 0], [0, 0]];
    circle(p, 0, 0, 5);
    p.line(...a, ...b, { cls: 'line', clip: false });
    p.line(...a, ...point, { cls: 'line', clip: false });
    p.line(...b, ...point, { cls: 'line', clip: false });
    p.line(...c, ...point, { cls: 'curve-b', clip: false });
    tick(p, -2.5, 0, [1, 0]);
    tick(p, 2.5, 0, [1, 0]);
    tick(p, point[0] / 2, point[1] / 2, point);
    angleArc(p, a, c, point, { letter: 'u', radius: 46 });
    angleArc(p, point, a, c, { letter: 'u', radius: 62, reach: 86 });
    angleArc(p, point, c, b, { letter: 'v', rings: 2, radius: 28, reach: 60 });
    angleArc(p, b, c, point, { letter: 'v', rings: 2, radius: 30, reach: 62 });
    p.point(...a, { label: 'A', dx: -14, dy: 8, anchor: 'end' });
    p.point(...b, { label: 'B', dx: 14, dy: 8 });
    p.point(...point, { label: 'P', dx: 12, dy: -12 });
    p.point(...c, { label: 'C', dx: 0, dy: 36, anchor: 'middle' });
    return finish(p, {
      id: 'circles-semicircle-proof',
      title: 'The radius CP splits triangle APB into two triangles that each have two equal sides',
      desc: 'A circle with a diameter AB through its centre C, and a point P on the circle. Lines join P to A, C and B. Matching tick marks show that CA, CB and CP are equal. The angle at A and the angle APC at P are both marked u with a single arc. The angle at B and the angle CPB at P are both marked v with a double arc.',
    });
  },

  'circles-chord': () => {
    const p = eq({ xmin: -5, xmax: 9, ymid: 1 });
    band(p, 'CM meets the chord AB at 90' + DEG, 'AM = MB');
    circle(p, 2, 1, 5);
    p.line(5, 5, 6, -2, { cls: 'line', clip: false });
    p.line(2, 1, 5.5, 1.5, { cls: 'curve-b', clip: false });
    rightAngle(p, 5.5, 1.5, [-3.5, -0.5], [-0.5, 3.5]);
    tick(p, 5.25, 3.25, [1, -7]);
    tick(p, 5.75, -0.25, [1, -7]);
    p.point(5, 5, { label: 'A', dx: 12, dy: -10 });
    p.point(6, -2, { label: 'B', dx: 12, dy: 20 });
    p.point(5.5, 1.5, { label: 'M', dx: 16, dy: -10 });
    p.point(2, 1, { label: 'C', dx: -14, dy: 34, anchor: 'end' });
    return finish(p, {
      id: 'circles-chord',
      title: 'A line from the centre to the midpoint of a chord',
      desc: 'A circle with centre C and a chord AB. A dashed line from C meets the chord at its midpoint M at a right angle, marked with a small square. Matching tick marks on AM and MB show that they are equal in length.',
    });
  },

  // the triangle of the worked example: radius 13, distance 5 from the centre, half the chord h
  'circles-chord-length': () => {
    const p = eq({ xmin: -15, xmax: 15, ymid: 0, top: 30, axes: false });
    circle(p, 0, 0, 13);
    p.line(-12, -5, 12, -5, { cls: 'line', clip: false });
    p.line(0, 0, 0, -5, { cls: 'curve-b', clip: false });
    p.line(0, 0, -12, -5, { cls: 'curve-b', clip: false });
    rightAngle(p, 0, -5, [-1, 0], [0, 1]);
    p.text(-6, -2.5, '13', { cls: 'alt', dy: -12 });
    p.text(0, -2.5, '5', { cls: 'alt', anchor: 'start', dx: 14, dy: 8 });
    p.text(-6, -5, 'h', { cls: 'alt', dy: 34 });
    p.point(-12, -5, { label: 'A', dx: -14, dy: 8, anchor: 'end' });
    p.point(12, -5, { label: 'B', dx: 14, dy: 8 });
    p.point(0, -5, { label: 'M', dx: 0, dy: 40, anchor: 'middle' });
    p.point(0, 0, { label: 'C', dx: 0, dy: -16, anchor: 'middle' });
    return finish(p, {
      id: 'circles-chord-length',
      title: 'The radius to one end of a chord makes a right-angled triangle with the perpendicular from the centre',
      desc: 'A circle with centre C and a chord AB. The line CM meets the chord at a right angle at M and is labelled 5. The radius CA is labelled 13. The part AM of the chord is labelled h. Triangle CMA has a right angle at M.',
    });
  },

  'circles-tangent-radius': () => {
    const p = eq({ xmin: -6, xmax: 10, ymid: 3 });
    band(p, `the tangent meets the radius at 90${DEG}`);
    circle(p, 1, 2, 5);
    p.line(4, 6, 1, 2, { cls: 'curve-b', clip: false });
    p.line(4 - 4.4, 6 + 3.3, 4 + 4.4, 6 - 3.3, { cls: 'tangent', clip: true });
    rightAngle(p, 4, 6, [-3, -4], [4, -3]);
    p.point(4, 6, { label: 'P', dx: 14, dy: -12 });
    p.point(1, 2, { label: 'C', dx: -14, dy: 34, anchor: 'end' });
    p.text(7.2, 3.6, 'tangent', { cls: 'alt', anchor: 'start', dx: 6 });
    return finish(p, {
      id: 'circles-tangent-radius',
      title: 'A tangent and the radius to the point of contact',
      desc: 'A circle with centre C. A straight line touches the circle at one point P and is the tangent. A dashed radius runs from C to P. The tangent and the radius meet at P at a right angle, marked with a small square.',
    });
  },

  // ---- 3. why the line at a right angle to the radius meets the circle only at P: any other point Q is outside ----
  'circles-tangent-outside': () => {
    const centre = [1, 2];
    const contact = [4, 6];
    const other = [8, 3]; // on the tangent, 5 along from P, so CQ is the longest side of triangle CPQ
    const radius = Math.hypot(contact[0] - centre[0], contact[1] - centre[1]);
    const reach = radius / Math.hypot(other[0] - centre[0], other[1] - centre[1]);
    const crossing = [centre[0] + reach * (other[0] - centre[0]), centre[1] + reach * (other[1] - centre[1])];
    const p = eq({ xmin: -5, xmax: 10, ymid: 3, width: 600, height: 600 });
    band(p, 'CQ is longer than r');
    circle(p, ...centre, radius);
    p.line(...centre, ...contact, { cls: 'curve-b', clip: false });
    p.line(...centre, ...other, { cls: 'line', clip: false });
    p.line(contact[0] - 4.4, contact[1] + 3.3, contact[0] + 5.6, contact[1] - 4.2, { cls: 'tangent', clip: true });
    rightAngle(p, ...contact, [-3, -4], [4, -3]);
    p.point(...contact, { label: 'P', dx: 14, dy: -12 });
    p.point(...centre, { label: 'C', dx: 14, dy: 34 });
    p.point(...other, { label: 'Q', dx: 12, dy: -14 });
    p.point(...crossing);
    p.text((centre[0] + contact[0]) / 2, (centre[1] + contact[1]) / 2, 'r', { anchor: 'end', dx: -14 });
    return finish(p, {
      id: 'circles-tangent-outside',
      title: 'Any other point Q on the tangent is outside the circle',
      desc: 'A circle with centre C and radius r, and a tangent touching it at P, with a right angle between the tangent and the dashed radius CP. Q is another point on the tangent. The line CQ crosses the circle at a marked point and carries on to Q, outside the circle, so CQ is longer than r.',
    });
  },

  // ---- 4. tangent and normal ----
  'circles-tangent-normal': () => {
    const p = eq({ xmin: -6, xmax: 10, ymid: 3 });
    band(p, 'tangent: 4x + 3y - 35 = 0', 'normal: 3x - 4y + 5 = 0');

    circle(p, 1, 2, 5);
    p.line(5 - 4.2 * 0.75, 5 + 4.2, 5 + 4.2 * 0.75, 5 - 4.2, { cls: 'tangent', clip: true });
    p.line(5 - 4 * 1.9, 5 - 3 * 1.9, 5 + 4 * 0.4, 5 + 3 * 0.4, { cls: 'curve-b', clip: true });
    rightAngle(p, 5, 5, [-4, -3], [3, -4]);
    p.point(5, 5, { label: 'P (5, 5)', dx: -16, dy: -14, anchor: 'end' });
    p.point(1, 2, { label: 'C (1, 2)', dx: 8, dy: 34 });
    p.text(7.3, 2.6, 'tangent', { cls: 'alt', anchor: 'start' });
    p.text(6.6, 6.2, 'normal', { cls: 'alt', anchor: 'start', dx: 12, dy: -4 });
    return finish(p, {
      id: 'circles-tangent-normal',
      title: 'The tangent and the normal to a circle at P (5, 5)',
      desc: 'A circle with centre C at (1, 2) and a point P at (5, 5) on it. A solid line touching the circle at P is the tangent. A dashed line through P and C is the normal. The two lines meet at P at a right angle, marked with a small square.',
    });
  },

  // ---- 5. a line and a circle ----
  'circles-line-cases': () => {
    const p = eq({ xmin: -7, xmax: 11, ymid: 0 });
    band(p, 'x^2 + y^2 = 25', 'lines with gradient -3/4');
    circle(p, 0, 0, 5);
    p.straight(-0.75, 2.5, { cls: 'curve-c' });
    p.straight(-0.75, 6.25, { cls: 'curve-b' });
    p.straight(-0.75, 8.75, { cls: 'line' });
    p.point(3, 4, {});
    p.text(10.8, -0.75 * 10.8 + 2.5, 'cuts twice', { cls: 'alt', anchor: 'end', dy: 36 });
    p.text(10.8, -0.75 * 10.8 + 6.25, 'touches', { cls: 'alt', anchor: 'end', dy: 36 });
    p.text(9.2, -0.75 * 9.2 + 8.75, 'misses', { cls: 'alt', anchor: 'end', dy: 36 });
    return finish(p, {
      id: 'circles-line-cases',
      title: 'Three lines and a circle: cuts, touches and misses',
      desc: 'A circle with its centre at the origin and radius 5, and three parallel lines that fall to the right. The lowest line, dotted, cuts the circle at two points. The middle line, dashed, touches the circle at one point at the top right of the circle, and is a tangent. The highest line, solid, does not meet the circle at all.',
    });
  },

  // ---- flip it: from a tangent gradient back to the points of contact ----
  'circles-flip-contact': () => {
    const p = eq({ xmin: -8, xmax: 8, ymid: 0 });
    band(p, 'x^2 + y^2 = 25', 'tangents with gradient -3/4');
    circle(p, 0, 0, 5);
    p.straight(-0.75, 6.25, { cls: 'tangent' });
    p.straight(-0.75, -6.25, { cls: 'tangent' });
    p.line(-5.5, -22 / 3, 5.5, 22 / 3, { cls: 'curve-b', clip: true });
    rightAngle(p, 3, 4, [-3, -4], [4, -3]);
    rightAngle(p, -3, -4, [3, 4], [-4, 3]);
    p.point(3, 4, { label: '(3, 4)', dx: 14, dy: -12 });
    p.point(-3, -4, { label: '(-3, -4)', dx: -14, dy: 30, anchor: 'end' });
    p.point(0, 0, { label: 'O', dx: 14, dy: 30 });
    return finish(p, {
      id: 'circles-flip-contact',
      title: 'Two tangents with the same gradient',
      desc: 'A circle with its centre O at the origin and radius 5. Two parallel tangents fall to the right with gradient negative three quarters. One touches the circle at (3, 4) at the upper right and the other at (-3, -4) at the lower left. A dashed line through O and both points of contact meets each tangent at a right angle, marked with small squares.',
    });
  },

  // ---- 6. the circle through three points ----
  'circles-circumcircle': () => {
    const p = eq({ xmin: -5, xmax: 9, ymid: 1, axes: false });
    band(p, 'perpendicular bisectors', 'meet at the centre');
    circle(p, 2, 1, 5);
    p.line(-2, 4, 5, 5, { cls: 'line', clip: false });
    p.line(5, 5, 6, -2, { cls: 'line', clip: false });
    p.line(6, -2, -2, 4, { cls: 'line', clip: false });
    p.straight(-7, 15, { cls: 'curve-b' });
    p.straight(1 / 7, 5 / 7, { cls: 'curve-b' });
    rightAngle(p, 1.5, 4.5, [7, 1], [1, -7], 16);
    rightAngle(p, 5.5, 1.5, [1, -7], [7, 1], 16);
    p.point(-2, 4, { label: 'P', dx: -14, dy: -8, anchor: 'end' });
    p.point(5, 5, { label: 'Q', dx: 12, dy: -12 });
    p.point(6, -2, { label: 'R', dx: 12, dy: 24 });
    p.point(2, 1, { label: 'centre', dx: -14, dy: 34, anchor: 'end' });
    return finish(p, {
      id: 'circles-circumcircle',
      title: 'The circle through the three corners of a triangle',
      desc: 'A triangle PQR with all three corners on a circle. Two dashed lines are the perpendicular bisectors of sides PQ and QR, each meeting its side at a right angle. The two dashed lines cross at the centre of the circle.',
    });
  },

  // ---- 7. two circles ----
  'circles-two-cross': () => {
    const p = eq({ xmin: -6, xmax: 11, ymid: 0, axes: false });
    band(p, 'radii 5 and 3', 'centres 6 apart');
    circle(p, 0, 0, 5);
    circle(p, 6, 0, 3, 'curve-b');
    p.line(0, 0, 6, 0, { cls: 'guide' });
    const x = 13 / 3;
    const y = Math.sqrt(56) / 3;
    p.line(0, 0, x, y, { cls: 'line', clip: false });
    p.line(6, 0, x, y, { cls: 'line', clip: false });
    p.text(x / 2, y / 2, 'r', { cls: 'alt', anchor: 'end', dx: -8, dy: -8 });
    p.text((x + 6) / 2, y / 2, 's', { cls: 'alt', anchor: 'start', dx: 8, dy: -6 });
    p.point(x, y, {});
    p.point(x, -y, {});
    p.point(0, 0, { label: 'C1', dx: -12, dy: 34, anchor: 'end' });
    p.point(6, 0, { label: 'C2', dx: 12, dy: 34 });
    p.text(1.5, 0, 'd = 6', { cls: 'alt', dy: 34 });
    return finish(p, {
      id: 'circles-two-cross',
      title: 'Two circles that cross at two points',
      desc: 'A solid circle with centre C1 and radius 5, and a dashed circle with centre C2 and radius 3. The centres are 6 apart on a dashed line labelled d equals 6. The circles overlap and cross at two marked points, one above and one below the line of centres. Radii r from C1 and s from C2 go to the upper crossing point, making a triangle with sides r, s and d.',
    });
  },

  'circles-two-touch': () => {
    const p = eq({ xmin: -5, xmax: 14, ymid: 0, axes: false });
    band(p, 'radii 3 and 5', 'centres 8 apart');
    circle(p, 0, 0, 3);
    circle(p, 8, 0, 5, 'curve-b');
    p.line(0, 0, 8, 0, { cls: 'guide' });
    p.point(3, 0, { label: 'touch', dx: 0, dy: -18, anchor: 'middle' });
    p.point(0, 0, { label: 'C1', dx: -12, dy: 34, anchor: 'end' });
    p.point(8, 0, { label: 'C2', dx: 12, dy: 34 });
    p.text(1.5, 0, '3', { cls: 'alt', dy: 36 });
    p.text(5.5, 0, '5', { cls: 'alt', dy: 36 });
    return finish(p, {
      id: 'circles-two-touch',
      title: 'Two circles that touch once, from outside',
      desc: 'A solid circle with centre C1 and radius 3, and a dashed circle with centre C2 and radius 5. The centres are 8 apart on a dashed line. The circles touch at exactly one point on that line, marked and labelled touch. The distance 8 is the radius 3 plus the radius 5.',
    });
  },

  'circles-two-apart': () => {
    const p = pair({ xmin: -6, xmax: 16, ymid: 0, height: 480, big: { x: 0, y: 0, r: 5 }, small: { x: 12, y: 0, r: 3 }, angles: [125, 55] });
    band(p, 'apart: radii 5 and 3', 'd is more than 5 + 3');
    p.point(0, 0, { label: 'C1', dx: -12, dy: 34, anchor: 'end' });
    p.point(12, 0, { label: 'C2', dx: 12, dy: 34 });
    p.text(7, 0, 'd = 12', { cls: 'alt', dy: -16 });
    p.text(-1.43, 2.05, '5', { cls: 'alt', anchor: 'end', dx: -22 });
    p.text(12.86, 1.23, '3', { cls: 'alt', anchor: 'start', dx: 12, dy: 6 });
    return finish(p, {
      id: 'circles-two-apart',
      title: 'Two circles that are apart',
      desc: 'A solid circle with centre C1 and radius 5, and a dashed circle with centre C2 and radius 3, with a gap between them. The centres are 12 apart, on a dashed line labelled d equals 12, and each circle has a radius drawn and labelled. The distance 12 is more than the sum 8, so they have no common point.',
    });
  },

  'circles-two-touch-inside': () => {
    const p = pair({ xmin: -6.5, xmax: 7.5, ymid: 0, height: 640, big: { x: 0, y: 0, r: 5 }, small: { x: 1, y: 0, r: 4 }, angles: [180, 60] });
    band(p, 'touching inside: radii 5 and 4', 'd = 5 - 4');
    p.point(0, 0, { label: 'C1', dx: -12, dy: 34, anchor: 'end' });
    p.point(1, 0, { label: 'C2', dx: 6, dy: 34 });
    p.point(5, 0, { label: 'touch', dx: 14, dy: -14 });
    p.text(1, 0, 'd = 1', { cls: 'alt', anchor: 'end', dx: -4, dy: -16 });
    p.text(-1.9, 0, '5', { cls: 'alt', dy: -14 });
    p.text(2, 1.73, '4', { cls: 'alt', anchor: 'start', dx: 14, dy: 8 });
    return finish(p, {
      id: 'circles-two-touch-inside',
      title: 'Two circles that touch once, one inside the other',
      desc: 'A solid circle with centre C1 and radius 5, and a dashed circle with centre C2 and radius 4 inside it. The centres are 1 apart, on a short dashed line labelled d equals 1, and each circle has a radius drawn and labelled. The circles touch at one marked point on the right, labelled touch. The distance 1 is the radius 5 take away the radius 4.',
    });
  },

  'circles-two-inside': () => {
    const p = pair({ xmin: -6.5, xmax: 7.5, ymid: 0, height: 640, big: { x: 0, y: 0, r: 5 }, small: { x: 1, y: 1, r: 2 }, angles: [155, 0] });
    band(p, 'inside: radii 5 and 2', 'd = \u221a2, less than 5 - 2');
    p.point(0, 0, { label: 'C1', dx: -6, dy: 60, anchor: 'end' });
    p.point(1, 1, { label: 'C2', dx: 0, dy: -18, anchor: 'middle' });
    p.text(0.5, 0.5, 'd', { cls: 'alt', anchor: 'start', dx: 10, dy: 18 });
    p.text(-2.27, 1.06, '5', { cls: 'alt', dy: -16 });
    p.text(2.2, 1, '2', { cls: 'alt', dy: -14 });
    return finish(p, {
      id: 'circles-two-inside',
      title: 'A small circle inside a large one, with no common point',
      desc: 'A solid circle with centre C1 and radius 5, and a small dashed circle with centre C2 and radius 2 inside it. The centres are the square root of 2 apart, on a dashed line labelled d, and each circle has a radius drawn and labelled. The distance is less than 5 take away 2, so the circles do not touch.',
    });
  },

  // ---- question figures ----
  'circles-q-circle': () => {
    const p = eq({ xmin: -8, xmax: 8, ymid: 2, top: 50 });
    circle(p, -1, 2, 5);
    p.point(-1, 2, { label: 'C (-1, 2)', dx: -14, dy: -14, anchor: 'end' });
    p.point(2, 6, { label: 'P (2, 6)', dx: 14, dy: -10 });
    return finish(p, {
      id: 'circles-q-circle',
      title: 'A circle with its centre and one point on it',
      desc: 'A circle with its centre C marked at (-1, 2). A point P at (2, 6) is marked on the circle, at the upper right.',
    });
  },

  'circles-q-tangent': () => {
    const p = eq({ xmin: -8, xmax: 8, ymid: 0, top: 50 });
    circle(p, 0, 0, 5);
    p.point(0, 0, { label: 'O', dx: -12, dy: 34, anchor: 'end' });
    p.point(3, 4, { label: 'P (3, 4)', dx: 14, dy: -10 });
    return finish(p, {
      id: 'circles-q-tangent',
      title: 'A circle with its centre at the origin and a point P on it',
      desc: 'A circle with its centre O at the origin. A point P at (3, 4) is marked on the circle, at the upper right. No tangent is drawn.',
    });
  },

  'circles-q-triangle': () => {
    const p = eq({ xmin: -3, xmax: 11, ymid: 3, top: 50 });
    p.line(0, 0, 8, 0, { cls: 'curve', clip: false });
    p.line(0, 0, 0, 6, { cls: 'curve', clip: false });
    p.line(8, 0, 0, 6, { cls: 'curve', clip: false });
    rightAngle(p, 0, 0, [1, 0], [0, 1]);
    p.point(0, 0, { label: 'P (0, 0)', dx: -14, dy: 34, anchor: 'end' });
    p.point(8, 0, { label: 'Q (8, 0)', dx: 14, dy: 34 });
    p.point(0, 6, { label: 'R (0, 6)', dx: 16, dy: -10 });
    return finish(p, {
      id: 'circles-q-triangle',
      title: 'Triangle PQR with a right angle at P',
      desc: 'A triangle with corners P (0, 0) at the origin, Q (8, 0) on the x-axis and R (0, 6) on the y-axis. The angle at P is a right angle, marked with a small square.',
    });
  },
};
