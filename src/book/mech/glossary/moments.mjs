// Glossary entries owned by the moments topic (src/pages/courses/a-level-mechanics/moments.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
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
    def: 'A beam on two supports is about to tilt about one of them when it is lifting off the other. It is still in equilibrium, and the reaction at the support it is leaving is zero.',
    example: 'A plank on two supports tilts about the nearer support when a heavy load is placed beyond it. At the moment of tilting, the reaction at the far support is zero.',
    watch: 'Take moments about the support the beam is turning about, not the one it is leaving.',
    see: ['moment'],
  },
];
