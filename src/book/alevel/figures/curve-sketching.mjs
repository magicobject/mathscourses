// Figures for the convexity and points of inflection topic page
// (src/pages/courses/a-level/curve-sketching.html).
//
// Every curve is drawn FROM the function listed for it in CURVES, and every marked point and straight piece (a tangent, an
// asymptote, the mirror line) is drawn from the numbers listed in ITEMS, so a picture cannot disagree with its equation. Each
// picture is a sketch: no grid and no scale numbers. What matters is marked on the picture itself, with its coordinates.
//
// Angles are in radians throughout.
//
// Labels are placed by place(): a label never touches a curve, an axis, a tangent, a dot or another label, it stays within
// 30px of the thing it names, and it is nearer that thing than any other. test/alevel-curve-sketching.spec.ts reads
// GEOM, CURVES and ITEMS and the SVG itself to check every curve, every point and every label.
import { clearPlane as plane, label } from '../figure-lib.mjs';

const PI = Math.PI;
const MINUS = String.fromCharCode(0x2212);
const PIC = String.fromCharCode(0x3c0);

/** The size and range of each picture, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each picture in the order they are drawn: { name, cls, fn, from, to }. */
export const CURVES = {};
/**
 * What is marked on each picture:
 *   { name, kind: 'point', x, y, text, open }   a dot, with a label that is its coordinates
 *   { name, kind: 'seg', x1, y1, x2, y2, cls, text }   a straight piece (a tangent or an asymptote), with an optional label
 *   { name, kind: 'tag', x, y, text }           a name for a curve, written beside the curve near (x, y)
 */
export const ITEMS = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const TOP = 48;
const BOTTOM = 52;
const CHAR = 13; // the width allowed for one character of a label
const f2 = (n) => (Math.round(n * 100) / 100).toString();

const PENDING = {};

/** A plane with no grid and no scale numbers. */
function sketch(id, { xmin, xmax, ymin, ymax, height, xlabel = 'x', ylabel = 'y' }) {
  GEOM[id] = { width: W, height, left: LEFT, right: RIGHT, top: TOP, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  const p = plane({ grid: false, ticks: false, tickLabels: false, width: W, height, top: TOP, left: LEFT, right: RIGHT, bottom: BOTTOM, xmin, xmax, ymin, ymax, xlabel, ylabel });
  PENDING[id] = { p, trace: [], taken: [] };
  const g = GEOM[id];
  // the axes and the two axis letters are things a label must keep clear of
  if (ymin < 0 && ymax > 0) PENDING[id].trace.push(...walk(p.X(xmin), p.Y(0), p.X(xmax), p.Y(0)));
  if (xmin < 0 && xmax > 0) PENDING[id].trace.push(...walk(p.X(0), p.Y(ymin), p.X(0), p.Y(ymax)));
  PENDING[id].taken.push({ x0: p.X(xmax) + 8, x1: p.X(xmax) + 44, y0: p.Y(Math.min(Math.max(0, ymin), ymax)) - 22, y1: p.Y(Math.min(Math.max(0, ymin), ymax)) + 22 });
  PENDING[id].taken.push({ x0: p.X(Math.min(Math.max(0, xmin), xmax)) - 24, x1: p.X(Math.min(Math.max(0, xmin), xmax)) + 24, y0: g.top - 52, y1: g.top - 6 });
  return p;
}

/** Pixel points every 3px along a straight piece. */
function walk(x1, y1, x2, y2) {
  const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 3));
  return Array.from({ length: n + 1 }, (_, i) => ({ x: x1 + ((x2 - x1) * i) / n, y: y1 + ((y2 - y1) * i) / n }));
}

/** Draw a curve, and remember it (for the test) and its pixels (for the label placement). */
function curve(p, id, name, fn, { cls = 'curve', from, to } = {}) {
  const g = GEOM[id];
  const a = from ?? g.xmin;
  const b = to ?? g.xmax;
  p.curve(fn, { cls, from: a, to: b });
  CURVES[id].push({ name, cls, fn, from: a, to: b });
  const n = 900;
  let prev = null;
  const mine = [];
  for (let i = 0; i <= n; i += 1) {
    const x = a + ((b - a) * i) / n;
    const y = fn(x);
    if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) { prev = null; continue; }
    const q = { x: p.X(x), y: p.Y(y) };
    if (prev) mine.push(...walk(prev.x, prev.y, q.x, q.y));
    prev = q;
  }
  PENDING[id].trace.push(...mine);
  PENDING[id].curves[name] = mine;
}

/** A straight piece between two points of the picture (both inside it). `text` and `prefer` (graph coordinates) label it. */
function seg(p, id, name, x1, y1, x2, y2, { cls = 'tangent', text = '', prefer = null } = {}) {
  ITEMS[id].push({ name, kind: 'seg', x1, y1, x2, y2, cls, text });
  p.raw(`<line class="${cls}" x1="${f2(p.X(x1))}" y1="${f2(p.Y(y1))}" x2="${f2(p.X(x2))}" y2="${f2(p.Y(y2))}"/>`);
  const pts = walk(p.X(x1), p.Y(y1), p.X(x2), p.Y(y2));
  PENDING[id].trace.push(...pts);
  if (text) PENDING[id].labels.push({ name, text, kind: 'seg', pts, prefer });
}

