// Drawing helpers for the GCSE glossary pictures. Every picture is one inline SVG on a 320 by 200 canvas
// (class term-big: shown 480px wide on the glossary page and 280px in the pop-up), with y pointing DOWN
// as in any SVG. Angles passed to pt(), arc() and the angle helpers are in degrees, measured anticlockwise
// from the right, as on a maths diagram.
//
// Colours: lines are navy and every text colour is one of COL below. Each text colour is at least 4.5:1 on
// white and on every FILL (test-unit/term-figures-gcse.test.mjs computes it). Every picture sits on its own
// white card, so the contrast does not depend on where the picture is shown.

export const COL = {
  ink: '#1b2430',
  navy: '#0f2440',
  pink: '#ad1f5c',
  teal: '#0a6a6a',
  orange: '#a14400',
  blue: '#1a5aa6',
  grey: '#4a5568',
};
export const FILL = {
  blue: '#e4eefb',
  pink: '#fbe3ee',
  green: '#e1f3e6',
  orange: '#fbeadb',
  white: '#ffffff',
  grey: '#eef0f3',
};

const RAD = Math.PI / 180;
/** Rounds to one decimal place, as a number, so the SVG source stays short. */
export const r1 = (n) => Math.round(n * 10) / 10;

/** The point at distance r from (cx, cy), at angle deg anticlockwise from the right. */
export const pt = (cx, cy, r, deg) => [r1(cx + r * Math.cos(deg * RAD)), r1(cy - r * Math.sin(deg * RAD))];
export const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
/** The point a fraction t of the way from p to q. */
export const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** Direction of q from p, in degrees anticlockwise from the right. */
export const bearingOf = (p, q) => (Math.atan2(p[1] - q[1], q[0] - p[0]) / RAD + 360) % 360;
export const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

const paint = ({ stroke = COL.navy, w = 3, fill = 'none', dash, cap = 'round' } = {}) =>
  `fill="${fill}" stroke="${stroke}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="${cap}" stroke-linejoin="round"`;

export const line = (p, q, o) => `<line x1="${r1(p[0])}" y1="${r1(p[1])}" x2="${r1(q[0])}" y2="${r1(q[1])}" ${paint(o)}/>`;
export const poly = (pts, o = {}) => `<polygon points="${pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' ')}" ${paint({ fill: FILL.blue, ...o })}/>`;
export const polyline = (pts, o = {}) => `<polyline points="${pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' ')}" ${paint(o)}/>`;
export const circle = (c, r, o = {}) => `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(r)}" ${paint({ fill: FILL.blue, ...o })}/>`;
export const rect = (x, y, w, h, o = {}) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" ${paint({ fill: FILL.blue, ...o })}/>`;
export const dot = (p, color = COL.pink, r = 5) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="${color}" stroke="#fff" stroke-width="1.5"/>`;
/** A ring that is open (hollow) or closed (solid), for number lines. */
export const ring = (p, open, color = COL.navy) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="6" fill="${open ? '#fff' : color}" stroke="${color}" stroke-width="3"/>`;

/** An SVG path: d is already written (use arcPath, curvePath ...). */
export const path = (d, o = {}) => `<path d="${d}" ${paint({ fill: 'none', ...o })}/>`;

/** An arc of a circle from angle a0 to a1 (anticlockwise, degrees), as path data. */
export const arcData = (c, r, a0, a1) => {
  const [x0, y0] = pt(c[0], c[1], r, a0);
  const [x1, y1] = pt(c[0], c[1], r, a1);
  const sweep = (((a1 - a0) % 360) + 360) % 360;
  return `M${x0} ${y0} A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 0 ${x1} ${y1}`;
};
export const arc = (c, r, a0, a1, o = {}) => path(arcData(c, r, a0, a1), { stroke: COL.pink, w: 3, ...o });
/** A pie slice (sector) as a closed path from the centre. */
export const sectorPath = (c, r, a0, a1, o = {}) => path(`M${c[0]} ${c[1]} L${arcData(c, r, a0, a1).slice(1)} Z`, { fill: FILL.pink, ...o });

/** A smooth or straight curve through sampled points of y = fn(x) given in pixel space by the mappers. */
export const curve = (fn, x0, x1, mapX, mapY, o = {}, steps = 80) => {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const x = x0 + ((x1 - x0) * i) / steps;
    const y = fn(x);
    if (Number.isFinite(y)) pts.push([mapX(x), mapY(y)]);
  }
  return polyline(pts, { stroke: COL.pink, w: 3.5, ...o });
};

/** The smallest text size used in a picture: below this, a diagram shrunk to a phone screen is hard to read. */
const MIN_TEXT_SIZE = 14;

