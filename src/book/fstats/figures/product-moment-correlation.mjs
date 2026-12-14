// Figures for the Calculating the product moment correlation coefficient topic page (src/pages/courses/further-statistics/product-moment-correlation.html).
// Each figure is drawn from the data printed on the page, and the mean lines are at the data's own means (worked out
// here, not typed), so a picture cannot disagree with the working. No description gives an answer to a question.
import { scatter, scatterWithGuides } from '../figure-lib.mjs';

const mean = (values) => values.reduce((total, value) => total + value, 0) / values.length;
const pairs = (xs, ys) => xs.map((x, i) => [x, ys[i]]);

// Lesson 1: hours of revision and test marks.
export const REVISION_HOURS = [1, 3, 4, 6, 7, 9];
export const REVISION_MARKS = [42, 50, 47, 58, 61, 72];
// Lesson 6: a skateboarder's height across a half-pipe, a U shape; and five points with one far point added.
export const HALF_PIPE_DISTANCES = [0, 1, 2, 3, 4, 5, 6];
export const HALF_PIPE_HEIGHTS = HALF_PIPE_DISTANCES.map((x) => (x - 3) ** 2);
export const OUTLIER_POINTS = [[1, 5], [2, 3], [3, 6], [4, 4], [5, 5], [15, 20]];

export const FIGURES = {
  'product-moment-correlation-quadrants': () => scatterWithGuides({
    points: pairs(REVISION_HOURS, REVISION_MARKS),
    meanLines: { x: mean(REVISION_HOURS), y: mean(REVISION_MARKS) },
    x: [0, 10, 1],
    y: [30, 80, 10],
    xlabel: 'Hours of revision, x',
    ylabel: 'Test mark, y',
    id: 'product-moment-correlation-quadrants',
    title: 'Six students’ hours of revision and test marks, with a dashed line at each mean',
    desc: `Six points rising from left to right. A dashed vertical line is drawn at the mean of x, ${mean(REVISION_HOURS)} hours, and a dashed horizontal line at the mean of y, ${mean(REVISION_MARKS)} marks. Three points are in the top-right part and three in the bottom-left part; none are in the other two parts.`,
  }),

  'product-moment-correlation-curve': () => scatter({
    points: pairs(HALF_PIPE_DISTANCES, HALF_PIPE_HEIGHTS),
    x: [0, 6, 1],
    y: [0, 10, 2],
    xlabel: 'Distance across in metres, x',
    ylabel: 'Height in tenths of a metre, y',
    id: 'product-moment-correlation-curve',
    title: 'A skateboarder\'s height at seven points across a half-pipe, making a U shape',
    desc: 'Seven points at distances 0 to 6 metres across. The heights fall from 9 to 0 at 3 metres and rise back to 9, a symmetrical U shape with its lowest point in the middle.',
  }),

  'product-moment-correlation-outlier': () => scatter({
    points: OUTLIER_POINTS,
    x: [0, 16, 2],
    y: [0, 22, 2],
    xlabel: 'x',
    ylabel: 'y',
    id: 'product-moment-correlation-outlier',
    title: 'Five points close together and one point far away',
    desc: 'Five points with x from 1 to 5 and y between 3 and 6, scattered with no clear direction. A sixth point at (15, 20) is far to the right and high above the others.',
  }),
};
