// Figures for the Determinants page (src/pages/courses/further-pure/determinants.html).
// Each is drawn from the 2 by 2 matrix it shows, so a picture cannot disagree with the working. The figure that goes with a
// question has a title and description that do not give the answer.
import { transform } from '../figure-lib.mjs';

const PRIME = '\u2032';

export const FIGURES = {
  // ---- lesson 2: the unit square becomes a parallelogram whose area is the determinant (the worked figure gives the numbers) ----
  'determinants-area': () => {
    const picture = transform([[3, 1], [1, 2]], { x: [-1, 5], y: [-1, 4], basisLabels: [`i${PRIME}`, `j${PRIME}`] });
    return picture.svg({
      id: 'determinants-area',
      title: 'The unit square and its image under the matrix with rows 3, 1 and 1, 2',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image is a parallelogram with corners at (0, 0), (3, 1), (4, 3) and (1, 2). Two arrows from the origin, labelled i prime and j prime, go to (3, 1) and (1, 2): the columns of the matrix. The parallelogram has area 5.',
    });
  },

  // ---- lesson 3: a reflection with a stretch turns a triangle over ----
  'determinants-flip': () => {
    const picture = transform([[1, 0], [0, -2]], { x: [-1, 4], y: [-5, 3], square: false, basis: false });
    picture.shape([[1, 1], [3, 1], [1, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'determinants-flip',
      title: 'A triangle T and its image T prime under the matrix with rows 1, 0 and 0, minus 2',
      desc: 'Axes marked x and y with the same scale on both. The triangle T has corners at (1, 1), (3, 1) and (1, 2), and area 1. Its shaded image T prime lies below the x-axis, with corners at (1, -2), (3, -2) and (1, -4), and area 2. Going round T in the order (1, 1), (3, 1), (1, 2) is anticlockwise. The image corners in the same order go round clockwise.',
    });
  },

  // ---- a question: no answer in the title or description ----
  'determinants-which-area': () => {
    const picture = transform([[2, -1], [1, 3]], { x: [-2, 3], y: [-1, 5], basis: false });
    return picture.svg({
      id: 'determinants-which-area',
      title: 'The unit square and its image under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A dashed unit square sits against the axes, and a shaded four-sided shape is its image under the transformation. One corner of the shaded shape is at the origin.',
    });
  },
};
