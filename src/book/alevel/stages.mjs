// The route through the A-level Pure course: ten stages (four in Year 1, six in Year 2), for the "The route" section of the course home
// page (scripts/build-alevel.mjs, {route}). Pinned by test-unit/alevel-stages.test.mjs.
//
// This file holds only what the topic graph cannot say: which stage a topic belongs to, what the student can do at the
// end of the stage, and a few glossary words to show. Topic titles, years and live/planned status come from topics.mjs
// and the words from glossary.mjs, so nothing here repeats them. The test checks that:
//   - every topic is in exactly one stage, and the stage's year matches the topic's year;
//   - a topic's prerequisites are in the same stage or an earlier one (so the route never sends a student forwards
//     to something they have not yet met);
//   - every glossary id exists.
// Topics within a stage are in teaching order. An outcome says only what the stage's topics teach: no exam-board or
// grade claims, and no "any function" (decision: check each line against docs/alevel-pure-syllabus.md before release).

/** @typedef {{ id: string, year: 1 | 2, title: string, outcome: string, topics: readonly string[], terms: readonly string[] }} Stage */

/** @type {readonly Stage[]} */
export const STAGES = [
  {
    id: 'foundations', year: 1, title: 'Foundations',
    outcome: 'Work fluently with powers, roots and quadratics, write the equation of a straight line, add vectors, and prove a statement is true or false.',
    topics: ['indices-surds', 'quadratics', 'straight-lines', 'vectors-2d', 'proof-methods'],
    terms: ['index', 'surd', 'quadratic', 'gradient', 'vector', 'counterexample'],
  },
  {
    id: 'solving-sketching', year: 1, title: 'Solving and sketching',
    outcome: 'Solve equations and inequalities together, factorise polynomials, sketch their graphs, and work with circles.',
    topics: ['simultaneous', 'inequalities', 'polynomials', 'graphs-polynomials', 'circles'],
    terms: ['simultaneous-equations', 'inequality', 'polynomial', 'factor-theorem', 'circle', 'tangent'],
  },
  {
    id: 'growth-angles', year: 1, title: 'Growth and angles',
    outcome: 'Model growth and decay with exponentials and logarithms, use trigonometry in any triangle, solve trigonometric equations, expand brackets with the binomial theorem, and transform graphs.',
    topics: ['exponentials-logs', 'exp-modelling', 'trig-triangles', 'trig-graphs', 'trig-identities', 'binomial-positive', 'graph-transformations'],
    terms: ['exponential-function', 'logarithm', 'sine-rule', 'cosine-rule', 'trigonometric-identity', 'binomial-expansion', 'asymptote'],
  },
  {
    id: 'calculus-begins', year: 1, title: 'Calculus begins',
    outcome: 'Find the gradient of a curve, locate and classify stationary points, and use integration to find areas.',
    topics: ['differentiation-basics', 'differentiation-applications', 'integration-basics', 'definite-integrals'],
    terms: ['first-principles', 'derivative', 'stationary-point', 'antiderivative', 'definite-integral'],
  },
  {
    id: 'sharper-functions', year: 2, title: 'Sharper functions',
    outcome: 'Describe functions precisely (domain, range, inverse, composite), use the modulus, split algebraic fractions into partial fractions, and describe a curve with a parameter.',
    topics: ['functions', 'modulus', 'algebraic-fractions', 'parametric'],
    terms: ['function', 'domain', 'inverse-function', 'composite-function', 'modulus', 'partial-fractions', 'parametric-equations'],
  },
  {
    id: 'sequences-series', year: 2, title: 'Sequences and series',
    outcome: 'Describe a sequence by a rule, sum arithmetic and geometric series, and expand with fractional and negative powers.',
    topics: ['sequences', 'series-arithmetic', 'series-geometric', 'binomial-general'],
    terms: ['sequence', 'recurrence-relation', 'arithmetic-series', 'geometric-series', 'sum-to-infinity', 'binomial-validity'],
  },
  {
    id: 'advanced-trigonometry', year: 2, title: 'Advanced trigonometry',
    outcome: 'Measure angles in radians, use secant, cosecant, cotangent and the inverse trigonometric functions, and combine angles with the addition and double-angle formulae.',
    topics: ['radians', 'trig-reciprocal-inverse', 'trig-compound'],
    terms: ['radian', 'arc-length', 'secant-function', 'arcsin', 'addition-formulae', 'double-angle-formulae', 'r-form'],
  },
  {
    id: 'full-differentiation', year: 2, title: 'Differentiation in full',
    outcome: 'Differentiate exponentials, logarithms and trigonometric functions, and combinations of them with the chain, product and quotient rules; differentiate implicit and parametric curves and read their shape.',
    topics: ['differentiation-standard', 'differentiation-rules', 'differentiation-implicit-param', 'curve-sketching'],
    terms: ['chain-rule', 'product-rule', 'quotient-rule', 'implicit-differentiation', 'point-of-inflection', 'convex'],
  },
  {
    id: 'full-integration', year: 2, title: 'Integration in full',
    outcome: 'Integrate standard functions, use substitution, parts and partial fractions, find the area between curves, and solve first-order differential equations.',
    topics: ['integration-standard', 'area-between-curves', 'integration-substitution', 'integration-parts', 'integration-fractions', 'differential-equations'],
    terms: ['integration-by-substitution', 'integration-by-parts', 'integrating-partial-fractions', 'area-between-curves', 'differential-equation', 'separable-variables'],
  },
  {
    id: 'numerical-space-proof', year: 2, title: 'Numerical methods, space and proof',
    outcome: 'Find roots and areas numerically when no exact answer is available, work with vectors in three dimensions, and prove a statement by contradiction.',
    topics: ['roots-change-of-sign', 'iteration', 'trapezium-rule', 'vectors-3d', 'proof-contradiction'],
    terms: ['change-of-sign', 'iteration', 'newton-raphson', 'trapezium-rule', 'ijk-notation', 'proof-by-contradiction'],
  },
];
