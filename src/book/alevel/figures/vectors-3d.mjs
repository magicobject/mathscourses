// Figures for the Vectors in three dimensions topic page (src/pages/courses/a-level/vectors-3d.html).
//
// Every picture of space uses ONE drawing rule, so a point or an arrow is always where its coordinates say:
//   the y-axis points to the right, the z-axis points up, and the x-axis points towards you, drawn down and to the left
//   at 45 degrees and at 0.6 of the length (an oblique drawing). The three axes are right-handed.
//   A point (x, y, z) is drawn x units along the x-direction, y along the y-direction and z up (project() below).
// Drawings of space are not to scale along the x-axis, and right angles do not look like right angles; the page says so.
//
// Every arrow is drawn FROM the vector it stands for: arrow(s, { name, from, vec }) puts the tip at from + vec. Each arrow
// is a <g class="vec" data-name data-from data-vec> and each dashed guide a <line class="guide" data-name data-from data-vec>,
// which test/alevel-vectors-3d.spec.ts reads back from the drawn lines and compares with the numbers the page states.
//
// Labels are placed by place(): each is a box that stays inside the picture, keeps clear of every line, marker and other
// label, and sits nearer its own item than any other. Candidates are tried from the closest to the item outwards.
import { clearPlane as plane, label } from '../figure-lib.mjs';

const MINUS = String.fromCharCode(0x2212);
const ROOT = String.fromCharCode(0x221a);
const ALPHA = String.fromCharCode(0x3b1);
const DEG = String.fromCharCode(0xb0);

const W = 600; // a narrow picture, so the labels are drawn large when it is scaled down to a phone
const CHAR = 14; // the width allowed for one character of a label (the test allows 13, so there is a margin)
const SHIFT = 0.6 * Math.SQRT1_2; // one unit along the x-axis moves the picture this far left and this far down (the x-axis is drawn at 0.6 of its length)
const f2 = (n) => (Math.round(n * 100) / 100).toString();

/** Where (x, y, z) goes on the page, in units: [to the right, up]. The x-axis comes towards you, down and to the left. */
export const project = ([x, y, z]) => [y - SHIFT * x, z - SHIFT * x];

/** What each picture still has to place, and the lines every label must keep clear of. */
const PENDING = {};

/**
 * A picture of space. Drawing calls (arrow, guide, edge, mark) only record what to draw; finish() then works out the size
 * and the origin from every 3D point recorded (and from `axes`, how many units to draw along each axis, with a tick at
 * every whole number), draws everything, and places the labels.
 */
function scene(id, { axes = null, tickLabels = false, maxH = 470, maxUnit = 96 }) {
  return { id, axes, tickLabels, maxH, maxUnit, defs: [] };
}

function setup(st) {
  const all = st.defs.flatMap((d) => d.pts);
  if (st.axes) all.push([st.axes.x + 0.9, 0, 0], [0, st.axes.y + 0.9, 0], [0, 0, st.axes.z + 0.9]);
  const us = all.map((q) => project(q)[0]);
  const vs = all.map((q) => project(q)[1]);
  const [umin, umax, vmin, vmax] = [Math.min(...us, 0), Math.max(...us, 0), Math.min(...vs, 0), Math.max(...vs, 0)];
  const mx = 76;
  const my = 62;
  const unit = Math.min(st.maxUnit, (W - 2 * mx) / (umax - umin || 1), (st.maxH - 2 * my) / (vmax - vmin || 1));
  const height = Math.round(unit * (vmax - vmin) + 2 * my);
  const ox = W / 2 - (unit * (umin + umax)) / 2;
  const oy = my + unit * vmax;
  st.px = (q) => { const [u, v] = project(q); return [ox + unit * u, oy - unit * v]; };
  st.unit = unit;
  st.width = W;
  st.height = height;
  st.p = plane({ axes: false, grid: false, ticks: false, tickLabels: false, width: W, height });
  Object.assign(st, { items: [], lines: [], circles: [], taken: [] });
  if (st.axes) drawAxes(st, st.axes, st.tickLabels, true);
}

function drawAxes(st, axes, tickLabels, letters) {
  const { p, px } = st;
  const o = px([0, 0, 0]);
  for (const name of ['x', 'y', 'z']) {
    const unitVec = name === 'x' ? [1, 0, 0] : name === 'y' ? [0, 1, 0] : [0, 0, 1];
    const len = axes[name] + 0.85;
    const end = px(unitVec.map((c) => c * len));
    p.raw(`<line class="axis" data-axis="${name}" x1="${f2(o[0])}" y1="${f2(o[1])}" x2="${f2(end[0])}" y2="${f2(end[1])}"/>`);
    st.lines.push({ a: o, b: end, owner: `axis-${name}` });
    const dx = end[0] - o[0];
    const dy = end[1] - o[1];
    const L = Math.hypot(dx, dy);
    const ux = dx / L;
    const uy = dy / L;
    p.raw(`<polygon class="arrowhead" points="${f2(end[0] + 12 * ux)},${f2(end[1] + 12 * uy)} ${f2(end[0] - 4 * ux - 7 * uy)},${f2(end[1] - 4 * uy + 7 * ux)} ${f2(end[0] - 4 * ux + 7 * uy)},${f2(end[1] - 4 * uy - 7 * ux)}"/>`);
    if (letters) {
      const lx = end[0] + 36 * ux;
      const ly = end[1] + 36 * uy + 8;
      p.raw(`<text class="svg-t alt" data-axis-letter="${name}" x="${f2(lx)}" y="${f2(ly)}" text-anchor="middle">${name}</text>`);
      st.taken.push({ x0: lx - 12, x1: lx + 12, y0: ly - 26, y1: ly + 8 });
    }
    for (let n = 1; n <= axes[name]; n += 1) {
      const t = px(unitVec.map((c) => c * n));
      // a tick across the axis: 7px each side, at right angles to it on the page
      p.raw(`<line class="tick" data-axis="${name}" data-n="${n}" x1="${f2(t[0] - 7 * uy)}" y1="${f2(t[1] + 7 * ux)}" x2="${f2(t[0] + 7 * uy)}" y2="${f2(t[1] - 7 * ux)}"/>`);
      if (tickLabels === true || tickLabels?.[name]?.includes(n)) {
        // the number goes on the side of the axis away from the other axes: below the y-axis, left of the z-axis and the x-axis
        const side = name === 'z' ? [-22, 8] : name === 'y' ? [0, 34] : [-26, 6];
        const tx = t[0] + side[0];
        const ty = t[1] + side[1];
        p.raw(`<text class="svg-t" data-tick="${name}${n}" x="${f2(tx)}" y="${f2(ty)}" text-anchor="middle">${n}</text>`);
        st.taken.push({ x0: tx - 8, x1: tx + 8, y0: ty - 26, y1: ty + 8 });
      }
    }
  }
}

