// The route through the A-level Statistics course: six stages (three in Year 1, three in Year 2), for the "The route" section
// of the course home page (scripts/build-stats.mjs, {route}). Pinned by test-unit/stats-stages.test.mjs.
//
// The checks (scripts/book-route.mjs, checkStages) run in the build and in the unit test: every topic is in exactly one stage of
// its own part, prerequisites are never in a later stage. This file holds only what the topic graph cannot say: which stage a
// topic belongs to and what the student can do by the end of it. Titles, parts and live/planned status come from topics.mjs.
// `terms` are glossary ids (src/book/stats/glossary/), shown as the "Words you will meet" line.
// An outcome says only what the stage's topics teach (checked against docs/alevel-statistics-syllabus.md): no exam-board or
// grade claims.

/** @typedef {{ id: string, group: 1 | 2, title: string, outcome: string, topics: readonly string[], terms: readonly string[] }} Stage */

/** @type {readonly Stage[]} */
export const STAGES = [
  {
    id: 'data', group: 1, title: 'Samples and data',
    outcome: 'Choose and judge a sample, read and draw diagrams for one variable, work out averages and spreads, spot outliers and decide what to do with them, and read a scatter diagram.',
    topics: ['sampling', 'single-variable', 'measures', 'outliers-cleaning', 'bivariate'],
    terms: ['population', 'sample', 'histogram', 'frequency-density', 'standard-deviation', 'outlier', 'correlation'],
  },
  {
    id: 'probability-binomial', group: 1, title: 'Probability and the binomial',
    outcome: 'Combine the probabilities of exclusive and independent events (ones that cannot both happen, or that do not affect each other), write a discrete distribution as a table, and find binomial probabilities.',
    topics: ['probability-laws', 'discrete-distributions', 'binomial'],
    terms: ['mutually-exclusive-events', 'independent-events', 'random-variable', 'probability-distribution', 'binomial-distribution'],
  },
  {
    id: 'testing-claim', group: 1, title: 'Testing a claim',
    outcome: 'Test a claim about a proportion using the binomial distribution, and write a conclusion in the context of the question.',
    topics: ['hypothesis-binomial'],
    terms: ['hypothesis-test', 'null-hypothesis', 'significance-level', 'p-value', 'critical-region'],
  },
  {
    id: 'conditional-models', group: 2, title: 'Conditional probability and models',
    outcome: 'Find the probability of one event given another, and say where the assumptions of a probability model break down.',
    topics: ['conditional', 'probability-modelling'],
    terms: ['conditional-probability', 'general-multiplication-rule', 'probability-model', 'modelling-assumption'],
  },
  {
    id: 'normal', group: 2, title: 'The normal distribution',
    outcome: 'Find probabilities and values with the normal distribution, replace a binomial model with a normal one when that is fair, and choose between a binomial and a normal model for a situation, saying why.',
    topics: ['normal', 'normal-binomial', 'choosing-model'],
    terms: ['normal-distribution', 'z-value', 'standardising', 'continuity-correction'],
  },
  {
    id: 'more-tests', group: 2, title: 'More hypothesis tests',
    outcome: 'Use a correlation coefficient and its critical value to test whether a correlation is likely to be real, read a test someone else has done, test a claim about a mean, and write the conclusion in context.',
    topics: ['hypothesis-correlation', 'hypothesis-normal'],
    terms: ['population-correlation-coefficient', 'critical-value', 'distribution-of-the-sample-mean', 'standard-error'],
  },
];

/** @type {readonly { value: 1 | 2, id: string, title: string, lead: string }[]} */
export const ROUTE_GROUPS = [
  { value: 1, id: 'route-year-1', title: 'Year 1: the AS content', lead: 'The first half of the course, the AS content. By the end of Year 1 you can work with data and samples, use the binomial distribution, and test a claim about a proportion.' },
  { value: 2, id: 'route-year-2', title: 'Year 2: the rest of the A-level', lead: 'The topics that are A-level only. They carry on from Year 1, adding conditional probability, the normal distribution and tests on correlation and on a mean.' },
];
