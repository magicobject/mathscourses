// Figures for the topic "Integrating standard functions" (src/pages/courses/a-level/integration-standard.html).
//
// Every curve, every shaded region and every guide line is drawn FROM the functions and numbers given here, so a
// picture cannot disagree with its equation. Each picture is a sketch: no grid and no scale numbers. What matters is marked on
// the picture itself, and the equation of each curve sits in a key above the graph, so no label sits on a curve.
//
// A picture of this topic has these kinds of marking:
//   point    a filled dot, usually with its coordinates beside it (a point that a question asks for has no label);
//   vguide   a dashed vertical line from the x-axis, with its equation ("x = 3") under the axis;
//   hguide   a dashed horizontal line from the y-axis, with its equation ("y = 4") left of the axis;
//   region   a shaded region between two curves, with a letter (A, B) inside it where the page refers to it.
//
// Angles are in radians throughout (this topic only works in radians).
//
// test/alevel-integration-standard.spec.ts reads GEOM, CURVES and ITEMS to check each curve, each region and each marked
// point against the page's own numbers, and checks that every label is nearest its own item, off every curve and every line,
// on its own item's side of the axes and the guide lines, and 4px clear of every other label.
import { clearPlane as plane, label } from '../figure-lib.mjs';

/** The size and range of each picture, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each picture in the order they are drawn: { name, cls, fn, from, to }. */
export const CURVES = {};
/** What is marked on each picture (see the header). */
export const ITEMS = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 60;
const ROW = 54; // the height of one row of the key above the graph
const SAMPLES = 4000; // how finely the placement (and the test) walk along each curve
const CHAR = 14; // the width allowed for one character of a label (the test allows 13, so there is a margin)
const MINW = 22; // and no label is narrower than this
const f2 = (n) => (Math.round(n * 100) / 100).toString();
const widthOf = (text) => Math.max(MINW, text.length * CHAR);

/** What each picture still has to place, and the boxes already taken. */
const PENDING = {};

/** A plane with no grid and no scale numbers, and a key above it of `rows` lines. */
function sketch(id, { xmin, xmax, ymin, ymax, rows = 2, height = 520 }) {
  const top = 64 + ROW * (rows - 1) + 46;
  GEOM[id] = { width: W, height, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { points: [], vguides: [], hguides: [], regions: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height, top, bottom: BOTTOM, xmin, xmax, ymin, ymax });
}

/** A key row: a sample of how something is drawn, then what it is. */
function keyRow(p, id, row, cls, text) {
  const y = 40 + ROW * row;
  if (cls === 'shade' || cls === 'hatch') {
    const x0 = LEFT;
    const pts = `${x0},${y - 20} ${x0 + 56},${y - 20} ${x0 + 56},${y + 2} ${x0},${y + 2}`;
    p.raw(cls === 'hatch' ? `<polygon class="shade-hatch" fill="url(#hatch)" points="${pts}"/>` : `<polygon class="shade" points="${pts}"/>`);
    p.raw(`<polyline class="axis" fill="none" points="${pts} ${x0},${y - 20}"/>`);
  } else {
    p.raw(`<line class="${cls}" x1="${LEFT}" y1="${y - 8}" x2="${LEFT + 56}" y2="${y - 8}"/>`);
  }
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
    p.curve(c.fn, { cls: c.cls ?? 'curve', from, to });
  }
}

/** A region between two curves (a piece of it: give a region several pieces by calling this for each, with the same name). */
function fill(p, id, { name, upper, lower = () => 0, from, to, hatch = false, label: text = '' }) {
  ITEMS[id].push({ name, kind: 'region', from, to, hatch, text });
  p.shade(upper, lower, from, to, { cls: hatch ? 'shade-hatch' : 'shade' });
  if (text) PENDING[id].regions.push({ name, upper, lower, from, to, text });
}

/** A marked point (a filled dot). With `text`, its label is placed by finish(), at the nearest clear spot. */
function mark(p, id, { name, x, y, text = '' }) {
  ITEMS[id].push({ name, kind: 'point', x, y, text });
  PENDING[id].points.push({ name, x, y, text });
}

