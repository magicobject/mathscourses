// Glossary entries owned by the logic-language topic (src/pages/courses/beyond/logic-language.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'statement',
    term: 'statement',
    strand: 'be-logic',
    def: 'A sentence that is either true or false, though you may not know which. A question, an instruction or an expression with an unknown in it, such as x plus 2, is not a statement.',
    example: '"7 is prime" is a true statement and "9 is prime" is a false one. "n is even" becomes a statement once n is given a value.',
    watch: 'A sentence with an unknown in it is true for some values and false for others, so check it value by value.',
  },
  {
    id: 'inclusive-or',
    term: 'inclusive or',
    strand: 'be-logic',
    def: 'The meaning of "or" in mathematics: "A or B" is true when A is true, when B is true, or when both are true. It is false only when both are false.',
    example: '"n is even or n is a multiple of 3" is true for n = 6, because 6 is both.',
    watch: 'Everyday speech often means "one or the other but not both". In mathematics say "exactly one of" when you mean that.',
  },
  {
    id: 'conditional',
    term: 'conditional statement',
    strand: 'be-logic',
    def: 'A statement of the form "if P then Q". It is false only in the case where P is true and Q is false; in every other case it is true.',
    example: '"If n is a multiple of 6 then n is even" is true for n = 4, because the "if" part is false, so there is nothing to break.',
    watch: 'Only if, provided that and unless are other ways of writing a conditional, each with its own direction. Work out which part is P and which is Q.',
  },
];
