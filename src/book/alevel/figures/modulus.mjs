// Figures for the Modulus page (src/pages/courses/a-level/modulus.html).
//
// Two kinds of picture:
//   - number lines (ticks, shaded stretches, marked points and distance labels), drawn from the numbers listed for each one;
//   - graphs, drawn from the function listed for each curve, with the same automatic label placement as the Functions page.
// A graph that shows a reflection in the line y = x is drawn with equal scales on both axes, so the mirror looks like a mirror.
//
// test/alevel-modulus.spec.ts reads GEOM, CURVES, ITEMS and NUMLINES to check each curve, marked point, guide line and
// number line against the page's own numbers, and checks that every label is nearest its own item.
import { clearPlane as plane, label } from '../figure-lib.mjs';

/** The size and range of each graph, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each graph in the order they are drawn: { name, cls, fn, from, to }. */
export const CURVES = {};
/** What is marked on each graph: { name, kind: 'point', x, y } or { name, kind: 'vline', x } or { name, kind: 'hline', y }. */
export const ITEMS = {};
/** Each number line: its range and what is drawn on it. */
export const NUMLINES = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 52;
const ROW = 56; // the height of one row of the key above the graph
const GE = String.fromCharCode(0x2265); // "greater than or equal to", kept out of the source so the file stays plain ASCII

/** A plane with no grid and no scale numbers, and a key above it of `rows` lines. `equal` gives both axes the same scale. */
function sketch(id, { xmin, xmax, ymin, ymax, rows = 2, height = 520, ylabel = 'y', xlabel = 'x', equal = false }) {
  const top = 64 + ROW * (rows - 1) + 46;
  const h = equal ? Math.round(top + BOTTOM + ((W - LEFT - RIGHT) * (ymax - ymin)) / (xmax - xmin)) : height;
  GEOM[id] = { width: W, height: h, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { points: [], lines: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height: h, top, xmin, xmax, ymin, ymax, xlabel, ylabel });
}

/** What each picture still has to place: its marked points, its guide-line labels, and the boxes that are already taken. */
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

/** A marked point. Its label is placed by finish(), at the nearest spot that is clear of every curve and every other label. */
function mark(p, id, { name, x, y, text }) {
  ITEMS[id].push({ name, kind: 'point', x, y });
  PENDING[id].points.push({ name, x, y, text });
}

