// The calculator and accuracy paragraphs of a Further Statistics topic page (scripts/page-facts.mjs writes the rest of
// the opening blocks). Design: docs/further-statistics-plan.md, sections 5 (E2) and 7.

/** The standard accuracy line of the course (plan section 7), word for word. */
export const FSTATS_ACCURACY_LINE = 'Every question that asks for a number says how accurately to give it. Give probabilities to 4 decimal places and test statistics to 3 significant figures unless the question says otherwise. Keep your calculator&rsquo;s full values while you work, and round only the final answer.';
const TYPE_THE_NUMBER = 'Type the number only.';

/** @type {import('./page-facts.mjs').PageFactsWording} */
export const FSTATS_WORDING = {
  calculatorHeading: 'Calculator or tables?',
  renderCalculator: (calculator) => (calculator.byHand
    ? 'Everything on this page can be done by hand. The calculator on this page is a scientific one: use it to check your arithmetic.'
    : `The calculator on this page is a scientific one, with no statistics functions. Use your own calculator for ${calculator.use}.`),
  accuracyHeading: 'Accuracy',
  renderAccuracy: (facts) => {
    // g never appears in this course: a page that says anything about it has been copied from Mechanics by mistake.
    if (facts.usesGravity !== undefined) throw new Error('Further Statistics page facts: usesGravity belongs to the Mechanics book; remove it');
    return [FSTATS_ACCURACY_LINE, facts.accuracyNotes, TYPE_THE_NUMBER].filter(Boolean).join(' ');
  },
};