/** A vertical dashed line from the x-axis up (or down) to height `to`, with its equation under the axis. */
function vguide(p, id, { name, x, to, text }) {
  ITEMS[id].push({ name, kind: 'vguide', x, to, text });
  p.line(x, 0, x, to, { cls: 'guide' });
  PENDING[id].vguides.push({ name, x, to, text });
}

/** A horizontal dashed line from the y-axis across to x = `to`, with its equation left of the axis. */
function hguide(p, id, { name, y, to, text }) {
  ITEMS[id].push({ name, kind: 'hguide', y, to, text });
  p.line(0, y, to, y, { cls: 'guide' });
  PENDING[id].hguides.push({ name, y, to, text });
}

/**
 * Place every label. A label is a box (14px a character, 34px tall) that must: stay inside the picture; keep clear of every
 * curve, guide line, key line and other label; stay off every marker; sit on the same side of the axes and of every guide line
 * as the item it names; and sit nearer its own item than any other. Candidates are tried from the closest to the item outwards,
 * so each label lands as near its item as the picture allows. A region's letter goes where it is furthest inside the region.
 */
function place(p, id) {
  const g = GEOM[id];
  const { points, vguides, hguides, regions, taken } = PENDING[id];
  const px = (x) => p.X(x);
  const py = (y) => p.Y(y);
  const ax = px(Math.min(Math.max(0, g.xmin), g.xmax)); // where the y-axis is drawn
  const ay = py(Math.min(Math.max(0, g.ymin), g.ymax)); // where the x-axis is drawn
  // the drawn curves as pixel points, as the test samples them
  const dots = [];
  for (const c of CURVES[id]) {
    for (let i = 0; i <= SAMPLES; i += 1) {
      const x = c.from + ((c.to - c.from) * i) / SAMPLES;
      const y = c.fn(x);
      if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
      dots.push([px(x), py(y)]);
    }
  }
  // the axes, the guide lines and the axis letters are boxes that no label may touch
  taken.push({ m: 6, x0: px(g.xmin), x1: px(g.xmax) + 12, y0: ay - 3, y1: ay + 3 });
  taken.push({ m: 6, x0: ax - 3, x1: ax + 3, y0: py(g.ymax) - 12, y1: py(g.ymin) });
  taken.push({ x0: px(g.xmax) + 8, x1: px(g.xmax) + 40, y0: ay - 20, y1: ay + 20 });
  taken.push({ x0: ax - 16, x1: ax + 16, y0: py(g.ymax) - 50, y1: py(g.ymax) - 6 });
  for (const v of vguides) taken.push({ m: 6, owner: v.name, x0: px(v.x) - 3, x1: px(v.x) + 3, y0: Math.min(py(0), py(v.to)), y1: Math.max(py(0), py(v.to)) });
  for (const h of hguides) taken.push({ m: 6, owner: h.name, x0: Math.min(px(0), px(h.to)), x1: Math.max(px(0), px(h.to)), y0: py(h.y) - 3, y1: py(h.y) + 3 });
  const circles = points.map((q) => ({ name: q.name, cx: px(q.x), cy: py(q.y) }));
  const placed = [];
  const boxOf = (text, x, y, anchor) => {
    const width = widthOf(text);
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    return { x0, x1: x0 + width, y0: y - 26, y1: y + 8, cx: x0 + width / 2, cy: y - 8 };
  };
  // a region's letter is drawn in a smaller box than a label: a capital letter is about 17px tall (the box is centred on (x, y))
  const letterBox = (text, x, y) => ({ x0: x - widthOf(text) / 2, x1: x + widthOf(text) / 2, y0: y - 12, y1: y + 12, cx: x, cy: y });
  const why = {};
  const no = (reason) => { why[reason] = (why[reason] ?? 0) + 1; return false; };
  const base = (b, own, dotMargin = 5) => {
    if (b.x0 < 4 || b.x1 > W - 4 || b.y0 < 4 || b.y1 > GEOM[id].height - 4) return no('edge');
    for (const [qx, qy] of dots) if (qx > b.x0 - dotMargin && qx < b.x1 + dotMargin && qy > b.y0 - dotMargin && qy < b.y1 + dotMargin) return no('curve');
    for (const t of [...taken, ...placed]) {
      const margin = t.owner === own ? 0 : (t.m ?? 10); // a label may sit close beside its own guide line
      if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < margin && Math.max(t.y0 - b.y1, b.y0 - t.y1) < margin) return no('taken');
    }
    for (const c of circles) if (c.cx > b.x0 - 14 && c.cx < b.x1 + 14 && c.cy > b.y0 - 14 && c.cy < b.y1 + 14) return no('marker'); // a label never covers a marker
    return true;
  };
  /** The side rules for a point at pixel (qx, qy): same side of each axis, and of each guide line the label's height reaches. */
  const sides = (b, qx, qy) => {
    if (Math.abs(qx - ax) > 9) { if (qx > ax ? b.x0 < ax + 4 : b.x1 > ax - 4) return no('axis side'); }
    if (Math.abs(qy - ay) > 9) { if (qy < ay ? b.y1 > ay - 4 : b.y0 < ay + 4) return no('axis side'); }
    for (const v of vguides) {
      const gx = px(v.x);
      const reaches = b.y1 > Math.min(py(0), py(v.to)) && b.y0 < Math.max(py(0), py(v.to));
      if (reaches && Math.abs(qx - gx) > 9) { if (qx > gx ? b.x0 < gx + 4 : b.x1 > gx - 4) return no('guide side'); }
    }
    for (const h of hguides) {
      const gy = py(h.y);
      const reaches = b.x1 > Math.min(px(0), px(h.to)) && b.x0 < Math.max(px(0), px(h.to));
      if (reaches && Math.abs(qy - gy) > 9) { if (qy < gy ? b.y1 > gy - 4 : b.y0 < gy + 4) return no('guide side'); }
    }
    return true;
  };
  const out = [];
  const emit = (own, text, best, cls) => {
    placed.push(best.b);
    out.push(`<text class="svg-t${cls}" data-for="${own}" x="${f2(best.x)}" y="${f2(best.y)}" text-anchor="${best.anchor}">${label(text)}</text>`);
  };
  const fail = (own) => { throw new Error(`${id}: no place for the label of "${own}" ${JSON.stringify(why)}`); };

  // vertical guides: the label is under the x-axis, centred on the line
  for (const v of vguides) {
    let best = null;
    const below = v.to >= 0;
    for (const dy of below ? [40, 48] : [-24]) {
      for (const dx of [0, -8, 8, -16, 16, -26, 26, -40, 40]) {
        const b = boxOf(v.text, px(v.x) + dx, ay + dy, 'middle');
        if (base(b, v.name)) { best = { anchor: 'middle', x: px(v.x) + dx, y: ay + dy, b }; break; }
      }
      if (best) break;
    }
    if (!best) fail(v.name);
    emit(v.name, v.text, best, ' alt');
  }
  // horizontal guides: the label is left of the y-axis, level with the line
  for (const h of hguides) {
    let best = null;
    for (const dx of [-14, -22, -32]) {
      const b = boxOf(h.text, ax + dx, py(h.y) + 8, 'end');
      if (base(b, h.name)) { best = { anchor: 'end', x: ax + dx, y: py(h.y) + 8, b }; break; }
    }
    if (!best) fail(h.name);
    emit(h.name, h.text, best, ' alt');
  }
  // points: the nearest clear spot round each dot
  const around = (cx, cy) => {
    const cands = [];
    const dys = [-16, -22, -30, -40, -52, -66, -82, -98, -114, -130, -148, -168, 4, 10, 16, 22, 28, 34, 40, 46, 54, 64, 76, 90, 106, 124];
    for (const [anchor, dxs] of [['start', [16, 22, 30, 40, 52, 66, 84, 104, 126, 150, 176, 204]], ['end', [-16, -22, -30, -40, -52, -66, -84, -104, -126, -150, -176, -204]], ['middle', [0]]]) {
      for (const dx of dxs) for (const dy of dys) cands.push({ anchor, x: cx + dx, y: cy + dy, cost: Math.abs(dx) + Math.abs(dy - 10) * 0.8 });
    }
    return cands.sort((a, b) => a.cost - b.cost);
  };
  const labelled = points.filter((q) => q.text);
  for (const q of labelled) {
    const cx = px(q.x);
    const cy = py(q.y);
    let best = null;
    for (const c of around(cx, cy)) {
      const b = boxOf(q.text, c.x, c.y, c.anchor);
      if (!base(b, q.name) || !sides(b, cx, cy)) continue;
      const mine = Math.hypot(b.cx - cx, b.cy - cy);
      if (circles.some((o) => o.name !== q.name && Math.hypot(b.cx - o.cx, b.cy - o.cy) < mine + 2)) { no('near'); continue; }
      best = { ...c, b };
      break;
    }
    if (!best) fail(q.name);
    emit(q.name, q.text, best, '');
  }
  // a region's letter: where it is furthest inside the region
  for (const r of regions) {
    let best = null;
    let bestMargin = -1;
    for (let x = px(r.from); x <= px(r.to); x += 3) {
      for (let y = py(g.ymax); y <= py(g.ymin); y += 3) {
        const b = letterBox(r.text, x, y);
        // the whole box lies inside the region: test the corners, the edge midpoints and the centre
        let margin = Infinity;
        const spots = [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1], [b.cx, b.y0], [b.cx, b.y1], [b.x0, b.cy], [b.x1, b.cy], [b.cx, b.cy]];
        for (const [sx, sy] of spots) {
          const gx = g.xmin + ((sx - px(g.xmin)) / (px(g.xmax) - px(g.xmin))) * (g.xmax - g.xmin);
          if (gx <= r.from || gx >= r.to) { margin = -1; break; }
          const up = py(r.upper(gx));
          const lo = py(r.lower(gx));
          margin = Math.min(margin, lo - sy, sy - up, (sx - px(r.from)) / 3, (px(r.to) - sx) / 3);
        }
        if (margin < 4) { no(`margin ${Math.max(0, Math.round(margin))}`); continue; }
        if (margin <= bestMargin) continue;
        if (!base(b, r.name, 3)) continue;
        best = { anchor: 'middle', x, y: y + 8, b };
        bestMargin = margin;
      }
    }
    if (!best) fail(r.name);
    emit(r.name, r.text, best, ' alt');
  }
  for (const c of circles) p.raw(`<circle class="pt" data-name="${c.name}" cx="${f2(c.cx)}" cy="${f2(c.cy)}" r="7"/>`);
  for (const t of out) p.raw(t);
}

