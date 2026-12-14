// Glossary entries owned by the continuous random variables topic (src/pages/courses/further-statistics/continuous-random-variables.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'continuous-random-variable',
    term: 'Continuous random variable',
    strand: 'fs-continuous',
    def: 'A random variable that can take any value in an interval, such as a length, a time or a mass, rather than only separate values. Its probabilities are areas under a density curve, so the probability of any one exact value is 0.',
    example: 'The time a kettle takes to boil can be any number of seconds between about 100 and 200, so it is continuous.',
    watch: 'Because P(X = c) = 0 for every single value c, P(X < c) and P(X <= c) are the same.',
    see: ['probability-density-function'],
  },
  {
    id: 'probability-density-function',
    term: 'Probability density function',
    strand: 'fs-continuous',
    def: 'The function f(x) of a continuous random variable whose area between two values is the probability that the variable lies between them. It is never negative, and the total area under it is 1.',
    example: 'With f(x) = x/72 for 0 <= x <= 12 and 0 otherwise, P(X < 6) is the area from 0 to 6, which is 36/144 = 0.25.',
    watch: 'f(x) is a height, not a probability: it can be more than 1. A probability comes from an area, found by integrating f.',
    see: ['continuous-random-variable', 'mode-of-a-density'],
  },
  {
    id: 'mode-of-a-density',
    term: 'Mode of a density',
    strand: 'fs-continuous',
    def: 'The value of x where the probability density function is highest. At the peak of a hump the gradient is 0, so f\u2032(x) = 0 there; the highest point can also be at an end of the interval.',
    example: 'f(x) = 2x/49 for 0 <= x <= 7 rises all the way, so its mode is at the right-hand end, 7.',
    watch: 'Check that the value where f\u2032(x) = 0 is a highest point, not a lowest one, and compare it with the ends of the interval.',
    see: ['probability-density-function', 'mode-of-a-distribution'],
  },
];
