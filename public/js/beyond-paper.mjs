// A Beyond A-level practice paper in exam conditions (main[data-paper-kind="open"]; docs/beyond-papers-authoring.md).
// Only these pages load this module. book.mjs leaves their questions alone, and this module gives them exam behaviour:
//  - a multiple-choice question is a set of radio buttons: choose an option, change your mind, no feedback;
//  - a written question (data-type="show") is answered on paper, and ticked by the student as written;
//  - an answer can be cleared on its own, and the whole paper cleared before it is checked;
//  - a strip of links to the questions, filled in when answered, and a count ("Answered 3 of 20") in a slim bar that stays
//    at the top of the screen until the paper is checked. Neither is announced as it changes;
//  - an optional timer: start, pause, carry on, hide the clock. Once started, the clock and its Pause button sit in
//    the same bar (in its own row of the page; the page's scroll padding keeps a focused answer clear of it). It never stops the student working, and it announces only what they did (started,
//    paused, carried on) and the end of the time, never the ticking seconds;
//  - "Check my paper" warns once about unanswered questions (each a link to its question), then marks every
//    multiple-choice answer at once: a word beside each question number (Right, Wrong, Not answered), the right answer,
//    the slip behind a wrong one in its own sentence, every worked solution, and each mark scheme as tick boxes. The
//    summary under the button has the score and a list of links to every question with its result, and takes the focus
//    (it is not a live region as well, so it is read once);
//  - "Try the paper again" asks first, then clears it.
// The same paper may be open in two tabs, so no tab writes back its whole attempt: each action is applied to the attempt
// as it is saved now, and the screen then shows that. A clear raises the saved `round`, so a clock left running in
// another tab stops instead of putting the cleared time back.
// Privacy: the attempt (the options chosen, the answers said to be written, the time left, the marks ticked) is kept in this browser's localStorage only,
// under one key, so a reload does not lose it. Nothing is sent anywhere. Every storage call is wrapped, because storage can
// be blocked. Without JavaScript the page shows every question, option and worked solution, like every book page.
import { isReviewMode } from './book-review.mjs';
import { mixedOptionName } from './book-option-name.mjs';

const STORE_KEY = 'mc-beyond-papers-v1';
const LETTERS = 'ABCDEFGH';
const SAVE_EVERY_SECONDS = 5;

const el = (tag, attrs = {}, ...kids) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const kid of kids) node.append(kid);
  return node;
};

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** "2", "2 and 5", "2, 5 and 6". */
const joinWithAnd = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);

/**
 * The written marks on a paper the student chooses from: only the best `answer` questions count.
 * @param {{ question: string, earned: number, available: number }[]} parts one entry a part; parts of one question count together
 * @param {number} answer how many questions count
 * @returns {{ earned: number, available: number, extra: { question: string, earned: number }[] }} extra: questions with marks that do not count
 */
export function bestQuestionsScore(parts, answer) {
  const byQuestion = new Map();
  for (const { question, earned, available } of parts) {
    const soFar = byQuestion.get(question) ?? { question, earned: 0, available: 0 };
    byQuestion.set(question, { question, earned: soFar.earned + earned, available: soFar.available + available });
  }
  const best = [...byQuestion.values()].sort((a, b) => b.earned - a.earned);
  const counted = best.slice(0, answer);
  return {
    earned: counted.reduce((sum, { earned }) => sum + earned, 0),
    available: counted.reduce((sum, { available }) => sum + available, 0),
    extra: best.slice(answer).filter(({ earned }) => earned > 0).map(({ question, earned }) => ({ question, earned })),
  };
}

