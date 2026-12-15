// Glossary entries owned by the combining random variables topic (src/pages/courses/further-statistics/linear-combinations.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. Expectation,
// variance, standard deviation and linear coding are defined on the expectation and variance topic, and linked from here.
export const GLOSSARY_ENTRIES = [
  {
    id: 'independent-random-variables',
    term: 'Independent random variables',
    strand: 'fs-estimation',
    def: 'Two random variables are independent when the value one of them takes tells you nothing about the value of the other. The scores on two separate dice are independent. The variances of independent variables add, and the rule for the variance of a sum or difference is not true without this condition.',
    example: 'The weights of two people chosen at random are independent. The height and weight of one person are not, because a taller person tends to be heavier.',
    watch: 'Say that you are assuming independence when you use the rule. A variable and a multiple of itself are never independent.',
    flip: 'Given the variance of a sum or a difference of independent variables, the variance of one of them is found by taking the other variances away.',
    see: ['linear-combination', 'variance-of-a-random-variable'],
  },
  {
    id: 'linear-combination',
    term: 'Linear combination',
    strand: 'fs-estimation',
    def: 'An expression of the form aX + bY + c, where a, b and c are fixed numbers and X and Y are random variables. A sum X + Y, a difference X \u2212 Y, a multiple 3X and a cost such as 12 + 0.04X + 0.15Y are all linear combinations. The mean of a linear combination follows the same pattern as the expression, and the variance uses the squares of the multipliers.',
    example: 'A baker pays \u00a3X per kilogram for flour and \u00a3Y per kilogram for butter. An order of 3 kg of flour and 2 kg of butter costs 3X + 2Y.',
    watch: 'The number added at the end changes the mean but never the variance. A multiple 3X is one value counted three times, and it is not the same as three separate values X\u2081 + X\u2082 + X\u2083.',
    flip: 'Given the variance of a linear combination, a missing multiplier is found by solving an equation in its square.',
    see: ['independent-random-variables', 'linear-coding', 'expectation'],
  },
];
