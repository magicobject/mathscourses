// Glossary entries owned by the hypothesis-poisson topic (src/pages/courses/further-statistics/hypothesis-poisson.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'critical-region',
    term: 'Critical region',
    strand: 'fs-testing',
    def: 'The set of values of the test statistic that lead to rejecting the null hypothesis. It is chosen as large as possible while its probability, if the null hypothesis is true, is at most the significance level.',
    example: 'For a test of λ = 4 against λ > 4 at the 5% level, the critical region is X ≥ 9.',
    see: ['critical-value', 'actual-significance-level'],
  },
  {
    id: 'critical-value',
    term: 'Critical value',
    strand: 'fs-testing',
    def: 'The first value inside the critical region, at its edge. A two-tailed test has two critical values, one in each tail.',
    example: 'If the critical region is X ≥ 9, the critical value is 9.',
    watch: 'Check the value next to it as well: a critical value one out is a common slip.',
  },
  {
    id: 'p-value',
    term: 'p-value',
    strand: 'fs-testing',
    def: 'The probability, if the null hypothesis is true, of a result at least as extreme as the one observed, in the direction of the alternative hypothesis. If it is at most the significance level, the null hypothesis is rejected.',
    example: 'With X ~ Po(6) and an observed 1, a lower-tail p-value is P(X ≤ 1) = 0.0174.',
    watch: 'It includes the observed value. It is not the probability that the null hypothesis is true.',
  },
  {
    id: 'actual-significance-level',
    term: 'Actual significance level',
    strand: 'fs-testing',
    def: 'The probability of the critical region if the null hypothesis is true: the true chance of rejecting the null hypothesis when it is true. For a count it is usually less than the significance level asked for.',
    example: 'For the critical region X ≥ 9 with X ~ Po(4), the actual significance level is 0.0214.',
    see: ['critical-region'],
  },
];
