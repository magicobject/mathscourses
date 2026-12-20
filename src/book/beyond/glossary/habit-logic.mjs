// Glossary entries owned by the habit-logic topic (src/pages/courses/beyond/habit-logic.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'converse',
    term: 'converse',
    strand: 'be-habits',
    def: 'The statement you get by swapping the two parts of an if-then statement. The converse of "if P then Q" is "if Q then P".',
    example: 'The statement "if n is a multiple of 6 then n is even" is true. Its converse, "if n is even then n is a multiple of 6", is false: 4 is even.',
    watch: 'A statement and its converse are different claims. One can be true while the other is false, so proving one proves nothing about the other.',
  },
  {
    id: 'contrapositive',
    term: 'contrapositive',
    strand: 'be-habits',
    def: 'The statement you get by swapping the two parts of an if-then statement and negating both. The contrapositive of "if P then Q" is "if not Q then not P". It is true exactly when the original is true.',
    example: 'The contrapositive of "if n is a multiple of 6 then n is even" is "if n is odd then n is not a multiple of 6".',
    watch: 'Do not confuse it with the converse. The contrapositive says the same thing as the original; the converse does not.',
  },
  {
    id: 'negation',
    term: 'negation',
    strand: 'be-habits',
    def: 'The statement that is true exactly when the original is false. The negation of "all A are B" is "some A is not B". The negation of "P or Q" is "not P and not Q".',
    example: 'The negation of "every n from 1 to 5 has n squared less than 20" is "some n from 1 to 5 has n squared at least 20".',
    watch: 'The negation of "for all" is "for some" (or "there exists"), not "for none". Say what the original claims before negating.',
  },
  {
    id: 'if-and-only-if',
    term: 'if and only if',
    strand: 'be-habits',
    def: 'A statement of both directions at once. "P if and only if Q" means "if P then Q" and "if Q then P": P and Q are true together and false together.',
    example: 'A whole number is even if and only if its last digit is even.',
    watch: 'To prove "if and only if", prove both directions separately. Each direction is a different statement.',
  },
];
