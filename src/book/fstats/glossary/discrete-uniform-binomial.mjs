// Glossary entries owned by the discrete-uniform-binomial topic (src/pages/courses/further-statistics/discrete-uniform-binomial.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'discrete-uniform-distribution',
    term: 'Discrete uniform distribution',
    strand: 'fs-discrete',
    def: 'The model for a variable that takes each of the whole numbers 1, 2, 3 and so on up to k with the same probability, 1/k. Its mean is (k + 1)/2 and its variance is (k² − 1)/12.',
    example: 'The score on a fair six-sided dice is uniform on 1 to 6, with mean 3.5 and variance 35/12.',
    watch: 'The formulas need the values to run from 1 to k. For values that start somewhere else, move them first: the mean moves too, but the variance does not change.',
  },
  {
    id: 'mean-of-a-binomial',
    term: 'Mean of a binomial distribution',
    strand: 'fs-discrete',
    def: 'If X is B(n, p), its mean is E(X) = np: n trials, each a success with probability p, give np successes on average.',
    example: 'If X is B(40, 0.15), then E(X) = 40 × 0.15 = 6.',
    see: ['variance-of-a-binomial'],
  },
  {
    id: 'variance-of-a-binomial',
    term: 'Variance of a binomial distribution',
    strand: 'fs-discrete',
    def: 'If X is B(n, p), its variance is Var(X) = np(1 − p), the mean multiplied by the probability of failure. It is never more than the mean.',
    example: 'If X is B(50, 0.3), then Var(X) = 50 × 0.3 × 0.7 = 10.5.',
    watch: 'Dividing the variance by the mean gives 1 − p. A variance bigger than the mean means the variable cannot be binomial.',
    see: ['mean-of-a-binomial'],
  },
];
