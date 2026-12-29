// Figures for the topic "Integrating with partial fractions" (src/pages/courses/a-level/integration-fractions.html).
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
// Every curve in this topic is a fraction with a straight-line denominator, so a dashed vertical line marks a value of x that the denominator cannot take.
//
// test/alevel-integration-fractions.spec.ts reads GEOM, CURVES and ITEMS to check each curve, each region and each marked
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
const zero = () => 0;
const linear = (x) => 3 / (2 * x + 1);
const squared = (x) => 4 / (x + 1) ** 2;
const sum = (x) => (3 * x + 5) / ((x + 1) * (x + 2));
const pieceA = (x) => 2 / (x + 1);
const pieceB = (x) => 1 / (x + 2);
const repeated = (x) => (3 * x * x + 9 * x - 3) / ((x - 1) * (x + 2) ** 2);
const between = (x) => 4 / ((x - 1) * (x + 3));
const examA = (x) => (3 * x + 7) / ((x + 1) * (x + 3));
const examB = (x) => (x * x + 8 * x + 3) / (x * (x + 1) ** 2);

export const FIGURES = {
  // ---- 1. A/(px+q): the area under 3/(2x+1) from 0 to 2 ----
  'integration-fractions-linear-area': () => {
    const id = 'integration-fractions-linear-area';
    const p = sketch(id, { xmin: -0.4, xmax: 2.9, ymin: -0.5, ymax: 3.6, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = 3/(2x + 1)');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 2');
    fill(p, id, { name: 'area', upper: linear, from: 0, to: 2 });
    draw(p, id, [{ name: 'linear', fn: linear, from: 0, to: 2.8 }]);
    mark(p, id, { name: 'a', x: 0, y: 3, text: '(0, 3)' });
    mark(p, id, { name: 'b', x: 2, y: 3 / 5, text: '(2, 3/5)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = 3 over 2x plus 1, from x = 0 to x = 2',
      desc: 'The curve y = 3/(2x + 1) starts at the marked point (0, 3) and falls to the right, getting close to the x-axis. It passes through the marked point (2, 3/5). The region under the curve, above the x-axis and between x = 0 and x = 2, is shaded. Its area is the integral of 3/(2x + 1) from 0 to 2.',
    });
  },

  // ---- 2. A/(px+q)^2: the area under 4/(x+1)^2 from 0 to 1 ----
  'integration-fractions-squared-area': () => {
    const id = 'integration-fractions-squared-area';
    const p = sketch(id, { xmin: -0.4, xmax: 2.4, ymin: -0.5, ymax: 4.6, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = 4/(x + 1)^2');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 1');
    fill(p, id, { name: 'area', upper: squared, from: 0, to: 1 });
    draw(p, id, [{ name: 'squared', fn: squared, from: 0, to: 2.3 }]);
    mark(p, id, { name: 'a', x: 0, y: 4, text: '(0, 4)' });
    mark(p, id, { name: 'b', x: 1, y: 1, text: '(1, 1)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = 4 over (x plus 1) squared, from x = 0 to x = 1',
      desc: 'The curve y = 4/(x + 1)^2 starts at the marked point (0, 4) and falls steeply to the right, then more slowly, and never goes below the x-axis. It passes through the marked point (1, 1). The region under the curve, above the x-axis and between x = 0 and x = 1, is shaded. Its area is the integral of 4/(x + 1)^2 from 0 to 1.',
    });
  },

  // ---- 3. two pieces: the area under the whole fraction is the areas under the pieces added ----
  'integration-fractions-two-pieces': () => {
    const id = 'integration-fractions-two-pieces';
    const p = sketch(id, { xmin: -0.4, xmax: 2.9, ymin: -0.4, ymax: 3.0, rows: 4, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = (3x + 5)/((x + 1)(x + 2))');
    keyRow(p, id, 1, 'curve-b', 'y = 2/(x + 1)');
    keyRow(p, id, 2, 'curve-c', 'y = 1/(x + 2)');
    keyRow(p, id, 3, 'shade', 'the area from x = 0 to x = 2');
    fill(p, id, { name: 'area', upper: sum, from: 0, to: 2 });
    draw(p, id, [
      { name: 'sum', fn: sum, from: 0, to: 2.8 },
      { name: 'a', cls: 'curve-b', fn: pieceA, from: 0, to: 2.8 },
      { name: 'b', cls: 'curve-c', fn: pieceB, from: 0, to: 2.8 },
    ]);
    mark(p, id, { name: 'a', x: 0, y: 5 / 2, text: '(0, 5/2)' });
    mark(p, id, { name: 'b', x: 2, y: 11 / 12, text: '(2, 11/12)' });
    return finish(p, {
      id,
      title: 'The curve y = (3x + 5) over (x + 1)(x + 2), and the two simpler curves that add up to it',
      desc: 'Three curves, all falling to the right. The solid curve y = (3x + 5)/((x + 1)(x + 2)) starts at the marked point (0, 5/2) and passes through the marked point (2, 11/12). Below it, the dashed curve y = 2/(x + 1) starts at height 2 and the dotted curve y = 1/(x + 2) starts at height 1/2. At every x the height of the solid curve is the dashed height plus the dotted height. The region under the solid curve, between x = 0 and x = 2, is shaded.',
    });
  },

  // ---- 4. a repeated factor: the area under the curve from 2 to 4 ----
  'integration-fractions-repeated-area': () => {
    const id = 'integration-fractions-repeated-area';
    const p = sketch(id, { xmin: 0.2, xmax: 4.8, ymin: -0.6, ymax: 4.4, rows: 2, height: 580 });
    keyRow(p, id, 0, 'curve', 'y = (3x^2 + 9x - 3)/((x - 1)(x + 2)^2)');
    keyRow(p, id, 1, 'shade', 'the area from x = 2 to x = 4');
    fill(p, id, { name: 'area', upper: repeated, from: 2, to: 4 });
    draw(p, id, [{ name: 'repeated', fn: repeated, from: 1.3, to: 4.7 }]);
    vguide(p, id, { name: 'asymptote', x: 1, to: 4.2, text: 'x = 1' });
    mark(p, id, { name: 'a', x: 2, y: 27 / 16, text: '(2, 27/16)' });
    mark(p, id, { name: 'b', x: 4, y: 3 / 4, text: '(4, 3/4)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = (3x squared + 9x - 3) over (x - 1)(x + 2) squared, from x = 2 to x = 4',
      desc: 'The curve falls from the top left, close to a dashed vertical line at x = 1 where the denominator of the fraction is 0, and then flattens out towards the x-axis. A dashed vertical line marks x = 1. The curve passes through the marked points (2, 27/16) and (4, 3/4). The region under the curve, above the x-axis and between x = 2 and x = 4, is shaded.',
    });
  },

  // ---- 5. a curve below the axis between two asymptotes ----
  'integration-fractions-negative-side': () => {
    const id = 'integration-fractions-negative-side';
    const p = sketch(id, { xmin: -4.2, xmax: 2.4, ymin: -3.4, ymax: 1.8, rows: 2, height: 620 });
    keyRow(p, id, 0, 'curve', 'y = 4/((x - 1)(x + 3))');
    keyRow(p, id, 1, 'hatch', 'the area from x = -2 to x = 0');
    fill(p, id, { name: 'area', upper: zero, lower: between, from: -2, to: 0, hatch: true });
    draw(p, id, [{ name: 'between', fn: between, from: -2.7, to: 0.7 }]);
    vguide(p, id, { name: 'left', x: -3, to: -3.2, text: 'x = -3' });
    vguide(p, id, { name: 'right', x: 1, to: -3.2, text: 'x = 1' });
    mark(p, id, { name: 'a', x: -2, y: 0, text: '(-2, 0)' });
    mark(p, id, { name: 'b', x: 0, y: 0, text: '(0, 0)' });
    return finish(p, {
      id,
      title: 'The curve y = 4 over (x - 1)(x + 3) between its two asymptotes, with the area below the x-axis hatched',
      desc: 'Between the dashed vertical lines x = -3 and x = 1 the curve y = 4/((x - 1)(x + 3)) is below the x-axis. It comes up from far below on the left, has a highest point of height -1 half way between the lines, and goes down again on the right. The marked points (-2, 0) and (0, 0) on the x-axis show where the shaded area starts and ends. The region between the x-axis and the curve, from x = -2 to x = 0, is hatched. All of it is below the x-axis.',
    });
  },

  // ---- 5. 1/(x - 1) from 0 to 3: an asymptote inside the limits ----
  'integration-fractions-gap': () => {
    const id = 'integration-fractions-gap';
    const fn = (x) => 1 / (x - 1);
    const p = sketch(id, { xmin: -0.6, xmax: 3.8, ymin: -4, ymax: 4, rows: 2, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = 1/(x - 1)');
    keyRow(p, id, 1, 'shade', 'from x = 0 to x = 3');
    fill(p, id, { name: 'left', upper: zero, lower: (x) => (x < 1 ? Math.max(fn(x), -4) : -4), from: 0, to: 1 });
    fill(p, id, { name: 'right', upper: (x) => (x > 1 ? Math.min(fn(x), 4) : 4), from: 1, to: 3 });
    draw(p, id, [{ name: 'left', fn, from: -0.5, to: 0.76 }, { name: 'right', fn, from: 1.24, to: 3.7 }]);
    // the asymptote runs the whole height of the picture, both sides of the axis
    p.line(1, -4, 1, 4, { cls: 'guide asymptote' });
    PENDING[id].taken.push({ x0: p.X(1) - 3, x1: p.X(1) + 3, y0: p.Y(4), y1: p.Y(-4) });
    vguide(p, id, { name: 'limit', x: 3, to: 0.5, text: 'x = 3' });
    p.note(p.X(1) + 16, p.Y(-1.7), 'no limit to the', { cls: 'alt' });
    p.note(p.X(1) + 16, p.Y(-1.7) + 46, 'area on either', { cls: 'alt' });
    p.note(p.X(1) + 16, p.Y(-1.7) + 92, 'side of x = 1', { cls: 'alt' });
    return finish(p, {
      id,
      title: 'The curve y = 1 over (x - 1) from x = 0 to x = 3, with an asymptote at x = 1 between the limits',
      desc: 'The curve y = 1/(x - 1) has two branches. A dashed line marks x = 1, which no branch crosses. Between x = 0 and x = 1 the curve is below the x-axis and falls out of the picture. Between x = 1 and x = 3 it is above the axis and comes down from the top of the picture. Both regions between the limits are shaded right up to the edge. A dashed line marks the limit x = 3, and the y-axis is the limit x = 0. The words say there is no limit to the area on either side of x = 1.',
    });
  },

  // ---- exam question figures: no answer given ----
  'integration-fractions-q-region-a': () => {
    const id = 'integration-fractions-q-region-a';
    const p = sketch(id, { xmin: -0.5, xmax: 4.4, ymin: -0.4, ymax: 2.9, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'C: y = (3x + 7)/((x + 1)(x + 3))');
    keyRow(p, id, 1, 'shade', 'the region R');
    fill(p, id, { name: 'R', upper: examA, from: 1, to: 3, label: 'R' });
    draw(p, id, [{ name: 'C', fn: examA, from: -0.3, to: 4.3 }]);
    vguide(p, id, { name: 'left', x: 1, to: 1.9, text: 'x = 1' });
    vguide(p, id, { name: 'right', x: 3, to: 1.9, text: 'x = 3' });
    return finish(p, {
      id,
      title: 'The curve C and the shaded region R, which is between the curve, the x-axis and two vertical lines',
      desc: 'The curve C falls to the right, quickly at first and then more slowly, and stays above the x-axis. Two dashed vertical lines mark x = 1 and x = 3. The region R is shaded and labelled R. It is bounded by the curve above, the x-axis below, and the two dashed lines.',
    });
  },

  'integration-fractions-q-region-b': () => {
    const id = 'integration-fractions-q-region-b';
    const p = sketch(id, { xmin: -0.5, xmax: 4.4, ymin: -0.5, ymax: 4.6, rows: 2, height: 580 });
    keyRow(p, id, 0, 'curve', 'D: y = (x^2 + 8x + 3)/(x(x + 1)^2)');
    keyRow(p, id, 1, 'shade', 'the region R');
    fill(p, id, { name: 'R', upper: examB, from: 1, to: 3, label: 'R' });
    draw(p, id, [{ name: 'D', fn: examB, from: 0.3, to: 4.3 }]);
    vguide(p, id, { name: 'left', x: 1, to: 3.4, text: 'x = 1' });
    vguide(p, id, { name: 'right', x: 3, to: 1.3, text: 'x = 3' });
    return finish(p, {
      id,
      title: 'The curve D and the shaded region R, which is between the curve, the x-axis and two vertical lines',
      desc: 'The curve D climbs very steeply beside the y-axis, where the denominator of the fraction is 0, comes down quickly, and then flattens out towards the x-axis. Two dashed vertical lines mark x = 1 and x = 3. The region R is shaded and labelled R. It is bounded by the curve above, the x-axis below, and the two dashed lines.',
    });
  },
};
