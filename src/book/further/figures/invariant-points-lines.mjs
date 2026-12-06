// Figures for the Invariant points and lines page (src/pages/courses/further-pure/invariant-points-lines.html).
// Each is drawn from the 2 by 2 matrix it shows, so a picture cannot disagree with the working. The figure that goes with a
// question has a title and description that do not give the answer.
import { transform } from '../figure-lib.mjs';

const PRIME = '′';

export const FIGURES = {
  // ---- lesson 2: a shear, whose x-axis is a line of invariant points (the worked figure gives the numbers) ----
  'invariant-points-lines-shear': () => {
    const picture = transform([[1, 2], [0, 1]], { x: [-1, 4], y: [-1, 2], basisLabels: [`i${PRIME}`, `j${PRIME}`] });
    return picture.svg({
      id: 'invariant-points-lines-shear',
      title: 'The unit square and its image under the matrix with rows 1, 2 and 0, 1',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image is a parallelogram with corners at (0, 0), (1, 0), (3, 1) and (2, 1). Two arrows from the origin, labelled i prime and j prime, go to (1, 0) and (2, 1): the columns of the matrix.',
    });
  },

  // ---- lessons 3 and 6: a stretch parallel to the x-axis ----
  'invariant-points-lines-stretch': () => {
    const picture = transform([[3, 0], [0, 1]], { x: [-1, 4], y: [-1, 3], square: false, basis: false });
    picture.shape([[0, 1], [1, 1], [1, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'invariant-points-lines-stretch',
      title: 'A triangle T and its image T prime under the stretch parallel to the x-axis with scale factor 3',
      desc: 'Axes marked x and y with the same scale on both. The triangle T has corners at (0, 1), (1, 1) and (1, 2). Its shaded image T prime has corners at (0, 1), (3, 1) and (3, 2). The corner at (0, 1) is on the y-axis and is in the same place in both.',
    });
  },

  // ---- a question: no answer in the title or description ----
  'invariant-points-lines-which-fixed': () => {
    const picture = transform([[1, 3], [0, 1]], { x: [-1, 5], y: [-1, 2], basis: false });
    return picture.svg({
      id: 'invariant-points-lines-which-fixed',
      title: 'The unit square and its image under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A dashed unit square sits against the axes, and a shaded four-sided shape is its image under the transformation.',
    });
  },
};
