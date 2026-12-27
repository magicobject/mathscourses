// Pictures for What changes (src/pages/university/what-changes.html), used on the page as {fig:what-changes-...}.
import { sequenceFigure } from '../figure-parts/sequence-dots.mjs';

/** The sequence of the page, u_n = (2n + 1)/n, on one scale in all three pictures. */
const PAGE_SEQUENCE = { term: (n) => (2 * n + 1) / n, count: 12, yMin: 1.75, yMax: 3.1, yTicks: [2.5, 3], nTicks: [1, 5, 10] };

const TWO = { value: 2, label: '2' };
const BELOW_TWO = { value: 1.9, label: '1.9', cls: 'curve-b', labelShift: 12 };

const terms = () => sequenceFigure({
  ...PAGE_SEQUENCE,
  id: 'what-changes-terms',
  title: 'The first twelve terms, with level lines at 2 and at 1.9',
  description: 'The first twelve terms of the sequence, drawn as dots against n. They start at 3, 2.5, 2.33 and 2.25 and keep falling, more and more slowly. There is a solid level line at 2 and a dashed one a little lower at 1.9. Every dot is above both lines, and the dots move down towards both of them.',
  caption: 'The terms fall towards 2, and towards 1.9 too. (The upright scale does not start at 0.)',
  levels: [{ ...TWO, labelShift: -6 }, BELOW_TWO],
});

const gapRoundTwo = () => sequenceFigure({
  ...PAGE_SEQUENCE,
  id: 'what-changes-gap-two',
  title: 'A gap of 0.2 round 2, and the place N = 5',
  description: 'The same dots. A shaded band runs from 1.8 to 2.2, the values within 0.2 of 2. An upright line marks N = 5. The first five dots are hollow: the first four are above the band and the fifth is exactly on its upper edge. Every dot after the line is large and solid, and lies inside the band.',
  caption: 'The gap drawn is {m:epsilon=0.2}, not 0.01, so that there is something to see. Every term with {m:n>5} is inside the band. The fifth term is on its edge, and the edge does not count.',
  levels: [TWO],
  band: { centre: 2, halfWidth: 0.2 },
  lastPlaceBefore: 5,
});

const gapBelowTwo = () => sequenceFigure({
  ...PAGE_SEQUENCE,
  id: 'what-changes-gap-below',
  title: 'A gap of 0.05 round 1.9, with no dot in it',
  description: 'The same dots on the same scale. A narrow shaded band runs from 1.85 to 1.95, the values within 0.05 of 1.9. There is a level line at 2, above the band. All twelve dots are above that line, and none is in the band.',
  caption: 'Now a gap of 0.05 round 1.9. Every term is more than 2, so no term is ever inside this band, however far along you go.',
  levels: [{ ...TWO, labelShift: -10 }, { ...BELOW_TWO, labelShift: 4 }],
  band: { centre: 1.9, halfWidth: 0.05 },
});

export const FIGURES = { 'what-changes-terms': terms, 'what-changes-gap-two': gapRoundTwo, 'what-changes-gap-below': gapBelowTwo };
