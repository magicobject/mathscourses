// One sample of each Mechanics figure (src/book/mech/figure-lib.mjs), shared by the unit test
// (test-unit/mech-figures.test.mjs: data, refusals, pinned output) and the browser spec (test/mech-figures.spec.ts:
// axe, light and dark, at 320px, every label inside the picture and on no other label), so the figures are checked in
// a page before any topic uses them.
import { forceDiagram, inclinedPlane, pulleySystem, beam, motionGraph, motionLine, projectilePath } from '../../src/book/mech/figure-lib.mjs';
import { bodyLine } from '../../src/book/mech/body-line.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });

export const SAMPLES = {
  forceDiagramParticle: () => forceDiagram({
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90 }, { label: 'P', angle: 30 }, { label: 'F', angle: 180, length: 0.7 }],
    marks: [{ from: 0, to: 30, label: '30\u00b0' }], bodyLabel: 'particle', ...meta('fd-p'),
  }),
  forceDiagramBlock: () => forceDiagram({
    body: 'block', bodyLabel: '5 kg', forces: [{ label: '49 N', angle: 270 }, { label: 'R', angle: 90 }, { label: 'P', angle: 180 }, { label: 'a', angle: 0, kind: 'motion', length: 0.7 }],
    ...meta('fd-b'),
  }),
  forceDiagramSurface: () => forceDiagram({
    body: 'block', bodyLabel: '5 kg', surface: 'below',
    forces: [{ label: '49 N', angle: 270 }, { label: 'R', angle: 90, rightAngle: true }, { label: 'P', angle: 0 }, { label: 'F', angle: 180, length: 0.7 }],
    ...meta('fd-s'),
  }),
  forceDiagramCeiling: () => forceDiagram({
    body: 'block', bodyLabel: '2 kg', surface: 'above', spreadParallel: true,
    forces: [{ label: 'P', angle: 90 }, { label: 'R', angle: 270, rightAngle: true }, { label: '2g', angle: 270 }],
    ...meta('fd-c'),
  }),
  forceDiagramSharedLine: () => forceDiagram({
    body: 'block', bodyLabel: '4 kg', surface: 'below', spreadParallel: true,
    forces: [{ label: 'R', angle: 90, rightAngle: true }, { label: 'T', angle: 90 }, { label: 'a', angle: 90, kind: 'motion', length: 0.7 }, { label: '4g', angle: 270 }],
    ...meta('fd-l'),
  }),
  forceDiagramOffsets: () => forceDiagram({
    body: 'block', bodyLabel: '3 kg',
    forces: [{ label: 'T', angle: 90, offset: -24 }, { label: 'N', angle: 90, offset: 24 }, { label: '3g', angle: 270 }],
    ...meta('fd-o'),
  }),
  forceDiagramMotionKinds: () => forceDiagram({
    body: 'block', bodyLabel: '5 kg', spreadParallel: true, key: true,
    forces: [{ label: 'P', angle: 180 }, { label: 'v', angle: 0, kind: 'velocity' }, { label: 'a', angle: 0, kind: 'acceleration', length: 0.7 }, { label: '49 N', angle: 270 }, { label: 'R', angle: 90 }],
    ...meta('fd-k'),
  }),
  forceDiagramUnknown: () => forceDiagram({
    body: 'block', bodyLabel: '5 kg', surface: 'below',
    forces: [{ label: '49 N', angle: 270 }, { label: 'R', angle: 90, unknown: true, rightAngle: true }, { label: 'P', angle: 0, unknown: true }],
    ...meta('fd-u'),
  }),
  inclinedPlane: () => inclinedPlane({
    angle: 35,
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope' }, { label: 'F', angle: 180, frame: 'slope', length: 0.8 }],
    ...meta('ip'),
  }),
  inclinedPlaneShallow: () => inclinedPlane({ angle: 10, forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope' }, { label: 'F', angle: 180, frame: 'slope', length: 0.7 }], ...meta('ip-s') }),
  inclinedPlaneLabelled: () => inclinedPlane({
    angle: 40, angleLabel: '\u03b8', bodyLabel: '5 kg',
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope' }, { label: 'F', angle: 180, frame: 'slope', length: 0.8 }],
    ...meta('ip-l'),
  }),
  inclinedPlaneUnknownAngle: () => inclinedPlane({
    angle: 25, angleLabel: '?', bodyLabel: 'A',
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope' }],
    ...meta('ip-u'),
  }),
  inclinedPlaneSteep: () => inclinedPlane({
    angle: 60,
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope', length: 1.2, rightAngle: true }, { label: 'F', angle: 180, frame: 'slope' }, { label: 'T', angle: 0, frame: 'slope', length: 0.8 }],
    ...meta('ip-st'),
  }),
  inclinedPlaneVerySteep: () => inclinedPlane({
    angle: 70,
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope', length: 1.2 }, { label: 'F', angle: 180, frame: 'slope' }],
    ...meta('ip-vs'),
  }),
  inclinedPlaneMarked: () => inclinedPlane({
    angle: 30,
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }, { label: 'T', angle: 30, frame: 'slope' }],
    marks: [{ from: 0, to: 30, label: '\u03c6' }], ...meta('ip-m'),
  }),
  inclinedPlaneRightAngle: () => inclinedPlane({
    angle: 30, spreadParallel: true,
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }, { label: 'T', angle: 0, frame: 'slope' }, { label: 'a', angle: 0, frame: 'slope', kind: 'motion', length: 0.7 }],
    ...meta('ip-r'),
  }),
  pulleyHanging: () => pulleySystem({
    left: { label: '3 kg', forces: [{ label: 'T', direction: 'up' }, { label: '3g', direction: 'down' }], acceleration: { label: 'a', direction: 'up' } },
    right: { label: '5 kg', forces: [{ label: 'T', direction: 'up' }, { label: '5g', direction: 'down' }], acceleration: { label: 'a', direction: 'down' } },
    leftDrop: 0.3, rightDrop: 0.8, ...meta('pu-h'),
  }),
  pulleyTable: () => pulleySystem({
    variant: 'table',
    onTable: { label: 'A', forces: [{ label: 'T', direction: 'right' }, { label: 'F', direction: 'left' }] },
    hanging: { label: 'B', forces: [{ label: 'T', direction: 'up' }, { label: 'W', direction: 'down' }] },
    ...meta('pu-t'),
  }),
  pulleyTableAcceleration: () => pulleySystem({
    variant: 'table',
    onTable: { label: 'A', forces: [{ label: 'R', direction: 'up' }, { label: 'T', direction: 'right' }, { label: 'F', direction: 'left' }], acceleration: { label: 'a', direction: 'right' } },
    hanging: { label: 'B', forces: [{ label: 'T', direction: 'up' }, { label: 'W', direction: 'down' }], acceleration: { label: 'a', direction: 'down' } },
    ...meta('pu-ta'),
  }),
  pulleyTableLongWeight: () => pulleySystem({
    variant: 'table',
    onTable: { label: 'A', forces: [{ label: 'T', direction: 'right' }, { label: 'R', direction: 'up' }], acceleration: { label: 'a', direction: 'right' } },
    hanging: { label: 'B', forces: [{ label: 'T', direction: 'up', unknown: true }, { label: 'W', direction: 'down', length: 1 }], acceleration: { label: 'a', direction: 'down' } },
    ...meta('pu-tl'),
  }),
  pulleyProportional: () => pulleySystem({
    proportional: true,
    left: { label: '3 kg', forces: [{ label: 'T', direction: 'up', unknown: true }, { label: '3g', direction: 'down', value: 29.4 }], acceleration: { label: 'a', direction: 'up' } },
    right: { label: '5 kg', forces: [{ label: 'T', direction: 'up', unknown: true }, { label: '5g', direction: 'down', value: 49 }], acceleration: { label: 'a', direction: 'down' } },
    leftDrop: 0.3, rightDrop: 0.8, ...meta('pu-p'),
  }),
  beam: () => beam({
    length: 6,
    supports: [{ at: 1, kind: 'pin', label: 'A' }, { at: 5, kind: 'roller', label: 'B' }],
    loads: [{ at: 3, label: 'W', direction: 'down' }, { at: 6, label: '40 N', direction: 'down' }],
    distances: [{ from: 1, to: 3, label: 'x' }, { from: 1, to: 5, label: '4 m' }],
    ...meta('bm'),
  }),
  beamReactions: () => beam({
    length: 4,
    supports: [{ at: 0.5, kind: 'reaction', label: 'R' }, { at: 3.5, kind: 'reaction', label: 'S' }],
    loads: [{ at: 2, label: '60 N', direction: 'down' }],
    distances: [{ from: 0.5, to: 2, label: '1.5 m' }, { from: 2, to: 3.5, label: '1.5 m' }],
    ...meta('bm-r'),
  }),
  velocityTime: () => motionGraph({
    kind: 'velocity-time', points: [[0, 0], [4, 8], [10, 8], [14, 0]], x: [0, 16, 2], y: [0, 10, 2],
    shade: { from: 4, to: 10 }, marks: [{ t: 4, y: 8, label: 'A', dy: -14 }], ...meta('vt'),
  }),
  displacementTime: () => motionGraph({
    kind: 'displacement-time', curve: (t) => 6 * t - t * t, domain: [0, 6], x: [0, 7, 1], y: [0, 10, 2], ...meta('st'),
  }),
  velocityTimeTwoLines: () => motionGraph({
    kind: 'velocity-time', points: [[0, 0], [6, 12], [12, 12]], lineLabel: 'A', x: [0, 14, 2], y: [0, 14, 2],
    second: { points: [[0, 4], [12, 4]], label: 'B' }, marks: [{ t: 4, y: 4, label: 'P', dy: 24 }], ...meta('vt-two'),
  }),
  displacementTimeTwoCurves: () => motionGraph({
    kind: 'displacement-time', curve: (t) => 3 * t, domain: [0, 8], lineLabel: 'A', x: [0, 9, 1], y: [0, 40, 10],
    second: { curve: (t) => 0.5 * t * t, domain: [0, 8], label: 'B' }, marks: [{ t: 6, y: 18, label: 'P', dx: -14, dy: 24, anchor: 'end' }], ...meta('st-two'),
  }),
  motionLineOneBody: () => motionLine({
    range: [-10, 40], positions: [{ at: 20, label: '20 m' }, { at: 40, label: 'd' }],
    bodies: [{ label: 'P', at: 0, velocity: { label: '6 m s^-1', direction: 'right' } }], ...meta('ml-one'),
  }),
  motionLineCatchUp: () => motionLine({
    range: [0, 60], positions: [{ at: 30, label: '30 m' }, { at: 60, label: 'X' }],
    bodies: [{ label: 'A', at: 0, velocity: { label: '8 m s^-1', direction: 'right' } }, { label: 'B', at: 30, velocity: { label: '5 m s^-1', direction: 'right' }, acceleration: { label: 'a', direction: 'right' } }],
    ...meta('ml-two'),
  }),
  velocityTimeReadingAids: () => motionGraph({
    kind: 'velocity-time', points: [[0, 0], [4, 8], [10, 8], [14, 0]], x: [0, 16, 2], y: [0, 10, 2],
    shade: { from: 0, to: 10, split: 4 }, tickHalo: true, hideTickLabels: { y: [8] },
    marks: [{ t: 4, y: 8, label: 'A', dy: -14, style: 'cross' }, { t: 10, y: 8, label: 'hidden', hide: true }], ...meta('vt-aid'),
  }),
  motionLineKey: () => motionLine({
    range: [0, 50], positions: [{ at: 50, label: 'd' }], key: true,
    bodies: [{ label: 'P', at: 10, velocity: { label: 'v', direction: 'right' }, acceleration: { label: 'a', direction: 'right' } }], ...meta('ml-key'),
  }),
  projectileLevel: () => projectilePath({
    speed: 20, angle: 40, labels: { speed: 'u', angle: '\u03b8', maxHeight: 'H', range: 'R' }, components: { across: 'u cos \u03b8', up: 'u sin \u03b8' }, ...meta('pj'),
  }),
  projectileWall: () => projectilePath({
    speed: 18, angle: 40, labels: { angle: '\u03b8', range: 'R' }, walls: [{ x: 14, height: 3, label: 'post' }], ...meta('pj-w'),
  }),
  projectileBelow: () => projectilePath({
    speed: 15, angle: -25, height: 30, labels: { speed: 'u', angle: '\u03b1', height: 'h' }, components: { across: 'u cos \u03b1', up: 'u sin \u03b1' }, ...meta('pj-b'),
  }),
  projectileHidden: () => projectilePath({
    speed: 20, angle: 30, hideDerived: true, labels: { speed: 'u', angle: '\u03b8' }, ...meta('pj-h'),
  }),
  projectileCliff: () => projectilePath({ speed: 12, angle: 0, height: 25, labels: { speed: 'u', height: 'h', range: 'd' }, ...meta('pj-c') }),
  bodyLineTension: () => bodyLine({
    bodies: [{ name: 'trailer', mass: '500 kg' }, { name: 'car', mass: '1000 kg', forces: [{ label: '3000 N', direction: 'right', length: 110 }] }],
    links: [{ gap: 170, tension: 'T' }], acceleration: 'a', ...meta('bl-t'),
  }),
  bodyLineSystem: () => bodyLine({
    bodies: [{ name: 'trailer', mass: '500 kg' }, { name: 'car', mass: '1000 kg', forces: [{ label: '3000 N', direction: 'right', length: 110 }] }],
    links: [{ gap: 170, tension: 'T', bracket: 'internal' }], acceleration: 'a', system: { from: 0, to: 1, label: 'system, 1500 kg' }, ...meta('bl-s'),
  }),
  bodyLineTrain: () => bodyLine({
    bodies: [
      { name: 'coach', mass: '10000 kg', sameNameAllowed: true, forces: [{ label: '800 N', direction: 'left', length: 50 }] },
      { name: 'coach', mass: '10000 kg', sameNameAllowed: true, forces: [{ label: '800 N', direction: 'left', length: 50 }] },
      { name: 'engine', mass: '30000 kg', forces: [{ label: '2400 N', direction: 'left', length: 84 }, { label: 'P', direction: 'right', length: 96, unknown: true }] },
    ],
    links: [{ gap: 92 }, { gap: 116, tension: 'T', length: 48 }], acceleration: 'a', ...meta('bl-tr'),
  }),
};
