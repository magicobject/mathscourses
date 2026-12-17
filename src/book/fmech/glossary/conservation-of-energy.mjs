// Glossary entries owned by the conservation-of-energy topic (src/pages/courses/further-mechanics/conservation-of-energy.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'gravitational-potential-energy',
    term: 'Gravitational potential energy',
    strand: 'fm-energy',
    def: 'The energy a body has because of its height above a chosen zero level. For a body of mass m at a height h above the zero level it is m g h, measured in joules. It is the work the weight can do as the body moves down to the zero level.',
    example: 'A 3 kilogram pot on a shelf 2 metres above the floor, with the zero level at the floor, has gravitational potential energy 3 × 9.8 × 2 = 58.8 joules.',
    watch: 'The value depends on the zero level, so always say where it is. Below the zero level the height, and so the potential energy, is negative. A change in potential energy does not depend on the zero level.',
    see: ['zero-level', 'mechanical-energy'],
  },
  {
    id: 'mechanical-energy',
    term: 'Mechanical energy',
    strand: 'fm-energy',
    def: 'The kinetic energy of a body plus its gravitational potential energy (and, later in the course, its elastic potential energy). It stays the same when the only force that does work is the weight, and it falls by the work done against friction or any other resistance.',
    example: 'A ball thrown up has mechanical energy 12.25 joules throughout its flight, with no air resistance: all kinetic at the start, all potential at the top.',
    watch: 'Mechanical energy is not conserved when friction does work. The energy lost becomes heat, so the total energy is still conserved, but the mechanical energy is smaller.',
    see: ['gravitational-potential-energy', 'conservative-force'],
  },
  {
    id: 'conservative-force',
    term: 'Conservative force',
    strand: 'fm-energy',
    def: 'A force for which the work done between two points is the same whichever path is taken. The weight is a conservative force: the work it does depends only on the fall in height. Friction is not, because the longer the path, the more work it does against the movement.',
    example: 'A child slides down a long curved slide and a short straight one that start and end at the same heights. The weight does the same work on both.',
    watch: 'A force at a right angle to the movement, such as a normal reaction on a smooth surface, does no work at all, which is a different reason for not changing the mechanical energy.',
    see: ['mechanical-energy', 'zero-level'],
  },
  {
    id: 'zero-level',
    term: 'Zero level',
    strand: 'fm-energy',
    def: 'The height chosen as the place where gravitational potential energy is zero. Heights are measured from it, upwards positive. It is a free choice, but it is stated at the start and kept for the whole problem.',
    example: 'For a ball thrown up from the ground, the ground is a natural zero level. For a diver on a board, the surface of the water is.',
    watch: 'Do not measure one height from one zero level and another from a different one in the same problem.',
    see: ['gravitational-potential-energy'],
  },
];
