// Figures for the Further Pure "More vector products" page (src/pages/courses/further-pure/vector-product-applications.html).
//
// Every picture is a static drawing of space made with the A-level course's rule (src/book/alevel/figures/vectors-3d.mjs): the
// y-axis points to the right, the z-axis up, and the x-axis comes towards you, drawn down and to the left. Each arrow is drawn FROM
// its vector and each edge from its two end points, and carries them as data-from and data-vec (data-to), which
// test-unit/further-vector-product-applications.test.mjs reads back: the box must be built from its three vectors, and the
// tetrahedron must have the four corners the question prints. No script and no request: plain inline SVG.
//
// A drawing of space is not to scale along the x-axis and right angles do not look like right angles, so the figure that asks a
// question says that the picture cannot decide it.
import { scene, arrow, guide, edge, mark, finish, r } from '../../alevel/figures/vectors-3d.mjs';
import { shadeFace, turn, squareCorner, words } from '../space-lib.mjs';

/** The vectors and points each picture shows, written once, so the picture and the page print the same numbers. */
export const SHAPES = {
  box: { a: r(2, 2, 0), b: r(0, 3, 2), c: r(0, 0, 2) },
  tetrahedron: { corners: [r(3, 0, 1), r(2, 3, 3), r(1, 3, 2), r(2, 0, 3)] },
  examTetrahedron: { corners: [r(4, 3, 4), r(4, 0, 3), r(2, 0, 4), r(2, 4, 3)] },
};

const plus = (u, v) => u.map((entry, axis) => entry + v[axis]);
const dotProduct = (u, v) => u.reduce((total, entry, axis) => total + entry * v[axis], 0);
const crossProduct = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];

/** A pointed shape ABCD: the six edges and the four corner labels. The question prints the corners' coordinates. */
function tetrahedronFigure(id, corners, axes, labelPlacements = {}) {
  const st = scene(id, { axes, maxUnit: 100 });
  for (let first = 0; first < 4; first += 1) {
    for (let second = first + 1; second < 4; second += 1) edge(st, { name: `${'ABCD'[first]}${'ABCD'[second]}`, from: corners[first], to: corners[second] });
  }
  corners.forEach((corner, index) => mark(st, { name: 'ABCD'[index], at: corner, text: 'ABCD'[index] }));
  const drawing = finish(st, {
    title: 'A pointed shape ABCD with four triangular faces, drawn in three dimensions',
    desc: 'Three axes meet at the origin O, (0, 0, 0). Four corners are marked A, B, C and D, and the six straight edges that join each pair of them are drawn. The coordinates of the corners are in the question, and a drawing of space is not to scale along the x-axis, so the size of the shape has to be worked out from them.',
  });
  return moveLabels(drawing, labelPlacements);
}

/**
 * The shared label placer can leave a corner label far from its dot. A placement hint puts a named label at a
 * chosen offset in pixels from its dot, centred on it; the offsets used here were checked against the edges.
 */
function moveLabels(drawing, placements) {
  let moved = drawing;
  for (const [name, [offsetX, offsetY]] of Object.entries(placements)) {
    const dot = drawing.match(new RegExp(`<circle class="pt" data-name="${name}" cx="([\\d.]+)" cy="([\\d.]+)"`));
    const label = new RegExp(`(data-for="${name}") x="[\\d.]+" y="[\\d.]+" text-anchor="\\w+"`);
    moved = moved.replace(label, `$1 x="${(Number(dot[1]) + offsetX).toFixed(2)}" y="${(Number(dot[2]) + offsetY).toFixed(2)}" text-anchor="middle"`);
  }
  return moved;
}

