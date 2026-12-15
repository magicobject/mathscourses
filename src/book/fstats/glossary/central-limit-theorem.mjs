// Glossary entries owned by the sample mean and central limit theorem topic (src/pages/courses/further-statistics/central-limit-theorem.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. Independent random
// variables and linear combinations are defined on the combining random variables topic, and linked from here.
export const GLOSSARY_ENTRIES = [
  {
    id: 'sampling-distribution',
    term: 'Sampling distribution',
    strand: 'fs-estimation',
    def: 'The distribution of a quantity worked out from a sample, such as the sample mean, over all the samples of one size that could be taken from the population. It is not the distribution of the population, and it is not the data of one sample. The sampling distribution of the mean of n values has the same mean as the population, and a smaller spread.',
    example: 'Take every possible sample of 4 loaves from a bakery and find the mean weight of each. The collection of those sample means is the sampling distribution of the mean for samples of 4.',
    watch: 'Three different distributions are in play: the population, the values in one sample, and the sample means. Only the last one is narrowed by taking a bigger sample.',
    flip: 'Given the sampling distribution of the mean, you can find the chance that a sample mean falls in a range, and the sample size that makes that chance as large as you want.',
    see: ['central-limit-theorem', 'standard-error', 'independent-random-variables'],
  },
  {
    id: 'central-limit-theorem',
    term: 'Central limit theorem',
    strand: 'fs-estimation',
    def: 'For a large sample, the sample mean of independent values from any population with mean \u03bc and variance \u03c3\u00b2 has a distribution that is close to the normal distribution N(\u03bc, \u03c3\u00b2/n), where n is the sample size. The larger the sample, the closer the match. The sample total is close to N(n\u03bc, n\u03c3\u00b2) in the same way.',
    example: 'A single die has a flat distribution, but the mean of 30 dice has a distribution that is close to a bell shape, centred on 3.5.',
    watch: 'It is the sample mean that becomes normal, and the population keeps its own shape. It says nothing about a single value. A small sample from a very skewed population is not close enough to normal.',
    flip: 'Given a probability for the sample mean, the theorem lets you work back to the sample size needed, by solving for n in the standard error.',
    see: ['sampling-distribution', 'standard-error', 'poisson-distribution', 'linear-combination'],
  },
  {
    id: 'standard-error',
    term: 'Standard error',
    strand: 'fs-estimation',
    def: 'The standard deviation of a quantity worked out from a sample. For the sample mean of n independent values from a population with standard deviation \u03c3, the standard error is \u03c3/\u221an. It measures how far a sample mean is likely to be from the population mean.',
    example: 'Loaf weights have a standard deviation of 20 g. The mean of a sample of 25 loaves has a standard error of 20/5 = 4 g.',
    watch: 'Divide by the square root of n, never by n. To halve the standard error you need four times the sample size.',
    flip: 'Given the standard error you want and the population standard deviation, square the ratio \u03c3/(standard error) to find the sample size.',
    see: ['sampling-distribution', 'standard-deviation-of-a-random-variable', 'central-limit-theorem'],
  },
];
