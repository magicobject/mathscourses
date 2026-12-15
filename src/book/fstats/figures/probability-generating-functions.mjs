// Figures for the Probability generating functions topic page (src/pages/courses/further-statistics/probability-generating-functions.html).
// One figure only: the bars of the four-value table of lesson 1, drawn from the same coefficients as the polynomial
// printed beside it, so a reader sees each power as a value and each coefficient as a bar height. The later worked
// examples have no figure on purpose: their point is the algebra (differentiating at t = 1, multiplying, substituting
// t^a), and a bar chart would add nothing that the coefficients do not already show. The description lists the
// probabilities of the worked example only, never an answer to a question.
import { distributionBars } from '../figure-lib.mjs';

/** The four-value table of lesson 1: X = 1, 2, 3, 4, so G(t) = 0.1t + 0.4t^2 + 0.3t^3 + 0.2t^4. */
export const FOUR_VALUE_TABLE = [[1, 0.1], [2, 0.4], [3, 0.3], [4, 0.2]];

export const FIGURES = {
  'probability-generating-functions-four-value-bars': () => distributionBars({
    table: FOUR_VALUE_TABLE,
    xlabel: 'Value of X, the power of t',
    id: 'probability-generating-functions-four-value-bars',
    title: 'A bar chart of a distribution beside the coefficients of its generating function',
    desc: 'Four thin bars, at x = 1, 2, 3 and 4, with heights 0.1, 0.4, 0.3 and 0.2. Each height is the coefficient of t to the power x in G(t) = 0.1t + 0.4t squared + 0.3t cubed + 0.2t to the fourth. The tallest bar is at x = 2.',
  }),
};
