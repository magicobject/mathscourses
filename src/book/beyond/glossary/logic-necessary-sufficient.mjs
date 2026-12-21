// Glossary entries owned by the logic-necessary-sufficient topic (src/pages/courses/beyond/logic-necessary-sufficient.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'sufficient-condition',
    term: 'sufficient condition',
    strand: 'be-logic',
    def: 'P is a sufficient condition for Q when P is enough to guarantee Q: whenever P is true, Q is true. In words, if P then Q.',
    example: 'Being a multiple of 12 is sufficient for being a multiple of 4, because every multiple of 12 is a multiple of 4.',
    watch: 'Sufficient does not mean needed. Multiples of 4 such as 8 are not multiples of 12, so the condition is not necessary.',
  },
  {
    id: 'necessary-condition',
    term: 'necessary condition',
    strand: 'be-logic',
    def: 'P is a necessary condition for Q when Q cannot be true without P: whenever Q is true, P is true. In words, if Q then P.',
    example: 'Being even is necessary for being a multiple of 4, because every multiple of 4 is even.',
    watch: 'Necessary does not mean enough. The number 6 is even but is not a multiple of 4, so the condition is not sufficient.',
  },
  {
    id: 'implies',
    term: 'implies',
    strand: 'be-logic',
    def: 'P implies Q means that in every case where P is true, Q is true as well. It is the claim "if P then Q". This course writes it in words, never with an arrow.',
    example: 'The statement "n is a multiple of 9" implies "n is a multiple of 3", but "n is a multiple of 3" does not imply "n is a multiple of 9".',
    watch: 'Implication goes one way. To show P implies Q you need Q in every case where P holds; one case with P true and Q false shows it fails.',
  },
];
