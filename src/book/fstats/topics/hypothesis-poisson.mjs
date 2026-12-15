// Search words and page facts for the Hypothesis tests with the Poisson distribution topic page (src/pages/courses/further-statistics/hypothesis-poisson.html).
export const TOPIC_EXTRAS = {
  words: ['critical-region', 'critical-value', 'p-value', 'actual-significance-level'],
  aka: 'hypothesis test Poisson test for a rate test for the mean lambda null hypothesis alternative hypothesis one-tailed two-tailed scale the mean to the interval rate per week per day p-value at least as extreme lower tail upper tail 1 - P(X <= x - 1) critical region critical value actual significance level nominal significance level half the level in each tail conclusion in context evidence to suggest not enough evidence never accept H0 smallest count that rejects',
  facts: {
    buildsOn: {
      poisson: 'the Poisson distribution, its conditions, scaling the mean to an interval, and cumulative probabilities',
      'st:hypothesis-binomial': 'hypotheses, significance levels, p-values, critical regions and conclusions in context',
    },
    examBoards: 'AQA and Edexcel Further Statistics 1. Check your own board&rsquo;s specification.',
    calculator: { use: 'the Poisson probability function and the Poisson cumulative function. No table is printed on this page' },
    accuracyNotes: 'A p-value on this page is never within 0.005 of the level it is compared with. When you look for a critical region, the first value outside it can have a tail probability close to the level (for example 0.0511 against 0.05). That is expected: work to 4 decimal places and check the values on both sides.',
  },
};
