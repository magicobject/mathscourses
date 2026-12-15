// Glossary entries owned by the distribution of a function of a random variable topic
// (src/pages/courses/further-statistics/functions-of-random-variables.html). A term taught by two topics is defined once, in
// the earlier topic; later topics link to it with {term:id}. The cumulative distribution function and the probability
// density function are defined in the earlier continuous topics.
export const GLOSSARY_ENTRIES = [
  {
    id: 'transformation-of-a-random-variable',
    term: 'Transformation of a random variable',
    strand: 'fs-continuous',
    def: 'A new random variable Y = h(X) worked out from an old one X by a function h. Its cumulative distribution function G(y), the probability that Y is at most y, is found by rewriting the inequality in X and using the cumulative distribution function F of X. Differentiating G gives the density of Y.',
    example: 'If X is the side of a square and Y = X squared is its area, then the chance that the area is at most 16 is the chance that the side is at most 4, which is F(4).',
    watch: 'Work out the new range of Y first, and turn the inequality round when h is decreasing. Never put a value of Y straight into the density of X.',
    see: ['cumulative-distribution-function', 'probability-density-function'],
  },
];
