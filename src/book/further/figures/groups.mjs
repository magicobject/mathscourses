// Figures for the Further Pure "Groups" page (src/pages/courses/further-pure/groups.html).
//
// Lesson 5: the multiples of 3 and of 6 modulo 16, joined up round a ring. Lesson 6: the six symmetries of the triangle, and two rows of triangles that show why rs = sr^2. Row 1 starts, reflects, then turns. Row 2
// starts, turns twice, then reflects. The corner numbers are not typed in: each move is applied to the corners here, and the unit
// test checks them against its own independent version. Both rows must end the same way, or the build stops.
//
// movesPicture() draws the rows, and figures/subgroups-isomorphism.mjs uses it for the same picture of a square.
import { plane } from '../../alevel/figure-lib.mjs';
import { ringCentres, ringArrow } from '../ring-layout.mjs';

/** Which corner (1, 2 or 3) sits at each place of the triangle. */
export const START = { highest: 1, left: 2, right: 3 };
/** Turn by 120 degrees anticlockwise: the corner at the highest place goes to the left, left goes to the right, right goes to the highest. */
export const turn = (corners) => ({ highest: corners.right, left: corners.highest, right: corners.left });
/** Reflect in the vertical line through the highest place: left and right swap. */
export const reflect = (corners) => ({ highest: corners.highest, left: corners.right, right: corners.left });

const afterReflecting = reflect(START);
const afterTurningTwice = turn(turn(START));
/** The three pictures of each row, and the name of the move on each arrow. */
export const ROWS = [
  { corners: [START, afterReflecting, turn(afterReflecting)], moves: ['s', 'r'] },
  { corners: [START, afterTurningTwice, reflect(afterTurningTwice)], moves: ['r\u00b2', 's'] },
];

const COLUMN_X = [105, 360, 615];
const ROW_Y = [130, 385];
const CORNER_RADIUS = 78; // from the centre of a shape to each corner
const LABEL_RADIUS = 104; // from the centre to the middle of each corner number
const ARROW_START = 96; // how far from the centre of a shape its arrow starts, and how far short of the next it stops
const ARROWHEAD_LENGTH = 15;
const ARROWHEAD_HALF_WIDTH = 7;

/** The point at a distance from a centre, at an angle in degrees measured clockwise from the right (the screen's y runs down). */
const pointAt = (centreX, centreY, radius, degrees) => {
  const angle = (degrees * Math.PI) / 180;
  return [centreX + radius * Math.cos(angle), centreY + radius * Math.sin(angle)].map((value) => Number(value.toFixed(1)));
};

/**
 * Rows of three shapes with numbered corners, joined by arrows that name the moves. A dotted mirror line crosses a shape that is
 * about to be reflected (a move called "s").
 * placeAngles: the angle of each place, going round the shape. mirrorAngles: the angles of the two ends of the mirror line.
 */
export function movesPicture({ rows, placeAngles, mirrorAngles, mirrorRadius, id, title, desc }) {
  if (JSON.stringify(rows[0].corners.at(-1)) !== JSON.stringify(rows[1].corners.at(-1))) throw new Error(`${id}: the two rows must end with the corners in the same places`);
  const graph = plane({ width: 720, height: 490, axes: false, grid: false, ticks: false });
  rows.forEach(({ corners, moves }, row) => {
    corners.forEach((cornerAtPlace, column) => {
      const [x, y] = [COLUMN_X[column], ROW_Y[row]];
      const outline = Object.values(placeAngles).map((degrees) => pointAt(x, y, CORNER_RADIUS, degrees).join(',')).join(' ');
      graph.raw(`<polygon class="shade" points="${outline}"/><polygon class="line" points="${outline}"/>`);
      if (moves[column] === 's') {
        const [[x1, y1], [x2, y2]] = mirrorAngles.map((degrees, end) => pointAt(x, y, mirrorRadius[end], degrees));
        graph.raw(`<line class="guide-dot" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`);
      }
      for (const [place, degrees] of Object.entries(placeAngles)) {
        const [labelX, labelY] = pointAt(x, y, LABEL_RADIUS, degrees);
        graph.note(labelX, labelY + 10, String(cornerAtPlace[place]), { cls: 'big', anchor: 'middle' });
      }
    });
    moves.forEach((move, column) => {
      const y = ROW_Y[row] - 10;
      const [from, tip] = [COLUMN_X[column] + ARROW_START, COLUMN_X[column + 1] - ARROW_START];
      const neck = tip - ARROWHEAD_LENGTH;
      graph.raw(`<line class="line" x1="${from}" y1="${y}" x2="${neck}" y2="${y}"/>`);
      graph.raw(`<polygon class="arrowhead" points="${tip},${y} ${neck},${y - ARROWHEAD_HALF_WIDTH} ${neck},${y + ARROWHEAD_HALF_WIDTH}"/>`);
      graph.note((from + tip) / 2, y - 18, move, { cls: 'big alt', anchor: 'middle' });
    });
  });
  return graph.svg({ id, title, desc });
}

