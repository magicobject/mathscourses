// Figures for the Sequences and recurrence relations topic page (src/pages/courses/a-level/sequences.html).
//
// Every picture is a plot of a sequence: the dots (n, u_n) for n = 1, 2, 3 ..., never joined, because a sequence has no
// term between two positions. Each dot is drawn FROM the term list of its picture (made by running the rule of the
// sequence), so a picture cannot disagree with its rule. A few dots carry their coordinates; the rest are plain dots.
// A dashed horizontal line marks the value a convergent sequence settles on, with its equation beside it.
// There is no grid and no scale number: what matters is marked on the picture itself, and the rule is written in a key
// above the graph (a question figure has no key, because the rule is what the question asks about).
//
// test/alevel-sequences.spec.ts reads GEOM, TERMS and ITEMS, and the SVG itself, to check every dot against the rule the
// page states, every label against its own dot, and every guide line against the limit the page names.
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
function sketch(id, { xmin, xmax, ymin, ymax, rows = 1, height = 460 }) {
  const top = rows === 0 ? 64 : 64 + ROW * (rows - 1) + 46;
  GEOM[id] = { width: W, height, left: LEFT, right: RIGHT, top, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  TERMS[id] = [];
  ITEMS[id] = [];
  PENDING[id] = { dots: [], lines: [], taken: [] };
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height, top, left: LEFT, right: RIGHT, bottom: BOTTOM, xmin, xmax, ymin, ymax, xlabel: 'n', ylabel: 'u_n' });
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
    // a label beside the vertical axis can start a little left of its dot, when the picture asks for that
    if (PENDING[id].startsLeftOfDot) for (const dx of [-24, -12, 0]) for (const dy of dys) cands.push({ anchor: 'start', x: px(q.x) + dx, y: py(q.y) + dy, cost: Math.abs(dx) + Math.abs(dy - 10) * 0.8 });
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
const linear = (n) => 3 * n - 2;
const quadratic = (n) => n * n - 4 * n;
const doubling = (u) => 2 * u + 1;
const cycle = (u) => 1 / (1 - u);
const halfPlus3 = (u) => 0.5 * u + 3;
const minusTwice = (u) => -2 * u;
const minusHalfPlus9 = (u) => -0.5 * u + 9;
const medicine = (u) => 0.8 * u + 50;
const range = (count, fn) => Array.from({ length: count }, (_, i) => fn(i + 1));

