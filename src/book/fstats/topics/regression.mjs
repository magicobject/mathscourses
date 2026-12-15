// Search words and page facts for the Least squares regression lines topic page (src/pages/courses/further-statistics/regression.html).
export const TOPIC_EXTRAS = {
  words: ['least-squares-regression-line', 'explanatory-variable', 'response-variable', 'residual', 'residual-sum-of-squares', 'interpolation', 'extrapolation'],
  aka: 'regression line least squares line of best fit y on x x on y y = a + bx gradient b = Sxy over Sxx intercept a = y bar minus b x bar mean point explanatory variable independent variable response variable dependent variable controlled variable predict prediction interpolation extrapolation residual observed minus predicted residual plot residual sum of squares RSS Syy minus Sxy squared over Sxx coded data coding decode the line two regression lines both random variables which line to use',
  facts: {
    buildsOn: {
      'product-moment-correlation': 'the sums Sxx, Syy and Sxy from data or from a summary, and the correlation coefficient r',
      'st:bivariate': 'scatter diagrams, explanatory and response variables, and reading a regression line that is given to you',
    },
    examBoards: 'Edexcel Further Statistics 2, OCR A and OCR MEI (it is in the minor, and so in the major). Lesson 4, residuals, is for Edexcel and OCR MEI, and the residual sum of squares in it is for Edexcel. Lesson 5, coded data, is for OCR A. Lesson 6, the line of x on y, is for OCR MEI and OCR A; Edexcel leaves it out. Check your own board&rsquo;s specification.',
    calculator: { use: 'sums, squares, multiplication and division, and the paired-data (two-variable) statistics mode, which gives the sums and the regression line of y on x directly. This page uses no statistical table' },
    accuracyNotes: 'Keep the sums S and the gradient exact until the last step. A line is given with its gradient and intercept to 3 significant figures unless the question says otherwise.',
  },
};
