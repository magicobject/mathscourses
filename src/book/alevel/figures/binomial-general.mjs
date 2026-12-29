// Figures for the Binomial expansion (fractional and negative powers) topic page
// (src/pages/courses/a-level/binomial-general.html).
//
// Every curve is drawn FROM the function listed for it, and every marked point from the numbers listed for it, so a
// picture cannot disagree with its equation. The two graphs are sketches with no grid and no scale numbers: what matters
// is marked on the picture, with its coordinates. The equation of each curve sits in a key above the graph, so no label
// sits on a curve. The three number lines use numberLine() from figure-lib.mjs.
//
// test/alevel-binomial-general.spec.ts reads GEOM, CURVES and ITEMS to check each curve, each marked point and each label
// against the page's own numbers, and checks that every label is nearest its own point.
import { clearPlane as plane, label } from '../figure-lib.mjs';


/** The size and range of each graph, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each graph in the order they are drawn: { name, cls, fn, from, to }. */
export const CURVES = {};
/** What is marked on each graph: { name, kind: 'point', x, y, text }. */
export const ITEMS = {};
/** The numbers each number line is drawn from: { range: [from, to], marks: [{ at, open, text }] }. */
export const LINES = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 52;
const ROW = 46; // the height of one row of the key above the graph
const SAMPLES = 6000; // how finely the placement (and the test) walk along each curve
const CHAR = 14; // the width allowed for one character of a label (the test allows 13, so there is a margin)
const f2 = (n) => (Math.round(n * 100) / 100).toString();

/** What each graph still has to place: its marked points and the boxes already taken. */
const PENDING = {};

/** A plane with no grid and no scale numbers, and a key above it of `rows` lines. */
function sketch(id, { xmin, xmax, ymin, ymax, rows, height = 560 }) {
  const top = 64 + ROW * (rows - 1) + 46;
  GEOM[id] = { width: W, height, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { points: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height, top, xmin, xmax, ymin, ymax });
}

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

/** A marked point. Its label is placed by finish(), at the nearest spot that is clear of every curve and every other label. */
function mark(p, id, { name, x, y, text }) {
  ITEMS[id].push({ name, kind: 'point', x, y, text });
  PENDING[id].points.push({ name, x, y, text });
}

/**
 * Place every label. A label is a box (14px a character, 34px tall) that must stay inside the picture; keep clear of
 * every curve, key line and other label; stay off every marker; and sit nearer its own point than any other.
 * Candidates are tried from the closest to the point outwards, so each label lands as near its point as the picture allows.
 */
