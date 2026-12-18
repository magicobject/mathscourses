// Scoring for the diagnostic assessment: evidence in, plain state out. Pure functions, no DOM,
// so test-unit/book-assess-score.test.mjs can check every rule (spec section 3.6).
//
// An outcome is { r, d, k, o }: r = index of the run in runs[], d = 'YYYY-MM-DD',
// k = 'place' | 'topic', o = one of OUTCOME_CODES. Nothing here is stored as a verdict:
// the state is worked out when the result is shown, from the numbers in THRESHOLDS.

export const OUTCOME_CODES = Object.freeze(['right', 'careless', 'method', 'earlier', 'unknown', 'skip']);

/** The numbers the rule uses. Tune here after the pilot; stored data needs no migration. */
export const THRESHOLDS = Object.freeze({
  lookAgainWrongAnswers: 2, // wrong answers in a run (at least one not careless) that flag a skill
});

/** A wrong answer is any answer that is neither right nor a skip. */
export function isWrong(code) {
  return code !== 'right' && code !== 'skip';
}

function latestRun(outcomes) {
  if (!outcomes.length) return [];
  let latest = -1;
  for (const entry of outcomes) if (entry.r > latest) latest = entry.r;
  return outcomes.filter((entry) => entry.r === latest);
}

/**
 * The state of one skill from its outcomes, using only its latest run.
 * Tests run in order, the first that fits wins:
 *   lookAgain   two or more wrong answers, at least one not careless
 *   secure      the last answer that was not a skip was right
 *   tryOnceMore there is a wrong answer and the last non-skip answer was wrong
 *   notTried    only skips, or nothing
 */
export function skillState(outcomes, thresholds = THRESHOLDS) {
  const codes = latestRun(outcomes).map((entry) => entry.o);
  const wrong = codes.filter(isWrong);
  if (wrong.length >= thresholds.lookAgainWrongAnswers && wrong.some((code) => code !== 'careless')) return 'lookAgain';
  const answered = codes.filter((code) => code !== 'skip');
  if (answered.length === 0) return 'notTried';
  if (answered[answered.length - 1] === 'right') return 'secure';
  return 'tryOnceMore';
}

/**
 * Skill keys ('topicId#skillId') that show as "look again", in the order the skills object lists
 * them. A Foundation student is never flagged on a Higher skill. `tierOfKey` maps key to 'F' | 'H'.
 */
export function flaggedSkillKeys(skills, tierOfKey, tier, thresholds = THRESHOLDS) {
  const flagged = [];
  for (const key of Object.keys(skills)) {
    if (tier === 'F' && tierOfKey[key] !== 'F') continue;
    if (skillState(skills[key], thresholds) === 'lookAgain') flagged.push(key);
  }
  return flagged;
}
