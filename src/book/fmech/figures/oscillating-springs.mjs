// Figures for the Simple harmonic motion on springs and strings topic page
// (src/pages/courses/further-mechanics/oscillating-springs.html). The springs are drawn by springLine, the time until the
// string goes slack by referenceCircle and the whole slack-string cycle by motionGraph, all from the numbers of lesson 7's
// worked example, and lesson 5's pictures of two springs or two strings by the functions below from the numbers of its
// examples (all exported below and recomputed in test-unit/fmech-oscillating-springs.test.mjs), so a picture cannot
// disagree with its working. No figure sits on a question.
import { forceDiagram, motionGraph, referenceCircle, springLine } from '../figure-lib.mjs';
import { coil, dimension, dot, fmt, guideLine, namedArrow, sketch, slackString, solidLine, surface, uprightCoil, words } from '../figure-parts.mjs';

/** Lesson 7's worked example: omega = 7 radians per second, equilibrium extension 0.2 m, amplitude 0.35 m, g = 9.8. */
export const SLACK_EXAMPLE = Object.freeze({ omega: 7, equilibriumExtension: 0.2, amplitude: 0.35, g: 9.8 });
const { omega, equilibriumExtension, amplitude, g } = SLACK_EXAMPLE;
/** The time from release (at the lowest point) until the string reaches its natural length, x = -e. */
export const TIME_TO_SLACK = Math.acos(-equilibriumExtension / amplitude) / omega;
/** The speed (upwards) as the string goes slack, from v^2 = omega^2 (a^2 - e^2). */
export const SPEED_AT_SLACK = omega * Math.sqrt(amplitude ** 2 - equilibriumExtension ** 2);
/** The time the string is slack: up and back down to the natural length under gravity alone. */
export const TIME_SLACK = (2 * SPEED_AT_SLACK) / g;
/** Displacement below the equilibrium position (downwards positive) during the first two stages. */
export const SHM_STAGE = (t) => amplitude * Math.cos(omega * t);
export const SLACK_STAGE = (t) => {
  const s = t - TIME_TO_SLACK;
  return -equilibriumExtension - SPEED_AT_SLACK * s + 0.5 * g * s * s;
};
const twoPlaces = (degrees) => Math.round(degrees * 100) / 100;
/** The angle on the reference circle, in degrees anticlockwise from the right-hand end, when the string goes slack. */
export const SLACK_ANGLE = twoPlaces((Math.acos(-equilibriumExtension / amplitude) * 180) / Math.PI);

/** Lesson 5's examples: stiffnesses in newtons per metre, lengths in metres. The two displacements drawn are only for the picture. */
export const TWO_SPRINGS = Object.freeze({ stiffnesses: [30, 50] });
export const TABLE_STRINGS = Object.freeze({ natural: 0.8, extension: 0.4, stiffness: 15, drawnAt: 0.1 });
export const VERTICAL_STRINGS = Object.freeze({ natural: 0.6, extensions: [0.4425, 0.3575], stiffnesses: [30, 20], weight: 6.125 });
const [LEFT, RIGHT, UP, DOWN] = [180, 0, 90, 270];
const PARTICLE = 14;

/** Two springs between walls: a row with the particle at O, then a row with it moved x to the right and both forces to the left. */
function twoSpringsFigure(meta) {
  const [leftWall, middle, rightWall, moved] = [50, 360, 670, 90];
  const [restY, movedY] = [80, 270];
  const row = (y, x) => [
    surface([leftWall, y - 38], [leftWall, y + 38], [-14, 12]), surface([rightWall, y - 38], [rightWall, y + 38], [14, 12]),
    coil(leftWall, x - PARTICLE, y), coil(x + PARTICLE, rightWall, y), dot([x, y], PARTICLE),
  ];
  const [weaker, stronger] = TWO_SPRINGS.stiffnesses;
  const from = middle + moved;
  return sketch('twoSprings', meta, 720, 380, [
    guideLine([middle, restY + PARTICLE], [middle, movedY - 96]),
    row(restY, middle), row(movedY, from),
    words([middle - 14, restY + 52], 'O', { anchor: 'end' }),
    dimension([middle, movedY], [from, movedY], 96, 'x', [0, -12, 'middle'], { guides: false }),
    guideLine([from, movedY - PARTICLE], [from, movedY - 96]),
    namedArrow([from, movedY - 40], LEFT, weaker * 2.6, `${weaker}x`, [-12, 8, 'end']),
    namedArrow([from, movedY + 44], LEFT, stronger * 2.6, `${stronger}x`, [-12, 8, 'end']),
  ], `data-moved="${moved}"`);
}

