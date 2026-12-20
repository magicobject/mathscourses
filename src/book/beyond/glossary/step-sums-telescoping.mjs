// Glossary entries owned by the step-sums-telescoping topic (src/pages/courses/beyond/step-sums-telescoping.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'telescoping-sum',
    term: 'telescoping sum',
    strand: 'be-step',
    def: 'A sum whose terms are differences, so that each term cancels part of the next and only the first and last pieces survive.',
    example: '(1 - 1/2) + (1/2 - 1/3) + (1/3 - 1/4) = 1 - 1/4: everything in the middle cancels.',
    watch: 'A sum of plus signs, such as 1/r + 1/(r + 1), does not cancel.',
  },
  {
    id: 'partial-sum',
    term: 'partial sum',
    strand: 'be-step',
    def: 'The sum of the first n terms of a series, usually written S with a small n.',
    example: 'For the terms 1, 3, 5, 7, ... the partial sum of the first three terms is 1 + 3 + 5 = 9.',
    watch: 'The nth term is the difference of two partial sums: S(n) minus S(n - 1).',
  },
  {
    id: 'difference-form',
    term: 'difference form',
    strand: 'be-step',
    def: 'A way of writing a term as f(r + 1) minus f(r) for some expression f, so that adding the terms from r = 1 to n gives f(n + 1) minus f(1).',
    example: '(r + 1) squared minus r squared is already in difference form, with f(r) = r squared.',
    watch: 'Finding the right f is the hard part. Try small cases and partial fractions.',
  },
];
