// Search words and page facts for the Judging a proof topic (src/pages/courses/beyond/logic-judging-proofs.html).
export const TOPIC_EXTRAS = {
  words: ['valid-step', 'circular-argument', 'gap-in-proof'],
  aka: 'judging a proof find the error in a proof which line is wrong divide by zero multiply an inequality by a negative special case is not a proof converse mistake assume what you want to prove missing case proof by cases count the cases remove the modulus critical values check each line follows from the one before no calculator',
  facts: {
    buildsOn: {
      'logic-quantifiers': 'counterexamples and what one example does and does not prove',
      'habit-write-up': 'writing each step with its reason',
      'al:proof-contradiction': 'proof by contradiction and the structure of a proof',
    },
    examBoards: 'This page is not tied to one exam board. Finding the line where a proof fails is a standard question in the logic-and-proof papers this course prepares for. For what a particular test covers, read the test provider&rsquo;s own published specification.',
    calculator: { byHand: true },
    usesGravity: false,
    accuracyNotes: 'Every typed answer on this page is a whole number, and nothing is rounded.',
  },
};
