// What a KS2 mission says when a child gets a question right (owner's request, 16 Dec 2026).
// Hand-maintained (not generated). No page code here, so the unit tests can call it directly
// (test-unit/book-praise.test.mjs); public/js/book.mjs shows the message in the question's live region.
//
// Rules for the wording (children aged 7 to 11):
// - It is only ever said after a right answer, and every line is true of how the child got there: "first go" only when
//   there was no wrong answer and no clue, "the clues" only when a clue was opened, and so on.
// - Short, warm and plain. Praise the thinking or the effort, not the child ("clever"), and never a word from the banned
//   list (just, simply, easy, obviously, clearly).
// - Varied: the line changes from one right answer to the next on the same page, so it does not feel like a stamp.
// The other courses keep their own shorter messages (book.mjs); this list is for KS2 only.

/** How the child got to the right answer, in the order book.mjs checks it. */
export const ROUTES = Object.freeze(['first-go', 'after-clues', 'after-a-slip', 'after-the-answer']);

/** The lines for each route. Each must stay true whatever the question was. */
export const KS2_PRAISE = Object.freeze({
  // No wrong answer, no clue, worked answer not shown.
  'first-go': Object.freeze([
    'Yes! You worked that out on your own.',
    'Brilliant thinking. Right first go.',
    'Spot on! You got it first go.',
    'That is right. Great careful work.',
    'Yes! Nice, clear thinking.',
    'Right first go. You should be proud of that.',
  ]),
  // At least one clue opened (and no wrong answer).
  'after-clues': Object.freeze([
    'Yes! You used the clues and got there.',
    'That is right. Using a clue is smart maths.',
    'Well done. The clue helped, and you did the thinking.',
    'Right! Clues are there to help, and you used them well.',
  ]),
  // At least one wrong answer before this one.
  'after-a-slip': Object.freeze([
    'You kept going and got it. Well done!',
    'Yes! You fixed it. That is how maths works.',
    'Right this time. Trying again is a real skill.',
    'You got there! Mistakes help us learn.',
  ]),
  // The worked answer was already showing.
  'after-the-answer': Object.freeze([
    'Right. Reading the worked answer is a good way to learn.',
    'Right. Now you have seen how it works, try the next one.',
  ]),
});

/**
 * Which route the child took to the right answer. The worked answer counts first (it was on screen), then a wrong answer,
 * then a clue.
 * @param {{ wrongAnswers: number, usedClue: boolean, sawAnswer: boolean }} attempt
 * @returns {'first-go' | 'after-clues' | 'after-a-slip' | 'after-the-answer'}
 */
export function routeTo({ wrongAnswers, usedClue, sawAnswer }) {
  if (sawAnswer) return 'after-the-answer';
  if (wrongAnswers > 0) return 'after-a-slip';
  if (usedClue) return 'after-clues';
  return 'first-go';
}

/**
 * The line to say after a right answer. `turn` counts the earlier right answers on this page that took the same route
 * (0 for the first), so two in a row never say the same line; `seed` is a number from the page's id, so two pages do not
 * run through the lines in the same order.
 * @param {{ wrongAnswers: number, usedClue: boolean, sawAnswer: boolean }} attempt
 * @param {number} turn
 * @param {number} seed
 */
export function ks2Praise(attempt, turn, seed) {
  const lines = KS2_PRAISE[routeTo(attempt)];
  const safeTurn = Number.isInteger(turn) && turn >= 0 ? turn : 0;
  const safeSeed = Number.isInteger(seed) && seed >= 0 ? seed : 0;
  return lines[(safeSeed + safeTurn) % lines.length];
}
