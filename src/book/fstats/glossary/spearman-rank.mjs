// Glossary entries owned by the spearman-rank topic (src/pages/courses/further-statistics/spearman-rank.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'rank',
    term: 'Rank',
    strand: 'fs-bivariate',
    def: 'The position of a value when the values are put in order. The smallest gets rank 1, the next rank 2, and so on (or the largest gets rank 1, as long as both variables are ranked the same way).',
    example: 'Ranked from smallest, the values 40, 25 and 31 get ranks 3, 1 and 2.',
    watch: 'Rank both variables in the same direction. Ranking one upwards and the other downwards turns the sign of the coefficient round.',
    see: ['spearmans-rank-correlation-coefficient', 'tied-ranks'],
  },
  {
    id: 'spearmans-rank-correlation-coefficient',
    term: 'Spearman\u2019s rank correlation coefficient',
    strand: 'fs-bivariate',
    def: 'A number from -1 to 1 that measures how well two rankings agree: the product moment correlation coefficient of the ranks. With no tied ranks it is 1 minus 6 times the sum of d squared, divided by n(n squared - 1), where d is the difference between the two ranks of each item.',
    example: 'For 4 items with the sum of d squared equal to 2, r_s = 1 - 12/60 = 0.8.',
    watch: 'The 1 minus is part of the formula. Without it, two rankings that agree well give a value near 0.',
    see: ['rank', 'monotonic', 'product-moment-correlation-coefficient'],
  },
  {
    id: 'tied-ranks',
    term: 'Tied ranks',
    strand: 'fs-bivariate',
    def: 'Equal values share the places they would fill in the order, and each one gets the mean of those ranks.',
    example: 'In 12, 19, 30, 30 the two 30s fill places 3 and 4, so each gets rank 3.5.',
    watch: 'With tied ranks the short formula is no longer exact: the exact value is the product moment correlation coefficient of the ranks.',
    see: ['rank'],
  },
  {
    id: 'monotonic',
    term: 'Monotonic',
    strand: 'fs-bivariate',
    def: 'A pattern in which one variable always goes up as the other goes up (or always goes down), even if the points follow a curve and not a straight line.',
    example: 'The points (10, 12), (20, 13), (30, 50) and (40, 51) always rise, so the pattern is monotonic and the rank coefficient is 1.',
    watch: 'A monotonic curve gives a rank coefficient of 1 or -1, but a product moment coefficient that is less than 1 in size.',
    see: ['spearmans-rank-correlation-coefficient'],
  },
];
