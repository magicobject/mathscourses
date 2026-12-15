// Search words and page facts for the Chi-squared goodness of fit tests topic page (src/pages/courses/further-statistics/chi-squared-goodness-of-fit.html).
export const TOPIC_EXTRAS = {
  words: ['goodness-of-fit', 'estimated-parameter', 'constraint'],
  aka: 'chi-squared goodness of fit test does the model fit observed frequencies expected frequencies from a model N times the probability uniform distribution fair die given ratio 9:3:3:1 1:2:1 genetics fitting a binomial distribution estimate p from the mean divided by n fitting a Poisson distribution estimate lambda by the mean last class k or more fitting a geometric distribution p is 1 over the mean degrees of freedom classes minus 1 minus parameters estimated constraint combining classes expected frequency below 5 missing observed frequency',
  facts: {
    buildsOn: {
      'chi-squared-contingency': 'expected frequencies, the chi-squared statistic, the table of critical values and the rule that every expected frequency is at least 5',
      poisson: 'Poisson probabilities, including the probability of k or more',
      geometric: 'geometric probabilities, the probability of more than k trials, and the mean 1 over p',
      'discrete-uniform-binomial': 'the uniform and binomial distributions, and the binomial mean np',
    },
    examBoards: 'Edexcel Further Statistics 1, OCR A and OCR MEI (it is in the minor, and so in the major). Lesson 6, the geometric distribution, is for Edexcel and OCR A. OCR MEI does not ask for decisions about combining (lesson 7). OCR A&rsquo;s AS has only the uniform model and given ratios (lessons 1 and 2); its A-level has the rest. Check your own board&rsquo;s specification.',
    calculator: { use: 'binomial, Poisson and geometric probabilities (the distribution functions save time), and sums, squares and division. Critical values come from the table of the chi-squared distribution printed on this page, in lesson 2' },
    accuracyNotes: 'Keep expected frequencies to at least 2 decimal places while you work, and make the last class &ldquo;k or more&rdquo; so they add up to the total. A test statistic or a decision is never close to the critical value it is compared with.',
  },
};
