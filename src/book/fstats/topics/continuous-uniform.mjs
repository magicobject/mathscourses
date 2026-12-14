// Search words and page facts for The continuous uniform (rectangular) distribution topic page (src/pages/courses/further-statistics/continuous-uniform.html).
export const TOPIC_EXTRAS = {
  words: ['continuous-uniform-distribution'],
  aka: 'continuous uniform rectangular distribution U[a, b] flat density rectangle density 1/(b - a) height one over the width probability as a ratio of lengths F(x) = (x - a)/(b - a) mean (a + b)/2 variance (b - a)^2/12 standard deviation proof of the mean and variance rounding error nearest waiting time bus random arrival quantisation find a and b from the mean and variance when the uniform model fails',
  facts: {
    buildsOn: {
      'cumulative-distribution-functions': 'the cumulative distribution function F(x), as the area so far, and finding a percentile by solving F(x) equal to a given value',
      'continuous-mean-variance': 'the mean and variance of a continuous random variable by integration, and the coding rules for aX + b',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI (it is in the Statistics major only). Lessons 1, 2 and 4 are on all four. In lesson 3 the formulae for the mean and variance are on all four, but the proof by integration is expected by AQA and Edexcel only; OCR A and OCR MEI use the formulae, so their students can read the proof for understanding. OCR MEI keeps to densities on a finite interval, as this page does. Check your own board&rsquo;s specification.',
    calculator: { use: 'adding, multiplying, dividing, squares and square roots. The proof in lesson 3 and two exam parts integrate by hand. The calculator on the page is a scientific one. This page uses no statistical table' },
    accuracyNotes: 'Most answers on this page are exact, and each question says how accurately to give it. A probability, variance or standard deviation that does not come out exactly is asked to 3 significant figures.',
  },
};