/** An arrow from `from` by the 3D vector `vec`. `text` is its label, placed beside the point `t` of the way along it. */
function arrow(st, o) { st.defs.push({ pts: [o.from, o.from.map((c, i) => c + o.vec[i])], run: () => drawArrow(st, o) }); }
function drawArrow(st, { name, from, vec, cls: wanted = 'curve', hidden = false, text = '', t = 0.5, head = 24 }) {
  const cls = hidden ? 'curve-b' : wanted; // an arrow along an edge that is hidden behind the solid is dashed, like the hidden edges
  const { p, px } = st;
  const tail = px(from);
  const tip = px(from.map((c, i) => c + vec[i]));
  const len = Math.hypot(tip[0] - tail[0], tip[1] - tail[1]);
  const ux = (tip[0] - tail[0]) / len;
  const uy = (tip[1] - tail[1]) / len;
  const bx = tip[0] - head * ux;
  const by = tip[1] - head * uy;
  const hw = head * 0.4;
  const fill = { curve: 'var(--strand,var(--navy))', 'curve-c': 'var(--c-oops)' }[cls] ?? 'var(--ink)';
  p.raw(`<g class="vec" data-name="${name}" data-from="${from.join(',')}" data-vec="${vec.join(',')}"><line class="${cls}" x1="${f2(tail[0])}" y1="${f2(tail[1])}" x2="${f2(bx)}" y2="${f2(by)}"/><polygon points="${f2(tip[0])},${f2(tip[1])} ${f2(bx - hw * uy)},${f2(by + hw * ux)} ${f2(bx + hw * uy)},${f2(by - hw * ux)}" style="fill:${fill}"/></g>`);
  st.lines.push({ a: tail, b: tip, owner: name });
  st.items.push({ name, kind: 'segment', a: tail, b: tip, text, at: [tail[0] + (tip[0] - tail[0]) * t, tail[1] + (tip[1] - tail[1]) * t] });
}

/** A dashed guide line (not a vector) from `from` by `vec`. With `text` it is labelled. */
function guide(st, o) { st.defs.push({ pts: [o.from, o.from.map((c, i) => c + o.vec[i])], run: () => drawGuide(st, o) }); }
function drawGuide(st, { name, from, vec, text = '', t = 0.5 }) {
  const { p, px } = st;
  const a = px(from);
  const b = px(from.map((c, i) => c + vec[i]));
  p.raw(`<line class="guide" data-name="${name}" data-from="${from.join(',')}" data-vec="${vec.join(',')}" x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}"/>`);
  st.lines.push({ a, b, owner: name });
  if (text) st.items.push({ name, kind: 'segment', a, b, text, at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] });
}

/** A solid line (an edge of a shape), not a vector. Hidden edges are dashed. */
function edge(st, o) { st.defs.push({ pts: [o.from, o.to], run: () => drawEdge(st, o) }); }
function drawEdge(st, { name, from, to, hidden = false, text = '', t = 0.5 }) {
  const { p, px } = st;
  const a = px(from);
  const b = px(to);
  p.raw(`<line class="${hidden ? 'guide' : 'line'}" data-edge="${name}" data-from="${from.join(',')}" data-to="${to.join(',')}" x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}"/>`);
  st.lines.push({ a, b, owner: name });
  if (text) st.items.push({ name, kind: 'segment', a, b, text, at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] });
}

/** A marked point. Its label (when it has one) is placed by finish(). */
function mark(st, o) { st.defs.push({ pts: [o.at], run: () => drawMark(st, o) }); }
function drawMark(st, { name, at, text = '' }) {
  const c = st.px(at);
  st.circles.push({ name, c, at });
  st.items.push({ name, kind: 'point', c, text });
}

