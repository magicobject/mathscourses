// Glossary entries owned by the step-polynomial-roots topic (src/pages/courses/beyond/step-polynomial-roots.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'sum-of-roots',
    term: 'sum and product of roots',
    strand: 'be-step',
    def: 'For x² + bx + c = 0 with roots α and β (the Greek letters alpha and beta), α + β = −b and αβ = c. For a cubic x³ + px² + qx + r = 0 the roots add to −p, the products in pairs add to q, and the product of all three is −r.',
    example: 'For x² − 7x + 10 = 0 the roots add to 7 and multiply to 10 (they are 2 and 5).',
    watch: 'Watch the signs: the sum of the roots is minus the coefficient of x (for a monic quadratic).',
  },
  {
    id: 'symmetric-function-of-roots',
    term: 'symmetric function of the roots',
    strand: 'be-step',
    def: 'An expression in the roots that does not change whichever two of the roots are swapped. Every polynomial one can be written using the sums and products of the roots that the coefficients give, so it can be found without solving the equation.',
    example: 'For roots α and β (the Greek letters alpha and beta), α² + β² = (α + β)² − 2αβ, which is 49 − 20 = 29 for the roots of x² − 7x + 10 = 0.',
    watch: 'An expression such as α + 2β is not symmetric. For x² − 7x + 10 = 0 it is 12 or 9, depending on which root is called α, so the sum and product alone do not fix it.',
  },
  {
    id: 'transformed-roots',
    term: 'transformed roots',
    strand: 'be-step',
    def: 'A new set of roots made from the old ones, such as 2α and 2β, or α + 1 and β + 1, where α and β (the Greek letters alpha and beta) are the old roots. To build the equation that has them, find their sum and product from the old sum and product.',
    example: 'If α + β = 5 and αβ = 3, the roots 2α and 2β add to 10 and multiply to 12, so they are the roots of x² − 10x + 12 = 0.',
    watch: 'Scaling the roots by k scales the product by k², not by k.',
  },
];
