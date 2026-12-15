// Glossary entries owned by the cumulative distribution functions topic (src/pages/courses/further-statistics/cumulative-distribution-functions.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The median of a
// distribution is defined in the expectation and variance topic (the discrete case) and linked from here.
export const GLOSSARY_ENTRIES = [
  {
    id: 'cumulative-distribution-function',
    term: 'Cumulative distribution function',
    strand: 'fs-continuous',
    def: 'The function F(x), the probability that the random variable is at most x. For a continuous variable it is the area under the density from the start of its interval up to x, so it rises from 0 to 1 and never decreases. Differentiating it gives the density.',
    example: 'If F(5) = 0.7, then 70% of the probability lies at or below 5, and P(X > 5) = 0.3.',
    watch: 'F(x) is a probability, not a value of X. A median is a value of X, found by solving F(m) = 0.5.',
    see: ['probability-density-function', 'median-of-a-distribution', 'quartile'],
  },
  {
    id: 'quartile',
    term: 'Quartile',
    strand: 'fs-continuous',
    def: 'A value of a continuous random variable that splits the probability into quarters. The lower quartile has F = 0.25 below it, and the upper quartile has F = 0.75. The interquartile range is the upper quartile minus the lower.',
    example: 'If F(x) = x/20 for x from 0 to 20, the lower quartile is 5 and the upper quartile is 15.',
    watch: 'A quartile is a value of X, found by solving F = 0.25 or F = 0.75, and the root must lie inside the interval.',
    see: ['cumulative-distribution-function', 'percentile'],
  },
  {
    id: 'percentile',
    term: 'Percentile',
    strand: 'fs-continuous',
    def: 'The pth percentile of a continuous random variable is the value with a probability of p/100 below it, found by solving F(x) = p/100. The median is the 50th percentile.',
    example: 'If F(x) = x/40 for x from 0 to 40, the 90th percentile solves x/40 = 0.9, so it is 36.',
    watch: 'The percentile is a value of X, not a probability, and the 90th percentile has 90% of the probability below it, not above.',
    see: ['quartile', 'cumulative-distribution-function'],
  },
];
