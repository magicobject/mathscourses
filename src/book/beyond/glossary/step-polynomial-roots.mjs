// Glossary entries owned by the step-polynomial-roots topic (src/pages/courses/beyond/step-polynomial-roots.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'sum-of-roots',
    term: 'sum and product of roots',
    strand: 'be-step',
    def: 'For x squared + bx + c = 0 with roots alpha and beta, alpha + beta = -b and alpha times beta = c. For a cubic x cubed + px squared + qx + r = 0 the roots add to -p, the products in pairs add to q, and the product of all three is -r.',
    example: 'For x squared - 7x + 10 = 0 the roots add to 7 and multiply to 10 (they are 2 and 5).',
    watch: 'Watch the signs: the sum of the roots is minus the coefficient of x (for a monic quadratic).',
  },
  {
    id: 'symmetric-function-of-roots',
    term: 'symmetric function of the roots',
    strand: 'be-step',
    def: 'An expression in the roots that does not change when two of the roots are swapped. Every one can be written using the sum and product of the roots, so it can be found without solving the equation.',
    example: 'alpha squared + beta squared = (alpha + beta) squared - 2 alpha beta, which is 49 - 20 = 29 when the roots of x squared - 7x + 10 = 0 are used.',
    watch: 'An expression such as alpha squared + 2 beta is not symmetric, and cannot be found this way.',
  },
  {
    id: 'transformed-roots',
    term: 'transformed roots',
    strand: 'be-step',
    def: 'A new set of roots made from the old ones, such as 2 alpha and 2 beta, or alpha + 1 and beta + 1. To build the equation that has them, find their sum and product from the old sum and product.',
    example: 'If alpha + beta = 5 and alpha beta = 3, the roots 2 alpha and 2 beta add to 10 and multiply to 12, so they are the roots of x squared - 10x + 12 = 0.',
    watch: 'Scaling the roots by k scales the product by k squared, not by k.',
  },
];
