// Glossary entries owned by the tests and intervals for variances topic (src/pages/courses/further-statistics/variance-f-tests.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The
// chi-squared statistic and the t-distribution are defined on their own topics and are linked, not defined again.
export const GLOSSARY_ENTRIES = [
  {
    id: 'f-distribution',
    term: 'F-distribution',
    strand: 'fs-testing',
    def: 'The distribution of the ratio of two independent chi-squared variables, each divided by its own degrees of freedom. It takes only positive values, is skewed to the right, and has two degrees of freedom, written in order: \u03bd\u2081 for the numerator and \u03bd\u2082 for the denominator. A lower point of F with \u03bd\u2081 and \u03bd\u2082 degrees of freedom is 1 divided by the upper point of F with \u03bd\u2082 and \u03bd\u2081.',
    example: 'The ratio of two sample variances from normal populations with equal variances, from samples of 9 and 7, has the F-distribution with 8 and 6 degrees of freedom.',
    watch: 'The order matters: F with 8 and 6 degrees of freedom is not F with 6 and 8. The numerator\u2019s degrees of freedom come first, and they go with the sample whose variance is in the numerator.',
    flip: 'Given a lower point, work back to an upper point of the F-distribution with the two degrees of freedom swapped: take its reciprocal.',
    see: ['variance-ratio'],
  },
  {
    id: 'variance-ratio',
    term: 'Variance ratio',
    strand: 'fs-testing',
    def: 'The test statistic F = s\u00b2 of the sample with the larger variance, divided by s\u00b2 of the sample with the smaller one, for a test of whether two normal populations have equal variances. With the larger variance in the numerator the ratio is at least 1, so only the upper tail of the F-distribution is needed.',
    example: 'A sample of 12 with s\u00b2 = 16 and a sample of 5 with s\u00b2 = 4 give a variance ratio of 4, compared with F with 11 and 4 degrees of freedom.',
    watch: 'Put the larger sample variance in the numerator, and give its sample\u2019s degrees of freedom first. A two-tailed test at the 5% level then uses the 2.5% point, not the 5% point.',
    flip: 'Given the variance ratio and one sample variance, work back to the other: it is the larger one divided by the ratio, or the smaller one times it.',
    see: ['f-distribution'],
  },
];
