// Figures for the Addition formulae, double angles and the R-form topic page
// (src/pages/courses/a-level/trig-compound.html).
//
// Every curve is drawn FROM the function listed for it in CURVES, and every marked point, segment and guide line is drawn
// from the numbers listed in ITEMS, so a picture cannot disagree with its equation. Each picture is a sketch: no grid and no
// scale numbers. What matters is marked on the picture itself, with its coordinates. The equation of each curve sits in a
// key above the graph, so no label sits on a curve. A horizontal line that stands for the right-hand side of an equation
// is a dashed guide with its equation written beside it.
//
// All angles are in degrees, as in the lessons. The pictures of triangles and circles use the same scale on both axes, so
// a right angle looks like one and a circle is round.
//
// test/alevel-trig-compound.spec.ts reads GEOM, CURVES and ITEMS to check each curve, each marked point, each segment and
// each guide line against the page's own numbers, and checks that every label is nearest its own item.
import { clearPlane as plane, label } from '../figure-lib.mjs';

const DEG = String.fromCharCode(0xb0); // kept out of the source so the file stays plain ASCII
const ALPHA = String.fromCharCode(0x3b1);
const MINUS = String.fromCharCode(0x2212);

/** The size and range of each picture, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each picture in the order they are drawn: { name, cls, fn, from, to }. An arc of a circle also records { arc: { r, a0, a1 } }. */
export const CURVES = {};
/** What is marked on each picture: { name, kind: 'point', x, y, text }, { name, kind: 'hline', y, text }, { name, kind: 'vline', x, text }, { name, kind: 'seg', x1, y1, x2, y2, text } or { name, kind: 'tag', x, y, text }. */
export const ITEMS = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 52;
const ROW = 46; // the height of one row of the key above the graph
const SAMPLES = 6000; // how finely the placement (and the test) walk along each curve
const CHAR = 14; // the width allowed for one character of a label (the test allows 13, so there is a margin)
const f2 = (n) => (Math.round(n * 100) / 100).toString();

/** What each picture still has to place: its marked points, its guide-line labels, its segment labels, and the boxes already taken. */
const PENDING = {};

