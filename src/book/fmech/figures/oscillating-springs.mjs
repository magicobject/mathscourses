// Figures for the Simple harmonic motion on springs and strings topic page
// (src/pages/courses/further-mechanics/oscillating-springs.html). The springs are drawn by springLine, the time until the
// string goes slack by referenceCircle and the whole slack-string cycle by motionGraph, all from the numbers of lesson 7's
// worked example (exported below and recomputed in test-unit/fmech-oscillating-springs.test.mjs), so a picture cannot
// disagree with its working. No figure sits on a question.
import { forceDiagram, motionGraph, referenceCircle, springLine } from '../figure-lib.mjs';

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
};
