// Figures for the Potential energy and conservation of energy topic page
// (src/pages/courses/further-mechanics/conservation-of-energy.html). Every figure is drawn by forceDiagram(),
// inclinedPlane() (src/book/mech/figure-lib.mjs, re-exported by the Further Mechanics figure library) energyBars()
// (src/book/fmech/figure-lib.mjs) or pendulumFigure() below from the numbers it shows, so a picture cannot disagree with the working on the page.
// A force is a solid arrow and the way the body moves is a dashed arrow, so the two are never mistaken for each other.
// A figure on a question carries only the question's given values: no title or description gives an answer.
import { forceDiagram, inclinedPlane, energyBars } from '../figure-lib.mjs';
import { angleArc, arrowSvg, curveThrough, dimension, dot, fmt, guideLine, namedArrow, pointAlong, polygonOf, sketch, solidLine, surface, toDegrees, words } from '../figure-parts.mjs';

const weight = { label: 'mg', angle: 270 };
const moves = (label, angle, frame = 'page') => ({ label, angle, kind: 'motion', length: 1.1, frame });

/** Lesson 4's pendulum: the length of the string in metres and the angle it is released at, from the downward vertical. */
export const PENDULUM = Object.freeze({ length: 0.8, angle: 60 });

/** The pendulum at release and at its lowest point, to scale, with the height fallen between two level lines. */
function pendulumFigure(meta) {
  const { length, angle } = PENDULUM;
  const pivot = [290, 50];
  const reach = 450 * length; // the string, in drawing units
  const [release, lowest] = [pointAlong(pivot, reach, 270 + angle), pointAlong(pivot, reach, 270)];
  const levelBelowPivot = [pivot[0], release[1]];
  const path = Array.from({ length: 31 }, (_, step) => pointAlong(pivot, reach, 270 + (angle * step) / 30));
  const middle = pointAlong(pivot, reach * 0.56, 270 + angle);
  return sketch('pendulum', meta, 720, 450, [
    surface([pivot[0] - 60, pivot[1]], [pivot[0] + 60, pivot[1]], [12, -14]),
    guideLine([230, release[1]], [690, release[1]]), guideLine([230, lowest[1]], [690, lowest[1]]),
    curveThrough(path, 'guide'),
    solidLine(pivot, lowest, 'line'), solidLine(pivot, release, 'line'),
    angleArc(pivot, 56, 270, 270 + angle, '60\u00b0', { labelRadius: 92 }),
    words([middle[0] + 16, middle[1] - 14], '0.8 m', { anchor: 'start', small: true }),
    dimension(pivot, levelBelowPivot, -34, '0.8 cos 60\u00b0 m', [-16, 8, 'end'], { guides: false }),
    dimension([660, release[1]], [660, lowest[1]], 0, 'h', [-16, 8, 'end'], { guides: false }),
    words([release[0] + 28, release[1] - 26], 'released', { small: true }), words([lowest[0] - 24, lowest[1] - 16], 'lowest', { anchor: 'end', small: true }),
    dot(release, 13), dot(lowest, 13),
  ], `data-fall="${fmt((lowest[1] - release[1]) / 450)}"`);
}

/** Lesson 2's pot: heights in metres above the floor. */
export const HELD_POT = Object.freeze({ pot: 2, deskTop: 0.8 });
/** Lesson 2's quarry: the height of the ledge in metres, with the top edge as the zero level. */
export const LEDGE_HEIGHT = -12;

/** The pot over the desk, from the side, with its height above each of two zero levels. */
function potLevelsFigure(meta) {
  const metre = 165;
  const floorY = 410;
  const levelOf = (height) => floorY - height * metre;
  const [potY, deskY] = [levelOf(HELD_POT.pot), levelOf(HELD_POT.deskTop)];
  const potX = 330;
  return sketch('levels', meta, 720, 440, [
    surface([40, floorY], [690, floorY], [-12, 14]),
    polygonOf([[potX - 24, potY - 44], [potX + 24, potY - 44], [potX + 16, potY], [potX - 16, potY]], 'body-block', 'data-body="pot"'), words([potX + 40, potY - 16], 'pot', { anchor: 'start', small: true }),
    polygonOf([[potX - 80, deskY], [potX + 80, deskY], [potX + 80, deskY + 14], [potX - 80, deskY + 14]], 'wedge', 'data-body="desk"'),
    solidLine([potX - 64, deskY + 14], [potX - 64, floorY], 'line'), solidLine([potX + 64, deskY + 14], [potX + 64, floorY], 'line'),
    guideLine([150, potY], [potX - 18, potY]), guideLine([potX + 18, potY], [510, potY]), guideLine([potX + 82, deskY], [700, deskY]),
    dimension([150, potY], [150, floorY], 0, `${HELD_POT.pot} m`, [-16, 8, 'end'], { guides: false }),
    dimension([470, potY], [470, deskY], 0, `${fmt(HELD_POT.pot - HELD_POT.deskTop)} m`, [16, 8, 'start'], { guides: false }),
    words([700, deskY - 44], 'zero level', { anchor: 'end', small: true }), words([700, deskY - 14], 'at the desk', { anchor: 'end', small: true }),
    words([700, floorY - 44], 'zero level', { anchor: 'end', small: true }), words([700, floorY - 14], 'at the floor', { anchor: 'end', small: true }),
  ], `data-heights="${HELD_POT.pot},${fmt(HELD_POT.pot - HELD_POT.deskTop)}"`);
}

