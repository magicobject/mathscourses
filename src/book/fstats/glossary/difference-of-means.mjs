// Glossary entries owned by the comparing two means topic (src/pages/courses/further-statistics/difference-of-means.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The test
// statistic is defined on the large-sample tests topic, the standard error on the sample mean topic, the confidence
// interval on the confidence intervals topic, and independent random variables on the combining random variables topic:
// they are linked, not defined again.
export const GLOSSARY_ENTRIES = [
  {
    id: 'two-sample-test',
    term: 'Two-sample test',
    strand: 'fs-testing',
    def: 'A test of whether the means of two populations differ, made from one random sample of each, taken independently. The test statistic is the difference of the two sample means, divided by the standard error of that difference, which is the square root of (the variance of the first sample mean plus the variance of the second).',
    example: 'A random sample of 40 values from one population has a mean of 53, and an independent random sample of 50 values from another has a mean of 51. With both standard deviations known to be 5, the standard error of the difference is the square root of (25/40 + 25/50), and the test statistic is 2 divided by it.',
    watch: 'The variances add, even though the means subtract. Never subtract the variances, and never add the standard deviations. Each sample keeps its own size in its own term.',
    flip: 'Given the critical value and the two standard errors, work back to the smallest difference of sample means that the test would call significant.',
    see: [],
  },
];
