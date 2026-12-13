// Glossary terms for the Resolving forces topic page (src/pages/courses/a-level-mechanics/resolving-forces.html).
//
// GLOSSARY_ENTRIES is empty on purpose: the build refuses a glossary term until the book has a glossary page (phase 3 of
// docs/alevel-mechanics-plan.md), and test-unit/mech.test.mjs pins the glossary as empty until then. The entries are
// written now and kept in PENDING_GLOSSARY_ENTRIES (nothing reads that name), so phase 3 moves them across by renaming the
// export. The page uses no {term:...} link until then. Terms that other topics also teach (force, resultant force, weight,
// particle, light, inextensible, smooth, rough, equilibrium, normal reaction, tension) are left to those topics, so two
// files never define the same id.
export const GLOSSARY_ENTRIES = [];

export const PENDING_GLOSSARY_ENTRIES = [
  {
    id: 'component-of-a-force',
    term: 'component of a force',
    strand: 'me-statics',
    def: 'One of two forces, at right angles to each other, that together have the same effect as the original force. They are usually taken horizontally and vertically.',
    example: 'A force of 10 newtons at 30 degrees above the horizontal has a horizontal component of 8.66 newtons and a vertical component of 5 newtons.',
    watch: 'Use either the force or its two components in an equation, never both.',
    see: ['resolving-a-force'],
  },
  {
    id: 'resolving-a-force',
    term: 'resolving a force',
    strand: 'me-statics',
    def: 'Replacing a force by its two components at right angles. For a force F at an angle to the horizontal, the horizontal component is F cos and the vertical component is F sin of that angle.',
    example: 'A force of 20 newtons at 25 degrees above the horizontal resolves into 18.1 newtons across and 8.45 newtons up.',
    watch: 'The component next to the angle uses cosine, and the component opposite it uses sine. If the angle is from the vertical they swap.',
    see: ['component-of-a-force'],
  },
  {
    id: 'triangle-of-forces',
    term: 'triangle of forces',
    strand: 'me-statics',
    def: 'Three forces in equilibrium, drawn head to tail, close into a triangle whose sides are the sizes of the forces.',
    example: 'Forces of 9 newtons and 12 newtons at right angles are balanced by a force of 15 newtons, the long side of a 9, 12, 15 triangle.',
    watch: 'The three forces can only be in equilibrium if the largest is less than the other two added together.',
    see: ['component-of-a-force'],
  },
];