export const FIGURES = {
  // ---- lesson 2: the box on three vectors ----
  'vector-product-applications-box': () => {
    const { a, b, c } = SHAPES.box;
    const origin = r(0, 0, 0);
    const [ab, ac, bc] = [plus(a, b), plus(a, c), plus(b, c)];
    const abc = plus(ab, c);
    const st = scene('vector-product-applications-box', { axes: { x: 3, y: 4, z: 3 }, maxUnit: 100 });
    const sides = [[a, ab], [a, ac], [b, ab], [b, bc], [c, ac], [c, bc], [ab, abc], [ac, abc], [bc, abc]];
    sides.forEach(([from, to], index) => edge(st, { name: `side-${index + 1}`, from, to }));
    arrow(st, { name: 'a', from: origin, vec: a, text: 'a', cls: 'curve-b' });
    arrow(st, { name: 'b', from: origin, vec: b, text: 'b', cls: 'curve-b' });
    arrow(st, { name: 'c', from: origin, vec: c, text: 'c', cls: 'curve-b' });
    return finish(st, {
      title: 'A slanted box with three of its edges drawn as arrows a, b and c from one corner',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Three dashed arrows a, b and c start at O. The arrow a is (2, 2, 0), b is (0, 3, 2) and c is (0, 0, 2). The other nine edges of the slanted box that has a, b and c as edges are drawn as solid lines, so every face is a four-sided shape with opposite sides parallel. The picture is not to scale along the x-axis, so the right angles do not look like right angles.',
    });
  },

  // ---- lesson 2: the same box, with its floor, the vector product standing on the floor, and the height ----
  'vector-product-applications-height': () => {
    const { a, b, c } = SHAPES.box;
    const origin = r(0, 0, 0);
    const [ab, ac, bc] = [plus(a, b), plus(a, c), plus(b, c)];
    const abc = plus(ab, c);
    const product = crossProduct(b, c);
    const upright = product.map((entry) => entry / Math.hypot(...product));
    const height = dotProduct(a, upright);
    const st = scene('vector-product-applications-height', { axes: { x: 6, y: 3, z: 3 }, maxUnit: 100, maxH: 560 });
    shadeFace(st, { name: 'floor', corners: [origin, b, bc, c] });
    const sides = [[a, ab], [a, ac], [b, ab], [b, bc], [c, ac], [c, bc], [ab, abc], [ac, abc], [bc, abc]];
    sides.forEach(([from, to], index) => edge(st, { name: `side-${index + 1}`, from, to }));
    arrow(st, { name: 'b', from: origin, vec: b, text: 'b', cls: 'curve-b' });
    arrow(st, { name: 'c', from: origin, vec: c, text: 'c', cls: 'curve-b' });
    arrow(st, { name: 'a', from: origin, vec: a, text: 'a', cls: 'curve-b', t: 0.7 });
    arrow(st, { name: 'product', from: origin, vec: product, text: 'b\u00d7c', cls: 'curve-c', t: 0.8 });
    squareCorner(st, { name: 'product-floor', corner: origin, u: upright, v: r(0, 0, 1), size: 0.35 });
    turn(st, { name: 'phi', centre: origin, u: upright, v: r(0, 1, 0), radius: 0.75, from: 0, to: Math.atan2(a[1], height), text: '\u03c6', textRadius: 1.42 });
    // How far a rises along b x c: a square drop from the tip of a, and a measuring line beside the length it cuts off.
    const reached = upright.map((entry) => height * entry);
    guide(st, { name: 'drop', from: a, vec: reached.map((entry, axis) => entry - a[axis]) });
    squareCorner(st, { name: 'product-drop', corner: reached, u: upright.map((entry) => -entry), v: r(0, 1, 0), size: 0.3 });
    const beside = (point, across) => plus(point, r(0, across, 0));
    edge(st, { name: 'height', from: beside(origin, -0.65), to: beside(reached, -0.65) });
    for (const [name, end] of [['height-start', origin], ['height-end', reached]]) edge(st, { name, from: beside(end, -0.77), to: beside(end, -0.53) });
    words(st, { name: 'height', at: beside(reached, -0.77), text: 'height', dx: -8, dy: -4, anchor: 'end' });
    return finish(st, {
      title: 'The same box with its floor shaded, the vector product of b and c at right angles to the floor, and the height of the box',
      desc: 'The box on a, b and c, with three of its edges drawn as dashed arrows from the origin O. The face on b and c, at the back of the picture, is shaded: it is the floor. A dotted arrow b cross c starts at O and comes straight out from the floor, along the x-axis, with a square mark for the right angle. The angle between this arrow and a is marked phi. A thin dashed line goes from the tip of a to the arrow b cross c and meets it at a right angle. The length from O to that place, measured beside the arrow, is labelled height. The picture is not to scale along the x-axis, so the right angles do not look like right angles.',
    });
  },

  // ---- a question: the volume of a tetrahedron (no answer in the title or description) ----
  'vector-product-applications-tetrahedron': () => tetrahedronFigure('vector-product-applications-tetrahedron', SHAPES.tetrahedron.corners, { x: 3, y: 4, z: 4 }),

  // ---- the exam question: a tetrahedron with five parts (no answer in the title or description) ----
  'vector-product-applications-exam': () => tetrahedronFigure('vector-product-applications-exam', SHAPES.examTetrahedron.corners, { x: 4, y: 4, z: 4 }, { A: [0, -29] }),
};
