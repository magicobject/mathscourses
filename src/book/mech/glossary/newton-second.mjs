// Glossary terms for the Newton's second law topic page (src/pages/courses/a-level-mechanics/newton-second.html).
//
// GLOSSARY_ENTRIES is empty on purpose: the build refuses a glossary term until the book has a glossary page (phase 3 of
// docs/alevel-mechanics-plan.md), and test-unit/mech.test.mjs pins the glossary as empty until then. The entries are
// written now and kept in PENDING_GLOSSARY_ENTRIES (nothing reads that name), so phase 3 moves them across by renaming the
// export. The page uses no {term:...} link until then. Terms other topics teach (force, newton, weight, mass, particle,
// light, smooth, rough, resultant force, acceleration) are left to those topics, so two files never define the same id.
export const GLOSSARY_ENTRIES = [];

export const PENDING_GLOSSARY_ENTRIES = [
  {
    id: 'newtons-second-law',
    term: 'Newton’s second law',
    strand: 'me-forces',
    def: 'The resultant force on a body equals its mass times its acceleration, F = ma. The acceleration is in the direction of the resultant force.',
    example: 'A resultant force of 20 newtons on a mass of 8 kilograms gives an acceleration of 2.5 metres per second squared.',
    watch: 'F is the resultant of all the forces on the body, not one force. Never draw ma on a force diagram.',
    see: ['resultant-force', 'newton-unit'],
  },
  {
    id: 'free-fall',
    term: 'free fall',
    strand: 'me-forces',
    def: 'Motion with the weight as the only force. Every body in free fall has the acceleration g, whatever its mass.',
    example: 'A stone of mass 3 kilograms has weight 29.4 newtons, and 29.4 = 3a gives a = 9.8 metres per second squared.',
    watch: 'Air resistance is ignored in the model. A feather in air is not in free fall.',
    see: ['newtons-second-law'],
  },
  {
    id: 'internal-force',
    term: 'internal force',
    strand: 'me-forces',
    def: 'A force between two parts of a system that is treated as one particle, such as the tension in a tow-bar between a car and its trailer. By Newton’s third law the forces on the two parts are equal and opposite, so they cancel for the whole.',
    example: 'For a car and trailer taken as one particle, the tension in the tow-bar does not appear in the equation.',
    watch: 'Take one part of the system alone to find an internal force: it is then an external force on that part.',
    see: ['external-force'],
  },
  {
    id: 'external-force',
    term: 'external force',
    strand: 'me-forces',
    def: 'A force on a system from outside it, such as a driving force, a resistance, a weight or a normal reaction. Only external forces appear in F = ma for the whole system.',
    example: 'For a car and trailer as one particle, the external forces are the driving force, the two resistances, the weights and the reactions.',
    see: ['internal-force'],
  },
];