function place(p, id) {
  const g = GEOM[id];
  const { points, taken } = PENDING[id];
  const px = (x) => p.X(x);
  const py = (y) => p.Y(y);
  const dots = [];
  for (const c of CURVES[id]) {
    for (let i = 0; i <= SAMPLES; i += 1) {
      const x = g.xmin + ((g.xmax - g.xmin) * i) / SAMPLES;
      if (x < c.from || x > c.to) continue;
      const y = c.fn(x);
      if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
      dots.push([px(x), py(y)]);
    }
  }
  // the axes are thin boxes that no label may touch, and so are the two axis letters
  taken.push({ x0: px(g.xmin), x1: px(g.xmax) + 12, y0: py(0) - 3, y1: py(0) + 3 });
  taken.push({ x0: px(0) - 3, x1: px(0) + 3, y0: py(g.ymax) - 12, y1: py(g.ymin) });
  taken.push({ x0: px(g.xmax) + 8, x1: px(g.xmax) + 40, y0: py(0) - 20, y1: py(0) + 20 });
  taken.push({ x0: px(0) - 16, x1: px(0) + 16, y0: py(g.ymax) - 50, y1: py(g.ymax) - 6 });
  const circles = points.map((q) => ({ name: q.name, cx: px(q.x), cy: py(q.y) }));
  const own = (c) => (qx, qy) => Math.hypot(qx - c.cx, qy - c.cy);
  const placed = [];
  const out = [];
  const boxOf = (text, x, y, anchor) => {
    const width = text.length * CHAR;
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    return { x0, x1: x0 + width, y0: y - 26, y1: y + 8, cx: x0 + width / 2, cy: y - 8 };
  };
  const clear = (b, c) => {
    if (b.x0 < 4 || b.x1 > W - 4 || b.y0 < 4 || b.y1 > g.height - 4) return false;
    for (const [qx, qy] of dots) if (qx > b.x0 - 5 && qx < b.x1 + 5 && qy > b.y0 - 5 && qy < b.y1 + 5) return false;
    for (const t of [...taken, ...placed]) if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < 10 && Math.max(t.y0 - b.y1, b.y0 - t.y1) < 10) return false;
    for (const k of circles) if (k.cx > b.x0 - 14 && k.cx < b.x1 + 14 && k.cy > b.y0 - 14 && k.cy < b.y1 + 14) return false; // a label never covers a marker
    const mine = own(c)(b.cx, b.cy);
    for (const k of circles) if (k !== c && own(k)(b.cx, b.cy) < mine + 2) return false;
    return true;
  };
  const around = (ax, ay) => {
    const cands = [];
    const dys = [-16, -22, -30, -40, -52, -66, -82, -98, -114, -130, 4, 10, 16, 22, 28, 34, 40, 46, 54, 64, 76, 90, 106, 124];
    for (const [anchor, dxs] of [['start', [16, 22, 30, 40, 52, 66, 84, 104, 126]], ['end', [-16, -22, -30, -40, -52, -66, -84, -104, -126]], ['middle', [0]]]) {
      for (const dx of dxs) for (const dy of dys) cands.push({ anchor, x: ax + dx, y: ay + dy, cost: Math.abs(dx) + Math.abs(dy - 10) * 0.8 });
    }
    return cands.sort((a, b) => a.cost - b.cost);
  };
  for (const q of points) {
    const c = circles.find((k) => k.name === q.name);
    let best = null;
    for (const cand of around(c.cx, c.cy)) {
      const b = boxOf(q.text, cand.x, cand.y, cand.anchor);
      if (clear(b, c)) { best = { ...cand, b }; break; }
    }
    if (!best) throw new Error(`${id}: no place for the label of "${q.name}"`);
    placed.push(best.b);
    out.push(`<text class="svg-t" data-for="${q.name}" x="${f2(best.x)}" y="${f2(best.y)}" text-anchor="${best.anchor}">${label(q.text)}</text>`);
  }
  for (const c of circles) p.raw(`<circle class="pt" data-name="${c.name}" cx="${f2(c.cx)}" cy="${f2(c.cy)}" r="7"/>`);
  for (const t of out) p.raw(t);
}

/** Labels get a halo in the page colour, so a label that crosses an axis stays readable. */
const finish = (p, meta) => {
  place(p, meta.id);
  return p.svg(meta).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');
};

// ---- the functions each picture is drawn from (the test holds its own copy of these) ----
const root = (x) => Math.sqrt(1 + x);
const root1 = (x) => 1 + x / 2;
const root2 = (x) => 1 + x / 2 - (x * x) / 8;
const recip = (x) => 1 / (1 + x);
const cubic = (x) => 1 - x + x * x - x * x * x;

const BAR_ROW = 52; // the height of one thin bar and its label above the number line
const BAR_GAP = 68; // from the number line up to the lowest thin bar

/**
 * A number line for a range of validity: the shaded range, and open dots (the ends are not included). `bars` are thin labelled
 * bars above the line, the lowest first: { from, to, text, dashed }. Two bars differ by their dashes, not by colour alone, and
 * `rangeText` names the thick bar (the part where every bar overlaps).
 */
