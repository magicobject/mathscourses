// Glossary entries owned by the step-integration-tricks topic (src/pages/courses/beyond/step-integration-tricks.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'symmetric-limits',
    term: 'symmetric limits',
    strand: 'be-step',
    def: 'Limits of the form -a and a, equally far either side of zero. An odd function integrates to 0 over them, and an even function gives twice its integral from 0 to a.',
    example: 'The integral of x cubed from -2 to 2 is 0, because the area below the axis cancels the area above.',
    watch: 'Split a sum into odd and even parts first: only the odd parts vanish.',
  },
  {
    id: 'reflection-substitution',
    term: 'reflection substitution',
    strand: 'be-step',
    def: 'The substitution u = a - x in an integral from 0 to a. It turns f(x) into f(a - x); the limits swap and the minus sign from dx swaps them back, so the integral of f(x) equals the integral of f(a - x).',
    example: 'The integral of x squared from 0 to 3 equals the integral of (3 - x) squared from 0 to 3; both are 9.',
    watch: 'The limits swap places, and the minus sign from dx = -du swaps them back.',
  },
  {
    id: 'integral-reduction-step',
    term: 'reduction step for an integral',
    strand: 'be-step',
    def: 'One application of integration by parts that turns an integral into one with a smaller power of (1 - x), so repeating it ends at an integral you can write down.',
    example: 'For I(m, n), the integral of x^m (1 - x)^n from 0 to 1, one step gives I(m, n) = n/(m + 1) times I(m + 1, n - 1).',
    watch: 'Each step lowers n by 1 and raises m by 1, so after n steps the second factor has gone.',
  },
];
