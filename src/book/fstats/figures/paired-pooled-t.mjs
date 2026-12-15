// Figures for The paired and two-sample t-tests topic page (src/pages/courses/further-statistics/paired-pooled-t.html).
// Lesson 1: the eight pianists of the first worked example, one row each, the score before the week a filled dot and the
// score after it an open dot, joined. The scores differ a lot between pianists, but most rows move the same way: the
// reason for testing the differences. The description prints no number that answers a question.
import { pairedDots } from '../figure-lib.mjs';

/** The sight-reading scores of the eight pianists of the first worked example, as [before, after]. */
export const PIANIST_SCORES = [[12, 15], [15, 16], [10, 14], [14, 14], [11, 13], [9, 14], [16, 15], [13, 15]];

export const FIGURES = {
  'paired-pooled-t-pianists': () => pairedDots({
    pairs: PIANIST_SCORES,
    labels: ['Before the week', 'After the week'],
    xlabel: 'Sight-reading score',
    id: 'paired-pooled-t-pianists',
    title: 'The scores of eight pianists before and after a week of practice, one row for each pianist',
    desc: 'Eight rows, one for each pianist. In each row a filled dot marks the score before the week and an open dot the score after it, joined by a line. The rows start at very different scores, but in most rows the open dot is to the right of the filled dot, so most pianists improved. One row has the two dots on top of each other, and one moves a little to the left.',
  }),
};
