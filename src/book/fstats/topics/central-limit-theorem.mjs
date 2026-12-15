// Search words and page facts for The sample mean and the central limit theorem topic page (src/pages/courses/further-statistics/central-limit-theorem.html).
export const TOPIC_EXTRAS = {
  words: ['sampling-distribution', 'central-limit-theorem', 'standard-error'],
  aka: 'sample mean central limit theorem CLT sampling distribution of the mean standard error sigma over root n variance of the sample mean sigma squared over n mean of a sample mean of 40 rolls mean of 50 Poisson counts sample total total of a sample n mu n sigma squared how large a sample is large enough n at least 30 rule of thumb skewed population small sample from a skewed population the population does not become normal single values are not normal sample size for a given precision smallest n within a distance of mu with probability 0.95 1.96 sigma over root n bar X approximately N(mu, sigma squared over n) averaging repeated measurements polling',
  facts: {
    buildsOn: {
      'linear-combinations': 'the mean and variance of a sum of independent random variables, one value counted n times against n separate values, and the fact that a combination of independent normal variables is normal',
      'poisson': 'the Poisson distribution Po(&lambda;), whose mean and variance are both &lambda;',
      'discrete-uniform-binomial': 'the mean np and variance np(1-p) of a binomial distribution B(n, p)',
      'st:hypothesis-normal': 'the sample mean of a normal population, which is N(&mu;, &sigma;&sup2;/n), and using it in a test with your calculator&rsquo;s normal cumulative distribution function',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 1, OCR A and OCR MEI (it is in the major). AQA does not list the central limit theorem by name and uses it through large samples, so AQA students will meet its results again in the pages on confidence intervals and tests for a mean. Check your own board&rsquo;s specification.',
    calculator: { use: 'adding, multiplying, squares and square roots, the normal cumulative distribution function, and the inverse normal function. The calculator on the page is a scientific one. This page uses no statistical table' },
    accuracyNotes: 'Means, variances and standard errors that come out exactly are asked for as exact values. A probability, or a standard error that does not come out exactly, is asked to 3 significant figures. A sample size is a whole number, rounded up.',
  },
};
