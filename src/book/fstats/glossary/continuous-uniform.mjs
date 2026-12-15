// Glossary entries owned by the continuous uniform topic (src/pages/courses/further-statistics/continuous-uniform.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The
// cumulative distribution function, the mean and variance of a continuous variable and linear coding are defined in
// the topics before this one, and linked from here.
export const GLOSSARY_ENTRIES = [
  {
    id: 'continuous-uniform-distribution',
    term: 'Continuous uniform distribution',
    strand: 'fs-continuous',
    def: 'The distribution of a continuous random variable that is equally likely to be anywhere in an interval from a to b, written U[a, b]. Its density is a flat rectangle of height 1/(b \u2212 a), so a probability is a width divided by the whole width. Its mean is (a + b)/2 and its variance is (b \u2212 a)\u00b2/12. It is also called the rectangular distribution.',
    example: 'A random number between 0 and 5, with every value equally likely, has X ~ U[0, 5]. Its density is 0.2 and its mean is 2.5.',
    watch: 'The height is one over the width b \u2212 a, not one over b. The variance uses the width squared, not a + b.',
    flip: 'Given the mean and variance, the width comes from (b \u2212 a)\u00b2 = 12 times the variance, and the ends from the mean, half a width either way.',
    see: ['probability-density-function', 'cumulative-distribution-function', 'expectation-of-a-continuous-random-variable'],
  },
];