const distToSeg = (qx, qy, a, b) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((qx - a[0]) * dx + (qy - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(qx - (a[0] + t * dx), qy - (a[1] + t * dy));
};

/** Place every label: nearest clear spot to its item, never on a line, never on a marker, never on another label. */
function place(st) {
  const { p, id, width, height, lines, circles, taken, items } = st;
  const dots = [];
  for (const l of lines) {
    const n = Math.max(2, Math.ceil(Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]) / 4));
    for (let i = 0; i <= n; i += 1) dots.push([l.a[0] + ((l.b[0] - l.a[0]) * i) / n, l.a[1] + ((l.b[1] - l.a[1]) * i) / n]);
  }
  const at = (it) => (qx, qy) => (it.kind === 'point' ? Math.hypot(qx - it.c[0], qy - it.c[1]) : distToSeg(qx, qy, it.a, it.b));
  const placed = [];
  const out = [];
  const boxOf = (text, x, y, anchor) => {
    const w = text.length * CHAR;
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    return { x0, x1: x0 + w, y0: y - 26, y1: y + 8, cx: x0 + w / 2, cy: y - 8 };
  };
  const clear = (b, own) => {
    if (b.x0 < 4 || b.x1 > width - 4 || b.y0 < 4 || b.y1 > height - 4) return false;
    for (const [qx, qy] of dots) if (qx > b.x0 - 5 && qx < b.x1 + 5 && qy > b.y0 - 5 && qy < b.y1 + 5) return false;
    for (const t of [...taken, ...placed]) if (Math.max(t.x0 - b.x1, b.x0 - t.x1) < 14 && Math.max(t.y0 - b.y1, b.y0 - t.y1) < 14) return false;
    for (const q of circles) if (q.c[0] > b.x0 - 14 && q.c[0] < b.x1 + 14 && q.c[1] > b.y0 - 14 && q.c[1] < b.y1 + 14) return false;
    const mine = at(own)(b.cx, b.cy);
    for (const other of items) if (other !== own && other.kind === own.kind && at(other)(b.cx, b.cy) < mine + 2) return false; // a point is compared with points, a line with lines
    return true;
  };
  const around = (ax, ay) => {
    const cands = [];
    const dys = [-16, -22, -30, -40, -52, -66, -82, -98, 4, 10, 16, 22, 28, 34, 40, 46, 54, 64, 76, 90];
    for (const [anchor, dxs] of [['start', [14, 20, 28, 38, 50, 64, 82, 104, 128]], ['end', [-14, -20, -28, -38, -50, -64, -82, -104, -128]], ['middle', [0]]]) {
      for (const dx of dxs) for (const dy of dys) cands.push({ anchor, x: ax + dx, y: ay + dy, cost: Math.abs(dx) + Math.abs(dy - 10) * 0.8 });
    }
    return cands.sort((a, b) => a.cost - b.cost);
  };
  for (const it of items) {
    if (!it.text) continue;
    const [ax, ay] = it.kind === 'point' ? it.c : it.at;
    let best = null;
    for (const c of around(ax, ay)) {
      const b = boxOf(it.text, c.x, c.y, c.anchor);
      if (clear(b, it)) { best = { ...c, b }; break; }
    }
    if (!best) throw new Error(`${id}: no place for the label "${it.text}" of "${it.name}"`);
    placed.push(best.b);
    out.push(`<text class="svg-t" data-for="${it.name}" x="${f2(best.x)}" y="${f2(best.y)}" text-anchor="${best.anchor}">${label(it.text)}</text>`);
  }
  for (const q of circles) p.raw(`<circle class="pt" data-name="${q.name}" cx="${f2(q.c[0])}" cy="${f2(q.c[1])}" r="7"/>`);
  for (const t of out) p.raw(t);
}

/** Labels get a halo in the page colour, so a label that crosses a guide line stays readable. */
const finish = (st, meta) => {
  setup(st);
  for (const d of st.defs) d.run();
  place(st);
  return st.p.svg({ id: st.id, ...meta }).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');
};

const r = (...v) => v; // a 3D point or vector, written r(x, y, z)
const sub3 = (a, b) => a.map((c, i) => c - b[i]);

// The same drawing rule, for any other course that needs a picture of space (the Further Pure course's lines in 3-D).
export { scene, arrow, guide, edge, mark, finish, r };

