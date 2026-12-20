// Search words and page facts for the Sums and telescoping topic (src/pages/courses/beyond/step-sums-telescoping.html).
export const TOPIC_EXTRAS = {
  words: ['telescoping-sum', 'partial-sum', 'difference-form'],
  aka: 'telescoping sum method of differences cancelling terms partial fractions one over r times r plus one sum to n closed form write the term as a difference f of r plus one minus f of r sum to infinity terms that survive nth term from the sum S n minus S n minus 1 STEP no calculator',
  facts: {
    buildsOn: {
      'habit-small-cases': 'working out the first few sums to see what the closed form must be',
      'fp:method-of-differences': 'writing a term as a difference and adding up so the middle cancels',
      'fp:sums-of-series': 'the standard sums of r, r squared and r cubed',
    },
    examBoards: 'This page is not tied to one exam board. Sums that cancel in pairs, and finding a closed form for them, are common in the STEP papers this course prepares for. For what a particular test covers, read the test provider&rsquo;s own published specification.',
    calculator: { byHand: true },
    usesGravity: false,
    accuracyNotes: 'Every typed answer on this page is a whole number, usually a sum multiplied by its denominator so that no fraction has to be typed.',
  },
};
