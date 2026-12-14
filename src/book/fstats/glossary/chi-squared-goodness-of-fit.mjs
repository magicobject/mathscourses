// Glossary entries owned by the chi-squared-goodness-of-fit topic (src/pages/courses/further-statistics/chi-squared-goodness-of-fit.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'goodness-of-fit',
    term: 'Goodness of fit test',
    strand: 'fs-testing',
    def: 'A chi-squared test of whether data could have come from a model. The model gives a probability for each class, the expected frequencies are the total times those probabilities, and the chi-squared statistic measures how far the observed frequencies are from them.',
    example: 'Testing whether a die is fair: each of 6 faces expects one sixth of the rolls.',
    see: ['expected-frequency', 'estimated-parameter'],
  },
  {
    id: 'estimated-parameter',
    term: 'Estimated parameter',
    strand: 'fs-testing',
    def: 'A number in a model, such as the rate of a Poisson distribution, that is worked out from the data being tested instead of being given. Each one costs a degree of freedom.',
    example: 'Fitting a Poisson model with the rate set to the mean of the data uses one estimated parameter.',
    watch: 'A parameter given in the question, or by a theory, is not estimated and costs nothing.',
  },
  {
    id: 'constraint',
    term: 'Constraint',
    strand: 'fs-testing',
    def: 'Something the expected frequencies are made to share with the data, such as the total or the mean. Each constraint fixes one more class once the others are known, so the degrees of freedom are the number of classes minus the number of constraints.',
    example: 'A model given in full has one constraint, the total; estimating a parameter adds a second.',
    see: ['degrees-of-freedom', 'estimated-parameter'],
  },
];
