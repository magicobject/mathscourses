// Glossary entries owned by the logic-judging-proofs topic (src/pages/courses/beyond/logic-judging-proofs.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'valid-step',
    term: 'valid step',
    strand: 'be-logic',
    def: 'A line in a proof that must be true whenever the line before it (and anything already proved) is true. A step that fails for even one value is not valid.',
    example: 'From x squared = 9 the step "x = 3" is not valid, because x = -3 makes the first line true and the second false.',
    watch: 'A valid step is judged against the line before it, not against whether the final answer happens to be right.',
  },
  {
    id: 'circular-argument',
    term: 'circular argument',
    strand: 'be-logic',
    def: 'A "proof" that uses the statement it is meant to prove, or something that is equivalent to it, as one of its own steps.',
    example: '"Suppose root 2 is irrational. Then it cannot be written as a fraction. So it is irrational" assumes the conclusion in its first line.',
    watch: 'A proof by contradiction assumes the opposite of the conclusion, not the conclusion itself.',
  },
  {
    id: 'gap-in-proof',
    term: 'gap in a proof',
    strand: 'be-logic',
    def: 'A missing step, a missing case, or a conclusion that is larger than what the lines prove. The lines written may all be correct and the proof still incomplete.',
    example: 'Showing that n squared is even for n = 2 and n = 4 and then claiming it for every even n leaves a gap: every other even n was not covered.',
    watch: 'Check that the cases together cover every possibility, and that the last line says only what the lines before it prove.',
  },
];
