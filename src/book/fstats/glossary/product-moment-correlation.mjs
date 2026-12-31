// Glossary entries owned by the product-moment-correlation topic (src/pages/courses/further-statistics/product-moment-correlation.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'product-moment-correlation-coefficient',
    term: 'Product moment correlation coefficient',
    strand: 'fs-bivariate',
    def: 'A number r from -1 to 1 that measures how close a set of points is to a straight line: r = Sxy divided by the square root of Sxx times Syy. Near 1 or -1 the points lie close to a line; near 0 there is no linear pattern.',
    example: 'With Sxx = 20, Syy = 45 and Sxy = -24, r = -24 / 30 = -0.8.',
    watch: 'A value of r near 0 does not mean the variables are unrelated: they may follow a curve.',
    see: ['sums-of-squares-and-products', 'population-correlation-coefficient'],
  },
  {
    id: 'sums-of-squares-and-products',
    term: 'Sxx, Syy and Sxy',
    strand: 'fs-bivariate',
    def: 'Sxx is the sum of the squared gaps of the x values from their mean, Syy the same for y, and Sxy the sum of the products of the paired gaps. Quicker forms: Sxx = (sum of x squared) - (sum of x) squared / n, and Sxy = (sum of xy) - (sum of x)(sum of y) / n.',
    example: 'For x = 11, 14, 16, 19 the mean is 15, the gaps are -4, -1, 1, 4 and Sxx = 34.',
    watch: 'Divide by n in the second term: leaving it out gives an answer far too large in size, and usually negative.',
  },
  {
    id: 'population-correlation-coefficient',
    term: 'Population correlation coefficient',
    strand: 'fs-bivariate',
    def: 'The product moment correlation coefficient of the whole population of pairs, written \u03c1 (the Greek letter rho). It is not known; a test uses a sample value of r to judge whether \u03c1 could be 0.',
    example: 'H0: \u03c1 = 0 against H1: \u03c1 > 0 tests for positive correlation in the population.',
    watch: 'Hypotheses are about \u03c1, never about the sample value r.',
  },
  {
    id: 'effect-size',
    term: 'Effect size',
    strand: 'fs-bivariate',
    def: 'A measure of how big an effect is, whatever the size of the sample. For correlation, the value of r itself is used as the effect size.',
    example: 'r = 0.30 is the same effect size in a sample of 10 pairs and a sample of 50, though only the larger sample is significant at 5%.',
    watch: 'A significant result is not the same as a large effect: a big enough sample makes a tiny r significant.',
  },
];
