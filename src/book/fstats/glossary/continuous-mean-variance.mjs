// Glossary entries owned by the continuous mean and variance topic (src/pages/courses/further-statistics/continuous-mean-variance.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The variance,
// standard deviation, linear coding, median and mode are defined in the expectation and variance topic and the two
// continuous topics before this one, and linked from here.
export const GLOSSARY_ENTRIES = [
  {
    id: 'expectation-of-a-continuous-random-variable',
    term: 'Expectation of a continuous random variable',
    strand: 'fs-continuous',
    def: 'The mean of a continuous random variable X with density f(x): E(X) is the integral of x f(x) over the values X can take. It is the balance point of the density curve, and it is also written μ.',
    example: 'If f(x) = x/32 for 0 ≤ x ≤ 8, then E(X) is the integral of x²/32 from 0 to 8, which is 16/3, about 5.33.',
    watch: 'Integrate x f(x), not f(x): the integral of f(x) alone is always 1. The mean need not be the middle of the interval or the highest point of the curve.',
    flip: 'Given E(X), the equation it makes can find a constant or a limit in the density.',
    see: ['expectation', 'variance-of-a-random-variable', 'skewness'],
  },
  {
    id: 'skewness',
    term: 'Skewness [Edexcel]',
    strand: 'fs-continuous',
    def: 'How lopsided a distribution is. If the longer tail is on the right the skew is positive, and the mean is above the median, which is above the mode. If the longer tail is on the left the skew is negative, and the order is reversed. A symmetrical distribution has no skew, and its mean equals its median.',
    example: 'A density with mean 8.1, median 7.6 and mode 6.9 has positive skew: the mean is above the median and the median is above the mode.',
    watch: 'Positive skew means a long tail to the right, not that the mean is positive. The order of the three averages is a guide for a curve with one hump, not a proof.',
    see: ['median-of-a-distribution', 'mode-of-a-density', 'expectation-of-a-continuous-random-variable'],
  },
];
