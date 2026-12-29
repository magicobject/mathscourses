// Figures for the Locating roots topic page (src/pages/courses/a-level/roots-change-of-sign.html).
//
// Every picture is a graph drawn FROM the function listed for each curve, with the same automatic label placement as the
// Functions and Transformations pages. A point that is NOT on the graph is drawn as an open ring, and a point that is on it
// as a filled dot. One picture is a number line (the bounds of a root).
//
// test/alevel-roots-change-of-sign.spec.ts reads GEOM, CURVES and ITEMS to check each curve, ring, dot and guide line against
// the page's own numbers, and checks that every label is nearest its own point.
import { clearPlane as plane, label, numberLine } from '../figure-lib.mjs';

/** The size and range of each graph, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each graph in the order they are drawn: { name, cls, fn, from, to }. */
export const CURVES = {};
/** What is marked on each graph: { name, kind: 'point', x, y, open } or { name, kind: 'vline', x } or { name, kind: 'hline', y }. */
export const ITEMS = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 52;
const ROW = 56; // the height of one row of the key above the graph

/** A plane with no grid and no scale numbers, and a key above it of `rows` lines. `equal` gives both axes the same scale. */
function sketch(id, { xmin, xmax, ymin, ymax, rows = 2, height = 520, ylabel = 'y', xlabel = 'x', equal = false, axes = true }) {
  const top = 64 + ROW * (rows - 1) + 46;
  const h = equal ? Math.round(top + BOTTOM + ((W - LEFT - RIGHT) * (ymax - ymin)) / (xmax - xmin)) : height;
  GEOM[id] = { width: W, height: h, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { points: [], lines: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height: h, top, xmin, xmax, ymin, ymax, xlabel, ylabel, axes });
}

/** What each picture still has to place: its marked points, its asymptote labels, and the boxes that are already taken. */
const PENDING = {};
const CHAR = 13; // the width the tests allow for one character of a label
const f2 = (n) => (Math.round(n * 100) / 100).toString();

