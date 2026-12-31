// Glossary entries owned by the testing a mean with a large sample topic (src/pages/courses/further-statistics/large-sample-tests.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The standard
// error is defined on the sample mean and central limit theorem topic, and the p-value, critical value and critical region
// on the Poisson tests topic: they are linked, not defined again.
export const GLOSSARY_ENTRIES = [
  {
    id: 'test-statistic',
    term: 'Test statistic',
    strand: 'fs-testing',
    def: 'The number worked out from the sample that a hypothesis test compares with what the null hypothesis predicts. For a mean with a large sample it is (sample mean minus the claimed mean) divided by the estimated standard error s/\u221an, and if the null hypothesis is true it is close to a standard normal value.',
    example: 'A sample of 50 values has a mean of 12.6 and s = 3. For the claim that the population mean is 12, the standard error is 3/\u221a50 and the test statistic is (12.6 \u2212 12)/(3/\u221a50), which is 1.41 to 3 significant figures.',
    watch: 'The test statistic measures the gap between the sample mean and the claim in standard errors, not in the units of the data. A statistic of 1.41 means 1.41 standard errors, whatever the data measure.',
    flip: 'Given the critical value, the standard error and the claimed mean, work back to the smallest sample mean that makes the test statistic reach the critical value.',
    see: ['large-sample-test', 'standard-error'],
  },
  {
    id: 'large-sample-test',
    term: 'Large-sample test',
    strand: 'fs-testing',
    def: 'A test of a population mean that uses the central limit theorem, so that the population need not be normal, and the estimate s in place of the unknown standard deviation \u03c3 (the Greek letter sigma). It is reliable when the sample is random and large. The result is approximate.',
    example: 'A random sample of 100 values from a population of unknown shape and unknown standard deviation can be tested against a claimed mean with a large-sample test.',
    watch: 'Do not say that the population is normal because of the central limit theorem. The theorem says the sample mean is close to normal for a large sample. It says nothing about single values.',
    flip: 'Given the decision of a test, work back to the sample mean or the sample size that would have produced it.',
    see: ['test-statistic', 'standard-error'],
  },
];
