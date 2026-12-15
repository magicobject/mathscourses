// Glossary entries owned by the Size and power functions topic (src/pages/courses/further-statistics/power-functions.html).
// A term taught by two topics is defined once, in the earlier topic: the Type I error, the power of a test and the
// actual significance level are defined on earlier pages and linked, not defined again.
export const GLOSSARY_ENTRIES = [
  {
    id: 'size-of-a-test',
    term: 'Size of a test',
    strand: 'fs-testing',
    def: 'The probability of rejecting the null hypothesis when it is true: the probability that the test statistic falls in the critical region, worked out with the value in the null hypothesis. It is the probability of a Type I error. For a discrete test it is the actual significance level, usually a little below the level.',
    example: 'A test of a coin rejects the claim that it is fair if all 7 tosses land the same way. Its size is 2 times 0.5 to the power 7, which is 1/64.',
    watch: 'The size uses the value in the null hypothesis, never a true value that the alternative allows.',
    flip: 'Given the size wanted, choose the critical region whose probability is as large as possible without going over it.',
    see: ['power-function', 'type-i-error'],
  },
  {
    id: 'power-function',
    term: 'Power function',
    strand: 'fs-testing',
    def: 'The probability that a test rejects the null hypothesis, written as a function of the true value of the parameter. At each value the alternative allows it is the power of the test there; at the value in the null hypothesis it is the size.',
    example: 'A test that takes 3 trials and rejects the null hypothesis only if all 3 are successes has power function p cubed.',
    watch: 'Work it out from the critical region, with the parameter left as a letter. Check that a value at the edge of the region is counted on the right side.',
    flip: 'Given a power function, read off which values make up the critical region.',
    see: ['size-of-a-test', 'power-of-a-test'],
  },
];
