// Search words and page facts for the Probability generating functions topic page (src/pages/courses/further-statistics/probability-generating-functions.html).
export const TOPIC_EXTRAS = {
  words: ['probability-generating-function'],
  aka: 'probability generating function pgf G_X(t) = E(t^X) generating function of a discrete random variable coefficient of t^x is P(X = x) G(1) = 1 G(0) = P(X = 0) finding an unknown constant mean E(X) = G\'(1) variance G\'\'(1) + G\'(1) - (G\'(1))^2 differentiate and put t = 1 chain rule standard generating functions binomial (1 - p + pt)^n Poisson e^(lambda(t - 1)) geometric pt/(1 - (1 - p)t) negative binomial (pt/(1 - (1 - p)t))^r sum of independent variables multiply the generating functions aX + b t^b G_X(t^a) from G(t) back to the distribution and its name',
  facts: {
    buildsOn: {
      poisson: 'the Poisson distribution Po(&lambda;), its probabilities and its mean and variance, both &lambda;',
      'negative-binomial': 'the negative binomial distribution NB(r, p), its probabilities, its mean r/p and its variance r(1 &minus; p)/p<sup>2</sup>',
      'discrete-uniform-binomial': 'the mean np and the variance np(1 &minus; p) of a binomial distribution',
      'linear-combinations': 'independent random variables, and the mean and variance of a sum of them',
      'al:differentiation-rules': 'the chain rule and the product rule',
      'al:binomial-general': 'the binomial expansion of (a + b)<sup>n</sup>, and of (1 &minus; y)<sup>&minus;1</sup> as an infinite series',
    },
    examBoards: 'Edexcel Further Statistics 1 only (sections 7.1 to 7.3). Every lesson on this page is for Edexcel. Check your own board&rsquo;s specification.',
    calculator: { use: 'powers, e to a power, nCr, squares and fractions. No table is needed' },
    accuracyNotes: 'Probabilities are given to 4 decimal places, or exactly where the question says so. A generating function is typed as an expression in t.',
  },
};
