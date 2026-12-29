// Figures for the Iterative methods and Newton-Raphson topic page (src/pages/courses/a-level/iteration.html).
//
// Every picture is drawn FROM the rule it shows. A staircase or cobweb path is worked out by running the iteration
// x(n+1) = g(x(n)) from its starting value, so a picture cannot disagree with its rule. A Newton-Raphson tangent is
// drawn from the function and its derivative. Dots are filled where they are on the graph. Labels are placed
// automatically: each one lands as near its own item as the picture allows, on the same side of the axes and guide
// lines as that item, clear of every curve, path and other label.
//
// test/alevel-iteration.spec.ts reads GEOM, CURVES, SEGMENTS and ITEMS, and the SVG itself, to check each curve, path
// and tangent against the numbers the page states, and every label against its own item.
import { clearPlane as plane, label, numberLine } from '../figure-lib.mjs';

/** The size and range of each graph, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each graph in the order they are drawn: { name, cls, fn, from, to }. */
export const CURVES = {};
/** The straight pieces of each graph (paths, tangents, guides), before they are clipped to the picture: { name, cls, from: [x, y], to: [x, y] }. */
export const SEGMENTS = {};
/** The direction arrowheads on a path, as pixel triangles: { name, corners: [[x, y], [x, y], [x, y]] } (the first corner is the tip). */
export const ARROWS = {};
/** What is marked on each graph: { name, kind: 'point', x, y, text } or { name, kind: 'vline', x, text } or { name, kind: 'hline', y, text } or { name, kind: 'dot', x, y } (a dot with no label). */
export const ITEMS = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 52;
const ROW = 56; // the height of one row of the key above the graph
const CHAR = 14; // the width allowed for one character of a label (the test allows 13, so there is a margin)
const f2 = (n) => (Math.round(n * 100) / 100).toString();

/** What each picture still has to place: its marked points, its guide-line labels, and the boxes that are already taken. */
const PENDING = {};

/** A plane with no grid and no scale numbers, and a key above it of `rows` lines (none when rows is 0). `equal` gives both axes the same scale. */
function sketch(id, { xmin, xmax, ymin, ymax, rows = 2, height = 520, ylabel = 'y', xlabel = 'x', equal = false, axes = true }) {
  const top = rows === 0 ? 64 : 64 + ROW * (rows - 1) + 46;
  const h = equal ? Math.round(top + BOTTOM + ((W - LEFT - RIGHT) * (ymax - ymin)) / (xmax - xmin)) : height;
  GEOM[id] = { width: W, height: h, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  SEGMENTS[id] = [];
  ARROWS[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { points: [], lines: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height: h, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax, xlabel, ylabel, axes });
}

/** A key row: a sample of how a curve is drawn, then what it is. */
function keyRow(p, id, row, cls, text) {
  const y = 40 + ROW * row;
  if (cls === 'dot') p.raw(`<circle class="pt" cx="${LEFT + 28}" cy="${y - 8}" r="7"/>`);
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
    p.curve(c.fn, { cls: c.cls ?? 'curve', from, to });
  }
}

/** A straight piece from one point to another (clipped to the picture), remembered for the test. */
function seg(p, id, { name, cls = 'line', from, to }) {
  SEGMENTS[id].push({ name, cls, from, to });
  p.line(from[0], from[1], to[0], to[1], { cls });
}

/** The corners of the path of an iteration x(n+1) = g(x(n)) from x0: up (or down) to the curve, across to the line y = x, and again. */
export function pathOf(g, x0, steps) {
  const out = [[x0, 0]];
  let x = x0;
  for (let i = 0; i < steps; i += 1) {
    const y = g(x);
    out.push([x, y], [y, y]);
    x = y;
  }
  return out;
}

// Same size as the direction arrowheads of the Parametric equations figures (src/book/alevel/figures/parametric.mjs).
const ARROW_HALF_LENGTH = 9;
const ARROW_HALF_WIDTH = 8;

