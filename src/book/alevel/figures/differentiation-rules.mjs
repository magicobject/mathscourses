// Figures for the chain, product, quotient and inverse rules topic page
// (src/pages/courses/a-level/differentiation-rules.html).
//
// Every curve is drawn FROM the function listed for it in CURVES, and every marked point and straight piece (a tangent, an
// asymptote, the mirror line) is drawn from the numbers listed in ITEMS, so a picture cannot disagree with its equation. Each
// picture is a sketch: no grid and no scale numbers. What matters is marked on the picture itself, with its coordinates.
//
// Angles are in radians throughout (this topic only works in radians).
//
// Labels are placed by place(): a label never touches a curve, an axis, a tangent, a dot or another label, it stays within
// 30px of the thing it names, and it is nearer that thing than any other. test/alevel-differentiation-rules.spec.ts reads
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

/**
 * The colour of a label follows the thing it names: a tangent's label is the tangent's red (#a8321f, 6.14:1 on the paper #f8f5ee),
 * the mirror line's label is plain ink, and anything else (an asymptote, a curve in the strand colour) is the strand colour.
 */
const toneOfSegment = (cls) => (cls === 'tangent' ? ' tangent-t' : cls === 'guide-dot' ? '' : ' alt');

/** A straight piece between two points of the picture (both inside it). `text` and `prefer` (graph coordinates) label it. */
function seg(p, id, name, x1, y1, x2, y2, { cls = 'tangent', text = '', prefer = null } = {}) {
  ITEMS[id].push({ name, kind: 'seg', x1, y1, x2, y2, cls, text });
  p.raw(`<line class="${cls}" x1="${f2(p.X(x1))}" y1="${f2(p.Y(y1))}" x2="${f2(p.X(x2))}" y2="${f2(p.Y(y2))}"/>`);
  const pts = walk(p.X(x1), p.Y(y1), p.X(x2), p.Y(y2));
  // an asymptote runs the whole height of the picture, so a label that cannot be placed anywhere else may cross it (the label's
  // halo hides the dashes behind the words); every other line, and every curve, is always kept clear
  (cls === 'guide' ? PENDING[id].asymptotes : PENDING[id].trace).push(...pts);
  if (text) PENDING[id].labels.push({ name, text, kind: 'seg', pts, prefer, tone: toneOfSegment(cls) });
}

const tangentAt = (p, id, name, fn, dfn, a, span, opts = {}) => seg(p, id, name, a - span, fn(a) - dfn(a) * span, a + span, fn(a) + dfn(a) * span, opts);

function dot(p, id, name, x, y, text, { open = false } = {}) {
  ITEMS[id].push({ name, kind: 'point', x, y, text, open });
  PENDING[id].dots.push({ name, x, y, open });
  if (text) PENDING[id].labels.push({ name, text, kind: 'point', pts: [{ x: p.X(x), y: p.Y(y) }], prefer: null, tone: '' });
}

