// Search words and page facts for the Expectation and variance topic page (src/pages/courses/further-statistics/expectation-variance.html).
export const TOPIC_EXTRAS = {
  words: ['expectation', 'variance-of-a-random-variable', 'standard-deviation-of-a-random-variable', 'linear-coding', 'mode-of-a-distribution', 'median-of-a-distribution'],
  aka: 'expectation expected value mean of a random variable E(X) mu long-run average weighted average fair game variance of a random variable Var(X) standard deviation sigma E(X squared) E(X^2) minus (E(X))^2 mean of the squares minus the square of the mean E(g(X)) function of X E(1/X) E(aX + b) Var(aX + b) a squared linear coding coding a X plus b profit 3X - 5 unknown probabilities from the mean simultaneous equations given mean given variance mode of a distribution median of a distribution discrete random variable',
  facts: {
    buildsOn: {
      'st:discrete-distributions': 'a probability distribution written as a table, and finding a missing probability because the probabilities add up to 1',
      'st:measures': 'the mean of data, and the variance and standard deviation of data as a measure of spread',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 1, OCR A and OCR MEI (it is in the minor, and so in the major). Lessons 1 to 5 are on all four. Lesson 6, the mode and median of a distribution, is AQA only, so students of other boards can skip it. Check your own board&rsquo;s specification.',
    calculator: { use: 'multiplying, adding, squaring and square roots, and the memory keys. Some calculators accept probabilities as frequencies in their statistics mode, but many do not, so this page works from the table by hand. No table is printed on this page' },
    accuracyNotes: 'Most answers on this page are exact, and each question says so. A standard deviation is given to 3 significant figures unless the question says &ldquo;exactly&rdquo;.',
  },
};