/** A key row: a sample of how a curve is drawn, then what it is. */
function keyRow(p, id, row, cls, text) {
  const y = 40 + ROW * row;
  p.raw(`<line class="${cls}" x1="${LEFT}" y1="${y - 8}" x2="${LEFT + 56}" y2="${y - 8}"/>`);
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

/** A marked point (open: a ring, for a point the graph does not include). Its label is placed by finish(), at the nearest spot that is clear of every curve and every other label. */
function mark(p, id, { name, x, y, text, open = false }) {
  ITEMS[id].push({ name, kind: 'point', x, y, open });
  PENDING[id].points.push({ name, x, y, text, open });
}

/** An asymptote or other guide line: a dashed line across the picture. Its equation is written beside it, near `at` (graph units). */
function asymptote(p, id, { name, x, y, text, at }) {
  ITEMS[id].push(x !== undefined ? { name, kind: 'vline', x } : { name, kind: 'hline', y });
  if (x !== undefined) p.vline(x); else p.hline(y);
  PENDING[id].lines.push({ name, x, y, text, at });
}

/**
 * Place every label. A label is a box (13px a character, 34px tall) that must: stay inside the picture; keep clear of
 * every curve, key line and other label; stay off every marker; and sit nearer its own item than any other.
 * Candidates are tried from the closest to the item outwards, so each label lands as near its item as the picture allows.
 */
function place(p, id) {
  const g = GEOM[id];
  const { points, lines, taken } = PENDING[id];
  const px = (x) => p.X(x);
  const py = (y) => p.Y(y);
  // the drawn curves as pixel points, as the test samples them
  const dots = [];
  for (const c of CURVES[id]) {
    for (let i = 0; i <= 1500; i += 1) {
      const x = g.xmin + ((g.xmax - g.xmin) * i) / 1500;
      if (x < c.from || x > c.to) continue;
      const y = c.fn(x);
      if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
      dots.push([px(x), py(y)]);
    }
  }
  // the axes and the guide lines are thin boxes that no label may touch
  taken.push({ x0: px(g.xmin), x1: px(g.xmax) + 12, y0: py(0) - 3, y1: py(0) + 3 });
  taken.push({ x0: px(0) - 3, x1: px(0) + 3, y0: py(g.ymax) - 12, y1: py(g.ymin) });
  for (const l of lines) taken.push(l.x !== undefined ? { owner: l.name, x0: px(l.x) - 3, x1: px(l.x) + 3, y0: py(g.ymax), y1: py(g.ymin) } : { owner: l.name, x0: px(g.xmin), x1: px(g.xmax), y0: py(l.y) - 3, y1: py(l.y) + 3 });
  // the two axis letters
  taken.push({ x0: px(g.xmax) + 8, x1: px(g.xmax) + 40, y0: py(0) - 20, y1: py(0) + 20 });
  taken.push({ x0: px(0) - 16, x1: px(0) + 16, y0: py(g.ymax) - 50, y1: py(g.ymax) - 6 });
  const circles = points.map((q) => ({ name: q.name, cx: px(q.x), cy: py(q.y), open: q.open }));
  const items = [
    ...circles.map((c) => ({ name: c.name, at: (qx, qy) => Math.hypot(qx - c.cx, qy - c.cy), point: true })),
    ...lines.map((l) => ({ name: l.name, at: l.x !== undefined ? (qx) => Math.abs(qx - px(l.x)) : (qx, qy) => Math.abs(qy - py(l.y)), point: false })),
  ];
  const placed = [];
  const boxOf = (text, x, y, anchor) => {
    const width = text.length * CHAR;
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    return { x0, x1: x0 + width, y0: y - 26, y1: y + 8, cx: x0 + width / 2, cy: y - 8 };
  };
  const why = {};
  const clear = (b, own, isPoint) => {
    if (b.x0 < 4 || b.x1 > W - 4 || b.y0 < 4 || b.y1 > GEOM[id].height - 4) { why.edge = (why.edge ?? 0) + 1; return false; }
    for (const [qx, qy] of dots) if (qx > b.x0 - 5 && qx < b.x1 + 5 && qy > b.y0 - 5 && qy < b.y1 + 5) { why.curve = (why.curve ?? 0) + 1; return false; }
    for (const t of [...taken, ...placed]) {
      const margin = t.owner === own.name ? 0 : 6; // a label may sit close beside its own asymptote
      if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < margin && Math.max(t.y0 - b.y1, b.y0 - t.y1) < margin) { why.taken = (why.taken ?? 0) + 1; return false; }
    }
    for (const c of circles) {
      if (c.cx > b.x0 - 14 && c.cx < b.x1 + 14 && c.cy > b.y0 - 14 && c.cy < b.y1 + 14) { why.marker = (why.marker ?? 0) + 1; return false; } // a label never covers a marker
    }
    const mine = own.at(b.cx, b.cy);
    for (const other of items) if (other !== own && (!isPoint || other.point) && other.at(b.cx, b.cy) < mine + 2) { why.near = (why.near ?? 0) + 1; return false; }
    return true;
  };
  const out = [];
  for (const q of points) {
    const own = items.find((i) => i.name === q.name);
    const text = label(q.text);
    const cands = [];
    const dys = [-16, -22, -30, -40, -52, -66, -82, 4, 10, 16, 22, 28, 34, 40, 46, 54, 64, 76, 90, 106, 124];
    for (const [anchor, dxs] of [['start', [16, 22, 30, 40, 52, 66, 84, 104]], ['end', [-16, -22, -30, -40, -52, -66, -84, -104]], ['middle', [0]]]) {
      for (const dx of dxs) for (const dy of dys) {
        cands.push({ anchor, x: px(q.x) + dx, y: py(q.y) + dy, cost: Math.abs(dx) + Math.abs(dy - 10) * 0.8 });
      }
    }
    cands.sort((a, b) => a.cost - b.cost);
    let best = null;
    for (const c of cands) {
      const b = boxOf(q.text, c.x, c.y, c.anchor);
      if (clear(b, own, true)) { best = { ...c, b }; break; }
    }
    if (!best) throw new Error(`${id}: no place for the label of "${q.name}" ${JSON.stringify(why)}`);
    placed.push(best.b);
    out.push(`<text class="svg-t" data-for="${q.name}" x="${f2(best.x)}" y="${f2(best.y)}" text-anchor="${best.anchor}">${text}</text>`);
  }
  for (const l of lines) {
    const own = items.find((i) => i.name === l.name);
    const text = label(l.text);
    const cands = [];
    if (l.x !== undefined) {
      for (const [anchor, dx] of [['start', 14], ['end', -14]]) for (let y = 40; y < GEOM[id].height - 30; y += 12) cands.push({ anchor, x: px(l.x) + dx, y, cost: Math.abs(y - py(l.at[1])) });
    } else {
      for (const [anchor, dy] of [['start', -14], ['end', -14], ['start', 36], ['end', 36]]) for (let x = LEFT; x < W - 40; x += 14) cands.push({ anchor, x, y: py(l.y) + dy, cost: Math.abs(x - px(l.at[0])) + (dy > 0 ? 6 : 0) });
    }
    cands.sort((a, b) => a.cost - b.cost);
    let best = null;
    for (const c of cands) {
      const b = boxOf(l.text, c.x, c.y, c.anchor);
      if (clear(b, own, false)) { best = { ...c, b }; break; }
    }
    if (!best) throw new Error(`${id}: no place for the label of "${l.name}"`);
    placed.push(best.b);
    out.push(`<text class="svg-t alt" data-for="${l.name}" x="${f2(best.x)}" y="${f2(best.y)}" text-anchor="${best.anchor}">${text}</text>`);
  }
  for (const c of circles) p.raw(`<circle class="${c.open ? 'pt-open' : 'pt'}" data-name="${c.name}" cx="${f2(c.cx)}" cy="${f2(c.cy)}" r="7"/>`);
  for (const t of out) p.raw(t);
}