/** A name written beside a curve, near the graph point (x, y) if there is room. */
function tag(p, id, name, curveName, x, y, text) {
  ITEMS[id].push({ name, kind: 'tag', curve: curveName, x, y, text });
  // a name written beside a dashed ink curve is ink too, so it is read with that curve
  const drawnInInk = CURVES[id].find((c) => c.name === curveName)?.cls === 'curve-b';
  PENDING[id].labels.push({ name, text, kind: 'tag', pts: PENDING[id].curves[curveName], prefer: [x, y], tone: drawnInInk ? '' : ' alt' });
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
  const { trace, taken, labels, dots, asymptotes } = PENDING[id];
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
  const clearWhy = (b, own, crossAsymptotes = false) => {
    if (b.x0 < 4 || b.x1 > W - 4 || b.y0 < 4 || b.y1 > g.height - 4) return 'edge';
    for (const t of [...taken, ...placed]) if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < 6 && Math.max(t.y0 - b.y1, b.y0 - t.y1) < 6) return 'label';
    for (const q of crossAsymptotes ? trace : [...trace, ...asymptotes]) if (q.x > b.x0 - 5 && q.x < b.x1 + 5 && q.y > b.y0 - 5 && q.y < b.y1 + 5) return 'curve';
    for (const c of circles) if (c.cx > b.x0 - 14 && c.cx < b.x1 + 14 && c.cy > b.y0 - 14 && c.cy < b.y1 + 14) return 'dot';
    const reach = own.kind === 'point' ? 7 : 0;
    if (nearest(b, own.pts) - reach > (own.kind === 'point' ? 30 : 48)) return 'far';
    const mine = centre(b, own.pts);
    for (const other of labels) if (other !== own && other.kind === own.kind && centre(b, other.pts) < mine + 2) return 'other';
    return '';
  };
  const clear = (b, own, crossAsymptotes) => clearWhy(b, own, crossAsymptotes) === '';
  const order = { point: 0, seg: 1, tag: 2 };
  for (const l of [...labels].sort((u, v) => order[u.kind] - order[v.kind])) {
    const width = String(l.text).length;
    const step = Math.max(1, Math.floor(l.pts.length / 40));
    const anchors = l.pts.filter((_, i) => i % step === 0);
    const want = l.prefer ? { x: p.X(l.prefer[0]), y: p.Y(l.prefer[1]) } : null;
    // the spots round the thing, cheapest first, as boxes
    const spots = (dys, middleDxs) => {
      const cands = [];
      for (const a of anchors) {
        const away = want ? Math.hypot(a.x - want.x, a.y - want.y) * 0.6 : 0;
        for (const [anchor, dxs] of [['start', [10, 16, 24, 34, 46, 60]], ['end', [-10, -16, -24, -34, -46, -60]], ['middle', middleDxs]]) {
          for (const dx of dxs) for (const dy of dys) cands.push({ anchor, x: a.x + dx, y: a.y + dy, cost: Math.abs(dx) + Math.abs(dy - 10) * 0.8 + away });
        }
      }
      cands.sort((u, v) => u.cost - v.cost);
      return cands.map((c) => ({ ...c, b: boxOf(width, c.x, c.y, c.anchor) }));
    };
    const boxes = spots([-10, -14, -20, -28, -38, -50, -64, 0, 6, 12, 20, 28, 38, 50, 66, 84], [-60, -48, -36, -24, -12, 0, 12, 24, 36, 48, 60]);
    // a point's label never crosses an asymptote: when the usual spots are all taken it is searched for on a finer grid. Only a
    // label for a line may fall back to crossing one
    const everyOther = (from, to) => Array.from({ length: (to - from) / 2 + 1 }, (_, i) => from + 2 * i);
    const best = boxes.find((c) => clear(c.b, l))
      ?? (l.kind === 'point' ? spots(everyOther(-90, 90), everyOther(-60, 60)).find((c) => clear(c.b, l)) : boxes.find((c) => clear(c.b, l, true)));
    if (!best) throw new Error(`${id}: no place for the label of "${l.name}"`);
    placed.push(best.b);
    out.push(`<text style="${HALO}" class="svg-t${l.tone}" data-for="${l.name}" x="${f2(best.x)}" y="${f2(best.y)}" text-anchor="${best.anchor}">${label(l.text)}</text>`);
  }
  for (const c of circles) p.raw(`<circle class="${c.open ? 'pt-open' : 'pt'}" data-name="${c.name}" cx="${f2(c.cx)}" cy="${f2(c.cy)}" r="7"/>`);
  for (const t of out) p.raw(t);
}

const start = (id, opts) => {
  const p = sketch(id, opts);
  PENDING[id].labels = [];
  PENDING[id].asymptotes = [];
  PENDING[id].dots = [];
  PENDING[id].curves = {};
  return p;
};
/** A superscript starts a little to the right of its letter: its halo is painted over the letter and would cut it. */
const spaceSuperscripts = (svg) => svg.replaceAll('<tspan dy="-0.5em"', '<tspan dx="4" dy="-0.5em"');
const finish = (p, meta) => {
  place(p, meta.id);
  return spaceSuperscripts(p.svg(meta));
};


