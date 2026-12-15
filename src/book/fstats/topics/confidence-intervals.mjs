// Search words and page facts for The confidence intervals for a mean topic page (src/pages/courses/further-statistics/confidence-intervals.html).
export const TOPIC_EXTRAS = {
  words: ['confidence-interval', 'confidence-level', 'confidence-limits', 'width-of-an-interval'],
  aka: 'confidence interval confidence level confidence limits lower limit upper limit width of an interval half-width 95% confidence interval 99% confidence interval 90% confidence interval 98% confidence interval known variance known standard deviation sigma over root n z value normal table percentage points two-tailed value one-tailed value 1.96 2.576 1.645 what 95% confident means repeated samples twenty intervals one misses the mean large sample unknown variance s in place of sigma central limit theorem width and sample size smallest n round up half the width four times the sample size using an interval to judge a claim claimed mean inside the interval outside the interval consistent with the data margin of error',
  facts: {
    buildsOn: {
      estimators: 'the sample mean as an estimate of &mu;, the estimate s of &sigma; found with divisor n &minus; 1, and the standard error of a sample mean',
      'st:normal': 'finding a value z of a standard normal variable from a probability, with your calculator or from a table of percentage points',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI (it is in the major). The page builds intervals from a normal population with a known standard deviation, and for a large sample with an estimated one. Intervals for a small sample use the t-distribution, which is on a separate page. Check your own board&rsquo;s specification.',
    calculator: { use: 'adding, multiplying, squares and square roots, and the inverse normal function. The calculator on the page is a scientific one. The z values are also given on the page from the table of normal percentage points, which is on the Tables page' },
    accuracyNotes: 'Take z from the table of normal percentage points, to 3 decimal places or as many as the table shows: 1.96, 2.576 and 1.645 for 95%, 99% and 90%. A limit, a width or a standard error that does not come out exactly is asked to 3 significant figures, or to a stated number of decimal places. A sample size is a whole number, rounded up.',
  },
};
