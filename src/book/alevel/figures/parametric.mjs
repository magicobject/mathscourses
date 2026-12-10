// Figures for the Parametric equations topic page (src/pages/courses/a-level/parametric.html).
//
// Every curve is drawn FROM the two functions x(t) and y(t) listed for it in CURVES, and every marked point, segment and
// tag is drawn from the numbers listed in ITEMS, so a picture cannot disagree with its equations. Each picture is a
// sketch: no grid and no scale numbers. What matters is marked on the picture itself. The equations of each curve sit in
// a key above the graph, so no label sits on a curve. The pictures of circles use the same scale on both axes, so a
// circle is round.
//
// Angles are in degrees, as in the lessons. The drawing code works in radians where it needs to.
//
// test/alevel-parametric.spec.ts reads GEOM, CURVES and ITEMS to check each curve, each marked point and each segment
// against the page's own numbers, and checks that every label is nearest its own item.
import { plane, label } from '../figure-lib.mjs';

const DEG = String.fromCharCode(0xb0); // kept out of the source so the file stays plain ASCII
const LE = String.fromCharCode(0x2264);
const ROOT = String.fromCharCode(0x221a);
const PM = String.fromCharCode(0xb1);

/** The size and range of each picture, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each picture in the order they are drawn: { name, cls, fx, fy, t0, t1 }. */
export const CURVES = {};
/** What is marked on each picture: { name, kind: 'point', x, y, text }, { name, kind: 'seg', x1, y1, x2, y2, text } or { name, kind: 'tag', x, y, text }. */
export const ITEMS = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 52;
const ROW = 54; // the height of one row of the key above the graph
const SAMPLES = 6000; // how finely the placement (and the test) walk along each curve
const CHAR = 14; // the width allowed for one character of a label (the test allows 13, so there is a margin)
const f2 = (n) => (Math.round(n * 100) / 100).toString();

/** What each picture still has to place: its marked points, its segment labels, its tags, and the boxes already taken. */
const PENDING = {};

/** A plane with no grid and no scale numbers, and a key above it of `rows` lines. `height` is fixed, or worked out from `equal`. */
function sketch(id, { xmin, xmax, ymin, ymax, rows = 2, height, equal = false, ylabel = 'y' }) {
  const top = 64 + ROW * (rows - 1) + 46;
  const plotW = W - LEFT - RIGHT;
  const h = height ? height : equal ? Math.round(top + BOTTOM + (plotW * (ymax - ymin)) / (xmax - xmin)) : 520;
  GEOM[id] = { width: W, height: h, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { points: [], segs: [], tags: [], taken: [], arrowheads: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height: h, top, xmin, xmax, ymin, ymax, ylabel });
}

/** A key row: a sample of how a curve is drawn, then what it is. */
function keyRow(p, id, row, cls, text) {
  const y = 40 + ROW * row;
  const x = cls ? LEFT + 72 : LEFT; // a statement (no sample line) starts at the left edge
  if (cls) p.raw(`<line class="${cls}" x1="${LEFT}" y1="${y - 8}" x2="${LEFT + 56}" y2="${y - 8}"/>`);
  p.note(x, y, text, { cls: 'alt' });
  PENDING[id].taken.push({ x0: x, x1: x + text.length * CHAR, y0: y - 26, y1: y + 8 });
}

/** Draw curves from their functions x(t) and y(t), and remember them for the test. */
function draw(p, id, curves) {
  for (const c of curves) {
    CURVES[id].push({ name: c.name, cls: c.cls ?? 'curve', fx: c.fx, fy: c.fy, t0: c.t0, t1: c.t1 });
    p.parametric(c.fx, c.fy, c.t0, c.t1, { cls: c.cls ?? 'curve', samples: 400 });
  }
}

const ARROW_HALF_LENGTH = 9; // an arrowhead is 18px long and 16px across, wider than the 4.5px line it sits on
const ARROW_HALF_WIDTH = 8;

/**
 * Direction arrowheads on the named curve, one at each listed value of t, each pointing the way the point moves as t increases.
 * The direction is found by walking the curve a little either side of t. place() keeps every label clear of them.
 */
