// Search words and page facts for The uniform and binomial distributions topic page (src/pages/courses/further-statistics/discrete-uniform-binomial.html).
export const TOPIC_EXTRAS = {
  words: ['discrete-uniform-distribution', 'mean-of-a-binomial', 'variance-of-a-binomial'],
  aka: 'discrete uniform distribution uniform on 1 to n equally likely values fair dice score random number ticket number mean (n + 1)/2 (k + 1)/2 variance (n^2 - 1)/12 (k^2 - 1)/12 derivation standard sums sum of r sum of r squared values that start at 0 coding shifted uniform binomial distribution B(n, p) mean np variance np(1 - p) standard deviation of a binomial finding n and p from the mean and variance variance divided by mean 1 - p variance bigger than the mean not binomial within one standard deviation of the mean when the uniform or binomial model fails not equally likely without replacement independent trials',
  facts: {
    buildsOn: {
      'expectation-variance': 'the mean E(X), the variance Var(X) = E(X<sup>2</sup>) &minus; (E(X))<sup>2</sup>, and coding with aX + b',
      'st:binomial': 'the binomial distribution B(n, p) and its probabilities',
      'fp:sums-of-series': 'the standard sums of the whole numbers and of their squares (the box at the top of this page gives the two that lesson 2 needs)',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 1, OCR A and OCR MEI (it is in the minor, and so in the major). Lessons 1 and 2, the discrete uniform distribution, are on all four; AQA and OCR MEI ask you to be able to derive its mean and variance, which lesson 2 does. Lessons 3 to 5, the mean and variance of a binomial distribution, are on Edexcel Further Statistics 1, OCR A and OCR MEI; AQA prints them in its formulae booklet but does not list them in its content. Check your own board&rsquo;s specification.',
    calculator: { use: 'the binomial probability function and the binomial cumulative function, squares and square roots. No table is printed on this page' },
    accuracyNotes: 'Many means and variances on this page are exact, and each question says so. A standard deviation is given to 3 significant figures unless the question says otherwise.',
  },
};
