// Glossary entries owned by the sign test and Wilcoxon signed-rank test topic (src/pages/courses/further-statistics/sign-wilcoxon.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. Rank is
// defined on the Spearman topic and paired sample on the paired t-test topic: they are linked, not defined again.
export const GLOSSARY_ENTRIES = [
  {
    id: 'non-parametric-test',
    term: 'Non-parametric test',
    strand: 'fs-testing',
    def: 'A hypothesis test that does not assume the population has a particular distribution, such as a normal one. It usually tests the median, using only the signs or the ranks of the data.',
    example: 'The lengths of 11 phone calls are very skewed, so a test that assumes a normal population does not fit them. A sign test of their median does.',
    watch: 'A non-parametric test still has assumptions: a random sample, and for the Wilcoxon signed-rank test a population that is symmetric about its median.',
    see: ['sign-test', 'wilcoxon-signed-rank-test'],
  },
  {
    id: 'sign-test',
    term: 'Sign test',
    strand: 'fs-testing',
    def: 'A test of a population median that counts how many values lie above the median in H0. If H0 is true, each value is above it with probability one half, so the count has a binomial distribution B(n, 0.5).',
    example: 'With a median of 70 in H0, the values 72, 65, 81 and 77 give three plus signs and one minus sign.',
    watch: 'A value equal to the median in H0 has no sign: leave it out, and reduce n by one.',
    see: ['non-parametric-test', 'wilcoxon-signed-rank-test'],
  },
  {
    id: 'wilcoxon-signed-rank-test',
    term: 'Wilcoxon signed-rank test',
    strand: 'fs-testing',
    def: 'A test of a population median that ranks the differences from the median in H0 by size, ignoring their signs. W+ is the sum of the ranks of the positive differences and W- the sum for the negative ones; T is the smaller of the two, and H0 is rejected when T is at most the critical value.',
    example: 'With a median of 70 in H0, the values 74 and 61 give differences 4 and -9, with ranks 1 and 2. So W+ = 1, W- = 2 and T = 1.',
    watch: 'Rank the sizes of the differences, not the signed differences, and reject for a small T, never a large one.',
    see: ['sign-test', 'non-parametric-test'],
  },
];
