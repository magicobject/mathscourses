// Glossary entries for the Connected particles and pulleys topic (src/pages/courses/a-level-mechanics/connected-particles.html).
// The build refuses a glossary term before the Mechanics glossary page exists (scripts/topic-book-lib.mjs,
// checkGlossaryHasAPage), so the entries wait in PENDING_GLOSSARY_ENTRIES. When the glossary page is built, the shared
// change is to rename the constant below to GLOSSARY_ENTRIES. test-unit/mech-connected-particles.test.mjs checks that
// the pending entries are well formed and that GLOSSARY_ENTRIES stays empty until then. Terms that other topics also
// teach (tension, particle, light, inextensible, smooth) are left to those topics, so two files never define one id.
export const GLOSSARY_ENTRIES = [];

export const PENDING_GLOSSARY_ENTRIES = [
  {
    id: 'connected-particles',
    term: 'Connected particles',
    def: 'Two or more particles joined by a string or rod, so that they move together. When the string is taut and does not stretch, the particles have the same speed and the same size of acceleration.',
    strand: 'me-forces',
    example: 'A car towing a caravan along a straight road: the car and the caravan are connected particles.',
    watch: 'The particles share an acceleration only while the string is taut. If it goes slack, they move separately.',
    see: ['tension', 'internal-force'],
  },
  {
    id: 'smooth-pulley',
    term: 'Smooth pulley',
    def: 'A pulley with no friction. A string that passes over it keeps the same tension on both sides, and only its direction changes.',
    strand: 'me-forces',
    example: 'A 4 kilogram particle and a 3 kilogram particle hang from the two ends of a string over a smooth pulley. The tension is the same in both parts of the string.',
    watch: 'If the pulley is rough, or has mass, the tension on the two sides is not the same.',
    see: ['connected-particles'],
  },
  {
    id: 'internal-force',
    term: 'Internal force',
    def: 'A force between two parts of a system. Each such force has an equal and opposite partner inside the same system, so together they add to zero in the equation for the whole system.',
    strand: 'me-forces',
    example: 'The tension in the string between two particles is internal to the system of the two particles.',
    watch: 'An internal force still acts on each particle separately, so you need it when you write an equation for one particle alone.',
    see: ['external-force'],
  },
  {
    id: 'external-force',
    term: 'External force',
    def: 'A force on a system from something outside it, such as a weight, a driving force, a resistance or a normal reaction.',
    strand: 'me-forces',
    example: 'For a car and a caravan taken together, the engine\u2019s driving force and the resistances are external forces.',
    watch: 'Only external forces go into the equation for the whole system.',
    see: ['internal-force'],
  },
];
