// Figures for the topic "First-order differential equations" (src/pages/courses/a-level/differential-equations.html).
//
// Every curve and every guide line is drawn FROM the functions and numbers given here, so a picture cannot disagree with its
// equation. Each picture is a sketch: no grid and no scale numbers. What matters is marked on the picture itself, and the equation
// of each curve sits in a key above the graph, so no label sits on a curve.
//
// A picture of this topic has these kinds of marking:
//   point    a filled dot, usually with its coordinates beside it;
//   vguide   a dashed vertical line from the x-axis, with its equation ("x = 1") under the axis;
//   hguide   a dashed horizontal line from the vertical axis, with its equation ("V = 40") left of the axis.
//
// test/alevel-differential-equations.spec.ts reads GEOM, CURVES and ITEMS to check each curve and each marked point against the
// page's own numbers, and that each curve is a solution of the differential equation the page names.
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
function sketch(id, { xmin, xmax, ymin, ymax, rows = 2, height = 520, xlabel = 'x', ylabel = 'y' }) {
  const top = 64 + ROW * (rows - 1) + 46;
  GEOM[id] = { width: W, height, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { points: [], vguides: [], hguides: [], regions: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height, top, bottom: BOTTOM, xmin, xmax, ymin, ymax, xlabel, ylabel });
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
const COOLING_K = Math.LN2 / 10; // the cooling picture: the temperature halves its distance from 20 every 10 minutes
const EXAM_COOLING_K = 0.05;
const family = (c) => (x) => x * x + c;
const growth = (a) => (x) => a * Math.exp(3 * x);
const shifted = (a) => (x) => a * Math.exp(2 * x) - 1;
const zeroLine = () => 0;
const squareOf = (k) => (x) => (x + k) ** 2;
const minusOne = () => -1;
const reciprocal = (x) => 1 / (1 - x * x);
const cooling = (t) => 20 + 60 * Math.exp(-COOLING_K * t);
const tankFromEmpty = (t) => 40 - 40 * Math.exp(-0.2 * t);
const tankFromFull = (t) => 40 + 20 * Math.exp(-0.2 * t);
const examCooling = (t) => 20 + 60 * Math.exp(-EXAM_COOLING_K * t);

/** The short gradient marks of the slope field: { x, y } is the middle of each mark. */
export const FIELD = [];

/** A short mark of gradient `slope` centred on (x, y), the same length on screen wherever it is. */
function gradientMark(p, id, x, y, slope) {
  const xScale = p.X(1) - p.X(0);
  const yScale = p.Y(0) - p.Y(1);
  const halfLength = 15; // pixels
  const k = halfLength / Math.hypot(xScale, slope * yScale);
  p.line(x - k, y - slope * k, x + k, y + slope * k, { cls: 'tick' });
  PENDING[id].taken.push({ m: 2, x0: p.X(x - k), x1: p.X(x + k), y0: Math.min(p.Y(y - slope * k), p.Y(y + slope * k)), y1: Math.max(p.Y(y - slope * k), p.Y(y + slope * k)) });
}

export const FIGURES = {
  // ---- 1. what dy/dx = 2x says: a gradient at every point ----
  'differential-equations-slope-field': () => {
    const id = 'differential-equations-slope-field';
    const p = sketch(id, { xmin: -2.6, xmax: 2.8, ymin: -1.6, ymax: 7.8, rows: 2, height: 620 });
    keyRow(p, id, 0, 'tick', 'gradient 2x at each point');
    keyRow(p, id, 1, 'curve', 'y = x^2 + 2');
    FIELD.length = 0;
    for (let x = -2; x <= 2.01; x += 0.5) {
      for (let y = 0; y <= 7; y += 1) {
        if (x > 1.2 && (y === 2 || y === 3)) continue; // room for the label of the point
        FIELD.push({ x, y });
        gradientMark(p, id, x, y, 2 * x);
      }
    }
    draw(p, id, [{ name: 'c=2', fn: family(2), from: -2.3, to: 2.3 }]);
    mark(p, id, { name: 'a', x: 1, y: 3, text: '(1, 3)' });
    return finish(p, {
      id,
      title: 'Short marks showing the gradient 2x at many points, with one solution curve',
      desc: 'Many short straight marks on a grid. Each has gradient 2x at its own point, so the marks are flat on the y-axis, lean down on the left of it and up on the right, more steeply further out. Marks in one upright column lean the same way. A solid curve y = x^2 + 2 runs along the marks and passes through the marked point (1, 3).',
    });
  },

  // ---- dy/dx = 2 sqrt(y): two right-hand halves of parabolas, and the solution y = 0 that no constant gives ----
  'differential-equations-square-root': () => {
    const id = 'differential-equations-square-root';
    const p = sketch(id, { xmin: -3.0, xmax: 2.6, ymin: -0.8, ymax: 9.4, rows: 3, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = (x + 2)^2');
    keyRow(p, id, 1, 'curve-b', 'y = (x + 1)^2');
    keyRow(p, id, 2, 'curve-c', 'y = 0 is also a solution');
    draw(p, id, [
      { name: 'k=2', fn: squareOf(2), from: -2, to: 0.95 },
      { name: 'k=1', cls: 'curve-b', fn: squareOf(1), from: -1, to: 1.95 },
      { name: 'zero', cls: 'curve-c', fn: zeroLine, from: -3.0, to: 2.6 },
    ]);
    mark(p, id, { name: 'a', x: 0, y: 4, text: '(0, 4)' });
    PENDING[id].taken.push({ m: 0, x0: p.X(0) - 22, x1: p.X(0), y0: p.Y(4) - 50, y1: p.Y(4) + 50 }); // keeps the label well clear of the curve
    // y = 0 lies along the axis: a solid line in another colour, heavier than a curve, so it does not read as the axis
    return finish(p, {
      id,
      title: 'Two solution curves of dy/dx equals 2 root y, and the solution y equals 0',
      desc: 'The solid curve y = (x + 2)^2 starts on the horizontal axis at x = -2 and rises through the marked point (0, 4). The dashed curve y = (x + 1)^2 has the same shape and starts one unit further right. The horizontal axis is drawn as a heavy line, and the key above the graph says y = 0 is also a solution.',
    }).replaceAll('class="curve-c"', 'class="curve-c" style="stroke-width:7;stroke-dasharray:none"');
  },

  // ---- 1. the family of solutions of dy/dx = 2x ----
  'differential-equations-family-direct': () => {
    const id = 'differential-equations-family-direct';
    const p = sketch(id, { xmin: -2.7, xmax: 3.0, ymin: -3.5, ymax: 8.4, rows: 3, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = x^2 + 2');
    keyRow(p, id, 1, 'curve-b', 'y = x^2');
    keyRow(p, id, 2, 'curve-c', 'y = x^2 - 2');
    draw(p, id, [
      { name: 'c=2', fn: family(2), from: -2.4, to: 2.4 },
      { name: 'c=0', cls: 'curve-b', fn: family(0), from: -2.4, to: 2.4 },
      { name: 'c=-2', cls: 'curve-c', fn: family(-2), from: -2.4, to: 2.4 },
    ]);
    mark(p, id, { name: 'a', x: 1, y: 3, text: '(1, 3)' });
    return finish(p, {
      id,
      title: 'Three of the curves in the family y = x squared plus a constant',
      desc: 'Three curves with the same shape, each a parabola with its lowest point on the vertical axis. The solid curve is the highest and passes through the marked point (1, 3). The dashed curve is two units lower, with its lowest point at the origin. The dotted curve is two units lower again. At any one value of x, the three curves have the same gradient.',
    });
  },

  // ---- 2. the solution of dy/dx = 2xy^2 through (0, 1) ----
  'differential-equations-reciprocal-solution': () => {
    const id = 'differential-equations-reciprocal-solution';
    const p = sketch(id, { xmin: -1.8, xmax: 1.8, ymin: -0.7, ymax: 5.4, rows: 1, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = 1/(1 - x^2)');
    vguide(p, id, { name: 'left', x: -1, to: 5.0, text: 'x = -1' });
    vguide(p, id, { name: 'right', x: 1, to: 5.0, text: 'x = 1' });
    draw(p, id, [{ name: 'solution', fn: reciprocal, from: -0.88, to: 0.88 }]);
    mark(p, id, { name: 'start', x: 0, y: 1, text: '(0, 1)' });
    return finish(p, {
      id,
      title: 'The solution curve that passes through (0, 1), between two dashed vertical lines',
      desc: 'A single curve between the dashed vertical lines x = -1 and x = 1. It has its lowest point at the marked point (0, 1) on the vertical axis. It rises on both sides, slowly at first and then steeply, and it climbs towards each dashed line without touching it.',
    });
  },

  // ---- 2. y = A e^(3x): positive, zero and negative A ----
  'differential-equations-growth-family': () => {
    const id = 'differential-equations-growth-family';
    const p = sketch(id, { xmin: -1.2, xmax: 0.9, ymin: -4.5, ymax: 6.5, rows: 4, height: 700 });
    keyRow(p, id, 0, 'curve', 'y = 2e^(3x)');
    keyRow(p, id, 1, 'curve-b', 'y = e^(3x)');
    keyRow(p, id, 2, 'curve-c', 'y = -e^(3x)');
    keyRow(p, id, 3, 'tangent', 'A = 0 gives y = 0');
    draw(p, id, [
      { name: 'zero', cls: 'tangent', fn: zeroLine, from: -1.1, to: 0.85 },
      { name: 'A=2', fn: growth(2), from: -1.1, to: 0.4 },
      { name: 'A=1', cls: 'curve-b', fn: growth(1), from: -1.1, to: 0.6 },
      { name: 'A=-1', cls: 'curve-c', fn: growth(-1), from: -1.1, to: 0.5 },
    ]);
    mark(p, id, { name: 'start', x: 0, y: 2, text: '(0, 2)' });
    p.note(p.X(0.62), p.Y(0.35), 'A = 0', { cls: 'alt', anchor: 'middle' });
    return finish(p, {
      id,
      title: 'The curves y = A e to the 3x for A = 2, 1, 0 and -1',
      desc: 'Four solutions of dy/dx = 3y. The solid curve, A = 2, passes through the marked point (0, 2) and rises steeply. The dashed curve, A = 1, lies below it. The dotted curve, A = -1, is below the x-axis and falls steeply. The line along the x-axis, labelled A = 0, stays at y = 0. To the left all the curves come close to it.',
    });
  },

  // ---- 2. y = A e^(2x) - 1: the constant solution the others leave ----
  'differential-equations-shifted-family': () => {
    const id = 'differential-equations-shifted-family';
    const p = sketch(id, { xmin: -1.7, xmax: 0.9, ymin: -5, ymax: 6.5, rows: 3, height: 660 });
    keyRow(p, id, 0, 'curve', 'y = 3e^(2x) - 1');
    keyRow(p, id, 1, 'curve-c', 'y = -e^(2x) - 1');
    keyRow(p, id, 2, 'curve-b', 'y = -1, the constant solution');
    draw(p, id, [
      { name: 'one', cls: 'curve-b', fn: minusOne, from: -1.6, to: 0.85 },
      { name: 'A=3', fn: shifted(3), from: -1.6, to: 0.46 },
      { name: 'A=-1', cls: 'curve-c', fn: shifted(-1), from: -1.6, to: 0.68 },
    ]);
    return finish(p, {
      id,
      title: 'Two curves of y = A e to the 2x minus 1 and the constant solution y = -1',
      desc: 'A dashed flat line, named in the key: y = \u22121, the constant solution. A solid curve y = 3e^(2x) - 1 starts close above the line on the left and climbs away from it. A dotted curve y = -e^(2x) - 1 starts close below the line on the left and falls away from it.',
    });
  },

  // ---- 3. cooling towards the room temperature ----
  'differential-equations-cooling': () => {
    const id = 'differential-equations-cooling';
    const p = sketch(id, { xmin: -9, xmax: 46, ymin: -8, ymax: 94, rows: 1, height: 560, xlabel: 't', ylabel: '\u03b8' });
    keyRow(p, id, 0, 'curve', '\u03b8 = 20 + 60e^(-kt)');
    hguide(p, id, { name: 'room', y: 20, to: 44, text: '\u03b8 = 20' });
    draw(p, id, [{ name: 'cooling', fn: cooling, from: 0, to: 44 }]);
    mark(p, id, { name: 'start', x: 0, y: 80, text: '(0, 80)' });
    mark(p, id, { name: 'ten', x: 10, y: 50, text: '(10, 50)' });
    return finish(p, {
      id,
      title: 'The temperature of an object cooling towards the room temperature',
      desc: 'A curve that starts at the marked point (0, 80) and falls to the right. It passes through the marked point (10, 50). It falls quickly at first and then more and more slowly, getting closer to the dashed horizontal line \u03b8 = 20 without reaching it.',
    });
  },

  // ---- 4. two solutions of dV/dt = 8 - 0.2V ----
  'differential-equations-tank-family': () => {
    const id = 'differential-equations-tank-family';
    const p = sketch(id, { xmin: -4, xmax: 22, ymin: -6, ymax: 72, rows: 2, height: 580, xlabel: 't', ylabel: 'V' });
    keyRow(p, id, 0, 'curve', 'V = 40 - 40e^(-0.2t)');
    keyRow(p, id, 1, 'curve-b', 'V = 40 + 20e^(-0.2t)');
    hguide(p, id, { name: 'limit', y: 40, to: 21, text: 'V = 40' });
    draw(p, id, [
      { name: 'empty', fn: tankFromEmpty, from: 0, to: 21 },
      { name: 'full', cls: 'curve-b', fn: tankFromFull, from: 0, to: 21 },
    ]);
    mark(p, id, { name: 'high', x: 0, y: 60, text: '(0, 60)' });
    return finish(p, {
      id,
      title: 'Two solution curves for the volume of water in a tank, both levelling off at the same dashed line',
      desc: 'Two curves, one solid and one dashed, and a dashed horizontal line V = 40. The solid curve starts at the origin and rises, more and more slowly, towards the dashed line. The dashed curve starts at the marked point (0, 60) and falls, more and more slowly, towards the same dashed line. Neither curve reaches the line.',
    });
  },

  // ---- exam question figure: no answer given ----
  'differential-equations-q-cooling': () => {
    const id = 'differential-equations-q-cooling';
    const p = sketch(id, { xmin: -10, xmax: 72, ymin: -8, ymax: 94, rows: 1, height: 560, xlabel: 't', ylabel: '\u03b8' });
    keyRow(p, id, 0, 'curve', 'the temperature of the tea');
    hguide(p, id, { name: 'room', y: 20, to: 68, text: '\u03b8 = 20' });
    draw(p, id, [{ name: 'tea', fn: examCooling, from: 0, to: 68 }]);
    mark(p, id, { name: 'start', x: 0, y: 80, text: '(0, 80)' });
    return finish(p, {
      id,
      title: 'The temperature of a cup of tea as it cools in a room at 20 degrees',
      desc: 'A curve that starts at the marked point (0, 80) and falls to the right, quickly at first and then more and more slowly. It gets closer to the dashed horizontal line \u03b8 = 20 without reaching it.',
    });
  },
};
