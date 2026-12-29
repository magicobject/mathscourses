// Figures for the Reciprocal and inverse trigonometric functions topic page
// (src/pages/courses/a-level/trig-reciprocal-inverse.html).
//
// Every curve is drawn FROM the function listed for it in CURVES, and every marked point, segment and guide line is drawn
// from the numbers listed in ITEMS, so a picture cannot disagree with its equation. Each picture is a sketch: no grid and no
// scale numbers. What matters is marked on the picture itself, with its coordinates. The equation of each curve sits in a
// key above the graph, so no label sits on a curve. A horizontal line that stands for the right-hand side of an equation
// is a dashed guide with its equation written beside it, and a dashed vertical guide marks an asymptote.
//
// The graphs of sec, cosec and cot use degrees on the x-axis, as the lessons do. The graphs of the inverse functions
// use radians on both axes. The pictures of arcsin and arccos use the same scale each way, so the reflection in the line
// y = x is exact. The picture of arctan is stretched upwards so that its two asymptotes can be seen.
//
// test/alevel-trig-reciprocal-inverse.spec.ts reads GEOM, CURVES and ITEMS to check each curve, each marked point, each
// segment and each guide line against the page's own numbers, and checks that every label is nearest its own item.
import { clearPlane as plane, label } from '../figure-lib.mjs';

const DEG = String.fromCharCode(0xb0); // kept out of the source so the file stays plain ASCII
const THETA = String.fromCharCode(0x3b8);
const PI = String.fromCharCode(0x3c0);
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
  PENDING[id] = { points: [], levels: [], vlevels: [], segs: [], tags: [], taken: [] };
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

