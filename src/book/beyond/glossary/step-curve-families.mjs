// Glossary entries owned by the step-curve-families topic (src/pages/courses/beyond/step-curve-families.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'family-of-curves',
    term: 'family of curves',
    strand: 'be-step',
    def: 'A set of curves that share one rule but differ by a letter (a parameter), such as y = x squared + k for different values of k. Questions ask what changes as the parameter changes.',
    example: 'The curves y = x squared + k are all the same parabola, moved up or down by k.',
    watch: 'Fix the shape first, then see how the parameter moves it.',
  },
  {
    id: 'tangency-condition',
    term: 'tangency condition',
    strand: 'be-step',
    def: 'The equation that says a line just touches a curve instead of crossing it. Put the line into the curve to get a quadratic, and the line touches when that quadratic has one repeated root, so its discriminant is 0.',
    example: 'The line y = kx touches y = x squared + 9 when x squared - kx + 9 = 0 has a repeated root: k squared - 36 = 0, so k = 6 (for k > 0).',
    watch: 'Two crossings need a positive discriminant, none needs a negative one.',
  },
  {
    id: 'distance-sum-graph',
    term: 'sum of distances graph',
    strand: 'be-step',
    def: 'The graph of |x - a| + |x - b|, which gives the total distance from x to the two points a and b. It has a flat bottom between a and b, where the total is the distance between them, and rises at slope 1 either side.',
    example: 'For |x - 1| + |x - 7| the lowest value is 6, reached for every x from 1 to 7.',
    watch: 'The line y = k meets this graph twice only when k is above the flat bottom.',
  },
];