/** Two equal strings across a table: at the midpoint O, then a distance x to its right, to scale. */
function tableStringsFigure(meta) {
  const { natural, extension, stiffness, drawnAt } = TABLE_STRINGS;
  const unit = 250; // drawing units for a metre
  const startX = 60;
  const at = (metres, y) => [startX + unit * metres, y];
  const total = 2 * (natural + extension);
  const [restY, movedY] = [116, 372];
  const row = (y, position, [first, second]) => [
    solidLine(at(0, y), at(total, y), 'line'), dot(at(0, y), 7), dot(at(total, y), 7), dot(at(position, y), PARTICLE),
    [[0, natural, '0.8', 0], [natural, position, first, -4], [position, total - natural, second, 4], [total - natural, total, '0.8', 0]]
      .map(([from, to, name, nudge]) => dimension(at(from, y), at(to, y), 42, name, [name.length > 3 ? nudge : 0, -14, 'middle'])),
  ];
  const position = natural + extension + drawnAt;
  const [middle, from] = [at(natural + extension, 0)[0], at(position, 0)[0]];
  const arrowScale = 16; // drawing units for a newton
  return sketch('tableStrings', meta, 720, 476, [
    guideLine([middle, restY + PARTICLE], [middle, movedY - 130]),
    row(restY, natural + extension, ['0.4', '0.4']), row(movedY, position, ['0.4 + x', '0.4 - x']),
    words([middle - 14, restY + 46], 'O', { anchor: 'end' }),
    dimension([middle, movedY], [from, movedY], 130, 'x', [0, -12, 'middle'], { guides: false }),
    guideLine([from, movedY - 92], [from, movedY - 130]),
    namedArrow([from, movedY + 40], LEFT, stiffness * (extension + drawnAt) * arrowScale, '15(0.4 + x)', [stiffness * (extension + drawnAt) * arrowScale - 8, 42, 'end']),
    namedArrow([from, movedY + 40], RIGHT, stiffness * (extension - drawnAt) * arrowScale, '15(0.4 - x)', [8 - stiffness * (extension - drawnAt) * arrowScale, 42, 'start']),
    dot([from, movedY + 40], 6),
  ], `data-position="${fmt(position)}"`);
}

/** Two strings in one vertical line at rest, to scale, with the three forces on the particle drawn beside it. */
function verticalStringsFigure(meta) {
  const { natural, extensions: [upper, lower], stiffnesses: [upperStiffness, lowerStiffness], weight } = VERTICAL_STRINGS;
  const [x, unit, ceilingY, bodyX] = [230, 250, 46, 510];
  const at = (metres) => [x, ceilingY + unit * metres];
  const total = 2 * natural + upper + lower;
  const stops = [0, natural, natural + upper, natural + upper + lower, total].map(at);
  const body = [bodyX, stops[2][1]];
  const arrowScale = 11; // drawing units for a newton
  return sketch('verticalStrings', meta, 720, 592, [
    surface([x - 80, ceilingY], [x + 80, ceilingY], [12, -14]), surface([x - 80, stops[4][1]], [x + 80, stops[4][1]], [-12, 14]),
    ['0.6 m', 'e_1', 'e_2', '0.6 m'].map((name, index) => dimension(stops[index], stops[index + 1], -56, name, [-16, 8, 'end'])),
    guideLine(stops[2], body), solidLine(stops[0], stops[4], 'line'), dot(stops[2], PARTICLE), words([x + 22, stops[2][1] - 14], 'O', { anchor: 'start' }),
    namedArrow([body[0], body[1] - PARTICLE], UP, upperStiffness * upper * arrowScale, '30e_1', [0, -14, 'middle']),
    namedArrow([body[0] - 9, body[1] + PARTICLE], DOWN, lowerStiffness * lower * arrowScale, '20e_2', [-10, 34, 'end']),
    namedArrow([body[0] + 9, body[1] + PARTICLE], DOWN, weight * arrowScale, 'weight', [10, 34, 'start']),
    dot(body, PARTICLE),
  ], `data-stops="${stops.map(([, y]) => fmt(y)).join(',')}"`);
}

