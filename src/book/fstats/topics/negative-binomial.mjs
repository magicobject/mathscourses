// Search words and page facts for The negative binomial distribution topic page (src/pages/courses/further-statistics/negative-binomial.html).
export const TOPIC_EXTRAS = {
  words: ['negative-binomial-distribution'],
  aka: 'negative binomial distribution NB(r, p) waiting for the r-th success number of trials until the third success trials up to and including the last success P(X = x) = nCr(x - 1, r - 1) p^r (1 - p)^(x - r) r - 1 successes then a success mean r/p variance r(1 - p)/p^2 sum of r geometric waits geometric distribution is the case r = 1 binomial geometric or negative binomial which model fixed number of trials fixed number of successes at most x trials same as at least r successes in x trials finding r and p from the mean and variance variance divided by mean when the negative binomial model fails without replacement changing probability',
  facts: {
    buildsOn: {
      geometric: 'the geometric distribution Geo(p), its probabilities, its mean 1/p and its variance (1 - p)/p<sup>2</sup>',
      'al:binomial-positive': 'nCr, the number of ways of choosing r places from n, and how to find it on a calculator',
    },
    examBoards: 'Edexcel Further Statistics 1 only (sections 3.1 and 3.3). Every lesson on this page is for Edexcel. Check your own board&rsquo;s specification.',
    calculator: { use: 'nCr, powers, the binomial cumulative function, squares and square roots. No table is needed' },
    accuracyNotes: 'Probabilities are given to 4 decimal places, or exactly where the question says so. A number of successes, r, is a whole number.',
  },
};