/** "12:05" for 725 seconds. */
export function clockText(seconds) {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** "9 minutes 12 seconds" for 552 seconds (the time used, in the summary). */
export function durationText(seconds) {
  const whole = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  if (minutes === 0) return plural(rest, 'second');
  return rest === 0 ? plural(minutes, 'minute') : `${plural(minutes, 'minute')} ${plural(rest, 'second')}`;
}

/**
 * A saved attempt, cleaned: anything that is not exactly what this paper could have saved is dropped.
 * @param {unknown} raw what storage held for this paper
 * @param {{ optionCounts: Record<string, number>, markCounts: Record<string, number>, totalSeconds: number }} paper
 */
export function cleanAttempt(raw, { optionCounts, markCounts, totalSeconds }) {
  const empty = { picks: {}, written: [], left: null, checked: false, marks: {}, timeUsed: null };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty;
  const picks = {};
  for (const [qid, letter] of Object.entries(raw.picks ?? {})) {
    const index = typeof letter === 'string' && letter.length === 1 ? LETTERS.indexOf(letter) : -1;
    if (qid in optionCounts && index >= 0 && index < optionCounts[qid]) picks[qid] = letter;
  }
  const marks = {};
  for (const [qid, ticked] of Object.entries(raw.marks ?? {})) {
    if (!(qid in markCounts) || !Array.isArray(ticked)) continue;
    const kept = [...new Set(ticked.filter((i) => Number.isInteger(i) && i >= 0 && i < markCounts[qid]))].sort((a, b) => a - b);
    if (kept.length) marks[qid] = kept;
  }
  const written = Array.isArray(raw.written) ? [...new Set(raw.written.filter((qid) => typeof qid === 'string' && Object.hasOwn(markCounts, qid)))] : [];
  const left = Number.isInteger(raw.left) && raw.left >= 0 && raw.left <= totalSeconds ? raw.left : null;
  const checked = raw.checked === true;
  const timeUsed = checked && Number.isInteger(raw.timeUsed) && raw.timeUsed >= 0 && raw.timeUsed <= totalSeconds ? raw.timeUsed : null;
  return { picks, written, left, checked, marks, timeUsed };
}

function loadAll() {
  try {
    const data = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch { return {}; }
}

/**
 * The attempt saved for this paper, cleaned, with the number of times it has been cleared; null when storage cannot be read.
 * @param {string} paperId
 * @param {Parameters<typeof cleanAttempt>[1]} paper
 */
function readSaved(paperId, paper) {
  try {
    window.localStorage.getItem(STORE_KEY); // throws when storage is blocked, which loadAll would hide
  } catch { return null; }
  const raw = loadAll()[paperId];
  return { ...cleanAttempt(raw, paper), round: Number.isInteger(raw?.round) && raw.round > 0 ? raw.round : 0 };
}

/** An option's words and formulas in order, for naming it: each is {text} or {drawn, alt} (as book.mjs names its buttons). */
function optionParts(node) {
  return [...node.childNodes].flatMap((child) => {
    if (child.nodeType === Node.TEXT_NODE) return [{ text: child.textContent }];
    if (child.localName === 'math') return [{ drawn: child.textContent, alt: child.getAttribute('alttext') ?? child.textContent }];
    return optionParts(child);
  });
}

function startPaper(main) {
  const paperId = /^[a-z0-9-]{1,60}$/.test(main.dataset.paperId ?? '') ? main.dataset.paperId : null;
  const minutes = Number(main.dataset.paperMinutes);
  if (!paperId || !Number.isInteger(minutes) || minutes < 1) throw new Error('beyond-paper: the page has no paper id or length');
  const totalSeconds = minutes * 60;
  const bestCount = Number(main.dataset.paperAnswer) || null; // a paper to choose from: how many questions count
  const questions = [...main.querySelectorAll('.q')];

  // ---------- the questions ----------
  const items = questions.map((q, index) => {
    const qid = q.dataset.qid ?? `${paperId}-${index + 1}`;
    q.classList.add('q-live', 'paper-q');
    q.setAttribute('role', 'group');
    q.id = q.id || `question-${index + 1}`; // the target of the links in the blanks warning and the results list
    const text = q.querySelector(':scope > .qtext');
    // The whole question: everything written before its options (a list of statements, then the question about them).
    const optionList = q.querySelector(':scope > ul.options');
    const stem = optionList ? [...q.children].slice(0, [...q.children].indexOf(optionList)) : [];
    if (text) {
      text.id = text.id || `paper-qt-${index + 1}`;
      q.setAttribute('aria-labelledby', text.id);
      text.prepend(el('span', { class: 'qnum', 'aria-hidden': 'true', text: q.dataset.question ?? String(index + 1) }));
    }
    // After checking, a word beside the number ("Right", "Not answered"), so colour is never the only signal. Hidden from
    // screen readers, which hear the same in the result line under the options.
    const status = el('span', { class: 'paper-q-status', 'aria-hidden': 'true', hidden: '' });
    text?.querySelector(':scope > .qnum')?.after(status);
    const solution = q.querySelector(':scope > .solution');
    const result = el('div', { class: 'q-feedback paper-result', hidden: '' });
    // A part of a long question is named by its question and label ("2(i)", data-part from scripts/beyond-papers.mjs).
    const item = { q, qid, number: q.dataset.part ?? index + 1, question: q.dataset.question ?? String(index + 1), solution, result, status, type: q.dataset.type };
    item.clearBtn = el('button', { type: 'button', class: 'btn-stuck paper-clear', hidden: '' }, 'Clear my answer', el('span', { class: 'sr-only', text: ` to question ${item.number}` }));
    if (item.type === 'mc') {
      const sources = [...q.querySelectorAll(':scope > ul.options > li')];
      item.correct = LETTERS[sources.findIndex((li) => li.hasAttribute('data-correct'))];
      item.why = Object.fromEntries(sources.map((li, i) => [LETTERS[i], li.dataset.why ?? '']));
      const set = el('fieldset', { class: 'paper-choices' }, el('legend', { class: 'sr-only', text: `Your answer to question ${item.number}` }));
      stem.forEach((node, i) => { node.id = node.id || `paper-stem-${index + 1}-${i + 1}`; });
      if (stem.length) set.setAttribute('aria-describedby', stem.map((node) => node.id).join(' '));
      item.radios = sources.map((li, i) => {
        const radio = el('input', { type: 'radio', name: `paper-${qid}`, value: LETTERS[i] });
        const words = el('span', { class: 'paper-choice-text' });
        words.innerHTML = li.innerHTML;
        if (words.querySelector('math[alttext]')) radio.setAttribute('aria-label', mixedOptionName(optionParts(words)));
        set.append(el('label', { class: 'paper-choice' }, radio, ' ', words));
        radio.addEventListener('change', () => {
          confirmBlanks = false;
          commit((saved) => { if (!saved.checked) saved.picks[qid] = LETTERS[i]; });
        });
        return radio;
      });
      (optionList ?? text ?? q).after(set);
      set.after(item.clearBtn, result);
      item.clearBtn.addEventListener('click', () => {
        item.radios.forEach((radio) => { radio.checked = false; });
        confirmBlanks = false;
        item.radios[0].focus(); // before its button goes, so the focus is never lost
        commit((saved) => { if (!saved.checked) delete saved.picks[qid]; });
      });
    } else {
      item.writtenBox = el('input', { type: 'checkbox' });
      item.writtenBox.addEventListener('change', () => {
        const isWritten = item.writtenBox.checked; // read before the screen is brought up to date
        commit((saved) => {
          if (saved.checked) return;
          saved.written = saved.written.filter((written) => written !== qid);
          if (isWritten) saved.written.push(qid);
        });
      });
      item.writtenLabel = el('label', { class: 'paper-choice paper-written' }, item.writtenBox, el('span', {}, 'I have written my answer', el('span', { class: 'sr-only', text: ` to question ${item.number}` })));
      (q.querySelector(':scope > .qfig, :scope > .qfig-lg') ?? text ?? q).after(
        el('p', { class: 'paper-on-paper', text: 'Write your answer on paper. The mark scheme appears when you check your paper.' }), item.writtenLabel, result);
      item.scheme = [...(solution?.querySelectorAll('ul.markscheme > li') ?? [])];
    }
    return item;
  });
  const optionCounts = Object.fromEntries(items.filter((i) => i.radios).map((i) => [i.qid, i.radios.length]));
  const markCounts = Object.fromEntries(items.filter((i) => i.scheme).map((i) => [i.qid, i.scheme.length]));
  const paper = { optionCounts, markCounts, totalSeconds };
  const emptyAttempt = () => cleanAttempt(null, paper);
  let attempt = readSaved(paperId, paper) ?? { ...emptyAttempt(), round: 0 };
  let confirmBlanks = false;

  // ---------- saving, when the paper may be open in another tab too ----------
  let storedRound = attempt.round; // the round last read from storage or written to it (a refused clear is ahead of it)
  let unsaved = []; // changes the browser refused to save (its storage was full, say): tried again with the next one
  let shown = ''; // what the screen was last painted from
  const answersKey = () => JSON.stringify([attempt.picks, attempt.written, attempt.marks, attempt.checked, attempt.round]);
  /** Bring this tab up to date with what is saved: another tab may have answered, checked or cleared the paper. */
  function sync() {
    const before = attempt;
    const saved = readSaved(paperId, paper);
    if (!saved) return;
    const isCleared = saved.round !== storedRound;
    storedRound = saved.round;
    const focused = document.activeElement;
    if (isCleared) unsaved = []; // what was cleared is not tried again
    for (const change of unsaved) change(saved);
    attempt = saved;
    // A warning about blank questions is out of date once another tab has changed the answers.
    if (confirmBlanks && (isCleared || JSON.stringify(attempt.picks) !== JSON.stringify(before.picks))) {
      confirmBlanks = false;
      summary.replaceChildren();
    }
    if (deadline !== null && (isCleared || (attempt.checked && !before.checked))) haltClock();
    if (answersKey() !== shown) paintAnswers();
    if (deadline === null && (isCleared || attempt.left !== before.left || attempt.checked !== before.checked)) {
      showSavedTimer();
      timerStatus.textContent = ''; // "Paused with 29:00 left" is out of date; the clock itself shows the time
    }
    if (isCleared) {
      const words = 'This paper was cleared in another tab.';
      summary.replaceChildren(el('p', { text: words }));
      resetTimerWords();
      elsewhereNote.textContent = words; // for those who see the page: by the timer, near the top
      say(words);
    }
    keepFocus(focused);
  }
  /** What another tab did may have moved, hidden or disabled the control that had the focus: do not let it drop silently. */
  function keepFocus(focused) {
    if (!focused || focused === document.body || !main.contains(focused) && focused.isConnected) return;
    const isEmptiedSummary = focused === summary && !summary.childElementCount; // still there, with nothing in it
    if (focused.isConnected && !focused.disabled && focused.getClientRects().length && !isEmptiedSummary) {
      if (document.activeElement !== focused) focused.focus({ preventScroll: true });
    } else {
      // The summary, unless it has nothing to say (an unchecked paper): then the count of answers in the bar.
      (summary.childElementCount ? summary : barWords).focus({ preventScroll: true });
    }
  }
  /**
   * Say something to a screen reader. The words are put in a moment after the screen has changed, so they are not lost in
   * that change (nor in the focus moving), and the region is emptied first, so the same words are said a second time.
   */
  function say(words) {
    announcer.textContent = '';
    window.setTimeout(() => { announcer.textContent = words; }, 100);
  }
  /** Apply one thing the student has done to the attempt as it is saved now, never writing back what this tab was showing. */
  function commit(change) {
    elsewhereNote.textContent = ''; // the student has moved on from what another tab did
    announcer.textContent = '';
    sync();
    change(attempt);
    try {
      const all = loadAll();
      all[paperId] = attempt;
      window.localStorage.setItem(STORE_KEY, JSON.stringify(all));
      storedRound = attempt.round;
      unsaved = [];
    } catch { unsaved.push(change); /* storage unavailable or full: the attempt lasts until the page closes */ }
    if (answersKey() !== shown) paintAnswers();
  }

  // ---------- what has been answered ----------
  // A link to each question, filled in when it is answered, and the count in the bar. Not live regions: a screen reader
  // hears the choice it has made, and reads these when asked.
  const progress = el('p', { class: 'paper-progress' });
  for (const item of items) item.link = el('a', { href: `#${item.q.id}`, text: String(item.number) });
  const strip = el('nav', { class: 'paper-strip', 'aria-label': 'Questions on this paper' }, el('ul', {}, ...items.map((item) => el('li', {}, item.link))));
  const isAnswered = (item) => (item.radios ? Boolean(attempt.picks[item.qid]) : attempt.written.includes(item.qid));
  function showAnswered() {
    for (const item of items) {
      const answered = isAnswered(item);
      item.link.classList.toggle('is-answered', answered);
      item.link.setAttribute('aria-label', `Go to question ${item.number}${answered ? ', answered' : ''}`);
      item.clearBtn.hidden = !item.radios || !answered || attempt.checked;
      if (item.writtenLabel) item.writtenLabel.hidden = attempt.checked;
    }
    progress.textContent = `Answered ${items.filter(isAnswered).length} of ${items.length}`;
    strip.hidden = attempt.checked;
  }

  // ---------- the timer ----------
  const timerBox = main.querySelector('[data-paper-timer]');
  const startBtn = el('button', { type: 'button', class: 'btn-check', text: `Start the ${minutes}-minute timer` });
  const pauseBtn = el('button', { type: 'button', class: 'btn-stuck', text: 'Pause', hidden: '' });
  const hideBtn = el('button', { type: 'button', class: 'btn-stuck', text: 'Hide the clock', hidden: '' });
  // The clock is not a live region: a screen reader reads it when asked, and is never interrupted by it.
  const clock = el('p', { class: 'paper-clock', role: 'timer', 'aria-live': 'off', hidden: '' });
  const timerStatus = el('p', { class: 'paper-timer-status', role: 'status', 'aria-live': 'polite' });
  // The slim bar that sticks to the top of the screen over the questions: the count of answers and, once the timer has been
  // started, the clock and the Pause (or Carry on) button. It is its own row in the page, after the strip of questions.
  const startHome = el('div', { class: 'paper-timer-controls' }, startBtn, hideBtn);
  const barWords = el('div', { class: 'paper-bar-words', tabindex: '-1' }, progress, clock);
  const bar = el('div', { class: 'paper-timer-bar' }, barWords, pauseBtn);
  // For what another tab did. On the page from the start and never hidden, unlike the timer box and the bar.
  const announcer = el('p', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
  main.append(announcer);
  const elsewhereNote = el('p', { class: 'paper-elsewhere' }); // not live: the announcer says it
  timerBox?.append(startHome, timerStatus, elsewhereNote);
  timerBox?.after(strip, bar);
  // The page's scroll padding is the bar's height, so a focused answer or a linked question never stops underneath it.
  const root = document.documentElement;
  new ResizeObserver(() => root.style.setProperty('--paper-bar-height', `${bar.offsetHeight}px`)).observe(bar);
  let deadline = null; // the time the clock reaches zero, while it runs
  let ticker = null;
  let lastSaved = 0;
  const secondsLeft = () => (deadline === null ? (attempt.left ?? totalSeconds) : Math.max(0, Math.round((deadline - Date.now()) / 1000)));
  const paint = () => { clock.textContent = secondsLeft() > 0 ? `${clockText(secondsLeft())} left of ${minutes} min` : 'Time is up'; };
  /** Keep the time left, unless the paper has since been cleared or checked. Time used in another tab is never given back. */
  function saveTime(left) {
    const { round } = attempt;
    commit((saved) => {
      if (saved.round === round && !saved.checked) saved.left = saved.left === null ? left : Math.min(saved.left, left);
    });
  }
  function haltClock() {
    window.clearInterval(ticker);
    ticker = null;
    deadline = null;
  }
  function stopTicking() {
    const left = deadline === null ? null : secondsLeft();
    haltClock();
    if (left !== null) saveTime(left);
  }
  function tick() {
    paint();
    const left = secondsLeft();
    if (Math.abs(lastSaved - left) >= SAVE_EVERY_SECONDS) {
      lastSaved = left;
      saveTime(left);
      if (deadline === null) return; // cleared or checked in another tab
    }
    if (left <= 0) {
      stopTicking();
      if (attempt.checked) return;
      // The Pause button goes. If it had the focus, the words beside it take it, and the page does not move: a student who
      // started the timer by mouse still has the focus there while writing further down.
      if (document.activeElement === pauseBtn) barWords.focus({ preventScroll: true });
      pauseBtn.hidden = true;
      timerStatus.textContent = 'Time is up. Finish the line you are writing, then check your paper. You can still change your answers.';
    }
  }
  function run() {
    deadline = Date.now() + secondsLeft() * 1000;
    lastSaved = secondsLeft();
    ticker = window.setInterval(tick, 1000);
    paint();
  }
  // The timer's buttons after a reload, a pause or a check: start, carry on, or nothing left to run.
  function showTimerAt(state) {
    const left = attempt.left ?? totalSeconds;
    const checked = state === 'checked'; // the paper is over: the bar and the timer box go
    const started = state === 'running' || state === 'paused';
    // Started: Carry on sits in the bar beside the clock; not yet started, Start sits in the timer box.
    if (started && startBtn.parentNode !== bar) bar.append(startBtn);
    if (!started && startBtn.parentNode !== startHome) startHome.prepend(startBtn);
    bar.hidden = checked;
    if (timerBox) timerBox.hidden = checked;
    root.classList.toggle('has-paper-bar', !checked);
    clock.hidden = !started || hideBtn.dataset.hidden === '1';
    startBtn.hidden = state === 'running' || left <= 0;
    // On a phone the bar shows only "Carry on"; the rest of the button's name is still read out.
    startBtn.replaceChildren(...(started ? ['Carry on', el('span', { class: 'paper-wide-words', text: ' with the timer' })] : [`Start the ${minutes}-minute timer`]));
    pauseBtn.hidden = state !== 'running';
    hideBtn.hidden = !started;
    paint();
  }
  function showSavedTimer() {
    showTimerAt(attempt.checked ? 'checked' : attempt.left === null ? 'new' : 'paused');
  }
  function resetTimerWords() {
    timerStatus.textContent = '';
    hideBtn.dataset.hidden = '';
    hideBtn.textContent = 'Hide the clock';
    if (deadline === null) showSavedTimer();
  }
  startBtn.addEventListener('click', () => {
    sync(); // carry on from the newest time
    if (attempt.checked) return;
    const resumed = (attempt.left ?? totalSeconds) < totalSeconds;
    run();
    showTimerAt('running');
    timerStatus.textContent = resumed ? `Carrying on. ${clockText(secondsLeft())} left.` : `Timer started: ${plural(minutes, 'minute')}.`;
    pauseBtn.focus();
  });
  pauseBtn.addEventListener('click', () => {
    stopTicking();
    showTimerAt('paused');
    timerStatus.textContent = `Paused with ${clockText(secondsLeft())} left. The clock is stopped.`;
    startBtn.focus();
  });
  hideBtn.addEventListener('click', () => {
    const hiding = hideBtn.dataset.hidden !== '1';
    hideBtn.dataset.hidden = hiding ? '1' : '';
    clock.hidden = hiding;
    hideBtn.textContent = hiding ? 'Show the clock' : 'Hide the clock';
  });
  // Leaving the page pauses the timer and keeps the time left, so no time is lost while the page is closed: a reload, or
  // coming back with the browser's Back button, finds it paused.
  window.addEventListener('pagehide', () => {
    if (deadline === null) return;
    stopTicking();
    showTimerAt('paused');
    timerStatus.textContent = `The timer is paused with ${clockText(secondsLeft())} left.`;
  });

  // ---------- checking the paper ----------
  const checkBox = main.querySelector('[data-paper-check]');
  const checkBtn = el('button', { type: 'button', class: 'btn-check', text: 'Check my paper' });
  const againBtn = el('button', { type: 'button', class: 'btn-stuck', text: 'Try the paper again', hidden: '' });
  const clearAllBtn = el('button', { type: 'button', class: 'btn-stuck', text: 'Clear the whole paper' });
  // Not a live region: it takes the focus when it changes, so it is read once, and its links can be followed from there.
  const summary = el('div', { class: 'paper-summary', tabindex: '-1' });
  checkBox?.append(el('div', { class: 'paper-timer-controls' }, checkBtn, clearAllBtn, againBtn), summary);

  /** The sentence with the marks ticked so far, or null on a paper with no written questions. */
  function writtenMarksLine() {
    const parts = items.filter((i) => i.scheme?.length).map((i) => ({ question: i.question, earned: attempt.marks[i.qid]?.length ?? 0, available: i.scheme.length }));
    if (parts.length === 0) return null;
    const { earned, available, extra } = bestQuestionsScore(parts, bestCount ?? parts.length);
    const start = 'Written answers: tick each mark you earned in the mark scheme under each question.';
    if (!bestCount) return `${start} Marks so far: ${earned} of ${available}.`;
    const names = joinWithAnd(extra.map(({ question }) => question).sort((a, b) => Number(a) - Number(b)));
    const extraMarks = extra.reduce((sum, { earned: marks }) => sum + marks, 0);
    const extraLine = extra.length === 0 ? '' : extra.length === 1
      ? ` Question ${names} is extra practice: its marks (${extraMarks}) are not in that total.`
      : ` Questions ${names} are extra practice: their marks (${extraMarks} in all) are not in that total.`;
    return `${start} Your best ${NUMBER_WORDS[bestCount] ?? bestCount} count: ${earned} of ${available}.${extraLine}`;
  }
  function writeSummary(timeUsed) {
    const choice = items.filter((i) => i.radios);
    const right = choice.filter((i) => attempt.picks[i.qid] === i.correct).length;
    const lines = [];
    const writtenLine = writtenMarksLine();
    if (choice.length) lines.push(`You scored ${right} out of ${choice.length} on the multiple-choice questions.`);
    if (writtenLine) lines.push(writtenLine);
    if (choice.length && writtenLine) lines.push('The multiple-choice score and the written marks are counted separately, because the real tests mark them differently.');
    const jump = el('ul', { class: 'paper-jump', 'aria-label': 'Each question and how it went' },
      ...items.map((item) => el('li', {}, el('a', { href: `#${item.q.id}`, text: `${item.number} ${resultWord(item).toLowerCase()}` }))));
    const after = [];
    if (timeUsed !== null) after.push(`You used ${durationText(timeUsed)} of the ${plural(minutes, 'minute')}.`);
    after.push('Read the worked solution to every question, including the ones you got right: each names the habit it uses and links back to the course.');
    after.push('Remember that these were made-up sample questions: use the real past papers for real practice.');
    summary.replaceChildren(...lines.map((line) => el('p', { text: line })), jump, ...after.map((line) => el('p', { text: line })));
  }
  /** One word for how a question went: Right, Wrong, Not answered, or Mark it (a written answer). */
  function resultWord(item) {
    if (!item.radios) return 'Mark it';
    const picked = attempt.picks[item.qid];
    if (!picked) return 'Not answered';
    return picked === item.correct ? 'Right' : 'Wrong';
  }
  function addTickBoxes(item) {
    if (!item.scheme?.length || item.solution.querySelector('.mark-box')) return;
    const tally = el('p', { class: 'mark-total', role: 'status', 'aria-live': 'polite' });
    const update = (box, i) => {
      const isTicked = box.checked; // read before the screen is brought up to date
      const { round } = attempt;
      commit((saved) => {
        if (!saved.checked || saved.round !== round) return;
        const ticked = new Set(saved.marks[item.qid]);
        if (isTicked) ticked.add(i); else ticked.delete(i);
        if (ticked.size) saved.marks[item.qid] = [...ticked].sort((a, b) => a - b); else delete saved.marks[item.qid];
      });
    };
    item.boxes = item.scheme.map((li, i) => {
      const box = el('input', { type: 'checkbox', class: 'mark-box', 'aria-label': `Question ${item.number}: I earned mark ${i + 1} of ${item.scheme.length}` });
      box.addEventListener('change', () => update(box, i));
      li.prepend(box, ' ');
      return box;
    });
    item.solution.append(tally);
  }
  /** The ticks and their count, as saved. The count is a live region, so it is only rewritten when it changes. */
  function showTicks(item) {
    if (!item.boxes) return;
    item.boxes.forEach((box, i) => { box.checked = attempt.marks[item.qid]?.includes(i) ?? false; });
    const tally = item.solution.querySelector('.mark-total');
    const words = `Marks: ${attempt.marks[item.qid]?.length ?? 0} of ${item.scheme.length}.`;
    if (tally.textContent !== words) tally.textContent = words;
  }
  function showResults() {
    for (const item of items) {
      item.solution?.classList.add('open');
      item.result.hidden = false;
      if (item.radios) {
        const picked = attempt.picks[item.qid];
        item.radios.forEach((radio) => {
          radio.disabled = true;
          const label = radio.closest('label');
          label.classList.toggle('is-right', radio.value === item.correct);
          label.classList.toggle('is-wrong', radio.value === picked && picked !== item.correct);
        });
        if (picked === item.correct) {
          item.result.className = 'q-feedback paper-result ok';
          item.result.replaceChildren(el('p', { text: `Right: ${item.correct}.` }));
        } else {
          item.result.className = 'q-feedback paper-result oops';
          item.result.replaceChildren(...(picked
            ? [el('p', { text: `Your answer was ${picked}. The answer is ${item.correct}.` }), el('p', { class: 'paper-slip', text: `How ${picked} happens: ${item.why[picked]}` })]
            : [el('p', { text: `Not answered. The answer is ${item.correct}.` })]));
        }
      } else {
        item.result.className = 'q-feedback paper-result';
        item.result.replaceChildren(el('p', { text: 'Compare your written answer with the mark scheme, and tick each mark you earned.' }));
        addTickBoxes(item);
        showTicks(item);
      }
      const word = resultWord(item);
      item.status.textContent = word;
      item.status.className = `paper-q-status ${{ Right: 'is-right', Wrong: 'is-wrong', 'Not answered': 'is-blank', 'Mark it': 'is-mark' }[word]}`;
      item.status.hidden = false;
    }
    checkBtn.hidden = true;
    clearAllBtn.hidden = true;
    againBtn.hidden = false;
    showAnswered();
  }
  checkBtn.addEventListener('click', () => {
    sync();
    if (attempt.checked) { summary.focus(); return; } // checked in another tab: the results are now showing here
    // The unanswered items themselves (not their numbers): a part's number can be a label such as "2(i)".
    const blanks = items.filter((i) => i.radios && !attempt.picks[i.qid]);
    if (blanks.length && !confirmBlanks) {
      confirmBlanks = true;
      // Each question number is a link to that question.
      const link = (item) => el('a', { href: `#${item.q.id}`, text: String(item.number) });
      const which = [blanks.length === 1 ? 'question ' : 'questions '];
      blanks.forEach((item, i) => {
        if (i > 0) which.push(i === blanks.length - 1 ? ' and ' : ', ');
        which.push(link(item));
      });
      summary.replaceChildren(
        el('p', {}, 'You have not answered ', ...which, '. A blank scores nothing and a guess may score, so have a go.'),
        el('p', { text: 'Press "Check my paper" again to check it as it is.' }),
      );
      summary.focus();
      return;
    }
    const timerWasUsed = attempt.left !== null || deadline !== null;
    const { round } = attempt;
    if (deadline !== null) stopTicking();
    commit((saved) => {
      if (saved.round !== round || saved.checked) return;
      saved.checked = true;
      saved.timeUsed = timerWasUsed ? totalSeconds - (saved.left ?? totalSeconds) : null;
    });
    if (!attempt.checked) return; // cleared in another tab in the meantime
    timerStatus.textContent = '';
    showTimerAt('checked');
    summary.focus();
  });
  /** Show the questions unmarked, as on a fresh or unfinished paper. */
  function hideResults() {
    for (const item of items) {
      item.solution?.classList.remove('open');
      item.result.hidden = true;
      item.result.replaceChildren();
      item.status.hidden = true;
      item.status.textContent = '';
      item.radios?.forEach((radio) => {
        radio.disabled = false;
        radio.closest('label').classList.remove('is-right', 'is-wrong');
      });
      showTicks(item);
    }
    checkBtn.hidden = false;
    clearAllBtn.hidden = false;
    againBtn.hidden = true;
  }
  /** Make the whole screen (but not the timer) show the attempt. */
  function paintAnswers() {
    const wasShowingResults = !againBtn.hidden;
    shown = answersKey();
    for (const item of items) {
      item.radios?.forEach((radio) => { radio.checked = radio.value === attempt.picks[item.qid]; });
      if (item.writtenBox) item.writtenBox.checked = attempt.written.includes(item.qid);
    }
    if (attempt.checked) {
      showResults();
      writeSummary(attempt.timeUsed);
    } else {
      hideResults();
      if (wasShowingResults) summary.replaceChildren();
      showAnswered();
    }
  }
  /** Clear the paper, before or after it is checked, once the student has confirmed it. */
  function clearPaper() {
    // The same plain confirm the book's "Clear my progress" button uses.
    if (!window.confirm('Clear your answers, marks and time on this paper, and start again?')) return;
    haltClock();
    confirmBlanks = false;
    commit((saved) => { Object.assign(saved, emptyAttempt(), { round: saved.round + 1 }); });
    summary.replaceChildren(el('p', { text: 'The paper is clear. Your answers and the timer have been reset.' }));
    resetTimerWords();
    (items[0]?.radios?.[0] ?? items[0]?.writtenBox ?? startBtn).focus();
  }
  againBtn.addEventListener('click', clearPaper);
  clearAllBtn.addEventListener('click', clearPaper);

  // ---------- coming back to a paper ----------
  paintAnswers();
  showSavedTimer();
  if (!attempt.checked && attempt.left !== null && attempt.left > 0) timerStatus.textContent = `The timer is paused with ${clockText(attempt.left)} left.`;
  // What another tab does to this paper shows here too. A page brought back by the Back button missed those events.
  window.addEventListener('storage', (event) => { if (event.key === STORE_KEY || event.key === null) sync(); });
  window.addEventListener('pageshow', (event) => { if (event.persisted) sync(); });
}

// No document: a unit test has imported the module for its exported functions.
const main = typeof document === 'undefined' ? null : document.querySelector('main[data-paper-kind="open"]');
if (main && !isReviewMode(window.location.search)) {
  try {
    startPaper(main);
  } catch (error) {
    // If anything goes wrong, fall back to the plain page: every option and worked solution visible.
    document.documentElement.classList.remove('js');
    console.error('beyond-paper.mjs failed; showing the static page.', error);
  }
}
