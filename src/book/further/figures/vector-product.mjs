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
import { scene, arrow, edge, mark, finish, r } from '../../alevel/figures/vectors-3d.mjs';

/** The vectors and points each picture shows, written once, so the picture and the page print the same numbers. */
export const SHAPES = {
  direction: { a: r(2, 0, 0), b: r(0, 2, 1), product: r(0, -2, 4) },
  parallelogram: { a: r(2, 1, 2), b: r(2, -1, 0) },
  plane: { corners: [r(2, 0, 0), r(0, 2, 0), r(0, 0, 1)], normal: r(1, 1, 2) },
  triangle: { corners: [r(0, 1, 0), r(2, -1, 3), r(3, 3, 2)] },
};

const plus = (u, v) => u.map((entry, axis) => entry + v[axis]);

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
