// Glossary entries owned by the habit-small-cases topic (src/pages/courses/beyond/habit-small-cases.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'conjecture',
    term: 'conjecture',
    strand: 'be-habits',
    def: 'A statement that looks true from the cases you have tried, but that has not been proved for every case.',
    example: 'After checking that 1, 4, 9 and 16 are the sums of the first one, two, three and four odd numbers, you might make the conjecture that the sum of the first n odd numbers is n squared.',
    watch: 'A conjecture can fit many cases and still be false. Only a proof, or a reason that works for every case, settles it.',
  },
  {
    id: 'first-difference',
    term: 'first difference',
    strand: 'be-habits',
    def: 'The amount a sequence goes up by from one term to the next: each term minus the one before it.',
    example: 'The sequence 2, 5, 10, 17 has first differences 3, 5 and 7.',
    watch: 'If the first differences are all equal, the sequence goes up in equal steps and its rule has no n squared in it.',
  },
  {
    id: 'second-difference',
    term: 'second difference',
    strand: 'be-habits',
    def: 'The difference between one first difference and the next. If the second differences are all equal to c, the rule for the nth term has n squared with coefficient c divided by 2.',
    example: 'The first differences 3, 5, 7 have second differences 2 and 2, so the rule for 2, 5, 10, 17 starts with n squared.',
    watch: 'Second differences of 2 mean n squared, not 2n squared: the coefficient is half the second difference.',
  },
  {
    id: 'counterexample',
    term: 'counterexample',
    strand: 'be-habits',
    def: 'One case that makes a claim false. A single counterexample is enough to show that a claim about all cases is wrong.',
    example: 'The claim that n squared plus n plus 41 is prime for every positive integer n is false: n = 40 gives 1681, which is 41 times 41.',
    watch: 'Many cases that fit do not prove a claim, but one case that fails disproves it.',
  },
  {
    id: 'prime',
    term: 'prime number',
    strand: 'be-habits',
    def: 'A whole number greater than 1 whose only positive factors are 1 and itself.',
    example: '13 is prime because only 1 and 13 divide it. 15 is not, because 3 times 5 is 15.',
    watch: '1 is not prime, and 2 is the only even prime.',
  },
];
