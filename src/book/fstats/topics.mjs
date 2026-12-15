// Single source of truth for the Further Statistics course's topic graph (at /courses/further-statistics/).
// The content comes from docs/further-statistics-syllabus.md (section 4, verified at source at stage E0) and the plan
// from docs/further-statistics-plan.md.
//
// Each topic declares what it needs; "unlocks" and the layer are DERIVED by scripts/book-lib.mjs. A need written
// "st:<id>" is a prerequisite in the A-level Statistics course (src/book/stats/topics.mjs), "fp:<id>" one in the
// Further Pure course (src/book/further/topics.mjs) and "al:<id>" one in the A-level Pure course
// (src/book/alevel/topics.mjs): the build checks all three (src/book/fstats/external-books.mjs).
//
// There is NO status field. A topic is live when its page src/pages/courses/further-statistics/<id>.html exists
// (scripts/build-fstats.mjs works that out). Topic ids are permanent once released (they are in the URLs and the
// progress store), and carry no "fstats-" prefix. No local id may equal an id in a book this course needs.
//
// part:   1 = discrete variables, counts and correlation; 2 = continuous variables, estimation and tests on means;
//         3 = topics for one or two boards. A Part 1 topic never needs a Part 2 or Part 3 topic.
// strand: an id in STRANDS below
// flip:   the reverse side of the topic (plain text, shown on the page and the map)
// boards: every topic (there is no common core for the statistics options): ids in BOARDS, from syllabus section 4.
// A topic's own files (page, figures, search words, glossary entries, tests) are named after its id, so two topic
// branches never touch the same file (docs/further-statistics-plan.md, section 6).

export const STRANDS = {
  'fs-probability': { name: 'Counting and probability', short: 'Counting' },
  'fs-discrete': { name: 'Discrete random variables', short: 'Discrete' },
  'fs-continuous': { name: 'Continuous random variables', short: 'Continuous' },
  'fs-estimation': { name: 'Sampling and estimation', short: 'Estimation' },
  'fs-testing': { name: 'Hypothesis tests', short: 'Testing' },
  'fs-bivariate': { name: 'Correlation and regression', short: 'Correlation' },
};

export const PARTS = {
  1: { name: 'Part 1: discrete variables, counts and correlation' },
  2: { name: 'Part 2: continuous variables, estimation and tests on means' },
  3: { name: 'Part 3: topics for one or two boards' },
};

export const BOARDS = {
  aqa: { name: 'AQA (statistics option)' },
  'edexcel-fs1': { name: 'Edexcel Further Statistics 1' },
  'edexcel-fs2': { name: 'Edexcel Further Statistics 2' },
  ocr: { name: 'OCR A (Statistics)' },
  'mei-minor': { name: 'OCR MEI (Statistics minor and major)' },
  'mei-major': { name: 'OCR MEI (Statistics major only)' },
};

const t = (id, title, strand, part, needs, flip, boards) => ({ id, title, strand: `fs-${strand}`, part, needs, flip, boards });

