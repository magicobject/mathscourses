// Figures for The trapezium rule topic page (src/pages/courses/a-level/trapezium-rule.html).
//
// Every curve is drawn FROM the function listed for it in CURVES, every shaded region from the points listed in REGIONS, every
// marked point from ITEMS and every straight piece from SEGS, so a picture cannot disagree with its equation or with the numbers
// on the page. Each picture is a sketch: no grid and no scale numbers. What matters is marked on the picture itself, and the
// words that explain the picture sit in a key above it, so no label sits on a curve.
//
// Placement rules (test/alevel-trapezium-rule.spec.ts reads them back from the drawn SVG):
//   - a label sits as near its own item as the picture allows, and nearer to it than to any other item of the same kind;
//   - a label for a point above the x-axis is above the x-axis, and on the same side of the y-axis as its point;
//   - a label for a point marked on the x-axis (a number such as 0.5) is below the x-axis;
//   - a label for a segment can be told to sit on one side of it (left, right or below), and then it does;
//   - no label touches a curve, a segment, a key line, an axis or another label.
import { clearPlane as plane, label } from '../figure-lib.mjs';

/** The size and range of each picture, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each picture in the order they are drawn: { name, cls, fn, from, to }. */
export const CURVES = {};
/** What is marked on each picture: { name, kind: 'point', x, y, text, below } and { name, kind: 'seg', ..., text, side }. */
export const ITEMS = {};
/** The shaded regions of each picture: { name, pts: [[x, y], ...] } in graph coordinates. */
export const REGIONS = {};

/** The hatched regions of each picture, as { name, pts }: kept apart from REGIONS so the two kinds are checked on their own. */
export const HATCHED = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 52;
const ROW = 46; // the height of one row of the key above the graph
const SAMPLES = 6000; // how finely the placement (and the test) walk along each curve
const CHAR = 14; // the width allowed for one character of a label (the test allows 13, so there is a margin)
const f2 = (n) => (Math.round(n * 100) / 100).toString();

/** What each picture still has to place: its marked points, its labelled segments, and the boxes already taken. */
const PENDING = {};

/** A plane with no grid and no scale numbers, and a key above it of `rows` lines. */
function sketch(id, { xmin, xmax, ymin, ymax, rows = 2, height = 520 }) {
  const top = 64 + ROW * (rows - 1) + 46;
  GEOM[id] = { width: W, height, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  REGIONS[id] = [];
  HATCHED[id] = [];
  PENDING[id] = { points: [], segs: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height, top, xmin, xmax, ymin, ymax });
}

/** A key row: a sample of how a curve is drawn (or a swatch of the shading), then what it is. */
function keyRow(p, id, row, cls, text) {
  const y = 40 + ROW * row;
  if (cls === 'shade') p.raw(`<rect class="shade" x="${LEFT}" y="${y - 24}" width="56" height="24"/>`);
  else if (cls === 'shade-hatch') p.raw(`<rect class="shade-hatch" fill="url(#hatch)" x="${LEFT}" y="${y - 24}" width="56" height="24"/>`);
  else p.raw(`<line class="${cls}" x1="${LEFT}" y1="${y - 8}" x2="${LEFT + 56}" y2="${y - 8}"/>`);
  p.note(LEFT + 72, y, text, { cls: 'alt' });
  PENDING[id].taken.push({ x0: LEFT + 72, x1: LEFT + 72 + text.length * CHAR, y0: y - 26, y1: y + 8 });
}

/** Draw curves from their functions, and remember them for the test. */
function draw(p, id, curves) {
  for (const c of curves) {
    const g = GEOM[id];
    const from = c.from ?? g.xmin;
    const to = c.to ?? g.xmax;
    CURVES[id].push({ name: c.name, cls: c.cls ?? 'curve', fn: c.fn, from, to });
    p.curve(c.fn, { cls: c.cls ?? 'curve', from, to, samples: 360 });
  }
}

/** A shaded region, drawn before the curves so the outline stays on top. */
function region(p, id, { name, pts }) {
  REGIONS[id].push({ name, pts });
  p.raw(`<polygon class="shade" points="${pts.map(([x, y]) => `${f2(p.X(x))},${f2(p.Y(y))}`).join(' ')}"/>`);
}

