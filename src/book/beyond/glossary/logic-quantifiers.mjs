// Glossary entries owned by the logic-quantifiers topic (src/pages/courses/beyond/logic-quantifiers.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'quantifier',
    term: 'quantifier',
    strand: 'be-logic',
    def: 'A phrase that says how many values a statement is about: "for all" (or "for every") and "there exists" (or "for some"). A statement can have more than one, and their order matters.',
    example: '"For every n in the list, n is even" and "there is an n in the list with n even" use different quantifiers and say different things.',
    watch: 'Always say which values the quantifier ranges over. "For all n" means nothing until you know what n can be.',
  },
  {
    id: 'universal-statement',
    term: 'universal statement',
    strand: 'be-logic',
    def: 'A statement of the form "for all x, P(x)": it claims that P holds for every value in the stated set. It is false as soon as one value fails.',
    example: '"Every number in 2, 4, 6 is even" is true. "Every number in 2, 3, 4 is even" is false, because of 3.',
    watch: 'To prove one you must cover every value in the set; to disprove one a single counterexample is enough.',
  },
  {
    id: 'existential-statement',
    term: 'existential statement',
    strand: 'be-logic',
    def: 'A statement of the form "there exists x with P(x)": it claims that at least one value in the stated set has P. It is true as soon as one value works.',
    example: '"Some number in 3, 5, 8 is even" is true, because of 8. "Some number in 3, 5, 7 is even" is false.',
    watch: '"There exists" means at least one, not exactly one. To disprove one you must show that every value fails.',
  },
];
