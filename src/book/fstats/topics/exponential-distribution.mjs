// Search words and page facts for The exponential distribution topic page (src/pages/courses/further-statistics/exponential-distribution.html).
export const TOPIC_EXTRAS = {
  words: ['exponential-distribution', 'rate-parameter', 'lack-of-memory'],
  aka: 'exponential distribution Exp(lambda) rate parameter lambda waiting time to the next event gap between events f(x) = lambda e^(-lambda x) F(x) = 1 - e^(-lambda x) P(X > x) = e^(-lambda x) mean 1/lambda variance 1/lambda squared standard deviation proof by integration by parts median ln 2 over lambda percentile quartile gaps between Poisson events Poisson counts and exponential waits units of the rate per hour per minute lack of memory memoryless property conditional probability of waiting longer half-life lifetime when the exponential model fails parts that wear out a rate that changes find lambda from the median find lambda from a probability',
  facts: {
    buildsOn: {
      'cumulative-distribution-functions': 'the cumulative distribution function F(x), as the area so far, and finding a median or percentile by solving F(x) equal to a given value',
      'continuous-mean-variance': 'the mean and variance of a continuous random variable by integration, and the coding rules for aX + b',
      'poisson': 'the Poisson distribution for the number of events in an interval, and its rate: the mean number of events per unit of time',
      'al:integration-parts': 'integration by parts, for an integral of a product such as x times e<sup>-&lambda;x</sup>',
      'fp:improper-integrals-mean-value': 'an integral that runs to infinity, as a limit, and the fact that t times e<sup>-&lambda;t</sup> tends to 0 as t grows',
    },
    examBoards: 'AQA and OCR A. Lessons 1 to 6 are for both. The proof of the mean and the variance in lesson 4 is expected by AQA only; OCR A uses the formulae, so its students can read the proof for understanding. Check your own board&rsquo;s specification.',
    calculator: { use: 'e to a power, natural logarithms, adding, multiplying and dividing. The proofs and the integrals in lesson 4 are by hand. The calculator on the page is a scientific one. This page uses no statistical table' },
    accuracyNotes: 'Most answers on this page are probabilities, medians or percentiles that do not come out exactly, and each question says how accurately to give it. A rate, a mean or a variance that comes out exactly is asked for as an exact value.',
  },
};
