// Glossary entries owned by the step-approach-unseen topic (src/pages/courses/beyond/step-approach-unseen.html).
export const GLOSSARY_ENTRIES = [
  {
    id: 'special-case',
    term: 'special case',
    strand: 'be-step',
    def: 'A particular value put into a general statement (n = 1, x = 0, a = b) to see what happens. It gives evidence and often an idea, but it is not a proof of the general statement.',
    example: 'For n = 1, 2, 3 the number n cubed minus n is 0, 6 and 24: each is a multiple of 6, which suggests a pattern to prove.',
    watch: 'Agreement in a few special cases proves nothing; one special case that fails is enough to disprove a claim.',
  },
  {
    id: 'assumed-result',
    term: 'assumed result',
    strand: 'be-step',
    def: 'A result from an earlier part that you use without having proved it, saying so in words. A &ldquo;show that&rdquo; part prints its result, so a later part can use it even if you could not prove it.',
    example: '&ldquo;Using the result of part (i), which I assume, x cubed plus y cubed = 27 minus 9xy.&rdquo;',
    watch: 'Never write &ldquo;as proved in part (i)&rdquo; when you did not prove it.',
  },
  {
    id: 'squeeze-between-squares',
    term: 'squeeze between squares',
    strand: 'be-step',
    def: 'Showing a whole number is not a perfect square by proving it lies strictly between two consecutive squares.',
    example: 'For n greater than 4, (n + 1) squared is less than n squared + 2n + 12, which is less than (n + 2) squared, so n squared + 2n + 12 is not a square.',
    see: ['special-case'],
  },
];
