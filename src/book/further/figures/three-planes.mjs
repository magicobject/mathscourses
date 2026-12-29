// Figures for the Further Pure "Three equations, three planes" page (src/pages/courses/further-pure/three-planes.html).
//
// Every picture is a static drawing of space made with the A-level course's rule (src/book/alevel/figures/vectors-3d.mjs): the
// y-axis points to the right, the z-axis up, and the x-axis comes towards you, drawn down and to the left. Each plane is drawn
// FROM its equation as a four-sided patch: patchCorners() takes a point of the plane and two directions that lie in it, and the
// outline of the parallelogram is drawn. Each edge carries data-from and data-to, which test-unit/further-three-planes.test.mjs
// reads back and checks against the equation of the plane (every corner must satisfy normal . r = k). A line is drawn as an
// arrow from its equation. No script and no request: plain inline SVG.
//
// The prism and the question figure are built so that the three patches share their long edges exactly: the three lines in which
// the planes meet in pairs run in one direction `along`, and each patch is the strip between two of them. That makes the three
// patches look like the side faces of a triangular prism, which is what the configuration is.
//
// A drawing of space is not to scale along the x-axis and a picture cannot show whether planes that go on for ever meet, so the
// figure that asks a question says so and the equations decide.
import { scene, arrow, edge, mark, finish, r } from '../../alevel/figures/vectors-3d.mjs';
import { patchCorners } from './vector-planes.mjs';

const add = (u, v) => u.map((entry, axis) => entry + v[axis]);
const half = (u, v) => add(u, v).map((entry) => entry / 2);
const halfDifference = (from, to) => to.map((entry, axis) => (entry - from[axis]) / 2);

/** The prism's cross-section: the corners A, B, C where the planes meet in pairs, all drawn at the same place along the edges. */
function prismFaces({ along, a, b, c, reach }) {
  // face 1 holds the lines through A and B, face 2 those through A and C, face 3 those through B and C
  const strip = (from, to) => ({ point: half(from, to), inPlane: [along, halfDifference(from, to)], reach });
  return { first: strip(a, b), second: strip(a, c), third: strip(b, c) };
}

