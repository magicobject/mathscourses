// Glossary entries owned by the dimensional-analysis topic (src/pages/courses/further-mechanics/dimensional-analysis.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'dimension',
    term: 'Dimension',
    strand: 'fm-models',
    def: 'What kind of quantity something is, written with the letters M (mass), L (length) and T (time) and their powers. The dimensions of a quantity are written in square brackets: the dimensions of a velocity are [velocity] = L T to the power minus 1.',
    example: 'A metre, a mile and a light year are three different units, but every one of them measures a length, so each has dimension L.',
    watch: 'A dimension is not a unit. kg m s to the power minus 2 is the SI unit of force; M L T to the power minus 2 is its dimensions.',
    see: ['dimensional-analysis', 'dimensionless'],
  },
  {
    id: 'dimensional-analysis',
    term: 'Dimensional analysis',
    strand: 'fm-models',
    def: 'Using the dimensions of the quantities in a formula to check that the formula could be right, to find unknown powers in a proposed formula, or to find the dimensions and units of a constant.',
    example: 'If a time t depends only on a length l and the acceleration g, matching the powers of L and T gives t = k times the square root of l over g, for some number k.',
    watch: 'It cannot find a number such as 2π or one half, and a formula that passes the check may still be wrong.',
    see: ['dimension', 'dimensionally-consistent'],
  },
  {
    id: 'dimensionally-consistent',
    term: 'Dimensionally consistent',
    strand: 'fm-models',
    def: 'A formula is dimensionally consistent when both sides, and every term that is added or subtracted, have the same dimensions.',
    example: 'In v squared = u squared + 2as each of the three terms has dimensions L squared T to the power minus 2, so the formula is dimensionally consistent.',
    watch: 'Consistent does not mean correct: v squared = u squared + 4as is consistent too, and wrong.',
    see: ['dimension', 'dimensional-analysis'],
  },
  {
    id: 'dimensionless',
    term: 'Dimensionless',
    strand: 'fm-models',
    def: 'Having no dimensions: every power of M, L and T is 0. Pure numbers, ratios of two quantities of the same kind, and angles measured in radians are dimensionless.',
    example: 'An angle in radians is an arc length divided by a radius, a length over a length, so it is dimensionless.',
    watch: 'The sine, cosine or exponential of something only makes sense when that something is dimensionless.',
    see: ['dimension'],
  },
];
