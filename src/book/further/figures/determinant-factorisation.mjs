// Figures for the Further Pure "Factorising determinants" page (src/pages/courses/further-pure/determinant-factorisation.html).
// Both are lesson pictures, so their descriptions may give the numbers. Each is drawn from the 2 by 2 matrix it shows, and
// test-unit/further-determinant-factorisation.test.mjs works out the area of the drawn image from its corners to check that the
// two pictures have the same area, 5: adding a multiple of one column to another slides the box along itself and keeps its area.
//   1. The matrix with columns (3, 1) and (1, 2): the unit square becomes a slanted box of area 5.
//   2. The same matrix after C_2 -> C_2 - C_1, with columns (3, 1) and (-2, 1): a different box with the same area.
import { transform } from '../figure-lib.mjs';

const PRIME = '\u2032';
const RANGE = { x: [-3, 5], y: [-1, 4] };

export const FIGURES = {
  'determinant-factorisation-before': () => {
    const picture = transform([[3, 1], [1, 2]], { ...RANGE, basisLabels: [`i${PRIME}`, `j${PRIME}`], basisLabelAlong: [0.5, 0.75] });
    return picture.svg({
      id: 'determinant-factorisation-before',
      title: 'The unit square and its image under the matrix with columns (3, 1) and (1, 2)',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image is a slanted box with corners at (0, 0), (3, 1), (4, 3) and (1, 2). Two arrows from the origin, labelled i prime and j prime, go to (3, 1) and (1, 2). The area of the box is 5.',
    });
  },
  'determinant-factorisation-after': () => {
    const picture = transform([[3, -2], [1, 1]], { ...RANGE, basisLabels: [`i${PRIME}`, `j${PRIME}`] });
    return picture.svg({
      id: 'determinant-factorisation-after',
      title: 'The unit square and its image after the second column has had the first column taken away',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image is a slanted box with corners at (0, 0), (3, 1), (1, 2) and (-2, 1). Two arrows from the origin, labelled i prime and j prime, go to (3, 1) and (-2, 1). The box has a different shape from the one before, but the same area, 5.',
    });
  },
};
