// Figures for the Arithmetic sequences and series topic page (src/pages/courses/a-level/series-arithmetic.html).
//
// Two kinds of picture, both drawn FROM the numbers they show, so a picture cannot disagree with the page:
//   1. dot pictures: the dots (n, u_n) of an arithmetic sequence, or the dots (n, S_n) of its sums, never joined (a sequence has
//      no term between two positions). A few dots carry their coordinates; a dashed line marks a value the page talks about.
//   2. column pictures: the "reverse and add" proof. Each column is the k-th term (plain bar) with the k-th term from the END
//      (hatched bar) stacked on top, so every column has the same height, a + l.
// There is no grid and no scale number: what matters is marked on the picture itself, and the rule is written in a key above
// the dots (a question figure has no key, because the rule is what the question asks about).
//
// test/alevel-series-arithmetic.spec.ts reads GEOM, TERMS, ITEMS and COLUMNS, and the SVG itself, to check every dot and
// column against the numbers the page states, every label against its own dot or bar, and every guide line.
import { clearPlane as plane, label } from '../figure-lib.mjs';

/** The size and range of each dot picture, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The points drawn in each dot picture: [[n, y], ...]. */
export const TERMS = {};
/** What is marked on each dot picture: { name, kind: 'point', x, y } (a dot with coordinates) or { name, kind: 'hline', y } (a dashed line). */
export const ITEMS = {};
/** The columns of each column picture: { width, height, left, right, base, unit, terms }. */
export const COLUMNS = {};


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

/** The dots of a picture. The first `labelled` ones carry their coordinates (`only` picks others), the rest are plain. `below` picks dots whose label goes underneath; when it is used, the other labels go above. */
function dots(id, values, { label: which = [], below = [] } = {}) {
  values.forEach((u, i) => {
    const n = i + 1;
    TERMS[id].push([n, u]);
    const named = which.includes(n);
    PENDING[id].dots.push({ name: `t${n}`, x: n, y: u, text: named ? `(${n}, ${u})` : null, side: below.length ? (below.includes(n) ? 'below' : 'above') : null });
    if (named) ITEMS[id].push({ name: `t${n}`, kind: 'point', x: n, y: u });
  });
}

