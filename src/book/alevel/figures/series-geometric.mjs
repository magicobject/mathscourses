// Figures for the Geometric sequences and series topic page (src/pages/courses/a-level/series-geometric.html).
//
// Every picture is a plot of separate dots, never joined, because a sequence has no term between two positions. Most show the
// terms (n, u_n); two show the sums of the first n terms (n, S_n). Each dot is drawn FROM the term list of its picture (made
// by running the rule of the sequence, or by adding terms), so a picture cannot disagree with its rule. A few dots carry
// their coordinates; the rest are plain dots. A dashed horizontal line marks a value the dots settle on, or a target they
// must pass, with its equation beside it. There is no grid and no scale number: what matters is marked on the picture
// itself, and the rule is written in a key above the graph (a question figure has no key, because the rule is what the
// question asks about).
//
// test/alevel-series-geometric.spec.ts reads GEOM, TERMS and ITEMS, and the SVG itself, to check every dot against the rule
// the page states, every label against its own dot, and every guide line against the value the page names.
import { clearPlane as plane, label } from '../figure-lib.mjs';

/** The size and range of each picture, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The terms drawn in each picture: [[n, u_n], ...]. */
export const TERMS = {};
/** What is marked on each picture: { name, kind: 'point', x, y } (a dot with coordinates) or { name, kind: 'hline', y } (a dashed line). */
export const ITEMS = {};

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const LEFT = 64;
const RIGHT = 48;
const BOTTOM = 52;
const ROW = 56; // the height of one row of the key above the graph
const CHAR = 14; // the width allowed for one character of a label (the test allows 13, so there is a margin)
const f2 = (n) => (Math.round(n * 100) / 100).toString();

/** What each picture still has to place: its dots, its guide-line labels, and the boxes already taken. */
const PENDING = {};

