// Single source of truth for the "Beyond A-level" course's topic graph (at /courses/beyond/): the bridge from A-level
// to the TMUA and STEP. The plan is docs/step-tmua-plan.md (draft 2, section 5) and the facts about the tests are in
// docs/step-tmua-syllabus.md (stage E0, 18 Dec 2026). Owner's decisions (19 Dec 2026): one book with a shared core and
// two tracks; the course and page titles are general ("Beyond A-level") and name the tests only in the body; past
// papers are named in plain text, never linked.
//
// Each topic declares what it needs; "unlocks" and the layer are DERIVED by scripts/book-lib.mjs. A need written
// "al:<id>" is a prerequisite in the A-level Pure course (src/book/alevel/topics.mjs), "fp:<id>" one in the Further Pure
// course and "me:<id>" one in A-level Mechanics: the build checks all three (src/book/beyond/external-books.mjs).
//
// There is NO status field. A topic is live when its page src/pages/courses/beyond/<id>.html exists
// (scripts/build-beyond.mjs works that out). Topic ids are permanent once released (they are in the URLs and the
// progress store), and carry no "beyond-" prefix. No local id may equal an id in a book this course needs.
//
// part:   1 = the habits (shared by both tracks); 2 = the fluency gym (shared); 3 = the TMUA track; 4 = the STEP track
//         (the toolkit and writing a full answer). A Part 1 topic never needs a later part.
// strand: an id in STRANDS below
// flip:   the reverse side of the topic (plain text, shown on the page and the map)
// A topic's own files (page, figures, search words, glossary entries, tests) are named after its id, so two topic
// branches never touch the same file.

export const STRANDS = {
  'be-habits': { name: 'Habits of a mathematician', short: 'Habits' },
  'be-fluency': { name: 'Fluency without a calculator', short: 'Fluency' },
  'be-logic': { name: 'Logic and proof', short: 'Logic' },
  'be-step': { name: 'The STEP toolkit', short: 'STEP' },
};

export const PARTS = {
  1: { name: 'Part 1: the habits' },
  2: { name: 'Part 2: the fluency gym' },
  3: { name: 'Part 3: the multiple-choice track' },
  4: { name: 'Part 4: the long-question track' },
};

const t = (id, title, strand, part, needs, flip) => ({ id, title, strand: `be-${strand}`, part, needs, flip });