/** Lesson 5: the multiples of a number modulo 16, starting from 0 and stopping before 0 comes again. */
export const RING_MODULUS = 16;
export function multiplesFromZero(step, modulus = RING_MODULUS) {
  const reached = [0];
  while ((reached.at(-1) + step) % modulus !== 0) reached.push((reached.at(-1) + step) % modulus);
  return reached;
}

/** The numbers 0 to 15 round a ring, with an arrow from each multiple of the step to the next. A number that is never reached has a dashed circle. */
function ringPicture(step, { id, words, title, desc }) {
  const radius = 23;
  const graph = plane({ width: 540, height: 535, left: 0, right: 0, top: 0, bottom: 0, axes: false, grid: false, ticks: false });
  const centres = ringCentres(RING_MODULUS, { centreX: 270, centreY: 245, ringRadius: 212 });
  const reached = multiplesFromZero(step);
  reached.forEach((value, index) => {
    const next = reached[(index + 1) % reached.length];
    graph.raw(ringArrow(centres[value], centres[next], { clearance: radius + 7, headLength: 13, headHalfWidth: 6, data: ` data-from-to="${value},${next}"` }));
  });
  centres.forEach(({ x, y }, value) => {
    const place = `cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius}"`;
    const isReached = reached.includes(value);
    graph.raw(isReached ? `<circle class="shade" ${place}/><circle class="line" fill="none" data-reached="${value}" ${place}/>` : `<circle class="guide" data-missed="${value}" ${place}/>`);
    graph.note(x, y + 9, String(value), { anchor: 'middle' });
  });
  graph.note(270, 518, words, { anchor: 'middle' });
  return graph.svg({ id, title, desc });
}

/** Lesson 6: where the corners are after each of the six symmetries. In a product the right-hand one is done first, so sr is r, then s. */
export const SYMMETRIES = [
  ['e', START], ['r', turn(START)], ['r^2', turn(turn(START))],
  ['s', reflect(START)], ['sr', reflect(turn(START))], ['sr^2', reflect(turn(turn(START)))],
].map(([name, corners]) => ({ name, corners }));

