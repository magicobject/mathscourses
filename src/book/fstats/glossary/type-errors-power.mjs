// Glossary entries owned by the Type I and Type II errors, and power topic (src/pages/courses/further-statistics/type-errors-power.html).
// A term taught by two topics is defined once, in the earlier topic: the significance level, the critical region and the
// actual significance level are defined on the hypothesis-poisson topic and linked, not defined again.
export const GLOSSARY_ENTRIES = [
  {
    id: 'type-i-error',
    term: 'Type I error',
    strand: 'fs-testing',
    def: 'Rejecting the null hypothesis when it is true. Its probability, written \u03b1, is the probability that the test statistic falls in the critical region if the null hypothesis is true. For a test on a continuous variable it equals the significance level; for a discrete test it is the actual significance level.',
    example: 'A baggage scanner flags a bag that holds nothing prohibited. The null hypothesis, that the bag is safe, is true, and the test rejects it.',
    watch: 'It depends only on the null hypothesis and the critical region, never on the true value of the parameter.',
    flip: 'Given a critical region and the null hypothesis, work out the probability of a Type I error.',
    see: ['type-ii-error', 'power-of-a-test'],
  },
  {
    id: 'type-ii-error',
    term: 'Type II error',
    strand: 'fs-testing',
    def: 'Failing to reject the null hypothesis when it is false. Its probability, written \u03b2, is the probability that the test statistic falls outside the critical region, worked out for a stated true value of the parameter that the alternative hypothesis allows.',
    example: 'A baggage scanner lets a bag with a prohibited item go through. The null hypothesis, that the bag is safe, is false, and the test does not reject it.',
    watch: 'It needs a stated true value: without one there is no single probability. Work it out under that value, not under the null hypothesis, and with the critical region found under the null hypothesis.',
    flip: 'Given the probability of a Type II error for a stated value, say how well the test finds a change of that size.',
    see: ['type-i-error', 'power-of-a-test'],
  },
  {
    id: 'power-of-a-test',
    term: 'Power of a test',
    strand: 'fs-testing',
    def: 'The probability that the test rejects the null hypothesis when it is false, for a stated true value of the parameter. It equals 1 \u2212 \u03b2, where \u03b2 is the probability of a Type II error for the same value.',
    example: 'If the probability of a Type II error is 0.3 at a stated rate, the power at that rate is 0.7.',
    watch: 'Power is not the probability of a Type I error. A larger sample, or a larger level, raises the power.',
    flip: 'Given the power wanted, work back to the sample size that gives it.',
    see: ['type-ii-error', 'type-i-error'],
  },
];