function direction(p, id, curveName, values) {
  const curve = CURVES[id].find((c) => c.name === curveName);
  const pixelAt = (t) => [p.X(curve.fx(t)), p.Y(curve.fy(t))];
  const step = (curve.t1 - curve.t0) / 10000;
  for (const t of values) {
    const [centreX, centreY] = pixelAt(t);
    const [beforeX, beforeY] = pixelAt(t - step);
    const [afterX, afterY] = pixelAt(t + step);
    const length = Math.hypot(afterX - beforeX, afterY - beforeY);
    const [ux, uy] = [(afterX - beforeX) / length, (afterY - beforeY) / length];
    const corners = [
      [centreX + ux * ARROW_HALF_LENGTH, centreY + uy * ARROW_HALF_LENGTH],
      [centreX - ux * ARROW_HALF_LENGTH - uy * ARROW_HALF_WIDTH, centreY - uy * ARROW_HALF_LENGTH + ux * ARROW_HALF_WIDTH],
      [centreX - ux * ARROW_HALF_LENGTH + uy * ARROW_HALF_WIDTH, centreY - uy * ARROW_HALF_LENGTH - ux * ARROW_HALF_WIDTH],
    ];
    PENDING[id].arrowheads.push(corners);
    p.raw(`<polygon class="arrowhead direction" data-curve="${curveName}" data-t="${t}" points="${corners.map(([x, y]) => `${f2(x)},${f2(y)}`).join(' ')}"/>`);
  }
}

/** The circle of radius r about (a, b), whole, as a curve for draw(). */
const circleOf = (name, a, b, r, cls = 'curve') => ({ name, cls, fx: (t) => a + r * Math.cos(t), fy: (t) => b + r * Math.sin(t), t0: 0, t1: 2 * Math.PI });

/** A marked point. Its label is placed by finish(), at the nearest spot that is clear of every curve and every other label. */
function mark(p, id, { name, x, y, text }) {
  ITEMS[id].push({ name, kind: 'point', x, y, text });
  PENDING[id].points.push({ name, x, y, text });
}

/** A straight segment, drawn as a solid line, with a tag (a short label such as "4") placed beside it. An empty text means no label. */
function seg(p, id, { name, x1, y1, x2, y2, text = '' }) {
  ITEMS[id].push({ name, kind: 'seg', x1, y1, x2, y2, text });
  p.line(x1, y1, x2, y2, { cls: 'line', clip: false });
  PENDING[id].segs.push({ name, x1, y1, x2, y2, text });
}