/** Labels get a halo in the page colour, so a label that crosses an axis or a guide stays readable. */
const HALO = '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t';
const finish = (p, meta) => {
  place(p, meta.id);
  return p.svg(meta).replaceAll('<text class="svg-t', HALO);
};

// ---- the functions each picture is drawn from (the test holds its own copy of these) ----
const closeRoots = (x) => x ** 2 - 4.3 * x + 4.62;
const cubic = (x) => x ** 3 - x - 1;
const pole = (x) => 1 / (x - 1);
const jumpLeft = (x) => x - 3;
const jumpRight = (x) => x - 1;
const twoRoots = (x) => x ** 2 - 4 * x + 3;
const touch = (x) => (x - 2) ** 2;
const expF = (x) => Math.exp(x);
const lineA = (x) => 5 - x;
const sqF = (x) => x ** 2;
const lineB = (x) => 6 - x;
const qLeft = (x) => x / 2 - 2;
const qRight = (x) => 1 + (x - 3) / 2;

const halvingFunction = (x) => x * x * x - x - 1;

/** Five number lines from 1 to 2, one under another: the interval that still holds the root, before and after each halving. */
function halvingLines(id) {
  const width = W;
  const height = 560;
  const X = (x) => LEFT + (x - 1) * (width - LEFT - RIGHT);
  const intervals = [[1, 2]];
  while (intervals.length < 5) {
    const [low, high] = intervals[intervals.length - 1];
    const middle = (low + high) / 2;
    intervals.push(halvingFunction(middle) > 0 ? [low, middle] : [middle, high]);
  }
  let [below, above] = intervals[4];
  for (let i = 0; i < 40; i += 1) {
    const middle = (below + above) / 2;
    if (halvingFunction(middle) > 0) above = middle; else below = middle;
  }
  const root = below;
  const rowY = (row) => 110 + 96 * row;
  let body = `<line class="guide" data-name="root" x1="${f2(X(root))}" y1="56" x2="${f2(X(root))}" y2="${rowY(4) + 24}"/><text class="svg-t alt" x="${f2(X(root))}" y="36" text-anchor="middle">root</text>`;
  intervals.forEach(([low, high], row) => {
    const y = rowY(row);
    body += `<line class="axis" x1="${X(1)}" y1="${y}" x2="${X(2)}" y2="${y}"/>`;
    body += `<line class="curve" data-row="${row}" x1="${f2(X(low))}" y1="${y}" x2="${f2(X(high))}" y2="${y}" style="stroke-width:12;stroke-linecap:butt"/>`;
    for (const end of [low, high]) body += `<line class="tick" x1="${f2(X(end))}" y1="${y - 14}" x2="${f2(X(end))}" y2="${y + 14}"/>`;
    body += `<text class="svg-t" x="${X(2)}" y="${y - 22}" text-anchor="end">${label(`${low} to ${high}`)}</text>`;
  });
  for (const end of [1, 2]) body += `<text class="svg-t alt" x="${X(end)}" y="${rowY(4) + 56}" text-anchor="middle">${end}</text>`;
  const title = 'Five number lines from 1 to 2, showing the interval that holds the root after each halving';
  const desc = 'Five number lines, one under another, each running from 1 to 2. The shaded stretch is the whole line at the start, then 1 to 1.5, then 1.25 to 1.5, then 1.25 to 1.375, then 1.3125 to 1.375. A dashed upright line marks the root, and it passes through the shaded stretch on every number line.';
  return `<svg class="graph-svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${title}</title><desc id="${id}-d">${desc}</desc>${body}</svg>`;
}

