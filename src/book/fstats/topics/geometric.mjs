// Search words and page facts for The geometric distribution topic page (src/pages/courses/further-statistics/geometric.html).
export const TOPIC_EXTRAS = {
  words: ['geometric-distribution', 'trial', 'first-success'],
  aka: 'geometric distribution Geo(p) waiting for the first success number of trials until the first success rolls until a six independent trials same probability of success P(X = x) = (1 - p)^(x - 1) p mode is 1 more than P(X > x) = (1 - p)^x at most at least between mean 1/p variance (1 - p)/p^2 standard deviation first-step argument how many trials smallest n logarithms reverse the inequality dividing by a negative logarithm finding p from a probability or a mean hypothesis test for p from the trial of the first success p-value critical region when the geometric model fails without replacement learning changes p',
  facts: {
    buildsOn: {
      'expectation-variance': 'the mean E(X), the variance Var(X), and E(X<sup>2</sup>) = Var(X) + (E(X))<sup>2</sup>',
      'st:binomial': 'independent trials, each a success or a failure with the same probability',
      'st:hypothesis-binomial': 'hypotheses about a probability, p-values, critical regions and conclusions in context (lesson 6)',
      'al:series-geometric': 'the sum to infinity of a geometric series (the box at the top of this page gives what this page needs)',
      'al:exponentials-logs': 'solving an equation such as 0.8<sup>n</sup> = 0.35 with natural logarithms',
    },
    examBoards: 'Edexcel Further Statistics 1, OCR A and OCR MEI (it is in the minor, and so in the major). Lessons 1 to 5 are on all three; lesson 6, a hypothesis test for p, is on Edexcel Further Statistics 1 only. Check your own board&rsquo;s specification.',
    calculator: { use: 'powers, natural logarithms, squares and square roots. No table is needed' },
    accuracyNotes: 'Probabilities are given to 4 decimal places, or exactly where the question says so. A number of trials is a whole number: the question says whether it is the smallest or the largest that works.',
  },
};