const tangentAt = (p, id, name, fn, dfn, a, span, opts = {}) => seg(p, id, name, a - span, fn(a) - dfn(a) * span, a + span, fn(a) + dfn(a) * span, opts);

function dot(p, id, name, x, y, text, { open = false } = {}) {
  ITEMS[id].push({ name, kind: 'point', x, y, text, open });
  PENDING[id].dots.push({ name, x, y, open });
  if (text) PENDING[id].labels.push({ name, text, kind: 'point', pts: [{ x: p.X(x), y: p.Y(y) }], prefer: null });
}

/** A name written beside a curve, near the graph point (x, y) if there is room. */
function tag(p, id, name, curveName, x, y, text) {
  ITEMS[id].push({ name, kind: 'tag', curve: curveName, x, y, text });
  PENDING[id].labels.push({ name, text, kind: 'tag', pts: PENDING[id].curves[curveName], prefer: [x, y] });
}

const HALO = 'paint-order:stroke;stroke:var(--paper,#fff);stroke-width:8px;stroke-linejoin:round';

/**
 * Place every label. A label is a box (14px a character, 32px tall). It must stay inside the picture; keep 7px clear of every
 * curve, tangent and axis, and of every dot and other label; sit within 30px of the thing it names; and, for a dot, be nearer
 * that dot than any other dot (for a tangent or a curve name: nearer that one than any other of its kind). Candidates are tried
 * from the closest to the thing outwards, starting near the spot the picture prefers.
 */
function place(p, id) {
  const g = GEOM[id];
  const { trace, taken, labels, dots } = PENDING[id];
  const circles = dots.map((d) => ({ name: d.name, cx: p.X(d.x), cy: p.Y(d.y), open: d.open }));
  const placed = [];
  const out = [];
  const boxOf = (n, x, y, anchor) => {
    const width = n * CHAR;
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    return { x0, x1: x0 + width, y0: y - 24, y1: y + 8, cx: x0 + width / 2, cy: y - 8 };
  };
  const toBox = (b, q) => Math.hypot(Math.max(b.x0 - q.x, 0, q.x - b.x1), Math.max(b.y0 - q.y, 0, q.y - b.y1));
  const nearest = (b, pts) => pts.reduce((m, q) => Math.min(m, toBox(b, q)), Infinity);
  const centre = (b, pts) => pts.reduce((m, q) => Math.min(m, Math.hypot(b.cx - q.x, b.cy - q.y)), Infinity);
  const clearWhy = (b, own) => {
    if (b.x0 < 4 || b.x1 > W - 4 || b.y0 < 4 || b.y1 > g.height - 4) return 'edge';
    for (const t of [...taken, ...placed]) if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < 6 && Math.max(t.y0 - b.y1, b.y0 - t.y1) < 6) return 'label';
    for (const q of trace) if (q.x > b.x0 - 5 && q.x < b.x1 + 5 && q.y > b.y0 - 5 && q.y < b.y1 + 5) return 'curve';
    for (const c of circles) if (c.cx > b.x0 - 14 && c.cx < b.x1 + 14 && c.cy > b.y0 - 14 && c.cy < b.y1 + 14) return 'dot';
    const reach = own.kind === 'point' ? 7 : 0;
    if (nearest(b, own.pts) - reach > (own.kind === 'point' ? 30 : 48)) return 'far';
    const mine = centre(b, own.pts);
    for (const other of labels) if (other !== own && other.kind === own.kind && centre(b, other.pts) < mine + 2) return 'other';
    return '';
  };
  const clear = (b, own) => clearWhy(b, own) === '';
  const order = { point: 0, seg: 1, tag: 2 };
  for (const l of [...labels].sort((u, v) => order[u.kind] - order[v.kind])) {
    const width = String(l.text).length;
    const step = Math.max(1, Math.floor(l.pts.length / 40));
    const anchors = l.pts.filter((_, i) => i % step === 0);
    const want = l.prefer ? { x: p.X(l.prefer[0]), y: p.Y(l.prefer[1]) } : null;
    const cands = [];
    const dys = [-10, -14, -20, -28, -38, -50, -64, 0, 6, 12, 20, 28, 38, 50, 66, 84];
    for (const a of anchors) {
      const away = want ? Math.hypot(a.x - want.x, a.y - want.y) * 0.6 : 0;
      for (const [anchor, dxs] of [['start', [10, 16, 24, 34, 46, 60]], ['end', [-10, -16, -24, -34, -46, -60]], ['middle', [-60, -48, -36, -24, -12, 0, 12, 24, 36, 48, 60]]]) {
        for (const dx of dxs) for (const dy of dys) cands.push({ anchor, x: a.x + dx, y: a.y + dy, cost: Math.abs(dx) + Math.abs(dy - 10) * 0.8 + away });
      }
    }
    cands.sort((u, v) => u.cost - v.cost);
    const best = cands.map((c) => ({ ...c, b: boxOf(width, c.x, c.y, c.anchor) })).find((c) => clear(c.b, l));
    if (!best) throw new Error(`${id}: no place for the label of "${l.name}"`);
    placed.push(best.b);
    out.push(`<text style="${HALO}" class="svg-t${l.kind === 'point' ? '' : ' alt'}" data-for="${l.name}" x="${f2(best.x)}" y="${f2(best.y)}" text-anchor="${best.anchor}">${label(l.text)}</text>`);
  }
  for (const c of circles) p.raw(`<circle class="${c.open ? 'pt-open' : 'pt'}" data-name="${c.name}" cx="${f2(c.cx)}" cy="${f2(c.cy)}" r="7"/>`);
  for (const t of out) p.raw(t);
}

