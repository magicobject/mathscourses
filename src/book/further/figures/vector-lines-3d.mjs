// Figures for the Further Pure "Lines in 3-D" page (src/pages/courses/further-pure/vector-lines-3d.html).
//
// Every picture is a static drawing of space made with the A-level course's rule (src/book/alevel/figures/vectors-3d.mjs): the
// y-axis points to the right, the z-axis up, and the x-axis comes towards you, drawn down and to the left. A line is drawn FROM its
// equation: lineArrow() draws the part of r = a + t d between two values of t, so the picture cannot disagree with the numbers.
// Each arrow carries data-from and data-vec, which test-unit/further-vector-lines-3d.test.mjs reads back and compares with the
// lines in LINES (and the page prints the same lines). No script and no request: plain inline SVG.
//
// A drawing of space is not to scale along the x-axis and right angles do not look like right angles. Two lines that look as if they
// cross in a drawing may or may not meet: the figures that ask a question say so, and the answer always comes from the algebra.
import { scene, arrow, guide, mark, finish, r } from '../../alevel/figures/vectors-3d.mjs';

/** The lines each picture shows, written once: { point, direction } is the line r = point + t direction. */
export const LINES = {
  line: { point: r(1, 1, 1), direction: r(1, 2, 1), steps: 1 },
  meet: {
    first: { point: r(1, 2, 3), direction: r(2, 1, -1) },
    second: { point: r(4, 5, 2), direction: r(1, -1, -1) },
    meetsAt: r(5, 4, 1),
  },
  skew: {
    first: { point: r(1, 2, 3), direction: r(2, 1, -1) },
    second: { point: r(4, 5, 0), direction: r(1, -1, -1) },
    gapFrom: r(5, 4, -1),
    gapHeight: 2,
  },
  which: {
    first: { point: r(1, 2, 0), direction: r(1, 0, 1) },
    second: { point: r(0, 1, 2), direction: r(1, 1, 0) },
  },
  angle: {
    first: { point: r(4, 0, 2), direction: r(-2, 1, 0) },
    second: { point: r(3, 0, 1), direction: r(-1, 1, 1) },
    crossAt: r(2, 1, 2),
  },
};

const along = (point, direction, t) => point.map((entry, axis) => entry + t * direction[axis]);

/** The part of the line r = point + t direction from t = from to t = to, as an arrow (so it also shows which way t increases). */
function lineArrow(picture, { name, line, from, to, text = '', at = 0.5 }) {
  const start = along(line.point, line.direction, from);
  const vec = line.direction.map((entry) => entry * (to - from));
  arrow(picture, { name, from: start, vec, text, cls: 'curve', t: at });
}