/** A guide line: a dashed line across the picture. Its equation is written beside it, near `at` (graph units). */
function guide(p, id, { name, x, y, text, at }) {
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
  const why = {};
  const clear = (b, own, isPoint) => {
    if (b.x0 < 4 || b.x1 > W - 4 || b.y0 < 4 || b.y1 > GEOM[id].height - 4) { why.edge = (why.edge ?? 0) + 1; return false; }
    for (const [qx, qy] of dots) if (qx > b.x0 - 5 && qx < b.x1 + 5 && qy > b.y0 - 5 && qy < b.y1 + 5) { why.curve = (why.curve ?? 0) + 1; return false; }
    for (const t of [...taken, ...placed]) {
      const margin = t.owner === own.name ? 0 : 6; // a label may sit close beside its own guide line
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
  for (const c of circles) p.raw(`<circle class="pt" data-name="${c.name}" cx="${f2(c.cx)}" cy="${f2(c.cy)}" r="7"/>`);
  for (const t of out) p.raw(t);
}

/** Labels get a halo in the page colour, so a label that crosses an axis or a guide stays readable. */
const HALO = '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t';
const finish = (p, meta) => {
  place(p, meta.id);
  return p.svg(meta).replaceAll('<text class="svg-t', HALO);
};

// ---- the functions each picture is drawn from (the test holds its own copy of these) ----
const absV = (x) => Math.abs(2 * x - 4); // y = |2x - 4|
const lineV = (x) => 2 * x - 4;
const shifted = (x) => Math.abs(x - 1) + 2; // y = |x - 1| + 2
const plain = (x) => Math.abs(x - 1); // y = |x - 1|
const quadAbs = (x) => Math.abs(x * x - 1); // y = |x^2 - 1|
const quad = (x) => x * x - 1;
const foldQuad = (x) => x * x - 2 * Math.abs(x); // y = f(|x|), f(x) = x^2 - 2x
const quadF = (x) => x * x - 2 * x;
const eqV1 = (x) => Math.abs(2 * x - 1); // y = |2x - 1|
const eqV2 = (x) => Math.abs(2 * x - 2); // y = |2x - 2|
const eqL2 = (x) => x + 2;
const eqV3 = (x) => Math.abs(x - 2); // y = |x - 2|
const eqL3 = (x) => 2 * x - 5;
const eqV4 = (x) => Math.abs(x - 1);
const eqL4 = (x) => x - 3;
const ineqV = (x) => Math.abs(x - 3); // y = |x - 3|
const ineqL = (x) => x + 1;
const funcV = (x) => Math.abs(x - 1) - 2; // f(x) = |x - 1| - 2
const funcLine = (x) => x - 3; // f(x) = x - 3 for x >= 1 (the branch of f on the right of the corner)
const funcInv = (x) => x + 3;
const identity = (x) => x;
const qV = (x) => Math.abs(3 * x + 9); // y = |3x + 9|
const meetV = (x) => Math.abs(x - 2);
const meetL = (x) => (x + 1) / 2;
const bothA = (x) => Math.abs(x + 2); // y = |x + 2|
const bothB = (x) => Math.abs(2 * x - 1); // y = |2x - 1|
const cancelA = (x) => Math.abs(x - 1); // y = |x - 1|
const cancelB = (x) => Math.abs(x + 3); // y = |x + 3|

// ---- number lines ----
const NL_W = 600;
const NL_H = 170;
const NL_L = 40;
const NL_R = 40;
const NL_Y = 110;
/**
 * A number line with a tick and a number at every whole number, `ranges` shaded, `marks` as dots (open = not included) and
 * `spans` as a bracket above the line with the length written over it.
 */
function numline(id, { min, max, marks = [], ranges = [], spans = [], title, desc }) {
  const X = (v) => NL_L + ((v - min) / (max - min)) * (NL_W - NL_L - NL_R);
  NUMLINES[id] = { min, max, width: NL_W, height: NL_H, left: NL_L, right: NL_R, y0: NL_Y, marks, ranges, spans };
  let s = `<line class="axis" x1="${NL_L - 10}" y1="${NL_Y}" x2="${NL_W - NL_R + 10}" y2="${NL_Y}"/>`;
  s += `<polygon class="arrowhead" points="${NL_W - NL_R + 22},${NL_Y} ${NL_W - NL_R + 8},${NL_Y - 7} ${NL_W - NL_R + 8},${NL_Y + 7}"/>`;
  s += `<polygon class="arrowhead" points="${NL_L - 22},${NL_Y} ${NL_L - 8},${NL_Y - 7} ${NL_L - 8},${NL_Y + 7}"/>`;
  for (const r of ranges) s += `<line class="curve" data-role="range" x1="${f2(X(Math.max(r.from, min)))}" y1="${NL_Y}" x2="${f2(X(Math.min(r.to, max)))}" y2="${NL_Y}" style="stroke-width:10"/>`;
  for (let v = min; v <= max; v += 1) {
    s += `<line class="tick" x1="${f2(X(v))}" y1="${NL_Y - 8}" x2="${f2(X(v))}" y2="${NL_Y + 8}"/>`;
    s += `<text class="svg-t" data-role="tick" x="${f2(X(v))}" y="${NL_Y + 38}" text-anchor="middle">${label(String(v))}</text>`;
  }
  for (const m of marks) s += `<circle class="${m.open ? 'pt-open' : 'pt'}" data-role="mark" cx="${f2(X(m.at))}" cy="${NL_Y}" r="9"/>`;
  for (const sp of spans) {
    s += `<line class="guide" data-role="span" x1="${f2(X(sp.from))}" y1="${NL_Y - 22}" x2="${f2(X(sp.to))}" y2="${NL_Y - 22}"/>`;
    s += `<text class="svg-t alt" data-role="span-label" x="${f2((X(sp.from) + X(sp.to)) / 2)}" y="${NL_Y - 34}" text-anchor="middle">${label(sp.text)}</text>`;
  }
  const esc = (t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<svg class="graph-svg" viewBox="0 0 ${NL_W} ${NL_H}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${s.replaceAll('<text class="svg-t', HALO)}</svg>`;
}

/** y = |x + 2| and y = |2x - 1|; with `bars`, thick bars on the x-axis where the solid V is on or below the dashed V. */
function bothSides(id, bars) {
  const p = sketch(id, { xmin: -3.5, xmax: 5.5, ymin: -1.5, ymax: 8, rows: bars ? 3 : 2, height: bars ? 620 : 540 });
  keyRow(p, id, 0, 'curve', 'y = |x + 2|');
  keyRow(p, id, 1, 'curve-b', 'y = |2x - 1|');
  if (bars) {
    const g = GEOM[id];
    keyRow(p, id, 2, 'curve', 'bars: solid on or below dashed');
    p.raw(`<line class="curve" x1="${LEFT}" y1="${32 + ROW * 2}" x2="${LEFT + 56}" y2="${32 + ROW * 2}" style="stroke-width:11"/>`); // the sample is as thick as a bar
    for (const [from, to] of [[g.xmin, -1 / 3], [3, g.xmax]]) {
      p.raw(`<line class="curve" data-role="bar" x1="${f2(p.X(from))}" y1="${f2(p.Y(0))}" x2="${f2(p.X(to))}" y2="${f2(p.Y(0))}" style="stroke-width:11"/>`);
      PENDING[id].taken.push({ x0: p.X(from), x1: p.X(to), y0: p.Y(0) - 6, y1: p.Y(0) + 6 });
    }
    for (const [x, y] of [[-1 / 3, 5 / 3], [3, 5]]) p.line(x, 0, x, y, { cls: 'guide-dot' });
  }
  draw(p, id, [{ name: 'v', fn: bothA }, { name: 'w', cls: 'curve-b', fn: bothB }]);
  mark(p, id, { name: 'a', x: -1 / 3, y: 5 / 3, text: '(-1/3, 5/3)' });
  mark(p, id, { name: 'b', x: 3, y: 5, text: '(3, 5)' });
  return finish(p, {
    id,
    title: bars ? 'Where y = |x + 2| is on or below y = |2x - 1|: left of the first meeting point and right of the second' : 'The graphs of y = |x + 2| and y = |2x - 1| meet at two points',
    desc: `Two V-shaped graphs, the solid one y = |x + 2| and the dashed one y = |2x - 1|. They meet at the marked points (-1/3, 5/3) and (3, 5).${bars ? ' Thick bars on the x-axis run to the left of x = -1/3 and to the right of x = 3, where the solid V is on or below the dashed V. Between the two meeting points the solid V is above the dashed V.' : ' Each meeting point is one solution of the equation.'}`,
  });
}

export const FIGURES = {
  // ---- 8. |x + 2| = |2x - 1|: the two Vs meet twice ----
  'modulus-both-meet': () => bothSides('modulus-both-meet', false),

  // ---- 8. |x + 2| <= |2x - 1|: the stretches of x where the solid V is on or below the dashed V ----
  'modulus-both-below': () => bothSides('modulus-both-below', true),

  // ---- 8. |x - 1| < |x + 3|: the arms are parallel, so the Vs meet once ----
  'modulus-both-cancel': () => {
    const id = 'modulus-both-cancel';
    const p = sketch(id, { xmin: -6, xmax: 4, ymin: -1, ymax: 6, rows: 2, height: 500 });
    keyRow(p, id, 0, 'curve', 'y = |x - 1|');
    keyRow(p, id, 1, 'curve-b', 'y = |x + 3|');
    draw(p, id, [{ name: 'v', fn: cancelA }, { name: 'w', cls: 'curve-b', fn: cancelB }]);
    mark(p, id, { name: 'meet', x: -1, y: 2, text: '(-1, 2)' });
    return finish(p, {
      id,
      title: 'The graphs of y = |x - 1| and y = |x + 3| meet once, at (-1, 2), because their arms are parallel',
      desc: 'Two V-shaped graphs of the same shape, the solid one y = |x - 1| and the dashed one y = |x + 3|. Their left arms are parallel and so are their right arms. They meet only once, at the marked point (-1, 2). To the right of it the solid V is below the dashed V.',
    });
  },

  // ---- 1. the modulus as a distance from 0 ----
  'modulus-distance': () => numline('modulus-distance', {
    min: -5, max: 5,
    marks: [{ at: -3 }, { at: 0 }, { at: 3 }],
    spans: [{ from: -3, to: 0, text: '3' }, { from: 0, to: 3, text: '3' }],
    title: 'A number line showing that -3 and 3 are both 3 units from 0',
    desc: 'A number line from -5 to 5 with three marked points, at -3, 0 and 3. A bracket above the line from -3 to 0 is labelled 3, and a bracket from 0 to 3 is labelled 3. So -3 and 3 are each 3 units from 0, and the modulus of each is 3.',
  }),

  // ---- 1. the modulus of x - 2 as a distance from 2 ----
  'modulus-distance-a': () => numline('modulus-distance-a', {
    min: -3, max: 7,
    marks: [{ at: -1 }, { at: 2 }, { at: 5 }],
    spans: [{ from: -1, to: 2, text: '3' }, { from: 2, to: 5, text: '3' }],
    title: 'A number line showing that -1 and 5 are both 3 units from 2',
    desc: 'A number line from -3 to 7 with three marked points, at -1, 2 and 5. A bracket above the line from -1 to 2 is labelled 3, and a bracket from 2 to 5 is labelled 3. So -1 and 5 are each 3 units from 2, which means the modulus of x minus 2 is 3 at both of them.',
  }),

  // ---- 2. y = |2x - 4| is y = 2x - 4 with the part below the x-axis reflected ----
  'modulus-graph-v': () => {
    const id = 'modulus-graph-v';
    const p = sketch(id, { xmin: -1, xmax: 5, ymin: -5, ymax: 6, rows: 2, height: 560 });
    keyRow(p, id, 0, 'curve', 'y = |2x - 4|');
    keyRow(p, id, 1, 'curve-b', 'y = 2x - 4');
    draw(p, id, [{ name: 'v', fn: absV }, { name: 'line', cls: 'curve-b', fn: lineV }]);
    mark(p, id, { name: 'corner', x: 2, y: 0, text: '(2, 0)' });
    mark(p, id, { name: 'up', x: 0, y: 4, text: '(0, 4)' });
    mark(p, id, { name: 'down', x: 0, y: -4, text: '(0, -4)' });
    return finish(p, {
      id,
      title: 'The graph of y = |2x - 4| is a V with its corner on the x-axis at (2, 0), above the dashed line y = 2x - 4',
      desc: 'A V-shaped graph, solid, with its corner on the x-axis at the marked point (2, 0). It crosses the y-axis at the marked point (0, 4). A dashed straight line, y = 2x - 4, passes through the corner and crosses the y-axis at the marked point (0, -4). To the right of the corner the solid graph and the dashed line are the same. To the left, the solid graph is the dashed line reflected in the x-axis, so the point (0, -4) on the dashed line becomes (0, 4).',
    });
  },

  // ---- 2. y = |x - 1| + 2 is y = |x - 1| moved up 2 ----
  'modulus-graph-shift': () => {
    const id = 'modulus-graph-shift';
    const p = sketch(id, { xmin: -3, xmax: 5, ymin: -1, ymax: 6, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = |x - 1| + 2');
    keyRow(p, id, 1, 'curve-b', 'y = |x - 1|');
    draw(p, id, [{ name: 'moved', fn: shifted }, { name: 'plain', cls: 'curve-b', fn: plain }]);
    mark(p, id, { name: 'corner', x: 1, y: 2, text: '(1, 2)' });
    mark(p, id, { name: 'old', x: 1, y: 0, text: '(1, 0)' });
    mark(p, id, { name: 'cut', x: 0, y: 3, text: '(0, 3)' });
    return finish(p, {
      id,
      title: 'The graph of y = |x - 1| + 2 is the V y = |x - 1| moved up by 2, so its corner is at (1, 2)',
      desc: 'Two V-shaped graphs with the same shape. The dashed V, y = |x - 1|, has its corner on the x-axis at the marked point (1, 0). The solid V, y = |x - 1| + 2, is the dashed V moved up by 2, so its corner is the marked point (1, 2). The solid V crosses the y-axis at the marked point (0, 3). The solid V does not touch the x-axis.',
    });
  },

  // ---- 2. Extra: |f(x)| for a quadratic ----
  'modulus-extra-abs-f': () => {
    const id = 'modulus-extra-abs-f';
    const p = sketch(id, { xmin: -2.5, xmax: 2.5, ymin: -2, ymax: 4, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = |x^2 - 1|');
    keyRow(p, id, 1, 'curve-b', 'y = x^2 - 1');
    draw(p, id, [{ name: 'abs', fn: quadAbs }, { name: 'quad', cls: 'curve-b', fn: quad }]);
    mark(p, id, { name: 'left', x: -1, y: 0, text: '(-1, 0)' });
    mark(p, id, { name: 'right', x: 1, y: 0, text: '(1, 0)' });
    mark(p, id, { name: 'top', x: 0, y: 1, text: '(0, 1)' });
    mark(p, id, { name: 'low', x: 0, y: -1, text: '(0, -1)' });
    return finish(p, {
      id,
      title: 'The graph of y = |x^2 - 1|: the dashed U y = x^2 - 1 with the part below the x-axis reflected upwards',
      desc: 'A dashed U-shaped curve, y = x^2 - 1, with its lowest point at the marked point (0, -1) and crossing the x-axis at the marked points (-1, 0) and (1, 0). The solid curve, y = |x^2 - 1|, follows the dashed curve where it is on or above the x-axis. Between -1 and 1 the dashed curve is below the axis, and the solid curve is its reflection in the x-axis, a small hill that peaks at the marked point (0, 1). The solid curve is never below the x-axis.',
    });
  },

  // ---- 2. Extra: f(|x|) for a quadratic ----
  'modulus-extra-f-abs': () => {
    const id = 'modulus-extra-f-abs';
    const p = sketch(id, { xmin: -3, xmax: 3, ymin: -2, ymax: 5, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = x^2 - 2|x|');
    keyRow(p, id, 1, 'curve-b', 'y = x^2 - 2x');
    draw(p, id, [{ name: 'fold', fn: foldQuad }, { name: 'orig', cls: 'curve-b', fn: quadF }]);
    mark(p, id, { name: 'right', x: 2, y: 0, text: '(2, 0)' });
    mark(p, id, { name: 'left', x: -2, y: 0, text: '(-2, 0)' });
    mark(p, id, { name: 'lowr', x: 1, y: -1, text: '(1, -1)' });
    mark(p, id, { name: 'lowl', x: -1, y: -1, text: '(-1, -1)' });
    return finish(p, {
      id,
      title: 'The graph of y = x^2 - 2|x| is symmetric about the y-axis and copies the dashed curve y = x^2 - 2x for x of 0 or more',
      desc: 'A dashed U-shaped curve, y = x^2 - 2x, with its lowest point at the marked point (1, -1) and crossing the x-axis at the origin and at the marked point (2, 0). The solid curve, y = x^2 - 2|x|, is the same as the dashed curve for x of 0 or more. For x less than 0 it is the mirror image in the y-axis, so it has the marked points (-1, -1) and (-2, 0). The solid graph is W-shaped and symmetric about the y-axis.',
    });
  },

  // ---- 3. |2x - 1| = 5: where the V meets the line y = 5 ----
  'modulus-eq-intersect': () => {
    const id = 'modulus-eq-intersect';
    const p = sketch(id, { xmin: -4, xmax: 5, ymin: -1, ymax: 8, rows: 1, height: 520 });
    keyRow(p, id, 0, 'curve', 'y = |2x - 1|');
    draw(p, id, [{ name: 'v', fn: eqV1 }]);
    guide(p, id, { name: 'level', y: 5, text: 'y = 5', at: [-3.5, 5] });
    mark(p, id, { name: 'left', x: -2, y: 5, text: '(-2, 5)' });
    mark(p, id, { name: 'right', x: 3, y: 5, text: '(3, 5)' });
    return finish(p, {
      id,
      title: 'The graph of y = |2x - 1| and the dashed line y = 5 meet at (-2, 5) and (3, 5)',
      desc: 'A V-shaped graph, y = |2x - 1|, and a dashed horizontal line, labelled y = 5. The line crosses the V twice, once on the left arm at the marked point (-2, 5) and once on the right arm at the marked point (3, 5). The two meeting points are the two solutions of the equation, x = -2 and x = 3.',
    });
  },

  // ---- 4. |2x - 2| = x + 2: two solutions ----
  'modulus-eq-two': () => {
    const id = 'modulus-eq-two';
    const p = sketch(id, { xmin: -2, xmax: 6, ymin: -1, ymax: 8, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = |2x - 2|');
    keyRow(p, id, 1, 'curve-b', 'y = x + 2');
    draw(p, id, [{ name: 'v', fn: eqV2 }, { name: 'line', cls: 'curve-b', fn: eqL2 }]);
    mark(p, id, { name: 'corner', x: 1, y: 0, text: '(1, 0)' });
    mark(p, id, { name: 'a', x: 0, y: 2, text: '(0, 2)' });
    mark(p, id, { name: 'b', x: 4, y: 6, text: '(4, 6)' });
    return finish(p, {
      id,
      title: 'The graph of y = |2x - 2| and the dashed line y = x + 2 meet twice, at (0, 2) and (4, 6)',
      desc: 'A V-shaped graph, y = |2x - 2|, with its corner on the x-axis at the marked point (1, 0), and a dashed straight line, y = x + 2. The line meets the left arm of the V at the marked point (0, 2) and the right arm at the marked point (4, 6). The x-coordinates of the two meeting points, 0 and 4, are the two solutions of the equation.',
    });
  },

  // ---- 4. |x - 2| = 2x - 5: one solution, and a rejected value ----
  'modulus-eq-reject': () => {
    const id = 'modulus-eq-reject';
    const p = sketch(id, { xmin: -1, xmax: 5, ymin: -3, ymax: 5, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = |x - 2|');
    keyRow(p, id, 1, 'curve-b', 'y = 2x - 5');
    draw(p, id, [{ name: 'v', fn: eqV3 }, { name: 'line', cls: 'curve-b', fn: eqL3 }]);
    mark(p, id, { name: 'corner', x: 2, y: 0, text: '(2, 0)' });
    mark(p, id, { name: 'meet', x: 3, y: 1, text: '(3, 1)' });
    return finish(p, {
      id,
      title: 'The graph of y = |x - 2| and the dashed line y = 2x - 5 meet only once, at (3, 1)',
      desc: 'A V-shaped graph, y = |x - 2|, with its corner on the x-axis at the marked point (2, 0), and a dashed straight line, y = 2x - 5, which rises more steeply than the right arm of the V. The line meets the V once, on the right arm, at the marked point (3, 1). The line does not meet the left arm of the V, so the equation has one solution, x = 3.',
    });
  },

  // ---- 4. |x - 1| = x - 3: no solution ----
  'modulus-eq-none': () => {
    const id = 'modulus-eq-none';
    const p = sketch(id, { xmin: -2, xmax: 6, ymin: -4, ymax: 6, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = |x - 1|');
    keyRow(p, id, 1, 'curve-b', 'y = x - 3');
    draw(p, id, [{ name: 'v', fn: eqV4 }, { name: 'line', cls: 'curve-b', fn: eqL4 }]);
    mark(p, id, { name: 'corner', x: 1, y: 0, text: '(1, 0)' });
    return finish(p, {
      id,
      title: 'The graph of y = |x - 1| and the dashed line y = x - 3 never meet, because the line stays 2 below the right arm',
      desc: 'A V-shaped graph, y = |x - 1|, with its corner on the x-axis at the marked point (1, 0), and a dashed straight line, y = x - 3. The line is parallel to the right arm of the V and lies below it, and it stays below the left arm too. The two graphs have no point in common, so the equation has no solution.',
    });
  },

  // ---- 5. |2x - 3| < 5 ----
  'modulus-ineq-less': () => numline('modulus-ineq-less', {
    min: -3, max: 6,
    marks: [{ at: -1, open: true }, { at: 4, open: true }],
    ranges: [{ from: -1, to: 4 }],
    title: 'A number line with the stretch from -1 to 4 shaded and open circles at -1 and 4',
    desc: 'A number line from -3 to 6. Open circles at -1 and 4 show that those two numbers are not included. The stretch between them is shaded. This is the set of x with -1 < x < 4.',
  }),

  // ---- 5. |x + 1| >= 3 ----
  'modulus-ineq-outside': () => numline('modulus-ineq-outside', {
    min: -6, max: 4,
    marks: [{ at: -4 }, { at: 2 }],
    ranges: [{ from: -6, to: -4 }, { from: 2, to: 4 }],
    title: 'A number line with the parts to the left of -4 and to the right of 2 shaded, and closed circles at -4 and 2',
    desc: 'A number line from -6 to 4. Closed circles at -4 and 2 show that those two numbers are included. The line is shaded from -4 to the left and from 2 to the right, and not shaded between -4 and 2. This is the set of x with x at most -4 or x at least 2.',
  }),

  // ---- 5. |x - 3| < x + 1, read from the graph ----
  'modulus-ineq-graph': () => {
    const id = 'modulus-ineq-graph';
    const p = sketch(id, { xmin: -2, xmax: 6, ymin: -2, ymax: 7, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = |x - 3|');
    keyRow(p, id, 1, 'curve-b', 'y = x + 1');
    draw(p, id, [{ name: 'v', fn: ineqV }, { name: 'line', cls: 'curve-b', fn: ineqL }]);
    mark(p, id, { name: 'corner', x: 3, y: 0, text: '(3, 0)' });
    mark(p, id, { name: 'meet', x: 1, y: 2, text: '(1, 2)' });
    return finish(p, {
      id,
      title: 'The graph of y = |x - 3| and the dashed line y = x + 1 meet at (1, 2), and the line is above the V to the right of that point',
      desc: 'A V-shaped graph, y = |x - 3|, with its corner on the x-axis at the marked point (3, 0), and a dashed straight line, y = x + 1. The line meets the V once, at the marked point (1, 2). To the right of that point the dashed line is above the V. To the left of it the line is below the V.',
    });
  },

  // ---- 6. |x - 7| < 2 ----
  'modulus-bound-nl': () => numline('modulus-bound-nl', {
    min: 3, max: 11,
    marks: [{ at: 5, open: true }, { at: 7 }, { at: 9, open: true }],
    ranges: [{ from: 5, to: 9 }],
    spans: [{ from: 5, to: 7, text: '2' }, { from: 7, to: 9, text: '2' }],
    title: 'A number line showing the numbers within 2 of 7: the stretch from 5 to 9, with open circles at 5 and 9',
    desc: 'A number line from 3 to 11. A closed circle marks the centre, 7. Open circles at 5 and 9 show that those two numbers are not included. The stretch from 5 to 9 is shaded, and a bracket over each half of it is labelled 2. So every number within 2 of 7 is greater than 5 and less than 9.',
  }),

  // ---- 6. 3 < x < 11 as a distance from 7 ----
  'modulus-bound-mid': () => numline('modulus-bound-mid', {
    min: 1, max: 13,
    marks: [{ at: 3, open: true }, { at: 7 }, { at: 11, open: true }],
    ranges: [{ from: 3, to: 11 }],
    spans: [{ from: 3, to: 7, text: '4' }, { from: 7, to: 11, text: '4' }],
    title: 'A number line showing the stretch from 3 to 11 with its middle at 7 and each half 4 long',
    desc: 'A number line from 1 to 13. Open circles at 3 and 11 show that those two numbers are not included. The stretch between them is shaded. A closed circle marks the middle of the stretch, 7, and a bracket over each half is labelled 4.',
  }),

  // ---- 7. the range of f(x) = |x - 1| - 2, and why it is many-to-one ----
  'modulus-func-range': () => {
    const id = 'modulus-func-range';
    const p = sketch(id, { xmin: -4, xmax: 6, ymin: -3, ymax: 4, rows: 1, height: 520 });
    keyRow(p, id, 0, 'curve', 'y = f(x) = |x - 1| - 2');
    draw(p, id, [{ name: 'f', fn: funcV }]);
    guide(p, id, { name: 'level', y: 1, text: 'y = 1', at: [-3.5, 1] });
    mark(p, id, { name: 'low', x: 1, y: -2, text: '(1, -2)' });
    mark(p, id, { name: 'left', x: -2, y: 1, text: '(-2, 1)' });
    mark(p, id, { name: 'right', x: 4, y: 1, text: '(4, 1)' });
    return finish(p, {
      id,
      title: 'The graph of y = |x - 1| - 2 is a V with its lowest point at (1, -2), and the line y = 1 meets it twice',
      desc: 'A V-shaped graph with its lowest point, the corner, at the marked point (1, -2). A dashed horizontal line, labelled y = 1, meets the V twice, at the marked points (-2, 1) and (4, 1). The output 1 comes from two inputs, so the function is many-to-one. No point of the graph is below the height -2.',
    });
  },

  // ---- 7. restricting to x >= 1 gives an inverse ----
  'modulus-func-inverse': () => {
    const id = 'modulus-func-inverse';
    const p = sketch(id, { xmin: -4, xmax: 6, ymin: -4, ymax: 6, rows: 3, equal: true });
    keyRow(p, id, 0, 'curve', `y = f(x) = |x - 1| - 2, x ${GE} 1`);
    keyRow(p, id, 1, 'curve-b', 'y = f^(-1)(x) = x + 3');
    keyRow(p, id, 2, 'curve-c', 'y = x');
    draw(p, id, [{ name: 'f', fn: funcLine, from: 1, to: 6 }, { name: 'inv', cls: 'curve-b', fn: funcInv, from: -2, to: 6 }, { name: 'mirror', cls: 'curve-c', fn: identity }]);
    mark(p, id, { name: 'onf', x: 1, y: -2, text: '(1, -2)' });
    mark(p, id, { name: 'oninv', x: -2, y: 1, text: '(-2, 1)' });
    return finish(p, {
      id,
      title: 'The graph of y = |x - 1| - 2 for x of 1 or more and its inverse, mirror images in the line y = x',
      desc: 'Two straight half-lines on axes with the same scale, and a dotted line y = x between them. The solid half-line is y = |x - 1| - 2 for x of 1 or more, which starts at the marked point (1, -2) and rises to the right. The dashed half-line is its inverse, y = x + 3, which starts at the marked point (-2, 1) and rises to the right. The solid and dashed half-lines are mirror images in the dotted line.',
    });
  },

  // ---- question figure: find k from the corner ----
  'modulus-q-corner': () => {
    const id = 'modulus-q-corner';
    const p = sketch(id, { xmin: -6, xmax: 2, ymin: -2, ymax: 12, rows: 1, height: 520 });
    keyRow(p, id, 0, 'curve', 'y = |3x + k|');
    draw(p, id, [{ name: 'v', fn: qV }]);
    mark(p, id, { name: 'corner', x: -3, y: 0, text: '(-3, 0)' });
    return finish(p, {
      id,
      title: 'A V-shaped graph with its corner on the x-axis at the marked point (-3, 0)',
      desc: 'A V-shaped graph above the x-axis. Its corner is the marked point (-3, 0), on the x-axis. The graph crosses the y-axis above the origin. The equation of the graph is y = |3x + k|.',
    });
  },

  // ---- question figure: where a V meets a line ----
  'modulus-q-meet': () => {
    const id = 'modulus-q-meet';
    const p = sketch(id, { xmin: -2, xmax: 8, ymin: -1, ymax: 6, rows: 2, height: 540 });
    keyRow(p, id, 0, 'curve', 'y = |x - 2|');
    keyRow(p, id, 1, 'curve-b', 'y = (x + 1)/2');
    draw(p, id, [{ name: 'v', fn: meetV }, { name: 'line', cls: 'curve-b', fn: meetL }]);
    mark(p, id, { name: 'p', x: 1, y: 1, text: 'P' });
    mark(p, id, { name: 'q', x: 5, y: 3, text: 'Q' });
    return finish(p, {
      id,
      title: 'A V-shaped graph and a dashed straight line that meet at two points, P and Q',
      desc: 'A V-shaped graph above the x-axis, y = |x - 2|, and a dashed straight line, y = (x + 1)/2, which rises gently. The line meets the V at two marked points. The point P is on the left arm of the V and the point Q is on the right arm.',
    });
  },
};
