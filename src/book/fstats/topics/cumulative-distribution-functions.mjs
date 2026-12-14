// Search words and page facts for the Cumulative distribution functions, medians and quartiles topic page (src/pages/courses/further-statistics/cumulative-distribution-functions.html).
export const TOPIC_EXTRAS = {
  words: ['cumulative-distribution-function', 'quartile', 'percentile'],
  aka: 'cumulative distribution function cdf F(x) = P(X <= x) area so far integrate the density from the start differentiate F to get f median quartile percentile lower quartile upper quartile interquartile range solve F(m) = 0.5 F in pieces two pieces join area already collected part discrete part continuous jump in F waiting time that is zero with a fixed probability median from a parameter',
  facts: {
    buildsOn: {
      'continuous-random-variables': 'a probability density function, finding a probability as the area under it by integrating, and a density made of pieces',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI (it is in the Statistics major only). Lessons 1 to 6 are on all four. Lesson 7, a variable that is part discrete and part continuous, is for AQA; the other boards do not list it, so their students can skip it. OCR MEI keeps to densities on a finite interval, as this page does. Check your own board&rsquo;s specification.',
    calculator: { use: 'adding, multiplying, powers, roots and the quadratic formula. Every integral and derivative on this page is worked by hand; a calculator with a definite-integral key can check an answer, but show the antiderivative when a question asks for working. The calculator on the page is a scientific one. This page uses no statistical table' },
    accuracyNotes: 'Most answers on this page are exact, and each question says how accurately to give it. A median or quartile that comes from a root is asked to 3 significant figures.',
  },
};