export const FIGURES = {
  // ---- lesson 1: a point, a direction and a parameter ----
  'vector-lines-3d-line': () => {
    const { point, direction, steps } = LINES.line;
    const st = scene('vector-lines-3d-line', { axes: { x: 2, y: 4, z: 2 }, maxUnit: 120 });
    arrow(st, { name: 'a', from: r(0, 0, 0), vec: point, text: 'a', cls: 'curve-b' });
    lineArrow(st, { name: 'l', line: LINES.line, from: -0.5, to: 1.5, text: 'l', at: 0.9 });
    mark(st, { name: 'A', at: point, text: 'A' });
    mark(st, { name: 'R', at: along(point, direction, steps), text: 'R' });
    return finish(st, {
      title: 'A line through the point A in the direction d, and the point R one step d along it',
      desc: 'Three axes meet at the origin O, (0, 0, 0). A dashed arrow a goes from O to the point A at (1, 1, 1). A solid line l passes through A and points up and to the right, with a step of 1 along the x-axis, 2 along the y-axis and 1 up. The point R, at (2, 3, 2), is one step of the direction d = (1, 2, 1) from A along the line.',
    });
  },

  // ---- lesson 4: two lines that meet at a point ----
  'vector-lines-3d-meet': () => {
    const st = scene('vector-lines-3d-meet', { axes: { x: 6, y: 5, z: 3 } });
    lineArrow(st, { name: 'l1', line: LINES.meet.first, from: -0.5, to: 2.5, text: 'l_1', at: 0.15 });
    lineArrow(st, { name: 'l2', line: LINES.meet.second, from: -0.5, to: 2, text: 'l_2', at: 0.15 });
    mark(st, { name: 'P', at: LINES.meet.meetsAt, text: 'P' });
    return finish(st, {
      title: 'Two lines that cross at the point P',
      desc: 'Two straight lines, l 1 and l 2, in three dimensions. They cross at the point P. Each arrow points the way its parameter increases. The line l 1 is r = (1, 2, 3) + lambda times (2, 1, -1). The line l 2 is r = (4, 5, 2) + mu times (1, -1, -1).',
    });
  },

  // ---- lesson 4: two skew lines (the worked example) ----
  'vector-lines-3d-skew': () => {
    const st = scene('vector-lines-3d-skew', { axes: { x: 6, y: 5, z: 3 } });
    lineArrow(st, { name: 'l1', line: LINES.skew.first, from: -0.5, to: 2.5, text: 'l_1', at: 0.15 });
    lineArrow(st, { name: 'l2', line: LINES.skew.second, from: -0.5, to: 2, text: 'l_2', at: 0.15 });
    guide(st, { name: 'gap', from: LINES.skew.gapFrom, vec: r(0, 0, LINES.skew.gapHeight), text: String(LINES.skew.gapHeight) });
    return finish(st, {
      title: 'Two skew lines, one passing over the other',
      desc: 'Two straight lines, l 1 and l 2, in three dimensions. They look as if they cross, but at the place where they pass each other, above the point (5, 4) in the floor, l 1 is 2 units above l 2. A short dashed line marks that gap. The lines never meet and are not parallel. The line l 1 is r = (1, 2, 3) + lambda times (2, 1, -1). The line l 2 is r = (4, 5, 0) + mu times (1, -1, -1).',
    });
  },

  // ---- a question: do the lines meet? (no answer in the title or description) ----
  'vector-lines-3d-which': () => {
    const st = scene('vector-lines-3d-which', { axes: { x: 2, y: 4, z: 3 }, maxUnit: 140 });
    lineArrow(st, { name: 'l1', line: LINES.which.first, from: -0.5, to: 2.5, text: 'l_1', at: 0.9 });
    lineArrow(st, { name: 'l2', line: LINES.which.second, from: -0.5, to: 2.5, text: 'l_2', at: 0.9 });
    return finish(st, {
      title: 'Two straight lines in three dimensions',
      desc: 'Three axes meet at the origin O, (0, 0, 0). Two straight lines, l 1 and l 2, are drawn with arrows showing the way their parameters increase. A drawing of space cannot show whether two lines meet, so the equations are needed to decide.',
    });
  },

  // ---- a question: which vectors give the angle? (no answer in the title or description) ----
  'vector-lines-3d-angle': () => {
    const st = scene('vector-lines-3d-angle', { axes: { x: 4, y: 4, z: 3 }, maxUnit: 130 });
    lineArrow(st, { name: 'l1', line: LINES.angle.first, from: -0.5, to: 1.5, text: 'l_1', at: 0.15 });
    lineArrow(st, { name: 'l2', line: LINES.angle.second, from: -0.5, to: 1.5, text: 'l_2', at: 0.15 });
    mark(st, { name: 'P', at: LINES.angle.crossAt, text: 'P' });
    return finish(st, {
      title: 'Two lines that cross at a point P',
      desc: 'Two straight lines, l 1 and l 2, in three dimensions, drawn with arrows showing the way their parameters increase. They cross at the point P at (2, 1, 2). The picture is not to scale along the x-axis.',
    });
  },
};