/** The planes each picture shows, written once: normal . r = k, a point of the plane, two directions that lie in it, and how far to draw. */
export const PLANES = {
  // lesson 1: x + y + z = 6, x - y + z = 2, x + y - z = 4 meet at the single point (3, 2, 1)
  point: {
    meetsAt: r(3, 2, 1),
    first: { normal: r(1, 1, 1), k: 6, point: r(3, 2, 1), inPlane: [r(1, -1, 0), r(0, 1, -1)], reach: [1.2, 0.9] },
    second: { normal: r(1, -1, 1), k: 2, point: r(3, 2, 1), inPlane: [r(1, 1, 0), r(0, 1, 1)], reach: [0.9, 1.2] },
    third: { normal: r(1, 1, -1), k: 4, point: r(3, 2, 1), inPlane: [r(1, -1, 0), r(0, 1, 1)], reach: [1, 1] },
  },
  // lesson 3: x + y + z = 3, 2x + y = 3, x + 2y + 3z = 6 share the line (1, 1, 1) + t (1, -2, 1)
  sheaf: {
    line: { point: r(1, 1, 1), direction: r(1, -2, 1) },
    first: { normal: r(1, 1, 1), k: 3, point: r(1, 1, 1), inPlane: [r(1, -2, 1), r(1, -1, 0)], reach: [1.2, 1] },
    second: { normal: r(2, 1, 0), k: 3, point: r(1, 1, 1), inPlane: [r(1, -2, 1), r(0, 0, 1)], reach: [1.2, 1.1] },
    third: { normal: r(1, 2, 3), k: 6, point: r(1, 1, 1), inPlane: [r(1, -2, 1), r(3, 0, -1)], reach: [1.2, 0.7] },
  },
  // lesson 3: the same first two planes, and x + 2y + 3z = 9: three parallel lines, no common point
  prism: (() => {
    const along = r(1, -2, 1);
    const [a, b, c] = [r(1, 1, 1), r(1, -2, 4), r(1, 1, 2)];
    const faces = prismFaces({ along, a, b, c, reach: [0.8, 1] });
    return {
      along,
      corners: { a, b, c },
      first: { normal: r(1, 1, 1), k: 3, ...faces.first },
      second: { normal: r(2, 1, 0), k: 3, ...faces.second },
      third: { normal: r(1, 2, 3), k: 9, ...faces.third },
    };
  })(),
  // lesson 2: x + y + z = 3 and 2x + 2y + 2z = 10 are parallel and different; x - y = 0 cuts both
  twoParallel: {
    first: { normal: r(1, 1, 1), k: 3, point: r(1, 1, 1), inPlane: [r(1, -1, 0), r(0, 1, -1)], reach: [1, 1] },
    second: { normal: r(1, 1, 1), k: 5, point: r(2, 2, 1), inPlane: [r(1, -1, 0), r(0, 1, -1)], reach: [1, 1] },
    cutting: { normal: r(1, -1, 0), k: 0, point: r(1.5, 1.5, 1), inPlane: [r(1, 1, 0), r(0, 0, 1)], reach: [0.8, 1.6] },
  },
  // lesson 2: x + 2y - z = 3, = -1 and = 5 (the middle one written 2x + 4y - 2z = -2, the last -x - 2y + z = -5)
  threeParallel: {
    first: { normal: r(1, 2, -1), k: 3, point: r(0, 1.5, 0), inPlane: [r(2, -1, 0), r(1, 0, 1)], reach: [0.8, 0.8] },
    second: { normal: r(1, 2, -1), k: -1, point: r(0, -0.5, 0), inPlane: [r(2, -1, 0), r(1, 0, 1)], reach: [0.8, 0.8] },
    third: { normal: r(1, 2, -1), k: 5, point: r(0, 2.5, 0), inPlane: [r(2, -1, 0), r(1, 0, 1)], reach: [0.8, 0.8] },
  },
  // lesson 2: x + y + z = 3 twice (once as 2x + 2y + 2z = 6), and x - y = 0 cutting it in a line
  coincident: {
    first: { normal: r(1, 1, 1), k: 3, point: r(1, 1, 1), inPlane: [r(1, -1, 0), r(0, 1, -1)], reach: [1.2, 1] },
    repeated: { normal: r(1, 1, 1), k: 3, point: r(1, 1, 1), inPlane: [r(1, -1, 0), r(0, 1, -1)], reach: [0.6, 0.5] },
    cutting: { normal: r(1, -1, 0), k: 0, point: r(1, 1, 1), inPlane: [r(1, 1, 0), r(0, 0, 1)], reach: [0.8, 1.2] },
  },
  // the question: x - y = 0, x + y + z = 6 and 2x + z = 10 (the figure does not say how they meet)
  which: (() => {
    const along = r(1, 1, -2);
    const [a, b, c] = [r(1, 1, 4), r(3, 3, 4), r(3, -1, 4)];
    const faces = prismFaces({ along, a, b, c, reach: [0.6, 1] });
    return {
      along,
      corners: { a, b, c },
      first: { normal: r(1, -1, 0), k: 0, ...faces.first },
      second: { normal: r(1, 1, 1), k: 6, ...faces.second },
      third: { normal: r(2, 0, 1), k: 10, ...faces.third },
    };
  })(),
};

const along = (point, direction, t) => point.map((entry, axis) => entry + t * direction[axis]);

/** Draw a plane as the outline of its patch. `name` names the four edges (name-1 to name-4). */
function patch(picture, name, plane) {
  const corners = patchCorners(plane);
  corners.forEach((from, index) => edge(picture, { name: `${name}-${index + 1}`, from, to: corners[(index + 1) % 4] }));
}