/** The quarry from the side: the top edge is the zero level and the ledge is below it. */
function quarryFigure(meta) {
  const [edgeY, ledgeY] = [80, 320];
  return sketch('levels', meta, 720, 430, [
    polygonOf([[30, edgeY], [270, edgeY], [270, ledgeY], [420, ledgeY], [420, 410], [30, 410]], 'wedge'),
    guideLine([270, edgeY], [700, edgeY]), guideLine([420, ledgeY], [570, ledgeY]),
    words([690, edgeY - 16], 'zero level: the top edge', { anchor: 'end', small: true }),
    dot([350, ledgeY - 11], 11), words([350, ledgeY - 38], 'pebble', { small: true }), words([350, ledgeY + 44], 'ledge', { small: true }),
    dimension([540, edgeY], [540, ledgeY], 0, `h = \u2212${-LEDGE_HEIGHT} m`, [16, 8, 'start'], { guides: false }),
  ], `data-height="${LEDGE_HEIGHT}"`);
}

/** Three smooth paths between the same two levels: a straight slope, a curved track and a pendulum's arc. */
function samePathsFigure(meta) {
  const [upper, lower] = [90, 300];
  const fall = lower - upper;
  const slope = [[100, upper], [225, lower]];
  const track = Array.from({ length: 41 }, (_, step) => [290 + (150 * step) / 40, upper + (fall * (1 - Math.cos((Math.PI * step) / 40))) / 2]);
  const pivot = [645, upper]; // the string starts level with its fixed point, so the bob falls by the length of the string
  const swing = Array.from({ length: 31 }, (_, step) => pointAlong(pivot, fall, 180 + 3 * step));
  const slopeDirection = -toDegrees(Math.atan2(fall, slope[1][0] - slope[0][0]));
  const finalSpeed = (at, angle, labelBy) => namedArrow(pointAlong(at, 14, angle), angle, 54, 'v', labelBy, { kind: 'velocity', small: true });
  return sketch('samePaths', meta, 720, 390, [
    guideLine([24, upper], [700, upper]), guideLine([24, lower], track[40]), guideLine([track[40][0] + 84, lower], swing[30]), // broken under the two velocity arrows
    dimension([44, upper], [44, lower], 0, 'h', [14, 8, 'start'], { guides: false }),
    solidLine(...slope, 'line'), curveThrough(track, 'line'),
    solidLine(pivot, swing[0], 'string'), solidLine(pivot, swing[30], 'string'), curveThrough(swing, 'guide'), surface([pivot[0] - 34, upper - 1], [pivot[0] + 34, upper - 1], [10, -12]),
    [slope[0], slope[1], track[0], track[40], swing[0], swing[30]].map((at) => dot(at, 10)),
    finalSpeed(slope[1], slopeDirection, [12, 4, 'start']), finalSpeed(track[40], 0, [0, 32, 'middle']), finalSpeed(swing[30], 0, [-10, 34, 'middle']),
    words([112, upper - 24], 'slope', { small: true }), words([300, upper - 24], 'curved track', { small: true }), words([500, upper - 24], 'pendulum', { small: true }),
  ], `data-falls="${[slope[1][1] - slope[0][1], track[40][1] - track[0][1], swing[30][1] - swing[0][1]].map(fmt).join(',')}"`);
}

