// Figures for the Further Pure "Congruences" page (src/pages/courses/further-pure/modular-arithmetic.html).
//
// One lesson picture, drawn for lesson 2: the powers of 3 modulo 7 go round a cycle of six remainders. Six circles sit on a ring,
// each holding the remainder of the power 3^k modulo 7, and an arrow joins each circle to the next power. The remainders are not
// typed in: they are worked out here, by multiplying by the base and reducing, and the unit test checks them against its own
// independent version. The label beside each circle gives the power k that reaches it, and the first circle is also reached at k = 6,
// when the cycle comes back to 1.
import { plane } from '../../alevel/figure-lib.mjs';

export const CYCLE_BASE = 3;
export const CYCLE_MODULUS = 7;

/** The remainders of base^0, base^1, base^2 ... modulo the modulus, up to (not including) the power that returns to base^0. */
export function powerCycle(base, modulus) {
  const remainders = [];
  let current = 1;
  do {
    remainders.push(current);
    current = (current * base) % modulus;
  } while (current !== 1);
  return remainders;
}

const CENTRE_X = 360;
const CENTRE_Y = 225;
const RING_RADIUS = 130; // from the middle of the picture to the middle of each circle
const CIRCLE_RADIUS = 34;
const GAP_AT_ENDS = 7; // an arrow stops this far short of each circle
const ARROWHEAD_LENGTH = 15;
const ARROWHEAD_HALF_WIDTH = 7;

const cycleSvg = () => {
  const graph = plane({ width: 720, height: 440, axes: false, grid: false, ticks: false });
  const remainders = powerCycle(CYCLE_BASE, CYCLE_MODULUS);
  const count = remainders.length;
  // the first circle is at the top, and the powers go clockwise round the ring
  const centres = remainders.map((_, index) => {
    const angle = (-90 + (360 * index) / count) * (Math.PI / 180);
    return { x: CENTRE_X + RING_RADIUS * Math.cos(angle), y: CENTRE_Y + RING_RADIUS * Math.sin(angle), cos: Math.cos(angle) };
  });
  centres.forEach((from, index) => {
    const to = centres[(index + 1) % count];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const unitX = (to.x - from.x) / length;
    const unitY = (to.y - from.y) / length;
    const startX = from.x + unitX * (CIRCLE_RADIUS + GAP_AT_ENDS);
    const startY = from.y + unitY * (CIRCLE_RADIUS + GAP_AT_ENDS);
    const tipX = to.x - unitX * (CIRCLE_RADIUS + GAP_AT_ENDS);
    const tipY = to.y - unitY * (CIRCLE_RADIUS + GAP_AT_ENDS);
    const baseX = tipX - unitX * ARROWHEAD_LENGTH;
    const baseY = tipY - unitY * ARROWHEAD_LENGTH;
    graph.raw(`<line class="line" x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${baseX.toFixed(1)}" y2="${baseY.toFixed(1)}"/>`);
    graph.raw(`<polygon class="arrowhead" points="${tipX.toFixed(1)},${tipY.toFixed(1)} ${(baseX - unitY * ARROWHEAD_HALF_WIDTH).toFixed(1)},${(baseY + unitX * ARROWHEAD_HALF_WIDTH).toFixed(1)} ${(baseX + unitY * ARROWHEAD_HALF_WIDTH).toFixed(1)},${(baseY - unitX * ARROWHEAD_HALF_WIDTH).toFixed(1)}"/>`);
  });
  remainders.forEach((remainder, index) => {
    const { x, y, cos } = centres[index];
    graph.raw(`<circle class="box" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${CIRCLE_RADIUS}"/>`);
    graph.note(x, y + 10, String(remainder), { cls: 'big', anchor: 'middle' });
    const words = index === 0 ? `k = 0 or ${count}` : `k = ${index}`;
    if (index === 0) graph.note(x, y - CIRCLE_RADIUS - 24, words, { anchor: 'middle' });
    else if (Math.abs(cos) < 0.01) graph.note(x, y + CIRCLE_RADIUS + 38, words, { anchor: 'middle' });
    else if (cos > 0) graph.note(x + CIRCLE_RADIUS + 16, y + 8, words, { anchor: 'start' });
    else graph.note(x - CIRCLE_RADIUS - 16, y + 8, words, { anchor: 'end' });
  });
  return graph.svg({
    id: 'modular-arithmetic-cycle',
    title: 'The powers of 3 modulo 7 go round a cycle of six remainders',
    desc: 'Six circles sit on a ring, with an arrow from each to the next, going clockwise. Starting at the top, the circles hold the remainders 1, 3, 2, 6, 4 and 5. Beside each circle is the power of 3 that gives it, from k equals 1 to k equals 5, and the top circle is marked k equals 0 or 6, because the arrow from the last circle leads back to it.',
  });
};

export const FIGURES = {
  // ---- lesson 2: the powers of 3 modulo 7 ----
  'modular-arithmetic-cycle': cycleSvg,
};