/** Text. (x, y) is the baseline start (or middle). A white outline keeps it readable where it crosses a line. */
export const txt = (x, y, s, { anchor = 'middle', size: wanted = 15, color = COL.ink, bold = true, halo = true } = {}) => {
  const size = Math.max(wanted, MIN_TEXT_SIZE);
  return `<text class="svg-t" x="${r1(x)}" y="${r1(y)}" text-anchor="${anchor}" style="font-size:${size}px;font-weight:${bold ? 700 : 500};fill:${color};${halo ? 'paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round;' : ''}">${s}</text>`;
};

/** A small label placed beside the middle of the segment pq, pushed `off` pixels to the left of p-to-q (negative: right). */
export const sideLabel = (p, q, s, off = 12, o = {}) => {
  const m = mid(p, q);
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const len = Math.hypot(dx, dy) || 1;
  // left of the direction p to q, on screen (y down), is (dy, -dx)
  return txt(m[0] + (dy / len) * off, m[1] + (-dx / len) * off + 5, s, o);
};

/** A right-angle square at vertex v, between the directions towards a and b. */
export const rightMark = (v, a, b, s = 13, o = {}) => {
  const ua = lerp([0, 0], [a[0] - v[0], a[1] - v[1]], s / (dist(v, a) || 1));
  const ub = lerp([0, 0], [b[0] - v[0], b[1] - v[1]], s / (dist(v, b) || 1));
  return polyline([[v[0] + ua[0], v[1] + ua[1]], [v[0] + ua[0] + ub[0], v[1] + ua[1] + ub[1]], [v[0] + ub[0], v[1] + ub[1]]], { stroke: COL.pink, w: 2.5 });
};

/** The angle at vertex v between the directions towards a and b: an arc plus an optional label. */
export const angleMark = (v, a, b, r = 26, label = '', o = {}) => {
  let a0 = bearingOf(v, a);
  let a1 = bearingOf(v, b);
  if (((a1 - a0 + 360) % 360) > 180) [a0, a1] = [a1, a0]; // always the smaller angle between them
  const span = (a1 - a0 + 360) % 360;
  const mark = arc(v, r, a0, a0 + span, { stroke: o.color ?? COL.pink });
  if (!label) return mark;
  const [lx, ly] = pt(v[0], v[1], r + (o.labelGap ?? 14), a0 + span / 2);
  return mark + txt(lx, ly + 5, label, { color: o.color ?? COL.pink, size: o.size ?? 15 });
};

/** Equal-length tick marks across the middle of the segment pq. */
export const ticks = (p, q, n = 1, o = {}, at = 0.5) => {
  const m = lerp(p, q, at);
  const len = dist(p, q) || 1;
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  let out = '';
  for (let i = 0; i < n; i += 1) {
    const c = [m[0] + ux * (i - (n - 1) / 2) * 6, m[1] + uy * (i - (n - 1) / 2) * 6];
    out += line([c[0] - uy * 6, c[1] + ux * 6], [c[0] + uy * 6, c[1] - ux * 6], { stroke: COL.pink, w: 2.5, ...o });
  }
  return out;
};

/** A line with an arrow head at q. */
export const arrow = (p, q, o = {}) => {
  const color = o.stroke ?? COL.navy;
  const a = bearingOf(q, p) * RAD; // direction back from the tip
  const L = o.head ?? 11;
  const w = 0.42;
  const left = [q[0] + L * Math.cos(a - w), q[1] - L * Math.sin(a - w)];
  const right = [q[0] + L * Math.cos(a + w), q[1] - L * Math.sin(a + w)];
  const shaftEnd = lerp(q, mid(left, right), 0.9);
  return `${line(p, shaftEnd, o)}<polygon points="${r1(q[0])},${r1(q[1])} ${r1(left[0])},${r1(left[1])} ${r1(right[0])},${r1(right[1])}" fill="${color}" stroke="${color}" stroke-width="1" stroke-linejoin="round"/>`;
};
/** A double-headed arrow, for measuring a length. */
export const measure = (p, q, o = {}) => `${arrow(mid(p, q), p, { w: 2, ...o })}${arrow(mid(p, q), q, { w: 2, ...o })}`;
/** A small arrow-head chevron on a line, for marking parallel lines. */
export const chevron = (c, deg = 0, s = 8, o = {}) => polyline([pt(c[0], c[1], s, deg + 150), c, pt(c[0], c[1], s, deg - 150)], { stroke: COL.pink, w: 2.5, ...o });

/** The 320 by 200 picture. title becomes the aria-label: it describes the picture and never gives away an answer. */
export const fig = (title, body) =>
  `<svg viewBox="0 0 320 200" class="geo-svg term-svg term-big" role="img" aria-label="${title}"><rect width="320" height="200" rx="10" fill="#fff"/>${body}</svg>`;

