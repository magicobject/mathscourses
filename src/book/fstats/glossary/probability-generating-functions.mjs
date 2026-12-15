// Glossary entries owned by the probability generating functions topic (src/pages/courses/further-statistics/probability-generating-functions.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'probability-generating-function',
    term: 'Probability generating function',
    strand: 'fs-discrete',
    def: 'For a random variable X whose values are whole numbers 0, 1, 2 and so on, the function G_X(t) = E(t^X) = P(X = 0) + P(X = 1)t + P(X = 2)t\u00b2 + \u2026 . The coefficient of t^x is P(X = x). G_X(1) = 1, the mean is G\u2032(1), and the variance is G\u2033(1) + G\u2032(1) \u2212 (G\u2032(1))\u00b2.',
    example: 'The number of heads when two fair coins are tossed has generating function 0.25 + 0.5t + 0.25t\u00b2.',
    watch: 'For a sum of independent variables, multiply the generating functions; never add them. G(0) is P(X = 0), not 1.',
    see: ['expectation', 'independent-random-variables'],
  },
];
