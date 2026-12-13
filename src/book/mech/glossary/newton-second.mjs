// Glossary entries owned by the newton-second topic (src/pages/courses/a-level-mechanics/newton-second.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'newtons-second-law',
    term: 'Newton\u2019s second law',
    strand: 'me-forces',
    def: 'The resultant force on a body equals its mass times its acceleration, F = ma. The acceleration is in the direction of the resultant force.',
    example: 'A resultant force of 20 newtons on a mass of 8 kilograms gives an acceleration of 2.5 metres per second squared.',
    watch: 'F is the resultant of all the forces on the body, not one force. Never draw ma on a force diagram.',
    see: ['resultant-force', 'newton'],
  },
  {
    id: 'internal-force',
    term: 'internal force',
    strand: 'me-forces',
    def: 'A force between two parts of a system that is treated as one particle, such as the tension in a tow-bar between a car and its trailer. By Newton\u2019s third law the forces on the two parts are equal and opposite, so they cancel for the whole.',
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
