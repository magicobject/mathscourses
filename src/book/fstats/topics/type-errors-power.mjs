// Search words and page facts for the Type I and Type II errors, and power topic page (src/pages/courses/further-statistics/type-errors-power.html).
export const TOPIC_EXTRAS = {
  words: ['type-i-error', 'type-ii-error', 'power-of-a-test'],
  aka: 'type I error type II error power of a test significance level actual significance level probability of a Type I error probability of a Type II error alpha beta rejecting a true null hypothesis failing to reject a false null hypothesis false positive false negative critical region binomial test Poisson test normal mean test sample mean standard error stated alternative value one minus beta larger sample size trade one error for the other sample size for a required power level and power',
  facts: {
    buildsOn: {
      'hypothesis-poisson': 'hypotheses about a Poisson rate, critical regions, and the actual significance level of a test on a discrete variable',
      'st:hypothesis-binomial': 'hypotheses about a binomial probability, significance levels, critical regions and conclusions in context',
      'st:hypothesis-normal': 'a one-tailed test of a normal mean with a known standard deviation, and the critical value',
    },
    examBoards: 'AQA and Edexcel Further Statistics 1. Lessons 1 and 2, on Type I errors, are on both boards, and AQA&rsquo;s AS asks for Type I errors only, for binomial and Poisson tests. Lessons 3 to 6 and Flip it, on Type II errors and power, are for AQA A-level and Edexcel; AQA AS students can skip them. Check your own board&rsquo;s specification.',
    calculator: { use: 'the binomial and Poisson probability and cumulative functions, the normal distribution function and its inverse, and squares and square roots. The calculator on the page is a scientific one. The normal percentage points come from the table of normal percentage points, which is on this page in a box you can open in lesson 4 and on the Tables page' },
    accuracyNotes: 'On a discrete test, work to 4 decimal places and take the critical region from the values on both sides of the level (for example 0.0511 against 0.05). For a normal test, keep the full value of the critical value and of {m:z} in your calculator while you work: rounding them first can change the fourth decimal place. A critical value or a sample size that does not come out exactly is asked to a stated number of decimal places, or as a whole number.',
  },
};