export const FIGURES = {
  // ---- 1. a continuous curve that goes from below the axis to above it ----
  'roots-change-of-sign-cubic': () => {
    const id = 'roots-change-of-sign-cubic';
    const p = sketch(id, { xmin: -0.5, xmax: 2.5, ymin: -3, ymax: 7, rows: 1, height: 520 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = x^3 - x - 1');
    draw(p, id, [{ name: 'f', fn: cubic }]);
    mark(p, id, { name: 'low', x: 1, y: -1, text: '(1, -1)' });
    mark(p, id, { name: 'high', x: 2, y: 5, text: '(2, 5)' });
    return finish(p, {
      id,
      title: 'The graph of y = x cubed - x - 1 passes through (1, -1) below the x-axis and (2, 5) above it',
      desc: 'A smooth curve with no breaks that rises from left to right. It passes through the marked point (1, -1), which is below the x-axis, and through the marked point (2, 5), which is above the x-axis. Between x = 1 and x = 2 the curve climbs from below the axis to above it, so it must cross the x-axis on the way.',
    });
  },

  // ---- 4. a sign change across an asymptote: no root ----
  'roots-change-of-sign-pole': () => {
    const id = 'roots-change-of-sign-pole';
    const p = sketch(id, { xmin: -1.5, xmax: 3.5, ymin: -4, ymax: 4, rows: 1, height: 500 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = 1/(x - 1)');
    draw(p, id, [{ name: 'f', fn: pole }]);
    asymptote(p, id, { name: 'va', x: 1, text: 'x = 1', at: [1, -3.4] });
    mark(p, id, { name: 'left', x: 0, y: -1, text: '(0, -1)' });
    mark(p, id, { name: 'right', x: 2, y: 1, text: '(2, 1)' });
    return finish(p, {
      id,
      title: 'The graph of y = 1/(x - 1) has two branches either side of the dashed line x = 1',
      desc: 'A reciprocal curve in two branches either side of a dashed vertical line, labelled x = 1, which is an asymptote. The left-hand branch is below the x-axis and passes through the marked point (0, -1). The right-hand branch is above the x-axis and passes through the marked point (2, 1). The curve gets from below the axis to above it only by jumping across the asymptote. Neither branch meets the x-axis.',
    });
  },

  // ---- 4. a sign change across a jump: no root ----
  'roots-change-of-sign-jump': () => {
    const id = 'roots-change-of-sign-jump';
    const p = sketch(id, { xmin: -1, xmax: 5, ymin: -4, ymax: 4, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = x - 3 for 0 ≤ x < 2');
    keyRow(p, id, 1, 'curve', 'y = x - 1 for 2 ≤ x ≤ 4');
    draw(p, id, [{ name: 'left', fn: jumpLeft, from: 0, to: 2 }, { name: 'right', fn: jumpRight, from: 2, to: 4 }]);
    mark(p, id, { name: 'start', x: 0, y: -3, text: '(0, -3)' });
    mark(p, id, { name: 'gap', x: 2, y: -1, text: '(2, -1)', open: true });
    mark(p, id, { name: 'top', x: 2, y: 1, text: '(2, 1)' });
    mark(p, id, { name: 'end', x: 4, y: 3, text: '(4, 3)' });
    return finish(p, {
      id,
      title: 'A graph in two straight pieces that jumps from the point (2, -1) up to the point (2, 1)',
      desc: 'Two straight pieces that both slope upwards. The left piece starts at the marked point (0, -3) and rises to the marked point (2, -1), which is drawn as an open ring because that point is not on the graph. The right piece starts at the filled dot at the marked point (2, 1) and rises to the marked point (4, 3). The graph is below the x-axis on the left piece and above it on the right piece, with a jump between them. It never touches the x-axis.',
    });
  },

  // ---- 5. two roots, and the same sign at both ends ----
  'roots-change-of-sign-two': () => {
    const id = 'roots-change-of-sign-two';
    const p = sketch(id, { xmin: -1, xmax: 5, ymin: -2, ymax: 5, rows: 1, height: 500 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = x^2 - 4x + 3');
    draw(p, id, [{ name: 'f', fn: twoRoots }]);
    mark(p, id, { name: 'left', x: 0, y: 3, text: '(0, 3)' });
    mark(p, id, { name: 'right', x: 4, y: 3, text: '(4, 3)' });
    mark(p, id, { name: 'r1', x: 1, y: 0, text: '(1, 0)' });
    mark(p, id, { name: 'r2', x: 3, y: 0, text: '(3, 0)' });
    return finish(p, {
      id,
      title: 'The graph of y = x squared - 4x + 3 crosses the x-axis twice between its two ends at height 3',
      desc: 'A U-shaped curve. It passes through the marked point (0, 3) on the y-axis, falls below the x-axis, and rises again through the marked point (4, 3). The two marked points (0, 3) and (4, 3) are both above the x-axis. The curve crosses the x-axis at the marked points (1, 0) and (3, 0), and is below the axis between them.',
    });
  },

  // ---- 5. a repeated root: the graph touches the axis and turns back ----
  'roots-change-of-sign-touch': () => {
    const id = 'roots-change-of-sign-touch';
    const p = sketch(id, { xmin: -1, xmax: 5, ymin: -1, ymax: 5, rows: 1, height: 500 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = (x - 2)^2');
    draw(p, id, [{ name: 'f', fn: touch }]);
    mark(p, id, { name: 'left', x: 1, y: 1, text: '(1, 1)' });
    mark(p, id, { name: 'right', x: 3, y: 1, text: '(3, 1)' });
    mark(p, id, { name: 'root', x: 2, y: 0, text: '(2, 0)' });
    return finish(p, {
      id,
      title: 'The graph of y = (x - 2) squared touches the x-axis at (2, 0) and turns back up',
      desc: 'A U-shaped curve whose lowest point is the marked point (2, 0) on the x-axis. The curve touches the x-axis at that point and turns back up, so it is never below the axis. It passes through the marked points (1, 1) and (3, 1), which are both above the axis.',
    });
  },

  // ---- 6. both sides of an equation drawn, to see how many roots there are ----
  'roots-change-of-sign-cross': () => {
    const id = 'roots-change-of-sign-cross';
    const p = sketch(id, { xmin: -1, xmax: 5.5, ymin: -1, ymax: 8, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = e^x');
    keyRow(p, id, 1, 'curve-b', 'y = 5 - x');
    draw(p, id, [{ name: 'exp', fn: expF }, { name: 'line', cls: 'curve-b', fn: lineA }]);
    mark(p, id, { name: 'e0', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'l0', x: 0, y: 5, text: '(0, 5)' });
    mark(p, id, { name: 'l5', x: 5, y: 0, text: '(5, 0)' });
    return finish(p, {
      id,
      title: 'The graphs of y = e to the x and y = 5 - x, a rising curve and a falling line, on one set of axes',
      desc: 'A rising curve, y = e to the x, which passes through the marked point (0, 1) and climbs steeply to the right. A dashed straight line, y = 5 - x, which falls from the marked point (0, 5) on the y-axis to the marked point (5, 0) on the x-axis. At the far left the line is above the curve. Further right the curve is above the line.',
    });
  },

  // ---- 6. a table that misses two roots: the curve dips below the axis between two table values ----
  'roots-change-of-sign-table': () => {
    const id = 'roots-change-of-sign-table';
    const p = sketch(id, { xmin: -0.3, xmax: 4, ymin: -0.6, ymax: 3, rows: 1, height: 500 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = x^2 - 4.3x + 4.62');
    draw(p, id, [{ name: 'f', fn: closeRoots, from: 0.5, to: 3.5 }]);
    mark(p, id, { name: 'one', x: 1, y: 1.32, text: '(1, 1.32)' });
    mark(p, id, { name: 'two', x: 2, y: 0.02, text: '(2, 0.02)' });
    mark(p, id, { name: 'three', x: 3, y: 0.72, text: '(3, 0.72)' });
    return finish(p, {
      id,
      title: 'The graph of y = x squared - 4.3x + 4.62 with three table values, all above the x-axis',
      desc: 'A U-shaped curve from x = 0.5 to x = 3.5. It passes through the marked points (1, 1.32), (2, 0.02) and (3, 0.72). All three points are above the x-axis. Near x = 2 the curve is so close to the axis that this picture cannot show what happens there.',
    });
  },

  // ---- 6. the same curve, much closer: it dips below the axis ----
  'roots-change-of-sign-zoom': () => {
    const id = 'roots-change-of-sign-zoom';
    const p = sketch(id, { xmin: 1.9, xmax: 2.4, ymin: -0.015, ymax: 0.045, rows: 1, height: 520, axes: false });
    keyRow(p, id, 0, 'curve', 'y = f(x), from 1.9 to 2.4');
    p.line(1.9, 0, 2.4, 0, { cls: 'axis' });
    p.note(p.X(2.4) + 16, p.Y(0) + 8, 'x', { cls: 'alt' });
    PENDING[id].taken.push({ x0: p.X(1.9), x1: p.X(2.4) + 40, y0: p.Y(0) - 3, y1: p.Y(0) + 3 });
    draw(p, id, [{ name: 'f', fn: closeRoots }]);
    mark(p, id, { name: 'two', x: 2, y: 0.02, text: '(2, 0.02)' });
    mark(p, id, { name: 'first', x: 2.1, y: 0, text: '(2.1, 0)' });
    mark(p, id, { name: 'second', x: 2.2, y: 0, text: '(2.2, 0)' });
    return finish(p, {
      id,
      title: 'A close view of the same curve from x = 1.9 to x = 2.4, dipping below the x-axis',
      desc: 'The same curve seen much closer, from x = 1.9 to x = 2.4, with the height stretched. It passes through the marked point (2, 0.02), a tiny height above the x-axis. It crosses the axis at the marked point (2.1, 0), dips a little below it, and crosses back at the marked point (2.2, 0).',
    });
  },

  // ---- 6. a question figure: two graphs ----
  'roots-change-of-sign-q-cross': () => {
    const id = 'roots-change-of-sign-q-cross';
    const p = sketch(id, { xmin: -4, xmax: 4, ymin: -1, ymax: 10, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = x^2');
    keyRow(p, id, 1, 'curve-b', 'y = 6 - x');
    draw(p, id, [{ name: 'parabola', fn: sqF }, { name: 'line', cls: 'curve-b', fn: lineB }]);
    mark(p, id, { name: 'top', x: 0, y: 6, text: '(0, 6)' });
    mark(p, id, { name: 'right', x: 4, y: 2, text: '(4, 2)' });
    return finish(p, {
      id,
      title: 'The graphs of y = x squared and the straight line y = 6 - x drawn on one set of axes',
      desc: 'A U-shaped curve, y = x squared, with its lowest point at the origin. A dashed straight line, y = 6 - x, that slopes downwards. The line passes through the marked point (0, 6) on the y-axis and through the marked point (4, 2) at the right-hand side.',
    });
  },

  // ---- 4. a question figure: a graph in two pieces ----
  'roots-change-of-sign-q-jump': () => {
    const id = 'roots-change-of-sign-q-jump';
    const p = sketch(id, { xmin: -1, xmax: 6, ymin: -4, ymax: 4, rows: 1, height: 520 });
    keyRow(p, id, 0, 'curve', 'y = f(x), for 0 ≤ x ≤ 5');
    draw(p, id, [{ name: 'left', fn: qLeft, from: 0, to: 3 }, { name: 'right', fn: qRight, from: 3, to: 5 }]);
    mark(p, id, { name: 'start', x: 0, y: -2, text: '(0, -2)' });
    mark(p, id, { name: 'gap', x: 3, y: -0.5, text: '(3, -0.5)', open: true });
    mark(p, id, { name: 'top', x: 3, y: 1, text: '(3, 1)' });
    mark(p, id, { name: 'end', x: 5, y: 2, text: '(5, 2)' });
    return finish(p, {
      id,
      title: 'The graph of a function f for x from 0 to 5, drawn in two straight pieces',
      desc: 'Two straight pieces that both slope upwards. The left piece starts at the marked point (0, -2) and ends at the marked point (3, -0.5), which is drawn as an open ring because it is not on the graph. The right piece starts at the filled dot at the marked point (3, 1) and ends at the marked point (5, 2).',
    });
  },

  // ---- halving the interval four times on x^3 - x - 1 ----
  'roots-change-of-sign-halving': () => halvingLines('roots-change-of-sign-halving'),

  // ---- 3. the numbers that prove a root is 1.32 to 2 decimal places ----
  'roots-change-of-sign-bounds': () => numberLine({
    min: 1.3, max: 1.34, step: 1, id: 'roots-change-of-sign-bounds', // step 1 draws no scale numbers: the two marks carry their own labels, which are the only numbers needed
    marks: [{ at: 1.315, label: '1.315' }, { at: 1.325, label: '1.325' }],
    ranges: [{ from: 1.315, to: 1.325 }],
    title: 'A number line from 1.30 to 1.34 with the numbers 1.315 and 1.325 marked and the stretch between them shaded',
    desc: 'A number line from 1.30 to 1.34. Two points are marked and labelled: 1.315 on the left and 1.325 on the right. The stretch between them is shaded. Every number in the shaded stretch rounds to 1.32 to 2 decimal places.',
  }),
};
