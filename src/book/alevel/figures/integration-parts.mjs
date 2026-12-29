// Figures for the topic "Integration by parts" (src/pages/courses/a-level/integration-parts.html).
//
// Every curve, every shaded region and every guide line is drawn FROM the functions and numbers given here, so a
// picture cannot disagree with its equation. Each picture is a sketch: no grid and no scale numbers. What matters is marked on
// the picture itself, and the equation of each curve sits in a key above the graph, so no label sits on a curve.
//
// A picture of this topic has these kinds of marking:
//   point    a filled dot, usually with its coordinates beside it (a point that a question asks for has no label);
//   vguide   a dashed vertical line from the x-axis, with its equation ("x = e") under the axis;
//   region   a shaded region between two curves, with a letter (R) inside it where the page refers to it.
//
// test/alevel-integration-parts.spec.ts reads GEOM, CURVES and ITEMS to check each curve, each region and each marked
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
const xExp = (x) => x * Math.exp(x);
const lnX = (x) => Math.log(x);
const xSquaredExp = (x) => x * x * Math.exp(x);
const xSin = (x) => x * Math.sin(x);
const xLn = (x) => x * Math.log(x);
const xSquaredCos = (x) => x * x * Math.cos(x);
const E = Math.E;
const PI = Math.PI;

