// Figures for the Further Pure "Congruences" page (src/pages/courses/further-pure/modular-arithmetic.html).
//
// Lesson 1: the numbers congruent to 5 modulo 7 on a number line, 7 apart. Lesson 2: the powers of 3 modulo 7 go round a cycle of six remainders. Six circles sit on a ring,
// each holding the remainder of the power 3^k modulo 7, and an arrow joins each circle to the next power. The remainders are not
// typed in: they are worked out here, by multiplying by the base and reducing, and the unit test checks them against its own
// independent version. The label beside each circle gives the power k that reaches it, and the first circle is also reached at k = 6,
// when the cycle comes back to 1.
import { plane } from '../../alevel/figure-lib.mjs';
import { ringCentres, ringArrow } from '../ring-layout.mjs';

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

const cycleSvg = () => {
  const graph = plane({ width: 720, height: 440, axes: false, grid: false, ticks: false });
  const remainders = powerCycle(CYCLE_BASE, CYCLE_MODULUS);
  const count = remainders.length;
  // the first circle is at the top, and the powers go clockwise round the ring
  const centres = ringCentres(count, { centreX: CENTRE_X, centreY: CENTRE_Y, ringRadius: RING_RADIUS });
  centres.forEach((centre, index) => graph.raw(ringArrow(centre, centres[(index + 1) % count], { clearance: CIRCLE_RADIUS + GAP_AT_ENDS })));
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

/** Lesson 1: the numbers from "from" to "to" that are congruent to the remainder. */
export const CONGRUENT = Object.freeze({ modulus: 7, remainder: 5, from: -23, to: 20 });
export const congruentNumbers = ({ modulus, remainder, from, to } = CONGRUENT) => Array.from({ length: to - from + 1 }, (_, index) => from + index).filter((value) => (value - remainder) % modulus === 0);

const congruentSvg = () => {
  const { modulus, remainder, from, to } = CONGRUENT;
  const graph = plane({ width: 540, height: 250, left: 0, right: 0, top: 0, bottom: 0, axes: false, grid: false, ticks: false });
  const X = (value) => 30 + (value - from) * 11.6;
  const y = 125;
  graph.raw(`<line class="line" x1="6" y1="${y}" x2="534" y2="${y}"/>`);
  for (let value = from; value <= to; value += 1) graph.raw(`<line class="tick" x1="${X(value).toFixed(1)}" y1="${y - 6}" x2="${X(value).toFixed(1)}" y2="${y + 6}"/>`);
  const marked = congruentNumbers();
  marked.slice(1).forEach((value, index) => {
    const [x1, x2, arcY] = [X(marked[index]) + 5, X(value) - 5, y - 18];
    const middle = (x1 + x2) / 2;
    const length = Math.hypot(x2 - middle, 52);
    const [unitX, unitY] = [(x2 - middle) / length, 52 / length];
    const [neckX, neckY] = [x2 - 12 * unitX, arcY - 12 * unitY];
    graph.raw(`<path class="line" fill="none" data-jump="${value - marked[index]}" d="M${x1.toFixed(1)} ${arcY} Q${middle.toFixed(1)} ${arcY - 52} ${neckX.toFixed(1)} ${neckY.toFixed(1)}"/>`);
    graph.raw(`<polygon class="arrowhead" points="${x2.toFixed(1)},${arcY} ${(neckX - 6 * unitY).toFixed(1)},${(neckY + 6 * unitX).toFixed(1)} ${(neckX + 6 * unitY).toFixed(1)},${(neckY - 6 * unitX).toFixed(1)}"/>`);
    graph.note(middle, 62, `+${modulus}`, { anchor: 'middle' });
  });
  for (const value of marked) {
    graph.raw(`<circle class="pt" data-number="${value}" cx="${X(value).toFixed(1)}" cy="${y}" r="7"/>`);
    if (value === remainder) graph.raw(`<circle class="line" fill="none" cx="${X(value).toFixed(1)}" cy="${y}" r="14"/>`);
    graph.note(X(value), y + 47, String(value), { anchor: 'middle' });
  }
  graph.raw(`<path class="line" fill="none" data-bracket="0,${modulus - 1}" d="M${X(0).toFixed(1)} ${y + 61} v12 H${X(modulus - 1).toFixed(1)} v-12"/>`);
  graph.note(X((modulus - 1) / 2), y + 107, `0 to ${modulus - 1}: the remainders`, { anchor: 'middle' });
  return graph.svg({
    id: 'modular-arithmetic-same-remainder',
    title: 'A number line with the numbers that are congruent to 5 modulo 7, each 7 more than the one before',
    desc: `A number line from ${from} to ${to}, with a tick at every whole number. There are dots at ${marked.slice(0, -1).join(', ')} and ${marked.at(-1)}. A curved arrow labelled +7 goes from each dot to the next. A bracket under the line covers the numbers from 0 to 6 and is labelled: 0 to 6: the remainders. The dot at 5 is the only one inside the bracket, and it has a ring round it.`,
  });
};

export const FIGURES = {
  // ---- lesson 1: the same place modulo 7 ----
  'modular-arithmetic-same-remainder': congruentSvg,
  // ---- lesson 2: the powers of 3 modulo 7 ----
  'modular-arithmetic-cycle': cycleSvg,
};
