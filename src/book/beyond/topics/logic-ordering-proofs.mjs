// Search words and page facts for the Putting the lines of a proof in order topic (src/pages/courses/beyond/logic-ordering-proofs.html).
export const TOPIC_EXTRAS = {
  words: ['base-case', 'inductive-hypothesis', 'inductive-step'],
  aka: 'put the lines of a proof in order jumbled proof lines P Q R S which order gives a correct proof what does each line use missing line fills the gap line not needed which lines could be swapped induction base case assume true for k step to k plus one two base cases proof by contradiction suppose deduce contradict conclude no calculator',
  facts: {
    buildsOn: {
      'logic-judging-proofs': 'testing each line against the lines before it, and spotting gaps',
      'fp:induction': 'the base case, the assumption for k and the step to k plus one',
    },
    examBoards: 'This page is not tied to one exam board. Questions that give the lines of a proof in a jumbled order, or with gaps, are a standard form in the logic-and-proof papers this course prepares for. For what a particular test covers, read the test provider&rsquo;s own published specification.',
    calculator: { byHand: true },
    usesGravity: false,
    accuracyNotes: 'Every question on this page is multiple choice. The gaps in the &ldquo;Now you finish it&rdquo; boxes take a single letter or a whole number.',
  },
};