const start = (id, opts) => {
  const p = sketch(id, opts);
  PENDING[id].labels = [];
  PENDING[id].dots = [];
  PENDING[id].curves = {};
  return p;
};
const finish = (p, meta) => {
  place(p, meta.id);
  return p.svg(meta);
};



const P = 'curve-sketching-';
const E = Math.E;
const PRIME = String.fromCharCode(0x2032);

/**
 * The stacked pair: the graph of f'(x) = x^3 - 3x + 2 over a curve with that gradient, on one x-scale. The test reads the two
 * bands (pixels) and the two functions. `lowerFn` differentiates to `upperFn`; its constant, 7, only lifts the curve clear of
 * its axis, so the lower graph has no y-axis.
 */
export const STACKED_PAIR = {
  width: W, height: 700, left: LEFT, right: RIGHT, xmin: -2.9, xmax: 2.3,
  upper: { top: 64, bottom: 274, ymin: -3, ymax: 6 },
  lower: { top: 336, bottom: 606, ymin: 0, ymax: 10 },
  upperFn: (x) => x ** 3 - 3 * x + 2,
  lowerFn: (x) => x ** 4 / 4 - (3 * x * x) / 2 + 2 * x + 7,
  joins: [-2, -1, 1],
};

function stackedPair(id) {
  const g = STACKED_PAIR;
  const panel = (band, options) => plane({ grid: false, ticks: false, tickLabels: false, width: g.width, height: g.height, left: g.left, right: g.right, xmin: g.xmin, xmax: g.xmax, top: band.top, bottom: g.height - band.bottom, ymin: band.ymin, ymax: band.ymax, ...options });
  const upper = panel(g.upper);
  const lower = panel(g.lower, { axes: false });
  // the guides go first, so the curves and dots are drawn over them
  for (const x of g.joins) upper.raw(`<line class="guide" data-join="${x}" x1="${f2(upper.X(x))}" y1="${f2(upper.Y(g.upperFn(x)))}" x2="${f2(upper.X(x))}" y2="${g.lower.bottom}"/>`);
  // the band edges under the axis, below the number so that no line runs through it
  for (const x of [-1, 1]) upper.raw(`<line class="guide" x1="${f2(upper.X(x))}" y1="${g.lower.bottom + 46}" x2="${f2(upper.X(x))}" y2="${g.height - 10}"/>`);
  const axisY = g.lower.bottom;
  const axisEnd = g.width - g.right;
  upper.raw(`<line class="axis" data-panel="lower" x1="${g.left}" y1="${axisY}" x2="${axisEnd}" y2="${axisY}"/><polygon class="arrowhead" points="${axisEnd + 10},${axisY} ${axisEnd - 4},${axisY - 7} ${axisEnd - 4},${axisY + 7}"/>`);
  upper.note(axisEnd + 18, axisY + 8, 'x', { cls: 'alt' });
  upper.curve(g.upperFn);
  upper.note(g.left - 40, 36, `y = f${PRIME}(x)`, { cls: 'alt' });
  upper.note(g.left - 40, g.lower.top - 22, 'y = f(x)', { cls: 'alt' });
  upper.note(upper.X(-2) - 12, upper.Y(0) - 14, 'crosses', { anchor: 'end' });
  upper.note(upper.X(-1), upper.Y(4) - 18, 'turns', { anchor: 'middle' });
  upper.note(upper.X(1) + 12, upper.Y(0) + 32, 'touches');
  lower.curve(g.lowerFn, { to: -1 });
  lower.curve(g.lowerFn, { cls: 'curve-b', from: -1, to: 1 });
  lower.curve(g.lowerFn, { from: 1 });
  lower.note(lower.X(-2), lower.Y(2.9), 'minimum', { anchor: 'middle' });
  lower.note(lower.X(-1) + 14, lower.Y(g.lowerFn(-1)) + 30, 'inflection');
  lower.note(lower.X(1) + 12, lower.Y(g.lowerFn(1)) + 38, 'inflection,');
  lower.note(lower.X(1) + 12, lower.Y(g.lowerFn(1)) + 78, 'gradient 0');
  for (const x of g.joins) lower.note(lower.X(x), axisY + 32, String(x), { anchor: 'middle', cls: 'join-label' });
  for (const [middle, name] of [[-1.95, 'convex'], [0, 'concave'], [1.62, 'convex']]) lower.note(lower.X(middle), axisY + 74, name, { anchor: 'middle', cls: 'alt' });
  for (const [graph, fn, name] of [[upper, g.upperFn, 'upper'], [lower, g.lowerFn, 'lower']]) {
    for (const x of g.joins) lower.raw(`<circle class="pt" data-panel="${name}" data-x="${x}" cx="${f2(graph.X(x))}" cy="${f2(graph.Y(fn(x)))}" r="7"/>`);
  }
  const lowerBody = /<\/defs>([\s\S]*)<\/svg>$/.exec(lower.svg({ id, title: '', desc: '' }))[1];
  upper.raw(lowerBody);
  return upper.svg({
    id,
    title: "Two graphs, one above the other on the same x-scale: the gradient graph y = f'(x), and below it a curve y = f(x) with that gradient",
    desc: "The upper graph is y = f'(x) = x^3 - 3x + 2. It crosses the x-axis at x = -2, turns at x = -1 and touches the x-axis at x = 1. Dashed guides run straight down from these three points to the lower graph, which is a curve y = f(x). At x = -2 the lower curve has its minimum. At x = -1 it has a point of inflection. At x = 1 it has a point of inflection where the gradient is 0. Labels under the lower graph say convex for x below -1, concave between -1 and 1, and convex for x above 1. The convex parts are solid lines and the concave part is a dashed line.",
  }).replaceAll('<text class="svg-t', `<text style="${HALO}" class="svg-t`);
}

