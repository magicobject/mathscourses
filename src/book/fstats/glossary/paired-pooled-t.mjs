// Glossary entries owned by the paired and two-sample t-tests topic (src/pages/courses/further-statistics/paired-pooled-t.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The
// t-distribution and the one-sample t-test are defined on the t-distribution topic, and the two-sample test on the
// comparing two means topic: they are linked, not defined again.
export const GLOSSARY_ENTRIES = [
  {
    id: 'paired-sample',
    term: 'Paired sample',
    strand: 'fs-testing',
    def: 'Data in which each value in one sample is linked to exactly one value in the other: the same subject measured twice, or two matched subjects. A paired sample is analysed through the differences d, one for each pair, as a single sample: the test statistic is the mean difference divided by s_d/\u221an, with n \u2212 1 degrees of freedom, where n is the number of pairs.',
    example: 'Four cooks each make a dish with two ovens, and each gives a difference in cooking time. The four differences are one sample, with 3 degrees of freedom.',
    watch: 'Paired values are not independent, so never treat them as two independent samples. The assumption is that the differences are normal.',
    flip: 'Given the degrees of freedom of a paired test, work back to the number of pairs: one more.',
    see: ['pooled-estimate-of-variance'],
  },
  {
    id: 'pooled-estimate-of-variance',
    term: 'Pooled estimate of variance',
    strand: 'fs-testing',
    def: 'One estimate of a variance that two populations are assumed to share, made from two independent samples: s_p\u00b2 = ((n_X \u2212 1)s_X\u00b2 + (n_Y \u2212 1)s_Y\u00b2) / (n_X + n_Y \u2212 2). Each sample variance is weighted by its degrees of freedom, so the larger sample counts for more.',
    example: 'A sample of 10 with s\u00b2 = 4 and a sample of 19 with s\u00b2 = 13 give (9 \u00d7 4 + 18 \u00d7 13) / 27 = 10.',
    watch: 'Pool only when the two population variances can be taken as equal, and say so. It is a plain average only when the samples are the same size.',
    flip: 'Given the pooled variance and one sample, work back to the other sample variance: multiply out the denominator, then take away the known part.',
    see: ['paired-sample'],
  },
];
