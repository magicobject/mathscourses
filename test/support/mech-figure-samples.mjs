// One sample of each Mechanics figure (src/book/mech/figure-lib.mjs), shared by the unit test
// (test-unit/mech-figures.test.mjs: data, refusals, pinned output) and the browser spec (test/mech-figures.spec.ts:
// axe, light and dark, at 320px, every label inside the picture and on no other label), so the figures are checked in
// a page before any topic uses them.
import { forceDiagram, inclinedPlane, pulleySystem, beam, motionGraph, projectilePath } from '../../src/book/mech/figure-lib.mjs';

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
  inclinedPlane: () => inclinedPlane({
    angle: 35,
    forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope' }, { label: 'F', angle: 180, frame: 'slope', length: 0.8 }],
    ...meta('ip'),
  }),
  inclinedPlaneShallow: () => inclinedPlane({ angle: 10, forces: [{ label: 'W', angle: 270 }, { label: 'R', angle: 90, frame: 'slope' }, { label: 'F', angle: 180, frame: 'slope', length: 0.7 }], ...meta('ip-s') }),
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
  projectileLevel: () => projectilePath({
    speed: 20, angle: 40, labels: { speed: 'u', angle: '\u03b8', maxHeight: 'H', range: 'R' }, components: { across: 'u cos \u03b8', up: 'u sin \u03b8' }, ...meta('pj'),
  }),
  projectileCliff: () => projectilePath({ speed: 12, angle: 0, height: 25, labels: { speed: 'u', height: 'h', range: 'd' }, ...meta('pj-c') }),
};
