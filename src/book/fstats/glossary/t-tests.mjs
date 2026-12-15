// Glossary entries owned by the t-distribution topic (src/pages/courses/further-statistics/t-tests.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The test
// statistic is defined on the large-sample tests topic, and the confidence interval on the confidence intervals topic:
// they are linked, not defined again.
export const GLOSSARY_ENTRIES = [
  {
    id: 't-distribution',
    term: 't-distribution',
    strand: 'fs-testing',
    def: 'The distribution of (sample mean minus the population mean) divided by s/\u221an, for a random sample of n values from a normal population. It is symmetrical about 0, like the standard normal, but with heavier tails, because s varies from sample to sample. It has \u03bd = n \u2212 1 degrees of freedom, and it gets closer to the standard normal as \u03bd grows.',
    example: 'For a random sample of 6 values from a normal population, the statistic has the t-distribution with 5 degrees of freedom, and its table row is the row for 5.',
    watch: 'The t-distribution is exact only when the population is normal. For a small sample from a skewed population it does not apply. Use \u03bd = n \u2212 1, not n.',
    flip: 'Given the degrees of freedom, work back to the sample size: n is one more than \u03bd.',
    see: ['one-sample-t-test'],
  },
  {
    id: 'one-sample-t-test',
    term: 'One-sample t-test',
    strand: 'fs-testing',
    def: 'A test of a claimed population mean from one small random sample, when the population is normal and its standard deviation is unknown. The test statistic is (sample mean minus the claimed mean) divided by s/\u221an, and it is compared with a critical value from the t-distribution with n \u2212 1 degrees of freedom.',
    example: 'A random sample of 4 values from a normal population has a mean of 20.5 and s = 0.6. For the claim that the mean is 20, the test statistic is 0.5 divided by 0.3, and it is compared with the t table with 3 degrees of freedom.',
    watch: 'State the assumption that the population is normal. Without it the t-distribution is not justified.',
    flip: 'Given the critical value, work back to the largest or smallest claimed mean that the sample would not reject.',
    see: ['t-distribution'],
  },
];