/** A plane with no grid and no scale numbers, and a key above it of `rows` lines. `height` is fixed, or worked out from `equal`. */
function sketch(id, { xmin, xmax, ymin, ymax, rows = 2, height, equal = false, ylabel = 'y' }) {
  const top = 64 + ROW * (rows - 1) + 46;
  const plotW = W - LEFT - RIGHT;
  const h = height ? height : equal ? Math.round(top + BOTTOM + (plotW * (ymax - ymin)) / (xmax - xmin)) : 520;
  GEOM[id] = { width: W, height: h, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { points: [], levels: [], vlevels: [], segs: [], tags: [], ghosts: [], taken: [] };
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

/** Draw curves from their functions, and remember them for the test. */
function draw(p, id, curves) {
  for (const c of curves) {
    const g = GEOM[id];
    const from = c.from ?? g.xmin;
    const to = c.to ?? g.xmax;
    CURVES[id].push({ name: c.name, cls: c.cls ?? 'curve', fn: c.fn, from, to, ...(c.arc ? { arc: c.arc } : {}) });
    p.curve(c.fn, { cls: c.cls ?? 'curve', from, to, samples: c.arc ? 600 : 360 });
  }
}

const upperArc = (r) => (x) => Math.sqrt(Math.max(0, r * r - x * x));
/** The arc of the circle of radius r about the origin from angle a0 to angle a1 (0 <= a0 < a1 <= pi), as a function of x. */
const arcOf = (name, r, a0, a1, cls = 'curve') => ({ name, cls, fn: upperArc(r), from: r * Math.cos(a1), to: r * Math.cos(a0), arc: { r, a0, a1 } });

/** A marked point. Its label is placed by finish(), at the nearest spot that is clear of every curve and every other label. An empty text means a dot with no label. */
function mark(p, id, { name, x, y, text }) {
  ITEMS[id].push({ name, kind: 'point', x, y, text });
  PENDING[id].points.push({ name, x, y, text });
}

/** A short label (such as the angle) placed inside the picture near the graph position (x, y). */
function tag(p, id, { name, x, y, text }) {
  ITEMS[id].push({ name, kind: 'tag', x, y, text });
  PENDING[id].tags.push({ name, x, y, text });
}

/** A dashed line across the picture at height y (the right-hand side of an equation). Its equation is written beside it, near `at`. */
function level(p, id, { name, y, text, at }) {
  ITEMS[id].push({ name, kind: 'hline', y, text });
  p.hline(y);
  PENDING[id].levels.push({ name, y, text, at });
}

/** A dashed vertical line across the picture at x (an asymptote). Its equation is written beside it, near the height `at`. */
function vlevel(p, id, { name, x, text, at }) {
  ITEMS[id].push({ name, kind: 'vline', x, text });
  p.vline(x);
  PENDING[id].vlevels.push({ name, x, text, at });
}

/** A straight segment, drawn as a solid line, with a tag (a short label such as "4") placed beside it. An empty text means no label. */
function seg(p, id, { name, x1, y1, x2, y2, text = '' }) {
  ITEMS[id].push({ name, kind: 'seg', x1, y1, x2, y2, text });
  p.line(x1, y1, x2, y2, { cls: 'line', clip: false });
  PENDING[id].segs.push({ name, x1, y1, x2, y2, text });
}

/** A dashed guide from one point to another: it carries no label, and no other label may touch it. */
function dashed(p, id, { x1, y1, x2, y2 }) {
  PENDING[id].ghosts.push({ x1, y1, x2, y2 });
  p.line(x1, y1, x2, y2, { cls: 'guide', clip: false });
}

/** Where something was before a turn: a faint dotted line (no label may touch it). */
function ghost(p, id, x1, y1, x2, y2) {
  PENDING[id].ghosts.push({ x1, y1, x2, y2 });
  p.raw(`<line class="guide-dot" x1="${f2(p.X(x1))}" y1="${f2(p.Y(y1))}" x2="${f2(p.X(x2))}" y2="${f2(p.Y(y2))}"/>`);
}

/** The two pictures of the cos(A - B) proof share one range, so the circle and the chord PQ are drawn the same size. */
const PROOF = { xmin: -0.2, xmax: 2.1, ymin: -0.3, ymax: 1.3, rows: 2, equal: true };
const onCircle = (angle, r = 1) => [r * Math.cos(angle), r * Math.sin(angle)];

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
  const { points, levels, vlevels, segs, tags, ghosts, taken } = PENDING[id];
  const px = (x) => p.X(x);
  const py = (y) => p.Y(y);
  // the drawn curves and segments as pixel points, as the test samples them
  const dots = [];
  for (const c of CURVES[id]) {
    if (c.arc) {
      for (let i = 0; i <= SAMPLES; i += 1) {
        const a = c.arc.a0 + ((c.arc.a1 - c.arc.a0) * i) / SAMPLES;
        dots.push([px(c.arc.r * Math.cos(a)), py(c.arc.r * Math.sin(a))]);
      }
      continue;
    }
    for (let i = 0; i <= SAMPLES; i += 1) {
      const x = g.xmin + ((g.xmax - g.xmin) * i) / SAMPLES;
      if (x < c.from || x > c.to) continue;
      const y = c.fn(x);
      if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
      dots.push([px(x), py(y)]);
    }
  }
  for (const s of [...segs, ...ghosts]) {
    for (let i = 0; i <= 200; i += 1) dots.push([px(s.x1 + ((s.x2 - s.x1) * i) / 200), py(s.y1 + ((s.y2 - s.y1) * i) / 200)]);
  }
  // the axes and the guide lines are thin boxes that no label may touch
  taken.push({ x0: px(g.xmin), x1: px(g.xmax) + 12, y0: py(0) - 3, y1: py(0) + 3 });
  taken.push({ x0: px(0) - 3, x1: px(0) + 3, y0: py(g.ymax) - 12, y1: py(g.ymin) });
  for (const l of levels) taken.push({ owner: l.name, x0: px(g.xmin), x1: px(g.xmax), y0: py(l.y) - 3, y1: py(l.y) + 3 });
  for (const v of vlevels) taken.push({ owner: v.name, x0: px(v.x) - 3, x1: px(v.x) + 3, y0: py(g.ymax), y1: py(g.ymin) });
  // the two axis letters
  taken.push({ x0: px(g.xmax) + 8, x1: px(g.xmax) + 40, y0: py(0) - 20, y1: py(0) + 20 });
  taken.push({ x0: px(0) - 16, x1: px(0) + 16, y0: py(g.ymax) - 50, y1: py(g.ymax) - 6 });
  const circles = points.map((q) => ({ name: q.name, cx: px(q.x), cy: py(q.y) }));
  const items = [
    ...circles.map((c) => ({ name: c.name, at: (qx, qy) => Math.hypot(qx - c.cx, qy - c.cy), point: true })),
    ...levels.map((l) => ({ name: l.name, at: (qx, qy) => Math.abs(qy - py(l.y)), point: false })),
    ...vlevels.map((v) => ({ name: v.name, at: (qx) => Math.abs(qx - px(v.x)), point: false })),
    ...segs.map((s) => ({ name: s.name, at: (qx, qy) => distToSeg(qx, qy, px(s.x1), py(s.y1), px(s.x2), py(s.y2)), point: false })),
    ...tags.map((t) => ({ name: t.name, at: (qx, qy) => Math.hypot(qx - px(t.x), qy - py(t.y)), point: false })),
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
      const margin = t.owner === own.name ? 0 : 10; // a label may sit close beside its own guide line
      if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < margin && Math.max(t.y0 - b.y1, b.y0 - t.y1) < margin) return no('taken');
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
  for (const q of points) if (q.text) put(items.find((i) => i.name === q.name), q.text, around(px(q.x), py(q.y)), true, '');
  for (const l of levels) {
    const cands = [];
    for (const [anchor, dy] of [['start', -14], ['end', -14], ['start', 36], ['end', 36]]) {
      for (let x = LEFT; x < W - 40; x += 14) cands.push({ anchor, x, y: py(l.y) + dy, cost: Math.abs(x - px(l.at)) + (dy > 0 ? 6 : 0) });
    }
    cands.sort((a, b) => a.cost - b.cost);
    put(items.find((i) => i.name === l.name), l.text, cands, false, ' alt');
  }
  for (const v of vlevels) {
    const cands = [];
    for (const [anchor, dx] of [['start', 12], ['end', -12]]) {
      for (let y = py(g.ymax) + 30; y < py(g.ymin) - 10; y += 12) cands.push({ anchor, x: px(v.x) + dx, y, cost: Math.abs(y - py(v.at)) });
    }
    cands.sort((a, b) => a.cost - b.cost);
    put(items.find((i) => i.name === v.name), v.text, cands, false, ' alt');
  }
  for (const t of tags) put(items.find((i) => i.name === t.name), t.text, around(px(t.x), py(t.y)), false, '');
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
const rad = (d) => (d * Math.PI) / 180;
const sinD = (x) => Math.sin(rad(x));
const cosD = (x) => Math.cos(rad(x));
const wave = (x) => 3 * sinD(x) + 4 * cosD(x); // = 5 sin(x + 53.13)
const waveQ = (x) => 40 * sinD(x) + 9 * cosD(x); // = 41 sin(x + 12.68)
const diff2 = (x) => sinD(2 * x) - sinD(x); // sin(2x) - sin(x), which is sin(x) (2 cos(x) - 1)
const A1 = Math.atan2(3, 4); // the angle of the 3-4-5 triangle (sin(A) = 3/5)
const B1 = Math.atan2(12, 5); // the angle of the 5-12-13 triangle (cos(B) = 5/13)

const T1 = (Math.atan2(3, 4) * 180) / Math.PI; // 36.87 degrees: where 3 sin(x) + 4 cos(x) is greatest
const T2 = 180 + T1; // 216.87 degrees: where it is least
const SOLVE1 = 180 - (Math.asin(0.4) * 180) / Math.PI - (Math.atan2(4, 3) * 180) / Math.PI; // 103.29
const SOLVE2 = 360 + (Math.asin(0.4) * 180) / Math.PI - (Math.atan2(4, 3) * 180) / Math.PI; // 330.45
const UNIT = { a: rad(70), b: rad(20) }; // the two angles of the unit-circle picture

export const FIGURES = {
  // ---- 1. two right-angled triangles: sin(A) = 3/5 and cos(B) = 5/13 ----
  'trig-compound-triangles': () => {
    const id = 'trig-compound-triangles';
    const p = sketch(id, { xmin: -1.2, xmax: 12.4, ymin: -1.5, ymax: 13, rows: 2, equal: true });
    keyRow(p, id, 0, '', 'sin(A) = 3/5, cos(A) = 4/5');
    keyRow(p, id, 1, '', 'cos(B) = 5/13, sin(B) = 12/13');
    seg(p, id, { name: 'adjA', x1: 0, y1: 0, x2: 4, y2: 0, text: '4' });
    seg(p, id, { name: 'oppA', x1: 4, y1: 0, x2: 4, y2: 3, text: '3' });
    seg(p, id, { name: 'hypA', x1: 0, y1: 0, x2: 4, y2: 3, text: '5' });
    seg(p, id, { name: 'adjB', x1: 6, y1: 0, x2: 11, y2: 0, text: '5' });
    seg(p, id, { name: 'oppB', x1: 11, y1: 0, x2: 11, y2: 12, text: '12' });
    seg(p, id, { name: 'hypB', x1: 6, y1: 0, x2: 11, y2: 12, text: '13' });
    draw(p, id, [arcOf('angleA', 3.4, 0, A1, 'curve-b')]);
    tag(p, id, { name: 'ta', x: 2.6 * Math.cos(A1 / 2), y: 2.6 * Math.sin(A1 / 2), text: 'A' });
    tag(p, id, { name: 'tb', x: 6 + 2.4 * Math.cos(B1 / 2), y: 2.4 * Math.sin(B1 / 2), text: 'B' });
    return finish(p, {
      id,
      title: 'Two right-angled triangles: one with sides 3, 4 and 5 and the angle A, one with sides 5, 12 and 13 and the angle B',
      desc: `Two right-angled triangles side by side. The first has its base along the x-axis from the origin to (4, 0), labelled 4, an upright side from (4, 0) up to (4, 3), labelled 3, and a longest side from the origin to (4, 3), labelled 5. The angle A is at the origin. The second triangle has its base along the x-axis from (6, 0) to (11, 0), labelled 5, an upright side from (11, 0) up to (11, 12), labelled 12, and a longest side from (6, 0) to (11, 12), labelled 13. The angle B is at (6, 0). Above the pictures a key says sin(A) = 3/5, cos(A) = 4/5, cos(B) = 5/13 and sin(B) = 12/13.`,
    });
  },

  // ---- 2. the unit circle proof, before the turn: P at the angle A, Q at the angle B ----
  'trig-compound-circle': () => {
    const id = 'trig-compound-circle';
    const p = sketch(id, PROOF);
    keyRow(p, id, 0, '', 'Before the turn');
    keyRow(p, id, 1, '', 'The angle POQ is A - B');
    draw(p, id, [arcOf('circle', 1, 0, rad(100)), arcOf('angle', 0.3, UNIT.b, UNIT.a, 'curve-b')]);
    const P = onCircle(UNIT.a);
    const Q = onCircle(UNIT.b);
    seg(p, id, { name: 'op', x1: 0, y1: 0, x2: P[0], y2: P[1], text: '' });
    seg(p, id, { name: 'oq', x1: 0, y1: 0, x2: Q[0], y2: Q[1], text: '' });
    seg(p, id, { name: 'pq', x1: P[0], y1: P[1], x2: Q[0], y2: Q[1], text: 'PQ' });
    mark(p, id, { name: 'p', x: P[0], y: P[1], text: 'P' });
    mark(p, id, { name: 'q', x: Q[0], y: Q[1], text: 'Q' });
    tag(p, id, { name: 'cp', x: 0.74, y: 1.08, text: '(cos(A), sin(A))' });
    tag(p, id, { name: 'cq', x: 1.5, y: Q[1], text: '(cos(B), sin(B))' });
    tag(p, id, { name: 'ang', x: onCircle((UNIT.a + UNIT.b) / 2, 0.5)[0], y: onCircle((UNIT.a + UNIT.b) / 2, 0.5)[1], text: 'A - B' });
    return finish(p, {
      id,
      title: 'Before the turn: the points P and Q on the unit circle, joined to the centre O and to each other',
      desc: `Part of a circle of radius 1 with its centre at the origin O. The point P is on the circle at the angle A from the positive x-axis, with coordinates (cos(A), sin(A)). The point Q is on the circle at a smaller angle B, with coordinates (cos(B), sin(B)). In the picture A is 70${DEG} and B is 20${DEG}. Solid lines join O to P, O to Q, and P to Q. A small dashed arc at O between the lines OP and OQ is the angle POQ, labelled A - B. The line PQ is labelled PQ.`,
    });
  },

  // ---- 2b. the same picture after the turn by B clockwise: Q at (1, 0), P at the angle A - B ----
  'trig-compound-circle-turned': () => {
    const id = 'trig-compound-circle-turned';
    const p = sketch(id, PROOF);
    keyRow(p, id, 0, '', 'After the turn by B clockwise');
    keyRow(p, id, 1, '', 'PQ is the same length as before');
    const diff = UNIT.a - UNIT.b;
    const P = onCircle(diff);
    const Q = onCircle(0);
    const oldP = onCircle(UNIT.a);
    const oldQ = onCircle(UNIT.b);
    ghost(p, id, 0, 0, ...oldP);
    ghost(p, id, ...oldP, ...oldQ);
    for (const old of [oldP, oldQ]) p.raw(`<circle class="pt-open" cx="${f2(p.X(old[0]))}" cy="${f2(p.Y(old[1]))}" r="6"/>`);
    // the arrow shows the turn of Q: from its old place down to (1, 0)
    const R = 1.12;
    const tip = 0.02;
    draw(p, id, [arcOf('circle', 1, 0, rad(100)), arcOf('angle', 0.3, 0, diff, 'curve-b'), arcOf('turn', R, tip, UNIT.b, 'curve-c')]);
    const [tx, ty] = onCircle(tip, R);
    p.raw(`<polygon class="arrowhead" points="${f2(p.X(tx))},${f2(p.Y(ty) + 8)} ${f2(p.X(tx) - 8)},${f2(p.Y(ty) - 9)} ${f2(p.X(tx) + 9)},${f2(p.Y(ty) - 8)}"/>`);
    seg(p, id, { name: 'op', x1: 0, y1: 0, x2: P[0], y2: P[1], text: '' });
    seg(p, id, { name: 'oq', x1: 0, y1: 0, x2: Q[0], y2: Q[1], text: '' });
    seg(p, id, { name: 'pq', x1: P[0], y1: P[1], x2: Q[0], y2: Q[1], text: '' });
    mark(p, id, { name: 'p', x: P[0], y: P[1], text: 'P' });
    mark(p, id, { name: 'q', x: Q[0], y: Q[1], text: 'Q' });
    tag(p, id, { name: 'cp', x: 1.34, y: 0.86, text: '(cos(A - B), sin(A - B))' });
    tag(p, id, { name: 'cq', x: 1.13, y: -0.17, text: '(1, 0)' });
    tag(p, id, { name: 'ang', x: onCircle(rad(23), 0.52)[0], y: onCircle(rad(23), 0.52)[1], text: 'A - B' });
    tag(p, id, { name: 'pqt', x: 0.73, y: 0.42, text: 'PQ' });
    tag(p, id, { name: 'by', x: 1.48, y: 0.24, text: 'turn by B' });
    return finish(p, {
      id,
      title: 'After the turn: Q is at (1, 0) and P is at the angle A minus B',
      desc: `The same circle of radius 1, at the same size, after the whole picture has turned about O by the angle B clockwise. The point Q has moved to (1, 0) on the x-axis. The point P is on the circle at the angle A - B, with coordinates (cos(A - B), sin(A - B)). Solid lines join O to P, O to Q, and P to Q, and the line PQ is the same length as before. A small dashed arc at O is the angle POQ, labelled A - B. Faint dotted lines show where OP and PQ were before the turn, and small open circles show where P and Q were. A curved arrow labelled turn by B shows Q moving down to its new place.`,
    });
  },

  // ---- 3. the double angle: the point at the angle A and the point at the angle 2A on a circle of radius 5 ----
  'trig-compound-double': () => {
    const id = 'trig-compound-double';
    const p = sketch(id, { xmin: -1, xmax: 6, ymin: -1, ymax: 6, rows: 2, equal: true });
    keyRow(p, id, 0, '', 'cos(A) = 4/5, sin(A) = 3/5');
    keyRow(p, id, 1, '', 'cos(2A) = 7/25, sin(2A) = 24/25');
    draw(p, id, [arcOf('circle', 5, 0, 2 * A1), arcOf('angleA', 1, 0, A1, 'curve-b'), arcOf('angle2A', 1.9, 0, 2 * A1, 'curve-c')]);
    seg(p, id, { name: 'op', x1: 0, y1: 0, x2: 4, y2: 3, text: '' });
    seg(p, id, { name: 'or', x1: 0, y1: 0, x2: 5 * Math.cos(2 * A1), y2: 5 * Math.sin(2 * A1), text: '' });
    mark(p, id, { name: 'p', x: 4, y: 3, text: '(4, 3)' });
    mark(p, id, { name: 'r', x: 5 * Math.cos(2 * A1), y: 5 * Math.sin(2 * A1), text: '(1.4, 4.8)' });
    tag(p, id, { name: 'ta', x: 1.5 * Math.cos(A1 / 2), y: 1.5 * Math.sin(A1 / 2), text: 'A' });
    tag(p, id, { name: 't2a', x: 2.6 * Math.cos(0.32), y: 2.6 * Math.sin(0.32), text: '2A' });
    return finish(p, {
      id,
      title: 'A circle of radius 5, with the point at the angle A and the point at the angle 2A',
      desc: `Part of a circle of radius 5 centred at the origin, in the top right quarter. The marked point (4, 3) is on the circle at the angle A from the positive x-axis, joined to the origin by a straight line. The marked point (1.4, 4.8) is on the circle at the angle 2A, joined to the origin by another straight line. A short dashed arc labelled A is the angle to the first line, and a longer dotted arc labelled 2A is the angle to the second line. A key says cos(A) = 4/5, sin(A) = 3/5, cos(2A) = 7/25 and sin(2A) = 24/25.`,
    });
  },

  // ---- 4. sin(2x) = sin(x): the curve y = sin(2x) - sin(x) crosses the axis at five points ----
  'trig-compound-solve': () => {
    const id = 'trig-compound-solve';
    const p = sketch(id, { xmin: -60, xmax: 420, ymin: -2.2, ymax: 2.2, rows: 1, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = sin(2x) - sin(x)');
    draw(p, id, [{ name: 'f', fn: diff2, from: 0, to: 360 }]);
    for (const x of [360, 300, 180, 60, 0]) mark(p, id, { name: `m${x}`, x, y: 0, text: `${x}${DEG}` });
    return finish(p, {
      id,
      title: 'The graph of y = sin(2x) minus sin(x) from 0 degrees to 360 degrees, crossing the x-axis at five points',
      desc: `The graph of y = sin(2x) - sin(x) from 0${DEG} to 360${DEG}, a smooth wave. It meets the x-axis at five marked points: (0${DEG}, 0), (60${DEG}, 0), (180${DEG}, 0), (300${DEG}, 0) and (360${DEG}, 0). The curve is above the axis between 0${DEG} and 60${DEG} and between 180${DEG} and 300${DEG}, and below it between 60${DEG} and 180${DEG}. The labels give the x-coordinates, which are the solutions of sin(2x) = sin(x) in this interval.`,
    });
  },

  // ---- 5. the R-form triangle: R cos(alpha) = 3 and R sin(alpha) = 4 ----
  'trig-compound-r-triangle': () => {
    const id = 'trig-compound-r-triangle';
    const p = sketch(id, { xmin: -1, xmax: 4.5, ymin: -1, ymax: 5, rows: 2, equal: true });
    keyRow(p, id, 0, '', `R cos(${ALPHA}) = 3`);
    keyRow(p, id, 1, '', `R sin(${ALPHA}) = 4`);
    const a = Math.atan2(4, 3);
    seg(p, id, { name: 'adj', x1: 0, y1: 0, x2: 3, y2: 0, text: '3' });
    seg(p, id, { name: 'opp', x1: 3, y1: 0, x2: 3, y2: 4, text: '4' });
    seg(p, id, { name: 'hyp', x1: 0, y1: 0, x2: 3, y2: 4, text: 'R = 5' });
    draw(p, id, [arcOf('angle', 0.9, 0, a, 'curve-b')]);
    tag(p, id, { name: 'ta', x: 1.45 * Math.cos(a / 2), y: 1.45 * Math.sin(a / 2), text: ALPHA });
    return finish(p, {
      id,
      title: 'A right-angled triangle with sides 3 and 4, a longest side R equal to 5, and the angle alpha at the origin',
      desc: `A right-angled triangle. Its base runs along the x-axis from the origin to (3, 0) and is labelled 3. Its upright side runs from (3, 0) up to (3, 4) and is labelled 4. Its longest side runs from the origin to (3, 4) and is labelled R = 5. The angle ${ALPHA} is at the origin, between the base and the longest side, marked by a short dashed arc. A key says R cos(${ALPHA}) = 3 and R sin(${ALPHA}) = 4.`,
    });
  },

  // ---- 6. y = 3 sin(x) + 4 cos(x): its greatest and least values ----
  'trig-compound-wave': () => {
    const id = 'trig-compound-wave';
    const p = sketch(id, { xmin: -60, xmax: 420, ymin: -6.4, ymax: 6.4, rows: 1, height: 580 });
    keyRow(p, id, 0, 'curve', 'y = 3 sin(x) + 4 cos(x)');
    draw(p, id, [{ name: 'f', fn: wave, from: 0, to: 360 }]);
    level(p, id, { name: 'top', y: 5, text: 'y = 5', at: 400 });
    level(p, id, { name: 'bottom', y: -5, text: 'y = -5', at: 400 });
    mark(p, id, { name: 'max', x: T1, y: 5, text: `(36.9${DEG}, 5)` });
    mark(p, id, { name: 'min', x: T2, y: -5, text: `(216.9${DEG}, -5)` });
    mark(p, id, { name: 'cut', x: 0, y: 4, text: `(0${DEG}, 4)` });
    return finish(p, {
      id,
      title: 'The graph of y = 3 sin(x) + 4 cos(x) from 0 degrees to 360 degrees, with its greatest value 5 and its least value minus 5',
      desc: `The graph of y = 3 sin(x) + 4 cos(x) from 0${DEG} to 360${DEG}, a smooth wave. It starts at the marked point (0${DEG}, 4) on the y-axis, rises to its greatest value at the marked point (36.9${DEG}, 5), falls through the x-axis, and reaches its least value at the marked point (216.9${DEG}, -5), then rises again. Two dashed horizontal lines, labelled y = 5 and y = -5, touch the wave at its greatest and least points.`,
    });
  },

  // ---- 6. the two parts and their sum: at one angle the two heights add ----
  'trig-compound-sum': () => {
    const id = 'trig-compound-sum';
    const p = sketch(id, { xmin: -40, xmax: 400, ymin: -6.4, ymax: 6.8, rows: 4, height: 740 });
    keyRow(p, id, 0, 'curve', 'the sum, 3 sin(x) + 4 cos(x)');
    keyRow(p, id, 1, 'curve-b', 'y = 3 sin(x)');
    keyRow(p, id, 2, 'curve-c', 'y = 4 cos(x)');
    keyRow(p, id, 3, '', `at 30${DEG}: 1.5 + 3.46 = 4.96`); // the three dots
    const sinPart = (x) => 3 * sinD(x);
    const cosPart = (x) => 4 * cosD(x);
    draw(p, id, [{ name: 'f', fn: wave, from: 0, to: 360 }, { name: 'a', cls: 'curve-b', fn: sinPart, from: 0, to: 360 }, { name: 'b', cls: 'curve-c', fn: cosPart, from: 0, to: 360 }]);
    vlevel(p, id, { name: 'v', x: 30, text: `x = 30${DEG}`, at: -5.4 });
    mark(p, id, { name: 'sum', x: 30, y: wave(30), text: '' });
    mark(p, id, { name: 'cos', x: 30, y: cosPart(30), text: '' });
    mark(p, id, { name: 'sin', x: 30, y: sinPart(30), text: '' });
    return finish(p, {
      id,
      title: 'The graphs of 3 sin(x), 4 cos(x) and their sum from 0 degrees to 360 degrees, with the three heights at 30 degrees marked by dots',
      desc: `Three waves from 0${DEG} to 360${DEG}. The dashed curve is y = 3 sin(x), the dotted curve is y = 4 cos(x) and the solid curve is their sum. A dashed vertical line, labelled x = 30${DEG}, crosses all three. On it, the height of 3 sin(x) is 1.5, at the marked point (30${DEG}, 1.5). The height of 4 cos(x) is 3.46, at (30${DEG}, 3.46). The height of the sum is 4.96, at (30${DEG}, 4.96): it is the first two heights added.`,
    });
  },

  // ---- 6. the sum is sin(x) made 5 times as tall and moved 53.1 degrees to the left ----
  'trig-compound-shift': () => {
    const id = 'trig-compound-shift';
    const p = sketch(id, { xmin: -40, xmax: 400, ymin: -6.4, ymax: 6.8, rows: 2, height: 660 });
    keyRow(p, id, 0, 'curve', 'y = 5 sin(x + 53.1' + DEG + ')');
    keyRow(p, id, 1, 'curve-b', 'y = sin(x)');
    const shift = Math.atan2(4, 3) / Math.PI * 180;
    const tall = (x) => 5 * sinD(x + shift);
    draw(p, id, [{ name: 'f', fn: tall, from: 0, to: 360 }, { name: 'g', cls: 'curve-b', fn: sinD, from: 0, to: 360 }]);
    // both waves fall through zero once: sin(x) at 180 degrees, the tall wave 53.1 degrees sooner
    const height = 2.4;
    const fallOfTall = 180 - shift;
    dashed(p, id, { x1: fallOfTall, y1: 0, x2: fallOfTall, y2: height });
    dashed(p, id, { x1: 180, y1: 0, x2: 180, y2: height });
    seg(p, id, { name: 'move', x1: 180, y1: height, x2: fallOfTall, y2: height, text: `53.1${DEG}` });
    const tip = p.X(fallOfTall);
    const y = p.Y(height);
    p.raw(`<polygon class="arrowhead" points="${f2(tip)},${f2(y)} ${f2(tip + 16)},${f2(y - 9)} ${f2(tip + 16)},${f2(y + 9)}"/>`);
    mark(p, id, { name: 'h5', x: 90 - shift, y: 5, text: '5' });
    mark(p, id, { name: 'h1', x: 90, y: 1, text: '1' });
    return finish(p, {
      id,
      title: 'The graph of y = sin(x), made 5 times as tall and moved 53.1 degrees to the left to give y = 5 sin(x + 53.1 degrees)',
      desc: `Two waves from 0${DEG} to 360${DEG}. The dashed curve is y = sin(x), with greatest height 1, at the marked point (90${DEG}, 1). The solid curve is y = 5 sin(x + 53.1${DEG}), with greatest height 5, at the marked point (36.9${DEG}, 5). Each falls through zero once: y = sin(x) at 180${DEG} and the solid curve at 126.9${DEG}. A horizontal arrow, labelled 53.1${DEG}, runs from above 180${DEG} to above 126.9${DEG}: the whole wave has moved that far to the left.`,
    });
  },

  // ---- 7. 3 sin(x) + 4 cos(x) = 2: the line y = 2 cuts the wave twice ----
  'trig-compound-wave-solve': () => {
    const id = 'trig-compound-wave-solve';
    const p = sketch(id, { xmin: -60, xmax: 420, ymin: -6.4, ymax: 6.4, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = 3 sin(x) + 4 cos(x)');
    keyRow(p, id, 1, 'guide', 'y = 2');
    draw(p, id, [{ name: 'f', fn: wave, from: 0, to: 360 }]);
    level(p, id, { name: 'k', y: 2, text: 'y = 2', at: 400 });
    mark(p, id, { name: 's1', x: SOLVE1, y: 2, text: `103.3${DEG}` });
    mark(p, id, { name: 's2', x: SOLVE2, y: 2, text: `330.4${DEG}` });
    return finish(p, {
      id,
      title: 'The graph of y = 3 sin(x) + 4 cos(x) from 0 degrees to 360 degrees, cut by the line y = 2 at two points',
      desc: `The graph of y = 3 sin(x) + 4 cos(x) from 0${DEG} to 360${DEG}, a smooth wave that starts at height 4. A dashed horizontal line, labelled y = 2, cuts the wave at two marked points: (103.3${DEG}, 2) on the falling part and (330.4${DEG}, 2) on the rising part. These two angles are the solutions of 3 sin(x) + 4 cos(x) = 2 in this interval.`,
    });
  },

  // ---- question figure: the facts only, no points marked ----
  'trig-compound-q-wave': () => {
    const id = 'trig-compound-q-wave';
    const p = sketch(id, { xmin: -60, xmax: 420, ymin: -48, ymax: 48, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = 40 sin(x) + 9 cos(x)');
    keyRow(p, id, 1, 'guide', 'y = 9');
    draw(p, id, [{ name: 'f', fn: waveQ, from: 0, to: 360 }]);
    level(p, id, { name: 'k', y: 9, text: 'y = 9', at: 400 });
    return finish(p, {
      id,
      title: 'The graph of y = 40 sin(x) + 9 cos(x) from 0 degrees to 360 degrees, with a dashed horizontal line at height 9',
      desc: `The graph of y = 40 sin(x) + 9 cos(x) from 0${DEG} to 360${DEG}, a smooth wave. A dashed horizontal line, labelled y = 9, is drawn across the picture.`,
    });
  },
};

