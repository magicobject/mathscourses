// Figures for the Distribution of a function of a random variable topic page
// (src/pages/courses/further-statistics/functions-of-random-variables.html). Lessons 1 and 3 draw the function itself, with a
// level read across to the curve and down to the axis of X, so that "Y is at most this" is seen as a set of values of X:
// to the left for an increasing function, to the right for a decreasing one. Lesson 4 shows the density of a badge's side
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

/** Lesson 1: the area y = x^2, and lesson 3: the gap y = 5 - x, for a side x from 2 to 4 (NaN outside: no such badge). */
export const areaOfSide = (x) => (x < 2 || x > 4 ? NaN : x * x);
export const gapOfSide = (x) => (x < 2 || x > 4 ? NaN : 5 - x);
/** The level each lesson asks about, and the side that gives it exactly. */
export const AREA_LEVEL = { y: 10, side: Math.sqrt(10) };
export const GAP_LEVEL = { y: 2, side: 3 };

/** Lesson 4: the sides up to this one (hatched under f) are exactly the areas up to its square (hatched under g). */
export const HATCHED_SIDE = 3;
export const HATCHED_PROBABILITY = '5/12';
/** Flip it, first worked example: G(y) = y^2/4 for 0 <= y <= 2, read backwards from a value of X between 0 and 1. */
export const risingCumulative = (y) => (y <= 0 ? 0 : y >= 2 ? 1 : (y * y) / 4);
export const BACKWARDS = { x: 0.25, y: 1 };

export const FIGURES = {
  // ---- lesson 1: an increasing function, so a small Y comes from a small X ----
  'functions-of-random-variables-increasing': () => densityCurve({
    fn: areaOfSide,
    domain: [0, 5],
    ymax: 18,
    xticks: [0, 1, 2, { at: AREA_LEVEL.side, text: '\u221a10' }, 4, 5],
    yticks: [0, 4, AREA_LEVEL.y, 16],
    readings: [{ x: AREA_LEVEL.side }],
    axisBands: [{ axis: 'y', from: 4, to: AREA_LEVEL.y, label: 'Y at most 10' }, { axis: 'x', from: 2, to: AREA_LEVEL.side }],
    callouts: [{ x: 1.1, y: 2.6, text: 'X at most \u221a10', to: [2.1, 0.5] }],
    xlabel: 'Side, x cm',
    ylabel: 'Area, y cm\u00b2',
    id: 'functions-of-random-variables-increasing',
    title: 'The graph of area against side, with the sides that give an area of at most 10 marked',
    desc: 'A curve that rises from the point (2, 4) to the point (4, 16). A dashed line runs across from 10 on the vertical axis to the curve, and down to the horizontal axis at the square root of 10. On the vertical axis the stretch from 4 up to 10 is drawn thick. On the horizontal axis the thick stretch runs from 2 to the square root of 10: the smaller sides, on the left.',
  }),
  // ---- lesson 3: a decreasing function, so a small Y comes from a large X ----
  'functions-of-random-variables-decreasing': () => densityCurve({
    fn: gapOfSide,
    domain: [0, 5],
    ymax: 3.6,
    xticks: [0, 1, 2, 3, 4, 5],
    yticks: [0, 1, GAP_LEVEL.y, 3],
    readings: [{ x: GAP_LEVEL.side }],
    axisBands: [{ axis: 'y', from: 1, to: GAP_LEVEL.y, label: 'Y at most 2' }, { axis: 'x', from: GAP_LEVEL.side, to: 4 }],
    callouts: [{ x: 4.5, y: 0.45, text: 'X at least 3', to: [3.9, 0.08] }],
    xlabel: 'Side, x cm',
    ylabel: 'Gap, y cm',
    id: 'functions-of-random-variables-decreasing',
    title: 'The graph of the gap against the side, with the sides that give a gap of at most 2 marked',
    desc: 'A straight line that falls from the point (2, 3) to the point (4, 1). A dashed line runs across from 2 on the vertical axis to the line, and down to 3 on the horizontal axis. On the vertical axis the stretch from 1 up to 2 is drawn thick. On the horizontal axis the thick stretch runs from 3 to 4: the larger sides, on the right.',
  }),
  // ---- lesson 4: the density of the side ----
  'functions-of-random-variables-side': () => densityCurve({
    fn: sideDensity,
    domain: [2, 4],
    shade: [{ from: 2, to: HATCHED_SIDE }],
    callouts: [{ x: 2.35, y: 0.66, text: `area ${HATCHED_PROBABILITY}`, to: [2.6, 0.25] }],
    xticks: [2, 2.5, 3, 3.5, 4],
    ymax: 0.8,
    xlabel: 'x (side, cm)',
    ylabel: 'f(x)',
    id: 'functions-of-random-variables-side',
    title: 'The density of the side of a badge',
    desc: 'A straight line rising from left to right across the interval from 2 to 4: a large side is more likely than a small one. The area under it from 2 to 3 is hatched and labelled 5/12.',
  }),
  // ---- lesson 4: the density of the area ----
  'functions-of-random-variables-area': () => densityCurve({
    fn: areaDensity,
    domain: [4, 16],
    shade: [{ from: 4, to: HATCHED_SIDE * HATCHED_SIDE }],
    callouts: [{ x: 6.2, y: 0.15, text: `area ${HATCHED_PROBABILITY}`, to: [6.8, 0.05] }],
    xticks: [4, 9, 12, 16],
    ymax: 0.2,
    xlabel: 'y (area, square cm)',
    ylabel: 'g(y)',
    id: 'functions-of-random-variables-area',
    title: 'The density of the area of a badge',
    desc: 'A level line across the interval from 4 to 16: every area in that interval is equally likely. The part under it from 4 to 9 is hatched and labelled 5/12: the same probability as in the picture of the side, over a longer stretch.',
  }),

  // ---- Flip it: G read backwards ----
  'functions-of-random-variables-backwards': () => densityCurve({
    fn: risingCumulative,
    domain: [0, 2.4],
    ymax: 1.15,
    xticks: [0, 0.5, { at: BACKWARDS.y, text: `h(${BACKWARDS.x}) = ${BACKWARDS.y}` }, 1.5, 2],
    yticks: [0, BACKWARDS.x, 1],
    readings: [{ x: BACKWARDS.y }],
    xlabel: 'y',
    ylabel: 'x = G(y)',
    id: 'functions-of-random-variables-backwards',
    title: 'The graph of G, read from a value on the vertical axis across to the curve and down',
    desc: 'A curve that rises from 0 at y = 0 to 1 at y = 2, getting steeper. A dashed line runs from 0.49 on the vertical axis across to the curve, and then down to the horizontal axis, where it meets 1.4, labelled h(0.49) = 1.4.',
  }),
};
