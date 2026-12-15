// Search words and page facts for The Poisson distribution topic page (src/pages/courses/further-statistics/poisson.html).
export const TOPIC_EXTRAS = {
  words: ['poisson-distribution', 'rate', 'additive-property'],
  aka: 'poisson distribution Po(lambda) poisson model poisson probability poisson pd poisson cd cumulative probability events at random in an interval rate lambda mean and variance equal mean equals variance both lambda events occur singly independently at a constant average rate scaling the interval longer interval shorter interval per minute per hour sum of two independent poisson variables additive property poisson approximation to the binomial large n small p np at most at least fewer than more than at least one e to the minus lambda when the poisson model fails clusters rate changes through the day',
  facts: {
    buildsOn: {
      'expectation-variance': 'the mean E(X) and the variance Var(X) of a random variable, and what happens to them when you multiply a random variable by a number',
      'st:binomial': 'the binomial distribution: a fixed number of independent trials, and the probability of a number of successes',
      'al:exponentials-logs': 'the number e, the function e<sup>x</sup> and the natural logarithm, which undoes it',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 1, OCR A and OCR MEI (it is in the minor, and so in the major). Lessons 1 to 6 are on all four. Lesson 7, approximating a binomial with a Poisson distribution, is Edexcel Further Statistics 1 only: OCR A and OCR MEI exclude it and AQA does not list it, so students of other boards can skip it. Check your own board&rsquo;s specification.',
    calculator: { use: 'the Poisson probability function and the Poisson cumulative function (often called Poisson PD and Poisson CD), e to a power, and natural logarithms. No Poisson table is printed on this page' },
    accuracyNotes: 'A count is a whole number. A rate such as the mean number of events is often not.',
  },
};