/** A dashed horizontal guide line, with its equation written beside it, near `at` (graph units). */
function guide(p, id, { name, y, text, at }) {
  ITEMS[id].push({ name, kind: 'hline', y });
  p.hline(y);
  PENDING[id].lines.push({ name, y, text, at });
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
    if (q.side === 'below') for (const [anchor, dx] of [['start', 10], ['end', -10]]) cands.push({ anchor, x: px(q.x) + dx, y: py(q.y) + 43, cost: 0 });
    cands.sort((a, b) => a.cost - b.cost);
    let best = null;
    for (const c of cands) {
      const b = boxOf(q.text, c.x, c.y, c.anchor);
      if (!sameSide(b, q) || gapToDot(b, q) > 30 || (q.side === 'below' && b.y0 < py(q.y)) || (q.side === 'above' && b.y1 > py(q.y))) continue;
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


// ---- the sequences and sums each picture is drawn from (the test holds its own copy of these rules) ----
const range = (count, fn) => Array.from({ length: count }, (_, i) => fn(i + 1));
/** The first `count` terms of the arithmetic sequence with first term a and common difference d. */
const ap = (a, d, count) => range(count, (n) => a + (n - 1) * d);
/** The running totals S_1, S_2, ... of a list of terms. */
const totals = (terms) => terms.reduce((out, u) => [...out, (out.length ? out[out.length - 1] : 0) + u], []);

/**
 * A "reverse and add" picture: column k is the k-th term (a plain bar) with the k-th term from the end (a hatched bar) stacked on
 * top, so every column is the same height. The value of every bar is written in it, and the column total above it.
 */
function columns(id, terms, { height = 560, firstRow, secondRow, title, desc }) {
  const n = terms.length;
  const left = 64;
  const right = 48;
  const base = height - 56;
  const colW = (W - left - right) / n;
  const barW = colW * 0.8;
  const total = terms[0] + terms[n - 1];
  const unit = Math.round(((base - 170) / total) * 100) / 100;
  COLUMNS[id] = { width: W, height, left, right, base, unit, terms };
  const p = plane({ grid: false, axes: false, ticks: false, tickLabels: false, width: W, height, top: 64, left, right, bottom: 56 });
  p.raw(`<line class="axis" x1="${left}" y1="${base}" x2="${W - right}" y2="${base}"/>`);
  // the key: a sample of each kind of bar and what it stands for
  p.raw(`<rect class="shade" style="stroke:var(--ink-soft);stroke-width:2" x="${left + 8}" y="22" width="40" height="26"/>`);
  p.note(left + 60, 44, firstRow, { cls: 'alt' });
  p.raw(`<rect class="shade-hatch" fill="url(#hatch)" style="stroke:var(--ink-soft);stroke-width:2" x="${left + 8}" y="74" width="40" height="26"/>`);
  p.note(left + 60, 96, secondRow, { cls: 'alt' });
  terms.forEach((lowerValue, i) => {
    const k = i + 1;
    const upperValue = terms[n - 1 - i];
    const x = f2(left + i * colW + (colW - barW) / 2);
    const cx = f2(left + i * colW + colW / 2);
    const lowerTop = base - lowerValue * unit;
    const upperTop = base - (lowerValue + upperValue) * unit;
    p.raw(`<rect class="shade" style="stroke:var(--ink-soft);stroke-width:2" data-bar="lower" data-k="${k}" data-value="${lowerValue}" x="${x}" y="${f2(lowerTop)}" width="${f2(barW)}" height="${f2(lowerValue * unit)}"/>`);
    p.raw(`<rect class="shade-hatch" fill="url(#hatch)" style="stroke:var(--ink-soft);stroke-width:2" data-bar="upper" data-k="${k}" data-value="${upperValue}" x="${x}" y="${f2(upperTop)}" width="${f2(barW)}" height="${f2(upperValue * unit)}"/>`);
    p.raw(`<text class="svg-t" data-for="lower-${k}" x="${cx}" y="${f2(lowerTop + (lowerValue * unit) / 2 + 8)}" text-anchor="middle">${lowerValue}</text>`);
    p.raw(`<text class="svg-t" data-for="upper-${k}" x="${cx}" y="${f2(upperTop + (upperValue * unit) / 2 + 8)}" text-anchor="middle">${upperValue}</text>`);
    p.raw(`<text class="svg-t alt" data-for="total-${k}" x="${cx}" y="${f2(upperTop - 14)}" text-anchor="middle">${lowerValue + upperValue}</text>`);
  });
  return p.svg({ id, title, desc });
}

/** The strip of terms with the steps between them: the dots are numbered terms, the arcs are the steps of the common difference. */
function steps(id, values, { title, desc }) {
  const width = 520;
  const spacing = 104;
  const xOf = (i) => 52 + i * spacing;
  const dotY = 170;
  const p = plane({ grid: false, ticks: false, tickLabels: false, axes: false, width, height: 310 });
  const gap = values[1] - values[0];
  p.note(width / 2, 40, `${values.length - 1} steps`, { cls: 'alt', anchor: 'middle' });
  values.slice(1).forEach((_, i) => {
    p.raw(`<path class="line" fill="none" data-step="${i + 1}" d="M${xOf(i)} ${dotY - 14} Q${xOf(i) + spacing / 2} ${dotY - 90} ${xOf(i + 1)} ${dotY - 14}"/>`);
    p.note(xOf(i) + spacing / 2, dotY - 70, `+${gap}`, { anchor: 'middle' });
  });
  values.forEach((value, i) => {
    p.raw(`<circle class="pt" data-term="${value}" cx="${xOf(i)}" cy="${dotY}" r="8"/>`);
    p.note(xOf(i), dotY + 50, String(value), { anchor: 'middle' });
  });
  p.note(width / 2, dotY + 118, `${values.length} terms`, { cls: 'alt', anchor: 'middle' });
  return p.svg({ id, title, desc });
}

export const FIGURES = {
  // ---- 2. one more term than there are steps ----
  'series-arithmetic-steps': () => steps('series-arithmetic-steps', ap(7, 4, 5), {
    title: 'Five terms with four steps between them',
    desc: 'Five dots in a row, labelled 7, 11, 15, 19 and 23. Four arcs join each dot to the next, each labelled plus 4. There are 4 steps and 5 terms.',
  }),

  // ---- 1. an arithmetic sequence: equal steps, so the dots lie along a straight line ----
  'series-arithmetic-dots': () => {
    const id = 'series-arithmetic-dots';
    const p = sketch(id, { xmin: 0, xmax: 7, ymin: -3, ymax: 27 });
    keyRow(p, id, 0, 'u_n = 3 + 4(n - 1)');
    dots(id, ap(3, 4, 6), { label: [1, 2, 3, 6] });
    return finish(p, {
      id,
      title: 'The first six terms of the arithmetic sequence 3, 7, 11, 15, 19, 23 drawn as separate dots that rise in equal steps',
      desc: 'Six separate dots, not joined by a line, that rise from left to right in equal steps. The dots are at n = 1 to 6 and have heights 3, 7, 11, 15, 19 and 23. Each dot is 4 higher than the one before, so the dots lie along a straight line. The marked dots are (1, 3), (2, 7), (3, 11) and (6, 23).',
    });
  },

  // ---- 1. a negative common difference: equal steps downwards ----
  'series-arithmetic-falling': () => {
    const id = 'series-arithmetic-falling';
    const p = sketch(id, { xmin: 0, xmax: 7, ymin: -3, ymax: 24 });
    keyRow(p, id, 0, 'u_n = 20 - 3(n - 1)');
    dots(id, ap(20, -3, 6), { label: [1, 2, 3, 6] });
    return finish(p, {
      id,
      title: 'The first six terms of the arithmetic sequence 20, 17, 14, 11, 8, 5 drawn as separate dots that fall in equal steps',
      desc: 'Six separate dots, not joined by a line, that fall from left to right in equal steps. The dots are at n = 1 to 6 and have heights 20, 17, 14, 11, 8 and 5. Each dot is 3 lower than the one before, so the dots lie along a straight line that slopes down. The marked dots are (1, 20), (2, 17), (3, 14) and (6, 5).',
    });
  },

  // ---- 2. is a number a term? The dots step over the dashed line without landing on it ----
  'series-arithmetic-miss': () => {
    const id = 'series-arithmetic-miss';
    const p = sketch(id, { xmin: 0, xmax: 10, ymin: -2, ymax: 38, height: 620 });
    keyRow(p, id, 0, 'u_n = 3 + 4(n - 1)');
    dots(id, ap(3, 4, 9), { label: [7, 8] });
    guide(p, id, { name: 'limit', y: 30, text: 'y = 30', at: [9.3, 30] });
    return finish(p, {
      id,
      title: 'Nine terms of the arithmetic sequence that starts 3, 7, 11, with a dashed line at y = 30 that no dot lands on',
      desc: 'Nine separate dots at n = 1 to 9 that rise in equal steps of 4, from height 3 to height 35. A dashed horizontal line, labelled y = 30, runs across the picture. The dots at n = 7 and n = 8 are on either side of the line, with heights 27 and 31, and no dot is on the line. The marked dots are (7, 27) and (8, 31).',
    });
  },

  // ---- 3. the sum of an arithmetic series: reverse and add ----
  'series-arithmetic-reverse': () => columns('series-arithmetic-reverse', ap(3, 4, 5), {
    firstRow: 'the terms, in order',
    secondRow: 'the same terms, in reverse',
    title: 'Five columns for the series 3 + 7 + 11 + 15 + 19: the terms in order, with the same terms in reverse stacked on top, so every column is 22 tall',
    desc: 'Five columns side by side, each made of two bars stacked on top of each other. The lower bars are the terms 3, 7, 11, 15 and 19, from left to right, and they get taller from left to right. The hatched bars on top are the same five terms in reverse order, 19, 15, 11, 7 and 3, so they get shorter from left to right. Every column is 22 tall, because 3 + 19 = 22, so the five columns make a rectangle.',
  }),

  // ---- 4. the sum of the first n whole numbers: the same picture with a = 1 and d = 1 ----
  'series-arithmetic-staircase': () => columns('series-arithmetic-staircase', ap(1, 1, 5), {
    height: 520,
    firstRow: 'the numbers 1 to 5, in order',
    secondRow: 'the same numbers, in reverse',
    title: 'Five columns for 1 + 2 + 3 + 4 + 5: the numbers in order, with the same numbers in reverse stacked on top, so every column is 6 tall',
    desc: 'Five columns side by side, each made of two bars stacked on top of each other. The lower bars have heights 1, 2, 3, 4 and 5, from left to right, and they form a staircase that rises. The hatched bars on top have heights 5, 4, 3, 2 and 1, and they form a staircase that falls. Every column is 6 tall, because 1 + 5 = 6, so the five columns make a rectangle 5 wide and 6 tall.',
  }),

  // ---- 5. the sums S_n of an arithmetic series: dots that curve upwards, and a target line ----
  'series-arithmetic-sums': () => {
    const id = 'series-arithmetic-sums';
    const p = sketch(id, { xmin: 0, xmax: 8, ymin: -8, ymax: 118, height: 680, ylabel: 'S_n' });
    keyRow(p, id, 0, 'a = 3, d = 4, S_n = 2n^2 + n');
    dots(id, totals(ap(3, 4, 7)), { label: [5, 6] });
    guide(p, id, { name: 'limit', y: 60, text: 'y = 60', at: [7.4, 60] });
    return finish(p, {
      id,
      title: 'The sums S_1 to S_7 of the arithmetic series 3 + 7 + 11 + ... drawn as separate dots, with a dashed line at y = 60',
      desc: 'Seven separate dots at n = 1 to 7 that rise from left to right, and rise faster each time. The heights are 3, 10, 21, 36, 55, 78 and 105. A dashed horizontal line, labelled y = 60, runs across the picture. The dots at n = 1 to 5 are below the line, and the dots at n = 6 and n = 7 are above it. The marked dots are (5, 55) and (6, 78).',
    });
  },

  // ---- flip it: the running total rises, turns and passes back through the same value ----
  'series-arithmetic-turn': () => {
    const id = 'series-arithmetic-turn';
    const p = sketch(id, { xmin: 0, xmax: 14, ymin: -5, ymax: 76, height: 760, ylabel: 'S_n' });
    keyRow(p, id, 0, '15 + 13 + 11 + ..., S_n = n(16 - n)');
    dots(id, totals(ap(15, -2, 12)), { label: [5, 11], below: [11] });
    guide(p, id, { name: 'limit', y: 55, text: 'S_n = 55', at: [1.5, 55] });
    return finish(p, {
      id,
      title: 'The sums S_1 to S_12 of the series 15 + 13 + 11 + ..., which rise, turn and fall back through the dashed line at S_n = 55',
      desc: 'Twelve separate dots at n = 1 to 12. They rise from left to right, more and more slowly, up to the dot at n = 8, and then fall. A dashed horizontal line, labelled S_n = 55, runs across the picture. The dots at n = 5 and n = 11 are on the line, the dots between them are above it, and the others are below it. The marked dots are (5, 55) and (11, 55).',
    });
  },

  // ---- 6. a model: the amount falls in equal steps and goes below zero, where the model stops making sense ----
  'series-arithmetic-leak': () => {
    const id = 'series-arithmetic-leak';
    const p = sketch(id, { xmin: 0, xmax: 10, ymin: -9, ymax: 29, height: 700 });
    keyRow(p, id, 0, 'u_n = 25 - 4(n - 1)');
    dots(id, ap(25, -4, 9), { label: [1, 8] });
    return finish(p, {
      id,
      title: 'Nine terms of a model for the litres of water that leak out each day, which fall in equal steps and go below the n-axis',
      desc: 'Nine separate dots at n = 1 to 9 that fall from left to right in equal steps of 4, from height 25 to height -7. The dots at n = 1 to 7 are above the n-axis, and the dot at n = 7 has height 1. The dots at n = 8 and n = 9 are below the n-axis, with heights -3 and -7. The marked dots are (1, 25) and (8, -3).',
    });
  },

  // ---- question figure: the picture shows the facts, never the answer ----
  'series-arithmetic-q-read': () => {
    const id = 'series-arithmetic-q-read';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -2, ymax: 25, rows: 0, height: 440 });
    dots(id, ap(5, 4, 5), { label: [1, 2, 5] });
    return finish(p, {
      id,
      title: 'The first five terms of a sequence drawn as separate dots',
      desc: 'Five separate dots at n = 1 to 5. The marked dots are (1, 5), (2, 9) and (5, 21).',
    });
  },
};