/** A plane with no grid and no scale numbers, and a key above it of `rows` lines (none for a question figure). */
function sketch(id, { xmin, xmax, ymin, ymax, rows = 1, height = 460, ylabel = 'u_n' }) {
  const top = rows === 0 ? 64 : 64 + ROW * (rows - 1) + 46;
  GEOM[id] = { width: W, height, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  TERMS[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { dots: [], lines: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height, top, left: LEFT, right: RIGHT, bottom: BOTTOM, xmin, xmax, ymin, ymax, xlabel: 'n', ylabel });
}

/** A key row: a sample dot, then the rule of the sequence. */
function keyRow(p, id, row, text) {
  const y = 40 + ROW * row;
  p.raw(`<circle class="pt" cx="${LEFT + 28}" cy="${y - 8}" r="7"/>`);
  p.note(LEFT + 56, y, text, { cls: 'alt' });
  PENDING[id].taken.push({ x0: LEFT + 56, x1: LEFT + 56 + text.length * CHAR, y0: y - 26, y1: y + 8 });
}

/** The terms of a sequence from its first term and its term-to-term rule: n = 1 ... count. */
function run(first, rule, count) {
  const out = [first];
  for (let n = 1; n < count; n += 1) out.push(rule(out[n - 1], n));
  return out;
}

/** The dots of a picture. The first `labelled` ones carry their coordinates (`only` picks others), the rest are plain. */
function dots(id, values, { label: which = [] } = {}) {
  values.forEach((u, i) => {
    const n = i + 1;
    TERMS[id].push([n, u]);
    const named = which.includes(n);
    PENDING[id].dots.push({ name: `t${n}`, x: n, y: u, text: named ? `(${n}, ${u})` : null });
    if (named) ITEMS[id].push({ name: `t${n}`, kind: 'point', x: n, y: u });
  });
}

/** A dashed horizontal guide line, with its equation written beside it, near `at` (graph units). */
function guide(p, id, { name, y, text, at }) {
  ITEMS[id].push({ name, kind: 'hline', y });
  p.hline(y);
  PENDING[id].lines.push({ name, y, text, at });
}

/** A short tick across the n-axis at each whole number from 1 to `count`, with the number under it. */
function numberNAxis(p, id, count) {
  const axisY = p.Y(0);
  for (let n = 1; n <= count; n += 1) {
    p.raw(`<line class="tick" x1="${f2(p.X(n))}" y1="${f2(axisY - 6)}" x2="${f2(p.X(n))}" y2="${f2(axisY + 6)}"/>`);
    p.note(p.X(n), axisY + 32, String(n), { anchor: 'middle' });
    PENDING[id].taken.push({ x0: p.X(n) - CHAR / 2, x1: p.X(n) + CHAR / 2, y0: axisY + 6, y1: axisY + 40 });
  }
}

/**
 * Place every label. A label is a box (14px a character, 34px tall) that must: stay inside the picture; keep clear of every
 * dot, key line and other label; and sit nearer its own dot (or line) than any other dot. Candidates are tried from the
 * closest to the dot outwards, so each label lands as near its dot as the picture allows.
 */
function place(p, id) {
  const g = GEOM[id];
  const { dots: all, lines, taken } = PENDING[id];
  const px = (x) => p.X(x);
  const py = (y) => p.Y(y);
  taken.push({ x0: px(g.xmin), x1: px(g.xmax) + 12, y0: py(0) - 3, y1: py(0) + 3 });
  taken.push({ x0: px(0) - 3, x1: px(0) + 3, y0: py(g.ymax) - 12, y1: py(g.ymin) });
  for (const l of lines) taken.push({ owner: l.name, x0: px(g.xmin), x1: px(g.xmax), y0: py(l.y) - 3, y1: py(l.y) + 3 });
  taken.push({ x0: px(g.xmax) + 8, x1: px(g.xmax) + 40, y0: py(0) - 20, y1: py(0) + 20 }); // the horizontal axis letter
  taken.push({ x0: px(0) - 30, x1: px(0) + 30, y0: py(g.ymax) - 50, y1: py(g.ymax) - 6 }); // the vertical axis letter
  const circles = all.map((q) => ({ name: q.name, cx: px(q.x), cy: py(q.y) }));
  const items = [
    ...circles.map((c) => ({ name: c.name, at: (qx, qy) => Math.hypot(qx - c.cx, qy - c.cy), point: true })),
    ...lines.map((l) => ({ name: l.name, at: (_qx, qy) => Math.abs(qy - py(l.y)), point: false })),
  ];
  const placed = [];
  const boxOf = (text, x, y, anchor) => {
    const width = text.length * CHAR;
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    return { x0, x1: x0 + width, y0: y - 26, y1: y + 8, cx: x0 + width / 2, cy: y - 8 };
  };
  const clear = (b, own, isPoint) => {
    if (b.x0 < 4 || b.x1 > W - 4 || b.y0 < 4 || b.y1 > g.height - 4) return false;
    for (const t of [...taken, ...placed]) {
      const margin = t.owner === own.name ? 0 : 6; // a label may sit close beside its own guide line
      if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < margin && Math.max(t.y0 - b.y1, b.y0 - t.y1) < margin) return false;
    }
    for (const c of circles) if (c.cx > b.x0 - 14 && c.cx < b.x1 + 14 && c.cy > b.y0 - 14 && c.cy < b.y1 + 14) return false; // a label never covers a dot
    const mine = own.at(b.cx, b.cy);
    for (const other of items) if (other !== own && (!isPoint || other.point) && other.at(b.cx, b.cy) < mine + 2) return false;
    return true;
  };
  // a label stays on its own dot's side of the n-axis and of every guide line, and within 30px of the dot's edge
  const barriers = [py(0), ...lines.map((l) => py(l.y))];
  const sameSide = (b, q) => barriers.every((y) => Math.sign(b.cy - y) === Math.sign(py(q.y) - y) || Math.abs(py(q.y) - y) < 1);
  const gapToDot = (b, q) => Math.hypot(Math.max(b.x0 - px(q.x), 0, px(q.x) - b.x1), Math.max(b.y0 - py(q.y), 0, py(q.y) - b.y1)) - 7;
  const out = [];
  for (const q of all.filter((d) => d.text)) {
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
    for (const [anchor, dy] of [['start', -14], ['end', -14], ['start', 36], ['end', 36]]) for (let x = LEFT; x < W - 40; x += 14) cands.push({ anchor, x, y: py(l.y) + dy, cost: Math.abs(x - px(l.at[0])) + (dy > 0 ? 6 : 0) });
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

/** Labels get a halo in the page colour, so a label that crosses a guide line stays readable. */
const HALO = '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t';
const finish = (p, meta) => {
  place(p, meta.id);
  return p.svg(meta).replaceAll('<text class="svg-t', HALO);
};

// ---- the sequences each picture is drawn from (the test holds its own copy of these rules) ----
/** The terms a, ar, ar^2, ... : n = 1 ... count. */
const geometric = (a, r, count) => Array.from({ length: count }, (_, i) => a * r ** i);
/** The sums of the first n terms, for n = 1 ... count. */
const sums = (terms) => terms.map((_, i) => terms.slice(0, i + 1).reduce((x, y) => x + y, 0));

// ---- drawn pictures that are not dot plots: a cut bar and the falls and rises of a ball. Both are in pixels. ----
/** A picture drawn in pixels only (no axes). */
const canvas = (height) => plane({ grid: false, axes: false, ticks: false, tickLabels: false, width: W, height, top: 40 });
const rule = (p, x1, y1, x2, y2, cls = 'line') => p.raw(`<line class="${cls}" x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}"/>`);
/** An upright arrow from y = from to y = to (pixels), with a solid head at `to`. */
function upright(p, x, from, to, attributes) {
  const way = Math.sign(to - from);
  p.raw(`<line class="line" ${attributes} x1="${x}" y1="${f2(from)}" x2="${x}" y2="${f2(to - way * 12)}"/>`);
  p.raw(`<polygon class="arrowhead" points="${x},${f2(to)} ${x - 8},${f2(to - way * 14)} ${x + 8},${f2(to - way * 14)}"/>`);
}

export const FIGURES = {
  // ---- 1. a growing geometric sequence: each dot is twice the one before ----
  'series-geometric-growth': () => {
    const id = 'series-geometric-growth';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -4, ymax: 56, height: 760 });
    keyRow(p, id, 0, 'u_n = 3 × 2^(n-1)');
    dots(id, geometric(3, 2, 5), { label: [1, 2, 3, 4, 5] });
    return finish(p, {
      id,
      title: 'The first five terms of the geometric sequence that starts at 3 and doubles each time, drawn as separate dots',
      desc: 'Five separate dots at n = 1 to 5 that rise faster and faster from left to right. The marked dots are (1, 3), (2, 6), (3, 12), (4, 24) and (5, 48). Each dot is twice the height of the one before it.',
    });
  },

  // ---- 1. a negative common ratio: the dots alternate above and below the axis ----
  'series-geometric-alternate': () => {
    const id = 'series-geometric-alternate';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -12, ymax: 20, height: 600 });
    keyRow(p, id, 0, 'u_n = 16 × (-0.5)^(n-1)');
    dots(id, geometric(16, -0.5, 5), { label: [1, 2, 3, 4, 5] });
    return finish(p, {
      id,
      title: 'The first five terms of a geometric sequence with a negative common ratio: the dots jump above and below the n-axis',
      desc: 'Five separate dots at n = 1 to 5. They are above the n-axis, then below, then above, then below, then above. Each is closer to the axis than the one before. The marked dots are (1, 16), (2, -8), (3, 4), (4, -2) and (5, 1).',
    });
  },

  // ---- 2. the sums of the first n terms of a series that grows ----
  'series-geometric-sums': () => {
    const id = 'series-geometric-sums';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -6, ymax: 104, height: 640, ylabel: 'S_n' });
    keyRow(p, id, 0, 'S_n for 3 + 6 + 12 + ...');
    dots(id, sums(geometric(3, 2, 5)), { label: [1, 2, 3, 4, 5] });
    return finish(p, {
      id,
      title: 'The sum of the first n terms of 3 + 6 + 12 + 24 + 48, drawn as five separate dots that rise faster and faster',
      desc: 'Five separate dots at n = 1 to 5 that show the sum of the first n terms. They rise faster and faster from left to right, and there is no height they settle on. The marked dots are (1, 3), (2, 9), (3, 21), (4, 45) and (5, 93).',
    });
  },

  // ---- 3. the sums of a series with |r| < 1 close in on a dashed line ----
  'series-geometric-settle': () => {
    const id = 'series-geometric-settle';
    const p = sketch(id, { xmin: 0, xmax: 9, ymin: -1, ymax: 18, height: 680, ylabel: 'S_n' });
    keyRow(p, id, 0, 'S_n for 8 + 4 + 2 + ...');
    dots(id, sums(geometric(8, 0.5, 8)), { label: [1, 2, 3] });
    guide(p, id, { name: 'limit', y: 16, text: 'y = 16', at: [7.5, 16] });
    return finish(p, {
      id,
      title: 'The sums of the first n terms of 8 + 4 + 2 + 1 + ..., drawn as eight dots that get closer and closer to the dashed line y = 16',
      desc: 'Eight separate dots at n = 1 to 8 that show the sum of the first n terms. They rise from left to right, steeply at first and then more and more slowly. A dashed horizontal line, labelled y = 16, runs across the picture. Every dot is below the line, and each is closer to it than the dot before. The marked dots are (1, 8), (2, 12) and (3, 14).',
    });
  },

  // ---- 3. why the sums never pass 16: each new term is half of what is left of a bar of length 16 ----
  'series-geometric-bar': () => {
    const p = canvas(250);
    const [left, unit, top, height] = [44, 32, 116, 60]; // 16 units are 512px
    const at = (length) => left + length * unit;
    let used = 0;
    for (const piece of geometric(8, 0.5, 5)) {
      p.raw(`<rect class="shade" style="stroke:var(--ink);stroke-width:2.5" data-piece="${piece}" x="${at(used)}" y="${top}" width="${piece * unit}" height="${height}"/>`);
      if (piece >= 2) p.note(at(used + piece / 2), top + 40, String(piece), { anchor: 'middle' });
      used += piece;
    }
    p.raw(`<rect data-rest="${16 - used}" x="${at(used)}" y="${top}" width="${(16 - used) * unit}" height="${height}" style="fill:none;stroke:var(--ink);stroke-width:2.5"/>`);
    // the length of the whole bar
    rule(p, at(0), 40, at(16), 40);
    for (const end of [0, 16]) rule(p, at(end), 30, at(end), 50);
    p.note(at(8), 30, '16', { anchor: 'middle' });
    // the two small pieces are labelled underneath, and what is left is named above
    const pointer = (piece, middle, labelAt) => {
      p.raw(`<line class="line" data-points-to="${piece}" x1="${at(middle)}" y1="${top + height}" x2="${at(labelAt)}" y2="${top + height + 16}"/>`);
      return at(labelAt);
    };
    p.note(pointer(1, 14.5, 14.3), top + height + 44, '1', { anchor: 'middle' });
    p.note(pointer(0.5, 15.25, 15.7), top + height + 44, '0.5', { anchor: 'middle' });
    rule(p, at(15.75), top, at(15.75), 94);
    p.note(at(16), 84, 'what is left halves each time', { anchor: 'end', cls: 'alt' });
    return p.svg({
      id: 'series-geometric-bar',
      title: 'A bar of length 16 cut into pieces of 8, 4, 2, 1 and 0.5, with a small piece left over',
      desc: 'A long bar labelled 16. Working from the left, it is cut into shaded pieces of length 8, 4, 2, 1 and 0.5. Each piece is half of what was still left of the bar. A small unshaded piece remains at the right end, labelled what is left halves each time.',
    });
  },

  // ---- 5. a dropped ball: one fall, then every later height is travelled up and down ----
  'series-geometric-bounces': () => {
    const p = canvas(520);
    const [ground, metre] = [380, 62]; // pixels
    const top = (h) => ground - h * metre;
    rule(p, 40, ground, 590, ground, 'axis');
    rule(p, 40, ground, 40, 30, 'axis');
    p.raw('<polygon class="arrowhead" points="40,20 33,34 47,34"/>');
    p.note(56, 34, 'height', { cls: 'alt' });
    upright(p, 100, top(5), ground, 'data-arrow="down" data-height="5"');
    p.note(114, top(5) + 24, '5 m', {});
    const pairs = geometric(3, 0.6, 3).map((h) => Math.round(h * 100) / 100);
    pairs.forEach((h, i) => {
      const x = 195 + i * 130;
      upright(p, x, ground, top(h), `data-arrow="up" data-height="${h}"`);
      upright(p, x + 40, top(h), ground, `data-arrow="down" data-height="${h}"`);
      p.note(x + 20, top(h) - 16, `${h} m`, { anchor: 'middle' });
      // the pair is bracketed under the ground
      rule(p, x - 8, ground + 16, x + 48, ground + 16);
      for (const end of [x - 8, x + 48]) rule(p, end, ground + 6, end, ground + 16);
    });
    p.note(575, ground - 20, '...', { anchor: 'middle' });
    p.note(100, ground + 40, 'once', { anchor: 'middle', cls: 'alt' });
    p.note(345, ground + 62, 'each of these heights', { anchor: 'middle', cls: 'alt' });
    p.note(345, ground + 106, 'is travelled twice', { anchor: 'middle', cls: 'alt' });
    return p.svg({
      id: 'series-geometric-bounces',
      title: 'The falls and rises of a ball dropped from 5 m: one fall, then each later height travelled up and down',
      desc: 'A height axis and the ground. First, one arrow points down, labelled 5 m, marked once. Then come three pairs of arrows, one up and one down, with heights 3 m, 1.8 m and 1.08 m, each shorter than the pair before. Three dots show that the pairs carry on. Each pair is bracketed, and the words underneath say each of these heights is travelled twice.',
    });
  },

  // ---- 3. a negative common ratio: the sums jump about the dashed line and still close in on it ----
  'series-geometric-jump': () => {
    const id = 'series-geometric-jump';
    const p = sketch(id, { xmin: 0, xmax: 9, ymin: 0, ymax: 14, height: 840, ylabel: 'S_n' });
    keyRow(p, id, 0, 'S_n for 12 - 6 + 3 - ...');
    dots(id, sums(geometric(12, -0.5, 8)), { label: [1, 2, 3, 4] });
    guide(p, id, { name: 'limit', y: 8, text: 'y = 8', at: [7.5, 8] });
    return finish(p, {
      id,
      title: 'The sums of the first n terms of 12 - 6 + 3 - ...: eight dots that jump above and below the dashed line y = 8 and get closer to it',
      desc: 'Eight separate dots at n = 1 to 8 that show the sum of the first n terms. They are above the dashed line, then below, then above, and so on, and each is closer to the line than the dot before. A dashed horizontal line, labelled y = 8, runs across the picture. The marked dots are (1, 12), (2, 6), (3, 9) and (4, 7.5).',
    });
  },

  // ---- 4. the first term above a target: the dots cross a dashed line once ----
  'series-geometric-target': () => {
    const id = 'series-geometric-target';
    const p = sketch(id, { xmin: 0, xmax: 8, ymin: -10, ymax: 214, height: 640 });
    keyRow(p, id, 0, 'u_n = 3 × 2^(n-1)');
    dots(id, geometric(3, 2, 7), { label: [5, 6, 7] });
    guide(p, id, { name: 'limit', y: 150, text: 'y = 150', at: [1.5, 150] });
    return finish(p, {
      id,
      title: 'The first seven terms of the sequence that starts at 3 and doubles each time, with a dashed line at y = 150',
      desc: 'Seven separate dots at n = 1 to 7 that rise faster and faster. A dashed horizontal line, labelled y = 150, runs across the picture. The first six dots are below the line, and the seventh is above it. The marked dots are (5, 48), (6, 96) and (7, 192).',
    });
  },

  // ---- 5. a model: the value of a machine that loses a quarter of its value each year ----
  'series-geometric-machine': () => {
    const id = 'series-geometric-machine';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -400, ymax: 8600, height: 700, ylabel: 'V' });
    keyRow(p, id, 0, 'V = 10000 × 0.75^n');
    dots(id, geometric(7500, 0.75, 4), { label: [1, 2, 3, 4] });
    numberNAxis(p, id, 4);
    guide(p, id, { name: 'limit', y: 5000, text: 'y = 5000', at: [4.8, 5000] });
    return finish(p, {
      id,
      title: 'The value V of a machine after n years for n = 1 to 4, drawn as four dots that fall, with a dashed line at y = 5000',
      desc: 'Four separate dots at n = 1 to 4 that fall from left to right. A dashed horizontal line, labelled y = 5000, runs across the picture. The first two dots are above the line and the last two are below it. The marked dots are (1, 7500), (2, 5625), (3, 4218.75) and (4, 3164.0625). The n-axis is numbered 1 to 4.',
    });
  },

  // ---- 5. a savings plan: three payments on one timeline, each growing until the end of year 3 ----
  'series-geometric-savings': () => {
    const p = canvas(348);
    const [left, year, end] = [44, 108, 3];
    const at = (t) => left + t * year;
    rule(p, at(0), 250, at(end), 250, 'axis');
    for (let t = 0; t <= end; t += 1) {
      rule(p, at(t), 243, at(t), 257, 'tick');
      p.note(at(t), 288, String(t), { anchor: 'middle' });
    }
    p.note(at(end / 2), 336, 'years from the first payment', { anchor: 'middle', cls: 'alt' });
    rule(p, at(end), 50, at(end), 250, 'guide');
    p.note(at(end), 30, 'end of year 3', { anchor: 'middle', cls: 'alt' });
    // one bar for each payment, from the day it is paid in to the end of year 3
    [0, 1, 2].forEach((paid, i) => {
      const [y, height, years] = [60 + i * 62, 40, end - paid];
      p.raw(`<rect class="shade" style="stroke:var(--ink);stroke-width:2.5" data-paid="${paid}" data-years="${years}" x="${at(paid)}" y="${y}" width="${years * year}" height="${height}"/>`);
      p.note(at(paid) + 12, y + 28, '£1200', {});
      p.note(at(end) + 14, y + 28, years === 1 ? '1200 × 1.05' : `1200 × 1.05^${years}`, {});
    });
    return p.svg({
      id: 'series-geometric-savings',
      title: 'A timeline of three payments of £1200, each drawn as a bar that runs to the end of year 3',
      desc: 'A time axis marked 0, 1, 2 and 3 years from the first payment, with a dashed line at the end of year 3. Three bars labelled £1200 start at 0, 1 and 2 years, and all end at the dashed line. They are 3, 2 and 1 years long. At their ends they are labelled 1200 × 1.05 cubed, 1200 × 1.05 squared and 1200 × 1.05.',
    });
  },

  // ---- question figures: the picture shows the facts, never the answer ----
  'series-geometric-q-terms': () => {
    const id = 'series-geometric-q-terms';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -2, ymax: 20, rows: 0, height: 420 });
    dots(id, geometric(16, 0.5, 4), { label: [1, 2, 3, 4] });
    return finish(p, {
      id,
      title: 'The first four terms of a geometric sequence drawn as separate dots that fall from left to right',
      desc: 'Four separate dots at n = 1 to 4 that fall from left to right. The marked dots are (1, 16), (2, 8), (3, 4) and (4, 2).',
    });
  },

  'series-geometric-q-sums': () => {
    const id = 'series-geometric-q-sums';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -2, ymax: 24, rows: 0, height: 420, ylabel: 'S_n' });
    dots(id, sums(geometric(10, 0.5, 4)), { label: [1, 2, 3, 4] });
    return finish(p, {
      id,
      title: 'The sum of the first n terms for n = 1 to 4, drawn as separate dots that rise from left to right',
      desc: 'Four separate dots at n = 1 to 4 that rise from left to right, steeply at first and then more slowly. The marked dots are (1, 10), (2, 15), (3, 17.5) and (4, 18.75).',
    });
  },
};
