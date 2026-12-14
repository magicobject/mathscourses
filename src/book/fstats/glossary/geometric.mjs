// Glossary entries owned by the geometric topic (src/pages/courses/further-statistics/geometric.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'geometric-distribution',
    term: 'Geometric distribution',
    strand: 'fs-discrete',
    def: 'The model for the number of the trial on which the first success happens, when the trials are independent and each is a success with the same probability p. If X is Geo(p), then P(X = x) = (1 − p)^(x − 1) p for x = 1, 2, 3 and so on, with mean 1/p and variance (1 − p)/p².',
    example: 'The number of rolls of a fair dice up to and including the first six is Geo(1/6), with mean 6.',
    watch: 'In this course X counts the trial with the success too. Some books count only the failures before it, and their formulas are different.',
    see: ['trial', 'first-success'],
  },
  {
    id: 'trial',
    term: 'Trial',
    strand: 'fs-discrete',
    def: 'One go at something that ends in a success or a failure, such as one roll of a dice, one free throw or one phone call. A geometric or binomial model needs independent trials with the same probability of success.',
    example: 'Each roll of a dice is a trial, and a six is a success.',
  },
  {
    id: 'first-success',
    term: 'First success',
    strand: 'fs-discrete',
    def: 'The first trial whose outcome is the event you are waiting for. A geometric variable is the number of that trial, so X = 4 means three failures and then a success.',
    example: 'With rolls 3, 5, 2, 6, the first success (a six) is on trial 4.',
    watch: 'A success is the event you wait for, even when it is something bad, such as a faulty part.',
  },
];
