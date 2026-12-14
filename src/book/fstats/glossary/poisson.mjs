// Glossary entries owned by the poisson topic (src/pages/courses/further-statistics/poisson.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'poisson-distribution',
    term: 'Poisson distribution',
    strand: 'fs-discrete',
    def: 'The model for the number of events in a fixed interval of time or space, when the events happen singly, at random, independently of one another and at a constant average rate. It is written \u201cPo\u201d(\u03bb), where \u03bb is the mean number of events in the interval.',
    example: 'Calls reach a helpline at an average of 4 every 10 minutes. The number of calls in a 10-minute spell can be modelled by Po(4).',
    watch: 'The mean and the variance of a Poisson distribution are the same number, \u03bb. Data whose mean and variance are far apart do not fit the model well.',
  },
  {
    id: 'rate',
    term: 'Rate',
    strand: 'fs-discrete',
    def: 'The average number of events per unit of time or space, such as 0.6 flaws per metre of cloth. Multiplying the rate by the length of the interval gives the mean number of events in that interval.',
    example: 'A rate of 12 calls per hour gives a mean of 12 \u00d7 0.25 = 3 calls in a quarter of an hour.',
    watch: 'Match the interval before you use a rate: a rate per hour needs a length in hours.',
  },
  {
    id: 'additive-property',
    term: 'Additive property of the Poisson distribution',
    strand: 'fs-discrete',
    def: 'If X and Y are independent, X is Po(a) and Y is Po(b), then X + Y is Po(a + b). The total of independent Poisson counts is Poisson, and its mean is the sum of the means.',
    example: 'Machine A makes 2 faults an hour on average and machine B makes 3. The faults from both in an hour are modelled by Po(5).',
    watch: 'It needs independent variables. It does not work for 2X, which is not the same as X + Y.',
  },
];
