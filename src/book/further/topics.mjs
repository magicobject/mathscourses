// Single source of truth for the Further Pure course's topic graph (indexed since 9 Dec 2026, at /courses/further-pure/).
// The content comes from docs/further-pure-syllabus.md (section 4) and the design from docs/further-pure-engine-design.md.
//
// Each topic declares what it needs; "unlocks" and the layer are DERIVED by scripts/book-lib.mjs. A need written
// "al:<id>" is a prerequisite in the A-level course: the build checks it against src/book/alevel/topics.mjs.
//
// There is NO status field. A topic is live when its page src/pages/courses/further-pure/<id>.html exists (scripts/build-further.mjs
// works that out), and test lists are derived the same way, so a topic's PR never edits a shared row.
//
// part:   1 = Year 1 (the AS core), 2 = Year 2 (the rest of the common core), 3 = extensions
// strand: an id in STRANDS below
// flip:   the reverse side of the topic (plain text, shown on the page and the map)
// boards: Part 3 only. The boards for which the topic is compulsory or an option (ids in BOARDS), from syllabus section 5.
// Per-topic glossary words and search words go in src/book/further/topics/<id>.mjs (not here), so two topic PRs never touch the same lines.

export const STRANDS = {
  'fp-proof': { name: 'Proof', short: 'Proof' },
  'fp-complex': { name: 'Complex numbers', short: 'Complex numbers' },
  'fp-matrices': { name: 'Matrices', short: 'Matrices' },
  'fp-algebra': { name: 'Algebra, series and graphs', short: 'Algebra and graphs' },
  'fp-calculus': { name: 'Calculus and numerical methods', short: 'Calculus' },
  'fp-vectors': { name: 'Vectors', short: 'Vectors' },
  'fp-polar': { name: 'Polar coordinates', short: 'Polar' },
  'fp-hyperbolic': { name: 'Hyperbolic functions', short: 'Hyperbolic' },
  'fp-diffeq': { name: 'Differential equations', short: 'Differential equations' },
  'fp-options': { name: 'Pure options: groups, number theory, recurrences, surfaces', short: 'Pure options' },
};

export const PARTS = {
  1: { name: 'Part 1: Year 1 (the AS core)' },
  2: { name: 'Part 2: Year 2 (the rest of the common core)' },
  3: { name: 'Part 3: extensions (one board\'s extras, and the pure options)' },
};

export const BOARDS = {
  aqa: { name: 'AQA (compulsory)' },
  'aqa-discrete': { name: 'AQA Discrete option' },
  'edexcel-fp1': { name: 'Edexcel Further Pure 1' },
  'edexcel-fp2': { name: 'Edexcel Further Pure 2' },
  'ocr-additional': { name: 'OCR A Additional Pure' },
  'mei-extra': { name: 'OCR MEI Extra Pure' },
};

const t = (id, title, strand, part, needs, flip, boards) => ({ id, title, strand: `fp-${strand}`, part, needs, flip, ...(boards ? { boards } : {}) });