/** Labels get a halo in the page colour, so a label that crosses an axis or a guide stays readable. */
const finish = (p, meta) => {
  place(p, meta.id);
  return p.svg(meta).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');
};

// ---- the functions each picture is drawn from (the test holds its own copy of these) ----
const PI = Math.PI;
const E = Math.E;
const PIC = String.fromCharCode(0x3c0);
const sec2 = (x) => 1 / Math.cos(x) ** 2;
const zero = () => 0;

export const FIGURES = {
  // ---- 1. e^x: the area under the curve from 0 to 1 ----
  'integration-standard-exp-area': () => {
    const id = 'integration-standard-exp-area';
    const p = sketch(id, { xmin: -0.6, xmax: 1.6, ymin: -0.5, ymax: 3.4, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = e^x');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 1');
    fill(p, id, { name: 'area', upper: Math.exp, from: 0, to: 1 });
    draw(p, id, [{ name: 'exp', fn: Math.exp, from: -0.5, to: 1.5 }]);
    mark(p, id, { name: 'a', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'b', x: 1, y: E, text: '(1, e)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = e to the x from x = 0 to x = 1',
      desc: 'The curve y = e^x rises to the right. It passes through the marked points (0, 1) and (1, e), where e is about 2.72. The region under the curve, above the x-axis and between x = 0 and x = 1, is shaded. Its area is the integral of e^x from 0 to 1.',
    });
  },

  // ---- 2. 1/x: the area under the curve from 1 to 3 ----
  'integration-standard-recip-area': () => {
    const id = 'integration-standard-recip-area';
    const p = sketch(id, { xmin: -0.5, xmax: 4.2, ymin: -0.4, ymax: 2.4, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = 1/x');
    keyRow(p, id, 1, 'shade', 'the area from x = 1 to x = 3');
    fill(p, id, { name: 'area', upper: (x) => 1 / x, from: 1, to: 3 });
    draw(p, id, [{ name: 'recip', fn: (x) => 1 / x, from: 0.4, to: 4.1 }]);
    mark(p, id, { name: 'a', x: 1, y: 1, text: '(1, 1)' });
    mark(p, id, { name: 'b', x: 3, y: 1 / 3, text: '(3, 1/3)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = 1 over x from x = 1 to x = 3',
      desc: 'The curve y = 1/x falls to the right and gets close to the x-axis. It passes through the marked points (1, 1) and (3, 1/3). The region under the curve, above the x-axis and between x = 1 and x = 3, is shaded. Its area is the integral of 1/x from 1 to 3.',
    });
  },

  // ---- 2. ln|x|: two branches, mirrored, with mirrored tangents ----
  'integration-standard-ln-abs': () => {
    const id = 'integration-standard-ln-abs';
    const fn = (x) => Math.log(Math.abs(x));
    const p = sketch(id, { xmin: -4.6, xmax: 4.6, ymin: -1.8, ymax: 2.8, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = ln |x|');
    keyRow(p, id, 1, 'tangent', 'tangents at x = 2 and x = -2');
    draw(p, id, [
      { name: 'left', fn, from: -4.5, to: -0.05 },
      { name: 'right', fn, from: 0.05, to: 4.5 },
      { name: 'tl', cls: 'tangent', fn: (x) => Math.log(2) - (x + 2) / 2, from: -3.4, to: -0.8 },
      { name: 'tr', cls: 'tangent', fn: (x) => Math.log(2) + (x - 2) / 2, from: 0.8, to: 3.4 },
    ]);
    mark(p, id, { name: 'l', x: -2, y: Math.log(2), text: 'gradient -1/2' });
    mark(p, id, { name: 'r', x: 2, y: Math.log(2), text: 'gradient 1/2' });
    return finish(p, {
      id,
      title: 'The two branches of y = ln |x| and the tangents at x = 2 and x = -2',
      desc: 'The curve y = ln |x| has two branches, one on each side of the y-axis. Each is the mirror image of the other. Both fall steeply near the y-axis. A tangent touches the right branch at x = 2 and is labelled gradient 1/2. A tangent touches the left branch at x = -2 and is labelled gradient -1/2. The two tangents are mirror images too.',
    });
  },

  // ---- 2. 1/x on both sides of 0: the same size of region, one counted negative ----
  'integration-standard-recip-sides': () => {
    const id = 'integration-standard-recip-sides';
    const fn = (x) => 1 / x;
    const p = sketch(id, { xmin: -4, xmax: 4, ymin: -2.4, ymax: 2.4, rows: 3, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = 1/x');
    keyRow(p, id, 1, 'shade', 'from x = 1 to x = 3');
    keyRow(p, id, 2, 'hatch', 'same size, counted negative');
    fill(p, id, { name: 'right', upper: fn, from: 1, to: 3 });
    fill(p, id, { name: 'left', upper: zero, lower: fn, from: -3, to: -1, hatch: true });
    draw(p, id, [{ name: 'left', fn, from: -3.9, to: -0.4 }, { name: 'right', fn, from: 0.4, to: 3.9 }]);
    PENDING[id].taken.push({ x0: p.X(-3), x1: p.X(-1), y0: p.Y(0), y1: p.Y(-1) }); // no number may sit on the hatching
    for (const x of [-3, -1, 1, 3]) mark(p, id, { name: `x${x}`, x, y: 0, text: String(x).replace('-', '\u2212') });
    // the y-axis is the asymptote: the note sits in the empty quarter below the axis, right of it
    p.note(p.X(0) + 18, p.Y(-1.35), 'no integral', { cls: 'alt' });
    p.note(p.X(0) + 18, p.Y(-1.35) + 46, 'across x = 0', { cls: 'alt' });
    return finish(p, {
      id,
      title: 'The curve y = 1/x on both sides of 0, with a region on each side',
      desc: 'The curve y = 1/x has two branches. One is above the x-axis on the right of the y-axis and one is below it on the left. On the right, the region between the curve and the x-axis from x = 1 to x = 3 is shaded. On the left, the region from x = -3 to x = -1 is hatched. It has the same size, but its integral is counted negative. The points -3, -1, 1 and 3 are marked on the x-axis. Below the x-axis, right of the y-axis, the words say: no integral across x = 0.',
    });
  },

  // ---- 3. sin x: the area under one arch ----
  'integration-standard-sin-area': () => {
    const id = 'integration-standard-sin-area';
    const p = sketch(id, { xmin: -0.5, xmax: 3.9, ymin: -0.4, ymax: 1.5, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = sin(x)');
    keyRow(p, id, 1, 'shade', `the area from x = 0 to x = ${PIC}`);
    fill(p, id, { name: 'area', upper: Math.sin, from: 0, to: PI });
    draw(p, id, [{ name: 'sin', fn: Math.sin, from: 0, to: 3.6 }]);
    mark(p, id, { name: 'a', x: 0, y: 0, text: '(0, 0)' });
    mark(p, id, { name: 'b', x: PI, y: 0, text: `(${PIC}, 0)` });
    return finish(p, {
      id,
      title: 'The area under one arch of the curve y = sin(x), from x = 0 to x = pi',
      desc: 'One arch of the curve y = sin(x). It starts at the marked point (0, 0), rises to a top of height 1 and comes back down to the marked point (pi, 0). The region between the arch and the x-axis, from x = 0 to x = pi, is shaded. All of it is above the x-axis.',
    });
  },

  // ---- 3. cos x: the parts above and below the axis ----
  'integration-standard-cos-cancel': () => {
    const id = 'integration-standard-cos-cancel';
    const p = sketch(id, { xmin: -0.5, xmax: 3.9, ymin: -1.4, ymax: 1.4, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = cos(x)');
    keyRow(p, id, 1, 'hatch', 'B is below the x-axis');
    fill(p, id, { name: 'A', upper: Math.cos, from: 0, to: PI / 2, label: 'A' });
    fill(p, id, { name: 'B', upper: zero, lower: Math.cos, from: PI / 2, to: PI, hatch: true, label: 'B' });
    draw(p, id, [{ name: 'cos', fn: Math.cos, from: 0, to: 3.6 }]);
    mark(p, id, { name: 'a', x: PI / 2, y: 0, text: `(${PIC}/2, 0)` });
    return finish(p, {
      id,
      title: 'The curve y = cos(x) from x = 0 to x = pi, with the region above the x-axis and the region below it',
      desc: 'The curve y = cos(x) starts at height 1 when x = 0, falls through the marked point (pi/2, 0), and reaches height -1 when x = pi. From x = 0 to x = pi/2 the curve is above the x-axis, and the region under it is shaded and labelled A. From x = pi/2 to x = pi the curve is below the x-axis, and the region between the axis and the curve is hatched and labelled B. The two regions have the same size and shape, one above the axis and one below.',
    });
  },

  // ---- 4. sec^2 x: the area under the curve from 0 to pi/4 ----
  'integration-standard-sec-area': () => {
    const id = 'integration-standard-sec-area';
    const p = sketch(id, { xmin: -0.3, xmax: 1.2, ymin: -0.3, ymax: 3.3, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = sec^2(x)');
    keyRow(p, id, 1, 'shade', `the area from x = 0 to x = ${PIC}/4`);
    fill(p, id, { name: 'area', upper: sec2, from: 0, to: PI / 4 });
    draw(p, id, [{ name: 'sec', fn: sec2, from: 0, to: 1 }]);
    mark(p, id, { name: 'a', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'b', x: PI / 4, y: 2, text: `(${PIC}/4, 2)` });
    return finish(p, {
      id,
      title: 'The area under the curve y = sec squared x from x = 0 to x = pi over 4',
      desc: 'The curve y = sec^2(x), which is 1 over cos^2(x). It starts at the marked point (0, 1) and rises more and more steeply to the marked point (pi/4, 2). The region under the curve, above the x-axis and between x = 0 and x = pi/4, is shaded.',
    });
  },

  // ---- 4. sec^2 x from 0 to pi: an asymptote inside the limits ----
  'integration-standard-sec-gap': () => {
    const id = 'integration-standard-sec-gap';
    const top = 6;
    const upper = (x) => Math.min(sec2(x), top);
    const p = sketch(id, { xmin: -0.4, xmax: 3.6, ymin: -0.8, ymax: top, rows: 2, height: 620 });
    keyRow(p, id, 0, 'curve', 'y = sec^2(x)');
    keyRow(p, id, 1, 'shade', 'area not finite');
    fill(p, id, { name: 'left', upper, from: 0, to: PI / 2 });
    fill(p, id, { name: 'right', upper, from: PI / 2, to: PI });
    draw(p, id, [{ name: 'left', fn: sec2, from: 0, to: PI / 2 - 0.02 }, { name: 'right', fn: sec2, from: PI / 2 + 0.02, to: PI }]);
    vguide(p, id, { name: 'gap', x: PI / 2, to: top, text: `x = ${PIC}/2` });
    mark(p, id, { name: 'a', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'b', x: PI, y: 1, text: `(${PIC}, 1)` });
    return finish(p, {
      id,
      title: 'The curve y = sec squared x from x = 0 to x = pi, with an asymptote at pi over 2',
      desc: 'The curve y = sec^2(x) from x = 0 to x = pi. It starts at the marked point (0, 1) and ends at the marked point (pi, 1). Near the dashed line x = pi/2 both parts shoot up and leave the top of the picture. The region under them is shaded right up to the edge. Its area is not finite.',
    });
  },

  // ---- 6. 2x/(x^2+1): the numerator is the derivative of the denominator ----
  'integration-standard-ratio-area': () => {
    const id = 'integration-standard-ratio-area';
    const fn = (x) => (2 * x) / (x * x + 1);
    const p = sketch(id, { xmin: -0.4, xmax: 2.8, ymin: -0.3, ymax: 1.4, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = 2x/(x^2 + 1)');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 2');
    fill(p, id, { name: 'area', upper: fn, from: 0, to: 2 });
    draw(p, id, [{ name: 'ratio', fn, from: 0, to: 2.7 }]);
    mark(p, id, { name: 'top', x: 1, y: 1, text: '(1, 1)' });
    mark(p, id, { name: 'end', x: 2, y: 0.8, text: '(2, 4/5)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = 2x over x squared plus 1, from x = 0 to x = 2',
      desc: 'The curve y = 2x/(x^2 + 1) starts at the origin, rises to a top at the marked point (1, 1), then falls slowly towards the x-axis. It passes through the marked point (2, 4/5). The region under the curve, above the x-axis and between x = 0 and x = 2, is shaded.',
    });
  },

  // ---- 7. cos^2 x swings about the height 1/2 ----
  'integration-standard-cos-squared': () => {
    const id = 'integration-standard-cos-squared';
    const fn = (x) => Math.cos(x) ** 2;
    const p = sketch(id, { xmin: -1.2, xmax: 3.9, ymin: -0.3, ymax: 1.3, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = cos^2(x)');
    keyRow(p, id, 1, 'shade', `the area from x = 0 to x = ${PIC}`);
    fill(p, id, { name: 'area', upper: fn, from: 0, to: PI });
    draw(p, id, [{ name: 'sq', fn, from: 0, to: 3.6 }]);
    hguide(p, id, { name: 'half', y: 0.5, to: PI, text: 'y = 1/2' });
    mark(p, id, { name: 'a', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'b', x: PI, y: 1, text: `(${PIC}, 1)` });
    return finish(p, {
      id,
      title: 'The area under the curve y = cos squared x from x = 0 to x = pi, and the line y = 1/2',
      desc: 'The curve y = cos^2(x) starts at the marked point (0, 1), falls to 0 when x = pi/2, and rises again to the marked point (pi, 1). It never goes below the x-axis. A dashed line marks y = 1/2, halfway up. The curve swings equally above and below this line. The region under the curve, between x = 0 and x = pi, is shaded.',
    });
  },

  // ---- exam question figures: no answer given ----
  'integration-standard-q-exp': () => {
    const id = 'integration-standard-q-exp';
    const fn = (x) => Math.exp(2 * x) + 2;
    const p = sketch(id, { xmin: -0.4, xmax: 1.6, ymin: -1.2, ymax: 12.5, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'C: y = e^(2x) + 2');
    keyRow(p, id, 1, 'shade', 'the region R');
    fill(p, id, { name: 'R', upper: fn, from: 0, to: Math.log(3), label: 'R' });
    draw(p, id, [{ name: 'C', fn, from: -0.3, to: 1.5 }]);
    vguide(p, id, { name: 'limit', x: Math.log(3), to: 11, text: 'x = ln 3' });
    return finish(p, {
      id,
      title: 'The curve C and the shaded region R, which is between the curve, the two axes and a vertical line',
      desc: 'The curve C rises to the right and gets steeper. A dashed vertical line marks x = ln 3. The region R is shaded and labelled R. It is bounded by the curve above, the x-axis below, the y-axis on the left and the dashed line on the right.',
    });
  },

  'integration-standard-q-trig': () => {
    const id = 'integration-standard-q-trig';
    const fn = (x) => 4 * Math.sin(x) ** 2;
    const p = sketch(id, { xmin: -0.3, xmax: 1.5, ymin: -0.4, ymax: 4.4, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'C: y = 4 sin^2(x)');
    keyRow(p, id, 1, 'shade', 'the region R');
    fill(p, id, { name: 'R', upper: fn, from: 0, to: PI / 3, label: 'R' });
    draw(p, id, [{ name: 'C', fn, from: 0, to: 1.4 }]);
    vguide(p, id, { name: 'limit', x: PI / 3, to: 3, text: `x = ${PIC}/3` });
    return finish(p, {
      id,
      title: 'The curve C and the shaded region R, which is between the curve, the x-axis and a vertical line',
      desc: 'The curve C starts at the origin and rises to the right in an S shape: slowly at first, most steeply near the middle of the picture, then less steeply as it nears the right-hand edge. A dashed vertical line marks x = pi/3. The region R is shaded and labelled R. It is bounded by the curve above, the x-axis below, and the dashed line on the right.',
    });
  },

  'integration-standard-q-ratio': () => {
    const id = 'integration-standard-q-ratio';
    const fn = (x) => (6 * x) / (x * x + 4);
    const p = sketch(id, { xmin: -0.4, xmax: 3.2, ymin: -0.3, ymax: 1.9, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'C: y = 6x/(x^2 + 4)');
    keyRow(p, id, 1, 'shade', 'the region R');
    fill(p, id, { name: 'R', upper: fn, from: 0, to: 2, label: 'R' });
    draw(p, id, [{ name: 'C', fn, from: 0, to: 3.1 }]);
    vguide(p, id, { name: 'limit', x: 2, to: 1.5, text: 'x = 2' });
    return finish(p, {
      id,
      title: 'The curve C and the shaded region R, which is between the curve, the x-axis and a vertical line',
      desc: 'The curve C starts at the origin, rises to a top, then falls slowly. A dashed vertical line marks x = 2, where the curve is at its highest point. The region R is shaded and labelled R. It is bounded by the curve above, the x-axis below, and the dashed line on the right.',
    });
  },
};