/** An arrowhead centred on pixel (cx, cy), pointing along the unit direction (ux, uy). Labels keep clear of it. */
function arrowhead(p, id, name, [cx, cy], [ux, uy]) {
  const corners = [
    [cx + ux * ARROW_HALF_LENGTH, cy + uy * ARROW_HALF_LENGTH],
    [cx - ux * ARROW_HALF_LENGTH - uy * ARROW_HALF_WIDTH, cy - uy * ARROW_HALF_LENGTH + ux * ARROW_HALF_WIDTH],
    [cx - ux * ARROW_HALF_LENGTH + uy * ARROW_HALF_WIDTH, cy - uy * ARROW_HALF_LENGTH - ux * ARROW_HALF_WIDTH],
  ];
  ARROWS[id].push({ name, corners });
  p.raw(`<polygon class="arrowhead direction" data-arrow="${name}" points="${corners.map(([x, y]) => `${f2(x)},${f2(y)}`).join(' ')}"/>`);
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  PENDING[id].taken.push({ x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
}

/**
 * Draw a staircase or cobweb path from its corners. With `arrows`, a path that runs away shows which way it goes: an arrowhead
 * half way up its first step, and another at the top of the picture where it leaves (the path is clipped there).
 */
function route(p, id, corners, name = 'path', { arrows = false } = {}) {
  for (let i = 1; i < corners.length; i += 1) seg(p, id, { name, cls: 'line', from: corners[i - 1], to: corners[i] });
  if (!arrows) return;
  const g = GEOM[id];
  const [[firstX, firstStart], [, firstEnd]] = [[corners[0][0], corners[0][1]], corners[1]];
  arrowhead(p, id, 'first-step', [p.X(firstX), p.Y((firstStart + firstEnd) / 2)], [0, firstEnd > firstStart ? -1 : 1]);
  const leaving = corners.findIndex((corner, i) => i > 0 && corner[1] > g.ymax && corners[i - 1][1] <= g.ymax && corner[0] === corners[i - 1][0]);
  if (leaving > 0) arrowhead(p, id, 'leaves-top', [p.X(corners[leaving][0]), p.Y(g.ymax) + ARROW_HALF_LENGTH], [0, -1]);
}

/** A marked point. Its label is placed by finish(), at the nearest spot that is clear of every curve, path and other label. */
function mark(p, id, { name, x, y, text }) {
  ITEMS[id].push({ name, kind: 'point', x, y, text });
  PENDING[id].points.push({ name, x, y, text });
}

/** A dot with no label (the terms of a sequence picture). */
function dot(p, id, { name, x, y }) {
  ITEMS[id].push({ name, kind: 'dot', x, y });
  PENDING[id].points.push({ name, x, y, text: null });
}

/** A dashed guide line across the picture, with its equation written beside it, near `at` (graph units). */
function guide(p, id, { name, x, y, text, at }) {
  ITEMS[id].push(x !== undefined ? { name, kind: 'vline', x, text } : { name, kind: 'hline', y, text });
  if (x !== undefined) p.vline(x); else p.hline(y);
  PENDING[id].lines.push({ name, x, y, text, at });
}

/**
 * Place every label. A label is a box (14px a character, 34px tall) that must: stay inside the picture; keep clear of
 * every curve, path, key line and other label; stay off every marker; sit nearer its own item than any other; stay on
 * its own item's side of the x-axis and of every horizontal guide line; and be within 30px of its dot.
 */
function place(p, id) {
  const g = GEOM[id];
  const { points, lines, taken } = PENDING[id];
  const px = (x) => p.X(x);
  const py = (y) => p.Y(y);
  // the drawn curves and straight pieces as pixel points, as the test samples them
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
  for (const s of SEGMENTS[id]) {
    for (let i = 0; i <= 400; i += 1) {
      const x = s.from[0] + ((s.to[0] - s.from[0]) * i) / 400;
      const y = s.from[1] + ((s.to[1] - s.from[1]) * i) / 400;
      if (x < g.xmin || x > g.xmax || y < g.ymin || y > g.ymax) continue;
      dots.push([px(x), py(y)]);
    }
  }
  // the axes and the guide lines are thin boxes that no label may touch
  const ax0 = Math.min(Math.max(0, g.ymin), g.ymax);
  const ay0 = Math.min(Math.max(0, g.xmin), g.xmax);
  taken.push({ x0: px(g.xmin), x1: px(g.xmax) + 12, y0: py(ax0) - 3, y1: py(ax0) + 3 });
  taken.push({ x0: px(ay0) - 3, x1: px(ay0) + 3, y0: py(g.ymax) - 12, y1: py(g.ymin) });
  for (const l of lines) taken.push(l.x !== undefined ? { owner: l.name, x0: px(l.x) - 3, x1: px(l.x) + 3, y0: py(g.ymax), y1: py(g.ymin) } : { owner: l.name, x0: px(g.xmin), x1: px(g.xmax), y0: py(l.y) - 3, y1: py(l.y) + 3 });
  taken.push({ x0: px(g.xmax) + 8, x1: px(g.xmax) + 40, y0: py(ax0) - 20, y1: py(ax0) + 20 }); // the horizontal axis letter
  taken.push({ x0: px(ay0) - 30, x1: px(ay0) + 30, y0: py(g.ymax) - 50, y1: py(g.ymax) - 6 }); // the vertical axis letter
  const circles = points.map((q) => ({ name: q.name, cx: px(q.x), cy: py(q.y) }));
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
  const clear = (b, own, isPoint) => {
    if (b.x0 < 4 || b.x1 > W - 4 || b.y0 < 4 || b.y1 > g.height - 4) return false;
    for (const [qx, qy] of dots) if (qx > b.x0 - 5 && qx < b.x1 + 5 && qy > b.y0 - 5 && qy < b.y1 + 5) return false;
    for (const t of [...taken, ...placed]) {
      const margin = t.owner === own.name ? 0 : 6; // a label may sit close beside its own guide line
      if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < margin && Math.max(t.y0 - b.y1, b.y0 - t.y1) < margin) return false;
    }
    for (const c of circles) if (c.cx > b.x0 - 14 && c.cx < b.x1 + 14 && c.cy > b.y0 - 14 && c.cy < b.y1 + 14) return false; // a label never covers a marker
    const mine = own.at(b.cx, b.cy);
    for (const other of items) if (other !== own && (!isPoint || other.point) && other.at(b.cx, b.cy) < mine + 2) return false;
    return true;
  };
  // a label stays on its own dot's side of the x-axis and of every horizontal guide line, and within 30px of the dot's edge
  const barriers = [py(ax0), ...lines.filter((l) => l.y !== undefined).map((l) => py(l.y))];
  const sameSide = (b, q) => barriers.every((y) => Math.sign(b.cy - y) === Math.sign(py(q.y) - y) || Math.abs(py(q.y) - y) < 1);
  const gapToDot = (b, q) => Math.hypot(Math.max(b.x0 - px(q.x), 0, px(q.x) - b.x1), Math.max(b.y0 - py(q.y), 0, py(q.y) - b.y1)) - 7;
  const out = [];
  for (const q of points.filter((d) => d.text)) {
    const own = items.find((i) => i.name === q.name);
    const text = label(q.text);
    const cands = [];
    const dys = [-16, -22, -30, -40, -52, -66, -82, 4, 10, 16, 22, 28, 34, 40, 46, 54, 64, 76, 90, 106, 124];
    for (const [anchor, dxs] of [['start', [16, 22, 30, 40, 52, 66, 84, 104]], ['end', [-16, -22, -30, -40, -52, -66, -84, -104]], ['middle', [0]]]) {
      for (const dx of dxs) for (const dy of dys) cands.push({ anchor, x: px(q.x) + dx, y: py(q.y) + dy, cost: Math.abs(dx) + Math.abs(dy - 10) * 0.8 });
    }
    cands.sort((a, b) => a.cost - b.cost);
    let best = null;
    for (const c of cands) {
      const b = boxOf(q.text, c.x, c.y, c.anchor);
      if (!sameSide(b, q) || gapToDot(b, q) > 30) continue;
      if (clear(b, own, true)) { best = { ...c, b }; break; }
    }
    if (!best) throw new Error(`${id}: no place for the label of "${q.name}"`);
    placed.push(best.b);
    out.push(`<text class="svg-t" data-for="${q.name}" x="${f2(best.x)}" y="${f2(best.y)}" text-anchor="${best.anchor}">${text}</text>`);
  }
  for (const l of lines) {
    const own = items.find((i) => i.name === l.name);
    const text = label(l.text);
    const cands = [];
    if (l.x !== undefined) {
      for (const [anchor, dx] of [['start', 14], ['end', -14]]) for (let y = 40; y < g.height - 30; y += 12) cands.push({ anchor, x: px(l.x) + dx, y, cost: Math.abs(y - py(l.at[1])) });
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
  for (const c of circles) p.raw(`<circle class="pt" data-name="${c.name}" cx="${f2(c.cx)}" cy="${f2(c.cy)}" r="7"/>`);
  for (const t of out) p.raw(t);
}

/** Labels get a halo in the page colour, so a label that crosses an axis or a guide stays readable. */
const HALO = '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t';
const finish = (p, meta) => {
  place(p, meta.id);
  return p.svg(meta).replaceAll('<text class="svg-t', HALO);
};

// ---- the rules and functions each picture is drawn from (the test holds its own copy of these) ----
export const PHI = (1 + Math.sqrt(5)) / 2;
const sqrtRule = (x) => Math.sqrt(x + 1); // x(n+1) = sqrt(x(n) + 1)
const recipRule = (x) => 1 + 1 / x; // x(n+1) = 1 + 1/x(n)
const squareRule = (x) => x * x - 1; // x(n+1) = x(n)^2 - 1
const poleRule = (x) => 1 / (x - 1); // x(n+1) = 1/(x(n) - 1)
const identity = (x) => x;
const quadRule = (x) => (x * x + 4) / 5;
const sixRule = (x) => 6 / (x + 1);
const nrSquare = (x) => x * x - 2;
const nrCubic = (x) => x ** 3 - 3 * x + 1;
const nrCycle = (x) => x ** 3 - 2 * x + 2;
export const START = { stair: 0.5, cobweb: 1, stairOut: 1.7, cobwebOut: 1.65, qStair: 2.5, qCobweb: 4 };

const r3 = (v) => (Math.round(v * 1000) / 1000).toString();
const expThird = (x) => Math.exp(x) / 3; // x(n+1) = e^(x_n) / 3
const lnThree = (x) => Math.log(3 * x); // x(n+1) = ln(3 x_n)
export const ROOTS_EXP = [0.6190612867, 1.5121345517]; // the two roots of e^x = 3x

/** One staircase of "which root does it find?": the path, an arrow up its first step, and its start on the x-axis. */
function stairFrom(p, id, rule, x0, steps, name) {
  const path = pathOf(rule, x0, steps);
  route(p, id, path, name);
  arrowhead(p, id, name, [p.X(x0), p.Y(path[1][1] / 2)], [0, -1]);
  mark(p, id, { name, x: x0, y: 0, text: `x_0 = ${x0}` });
}

/**
 * A close view of one step near a fixed point a: the line y = x, the tangent to y = g(x) with gradient `slope`, the path from
 * x_n to x_(n+1), and under the picture the two distances from a. `start` is x_n - a in grid units. No axes: it is a close view.
 */
function closeUp(id, { slope, start, tangentTo, tangentLabel, title, desc }) {
  const unit = 75;
  const [crossX, crossY, base] = [150, 365, 440]; // the rows of distances sit below the letters under the axis
  const X = (u) => crossX + u * unit;
  const Y = (u) => crossY - u * unit; // heights are measured from the crossing point
  const next = slope * start;
  const line = (cls, x1, y1, x2, y2, extra = '') => `<line class="${cls}"${extra} x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}"/>`;
  const text = (x, y, words, anchor = 'middle', cls = '') => `${HALO}${cls}" x="${f2(x)}" y="${f2(y)}" text-anchor="${anchor}">${label(words)}</text>`;
  let body = line('axis', 80, base, 560, base);
  body += line('curve-b', X(-0.8), Y(-0.8), X(4.3), Y(4.3), ' data-name="identity"');
  const tangentFrom = Math.max((crossY - base) / unit / slope, -0.9); // stop at the axis under the picture, or just past the crossing
  body += line('curve', X(tangentFrom), Y(slope * tangentFrom), X(tangentTo), Y(slope * tangentTo), ' data-name="tangent"');
  body += line('line', X(start), base, X(start), Y(next), ' data-name="up"');
  body += line('line', X(start), Y(next), X(next), Y(next), ' data-name="across"');
  body += line('guide', X(next), Y(next), X(next), base);
  body += line('guide', X(0), crossY, X(0), base);
  const towards = Math.sign(next - start);
  const middle = X((start + next) / 2);
  body += `<polygon class="arrowhead direction" points="${f2(middle + 10 * towards)},${f2(Y(next))} ${f2(middle - 8 * towards)},${f2(Y(next) - 9)} ${f2(middle - 8 * towards)},${f2(Y(next) + 9)}"/>`;
  for (const [name, x, y] of [['crossing', X(0), crossY], ['on-tangent', X(start), Y(next)], ['on-identity', X(next), Y(next)]]) body += `<circle class="pt" data-name="${name}" cx="${f2(x)}" cy="${f2(y)}" r="7"/>`;
  for (const [u, words] of [[0, 'a'], [next, 'x_(n+1)'], [start, 'x_n']]) body += line('tick', X(u), base - 8, X(u), base + 8) + text(X(u), base + 40, words);
  for (const [u, words, y, name] of [[next, 'x_(n+1) - a', base + 90, 'after'], [start, 'x_n - a', base + 146, 'before']]) {
    body += line('line', X(0), y, X(u), y, ` data-distance="${name}"`) + line('tick', X(0), y - 10, X(0), y + 10) + line('tick', X(u), y - 10, X(u), y + 10);
    body += text(X(u) + 16, y + 8, words, 'start', ' alt');
  }
  body += text(X(4.3) + 14, Y(4.3) + 14, 'y = x', 'start', ' alt');
  body += text(tangentLabel.x, tangentLabel.y, 'tangent to', tangentLabel.anchor, ' alt') + text(tangentLabel.x, tangentLabel.y + 46, 'y = g(x)', tangentLabel.anchor, ' alt');
  return `<svg class="graph-svg" viewBox="0 0 ${W} ${base + 172}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${title}</title><desc id="${id}-d">${desc}</desc>${body}</svg>`;
}

export const FIGURES = {
  // ---- 4. why the gradient decides: one step near a, with a shallow tangent and with a steep one ----
  'iteration-gradient-shallow': () => closeUp('iteration-gradient-shallow', {
    slope: 0.4, start: 4, tangentTo: 4.6, tangentLabel: { x: 590, y: 150, anchor: 'end' },
    title: 'One step near the fixed point a when the tangent to y = g(x) is shallow',
    desc: 'A dashed line y = x and a shallow tangent to y = g(x) cross above the point a. A path goes up from x_n to the tangent and across to the line y = x, which gives x_(n+1). Under the picture, the distance x_(n+1) - a is shorter than the distance x_n - a.',
  }),
  'iteration-gradient-steep': () => closeUp('iteration-gradient-steep', {
    slope: 2, start: 1.6, tangentTo: 2.1, tangentLabel: { x: 250, y: 70, anchor: 'end' },
    title: 'One step near the fixed point a when the tangent to y = g(x) is steep',
    desc: 'A dashed line y = x and a steep tangent to y = g(x) cross above the point a. A path goes up from x_n to the tangent and across to the line y = x, which gives x_(n+1). Under the picture, the distance x_(n+1) - a is longer than the distance x_n - a.',
  }),

  // ---- 1. the terms of an iteration, plotted against n ----
  'iteration-values': () => {
    const id = 'iteration-values';
    const p = sketch(id, { xmin: -0.6, xmax: 7, ymin: 0, ymax: 2.2, rows: 1, height: 480, xlabel: 'n', ylabel: 'x_n' });
    keyRow(p, id, 0, 'dot', 'x_(n+1) = \u221a(x_n + 1), x_0 = 1');
    guide(p, id, { name: 'limit', y: PHI, text: `y = ${r3(PHI)}`, at: [5, PHI] });
    let x = 1;
    for (let n = 0; n <= 6; n += 1) {
      if (n === 0) mark(p, id, { name: 't0', x: 0, y: 1, text: '(0, 1)' });
      else dot(p, id, { name: `t${n}`, x: n, y: x });
      x = sqrtRule(x);
    }
    return finish(p, {
      id,
      title: 'The values of the iteration x(n+1) = square root of (x(n) + 1) from x(0) = 1, plotted against n',
      desc: 'Seven separate dots, for n from 0 to 6, that climb from left to right and level off. The first dot is the marked point (0, 1). Each dot is higher than the one before, but the gaps between them get smaller. A dashed horizontal line, labelled y = 1.618, sits a little above the last dot. The dots get closer to that line as n grows.',
    });
  },

  // ---- 2. the root is where the curve y = g(x) meets the line y = x ----
  'iteration-meet': () => {
    const id = 'iteration-meet';
    const p = sketch(id, { xmin: -1, xmax: 3.2, ymin: -0.6, ymax: 3.2, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'y = \u221a(x + 1)');
    keyRow(p, id, 1, 'curve-b', 'y = x');
    draw(p, id, [{ name: 'g', fn: sqrtRule, from: -1 }, { name: 'line', cls: 'curve-b', fn: identity }]);
    guide(p, id, { name: 'root', x: PHI, text: `x = ${r3(PHI)}`, at: [PHI, -0.3] });
    mark(p, id, { name: 'meet', x: PHI, y: PHI, text: `(${r3(PHI)}, ${r3(PHI)})` });
    return finish(p, {
      id,
      title: 'The curve y = square root of (x + 1) and the line y = x meet at the point (1.618, 1.618)',
      desc: 'A curve that rises from the left and bends over, y = the square root of (x + 1), and a dashed straight line, y = x, that rises steeply. They meet at one point on the right, the marked point (1.618, 1.618). A dashed vertical line, labelled x = 1.618, drops from that point to the x-axis. To the left of that line the curve is above the straight line. To the right it is below it.',
    });
  },

  // ---- 3. a staircase that closes in on the meeting point ----
  'iteration-stair': () => {
    const id = 'iteration-stair';
    const p = sketch(id, { xmin: 0, xmax: 2.2, ymin: 0, ymax: 2.2, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'y = \u221a(x + 1)');
    keyRow(p, id, 1, 'curve-b', 'y = x');
    draw(p, id, [{ name: 'g', fn: sqrtRule, from: 0 }, { name: 'line', cls: 'curve-b', fn: identity }]);
    const path = pathOf(sqrtRule, START.stair, 5);
    route(p, id, path);
    guide(p, id, { name: 'root', x: PHI, text: `x = ${r3(PHI)}`, at: [PHI, 0.6] });
    mark(p, id, { name: 'x0', x: path[0][0], y: 0, text: 'x_0' });
    mark(p, id, { name: 'x1', x: path[2][0], y: 0, text: 'x_1' });
    mark(p, id, { name: 'x2', x: path[4][0], y: 0, text: 'x_2' });
    return finish(p, {
      id,
      title: 'A staircase for the iteration x(n+1) = square root of (x(n) + 1), starting at x(0) = 0.5',
      desc: 'The curve y = the square root of (x + 1) and the dashed line y = x on the same axes. A path of straight steps starts at the marked point x_0 = 0.5 on the x-axis, at (0.5, 0). It goes up to the curve, across to the line, up to the curve again, and so on. The steps climb to the right and get smaller. Marked points x_1 and x_2 on the x-axis are at (1.2247, 0) and (1.4916, 0). A dashed vertical line, labelled x = 1.618, marks where the curve meets the line. The steps stay to the left of that line and move towards it.',
    });
  },

  // ---- 3. a cobweb that spirals in on the meeting point ----
  'iteration-cobweb': () => {
    const id = 'iteration-cobweb';
    const p = sketch(id, { xmin: 0, xmax: 2.4, ymin: 0, ymax: 2.4, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'y = 1 + 1/x');
    keyRow(p, id, 1, 'curve-b', 'y = x');
    draw(p, id, [{ name: 'g', fn: recipRule, from: 0.2 }, { name: 'line', cls: 'curve-b', fn: identity }]);
    const path = pathOf(recipRule, START.cobweb, 6);
    route(p, id, path);
    guide(p, id, { name: 'root', x: PHI, text: `x = ${r3(PHI)}`, at: [PHI, 0.5] });
    mark(p, id, { name: 'x0', x: path[0][0], y: 0, text: 'x_0' });
    mark(p, id, { name: 'x1', x: path[2][0], y: 0, text: 'x_1' });
    mark(p, id, { name: 'x2', x: path[4][0], y: 0, text: 'x_2' });
    return finish(p, {
      id,
      title: 'A cobweb for the iteration x(n+1) = 1 + 1/x(n), starting at x(0) = 1',
      desc: 'The falling curve y = 1 + 1/x and the dashed line y = x on the same axes. A path of straight steps starts at the marked point x_0 = 1 on the x-axis, at (1, 0). It goes up to the curve, across to the line, down to the curve, across to the line, and so on. The path winds in a spiral, alternately to the left and to the right of a dashed vertical line labelled x = 1.618, and each turn is smaller than the one before. Marked points x_1 and x_2 on the x-axis are at (2, 0) and (1.5, 0).',
    });
  },

  // ---- 4. a staircase that climbs away from the meeting point ----
  'iteration-stair-out': () => {
    const id = 'iteration-stair-out';
    const p = sketch(id, { xmin: -1, xmax: 3.2, ymin: -1, ymax: 3.2, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'y = x^2 - 1');
    keyRow(p, id, 1, 'curve-b', 'y = x');
    draw(p, id, [{ name: 'g', fn: squareRule }, { name: 'line', cls: 'curve-b', fn: identity }]);
    const path = pathOf(squareRule, START.stairOut, 3);
    route(p, id, path, 'path', { arrows: true });
    mark(p, id, { name: 'x0', x: path[0][0], y: 0, text: 'x_0' });
    mark(p, id, { name: 'meet', x: PHI, y: PHI, text: `(${r3(PHI)}, ${r3(PHI)})` });
    return finish(p, {
      id,
      title: 'A staircase for the iteration x(n+1) = x(n) squared - 1, starting at x(0) = 1.7',
      desc: 'The rising curve y = x squared - 1 and the dashed line y = x on the same axes. The curve and the line meet at the marked point (1.618, 1.618). A path of straight steps starts at the marked point x_0 = 1.7 on the x-axis, at (1.7, 0), a little to the right of that meeting point. It goes up to the curve, across to the line, up to the curve, and so on. The steps climb to the right, and each step is bigger than the one before, so the path moves away from the meeting point and leaves the top of the picture.',
    });
  },

  // ---- 4. a cobweb that spirals out from the meeting point ----
  'iteration-cobweb-out': () => {
    const id = 'iteration-cobweb-out';
    const p = sketch(id, { xmin: 0, xmax: 3.2, ymin: 0, ymax: 3.2, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'y = 1/(x - 1)');
    keyRow(p, id, 1, 'curve-b', 'y = x');
    draw(p, id, [{ name: 'g', fn: poleRule, from: 1.02 }, { name: 'line', cls: 'curve-b', fn: identity }]);
    const path = pathOf(poleRule, START.cobwebOut, 4);
    route(p, id, path, 'path', { arrows: true });
    guide(p, id, { name: 'asymptote', x: 1, text: 'x = 1', at: [1, 2.6] });
    guide(p, id, { name: 'root', x: PHI, text: `x = ${r3(PHI)}`, at: [PHI, 0.5] });
    mark(p, id, { name: 'x0', x: path[0][0], y: 0, text: 'x_0' });
    return finish(p, {
      id,
      title: 'A cobweb for the iteration x(n+1) = 1/(x(n) - 1), starting at x(0) = 1.65',
      desc: 'The falling curve y = 1/(x - 1), which has a dashed vertical line, labelled x = 1, close to its left end, and the dashed line y = x on the same axes. The curve and the line meet where a second dashed vertical line, labelled x = 1.618, crosses them. A path of straight steps starts at the marked point x_0 = 1.65 on the x-axis, at (1.65, 0), a little to the right of that line. It goes up to the curve, across, up, across, down, across, and then straight up out of the top of the picture. The path winds around the meeting point in a spiral that gets wider with each turn.',
    });
  },

  // ---- 4. which root does it find? x = e^x / 3 from 0 and from 1.6 ----
  'iteration-which-exp': () => {
    const id = 'iteration-which-exp';
    const p = sketch(id, { xmin: 0, xmax: 2.4, ymin: 0, ymax: 2.4, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'y = e^x / 3');
    keyRow(p, id, 1, 'curve-b', 'y = x');
    draw(p, id, [{ name: 'g', fn: expThird, from: 0 }, { name: 'line', cls: 'curve-b', fn: identity }]);
    stairFrom(p, id, expThird, 0, 5, 'low');
    stairFrom(p, id, expThird, 1.6, 4, 'high');
    mark(p, id, { name: 'r1', x: ROOTS_EXP[0], y: ROOTS_EXP[0], text: '0.619' });
    mark(p, id, { name: 'r2', x: ROOTS_EXP[1], y: ROOTS_EXP[1], text: '1.512' });
    return finish(p, {
      id,
      title: 'Two staircases for x(n+1) = e to the x(n) over 3, starting at 0 and at 1.6',
      desc: 'The curve y = e^x / 3 and the dashed line y = x meet twice, at (0.619, 0.619) and (1.512, 1.512). One staircase starts at (0, 0) on the x-axis and closes in on the first meeting point. A second starts at (1.6, 0) and climbs away from the second meeting point. An arrow on each shows the first step.',
    });
  },

  // ---- 4. the other rearrangement, x = ln(3x), from 1 and from 0.7 ----
  'iteration-which-ln': () => {
    const id = 'iteration-which-ln';
    const p = sketch(id, { xmin: 0, xmax: 1.85, ymin: 0, ymax: 1.85, rows: 2, equal: true });
    keyRow(p, id, 0, 'curve', 'y = ln(3x)');
    keyRow(p, id, 1, 'curve-b', 'y = x');
    draw(p, id, [{ name: 'g', fn: lnThree, from: 0.34 }, { name: 'line', cls: 'curve-b', fn: identity }]);
    stairFrom(p, id, lnThree, 1, 5, 'high');
    stairFrom(p, id, lnThree, 0.7, 4, 'low');
    mark(p, id, { name: 'r1', x: ROOTS_EXP[0], y: ROOTS_EXP[0], text: '0.619' });
    mark(p, id, { name: 'r2', x: ROOTS_EXP[1], y: ROOTS_EXP[1], text: '1.512' });
    return finish(p, {
      id,
      title: 'Two staircases for x(n+1) = ln(3 x(n)), starting at 1 and at 0.7',
      desc: 'The curve y = ln(3x) and the dashed line y = x meet twice, at (0.619, 0.619) and (1.512, 1.512). One staircase starts at (1, 0) on the x-axis and closes in on the second meeting point. A second starts at (0.7, 0), close to the first meeting point, and moves away from it. An arrow on each shows the first step.',
    });
  },

  // ---- 5. a Newton-Raphson step: the tangent meets the x-axis at the next value ----
  'iteration-newton': () => {
    const id = 'iteration-newton';
    const p = sketch(id, { xmin: -0.4, xmax: 2.8, ymin: -2.5, ymax: 5.5, rows: 1, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = x^2 - 2');
    draw(p, id, [{ name: 'f', fn: nrSquare, from: -0.4 }]);
    seg(p, id, { name: 'tangent', cls: 'curve-b', from: [1.2, 2 + 4 * (1.2 - 2)], to: [2.4, 2 + 4 * (2.4 - 2)] });
    seg(p, id, { name: 'drop', cls: 'guide', from: [2, 0], to: [2, 2] });
    // the three sides of the triangle the formula uses, each named where it is
    for (const [a, b] of [[[1.5, -1.3], [2, -1.3]], [[1.5, -1.15], [1.5, -1.45]], [[2, -1.15], [2, -1.45]]]) p.line(a[0], a[1], b[0], b[1], { cls: 'tick' });
    p.note(p.X(1.75), p.Y(-2.1), 'x_0 - x_1 = 0.5', { cls: 'alt', anchor: 'middle' });
    p.note(p.X(2) + 16, p.Y(0.9), 'f(x_0\u2009) = 2', { cls: 'alt' });
    p.note(p.X(2.15), p.Y(3.7), 'gradient 4', { cls: 'alt', anchor: 'end' });
    mark(p, id, { name: 'a', x: 2, y: 2, text: '(2, 2)' });
    mark(p, id, { name: 'x0', x: 2, y: 0, text: 'x_0 = 2' });
    mark(p, id, { name: 'x1', x: 1.5, y: 0, text: 'x_1 = 1.5' });
    return finish(p, {
      id,
      title: 'The curve y = x squared - 2 with its tangent at (2, 2), which meets the x-axis at (1.5, 0)',
      desc: 'A U-shaped curve, y = x squared - 2, that crosses the x-axis a little to the left of the marked point (1.5, 0). The marked point (2, 2) is on the curve, above the marked point (2, 0) on the x-axis, joined to it by a thin dashed vertical guide. A dashed straight line, the tangent to the curve at (2, 2), rises steeply to the right. It meets the x-axis at the marked point (1.5, 0). The two marked points on the x-axis are labelled x_0 = 2 and x_1 = 1.5. They make a triangle with the point (2, 2). Its upright side is labelled f(x_0) = 2. The stretch of the axis between the two points is labelled x_0 - x_1 = 0.5. The tangent is labelled gradient 4.',
    });
  },

  // ---- 5. two Newton-Raphson steps: a new tangent at x_1 ----
  'iteration-newton-two': () => {
    const id = 'iteration-newton-two';
    // the picture is a close view from 1.2 to 2.1, so there is no y-axis (x = 0 is far off the left edge); the x-axis is the true y = 0
    const p = sketch(id, { xmin: 1.2, xmax: 2.15, ymin: -0.75, ymax: 2.6, rows: 1, height: 700, axes: false });
    keyRow(p, id, 0, 'curve', 'y = f(x) = x^2 - 2');
    seg(p, id, { name: 'axis', cls: 'axis', from: [1.2, 0], to: [2.15, 0] });
    p.note(p.X(2.15) + 14, p.Y(0) + 8, 'x', { cls: 'alt' });
    draw(p, id, [{ name: 'f', fn: nrSquare, from: 1.2 }]);
    seg(p, id, { name: 'tangent0', cls: 'curve-b', from: [1.3, 2 + 4 * (1.3 - 2)], to: [2.1, 2 + 4 * (2.1 - 2)] });
    seg(p, id, { name: 'drop0', cls: 'guide', from: [2, 0], to: [2, 2] });
    seg(p, id, { name: 'drop1', cls: 'guide', from: [1.5, 0], to: [1.5, 0.25] });
    seg(p, id, { name: 'tangent1', cls: 'curve-c', from: [1.25, 0.25 + 3 * (1.25 - 1.5)], to: [2.08, 0.25 + 3 * (2.08 - 1.5)] });
    mark(p, id, { name: 'touch', x: 1.5, y: 0.25, text: '' });
    mark(p, id, { name: 'x0', x: 2, y: 0, text: 'x_0' });
    mark(p, id, { name: 'x1', x: 1.5, y: 0, text: 'x_1' });
    mark(p, id, { name: 'x2', x: 1.5 - 0.25 / 3, y: 0, text: 'x_2' });
    return finish(p, {
      id,
      title: 'Two Newton-Raphson steps on y = x squared - 2, starting at x_0 = 2',
      desc: 'A close view of the curve y = x squared - 2 between x = 1.2 and x = 2.15. A dashed tangent at x_0 comes down to meet the x-axis at x_1. A thin dashed guide goes up from x_1 to the curve. A new dotted tangent there comes down to meet the axis at x_2, a little to the left of x_1. A dot at (1.5, 0.25) on the curve shows where the second tangent touches it. The marked points on the x-axis are (2, 0), (1.5, 0) and (1.417, 0).',
    });
  },

  // ---- 6. a start near a stationary point: the tangent runs far to the left ----
  'iteration-newton-far': () => {
    const id = 'iteration-newton-far';
    const p = sketch(id, { xmin: -3, xmax: 2.5, ymin: -3, ymax: 4.6, rows: 1, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = x^3 - 3x + 1');
    draw(p, id, [{ name: 'f', fn: nrCubic }]);
    const x0 = 0.95;
    const slope = 3 * x0 * x0 - 3;
    const x1 = x0 - nrCubic(x0) / slope;
    seg(p, id, { name: 'tangent', cls: 'curve-b', from: [-2.7, nrCubic(x0) + slope * (-2.7 - x0)], to: [1.8, nrCubic(x0) + slope * (1.8 - x0)] });
    seg(p, id, { name: 'drop', cls: 'guide', from: [x0, 0], to: [x0, nrCubic(x0)] });
    mark(p, id, { name: 'start', x: x0, y: nrCubic(x0), text: 'x_0 = 0.95' });
    mark(p, id, { name: 'next', x: x1, y: 0, text: 'x_1' });
    mark(p, id, { name: 'r1', x: -1.8793852416, y: 0, text: '-1.879' });
    mark(p, id, { name: 'r2', x: 0.3472963553, y: 0, text: '0.347' });
    mark(p, id, { name: 'r3', x: 1.5320888862, y: 0, text: '1.532' });
    return finish(p, {
      id,
      title: 'A tangent at x_0 = 0.95 on y = x cubed - 3x + 1 runs far to the left before it meets the axis',
      desc: 'A cubic curve with three roots on the x-axis, marked (-1.879, 0), (0.347, 0) and (1.532, 0). The point (0.95, -0.993) on the curve is marked x_0 = 0.95, near the low point. A dashed tangent there is nearly flat. It runs a long way to the left and meets the x-axis at (-2.444, 0), marked x_1, beyond the root -1.879.',
    });
  },

  // ---- 6. a horizontal tangent never meets the x-axis ----
  'iteration-newton-flat': () => {
    const id = 'iteration-newton-flat';
    const p = sketch(id, { xmin: -2.4, xmax: 2.4, ymin: -2.5, ymax: 5.5, rows: 1, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = x^3 - 3x + 1');
    draw(p, id, [{ name: 'f', fn: nrCubic }]);
    seg(p, id, { name: 'tangent', cls: 'curve-b', from: [-0.4, -1], to: [2.3, -1] });
    mark(p, id, { name: 'low', x: 1, y: -1, text: '(1, -1)' });
    return finish(p, {
      id,
      title: 'The curve y = x cubed - 3x + 1 with a horizontal tangent at its lowest point (1, -1)',
      desc: 'A cubic curve that rises from the bottom left to a peak, falls to a low point and rises again to the top right. The low point is the marked point (1, -1), below the x-axis. A dashed horizontal line, the tangent to the curve at that point, runs along the level y = -1. It is parallel to the x-axis, so it never meets the x-axis.',
    });
  },

  // ---- 6. two tangents that send the iteration back and forth ----
  'iteration-newton-cycle': () => {
    const id = 'iteration-newton-cycle';
    const p = sketch(id, { xmin: -2.2, xmax: 2, ymin: -1.5, ymax: 4.5, rows: 1, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = x^3 - 2x + 2');
    draw(p, id, [{ name: 'f', fn: nrCycle, from: -2.2 }]);
    seg(p, id, { name: 'tangent0', cls: 'curve-b', from: [-0.4, 2 - 2 * -0.4], to: [1.3, 2 - 2 * 1.3] });
    seg(p, id, { name: 'tangent1', cls: 'curve-c', from: [-0.4, -0.4], to: [1.6, 1.6] });
    mark(p, id, { name: 'a', x: 0, y: 2, text: '(0, 2)' });
    mark(p, id, { name: 'b', x: 1, y: 1, text: '(1, 1)' });
    mark(p, id, { name: 'c', x: 1, y: 0, text: '(1, 0)' });
    return finish(p, {
      id,
      title: 'The curve y = x cubed - 2x + 2 with its tangents at (0, 2) and at (1, 1)',
      desc: 'A cubic curve that is always above the x-axis from x = -1.5 onwards. The marked point (0, 2) is on the curve, on the y-axis. A dashed tangent line through it slopes down to the right and meets the x-axis at the marked point (1, 0). The marked point (1, 1) is on the curve, directly above (1, 0). A dotted tangent line through it slopes up to the right and passes through the origin (0, 0).',
    });
  },

  // ---- 7. the two test numbers that prove a root is 2.095 to 3 decimal places ----
  'iteration-bounds': () => numberLine({
    min: 2.092, max: 2.098, step: 1, id: 'iteration-bounds', // step 1 draws no scale numbers: the two marks carry their own labels, which are the only numbers needed
    marks: [{ at: 2.0945, label: '2.0945' }, { at: 2.0955, label: '2.0955' }],
    ranges: [{ from: 2.0945, to: 2.0955 }],
    title: 'A number line from 2.092 to 2.098 with the numbers 2.0945 and 2.0955 marked and the stretch between them shaded',
    desc: 'A number line from 2.092 to 2.098. Two points are marked and labelled: 2.0945 on the left and 2.0955 on the right. The stretch between them is shaded. Every number in the shaded stretch rounds to 2.095 to 3 decimal places.',
  }),

  // ---- question figures: the question names the rule; the picture does not say what the path does ----
  'iteration-q-stair': () => {
    const id = 'iteration-q-stair';
    const p = sketch(id, { xmin: 0, xmax: 5, ymin: 0, ymax: 5, rows: 0, equal: true });
    draw(p, id, [{ name: 'g', fn: quadRule }, { name: 'line', cls: 'curve-b', fn: identity }]);
    route(p, id, pathOf(quadRule, START.qStair, 4));
    mark(p, id, { name: 'x0', x: START.qStair, y: 0, text: 'x_0' });
    mark(p, id, { name: 'low', x: 1, y: 1, text: '(1, 1)' });
    mark(p, id, { name: 'high', x: 4, y: 4, text: '(4, 4)' });
    return finish(p, {
      id,
      title: 'A curve, a dashed straight line and a path of steps that starts at x_0 = 2.5 on the x-axis',
      desc: 'A curve that rises more and more steeply and a dashed straight line, y = x, that meet at the two marked points (1, 1) and (4, 4). A path of straight steps starts at the marked point x_0 on the x-axis, at (2.5, 0). It goes up to the curve, across to the dashed line, then to the curve again, and so on, for four steps.',
    });
  },

  'iteration-q-cobweb': () => {
    const id = 'iteration-q-cobweb';
    const p = sketch(id, { xmin: 0, xmax: 5, ymin: 0, ymax: 5, rows: 0, equal: true });
    draw(p, id, [{ name: 'g', fn: sixRule, from: 0.2 }, { name: 'line', cls: 'curve-b', fn: identity }]);
    route(p, id, pathOf(sixRule, START.qCobweb, 6));
    mark(p, id, { name: 'x0', x: START.qCobweb, y: 0, text: 'x_0' });
    dot(p, id, { name: 'meet', x: 2, y: 2 });
    return finish(p, {
      id,
      title: 'A falling curve, a dashed straight line and a path of steps that starts at x_0 = 4 on the x-axis',
      desc: 'A falling curve and a dashed straight line, y = x, that meet at the marked point (2, 2). A path of straight steps starts at the marked point x_0 on the x-axis, at (4, 0). It goes up to the curve, across to the dashed line, down to the curve, across to the dashed line, and so on, for six steps.',
    });
  },
};
