// Single source of truth for the A-level Statistics course's topic graph (at /courses/a-level-statistics/).
// The content comes from docs/alevel-statistics-syllabus.md (sections 4 and 11) and the design from
// docs/alevel-statistics-engine-design.md.
//
// Each topic declares what it needs; "unlocks" and the layer are DERIVED by scripts/book-lib.mjs. A need written
// "al:<id>" is a prerequisite in the A-level Pure course (src/book/alevel/topics.mjs), and "gcse:<id>" one in the
// GCSE course (src/book/topics.mjs): the build checks both.
//
// There is NO status field. A topic is live when its page src/pages/courses/a-level-statistics/<id>.html exists
// (scripts/build-stats.mjs works that out), and test lists are derived the same way, so a topic's PR never edits a
// shared row. Topic ids are permanent once released (they are in the URLs and the progress store), and carry no
// "stats-" prefix. No local id may equal a "gcse:" id that a topic here needs.
//
// part:   1 = Year 1 (AS), 2 = Year 2 (A-level only), from the syllabus's Y tags
// strand: an id in STRANDS below
// flip:   the reverse side of the topic (plain text, shown on the page and the map)
// Per-topic glossary words and search words go in src/book/stats/topics/<id>.mjs (not here), so two topic PRs never
// touch the same lines.

export const STRANDS = {
  'st-data': { name: 'Sampling and data', short: 'Data' },
  'st-probability': { name: 'Probability', short: 'Probability' },
  'st-distributions': { name: 'Distributions', short: 'Distributions' },
  'st-testing': { name: 'Hypothesis testing', short: 'Hypothesis tests' },
};

export const PARTS = {
  1: { name: 'Part 1: Year 1 (AS)' },
  2: { name: 'Part 2: Year 2 (A-level only)' },
};

const t = (id, title, strand, part, needs, flip) => ({ id, title, strand, part, needs, flip });

export const TOPICS = [
  // K. Statistical sampling
  t('sampling', 'Populations and samples', 'st-data', 1, ['gcse:averages'], 'Choosing a sample from a population, and judging what a sample can tell you about it'),
  // L. Data presentation and interpretation
  t('single-variable', 'Diagrams for one variable', 'st-data', 1, ['sampling', 'gcse:histograms-cumulative-frequency'], 'Drawing a diagram from data, and reading the data back from a diagram'),
  t('measures', 'Location and spread', 'st-data', 1, ['single-variable', 'gcse:quadratic-equations'], 'Working out an average and a spread from data, and finding missing data from them'),
  t('outliers-cleaning', 'Outliers and cleaning data', 'st-data', 1, ['measures'], 'Spotting values that do not fit, and deciding what to do with them'),
  t('bivariate', 'Scatter diagrams and correlation', 'st-data', 1, ['single-variable', 'al:straight-lines'], 'Reading a pattern from a scatter diagram, and saying what the pattern does not show'),
  // M. Probability
  t('probability-laws', 'Exclusive and independent events', 'st-probability', 1, ['gcse:probability-basics', 'gcse:solving-equations'], 'Combining the probabilities of two events, and testing whether one affects the other'),
  t('conditional', 'Conditional probability', 'st-probability', 2, ['probability-laws', 'gcse:conditional-probability'], 'The probability of A given B, and the probability of B given A'),
  t('probability-modelling', 'Modelling with probability', 'st-probability', 2, ['conditional'], 'Building a probability model, and asking where its assumptions break down'),
  // N. Statistical distributions
  t('discrete-distributions', 'Discrete probability distributions', 'st-distributions', 1, ['probability-laws', 'gcse:solving-equations'], 'Writing a distribution as a table, and finding a missing probability from the table'),
  t('binomial', 'The binomial distribution', 'st-distributions', 1, ['discrete-distributions', 'al:binomial-positive'], 'Finding binomial probabilities, and finding the number of trials from a probability'),
  t('normal', 'The normal distribution', 'st-distributions', 2, ['binomial', 'single-variable', 'measures', 'al:curve-sketching'], 'Finding a probability from a value, and a value from a probability'),
  t('normal-binomial', 'The normal approximation to the binomial', 'st-distributions', 2, ['normal'], 'Replacing a binomial model with a normal one, and checking when that is fair'),
  t('choosing-model', 'Choosing a distribution', 'st-distributions', 2, ['normal-binomial'], 'Choosing a model for a situation, and saying why another model fails'),
  // O. Statistical hypothesis testing
  t('hypothesis-binomial', 'Hypothesis tests with the binomial', 'st-testing', 1, ['binomial', 'sampling'], 'Testing a claim about a proportion, and finding where the evidence against it starts'),
  t('hypothesis-correlation', 'Testing correlation', 'st-testing', 2, ['hypothesis-binomial', 'bivariate', 'al:exponentials-logs'], 'Testing whether a correlation is real, and reading a test someone else has done'),
  t('hypothesis-normal', 'Testing a normal mean', 'st-testing', 2, ['hypothesis-binomial', 'normal'], 'Testing a claim about a mean, and finding the sample means that would reject it'),
];
