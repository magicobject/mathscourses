// A Beyond A-level practice paper in exam conditions (main[data-paper-kind="open"]; docs/beyond-papers-authoring.md).
// Only these pages load this module. book.mjs leaves their questions alone, and this module gives them exam behaviour:
//  - a multiple-choice question is a set of radio buttons: choose an option, change your mind, no feedback;
//  - a written question (data-type="show") is answered on paper;
//  - an optional timer: start, pause, carry on, hide the clock. Once started, the clock and its Pause button sit in a slim
//    bar that stays at the top of the screen while the questions scroll (in its own row, so it never sits on an option
//    until the page scrolls under it). It never stops the student working, and it announces only what they did (started,
//    paused, carried on) and the end of the time, never the ticking seconds;
//  - "Check my paper" warns once about unanswered questions (each a link to its question), then marks every
//    multiple-choice answer at once: a word beside each question number (Right, Wrong, Not answered), the right answer,
//    the slip behind a wrong one in its own sentence, every worked solution, and each mark scheme as tick boxes. The
//    summary under the button has the score and a list of links to every question with its result, and takes the focus
//    (it is not a live region as well, so it is read once);
//  - "Try the paper again" asks first, then clears it.
// Privacy: the attempt (the options chosen, the time left, the marks ticked) is kept in this browser's localStorage only,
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
  const empty = { picks: {}, left: null, checked: false, marks: {}, timeUsed: null };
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
  const left = Number.isInteger(raw.left) && raw.left >= 0 && raw.left <= totalSeconds ? raw.left : null;
  const checked = raw.checked === true;
  const timeUsed = checked && Number.isInteger(raw.timeUsed) && raw.timeUsed >= 0 && raw.timeUsed <= totalSeconds ? raw.timeUsed : null;
  return { picks, left, checked, marks, timeUsed };
}

