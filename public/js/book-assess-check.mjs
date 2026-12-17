// Routing for a topic check (spec section 3.5): which question comes next. Pure and
// deterministic, so the same answers always give the same run.
//
// plan = { skills: [skillId in skill-list order], main: [{ id, skill }], spare: { [skillId]: questionId } }
// history = [{ id, skill, o }] in the order asked; o is an outcome code (book-assess-score.mjs).
//
// A skill with a wrong answer gets exactly one follow-up (its spare question), asked after at
// least one different question. A skipped skill gets none. The run stops at MAX_CHECK_QUESTIONS.

import { isWrong } from './book-assess-score.mjs';

export const MAX_CHECK_QUESTIONS = 9;

function followUpsDue(plan, history) {
  const due = [];
  for (const skill of plan.skills) {
    const spareId = plan.spare[skill];
    if (!spareId || history.some((entry) => entry.id === spareId)) continue;
    const answers = history.filter((entry) => entry.skill === skill);
    if (answers.some((entry) => isWrong(entry.o))) due.push(skill);
  }
  return due;
}

/**
 * The next question: { id, skill, followUp } or null when the check is over.
 * `followUp` is true for a spare question (the page then says "Let's try one more like that").
 */
export function nextCheckQuestion(plan, history) {
  if (history.length >= MAX_CHECK_QUESTIONS) return null;
  const previous = history[history.length - 1];
  const asked = new Set(history.map((entry) => entry.id));
  // a follow-up never comes straight after a question on its own skill
  const ready = followUpsDue(plan, history).filter((skill) => !previous || previous.skill !== skill);
  if (ready.length) {
    const skill = ready[0];
    return { id: plan.spare[skill], skill, followUp: true };
  }
  const nextMain = plan.main.find((question) => !asked.has(question.id));
  if (nextMain) return { id: nextMain.id, skill: nextMain.skill, followUp: false };
  return null;
}

/** Skills whose follow-up was due but never asked (cut by the cap, or no different question to put first). */
export function cutFollowUps(plan, history) {
  return followUpsDue(plan, history);
}
