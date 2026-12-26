// A flat shape folded along its dashed line, for "do the two halves match?" (the same shapes and lines as {mirror:...}).
// One part stays still, the other is turned over onto it. Where it lands is worked out from the shape's own corners, so the
// picture cannot say that halves match when they do not. Returns { body, width, height, title, desc }.
import { FLAT, flatPoints } from '../../../public/js/ks1-shapes.mjs';

const CENTRE = 55;
/** For each line: `side` is above zero on the part that is folded over, and `over` turns a point over the line. */
const LINES = {
  down: { ends: [[55, 4], [55, 106]], side: ([x]) => CENTRE - x, over: ([x, y]) => [2 * CENTRE - x, y] },
  across: { ends: [[4, 55], [106, 55]], side: ([, y]) => CENTRE - y, over: ([x, y]) => [x, 2 * CENTRE - y] },
  slant: { ends: [[8, 8], [102, 102]], side: ([x, y]) => x - y, over: ([x, y]) => [y, x] },
};

/** The part of a polygon where `side` is zero or more. */
function partWhere(side, points) {
  return points.flatMap((point, i) => {
    const next = points[(i + 1) % points.length];
    const [here, there] = [side(point), side(next)];
    const kept = here >= 0 ? [point] : [];
    if (here * there < 0) { const share = here / (here - there); kept.push([0, 1].map((axis) => point[axis] + share * (next[axis] - point[axis]))); }
    return kept;
  });
}

const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01;
const everyIn = (some, others) => some.every((point) => others.some((other) => near(point, other)));

/** Does the folded part land exactly on the other part? */
export function foldMatches(name, direction) {
  const { side, over } = LINES[direction];
  const points = flatPoints(name, CENTRE, CENTRE);
  const still = partWhere((point) => -side(point), points);
  const folded = partWhere(side, points).map(over);
  return everyIn(still, folded) && everyIn(folded, still);
}

export function foldShapes(name, direction) {
  if (!Object.hasOwn(LINES, direction) || !Object.hasOwn(FLAT, name) || name === 'circle') throw new Error(`fold: cannot fold "${name}" with the line "${direction}"`);
  const { ends: [[x1, y1], [x2, y2]], side, over } = LINES[direction];
  const points = flatPoints(name, CENTRE, CENTRE);
  const still = partWhere((point) => -side(point), points);
  const lifted = partWhere(side, points);
  const poly = (cls, list) => `<polygon class="${cls}" points="${list.map((point) => point.map((value) => value.toFixed(1)).join(',')).join(' ')}"/>`;
  const line = `<line class="ks1-mirror" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const matches = foldMatches(name, direction);
  return {
    body: poly('ks1-shape-line', lifted) + poly('ks1-shape', still) + poly('ks1-shape ks1-shape-top', lifted.map(over)) + line,
    width: 110, height: 110, title: 'A folded shape',
    desc: `The shape is folded along the line. Dashes show where the folded part was. ${matches ? 'It sits on the other part, edge on edge.' : 'It does not sit on the other part. The corners do not meet.'}`,
  };
}
