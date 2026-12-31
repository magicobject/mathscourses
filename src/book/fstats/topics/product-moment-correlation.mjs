// Search words and page facts for the Calculating the product moment correlation coefficient topic page (src/pages/courses/further-statistics/product-moment-correlation.html).
export const TOPIC_EXTRAS = {
  words: ['product-moment-correlation-coefficient', 'sums-of-squares-and-products', 'population-correlation-coefficient', 'effect-size'],
  aka: 'product moment correlation coefficient pmcc r by hand S xx S yy S xy sum of squares sum of products sigma x squared minus sigma x all squared over n r = Sxy over the square root of Sxx Syy summary statistics coded data coding does not change r negative multiplier changes the sign test rho = 0 population correlation coefficient critical value table one tail two tails bivariate normal p-value from software correlation is not causation outlier curved pattern r near zero effect size sample size significance',
  facts: {
    buildsOn: {
      'st:bivariate': 'scatter diagrams, the correlation coefficient r from a calculator, and correlation not being cause',
      'st:measures': 'the mean, and spread measured from the mean',
      'st:hypothesis-correlation': 'testing whether &rho; (the Greek letter rho) is zero with a table of critical values',
    },
    examBoards: 'Edexcel Further Statistics 2, OCR A and OCR MEI (it is in the minor, and so in the major). Lesson 4, coding, is named by Edexcel. Lesson 7, r as an effect size, is for OCR MEI. Check your own board&rsquo;s specification.',
    calculator: { use: 'paired-data (two-variable) statistics, which give the sums and r directly, and sums, squares and square roots. Critical values come from the table of the product moment correlation coefficient printed on this page, in lesson 5' },
    accuracyNotes: 'Keep the sums S exact until the last step. A value of r compared with a critical value is never close to it.',
  },
};
