// Search words and page facts for the Spearman's rank correlation coefficient topic page (src/pages/courses/further-statistics/spearman-rank.html).
export const TOPIC_EXTRAS = {
  words: ['rank', 'spearmans-rank-correlation-coefficient', 'tied-ranks', 'monotonic'],
  aka: 'spearman spearman\u2019s rank correlation coefficient r s rank correlation ranks ranking order judges agree 1 minus 6 sigma d squared over n n squared minus 1 difference in ranks d sum of d is zero tied ranks mean of the shared ranks product moment correlation of the ranks test for association no association positive association negative association critical value table one tail two tails monotonic curve always rising outlier choosing between product moment and rank correlation pearson',
  facts: {
    buildsOn: {
      'product-moment-correlation': 'the product moment correlation coefficient r, what it measures, and testing a correlation against a table of critical values',
    },
    examBoards: 'Edexcel Further Statistics 2, OCR A and OCR MEI (it is in the minor, and so in the major). Lesson 3, tied ranks, is for Edexcel: OCR A and OCR MEI leave tied ranks out. Check your own board&rsquo;s specification.',
    calculator: { use: 'squares, sums and division, and the paired-data (two-variable) statistics mode, which gives the product moment correlation coefficient of the ranks when there are ties. Critical values come from the table of Spearman&rsquo;s rank correlation coefficient printed on this page, in lesson 4' },
    accuracyNotes: 'Keep the sum of the squared rank differences exact until the last step. A rank coefficient compared with a critical value is never close to it.',
  },
};
