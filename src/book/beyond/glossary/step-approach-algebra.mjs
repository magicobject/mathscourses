// Glossary entries owned by the step-approach-algebra topic (src/pages/courses/beyond/step-approach-algebra.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'spot-check',
    term: 'spot check',
    strand: 'be-step',
    def: 'Putting one number into both sides of a claimed identity. If the two values differ, the claim is false. If they agree, the claim may still be false, so a second value helps.',
    example: 'The claim (x + 2) cubed minus x cubed = 6x squared + 12x + 6 gives 26 and 24 at x = 1, so it is false.',
    watch: 'x = 0 and x = 1 often hide a slip: choose 2 or 3 as well.',
    see: ['slip-hunt'],
  },
  {
    id: 'slip-hunt',
    term: 'slip hunt',
    strand: 'be-step',
    def: 'Finding where a long piece of working went wrong by putting the same number into every line. The first line whose value differs from the line before holds the slip.',
    example: 'With x = 2 the lines of some working have values 23, 23, 7, 7: the slip is in the third line.',
    see: ['spot-check'],
  },
];
