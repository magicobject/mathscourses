// Glossary terms for the Moments and rigid bodies topic page (src/pages/courses/a-level-mechanics/moments.html).
//
// GLOSSARY_ENTRIES is empty on purpose: the build refuses a glossary term until the book has a glossary page (phase 3 of
// docs/alevel-mechanics-plan.md), and test-unit/mech.test.mjs pins the glossary as empty until then. The entries are
// written now and kept in PENDING_GLOSSARY_ENTRIES (nothing reads that name), so phase 3 moves them across by renaming the
// export. The page uses no {term:...} link until then. Terms other topics teach (force, weight, equilibrium, smooth, rough,
// friction, light, inextensible) are left to those topics, so two files never define the same id.
export const GLOSSARY_ENTRIES = [];

export const PENDING_GLOSSARY_ENTRIES = [
  {
    id: 'moment',
    term: 'moment',
    strand: 'me-statics',
    def: 'The turning effect of a force about a point. It is the force times the perpendicular distance from the point to the line along which the force acts, and it is measured in newton metres. It turns the body clockwise or anticlockwise.',
    example: 'A 20 newton push at right angles to a spanner, 0.3 metres from the nut, has a moment of 6 newton metres about the nut.',
    watch: 'The distance is the perpendicular distance, not the length of the rod. A force whose line of action passes through the point has a moment of zero.',
    see: ['rigid-body', 'perpendicular-distance'],
  },
  {
    id: 'perpendicular-distance',
    term: 'perpendicular distance',
    strand: 'me-statics',
    def: 'The shortest distance from a point to the line along which a force acts. It meets the line at a right angle.',
    example: 'A weight acts straight down, so its perpendicular distance from the foot of a ladder is the horizontal distance from the foot to the weight.',
    watch: 'For a force at an angle to a rod, the perpendicular distance is not the distance along the rod. You can use the part of the force at right angles to the rod instead.',
    see: ['moment'],
  },
  {
    id: 'rigid-body',
    term: 'rigid body',
    strand: 'me-statics',
    def: 'A body that keeps its shape, so it does not bend or stretch. A rod, beam, plank or ladder is modelled as a rigid body, usually drawn as a line.',
    example: 'A plank across a stream is modelled as a rigid body, so its length and the distances along it do not change when someone stands on it.',
    watch: 'A rigid body can turn, so its size matters. A particle has no size and cannot turn.',
    see: ['moment', 'uniform-rod'],
  },
  {
    id: 'uniform-rod',
    term: 'uniform rod',
    strand: 'me-statics',
    def: 'A rod that is the same all along its length, so its weight acts at its midpoint.',
    example: 'A uniform beam 6 metres long has its weight acting 3 metres from either end.',
    watch: 'A rod that is not uniform has its weight acting at its centre of mass, which is not at the midpoint.',
    see: ['centre-of-mass', 'rigid-body'],
  },
  {
    id: 'centre-of-mass',
    term: 'centre of mass',
    strand: 'me-statics',
    def: 'The point at which the whole weight of a body can be taken to act. A rod balances on a pivot placed directly under its centre of mass.',
    example: 'A rod balances when a pivot is placed 1.8 metres from one end, so its centre of mass is 1.8 metres from that end.',
    watch: 'For a uniform rod it is the midpoint. For a non-uniform rod it has to be found, often by taking moments.',
    see: ['uniform-rod'],
  },
  {
    id: 'about-to-tilt',
    term: 'about to tilt',
    strand: 'me-statics',
    def: 'A beam on two supports is about to tilt about one of them when it is just leaving the other. It is still in equilibrium, and the reaction at the support it is leaving is zero.',
    example: 'A plank on two supports tilts about the nearer support when a heavy load is placed beyond it. At the moment of tilting, the reaction at the far support is zero.',
    watch: 'Take moments about the support the beam is turning about, not the one it is leaving.',
    see: ['moment'],
  },
];
