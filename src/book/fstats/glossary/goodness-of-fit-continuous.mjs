// Glossary entries owned by the goodness-of-fit-continuous topic (src/pages/courses/further-statistics/goodness-of-fit-continuous.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'class-boundary',
    term: 'Class boundary (continuous)',
    strand: 'fs-testing',
    def: 'The value where one class of a continuous variable ends and the next begins. Each boundary belongs to both neighbouring classes, which is harmless because a continuous variable lands exactly on it with probability 0. For data rounded to a unit, the boundary lies half a unit beyond the last value written in the class.',
    example: 'Lengths recorded to the nearest millimetre and grouped as 40 to 44 and 45 to 49 are cut at 44.5 millimetres.',
    watch: 'Use the boundaries of the model, not the rounded numbers printed in the table of data.',
    see: ['expected-frequency'],
  },
  {
    id: 'open-class',
    term: 'Open class',
    strand: 'fs-testing',
    def: 'A class with no limit at one end, such as "below 20" or "more than 6". A model that allows every value on a line needs an open class at each end, or at the open end of its range, so that the probabilities of all the classes add up to 1.',
    example: 'For an exponential model, the last class "more than 6" has probability e to the power of minus 6 times the rate.',
    watch: 'A closed last class leaves out some of the probability, so the expected frequencies add up to less than the total.',
    see: ['goodness-of-fit', 'estimated-parameter'],
  },
];