export const FIGURES = {
  // ---- 1. the area under y = x e^x from 0 to 1 (found by parts in lesson 1) ----
  'integration-parts-xexp-area': () => {
    const id = 'integration-parts-xexp-area';
    const p = sketch(id, { xmin: -0.4, xmax: 1.6, ymin: -0.5, ymax: 3.6, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x e^x');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 1');
    fill(p, id, { name: 'area', upper: xExp, from: 0, to: 1 });
    draw(p, id, [{ name: 'xexp', fn: xExp, from: 0, to: 1.1 }]);
    mark(p, id, { name: 'a', x: 1, y: E, text: '(1, e)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = x e to the x, from x = 0 to x = 1',
      desc: 'The curve y = x e^x starts at the origin and climbs to the right, getting steeper. It passes through the marked point (1, e). The region under the curve, above the x-axis and between x = 0 and x = 1, is shaded. Its area is the integral of x e^x from 0 to 1.',
    });
  },

  // ---- 2. the area under y = ln x from 1 to e (lesson 3) ----
  'integration-parts-ln-area': () => {
    const id = 'integration-parts-ln-area';
    const p = sketch(id, { xmin: -0.4, xmax: 3.6, ymin: -1.7, ymax: 1.9, rows: 2, height: 580 });
    keyRow(p, id, 0, 'curve', 'y = ln x');
    keyRow(p, id, 1, 'shade', 'the area from x = 1 to x = e');
    fill(p, id, { name: 'area', upper: lnX, from: 1, to: E });
    draw(p, id, [{ name: 'ln', fn: lnX, from: 0.22, to: 3.4 }]);
    mark(p, id, { name: 'a', x: 1, y: 0, text: '(1, 0)' });
    mark(p, id, { name: 'b', x: E, y: 1, text: '(e, 1)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = ln x, from x = 1 to x = e',
      desc: 'The curve y = ln x is below the x-axis for x less than 1 and above it for x greater than 1, rising more and more slowly. It crosses the x-axis at the marked point (1, 0) and passes through the marked point (e, 1). The region under the curve, above the x-axis and between x = 1 and x = e, is shaded. Its area is the integral of ln x from 1 to e.',
    });
  },

  // ---- 3. the area under y = x^2 e^x from 0 to 1 (lesson 4: parts twice) ----
  'integration-parts-xsquared-area': () => {
    const id = 'integration-parts-xsquared-area';
    const p = sketch(id, { xmin: -0.4, xmax: 1.6, ymin: -0.5, ymax: 3.6, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x^2 e^x');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = 1');
    fill(p, id, { name: 'area', upper: xSquaredExp, from: 0, to: 1 });
    draw(p, id, [{ name: 'xsquared', fn: xSquaredExp, from: 0, to: 1.06 }]);
    mark(p, id, { name: 'a', x: 1, y: E, text: '(1, e)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = x squared times e to the x, from x = 0 to x = 1',
      desc: 'The curve y = x^2 e^x starts at the origin, stays very close to the x-axis at first, then climbs steeply. It passes through the marked point (1, e). The region under the curve, above the x-axis and between x = 0 and x = 1, is shaded. Its area is the integral of x^2 e^x from 0 to 1.',
    });
  },

  // ---- 4. the area under y = x sin(x) from 0 to pi (lesson 5: a definite integral by parts) ----
  'integration-parts-xsin-area': () => {
    const id = 'integration-parts-xsin-area';
    const p = sketch(id, { xmin: -0.5, xmax: 4.2, ymin: -1.1, ymax: 2.4, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x sin(x)');
    keyRow(p, id, 1, 'shade', 'the area from x = 0 to x = \u03c0');
    fill(p, id, { name: 'area', upper: xSin, from: 0, to: PI });
    draw(p, id, [{ name: 'xsin', fn: xSin, from: 0, to: 3.4 }]);
    mark(p, id, { name: 'a', x: PI, y: 0, text: '(\u03c0, 0)' });
    return finish(p, {
      id,
      title: 'The area under the curve y = x sin(x), from x = 0 to x = pi',
      desc: 'The curve y = x sin(x) starts at the origin, rises to a highest point a little before x = 2, then comes back down to the x-axis at the marked point (\u03c0, 0). It goes below the x-axis soon after that point. The region under the curve, above the x-axis and between x = 0 and x = \u03c0, is shaded. Its area is the integral of x sin(x) from 0 to \u03c0.',
    });
  },

  // ---- 5. y = x sin(x) from 0 to 2 pi: the part below the axis (lesson 5) ----
  'integration-parts-xsin-below': () => {
    const id = 'integration-parts-xsin-below';
    const p = sketch(id, { xmin: -0.5, xmax: 7.4, ymin: -5.6, ymax: 2.6, rows: 3, height: 640 });
    keyRow(p, id, 0, 'curve', 'y = x sin(x)');
    keyRow(p, id, 1, 'shade', 'from x = 0 to x = \u03c0');
    keyRow(p, id, 2, 'hatch', 'below the axis, \u03c0 to 2\u03c0');
    fill(p, id, { name: 'above', upper: xSin, from: 0, to: PI });
    fill(p, id, { name: 'below', upper: () => 0, lower: xSin, from: PI, to: 2 * PI, hatch: true });
    draw(p, id, [{ name: 'xsin', fn: xSin, from: 0, to: 2 * PI }]);
    mark(p, id, { name: 'a', x: PI, y: 0, text: '(\u03c0, 0)' });
    mark(p, id, { name: 'b', x: 2 * PI, y: 0, text: '(2\u03c0, 0)' });
    return finish(p, {
      id,
      title: 'The curve y = x sin(x) from x = 0 to x = 2 pi, above the axis and then below it',
      desc: 'The curve y = x sin(x) from x = 0 to x = 2\u03c0. From 0 to the marked point (\u03c0, 0) it is above the x-axis, and the region under it is shaded. From there to the marked point (2\u03c0, 0) it is below the x-axis, and the region between the curve and the axis is hatched. The hatched region is deeper than the shaded one is tall.',
    });
  },

  // ---- exam question figures: no answer given ----
  'integration-parts-q-region-a': () => {
    const id = 'integration-parts-q-region-a';
    const p = sketch(id, { xmin: -0.4, xmax: 3.6, ymin: -0.8, ymax: 4.0, rows: 2, height: 580 });
    keyRow(p, id, 0, 'curve', 'C: y = x ln x');
    keyRow(p, id, 1, 'shade', 'the region R');
    fill(p, id, { name: 'R', upper: xLn, from: 1, to: E, label: 'R' });
    draw(p, id, [{ name: 'C', fn: xLn, from: 0.4, to: 3.1 }]);
    vguide(p, id, { name: 'right', x: E, to: E, text: 'x = e' });
    mark(p, id, { name: 'a', x: 1, y: 0, text: '(1, 0)' });
    return finish(p, {
      id,
      title: 'The curve C and the shaded region R, which is between the curve, the x-axis and a vertical line',
      desc: 'The curve C dips slightly below the x-axis for x less than 1, crosses the x-axis at the marked point (1, 0), and then rises, getting steeper. A dashed vertical line marks x = e. The region R is shaded and labelled R. It is bounded by the curve above, the x-axis below, the vertical line on the right, and the point (1, 0) on the left.',
    });
  },

  'integration-parts-q-region-b': () => {
    const id = 'integration-parts-q-region-b';
    const p = sketch(id, { xmin: -0.3, xmax: 2.1, ymin: -0.5, ymax: 0.8, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'D: y = x^2 cos(x)');
    keyRow(p, id, 1, 'shade', 'the region R');
    fill(p, id, { name: 'R', upper: xSquaredCos, from: 0, to: PI / 2, label: 'R' });
    draw(p, id, [{ name: 'D', fn: xSquaredCos, from: 0, to: 1.7 }]);
    mark(p, id, { name: 'a', x: PI / 2, y: 0, text: '(\u03c0/2, 0)' });
    return finish(p, {
      id,
      title: 'The curve D and the shaded region R, which is between the curve and the x-axis',
      desc: 'The curve D starts at the origin, rises to a highest point a little after x = 1, and comes back down to the x-axis at the marked point (\u03c0/2, 0). It goes below the x-axis soon after that point. The region R is shaded and labelled R. It is bounded by the curve above and the x-axis below, from the origin to the marked point.',
    });
  },
};
