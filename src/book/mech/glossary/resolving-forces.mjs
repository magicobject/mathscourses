// Glossary entries owned by the resolving-forces topic (src/pages/courses/a-level-mechanics/resolving-forces.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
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
    def: 'Replacing a force by its two components at right angles. For a force F at an angle \u03b8 to the horizontal, the horizontal component is F cos \u03b8 and the vertical component is F sin \u03b8.',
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
    watch: 'The three forces can only be in equilibrium if the largest is no bigger than the other two added together.',
    see: ['component-of-a-force'],
  },
];
