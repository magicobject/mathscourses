// The route through the Further Pure course: fourteen stages (four in Part 1, six in Part 2, four in Part 3), for the
// "The route" section of the course home page (scripts/build-further.mjs, {route}). Pinned by test-unit/further-stages.test.mjs.
//
// The checks (scripts/book-route.mjs, checkStages) run in the build and in the unit test: every topic is in exactly one
// stage of its own part, and a topic's prerequisites are never in a later stage. Topic titles, parts and live or planned
// status come from topics.mjs, so nothing here repeats them. Topics within a stage are in teaching order.
// This book has no glossary yet (src/book/further/glossary.mjs is empty), so every stage has `terms: []` and the route
// shows no "Words you will meet" line. Add words here once the glossary exists.
// An outcome says only what the stage's topics teach (docs/further-pure-syllabus.md and each topic's "flip" line in
// topics.mjs): no exam-board or grade claims, and no "any".

/** @typedef {{ id: string, group: 1 | 2 | 3, title: string, outcome: string, topics: readonly string[], terms: readonly string[] }} Stage */

/** @type {readonly Stage[]} */
export const STAGES = [
  {
    id: 'complex-numbers', group: 1, title: 'Complex numbers',
    outcome: 'Calculate with numbers that use i, find every root of a real polynomial, turn a point on the Argand diagram into a length and an angle, and describe circles, lines and regions with conditions on z.',
    topics: ['complex-arithmetic', 'complex-equations', 'argand-modulus-argument', 'complex-loci'],
    terms: [],
  },
  {
    id: 'matrices', group: 1, title: 'Matrices',
    outcome: 'Multiply matrices, read a transformation off its matrix and build the matrix for a transformation, find invariant points and lines, use determinants and inverses, and solve equations with matrices.',
    topics: ['matrices-arithmetic', 'matrix-transformations', 'invariant-points-lines', 'determinants', 'matrix-inverses', 'simultaneous-equations-matrices'],
    terms: [],
  },
  {
    id: 'roots-sums-induction', group: 1, title: 'Roots, sums and induction',
    outcome: 'Read the sums and products of roots from a polynomial\'s coefficients, add up the first n terms with standard formulae, and prove a result for every whole number from a starting value onwards by induction.',
    topics: ['roots-of-polynomials', 'sums-of-series', 'induction'],
    terms: [],
  },
  {
    id: 'vectors-3d', group: 1, title: 'Vectors in three dimensions',
    outcome: 'Find the angle between two vectors, test for perpendicular vectors, and write the equation of a line in three dimensions and decide whether two lines meet, are parallel or are skew.',
    topics: ['scalar-product', 'vector-lines-3d'],
    terms: [],
  },
  {
    id: 'complex-exponential', group: 2, title: 'Complex numbers in exponential form',
    outcome: 'Write a complex number as r times e to the i theta, raise it to a power with De Moivre\'s theorem, and find all the nth roots of a non-zero complex number.',
    topics: ['complex-exponential-form', 'de-moivre', 'complex-roots'],
    terms: [],
  },
  {
    id: 'planes-distances', group: 2, title: 'Planes and distances',
    outcome: 'Describe a plane, decide how three planes meet, find a vector perpendicular to two others, and find the shortest distance from a point or a line to a line or a plane.',
    topics: ['vector-planes', 'three-planes', 'vector-product', 'vector-distances'],
    terms: [],
  },
  {
    id: 'series-induction', group: 2, title: 'Series and induction',
    outcome: 'Prove inequalities, derivatives and factorial results by induction, add up a long series by cancelling terms, and build a polynomial that copies a function near zero.',
    topics: ['induction-further', 'method-of-differences', 'maclaurin'],
    terms: [],
  },
  {
    id: 'polar-solids-integrals', group: 2, title: 'Polar curves, solids and improper integrals',
    outcome: 'Sketch a curve given in polar coordinates and find the area inside it, find the volume of a solid made by spinning an area, and integrate to infinity or up to a point where the function is undefined, and find the mean value of a function over an interval.',
    topics: ['polar-coordinates', 'polar-area', 'volumes-of-revolution', 'improper-integrals-mean-value'],
    terms: [],
  },
  {
    id: 'inverse-trig-hyperbolic', group: 2, title: 'Inverse trigonometric and hyperbolic functions',
    outcome: 'Differentiate arcsin, arccos and arctan and recognise the integrals that give them, split fractions with a quadratic factor into partial fractions and integrate each piece, and use the hyperbolic functions, their inverses and their calculus.',
    topics: ['inverse-trig-calculus', 'partial-fractions-quadratic', 'hyperbolic-functions', 'inverse-hyperbolic', 'hyperbolic-calculus'],
    terms: [],
  },
  {
    id: 'differential-equations', group: 2, title: 'Differential equations',
    outcome: 'Solve first-order linear equations with an integrating factor, solve second-order equations with constant coefficients, describe simple harmonic motion and damping, and solve coupled first-order systems.',
    topics: ['integrating-factor', 'second-order-homogeneous', 'second-order-particular', 'shm-damping', 'coupled-systems'],
    terms: [],
  },
  {
    id: 'more-matrices-vectors-complex', group: 3, title: 'More matrices, vectors and complex numbers',
    outcome: 'Take factors out of a determinant, find eigenvalues and eigenvectors, write a matrix in diagonal form to find high powers, use the triple product for the volume of a tetrahedron or parallelepiped, and map the z-plane into the w-plane.',
    topics: ['determinant-factorisation', 'eigenvalues-eigenvectors', 'diagonalisation', 'vector-product-applications', 'further-loci-transformations'],
    terms: [],
  },
  {
    id: 'inequalities-graphs-conics', group: 3, title: 'Further inequalities, graphs and conics',
    outcome: 'Solve cubic, quartic and rational inequalities, sketch rational, modulus and reciprocal graphs, sketch and describe parabolas, ellipses and hyperbolas, and use the focus, directrix and eccentricity.',
    topics: ['rational-inequalities', 'rational-graphs', 'graphs-modulus-reciprocal', 'conics', 'conics-focus-directrix'],
    terms: [],
  },
  {
    id: 'further-calculus', group: 3, title: 'Further calculus',
    outcome: 'Find arc lengths and surface areas of revolution, build and use reduction formulae, estimate integrals and solve differential equations step by step, build series about a chosen point and use them to find limits, use the t-formulae (sin, cos and tan in terms of tan of half the angle) to solve equations and integrate, and solve a differential equation as a power series or by a substitution.',
    topics: ['arc-length-surface-area', 'reduction-formulae', 'further-numerical-methods', 'taylor-series-limits', 't-formulae', 'series-solutions-de'],
    terms: [],
  },
  {
    id: 'pure-options', group: 3, title: 'The pure options',
    outcome: 'Check the rules of a group, find subgroups and decide when two groups are the same, use Euclid\'s algorithm and congruences, count arrangements and selections, find a formula for a recurrence relation, and differentiate a function of two variables and find its stationary points.',
    topics: ['groups', 'subgroups-isomorphism', 'divisibility-euclid', 'modular-arithmetic', 'combinatorics', 'recurrence-relations', 'partial-differentiation'],
    terms: [],
  },
];

/** @type {readonly { value: 1 | 2 | 3, id: string, title: string, lead: string }[]} */
export const ROUTE_GROUPS = [
  { value: 1, id: 'route-part-1', title: 'Part 1: the AS core', lead: 'The first year of the course: complex numbers, matrices, roots of polynomials, series and proof by induction, and vectors in three dimensions.' },
  { value: 2, id: 'route-part-2', title: 'Part 2: the rest of the common core', lead: 'These carry on from Part 1: complex numbers in exponential form, planes and distances, more series and induction, polar curves and further integration, hyperbolic functions and differential equations.' },
  { value: 3, id: 'route-part-3', title: 'Part 3: extensions', lead: 'Which of these you need depends on your exam board and the options you take. Each topic page says which boards ask for it.' },
];
