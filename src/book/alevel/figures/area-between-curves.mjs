// Figures for the topic "Area between curves and integration as a limit" (src/pages/courses/a-level/area-between-curves.html).
//
// Every curve, every shaded region, every strip and every guide line is drawn FROM the functions and numbers given here, so a
// picture cannot disagree with its equation. Each picture is a sketch: no grid and no scale numbers. What matters is marked on
// the picture itself, and the equation of each curve sits in a key above the graph, so no label sits on a curve.
//
// A picture of this topic has these kinds of marking:
//   point    a filled dot, usually with its coordinates beside it (a point that a question asks for has no label);
//   vguide   a dashed vertical line from the x-axis, with its equation ("x = 3") under the axis;
//   hguide   a dashed horizontal line from the y-axis, with its equation ("y = 4") left of the axis;
//   region   a shaded region between two curves, with a letter (A, B) inside it where the page refers to it;
//   strips   rectangles under a curve, for the limit of a sum.
//
// test/alevel-area-between-curves.spec.ts reads GEOM, CURVES and ITEMS to check each curve, each region, each strip and each marked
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

/**
 * A key row: a sample of how something is drawn, then what it is. `shade` and `hatch` are regions (outlined in ink);
 * `shade-strip` and `hatch-strip` are strips, and their sample is drawn exactly as a strip is (same fill or hatch, same outline).
 */