/** The distance from the pixel (qx, qy) to the segment from (ax, ay) to (bx, by). */
function distToSeg(qx, qy, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((qx - ax) * dx + (qy - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(qx - (ax + t * dx), qy - (ay + t * dy));
}

/**
 * Place every label. A label is a box (14px a character, 34px tall) that must: stay inside the picture; keep clear of
 * every curve, segment, key line and other label; stay off every marker; and sit nearer its own item than any other.
 * Candidates are tried from the closest to the item outwards, so each label lands as near its item as the picture allows.
 */
function place(p, id) {
  const g = GEOM[id];
  const { points, segs, taken } = PENDING[id];
  const px = (x) => p.X(x);
  const py = (y) => p.Y(y);
  // the drawn curves and segments as pixel points, as the test samples them
  const dots = [];
  for (const c of CURVES[id]) {
    for (let i = 0; i <= SAMPLES; i += 1) {
      const t = c.t0 + ((c.t1 - c.t0) * i) / SAMPLES;
      const x = c.fx(t);
      const y = c.fy(t);
      if (x < g.xmin || x > g.xmax || y < g.ymin || y > g.ymax) continue;
      dots.push([px(x), py(y)]);
    }
  }
  for (const corners of PENDING[id].arrowheads) {
    for (let side = 0; side < 3; side += 1) {
      const [from, to] = [corners[side], corners[(side + 1) % 3]];
      for (let i = 0; i <= 20; i += 1) dots.push([from[0] + ((to[0] - from[0]) * i) / 20, from[1] + ((to[1] - from[1]) * i) / 20]);
    }
  }
  for (const s of segs) {
    for (let i = 0; i <= 200; i += 1) dots.push([px(s.x1 + ((s.x2 - s.x1) * i) / 200), py(s.y1 + ((s.y2 - s.y1) * i) / 200)]);
  }
  // the axes are thin boxes that no label may touch
  taken.push({ x0: px(g.xmin), x1: px(g.xmax) + 12, y0: py(0) - 3, y1: py(0) + 3 });
  taken.push({ x0: px(0) - 3, x1: px(0) + 3, y0: py(g.ymax) - 12, y1: py(g.ymin) });
  // the two axis letters
  taken.push({ x0: px(g.xmax) + 8, x1: px(g.xmax) + 40, y0: py(0) - 20, y1: py(0) + 20 });
  taken.push({ x0: px(0) - 16, x1: px(0) + 16, y0: py(g.ymax) - 50, y1: py(g.ymax) - 6 });
  const circles = points.map((q) => ({ name: q.name, cx: px(q.x), cy: py(q.y) }));
  const items = [
    ...circles.map((c) => ({ name: c.name, at: (qx, qy) => Math.hypot(qx - c.cx, qy - c.cy), point: true })),
    ...segs.map((s) => ({ name: s.name, at: (qx, qy) => distToSeg(qx, qy, px(s.x1), py(s.y1), px(s.x2), py(s.y2)), point: false })),
  ];
  const placed = [];
  const boxOf = (text, x, y, anchor) => {
    const width = text.length * CHAR;
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    return { x0, x1: x0 + width, y0: y - 26, y1: y + 8, cx: x0 + width / 2, cy: y - 8 };
  };
  const why = {};
  const no = (reason) => { why[reason] = (why[reason] ?? 0) + 1; return false; };
  const clear = (b, own, isPoint) => {
    if (b.x0 < 4 || b.x1 > W - 4 || b.y0 < 4 || b.y1 > GEOM[id].height - 4) return no('edge');
    for (const [qx, qy] of dots) if (qx > b.x0 - 5 && qx < b.x1 + 5 && qy > b.y0 - 5 && qy < b.y1 + 5) return no('curve');
    for (const t of [...taken, ...placed]) {
      if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < 10 && Math.max(t.y0 - b.y1, b.y0 - t.y1) < 10) return no('taken');
    }
    for (const c of circles) {
      if (c.cx > b.x0 - 14 && c.cx < b.x1 + 14 && c.cy > b.y0 - 14 && c.cy < b.y1 + 14) return no('marker'); // a label never covers a marker
    }
    const mine = own.at(b.cx, b.cy);
    for (const other of items) if (other !== own && (!isPoint || other.point) && other.at(b.cx, b.cy) < mine + 2) return no('near');
    return true;
  };
  const out = [];
  /** Candidate spots round the pixel (ax, ay), nearest first. */
  const around = (ax, ay) => {
    const cands = [];
    const dys = [-16, -22, -30, -40, -52, -66, -82, -98, -114, -130, -148, -168, 4, 10, 16, 22, 28, 34, 40, 46, 54, 64, 76, 90, 106, 124];
    for (const [anchor, dxs] of [['start', [16, 22, 30, 40, 52, 66, 84, 104, 126, 150, 176, 204]], ['end', [-16, -22, -30, -40, -52, -66, -84, -104, -126, -150, -176, -204]], ['middle', [0, -20, 20, -40, 40]]]) {
      for (const dx of dxs) for (const dy of dys) cands.push({ anchor, x: ax + dx, y: ay + dy, cost: Math.abs(dx) + Math.abs(dy - 10) * 0.8 });
    }
    return cands.sort((a, b) => a.cost - b.cost);
  };
  const put = (own, text, cands, isPoint, cls) => {
    let best = null;
    for (const c of cands) {
      const b = boxOf(text, c.x, c.y, c.anchor);
      if (clear(b, own, isPoint)) { best = { ...c, b }; break; }
    }
    if (!best) throw new Error(`${id}: no place for the label of "${own.name}" ${JSON.stringify(why)}`);
    placed.push(best.b);
    out.push(`<text class="svg-t${cls}" data-for="${own.name}" x="${f2(best.x)}" y="${f2(best.y)}" text-anchor="${best.anchor}">${label(text)}</text>`);
  };
  for (const q of points) put(items.find((i) => i.name === q.name), q.text, around(px(q.x), py(q.y)), true, '');
  for (const s of segs) if (s.text) put(items.find((i) => i.name === s.name), s.text, around((px(s.x1) + px(s.x2)) / 2, (py(s.y1) + py(s.y2)) / 2), false, ' alt');
  for (const c of circles) p.raw(`<circle class="pt" data-name="${c.name}" cx="${f2(c.cx)}" cy="${f2(c.cy)}" r="7"/>`);
  for (const t of out) p.raw(t);
}

/** Labels get a halo in the page colour, so a label that crosses an axis stays readable. */
const finish = (p, meta) => {
  place(p, meta.id);
  return p.svg(meta).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');
};

// ---- the functions each picture is drawn from (the test holds its own copy of these) ----
const rad = (d) => (d * Math.PI) / 180;
const lesson1 = { fx: (t) => 2 * t + 1, fy: (t) => t * t - 3 };
const part = { fx: (t) => t * t, fy: (t) => 2 * t };
const sketch1 = { fx: (t) => 3 - t, fy: (t) => t * t - 4 };
const loop = { fx: (t) => t * t - 4, fy: (t) => t ** 3 - 4 * t };
const shot = { fx: (t) => 12 * t, fy: (t) => 16 * t - 5 * t * t };
const wheel = { fx: (t) => 20 * Math.sin(rad(12 * t)), fy: (t) => 25 - 20 * Math.cos(rad(12 * t)) };
const ellipse = { fx: (t) => 4 * Math.cos(rad(t)), fy: (t) => 3 * Math.sin(rad(t)) };
const examCurve = { fx: (t) => 3 * t - 1, fy: (t) => t * t - 4 * t };
const circleA = { fx: (t) => 2 + 3 * Math.cos(rad(t)), fy: (t) => 1 + 3 * Math.sin(rad(t)) };

export const FIGURES = {
  // ---- 1. x = 2t + 1, y = t^2 - 3 for -1 <= t <= 3, with the point of each whole t ----
  'parametric-points': () => {
    const id = 'parametric-points';
    const p = sketch(id, { xmin: -2.5, xmax: 8.5, ymin: -4.5, ymax: 7.5, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'x = 2t + 1, y = t^2 - 3');
    keyRow(p, id, 1, '', `for -1 ${LE} t ${LE} 3`);
    draw(p, id, [{ name: 'c', ...lesson1, t0: -1, t1: 3 }]);
    direction(p, id, 'c', [0.5, 2.5]);
    for (const t of [-1, 0, 1, 2, 3]) mark(p, id, { name: `t${t}`, x: lesson1.fx(t), y: lesson1.fy(t), text: `t = ${t}` });
    return finish(p, {
      id,
      title: 'The curve x = 2t + 1, y = t squared minus 3 for t from minus 1 to 3, with the point for each whole value of t and arrowheads showing the direction of increasing t',
      desc: `The curve x = 2t + 1, y = t^2 - 3 for -1 ${LE} t ${LE} 3, a U-shaped curve that falls and then rises. Five points are marked and labelled with the value of t that gives them: t = -1 at (-1, -2), t = 0 at (1, -3), t = 1 at (3, -2), t = 2 at (5, 1) and t = 3 at (7, 6). The point for t = 0 is the lowest point. Two arrowheads on the curve show the direction of increasing t: as t grows, the point moves from left to right along the curve.`,
    });
  },

  // ---- 2. x = t^2, y = 2t: the part for 0 <= t <= 3 is solid, the rest of the curve is dotted ----
  'parametric-part': () => {
    const id = 'parametric-part';
    const p = sketch(id, { xmin: -2, xmax: 11, ymin: -7.5, ymax: 8, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', `x = t^2, y = 2t for 0 ${LE} t ${LE} 3`);
    keyRow(p, id, 1, 'curve-c', `the rest, for -3 ${LE} t < 0`);
    draw(p, id, [{ name: 'main', ...part, t0: 0, t1: 3 }, { name: 'rest', ...part, t0: -3, t1: 0, cls: 'curve-c' }]);
    mark(p, id, { name: 'start', x: 0, y: 0, text: '(0, 0)' });
    mark(p, id, { name: 'end', x: 9, y: 6, text: '(9, 6)' });
    return finish(p, {
      id,
      title: 'The curve x = t squared, y = 2t: the solid part for t from 0 to 3, and the dotted rest of the curve',
      desc: `A sideways parabola that opens to the right with its vertex at the origin. The solid part is x = t^2, y = 2t for 0 ${LE} t ${LE} 3. It starts at the marked point (0, 0), where t = 0, and rises to the marked point (9, 6), where t = 3. The dotted part below the x-axis is the rest of the curve, for -3 ${LE} t < 0, and is not part of the solid curve.`,
    });
  },

  // ---- 3. the circle x = 2 + 3 cos(t), y = 1 + 3 sin(t), with the point for t = 0, 90, 180 and 270 degrees ----
  'parametric-circle': () => {
    const id = 'parametric-circle';
    const p = sketch(id, { xmin: -3.5, xmax: 6.5, ymin: -3, ymax: 5, rows: 2, equal: true });
    keyRow(p, id, 0, '', 'x = 2 + 3 cos(t), y = 1 + 3 sin(t)');
    keyRow(p, id, 1, '', 'the labels give t');
    draw(p, id, [circleOf('circle', 2, 1, 3)]);
    direction(p, id, 'circle', [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]);
    for (const t of [0, 90, 180, 270]) mark(p, id, { name: `t${t}`, x: circleA.fx(t), y: circleA.fy(t), text: `${t}${DEG}` });
    mark(p, id, { name: 'centre', x: 2, y: 1, text: '(2, 1)' });
    return finish(p, {
      id,
      title: 'A circle with centre (2, 1) and radius 3, with the points for t = 0, 90, 180 and 270 degrees and arrowheads showing the direction of increasing t',
      desc: `A circle drawn from x = 2 + 3 cos(t), y = 1 + 3 sin(t). Its centre is the marked point (2, 1) and its radius is 3. Four more points are marked and labelled with the value of t that gives them: 0${DEG} at (5, 1), the rightmost point; 90${DEG} at (2, 4), the top; 180${DEG} at (-1, 1), the leftmost point; and 270${DEG} at (2, -2), the bottom. Four arrowheads on the circle, half way between the marked points, show the direction of increasing t: as t grows, the point moves anticlockwise round the circle.`,
    });
  },

  // ---- 4. a sketch from a table: x = 3 - t, y = t^2 - 4 for -3 <= t <= 3 ----
  'parametric-sketch': () => {
    const id = 'parametric-sketch';
    const p = sketch(id, { xmin: -1.5, xmax: 7.5, ymin: -5.5, ymax: 6.5, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'x = 3 - t, y = t^2 - 4');
    keyRow(p, id, 1, '', `for -3 ${LE} t ${LE} 3`);
    draw(p, id, [{ name: 'c', ...sketch1, t0: -3, t1: 3 }]);
    direction(p, id, 'c', [-1, 1]);
    mark(p, id, { name: 'start', x: 6, y: 5, text: 't = -3' });
    mark(p, id, { name: 'end', x: 0, y: 5, text: 't = 3' });
    mark(p, id, { name: 'x1', x: 1, y: 0, text: '(1, 0)' });
    mark(p, id, { name: 'x2', x: 5, y: 0, text: '(5, 0)' });
    mark(p, id, { name: 'low', x: 3, y: -4, text: '(3, -4)' });
    return finish(p, {
      id,
      title: 'The curve x = 3 minus t, y = t squared minus 4 for t from minus 3 to 3, with its end points and axis crossings marked and arrowheads showing the direction of increasing t',
      desc: `The curve x = 3 - t, y = t^2 - 4 for -3 ${LE} t ${LE} 3, a U-shaped curve. It starts at the marked point (6, 5), where t = -3, on the right, and ends at the marked point (0, 5), where t = 3, on the y-axis on the left. It crosses the x-axis at the marked points (1, 0) and (5, 0). Its lowest point is the marked point (3, -4). Two arrowheads on the curve show the direction of increasing t: the curve is traced from right to left, down the right-hand side, through the lowest point and up the left-hand side.`,
    });
  },

  // ---- 5. a curve that crosses itself: x = t^2 - 4, y = t^3 - 4t for -3 <= t <= 3 ----
  'parametric-loop': () => {
    const id = 'parametric-loop';
    const p = sketch(id, { xmin: -6, xmax: 7, ymin: -18, ymax: 18, rows: 2, height: 470 });
    keyRow(p, id, 0, 'curve', 'x = t^2 - 4, y = t^3 - 4t');
    keyRow(p, id, 1, '', `for -3 ${LE} t ${LE} 3, labels give t`);
    draw(p, id, [{ name: 'c', ...loop, t0: -3, t1: 3 }]);
    mark(p, id, { name: 'cross', x: 0, y: 0, text: `${PM}2` });
    mark(p, id, { name: 'left', x: -4, y: 0, text: '0' });
    mark(p, id, { name: 'top', x: 5, y: 15, text: '3' });
    mark(p, id, { name: 'bottom', x: 5, y: -15, text: '-3' });
    return finish(p, {
      id,
      title: 'The curve x = t squared minus 4, y = t cubed minus 4t for t from minus 3 to 3, which crosses itself at the origin',
      desc: `The curve x = t^2 - 4, y = t^3 - 4t for -3 ${LE} t ${LE} 3. Each marked point is labelled with its value of t. The curve starts at the marked point (5, -15), labelled -3, at the bottom right, comes in towards the origin, makes a loop on the left, and goes out again to the marked point (5, 15), labelled 3, at the top right. The curve crosses itself at the marked point (0, 0), the origin, labelled plus or minus 2: it is reached when t = -2 and when t = 2. The marked point (-4, 0), labelled 0, where t = 0, is the leftmost point of the loop. The curve is the same shape above and below the x-axis.`,
    });
  },

  // ---- 6. a parametric curve meets a circle: x = 2t, y = t^2 and x^2 + y^2 = 12 ----
  'parametric-intersect': () => {
    const id = 'parametric-intersect';
    const p = sketch(id, { xmin: -7, xmax: 7, ymin: -4.5, ymax: 9.5, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'x = 2t, y = t^2');
    keyRow(p, id, 1, 'curve-b', 'x^2 + y^2 = 12');
    draw(p, id, [{ name: 'c', fx: (t) => 2 * t, fy: (t) => t * t, t0: -3, t1: 3 }, circleOf('circle', 0, 0, Math.sqrt(12), 'curve-b')]);
    const r = 2 * Math.SQRT2;
    mark(p, id, { name: 'right', x: r, y: 2, text: `(2${ROOT}2, 2)` });
    mark(p, id, { name: 'left', x: -r, y: 2, text: `(-2${ROOT}2, 2)` });
    return finish(p, {
      id,
      title: 'The curve x = 2t, y = t squared and the circle x squared plus y squared equals 12, which meet at two points',
      desc: `A U-shaped curve, x = 2t, y = t^2 for -3 ${LE} t ${LE} 3, with its lowest point at the origin, and a dashed circle x^2 + y^2 = 12 with centre at the origin and radius ${ROOT}12. The curve and the circle meet at two marked points, one on each side of the y-axis: (2${ROOT}2, 2) on the right and (-2${ROOT}2, 2) on the left. Each is at height 2, above the x-axis.`,
    });
  },

  // ---- 7. the path of a ball: x = 12t, y = 16t - 5t^2 for 0 <= t <= 3.2 ----
  'parametric-projectile': () => {
    const id = 'parametric-projectile';
    const p = sketch(id, { xmin: -4, xmax: 44, ymin: -3, ymax: 16, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'x = 12t, y = 16t - 5t^2');
    keyRow(p, id, 1, '', `for 0 ${LE} t ${LE} 3.2`);
    draw(p, id, [{ name: 'c', ...shot, t0: 0, t1: 3.2 }]);
    mark(p, id, { name: 'launch', x: 0, y: 0, text: '(0, 0)' });
    mark(p, id, { name: 'top', x: 19.2, y: 12.8, text: '(19.2, 12.8)' });
    mark(p, id, { name: 'land', x: 38.4, y: 0, text: '(38.4, 0)' });
    return finish(p, {
      id,
      title: 'The path of a ball, x = 12t, y = 16t minus 5t squared, from the launch point to where it lands',
      desc: `The path of a ball for 0 ${LE} t ${LE} 3.2, an arch that starts on the x-axis and comes back down to it. The ball is launched from the marked point (0, 0). The highest point of the path is the marked point (19.2, 12.8). The ball lands at the marked point (38.4, 0). The x-axis is the ground.`,
    });
  },

  // ---- 8. a big wheel: x = 20 sin(12t), y = 25 - 20 cos(12t), t in minutes ----
  'parametric-wheel': () => {
    const id = 'parametric-wheel';
    const p = sketch(id, { xmin: -26, xmax: 26, ymin: -3, ymax: 49, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'x = 20 sin(12t), y = 25 - 20 cos(12t)');
    keyRow(p, id, 1, '', `for 0 ${LE} t ${LE} 30, labels give t`);
    draw(p, id, [{ name: 'c', ...wheel, t0: 0, t1: 30 }]);
    direction(p, id, 'c', [3.75, 11.25, 18.75, 26.25]);
    for (const t of [0, 7.5, 15, 22.5]) mark(p, id, { name: `t${t}`, x: wheel.fx(t), y: wheel.fy(t), text: `${t}` });
    return finish(p, {
      id,
      title: 'A big wheel of radius 20 with its centre 25 above the ground, with the pod at t = 0, 7.5, 15 and 22.5 minutes and arrowheads showing the direction of increasing t',
      desc: `A circle of radius 20 with its centre at (0, 25), above the x-axis, which is the ground. The pod starts at the bottom and moves anticlockwise: four arrowheads on the circle show the direction of increasing t. Four points are marked and labelled with the time t in minutes: 0 at (0, 5), the bottom; 7.5 at (20, 25), the rightmost point; 15 at (0, 45), the top; and 22.5 at (-20, 25), the leftmost point.`,
    });
  },

  // ---- 9. Extra: the ellipse x = 4 cos(t), y = 3 sin(t) ----
  'parametric-ellipse': () => {
    const id = 'parametric-ellipse';
    const p = sketch(id, { xmin: -6, xmax: 6, ymin: -4.5, ymax: 4.5, rows: 2, equal: true });
    keyRow(p, id, 0, '', 'x = 4 cos(t), y = 3 sin(t)');
    keyRow(p, id, 1, '', 'the labels give t');
    draw(p, id, [{ name: 'c', ...ellipse, t0: 0, t1: 360 }]);
    direction(p, id, 'c', [45, 135, 225, 315]);
    for (const t of [0, 90, 180, 270]) mark(p, id, { name: `t${t}`, x: ellipse.fx(t), y: ellipse.fy(t), text: `${t}${DEG}` });
    return finish(p, {
      id,
      title: 'An ellipse, x = 4 cos(t), y = 3 sin(t), 8 wide and 6 tall, with the points for t = 0, 90, 180 and 270 degrees and arrowheads showing the direction of increasing t',
      desc: `An oval curve, an ellipse, drawn from x = 4 cos(t), y = 3 sin(t). It is 8 wide and 6 tall, with its centre at the origin. Four points are marked and labelled with the value of t that gives them: 0${DEG} at (4, 0), the rightmost point; 90${DEG} at (0, 3), the top; 180${DEG} at (-4, 0), the leftmost point; and 270${DEG} at (0, -3), the bottom. Four arrowheads on the ellipse show the direction of increasing t: as t grows, the point moves anticlockwise.`,
    });
  },

  // ---- question figure: a curve and a line, no crossing marked ----
  'parametric-q-curve': () => {
    const id = 'parametric-q-curve';
    const p = sketch(id, { xmin: -9, xmax: 17, ymin: -12, ymax: 14, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'x = 3t - 1, y = t^2 - 4t');
    keyRow(p, id, 1, 'curve-b', 'the line y = x - 9');
    draw(p, id, [{ name: 'c', ...examCurve, t0: -2, t1: 5 }, { name: 'line', fx: (t) => t, fy: (t) => t - 9, t0: -3, t1: 17, cls: 'curve-b' }]);
    return finish(p, {
      id,
      title: 'The curve x = 3t minus 1, y = t squared minus 4t for t from minus 2 to 5, and the line y = x minus 9',
      desc: `The curve x = 3t - 1, y = t^2 - 4t for -2 ${LE} t ${LE} 5, a U-shaped curve, and a dashed straight line y = x - 9 that rises from the lower left to the upper right. The curve and the line cross each other.`,
    });
  },
};