/** Lesson 4's opening example, in metres: the extension at equilibrium and at the release point. */
export const RELEASED_BELOW = Object.freeze({ equilibrium: 0.1, release: 0.25 });

/** A spring with nothing on it, in equilibrium, and pulled down, with the amplitude measured from the equilibrium level. */
function amplitudeFigure(meta) {
  const { equilibrium, release } = RELEASED_BELOW;
  const [ceilingY, naturalY, unit] = [40, 170, 860];
  const [equilibriumY, releaseY] = [naturalY + equilibrium * unit, naturalY + release * unit];
  const column = (x, end, hasBody) => [surface([x - 44, ceilingY], [x + 44, ceilingY], [12, -14]), uprightCoil(x, ceilingY, end - (hasBody ? PARTICLE : 0)), hasBody ? dot([x, end], PARTICLE) : ''];
  const bottom = releaseY + 50;
  return sketch('amplitude', meta, 720, bottom + 20, [
    guideLine([60, naturalY], [460, naturalY]), guideLine([230, equilibriumY], [540, equilibriumY]), guideLine([430, releaseY], [540, releaseY]),
    column(90, naturalY, false), column(250, equilibriumY, true), column(450, releaseY, true),
    dimension([300, naturalY], [300, equilibriumY], 0, `${equilibrium} m`, [12, 8, 'start'], { guides: false }), dimension([400, naturalY], [400, releaseY], 0, `${release} m`, [-12, 44, 'end'], { guides: false }),
    dimension([540, equilibriumY], [540, releaseY], 0, 'amplitude', [12, 8, 'start'], { guides: false }), words([554, equilibriumY + 8], 'O', { anchor: 'start', small: true }),
    words([90, bottom], 'natural length', { small: true }), words([274, bottom], 'equilibrium', { small: true }), words([450, bottom], 'released', { small: true }),
  ], `data-levels="${fmt(equilibriumY - naturalY)},${fmt(releaseY - naturalY)}"`);
}

/** Lesson 6's opening example, in metres: the equilibrium extension and the two amplitudes compared. */
export const SLACK_OR_TAUT = Object.freeze({ equilibrium: 0.1, amplitudes: [0.08, 0.15] });

/** The same hanging string after a small and a large pull: a small amplitude stays below the natural-length level, a large one passes it. */
function slackOrTautFigure(meta) {
  const { equilibrium, amplitudes } = SLACK_OR_TAUT;
  const [ceilingY, naturalY, unit] = [40, 230, 900];
  const equilibriumY = naturalY + equilibrium * unit;
  const columns = amplitudes.map((amplitudeDrawn, index) => {
    const x = 130 + 240 * index;
    const top = equilibriumY - amplitudeDrawn * unit;
    return [
      surface([x - 44, ceilingY], [x + 44, ceilingY], [12, -14]), amplitudeDrawn > equilibrium ? slackString(x, ceilingY, top - PARTICLE) : solidLine([x, ceilingY], [x, top - PARTICLE], 'string'),
      dot([x, top], PARTICLE), guideLine([x + PARTICLE, top], [x + 66, top]), dimension([x + 54, equilibriumY], [x + 54, top], 0, `${amplitudeDrawn} m`, [12, 24, 'start'], { guides: false }),
      words([x, equilibriumY + 48], amplitudeDrawn > equilibrium ? 'slack' : 'taut'),
    ];
  });
  return sketch('slackOrTaut', meta, 720, equilibriumY + 70, [
    guideLine([50, naturalY], [700, naturalY]), guideLine([50, equilibriumY], [700, equilibriumY]), columns,
    words([700, naturalY - 14], 'natural length', { anchor: 'end', small: true }), words([700, equilibriumY + 34], 'equilibrium, O', { anchor: 'end', small: true }),
  ], `data-equilibrium="${equilibrium}" data-amplitudes="${amplitudes.join(',')}"`);
}