/** A hatched region, for pieces that must look different from the shaded ones without relying on colour. */
function hatched(p, id, { name, pts }) {
  HATCHED[id].push({ name, pts });
  p.raw(`<polygon class="shade-hatch" fill="url(#hatch)" points="${pts.map(([x, y]) => `${f2(p.X(x))},${f2(p.Y(y))}`).join(' ')}"/>`);
}

/** Words placed by hand at graph coordinates, centred, which the placed labels then keep clear of. */
function words(p, id, x, y, text) {
  const half = (text.length * CHAR) / 2;
  p.note(p.X(x), p.Y(y), text, { cls: 'alt', anchor: 'middle' });
  PENDING[id].taken.push({ x0: p.X(x) - half, x1: p.X(x) + half, y0: p.Y(y) - 26, y1: p.Y(y) + 8 });
}

/**
 * A marked point. Its label is placed by finish(): `below` puts it under the x-axis (for a number marked on the axis), and
 * `above` puts it above the x-axis and right of the y-axis (for a height that sits at the origin).
 */
function mark(p, id, { name, x, y, text, below = false, above = false }) {
  ITEMS[id].push({ name, kind: 'point', x, y, text, below, above });
  PENDING[id].points.push({ name, x, y, text, below, above });
}

/** A straight segment: a solid `line` (a chord or a side) or a dashed `guide` (an ordinate). An empty text means no label. */
function seg(p, id, { name, x1, y1, x2, y2, text = '', cls = 'line', side = '' }) {
  ITEMS[id].push({ name, kind: 'seg', x1, y1, x2, y2, text, cls, side });
  p.line(x1, y1, x2, y2, { cls, clip: false });
  PENDING[id].segs.push({ name, x1, y1, x2, y2, text, side });
}