function validity(id, { min, max, range, marks, title, desc, bars = [], rangeText = '' }) {
  // Drawn 600 wide, like the graphs, so that every label is at least 12px tall on a phone.
  const y0 = 96 + BAR_ROW * bars.length;
  const height = 150 + BAR_ROW * bars.length;
  LINES[id] = { min, max, range, marks, bars, rangeText, width: W, left: LEFT, right: RIGHT, y0, height };
  const X = (x) => LEFT + ((x - min) / (max - min)) * (W - LEFT - RIGHT);
  const p = plane({ grid: false, axes: false, ticks: false, tickLabels: false, width: W, height, top: 10, xmin: min, xmax: max, ymin: -1, ymax: 1 });
  p.raw(`<line class="axis" x1="${f2(LEFT - 10)}" y1="${y0}" x2="${f2(W - RIGHT)}" y2="${y0}"/>`);
  p.raw(`<polygon class="arrowhead" points="${f2(W - RIGHT + 10)},${y0} ${f2(W - RIGHT - 4)},${y0 - 7} ${f2(W - RIGHT - 4)},${y0 + 7}"/>`);
  p.raw(`<line class="curve" x1="${f2(X(range[0]))}" y1="${y0}" x2="${f2(X(range[1]))}" y2="${y0}" style="stroke-width:10"/>`);
  bars.forEach((bar, k) => {
    const y = y0 - BAR_GAP - BAR_ROW * k;
    p.raw(`<line class="${bar.dashed ? 'curve-b' : 'line'}" data-bar="${k}" x1="${f2(X(bar.from))}" y1="${y}" x2="${f2(X(bar.to))}" y2="${y}"/>`);
    for (const end of [bar.from, bar.to]) p.raw(`<line class="tick" x1="${f2(X(end))}" y1="${y - 8}" x2="${f2(X(end))}" y2="${y + 8}"/>`);
    p.raw(`<text class="svg-t" x="${f2(X((bar.from + bar.to) / 2))}" y="${y - 14}" text-anchor="middle">${label(bar.text)}</text>`);
  });
  if (rangeText) p.raw(`<text class="svg-t" x="${f2(X((range[0] + range[1]) / 2))}" y="${y0 - 24}" text-anchor="middle">${label(rangeText)}</text>`);
  p.raw(`<line class="tick" x1="${f2(X(0))}" y1="${y0 - 8}" x2="${f2(X(0))}" y2="${y0 + 8}"/>`);
  p.note(X(0), y0 + 42, '0', { anchor: 'middle' });
  p.note(W - RIGHT + 18, y0 + 8, 'x'); // ink, like the axis it names
  for (const m of marks) {
    p.raw(`<circle class="pt-open" cx="${f2(X(m.at))}" cy="${y0}" r="9"/>`);
    p.raw(`<text class="svg-t" data-for="${m.text}" x="${f2(X(m.at))}" y="${y0 - 24}" text-anchor="middle">${label(m.text)}</text>`);
  }
  return p.svg({ id, title, desc }).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');
}