export const FIGURES = {
  // ---- lesson 1: points in space, i j k ----
  'vectors-3d-axes': () => {
    const P = r(3, 4, 2);
    const st = scene('vectors-3d-axes', { axes: { x: 4, y: 5, z: 3 }, tickLabels: { x: [3], y: [4], z: [2] } });
    guide(st, { name: 'drop', from: r(3, 4, 0), vec: r(0, 0, 2) });
    guide(st, { name: 'to-x', from: r(3, 4, 0), vec: r(0, -4, 0) });
    guide(st, { name: 'to-y', from: r(3, 4, 0), vec: r(-3, 0, 0) });
    guide(st, { name: 'to-z', from: r(3, 4, 2), vec: r(-3, -4, 0) });
    mark(st, { name: 'P', at: P, text: 'P (3, 4, 2)' });
    return finish(st, { title: 'The point P at (3, 4, 2) in three dimensions', desc: 'Three axes meet at the origin O, (0, 0, 0). The x-axis comes towards you, drawn down and to the left, the y-axis goes to the right and the z-axis goes up. The point P at (3, 4, 2) is marked. A dashed line drops from P to the point (3, 4, 0) in the floor, which is the plane of the x-axis and y-axis. From there dashed lines go back to 3 on the x-axis and to 4 on the y-axis. A dashed line goes from P across to 2 on the z-axis.' });
  },
  'vectors-3d-ijk': () => {
    const st = scene('vectors-3d-ijk', { maxUnit: 150 });
    arrow(st, { name: 'i', from: r(0, 0, 0), vec: r(1, 0, 0), text: 'i' });
    arrow(st, { name: 'j', from: r(0, 0, 0), vec: r(0, 1, 0), text: 'j' });
    arrow(st, { name: 'k', from: r(0, 0, 0), vec: r(0, 0, 1), text: 'k' });
    return finish(st, { title: 'The unit vectors i, j and k', desc: 'Three arrows of the same length leave the origin O, (0, 0, 0), at right angles to each other. The arrow i goes 1 along the x-axis, towards you and drawn down and to the left. The arrow j goes 1 along the y-axis, to the right. The arrow k goes 1 along the z-axis, upwards.' });
  },
  'vectors-3d-ijk-sum': () => {
    const st = scene('vectors-3d-ijk-sum', {});
    arrow(st, { name: 'two-i', from: r(0, 0, 0), vec: r(2, 0, 0), text: '2i' });
    arrow(st, { name: 'three-j', from: r(2, 0, 0), vec: r(0, 3, 0), text: '3j' });
    arrow(st, { name: 'four-k', from: r(2, 3, 0), vec: r(0, 0, 4), text: '4k' });
    arrow(st, { name: 'v', from: r(0, 0, 0), vec: r(2, 3, 4), cls: 'curve-b', text: 'v' });
    return finish(st, { title: 'The vector 2i + 3j + 4k as three steps', desc: 'Three solid arrows join head to tail. The first goes from the origin O, (0, 0, 0), 2 along the x-axis, to the point (2, 0, 0). The second goes 3 along the y-axis, to the point (2, 3, 0). The third goes 4 up, to the point (2, 3, 4). A dashed arrow v goes straight from the origin to (2, 3, 4): it is 2i + 3j + 4k.' });
  },

  // ---- lesson 2: adding, subtracting, multiplying ----
  'vectors-3d-add': () => {
    const st = scene('vectors-3d-add', { axes: { x: 2, y: 4, z: 3 } });
    arrow(st, { name: 'a', from: r(0, 0, 0), vec: r(0, 3, 1), text: 'a' });
    arrow(st, { name: 'b', from: r(0, 3, 1), vec: r(2, 1, 2), text: 'b' });
    arrow(st, { name: 'sum', from: r(0, 0, 0), vec: r(2, 4, 3), cls: 'curve-b', text: 'a + b' });
    return finish(st, { title: 'Adding two vectors in three dimensions', desc: 'The solid arrow a goes from the origin O, (0, 0, 0), to the point (0, 3, 1). The solid arrow b starts where a ends and goes to the point (2, 4, 3). The dashed arrow from the origin to (2, 4, 3) is labelled a + b. The two solid arrows and the dashed arrow make a triangle.' });
  },
  'vectors-3d-scalar': () => {
    const st = scene('vectors-3d-scalar', { axes: { x: 2, y: 5, z: 4 } });
    arrow(st, { name: 'a', from: r(0, 0, 3), vec: r(1, 2, 1), text: 'a' });
    arrow(st, { name: 'two-a', from: r(0, 1, 0), vec: r(2, 4, 2), text: '2a' });
    arrow(st, { name: 'neg-a', from: r(2, 3, 3), vec: r(-1, -2, -1), cls: 'curve-b', text: `${MINUS}a` });
    return finish(st, { title: 'Multiples of a vector in three dimensions', desc: 'Three parallel arrows. The arrow a goes from (0, 0, 3) to (1, 2, 4). The arrow 2a goes from (0, 1, 0) to (2, 5, 2): it points the same way and is twice as long. The dashed arrow minus a goes from (2, 3, 3) to (1, 1, 2): it is as long as a and points the opposite way.' });
  },

  // ---- lesson 3: magnitude and direction ----
  'vectors-3d-magnitude': () => {
    const st = scene('vectors-3d-magnitude', { axes: { x: 4, y: 4, z: 2 } });
    guide(st, { name: 'x-step', from: r(0, 0, 0), vec: r(4, 0, 0), text: '4' });
    guide(st, { name: 'y-step', from: r(4, 0, 0), vec: r(0, 4, 0), text: '4' });
    guide(st, { name: 'floor', from: r(0, 0, 0), vec: r(4, 4, 0), text: `${ROOT}32` });
    guide(st, { name: 'z-step', from: r(4, 4, 0), vec: r(0, 0, 2), text: '2' });
    arrow(st, { name: 'a', from: r(0, 0, 0), vec: r(4, 4, 2), text: '|a| = 6' });
    return finish(st, { title: 'The magnitude of 4i + 4j + 2k as two right-angled triangles', desc: 'An arrow a goes from the origin O, (0, 0, 0), to the point (4, 4, 2). Dashed lines show the route 4 along the x-axis to (4, 0, 0), then 4 along the y-axis to (4, 4, 0), then 2 up. A dashed line across the floor from the origin to (4, 4, 0) is labelled root 32. It is one side of a right-angled triangle whose other side is the upright line of length 2, and the arrow a is the longest side of that triangle. The arrow is labelled with its length, 6.' });
  },
  'vectors-3d-position': () => {
    const A = r(1, 3, 3);
    const B = r(3, 4, 1);
    const st = scene('vectors-3d-position', { axes: { x: 3, y: 4, z: 3 } });
    arrow(st, { name: 'a', from: r(0, 0, 0), vec: A, text: 'a' });
    arrow(st, { name: 'b', from: r(0, 0, 0), vec: B, text: 'b' });
    arrow(st, { name: 'AB', from: A, vec: sub3(B, A), cls: 'curve-b', text: `b ${MINUS} a` });
    mark(st, { name: 'A', at: A, text: 'A' });
    mark(st, { name: 'B', at: B, text: 'B' });
    return finish(st, { title: 'The vector from A to B in three dimensions', desc: 'Two position vectors start at the origin O, (0, 0, 0): the arrow a goes to the point A at (1, 3, 3) and the arrow b goes to the point B at (3, 4, 1). A dashed arrow from A to B is labelled b minus a.' });
  },
  'vectors-3d-ratio': () => {
    const st = scene('vectors-3d-ratio', { axes: { x: 3, y: 7, z: 3 } });
    arrow(st, { name: 'AP', from: r(3, 1, 0), vec: r(-1, 2, 1), text: '1 part' });
    arrow(st, { name: 'PB', from: r(2, 3, 1), vec: r(-2, 4, 2), text: '2 parts' });
    mark(st, { name: 'A', at: r(3, 1, 0), text: 'A' });
    mark(st, { name: 'P', at: r(2, 3, 1), text: 'P' });
    mark(st, { name: 'B', at: r(0, 7, 3), text: 'B' });
    return finish(st, { title: 'A point that divides a line in a ratio, in three dimensions', desc: 'A straight line from the point A at (3, 1, 0) to the point B at (0, 7, 3). The point P at (2, 3, 1) lies on it. The part from A to P is marked 1 part and the part from P to B is marked 2 parts, so P is one third of the way from A to B.' });
  },

  // ---- lesson 4 (flagged: not needed for OCR A): the angle between a vector and an axis, drawn flat ----
  'vectors-3d-angle': () => angleFigure('vectors-3d-angle'),
  'vectors-3d-angle-negative': () => negativeAngleFigure('vectors-3d-angle-negative'),

  // ---- lesson 5: collinear points and shapes ----
  'vectors-3d-collinear': () => {
    const st = scene('vectors-3d-collinear', { axes: { x: 3, y: 6, z: 3 } });
    arrow(st, { name: 'AB', from: r(3, 0, 0), vec: r(-1, 2, 1), text: 'AB', t: 0.3 });
    arrow(st, { name: 'BC', from: r(2, 2, 1), vec: r(-2, 4, 2), text: 'BC' });
    mark(st, { name: 'A', at: r(3, 0, 0), text: 'A' });
    mark(st, { name: 'B', at: r(2, 2, 1), text: 'B' });
    mark(st, { name: 'C', at: r(0, 6, 3), text: 'C' });
    return finish(st, { title: 'Three points on one line in three dimensions', desc: 'Three points A at (3, 0, 0), B at (2, 2, 1) and C at (0, 6, 3) lie on one straight line. The arrow AB goes from A to B. The arrow BC goes from B to C: it points the same way and is twice as long.' });
  },
  'vectors-3d-where-c': () => positionsOfC('vectors-3d-where-c'),
  'vectors-3d-cuboid': () => cuboid('vectors-3d-cuboid', { labelled: true }),
  'vectors-3d-route-of': () => cuboidRoute('vectors-3d-route-of', { corners: ['O', 'A', 'B', 'F'], texts: ['a', 'c', 'd'] }),
  'vectors-3d-route-ag': () => cuboidRoute('vectors-3d-route-ag', { corners: ['A', 'O', 'C', 'G'], texts: [`${MINUS}a`, 'c', 'd'] }),
  'vectors-3d-pyramid': () => {
    const id = 'vectors-3d-pyramid';
    const O = r(0, 0, 0);
    const A = r(4, 0, 0);
    const B = r(4, 4, 0);
    const C = r(0, 4, 0);
    const V = r(2, 2, 5);
    const st = scene(id, {});
    arrow(st, { name: 'a', from: O, vec: A, text: 'a', hidden: true });
    arrow(st, { name: 'c', from: O, vec: C, text: 'c', hidden: true });
    edge(st, { name: 'AB', from: A, to: B, text: '4' });
    edge(st, { name: 'CB', from: C, to: B, text: '4' });
    edge(st, { name: 'VA', from: V, to: A });
    edge(st, { name: 'VB', from: V, to: B });
    edge(st, { name: 'VC', from: V, to: C });
    edge(st, { name: 'VO', from: V, to: O, hidden: true });
    guide(st, { name: 'h', from: r(2, 2, 0), vec: r(0, 0, 5), text: '5' });
    mark(st, { name: 'O', at: O, text: 'O' });
    mark(st, { name: 'A', at: A, text: 'A' });
    mark(st, { name: 'B', at: B, text: 'B' });
    mark(st, { name: 'C', at: C, text: 'C' });
    mark(st, { name: 'V', at: V, text: 'V' });
    mark(st, { name: 'M', at: r(2, 2, 0), text: 'M' });
    return finish(st, { title: 'A square-based pyramid OABCV', desc: 'A pyramid with a square base OABC lying flat, and the point V above the middle of the base. The corners are O at (0, 0, 0), A at (4, 0, 0), B at (4, 4, 0), C at (0, 4, 0) and V at (2, 2, 5). The base edges AB and CB are each labelled 4. The arrows a and c go from O to A and from O to C. Solid lines join V to A, B and C, and a dashed line joins V to O. The arrows a and c lie along edges at the back of the base, so they are dashed. A dashed upright line, labelled 5, runs from V straight down to the point M, at (2, 2, 0), the middle of the base, which is marked.' });
  },

  // ---- the flip: from a length back to a missing component ----
  'vectors-3d-flip': () => {
    const st = scene('vectors-3d-flip', { axes: { x: 4, y: 7, z: 4 } });
    guide(st, { name: 'x-step', from: r(0, 0, 0), vec: r(4, 0, 0), text: '4' });
    guide(st, { name: 'y-step', from: r(4, 0, 0), vec: r(0, 7, 0), text: 'y' });
    guide(st, { name: 'z-step', from: r(4, 7, 0), vec: r(0, 0, 4), text: '4' });
    arrow(st, { name: 'v', from: r(0, 0, 0), vec: r(4, 7, 4), text: 'length 9' });
    return finish(st, { title: 'A vector of length 9 with one unknown component', desc: 'An arrow v goes from the origin O, (0, 0, 0), to the point (4, 7, 4). It is the diagonal of a box. Dashed lines show the route 4 along the x-axis, then a distance y along the y-axis, then 4 up. The y-step is marked with the letter y because its size is unknown. The arrow is labelled with its length, 9.' });
  },

  // ---- question figures (they must not give the answer away) ----
  'vectors-3d-q-read': () => {
    const P = r(2, 3, 4);
    const st = scene('vectors-3d-q-read', { axes: { x: 3, y: 4, z: 4 }, tickLabels: true });
    guide(st, { name: 'drop', from: r(2, 3, 0), vec: r(0, 0, 4) });
    guide(st, { name: 'to-x', from: r(2, 3, 0), vec: r(0, -3, 0) });
    guide(st, { name: 'to-y', from: r(2, 3, 0), vec: r(-2, 0, 0) });
    guide(st, { name: 'to-z', from: P, vec: r(-2, -3, 0) });
    mark(st, { name: 'P', at: P, text: 'P' });
    return finish(st, { title: 'A point P in three dimensions, with dashed lines to the axes', desc: 'Three axes with a tick at every whole number. The x-axis comes towards you, down and to the left, the y-axis goes to the right and the z-axis goes up. The point P is marked, with a dashed line from P down to the floor and dashed lines from there to the x-axis and the y-axis, and one from P across to the z-axis.' });
  },
  'vectors-3d-q-cuboid': () => cuboid('vectors-3d-q-cuboid', { labelled: false }),
};

