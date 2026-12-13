// Glossary entries owned by the friction topic (src/pages/courses/a-level-mechanics/friction.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'friction',
    term: 'friction',
    strand: 'me-statics',
    def: 'The force along a rough surface that resists a body sliding over it. It acts against the sliding, or against the way the body would slide, and is only as large as it needs to be, up to a greatest value.',
    example: 'A box on a rough floor is pushed gently with 10 newtons and does not move, so the friction is also 10 newtons, to stop it.',
    watch: 'Friction is not always the largest it can be. It equals \u03bcR only when the body is sliding or about to slide.',
    see: ['coefficient-of-friction', 'limiting-friction'],
  },
  {
    id: 'coefficient-of-friction',
    term: 'coefficient of friction',
    strand: 'me-statics',
    def: 'The number \u03bc (mu) that says how rough a pair of surfaces is. The friction can never be more than \u03bc times the normal reaction, F \u2264 \u03bcR. It has no units, because it is a ratio of two forces.',
    example: 'With \u03bc = 0.4 and a normal reaction of 50 newtons, the friction can be at most 20 newtons.',
    watch: '\u03bc is a property of the two surfaces together, not of the body\u2019s mass.',
    see: ['friction', 'limiting-friction'],
  },
  {
    id: 'limiting-friction',
    term: 'limiting friction',
    strand: 'me-statics',
    def: 'The greatest friction the surfaces can give, F = \u03bcR. A body that is on the point of slipping is in limiting equilibrium, and the friction on it is the limiting friction.',
    example: 'A block on a slope is on the point of sliding down. The friction up the slope is then exactly \u03bcR.',
    watch: 'Only use F = \u03bcR when the body is sliding or on the point of sliding. Otherwise use F \u2264 \u03bcR.',
    see: ['friction', 'coefficient-of-friction'],
  },
  {
    id: 'contact-force',
    term: 'contact force',
    strand: 'me-statics',
    def: 'The single force a surface exerts on a body, made of two parts at right angles: the normal reaction R, perpendicular to the surface, and the friction F, along it. Its size is the square root of F\u00b2 + R\u00b2.',
    example: 'A friction of 12 newtons and a normal reaction of 5 newtons give a contact force of 13 newtons.',
    watch: 'The contact force is the total of R and F. Do not draw it as well as R and F on one force diagram.',
    see: ['friction'],
  },
];
