// Glossary entries owned by the tmua-multiple-choice topic (src/pages/courses/beyond/tmua-multiple-choice.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'trial-value',
    term: 'trial value',
    strand: 'be-logic',
    def: 'A particular number put in for the letters in a multiple-choice question, to see which options give the right result. An option that fails for a trial value cannot be correct.',
    example: 'To find which option equals (x + 1) squared minus (x - 1) squared, put x = 1: the expression gives 4, so any option that gives something else at x = 1 is out.',
    watch: 'A trial value can only rule options out. An option that passes one trial value may still fail another.',
  },
  {
    id: 'rule-out',
    term: 'rule out',
    strand: 'be-logic',
    def: 'To show that an option cannot be correct, usually by one value or one bound that it fails.',
    example: 'The least value of x squared plus 4 is at least 4, so an option of 3 is ruled out.',
    watch: 'Say why each option is out. An option you cannot rule out is not yet correct.',
  },
  {
    id: 'distractor',
    term: 'distractor',
    strand: 'be-logic',
    def: 'A wrong option in a multiple-choice question, often chosen because it is the result of a common slip.',
    example: 'For (a + b) squared, the option a squared plus b squared is a distractor: it comes from forgetting the middle term.',
    watch: 'Name the slip behind a distractor and you are less likely to fall for it.',
  },
];