/**
 * A cuboid OABCDEFG: O, A, B, C round the bottom, and D, E, F, G straight above them. OA = a, OC = c, OD = d.
 * It is drawn with O at the front, bottom, left (a goes right, c goes back, d goes up), so the hidden corner is C.
 */
const lx = 4; // the length of OA
const lc = 3; // the length of OC
const ld = 2; // the length of OD
const CORNERS = { O: r(0, 0, 0), A: r(0, lx, 0), B: r(-lc, lx, 0), C: r(-lc, 0, 0), D: r(0, 0, ld), E: r(0, lx, ld), F: r(-lc, lx, ld), G: r(-lc, 0, ld) };
const HIDDEN_EDGES = ['OC', 'CB', 'CG']; // the edges that meet at the hidden corner C

/**
 * The same cuboid with a route along three of its edges: four `corners` in order, and what each step is called (`texts`).
 * The route is drawn solid all the way, even along an edge at the back, so that only the straight journey is a dashed arrow.
 */
function cuboidRoute(id, { corners, texts }) {
  const st = scene(id, {});
  const steps = texts.map((text, i) => ({ text, from: corners[i], to: corners[i + 1] }));
  const walked = steps.map(({ from, to }) => [from, to].sort().join());
  for (const name of ['OA', 'AB', 'CB', 'OC', 'OD', 'AE', 'BF', 'CG', 'DE', 'EF', 'FG', 'GD']) {
    if (!walked.includes([...name].sort().join())) edge(st, { name, from: CORNERS[name[0]], to: CORNERS[name[1]], hidden: HIDDEN_EDGES.includes(name) });
  }
  for (const { text, from, to } of steps) arrow(st, { name: `${from}${to}`, from: CORNERS[from], vec: sub3(CORNERS[to], CORNERS[from]), text });
  const [start, end] = [corners[0], corners[3]];
  arrow(st, { name: `${start}${end}`, from: CORNERS[start], vec: sub3(CORNERS[end], CORNERS[start]), cls: 'curve-b' });
  for (const [name, at] of Object.entries(CORNERS)) mark(st, { name, at, text: name });
  const said = steps.map(({ text, from, to }) => `from ${from} to ${to}, labelled ${text.replace(MINUS, 'minus ')}`).join(', then ');
  return finish(st, { title: `The route from ${start} to ${end} along three edges of the cuboid OABCDEFG`, desc: `The cuboid OABCDEFG with the corner O at the front, bottom, left. Three solid arrows go along edges: ${said}. A dashed arrow goes straight from ${start} to ${end}, through the inside of the cuboid. The edges that are hidden at the back and not on the route are thin dashed lines.` });
}

