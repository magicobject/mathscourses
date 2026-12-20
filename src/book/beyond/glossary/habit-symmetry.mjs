// Glossary entries owned by the habit-symmetry topic (src/pages/courses/beyond/habit-symmetry.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'even-function',
    term: 'even function',
    strand: 'be-habits',
    def: 'A function whose value at minus x is the same as its value at x, for every x. Its graph is the same on the left of the y-axis as on the right: it is symmetrical about the y-axis.',
    example: 'f(x) = x squared is even, because (\u22123) squared and 3 squared are both 9.',
    watch: 'To show a function is not even, one value of x is enough: find an x where f(\u2212x) is different from f(x).',
  },
  {
    id: 'odd-function',
    term: 'odd function',
    strand: 'be-habits',
    def: 'A function whose value at minus x is the negative of its value at x, for every x. Its graph looks the same after a half turn about the origin.',
    example: 'f(x) = x cubed is odd, because (\u22122) cubed is \u22128, which is the negative of 2 cubed, 8.',
    watch: 'A function can be neither even nor odd. x squared plus x is neither: its value at 2 is 6 and at \u22122 is 2.',
  },
  {
    id: 'invariant',
    term: 'invariant',
    strand: 'be-habits',
    def: 'A quantity that does not change when a process is repeated. If you can find one, it limits what the process can reach.',
    example: 'If two numbers on a board are always replaced by their sum, the total of all the numbers on the board is invariant.',
    watch: 'An invariant can be a total, a count, or only the parity of a total (whether it is odd or even). Check that every allowed move leaves it unchanged.',
  },
];