/**
 * The product rule rectangle: u wide and v tall (area uv), and, when `grown`, u + Δu by v + Δv. No axes: the picture is in
 * pixels, so both stages share one size and the first rectangle stays where it was.
 */
function productRectangle(id, grown, meta) {
  const width = W;
  const lift = grown ? 0 : 110; // the first stage has no top strip, so it loses that empty band
  const height = 420 - lift;
  GEOM[id] = { width, height, left: 0, right: 0, top: 0, bottom: 0, xmin: 0, xmax: width, ymin: 0, ymax: height };
  CURVES[id] = [];
  ITEMS[id] = [];
  const p = plane({ axes: false, grid: false, ticks: false, tickLabels: false, width, height, left: 0, right: 0, top: 0, bottom: 0, xmin: 0, xmax: width, ymin: 0, ymax: height });
  const x0 = 84;
  const x1 = 414; // x1 - x0 is u
  const x2 = 554; // x2 - x1 is Δu
  const yBase = 360 - lift;
  const yTop = 140 - lift; // yBase - yTop is v
  const yNew = 30; // yTop - yNew is Δv
  const box = (cls, left, top, right, bottom, extra = '') => p.raw(`<polygon class="${cls}"${extra} points="${left},${top} ${right},${top} ${right},${bottom} ${left},${bottom}"/>`);
  const word = (x, y, text, halo = true) => p.raw(`<text${halo ? ` style="${HALO}"` : ''} class="svg-t" x="${x}" y="${y}" text-anchor="middle">${label(text)}</text>`);
  box('shade strip', x0, yTop, x1, yBase);
  word((x0 + x1) / 2, (yTop + yBase) / 2 + 8, 'area uv', false);
  word((x0 + x1) / 2, yBase + 40, 'u');
  word(x0 - 40, (yTop + yBase) / 2 + 8, 'v');
  if (grown) {
    const hatched = ' fill="url(#hatch)"';
    box('shade-hatch strip', x1, yTop, x2, yBase, hatched);
    box('shade-hatch strip', x0, yNew, x1, yTop, hatched);
    box('strip', x1, yNew, x2, yTop, ' fill="var(--paper,#fff)"');
    word((x1 + x2) / 2, (yTop + yBase) / 2 + 8, 'v Δu');
    word((x0 + x1) / 2, (yNew + yTop) / 2 + 8, 'u Δv');
    word((x1 + x2) / 2, (yNew + yTop) / 2 - 8, 'Δu Δv');
    word((x1 + x2) / 2, (yNew + yTop) / 2 + 30, '(tiny)');
    word((x1 + x2) / 2, yBase + 40, 'Δu');
    word(x0 - 40, (yNew + yTop) / 2 + 8, 'Δv');
  }
  return p.svg({ id, ...meta });
}

const P = 'differentiation-rules-';
const E = Math.E;
const ln = Math.log;
const ROOT = String.fromCharCode(0x221a);