function symmetriesPicture() {
  const placeAngles = { highest: -90, left: 150, right: 30 };
  const [radius, labelRadius] = [56, 82];
  const graph = plane({ width: 540, height: 440, left: 0, right: 0, top: 0, bottom: 0, axes: false, grid: false, ticks: false });
  SYMMETRIES.forEach(({ name, corners }, index) => {
    const [x, y] = [90 + 180 * (index % 3), 100 + 226 * Math.floor(index / 3)];
    const outline = Object.values(placeAngles).map((degrees) => pointAt(x, y, radius, degrees).join(',')).join(' ');
    graph.raw(`<polygon class="shade" points="${outline}"/><polygon class="line" points="${outline}"/>`);
    if (index === 0) {
      // the two moves the names stand for: the mirror line of s, and the turn r of 120 degrees anticlockwise
      graph.raw(`<line class="guide-dot" x1="${x}" y1="${y - radius}" x2="${x}" y2="${y + 46}"/>`);
      const arc = Array.from({ length: 25 }, (_, step) => pointAt(x, y, 72, -112 - (64 * step) / 24).join(' '));
      graph.raw(`<path class="line" fill="none" d="M${arc.join(' L')}"/><polygon class="arrowhead" points="${pointAt(x, y, 72, -188).join(',')} ${pointAt(x, y, 65, -176).join(',')} ${pointAt(x, y, 79, -176).join(',')}"/>`);
    }
    for (const [place, degrees] of Object.entries(placeAngles)) {
      const [labelX, labelY] = pointAt(x, y, labelRadius, degrees);
      graph.note(labelX, labelY + 10, String(corners[place]), { cls: 'big', anchor: 'middle' });
    }
    graph.note(x, y + 99, name, { cls: 'big alt', anchor: 'middle' });
  });
  const spoken = { e: 'e', r: 'r', 'r^2': 'r squared', s: 's', sr: 'sr', 'sr^2': 's r squared' };
  return graph.svg({
    id: 'groups-six-symmetries',
    title: 'Six triangles that show where the corners 1, 2 and 3 are after each of the six symmetries',
    desc: `Six triangles in two rows of three, each with its name under it. ${SYMMETRIES.map(({ name, corners }) => `${spoken[name]}: ${inWords(corners)}.`).join(' ')} The first triangle also has a dotted vertical mirror line through its highest corner and a curved arrow that turns anticlockwise from the highest corner towards the left one. No two of the six triangles have the corners in the same places.`,
  });
}

const inWords = ({ highest, left, right }) => `${highest} is highest, ${left} is at the left and ${right} is at the right`;

export const FIGURES = {
  // ---- lesson 5: one element that reaches every element, and one that does not ----
  'groups-ring-3': () => ringPicture(3, {
    id: 'groups-ring-3',
    words: '3 reaches all 16: a generator',
    title: 'The numbers 0 to 15 round a ring, with arrows that add 3 modulo 16 and pass through every number',
    desc: `Sixteen circles round a ring hold the numbers 0 to 15, going clockwise from 0 at the highest place. Arrows go from each multiple of 3 to the next: ${multiplesFromZero(3).join(', ')}, and back to 0. Every circle is shaded, because every number is reached. Under the ring is written: 3 reaches all 16: a generator.`,
  }),
  'groups-ring-6': () => ringPicture(6, {
    id: 'groups-ring-6',
    words: '6 reaches only the even numbers',
    title: 'The same ring of numbers 0 to 15, with arrows that add 6 modulo 16 and pass through only half of them',
    desc: `Sixteen circles round a ring hold the numbers 0 to 15, going clockwise from 0 at the highest place. Arrows go from each multiple of 6 to the next: ${multiplesFromZero(6).join(', ')}, and back to 0. The eight even numbers are in shaded circles. The eight odd numbers are in dashed circles with no arrows, because they are never reached. Under the ring is written: 6 reaches only the even numbers.`,
  }),
  // ---- lesson 6: the six symmetries ----
  'groups-six-symmetries': symmetriesPicture,
  // ---- lesson 6: reflect then turn, against turn twice then reflect ----
  'groups-triangle-moves': () => movesPicture({
    rows: ROWS,
    placeAngles: { highest: -90, left: 150, right: 30 },
    mirrorAngles: [-90, 90],
    mirrorRadius: [CORNER_RADIUS, 61],
    id: 'groups-triangle-moves',
    title: 'Two ways to move a triangle that end with the corners in the same places',
    desc: `Two rows of three triangles with numbered corners, joined by arrows. Both rows start with the same triangle: ${inWords(START)}. In row 1 the first arrow is the reflection s: ${inWords(ROWS[0].corners[1])}. The second arrow is the turn r: ${inWords(ROWS[0].corners[2])}. In row 2 the first arrow is two turns, r squared: ${inWords(ROWS[1].corners[1])}. The second arrow is the reflection s: ${inWords(ROWS[1].corners[2])}. The last triangles of the two rows match.`,
  }),
};
