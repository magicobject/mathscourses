// Search words and page facts for the Mean and variance of a continuous random variable topic page (src/pages/courses/further-statistics/continuous-mean-variance.html).
export const TOPIC_EXTRAS = {
  words: ['expectation-of-a-continuous-random-variable', 'skewness'],
  aka: 'mean of a continuous random variable expectation E(X) integrate x f(x) balance point variance E(X^2) minus the mean squared standard deviation E(g(X)) expected value of a function E(1/X) coding aX + b linear coding symmetric density mean at the centre density in pieces add the integrals mean median mode skew positive skew negative skew order of the averages find a constant from the mean given mean',
  facts: {
    buildsOn: {
      'continuous-random-variables': 'a probability density function, finding a probability as the area under it by integrating, and a density made of pieces',
      'cumulative-distribution-functions': 'the cumulative distribution function F(x), and finding a median by solving F(m) = 0.5',
      'expectation-variance': 'the mean E(X) and variance Var(X) of a discrete random variable, E(X²), and what happens to them when a variable is coded as aX + b',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI (it is in the Statistics major only). Lessons 1 to 5 are on all four. Lesson 6, comparing the mean, median and mode to describe skewness, is for Edexcel; the other boards do not list it, so their students can skip it. OCR MEI keeps to densities on a finite interval, as this page does. Check your own board&rsquo;s specification.',
    calculator: { use: 'adding, multiplying, powers, roots and the quadratic formula. Every integral on this page is worked by hand; a calculator with a definite-integral key can check an answer, but show the antiderivative when a question asks for working. The calculator on the page is a scientific one. This page uses no statistical table' },
    accuracyNotes: 'Most answers on this page are exact, and each question says how accurately to give it. A standard deviation, or a median that comes from a root, is asked to 3 significant figures.',
  },
};
