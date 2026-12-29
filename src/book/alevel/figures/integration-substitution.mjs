// Figures for the topic "Integration by substitution" (src/pages/courses/a-level/integration-substitution.html).
//
// Every curve, every shaded region and every guide line is drawn FROM the functions and numbers given here, so a
// picture cannot disagree with its equation. Each picture is a sketch: no grid and no scale numbers. What matters is marked on
// the picture itself, and the equation of each curve sits in a key above the graph, so no label sits on a curve.
//
// A picture of this topic has these kinds of marking:
//   point    a filled dot, usually with its coordinates beside it (a point that a question asks for has no label);
//   vguide   a dashed vertical line from the x-axis, with its equation ("x = 4") under the axis;
//   region   a shaded region under a curve, with a letter (R) inside it where the page refers to it.
//
// test/alevel-integration-substitution.spec.ts reads GEOM, CURVES and ITEMS to check each curve, each region (by its area)
// and each marked point against the page's own numbers.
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
function sketch(id, { xmin, xmax, ymin, ymax, rows = 2, height = 520, ylabel = 'y' }) {
  const top = 64 + ROW * (rows - 1) + 46;
  GEOM[id] = { width: W, height, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { points: [], vguides: [], hguides: [], regions: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, xlabel: id.endsWith('-u') ? 'u' : 'x', ylabel, width: W, height, top, bottom: BOTTOM, xmin, xmax, ymin, ymax });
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
const zero = () => 0;
const inspection = (x) => x * (x * x + 1) ** 3;
const xe = (x) => x * Math.exp(x * x);
const fraction = (x) => x / (x * x + 1);
const root = (x) => x / Math.sqrt(x + 1);
const fallingU = (x) => 1 - x * x;
const given = (x) => 1 / (1 + Math.sqrt(x));
const examA = (x) => x / Math.sqrt(2 * x + 1);
const examB = (x) => (6 * x) / (3 * x * x + 1);

export const FIGURES = {
  // ---- 1. the area under x(x^2 + 1)^3 from 0 to 1 ----
  'integration-substitution-inspection-area': () => {
    const id = 'integration-substitution-inspection-area';
    const p = sketch(id, { xmin: -0.3, xmax: 1.5, ymin: -1, ymax: 10.5, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x(x^2 + 1)^3');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 1');
    fill(p, id, { name: 'area', upper: inspection, from: 0, to: 1 });
    draw(p, id, [{ name: 'inspection', fn: inspection, from: 0, to: 1.05 }]);
    mark(p, id, { name: 'a', x: 1, y: 8, text: '(1, 8)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = x(x squared plus 1) cubed, from x = 0 to x = 1',
      desc: 'The curve y = x(x^2 + 1)^3 starts at the origin and rises, getting steeper, to the marked point (1, 8). The region under the curve, above the x-axis, between x = 0 and x = 1 is shaded.',
    });
  },

  // ---- 2. the area under x e^(x^2) from 0 to 1 ----
  'integration-substitution-xe-area': () => {
    const id = 'integration-substitution-xe-area';
    const p = sketch(id, { xmin: -0.3, xmax: 1.5, ymin: -0.4, ymax: 3.5, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x e^(x^2)');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 1');
    fill(p, id, { name: 'area', upper: xe, from: 0, to: 1 });
    draw(p, id, [{ name: 'xe', fn: xe, from: 0, to: 1.05 }]);
    mark(p, id, { name: 'a', x: 1, y: Math.E, text: '(1, e)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = x e to the power x squared, from x = 0 to x = 1',
      desc: 'The curve y = x e^(x^2) starts at the origin and rises, getting steeper, to the marked point (1, e), where e is about 2.72. The region under the curve, above the x-axis, between x = 0 and x = 1 is shaded.',
    });
  },

  // ---- 3. the area under x/(x^2 + 1) from 0 to 2 ----
  'integration-substitution-limits-area': () => {
    const id = 'integration-substitution-limits-area';
    const p = sketch(id, { xmin: -0.4, xmax: 3.0, ymin: -0.02, ymax: 0.62, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x/(x^2 + 1)');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 2');
    fill(p, id, { name: 'area', upper: fraction, from: 0, to: 2 });
    draw(p, id, [{ name: 'fraction', fn: fraction, from: 0, to: 2.9 }]);
    mark(p, id, { name: 'top', x: 1, y: 0.5, text: '(1, 1/2)' });
    mark(p, id, { name: 'end', x: 2, y: 0.4, text: '(2, 2/5)' });
    vguide(p, id, { name: 'upper', x: 2, to: 0.4, text: 'x = 2' });
    p.note(p.X(0), p.Y(0) + 40, 'x = 0', { cls: 'alt', anchor: 'middle' });
    return finish(p, {
      id,
      title: 'The area under the curve y = x over x squared plus 1, from x = 0 to x = 2',
      desc: 'The curve y = x/(x^2 + 1) starts at the origin, rises to a highest point marked (1, 1/2), and then falls slowly. It passes through the marked point (2, 2/5). The region under the curve, above the x-axis, between x = 0 and x = 2 is shaded. The limits are written under the axis: x = 0 and x = 2.',
    });
  },

  // ---- 3. the same area after u = x^2 + 1: under 1/(2u) from 1 to 5 ----
  'integration-substitution-limits-u': () => {
    const id = 'integration-substitution-limits-u';
    const p = sketch(id, { xmin: -0.3, xmax: 6.4, ymin: -0.28, ymax: 0.8, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = 1/(2u)');
    keyRow(p, id, 1, 'shade', 'the area from u = 1 to u = 5');
    const halfRecip = (u) => 1 / (2 * u);
    fill(p, id, { name: 'area', upper: halfRecip, from: 1, to: 5 });
    draw(p, id, [{ name: 'half', fn: halfRecip, from: 0.65, to: 6.2 }]);
    vguide(p, id, { name: 'lower', x: 1, to: 0.5, text: 'u = 1' });
    vguide(p, id, { name: 'upper', x: 5, to: 0.1, text: 'u = 5' });
    p.note(p.X(1), p.Y(0) + 76, 'from x = 0', { cls: 'alt', anchor: 'middle' });
    p.note(p.X(5), p.Y(0) + 76, 'from x = 2', { cls: 'alt', anchor: 'middle' });
    return finish(p, {
      id,
      title: 'The same area in u: under y = 1 over 2u, from u = 1 to u = 5',
      desc: 'The horizontal axis is u. The curve y = 1/(2u) falls to the right. The region under it, above the axis, from u = 1 to u = 5 is shaded. Under the limit u = 1 are the words from x = 0. Under the limit u = 5 are the words from x = 2. It is a different region under a different curve, with the same area as before.',
    });
  },

  // ---- 3c. u = 1 - x^2 falls as x runs from 0 to 1: the u-limits come out as 1, then 0 ----
  'integration-substitution-u-falls': () => {
    const id = 'integration-substitution-u-falls';
    const p = sketch(id, { xmin: -0.25, xmax: 1.45, ymin: -0.2, ymax: 1.3, rows: 1, height: 500, ylabel: 'u' });
    keyRow(p, id, 0, 'curve', 'u = 1 - x^2');
    draw(p, id, [{ name: 'u', fn: fallingU, from: 0, to: 1 }]);
    // an arrowhead on the curve, pointing the way x increases
    const at = 0.6;
    const [tipX, tipY] = [p.X(at), p.Y(fallingU(at))];
    const [dirX, dirY] = [p.X(at + 0.001) - tipX, p.Y(fallingU(at + 0.001)) - tipY];
    const size = Math.hypot(dirX, dirY);
    const [ux, uy] = [dirX / size, dirY / size];
    const corner = (along, across) => `${f2(tipX + along * ux - across * uy)},${f2(tipY + along * uy + across * ux)}`;
    p.raw(`<polygon class="arrowhead direction" data-at="${at}" points="${corner(14, 0)} ${corner(-10, 12)} ${corner(-10, -12)}"/>`);
    p.note(p.X(0.8), p.Y(0.86), 'u falls', { cls: 'alt', anchor: 'middle' });
    PENDING[id].taken.push({ x0: p.X(0.8) - 50, x1: p.X(0.8) + 50, y0: p.Y(0.86) - 26, y1: p.Y(0.86) + 8 });
    mark(p, id, { name: 'start', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'end', x: 1, y: 0, text: '(1, 0)' });
    return finish(p, {
      id,
      title: 'The graph of u = 1 minus x squared, falling as x goes from 0 to 1',
      desc: 'The horizontal axis is x and the vertical axis is u. The curve u = 1 - x^2 goes from the marked point (0, 1) down to the marked point (1, 0). An arrowhead on the curve points down and to the right, with the words u falls.',
    });
  },

  // ---- 4. the area under x/sqrt(x + 1) from 0 to 3 ----
  'integration-substitution-root-area': () => {
    const id = 'integration-substitution-root-area';
    const p = sketch(id, { xmin: -0.4, xmax: 4.2, ymin: -0.25, ymax: 1.95, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x/\u221a(x + 1)');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 3');
    fill(p, id, { name: 'area', upper: root, from: 0, to: 3 });
    draw(p, id, [{ name: 'root', fn: root, from: 0, to: 3.8 }]);
    mark(p, id, { name: 'a', x: 3, y: 1.5, text: '(3, 3/2)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = x over the square root of (x plus 1), from x = 0 to x = 3',
      desc: 'The curve y = x/\u221a(x + 1) starts at the origin and rises, more and more slowly. It passes through the marked point (3, 3/2). The region under the curve, above the x-axis, between x = 0 and x = 3 is shaded.',
    });
  },

  // ---- 5. the area under 1/(1 + sqrt(x)) from 0 to 4 ----
  'integration-substitution-given-area': () => {
    const id = 'integration-substitution-given-area';
    const p = sketch(id, { xmin: -0.5, xmax: 5.2, ymin: -0.15, ymax: 1.3, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = 1/(1 + \u221ax)');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 4');
    fill(p, id, { name: 'area', upper: given, from: 0, to: 4 });
    draw(p, id, [{ name: 'given', fn: given, from: 0, to: 5 }]);
    mark(p, id, { name: 'a', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'b', x: 4, y: 1 / 3, text: '(4, 1/3)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = 1 over (1 plus the square root of x), from x = 0 to x = 4',
      desc: 'The curve y = 1/(1 + \u221ax) starts at the marked point (0, 1) and falls to the right, steeply at first and then slowly. It passes through the marked point (4, 1/3). The region under the curve, above the x-axis, between x = 0 and x = 4 is shaded.',
    });
  },

  // ---- exam question figures: no answer given ----
  'integration-substitution-q-region-a': () => {
    const id = 'integration-substitution-q-region-a';
    const p = sketch(id, { xmin: -0.5, xmax: 5.2, ymin: -0.3, ymax: 2.0, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'C: y = x/\u221a(2x + 1)');
    keyRow(p, id, 1, 'shade', 'the region R');
    fill(p, id, { name: 'R', upper: examA, from: 0, to: 4, label: 'R' });
    draw(p, id, [{ name: 'C', fn: examA, from: 0, to: 5 }]);
    vguide(p, id, { name: 'right', x: 4, to: examA(4), text: 'x = 4' });
    return finish(p, {
      id,
      title: 'The curve C and the shaded region R, which is between the curve, the x-axis and a vertical line',
      desc: 'The curve C starts at the origin and rises, more and more slowly. A dashed vertical line marks x = 4. The region R is shaded and labelled R. It is bounded by the curve, the x-axis, the y-axis and the dashed line.',
    });
  },

  'integration-substitution-q-region-b': () => {
    const id = 'integration-substitution-q-region-b';
    const p = sketch(id, { xmin: -0.5, xmax: 3.1, ymin: -0.2, ymax: 2.1, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'D: y = 6x/(3x^2 + 1)');
    keyRow(p, id, 1, 'shade', 'the region R');
    fill(p, id, { name: 'R', upper: examB, from: 0, to: 2, label: 'R' });
    draw(p, id, [{ name: 'D', fn: examB, from: 0, to: 3 }]);
    vguide(p, id, { name: 'right', x: 2, to: examB(2), text: 'x = 2' });
    return finish(p, {
      id,
      title: 'The curve D and the shaded region R, which is between the curve, the x-axis and a vertical line',
      desc: 'The curve D starts at the origin, rises quickly to a highest point, and then falls slowly. A dashed vertical line marks x = 2. The region R is shaded and labelled R. It is bounded by the curve, the x-axis, the y-axis and the dashed line.',
    });
  },
};
