// Figures for The paired and two-sample t-tests topic page (src/pages/courses/further-statistics/paired-pooled-t.html).
// Lesson 1: the eight pianists of the first worked example, one row each, the score before the week a filled dot and the
// score after it an open dot, joined. The scores differ a lot between pianists, but most rows move the same way: the
// reason for testing the differences. The five drivers are drawn twice, in pairs and as two separate
// rows. No description prints a number that answers a question.
import { pairedDots } from '../figure-lib.mjs';
import { eventRows } from '../diagram-lib.mjs';

/** The sight-reading scores of the eight pianists of the first worked example, as [before, after]. */
export const PIANIST_SCORES = [[12, 15], [15, 16], [10, 14], [14, 14], [11, 13], [9, 14], [16, 15], [13, 15]];

/** Lesson 5's five learner drivers, as [before, after]. */
export const DRIVER_SCORES = [[20, 22], [25, 26], [30, 33], [35, 36], [40, 43]];

export const FIGURES = {
  'paired-pooled-t-pianists': () => pairedDots({
    pairs: PIANIST_SCORES,
    labels: ['Before the week', 'After the week'],
    xlabel: 'Sight-reading score',
    id: 'paired-pooled-t-pianists',
    title: 'The scores of eight pianists before and after a week of practice, one row for each pianist',
    desc: 'Eight rows, one for each pianist. In each row a filled dot marks the score before the week and an open dot the score after it, joined by a line. The rows start at very different scores, but in most rows the open dot is to the right of the filled dot, so most pianists improved. One row has the two dots on top of each other, and one moves a little to the left.',
  }),

  // ---- lesson 5: the same ten scores, in pairs and then as two separate samples ----
  'paired-pooled-t-drivers-paired': () => pairedDots({
    pairs: DRIVER_SCORES,
    labels: ['Before the course', 'After the course'],
    xlabel: 'Theory test score',
    id: 'paired-pooled-t-drivers-paired',
    title: 'The scores of the five learner drivers, one row for each driver, with the two scores joined',
    desc: 'Five rows, each with a filled dot for the score before the course and an open dot for the score after it, joined by a short line. In every row the open dot is a little to the right of the filled one. The rows themselves are far apart along the scale.',
  }),
  'paired-pooled-t-drivers-separate': () => eventRows({
    rows: [
      { name: 'Before the course', marks: DRIVER_SCORES.map(([before]) => ({ at: before, shape: 'dot' })) },
      { name: 'After the course', marks: DRIVER_SCORES.map(([, after]) => ({ at: after, shape: 'ring' })) },
    ],
    from: 15,
    to: 45,
    ticks: [15, 20, 25, 30, 35, 40, 45],
    xlabel: 'Theory test score',
    id: 'paired-pooled-t-drivers-separate',
    title: 'The same ten scores as two separate rows of dots, with no pairs shown',
    desc: 'Two rows of five dots on one scale. The top row, before the course, is spread from 20 to 40. The bottom row, after the course, is spread from 22 to 43. The two rows overlap almost completely, so the small shift between them is hard to see.',
  }),
};
