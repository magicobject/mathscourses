// Glossary entries owned by the negative binomial topic (src/pages/courses/further-statistics/negative-binomial.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'negative-binomial-distribution',
    term: 'Negative binomial distribution',
    strand: 'fs-discrete',
    def: 'The model for the number of the trial on which the r-th success happens, when the trials are independent and each is a success with the same probability p. If X is NB(r, p), then P(X = x) = nCr(x − 1, r − 1) p^r (1 − p)^(x − r) for x = r, r + 1, r + 2 and so on, with mean r/p and variance r(1 − p)/p².',
    example: 'The number of tosses of a fair coin up to and including the third head is NB(3, 0.5), with mean 6.',
    watch: 'X counts the trial with the last success too, as in the geometric distribution, and its smallest value is r. NB(1, p) is the geometric distribution Geo(p).',
    see: ['geometric-distribution', 'trial'],
  },
];