export const FIGURES = {
  // ---- 1. lesson 1: each extra term follows the curve more closely near x = 0 ----
  'binomial-general-sqrt': () => {
    const id = 'binomial-general-sqrt';
    const p = sketch(id, { xmin: -1.5, xmax: 1.5, ymin: -0.6, ymax: 2, rows: 3, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = (1 + x)^(1/2)');
    keyRow(p, id, 1, 'curve-b', 'y = 1 + x/2');
    keyRow(p, id, 2, 'curve-c', 'y = 1 + x/2 - x^2/8');
    draw(p, id, [
      { name: 'f', fn: root, from: -1, to: 1 },
      { name: 'g', cls: 'curve-b', fn: root1, from: -1, to: 1 },
      { name: 'h', cls: 'curve-c', fn: root2, from: -1, to: 1 },
    ]);
    mark(p, id, { name: 'a', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'l', x: -1, y: 0, text: 'x = -1' });
    mark(p, id, { name: 'r', x: 1, y: 0, text: 'x = 1' });
    return finish(p, {
      id,
      title: 'The graph of y = (1 + x) to the power 1/2 for x from -1 to 1, with its one-term and two-term approximations',
      desc: `Three curves for x from -1 to 1. The solid curve is y = (1 + x) to the power 1/2, the square root of 1 + x. It starts at the point marked x = -1 on the x-axis, which is the point (-1, 0), and rises, passing through the marked point (0, 1), and ends at x = 1 above the x-axis, at height about 1.41. The dashed line is y = 1 + x/2. It touches the solid curve at (0, 1) and lies above it on both sides. The dotted curve is y = 1 + x/2 - x^2/8. It stays closer to the solid curve than the dashed line does. The point marked x = 1 on the x-axis, which is (1, 0), marks the other end of the range.`,
    });
  },

  // ---- 2. lesson 2: the expansion of 1/(1 + x) follows the curve inside -1 < x < 1, and leaves it outside ----
  'binomial-general-recip': () => {
    const id = 'binomial-general-recip';
    const p = sketch(id, { xmin: -1.3, xmax: 2.2, ymin: -2.5, ymax: 4, rows: 2, height: 600 });
    keyRow(p, id, 0, 'curve', 'y = 1/(1 + x)');
    keyRow(p, id, 1, 'curve-b', 'y = 1 - x + x^2 - x^3');
    draw(p, id, [
      { name: 'f', fn: recip, from: -0.8, to: 2.2 },
      { name: 'g', cls: 'curve-b', fn: cubic, from: -0.8, to: 2.2 },
    ]);
    mark(p, id, { name: 'a', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'l', x: -1, y: 0, text: 'x = -1' });
    mark(p, id, { name: 'r', x: 1, y: 0, text: 'x = 1' });
    return finish(p, {
      id,
      title: 'The graph of y = 1/(1 + x) with the curve y = 1 - x + x^2 - x^3, which follows it for x between -1 and 1 and leaves it outside',
      desc: `Two curves for x from -0.8 to 2.2. The solid curve is y = 1/(1 + x). It falls from a large value at the left, through the marked point (0, 1), towards 0 on the right. The dashed curve is y = 1 - x + x^2 - x^3. The two curves are almost the same close to the marked point (0, 1). They move apart as x gets nearer to 1 or to -1. To the right of x = 1 the solid curve is still positive, but the dashed curve falls steeply below the x-axis. The points marked x = -1 and x = 1 on the x-axis, which are (-1, 0) and (1, 0), show the two ends of the range -1 < x < 1.`,
    });
  },

  // ---- 3. lesson 3: (1 + 2x)^(-1) is valid when |2x| < 1, which is |x| < 1/2 ----
  'binomial-general-line-bx': () => validity('binomial-general-line-bx', {
    min: -2, max: 2, range: [-0.5, 0.5],
    marks: [{ at: -0.5, open: true, text: '-1/2' }, { at: 0.5, open: true, text: '1/2' }],
    title: 'The values of x for which the expansion of (1 + 2x) to the power -1 is valid, shown on a number line',
    desc: 'A number line from -2 to 2 with a shaded stretch from -1/2 to 1/2. Open circles at -1/2 and 1/2 show that those two values are not included. The expansion is valid for every x in the shaded stretch, which is the values with absolute value less than 1/2.',
  }),

  // ---- 4. lesson 4: 1/(3 - 2x) is valid when |2x/3| < 1, which is |x| < 3/2 ----
  'binomial-general-line-abx': () => validity('binomial-general-line-abx', {
    min: -3, max: 3, range: [-1.5, 1.5],
    marks: [{ at: -1.5, open: true, text: '-3/2' }, { at: 1.5, open: true, text: '3/2' }],
    title: 'The values of x for which the expansion of 1/(3 - 2x) is valid, shown on a number line',
    desc: 'A number line from -3 to 3 with a shaded stretch from -3/2 to 3/2. Open circles at -3/2 and 3/2 show that those two values are not included. The expansion is valid for every x in the shaded stretch, which is the values with absolute value less than 3/2.',
  }),

  // ---- 5. lesson 7: two pieces, 1/(1 + x) valid for |x| < 1 and 3/(1 - 2x) valid for |x| < 1/2; both together: |x| < 1/2 ----
  'binomial-general-line-both': () => validity('binomial-general-line-both', {
    min: -2, max: 2, range: [-0.5, 0.5],
    marks: [{ at: -1, open: true, text: '-1' }, { at: -0.5, open: true, text: '-1/2' }, { at: 0.5, open: true, text: '1/2' }, { at: 1, open: true, text: '1' }],
    bars: [
      { from: -0.5, to: 0.5, text: '3/(1 - 2x): |x| < 1/2', dashed: true },
      { from: -1, to: 1, text: '1/(1 + x): |x| < 1', dashed: false },
    ],
    rangeText: 'both',
    title: 'The values of x for which both pieces of a partial fraction expansion are valid, shown on a number line',
    desc: 'A number line from -2 to 2 with open circles at -1, -1/2, 1/2 and 1. Two thin bars sit above it. The upper bar, solid and labelled 1/(1 + x): |x| < 1, runs from -1 to 1, the values for which the first piece is valid. The lower bar, dashed and labelled 3/(1 - 2x): |x| < 1/2, runs from -1/2 to 1/2, the values for which the second piece is valid. The thick shaded stretch on the line itself, from -1/2 to 1/2 and labelled both, is where both are valid, so it is where the whole expansion is valid.',
  }),
};
