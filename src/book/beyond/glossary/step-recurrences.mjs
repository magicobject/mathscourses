// Glossary entries owned by the step-recurrences topic (src/pages/courses/beyond/step-recurrences.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'fixed-point-of-recurrence',
    term: 'fixed point of a recurrence',
    strand: 'be-step',
    def: 'A value L that the rule leaves unchanged: if a term equals L, the next term is L as well. For u(n+1) = a u(n) + b it solves L = aL + b, so L = b/(1 - a) when a is not 1.',
    example: 'For u(n+1) = 3u(n) - 2 the fixed point is 1, because 3 times 1 minus 2 is 1.',
    watch: 'Subtracting the fixed point from every term turns the rule into a plain geometric one.',
  },
  {
    id: 'auxiliary-equation',
    term: 'auxiliary equation',
    strand: 'be-step',
    def: 'The quadratic you get by trying u(n) = r to the power n in a second-order recurrence. For u(n+2) = p u(n+1) + q u(n) it is r squared = p r + q, and its roots give the building blocks of the formula.',
    example: 'For u(n+2) = 5u(n+1) - 6u(n) the auxiliary equation is r squared - 5r + 6 = 0, with roots 2 and 3.',
    watch: 'Move every term to one side before reading off the roots, and check the signs.',
  },
  {
    id: 'closed-form',
    term: 'closed form',
    strand: 'be-step',
    def: 'A formula that gives any term of a sequence directly from n, without working through the earlier terms.',
    example: 'For u(n+1) = 2u(n) + 1 with u(1) = 1, the closed form is u(n) = 2 to the power n minus 1.',
    watch: 'Test a closed form on the first two or three terms before relying on it.',
  },
];