/** The distance from the pixel (qx, qy) to the segment from (ax, ay) to (bx, by). */
function distToSeg(qx, qy, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((qx - ax) * dx + (qy - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(qx - (ax + t * dx), qy - (ay + t * dy));
}

/**
 * Place every label. A label is a box (14px a character, 34px tall) that must: stay inside the picture; keep clear of every
 * curve, segment, key line and other label; stay off every marker; sit on its own side of the axes (and of its segment, when
 * told); and sit nearer its own item than any other. Candidates are tried from the closest to the item outwards.
 */
function place(p, id) {
  const g = GEOM[id];
  const { points, segs, taken } = PENDING[id];
  const px = (x) => p.X(x);
  const py = (y) => p.Y(y);
  const dots = [];
  for (const c of CURVES[id]) {
    for (let i = 0; i <= SAMPLES; i += 1) {
      const x = g.xmin + ((g.xmax - g.xmin) * i) / SAMPLES;
      if (x < c.from || x > c.to) continue;
      const y = c.fn(x);
      if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
      dots.push([px(x), py(y)]);
    }
  }
  for (const s of segs) {
    for (let i = 0; i <= 200; i += 1) dots.push([px(s.x1 + ((s.x2 - s.x1) * i) / 200), py(s.y1 + ((s.y2 - s.y1) * i) / 200)]);
  }
  // the axes are thin boxes that no label may touch, and so are the two axis letters
  taken.push({ x0: px(g.xmin), x1: px(g.xmax) + 12, y0: py(0) - 3, y1: py(0) + 3 });
  taken.push({ x0: px(0) - 3, x1: px(0) + 3, y0: py(g.ymax) - 12, y1: py(g.ymin) });
  taken.push({ x0: px(g.xmax) + 8, x1: px(g.xmax) + 40, y0: py(0) - 20, y1: py(0) + 20 });
  taken.push({ x0: px(0) - 16, x1: px(0) + 16, y0: py(g.ymax) - 50, y1: py(g.ymax) - 6 });
  const circles = points.map((q) => ({ name: q.name, cx: px(q.x), cy: py(q.y) }));
  const axisY = py(0);
  const axisX = px(0);
  // the side each label must be on
  const sideOk = (own, cx, cy) => {
    if (own.point) {
      const q = points.find((v) => v.name === own.name);
      if (q.below) return cy > axisY + 6;
      if (q.above && (cy > axisY - 6 || cx < axisX + 6)) return false;
      if (q.y > 1e-9 && cy > axisY - 6) return false;
      if (q.y < -1e-9 && cy < axisY + 6) return false;
      if (q.x > 1e-9 && cx < axisX + 6) return false;
      if (q.x < -1e-9 && cx > axisX - 6) return false;
      return true;
    }
    const s = segs.find((v) => v.name === own.name);
    if (s.side === 'below') return cy > axisY + 6;
    if (s.side === 'left') return cx < Math.min(px(s.x1), px(s.x2)) - 4;
    if (s.side === 'right') return cx > Math.max(px(s.x1), px(s.x2)) + 4;
    return true;
  };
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
    if (!sideOk(own, b.cx, b.cy)) return no('side');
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
    const dys = [-16, -22, -30, -40, -52, -66, -82, -98, -114, -130, 4, 10, 16, 22, 28, 34, 40, 46, 54, 64, 76, 90, 106, 124];
    for (const [anchor, dxs] of [['start', [16, 22, 30, 40, 52, 66, 84, 104, 126, 150]], ['end', [-16, -22, -30, -40, -52, -66, -84, -104, -126, -150]], ['middle', [0, -20, 20, -40, 40]]]) {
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

/** Labels get a halo in the page colour, so a label that crosses an axis or a guide stays readable. */
const finish = (p, meta) => {
  place(p, meta.id);
  return p.svg(meta).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');
};

// ---- the functions each picture is drawn from (the test holds its own copy of these) ----
const sq = (x) => x * x;
const hump = (x) => 4 * x - x * x;
const cube = (x) => x * x * x;
const bell = (x) => 1 / (1 + x * x);
const recip = (x) => 1 / x;
const t3 = (v) => (Math.round(v * 1000) / 1000).toString();

/** The trapezia of y = fn(x) from a to b with n strips: the polygon under the chords. */
const trapeziaPolygon = (fn, a, b, n) => {
  const h = (b - a) / n;
  const tops = Array.from({ length: n + 1 }, (_, i) => [a + i * h, fn(a + i * h)]);
  return [[a, 0], ...tops, [b, 0]];
};
/** The thin piece between each chord and the curve, one polygon for each strip. */
const gapPolygons = (fn, a, b, n, steps = 60) => {
  const h = (b - a) / n;
  return Array.from({ length: n }, (_, k) => {
    const x0 = a + k * h;
    const x1 = x0 + h;
    const chord = [[x0, fn(x0)], [x1, fn(x1)]];
    const curve = Array.from({ length: steps + 1 }, (__, i) => { const x = x1 - (h * i) / steps; return [x, fn(x)]; });
    return [...chord, ...curve.slice(1, -1)];
  });
};

export const FIGURES = {
  // ---- 1. y = x^2 from 0 to 2 cut into four trapezia ----
  'trapezium-rule-strips': () => {
    const id = 'trapezium-rule-strips';
    const p = sketch(id, { xmin: -0.35, xmax: 2.3, ymin: -0.9, ymax: 4.7, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'The curve y = x^2');
    keyRow(p, id, 1, 'shade', 'Shaded: the 4 trapezia');
    region(p, id, { name: 'trapezia', pts: trapeziaPolygon(sq, 0, 2, 4) });
    draw(p, id, [{ name: 'f', fn: sq, from: 0, to: 2 }]);
    for (let r = 1; r <= 4; r += 1) {
      const x = r * 0.5;
      seg(p, id, { name: `o${r}`, x1: x, y1: 0, x2: x, y2: sq(x), cls: 'guide' });
      seg(p, id, { name: `c${r}`, x1: x - 0.5, y1: sq(x - 0.5), x2: x, y2: sq(x) });
    }
    for (let r = 0; r <= 4; r += 1) mark(p, id, { name: `y${r}`, x: r * 0.5, y: sq(r * 0.5), text: `y_${r}`, above: r === 0 });
    for (let r = 1; r <= 4; r += 1) mark(p, id, { name: `x${r}`, x: r * 0.5, y: 0, text: String(r * 0.5), below: true });
    return finish(p, {
      id,
      title: 'The curve y = x squared from 0 to 2, with the area under it cut into four equal strips, each topped by a straight line',
      desc: `The curve y = x squared from x = 0 to x = 2, rising from the origin. Four vertical dashed lines stand on the x-axis at x = 0.5, 1, 1.5 and 2, labelled 0.5, 1, 1.5 and 2. Five points are marked on the curve and labelled y_0 to y_4: y_0 at the origin (0, 0), y_1 at (0.5, 0.25), y_2 at (1, 1), y_3 at (1.5, 2.25) and y_4 at (2, 4). Straight lines join each point to the next, and the four trapezia under those lines are shaded. Each strip is 0.5 wide.`,
    });
  },

  // ---- 2. one trapezium: the area of one strip ----
  'trapezium-rule-one': () => {
    const id = 'trapezium-rule-one';
    const p = sketch(id, { xmin: -0.3, xmax: 2.3, ymin: -0.7, ymax: 3.1, rows: 1, height: 500 });
    keyRow(p, id, 0, 'shade', 'One trapezium: its area is 0.8125');
    region(p, id, { name: 'strip', pts: [[1, 0], [1.5, 0], [1.5, 2.25], [1, 1]] });
    seg(p, id, { name: 'base', x1: 1, y1: 0, x2: 1.5, y2: 0, text: 'h = 0.5', side: 'below' });
    seg(p, id, { name: 'left', x1: 1, y1: 0, x2: 1, y2: 1, text: 'y_2 = 1', side: 'left' });
    seg(p, id, { name: 'right', x1: 1.5, y1: 0, x2: 1.5, y2: 2.25, text: 'y_3 = 2.25', side: 'right' });
    seg(p, id, { name: 'top', x1: 1, y1: 1, x2: 1.5, y2: 2.25 });
    return finish(p, {
      id,
      title: 'One trapezium standing on the x-axis, with parallel sides 1 and 2.25 and width 0.5',
      desc: 'A single shaded trapezium standing on the x-axis between x = 1 and x = 1.5. Its two parallel sides are vertical. The left side has height 1, labelled y_2 = 1. The right side has height 2.25, labelled y_3 = 2.25. The base on the x-axis is 0.5 wide, labelled h = 0.5. The top is a straight line from (1, 1) to (1.5, 2.25).',
    });
  },

  // ---- 3. a curve that bends upwards: the chords lie above it ----
  'trapezium-rule-over': () => {
    const id = 'trapezium-rule-over';
    const p = sketch(id, { xmin: -0.5, xmax: 4.6, ymin: -2.6, ymax: 18, rows: 3, height: 580 });
    keyRow(p, id, 0, 'curve', 'The curve y = x^2');
    keyRow(p, id, 1, 'line', 'The straight tops of the trapezia');
    keyRow(p, id, 2, 'shade', 'Shaded: extra area added');
    for (const [k, pts] of gapPolygons(sq, 0, 4, 2).entries()) region(p, id, { name: `gap${k + 1}`, pts });
    draw(p, id, [{ name: 'f', fn: sq, from: 0, to: 4 }]);
    seg(p, id, { name: 'c1', x1: 0, y1: 0, x2: 2, y2: 4 });
    seg(p, id, { name: 'c2', x1: 2, y1: 4, x2: 4, y2: 16 });
    seg(p, id, { name: 'o1', x1: 2, y1: 0, x2: 2, y2: 4, cls: 'guide' });
    seg(p, id, { name: 'o2', x1: 4, y1: 0, x2: 4, y2: 16, cls: 'guide' });
    mark(p, id, { name: 'p1', x: 2, y: 4, text: '(2, 4)' });
    mark(p, id, { name: 'p2', x: 4, y: 16, text: '(4, 16)' });
    mark(p, id, { name: 'a1', x: 2, y: 0, text: '2', below: true });
    mark(p, id, { name: 'a2', x: 4, y: 0, text: '4', below: true });
    return finish(p, {
      id,
      title: 'The curve y = x squared from 0 to 4 with two straight tops that lie above the curve',
      desc: 'The curve y = x squared from x = 0 to x = 4, bending upwards. Two straight lines join the points (0, 0) to (2, 4) and (2, 4) to (4, 16), the tops of two trapezia. Each straight line lies above the curve between its ends. The thin pieces between each line and the curve are shaded. The marked points (2, 4) and (4, 16) are on the curve, with dashed vertical lines down to the x-axis at 2 and 4, labelled 2 and 4.',
    });
  },

  // ---- 4. a curve that bends downwards: the chords lie below it ----
  'trapezium-rule-under': () => {
    const id = 'trapezium-rule-under';
    const p = sketch(id, { xmin: -0.5, xmax: 4.6, ymin: -1.2, ymax: 5.4, rows: 3, height: 520 });
    keyRow(p, id, 0, 'curve', 'The curve y = 4x - x^2');
    keyRow(p, id, 1, 'line', 'The straight tops of the trapezia');
    keyRow(p, id, 2, 'shade', 'Shaded: area that is missed');
    for (const [k, pts] of gapPolygons(hump, 0, 4, 2).entries()) region(p, id, { name: `gap${k + 1}`, pts });
    draw(p, id, [{ name: 'f', fn: hump, from: 0, to: 4 }]);
    seg(p, id, { name: 'c1', x1: 0, y1: 0, x2: 2, y2: 4 });
    seg(p, id, { name: 'c2', x1: 2, y1: 4, x2: 4, y2: 0 });
    seg(p, id, { name: 'o1', x1: 2, y1: 0, x2: 2, y2: 4, cls: 'guide' });
    mark(p, id, { name: 'p1', x: 2, y: 4, text: '(2, 4)' });
    mark(p, id, { name: 'a1', x: 2, y: 0, text: '2', below: true });
    mark(p, id, { name: 'a2', x: 4, y: 0, text: '4', below: true });
    return finish(p, {
      id,
      title: 'The curve y = 4x minus x squared from 0 to 4 with two straight tops that lie below the curve',
      desc: 'The curve y = 4x - x squared from x = 0 to x = 4, bending downwards like a hill with its top at (2, 4). Two straight lines join the points (0, 0) to (2, 4) and (2, 4) to (4, 0), the tops of two trapezia. Each straight line lies below the curve between its ends. The thin pieces between each line and the curve are shaded. The marked point (2, 4) is on the curve, with a dashed vertical line down to the x-axis at 2. The numbers 2 and 4 are marked on the x-axis.',
    });
  },

  // ---- 5. inner rectangles: below the curve ----
  'trapezium-rule-inner': () => {
    const id = 'trapezium-rule-inner';
    const p = sketch(id, { xmin: -0.35, xmax: 2.3, ymin: -0.9, ymax: 4.7, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'The curve y = x^2');
    keyRow(p, id, 1, 'shade', 'Shaded: 4 left-hand rectangles');
    const pts = [[0, 0]];
    for (let k = 0; k < 4; k += 1) pts.push([k * 0.5, sq(k * 0.5)], [(k + 1) * 0.5, sq(k * 0.5)]);
    pts.push([2, 0]);
    region(p, id, { name: 'inner', pts });
    draw(p, id, [{ name: 'f', fn: sq, from: 0, to: 2 }]);
    for (let k = 0; k < 4; k += 1) mark(p, id, { name: `y${k}`, x: k * 0.5, y: sq(k * 0.5), text: `y_${k}`, above: k === 0 });
    for (let k = 1; k <= 4; k += 1) mark(p, id, { name: `x${k}`, x: k * 0.5, y: 0, text: String(k * 0.5), below: true });
    return finish(p, {
      id,
      title: 'The curve y = x squared from 0 to 2 with four rectangles that fit under the curve, each as high as the curve at its left-hand side',
      desc: 'The curve y = x squared from x = 0 to x = 2, rising from the origin. Four shaded rectangles stand on the x-axis, each 0.5 wide, between x = 0 and x = 2. The top left corner of each rectangle is on the curve and labelled y_0 to y_3: y_0 at the origin (0, 0), y_1 at (0.5, 0.25), y_2 at (1, 1) and y_3 at (1.5, 2.25). Each rectangle lies under the curve. The first rectangle has height y_0 = 0, so it has no area. The numbers 0.5, 1, 1.5 and 2 are marked on the x-axis.',
    });
  },

  // ---- 6. outer rectangles: above the curve ----
  'trapezium-rule-outer': () => {
    const id = 'trapezium-rule-outer';
    const p = sketch(id, { xmin: -0.35, xmax: 2.3, ymin: -0.9, ymax: 4.7, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'The curve y = x^2');
    keyRow(p, id, 1, 'shade', 'Shaded: 4 right-hand rectangles');
    const pts = [[0, 0]];
    for (let k = 0; k < 4; k += 1) pts.push([k * 0.5, sq((k + 1) * 0.5)], [(k + 1) * 0.5, sq((k + 1) * 0.5)]);
    pts.push([2, 0]);
    region(p, id, { name: 'outer', pts });
    draw(p, id, [{ name: 'f', fn: sq, from: 0, to: 2 }]);
    for (let k = 1; k <= 4; k += 1) mark(p, id, { name: `y${k}`, x: k * 0.5, y: sq(k * 0.5), text: `y_${k}` });
    for (let k = 1; k <= 4; k += 1) mark(p, id, { name: `x${k}`, x: k * 0.5, y: 0, text: String(k * 0.5), below: true });
    return finish(p, {
      id,
      title: 'The curve y = x squared from 0 to 2 with four rectangles that stand over the curve, each as high as the curve at its right-hand side',
      desc: 'The curve y = x squared from x = 0 to x = 2, rising from the origin. Four shaded rectangles stand on the x-axis, each 0.5 wide, between x = 0 and x = 2. The top right corner of each rectangle is on the curve and labelled y_1 to y_4: y_1 at (0.5, 0.25), y_2 at (1, 1), y_3 at (1.5, 2.25) and y_4 at (2, 4). Each rectangle reaches above the curve. The numbers 0.5, 1, 1.5 and 2 are marked on the x-axis.',
    });
  },

  // ---- 4. a curve that bends both ways: one chord under it, the next over it ----
  'trapezium-rule-both': () => {
    const id = 'trapezium-rule-both';
    const p = sketch(id, { xmin: -0.3, xmax: 2.3, ymin: -0.28, ymax: 1.45, rows: 3, height: 600 });
    keyRow(p, id, 0, 'curve', 'The curve y = 1/(1 + x^2)');
    keyRow(p, id, 1, 'line', 'The straight tops of the trapezia');
    keyRow(p, id, 2, 'shade', 'Shaded: between top and curve');
    for (const [k, pts] of gapPolygons(bell, 0, 2, 2).entries()) region(p, id, { name: `gap${k + 1}`, pts });
    draw(p, id, [{ name: 'f', fn: bell, from: 0, to: 2 }]);
    seg(p, id, { name: 'c1', x1: 0, y1: 1, x2: 1, y2: 0.5 });
    seg(p, id, { name: 'c2', x1: 1, y1: 0.5, x2: 2, y2: 0.2 });
    seg(p, id, { name: 'turn', x1: 0.577, y1: 0, x2: 0.577, y2: 1.2, text: 'x = 0.577', cls: 'guide' });
    words(p, id, 0.3, 0.45, 'bends');
    words(p, id, 0.3, 0.25, 'down');
    words(p, id, 1.6, 0.9, 'bends up');
    mark(p, id, { name: 'p0', x: 0, y: 1, text: '(0, 1)', above: true });
    mark(p, id, { name: 'p1', x: 1, y: 0.5, text: '(1, 0.5)' });
    mark(p, id, { name: 'p2', x: 2, y: 0.2, text: '(2, 0.2)' });
    mark(p, id, { name: 'a1', x: 1, y: 0, text: '1', below: true });
    mark(p, id, { name: 'a2', x: 2, y: 0, text: '2', below: true });
    return finish(p, {
      id,
      title: 'The curve y = 1 over (1 + x squared) from 0 to 2, which bends downwards and then upwards, with two straight tops',
      desc: 'The curve y = 1/(1 + x^2) falls from (0, 1) through (1, 0.5) to (2, 0.2). A dashed vertical line at x = 0.577 marks where it changes from bending downwards to bending upwards. Two straight lines join (0, 1) to (1, 0.5) and (1, 0.5) to (2, 0.2). The first lies under the curve and the second lies over it. The thin pieces between the lines and the curve are shaded. The numbers 1 and 2 are marked on the x-axis.',
    });
  },

  // ---- 4. a curve below the x-axis: the trapezia hang from the axis ----
  'trapezium-rule-below': () => {
    const id = 'trapezium-rule-below';
    const p = sketch(id, { xmin: -0.3, xmax: 2.5, ymin: -10.2, ymax: 1.4, rows: 4, height: 740 });
    keyRow(p, id, 0, 'curve', 'The curve y = x^2 - 9');
    keyRow(p, id, 1, 'line', 'The straight tops of the trapezia');
    keyRow(p, id, 2, 'shade', 'Shaded: the two trapezia');
    keyRow(p, id, 3, 'shade-hatch', 'Hatched: left out by the trapezia');
    const fall = (x) => x * x - 9;
    region(p, id, { name: 'trapezia', pts: trapeziaPolygon(fall, 0, 2, 2) });
    for (const [k, pts] of gapPolygons(fall, 0, 2, 2).entries()) hatched(p, id, { name: `gap${k + 1}`, pts });
    draw(p, id, [{ name: 'f', fn: fall, from: 0, to: 2 }]);
    seg(p, id, { name: 'c1', x1: 0, y1: -9, x2: 1, y2: -8 });
    seg(p, id, { name: 'c2', x1: 1, y1: -8, x2: 2, y2: -5 });
    seg(p, id, { name: 'o1', x1: 1, y1: 0, x2: 1, y2: -8, cls: 'guide' });
    seg(p, id, { name: 'o2', x1: 2, y1: 0, x2: 2, y2: -5, cls: 'guide' });
    mark(p, id, { name: 'p0', x: 0, y: -9, text: '(0, -9)' });
    mark(p, id, { name: 'p1', x: 1, y: -8, text: '(1, -8)' });
    mark(p, id, { name: 'p2', x: 2, y: -5, text: '(2, -5)' });
    return finish(p, {
      id,
      title: 'The curve y = x squared minus 9 from 0 to 2, below the x-axis, with two trapezia hanging from the axis',
      desc: 'The curve y = x^2 - 9 from x = 0 to x = 2 lies below the x-axis. Its points (0, -9), (1, -8) and (2, -5) are marked. Two straight lines join them. The two trapezia between the x-axis and these lines are shaded. Each straight line lies above the curve, so a thin hatched piece between each line and the curve is left out of its trapezium.',
    });
  },

  // ---- 5. a curve that falls: the left-hand rectangles are the tall ones ----
  'trapezium-rule-falls': () => {
    const id = 'trapezium-rule-falls';
    const p = sketch(id, { xmin: -0.25, xmax: 3.45, ymin: -0.22, ymax: 1.3, rows: 3, height: 600 });
    keyRow(p, id, 0, 'curve', 'The curve y = 1/x');
    keyRow(p, id, 1, 'shade', 'Shaded: left-hand rectangles');
    keyRow(p, id, 2, 'shade-hatch', 'Hatched: right-hand rectangles');
    const stairs = (side) => {
      const pts = [[1, 0]];
      for (let k = 0; k < 4; k += 1) { const x = 1 + k * 0.5; const height = recip(x + side * 0.5); pts.push([x, height], [x + 0.5, height]); }
      pts.push([3, 0]);
      return pts;
    };
    region(p, id, { name: 'left', pts: stairs(0) });
    hatched(p, id, { name: 'right', pts: stairs(1) });
    draw(p, id, [{ name: 'f', fn: recip, from: 1, to: 3 }]);
    for (let k = 0; k <= 4; k += 1) mark(p, id, { name: `y${k}`, x: 1 + k * 0.5, y: recip(1 + k * 0.5), text: `y_${k}` });
    for (let k = 0; k <= 4; k += 1) mark(p, id, { name: `x${k}`, x: 1 + k * 0.5, y: 0, text: String(1 + k * 0.5), below: true });
    return finish(p, {
      id,
      title: 'The curve y = 1 over x from 1 to 3 with four left-hand rectangles over it and four right-hand rectangles under it',
      desc: 'The curve y = 1/x falls from x = 1 to x = 3. Five points are marked on it: y_0 at (1, 1), y_1 at (1.5, 0.667), y_2 at (2, 0.5), y_3 at (2.5, 0.4) and y_4 at (3, 0.333). Each strip is 0.5 wide. The shaded left-hand rectangles reach above the curve. The hatched right-hand rectangles fit under it. The numbers 1, 1.5, 2, 2.5 and 3 are marked on the x-axis.',
    });
  },

  // ---- 6. the gaps shrink as the strips are halved ----
  ...Object.fromEntries([[2, '0.3333'], [4, '0.0833'], [8, '0.0208']].map(([n, error]) => [`trapezium-rule-error-${n}`, () => {
    const id = `trapezium-rule-error-${n}`;
    const p = sketch(id, { xmin: -0.35, xmax: 2.3, ymin: -0.9, ymax: 4.7, rows: 3, height: 600 });
    keyRow(p, id, 0, 'curve', `The curve y = x^2, ${n} strips`);
    keyRow(p, id, 1, 'line', 'The straight tops of the trapezia');
    keyRow(p, id, 2, 'shade', `Shaded: the error, ${error}`);
    for (const [k, pts] of gapPolygons(sq, 0, 2, n).entries()) region(p, id, { name: `gap${k + 1}`, pts });
    draw(p, id, [{ name: 'f', fn: sq, from: 0, to: 2 }]);
    const h = 2 / n;
    for (let r = 1; r <= n; r += 1) {
      const x = r * h;
      seg(p, id, { name: `o${r}`, x1: x, y1: 0, x2: x, y2: sq(x), cls: 'guide' });
      seg(p, id, { name: `c${r}`, x1: x - h, y1: sq(x - h), x2: x, y2: sq(x) });
    }
    mark(p, id, { name: 'a1', x: 1, y: 0, text: '1', below: true });
    mark(p, id, { name: 'a2', x: 2, y: 0, text: '2', below: true });
    return finish(p, {
      id,
      title: `The curve y = x squared from 0 to 2 with ${n} strips, the gaps between the straight tops and the curve shaded`,
      desc: `The curve y = x squared from x = 0 to x = 2, cut into ${n} equal strips, each topped by a straight line. The thin pieces between the straight lines and the curve are shaded. Together they are the error of the estimate, ${error}. The numbers 1 and 2 are marked on the x-axis.`,
    });
  }])),

  // ---- question figure: ln x with four strips marked (the numbers are asked for in the question) ----
  'trapezium-rule-q-ln': () => {
    const id = 'trapezium-rule-q-ln';
    const p = sketch(id, { xmin: -0.3, xmax: 3.5, ymin: -0.45, ymax: 1.5, rows: 2, height: 520 });
    keyRow(p, id, 0, 'curve', 'The curve y = ln x');
    keyRow(p, id, 1, 'shade', 'Shaded: the area to estimate');
    region(p, id, { name: 'area', pts: [[1, 0], ...Array.from({ length: 121 }, (_, i) => [1 + (2 * i) / 120, Math.log(1 + (2 * i) / 120)]), [3, 0]] });
    draw(p, id, [{ name: 'f', fn: Math.log, from: 0.65, to: 3.3 }]);
    for (const x of [1.5, 2, 2.5]) seg(p, id, { name: `o${x}`, x1: x, y1: 0, x2: x, y2: Math.log(x), cls: 'guide' });
    mark(p, id, { name: 'a1', x: 1, y: 0, text: '1', below: true });
    mark(p, id, { name: 'a3', x: 3, y: 0, text: '3', below: true });
    return finish(p, {
      id,
      title: 'The curve y = ln x with the area under it from x = 1 to x = 3 shaded and cut into strips',
      desc: 'The curve y = ln x, rising slowly from the x-axis at x = 1. The area under the curve between x = 1 and x = 3 is shaded, and cut into four equal strips by three dashed vertical lines. The marked points (1, 0) and (3, 0) are on the x-axis, labelled 1 and 3.',
    });
  },

  // ---- question figure: a curve and a line enclose the region S ----
  'trapezium-rule-q-region': () => {
    const id = 'trapezium-rule-q-region';
    const p = sketch(id, { xmin: -0.3, xmax: 2.6, ymin: -1.2, ymax: 11, rows: 3, height: 560 });
    keyRow(p, id, 0, 'curve', 'The curve y = x^3');
    keyRow(p, id, 1, 'curve-b', 'The line y = 4x');
    keyRow(p, id, 2, 'shade', 'Shaded: the region S');
    const pts = [];
    for (let i = 0; i <= 120; i += 1) { const x = (2 * i) / 120; pts.push([x, 4 * x]); }
    for (let i = 120; i >= 0; i -= 1) { const x = (2 * i) / 120; pts.push([x, cube(x)]); }
    region(p, id, { name: 'R', pts });
    draw(p, id, [{ name: 'cube', fn: cube, from: 0, to: 2.2 }, { name: 'line', cls: 'curve-b', fn: (x) => 4 * x, from: 0, to: 2.2 }]);
    return finish(p, {
      id,
      title: 'The curve y = x cubed and the straight line y = 4x, which enclose a shaded region S',
      desc: 'The curve y = x cubed and the straight line y = 4x, which is dashed. Both start at the origin and rise to the right. They cross at the origin and again at the right-hand end of the shaded region S. Between the two crossing points the line is above the curve, and the region S lies between them. The curve climbs more steeply than the line after the second crossing point.',
    });
  },
};

void t3;
