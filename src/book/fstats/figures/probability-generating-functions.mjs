// Figures for the Probability generating functions topic page (src/pages/courses/further-statistics/probability-generating-functions.html).
// The bars of the four-value table of lesson 1, drawn from the same coefficients as the polynomial
// printed beside it, so a reader sees each power as a value and each coefficient as a bar height. The second is
// a grid of the products of two generating functions' terms, which shows why multiplying them adds the variables. The
// other worked examples have no figure on purpose: their point is the algebra. A description never answers a question.
import { distributionBars } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';

/** The four-value table of lesson 1: X = 1, 2, 3, 4, so G(t) = 0.1t + 0.4t^2 + 0.3t^3 + 0.2t^4. */
export const FOUR_VALUE_TABLE = [[1, 0.1], [2, 0.4], [3, 0.3], [4, 0.2]];

/** Lesson 6: one fair coin, as [power, coefficient]: 0.5 + 0.5t. */
export const COIN_TERMS = [[0, 0.5], [1, 0.5]];
/** A term in t, written as the page writes it: 0.25, 0.5t, 0.25t^2. */
export const termText = ([power, coefficient]) => `${coefficient}${power === 0 ? '' : power === 1 ? 't' : `t^${power}`}`;

export const FIGURES = {
  'probability-generating-functions-four-value-bars': () => distributionBars({
    table: FOUR_VALUE_TABLE,
    xlabel: 'Value of X, the power of t',
    id: 'probability-generating-functions-four-value-bars',
    title: 'A bar chart of a distribution beside the coefficients of its generating function',
    desc: 'Four thin bars, at x = 1, 2, 3 and 4, with heights 0.1, 0.4, 0.3 and 0.2. Each height is the coefficient of t to the power x in G(t) = 0.1t + 0.4t squared + 0.3t cubed + 0.2t to the fourth. The tallest bar is at x = 2.',
  }),

  // ---- lesson 6: every term times every term, with equal powers collected ----
  'probability-generating-functions-product-grid': () => {
    const s = sketch({
      figure: 'productGrid',
      height: 330,
      id: 'probability-generating-functions-product-grid',
      title: 'A grid that multiplies the generating functions of two coins, term by term',
      desc: 'A grid with 0.5 and 0.5t along the top and 0.5 and 0.5t down the side. The four cells are 0.25, 0.25t, 0.25t and 0.25t squared. The two cells with t to the power 1 are hatched and joined by a line across the corner where they meet. Underneath, the total is 0.25 + 0.5t + 0.25t squared.',
    });
    const [left, top, width, height] = [180, 56, 210, 90];
    s.text(left + width, 24, 'second coin', { tone: 'alt' }).text(76, 80, 'first', { tone: 'alt' }).text(76, 106, 'coin', { tone: 'alt' });
    COIN_TERMS.forEach((term, i) => {
      s.text(left + width * (i + 0.5), 48, termText(term));
      s.text(left - 14, top + height * (i + 0.5) + 8, termText(term), { anchor: 'end' });
    });
    COIN_TERMS.forEach(([firstPower, firstCoefficient], row) => COIN_TERMS.forEach(([secondPower, secondCoefficient], column) => {
      const cell = [firstPower + secondPower, firstCoefficient * secondCoefficient];
      s.box(left + column * width, top + row * height, width, height, termText(cell), { look: cell[0] === 1 ? 'hatched' : 'plain', data: { power: cell[0], coefficient: cell[1] } });
    }));
    s.line(left + width - 32, top + height + 14, left + width + 32, top + height - 14, { look: 'curve', data: { joins: 1 } });
    s.text(left + width, top + 2 * height + 48, 'total: 0.25 + 0.5t + 0.25t^2', { size: 'normal' });
    return s.svg();
  },
};