function cuboid(id, { labelled }) {
  const { O, A, B, C, D, E, F, G } = CORNERS;
  const st = scene(id, {});
  // the labelled cuboid writes each of its three lengths on an edge parallel to the arrow of that length
  const lengths = labelled ? { DE: String(lx), AB: String(lc), BF: String(ld) } : {};
  for (const [name, from, to, hidden] of [['AB', A, B], ['AE', A, E], ['BF', B, F], ['DE', D, E], ['EF', E, F], ['FG', F, G], ['GD', G, D], ['CB', C, B, true], ['CG', C, G, true]]) edge(st, { name, from, to, hidden, text: lengths[name] });
  arrow(st, { name: 'a', from: O, vec: sub3(A, O), text: 'a' });
  arrow(st, { name: 'c', from: O, vec: sub3(C, O), text: 'c', hidden: true });
  arrow(st, { name: 'd', from: O, vec: sub3(D, O), text: 'd' });
  for (const [name, at] of Object.entries({ O, A, B, C, D, E, F, G })) mark(st, { name, at, text: name });
  const dims = labelled ? 'OA is 4 long, OC is 3 long and OD is 2 long, and the lengths 4, 3 and 2 are written on the edges DE, AB and BF. ' : '';
  return finish(st, { title: labelled ? 'A cuboid OABCDEFG, 4 by 3 by 2' : 'A cuboid OABCDEFG with the arrows a, c and d', desc: `A cuboid drawn with the corner O at the front, bottom, left. The corners O, A, B and C go round the bottom face, and D, E, F and G are straight above them. ${dims}The arrow a goes from O to A, along the bottom front edge. The arrow c goes from O to C, along the bottom left edge, away from you. The arrow d goes from O to D, straight up. The corner C is hidden at the back, so the three edges that meet at C, including the arrow c, are dashed.` });
}

