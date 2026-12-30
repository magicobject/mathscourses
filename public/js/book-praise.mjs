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
    'Right. Reading a worked answer is a good way to learn.',
    'That is right. Seeing how it works helps it stick.',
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

// ---- KS2: a wrong answer with no message of its own, the extra questions, and the end of a part (owner, 30 Dec 2026;
// docs/ks2-visual-challenges-plan.md section 2A) ----

/** The praise for the extra questions (Challenge and "Push it!"): the same four routes, and as true. */
export const KS2_STRETCH_PRAISE = Object.freeze({
  'first-go': Object.freeze([
    'That was a hard one, and you worked it out!',
    'Wow. That took real thinking.',
    'You took on a tough one and got it.',
  ]),
  'after-clues': Object.freeze([
    'A tough one! You used the help and worked it out.',
    'That was hard. You got help to start, then you got there.',
  ]),
  'after-a-slip': Object.freeze([
    'That was a hard one, and you did not give up!',
    'A tough one! You stuck with it and got there.',
  ]),
  'after-the-answer': Object.freeze([
    'Right. Reading how a hard one works is time well spent.',
    'That is right. Hard questions are worth a second look.',
  ]),
});

/** As ks2Praise, for a Challenge or "Push it!" question. */
export function ks2StretchPraise(attempt, turn, seed) {
  const lines = KS2_STRETCH_PRAISE[routeTo(attempt)];
  const safeTurn = Number.isInteger(turn) && turn >= 0 ? turn : 0;
  const safeSeed = Number.isInteger(seed) && seed >= 0 ? seed : 0;
  return lines[(safeSeed + safeTurn) % lines.length];
}

/** The wrong answer at which KS2 opens the first clue by itself (as KS1 does), so help comes before a child gives up. */
export const KS2_CLUE_AFTER_WRONG = 2;

/** What to say to a wrong answer the mission has no message for. */
export const KS2_NUDGES = Object.freeze({
  lookAgain: 'Not yet. Have another look at the question.',
  lookAtClue: 'Not yet. Have a look at your clue again.',
  hereIsAClue: 'Good, you are still trying. Here is a clue.',
  stillTrying: 'Good, you are still trying. Look at your clue again.',
  keepTrying: 'Good, you are still trying. Write down what you know so far.',
  nextClue: 'This is a tricky one. The next clue may help.',
  sayIt: 'Not yet, but keep going. Say the question in your own words.',
});

/** Whether KS2 opens a clue for the child now. */
export function ks2OpensClue(wrongAnswers, cluesShown, clueCount) {
  return wrongAnswers === KS2_CLUE_AFTER_WRONG && cluesShown === 0 && clueCount > 0;
}

/**
 * The line for a wrong answer; it changes with every try and only speaks of a clue that is there.
 * @param {number} wrongAnswers counting this one
 * @param {number} cluesShown the mission's own clues open before this answer
 * @param {number} clueCount the mission's own clues for this question
 */
export function ks2Nudge(wrongAnswers, cluesShown, clueCount) {
  if (wrongAnswers <= 1) return cluesShown > 0 ? KS2_NUDGES.lookAtClue : KS2_NUDGES.lookAgain;
  if (ks2OpensClue(wrongAnswers, cluesShown, clueCount)) return KS2_NUDGES.hereIsAClue;
  if (wrongAnswers === KS2_CLUE_AFTER_WRONG) return cluesShown > 0 ? KS2_NUDGES.stillTrying : KS2_NUDGES.keepTrying;
  if (wrongAnswers % 2 === 0) return KS2_NUDGES.sayIt;
  return cluesShown < clueCount ? KS2_NUDGES.nextClue : KS2_NUDGES.keepTrying;
}

/**
 * What to say when the last question of a part is done. `routes` has one entry per question of the part: how the child got
 * there, or undefined when it was answered on an earlier visit (so the page does not know, and does not claim to).
 * @param {readonly (string | undefined)[]} routes
 */
