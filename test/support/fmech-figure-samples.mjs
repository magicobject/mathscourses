// One sample of each figure the Further Mechanics library adds (src/book/fmech/figure-lib.mjs), shared by the unit
// test (test-unit/fmech-figures.test.mjs) and the browser spec (test/fmech-figures.spec.ts). A kind added in a later
// batch adds its samples here before any page uses it (docs/further-mechanics-plan.md, stage E3).
import { collisionLine, energyBars, forceGraph, circleFromAbove, conicalPendulum } from '../../src/book/fmech/figure-lib.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });

export const SAMPLES = {
  collisionLine: () => collisionLine({
    bodies: [
      { label: 'A', mass: '2 kg', before: { label: '5 m s^-1', direction: 'right' }, after: { label: 'v_A' } },
      { label: 'B', mass: '3 kg', before: { label: '2 m s^-1', direction: 'left' }, after: { label: 'v_B' } },
    ],
    positive: 'right',
    ...meta('cl'),
  }),
  collisionLineImpulses: () => collisionLine({
    bodies: [
      { label: 'A', mass: '4m', before: { label: 'u', direction: 'right' }, after: null },
      { label: 'B', mass: 'm', before: null, after: { label: 'v' } },
    ],
    positive: 'right',
    impulses: true,
    key: true,
    ...meta('ci'),
  }),
  collisionLineWall: () => collisionLine({
    bodies: [{ label: 'P', mass: '0.5 kg', before: { label: '6 m s^-1', direction: 'right' }, after: { label: '4 m s^-1', direction: 'left' } }],
    positive: 'right',
    wall: 'right',
    ...meta('cw'),
  }),
  collisionLineRelative: () => collisionLine({
    bodies: [
      { label: 'A', mass: '1 kg', before: { label: '5 m s^-1', direction: 'right' }, after: { label: '3 m s^-1', direction: 'left' } },
      { label: 'B', mass: '2 kg', before: { label: '3 m s^-1', direction: 'left' }, after: { label: '1 m s^-1', direction: 'right' } },
    ],
    positive: 'right',
    relative: { approach: '8 m s^-1', separation: '4 m s^-1' },
    ...meta('cr'),
  }),
  collisionLineWallRelative: () => collisionLine({
    bodies: [{ label: 'A', mass: '0.2 kg', before: { label: 'u', direction: 'left' }, after: { label: 'v', direction: 'right' } }],
    positive: 'right',
    wall: 'left',
    relative: { approach: 'u', separation: 'v' },
    ...meta('cwr'),
  }),
  energyBars: () => energyBars({
    states: [
      { label: 'At A', parts: [{ kind: 'kinetic', value: 40 }, { kind: 'gravitational', value: 120 }] },
      { label: 'At B', parts: [{ kind: 'kinetic', value: 100 }, { kind: 'gravitational', value: 30 }, { kind: 'work', value: 30 }] },
    ],
    ...meta('eb'),
  }),
  energyBarsHidden: () => energyBars({
    states: [
      { label: 'Released', parts: [{ kind: 'elastic', value: 18 }] },
      { label: 'Natural length', parts: [{ kind: 'kinetic', value: 12 }, { kind: 'work', value: 6 }] },
      { label: 'Highest point', parts: [{ kind: 'gravitational', value: 9 }, { kind: 'work', value: 9 }] },
    ],
    hideValues: true,
    ...meta('eh'),
  }),
  forceGraph: () => forceGraph({
    points: [[0, 0], [2, 10], [6, 10], [8, 0]],
    x: [0, 9, 1],
    y: [0, 12, 2],
    shade: { from: 0, to: 8 },
    ...meta('fg'),
  }),
  forceGraphDistance: () => forceGraph({
    against: 'distance',
    points: [[0, 0], [3, 8], [5, 0], [6, -4], [7, 0]],
    x: [0, 8, 1],
    y: [-6, 10, 2],
    shade: { from: 0, to: 7 },
    ...meta('fd'),
  }),
  forceGraphSpeed: () => forceGraph({
    against: 'speed',
    curve: (speed) => 45000 / speed,
    domain: [8, 60],
    lineLabel: 'F',
    second: { points: [[0, 1500], [60, 1500]], label: 'D' },
    x: [0, 60, 10],
    y: [0, 6000, 1000],
    marks: [{ t: 30, y: 1500, label: 'greatest speed', dx: 4, dy: -16, anchor: 'middle' }],
    ...meta('fs'),
  }),
  circleFromAbove: () => circleFromAbove({
    radiusLabel: '0.6 m',
    speedLabel: 'v',
    accelerationLabel: 'a',
    forces: [{ label: 'T' }],
    ...meta('ca'),
  }),
  circleFromAboveChange: () => circleFromAbove({
    radiusLabel: 'r',
    speedLabel: 'v',
    angleSwept: 40,
    ...meta('cc'),
  }),
  circleFromAboveCentreC: () => circleFromAbove({
    centreLabel: 'C',
    radiusLabel: 'r',
    speedLabel: 'v',
    accelerationLabel: 'a',
    ...meta('cb'),
  }),
  conicalPendulumRing: () => conicalPendulum({
    variant: 'two-strings',
    angle: 53,
    angleLabel: 'θ',
    lowerAngle: 90,
    forces: [{ label: 'T', along: 'string' }, { label: 'T', along: 'lower-string' }, { label: 'mg', along: 'weight' }],
    accelerationLabel: 'a',
    ...meta('cr'),
  }),
  conicalPendulum: () => conicalPendulum({
    angle: 40,
    angleLabel: 'θ',
    lengthLabel: 'l',
    radiusLabel: 'r',
    depthLabel: 'h',
    forces: [{ label: 'T', along: 'string' }, { label: 'mg', along: 'weight' }],
    accelerationLabel: 'a',
    ...meta('cp'),
  }),
  conicalPendulumTable: () => conicalPendulum({
    angle: 53,
    angleLabel: 'θ',
    lengthLabel: '0.5 m',
    table: true,
    forces: [{ label: 'T', along: 'string' }, { label: 'R', along: 'normal' }, { label: 'mg', along: 'weight' }],
    accelerationLabel: 'a',
    ...meta('ct'),
  }),
  conicalPendulumTwoStrings: () => conicalPendulum({
    variant: 'two-strings',
    angle: 50,
    angleLabel: 'θ',
    lowerAngle: 60,
    lowerAngleLabel: '60°',
    radiusLabel: 'r',
    forces: [{ label: 'T_1', along: 'string' }, { label: 'T_2', along: 'lower-string' }, { label: 'mg', along: 'weight' }],
    accelerationLabel: 'a',
    ...meta('c2'),
  }),
  conicalPendulumCone: () => conicalPendulum({
    variant: 'bead-on-cone',
    angle: 40,
    angleLabel: 'α',
    radiusLabel: 'r',
    depthLabel: 'h',
    forces: [{ label: 'R', along: 'normal' }, { label: 'mg', along: 'weight' }],
    accelerationLabel: 'a',
    ...meta('cn'),
  }),
  conicalPendulumBanked: () => conicalPendulum({
    variant: 'banked',
    angle: 20,
    angleLabel: 'θ',
    forces: [{ label: 'R', along: 'normal' }, { label: 'mg', along: 'weight' }, { label: 'F', along: 'down-slope' }],
    accelerationLabel: 'v^2/r',
    ...meta('cb'),
  }),
};