const flatText = (p, name, x, y, t, anchor = 'middle') => p.raw(`<text class="svg-t" data-for="${name}" x="${f2(x)}" y="${f2(y)}" text-anchor="${anchor}">${label(t)}</text>`);
const flatDot = (p, name, [x, y]) => p.raw(`<circle class="pt" data-name="${name}" cx="${f2(x)}" cy="${f2(y)}" r="7"/>`);

/** One line through A and B, drawn three times, with C where vector AC is s times vector AB. */
function positionsOfC(id) {
  const [ax, unit] = [220, 160]; // where A is, and the length of AB, in pixels
  const rows = [
    { s: 0.5, text: 's = 0.5: C is between A and B' },
    { s: 2, text: 's = 2: C is beyond B' },
    { s: -1, text: `s = ${MINUS}1: C is on the other side of A` },
  ];
  const p = plane({ axes: false, grid: false, ticks: false, tickLabels: false, width: W, height: 480 });
  rows.forEach(({ s, text }, i) => {
    const y = 90 + 155 * i;
    const at = { A: ax, B: ax + unit, C: ax + s * unit };
    p.raw(`<text class="svg-t alt" x="24" y="${y - 44}">${text}</text>`);
    p.raw(`<line class="line" data-row="${s}" x1="24" y1="${y}" x2="${W - 24}" y2="${y}"/>`);
    p.raw(`<line class="curve" data-ab="${s}" x1="${at.A}" y1="${y}" x2="${at.B}" y2="${y}"/>`);
    for (const [name, x] of Object.entries(at)) {
      flatDot(p, `${name}${i}`, [x, y]);
      flatText(p, `${name}${i}`, x, y + 38, name);
    }
  });
  return p.svg({ id, title: 'Where C is on the line through A and B, for three values of s', desc: 'The same straight line through A and B, drawn three times, with the part from A to B thicker. The vector from A to C is s times the vector from A to B. When s = 0.5, C is halfway between A and B. When s = 2, C is beyond B, twice as far from A as B is. When s = \u22121, C is on the other side of A, as far from A as B is.' });
}

/** The flat triangle for a vector whose x part is negative: (-1, 2, 2), of length 3. Its foot F is on the negative x-axis. */
function negativeAngleFigure(id) {
  const s = 140; // pixels per unit
  const O = [280, 450];
  const F = [O[0] - s, O[1]];
  const P = [F[0], O[1] - Math.sqrt(8) * s];
  const p = plane({ axes: false, grid: false, ticks: false, tickLabels: false, width: 560, height: 510 });
  p.raw(`<line class="axis" data-seg="x-axis" x1="60" y1="${O[1]}" x2="488" y2="${O[1]}"/><polygon class="arrowhead" points="500,${O[1]} 484,${O[1] - 7} 484,${O[1] + 7}"/>`);
  p.raw(`<line class="line" data-seg="OF" x1="${O[0]}" y1="${O[1]}" x2="${F[0]}" y2="${F[1]}"/>`);
  p.raw(`<line class="line" data-seg="FP" x1="${F[0]}" y1="${F[1]}" x2="${f2(P[0])}" y2="${f2(P[1])}"/>`);
  const [ux, uy] = [(P[0] - O[0]) / (3 * s), (P[1] - O[1]) / (3 * s)];
  const [bx, by] = [P[0] - 24 * ux, P[1] - 24 * uy];
  p.raw(`<line class="curve" data-seg="OP" x1="${O[0]}" y1="${O[1]}" x2="${f2(bx)}" y2="${f2(by)}"/><polygon points="${f2(P[0])},${f2(P[1])} ${f2(bx - 9.6 * uy)},${f2(by + 9.6 * ux)} ${f2(bx + 9.6 * uy)},${f2(by - 9.6 * ux)}" style="fill:var(--strand,var(--navy))"/>`);
  p.raw(`<polyline class="guide" data-seg="right-angle" points="${F[0] + 22},${F[1]} ${F[0] + 22},${F[1] - 22} ${F[0]},${F[1] - 22}"/>`);
  const alpha = Math.acos(-1 / 3);
  const arc = (name, radius, from, to) => {
    const points = Array.from({ length: 33 }, (_, i) => { const t = from + ((to - from) * i) / 32; return `${f2(O[0] + radius * Math.cos(t))} ${f2(O[1] - radius * Math.sin(t))}`; });
    p.raw(`<path class="guide" data-seg="${name}" d="M${points.join('L')}"/>`);
  };
  arc('arc', 74, 0, alpha);
  arc('acute-arc', 46, alpha, Math.PI);
  for (const [name, at] of Object.entries({ O, F, P })) flatDot(p, name, at);
  flatText(p, 'arc', O[0] + 66, O[1] - 66, ALPHA, 'start');
  flatText(p, 'acute-arc', O[0] - 84, O[1] - 40, `70.5${DEG}`);
  flatText(p, 'OF', (O[0] + F[0]) / 2, O[1] + 38, '1');
  flatText(p, 'OP', (O[0] + P[0]) / 2 + 20, (O[1] + P[1]) / 2 - 4, '3', 'start');
  flatText(p, 'O', O[0], O[1] + 38, 'O');
  flatText(p, 'F', F[0], F[1] + 38, 'F');
  flatText(p, 'P', P[0] - 16, P[1] + 8, 'P', 'end');
  p.raw(`<text class="svg-t alt" x="522" y="${O[1] + 8}" text-anchor="middle">x</text>`);
  return p.svg({ id, title: `The angle between the vector (${MINUS}1, 2, 2) and the positive x-axis`, desc: `The x-axis goes both ways through O. The vector from O to P at (${MINUS}1, 2, 2) has length 3 and leans back to the left. F is on the negative x-axis, straight below P, and OF has length 1. The angle at F is a right angle. Inside the triangle, the angle at O between the negative x-axis and OP is 70.5${DEG}. The angle alpha is on the other side of OP, from the positive x-axis round to OP, and it is bigger than a right angle. The two angles make a straight line. The triangle is drawn flat, as it really is.` });
}