/** A marked point. Its label is placed by finish(), at the nearest spot that is clear of every curve and every other label. */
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
  const { points, levels, vlevels, segs, tags, taken } = PENDING[id];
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
  for (const s of segs) {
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
  for (const q of points) put(items.find((i) => i.name === q.name), q.text, around(px(q.x), py(q.y)), true, '');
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
const tanD = (x) => Math.tan(rad(x));
const secD = (x) => 1 / Math.cos(rad(x));
const cosecD = (x) => 1 / Math.sin(rad(x));
const cotD = (x) => Math.cos(rad(x)) / Math.sin(rad(x));
const clamp1 = (x) => Math.max(-1, Math.min(1, x)); // the last sample can be 1 + 1e-16, which has no arcsin
const arcsinF = (x) => Math.asin(clamp1(x));
const arccosF = (x) => Math.acos(clamp1(x));
const t3 = (v) => (Math.round(v * 1000) / 1000).toString();
const half = (x) => x; // y = x
const THETA0 = Math.atan2(3, 4); // the angle of the 3-4-5 triangle
const ALPHA = String.fromCharCode(0x3b1);
const IDENTITY_ANGLE = (40 * Math.PI) / 180; // any acute angle: the identity triangles are labelled with letters only

/** A right-angled triangle with the angle theta at the origin, base `base` and upright `height`, the sides named by `tags`. */
function identityTriangle(id, { base, height, ymax, keyText, tags }) {
  const p = sketch(id, { xmin: -0.3, xmax: 1.7, ymin: -0.35, ymax, rows: 1, equal: true });
  keyRow(p, id, 0, '', keyText);
  seg(p, id, { name: 'adj', x1: 0, y1: 0, x2: base, y2: 0, text: tags.base });
  seg(p, id, { name: 'opp', x1: base, y1: 0, x2: base, y2: height, text: tags.height });
  seg(p, id, { name: 'hyp', x1: 0, y1: 0, x2: base, y2: height, text: tags.hyp });
  draw(p, id, [arcOf('angle', 0.3, 0, IDENTITY_ANGLE, 'curve-b')]);
  tag(p, id, { name: 'ang', x: 0.45 * Math.cos(IDENTITY_ANGLE / 2), y: 0.45 * Math.sin(IDENTITY_ANGLE / 2), text: THETA });
  return p;
}

export const FIGURES = {
  // ---- 1. the 3-4-5 triangle: cos, sin, tan and their reciprocals ----
  'trig-reciprocal-inverse-triangle': () => {
    const id = 'trig-reciprocal-inverse-triangle';
    const p = sketch(id, { xmin: -1.5, xmax: 5.5, ymin: -1.2, ymax: 4, rows: 3, equal: true });
    keyRow(p, id, 0, '', `cos(${THETA}) = 4/5, sec(${THETA}) = 5/4`);
    keyRow(p, id, 1, '', `sin(${THETA}) = 3/5, cosec(${THETA}) = 5/3`);
    keyRow(p, id, 2, '', `tan(${THETA}) = 3/4, cot(${THETA}) = 4/3`);
    seg(p, id, { name: 'adj', x1: 0, y1: 0, x2: 4, y2: 0, text: '4' });
    seg(p, id, { name: 'opp', x1: 4, y1: 0, x2: 4, y2: 3, text: '3' });
    seg(p, id, { name: 'hyp', x1: 0, y1: 0, x2: 4, y2: 3, text: '5' });
    draw(p, id, [arcOf('angle', 1.5, 0, THETA0, 'curve-b')]);
    tag(p, id, { name: 'ang', x: 2.5 * Math.cos(THETA0 / 2), y: 2.5 * Math.sin(THETA0 / 2), text: THETA });
    return finish(p, {
      id,
      title: 'A right-angled triangle with sides 4, 3 and 5, and the angle theta at the origin',
      desc: `A right-angled triangle. Its base runs along the x-axis from the origin to the point (4, 0) and is labelled 4. Its upright side runs from (4, 0) up to the point (4, 3) and is labelled 3. Its longest side, the hypotenuse, runs from the origin to (4, 3) and is labelled 5. The angle ${THETA} is at the origin, between the base and the hypotenuse, marked with a small dashed arc. The key above the triangle gives the three ratios and their reciprocals: cos(${THETA}) = 4/5 and sec(${THETA}) = 5/4, sin(${THETA}) = 3/5 and cosec(${THETA}) = 5/3, tan(${THETA}) = 3/4 and cot(${THETA}) = 4/3.`,
    });
  },

  // ---- 3. the identities as triangles: Pythagoras on base 1, and on upright 1 ----
  'trig-reciprocal-inverse-identity-tan': () => {
    const id = 'trig-reciprocal-inverse-identity-tan';
    const t = Math.tan(IDENTITY_ANGLE);
    const p = identityTriangle(id, { base: 1, height: t, ymax: 1.15, keyText: `1 + tan^2(${THETA}) = sec^2(${THETA})`, tags: { base: '1', height: `tan(${THETA})`, hyp: `sec(${THETA})` } });
    return finish(p, {
      id,
      title: 'A right-angled triangle with base 1, upright side tan(theta) and longest side sec(theta)',
      desc: `A right-angled triangle for an acute angle ${THETA}, which is at the origin and marked with a small dashed arc. The base is labelled 1. The upright side, on the right, is labelled tan(${THETA}). The longest side, from the origin to the top corner, is labelled sec(${THETA}). The key above reads 1 + tan squared of ${THETA} = sec squared of ${THETA}.`,
    });
  },

  'trig-reciprocal-inverse-identity-cot': () => {
    const id = 'trig-reciprocal-inverse-identity-cot';
    const c = 1 / Math.tan(IDENTITY_ANGLE);
    const p = identityTriangle(id, { base: c, height: 1, ymax: 1.35, keyText: `1 + cot^2(${THETA}) = cosec^2(${THETA})`, tags: { base: `cot(${THETA})`, height: '1', hyp: `cosec(${THETA})` } });
    return finish(p, {
      id,
      title: 'A right-angled triangle with base cot(theta), upright side 1 and longest side cosec(theta)',
      desc: `A right-angled triangle for an acute angle ${THETA}, which is at the origin and marked with a small dashed arc. The base is labelled cot(${THETA}). The upright side, on the right, is labelled 1. The longest side, from the origin to the top corner, is labelled cosec(${THETA}). The key above reads 1 + cot squared of ${THETA} = cosec squared of ${THETA}.`,
    });
  },

  // ---- 7. exact values: a triangle for an inverse cosine, and a point below the x-axis for an inverse sine of a negative value ----
  'trig-reciprocal-inverse-alpha-triangle': () => {
    const id = 'trig-reciprocal-inverse-alpha-triangle';
    const alpha = Math.acos(3 / 5);
    const p = sketch(id, { xmin: -1.5, xmax: 5.5, ymin: -1.2, ymax: 4.8, rows: 1, equal: true });
    keyRow(p, id, 0, '', `cos(${ALPHA}) = 3/5`);
    seg(p, id, { name: 'adj', x1: 0, y1: 0, x2: 3, y2: 0, text: '3' });
    seg(p, id, { name: 'opp', x1: 3, y1: 0, x2: 3, y2: 4, text: 'b' });
    seg(p, id, { name: 'hyp', x1: 0, y1: 0, x2: 3, y2: 4, text: '5' });
    draw(p, id, [arcOf('angle', 1, 0, alpha, 'curve-b')]);
    tag(p, id, { name: 'ang', x: 1.55 * Math.cos(alpha / 2), y: 1.55 * Math.sin(alpha / 2), text: ALPHA });
    return finish(p, {
      id,
      title: 'A right-angled triangle with the angle alpha, the side next to it 3 and the longest side 5',
      desc: `A right-angled triangle. The angle ${ALPHA} is at the origin, marked with a small dashed arc. The side along the x-axis, next to the angle, is labelled 3. The longest side, from the origin to the top corner, is labelled 5. The third side, upright on the right, is labelled b. The key above reads cos(${ALPHA}) = 3/5.`,
    });
  },

  'trig-reciprocal-inverse-negative-angle': () => {
    const id = 'trig-reciprocal-inverse-negative-angle';
    const alpha = Math.asin(-5 / 13);
    const r = 5;
    const p = sketch(id, { xmin: -1.5, xmax: 14.5, ymin: -7.5, ymax: 3, rows: 1, equal: true });
    keyRow(p, id, 0, '', `sin(${ALPHA}) = -5/13`);
    seg(p, id, { name: 'adj', x1: 0, y1: 0, x2: 12, y2: 0, text: '12' });
    seg(p, id, { name: 'opp', x1: 12, y1: 0, x2: 12, y2: -5, text: '5' });
    seg(p, id, { name: 'hyp', x1: 0, y1: 0, x2: 12, y2: -5, text: '13' });
    draw(p, id, [{ name: 'angle', cls: 'curve-b', fn: (x) => -Math.sqrt(Math.max(0, r * r - x * x)), from: r * Math.cos(alpha), to: r, arc: { r, a0: alpha, a1: 0 } }]);
    // the arrowhead shows that the angle turns clockwise, from the x-axis down to OP
    const [ex, ey] = [p.X(r * Math.cos(alpha)), p.Y(r * Math.sin(alpha))];
    const [ux, uy] = [Math.sin(alpha), Math.cos(alpha)]; // the clockwise direction at the end of the arc, in pixels
    const at = (along, across) => `${f2(ex + ux * along - uy * across)},${f2(ey + uy * along + ux * across)}`;
    p.raw(`<polygon class="arrowhead" points="${at(0, 0)} ${at(-13, 7)} ${at(-13, -7)}"/>`);
    tag(p, id, { name: 'ang', x: 7 * Math.cos(alpha / 2), y: 7 * Math.sin(alpha / 2), text: `negative ${ALPHA}` });
    mark(p, id, { name: 'p', x: 12, y: -5, text: '(12, -5)' });
    return finish(p, {
      id,
      title: 'The point (12, -5) joined to the origin, with the negative angle alpha turning clockwise from the x-axis',
      desc: `A pair of axes with the same scale on both. The marked point (12, -5) is below the x-axis and is joined to the origin by a solid line labelled 13. A solid line labelled 12 runs along the x-axis from the origin, and a solid line labelled 5 drops from its end to the point, which is 5 below the axis. A dashed arc with an arrowhead turns clockwise from the x-axis down to the longest side. It is labelled negative ${ALPHA}, because a clockwise angle is negative. The key above reads sin(${ALPHA}) = -5/13.`,
    });
  },

  // ---- 2. y = sec(x) and y = cos(x) ----
  'trig-reciprocal-inverse-sec': () => {
    const id = 'trig-reciprocal-inverse-sec';
    const p = sketch(id, { xmin: -70, xmax: 400, ymin: -4.2, ymax: 4.2, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = sec(x)');
    keyRow(p, id, 1, 'curve-b', 'y = cos(x)');
    draw(p, id, [{ name: 'f', fn: secD, from: 0, to: 360 }, { name: 'g', cls: 'curve-b', fn: cosD, from: 0, to: 360 }]);
    vlevel(p, id, { name: 'v1', x: 90, text: `x = 90${DEG}`, at: 3.4 });
    vlevel(p, id, { name: 'v2', x: 270, text: `x = 270${DEG}`, at: 3.4 });
    mark(p, id, { name: 'm1', x: 0, y: 1, text: `(0${DEG}, 1)` });
    mark(p, id, { name: 'm2', x: 180, y: -1, text: `(180${DEG}, -1)` });
    mark(p, id, { name: 'm3', x: 360, y: 1, text: `(360${DEG}, 1)` });
    return finish(p, {
      id,
      title: 'The graph of y = sec(x) from 0 degrees to 360 degrees, drawn with y = cos(x), with vertical asymptotes at 90 degrees and 270 degrees',
      desc: `Two graphs from 0${DEG} to 360${DEG}. The dashed wave is y = cos(x). The solid curve is y = sec(x), in three pieces. Dashed vertical lines, labelled x = 90${DEG} and x = 270${DEG}, are asymptotes, where cos(x) = 0 and sec(x) does not exist. The first piece starts at the marked point (0${DEG}, 1) and rises towards the asymptote at 90${DEG}. The middle piece is a bowl that opens downwards, with its highest point at the marked point (180${DEG}, -1). The last piece comes down from the asymptote at 270${DEG} to the marked point (360${DEG}, 1). Wherever cos(x) is 1 or -1, sec(x) touches the wave. There is no part of the sec curve between -1 and 1.`,
    });
  },

  // ---- 3. y = cosec(x) and y = sin(x) ----
  'trig-reciprocal-inverse-cosec': () => {
    const id = 'trig-reciprocal-inverse-cosec';
    const p = sketch(id, { xmin: -70, xmax: 400, ymin: -4.2, ymax: 4.2, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = cosec(x)');
    keyRow(p, id, 1, 'curve-b', 'y = sin(x)');
    draw(p, id, [{ name: 'f', fn: cosecD, from: 0, to: 360 }, { name: 'g', cls: 'curve-b', fn: sinD, from: 0, to: 360 }]);
    vlevel(p, id, { name: 'v1', x: 180, text: `x = 180${DEG}`, at: 3.4 });
    vlevel(p, id, { name: 'v2', x: 360, text: `x = 360${DEG}`, at: 3.4 });
    mark(p, id, { name: 'm1', x: 90, y: 1, text: `(90${DEG}, 1)` });
    mark(p, id, { name: 'm2', x: 270, y: -1, text: `(270${DEG}, -1)` });
    return finish(p, {
      id,
      title: 'The graph of y = cosec(x) from 0 degrees to 360 degrees, drawn with y = sin(x), with vertical asymptotes at 0, 180 and 360 degrees',
      desc: `Two graphs from 0${DEG} to 360${DEG}. The dashed wave is y = sin(x). The solid curve is y = cosec(x), in two pieces. Dashed vertical lines, labelled x = 180${DEG} and x = 360${DEG}, are asymptotes, and the y-axis is the asymptote at 0${DEG}. These are where sin(x) = 0 and cosec(x) does not exist. The first piece is a bowl that opens upwards between 0${DEG} and 180${DEG}, with its lowest point at the marked point (90${DEG}, 1). The second piece is a bowl that opens downwards between 180${DEG} and 360${DEG}, with its highest point at the marked point (270${DEG}, -1). Where sin(x) is 1 or -1, cosec(x) touches the wave. There is no part of the cosec curve between -1 and 1.`,
    });
  },

  // ---- 4. y = cot(x) ----
  'trig-reciprocal-inverse-cot': () => {
    const id = 'trig-reciprocal-inverse-cot';
    const p = sketch(id, { xmin: -70, xmax: 400, ymin: -4.2, ymax: 4.2, rows: 1, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = cot(x)');
    draw(p, id, [{ name: 'f', fn: cotD, from: 0, to: 360 }]);
    vlevel(p, id, { name: 'v1', x: 180, text: `x = 180${DEG}`, at: 3.4 });
    vlevel(p, id, { name: 'v2', x: 360, text: `x = 360${DEG}`, at: 3.4 });
    mark(p, id, { name: 'm1', x: 45, y: 1, text: `(45${DEG}, 1)` });
    mark(p, id, { name: 'm2', x: 90, y: 0, text: `(90${DEG}, 0)` });
    mark(p, id, { name: 'm3', x: 135, y: -1, text: `(135${DEG}, -1)` });
    return finish(p, {
      id,
      title: 'The graph of y = cot(x) from 0 degrees to 360 degrees, with vertical asymptotes at 0, 180 and 360 degrees',
      desc: `The graph of y = cot(x) from 0${DEG} to 360${DEG}, in two pieces that each fall from left to right. Dashed vertical lines, labelled x = 180${DEG} and x = 360${DEG}, are asymptotes, and the y-axis is the asymptote at 0${DEG}. In the first piece the curve comes down from far above, passes through the marked point (45${DEG}, 1), crosses the x-axis at the marked point (90${DEG}, 0), passes through the marked point (135${DEG}, -1) and goes down towards the asymptote at 180${DEG}. The second piece is the same shape, 180${DEG} further to the right.`,
    });
  },

  // ---- lesson 5: the one piece of sine, cosine and tangent that is kept (solid), and the rest (dashed) ----
  'trig-reciprocal-inverse-piece-sin': () => {
    const id = 'trig-reciprocal-inverse-piece-sin';
    const p = sketch(id, { xmin: -400, xmax: 400, ymin: -2.2, ymax: 2.2, rows: 2, height: 500 });
    keyRow(p, id, 0, 'curve', `kept: ${MINUS}90${DEG} to 90${DEG}`);
    keyRow(p, id, 1, 'curve-b', 'the rest of y = sin(x)');
    draw(p, id, [{ name: 'left', cls: 'curve-b', fn: sinD, from: -360, to: -90 }, { name: 'kept', fn: sinD, from: -90, to: 90 }, { name: 'right', cls: 'curve-b', fn: sinD, from: 90, to: 360 }]);
    level(p, id, { name: 'k', y: 0.5, text: 'y = 0.5', at: 400 });
    for (const [name, x] of [['s1', -330], ['s2', -210], ['s3', 30], ['s4', 150]]) mark(p, id, { name, x, y: 0.5, text: `${x}${DEG}` });
    mark(p, id, { name: 'e1', x: -90, y: -1, text: `(-90${DEG}, -1)` });
    mark(p, id, { name: 'e2', x: 90, y: 1, text: `(90${DEG}, 1)` });
    return finish(p, {
      id,
      title: 'The graph of y = sin(x) from -360 degrees to 360 degrees, with only the piece from -90 degrees to 90 degrees kept',
      desc: `The sine wave from -360${DEG} to 360${DEG}. The piece from -90${DEG} to 90${DEG} is solid. It rises all the way from the marked end point (-90${DEG}, -1) to the marked end point (90${DEG}, 1). The rest of the wave is dashed. A thin dashed horizontal line, labelled y = 0.5, meets the wave at four marked points: (-330${DEG}, 0.5), (-210${DEG}, 0.5), (30${DEG}, 0.5) and (150${DEG}, 0.5). Only (30${DEG}, 0.5) is on the solid piece.`,
    });
  },

  // ---- lesson 7: the angle in the range with the same sine is a move along a horizontal line ----
  'trig-reciprocal-inverse-same-sine': () => {
    const id = 'trig-reciprocal-inverse-same-sine';
    const p = sketch(id, { xmin: -130, xmax: 400, ymin: -1.3, ymax: 1.7, rows: 2, height: 640 });
    keyRow(p, id, 0, 'curve', `kept: ${MINUS}90${DEG} to 90${DEG}`);
    keyRow(p, id, 1, 'curve-b', 'the rest of y = sin(x)');
    draw(p, id, [{ name: 'kept', fn: sinD, from: -90, to: 90 }, { name: 'rest', cls: 'curve-b', fn: sinD, from: 90, to: 360 }]);
    level(p, id, { name: 'k', y: 0.5, text: 'y = 0.5', at: 330 });
    // the arrow runs along the line, from the angle outside the range to the angle inside it
    seg(p, id, { name: 'move', x1: 150, y1: 0.5, x2: 50, y2: 0.5 });
    const tip = p.X(30) + 10;
    const y = p.Y(0.5);
    p.raw(`<polygon class="arrowhead" points="${f2(tip)},${f2(y)} ${f2(tip + 18)},${f2(y - 10)} ${f2(tip + 18)},${f2(y + 10)}"/>`);
    mark(p, id, { name: 's3', x: 30, y: 0.5, text: `30${DEG}` });
    mark(p, id, { name: 's4', x: 150, y: 0.5, text: `150${DEG}` });
    return finish(p, {
      id,
      title: 'The graph of y = sin(x): an arrow along the line y = 0.5 goes from 150 degrees back to 30 degrees, which is on the kept piece',
      desc: `The sine wave from -90${DEG} to 360${DEG}. The kept piece, from -90${DEG} to 90${DEG}, is solid, and the rest is dashed. A dashed horizontal line, labelled y = 0.5, crosses the wave at the marked points (30${DEG}, 0.5) and (150${DEG}, 0.5). A solid arrow runs along the line from (150${DEG}, 0.5) on the dashed part to (30${DEG}, 0.5) on the solid piece. Both angles have the same sine, and only 30${DEG} is in the range.`,
    });
  },

  'trig-reciprocal-inverse-piece-cos': () => {
    const id = 'trig-reciprocal-inverse-piece-cos';
    const p = sketch(id, { xmin: -400, xmax: 400, ymin: -2.2, ymax: 2.2, rows: 2, height: 500 });
    keyRow(p, id, 0, 'curve', `kept: 0${DEG} to 180${DEG}`);
    keyRow(p, id, 1, 'curve-b', 'the rest of y = cos(x)');
    draw(p, id, [{ name: 'left', cls: 'curve-b', fn: cosD, from: -360, to: 0 }, { name: 'kept', fn: cosD, from: 0, to: 180 }, { name: 'right', cls: 'curve-b', fn: cosD, from: 180, to: 360 }]);
    mark(p, id, { name: 'e1', x: 0, y: 1, text: `(0${DEG}, 1)` });
    mark(p, id, { name: 'e2', x: 180, y: -1, text: `(180${DEG}, -1)` });
    return finish(p, {
      id,
      title: 'The graph of y = cos(x) from -360 degrees to 360 degrees, with only the piece from 0 degrees to 180 degrees kept',
      desc: `The cosine wave from -360${DEG} to 360${DEG}. The piece from 0${DEG} to 180${DEG} is solid. It falls all the way from the marked end point (0${DEG}, 1) to the marked end point (180${DEG}, -1). The rest of the wave is dashed.`,
    });
  },

  'trig-reciprocal-inverse-piece-tan': () => {
    const id = 'trig-reciprocal-inverse-piece-tan';
    const p = sketch(id, { xmin: -240, xmax: 240, ymin: -5, ymax: 5, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', `kept: between ${MINUS}90${DEG} and 90${DEG}`);
    keyRow(p, id, 1, 'curve-b', 'the rest of y = tan(x)');
    draw(p, id, [{ name: 'left', cls: 'curve-b', fn: tanD, from: -225, to: -90 }, { name: 'kept', fn: tanD, from: -90, to: 90 }, { name: 'right', cls: 'curve-b', fn: tanD, from: 90, to: 225 }]);
    vlevel(p, id, { name: 'v1', x: -90, text: `x = ${MINUS}90${DEG}`, at: 3.8 });
    vlevel(p, id, { name: 'v2', x: 90, text: `x = 90${DEG}`, at: -3.8 });
    return finish(p, {
      id,
      title: 'The graph of y = tan(x), with only the branch between -90 degrees and 90 degrees kept',
      desc: `The graph of y = tan(x) from -225${DEG} to 225${DEG}. Dashed vertical lines, labelled x = -90${DEG} and x = 90${DEG}, are asymptotes. The branch between them is solid. It rises through the origin, from far below to far above, so it takes every value once. The branches on each side are dashed.`,
    });
  },

  // ---- 5. sec(x) = 2: the line y = 2 cuts the graph at 60 and 300 ----
  'trig-reciprocal-inverse-sec-solve': () => {
    const id = 'trig-reciprocal-inverse-sec-solve';
    const p = sketch(id, { xmin: -70, xmax: 400, ymin: -4.2, ymax: 4.2, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = sec(x)');
    keyRow(p, id, 1, 'guide', 'y = 2');
    draw(p, id, [{ name: 'f', fn: secD, from: 0, to: 360 }]);
    level(p, id, { name: 'k', y: 2, text: 'y = 2', at: 380 });
    mark(p, id, { name: 's1', x: 60, y: 2, text: `60${DEG}` });
    mark(p, id, { name: 's2', x: 300, y: 2, text: `300${DEG}` });
    return finish(p, {
      id,
      title: 'The graph of y = sec(x) from 0 degrees to 360 degrees, cut by the line y = 2 at two points',
      desc: `The graph of y = sec(x) from 0${DEG} to 360${DEG}, in three pieces, with asymptotes at 90${DEG} and 270${DEG}. A dashed horizontal line, labelled y = 2, cuts the curve at two marked points: (60${DEG}, 2) on the first piece and (300${DEG}, 2) on the last piece. These two angles are the solutions of sec(x) = 2 between 0${DEG} and 360${DEG}. The middle piece lies below -1, so the line y = 2 does not meet it.`,
    });
  },

  // ---- 6. y = arcsin(x) is the reflection of y = sin(x) (restricted) in y = x ----
  'trig-reciprocal-inverse-arcsin': () => {
    const id = 'trig-reciprocal-inverse-arcsin';
    const p = sketch(id, { xmin: -2.2, xmax: 2.2, ymin: -2.2, ymax: 2.2, rows: 3, equal: true });
    keyRow(p, id, 0, 'curve', 'y = arcsin(x)');
    keyRow(p, id, 1, 'curve-b', 'y = sin(x), restricted');
    keyRow(p, id, 2, 'line', 'y = x');
    draw(p, id, [{ name: 'inv', fn: arcsinF, from: -1, to: 1 }, { name: 'orig', cls: 'curve-b', fn: Math.sin, from: -Math.PI / 2, to: Math.PI / 2 }]);
    seg(p, id, { name: 'diag', x1: -2, y1: -2, x2: 2, y2: 2, text: '' });
    mark(p, id, { name: 'a1', x: 1, y: Math.PI / 2, text: `(1, ${PI}/2)` });
    mark(p, id, { name: 'a2', x: -1, y: -Math.PI / 2, text: `(-1, ${MINUS}${PI}/2)` });
    mark(p, id, { name: 'b1', x: Math.PI / 2, y: 1, text: `(${PI}/2, 1)` });
    mark(p, id, { name: 'b2', x: -Math.PI / 2, y: -1, text: `(${MINUS}${PI}/2, -1)` });
    return finish(p, {
      id,
      title: 'The graph of y = arcsin(x), the reflection of the restricted sine curve in the line y = x',
      desc: `Two curves and a straight line, on axes with the same scale each way, in radians. The dashed curve is y = sin(x) for x from -${PI}/2 to ${PI}/2. The solid curve is y = arcsin(x) for x from -1 to 1. The straight line is y = x, and the two curves are mirror images of each other in it. The dashed curve has the marked end points (${PI}/2, 1) and (-${PI}/2, -1). The solid curve has the marked end points (1, ${PI}/2) and (-1, -${PI}/2). The solid curve is steepest at its two ends and passes through the origin.`,
    });
  },

  // ---- 7. y = arccos(x) is the reflection of y = cos(x) (restricted) in y = x ----
  'trig-reciprocal-inverse-arccos': () => {
    const id = 'trig-reciprocal-inverse-arccos';
    const p = sketch(id, { xmin: -1.6, xmax: 3.6, ymin: -1.6, ymax: 3.6, rows: 3, equal: true });
    keyRow(p, id, 0, 'curve', 'y = arccos(x)');
    keyRow(p, id, 1, 'curve-b', 'y = cos(x), restricted');
    keyRow(p, id, 2, 'line', 'y = x');
    draw(p, id, [{ name: 'inv', fn: arccosF, from: -1, to: 1 }, { name: 'orig', cls: 'curve-b', fn: Math.cos, from: 0, to: Math.PI }]);
    seg(p, id, { name: 'diag', x1: -1.5, y1: -1.5, x2: 3.5, y2: 3.5, text: '' });
    mark(p, id, { name: 'a1', x: -1, y: Math.PI, text: `(-1, ${PI})` });
    mark(p, id, { name: 'a2', x: 0, y: Math.PI / 2, text: `(0, ${PI}/2)` });
    mark(p, id, { name: 'a3', x: 1, y: 0, text: '(1, 0)' });
    return finish(p, {
      id,
      title: 'The graph of y = arccos(x), the reflection of the restricted cosine curve in the line y = x',
      desc: `Two curves and a straight line, on axes with the same scale each way, in radians. The dashed curve is y = cos(x) for x from 0 to ${PI}. The solid curve is y = arccos(x) for x from -1 to 1. The straight line is y = x, and the two curves are mirror images of each other in it. The solid curve falls from the marked point (-1, ${PI}) through the marked point (0, ${PI}/2) to the marked point (1, 0). It lies entirely above the x-axis, between heights 0 and ${PI}.`,
    });
  },

  // ---- 8. y = arctan(x) has two horizontal asymptotes ----
  // Drawn in degrees: this picture is not a reflection in y = x, so it does not need the same scale each way,
  // and the lesson's questions ask for the asymptote in degrees.
  'trig-reciprocal-inverse-arctan': () => {
    const id = 'trig-reciprocal-inverse-arctan';
    const p = sketch(id, { xmin: -7, xmax: 7, ymin: -126, ymax: 126, rows: 1, height: 520 });
    keyRow(p, id, 0, 'curve', 'y = arctan(x)');
    draw(p, id, [{ name: 'f', fn: (x) => (Math.atan(x) * 180) / Math.PI }]);
    level(p, id, { name: 'k1', y: 90, text: `y = 90${DEG}`, at: 5.5 });
    level(p, id, { name: 'k2', y: -90, text: `y = ${MINUS}90${DEG}`, at: -5.5 });
    mark(p, id, { name: 't1', x: 1, y: 45, text: `(1, 45${DEG})` });
    mark(p, id, { name: 't2', x: -1, y: -45, text: `(-1, ${MINUS}45${DEG})` });
    return finish(p, {
      id,
      title: 'The graph of y = arctan(x), which levels off at the lines y = 90 degrees and y = minus 90 degrees',
      desc: `The graph of y = arctan(x), with the angle y in degrees. It rises from left to right through the origin, and it is defined for every value of x. Two dashed horizontal lines, labelled y = 90${DEG} and y = -90${DEG}, are asymptotes: the curve gets closer and closer to them but never reaches them. The curve passes through the marked points (1, 45${DEG}) and (-1, -45${DEG}), and it is steepest at the origin.`,
    });
  },

  // ---- question figures: the picture shows the facts, never the answer ----
  'trig-reciprocal-inverse-q-sec-line': () => {
    const id = 'trig-reciprocal-inverse-q-sec-line';
    const p = sketch(id, { xmin: -70, xmax: 400, ymin: -4.2, ymax: 4.2, rows: 1, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = sec(x)');
    draw(p, id, [{ name: 'f', fn: secD, from: 0, to: 360 }]);
    level(p, id, { name: 'k', y: -3, text: 'y = -3', at: 380 });
    return finish(p, {
      id,
      title: 'The graph of y = sec(x) from 0 degrees to 360 degrees, with a dashed horizontal line at height -3',
      desc: `The graph of y = sec(x) from 0${DEG} to 360${DEG}, in three pieces. A dashed horizontal line, labelled y = -3, is drawn below the x-axis. The middle piece of the curve is a bowl that opens downwards, and the line crosses the curve where the bowl reaches that height.`,
    });
  },

  'trig-reciprocal-inverse-q-point': () => {
    const id = 'trig-reciprocal-inverse-q-point';
    const p = sketch(id, { xmin: -5, xmax: 3, ymin: -1.2, ymax: 5.5, rows: 0, equal: true });
    seg(p, id, { name: 'op', x1: 0, y1: 0, x2: -3, y2: 4, text: '' });
    seg(p, id, { name: 'drop', x1: -3, y1: 0, x2: -3, y2: 4, text: '' });
    mark(p, id, { name: 'p', x: -3, y: 4, text: `P(-3, 4)` });
    return finish(p, {
      id,
      title: 'The point P at (-3, 4), joined to the origin, with a vertical line down to the x-axis',
      desc: 'A pair of axes with the same scale on both. The marked point P is at (-3, 4), in the top left quarter. A solid line joins the origin to P. A second solid line drops straight down from P to the x-axis at (-3, 0).',
    });
  },
};
void half;
void t3;
