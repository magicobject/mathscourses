// How each question was left, so a reload or the browser's Back button shows the page as the student left it: the options
// chosen, right or not yet, the clues opened, the mark scheme opened and the mark boxes ticked. Pure functions, no DOM, so
// test-unit/book-answer-state.test.mjs can check every rule. book.mjs keeps the records in its own saved progress, under
// `view`, in this browser only.
//
// Never what the student typed: the parents' pages promise that typed answers are not saved. A typed answer is remembered
// only as right, not yet or nearly, with the number of the page's own message that was shown.
//
// record = { f: fingerprint of the question, a: 'r' | 'w' | 'n', o: wrong options, m: message, c: clues, s: 1, t: ticked boxes }
// Everything but `f` is left out when there is nothing to say. Options, messages and boxes are positions in the page's
// written order (options are shuffled on screen, never in the source). The fingerprint means a question that has been
// reworded or given another answer key, or an id now used by a different question, opens fresh instead of showing somebody else's answer.

const CODE_OF_ANSWER = { right: 'r', wrong: 'w', nearly: 'n' };
const ANSWER_OF_CODE = { r: 'right', w: 'wrong', n: 'nearly' };
const QUESTION_ID = /^[a-z0-9-]{1,60}$/;
const FINGERPRINT = /^[a-z0-9]{1,8}$/;
const HIGHEST_POSITION = 40; // no question has more options, messages, clues or marks than this

const isPosition = (value) => Number.isInteger(value) && value >= 0 && value < HIGHEST_POSITION;
const isPositionList = (value) => Array.isArray(value) && value.length > 0 && value.length <= HIGHEST_POSITION
  && value.every(isPosition) && new Set(value).size === value.length;

/** A question nobody has touched. */
export function untouchedView() {
  return { answer: null, wrongOptions: [], message: null, clueCount: 0, isSolutionOpen: false, tickedMarks: [] };
}

/** The short record to save, or null when there is nothing to remember. */
export function packView(view, fingerprint) {
  const record = {
    ...(view.answer ? { a: CODE_OF_ANSWER[view.answer] } : {}),
    ...(view.wrongOptions.length ? { o: [...view.wrongOptions] } : {}),
    ...(view.message === null ? {} : { m: view.message }),
    ...(view.clueCount ? { c: view.clueCount } : {}),
    ...(view.isSolutionOpen ? { s: 1 } : {}),
    ...(view.tickedMarks.length ? { t: [...view.tickedMarks] } : {}),
  };
  return Object.keys(record).length ? { f: fingerprint, ...record } : null;
}

/**
 * The saved record as a view of this question, or null when it does not fit the question on the page.
 * @param {object | undefined} record
 * @param {{ fingerprint: string, optionCount: number, messageCount: number, clueCount: number, markCount: number }} question
 */
export function unpackView(record, question) {
  if (!record || record.f !== question.fingerprint) return null;
  const view = {
    answer: ANSWER_OF_CODE[record.a] ?? null,
    wrongOptions: record.o ?? [],
    message: record.m ?? null,
    clueCount: record.c ?? 0,
    isSolutionOpen: record.s === 1,
    tickedMarks: record.t ?? [],
  };
  const fits = view.wrongOptions.every((at) => at < question.optionCount)
    && (view.message === null || view.message < question.messageCount)
    && view.clueCount <= question.clueCount
    && view.tickedMarks.every((at) => at < question.markCount);
  return fits ? view : null;
}

/** Keep only well-formed records (the store can be edited or corrupted by hand, and older saves have none). */
export function cleanViews(raw) {
  const views = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return views;
  for (const [questionId, saved] of Object.entries(raw)) {
    if (!QUESTION_ID.test(questionId) || !saved || typeof saved !== 'object') continue;
    if (typeof saved.f !== 'string' || !FINGERPRINT.test(saved.f)) continue;
    const record = {
      ...(Object.hasOwn(ANSWER_OF_CODE, saved.a) ? { a: saved.a } : {}),
      ...(isPositionList(saved.o) ? { o: saved.o } : {}),
      ...(isPosition(saved.m) ? { m: saved.m } : {}),
      ...(isPosition(saved.c) && saved.c > 0 ? { c: saved.c } : {}),
      ...(saved.s === 1 ? { s: 1 } : {}),
      ...(isPositionList(saved.t) ? { t: saved.t } : {}),
    };
    if (Object.keys(record).length) views[questionId] = { f: saved.f, ...record };
  }
  return views;
}