function loadAll() {
  try {
    const data = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch { return {}; }
}

function saveAttempt(paperId, attempt) {
  try {
    const all = loadAll();
    all[paperId] = attempt;
    window.localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch { /* storage unavailable: the attempt lasts until the page closes */ }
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
  const questions = [...main.querySelectorAll('.q')];

  // ---------- the questions ----------
  const items = questions.map((q, index) => {
    const qid = q.dataset.qid ?? `${paperId}-${index + 1}`;
    q.classList.add('q-live', 'paper-q');
    q.setAttribute('role', 'group');
    q.id = q.id || `question-${index + 1}`; // the target of the links in the blanks warning and the results list
    const text = q.querySelector(':scope > .qtext');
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
    const item = { q, qid, number: q.dataset.part ?? index + 1, solution, result, status, type: q.dataset.type };
    if (item.type === 'mc') {
      const sources = [...q.querySelectorAll(':scope > ul.options > li')];
      item.correct = LETTERS[sources.findIndex((li) => li.hasAttribute('data-correct'))];
      item.why = Object.fromEntries(sources.map((li, i) => [LETTERS[i], li.dataset.why ?? '']));
      const set = el('fieldset', { class: 'paper-choices' }, el('legend', { class: 'sr-only', text: `Your answer to question ${index + 1}` }));
      if (text) set.setAttribute('aria-describedby', text.id);
      item.radios = sources.map((li, i) => {
        const radio = el('input', { type: 'radio', name: `paper-${qid}`, value: LETTERS[i] });
        const words = el('span', { class: 'paper-choice-text' });
        words.innerHTML = li.innerHTML;
        if (words.querySelector('math[alttext]')) radio.setAttribute('aria-label', mixedOptionName(optionParts(words)));
        set.append(el('label', { class: 'paper-choice' }, radio, ' ', words));
        radio.addEventListener('change', () => {
          attempt.picks[qid] = LETTERS[i];
          confirmBlanks = false;
          saveAttempt(paperId, attempt);
        });
        return radio;
      });
      (q.querySelector(':scope > ul.options') ?? text ?? q).after(set);
      set.after(result);
    } else {
      (q.querySelector(':scope > .qfig, :scope > .qfig-lg') ?? text ?? q).after(el('p', { class: 'paper-on-paper', text: 'Write your answer on paper. The mark scheme appears when you check your paper.' }), result);
      item.scheme = [...(solution?.querySelectorAll('ul.markscheme > li') ?? [])];
    }
    return item;
  });
  const optionCounts = Object.fromEntries(items.filter((i) => i.radios).map((i) => [i.qid, i.radios.length]));
  const markCounts = Object.fromEntries(items.filter((i) => i.scheme).map((i) => [i.qid, i.scheme.length]));
  let attempt = cleanAttempt(loadAll()[paperId], { optionCounts, markCounts, totalSeconds });
  let confirmBlanks = false;

  // ---------- the timer ----------
  const timerBox = main.querySelector('[data-paper-timer]');
  const startBtn = el('button', { type: 'button', class: 'btn-check', text: `Start the ${minutes}-minute timer` });
  const pauseBtn = el('button', { type: 'button', class: 'btn-stuck', text: 'Pause', hidden: '' });
  const hideBtn = el('button', { type: 'button', class: 'btn-stuck', text: 'Hide the clock', hidden: '' });
  // The clock is not a live region: a screen reader reads it when asked, and is never interrupted by it.
  const clock = el('p', { class: 'paper-clock', role: 'timer', 'aria-live': 'off', hidden: '' });
  const timerStatus = el('p', { class: 'paper-timer-status', role: 'status', 'aria-live': 'polite' });
  // Once the timer has been started, the clock and the Pause (or Carry on) button move into a slim bar that sticks to the
  // top of the screen over the questions. It is its own row in the page, after the timer box.
  const startHome = el('div', { class: 'paper-timer-controls' }, startBtn, hideBtn);
  const bar = el('div', { class: 'paper-timer-bar', hidden: '' }, clock, pauseBtn);
  timerBox?.append(startHome, timerStatus);
  timerBox?.after(bar);
  let deadline = null; // the time the clock reaches zero, while it runs
  let ticker = null;
  let lastSaved = 0;
  const secondsLeft = () => (deadline === null ? (attempt.left ?? totalSeconds) : Math.max(0, Math.round((deadline - Date.now()) / 1000)));
  const paint = () => { clock.textContent = secondsLeft() > 0 ? `Time left: ${clockText(secondsLeft())}` : 'Time is up'; };
  function stopTicking() {
    window.clearInterval(ticker);
    ticker = null;
    if (deadline !== null) attempt.left = secondsLeft();
    deadline = null;
    saveAttempt(paperId, attempt);
  }
  function tick() {
    paint();
    const left = secondsLeft();
    if (Math.abs(lastSaved - left) >= SAVE_EVERY_SECONDS) {
      attempt.left = left;
      lastSaved = left;
      saveAttempt(paperId, attempt);
    }
    if (left <= 0) {
      stopTicking();
      attempt.left = 0;
      saveAttempt(paperId, attempt);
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
    const unused = attempt.left === null && deadline === null;
    const started = state !== 'new' && !(state === 'checked' && unused);
    // Started: Carry on sits in the bar beside the clock; not yet started, Start sits in the timer box.
    if (started && startBtn.parentNode !== bar) bar.append(startBtn);
    if (!started && startBtn.parentNode !== startHome) startHome.prepend(startBtn);
    bar.hidden = !started;
    main.classList.toggle('paper-timing', started);
    clock.hidden = !started || hideBtn.dataset.hidden === '1';
    startBtn.hidden = state === 'running' || state === 'checked' || left <= 0;
    startBtn.textContent = left < totalSeconds && left > 0 ? 'Carry on with the timer' : `Start the ${minutes}-minute timer`;
    pauseBtn.hidden = state !== 'running';
    hideBtn.hidden = !started;
    paint();
  }
  startBtn.addEventListener('click', () => {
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
  // Not a live region: it takes the focus when it changes, so it is read once, and its links can be followed from there.
  const summary = el('div', { class: 'paper-summary', tabindex: '-1' });
  checkBox?.append(el('div', { class: 'paper-timer-controls' }, checkBtn, againBtn), summary);

  function markTotals() {
    const written = items.filter((i) => i.scheme?.length);
    const earned = written.reduce((n, i) => n + (attempt.marks[i.qid]?.length ?? 0), 0);
    const total = written.reduce((n, i) => n + i.scheme.length, 0);
    return { written, earned, total };
  }
  function writeSummary(timeUsed) {
    const choice = items.filter((i) => i.radios);
    const right = choice.filter((i) => attempt.picks[i.qid] === i.correct).length;
    const lines = [];
    if (choice.length) lines.push(`You scored ${right} out of ${choice.length} on the multiple-choice questions.`);
    const { written, earned, total } = markTotals();
    if (written.length) lines.push(`Written answers: tick each mark you earned in the mark schemes below. Marks so far: ${earned} of ${total}.`);
    if (choice.length && written.length) lines.push('The multiple-choice score and the written marks are counted separately, because the real tests mark them differently.');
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
    const update = () => {
      const ticked = item.boxes.map((box, i) => (box.checked ? i : -1)).filter((i) => i >= 0);
      if (ticked.length) attempt.marks[item.qid] = ticked; else delete attempt.marks[item.qid];
      saveAttempt(paperId, attempt);
      tally.textContent = `Marks: ${ticked.length} of ${item.scheme.length}.`;
      const { earned, total } = markTotals();
      const line = [...summary.querySelectorAll('p')].find((p) => p.textContent.startsWith('Written answers'));
      if (line) line.textContent = `Written answers: tick each mark you earned in the mark schemes below. Marks so far: ${earned} of ${total}.`;
    };
    item.boxes = item.scheme.map((li, i) => {
      const box = el('input', { type: 'checkbox', class: 'mark-box', 'aria-label': `Question ${item.number}: I earned mark ${i + 1} of ${item.scheme.length}` });
      box.checked = attempt.marks[item.qid]?.includes(i) ?? false;
      box.addEventListener('change', update);
      li.prepend(box, ' ');
      return box;
    });
    item.solution.append(tally);
    tally.textContent = `Marks: ${attempt.marks[item.qid]?.length ?? 0} of ${item.scheme.length}.`;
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
      }
      const word = resultWord(item);
      item.status.textContent = word;
      item.status.className = `paper-q-status ${{ Right: 'is-right', Wrong: 'is-wrong', 'Not answered': 'is-blank', 'Mark it': 'is-mark' }[word]}`;
      item.status.hidden = false;
    }
    checkBtn.hidden = true;
    againBtn.hidden = false;
  }
  checkBtn.addEventListener('click', () => {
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
    if (deadline !== null) stopTicking();
    const timeUsed = timerWasUsed ? totalSeconds - (attempt.left ?? totalSeconds) : null;
    attempt.checked = true;
    attempt.timeUsed = timeUsed;
    saveAttempt(paperId, attempt);
    showTimerAt('checked');
    showResults();
    writeSummary(timeUsed);
    summary.focus();
  });
  againBtn.addEventListener('click', () => {
    // The same plain confirm the book's "Clear my progress" button uses.
    if (!window.confirm('Clear your answers, marks and time on this paper, and start again?')) return;
    if (deadline !== null) stopTicking();
    attempt = { picks: {}, left: null, checked: false, marks: {}, timeUsed: null };
    confirmBlanks = false;
    saveAttempt(paperId, attempt);
    for (const item of items) {
      item.solution?.classList.remove('open');
      item.result.hidden = true;
      item.result.replaceChildren();
      item.status.hidden = true;
      item.status.textContent = '';
      item.radios?.forEach((radio) => {
        radio.disabled = false;
        radio.checked = false;
        radio.closest('label').classList.remove('is-right', 'is-wrong');
      });
      item.boxes?.forEach((box) => { box.checked = false; });
      item.solution?.querySelector('.mark-total')?.replaceChildren(`Marks: 0 of ${item.scheme?.length ?? 0}.`);
    }
    summary.replaceChildren(el('p', { text: 'The paper is clear. Your answers and the timer have been reset.' }));
    checkBtn.hidden = false;
    againBtn.hidden = true;
    timerStatus.textContent = '';
    hideBtn.dataset.hidden = '';
    hideBtn.textContent = 'Hide the clock';
    showTimerAt('new');
    (items[0]?.radios?.[0] ?? startBtn).focus();
  });

  // ---------- coming back to a paper ----------
  for (const item of items) {
    const picked = attempt.picks[item.qid];
    if (picked && item.radios) item.radios[LETTERS.indexOf(picked)].checked = true;
  }
  if (attempt.checked) {
    showTimerAt('checked');
    showResults();
    writeSummary(attempt.timeUsed);
  } else {
    showTimerAt(attempt.left === null ? 'new' : 'paused');
    if (attempt.left !== null && attempt.left > 0) timerStatus.textContent = `The timer is paused with ${clockText(attempt.left)} left.`;
  }
}

const main = document.querySelector('main[data-paper-kind="open"]');
if (main && !isReviewMode(window.location.search)) {
  try {
    startPaper(main);
  } catch (error) {
    // If anything goes wrong, fall back to the plain page: every option and worked solution visible.
    document.documentElement.classList.remove('js');
    console.error('beyond-paper.mjs failed; showing the static page.', error);
  }
}