function keyRow(p, id, row, cls, text) {
  const y = 40 + ROW * row;
  if (cls === 'shade' || cls === 'hatch' || cls === 'shade-strip' || cls === 'hatch-strip') {
    const x0 = LEFT;
    const pts = `${x0},${y - 20} ${x0 + 56},${y - 20} ${x0 + 56},${y + 2} ${x0},${y + 2}`;
    if (cls.endsWith('-strip')) {
      p.raw(shapeOf(pts, cls === 'hatch-strip', true));
    } else {
      p.raw(shapeOf(pts, cls === 'hatch', false));
      p.raw(`<polyline class="axis" fill="none" points="${pts} ${x0},${y - 20}"/>`);
    }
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

/** One shaded or hatched polygon. A strip also carries the class `strip`, which outlines it (public/css/book-alevel.css). */
function shapeOf(points, hatch, isStrip) {
  const cls = `${hatch ? 'shade-hatch' : 'shade'}${isStrip ? ' strip' : ''}`;
  return `<polygon class="${cls}"${hatch ? ' fill="url(#hatch)"' : ''} points="${points}"/>`;
}

/** A filled polygon through graph points, shaded or hatched (`isStrip`: a thin strip, outlined). */
function polygon(p, pts, hatch, isStrip = false) {
  p.raw(shapeOf(pts.map(([x, y]) => `${f2(p.X(x))},${f2(p.Y(y))}`).join(' '), hatch, isStrip));
}

/** A thin rectangle from y = low to y = high, from x = from to x = to (a strip). */
function rect(p, id, { name, from, to, low = 0, high, hatch = false }) {
  ITEMS[id].push({ name, kind: 'rect', from, to, low, high, hatch });
  polygon(p, [[from, low], [to, low], [to, high], [from, high]], hatch, true);
}

/** A region between two curves of y, given as x = left(y) and x = right(y) from y = from to y = to. */
function fillY(p, id, { name, left = () => 0, right, from, to, hatch = false }) {
  ITEMS[id].push({ name, kind: 'regionY', from, to, hatch });
  const pts = [];
  const n = 240;
  for (let i = 0; i <= n; i += 1) { const y = from + ((to - from) * i) / n; pts.push([right(y), y]); }
  for (let i = n; i >= 0; i -= 1) { const y = from + ((to - from) * i) / n; pts.push([left(y), y]); }
  polygon(p, pts, hatch);
}

/** A thin rectangle across a region of y: from x = left to x = right, from y = from to y = to. */
function rectY(p, id, { name, left, right, from, to, hatch = true }) {
  ITEMS[id].push({ name, kind: 'rectY', left, right, from, to, hatch });
  polygon(p, [[left, from], [right, from], [right, to], [left, to]], hatch, true);
}

/** A short tick across the x-axis at each of `values`, with the number under it. */
function numberXAxis(p, id, values) {
  const axisY = p.Y(0);
  for (const x of values) {
    p.raw(`<line class="tick" x1="${f2(p.X(x))}" y1="${f2(axisY - 6)}" x2="${f2(p.X(x))}" y2="${f2(axisY + 6)}"/>`);
    p.note(p.X(x), axisY + 32, String(x), { anchor: 'middle' });
    PENDING[id].taken.push({ x0: p.X(x) - widthOf(String(x)) / 2, x1: p.X(x) + widthOf(String(x)) / 2, y0: axisY + 6, y1: axisY + 40 });
  }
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
const sq = (x) => x * x;
const zero = () => 0;

/**
 * n equal strips under y = fn(x) from a to b. kind: 'left' (the left edge sets the height), 'right' (the right edge), or 'both'
 * (the right-edge strips hatched, and the left-edge strips shaded on top of them).
 */
function strips(p, id, { fn, a, b, n, kind }) {
  const w = (b - a) / n;
  const heights = (edge) => Array.from({ length: n }, (_, i) => fn(a + (i + edge) * w));
  const draw1 = (side, hs, hatch) => hs.forEach((h, i) => rect(p, id, { name: `${side}${i}`, from: a + i * w, to: a + (i + 1) * w, high: h, hatch }));
  if (kind === 'both') draw1('right', heights(1), true);
  if (kind === 'right') draw1('right', heights(1), false);
  else draw1('left', heights(0), false);
}

const FIG_STRIP_RANGE = { xmin: -0.5, xmax: 3.8, ymin: -1, ymax: 10, rows: 2, height: 560 };

/**
 * Four small graphs in one picture: y = x^2 from 0 to 3 with 3, 6, 12 and 24 strips. Each panel has its own box, in pixels.
 * The gap written under a panel is worked out here from the strips drawn, so it cannot disagree with them.
 */
export const STRIP_PANELS = {
  id: 'area-between-curves-strips-halving',
  width: W, height: 700, xmin: 0, xmax: 3, ymin: 0, ymax: 9,
  panels: [
    { n: 3, left: 40, right: 280, top: 160, bottom: 340 },
    { n: 6, left: 330, right: 570, top: 160, bottom: 340 },
    { n: 12, left: 40, right: 280, top: 430, bottom: 610 },
    { n: 24, left: 330, right: 570, top: 430, bottom: 610 },
  ],
};

function stripPanels() {
  const { id, width, height, xmin, xmax, ymin, ymax, panels } = STRIP_PANELS;
  ITEMS[id] = [];
  PENDING[id] = { taken: [] };
  const whole = plane({ width, height, left: 0, right: 0, top: 0, bottom: 0, xmin: 0, xmax: width, ymin: 0, ymax: height, grid: false, axes: false, ticks: false });
  keyRow(whole, id, 0, 'shade-strip', 'lower strips');
  keyRow(whole, id, 1, 'hatch-strip', 'the extra in the upper strips');
  for (const { n, left, right, top, bottom } of panels) {
    const p = plane({ width, height, left, right: width - right, top, bottom: height - bottom, xmin, xmax, ymin, ymax, grid: false, axes: false, ticks: false });
    const w = (xmax - xmin) / n;
    let gap = 0;
    for (let i = 0; i < n; i += 1) {
      const [low, high] = [sq(i * w), sq((i + 1) * w)];
      gap += w * (high - low);
      if (low > 0) rect(p, id, { name: `n${n}-lower${i}`, from: i * w, to: (i + 1) * w, high: low });
      rect(p, id, { name: `n${n}-extra${i}`, from: i * w, to: (i + 1) * w, low, high, hatch: true });
    }
    p.raw(`<line class="axis" x1="${left - 10}" y1="${bottom}" x2="${right + 10}" y2="${bottom}"/><line class="axis" x1="${left}" y1="${bottom + 10}" x2="${left}" y2="${top - 10}"/>`);
    p.curve(sq);
    p.note((left + right) / 2, bottom + 42, `n = ${n}, gap ${gap}`, { anchor: 'middle' });
    whole.raw(/<\/defs>([\s\S]*)<\/svg>$/.exec(p.svg({ id, title: '', desc: '' }))[1].replaceAll(`url(#${id}-hatch)`, 'url(#hatch)'));
  }
  return whole.svg({
    id,
    title: 'The strips under y = x squared from 0 to 3, with 3, 6, 12 and 24 strips',
    desc: 'Four small graphs of y = x^2 from x = 0 to x = 3. In each one the lower strips are shaded, and the extra piece of each upper strip is hatched. The hatched area is the gap between the two sums. With n = 3 strips the gap is 9. With n = 6 it is 4.5. With n = 12 it is 2.25. With n = 24 it is 1.125. Each time the strips are half as wide, and the hatched area is half as large.',
  });
}

export const FIGURES = {
  // ---- 1a. why the gap halves ----
  [STRIP_PANELS.id]: stripPanels,

  'area-between-curves-strips-column': () => {
    const id = 'area-between-curves-strips-column';
    const p = sketch(id, { xmin: -0.3, xmax: 5.4, ymin: -1.4, ymax: 10, rows: 3, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'shade-strip', 'six lower strips');
    keyRow(p, id, 2, 'hatch-strip', 'the extra in the upper strips');
    strips(p, id, { fn: sq, a: 0, b: 3, n: 6, kind: 'left' });
    // each hatched piece is drawn twice: in its place, and slid straight across into one column
    for (const [name, shift] of [['extra', 0], ['slid', 4]]) {
      for (let i = 0; i < 6; i += 1) {
        const from = shift || i * 0.5;
        rect(p, id, { name: `${name}${i}`, from, to: from + 0.5, low: sq(i * 0.5), high: sq((i + 1) * 0.5), hatch: true });
      }
    }
    draw(p, id, [{ name: 'f', fn: sq, from: 0, to: 3.1 }]);
    const arrowY = p.Y(7.6);
    p.raw(`<line class="line" x1="${f2(p.X(3.12))}" y1="${f2(arrowY)}" x2="${f2(p.X(3.72))}" y2="${f2(arrowY)}"/><polygon class="arrowhead" points="${f2(p.X(3.9))},${f2(arrowY)} ${f2(p.X(3.9) - 16)},${f2(arrowY - 8)} ${f2(p.X(3.9) - 16)},${f2(arrowY + 8)}"/>`);
    p.note(p.X(3.9), p.Y(9) - 16, 'height 9');
    p.note(p.X(4.25), p.Y(0) + 36, 'width 0.5', { anchor: 'middle' });
    return finish(p, {
      id,
      title: 'The extra pieces of the six upper strips, slid across into one column',
      desc: 'The curve y = x^2 from x = 0 to x = 3 with six shaded lower strips of width 0.5. The extra piece on top of each, up to the upper strip, is hatched. To the right, an arrow shows the six hatched pieces slid straight across. They stack into one column with no gaps and no overlaps. The column is 0.5 wide and 9 high.',
    });
  },

  // ---- 1. the area under a curve as a sum of strips ----
  'area-between-curves-strips-lower': () => {
    const id = 'area-between-curves-strips-lower';
    const p = sketch(id, FIG_STRIP_RANGE);
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'shade-strip', 'six strips, left-edge heights');
    strips(p, id, { fn: sq, a: 0, b: 3, n: 6, kind: 'left' });
    draw(p, id, [{ name: 'f', fn: sq, from: 0, to: 3.1 }]);
    mark(p, id, { name: 'end', x: 3, y: 9, text: '(3, 9)' });
    return finish(p, {
      id,
      title: 'Six strips under the curve y = x squared from x = 0 to x = 3, each as tall as the curve at its left edge',
      desc: 'A graph of the curve y equals x squared, rising from the origin to the marked point (3, 9). Under it are six rectangles of width 0.5, from x = 0 to x = 3. Each rectangle is as tall as the curve at its left edge, so its top corner on the right is below the curve and the strips together fit inside the area under the curve. The first strip has height 0.',
    });
  },

  'area-between-curves-strips-upper': () => {
    const id = 'area-between-curves-strips-upper';
    const p = sketch(id, FIG_STRIP_RANGE);
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'shade-strip', 'six strips, right-edge heights');
    strips(p, id, { fn: sq, a: 0, b: 3, n: 6, kind: 'right' });
    draw(p, id, [{ name: 'f', fn: sq, from: 0, to: 3.1 }]);
    mark(p, id, { name: 'end', x: 3, y: 9, text: '(3, 9)' });
    return finish(p, {
      id,
      title: 'Six strips under the curve y = x squared from x = 0 to x = 3, each as tall as the curve at its right edge',
      desc: 'A graph of the curve y equals x squared, rising from the origin to the marked point (3, 9). Six rectangles of width 0.5 stand on the x-axis from x = 0 to x = 3. Each rectangle is as tall as the curve at its right edge, so its top left corner is above the curve and the strips together cover the area under the curve with a little to spare.',
    });
  },

  'area-between-curves-strips-line': () => {
    const id = 'area-between-curves-strips-line';
    const p = sketch(id, { xmin: -0.4, xmax: 2.8, ymin: -0.3, ymax: 2.6, rows: 3, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x');
    keyRow(p, id, 1, 'shade-strip', 'lower strips (left-edge heights)');
    keyRow(p, id, 2, 'hatch-strip', 'the extra in the upper strips');
    strips(p, id, { fn: (x) => x, a: 0, b: 2, n: 4, kind: 'both' });
    draw(p, id, [{ name: 'f', fn: (x) => x, from: 0, to: 2.1 }]);
    numberXAxis(p, id, [0.5, 1, 1.5, 2]); // the edges of the four strips
    mark(p, id, { name: 'end', x: 2, y: 2, text: '(2, 2)' });
    return finish(p, {
      id,
      title: 'Four lower strips and four upper strips under the line y = x from x = 0 to x = 2',
      desc: 'A graph of the straight line y equals x from the origin to the marked point (2, 2). Four strips of width 0.5 stand under it. The lower strips, shaded, are as tall as the line at their left edges, with heights 0, 0.5, 1 and 1.5. The upper strips are as tall as the line at their right edges, with heights 0.5, 1, 1.5 and 2. Each upper strip is a lower strip with a hatched square on top, of side 0.5. The four squares add up to an area of 1, so the upper sum is 2.5.',
    });
  },

  'area-between-curves-strips-four': () => {
    const id = 'area-between-curves-strips-four';
    const p = sketch(id, { xmin: -0.4, xmax: 2.8, ymin: -0.5, ymax: 5, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'shade-strip', 'four equal strips under the curve');
    strips(p, id, { fn: sq, a: 0, b: 2, n: 4, kind: 'left' });
    draw(p, id, [{ name: 'f', fn: sq, from: 0, to: 2.2 }]);
    return finish(p, {
      id,
      title: 'Four equal strips under the curve y = x squared from x = 0 to x = 2',
      desc: 'A graph of the curve y equals x squared from the origin, rising to the right. Under it, from x = 0 to x = 2, are four rectangles of equal width. Each rectangle is as tall as the curve at its left edge.',
    });
  },

  'area-between-curves-q-strips-down': () => {
    const id = 'area-between-curves-q-strips-down';
    const down = (x) => 4 - x * x;
    const p = sketch(id, { xmin: -0.4, xmax: 2.8, ymin: -0.5, ymax: 4.8, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = 4 - x^2');
    keyRow(p, id, 1, 'shade-strip', 'four strips, left-edge heights');
    strips(p, id, { fn: down, a: 0, b: 2, n: 4, kind: 'left' });
    draw(p, id, [{ name: 'f', fn: down, from: -0.2, to: 2.2 }]);
    return finish(p, {
      id,
      title: 'Four equal strips under the curve y = 4 minus x squared from x = 0 to x = 2',
      desc: 'A graph of the curve y equals 4 minus x squared, which starts high on the y-axis and falls to the right. Under it, from x = 0 to x = 2, are four rectangles of equal width. Each rectangle is as tall as the curve at its left edge.',
    });
  },

  // ---- 2. the area between two curves: a strip has height upper minus lower ----
  'area-between-curves-strip-between': () => {
    const id = 'area-between-curves-strip-between';
    const up = (x) => 6 * x - x * x;
    const p = sketch(id, { xmin: -0.5, xmax: 4, ymin: -1, ymax: 10, rows: 3, height: 600 });
    keyRow(p, id, 0, 'curve', 'upper curve y = 6x - x^2');
    keyRow(p, id, 1, 'curve-b', 'lower curve y = x^2');
    keyRow(p, id, 2, 'hatch-strip', 'one thin strip at x = 1');
    fill(p, id, { name: 'lens', upper: up, lower: sq, from: 0, to: 3 });
    rect(p, id, { name: 'strip', from: 0.9, to: 1.1, low: 1, high: 5, hatch: true });
    draw(p, id, [{ name: 'upper', fn: up, from: 0, to: 4 }, { name: 'lower', fn: sq, cls: 'curve-b', from: 0, to: 3.2 }]);
    mark(p, id, { name: 'top', x: 1, y: 5, text: '(1, 5)' });
    mark(p, id, { name: 'bottom', x: 1, y: 1, text: '(1, 1)' });
    return finish(p, {
      id,
      title: 'The region between the curves y = 6x minus x squared and y = x squared, with one thin strip',
      desc: 'Two curves from the origin: the upper curve y equals 6x minus x squared, and the lower curve y equals x squared. The region between them is shaded. One thin hatched strip stands at x = 1. Its top end is the point (1, 5) on the upper curve and its bottom end is the point (1, 1) on the lower curve, so the strip is 5 minus 1, which is 4, tall.',
    });
  },

  'area-between-curves-sqrt-parabola': () => {
    const id = 'area-between-curves-sqrt-parabola';
    const p = sketch(id, { xmin: -0.4, xmax: 1.7, ymin: -0.3, ymax: 1.7, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = √x');
    keyRow(p, id, 1, 'curve-b', 'y = x^2');
    fill(p, id, { name: 'region', upper: Math.sqrt, lower: sq, from: 0, to: 1 });
    draw(p, id, [{ name: 'root', fn: Math.sqrt, from: 0, to: 1.7 }, { name: 'square', fn: sq, cls: 'curve-b', from: 0, to: 1.3 }]);
    mark(p, id, { name: 'origin', x: 0, y: 0, text: '(0, 0)' });
    mark(p, id, { name: 'meet', x: 1, y: 1, text: '(1, 1)' });
    return finish(p, {
      id,
      title: 'The region between y = square root of x and y = x squared',
      desc: 'Two curves that meet at the points (0, 0) and (1, 1). The upper curve is y equals the square root of x, which rises steeply and then flattens. The lower curve is y equals x squared, which starts flat and then rises. The small region between them, from x = 0 to x = 1, is shaded.',
    });
  },

  'area-between-curves-lens': () => {
    const id = 'area-between-curves-lens';
    const p = sketch(id, { xmin: -3, xmax: 3, ymin: -5, ymax: 5, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'upper curve y = 4 - x^2');
    keyRow(p, id, 1, 'curve-b', 'lower curve y = x^2 - 4');
    fill(p, id, { name: 'lens', upper: (x) => 4 - x * x, lower: (x) => x * x - 4, from: -2, to: 2 });
    draw(p, id, [{ name: 'upper', fn: (x) => 4 - x * x, from: -2.5, to: 2.5 }, { name: 'lower', fn: (x) => x * x - 4, cls: 'curve-b', from: -2.5, to: 2.5 }]);
    mark(p, id, { name: 'left', x: -2, y: 0, text: '(-2, 0)' });
    mark(p, id, { name: 'right', x: 2, y: 0, text: '(2, 0)' });
    return finish(p, {
      id,
      title: 'The region between y = 4 minus x squared and y = x squared minus 4',
      desc: 'Two parabolas that meet at the points (-2, 0) and (2, 0), both on the x-axis. The upper curve y equals 4 minus x squared opens downwards and the lower curve y equals x squared minus 4 opens upwards. The region between them, from x = -2 to x = 2, is shaded. It lies partly above the x-axis and partly below it.',
    });
  },

  'area-between-curves-parabolas': () => {
    const id = 'area-between-curves-parabolas';
    const up = (x) => 6 * x - x * x;
    const p = sketch(id, { xmin: -0.5, xmax: 4, ymin: -1, ymax: 10, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'upper curve y = 6x - x^2');
    keyRow(p, id, 1, 'curve-b', 'lower curve y = x^2');
    fill(p, id, { name: 'lens', upper: up, lower: sq, from: 0, to: 3 });
    draw(p, id, [{ name: 'upper', fn: up, from: 0, to: 4 }, { name: 'lower', fn: sq, cls: 'curve-b', from: 0, to: 3.2 }]);
    mark(p, id, { name: 'origin', x: 0, y: 0 });
    mark(p, id, { name: 'meet', x: 3, y: 9 });
    return finish(p, {
      id,
      title: 'The region between y = 6x minus x squared and y = x squared',
      desc: 'Two curves that meet at the origin and at one other marked point. The upper curve y equals 6x minus x squared rises, peaks and falls. The lower curve y equals x squared rises more slowly at first. The region between them is shaded. Its two end points are marked with dots and have no labels.',
    });
  },

  'area-between-curves-q-both-below': () => {
    const id = 'area-between-curves-q-both-below';
    const p = sketch(id, { xmin: -2.4, xmax: 2.4, ymin: -4.8, ymax: 1, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = x^2 - 4');
    keyRow(p, id, 1, 'curve-b', 'y = -3');
    fill(p, id, { name: 'region', upper: () => -3, lower: (x) => x * x - 4, from: -1, to: 1 });
    draw(p, id, [{ name: 'curve', fn: (x) => x * x - 4, from: -2.2, to: 2.2 }, { name: 'line', fn: () => -3, cls: 'curve-b', from: -2.2, to: 2.2 }]);
    mark(p, id, { name: 'left', x: -1, y: -3 });
    mark(p, id, { name: 'right', x: 1, y: -3 });
    return finish(p, {
      id,
      title: 'The shaded region between the curve y = x squared minus 4 and the line y = -3',
      desc: 'A graph of the upward parabola y equals x squared minus 4, which has its lowest point at (0, -4), and the horizontal line y equals -3. They meet at two marked points, one on each side of the y-axis. The small region between the line above and the curve below is shaded. All of it is below the x-axis.',
    });
  },

  // ---- 3. when the curves cross between the limits ----
  'area-between-curves-cross-two': () => {
    const id = 'area-between-curves-cross-two';
    const p = sketch(id, { xmin: -0.5, xmax: 3.8, ymin: -1, ymax: 10.5, rows: 2, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = x + 2');
    keyRow(p, id, 1, 'curve-b', 'y = x^2');
    fill(p, id, { name: 'A', upper: (x) => x + 2, lower: sq, from: 0, to: 2, label: 'A' });
    fill(p, id, { name: 'B', upper: sq, lower: (x) => x + 2, from: 2, to: 3, hatch: true, label: 'B' });
    vguide(p, id, { name: 'limit', x: 3, to: 9, text: 'x = 3' });
    draw(p, id, [{ name: 'line', fn: (x) => x + 2, from: 0, to: 3.8 }, { name: 'parabola', fn: sq, cls: 'curve-b', from: 0, to: 3.2 }]);
    mark(p, id, { name: 'cross', x: 2, y: 4, text: '(2, 4)' });
    return finish(p, {
      id,
      title: 'The line y = x + 2 and the curve y = x squared from x = 0 to x = 3, which cross at x = 2',
      desc: 'The straight line y equals x plus 2 and the curve y equals x squared. At x = 0 the line is at height 2 and the curve is at height 0. They cross at the marked point (2, 4). A dashed vertical line marks x = 3. From x = 0 to x = 2 the line is above the curve, and the region between them is shaded and labelled A. From x = 2 to x = 3 the curve is above the line, and the region between them is hatched and labelled B.',
    });
  },

  'area-between-curves-cross-cubic': () => {
    const id = 'area-between-curves-cross-cubic';
    const cube = (x) => x ** 3;
    const p = sketch(id, { xmin: -1.5, xmax: 1.5, ymin: -1.3, ymax: 1.3, rows: 2, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = x^3');
    keyRow(p, id, 1, 'curve-b', 'y = x');
    fill(p, id, { name: 'A', upper: cube, lower: (x) => x, from: -1, to: 0, label: 'A' });
    fill(p, id, { name: 'B', upper: (x) => x, lower: cube, from: 0, to: 1, hatch: true, label: 'B' });
    draw(p, id, [{ name: 'cube', fn: cube, from: -1.09, to: 1.09 }, { name: 'line', fn: (x) => x, cls: 'curve-b', from: -1.3, to: 1.3 }]);
    mark(p, id, { name: 'p1', x: -1, y: -1, text: '(-1, -1)' });
    mark(p, id, { name: 'p2', x: 0, y: 0, text: '(0, 0)' });
    mark(p, id, { name: 'p3', x: 1, y: 1, text: '(1, 1)' });
    return finish(p, {
      id,
      title: 'The curve y = x cubed and the line y = x, which meet at three points',
      desc: 'The curve y equals x cubed and the straight line y equals x meet at the three marked points (-1, -1), (0, 0) and (1, 1). Between x = -1 and x = 0 the cubic is above the line, and the region between them is shaded and labelled A. Between x = 0 and x = 1 the line is above the cubic, and the region between them is hatched and labelled B. The two regions are the same size and shape, turned half a turn about the origin.',
    });
  },

  'area-between-curves-cross-cubic-line': () => {
    const id = 'area-between-curves-cross-cubic-line';
    const c = (x) => x ** 3 - x * x;
    const p = sketch(id, { xmin: -1.8, xmax: 2.9, ymin: -2.4, ymax: 4.7, rows: 2, height: 700 });
    keyRow(p, id, 0, 'curve', 'y = x^3 - x^2');
    keyRow(p, id, 1, 'curve-b', 'y = 2x');
    fill(p, id, { name: 'A', upper: c, lower: (x) => 2 * x, from: -1, to: 0 });
    fill(p, id, { name: 'B', upper: (x) => 2 * x, lower: c, from: 0, to: 2, hatch: true });
    draw(p, id, [{ name: 'cubic', fn: c, from: -1.4, to: 2.4 }, { name: 'line', fn: (x) => 2 * x, cls: 'curve-b', from: -1.6, to: 2.8 }]);
    mark(p, id, { name: 'p1', x: -1, y: -2, text: '(-1, -2)' });
    mark(p, id, { name: 'p2', x: 0, y: 0, text: '(0, 0)' });
    mark(p, id, { name: 'p3', x: 2, y: 4, text: '(2, 4)' });
    return finish(p, {
      id,
      title: 'The curve y = x cubed minus x squared and the line y = 2x, which meet at three points',
      desc: 'The cubic curve y equals x cubed minus x squared and the straight line y equals 2x meet at the three marked points (-1, -2), (0, 0) and (2, 4). Between x = -1 and x = 0 the cubic is above the line, and the small region between them is shaded. Between x = 0 and x = 2 the line is above the cubic, and the larger region between them is hatched.',
    });
  },

  'area-between-curves-cross-faded': () => {
    const id = 'area-between-curves-cross-faded';
    const p = sketch(id, { xmin: -0.4, xmax: 4.6, ymin: -0.8, ymax: 16.8, rows: 2, height: 760 });
    keyRow(p, id, 0, 'curve', 'y = 3x');
    keyRow(p, id, 1, 'curve-b', 'y = x^2');
    fill(p, id, { name: 'A', upper: (x) => 3 * x, lower: sq, from: 0, to: 3, label: 'A' });
    fill(p, id, { name: 'B', upper: sq, lower: (x) => 3 * x, from: 3, to: 4, hatch: true, label: 'B' });
    vguide(p, id, { name: 'limit', x: 4, to: 16, text: 'x = 4' });
    draw(p, id, [{ name: 'line', fn: (x) => 3 * x, from: 0, to: 4.9 }, { name: 'parabola', fn: sq, cls: 'curve-b', from: 0, to: 4.1 }]);
    mark(p, id, { name: 'origin', x: 0, y: 0 });
    mark(p, id, { name: 'cross', x: 3, y: 9 });
    return finish(p, {
      id,
      title: 'The line y = 3x and the curve y = x squared from x = 0 to x = 4',
      desc: 'The straight line y equals 3x and the curve y equals x squared both start at the origin and cross at one other marked point, which has no label. A dashed vertical line marks x = 4. Before the crossing the line is above the curve, and the region between them is shaded and labelled A. After the crossing the curve is above the line, and the region between them, up to x = 4, is hatched and labelled B.',
    });
  },

  'area-between-curves-q-three': () => {
    const id = 'area-between-curves-q-three';
    const cube = (x) => x ** 3;
    const p = sketch(id, { xmin: -3.6, xmax: 3.6, ymin: -30, ymax: 30, rows: 2, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = x^3');
    keyRow(p, id, 1, 'curve-b', 'y = 9x');
    fill(p, id, { name: 'left', upper: cube, lower: (x) => 9 * x, from: -3, to: 0 });
    fill(p, id, { name: 'right', upper: (x) => 9 * x, lower: cube, from: 0, to: 3 });
    draw(p, id, [{ name: 'cube', fn: cube, from: -3.2, to: 3.2 }, { name: 'line', fn: (x) => 9 * x, cls: 'curve-b', from: -3.3, to: 3.3 }]);
    mark(p, id, { name: 'p1', x: -3, y: -27 });
    mark(p, id, { name: 'p2', x: 0, y: 0 });
    mark(p, id, { name: 'p3', x: 3, y: 27 });
    return finish(p, {
      id,
      title: 'The curve y = x cubed and the line y = 9x enclose two regions',
      desc: 'The cubic curve y equals x cubed and the straight line y equals 9x meet at three marked points, one at the origin, one to the left and one to the right. They enclose two shaded regions, one on each side of the y-axis. The points have no labels.',
    });
  },

  // ---- 4. regions with more than one boundary ----
  'area-between-curves-piece-line': () => {
    const id = 'area-between-curves-piece-line';
    const p = sketch(id, { xmin: -0.3, xmax: 2.6, ymin: -0.4, ymax: 2.3, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'curve-b', 'y = 2 - x');
    fill(p, id, { name: 'curvepart', upper: sq, from: 0, to: 1 });
    fill(p, id, { name: 'linepart', upper: (x) => 2 - x, from: 1, to: 2 });
    vguide(p, id, { name: 'split', x: 1, to: 1, text: 'x = 1' });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 1.5 }, { name: 'line', fn: (x) => 2 - x, cls: 'curve-b', from: 0, to: 2.4 }]);
    mark(p, id, { name: 'meet', x: 1, y: 1, text: '(1, 1)' });
    mark(p, id, { name: 'root', x: 2, y: 0, text: '(2, 0)' });
    return finish(p, {
      id,
      title: 'The region bounded by y = x squared, the line y = 2 minus x and the x-axis',
      desc: 'The curve y equals x squared and the line y equals 2 minus x meet at the marked point (1, 1). The line meets the x-axis at the marked point (2, 0). The region bounded by the curve, the line and the x-axis is shaded. Its top edge is the curve from the origin to (1, 1), then the line from (1, 1) to (2, 0). A dashed vertical line marks x = 1, where the top edge changes from the curve to the line.',
    });
  },

  'area-between-curves-piece-tangent': () => {
    const id = 'area-between-curves-piece-tangent';
    const tan = (x) => 4 * x - 4;
    const p = sketch(id, { xmin: -0.5, xmax: 2.9, ymin: -1, ymax: 5.4, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'curve-b', 'tangent y = 4x - 4');
    fill(p, id, { name: 'first', upper: sq, from: 0, to: 1 });
    fill(p, id, { name: 'second', upper: sq, lower: tan, from: 1, to: 2 });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 2.3 }, { name: 'tangent', fn: tan, cls: 'curve-b', from: 0.4, to: 2.6 }]);
    mark(p, id, { name: 'touch', x: 2, y: 4, text: '(2, 4)' });
    mark(p, id, { name: 'root', x: 1, y: 0, text: '(1, 0)' });
    return finish(p, {
      id,
      title: 'The region bounded by the curve y = x squared, its tangent at (2, 4) and the x-axis',
      desc: 'The curve y equals x squared and the straight line y equals 4x minus 4, which touches the curve at the marked point (2, 4). The line meets the x-axis at the marked point (1, 0). The region bounded by the curve, the tangent and the x-axis is shaded. From x = 0 to x = 1 it lies between the curve and the x-axis. From x = 1 to x = 2 it lies between the curve and the tangent.',
    });
  },

  'area-between-curves-piece-faded': () => {
    const id = 'area-between-curves-piece-faded';
    const p = sketch(id, { xmin: -0.5, xmax: 6.9, ymin: -1, ymax: 9.5, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'curve-b', 'y = 6 - x');
    fill(p, id, { name: 'curvepart', upper: sq, from: 0, to: 2 });
    fill(p, id, { name: 'linepart', upper: (x) => 6 - x, from: 2, to: 6 });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 3 }, { name: 'line', fn: (x) => 6 - x, cls: 'curve-b', from: 0, to: 6.5 }]);
    mark(p, id, { name: 'meet', x: 2, y: 4 });
    mark(p, id, { name: 'root', x: 6, y: 0 });
    return finish(p, {
      id,
      title: 'The region bounded by y = x squared, the line y = 6 minus x and the x-axis',
      desc: 'The curve y equals x squared and the line y equals 6 minus x meet at one marked point above the x-axis. The line meets the x-axis at a second marked point. Neither point has a label. The region bounded by the curve, the line and the x-axis is shaded: its top edge is the curve up to the first point, then the line down to the second.',
    });
  },

  'area-between-curves-q-piece': () => {
    const id = 'area-between-curves-q-piece';
    const p = sketch(id, { xmin: -0.5, xmax: 3.7, ymin: -1, ymax: 13.5, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'curve-b', 'y = 12 - 4x');
    fill(p, id, { name: 'curvepart', upper: sq, from: 0, to: 2 });
    fill(p, id, { name: 'linepart', upper: (x) => 12 - 4 * x, from: 2, to: 3 });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 3.6 }, { name: 'line', fn: (x) => 12 - 4 * x, cls: 'curve-b', from: 0, to: 3.4 }]);
    mark(p, id, { name: 'meet', x: 2, y: 4 });
    mark(p, id, { name: 'root', x: 3, y: 0 });
    return finish(p, {
      id,
      title: 'The region bounded by y = x squared, the line y = 12 minus 4x and the x-axis',
      desc: 'The curve y equals x squared and the line y equals 12 minus 4x meet at one marked point above the x-axis. The line meets the x-axis at a second marked point. Neither point has a label. The region bounded by the curve, the line and the x-axis is shaded.',
    });
  },

  'area-between-curves-q-tangent': () => {
    const id = 'area-between-curves-q-tangent';
    const tan = (x) => 6 * x - 9;
    const p = sketch(id, { xmin: -0.5, xmax: 4, ymin: -1, ymax: 16, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'curve-b', 'y = 6x - 9');
    fill(p, id, { name: 'first', upper: sq, from: 0, to: 1.5 });
    fill(p, id, { name: 'second', upper: sq, lower: tan, from: 1.5, to: 3 });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 4 }, { name: 'tangent', fn: tan, cls: 'curve-b', from: 0.8, to: 3.8 }]);
    mark(p, id, { name: 'touch', x: 3, y: 9 });
    mark(p, id, { name: 'root', x: 1.5, y: 0 });
    return finish(p, {
      id,
      title: 'The region bounded by the curve y = x squared, the line y = 6x minus 9 and the x-axis',
      desc: 'The curve y equals x squared and the straight line y equals 6x minus 9, which touches the curve at one marked point. The line meets the x-axis at a second marked point. Neither point has a label. The region bounded by the curve, the line and the x-axis is shaded.',
    });
  },

  // ---- 5. Extra: integrating with respect to y ----
  'area-between-curves-y-strip': () => {
    const id = 'area-between-curves-y-strip';
    const p = sketch(id, { xmin: -1.6, xmax: 2.7, ymin: -0.6, ymax: 5.2, rows: 3, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = x^2, with x at least 0');
    keyRow(p, id, 1, 'shade', 'the region, from y = 1 to y = 4');
    keyRow(p, id, 2, 'hatch-strip', 'one thin strip at y = 2');
    fillY(p, id, { name: 'region', right: Math.sqrt, from: 1, to: 4 });
    rectY(p, id, { name: 'strip', left: 0, right: Math.SQRT2, from: 1.9, to: 2.1 });
    hguide(p, id, { name: 'low', y: 1, to: 1, text: 'y = 1' });
    hguide(p, id, { name: 'high', y: 4, to: 2, text: 'y = 4' });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 2.25 }]);
    mark(p, id, { name: 'p1', x: 1, y: 1, text: '(1, 1)' });
    mark(p, id, { name: 'p2', x: 2, y: 4, text: '(2, 4)' });
    return finish(p, {
      id,
      title: 'The region between the curve y = x squared and the y-axis, from y = 1 to y = 4, with one horizontal strip',
      desc: 'The right-hand half of the parabola y equals x squared, through the marked points (1, 1) and (2, 4). Two dashed horizontal lines mark y = 1 and y = 4. The region between those lines, to the right of the y-axis and to the left of the curve, is shaded. One thin hatched horizontal strip lies across it at y = 2. It runs from the y-axis to the curve, so its length is the x-value on the curve.',
    });
  },

  'area-between-curves-y-sqrt-line': () => {
    const id = 'area-between-curves-y-sqrt-line';
    const p = sketch(id, { xmin: -0.3, xmax: 1.6, ymin: -0.2, ymax: 1.6, rows: 3, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'curve-b', 'y = x');
    keyRow(p, id, 2, 'hatch-strip', 'one thin strip at y = 0.25');
    fillY(p, id, { name: 'region', left: (y) => y, right: Math.sqrt, from: 0, to: 1 });
    rectY(p, id, { name: 'strip', left: 0.25, right: 0.5, from: 0.22, to: 0.28 });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 1.25 }, { name: 'line', fn: (x) => x, cls: 'curve-b', from: 0, to: 1.5 }]);
    mark(p, id, { name: 'origin', x: 0, y: 0, text: '(0, 0)' });
    mark(p, id, { name: 'meet', x: 1, y: 1, text: '(1, 1)' });
    return finish(p, {
      id,
      title: 'The region between the line y = x and the curve y = x squared, cut into thin horizontal strips',
      desc: 'The line y equals x and the curve y equals x squared meet at the marked points (0, 0) and (1, 1). The small region between them is shaded. One thin hatched horizontal strip lies across it at y = 0.25. It runs from the line, at x = 0.25, to the curve, at x = 0.5.',
    });
  },

  'area-between-curves-y-faded': () => {
    const id = 'area-between-curves-y-faded';
    const p = sketch(id, { xmin: -1.9, xmax: 4.4, ymin: -1, ymax: 10.8, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = x^2, with x at least 0');
    keyRow(p, id, 1, 'shade', 'the region, from y = 0 to y = 9');
    fillY(p, id, { name: 'region', right: Math.sqrt, from: 0, to: 9 });
    hguide(p, id, { name: 'top', y: 9, to: 3, text: 'y = 9' });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 3.2 }]);
    return finish(p, {
      id,
      title: 'The region between the curve y = x squared and the y-axis, from y = 0 to y = 9',
      desc: 'The right-hand half of the parabola y equals x squared, rising from the origin. A dashed horizontal line marks y = 9. The region to the right of the y-axis, to the left of the curve and below that line is shaded.',
    });
  },

  'area-between-curves-q-y': () => {
    const id = 'area-between-curves-q-y';
    const p = sketch(id, { xmin: -1.9, xmax: 4.4, ymin: -1, ymax: 10.8, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = x^2, with x at least 0');
    keyRow(p, id, 1, 'shade', 'the region, from y = 1 to y = 9');
    fillY(p, id, { name: 'region', right: Math.sqrt, from: 1, to: 9 });
    hguide(p, id, { name: 'low', y: 1, to: 1, text: 'y = 1' });
    hguide(p, id, { name: 'high', y: 9, to: 3, text: 'y = 9' });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 3.2 }]);
    return finish(p, {
      id,
      title: 'The region between the curve y = x squared and the y-axis, from y = 1 to y = 9',
      desc: 'The right-hand half of the parabola y equals x squared. Two dashed horizontal lines mark y = 1 and y = 9. The region to the right of the y-axis, to the left of the curve and between those two lines is shaded.',
    });
  },

  // ---- flip it: from the curves to the area, and from the area to the curves ----
  'area-between-curves-flip-k': () => {
    const id = 'area-between-curves-flip-k';
    const p = sketch(id, { xmin: -0.5, xmax: 4.1, ymin: -1, ymax: 11, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'curve-b', 'y = kx');
    fill(p, id, { name: 'lens', upper: (x) => 3 * x, lower: sq, from: 0, to: 3 });
    vguide(p, id, { name: 'limit', x: 3, to: 9, text: 'x = k' });
    draw(p, id, [{ name: 'parabola', fn: sq, from: 0, to: 3.2 }, { name: 'line', fn: (x) => 3 * x, cls: 'curve-b', from: 0, to: 3.6 }]);
    mark(p, id, { name: 'meet', x: 3, y: 9, text: '(k, k²)' });
    return finish(p, {
      id,
      title: 'The region between y = x squared and the line y = kx, drawn with k = 3',
      desc: 'The curve y equals x squared and the straight line y equals kx, both through the origin, drawn with k equal to 3 as an example. They meet again at the marked point with x-coordinate k, labelled (k, k squared). A dashed vertical line marks x = k. The region between them, from x = 0 to x = k, is shaded.',
    });
  },
};
