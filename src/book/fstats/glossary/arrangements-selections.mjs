// Glossary entries owned by the arrangements and selections topic (src/pages/courses/further-statistics/arrangements-selections.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'arrangement',
    term: 'Arrangement',
    strand: 'fs-probability',
    def: 'A way of putting objects in a line, where the order matters. Three different objects can be arranged in a line in 3 \u00d7 2 \u00d7 1 = 6 ways, and swapping two objects gives a different arrangement.',
    example: 'The finishing orders of three runners in a race are the arrangements of the three runners.',
    watch: 'If objects look alike, swapping them changes nothing, so the number of different arrangements is smaller. Divide by a factorial for each group of alike objects.',
    see: ['factorial', 'selection'],
  },
  {
    id: 'selection',
    term: 'Selection',
    strand: 'fs-probability',
    def: 'A group chosen from a larger set when the order of choosing does not matter. The number of ways of choosing r objects from n is nCr(n, r) = n! / (r! (n \u2212 r)!).',
    example: 'A committee of 3 chosen from 10 people is a selection: the same 3 people in a different order are the same committee.',
    watch: 'Ask whether swapping two chosen objects gives a different result. If it does, you are counting arrangements, not selections.',
    see: ['arrangement', 'factorial'],
  },
  {
    id: 'factorial',
    term: 'Factorial',
    strand: 'fs-probability',
    def: 'The product of the whole numbers from n down to 1, written n!. For example 4! = 4 \u00d7 3 \u00d7 2 \u00d7 1 = 24. By agreement 0! = 1. It is the number of ways of arranging n different objects in a line.',
    example: '5! = 120, so five different plants can be put in a row in 120 orders.',
    watch: 'Factorials grow very quickly, so cancel them before you multiply out: 9! / 6! = 9 \u00d7 8 \u00d7 7, not a division of two enormous numbers.',
    see: ['arrangement'],
  },
];