export const FIGURES = {
  // ---- lesson 1: three planes through one point ----
  'three-planes-point': () => {
    const st = scene('three-planes-point', { axes: { x: 4, y: 3, z: 2 }, maxUnit: 100 });
    patch(st, 'first', PLANES.point.first);
    patch(st, 'second', PLANES.point.second);
    patch(st, 'third', PLANES.point.third);
    mark(st, { name: 'P', at: PLANES.point.meetsAt, text: 'P' });
    return finish(st, {
      title: 'Three planes that meet at a single point P',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Three flat four-sided patches cross each other like the walls and floor of a corner of a room, and all three pass through the one point P at (3, 2, 1). The patches are the planes x + y + z = 6, x - y + z = 2 and x + y - z = 4. No other point lies on all three.',
    });
  },

  // ---- lesson 3: a sheaf, three planes through a line ----
  'three-planes-sheaf': () => {
    const { line } = PLANES.sheaf;
    const st = scene('three-planes-sheaf', { axes: { x: 3, y: 3.6, z: 2 }, maxUnit: 100 });
    patch(st, 'first', PLANES.sheaf.first);
    patch(st, 'second', PLANES.sheaf.second);
    patch(st, 'third', PLANES.sheaf.third);
    arrow(st, { name: 'l', from: along(line.point, line.direction, -1.4), vec: line.direction.map((entry) => entry * 2.8), text: 'l', cls: 'curve-b', t: 0.9 });
    return finish(st, {
      title: 'A sheaf: three planes that all contain one line',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Three flat four-sided patches all pass through the same straight line l, like the pages of a book held open all the way round its spine. They are the planes x + y + z = 3, 2x + y = 3 and x + 2y + 3z = 6. The line l is r = (1, 1, 1) + t (1, -2, 1), and every point of it is on all three planes.',
    });
  },

  // ---- lesson 3: a prism, three planes meeting in pairs in three parallel lines ----
  'three-planes-prism': () => {
    const st = scene('three-planes-prism', { axes: { x: 2, y: 2, z: 4 }, maxUnit: 100 });
    patch(st, 'first', PLANES.prism.first);
    patch(st, 'second', PLANES.prism.second);
    patch(st, 'third', PLANES.prism.third);
    return finish(st, {
      title: 'A prism: three planes that meet in pairs, but never all together',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Three flat four-sided patches are joined along their long edges, like the three sides of a triangular tent or a Toblerone box with open ends. They are the planes x + y + z = 3, 2x + y = 3 and x + 2y + 3z = 9. Each pair of planes meets in a line, and the three lines run in the same direction, so no point is on all three planes.',
    });
  },

  // ---- lesson 2: two parallel planes and a third that cuts both ----
  'three-planes-two-parallel': () => {
    const st = scene('three-planes-two-parallel', { axes: { x: 3, y: 3, z: 2 }, maxUnit: 100 });
    patch(st, 'first', PLANES.twoParallel.first);
    patch(st, 'second', PLANES.twoParallel.second);
    patch(st, 'cutting', PLANES.twoParallel.cutting);
    return finish(st, {
      title: 'Two parallel planes and a third plane that cuts both',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Two flat patches lie side by side and never meet: the planes x + y + z = 3 and 2x + 2y + 2z = 10, which is x + y + z = 5. A third patch, the plane x - y = 0, slices through both of them in two separate parallel lines. No point is on all three planes.',
    });
  },

  // ---- lesson 2: three parallel planes ----
  'three-planes-three-parallel': () => {
    const st = scene('three-planes-three-parallel', { axes: { x: 2, y: 3, z: 2 }, maxUnit: 100 });
    patch(st, 'first', PLANES.threeParallel.first);
    patch(st, 'second', PLANES.threeParallel.second);
    patch(st, 'third', PLANES.threeParallel.third);
    return finish(st, {
      title: 'Three parallel planes, like sheets of paper in a stack',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Three flat four-sided patches lie one behind another, all facing the same way and never meeting. They are the planes x + 2y - z = -1, x + 2y - z = 3 and x + 2y - z = 5. No point is on all three planes.',
    });
  },

  // ---- lesson 2: two planes that are the same plane, and a third that cuts them ----
  'three-planes-coincident': () => {
    const st = scene('three-planes-coincident', { axes: { x: 3, y: 3, z: 2 }, maxUnit: 100 });
    patch(st, 'first', PLANES.coincident.first);
    patch(st, 'repeated', PLANES.coincident.repeated);
    patch(st, 'cutting', PLANES.coincident.cutting);
    return finish(st, {
      title: 'Two equations for the same plane, and a third plane that cuts it',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A large flat patch of the plane x + y + z = 3 is drawn, with a smaller patch drawn on top of it for the second equation 2x + 2y + 2z = 6, which is the same plane. A third patch, the plane x - y = 0, cuts through them along one straight line. Every point of that line is on all three planes.',
    });
  },

  // ---- a question: how do these three planes meet? (no answer in the title or description) ----
  'three-planes-which': () => {
    const st = scene('three-planes-which', { axes: { x: 3, y: 3, z: 5 }, maxUnit: 100 });
    patch(st, 'first', PLANES.which.first);
    patch(st, 'second', PLANES.which.second);
    patch(st, 'third', PLANES.which.third);
    return finish(st, {
      title: 'Three flat planes in three dimensions',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Three flat four-sided patches are drawn, each part of a plane that goes on for ever past its edges. A drawing of space cannot show whether such planes share a point, a line or nothing, because the picture is not to scale along the x-axis and only a small piece of each plane is shown, so the equations are needed to decide.',
    });
  },
};