/** A flat right-angled triangle: the plane through the x-axis and a vector. It is drawn as it really is, with no foreshortening. */
function angleFigure(id) {
  // the vector (2, 2, 1) has length 3; its foot on the x-axis is (2, 0, 0); the upright side has length sqrt(5)
  const W2 = 560;
  const H2 = 380;
  const s = 120; // pixels per unit
  const ox = 90;
  const oy = 330;
  const adj = 2 * s;
  const opp = Math.sqrt(5) * s;
  const O = [ox, oy];
  const F = [ox + adj, oy];
  const P = [ox + adj, oy - opp];
  const p = plane({ axes: false, grid: false, ticks: false, tickLabels: false, width: W2, height: H2 });
  p.raw(`<line class="line" data-seg="OF" x1="${f2(O[0])}" y1="${f2(O[1])}" x2="${f2(F[0])}" y2="${f2(F[1])}"/>`);
  p.raw(`<line class="line" data-seg="FP" x1="${f2(F[0])}" y1="${f2(F[1])}" x2="${f2(P[0])}" y2="${f2(P[1])}"/>`);
  p.raw(`<line class="curve" data-seg="OP" x1="${f2(O[0])}" y1="${f2(O[1])}" x2="${f2(P[0] - 24 * (P[0] - O[0]) / 3 / s)}" y2="${f2(P[1] - 24 * (P[1] - O[1]) / 3 / s)}"/>`);
  const len = 3 * s;
  const ux = (P[0] - O[0]) / len;
  const uy = (P[1] - O[1]) / len;
  p.raw(`<polygon points="${f2(P[0])},${f2(P[1])} ${f2(P[0] - 24 * ux - 9.6 * uy)},${f2(P[1] - 24 * uy + 9.6 * ux)} ${f2(P[0] - 24 * ux + 9.6 * uy)},${f2(P[1] - 24 * uy - 9.6 * ux)}" style="fill:var(--strand,var(--navy))"/>`);
  p.raw(`<polyline class="guide" data-seg="right-angle" points="${f2(F[0] - 22)},${f2(F[1])} ${f2(F[0] - 22)},${f2(F[1] - 22)} ${f2(F[0])},${f2(F[1] - 22)}"/>`);
  // the angle at O, drawn as a short arc from the x-axis up to the vector
  const a = Math.acos(2 / 3);
  let d = '';
  for (let i = 0; i <= 24; i += 1) { const t = (a * i) / 24; d += `${i ? 'L' : 'M'}${f2(O[0] + 70 * Math.cos(t))} ${f2(O[1] - 70 * Math.sin(t))} `; }
  p.raw(`<path class="guide" data-seg="arc" d="${d.trim()}"/>`);
  p.raw(`<circle class="pt" data-name="O" cx="${f2(O[0])}" cy="${f2(O[1])}" r="7"/>`);
  p.raw(`<circle class="pt" data-name="F" cx="${f2(F[0])}" cy="${f2(F[1])}" r="7"/>`);
  p.raw(`<circle class="pt" data-name="P" cx="${f2(P[0])}" cy="${f2(P[1])}" r="7"/>`);
  const text = (name, x, y, t, anchor = 'middle') => p.raw(`<text class="svg-t" data-for="${name}" x="${f2(x)}" y="${f2(y)}" text-anchor="${anchor}">${label(t)}</text>`);
  text('arc', O[0] + 92, O[1] - 18, ALPHA, 'start');
  text('OF', (O[0] + F[0]) / 2, O[1] + 40, '2');
  text('FP', F[0] + 16, (F[1] + P[1]) / 2 + 8, `${ROOT}5`, 'start');
  text('OP', (O[0] + P[0]) / 2 - 18, (O[1] + P[1]) / 2 - 22, '3', 'end');
  text('O', O[0] - 16, O[1] + 8, 'O', 'end');
  text('F', F[0] + 16, F[1] + 32, 'F', 'start');
  text('P', P[0] + 16, P[1] + 4, 'P', 'start');
  return p.svg({ id, title: 'The angle between the vector (2, 2, 1) and the x-axis', desc: 'A flat right-angled triangle OFP. The side OF lies along the x-axis and has length 2. The upright side FP has length root 5 and meets OF at a right angle. The longest side OP is the vector from the origin O to the point P at (2, 2, 1), and has length 3. The angle alpha at O, between the x-axis and the vector, is marked with a small arc. The triangle lies in the plane through the x-axis and the vector, and is drawn flat.' }).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');
}
