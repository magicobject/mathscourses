// Figures for the Further Pure "The vector product" page (src/pages/courses/further-pure/vector-product.html).
//
// Every picture is a static drawing of space made with the A-level course's rule (src/book/alevel/figures/vectors-3d.mjs): the
// y-axis points to the right, the z-axis up, and the x-axis comes towards you, drawn down and to the left. Each arrow is drawn FROM
// its vector and each edge from its two end points, and carries them as data-from and data-vec (data-to), which
// test-unit/further-vector-product.test.mjs reads back: the vector product arrow must equal the vector product of the two arrows
// beside it, and every shape must have the corners the page prints. No script and no request: plain inline SVG.
//
// A drawing of space is not to scale along the x-axis and right angles do not look like right angles, so a vector that is
// perpendicular to two others does not look perpendicular. The figure that asks a question says that the picture cannot decide it.
import { scene, arrow, edge, mark, finish, r, project } from '../../alevel/figures/vectors-3d.mjs';
import { plane as flatPlane } from '../../alevel/figure-lib.mjs';
import { shadeFace, words } from '../space-lib.mjs';

/** The vectors and points each picture shows, written once, so the picture and the page print the same numbers. */
export const SHAPES = {
  direction: { a: r(2, 0, 0), b: r(0, 2, 1), product: r(0, -2, 4) },
  parallelogram: { a: r(2, 1, 2), b: r(2, -1, 0) },
  plane: { corners: [r(2, 0, 0), r(0, 2, 0), r(0, 0, 1)], normal: r(1, 1, 2) },
  triangle: { corners: [r(0, 1, 0), r(2, -1, 3), r(3, 3, 2)] },
  // lesson 4: two planes n . r = k that meet along a line through `point`
  crossing: { point: r(1, 1, 0), first: { normal: r(1, 2, -1), k: 3 }, second: { normal: r(2, -1, 1), k: 1 } },
};

const plus = (u, v) => u.map((entry, axis) => entry + v[axis]);
const dot = (u, v) => u.reduce((total, entry, axis) => total + entry * v[axis], 0);
const lengthOf = (u) => Math.sqrt(dot(u, u));
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const times = (k, u) => u.map((entry) => k * entry);
/** The direction that the drawing rule looks along, from the picture to the reader: project() sends it to one point. */
const TOWARDS_VIEWER = [1, -project([1, 0, 0])[0], -project([1, 0, 0])[1]];
/** How far `out` goes sideways on the page from a line in the direction `along` (the sign tells the side). */
const sideOnPage = (out, along) => { const [[ox, oy], [ax, ay]] = [project(out), project(along)]; return (ox * ay - oy * ax) / Math.hypot(ax, ay); };

/** The sides of a closed outline through `corners`, named name-1, name-2, ... */
function outline(picture, name, corners, { hidden = false } = {}) {
  corners.forEach((from, index) => edge(picture, { name: `${name}-${index + 1}`, from, to: corners[(index + 1) % corners.length], hidden }));
}

