// Glossary entries owned by the Wilcoxon rank-sum test topic (src/pages/courses/further-statistics/wilcoxon-rank-sum.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. Rank is
// defined on the Spearman topic and non-parametric test on the sign and signed-rank topic: they are linked, not defined again.
export const GLOSSARY_ENTRIES = [
  {
    id: 'wilcoxon-rank-sum-test',
    term: 'Wilcoxon rank-sum test',
    strand: 'fs-testing',
    def: 'A test of whether two populations have the same median, from two independent samples. All the values are ranked together, and R_m is the sum of the ranks of the smaller sample, of size m. W is the smaller of R_m and m(m + n + 1) - R_m, and H0 is rejected when W is at most the critical value.',
    example: 'Ranked together with 50, 60 and 80, the values 40 and 70 get ranks 1 and 4, so their rank sum R_m is 1 + 4.',
    watch: 'Rank the two samples together, not separately, and add the ranks of the smaller sample.',
    see: ['non-parametric-test', 'wilcoxon-signed-rank-test'],
  },
];