export const TOPICS = [
  // Part 1: discrete variables, counts and correlation
  t('expectation-variance', 'Expectation and variance', 'discrete', 1, ['st:discrete-distributions', 'st:measures'], 'Finding a mean and variance from a distribution, and finding missing probabilities from a mean and variance', ['aqa', 'edexcel-fs1', 'ocr', 'mei-minor']),
  t('discrete-uniform-binomial', 'The uniform and binomial distributions: mean and variance', 'discrete', 1, ['expectation-variance', 'st:binomial', 'fp:sums-of-series'], 'Finding the mean and variance of a model, and finding the model from its mean and variance', ['aqa', 'edexcel-fs1', 'ocr', 'mei-minor']),
  t('poisson', 'The Poisson distribution', 'discrete', 1, ['expectation-variance', 'st:binomial', 'al:exponentials-logs'], 'Finding a probability from a rate, and a rate from a probability', ['aqa', 'edexcel-fs1', 'ocr', 'mei-minor']),
  t('geometric', 'The geometric distribution', 'discrete', 1, ['expectation-variance', 'st:binomial', 'st:hypothesis-binomial', 'al:series-geometric', 'al:exponentials-logs'], 'Finding the chance of waiting a given number of trials, and the number of trials for a given chance', ['edexcel-fs1', 'ocr', 'mei-minor']),
  t('hypothesis-poisson', 'Hypothesis tests with the Poisson distribution', 'testing', 1, ['poisson', 'st:hypothesis-binomial'], 'Testing a claim about a rate, and finding the counts that would reject it', ['aqa', 'edexcel-fs1']),
  t('chi-squared-contingency', 'Chi-squared tests for association', 'testing', 1, ['st:hypothesis-binomial', 'st:probability-laws'], 'Working out what no association predicts, and judging how far the data are from it', ['aqa', 'edexcel-fs1', 'ocr', 'mei-minor']),
  t('chi-squared-goodness-of-fit', 'Chi-squared goodness of fit tests', 'testing', 1, ['chi-squared-contingency', 'poisson', 'geometric', 'discrete-uniform-binomial'], 'Predicting frequencies from a model, and judging the model from the frequencies', ['edexcel-fs1', 'ocr', 'mei-minor']),
  t('product-moment-correlation', 'Calculating the product moment correlation coefficient', 'bivariate', 1, ['st:bivariate', 'st:measures', 'st:hypothesis-correlation'], 'Calculating a correlation from data, and saying what it does not show', ['edexcel-fs2', 'ocr', 'mei-minor']),
  t('spearman-rank', 'Spearman\u2019s rank correlation coefficient', 'bivariate', 1, ['product-moment-correlation'], 'Turning data into ranks, and reading agreement from the ranks', ['edexcel-fs2', 'ocr', 'mei-minor']),
  t('regression', 'Least squares regression lines', 'bivariate', 1, ['product-moment-correlation', 'st:bivariate'], 'Finding the line from the data, and reading the data\u2019s story from the line', ['edexcel-fs2', 'ocr', 'mei-minor']),
  // Part 2: continuous variables, estimation and tests on means
  t('continuous-random-variables', 'Continuous random variables and density functions', 'continuous', 2, ['expectation-variance', 'st:normal', 'al:definite-integrals'], 'Finding a probability from a density, and a density\u2019s constant from a probability', ['aqa', 'edexcel-fs2', 'ocr', 'mei-major']),
  t('cumulative-distribution-functions', 'Cumulative distribution functions, medians and quartiles', 'continuous', 2, ['continuous-random-variables'], 'Going from the density to the cumulative function, and back again', ['aqa', 'edexcel-fs2', 'ocr', 'mei-major']),
  t('continuous-mean-variance', 'Mean and variance of a continuous random variable', 'continuous', 2, ['continuous-random-variables', 'cumulative-distribution-functions', 'expectation-variance'], 'Finding a mean and variance by integrating, and a parameter from a given mean', ['aqa', 'edexcel-fs2', 'ocr', 'mei-major']),
  t('continuous-uniform', 'The continuous uniform (rectangular) distribution', 'continuous', 2, ['cumulative-distribution-functions', 'continuous-mean-variance'], 'Finding the mean and variance from the interval, and the interval from the mean and variance', ['aqa', 'edexcel-fs2', 'ocr', 'mei-major']),
  t('exponential-distribution', 'The exponential distribution', 'continuous', 2, ['cumulative-distribution-functions', 'continuous-mean-variance', 'poisson', 'al:integration-parts', 'fp:improper-integrals-mean-value'], 'Finding the chance of a wait from the rate, and the rate from a wait', ['aqa', 'ocr']),
  t('linear-combinations', 'Combining random variables', 'estimation', 2, ['expectation-variance', 'st:normal'], 'Combining variables into one, and splitting a total into its parts', ['aqa', 'edexcel-fs2', 'ocr', 'mei-minor']),
  t('central-limit-theorem', 'The sample mean and the central limit theorem', 'estimation', 2, ['linear-combinations', 'poisson', 'discrete-uniform-binomial', 'st:hypothesis-normal'], 'Finding how a sample mean behaves, and how large a sample must be', ['aqa', 'edexcel-fs1', 'ocr', 'mei-major']),
  t('estimators', 'Estimating a mean and a variance', 'estimation', 2, ['central-limit-theorem', 'st:measures'], 'Estimating a population from a sample, and asking how far off an estimate may be', ['aqa', 'edexcel-fs2', 'ocr', 'mei-major']),
  t('confidence-intervals', 'Confidence intervals for a mean', 'estimation', 2, ['estimators', 'st:normal'], 'Building an interval from a sample, and reading a sample back from an interval', ['aqa', 'edexcel-fs2', 'ocr', 'mei-major']),
  t('large-sample-tests', 'Testing a mean with a large sample', 'testing', 2, ['estimators', 'st:hypothesis-normal'], 'Testing a claim about a mean, and finding the sample means that would reject it', ['edexcel-fs2', 'ocr', 'mei-major']),
  t('t-tests', 'The t-distribution: small samples', 'testing', 2, ['confidence-intervals', 'st:hypothesis-normal'], 'Testing a mean from a small sample, and finding what the sample would need to show', ['aqa', 'edexcel-fs2', 'mei-major']),
  t('type-errors-power', 'Type I and Type II errors, and power', 'testing', 2, ['hypothesis-poisson', 'st:hypothesis-binomial', 'st:hypothesis-normal'], 'Finding the chance that a test is wrong, and designing a test to make that chance small', ['aqa', 'edexcel-fs1']),
  // Part 3: topics for one or two boards
  t('arrangements-selections', 'Arrangements, selections and probability', 'probability', 3, ['al:binomial-positive', 'st:probability-laws'], 'Counting the ways, and finding the size of a group from a count', ['ocr']),
  t('negative-binomial', 'The negative binomial distribution', 'discrete', 3, ['geometric', 'al:binomial-positive'], 'Finding the chance of a wait for several successes, and the model from its mean and variance', ['edexcel-fs1']),
  t('probability-generating-functions', 'Probability generating functions', 'discrete', 3, ['poisson', 'negative-binomial', 'discrete-uniform-binomial', 'linear-combinations', 'al:differentiation-rules', 'al:binomial-general'], 'Packing a distribution into a function, and unpacking the distribution again', ['edexcel-fs1']),
  t('power-functions', 'Size and power functions', 'testing', 3, ['type-errors-power'], 'Finding a test\u2019s power for each value of the parameter, and choosing between two tests', ['edexcel-fs1']),
  t('functions-of-random-variables', 'The distribution of a function of a random variable', 'continuous', 3, ['cumulative-distribution-functions', 'al:functions'], 'Finding the distribution of a new variable from an old one, and the old one from the new', ['ocr']),
  t('goodness-of-fit-continuous', 'Goodness of fit for continuous models', 'testing', 3, ['chi-squared-goodness-of-fit', 'continuous-random-variables', 'continuous-uniform', 'exponential-distribution', 'st:normal'], 'Predicting class frequencies from a continuous model, and judging the model from them', ['ocr']),
  t('difference-of-means', 'Comparing two means', 'testing', 3, ['large-sample-tests', 'linear-combinations', 'confidence-intervals'], 'Testing whether two means differ, and finding the difference that would count as evidence', ['edexcel-fs2']),
  t('paired-pooled-t', 'Paired and two-sample t-tests', 'testing', 3, ['t-tests', 'difference-of-means'], 'Choosing a test for two small samples, and saying what each test assumes', ['edexcel-fs2', 'mei-major']),
  t('variance-f-tests', 'Tests and intervals for variances', 'testing', 3, ['t-tests', 'chi-squared-contingency'], 'Estimating and testing a spread, and comparing two spreads', ['edexcel-fs2']),
  t('sign-wilcoxon', 'The sign test and the Wilcoxon signed-rank test', 'testing', 3, ['st:hypothesis-binomial', 'st:measures', 'st:normal'], 'Testing a median without assuming a normal population, and choosing when to do so', ['ocr', 'mei-major']),
  t('wilcoxon-rank-sum', 'The Wilcoxon rank-sum test', 'testing', 3, ['sign-wilcoxon'], 'Comparing two samples by their ranks, and finding the rank sums that would reject', ['ocr']),
];