/** x and y mappers from a graph's units to pixels. */
export const scaleTo = ({ x0, x1, y0, y1, left, right, top, bottom }) => ({
  X: (x) => left + ((x - x0) / (x1 - x0)) * (right - left),
  Y: (y) => bottom - ((y - y0) / (y1 - y0)) * (bottom - top),
});

/** A pair of axes with arrowheads, a light grid and tick labels. Returns { svg, X, Y }. */
export const axes = ({ x0, x1, y0, y1, left = 40, right = 300, top = 16, bottom = 172, xStep = 1, yStep = 1, grid = true, labels = true, labelX = true, labelY = true, size = 13, origin = true, xName = '', yName = '' }) => {
  const { X, Y } = scaleTo({ x0, x1, y0, y1, left, right, top, bottom });
  let s = '';
  if (grid) {
    for (let x = Math.ceil(x0 / xStep) * xStep; x <= x1 + 1e-9; x += xStep) s += line([X(x), Y(y0)], [X(x), Y(y1)], { stroke: '#d3d9e2', w: 1 });
    for (let y = Math.ceil(y0 / yStep) * yStep; y <= y1 + 1e-9; y += yStep) s += line([X(x0), Y(y)], [X(x1), Y(y)], { stroke: '#d3d9e2', w: 1 });
  }
  const ax = Y(Math.max(y0, Math.min(0, y1)));
  const ay = X(Math.max(x0, Math.min(0, x1)));
  s += arrow([X(x0), ax], [X(x1) + 6, ax], { w: 2.5, head: 9 });
  s += arrow([ay, Y(y0)], [ay, Y(y1) - 6], { w: 2.5, head: 9 });
  if (labels) {
    if (labelX) for (let x = Math.ceil(x0 / xStep) * xStep; x <= x1 + 1e-9; x += xStep) if (x !== 0 || origin) s += txt(X(x), ax + 16, String(x).replace('-', '&minus;'), { size, halo: false, bold: false, color: COL.grey });
    if (labelY) for (let y = Math.ceil(y0 / yStep) * yStep; y <= y1 + 1e-9; y += yStep) if (y !== 0) s += txt(ay - 7, Y(y) + 5, String(y).replace('-', '&minus;'), { size, anchor: 'end', halo: false, bold: false, color: COL.grey });
  }
  if (xName) s += txt(X(x1) + 12, ax + 5, xName, { size: 15, halo: false, anchor: 'start' });
  if (yName) s += txt(ay + 9, Math.max(15, Y(y1) - 2), yName, { size: 15, halo: false, anchor: 'start' });
  return { svg: s, X, Y };
};

/** Text centred on the point at distance r from c, at angle deg (anticlockwise from the right). */
export const polarTxt = (c, r, deg, s, o = {}) => {
  const [x, y] = pt(c[0], c[1], r, deg);
  return txt(x, y + (o.size ?? 15) * 0.33, s, o);
};

/** The smaller angle at v between the directions towards a and b: { from, span } in degrees anticlockwise from the right. */
export const smallerAngle = (v, a, b) => {
  let from = bearingOf(v, a);
  let to = bearingOf(v, b);
  if (((to - from + 360) % 360) > 180) [from, to] = [to, from];
  return { from, span: (to - from + 360) % 360 };
};

/** A coloured wedge between the directions from v towards a and b (the smaller angle): an angle inside or outside a shape. */
export const wedge = (v, a, b, r = 28, o = {}) => {
  const { from, span } = smallerAngle(v, a, b);
  return sectorPath(v, r, from, from + span, { stroke: COL.pink, w: 2.5, ...o });
};

/** A wedge with a letter or number beside it, just outside the wedge's arc. */
export const wedgeLabel = (v, a, b, r, label, o = {}) => {
  const { from, span } = smallerAngle(v, a, b);
  const color = o.stroke ?? COL.pink;
  return wedge(v, a, b, r, o) + polarTxt(v, r + (o.gap ?? 15), from + span / 2, label, { color, size: o.size ?? 15 });
};

/** Regular polygon with n sides, centre c, radius r, first vertex at startDeg. */
export const regular = (n, c, r, startDeg = 90) => Array.from({ length: n }, (_, i) => pt(c[0], c[1], r, startDeg + (360 * i) / n));

/** An angle between directions a0 and a1 at v: arc plus a letter beside it. */
export const marked = (v, a0, a1, label, color = COL.pink, r = 26) => arc(v, r, a0, a1, { stroke: color }) + polarTxt(v, r + 15, (a0 + a1) / 2, label, { color });

/** n parallel arcs at the corner v between a and b, so that equal angles carry the same number of arcs. */
export const arcMarks = (v, a, b, n, r, o = {}) => {
  const { from, span } = smallerAngle(v, a, b);
  return Array.from({ length: n }, (_, k) => arc(v, r + k * 6, from, from + span, { w: 2.5, ...o })).join('');
};
