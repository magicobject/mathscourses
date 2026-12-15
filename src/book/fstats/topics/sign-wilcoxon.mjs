// Search words and page facts for the sign test and Wilcoxon signed-rank test topic page (src/pages/courses/further-statistics/sign-wilcoxon.html).
export const TOPIC_EXTRAS = {
  words: ['non-parametric-test', 'sign-test', 'wilcoxon-signed-rank-test'],
  aka: 'sign test wilcoxon signed rank test signed-rank non-parametric nonparametric distribution free median hypothesised median plus signs minus signs binomial B(n, 0.5) zero difference left out ranks of the sizes of the differences W plus W minus T the smaller sum n(n+1)/2 symmetric population critical value table one tail two tails paired samples matched pairs before and after differences sign Wilcoxon or t which test normal approximation large sample n(n+1)/4 n(n+1)(2n+1)/24 continuity correction',
  facts: {
    buildsOn: {
      'st:hypothesis-binomial': 'a hypothesis test with a binomial distribution: hypotheses, a p-value or a critical region, and a conclusion in context',
      'st:normal': 'finding a probability for a normal distribution from its mean and standard deviation',
      'st:measures': 'the median of a set of data, and why a median suits skewed data better than a mean',
    },
    examBoards: 'OCR A (section 5.07) and OCR MEI (it is in the major, which has the one-sample Wilcoxon signed-rank test only). Lessons 2, 4 and 6 (the sign test, paired samples and a normal approximation) are for OCR A, so OCR MEI students can skip them. Check your own board&rsquo;s specification.',
    calculator: { use: 'binomial cumulative probabilities, the normal cumulative distribution function, squares, square roots and division. The calculator on the page is a scientific one. Critical values come from the table of the Wilcoxon signed-rank statistic printed on this page, in lesson 3, and the normal percentage points, in lesson 6' },
    accuracyNotes: 'Sums of ranks are whole numbers, so give them exactly. A sum of ranks or a p-value compared with a critical value or a level is never close to it.',
  },
};