export function ks2PartEnding(routes) {
  const count = routes.length;
  const retried = routes.filter((route) => route === 'after-a-slip').length; // questions, however many tries each one took
  const say = (words) => `Part finished! ${words}`;
  if (routes.includes(undefined)) return say(count === 1 ? 'That question is done.' : `All ${count} questions are done.`);
  if (count > 0 && routes.every((route) => route === 'first-go')) return say(count === 1 ? 'You got it right first go.' : `You got all ${count} right first go.`);
  if (retried === 1) return say('1 question took another go, and you got it.');
  if (retried > 1) return say(`${retried} questions took another go, and you got them ${retried === 2 ? 'both' : 'all'}.`);
  if (routes.includes('after-clues')) return say('You used the help that was there, and used it well.');
  return say(count === 1 ? 'That question is done.' : `All ${count} questions are done.`);
}

// ---- KS1 (ages 5 to 7): the same four routes, in words from the KS1 word list (docs/ks1-word-list.md), at most 8 words
// a sentence, each sentence recorded on its own so the voice can say it (public/js/ks1-voice.mjs). The praise is for what
// the child did (first go, used a clue, kept trying), never for being clever. test-unit/book-praise.test.mjs lints every line.

/** The lines for each route. Each must stay true whatever the question was. */
export const KS1_PRAISE = Object.freeze({
  'first-go': Object.freeze([
    'Yes! You did it first go.',
    'That is right. Good thinking.',
    'Yes! You got it.',
    'Right first go. Well done!',
  ]),
  'after-clues': Object.freeze([
    'Yes! You used a clue.',
    'That is right. You used a clue well.',
    'Well done. A clue is good help.',
  ]),
  'after-a-slip': Object.freeze([
    'You did it! You did not stop.',
    'Yes! You had another go. Well done.',
    'That is right now. Good work.',
  ]),
  'after-the-answer': Object.freeze([
    'That is right.',
    'Yes. Now you know how.',
  ]),
});

/** Said after the praise when the question has a worked answer to show. */
export const KS1_HERE_IS_WHY = 'Here is why.';

/**
 * What KS1 says to a wrong answer that the page has no message of its own for (ks1Nudge picks one).
 */
export const KS1_NUDGES = Object.freeze(['Have another go.', 'Have another go. Here is a clue.', 'Have another go. Look at the clues.']);

/** After this many wrong answers with no clue opened, KS1 opens the first clue itself: help arrives before the child gives up. */
export const KS1_CLUE_AFTER_WRONG = 2;

/**
 * What to say: "Here is a clue." only when the page opens one now; "Look at the clues." once there are clues to look at.
 * @param {number} wrongAnswers how many wrong answers, this one included
 * @param {number} cluesShown clues open before this answer @param {number} clueCount the question's clues
 */
export function ks1Nudge(wrongAnswers, cluesShown, clueCount) {
  if (ks1OpensClue(wrongAnswers, cluesShown, clueCount)) return KS1_NUDGES[1];
  return cluesShown > 0 && wrongAnswers >= KS1_CLUE_AFTER_WRONG ? KS1_NUDGES[2] : KS1_NUDGES[0];
}

/** Whether KS1 opens a clue for the child now. */
export function ks1OpensClue(wrongAnswers, cluesShown, clueCount) {
  return wrongAnswers === KS1_CLUE_AFTER_WRONG && cluesShown === 0 && clueCount > 0;
}

/** The KS1 line after a right answer: as ks2Praise, from the KS1 lines. */
export function ks1Praise(attempt, turn, seed) {
  const lines = KS1_PRAISE[routeTo(attempt)];
  const safeTurn = Number.isInteger(turn) && turn >= 0 ? turn : 0;
  const safeSeed = Number.isInteger(seed) && seed >= 0 ? seed : 0;
  return lines[(safeSeed + safeTurn) % lines.length];
}

/** Every sentence KS1 feedback can say from this file, one sentence each: the list the recordings are made from. */
export function ks1SpokenLines() {
  const sentences = [...Object.values(KS1_PRAISE).flat(), KS1_HERE_IS_WHY, ...KS1_NUDGES, KS1_STILL_STUCK].flatMap((line) => line.match(/[^.!?]+[.!?]/g).map((sentence) => sentence.trim()));
  return [...new Set(sentences)];
}

/** The last line under a KS1 question's clues: not a clue itself, so book.mjs gives it no letter. */
export const KS1_STILL_STUCK = 'Need more help? Ask a friend.';