const ROOT_HALF = `${String.fromCharCode(0x221a)}2/2`;

export const FIGURES = {
  // ---- 5b. the bell-shaped curve y = e^(-x^2): solid where convex, dashed where concave ----
  [`${P}bell`]: () => {
    const id = `${P}bell`;
    const fn = (x) => Math.exp(-x * x);
    const k = Math.SQRT2 / 2;
    const p = start(id, { xmin: -2.5, xmax: 2.5, ymin: -0.3, ymax: 1.35, height: 430 });
    curve(p, id, 'left', fn, { to: -k });
    curve(p, id, 'middle', fn, { cls: 'curve-b', from: -k, to: k });
    curve(p, id, 'right', fn, { from: k });
    seg(p, id, 'down1', -k, fn(k), -k, -0.06, { cls: 'guide', text: `${MINUS}${ROOT_HALF}`, prefer: [-k, -0.2] });
    seg(p, id, 'down2', k, fn(k), k, -0.06, { cls: 'guide', text: ROOT_HALF, prefer: [k, -0.2] });
    dot(p, id, 'top', 0, 1, '(0, 1)');
    dot(p, id, 'i1', -k, fn(k), '');
    dot(p, id, 'i2', k, fn(k), '');
    tag(p, id, 'convex-left', 'left', -1.5, 0.35, 'convex');
    tag(p, id, 'concave', 'middle', 0.25, 0.75, 'concave');
    tag(p, id, 'convex-right', 'right', 1.5, 0.35, 'convex');
    return finish(p, {
      id,
      title: 'The bell-shaped curve y = e to the minus x squared',
      desc: 'The curve y = e^(-x^2), a bell shape with its highest point at (0, 1) and the x-axis as an asymptote on both sides. Two points of inflection are marked at the same height, at x = -root 2 over 2 and at x = root 2 over 2. Between them the curve is a dashed line, labelled concave. Outside them it is a solid line, labelled convex.',
    });
  },

  // ---- 1. convex and concave: y = x^3 - 3x, drawn in three pieces so that each name sits on its own piece ----
  [`${P}bends`]: () => {
    const id = `${P}bends`;
    const fn = (x) => x ** 3 - 3 * x;
    const p = start(id, { xmin: -2.4, xmax: 2.4, ymin: -4.6, ymax: 4.6, height: 440 });
    curve(p, id, 'left', fn, { to: 0 });
    curve(p, id, 'middle', fn, { from: 0, to: 1.25 });
    curve(p, id, 'right', fn, { from: 1.25 });
    tag(p, id, 'concave', 'left', -1.7, fn(-1.7), 'concave');
    tag(p, id, 'eq', 'middle', 0.65, fn(0.65), 'y = x^3 - 3x');
    tag(p, id, 'convex', 'right', 1.9, fn(1.9), 'convex');
    return finish(p, {
      id,
      title: 'The curve y = x cubed minus 3x, with its left part concave and its right part convex',
      desc: 'The curve y = x^3 - 3x passes through the origin. On the left, for x below 0, it bends downwards like the top of a hill and is labelled concave. On the right, for x above 0, it bends upwards like a bowl and is labelled convex. It rises to a high point on the left of the y-axis, falls through the origin to a low point on the right, then rises again.',
    });
  },

  // ---- 2. a point of inflection: the tangent crosses the curve ----
  [`${P}inflection`]: () => {
    const id = `${P}inflection`;
    const fn = (x) => x ** 3 - 3 * x;
    const dfn = (x) => 3 * x * x - 3;
    const p = start(id, { xmin: -2.4, xmax: 2.4, ymin: -4.6, ymax: 4.6, height: 440 });
    curve(p, id, 'cubic', fn);
    tangentAt(p, id, 'tan', fn, dfn, 0, 1.1, { cls: 'line', text: 'gradient -3', prefer: [-1.2, 3.1] });
    dot(p, id, 'o', 0, 0, '(0, 0)');
    tag(p, id, 'eq', 'cubic', 1.95, fn(1.95), 'y = x^3 - 3x');
    return finish(p, {
      id,
      title: 'The curve y = x cubed minus 3x with its tangent at the origin, which crosses the curve',
      desc: 'The curve y = x^3 - 3x, with a straight tangent drawn at the origin (0, 0). The tangent has gradient -3 and slopes down to the right. Close to the origin the curve is above the tangent on the right-hand side of the y-axis and below it on the left-hand side, so the tangent crosses the curve there.',
    });
  },

  // ---- 3. three special points of y = x^4 - 4x^3 ----
  [`${P}quartic`]: () => {
    const id = `${P}quartic`;
    const fn = (x) => x ** 4 - 4 * x ** 3;
    const dfn = (x) => 4 * x ** 3 - 12 * x * x;
    const p = start(id, { xmin: -1.3, xmax: 4.4, ymin: -31, ymax: 11, height: 500 });
    curve(p, id, 'quartic', fn);
    tangentAt(p, id, 'flat0', fn, dfn, 0, 0.8, { text: 'gradient 0', prefer: [-0.9, 3.5] });
    tangentAt(p, id, 'steep2', fn, dfn, 2, 0.55, { cls: 'line', text: 'gradient -16', prefer: [1.0, -6] });
    tangentAt(p, id, 'flat3', fn, dfn, 3, 0.8, { text: 'gradient 0', prefer: [3.7, -22] });
    dot(p, id, 'o', 0, 0, '(0, 0)');
    dot(p, id, 'i', 2, -16, '(2, -16)');
    dot(p, id, 'm', 3, -27, '(3, -27)');
    tag(p, id, 'eq', 'quartic', -1.0, fn(-1.0), 'y = x^4 - 4x^3');
    return finish(p, {
      id,
      title: 'The curve y = x to the fourth minus 4 x cubed, with three marked points',
      desc: 'The curve y = x^4 - 4x^3. It comes down from the upper left to the origin (0, 0), where its tangent is flat with gradient 0 although the curve keeps going down. It then falls steeply through the point (2, -16), where the tangent has gradient -16, to a lowest point at (3, -27), where the tangent is flat with gradient 0. After that it rises steeply on the right.',
    });
  },

  // ---- 4. a sketch built from its points: y = x(x - 3)^2 ----
  [`${P}cubic-sketch`]: () => {
    const id = `${P}cubic-sketch`;
    const fn = (x) => x * (x - 3) ** 2;
    const dfn = (x) => 3 * x * x - 12 * x + 9;
    const p = start(id, { xmin: -1.0, xmax: 4.4, ymin: -2.4, ymax: 5.6, height: 440 });
    curve(p, id, 'cubic', fn);
    tangentAt(p, id, 'tan', fn, dfn, 2, 0.55, { cls: 'line', text: 'gradient -3', prefer: [2.9, 3.3] });
    dot(p, id, 'o', 0, 0, '(0, 0)');
    dot(p, id, 'top', 1, 4, '(1, 4)');
    dot(p, id, 'infl', 2, 2, '(2, 2)');
    dot(p, id, 'low', 3, 0, '(3, 0)');
    tag(p, id, 'eq', 'cubic', 3.9, fn(3.9), 'y = x(x - 3)^2');
    return finish(p, {
      id,
      title: 'The curve y = x times (x minus 3) squared, with its four key points',
      desc: 'The curve y = x(x - 3)^2. It crosses the x-axis at the origin (0, 0), rises to a highest point at (1, 4), then falls through the point (2, 2), where the tangent has gradient -3 and the curve changes from bending downwards to bending upwards. It reaches the x-axis again at (3, 0), where it touches the axis at a lowest point, and then rises steeply.',
    });
  },

  // ---- 1b. a chord of a convex curve lies above the curve ----
  [`${P}chord`]: () => {
    const id = `${P}chord`;
    const fn = (x) => x * x;
    const p = start(id, { xmin: -1.2, xmax: 2.6, ymin: -0.7, ymax: 5.2, height: 460 });
    curve(p, id, 'parabola', fn);
    seg(p, id, 'chord', 0, 0, 2, 4, { cls: 'curve-b', text: 'straight line', prefer: [0.7, 3.2] });
    seg(p, id, 'gap', 1, 1, 1, 2, { cls: 'guide' });
    dot(p, id, 'a', 0, 0, '(0, 0)');
    dot(p, id, 'b', 2, 4, '(2, 4)');
    dot(p, id, 'on-line', 1, 2, '(1, 2)');
    dot(p, id, 'on-curve', 1, 1, '(1, 1)');
    tag(p, id, 'eq', 'parabola', -1.0, fn(-1.0), 'y = x^2');
    return finish(p, {
      id,
      title: 'A straight line joining two points of a convex curve lies above the curve',
      desc: 'The curve y = x^2, a bowl shape, with a dashed straight line joining the points (0, 0) and (2, 4) of the curve. Between them the straight line is above the curve. Two points are marked at x = 1: the point (1, 2) on the straight line and, directly below it, the point (1, 1) on the curve.',
    });
  },

  // ---- 1c. going down, and still convex: the gradient increases from left to right ----
  [`${P}falling-convex`]: () => {
    const id = `${P}falling-convex`;
    const fn = (x) => Math.exp(-x);
    const dfn = (x) => -Math.exp(-x);
    const p = start(id, { xmin: -2.8, xmax: 3, ymin: -0.6, ymax: 5, height: 480 });
    curve(p, id, 'falling', fn);
    tangentAt(p, id, 'left', fn, dfn, -1, 0.5, { text: 'gradient -2.72', prefer: [-2, 1.7] });
    tangentAt(p, id, 'middle', fn, dfn, 0, 0.6, { text: 'gradient -1', prefer: [0.8, 1.9] });
    tangentAt(p, id, 'right', fn, dfn, 1, 0.65, { text: 'gradient -0.37', prefer: [1.3, 1.0] });
    dot(p, id, 'p', -1, fn(-1), '');
    dot(p, id, 'q', 0, 1, '');
    dot(p, id, 'r', 1, fn(1), '');
    return finish(p, {
      id,
      title: 'The curve y = e to the minus x goes down, and its gradient increases',
      desc: 'The curve y = e^(-x), going down from left to right and getting flatter. Three tangents are drawn. At x = -1 the gradient is -2.72, at x = 0 it is -1, and at x = 1 it is -0.37. The gradients increase from left to right, so the curve is convex.',
    });
  },

  // ---- 2b. y = x^4: second derivative 0 at the origin, and no change of bend ----
  [`${P}flat-bowl`]: () => {
    const id = `${P}flat-bowl`;
    const fn = (x) => x ** 4;
    const p = start(id, { xmin: -1.5, xmax: 1.5, ymin: -1, ymax: 4, height: 420 });
    curve(p, id, 'left', fn, { to: 0 });
    curve(p, id, 'right', fn, { from: 0 });
    dot(p, id, 'o', 0, 0, 'second derivative 0');
    tag(p, id, 'bend-left', 'left', -1.2, 1.6, 'convex');
    tag(p, id, 'bend-right', 'right', 1.2, 1.6, 'convex');
    return finish(p, {
      id,
      title: 'The curve y = x to the fourth, convex on both sides of the origin',
      desc: 'The curve y = x^4, a bowl with a flat bottom at the origin. The origin is marked: the second derivative is 0 there. The left side of the curve and the right side are both labelled convex, so the bend does not change.',
    });
  },

  // ---- 3b. the sign of the gradient on each side of a stationary point ----
  ...Object.fromEntries([
    ['min', (x) => x ** 4, (x) => 4 * x ** 3, 0, 0, { xmin: -1.6, xmax: 1.6, ymin: -0.9, ymax: 2.6 }, [-0.75, 0.75], ['negative', 'positive'], [[-1.3, 0.4], [1.3, 0.4]], [0.35, -0.5], 'y = x^4', 'The gradient is negative, then 0, then positive: a minimum', 'The curve y = x^4 near its lowest point, the origin. A tangent to the left of the origin slopes down and is labelled negative. The tangent at the origin is flat and is labelled 0. A tangent to the right slopes up and is labelled positive.'],
    ['max', (x) => -(x ** 4), (x) => -4 * x ** 3, 0, 0, { xmin: -1.6, xmax: 1.6, ymin: -2.6, ymax: 0.9 }, [-0.75, 0.75], ['positive', 'negative'], [[-1.3, -0.4], [1.3, -0.4]], [0.35, 0.5], 'y = -x^4', 'The gradient is positive, then 0, then negative: a maximum', 'The curve y = -x^4 near its highest point, the origin. A tangent to the left of the origin slopes up and is labelled positive. The tangent at the origin is flat and is labelled 0. A tangent to the right slopes down and is labelled negative.'],
    ['neither', (x) => (x - 1) ** 3 + 1, (x) => 3 * (x - 1) ** 2, 1, 1, { xmin: -0.6, xmax: 2.6, ymin: -0.9, ymax: 2.9 }, [0.3, 1.7], ['positive', 'positive'], [[0.6, 0.3], [2.1, 1.3]], [1.0, 1.4], 'y = (x - 1)^3 + 1', 'The gradient is positive, then 0, then positive: a stationary point of inflection', 'The curve y = (x - 1)^3 + 1 near its stationary point (1, 1). A tangent to the left of the point slopes up and is labelled positive. The tangent at the point is flat and is labelled 0. A tangent to the right also slopes up and is labelled positive.'],
  ].map(([name, fn, dfn, a, b, range, [l, m], [tl, tr], [pl, pr], p0, eq, title, desc]) => [`${P}signs-${name}`, () => {
    const id = `${P}signs-${name}`;
    const p = start(id, { ...range, height: 340 });
    curve(p, id, 'curve', fn);
    tangentAt(p, id, 'before', fn, dfn, l, 0.22, { text: tl, prefer: pl });
    tangentAt(p, id, 'at', fn, dfn, a, 0.3, { text: '0', prefer: p0 });
    tangentAt(p, id, 'after', fn, dfn, m, 0.22, { text: tr, prefer: pr });
    dot(p, id, 'point', a, b, '');
    p.note(p.X(0) + 26, 40, eq, { cls: 'alt' });
    return finish(p, { id, title, desc });
  }])),

  // ---- 4b. the sketch of y = x(x - 3)^2 in stages: the same axes as the finished sketch ----
  ...Object.fromEntries(['axes', 'ends', 'turns'].map((stage, step) => [`${P}cubic-${stage}`, () => {
    const id = `${P}cubic-${stage}`;
    const fn = (x) => x * (x - 3) ** 2;
    const dfn = (x) => 3 * x * x - 12 * x + 9;
    const p = start(id, { xmin: -1.0, xmax: 4.4, ymin: -2.4, ymax: 5.6, height: 440 });
    // only the pieces of the curve that the steps so far have found
    curve(p, id, 'near-origin', fn, { from: step > 0 ? -0.22 : -0.08, to: 0.1 });
    if (step > 1) curve(p, id, 'near-top', fn, { from: 0.72, to: 1.32 });
    curve(p, id, 'near-touch', fn, { from: 2.66, to: 3.34 });
    if (step > 0) curve(p, id, 'end-up', fn, { from: 3.34, to: 4.14 });
    if (step > 0) {
      for (const [x, way] of [[4.14, 1], [-0.22, -1]]) {
        const angle = Math.atan2(-way * dfn(x) * (p.Y(0) - p.Y(1)), way * (p.X(1) - p.X(0)));
        const [tx, ty] = [p.X(x) + 14 * Math.cos(angle), p.Y(fn(x)) + 14 * Math.sin(angle)];
        const wing = (turn) => `${f2(tx + 22 * Math.cos(angle + turn))},${f2(ty + 22 * Math.sin(angle + turn))}`;
        p.raw(`<polygon class="arrowhead" points="${f2(tx)},${f2(ty)} ${wing(2.7)} ${wing(-2.7)}"/>`);
      }
    }
    if (step > 1) {
      tangentAt(p, id, 'flat-top', fn, dfn, 1, 0.6, { text: 'maximum', prefer: [1.2, 4.8] });
      tangentAt(p, id, 'flat-low', fn, dfn, 3, 0.6, { text: 'minimum', prefer: [2.9, -0.9] });
      dot(p, id, 'top', 1, 4, '(1, 4)');
    } else {
      if (step > 0) { tag(p, id, 'up', 'end-up', 3.4, 4, 'up'); tag(p, id, 'down', 'near-origin', -0.6, -1.6, 'down'); }
      tag(p, id, 'touches', 'near-touch', 3, -0.9, 'touches');
    }
    dot(p, id, 'o', 0, 0, '(0, 0)');
    dot(p, id, 'low', 3, 0, '(3, 0)');
    return finish(p, {
      id,
      title: ['Stage 1 of a sketch: where the curve meets the axes', 'Stage 2 of a sketch: what the curve does for large x', 'Stage 3 of a sketch: the stationary points'][step],
      desc: [
        'Axes with two marked points and two short pieces of curve. The curve crosses the x-axis at the origin (0, 0) and touches it at (3, 0).',
        'The two marked points (0, 0) and (3, 0), with more of the curve drawn. On the right an arrow shows that the curve goes up. On the left an arrow shows that it goes down.',
        'The same picture with a third point, (1, 4). Flat tangents are drawn at (1, 4), labelled maximum, and at (3, 0), labelled minimum. The curve near each of the three points is drawn, with gaps still to fill between them.',
      ][step],
    });
  }])),

  // ---- the worked quartic: y = x^2(x - 2)^2, W-shaped, drawn in three pieces (solid where convex, dashed where concave) ----
  [`${P}w-quartic`]: () => {
    const id = `${P}w-quartic`;
    const fn = (x) => x * x * (x - 2) ** 2;
    const left = 1 - Math.sqrt(3) / 3;
    const right = 1 + Math.sqrt(3) / 3;
    const p = start(id, { xmin: -0.8, xmax: 2.9, ymin: -0.55, ymax: 2.3, height: 500 });
    curve(p, id, 'left', fn, { to: left });
    curve(p, id, 'middle', fn, { cls: 'curve-b', from: left, to: right });
    curve(p, id, 'right', fn, { from: right });
    dot(p, id, 'o', 0, 0, '(0, 0)');
    dot(p, id, 'top', 1, 1, '(1, 1)');
    dot(p, id, 'end', 2, 0, '(2, 0)');
    seg(p, id, 'height', left, fn(left), right, fn(right), { cls: 'guide', text: 'y = 4/9', prefer: [1, 0.25] });
    seg(p, id, 'down1', left, fn(left), left, -0.45, { cls: 'guide', text: '1 - √3/3', prefer: [left, -0.3] });
    seg(p, id, 'down2', right, fn(right), right, -0.45, { cls: 'guide', text: '1 + √3/3', prefer: [right, -0.3] });
    dot(p, id, 'infl1', left, fn(left), '');
    dot(p, id, 'infl2', right, fn(right), '');
    tag(p, id, 'convex1', 'left', -0.35, fn(-0.35), 'convex');
    tag(p, id, 'concave', 'middle', 1, 1, 'concave');
    tag(p, id, 'convex2', 'right', 2.35, fn(2.35), 'convex');
    return finish(p, {
      id,
      title: 'The W-shaped curve y = x squared times (x minus 2) squared, with its two points of inflection',
      desc: 'The W-shaped curve y = x^2(x - 2)^2. It comes down from the upper left to a lowest point at (0, 0), rises to a highest point at (1, 1), falls to a lowest point at (2, 0), then rises again. The two points of inflection are marked. Dashed guide lines show that both are at height y = 4/9, at x = 1 - √3/3 and x = 1 + √3/3. The outer parts are solid lines and are labelled convex. The part between the points of inflection is a dashed line and is labelled concave.',
    });
  },

  // ---- 5. y = x e^(-x): one turning point, one inflection, and the x-axis as an asymptote ----
  [`${P}x-exp`]: () => {
    const id = `${P}x-exp`;
    const fn = (x) => x * Math.exp(-x);
    const p = start(id, { xmin: -1.4, xmax: 6.6, ymin: -1.9, ymax: 0.85, height: 440 });
    curve(p, id, 'xexp', fn);
    dot(p, id, 'top', 1, 1 / E, '(1, 1/e)');
    dot(p, id, 'infl', 2, 2 / E ** 2, '(2, 2/e^2)');
    tag(p, id, 'eq', 'xexp', -0.9, fn(-0.9), 'y = x e^(-x)');
    return finish(p, {
      id,
      title: 'The curve y = x e to the minus x, with its highest point and its point of inflection',
      desc: 'The curve y = x e^(-x). For x below 0 it is below the x-axis and falls steeply to the left. It passes through the origin, rises to a highest point at (1, 1/e), about (1, 0.37), then falls and flattens out. The point (2, 2/e^2), about (2, 0.27), is a point of inflection, where the curve changes from bending downwards to bending upwards. For large x the curve gets closer and closer to the x-axis without reaching it.',
    });
  },

  // ---- 6. y = ln x / x^2: a vertical asymptote, a root, a highest point and an inflection ----
  [`${P}ln-square`]: () => {
    const id = `${P}ln-square`;
    const fn = (x) => Math.log(x) / (x * x);
    const p = start(id, { xmin: -0.6, xmax: 5.6, ymin: -1.0, ymax: 0.55, height: 440 });
    curve(p, id, 'lnsq', fn, { from: 0.05 });
    dot(p, id, 'root', 1, 0, '(1, 0)');
    dot(p, id, 'top', Math.sqrt(E), 1 / (2 * E), '(1.65, 0.18)');
    dot(p, id, 'infl', Math.exp(5 / 6), (5 / 6) * Math.exp(-5 / 3), '(2.30, 0.16)');
    tag(p, id, 'eq', 'lnsq', 4.4, fn(4.4), 'y = ln x / x^2');
    return finish(p, {
      id,
      title: 'The curve y = ln x over x squared, with its root, highest point and point of inflection',
      desc: 'The curve y = (ln x) / x^2, drawn for x above 0. It comes up from far below along the y-axis, which is a vertical asymptote. It crosses the x-axis at (1, 0), rises to a highest point at about (1.65, 0.18), then falls slowly and flattens out towards the x-axis. The point at about (2.30, 0.16) is a point of inflection, where the curve changes from bending downwards to bending upwards. For large x the curve gets closer and closer to the x-axis.',
    });
  },

  // ---- 7a. the graph of a derivative over the curve it describes ----
  [`${P}stacked-pair`]: () => stackedPair(`${P}stacked-pair`),

  // ---- 7. the graph of a derivative: y = f'(x) = x^3 - 3x + 2 ----
  [`${P}gradient-graph`]: () => {
    const id = `${P}gradient-graph`;
    const fn = (x) => x ** 3 - 3 * x + 2;
    const p = start(id, { xmin: -3.3, xmax: 2.8, ymin: -2.6, ymax: 6.4, height: 440 });
    curve(p, id, 'deriv', fn);
    dot(p, id, 'zero', -2, 0, '(-2, 0)');
    dot(p, id, 'top', -1, 4, '(-1, 4)');
    dot(p, id, 'touch', 1, 0, '(1, 0)');
    tag(p, id, 'eq', 'deriv', 2.0, fn(2.0), `y = f${PRIME}(x)`);
    return finish(p, {
      id,
      title: 'The graph of y = f prime of x, the gradient function of a curve, with three marked points',
      desc: 'The graph of the gradient function y = f-prime(x), which is a cubic curve. It crosses the x-axis at (-2, 0), rises to a highest point at (-1, 4), falls back to the x-axis, and touches it at (1, 0), which is a lowest point of this graph, before rising again to the right.',
    });
  },

  // ---- exam question 1: the curve y = (x^2 - 3) e^(-x), nothing marked ----
  [`${P}q-exp`]: () => {
    const id = `${P}q-exp`;
    const fn = (x) => (x * x - 3) * Math.exp(-x);
    const p = start(id, { xmin: -2.2, xmax: 7.2, ymin: -6.4, ymax: 1.6, height: 440 });
    curve(p, id, 'exp', fn);
    tag(p, id, 'eq', 'exp', 5.2, fn(5.2), 'C');
    return finish(p, {
      id,
      title: 'The curve C',
      desc: 'A curve C. It comes down steeply from the upper left, crosses the x-axis, reaches a lowest point below the axis to the left of the y-axis, and then rises through the y-axis below the x-axis. It crosses the x-axis again, reaches a small highest point above the axis on the right, and then falls slowly back towards the x-axis.',
    });
  },

  // ---- exam question 2: y = x - 2 sin x for 0 <= x <= 2 pi, nothing marked ----
  [`${P}q-wavy`]: () => {
    const id = `${P}q-wavy`;
    const fn = (x) => x - 2 * Math.sin(x);
    const p = start(id, { xmin: -0.7, xmax: 7.2, ymin: -1.4, ymax: 7.6, height: 440 });
    curve(p, id, 'wavy', fn, { from: 0, to: 2 * Math.PI });
    tag(p, id, 'eq', 'wavy', 5.6, fn(5.6), 'E');
    return finish(p, {
      id,
      title: 'The curve E, for x from 0 to 2 pi',
      desc: 'A curve E for x from 0 to 2 pi. It starts at the origin, dips to a low point slightly below the x-axis, climbs steeply, reaches a high point near the upper right, and then falls slightly to its end point.',
    });
  },
};
