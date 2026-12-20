// Glossary entries owned by the logic-ordering-proofs topic (src/pages/courses/beyond/logic-ordering-proofs.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'base-case',
    term: 'base case',
    strand: 'be-logic',
    def: 'The first step of a proof by induction: checking that the statement is true for the smallest value of n it is meant to cover.',
    example: 'To prove that the first n odd numbers add up to n squared, the base case is n = 1: the sum is 1, and 1 squared is 1.',
    watch: 'The base case must be the smallest value the statement claims. Sometimes it is not 1.',
  },
  {
    id: 'inductive-hypothesis',
    term: 'inductive hypothesis',
    strand: 'be-logic',
    def: 'The assumption, made in a proof by induction, that the statement is true for one particular value k. It is used to prove the statement for k + 1.',
    example: 'Assume that 1 + 2 + ... + k = k(k + 1)/2 for one particular k, and use it in the line for k + 1.',
    watch: 'Assume the statement for one k, not for every n: assuming it for every n would be assuming what is to be proved.',
  },
  {
    id: 'inductive-step',
    term: 'inductive step',
    strand: 'be-logic',
    def: 'The part of a proof by induction that shows: if the statement is true for k, then it is true for k + 1.',
    example: 'From 1 + 2 + ... + k = k(k + 1)/2, add the next term k + 1 to get (k + 1)(k + 2)/2.',
    watch: 'The step must use the inductive hypothesis. A step that never uses it has proved something else.',
  },
];