export const TOPICS = [
  // Part 1
  t('complex-arithmetic', 'Complex numbers', 'complex', 1, ['al:quadratics', 'al:indices-surds'], 'Adding, multiplying and dividing numbers with i, and using the complex conjugate to make a denominator real'),
  t('complex-equations', 'Polynomial equations with complex roots', 'complex', 1, ['complex-arithmetic', 'al:polynomials'], 'Finding every root of a real polynomial using conjugate pairs, and building a polynomial from its roots'),
  t('argand-modulus-argument', 'Argand diagram and modulus-argument form', 'complex', 1, ['complex-arithmetic', 'al:radians', 'al:trig-compound', 'al:vectors-2d'], 'Turning a point on the plane into a length and an angle, and back again'),
  t('complex-loci', 'Loci and regions', 'complex', 1, ['argand-modulus-argument', 'al:circles', 'al:inequalities'], 'Describing a circle, a half-line, a line or a region with conditions on z, and reading the picture from the conditions'),
  t('matrices-arithmetic', 'Matrices', 'matrices', 1, ['al:vectors-2d', 'al:simultaneous'], 'Multiplying matrices, and seeing why the order matters'),
  t('matrix-transformations', 'Matrices as transformations', 'matrices', 1, ['matrices-arithmetic', 'al:trig-graphs', 'al:vectors-3d'], 'Reading a transformation off a matrix, and building the matrix for a transformation'),
  t('invariant-points-lines', 'Invariant points and lines', 'matrices', 1, ['matrix-transformations', 'al:straight-lines'], 'Finding the points a transformation leaves where they are, and the lines it maps onto themselves'),
  t('determinants', 'Determinants', 'matrices', 1, ['matrix-transformations'], 'Using the size of a determinant as the scale factor for area or volume, its sign to spot a reflection, and a zero determinant as the test for a matrix with no inverse'),
  t('matrix-inverses', 'Inverse matrices', 'matrices', 1, ['determinants'], 'Undoing a transformation, and undoing a product in the reverse order'),
  t('simultaneous-equations-matrices', 'Solving equations with matrices', 'matrices', 1, ['matrix-inverses', 'al:simultaneous'], 'Solving equations with an inverse, and seeing what a singular matrix says about the solutions'),
  t('roots-of-polynomials', 'Roots and coefficients', 'algebra', 1, ['complex-equations', 'al:polynomials'], 'Reading sums and products of roots from the coefficients, and building an equation from its roots'),
  t('sums-of-series', 'Standard sums', 'algebra', 1, ['al:series-arithmetic', 'al:polynomials'], 'Adding up the first n terms in one formula, and recognising a series that fits one'),
  t('induction', 'Proof by induction', 'proof', 1, ['al:proof-methods', 'sums-of-series', 'matrices-arithmetic'], 'Proving a result for every whole number from a starting value onwards, using a first case and a step'),
  t('scalar-product', 'The scalar product', 'vectors', 1, ['al:vectors-3d', 'al:trig-triangles'], 'Finding the angle between two vectors, and using a zero result to show they are perpendicular'),
  t('vector-lines-3d', 'Lines in 3-D', 'vectors', 1, ['scalar-product'], 'Writing a line in three dimensions, and deciding whether two lines meet, are parallel or are skew (neither meeting nor parallel)'),

  // Part 2
  t('induction-further', 'Induction beyond the three standard contexts', 'proof', 2, ['induction', 'al:differentiation-rules'], 'Proving inequalities, derivatives and factorial results by induction, after guessing the pattern'),
  t('complex-exponential-form', 'Euler\'s formula', 'complex', 2, ['argand-modulus-argument', 'complex-equations', 'al:exponentials-logs'], 'Writing a complex number as r times e to the i theta, and cos and sin as exponentials'),
  t('de-moivre', 'De Moivre\'s theorem', 'complex', 2, ['complex-exponential-form', 'induction', 'al:binomial-positive', 'al:trig-compound', 'al:series-geometric'], 'Raising a complex number to a power, and turning powers of cos and sin into multiple angles and back'),
  t('complex-roots', 'nth roots and roots of unity', 'complex', 2, ['de-moivre', 'complex-loci'], 'Finding all n nth roots of a non-zero complex number, and seeing them as the corners of a regular n-sided polygon centred on the origin'),
  t('vector-planes', 'Planes', 'vectors', 2, ['vector-lines-3d'], 'Describing a plane three ways, and finding angles and intersections with lines and other planes'),
  t('three-planes', 'Three equations, three planes', 'matrices', 2, ['simultaneous-equations-matrices', 'vector-planes'], 'Reading the solutions of three equations as three planes: meeting at a single point, meeting in a line (a sheaf), or having no common point (a prism, or two or more parallel planes)'),
  t('vector-product', 'The vector product', 'vectors', 2, ['vector-planes', 'determinants'], 'Finding a vector perpendicular to two others, and the area of a parallelogram or triangle'),
  t('vector-distances', 'Distances', 'vectors', 2, ['vector-planes', 'vector-product'], 'Finding the shortest distance from a point or a line to a line or a plane'),
  t('method-of-differences', 'Method of differences', 'algebra', 2, ['sums-of-series', 'al:algebraic-fractions', 'al:binomial-positive'], 'Adding a long series by cancelling terms, and splitting a term so that cancelling happens'),
  t('maclaurin', 'Maclaurin series', 'calculus', 2, ['al:differentiation-rules', 'al:binomial-general'], 'Building a polynomial that copies a function near zero, and knowing where it is a good copy'),
  t('volumes-of-revolution', 'Volumes of revolution', 'calculus', 2, ['al:definite-integrals', 'al:integration-substitution', 'al:parametric'], 'Spinning an area into a solid and adding up its slices'),
  t('improper-integrals-mean-value', 'Improper integrals and mean value', 'calculus', 2, ['al:integration-parts', 'al:integration-standard'], 'Integrating to infinity or up to a point where the function is undefined, and finding the mean value of a function over an interval'),
  t('inverse-trig-calculus', 'Calculus of inverse trig functions', 'calculus', 2, ['al:trig-reciprocal-inverse', 'al:differentiation-rules', 'al:integration-substitution'], 'Differentiating arcsin, arccos and arctan, and spotting the integrals that give them'),
  t('partial-fractions-quadratic', 'Partial fractions with a quadratic factor', 'calculus', 2, ['inverse-trig-calculus', 'al:integration-fractions'], 'Splitting a fraction whose denominator has a quadratic factor that will not factorise, such as (x + 1)(x^2 + 4), and integrating each piece'),
  t('polar-coordinates', 'Polar coordinates', 'polar', 2, ['al:radians', 'al:trig-compound', 'al:graph-transformations'], 'Locating a point by distance and angle, and sketching a curve given as r in terms of theta'),
  t('polar-area', 'Area in polar coordinates', 'polar', 2, ['polar-coordinates', 'al:integration-standard'], 'Adding up thin sectors to find the area inside a polar curve'),
  t('hyperbolic-functions', 'Hyperbolic functions', 'hyperbolic', 2, ['al:exponentials-logs', 'al:functions', 'al:trig-compound'], 'Building sinh, cosh and tanh from e to the x, and seeing how trig identities carry over, sometimes with a change of sign'),
  t('inverse-hyperbolic', 'Inverse hyperbolic functions', 'hyperbolic', 2, ['hyperbolic-functions', 'al:quadratics'], 'Undoing sinh, cosh and tanh, and writing each inverse as a logarithm'),
  t('hyperbolic-calculus', 'Calculus of hyperbolic functions', 'hyperbolic', 2, ['inverse-hyperbolic', 'inverse-trig-calculus', 'al:differentiation-implicit-param', 'al:integration-parts'], 'Differentiating and integrating hyperbolic functions, and choosing the substitution that uses them'),
  t('integrating-factor', 'First-order linear equations', 'diffeq', 2, ['al:differential-equations', 'al:differentiation-rules', 'al:integration-parts'], 'Solving dy/dx + P(x)y = Q(x) by multiplying through by a factor that makes the left side a derivative'),
  t('second-order-homogeneous', 'Second-order equations: the auxiliary equation', 'diffeq', 2, ['integrating-factor', 'complex-exponential-form', 'al:quadratics'], 'Turning a second-order equation with constant coefficients into a quadratic (the auxiliary equation), and reading the solution from its roots'),
  t('second-order-particular', 'Particular integrals', 'diffeq', 2, ['second-order-homogeneous'], 'Finding one solution of the full equation (a particular integral) and adding it to the general solution of the equation with zero on the right (the complementary function)'),
  t('shm-damping', 'Simple harmonic motion and damping', 'diffeq', 2, ['second-order-particular'], 'Reading light, critical and heavy damping from the roots, and the motion from the equation'),
  t('coupled-systems', 'Coupled first-order systems', 'diffeq', 2, ['second-order-particular'], 'Solving two equations that depend on each other, by turning them into one second-order equation'),

  // Part 3
  t('determinant-factorisation', 'Factorising determinants', 'matrices', 3, ['determinants'], 'Using row and column operations to take factors out of a determinant', ['aqa']),
  t('eigenvalues-eigenvectors', 'Eigenvalues and eigenvectors', 'matrices', 3, ['matrix-inverses', 'invariant-points-lines', 'three-planes', 'al:polynomials'], 'Finding the directions a matrix keeps on the same line through the origin, and the factor it scales them by', ['aqa', 'edexcel-fp2', 'mei-extra']),
  t('diagonalisation', 'Diagonalisation', 'matrices', 3, ['eigenvalues-eigenvectors', 'induction'], 'Writing a matrix as U D U^-1, with its eigenvectors as the columns of U and its eigenvalues on the diagonal of D, and using that for high powers', ['aqa', 'edexcel-fp2', 'mei-extra']),
  t('rational-inequalities', 'Further inequalities', 'algebra', 3, ['al:inequalities', 'al:graphs-polynomials'], 'Solving cubic, quartic and rational inequalities, and reading the answer off a sketch', ['aqa', 'edexcel-fp1']),
  t('rational-graphs', 'Graphs of rational functions', 'algebra', 3, ['rational-inequalities', 'al:graph-transformations', 'al:algebraic-fractions'], 'Sketching a fraction of polynomials from its asymptotes and intercepts', ['aqa']),
  t('graphs-modulus-reciprocal', 'Graphs of modulus and reciprocal functions', 'algebra', 3, ['rational-graphs', 'al:modulus'], 'Sketching |f(x)| and 1/f(x) from the graph of f(x)', ['aqa']),
  t('conics', 'Conic sections', 'algebra', 3, ['al:circles', 'al:parametric', 'al:trig-reciprocal-inverse', 'matrix-transformations'], 'Sketching a parabola, ellipse or hyperbola, and moving it with a transformation', ['aqa', 'edexcel-fp1']),
  t('conics-focus-directrix', 'Focus, directrix and eccentricity', 'algebra', 3, ['conics', 'al:differentiation-implicit-param'], 'Describing a conic as the points whose distance from a focus is e times their distance from a directrix, and finding tangents and normals', ['edexcel-fp1']),
  t('arc-length-surface-area', 'Arc length and surface area of revolution', 'calculus', 3, ['volumes-of-revolution', 'hyperbolic-calculus', 'polar-area'], 'Adding up tiny pieces of curve, and of the surface they sweep out', ['aqa', 'edexcel-fp2', 'ocr-additional']),
  t('reduction-formulae', 'Reduction formulae', 'calculus', 3, ['al:integration-parts', 'al:integration-substitution', 'induction', 'induction-further'], 'Building a formula that reduces an integral to a simpler one, and using it again and again', ['aqa', 'edexcel-fp2', 'ocr-additional']),
  t('further-numerical-methods', 'Further numerical methods', 'calculus', 3, ['al:trapezium-rule', 'al:differential-equations'], 'Estimating integrals and solving differential equations step by step', ['aqa', 'edexcel-fp1']),
  t('taylor-series-limits', 'Taylor series and limits', 'calculus', 3, ['maclaurin'], 'Building a series about any point, and using series to find limits', ['aqa', 'edexcel-fp1']),
  t('t-formulae', 'The t-formulae', 'calculus', 3, ['al:trig-compound', 'al:integration-substitution', 'al:integration-fractions', 'inverse-trig-calculus'], 'Writing sin theta, cos theta and tan theta as fractions in t = tan(theta/2), and using them to solve equations and to integrate', ['edexcel-fp1']),
  t('series-solutions-de', 'Series solutions and substitutions', 'diffeq', 3, ['taylor-series-limits', 'second-order-particular'], 'Solving an equation as a power series, or by a substitution that turns it into a standard one', ['edexcel-fp1']),
  t('vector-product-applications', 'More vector products', 'vectors', 3, ['vector-product'], 'Finding the volume of a tetrahedron or parallelepiped with a triple product', ['edexcel-fp1', 'ocr-additional']),
  t('further-loci-transformations', 'Further complex loci and transformations', 'complex', 3, ['complex-loci', 'complex-exponential-form'], 'Mapping the z-plane into the w-plane, and finding what a locus turns into', ['edexcel-fp2']),
  t('groups', 'Groups', 'options', 3, ['matrices-arithmetic'], 'Checking the four group rules, and seeing the same structure in symmetries, matrices and clock arithmetic', ['aqa-discrete', 'edexcel-fp2', 'ocr-additional', 'mei-extra']),
  t('subgroups-isomorphism', 'Subgroups, Lagrange and isomorphism', 'options', 3, ['groups', 'al:exponentials-logs'], 'Finding groups inside groups, and deciding when two groups are really the same', ['aqa-discrete', 'edexcel-fp2', 'ocr-additional', 'mei-extra']),
  t('divisibility-euclid', 'Divisibility', 'options', 3, ['al:proof-methods'], 'Finding the highest common factor with Euclid\'s algorithm, and writing it as a combination of the two numbers', ['edexcel-fp2', 'ocr-additional']),
  t('modular-arithmetic', 'Congruences', 'options', 3, ['divisibility-euclid'], 'Doing arithmetic with remainders, and solving equations in it', ['edexcel-fp2', 'ocr-additional']),
  t('combinatorics', 'Counting', 'options', 3, ['al:binomial-positive'], 'Counting arrangements and selections without listing them', ['edexcel-fp2']),
  t('recurrence-relations', 'Recurrence relations', 'options', 3, ['induction', 'al:sequences'], 'Finding a formula for the nth term from the rule that builds it, and proving it', ['edexcel-fp2', 'ocr-additional', 'mei-extra']),
  t('partial-differentiation', 'Surfaces and partial differentiation', 'options', 3, ['al:differentiation-rules', 'al:integration-basics', 'vector-planes', 'determinants'], 'Differentiating a function of two variables one variable at a time, and finding its stationary points', ['ocr-additional', 'mei-extra']),
];