export const TOPICS = [
  // Part 1: the habits (plan section 5, Part A)
  t('habit-read-question', 'Read the question properly', 'habits', 1, [], 'Saying what a question really asks, and spotting what it does not ask'),
  t('habit-small-cases', 'Try small cases and look for a pattern', 'habits', 1, ['habit-read-question', 'al:series-arithmetic'], 'Guessing a rule from small cases, then testing whether it always holds'),
  t('habit-draw', 'Draw it', 'habits', 1, ['habit-read-question', 'al:graph-transformations'], 'Turning a picture back into an equation or an inequality'),
  t('habit-work-backwards', 'Work backwards', 'habits', 1, ['habit-small-cases'], 'Starting from what you want and asking what would give it'),
  t('habit-symmetry', 'Use symmetry and what stays the same', 'habits', 1, ['habit-draw', 'al:functions'], 'Finding what does not change when everything else does'),
  t('habit-change-viewpoint', 'Change the variable or the viewpoint', 'habits', 1, ['habit-symmetry', 'al:parametric'], 'Going back to the original variable once a substitution has done its work'),
  t('habit-estimate-bound', 'Estimate and bound', 'habits', 1, ['habit-small-cases', 'al:inequalities'], 'Checking that an exact answer fits inside the estimate you made first'),
  t('habit-logic', 'Say exactly what is being claimed', 'habits', 1, ['habit-work-backwards', 'al:proof-logic'], 'Writing the converse and the contrapositive, and saying which is true'),
  t('habit-write-up', 'Write it up so a stranger can follow', 'habits', 1, ['habit-logic'], 'Reading a written argument and finding the line that is not justified'),
  t('habit-exam-craft', 'Exam craft and time', 'habits', 1, ['habit-write-up', 'habit-estimate-bound'], 'Looking back at an attempt to see where the time went'),
  // Part 2: the fluency gym (plan section 5, Part B)
  t('gym-exact-arithmetic', 'Exact arithmetic by hand', 'fluency', 2, ['al:indices-surds'], 'Rebuilding a number from its factors, powers or fractions'),
  t('gym-powers-logs', 'Powers and logarithms at speed', 'fluency', 2, ['gym-exact-arithmetic', 'al:exponentials-logs'], 'Writing a number as a power of a base, and reading a logarithm as an index'),
  t('gym-algebra-fast', 'Algebraic manipulation under pressure', 'fluency', 2, ['gym-exact-arithmetic', 'al:polynomials', 'al:algebraic-fractions'], 'Expanding what you factorised, to check it'),
  t('gym-inequalities', 'Inequalities in a hurry', 'fluency', 2, ['gym-algebra-fast', 'al:inequalities'], 'Testing a solution set with a number in each region'),
  t('gym-sketching', 'Sketching without a table of values', 'fluency', 2, ['gym-algebra-fast', 'al:curve-sketching'], 'Reading the equation off a sketch'),
  // Part 3: the multiple-choice track (plan section 5, Part C)
  t('logic-language', 'The language of logic', 'logic', 3, ['habit-logic', 'al:proof-logic'], 'Turning an everyday sentence into a precise statement, and back'),
  t('logic-necessary-sufficient', 'Necessary and sufficient', 'logic', 3, ['logic-language'], 'Deciding which of two statements implies the other, or both, or neither'),
  t('logic-quantifiers', 'For all, for some, there exists', 'logic', 3, ['logic-necessary-sufficient'], 'Negating a statement that has "for all" or "there exists" in it'),
  t('logic-judging-proofs', 'Judging a proof', 'logic', 3, ['logic-quantifiers', 'habit-write-up', 'al:proof-contradiction'], 'Finding the line where a proof goes wrong, and saying why it does'),
  t('logic-ordering-proofs', 'Putting the lines of a proof in order', 'logic', 3, ['logic-judging-proofs', 'fp:induction'], 'Taking a proof apart into the steps that each one needs'),
  t('tmua-multiple-choice', 'Multiple choice: elimination and shortcuts', 'logic', 3, ['habit-exam-craft', 'gym-inequalities', 'gym-sketching'], 'Working out why each wrong option is wrong'),
  // Part 4: the long-question track (plan section 5, Parts D and E)
  t('step-inequalities-amgm', 'Inequalities and the AM-GM inequality', 'step', 4, ['gym-inequalities', 'habit-estimate-bound', 'al:inequalities'], 'Finding when equality holds, and why that is the minimum'),
  t('step-sums-telescoping', 'Sums and telescoping', 'step', 4, ['habit-small-cases', 'fp:method-of-differences', 'fp:sums-of-series'], 'Taking a closed form apart to see what cancels'),
  t('step-functional-equations', 'Functional equations and iteration', 'step', 4, ['habit-symmetry', 'al:functions', 'fp:induction'], 'Checking that a candidate function satisfies the condition'),
  t('step-polynomial-roots', 'Polynomials, roots and symmetric functions', 'step', 4, ['habit-change-viewpoint', 'fp:roots-of-polynomials'], 'Building the polynomial from the sums and products of its roots'),
  t('step-integration-tricks', 'Integration tricks: symmetry, reduction and parameters', 'step', 4, ['habit-symmetry', 'al:integration-substitution', 'fp:reduction-formulae'], 'Differentiating the answer to check the integral'),
  t('step-curve-families', 'Curve sketching and families of curves', 'step', 4, ['gym-sketching', 'habit-draw', 'fp:rational-graphs'], 'Finding the equation of a curve from its sketch'),
  t('step-recurrences', 'Recurrence relations and sequences', 'step', 4, ['habit-small-cases', 'fp:recurrence-relations'], 'Finding the recurrence that a formula satisfies'),
  t('step-writing-answers', 'Writing a complete exam answer', 'step', 4, ['habit-write-up', 'habit-exam-craft'], 'Marking your own answer against a list of method, accuracy and communication marks'),
  // Part 4, approaching the paper (owner's request, 21 Dec 2026: "real help at approaching the STEP exam"): how the
  // paper works, attacking an unseen question, reading a question's structure, long algebra, and a preparation plan.
  t('step-approach-paper', 'Planning a three-hour paper', 'step', 4, ['habit-exam-craft', 'step-writing-answers'], 'Working back from a target total to what each answer must earn'),
  t('step-approach-unseen', 'Attacking a question you have never seen', 'step', 4, ['step-approach-paper', 'habit-small-cases', 'habit-work-backwards', 'step-sums-telescoping'], 'Writing the part (i) that a setter would give as the way into a hard question'),
  t('step-approach-structure', 'Reading the structure of a long question', 'step', 4, ['step-approach-unseen', 'step-inequalities-amgm', 'step-sums-telescoping', 'step-integration-tricks', 'fp:reduction-formulae', 'step-curve-families', 'fp:complex-loci', 'fp:invariant-points-lines', 'fp:integrating-factor', 'me:projectiles'], 'Taking a finished solution apart into the parts a question would set'),
  t('step-approach-algebra', 'Long algebra without a calculator', 'step', 4, ['gym-algebra-fast', 'step-approach-unseen'], 'Choosing a test value that a slip cannot hide from'),
  t('step-approach-practice', 'A preparation plan, week by week', 'step', 4, ['step-approach-structure', 'step-approach-algebra'], 'Reading your own journal to decide what to practise next'),
];
