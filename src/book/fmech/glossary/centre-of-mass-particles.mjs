// Glossary entries owned by the centre-of-mass-particles topic (src/pages/courses/further-mechanics/centre-of-mass-particles.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'centre-of-mass',
    term: 'Centre of mass',
    strand: 'fm-centres',
    def: 'The point where the whole weight of a body, or of a set of particles, can be taken to act. A support placed exactly under it balances the body. It is also called the centre of gravity, and it is marked G.',
    example: 'Two particles of 4 kilograms and 1 kilogram are joined by a light rod 5 metres long. The centre of mass is 1 metre from the heavier particle, and a support there balances the rod.',
    watch: 'The centre of mass is not the middle of the particles. It is nearer the heavier one, and it can lie where there is no particle at all.',
    see: ['moment-of-a-mass', 'uniform'],
  },
  {
    id: 'moment-of-a-mass',
    term: 'Moment of a mass',
    strand: 'fm-centres',
    def: 'The mass of a particle times its distance from a chosen point or line, written m x, with a sign for which side it is on. The moment of its weight is this times g, but g is the same for every particle and cancels, so the working uses m x.',
    example: 'A 3 kilogram particle at x = 4 metres has a moment of 3 × 4 = 12 about the origin. At x = −4 metres its moment is −12.',
    watch: 'Measure every distance from the same origin, and keep the sign of a coordinate that is negative.',
    see: ['centre-of-mass'],
  },
  {
    id: 'uniform',
    term: 'Uniform',
    strand: 'fm-centres',
    def: 'Of a body: made of the same material all the way through, so its mass is spread evenly. The centre of mass of a uniform rod is at its midpoint, so for moments it can be replaced by one particle there.',
    example: 'A uniform rod of mass 4 kilograms and length 6 metres lying from x = 0 to x = 6 acts like a particle of 4 kilograms at x = 3.',
    watch: 'A light rod has no mass at all. A uniform rod has mass, and that mass acts at its midpoint.',
    see: ['centre-of-mass'],
  },
];
