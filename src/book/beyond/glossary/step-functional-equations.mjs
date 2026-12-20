// Glossary entries owned by the step-functional-equations topic (src/pages/courses/beyond/step-functional-equations.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'functional-equation',
    term: 'functional equation',
    strand: 'be-step',
    def: 'An equation whose unknown is a function. It is a rule that f must obey for every x (and y), such as f(x + y) = f(x) + f(y), and the task is to find f or some of its values.',
    example: 'If f(x + y) = f(x) + f(y) and f(1) = 4, then f(2) = f(1) + f(1) = 8.',
    watch: 'The rule must hold for every allowed x and y, not just the ones you try.',
  },
  {
    id: 'special-value',
    term: 'special value',
    strand: 'be-step',
    def: 'A well-chosen input to put in for x or y, such as 0, 1 or -x, that makes the equation simple enough to read off a fact about f.',
    example: 'Putting x = 0 and y = 0 into f(x + y) = f(x) + f(y) gives f(0) = 2f(0), so f(0) = 0.',
    watch: 'Try 0, 1, -1 and swaps such as x to -x first.',
  },
  {
    id: 'candidate-function',
    term: 'candidate function',
    strand: 'be-step',
    def: 'A function that the working suggests might be the answer. It is only a solution once you substitute it into the original equation and show that both sides agree for every x and y.',
    example: 'f(x) = x squared is a candidate for f(x + y) = f(x) + f(y) + 2xy, and it works because (x + y) squared expands to x squared + y squared + 2xy.',
    watch: 'A candidate that fits one or two values is not yet a solution.',
  },
];