export const FIGURES = {
  // ---- 1. a position-to-term rule: the graph of a sequence is separate dots ----
  'sequences-linear': () => {
    const id = 'sequences-linear';
    const p = sketch(id, { xmin: 0, xmax: 7, ymin: -3, ymax: 19 });
    keyRow(p, id, 0, 'u_n = 3n - 2');
    dots(id, range(6, linear), { label: [1, 2, 3, 6] });
    return finish(p, {
      id,
      title: 'The first six terms of u_n = 3n - 2 drawn as separate dots that rise in equal steps',
      desc: 'Six separate dots, not joined by a line, that rise from left to right in equal steps. The dots are at n = 1 to 6 and have heights 1, 4, 7, 10, 13 and 16. The marked dots are (1, 1), (2, 4), (3, 7) and (6, 16). There is nothing between two dots, because a sequence has no term at a position such as 2.5.',
    });
  },

  // ---- 2. a term-to-term rule: each dot comes from the one before ----
  'sequences-doubling': () => {
    const id = 'sequences-doubling';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -3, ymax: 34, height: 720 });
    keyRow(p, id, 0, 'u_(n+1) = 2u_n + 1, u_1 = 1');
    dots(id, run(1, doubling, 5), { label: [1, 2, 3, 4, 5] });
    return finish(p, {
      id,
      title: 'The first five terms of the sequence that starts at 1 and doubles then adds 1 each time',
      desc: 'Five separate dots that rise faster and faster from left to right. The marked dots are (1, 1), (2, 3), (3, 7), (4, 15) and (5, 31). Each dot is twice the height of the one before, plus 1.',
    });
  },

  // ---- 3. a sequence that is neither increasing nor decreasing ----
  'sequences-neither': () => {
    const id = 'sequences-neither';
    const p = sketch(id, { xmin: 0, xmax: 7, ymin: -7, ymax: 15, height: 600 });
    keyRow(p, id, 0, 'u_n = n^2 - 4n');
    dots(id, range(6, quadratic), { label: [1, 2, 3, 6] });
    return finish(p, {
      id,
      title: 'The first six terms of u_n = n squared minus 4n: the dots fall at first and then rise',
      desc: 'Six separate dots at n = 1 to 6 with heights -3, -4, -3, 0, 5 and 12. The second dot is lower than the first, so the dots fall at the start. After the second dot they rise. The marked dots are (1, -3), (2, -4), (3, -3) and (6, 12).',
    });
  },

  // ---- 3. a periodic sequence: the same block of three dots, again and again ----
  'sequences-periodic': () => {
    const id = 'sequences-periodic';
    const p = sketch(id, { xmin: 0, xmax: 10, ymin: -3, ymax: 4, height: 520 });
    keyRow(p, id, 0, 'u_1 = 2, u_(n+1) = 1/(1 - u_n)');
    dots(id, run(2, cycle, 9), { label: [1, 2, 3] });
    return finish(p, {
      id,
      title: 'Nine terms of a sequence that repeats the same three heights again and again',
      desc: 'Nine separate dots at n = 1 to 9. The heights are 2, -1 and 0.5, and this block of three heights repeats three times. The marked dots are (1, 2), (2, -1) and (3, 0.5), the first block. Every later dot has the same height as the dot three places before it.',
    });
  },

  // ---- 4. a convergent sequence: the dots close in on a dashed line ----
  'sequences-converge': () => {
    const id = 'sequences-converge';
    const p = sketch(id, { xmin: 0, xmax: 9, ymin: -1, ymax: 8, height: 620 });
    keyRow(p, id, 0, 'u_1 = 1, u_(n+1) = 0.5u_n + 3');
    dots(id, run(1, halfPlus3, 8), { label: [1, 2, 3] });
    guide(p, id, { name: 'limit', y: 6, text: 'y = 6', at: [7.5, 6] });
    return finish(p, {
      id,
      title: 'Eight terms of a sequence whose dots get closer and closer to the dashed line y = 6',
      desc: 'Eight separate dots at n = 1 to 8 that rise from left to right, steeply at first and then more and more slowly. A dashed horizontal line, labelled y = 6, runs across the picture. Each dot is below the line, and each is closer to it than the dot before. The marked dots are (1, 1), (2, 3.5) and (3, 4.75).',
    });
  },

  // ---- 4. a convergent sequence that jumps from one side of its limit to the other ----
  'sequences-alternate': () => {
    const id = 'sequences-alternate';
    const p = sketch(id, { xmin: 0, xmax: 8, ymin: -1, ymax: 11, height: 620 });
    keyRow(p, id, 0, 'u_1 = 0, u_(n+1) = -0.5u_n + 9');
    dots(id, run(0, minusHalfPlus9, 7), { label: [1, 2, 3] });
    guide(p, id, { name: 'limit', y: 6, text: 'y = 6', at: [6.5, 6] });
    return finish(p, {
      id,
      title: 'Seven terms of a sequence whose dots jump from one side of the dashed line y = 6 to the other, closer each time',
      desc: 'Seven separate dots at n = 1 to 7. A dashed horizontal line, labelled y = 6, runs across the picture. The dots are below the line, then above, then below, and so on, and each is closer to it than the dot before. The marked dots are (1, 0), (2, 9) and (3, 4.5).',
    });
  },

  // ---- 4. a divergent sequence: the dots jump above and below, further each time ----
  'sequences-diverge': () => {
    const id = 'sequences-diverge';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -12, ymax: 20 });
    keyRow(p, id, 0, 'u_1 = 1, u_(n+1) = -2u_n');
    dots(id, run(1, minusTwice, 5), { label: [1, 2, 3, 4, 5] });
    return finish(p, {
      id,
      title: 'Five terms of a sequence whose dots jump above and below the n-axis, further away each time',
      desc: 'Five separate dots at n = 1 to 5. They are above the n-axis, then below, then above, then below, then above, and each is further from the axis than the one before. The marked dots are (1, 1), (2, -2), (3, 4), (4, -8) and (5, 16).',
    });
  },

  // ---- 5. a model: the amount of a medicine settles at a limit ----
  'sequences-medicine': () => {
    const id = 'sequences-medicine';
    const p = sketch(id, { xmin: 0, xmax: 9, ymin: -30, ymax: 290, height: 700 });
    keyRow(p, id, 0, 'u_1 = 50, u_(n+1) = 0.8u_n + 50');
    dots(id, run(50, medicine, 8), { label: [1, 2, 3] });
    guide(p, id, { name: 'limit', y: 250, text: 'y = 250', at: [7.5, 250] });
    return finish(p, {
      id,
      title: 'Eight terms of a model for the amount of a medicine, which rises towards the dashed line y = 250',
      desc: 'Eight separate dots at n = 1 to 8 that rise from left to right, steeply at first and then more slowly. A dashed horizontal line, labelled y = 250, runs across the picture, and every dot is below it. The marked dots are (1, 50), (2, 90) and (3, 122).',
    });
  },

  // ---- 5. a model that breaks down: the terms start below 300 and fall away from it faster each year ----
  'sequences-breakdown': () => {
    const id = 'sequences-breakdown';
    const p = sketch(id, { xmin: 0, xmax: 14, ymin: -45, ymax: 340, height: 700 });
    keyRow(p, id, 0, 'u_1 = 200, u_(n+1) = 1.1u_n - 30');
    PENDING[id].startsLeftOfDot = true;
    // to 1 decimal place, as the lesson writes the terms (166.9)
    dots(id, run(200, (u) => 1.1 * u - 30, 13).map((u) => Math.round(u * 10) / 10), { label: [1, 13] });
    guide(p, id, { name: 'limit', y: 300, text: 'stays the same at 300', at: [7, 300] });
    return finish(p, {
      id,
      title: 'Thirteen terms of the fish model, which fall away from the dashed line y = 300 faster each year until a term is negative',
      desc: 'Thirteen separate dots at n = 1 to 13. A dashed horizontal line, y = 300, runs across the top of the picture and is labelled stays the same at 300. Every dot is below it. The dots fall from left to right, slowly at first and then more and more steeply, moving further from the line. The first dot, (1, 200), is marked. The last dot, (13, -13.8), is the first term below the n-axis.',
    });
  },

  // ---- question figures: the picture shows the facts, never the answer ----
  'sequences-q-periodic': () => {
    const id = 'sequences-q-periodic';
    const p = sketch(id, { xmin: 0, xmax: 7, ymin: -4, ymax: 6, rows: 0, height: 420 });
    dots(id, [4, 1, -2, 4, 1, -2], { label: [1, 2, 3, 4, 5, 6] });
    return finish(p, {
      id,
      title: 'The first six terms of a sequence drawn as separate dots',
      desc: 'Six separate dots at n = 1 to 6. The marked dots are (1, 4), (2, 1), (3, -2), (4, 4), (5, 1) and (6, -2).',
    });
  },

  'sequences-q-limit': () => {
    const id = 'sequences-q-limit';
    const p = sketch(id, { xmin: 0, xmax: 6, ymin: -1, ymax: 12, rows: 0, height: 420 });
    dots(id, [10, 7, 5.5, 4.75], { label: [1, 2, 3, 4] });
    return finish(p, {
      id,
      title: 'The first four terms of a sequence drawn as separate dots that fall from left to right',
      desc: 'Four separate dots at n = 1 to 4 that fall from left to right, steeply at first and then more slowly. The marked dots are (1, 10), (2, 7), (3, 5.5) and (4, 4.75).',
    });
  },
};
