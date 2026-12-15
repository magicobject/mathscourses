// Glossary entries owned by the exponential distribution topic (src/pages/courses/further-statistics/exponential-distribution.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The Poisson
// distribution and the rate, the cumulative distribution function, the median, a percentile and the mean of a continuous
// variable are defined in the topics before this one, and linked from here.
export const GLOSSARY_ENTRIES = [
  {
    id: 'exponential-distribution',
    term: 'Exponential distribution',
    strand: 'fs-continuous',
    def: 'The distribution of the wait for the next event, when events happen singly, at random and at a constant rate \u03bb per unit of time. It is written Exp(\u03bb). Its density is \u03bbe^(\u2212\u03bbx) for x \u2265 0, so the chance of waiting more than x is e^(\u2212\u03bbx). Its mean is 1/\u03bb and its variance is 1/\u03bb\u00b2.',
    example: 'Customers reach a till at random, at 0.5 a minute. The wait for the next one has X ~ Exp(0.5), with a mean wait of 2 minutes.',
    watch: 'The mean is one over the rate, not the rate. The rate and the wait must use the same unit of time.',
    flip: 'Given the median m, or a probability such as the chance of waiting longer than t, the rate comes from solving the equation for \u03bb with a natural logarithm.',
    see: ['poisson-distribution', 'rate', 'cumulative-distribution-function'],
  },
  {
    id: 'rate-parameter',
    term: 'Rate parameter',
    strand: 'fs-continuous',
    def: 'The number \u03bb in Exp(\u03bb): the mean number of events per unit of time. It is the same rate as in a Poisson model for the count of events. A larger rate means shorter waits, and the mean wait is 1/\u03bb.',
    example: 'A rate of 3 events an hour is a rate of 0.05 events a minute. The mean wait is 20 minutes.',
    watch: 'Change the rate to the unit of the wait before you use it: divide by 60 to turn a rate per hour into a rate per minute.',
    flip: 'Given the mean wait, the rate is one over it.',
    see: ['exponential-distribution', 'rate'],
  },
  {
    id: 'lack-of-memory',
    term: 'Lack of memory',
    strand: 'fs-continuous',
    def: 'The property of the exponential distribution that, having already waited a time s, the chance of waiting longer than a further time t is the same as it was at the start. In symbols, P(X greater than s + t, given X greater than s) equals P(X greater than t). The time already waited does not change what is still to come. It is also called the memoryless property.',
    example: 'If the wait for a bus is exponential, a passenger who has already waited ten minutes has the same chance of waiting another five as a passenger who has newly arrived.',
    watch: 'It holds only for an exponential wait. A part that wears out does not forget its age.',
    flip: 'Given the conditional probability, the time already waited drops out, and the rate comes from the remaining time.',
    see: ['exponential-distribution'],
  },
];
