// Figures for the Distribution of a function of a random variable topic page
// (src/pages/courses/further-statistics/functions-of-random-variables.html). Lesson 4 shows the density of a badge's side
// and the density of its area side by side. Both are drawn from the functions below, and the area's density is the
// derivative of G(y) = F(sqrt(y)), so the pictures cannot disagree with the working. The descriptions give no number a
// question asks for.
import { densityCurve } from '../figure-lib.mjs';

/** The side of a badge, X cm: f(x) = x/6 for 2 <= x <= 4. */
export const sideDensity = (x) => (x < 2 || x > 4 ? 0 : x / 6);
/** Its cumulative distribution function: F(x) = (x^2 - 4)/12 for 2 <= x <= 4. */
export const sideCumulative = (x) => (x <= 2 ? 0 : x >= 4 ? 1 : (x * x - 4) / 12);
/** The area, Y = X^2: G(y) = F(sqrt(y)) = (y - 4)/12 for 4 <= y <= 16. */
export const areaCumulative = (y) => sideCumulative(Math.sqrt(Math.max(y, 0)));
/** The density of the area: g(y) = G'(y) = 1/12 for 4 <= y <= 16. */
export const areaDensity = (y) => (y < 4 || y > 16 ? 0 : 1 / 12);

export const FIGURES = {
  // ---- lesson 4: the density of the side ----
  'functions-of-random-variables-side': () => densityCurve({
    fn: sideDensity,
    domain: [2, 4],
    xticks: [2, 2.5, 3, 3.5, 4],
    ymax: 0.8,
    xlabel: 'x (side, cm)',
    ylabel: 'f(x)',
    id: 'functions-of-random-variables-side',
    title: 'The density of the side of a badge',
    desc: 'A straight line rising from left to right across the interval from 2 to 4: a large side is more likely than a small one.',
  }),
  // ---- lesson 4: the density of the area ----
  'functions-of-random-variables-area': () => densityCurve({
    fn: areaDensity,
    domain: [4, 16],
    xticks: [4, 6, 8, 10, 12, 14, 16],
    ymax: 0.2,
    xlabel: 'y (area, square cm)',
    ylabel: 'g(y)',
    id: 'functions-of-random-variables-area',
    title: 'The density of the area of a badge',
    desc: 'A level line across the interval from 4 to 16: every area in that interval is equally likely.',
  }),
};