/** The inverse of t -> t^3 + t, found by bisection (the curve x = y^3 + y, written as y in terms of x). */
const cubeInverse = (x) => {
  let lo = -4;
  let hi = 4;
  for (let i = 0; i < 80; i += 1) {
    const m = (lo + hi) / 2;
    if (m ** 3 + m < x) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
};

/** A picture drawn from shapes, not from a graph, in a frame `height` units tall and 600 wide. */
function shapes(id, height) {
  GEOM[id] = { width: W, height, left: 0, right: 0, top: 0, bottom: 0, xmin: 0, xmax: W, ymin: 0, ymax: height };
  CURVES[id] = [];
  ITEMS[id] = [];
  return plane({ axes: false, grid: false, ticks: false, tickLabels: false, width: W, height, left: 0, right: 0, top: 0, bottom: 0, xmin: 0, xmax: W, ymin: 0, ymax: height });
}

const say = (p, x, y, text, anchor = 'middle', tone = '') => p.raw(`<text class="svg-t${tone}" x="${x}" y="${y}" text-anchor="${anchor}">${label(text)}</text>`);

/** The solid head of an arrow whose tip is at (x, y), pointing along (ux, uy), a unit vector. */
function head(p, x, y, ux, uy) {
  const bx = x - ux * 16;
  const by = y - uy * 16;
  p.raw(`<polygon points="${x},${y} ${f2(bx - uy * 8)},${f2(by + ux * 8)} ${f2(bx + uy * 8)},${f2(by - ux * 8)}" style="fill:var(--ink)"/>`);
}

export const FIGURES = {
  // ---- 1. the chain x -> u -> y: the two rates multiply ----
  [`${P}chain-links`]: () => {
    const id = `${P}chain-links`;
    const p = shapes(id, 440);
    for (const [y, text] of [[20, 'x'], [190, 'u = 3x + 1'], [360, 'y = u^5']]) {
      p.raw(`<rect class="box" x="90" y="${y}" width="200" height="60" rx="10"/>`);
      say(p, 190, y + 39, text);
    }
    for (const [from, to, text] of [[84, 186, 'du/dx = 3'], [254, 356, 'dy/du = 5u^4']]) {
      p.raw(`<line class="axis" x1="190" y1="${from}" x2="190" y2="${to - 8}"/>`);
      head(p, 190, to, 0, 1);
      say(p, 212, (from + to) / 2 + 9, text, 'start');
    }
    p.raw('<polyline class="axis" points="290,50 450,50 450,390 302,390"/>');
    head(p, 294, 390, -1, 0);
    say(p, 472, 229, 'dy/dx', 'start', ' alt');
    return spaceSuperscripts(p.svg({
      id,
      title: 'A chain of three boxes: x, then u = 3x + 1, then y = u to the power 5',
      desc: 'Three boxes, one under another, joined by arrows pointing down. The top box holds x, the middle box u = 3x + 1 and the bottom box y = u^5. The arrow from x to u is labelled du/dx = 3. The arrow from u to y is labelled dy/du = 5u^4. One long arrow runs beside them, from x to y, labelled dy/dx.',
    }));
  },

  // ---- 7. the ripple: a small growth in the radius adds a thin ring ----
  [`${P}ripple-ring`]: () => {
    const id = `${P}ripple-ring`;
    const p = shapes(id, 550);
    p.raw('<circle class="shade-hatch" cx="300" cy="260" r="174" fill="url(#hatch)"/>');
    p.raw('<circle class="axis" cx="300" cy="260" r="174"/>');
    p.raw('<circle class="box" cx="300" cy="260" r="146"/>');
    p.raw('<line class="axis" x1="300" y1="260" x2="403.24" y2="156.76"/>');
    p.raw('<circle class="pt" cx="300" cy="260" r="7"/>');
    say(p, 368, 232, 'r', 'start');
    say(p, 300, 62, 'area about 2\u03c0r \u0394r');
    say(p, 108, 269, '\u0394r', 'end');
    // the width of the ring: a line across it, with a tick on each edge
    p.raw('<line class="axis" x1="126" y1="260" x2="154" y2="260"/>');
    for (const x of [126, 154]) p.raw(`<line class="axis" x1="${x}" y1="240" x2="${x}" y2="280"/>`);
    p.raw('<line class="axis" x1="300" y1="440" x2="300" y2="482"/>');
    head(p, 300, 490, 0, 1);
    say(p, 300, 526, 'r grows 0.6 cm per second', 'middle', ' alt');
    return p.svg({
      id,
      title: 'A circle of radius r with a thin ring round it, as the radius grows',
      desc: 'A circle of radius r with a thin hatched ring of width \u0394r round its edge. A short line with a tick at each end crosses the ring and shows that width. The ring is labelled: area about 2\u03c0r \u0394r. An arrow pointing outwards is labelled: r grows 0.6 cm per second.',
    });
  },

  // ---- why the product rule has two terms: the product uv as the area of a rectangle, then the rectangle grown ----
  [`${P}product-area`]: () => productRectangle(`${P}product-area`, false, {
    title: 'The product uv drawn as the area of a rectangle',
    desc: 'A rectangle u wide and v tall. It is shaded and labelled area uv.',
  }),
  [`${P}product-area-grown`]: () => productRectangle(`${P}product-area-grown`, true, {
    title: 'The rectangle grown to u plus delta u wide and v plus delta v tall',
    desc: 'The same shaded rectangle of area uv, now grown by delta u in width and delta v in height. Three new pieces appear. A hatched strip on the right is labelled v Δu. A hatched strip on the top is labelled u Δv. A small unshaded corner is labelled Δu Δv, tiny.',
  }),
  // ---- 1. the chain rule: y = e^(x^2) ----
  [`${P}chain-gradient`]: () => {
    const id = `${P}chain-gradient`;
    const fn = (x) => Math.exp(x * x);
    const dfn = (x) => 2 * x * Math.exp(x * x);
    const p = start(id, { xmin: -1.7, xmax: 1.7, ymin: -0.6, ymax: 6, height: 480 });
    curve(p, id, 'bowl', fn);
    tangentAt(p, id, 'flat', fn, dfn, 0, 0.9, { text: 'gradient 0', prefer: [0.6, 1.9] });
    tangentAt(p, id, 'steep', fn, dfn, 1, 0.4, { text: 'gradient 2e', prefer: [1.3, 2.6] });
    dot(p, id, 'a', 0, 1, '(0, 1)');
    dot(p, id, 'b', 1, E, '(1, e)');
    tag(p, id, 'eq', 'bowl', -1.3, fn(-1.3), 'y = e^(x^2)');
    return finish(p, {
      id,
      title: 'The curve y = e to the power x squared, with tangents at the points (0, 1) and (1, e)',
      desc: 'The curve y = e^(x^2) is a bowl shape, symmetrical about the y-axis, with its lowest point at (0, 1) and rising steeply on both sides. A tangent is drawn at each of two marked points. At (0, 1) the tangent is flat, with gradient 0. At (1, e), where e is about 2.72, the tangent rises steeply with gradient 2e, which is about 5.44.',
    });
  },

  // ---- 2. the chain rule with a logarithm: y = ln(x^2 + 1) ----
  [`${P}chain-ln`]: () => {
    const id = `${P}chain-ln`;
    const fn = (x) => ln(x * x + 1);
    const dfn = (x) => (2 * x) / (x * x + 1);
    const p = start(id, { xmin: -3.4, xmax: 3.4, ymin: -0.8, ymax: 2.8, height: 440 });
    curve(p, id, 'log', fn);
    tangentAt(p, id, 'tan', fn, dfn, 1, 1.3, { text: 'gradient 1', prefer: [2.3, 1.1] });
    dot(p, id, 'a', 1, ln(2), '(1, ln 2)');
    tag(p, id, 'eq', 'log', -2.7, fn(-2.7), 'y = ln(x^2 + 1)');
    return finish(p, {
      id,
      title: 'The curve y = ln of (x squared plus 1), with a tangent at the point (1, ln 2)',
      desc: 'The curve y = ln(x^2 + 1) is symmetrical about the y-axis. It passes through the origin and rises more and more slowly on both sides. A tangent is drawn at the marked point (1, ln 2), where ln 2 is about 0.69. The tangent rises with gradient 1.',
    });
  },

  // ---- 3. the product rule: y = x e^x has a lowest point at x = -1 ----
  [`${P}product-gradient`]: () => {
    const id = `${P}product-gradient`;
    const fn = (x) => x * Math.exp(x);
    const dfn = (x) => (1 + x) * Math.exp(x);
    const p = start(id, { xmin: -4.6, xmax: 1.7, ymin: -1.2, ymax: 4.4, height: 480 });
    curve(p, id, 'xex', fn);
    tangentAt(p, id, 'flat', fn, dfn, -1, 1.1, { text: 'gradient 0', prefer: [-1.9, -0.6] });
    dot(p, id, 'low', -1, -1 / E, '(-1, -1/e)');
    tag(p, id, 'eq', 'xex', 0.9, fn(0.9), 'y = x e^x');
    return finish(p, {
      id,
      title: 'The curve y = x e to the x, with its lowest point at (minus 1, minus 1 over e)',
      desc: 'The curve y = x e^x. On the far left it is slightly below the x-axis, then it falls to a lowest point at (-1, -1/e), where e is about 2.72, so the lowest point is about (-1, -0.37). At that point the tangent is flat, with gradient 0. The curve then rises through the origin and climbs steeply to the right.',
    });
  },

  // ---- 4. the quotient rule: y = ln x / x has a highest point at x = e ----
  [`${P}quotient-gradient`]: () => {
    const id = `${P}quotient-gradient`;
    const fn = (x) => ln(x) / x;
    const dfn = (x) => (1 - ln(x)) / (x * x);
    const p = start(id, { xmin: -0.9, xmax: 9.4, ymin: -1.7, ymax: 0.9, height: 440 });
    curve(p, id, 'quot', fn, { from: 0.05 });
    tangentAt(p, id, 'flat', fn, dfn, E, 1.8, { text: 'gradient 0', prefer: [E + 1.2, 0.62] });
    dot(p, id, 'top', E, 1 / E, '(e, 1/e)');
    tag(p, id, 'eq', 'quot', 7.4, fn(7.4), 'y = ln x / x');
    return finish(p, {
      id,
      title: 'The curve y = ln x over x, with its highest point at (e, 1 over e)',
      desc: 'The curve y = (ln x) / x, drawn for x above 0. It crosses the x-axis at (1, 0), rises to a highest point at (e, 1/e), about (2.72, 0.37), where the tangent is flat with gradient 0, then falls slowly back towards the x-axis as x gets large. Close to the y-axis it drops steeply downwards.',
    });
  },

  // ---- 5. the derivative of sec x: the tangent at pi/4 ----
  [`${P}sec-gradient`]: () => {
    const id = `${P}sec-gradient`;
    const fn = (x) => 1 / Math.cos(x);
    const dfn = (x) => Math.sin(x) / Math.cos(x) ** 2;
    const p = start(id, { xmin: -2.2, xmax: 2.2, ymin: -0.7, ymax: 4.6, height: 560 });
    curve(p, id, 'sec', fn, { from: -1.55, to: 1.55 });
    seg(p, id, 'asymR', Math.PI / 2, -0.7, Math.PI / 2, 4.6, { cls: 'guide', text: `x = ${PIC}/2`, prefer: [Math.PI / 2, 3.6] });
    seg(p, id, 'asymL', -Math.PI / 2, -0.7, -Math.PI / 2, 4.6, { cls: 'guide', text: `x = ${MINUS}${PIC}/2`, prefer: [-Math.PI / 2, 3.6] });
    tangentAt(p, id, 't1', fn, dfn, Math.PI / 4, 0.25, { text: `gradient ${ROOT}2`, prefer: [1.2, 1.4] });
    dot(p, id, 'q', Math.PI / 4, Math.SQRT2, `(${PIC}/4, ${ROOT}2)`);
    tag(p, id, 'eq', 'sec', 0, 1, 'y = sec(x)');
    return finish(p, {
      id,
      title: 'The curve y = sec(x) between x = minus pi over 2 and x = pi over 2, with a tangent at (pi over 4, root 2)',
      desc: 'The branch of y = sec(x) between two vertical dashed asymptotes at x = -pi/2 and x = pi/2. The curve is U-shaped, with its lowest point (0, 1) on the y-axis, and climbs steeply towards each asymptote. A tangent is drawn at the marked point (pi/4, root 2), where root 2 is about 1.41. It rises with gradient root 2, also about 1.41.',
    });
  },

  // ---- 6. the inverse rule: y = x^3 + x and its mirror image x = y^3 + y ----
  [`${P}inverse-reflection`]: () => {
    const id = `${P}inverse-reflection`;
    const side = 4.4;
    const plot = W - LEFT - RIGHT;
    const fn = (x) => x ** 3 + x;
    const dfn = (x) => 3 * x * x + 1;
    const p = start(id, { xmin: -0.8, xmax: -0.8 + side, ymin: -0.8, ymax: -0.8 + side, height: Math.round(TOP + BOTTOM + plot) });
    curve(p, id, 'cube', fn);
    curve(p, id, 'inverse', cubeInverse, { cls: 'curve-b' });
    seg(p, id, 'mirror', -0.6, -0.6, 3.5, 3.5, { cls: 'guide-dot', text: 'y = x', prefer: [3.1, 3.1] });
    tangentAt(p, id, 'tanA', fn, dfn, 1, 0.38, { text: 'gradient 4', prefer: [0.2, 2.6] });
    tangentAt(p, id, 'tanB', cubeInverse, (x) => 1 / dfn(cubeInverse(x)), 2, 1.2, { text: 'gradient 1/4', prefer: [2.9, 0.6] });
    dot(p, id, 'a', 1, 2, '(1, 2)');
    dot(p, id, 'b', 2, 1, '(2, 1)');
    tag(p, id, 'eqCube', 'cube', 1.15, fn(1.15), 'y = x^3 + x');
    tag(p, id, 'eqInv', 'inverse', 3.0, cubeInverse(3.0), 'x = y^3 + y');
    return finish(p, {
      id,
      title: 'The curve y = x cubed plus x and its mirror image x = y cubed plus y in the line y = x',
      desc: 'The solid curve y = x^3 + x rises steeply through the origin. The dashed curve x = y^3 + y is its mirror image in the line y = x, which is drawn as a dashed line going up to the right. The point (1, 2) is on the solid curve and its mirror image (2, 1) is on the dashed curve. The tangent at (1, 2) has gradient 4. The tangent at (2, 1) has gradient 1/4, the reciprocal of 4.',
    });
  },

  // ---- 7. connected rates: A = pi r^2 and its gradient at r = 3 ----
  [`${P}rates-area`]: () => {
    const id = `${P}rates-area`;
    const fn = (r) => Math.PI * r * r;
    const dfn = (r) => 2 * Math.PI * r;
    const p = start(id, { xmin: -0.7, xmax: 5.7, ymin: -8, ymax: 90, height: 480, xlabel: 'r', ylabel: 'A' });
    curve(p, id, 'area', fn, { from: 0, to: 5.3 });
    tangentAt(p, id, 'tan', fn, dfn, 3, 1, { text: `gradient 6${PIC}`, prefer: [3.8, 20] });
    dot(p, id, 'a', 3, 9 * Math.PI, `(3, 9${PIC})`);
    tag(p, id, 'eq', 'area', 4.6, fn(4.6), `A = ${PIC}r^2`);
    return finish(p, {
      id,
      title: 'The curve A = pi r squared, with a tangent at the point (3, 9 pi)',
      desc: 'The curve A = pi r^2, drawn for r from 0 to about 5.3. It starts at the origin and gets steeper as r increases. A tangent is drawn at the marked point (3, 9pi), where 9pi is about 28.3. It has gradient 6pi, which is about 18.8. This gradient is the rate at which A changes with r when r is 3.',
    });
  },

  // ---- 8. combining the rules: y = x^2 e^(-x) has two flat points ----
  [`${P}combine-stationary`]: () => {
    const id = `${P}combine-stationary`;
    const fn = (x) => x * x * Math.exp(-x);
    const dfn = (x) => (2 * x - x * x) * Math.exp(-x);
    const p = start(id, { xmin: -1.7, xmax: 7, ymin: -0.9, ymax: 3.4, height: 440 });
    curve(p, id, 'curve', fn, { from: -1 });
    tangentAt(p, id, 'flat0', fn, dfn, 0, 0.8, { text: 'gradient 0', prefer: [-0.9, -0.45] });
    tangentAt(p, id, 'flat2', fn, dfn, 2, 1.1, { text: 'gradient 0', prefer: [3.0, 0.9] });
    dot(p, id, 'o', 0, 0, '(0, 0)');
    dot(p, id, 'm', 2, 4 / E ** 2, '(2, 0.54)');
    tag(p, id, 'eq', 'curve', 5.2, fn(5.2), 'y = x^2 e^(-x)');
    return finish(p, {
      id,
      title: 'The curve y = x squared times e to the minus x, with flat tangents at (0, 0) and (2, 0.54)',
      desc: 'The curve y = x^2 e^(-x). On the left it falls steeply to the origin (0, 0), where the tangent is flat, with gradient 0 (the tangent there is the x-axis itself). It then rises to a highest point at (2, 0.54), about 4/e^2, where the tangent is flat again, with gradient 0. After that it falls slowly towards the x-axis on the right.',
    });
  },

  // ---- exam: the inverted cone of water. No numbers: the question's depth and rate are in its words ----
  [`${P}q-cone`]: () => {
    const id = `${P}q-cone`;
    const p = shapes(id, 500);
    p.raw('<polygon class="shade" points="180,240 380,240 280,460"/>');
    p.raw('<line class="axis" x1="180" y1="240" x2="380" y2="240"/>');
    p.raw('<polyline class="axis" points="110,86 280,460 450,86"/>');
    p.raw('<ellipse class="axis" cx="280" cy="86" rx="170" ry="16"/>');
    p.raw('<line class="axis" x1="280" y1="16" x2="280" y2="170"/>');
    head(p, 280, 182, 0, 1);
    say(p, 298, 44, 'water in', 'start');
    for (const y of [240, 460]) p.raw(`<line class="guide" x1="${y === 240 ? 386 : 288}" y1="${y}" x2="490" y2="${y}"/>`);
    p.raw('<line class="axis" x1="474" y1="254" x2="474" y2="446"/>');
    head(p, 474, 240, 0, -1);
    head(p, 474, 460, 0, 1);
    say(p, 496, 359, 'h', 'start');
    return p.svg({
      id,
      title: 'A cone with its point at the bottom, partly filled with water',
      desc: 'The side view of a cone with its point at the bottom. Water fills it part of the way up. The depth of the water, from the point to the surface, is labelled h. An arrow at the top shows water being poured in.',
    });
  },

  // ---- exam question 1: no turning point marked ----
  [`${P}q-wave`]: () => {
    const id = `${P}q-wave`;
    const fn = (x) => Math.exp(2 * x) * Math.sin(x);
    const p = start(id, { xmin: -0.6, xmax: 3.9, ymin: -14, ymax: 108, height: 440 });
    curve(p, id, 'wave', fn, { from: 0, to: Math.PI });
    tag(p, id, 'eq', 'wave', 2.9, fn(2.9), 'C');
    return finish(p, {
      id,
      title: 'The curve C, for x from 0 to pi',
      desc: 'A curve C for x from 0 to pi. It starts at the origin, rises slowly at first, then climbs steeply to a single high point near the right-hand end, and then falls quickly back to the x-axis at x = pi.',
    });
  },

  // ---- exam question 2: a curve that meets the y-axis at P ----
  [`${P}q-fraction`]: () => {
    const id = `${P}q-fraction`;
    const fn = (x) => (x + 1) / (x * x + 2);
    const p = start(id, { xmin: -4.4, xmax: 5.4, ymin: -0.5, ymax: 1, height: 440 });
    curve(p, id, 'frac', fn);
    dot(p, id, 'P', 0, 0.5, 'P');
    tag(p, id, 'eq', 'frac', 3.6, fn(3.6), 'C');
    return finish(p, {
      id,
      title: 'The curve C, which meets the y-axis at the point P',
      desc: 'A curve C. On the far left it is slightly below the x-axis and falls to a low point, then it rises through the x-axis to a single high point to the right of the y-axis, and falls slowly back towards the x-axis. It meets the y-axis at the point P, which is marked.',
    });
  },
};
