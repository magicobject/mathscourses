// Search words and page facts for The Combining random variables topic page (src/pages/courses/further-statistics/linear-combinations.html).
export const TOPIC_EXTRAS = {
  words: ['independent-random-variables', 'linear-combination'],
  aka: 'combining random variables linear combination of random variables sum of random variables difference of random variables X + Y X - Y aX + bY + c E(X + Y) = E(X) + E(Y) means add Var(X + Y) = Var(X) + Var(Y) variances add for independent variables variance of a difference variance of X - Y standard deviations do not add Var(aX) = a squared Var(X) 2X is not X1 + X2 3X is not X1 + X2 + X3 sum of n independent copies n X total of n items total of two dice weight of people in a lift bolt and hole fit difference of two normal variables linear combinations of independent normal variables are normal sum of normal variables compare two variables P(X > Y) = P(X - Y > 0) cost 3X + 2Y independence assumption state independence find a coefficient from a variance how many items keep a total under a limit',
  facts: {
    buildsOn: {
      'expectation-variance': 'the mean and the variance of a random variable, and the rules E(aX + b) = aE(X) + b and Var(aX + b) = a&sup2;Var(X)',
      'st:normal': 'the normal distribution N(&mu;, &sigma;&sup2;), standardising, and finding a probability with the normal cumulative distribution function on your calculator',
    },
    examBoards: 'Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI (it is in the minor, and so in the major). Lessons 1 to 3 give the rules for means and variances. AQA asks for sums, X + Y, only, so AQA students can skip the differences in lessons 2 and 5. Edexcel asks about normal variables only, so lessons 1 to 3 are the groundwork for lessons 4 to 6 on that board. Check your own board&rsquo;s specification.',
    calculator: { use: 'adding, multiplying, squares and square roots, and the normal cumulative distribution function. The calculator on the page is a scientific one. This page uses no statistical table' },
    accuracyNotes: 'Means and variances on this page are exact, and each question says so. A probability or a standard deviation that does not come out exactly is asked to 3 significant figures.',
  },
};
