// Glossary entries owned by the step-inequalities-amgm topic (src/pages/courses/beyond/step-inequalities-amgm.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'am-gm-inequality',
    term: 'AM-GM inequality',
    strand: 'be-step',
    def: 'For positive numbers, the arithmetic mean is at least the geometric mean. For two numbers a and b: (a + b)/2 is at least the square root of ab. For three: (a + b + c)/3 is at least the cube root of abc.',
    example: 'For 2 and 8 the arithmetic mean is 5 and the geometric mean is the square root of 16, which is 4. And 5 is at least 4.',
    watch: 'It needs positive numbers (or zero). For negative numbers the direction can fail.',
  },
  {
    id: 'equality-case',
    term: 'equality case',
    strand: 'be-step',
    def: 'The values at which an inequality becomes an equality. For the AM-GM inequality it is when all the numbers are equal.',
    example: 'x + 9/x is at least 6, with equality when x = 9/x, that is x = 3.',
    watch: 'Find the equality case and check it is allowed. If it is not, the bound is not the least value.',
  },
  {
    id: 'attained-value',
    term: 'attained value',
    strand: 'be-step',
    def: 'A bound that some allowed input actually reaches. A least value must be a bound that is attained: showing x + 9/x is at least 6 is not enough, because 6 might never occur.',
    example: 'x + 9/x is at least 6 and equals 6 at x = 3, so 6 is its attained least value.',
    watch: 'A bound that is never reached is a bound, but it is not the least or greatest value.',
  },
];