/** Lesson 6's sacks on a rope over a pulley: the rope is inextensible, so one rises as far as the other falls. */
function sacksFigure(meta) {
  const metre = 80;
  const distance = 1.5;
  const [pulleyX, pulleyY, radius] = [360, 96, 58];
  const startY = 330;
  const sack = (x, name) => [
    solidLine([x, pulleyY], [x, startY - 34], 'string'),
    polygonOf([[x - 46, startY - 34], [x + 46, startY - 34], [x + 46, startY + 34], [x - 46, startY + 34]], 'body-block', `data-body="${name}"`), words([x, startY + 9], name),
  ];
  const moves = (x, direction, text, anchor, textX) => [
    arrowSvg(x, startY, x, startY + direction * distance * metre, { kind: 'velocity', data: ` data-kind="displacement" data-metres="${distance}" data-direction="${direction > 0 ? 'down' : 'up'}"` }),
    words([textX, startY + (direction * distance * metre) / 2 + 8], text, { anchor }),
  ];
  return sketch('sacks', meta, 720, 480, [
    solidLine([pulleyX - 110, 26], [pulleyX + 110, 26], 'ground'), solidLine([pulleyX, 26], [pulleyX, pulleyY], 'support'),
    `<circle class="pulley" cx="${pulleyX}" cy="${pulleyY}" r="${radius}"/><circle class="pulley-axle" cx="${pulleyX}" cy="${pulleyY}" r="5"/>`,
    sack(pulleyX - radius, '3 kg'), sack(pulleyX + radius, '2 kg'),
    moves(218, 1, `${distance} m down`, 'end', 200), moves(502, -1, `${distance} m up`, 'start', 520),
  ], `data-distance="${distance}"`);
}

