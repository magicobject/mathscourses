// Search words and page facts for the Chi-squared tests for association topic page (src/pages/courses/further-statistics/chi-squared-contingency.html).
export const TOPIC_EXTRAS = {
  words: ['contingency-table', 'observed-frequency', 'association', 'expected-frequency', 'chi-squared-statistic', 'degrees-of-freedom', 'yates-correction'],
  aka: 'chi-squared test chi squared test for association test for independence contingency table two-way table observed frequency expected frequency row total times column total over grand total no association independent X squared sum of (O - E) squared over E contribution degrees of freedom (rows - 1)(columns - 1) critical value table of the chi-squared distribution upper tail 5% level p-value from software expected frequency below 5 combine rows or columns 2 by 2 table Yates correction which cells drive the association biggest contributions more than expected fewer than expected',
  facts: {
    buildsOn: {
      'st:probability-laws': 'independent events, where the probability of both is the product of the probabilities',
      'st:hypothesis-binomial': 'hypotheses, significance levels, p-values, critical values and conclusions in context',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 1, OCR A and OCR MEI (it is in the minor, and so in the major). Lesson 6, Yates&rsquo; correction, is for AQA (A-level only) and OCR A; Edexcel does not mention it and OCR MEI does not expect it. OCR MEI does not ask for decisions about combining (lesson 5). Lesson 7 is for AQA and OCR MEI. Check your own board&rsquo;s specification.',
    calculator: { use: 'sums, squares and division. No board expects a chi-squared function on a calculator: the critical values come from the table of the chi-squared distribution printed on this page, in lesson 3' },
    accuracyNotes: 'Keep expected frequencies to at least 2 decimal places while you work. A test statistic or a decision is never close to the critical value it is compared with.',
  },
};
