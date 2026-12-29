// Figures for the Differentiating standard functions topic page
// (src/pages/courses/a-level/differentiation-standard.html).
//
// Every curve is drawn FROM the function listed for it in CURVES, and every marked point and straight piece (a tangent, an
// asymptote) is drawn from the numbers listed in ITEMS, so a picture cannot disagree with its equation. Each picture is a
// sketch: no grid and no scale numbers. What matters is marked on the picture itself, with its coordinates.
//
// Angles are in radians throughout (this topic only works in radians).
//
// Labels are placed by place(): a label never touches a curve, an axis, a tangent, a dot or another label, it stays within
// 30px of the thing it names, and it is nearer that thing than any other. test/alevel-differentiation-standard.spec.ts reads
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

const P = 'differentiation-standard-';
const E = Math.E;
const ln = Math.log;

export const FIGURES = {
  // ---- 1. the gradient of e^x equals its height ----
  [`${P}exp-gradient`]: () => {
    const id = `${P}exp-gradient`;
    const p = start(id, { xmin: -2.2, xmax: 2, ymin: -1, ymax: 8, height: 480 });
    curve(p, id, 'exp', Math.exp);
    tangentAt(p, id, 'tan0', Math.exp, Math.exp, 0, 1.2, { text: 'gradient 1', prefer: [-0.9, 0.1] });
    tangentAt(p, id, 'tan1', Math.exp, Math.exp, 1, 0.8, { text: `gradient e`, prefer: [1.55, 5.3] });
    dot(p, id, 'a', 0, 1, '(0, 1)');
    dot(p, id, 'b', 1, E, '(1, e)');
    tag(p, id, 'eq', 'exp', -1.7, Math.exp(-1.7), 'y = e^x');
    return finish(p, {
      id,
      title: 'The curve y = e to the power x, with tangents at the points (0, 1) and (1, e)',
      desc: 'The curve y = e^x rises to the right, very flat on the left and steeper on the right. It passes through (0, 1) and (1, e), where e is about 2.72. A tangent is drawn at each point. The tangent at (0, 1) has gradient 1, the same as the height 1. The tangent at (1, e) has gradient e, the same as the height e.',
    });
  },

  // ---- 1. e^(2x) rises twice as fast as e^x at x = 0 ----
  [`${P}exp-kx`]: () => {
    const id = `${P}exp-kx`;
    // The stretch moves the point (1, e) on y = e^x to (1/2, e) on y = e^(2x): the same height, half as far from the y-axis.
    // The two gradients are compared there, not at (0, 1), where the two readings of "twice as steep" would agree.
    const p = start(id, { xmin: -0.6, xmax: 1.7, ymin: -0.6, ymax: 6.4, height: 560 });
    curve(p, id, 'e2x', (x) => Math.exp(2 * x));
    curve(p, id, 'ex', Math.exp, { cls: 'curve-b' });
    tangentAt(p, id, 'tan1', Math.exp, Math.exp, 1, 0.55, { cls: 'line', text: 'gradient e', prefer: [1.45, 2.4] });
    tangentAt(p, id, 'tan2', (x) => Math.exp(2 * x), (x) => 2 * Math.exp(2 * x), 0.5, 0.28, { text: 'gradient 2e', prefer: [-0.1, 2.6] });
    dot(p, id, 'a', 0.5, E, '(1/2, e)');
    dot(p, id, 'b', 1, E, '(1, e)');
    tag(p, id, 'eq2', 'e2x', 0.85, Math.exp(1.7), 'y = e^(2x)');
    tag(p, id, 'eq1', 'ex', 1.6, Math.exp(1.6), 'y = e^x');
    return finish(p, {
      id,
      title: 'The curves y = e to the x and y = e to the 2x, with the point (1, e) and its image (1/2, e) under the stretch, and the tangents there',
      desc: 'Two curves rise to the right. The dashed curve is y = e^x and the solid curve is y = e^(2x), which rises faster. The point (1, e) on y = e^x and the point (1/2, e) on y = e^(2x) are at the same height, and the second is half as far from the y-axis. A tangent is drawn at each point. The tangent to y = e^x at (1, e) has gradient e. The tangent to y = e^(2x) at (1/2, e) has gradient 2e, twice as steep.',
    });
  },

  // ---- 2. the gradient of a^x at (0, 1) is ln a ----
  [`${P}a-to-the-x`]: () => {
    const id = `${P}a-to-the-x`;
    const p = start(id, { xmin: -1.6, xmax: 1.2, ymin: -0.6, ymax: 6, height: 560 });
    curve(p, id, 'five', (x) => 5 ** x);
    curve(p, id, 'two', (x) => 2 ** x, { cls: 'curve-b' });
    seg(p, id, 'tan5', -0.5, 1 - ln(5) * 0.5, 0.8, 1 + ln(5) * 0.8, { text: 'gradient 1.61', prefer: [-0.9, 0.55] });
    seg(p, id, 'tan2', -1.2, 1 - ln(2) * 1.2, 1.1, 1 + ln(2) * 1.1, { cls: 'line', text: 'gradient 0.69', prefer: [1.0, 1.6] });
    dot(p, id, 'a', 0, 1, '(0, 1)');
    tag(p, id, 'eq5', 'five', 1.0, 5, 'y = 5^x');
    tag(p, id, 'eq2', 'two', -0.8, 2 ** -0.8, 'y = 2^x');
    return finish(p, {
      id,
      title: 'The curves y = 2 to the x and y = 5 to the x through (0, 1), with their tangents at that point',
      desc: 'Two curves rise to the right through the point (0, 1). The dashed curve is y = 2^x and the solid curve is y = 5^x, which rises faster. A tangent is drawn to each curve at (0, 1). The tangent to y = 2^x has gradient about 0.69, which is ln 2. The tangent to y = 5^x has gradient about 1.61, which is ln 5.',
    });
  },

  // ---- 3. y = ln x is y = e^x reflected in y = x, so the gradients are reciprocals ----
  [`${P}ln-reflection`]: () => {
    const id = `${P}ln-reflection`;
    const side = 4.8;
    const plot = W - LEFT - RIGHT;
    const p = start(id, { xmin: -1.2, xmax: -1.2 + side, ymin: -1.2, ymax: -1.2 + side, height: Math.round(TOP + BOTTOM + plot) });
    curve(p, id, 'exp', Math.exp);
    curve(p, id, 'ln', Math.log, { cls: 'curve-b', from: 0.02 });
    seg(p, id, 'mirror', -0.9, -0.9, 3.4, 3.4, { cls: 'guide', text: 'y = x', prefer: [2.9, 2.9] });
    const slopeLn = (x) => 1 / x;
    tangentAt(p, id, 'tanA', Math.exp, Math.exp, 1, 0.55, { cls: 'line', text: 'gradient e', prefer: [1.5, 3.3] });
    tangentAt(p, id, 'tanB', Math.log, slopeLn, E, 0.9, { text: 'gradient 1/e', prefer: [3.4, 1.35] });
    dot(p, id, 'a', 1, E, '(1, e)');
    dot(p, id, 'b', E, 1, '(e, 1)');
    tag(p, id, 'eqE', 'exp', -0.8, Math.exp(-0.8), 'y = e^x');
    tag(p, id, 'eqL', 'ln', 0.7, Math.log(0.7), 'y = ln x');
    return finish(p, {
      id,
      title: 'The curves y = e to the x and y = ln x are mirror images in the line y = x',
      desc: 'The solid curve y = e^x and the dashed curve y = ln x are mirror images in the line y = x, which is dashed and goes up to the right. The point (1, e) is on y = e^x and its mirror image (e, 1) is on y = ln x. The tangent at (1, e) has gradient e. The tangent at (e, 1) has gradient 1/e, the reciprocal of e.',
    });
  },

  // ---- 4. the gradient of sin(x) is cos(x): tangents at 0, pi/2 and pi ----
  [`${P}sin-gradient`]: () => {
    const id = `${P}sin-gradient`;
    const p = start(id, { xmin: -0.6, xmax: 6.9, ymin: -1.7, ymax: 1.9, height: 420 });
    curve(p, id, 'sin', Math.sin, { from: 0, to: 2 * PI });
    tangentAt(p, id, 't0', Math.sin, Math.cos, 0, 0.9, { text: 'gradient 1', prefer: [-0.4, -0.5] });
    tangentAt(p, id, 't1', Math.sin, Math.cos, PI / 2, 1.2, { text: 'gradient 0', prefer: [PI / 2 + 0.4, 1.0] });
    tangentAt(p, id, 't2', Math.sin, Math.cos, PI, 0.9, { text: `gradient ${MINUS}1`, prefer: [PI + 0.8, -0.8] });
    dot(p, id, 'o', 0, 0, '(0, 0)');
    dot(p, id, 'q', PI / 2, 1, `(${PIC}/2, 1)`);
    dot(p, id, 'r', PI, 0, `(${PIC}, 0)`);
    tag(p, id, 'eq', 'sin', 5.2, Math.sin(5.2), 'y = sin(x)');
    return finish(p, {
      id,
      title: 'The curve y = sin(x) with tangents at x = 0, x = pi over 2 and x = pi',
      desc: 'One wave of the curve y = sin(x) from 0 to 2 pi. Tangents are drawn at three marked points. At (0, 0) the tangent rises with gradient 1, which is cos(0). At (pi/2, 1), the top of the wave, the tangent is flat with gradient 0, which is cos of pi/2. At (pi, 0) the tangent falls with gradient minus 1, which is cos(pi).',
    });
  },

  // ---- 4. the gradients of sin(x), plotted underneath, lie on cos(x): two graphs on one x scale ----
  [`${P}sin-to-cos`]: () => {
    const id = `${P}sin-to-cos`;
    const UP = 3.4; // the upper graph, y = sin(x), is drawn this far above the lower one
    const p = start(id, { xmin: -0.75, xmax: 6.9, ymin: -1.6, ymax: UP + 1.8, height: 760 });
    // the upper graph has its own x-axis
    p.raw(`<line class="axis" x1="${f2(p.X(-0.75))}" y1="${f2(p.Y(UP))}" x2="${f2(p.X(6.9))}" y2="${f2(p.Y(UP))}"/>`);
    PENDING[id].trace.push(...walk(p.X(-0.75), p.Y(UP), p.X(6.9), p.Y(UP)));
    const upper = (x) => UP + Math.sin(x);
    curve(p, id, 'sin', upper, { from: 0, to: 2 * PI });
    curve(p, id, 'cos', Math.cos, { from: 0, to: 2 * PI, cls: 'curve-b' });
    const marks = [0, PI / 2, PI, (3 * PI) / 2, 2 * PI];
    const gradients = ['1', '0', `${MINUS}1`, '0', '1'];
    marks.forEach((a, i) => seg(p, id, `g${i}`, a, Math.cos(a), a, upper(a), { cls: 'guide' }));
    marks.forEach((a, i) => tangentAt(p, id, `t${i}`, upper, Math.cos, a, 0.45, { text: gradients[i], prefer: [a, upper(a) + (i === 3 ? -0.5 : 0.5)] }));
    marks.forEach((a, i) => dot(p, id, `d${i}`, a, Math.cos(a), gradients[i]));
    tag(p, id, 'eqs', 'sin', 2.2, upper(2.2), 'y = sin(x)');
    tag(p, id, 'eqc', 'cos', 4, Math.cos(4), 'y = cos(x)');
    return finish(p, {
      id,
      title: 'The gradients of y = sin(x) at five points, plotted underneath, lie on the curve y = cos(x)',
      desc: `Two graphs, one above the other, on the same x scale from 0 to 2 pi. The upper graph is y = sin(x), with a short tangent at x = 0, pi/2, pi, 3pi/2 and 2pi. The gradients of the tangents are labelled 1, 0, minus 1, 0 and 1. The lower graph has a marked dot at the height of each gradient, joined to its tangent by a dashed vertical line. The dashed curve y = cos(x) passes through all five dots.`,
    });
  },

  // ---- 5. the two limits in the first-principles proof ----
  [`${P}limits`]: () => {
    const id = `${P}limits`;
    const p = start(id, { xmin: -3.4, xmax: 3.4, ymin: -1.4, ymax: 1.6, height: 420, xlabel: 'h' });
    const s = (h) => (Math.abs(h) < 1e-9 ? NaN : Math.sin(h) / h);
    const c = (h) => (Math.abs(h) < 1e-9 ? NaN : (Math.cos(h) - 1) / h);
    curve(p, id, 'sinh', s);
    curve(p, id, 'cosh', c, { cls: 'curve-b' });
    dot(p, id, 'one', 0, 1, '(0, 1)', { open: true });
    dot(p, id, 'zero', 0, 0, '(0, 0)', { open: true });
    tag(p, id, 'eqs', 'sinh', 1.6, s(1.6), 'y = sin(h) / h');
    tag(p, id, 'eqc', 'cosh', 2.2, c(2.2), 'y = (cos(h) - 1) / h');
    return finish(p, {
      id,
      title: 'The graphs of sin(h) over h and cos(h) minus 1 over h, near h = 0',
      desc: 'Two curves drawn for h between about minus 3.4 and 3.4, with a gap at h = 0 where neither is defined. The solid curve y = sin(h) / h is a smooth hump that rises towards the open point (0, 1) from both sides. The dashed curve y = (cos(h) - 1) / h is a wave: it rises to a top near h = -2.3, falls through the open point (0, 0) to a bottom near h = 2.3, then turns back up. As h gets close to 0 the first curve gets close to 1 and the second gets close to 0.',
    });
  },

  // ---- 6. the gradient of tan(x) is sec^2(x) ----
  [`${P}tan-gradient`]: () => {
    const id = `${P}tan-gradient`;
    const p = start(id, { xmin: -1.7, xmax: 1.9, ymin: -3.2, ymax: 3.2, height: 480 });
    const d = (x) => 1 / Math.cos(x) ** 2;
    curve(p, id, 'tan', Math.tan);
    seg(p, id, 'asymR', PI / 2, -3.2, PI / 2, 3.2, { cls: 'guide', text: `x = ${PIC}/2`, prefer: [PI / 2, -2.2] });
    seg(p, id, 'asymL', -PI / 2, -3.2, -PI / 2, 3.2, { cls: 'guide', text: `x = ${MINUS}${PIC}/2`, prefer: [-PI / 2, 2.2] });
    tangentAt(p, id, 't0', Math.tan, d, 0, 0.7, { text: 'gradient 1', prefer: [0.4, -0.9] });
    tangentAt(p, id, 't1', Math.tan, d, PI / 4, 0.4, { cls: 'line', text: 'gradient 2', prefer: [PI / 4 + 0.05, 1.9] });
    dot(p, id, 'o', 0, 0, '(0, 0)');
    dot(p, id, 'q', PI / 4, 1, `(${PIC}/4, 1)`);
    tag(p, id, 'eq', 'tan', -1.1, Math.tan(-1.1), 'y = tan(x)');
    return finish(p, {
      id,
      title: 'The curve y = tan(x) between x = minus pi over 2 and x = pi over 2, with tangents at (0, 0) and (pi over 4, 1)',
      desc: 'The branch of y = tan(x) between two vertical dashed asymptotes at x = -pi/2 and x = pi/2. The curve rises from the bottom left to the top right and is steeper at both ends. The tangent at (0, 0) has gradient 1. The tangent at (pi/4, 1) is steeper, with gradient 2.',
    });
  },

  // ---- 7. a curve whose gradient is zero at one point ----
  [`${P}flat-point`]: () => {
    const id = `${P}flat-point`;
    const fn = (x) => Math.exp(2 * x) - 6 * Math.exp(x);
    const p = start(id, { xmin: -1.6, xmax: 2.2, ymin: -11, ymax: 9, height: 480 });
    curve(p, id, 'curve', fn);
    seg(p, id, 'flat', ln(3) - 0.9, -9, ln(3) + 0.9, -9, { text: 'gradient 0', prefer: [ln(3) - 0.9, -9] });
    dot(p, id, 'low', ln(3), -9, `(ln 3, ${MINUS}9)`);
    dot(p, id, 'cut', 0, -5, `(0, ${MINUS}5)`);
    tag(p, id, 'eq', 'curve', 1.75, fn(1.75), 'y = e^(2x) - 6e^x');
    return finish(p, {
      id,
      title: 'The curve y = e to the 2x minus 6 e to the x, with its lowest point at x = ln 3',
      desc: 'The curve y = e^(2x) - 6e^x. It crosses the y-axis at (0, -5), falls to a lowest point at (ln 3, -9), where the tangent is flat with gradient 0, then rises steeply to the right.',
    });
  },

  // ---- exam question 1: no tangent drawn ----
  [`${P}q-exp`]: () => {
    const id = `${P}q-exp`;
    const fn = (x) => Math.exp(2 * x) - 7 * Math.exp(x) + 12;
    const p = start(id, { xmin: -0.7, xmax: 2.1, ymin: -2, ymax: 16, height: 480 });
    curve(p, id, 'C', fn);
    dot(p, id, 'P', 0, 6, 'P');
    tag(p, id, 'eq', 'C', 1.75, fn(1.75), 'C');
    return finish(p, {
      id,
      title: 'The curve C, which meets the y-axis at the point P',
      desc: 'A curve C. On the left it is high and falls as x increases to a low point a little below the x-axis, then it turns and rises steeply to the right. It meets the y-axis at the point P, which is marked.',
    });
  },

  // ---- exam question 2: no turning point marked ----
  [`${P}q-wave`]: () => {
    const id = `${P}q-wave`;
    const fn = (x) => 3 * Math.sin(x) + 4 * Math.cos(x);
    const p = start(id, { xmin: -0.6, xmax: 6.9, ymin: -6.4, ymax: 6.6, height: 440 });
    curve(p, id, 'wave', fn, { from: 0, to: 2 * PI });
    dot(p, id, 'start', 0, 4, '(0, 4)');
    tag(p, id, 'eq', 'wave', 4.6, fn(4.6), 'y = 3 sin(x) + 4 cos(x)');
    return finish(p, {
      id,
      title: 'The curve y = 3 sin(x) + 4 cos(x) for x from 0 to 2 pi',
      desc: 'One full wave of the curve y = 3 sin(x) + 4 cos(x) from x = 0 to x = 2 pi. It starts at the marked point (0, 4), rises to a top, falls through the x-axis to a bottom, then rises again to finish at the height 4.',
    });
  },
};
