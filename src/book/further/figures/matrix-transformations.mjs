// Figures for the Matrices as transformations page (src/pages/courses/further-pure/matrix-transformations.html).
// Each is drawn from the 2 by 2 matrix it shows, so a picture cannot disagree with the working. The figures that go with a
// question have a title and description that do not give the answer.
import { transform } from '../figure-lib.mjs';

const PRIME = '′';

export const FIGURES = {
  // ---- lesson 1: the columns of a matrix are the images of i and j (the worked example gives the numbers, so the description does too) ----
  'matrix-transformations-columns': () => {
    const picture = transform([[2, 1], [1, 2]], { x: [-1, 4], y: [-1, 4], basisLabels: [`i${PRIME}`, `j${PRIME}`] });
    return picture.svg({
      id: 'matrix-transformations-columns',
      title: 'The unit square and its image under the matrix with rows 2, 1 and 1, 2',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image has corners at (0, 0), (2, 1), (3, 3) and (1, 2). Two arrows from the origin, labelled i prime and j prime, go to (2, 1) and (1, 2): the columns of the matrix.',
    });
  },

  // ---- lesson 2: a reflection in the line y = x ----
  'matrix-transformations-reflect': () => {
    const picture = transform([[0, 1], [1, 0]], { x: [-1, 4], y: [-1, 4], square: false, basis: false });
    picture.shape([[1, 0], [3, 0], [3, 1]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'matrix-transformations-reflect',
      title: 'A triangle T and its image T prime under the reflection in the line y = x',
      desc: 'Axes marked x and y with the same scale on both. The triangle T has corners at (1, 0), (3, 0) and (3, 1), below the line y = x. Its shaded image T prime has corners at (0, 1), (0, 3) and (1, 3), above the line.',
    });
  },

  // ---- lesson 3: a rotation of 90 degrees anticlockwise ----
  'matrix-transformations-rotate': () => {
    const picture = transform([[0, -1], [1, 0]], { x: [-4, 4], y: [-1, 4], square: false, basis: false });
    picture.shape([[1, 1], [3, 1], [3, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'matrix-transformations-rotate',
      title: 'A triangle T and its image T prime under the rotation through 90 degrees anticlockwise about the origin',
      desc: 'Axes marked x and y with the same scale on both. The triangle T has corners at (1, 1), (3, 1) and (3, 2), to the right of the y-axis. Its shaded image T prime has corners at (-1, 1), (-1, 3) and (-2, 3), to the left of the y-axis.',
    });
  },

  // ---- lesson 4: a stretch, and an enlargement ----
  'matrix-transformations-stretch': () => {
    const picture = transform([[3, 0], [0, 1]], { x: [-1, 4], y: [-1, 3], basisLabels: [`i${PRIME}`, ''] });
    return picture.svg({
      id: 'matrix-transformations-stretch',
      title: 'The unit square and its image under the stretch parallel to the x-axis with scale factor 3',
      desc: 'Axes marked x and y with the same scale on both. The dashed unit square has corners at (0, 0), (1, 0), (1, 1) and (0, 1). Its shaded image is a rectangle with corners at (0, 0), (3, 0), (3, 1) and (0, 1). An arrow from the origin to (3, 0) shows where the point (1, 0) goes.',
    });
  },
  'matrix-transformations-enlarge': () => {
    const picture = transform([[2, 0], [0, 2]], { x: [-1, 5], y: [-1, 5], square: false, basis: false });
    picture.shape([[1, 1], [2, 1], [1, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'matrix-transformations-enlarge',
      title: 'A triangle T and its image T prime under the enlargement with centre the origin and scale factor 2',
      desc: 'Axes marked x and y with the same scale on both. The triangle T has corners at (1, 1), (2, 1) and (1, 2). Its shaded image T prime has corners at (2, 2), (4, 2) and (2, 4), twice as far from the origin.',
    });
  },

  // ---- questions: no answer in the title or description ----
  'matrix-transformations-find-matrix': () => {
    const picture = transform([[2, -1], [0, 1]], { x: [-2, 3], y: [-1, 3], basis: false });
    return picture.svg({
      id: 'matrix-transformations-find-matrix',
      title: 'The unit square and its image under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A dashed unit square sits against the axes, and a shaded four-sided shape is its image under the transformation.',
    });
  },
  'matrix-transformations-describe-a': () => {
    const picture = transform([[1, 0], [0, -1]], { x: [-4, 4], y: [-3, 3], square: false, basis: false });
    picture.shape([[1, 1], [3, 1], [1, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'matrix-transformations-describe-a',
      title: 'A triangle T and its image T prime under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A triangle labelled T and its shaded image labelled T prime, in different places.',
    });
  },
  'matrix-transformations-describe-b': () => {
    const picture = transform([[0, 1], [-1, 0]], { x: [-1, 5], y: [-5, 3], square: false, basis: false });
    picture.shape([[2, 1], [4, 1], [4, 2]], { label: 'T', imageLabel: `T${PRIME}` });
    return picture.svg({
      id: 'matrix-transformations-describe-b',
      title: 'A triangle T and its image T prime under a transformation',
      desc: 'Axes marked x and y with the same scale on both, each with one unit between ticks. A triangle labelled T and its shaded image labelled T prime, in different places.',
    });
  },
};
