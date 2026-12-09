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
import { scene, arrow, edge, mark, finish, r } from '../../alevel/figures/vectors-3d.mjs';

/** The vectors and points each picture shows, written once, so the picture and the page print the same numbers. */
export const SHAPES = {
  box: { a: r(2, 2, 0), b: r(0, 3, 2), c: r(0, 0, 2) },
  tetrahedron: { corners: [r(3, 0, 1), r(2, 3, 3), r(1, 3, 2), r(2, 0, 3)] },
  examTetrahedron: { corners: [r(4, 3, 4), r(4, 0, 3), r(2, 0, 4), r(2, 4, 3)] },
};

const plus = (u, v) => u.map((entry, axis) => entry + v[axis]);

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

  // ---- a question: the volume of a tetrahedron (no answer in the title or description) ----
  'vector-product-applications-tetrahedron': () => tetrahedronFigure('vector-product-applications-tetrahedron', SHAPES.tetrahedron.corners, { x: 3, y: 4, z: 4 }),

  // ---- the exam question: a tetrahedron with five parts (no answer in the title or description) ----
  'vector-product-applications-exam': () => tetrahedronFigure('vector-product-applications-exam', SHAPES.examTetrahedron.corners, { x: 4, y: 4, z: 4 }, { A: [0, -29] }),
};
