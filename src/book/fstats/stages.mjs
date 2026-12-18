// The route through the Further Statistics course: nine stages (three in Part 1, three in Part 2, three in Part 3), for the
// "The route" section of the course home page (scripts/build-fstats.mjs, {route}). Pinned by test-unit/fstats-stages.test.mjs.
//
// The checks (scripts/book-route.mjs, checkStages) run in the build and in the unit test: every topic is in exactly one
// stage of its own part, prerequisites are never later, every word is a glossary term. Topic titles, parts and live or
// planned status come from topics.mjs and the words from the glossary, so nothing here repeats them. Topics within a
// stage are in teaching order. An outcome says only what the stage's topics teach (docs/further-statistics-syllabus.md):
// no exam-board or grade claims, and no "any".

/** @typedef {{ id: string, group: 1 | 2 | 3, title: string, outcome: string, topics: readonly string[], terms: readonly string[] }} Stage */

/** @type {readonly Stage[]} */
export const STAGES = [
  {
    id: 'discrete-models', group: 1, title: 'Discrete random variables',
    outcome: 'Find the mean and variance of a discrete random variable, and of the uniform and binomial distributions, and find probabilities with the Poisson and geometric distributions.',
    topics: ['expectation-variance', 'discrete-uniform-binomial', 'poisson', 'geometric'],
    terms: ['expectation', 'variance-of-a-random-variable', 'discrete-uniform-distribution', 'poisson-distribution', 'geometric-distribution'],
  },
  {
    id: 'testing-counts', group: 1, title: 'Testing counts',
    outcome: 'Test a claim about a rate with a Poisson model, then use chi-squared tests to check whether two features are associated and whether a model fits the data.',
    topics: ['hypothesis-poisson', 'chi-squared-contingency', 'chi-squared-goodness-of-fit'],
    terms: ['critical-region', 'p-value', 'contingency-table', 'association', 'expected-frequency', 'chi-squared-statistic', 'degrees-of-freedom', 'goodness-of-fit'],
  },
  {
    id: 'correlation-regression', group: 1, title: 'Correlation and regression',
    outcome: 'Calculate a correlation coefficient from raw data or from ranks, find a least squares regression line, and say what each one does and does not show.',
    topics: ['product-moment-correlation', 'spearman-rank', 'regression'],
    terms: ['product-moment-correlation-coefficient', 'rank', 'spearmans-rank-correlation-coefficient', 'least-squares-regression-line', 'residual', 'extrapolation'],
  },
  {
    id: 'continuous-models', group: 2, title: 'Continuous random variables',
    outcome: 'Work with a density function and its cumulative function, find medians, quartiles, means and variances by integrating, and use the continuous uniform and exponential distributions.',
    topics: ['continuous-random-variables', 'cumulative-distribution-functions', 'continuous-mean-variance', 'continuous-uniform', 'exponential-distribution'],
    terms: ['continuous-random-variable', 'probability-density-function', 'cumulative-distribution-function', 'quartile', 'continuous-uniform-distribution', 'exponential-distribution', 'lack-of-memory'],
  },
  {
    id: 'samples-estimates', group: 2, title: 'Samples and estimates',
    outcome: 'Combine random variables, say how a sample mean behaves, estimate a mean and a variance from a sample, and build a confidence interval for a mean.',
    topics: ['linear-combinations', 'central-limit-theorem', 'estimators', 'confidence-intervals'],
    terms: ['linear-combination', 'sampling-distribution', 'central-limit-theorem', 'standard-error', 'estimator', 'unbiased', 'confidence-interval'],
  },
  {
    id: 'tests-on-means', group: 2, title: 'Tests on a mean',
    outcome: 'Test a claim about a mean with a large sample or a small one, and find the chance that a test of a count or a mean reaches the wrong conclusion.',
    topics: ['large-sample-tests', 't-tests', 'type-errors-power'],
    terms: ['large-sample-test', 't-distribution', 'one-sample-t-test', 'type-i-error', 'type-ii-error', 'power-of-a-test'],
  },
  {
    id: 'counting-and-new-models', group: 3, title: 'Counting, and more models',
    outcome: 'Count arrangements and selections, use the negative binomial distribution and probability generating functions, and find the distribution of a function of a random variable.',
    topics: ['arrangements-selections', 'negative-binomial', 'probability-generating-functions', 'functions-of-random-variables'],
    terms: ['arrangement', 'selection', 'factorial', 'negative-binomial-distribution', 'probability-generating-function', 'transformation-of-a-random-variable'],
  },
  {
    id: 'comparing-samples', group: 3, title: 'Comparing two samples',
    outcome: 'Compare two means, test paired samples, compare two variances, and test a median or compare two samples by their ranks without assuming a normal population.',
    topics: ['difference-of-means', 'paired-pooled-t', 'variance-f-tests', 'sign-wilcoxon', 'wilcoxon-rank-sum'],
    terms: ['two-sample-test', 'paired-sample', 'pooled-estimate-of-variance', 'f-distribution', 'sign-test', 'wilcoxon-signed-rank-test', 'wilcoxon-rank-sum-test'],
  },
  {
    id: 'size-power-fit', group: 3, title: 'Size, power and fit for continuous models',
    outcome: 'Find the size and power function of a test, and test whether a continuous model fits the data using classes.',
    topics: ['power-functions', 'goodness-of-fit-continuous'],
    terms: ['size-of-a-test', 'power-function', 'observed-frequency', 'class-boundary', 'open-class'],
  },
];

/** @type {readonly { value: 1 | 2 | 3, id: string, title: string, lead: string }[]} */
export const ROUTE_GROUPS = [
  { value: 1, id: 'route-part-1', title: 'Part 1: discrete variables, counts and correlation', lead: 'Three stages that start from a distribution and end with data.' },
  { value: 2, id: 'route-part-2', title: 'Part 2: continuous variables, estimation and tests on means', lead: 'Three stages that move from densities to what a sample can tell you.' },
  { value: 3, id: 'route-part-3', title: 'Part 3: topics for one or two boards', lead: 'Three stages of extra topics. Each topic page says which boards need it, so take only the ones you need.' },
];