export const FIGURES = {
  // ---- lesson 2: a x b stands at right angles to a and to b ----
  'vector-product-direction': () => {
    const { a, b } = SHAPES.direction;
    const origin = r(0, 0, 0);
    const st = scene('vector-product-direction', { axes: { x: 3, y: 4, z: 4 }, maxUnit: 100 });
    outline(st, 'face', [origin, a, plus(a, b), b]);
    arrow(st, { name: 'a', from: origin, vec: a, text: 'a', cls: 'curve-b' });
    arrow(st, { name: 'b', from: origin, vec: b, text: 'b', cls: 'curve-b' });
    arrow(st, { name: 'c', from: origin, vec: SHAPES.direction.product, text: 'c', cls: 'curve-c', t: 0.7 });
    return finish(st, {
      title: 'Two vectors a and b, the flat four-sided shape between them, and a third vector c sticking out of it',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Two dashed arrows a and b start at O. a runs 2 units along the x-axis, and b runs 2 units along the y-axis and 1 up. The flat four-sided shape with a and b as two of its sides is outlined. A third arrow c starts at O and points away from the flat shape, down and to the left of the y-axis and up the page. It is the vector product of a and b, with components 0, -2 and 4. The picture is not to scale along the x-axis, so the right angles do not look like right angles.',
    });
  },

  // ---- lesson 3: the same parallelogram drawn flat, with its true shape: a along the base, and the height from the tip of b ----
  'vector-product-base-height': () => {
    const { a, b } = SHAPES.parallelogram;
    const [base, side] = [lengthOf(a), lengthOf(b)];
    const theta = Math.acos(dot(a, b) / (base * side));
    const tip = [side * Math.cos(theta), side * Math.sin(theta)];
    const [width, xs, ys] = [520, [-0.35, 4.35], [-0.75, 2.45]];
    const margin = { left: 16, right: 16, top: 16, bottom: 16 };
    const unit = (width - margin.left - margin.right) / (xs[1] - xs[0]);
    const graph = flatPlane({ xmin: xs[0], xmax: xs[1], ymin: ys[0], ymax: ys[1], width, height: Math.round((ys[1] - ys[0]) * unit + margin.top + margin.bottom), ...margin, grid: false, ticks: false, axes: false });
    const flatArrow = (name, [x, y]) => {
      const reach = Math.hypot(x, y);
      const [ux, uy] = [x / reach, -y / reach];
      const [tx, ty] = [graph.X(x), graph.Y(y)];
      const [bx, by] = [tx - 22 * ux, ty - 22 * uy];
      const pair = (px, py) => `${px.toFixed(2)},${py.toFixed(2)}`;
      graph.raw(`<g data-side="${name}" data-to="${x.toFixed(6)},${y.toFixed(6)}"><line class="curve" x1="${graph.X(0).toFixed(2)}" y1="${graph.Y(0).toFixed(2)}" x2="${bx.toFixed(2)}" y2="${by.toFixed(2)}"/>`
        + `<polygon points="${pair(tx, ty)} ${pair(bx - 9 * uy, by + 9 * ux)} ${pair(bx + 9 * uy, by - 9 * ux)}" style="fill:var(--strand,var(--navy))"/></g>`);
    };
    graph.line(base, 0, base + tip[0], tip[1], { cls: 'line' });
    graph.line(tip[0], tip[1], base + tip[0], tip[1], { cls: 'line' });
    graph.raw(`<g data-height="${tip[1].toFixed(6)}" data-foot="${tip[0].toFixed(6)}">`);
    graph.line(tip[0], tip[1], tip[0], 0, { cls: 'curve-b' });
    graph.raw('</g>');
    graph.line(tip[0] + 0.17, 0, tip[0] + 0.17, 0.17, { cls: 'line' });
    graph.line(tip[0] + 0.17, 0.17, tip[0], 0.17, { cls: 'line' });
    graph.parametric((t) => 0.36 * Math.cos(t), (t) => 0.36 * Math.sin(t), 0, theta, { cls: 'line' });
    flatArrow('a', [base, 0]);
    flatArrow('b', tip);
    graph.text(0.55 * Math.cos(theta / 2), 0.55 * Math.sin(theta / 2), '\u03b8', { dy: 8 });
    graph.text(tip[0] / 2 - 0.16, tip[1] / 2 + 0.05, 'b', { anchor: 'end' });
    graph.text(tip[0] + 0.16, tip[1] / 2, 'height: |b| sin \u03b8', { anchor: 'start' });
    graph.text(base / 2, -0.42, 'base: |a|');
    graph.text(base, -0.42, 'a');
    return graph.svg({
      id: 'vector-product-base-height',
      title: 'A parallelogram with sides a and b, drawn flat, with its base and its height marked',
      desc: 'Two arrows a and b start at the same corner of a parallelogram. The arrow a runs along the bottom, which is labelled base: the length of a. The arrow b slants up to the right, and the angle between a and b is marked theta. A dashed line drops from the tip of b to the base and meets it at a right angle, marked with a square. It is labelled height: the length of b times sine theta. It makes a right-angled triangle with b as its longest side.',
    });
  },

  // ---- lesson 3: the parallelogram on two sides, and the triangle that is half of it ----
  'vector-product-parallelogram': () => {
    const { a, b } = SHAPES.parallelogram;
    const origin = r(0, 0, 0);
    const st = scene('vector-product-parallelogram', { axes: { x: 4, y: 4, z: 3 }, maxUnit: 100 });
    outline(st, 'shape', [origin, a, plus(a, b), b]);
    edge(st, { name: 'diagonal', from: a, to: b, hidden: true });
    arrow(st, { name: 'a', from: origin, vec: a, text: 'a', cls: 'curve-b' });
    arrow(st, { name: 'b', from: origin, vec: b, text: 'b', cls: 'curve-b' });
    return finish(st, {
      title: 'A parallelogram with sides a and b, cut in half by a dashed line into two equal triangles',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Two dashed arrows a and b start at O, with a at (2, 1, 2) and b at (2, -1, 0). A flat four-sided shape is drawn with a and b as two of its sides, and the other two sides are copies of a and b. A dashed line joins the ends of a and b, and cuts the shape into two triangles of the same size.',
    });
  },

  // ---- lesson 4: the plane through three points, with a normal from the vector product ----
  'vector-product-plane': () => {
    const { corners, normal } = SHAPES.plane;
    const st = scene('vector-product-plane', { axes: { x: 3, y: 3, z: 2 }, maxUnit: 110 });
    outline(st, 'triangle', corners);
    arrow(st, { name: 'n', from: corners[0], vec: normal, text: 'n', cls: 'curve-c', t: 0.8 });
    corners.forEach((corner, index) => mark(st, { name: 'ABC'[index], at: corner, text: 'ABC'[index] }));
    return finish(st, {
      title: 'A triangle ABC in space, with an arrow n sticking out of it',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A triangle has its corners at A, (2, 0, 0) on the x-axis, B, (0, 2, 0) on the y-axis, and C, (0, 0, 1) on the z-axis. An arrow n starts at A and points away from the flat triangle, with components 1, 1 and 2. It is a normal to the plane through the three points. The picture is not to scale along the x-axis, so the arrow does not look like it is at a right angle to the triangle.',
    });
  },

  // ---- lesson 4: two planes that cross, a normal on each, and the vector product of the normals along the line where they meet ----
  'vector-product-two-planes': () => {
    const { point, first, second } = SHAPES.crossing;
    const direction = cross(first.normal, second.normal);
    const st = scene('vector-product-two-planes', { axes: { x: 3, y: 3, z: 2 }, maxUnit: 100, maxH: 600 });
    const long = times(1 / lengthOf(direction), direction);
    // Each sheet is drawn as two halves, one each side of the line where they meet, the far halves first, so that the near ones hide them.
    const [alongReach, acrossReach] = [1.35, 1.7];
    const halves = [['first', first, 'shade'], ['second', second, 'shade strip']].flatMap(([name, { normal }, cls]) => {
      const across = cross(normal, long);
      return [1, -1].map((side) => ({ name, cls, side, out: times((side * acrossReach) / lengthOf(across), across) }));
    });
    const nearness = ({ out }) => dot(out, TOWARDS_VIEWER) / Math.abs(sideOnPage(out, long));
    halves.sort((one, other) => nearness(one) - nearness(other));
    for (const { name, cls, side, out } of halves) {
      const [start, end] = [plus(point, times(-alongReach, long)), plus(point, times(alongReach, long))];
      const corners = [start, plus(start, out), plus(end, out), end];
      const half = `${name}-${side > 0 ? 'a' : 'b'}`;
      shadeFace(st, { name: half, corners, cls });
      corners.slice(0, 3).forEach((from, index) => edge(st, { name: `${half}-${index + 1}`, from, to: corners[index + 1] }));
    }
    edge(st, { name: 'meeting', from: plus(point, times(-alongReach, long)), to: plus(point, times(alongReach, long)) });
    // the names go beside the far corner of each sheet
    for (const [name, text, along, dy] of [['first', 'plane 1', -alongReach, 6], ['second', 'plane 2', alongReach, 14]]) {
      const { out } = halves.find((half) => half.name === name && project(half.out)[0] > 0);
      words(st, { name, at: plus(plus(point, times(along, long)), out), text, dx: 22, dy, anchor: 'start' });
    }
    arrow(st, { name: 'direction', from: point, vec: times(0.45, direction), text: 'n_1\u00d7n_2' });
    arrow(st, { name: 'n1', from: point, vec: first.normal, text: 'n_1', cls: 'curve-c', t: 0.8 });
    arrow(st, { name: 'n2', from: point, vec: second.normal, cls: 'curve-b' });
    words(st, { name: 'n2', at: plus(point, second.normal), text: 'n_2', dx: -20, dy: 6, anchor: 'end' });
    mark(st, { name: 'P', at: point });
    return finish(st, {
      title: 'Two planes that cross along a line, a normal to each, and the vector product of the normals along the line',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Two flat four-sided sheets, plane 1 and plane 2, cut through each other along a straight line. They are parts of the planes x + 2y - z = 3 and 2x - y + z = 1. Three arrows start at the point (1, 1, 0), which is on both planes. The dotted arrow n 1, with components 1, 2 and -1, is a normal to plane 1. The dashed arrow n 2, with components 2, -1 and 1, is a normal to plane 2. The solid arrow, labelled n 1 cross n 2, runs along the line where the sheets meet, in the direction with components 1, -3 and -5, and is not drawn at its full length. The picture is not to scale along the x-axis, so the right angles do not look like right angles.',
    });
  },

  // ---- a question: the area of a triangle in space (no answer in the title or description) ----
  'vector-product-triangle': () => {
    const { corners } = SHAPES.triangle;
    const st = scene('vector-product-triangle', { axes: { x: 3, y: 3, z: 3 }, maxUnit: 100 });
    outline(st, 'triangle', corners);
    corners.forEach((corner, index) => mark(st, { name: 'ABC'[index], at: corner, text: 'ABC'[index] }));
    return finish(st, {
      title: 'A triangle ABC drawn in three dimensions',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A triangle has its three corners marked A, B and C, and its three sides drawn. The coordinates of the corners are in the question, and a drawing of space is not to scale along the x-axis, so the size of the triangle has to be worked out from them.',
    });
  },
};
