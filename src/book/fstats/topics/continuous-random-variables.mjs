// Search words and page facts for the Continuous random variables and density functions topic page (src/pages/courses/further-statistics/continuous-random-variables.html).
export const TOPIC_EXTRAS = {
  words: ['continuous-random-variable', 'probability-density-function', 'mode-of-a-density'],
  aka: 'continuous random variable probability density function pdf density f(x) area under the curve probability is area integrate the density definite integral total area 1 f(x) at least 0 find the constant k density in pieces piecewise density triangular density P(X = x) = 0 P(X < a) equals P(X <= a) relative frequency histogram proportion per unit mode of a density highest point differentiate f dash x = 0 limit from a probability sketch to formula',
  facts: {
    buildsOn: {
      'expectation-variance': 'a discrete random variable, and finding a missing probability or a constant because the probabilities add up to 1',
      'st:normal': 'a continuous distribution drawn as a curve, with a probability as the area under it',
      'al:definite-integrals': 'definite integrals, evaluating an antiderivative between two limits, and an integral as the area under a curve',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI (it is in the Statistics major only). Lessons 1 to 4 are on all four. Lesson 5, the mode, is for AQA, Edexcel and OCR MEI; OCR A does not list it, so OCR A students can skip it. OCR MEI keeps to densities on a finite interval, as this page does. Check your own board&rsquo;s specification.',
    calculator: { use: 'adding, multiplying, powers and square roots. Every integral on this page is worked by hand; a calculator with a definite-integral key can check an answer, but show the antiderivative when a question asks for working. The calculator on the page is a scientific one. This page uses no statistical table' },
    accuracyNotes: 'Most answers on this page are exact, and each question says how accurately to give it.',
  },
};