export const FIGURES = {
  // ---- lesson 1: the work the weight can do ----
  'conservation-of-energy-box-lift': () => forceDiagram({
    id: 'conservation-of-energy-box-lift',
    title: 'A box lifted at a steady speed by a force equal to its weight',
    desc: 'A block labelled box. An arrow labelled mg points down: the weight. An arrow labelled 19.6 N points up: the lifting force. A dashed arrow labelled 1.5 m points up: the way the box moves.',
    body: 'block',
    bodyLabel: 'box',
    surface: null,
    spreadParallel: true,
    key: true,
    forces: [weight, { label: '19.6 N', angle: 90, length: 0.8 }, moves('1.5 m', 90)],
  }),

  // ---- lesson 2: choosing the zero level ----
  'conservation-of-energy-bars-zero': () => energyBars({
    id: 'conservation-of-energy-bars-zero',
    title: 'The gravitational potential energy of a plant pot with the zero level at two different heights',
    desc: 'Two bars. Left: the zero level at the desk, gravitational potential energy 35.28 joules. Right: the zero level at the floor, gravitational potential energy 58.8 joules, a taller bar.',
    states: [
      { label: 'Zero: desk', parts: [{ kind: 'gravitational', value: 35.28 }] },
      { label: 'Zero: floor', parts: [{ kind: 'gravitational', value: 58.8 }] },
    ],
  }),

  // ---- lesson 3: conservation of mechanical energy ----
  'conservation-of-energy-bars-ball': () => energyBars({
    id: 'conservation-of-energy-bars-ball',
    title: 'A ball thrown upwards: kinetic and gravitational potential energy at three heights, to one scale',
    desc: 'Three bars of the same total height, 12.25 joules. At launch: kinetic energy 12.25 joules. Halfway up: kinetic energy 6.125 joules and gravitational potential energy 6.125 joules. At the highest point: gravitational potential energy 12.25 joules.',
    states: [
      { label: 'Launch', parts: [{ kind: 'kinetic', value: 12.25 }] },
      { label: 'Halfway', parts: [{ kind: 'kinetic', value: 6.125 }, { kind: 'gravitational', value: 6.125 }] },
      { label: 'Highest point', parts: [{ kind: 'gravitational', value: 12.25 }] },
    ],
  }),

  // ---- lesson 4: slopes and curved paths ----
  'conservation-of-energy-pendulum': () => pendulumFigure({
    id: 'conservation-of-energy-pendulum',
    title: 'A pendulum bob released with its string at 60 degrees to the vertical, and the bob at its lowest point',
    desc: 'A string 0.8 metres long hangs from a fixed point. It is drawn twice: pulled aside at 60 degrees to the downward vertical, where the bob is released, and hanging straight down, where the bob is at its lowest point. A dashed curve joins the two positions. A dashed level line passes through each position. The first is 0.8 cos 60 degrees metres below the fixed point. The height fallen, h, is the distance between the two level lines.',
  }),
  'conservation-of-energy-slide': () => inclinedPlane({
    id: 'conservation-of-energy-slide',
    title: 'A child sliding down a smooth slide inclined at 30 degrees to the horizontal',
    desc: 'A block labelled child on a slope that rises to the right at 30 degrees. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the slope at a right angle: the normal reaction. A dashed arrow labelled 4 m points down the slope: the way the child moves. A vertical dimension line labelled h runs from the ground, marked as the zero level, up to the top of the slope: the height fallen.',
    angle: 30,
    bodyLabel: 'child',
    heightLabel: 'h',
    zeroLevelLabel: 'zero level',
    spreadParallel: true,
    forces: [weight, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }, moves('4 m', 180, 'slope')],
  }),
  'conservation-of-energy-q-slope': () => inclinedPlane({
    id: 'conservation-of-energy-q-slope',
    title: 'A trolley sliding down a smooth slope inclined at 40 degrees to the horizontal',
    desc: 'A block labelled trolley on a slope that rises to the right at 40 degrees. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the slope at a right angle: the normal reaction. A dashed arrow labelled 6 m points down the slope: the way the trolley moves.',
    angle: 40,
    bodyLabel: 'trolley',
    spreadParallel: true,
    forces: [weight, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }, moves('6 m', 180, 'slope')],
  }),

  // ---- lesson 5: when friction or resistance does work ----
  'conservation-of-energy-bars-rough': () => energyBars({
    id: 'conservation-of-energy-bars-rough',
    title: 'A sledge on a rough slope: where the gravitational potential energy goes',
    desc: 'Two bars of the same total height, 29.4 joules. At the top: gravitational potential energy 29.4 joules. At the bottom: kinetic energy 9.4 joules and work done against friction 20 joules.',
    states: [
      { label: 'At the top', parts: [{ kind: 'gravitational', value: 29.4 }] },
      { label: 'At the bottom', parts: [{ kind: 'kinetic', value: 9.4 }, { kind: 'work', value: 20 }] },
    ],
  }),
  'conservation-of-energy-q-ramp': () => inclinedPlane({
    id: 'conservation-of-energy-q-ramp',
    title: 'A crate sliding down a rough ramp inclined at 30 degrees to the horizontal',
    desc: 'A block labelled crate on a ramp that rises to the right at 30 degrees. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the ramp at a right angle: the normal reaction. An arrow labelled F points up the ramp: the friction. A dashed arrow labelled 5 m points down the ramp: the way the crate moves.',
    angle: 30,
    bodyLabel: 'crate',
    spreadParallel: true,
    forces: [weight, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }, { label: 'F', angle: 0, frame: 'slope' }, moves('5 m', 180, 'slope')],
  }),

  // ---- lesson 2: two zero levels, and a height below the zero level ----
  'conservation-of-energy-pot-levels': () => potLevelsFigure({
    id: 'conservation-of-energy-pot-levels',
    title: 'A pot held above a desk, with its height measured from two different zero levels',
    desc: 'A side view. A pot is held above a desk that stands on the floor. One dimension line runs from the pot down to the floor and is labelled 2 metres. Another runs from the pot down to the desk top and is labelled 1.2 metres. The floor and the desk top are each named as a zero level.',
  }),
  'conservation-of-energy-quarry': () => quarryFigure({
    id: 'conservation-of-energy-quarry',
    title: 'A pebble on a ledge below the top edge of a quarry, with the top edge as the zero level',
    desc: 'A side view of a quarry. A dashed line at the top edge is the zero level. A pebble rests on a ledge below it. A dimension line runs from the zero level down to the ledge and is labelled h equals minus 12 metres.',
  }),

  // ---- lesson 4: only the height matters ----
  'conservation-of-energy-same-fall': () => samePathsFigure({
    id: 'conservation-of-energy-same-fall',
    title: 'Three smooth paths between the same two levels, each ending with the same speed',
    desc: 'Two dashed level lines a height h apart. Three paths each start on the upper line and end on the lower one: a straight slope, a curved track, and the arc of a pendulum bob released with its string level. At the end of each path a dashed arrow of the same length shows the speed, and all three are labelled v.',
  }),

  // ---- lesson 6: two bodies on a rope ----
  'conservation-of-energy-sacks': () => sacksFigure({
    id: 'conservation-of-energy-sacks',
    title: 'Two sacks on a rope over a pulley: one falls as far as the other rises',
    desc: 'A pulley fixed to a ceiling with a rope over it. A sack labelled 3 kg hangs on the left and a sack labelled 2 kg hangs on the right, side by side at the start. A dashed arrow beside the 3 kilogram sack points down and is labelled 1.5 m down. A dashed arrow of the same length beside the 2 kilogram sack points up and is labelled 1.5 m up.',
  }),
};