export const FIGURES = {
  // ---- lesson 1: a spring on a smooth table ----
  'oscillating-springs-table': () => springLine({
    id: 'oscillating-springs-table',
    kind: 'spring',
    orientation: 'horizontal',
    naturalLabel: 'l',
    rows: [
      { label: 'at O', length: 1, bodyLabel: 'A' },
      { label: 'displaced', length: 1.4, extensionLabel: 'x', bodyLabel: 'A' },
    ],
    title: 'A particle on a spring on a smooth table, at the natural length and displaced by x',
    desc: 'Two rows, each a spring fixed to a wall on the left with particle A at its right-hand end, and a dashed line down the picture where the spring has its natural length l. In the top row, labelled at O, the spring has its natural length: A is at O, the equilibrium position, where the spring exerts no force. In the bottom row, labelled displaced, A has moved a distance x to the right of O, and the extra length beyond the dashed line is labelled x: here the displacement from O and the extension are the same.',
  }),

  // ---- lesson 3: hanging, measured from the equilibrium position ----
  'oscillating-springs-hanging': () => springLine({
    id: 'oscillating-springs-hanging',
    kind: 'spring',
    naturalLabel: 'l',
    rows: [
      { label: 'natural length', length: 1, bodyLabel: null },
      { label: 'equilibrium', length: 1.3, extensionLabel: 'e', bodyLabel: 'A' },
      { label: 'displaced by x', length: 1.75, extensionLabel: 'e + x', bodyLabel: 'A' },
    ],
    title: 'A spring hanging from a ceiling: at its natural length, with particle A in equilibrium, and with A a distance x below equilibrium',
    desc: 'Three vertical springs hang from a ceiling side by side, with a dashed line across the picture at the natural length l. On the left the spring hangs with nothing on it, at its natural length. In the middle particle A hangs at rest in equilibrium, and the extension below the dashed line is labelled e. On the right A is a further distance x below its equilibrium position, and the whole extension is labelled e + x: the displacement x is measured from the equilibrium position, not from the natural length.',
  }),

  // ---- lesson 5: two springs or two strings ----
  'oscillating-springs-two-springs': () => twoSpringsFigure({
    id: 'oscillating-springs-two-springs',
    title: 'A particle between two springs, at O and then moved a distance x to the right',
    desc: 'Two rows. In the top row a particle is at O between a spring fixed to a wall on the left and a spring fixed to a wall on the right, both at their natural lengths, with no forces along the line. In the bottom row the particle is a distance x to the right of O. The left spring is longer and the right spring is shorter. Two solid arrows both point to the left: 30x, the pull of the left spring, and 50x, the push of the right spring.',
  }),
  'oscillating-springs-table-strings': () => tableStringsFigure({
    id: 'oscillating-springs-table-strings',
    title: 'Two strings across a table, with the particle at O and then a distance x to the right of O',
    desc: 'Two rows drawn to scale, with lengths in metres. In the top row the particle is at O, the midpoint, and the lengths marked along the line are 0.8, 0.4, 0.4 and 0.8: each string is its natural length and an extension of 0.4. In the bottom row the particle is a distance x to the right of O. The left string has extension 0.4 plus x and the right string has extension 0.4 minus x. The left string pulls to the left with 15 times 0.4 plus x, the longer arrow. The right string pulls to the right with 15 times 0.4 minus x, the shorter arrow.',
  }),
  'oscillating-springs-vertical-strings': () => verticalStringsFigure({
    id: 'oscillating-springs-vertical-strings',
    title: 'A particle at rest between a string from the ceiling and a string from the floor',
    desc: 'A vertical line drawn to scale from the ceiling to the floor, with the particle at rest at O. The lengths marked from the top are 0.6 metres, e 1, e 2 and 0.6 metres: the natural length and the extension of the upper string, then the extension and the natural length of the lower string. Beside it the particle is drawn again with its three forces. The upper string pulls up with 30 e 1. The lower string pulls down with 20 e 2, and the weight points down as well.',
  }),

  // ---- lesson 7: the time until the string goes slack ----
  'oscillating-springs-slack-circle': () => referenceCircle({
    id: 'oscillating-springs-slack-circle',
    title: 'The reference circle from release to the moment the string goes slack',
    desc: 'A dashed circle of radius 0.35 with centre O, the equilibrium position, and its horizontal diameter from minus a to a; the displacement is drawn to the right for downwards. The first point is at the right-hand end, a, where the particle is released at its lowest point. The second point is above the diameter on the left, and its shadow is at minus 0.2, where the string reaches its natural length. The arc from the first radius to the second, labelled angle turned, is more than a quarter turn: the particle passes O before the string goes slack.',
    points: [{ angle: 0 }, { angle: SLACK_ANGLE, shadowLabel: '-0.2' }],
    amplitudeLabel: '0.35',
    sweep: { label: 'angle turned' },
  }),

  // ---- lesson 7: the whole cycle, taut and slack ----
  'oscillating-springs-slack-graph': () => motionGraph({
    id: 'oscillating-springs-slack-graph',
    title: 'Displacement below the equilibrium position against time, while the string is taut and while it is slack',
    desc: 'A graph of the displacement x in metres below the equilibrium position against time t in seconds. The solid curve, labelled taut, is part of a cosine curve: it starts at 0.35 when t is 0, falls through 0 and reaches minus 0.2, where the string goes slack, at about 0.31 seconds. The dashed curve, labelled slack, carries on from there as a parabola: it keeps falling to its lowest value, about minus 0.41, then rises back to minus 0.2 at about 0.72 seconds, when the string is taut again.',
    kind: 'displacement-time',
    yName: 'x',
    curve: SHM_STAGE,
    domain: [0, TIME_TO_SLACK],
    x: [0, 0.8, 0.1],
    y: [-0.6, 0.4, 0.2],
    lineLabel: 'taut',
    labelAt: { dx: -40, dy: -70, anchor: 'start' },
    second: { curve: SLACK_STAGE, domain: [TIME_TO_SLACK, TIME_TO_SLACK + TIME_SLACK], label: 'slack', labelAt: { dx: 8, dy: 4, anchor: 'start' } },
    tickHalo: true,
  }),

  // ---- lesson 8: the simple pendulum ----
  'oscillating-springs-pendulum': () => forceDiagram({
    id: 'oscillating-springs-pendulum',
    title: 'The forces on the bob of a simple pendulum when its string makes an angle theta with the vertical',
    desc: 'A particle, the bob, with two forces on it. The tension T acts along the string, up and to the left towards the point the string hangs from, at an angle theta to the upward vertical. The weight mg acts straight down. A dotted arrow at right angles to the string, pointing down and to the left, is the bob’s acceleration along its path, back towards the lowest point.',
    forces: [
      { label: 'T', angle: 110 },
      { label: 'mg', angle: 270 },
      { label: 'acc', angle: 200, kind: 'acceleration' },
    ],
    marks: [{ from: 90, to: 110, label: 'θ' }],
    key: true,
  }),

  // ---- lesson 4: the amplitude is measured from equilibrium ----
  'oscillating-springs-amplitude': () => amplitudeFigure({
    id: 'oscillating-springs-amplitude',
    title: 'A hanging spring at its natural length, in equilibrium and where the particle is released, with the amplitude marked',
    desc: 'Three springs hang side by side. The first has its natural length. The second holds the particle in equilibrium at O, with an extension of 0.1 metres. The third has the particle pulled down to where it is released, with an extension of 0.25 metres. A dimension line from the equilibrium level down to the release level, not from the natural length, is labelled amplitude.',
  }),

  // ---- lesson 6: does the string go slack? ----
  'oscillating-springs-taut-or-slack': () => slackOrTautFigure({
    id: 'oscillating-springs-taut-or-slack',
    title: 'A particle on a hanging string: at the top of its motion after a small pull, and on its way up after a larger one',
    desc: 'Two strings hang side by side, with two dashed levels across the picture: the natural length, and the equilibrium position O below it. On the left the particle is at the top of its motion, 0.08 metres above O, still below the natural-length level, and the string is straight: it is taut. On the right the particle is on its way up, 0.15 metres above O, which is above the natural-length level, and the string is a loose wave: it is slack.',
  }),
};
