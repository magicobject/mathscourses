// Interactive layer for the GCSE course. The pages read fine without it (hints
// and answers simply show in full); this upgrades each question with an answer
// box, a "Help, I'm stuck!" ladder, specific feedback and saved ticks.
//
// Privacy: progress lives in this browser's localStorage only. Nothing is sent
// anywhere, and every storage call is wrapped because storage can be blocked.
import { matches, rightValueWrongForm, splitList, diagnose, feedbackFor, feedbackOrDefault, decimalCommaTip, hasNonLinearBracket, hasSquaredBracket, squaredBracketMessage, questionOptions, parseAnswerMode, complexNearly, complexNudge, matrixNearly, matrixNudge, matrixCellStates, modArgNearly, modArgNudge, modArgOptions } from './book-answer.mjs';
import { boxWideContent } from './wide-boxes.mjs';
import { createMatrixGrid } from './book-matrix-grid.mjs';
import { mathOptionName, mixedOptionName } from './book-option-name.mjs';
import { review, isDue, sanitize } from './book-queue.mjs';
import { untouchedView, packView, unpackView, cleanViews } from './book-answer-state.mjs';
import { rankVoice, bestVoice, voiceLabel } from './book-voice.mjs';
import { splitSentences } from './book-speech.mjs';
import { unitText, playClip, stopClip } from './book-audio.mjs';
import { enhanceFaded } from './book-blanks.mjs';
import { calcAllowed, layoutFor, createCalculator, usesPageCalculator } from './book-calc.mjs';
import { parseRanges, rangeBanner } from './book-ranges.mjs';
import { isReviewMode, annotateForReview, startReviewMode } from './book-review.mjs';
import { ks2Praise, ks2StretchPraise, ks2Nudge, ks2OpensClue, ks2PartEnding, ks1Praise, ks1Nudge, ks1OpensClue, routeTo, KS1_HERE_IS_WHY, KS1_STILL_STUCK } from './book-praise.mjs';
import { startExplain, clearNotesStore } from './book-explain.mjs';

const REVIEW = isReviewMode(window.location.search);

// One script serves every book. A page says which book it belongs to (data-book-id, default "gcse") and whether
// it has voice output (data-audio="off" means none at all). Each book keeps its own saved progress.
const BOOK_ID = /^[a-z0-9-]{1,20}$/.test(document.querySelector('main.book')?.dataset.bookId ?? '') ? document.querySelector('main.book').dataset.bookId : 'gcse';
const NO_AUDIO = document.querySelector('main.book')?.dataset.audio === 'off';
const STORE_KEY = `mc-${BOOK_ID}-v1`;
const CHEERS = ['Yes!', 'Spot on.', 'Nailed it.', 'Correct.', 'That is it.', 'Right, nice work.'];
const NUDGES = [
  'Not this one yet. Have another go.',
  'Not yet. A clue is there if you want one.',
  'A clue might help. Or write down what you know so far: that often shows what is wrong.',
];

// ---------- saved progress ----------

const emptyStore = () => ({ done: {}, ticks: {}, days: [], rq: {}, diag: [], marks: {}, view: {} });

/** The progress saved on this device, or null when it cannot be read. */
function load() {
  try { return parseStore(window.localStorage.getItem(STORE_KEY)); } catch { return null; /* storage unavailable */ }
}

/** Saved progress from its text, or null when the text is damaged. */
function parseStore(raw) {
  try {
    const data = raw ? JSON.parse(raw) : null;
    const plain = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
    if (data && typeof data === 'object') return { done: plain(data.done), ticks: plain(data.ticks), days: Array.isArray(data.days) ? data.days : [], rq: sanitize(data.rq), diag: Array.isArray(data.diag) ? data.diag.filter((r) => r && Number.isFinite(r.score) && Number.isFinite(r.total) && r.total > 0).slice(-20) : [], marks: cleanMarks(data.marks), view: cleanViews(data.view) };
    return emptyStore();
  } catch { return null; }
}

// Marks you gave yourself on mark schemes: { questionId: [earned, available] }. Plain numbers only.
function cleanMarks(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (/^[a-z0-9-]{1,60}$/.test(k) && Array.isArray(v) && v.length === 2 && v.every(Number.isFinite) && v[1] > 0 && v[1] <= 20 && v[0] >= 0 && v[0] <= v[1]) out[k] = [v[0], v[1]];
  }
  return out;
}

let store = load() ?? emptyStore();
let unsavedChanges = []; // changes the browser refused to save (its storage was full, say): tried again with the next one

/**
 * Change the saved progress. It is read again first, so only this page's change is made to it: another tab may have saved an
 * answer, or cleared everything, since this page opened. So `applyTo` must work from the progress it is given, and change
 * only what the student has done, never copy in what this page was showing.
 */
function saveChange(applyTo) {
  const saved = load();
  if (saved) {
    store = saved;
    for (const applyUnsaved of unsavedChanges) applyUnsaved(store);
  }
  applyTo(store);
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    unsavedChanges = [];
  } catch { unsavedChanges.push(applyTo); }
}

// Answers cleared in another tab stay cleared: changes this page could not save before that are dropped, not tried again.
window.addEventListener('storage', (event) => {
  if (event.key !== STORE_KEY && event.key !== null) return;
  const before = parseStore(event.oldValue) ?? emptyStore();
  const after = parseStore(event.newValue) ?? emptyStore();
  const isCleared = ['done', 'view'].some((part) => Object.keys(before[part]).some((qid) => !(qid in after[part])));
  if (isCleared) unsavedChanges = [];
});

// The pages that show each question as it was left (book-answer-state.mjs): the ones whose questions are always the same, in
// the same order. Not "Give me five" or the timed sets (they draw questions at random, to be tried fresh), and not KS1, whose
// stars and own answer types (ks1-answers.mjs) start again on every visit.
const KEEPS_ANSWERS = document.querySelector('main.book:not(.ks1)')?.matches('[data-book-page="topic"], [data-book-page="mixed"], [data-book-page="paper"]') ?? false;

/** How to scroll to something: gliding there, or at once for a reader who has asked their device for less movement. */
const scrollBehaviour = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

// ---------- helpers ----------

const el = (tag, attrs = {}, ...kids) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  for (const kid of kids) node.append(kid);
  return node;
};

/** An option's words and formulas in order, for naming it: each is {text} or {drawn, alt} (a <math> with its alttext). */
function optionParts(node) {
  return [...node.childNodes].flatMap((child) => {
    if (child.nodeType === Node.TEXT_NODE) return [{ text: child.textContent }];
    if (child.localName === 'math') return [{ drawn: child.textContent, alt: child.getAttribute('alttext') ?? child.textContent }];
    return optionParts(child);
  });
}

/**
 * The words of a question or its worked solution as a reader sees them, for the answer checker's unit rules: the question number, the
 * Listen button and any other control are left out, and each paragraph, list item or line is set apart by a space, so "3Change 2.5 hours
 * into minutes.Listen" reaches the checker as "Change 2.5 hours into minutes."
 */
function readableText(node) {
  if (!node) return '';
  const copy = node.cloneNode(true);
  copy.querySelectorAll('.qnum, .listen, button, script, style').forEach((control) => control.remove());
  copy.querySelectorAll('p, li, div, br, ol, ul, h3, h4, figure, tr').forEach((block) => { block.before(' '); block.after(' '); });
  return copy.textContent.replace(/\s+/g, ' ').trim();
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// KS1 shows only the symbol keys the answers use (owner review, 22 Dec 2026): most answers are whole numbers and need none.
function ks1KeysForAnswers(answers) {
  const wanted = [['-', 'minus'], ['/', 'fraction bar'], ['.', 'decimal point'], ['%', 'percent']];
  return wanted.filter(([ch]) => answers.some((answer) => answer.includes(ch)));
}

// KS3 shows only the symbol keys a question can use (docs/ks3-ux-review-2026-12-09.md, S9). The minus only when an answer is negative or the question
// talks of negatives (owner decision, 22 Dec 2026: a key on every question was clutter); the
// decimal point and fraction bar come together when an answer is a decimal or a fraction (either form may be typed); the
// percent key only when an answer or the question has a percent. Every course except KS1 (which has its own rule) uses this.
function keysForAnswers(answers, questionText) {
  const needsPointAndBar = answers.some((answer) => /[./]/.test(answer));
  const needsPercent = answers.some((answer) => answer.includes('%')) || /%|percent/i.test(questionText);
  const needsMinus = answers.some((answer) => /[-\u2212]/.test(answer)) || /[-\u2212]|negative|minus|below|debt|freez|temperature|lower than|less than zero/i.test(questionText);
  return [...(needsMinus ? [['-', 'minus']] : []), ...(needsPointAndBar ? [['/', 'fraction bar'], ['.', 'decimal point']] : []), ...(needsPercent ? [['%', 'percent']] : [])];
}

// KS2: how many right answers on this page took each route (book-praise.mjs), so the praise does not repeat itself.
const praiseTurns = new Map();
// KS2: how the child got to each answer on this visit (question id to route), for what the end of a part says.
const solvedRoutes = new Map();
const hashOf = (text) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** A short code for a question's words and its answer key, so an answer saved for an older version of it is not shown (book-answer-state.mjs). */
function fingerprintOf(q) {
  const rightOption = [...q.querySelectorAll(':scope > ul.options > li')].findIndex((li) => li.hasAttribute('data-correct'));
  return hashOf(`${q.textContent.replace(/\s+/g, ' ')}|${q.dataset.answers ?? ''}|${rightOption}`).toString(36);
}

let uid = 0;

function pageKey() {
  const body = document.querySelector('[data-book-page]');
  return body?.dataset.topic ?? body?.dataset.bookPage ?? 'page';
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function markDone(qid, clean = false) {
  saveChange((progress) => {
    progress.rq[qid] = review(progress.rq[qid], clean, today());
    progress.done[qid] = 1;
    if (!progress.days.includes(today())) progress.days.push(today());
  });
  updateProgress();
}

// ---------- Clue C: "talk it through" (one clue, worded for the student's age) ----------
// Putting a problem into words, out loud to a person or a toy, or quietly to yourself, often shows the next step. Owner's
// decisions, 22 Dec 2026: KS2 is spoken only (no typing) and keeps the duck as a friendly picture; KS3 and up have no mascot
// and may write their words down. Nothing typed is ever stored or sent: it stays on the screen.
// KS1 has its own clue engine (ks1-answers.mjs) and a spoken-only "Tell the duck".

// The duck is decorative (the words beside it say what it is), so it is hidden from screen readers and has no title.
const DUCK_ICON = '<svg class="duck-icon" viewBox="0 0 64 56" aria-hidden="true" focusable="false">'
  + '<path class="duck-body" d="M5 27 Q11 34 19 31 Q27 28 35 31 L49 33 Q59 37 57 45 Q54 53 38 53 L23 53 Q7 52 6 40 Z"/>'
  + '<circle class="duck-body" cx="41" cy="20" r="12"/>'
  + '<path class="duck-beak" d="M51 17 Q60 16 62 21 Q58 26 51 24 Z"/>'
  + '<circle class="duck-eye" cx="44" cy="16" r="2.3"/>'
  + '<path class="duck-wing" d="M19 40 Q29 33 40 41 Q30 47 19 40 Z"/>'
  + '</svg>';

/** The wording of Clue C for each level. `write` says whether the "Write it down" box is offered. */
const TALK_IT_THROUGH = Object.freeze({
  ks2: {
    className: 'duck-rung ks2-duck-rung',
    icon: DUCK_ICON,
    title: 'Talk it through',
    intro: 'Tell the duck (a toy or a pretend one is fine). Or tell a grown-up, a brother or sister, or a friend.',
    prompts: ['What is the question asking?', 'What do I know?', 'What could I try first?'],
    outro: 'Saying it out loud often shows you the next step.',
    write: false,
  },
  ks3: {
    className: 'duck-rung',
    icon: '',
    title: 'Explain it to someone',
    intro: 'Tell a friend, someone at home or your teacher. Or say it out loud to yourself.',
    prompts: ['What is the question asking?', 'What do I know?', 'What could I try first?'],
    outro: 'Saying it in your own words often shows you the next step.',
    write: true,
  },
  senior: {
    className: 'duck-rung',
    icon: '',
    title: 'Say it out loud',
    intro: 'Explain this question as if you were teaching it, to someone else or to yourself.',
    prompts: ['What is given?', 'What is being asked?', 'Which topic or method does this look like?', 'What is the first step?'],
    outro: 'If you cannot say a step clearly, that is the step to work on.',
    write: true,
  },
});

/** Which wording a question gets: KS2 and KS3 have their own books; every other book (GCSE, A-level and beyond) shares one. */
function talkLevelOf(q) {
  if (q.closest('main.ks2')) return 'ks2';
  if (q.closest('main.ks3')) return 'ks3';
  return 'senior';
}

/**
 * The prompts for one question. A question's own `data-talk="first;second;third"` wins (an author who knows what this
 * question needs); a choose-one question swaps its last prompt for ruling choices out; otherwise the level's own three or four.
 */
function talkPromptsFor(level, { isChoice, custom }) {
  const own = String(custom ?? '').split(';').map((prompt) => prompt.trim()).filter(Boolean).slice(0, 5);
  if (own.length) return own;
  const prompts = [...TALK_IT_THROUGH[level].prompts];
  if (isChoice) prompts[prompts.length - 1] = 'Which choices can I rule out, and why?';
  return prompts;
}

/** The worked example a question follows: the nearest full one above it (a half-finished "now you finish it" one only if there is no other). */
function workedExampleBefore(q) {
  const before = [...document.querySelectorAll('main .worked')].filter((example) => example.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING);
  return before.filter((example) => !example.classList.contains('faded')).pop() ?? before.pop() ?? null;
}

/** "Look back at the worked example": jumps to it and moves focus there, so a keyboard or screen-reader user lands on it too. */
function lookBackLink(q) {
  const example = workedExampleBefore(q);
  if (!example) return null;
  example.id ||= `worked-${(uid += 1)}`;
  const link = el('a', { class: 'duck-lookback', href: `#${example.id}`, text: 'Look back at the worked example' });
  link.addEventListener('click', () => {
    example.setAttribute('tabindex', '-1');
    example.focus({ preventScroll: false });
  });
  return el('p', {}, link);
}

/** For whoever is listening (KS2 and up): how to help without giving the answer away. */
function listenerFold() {
  const questions = ['What is it asking?', 'What do you know?', 'What could you try first?', 'What happens if you try that?'];
  return el('details', { class: 'duck-typed duck-listener' },
    el('summary', { text: 'If you are the one listening' }),
    el('p', { text: 'Thank you for listening. Please do not give the answer. Let them talk first. Then you could ask:' }),
    el('div', { class: 'duck-prompts' }, ...questions.map((question) => el('p', { class: 'duck-listener-q', text: question }))),
    el('p', { text: 'If they are stuck, ask them to point to the part they find hardest.' }));
}

function talkItThroughRung(li, q, rung) {
  const words = TALK_IT_THROUGH[rung.talk];
  li.className = words.className;
  const body = el('div', { class: 'duck-body-text' });
  const title = el('p', { class: 'duck-title' });
  if (words.icon) title.insertAdjacentHTML('beforeend', words.icon);
  title.append(el('b', { text: words.title }));
  body.append(title, el('p', { text: words.intro }),
    el('div', { class: 'duck-prompts' }, ...talkPromptsFor(rung.talk, { isChoice: rung.choice, custom: rung.custom }).map((prompt) => el('p', { class: 'duck-prompt', text: prompt }))));
  const lookBack = lookBackLink(q);
  if (lookBack) body.append(lookBack);
  body.append(el('p', { text: words.outro }), listenerFold());
  li.replaceChildren(body);
  const writeBox = words.write ? writeItDownBox() : null;
  if (writeBox) body.append(writeBox.details);
  const done = el('button', { type: 'button', class: 'btn-check', text: "I'm ready to try again" });
  done.addEventListener('click', () => {
    writeBox?.clear();
    // Reset the answer (the question's own code listens for this), then put the cursor in the answer box.
    q.dispatchEvent(new CustomEvent('q-reset'));
    q.querySelector('.q-input:not([hidden]), .mx-cell, .mc-option')?.focus();
  });
  body.append(el('div', { class: 'duck-try-again' }, done));
}

// (The prompts are paragraphs, not list items: a list item inside the clue ladder would be styled and counted as a clue.)
// KS3 and up: sentence starters and a box to write in. Optional; closed until opened.
function writeItDownBox() {
  const starts = ['The question asks me to find\u2026', 'I already know\u2026', 'I tried\u2026 and then\u2026', 'I got stuck when\u2026'];
  const chips = el('div', { class: 'duck-chips', role: 'group', 'aria-label': 'Sentence starters' });
  const area = el('textarea', {
    class: 'duck-text', rows: '3', maxlength: '600', 'aria-label': 'What you know so far', placeholder: 'Write what you know so far, even half an answer',
  });
  for (const start of starts) {
    const chip = el('button', { type: 'button', class: 'duck-chip', text: start });
    chip.addEventListener('click', () => {
      const lineBreak = String.fromCharCode(10);
      area.value += (area.value && !area.value.endsWith(lineBreak) ? lineBreak : '') + start.replace('\u2026', ' ');
      area.focus();
    });
    chips.append(chip);
  }
  const note = el('p', { class: 'muted duck-note', text: 'What you write stays on this screen. It is not saved or sent anywhere.' });
  const details = el('details', { class: 'duck-typed' }, el('summary', { text: 'Write it down (optional)' }), chips, area, note);
  return { details, clear: () => { area.value = ''; details.open = false; } };
}

// ---------- questions ----------

/** `keepsAnswers`: show the question as it was left on this device, and remember how it is left this time. */
export function enhanceQuestion(q, index, { keepsAnswers = false } = {}) {
  // Reviewer mode (?review=1): leave the question as plain markup so every hint and answer shows.
  if (REVIEW) {
    annotateForReview(q);
    return;
  }
  const qid = q.dataset.qid ?? `${pageKey()}-${index + 1}`;
  q.dataset.qid = qid;
  const fingerprint = fingerprintOf(q); // taken before anything is added to the question
  q.classList.add('q-live');
  q.setAttribute('role', 'group');
  const qtextNode = q.querySelector(':scope > .qtext');
  if (qtextNode) {
    qtextNode.id = qtextNode.id || `qt-${(uid += 1)}`;
    q.setAttribute('aria-labelledby', qtextNode.id);
  }

  const ladder = q.querySelector(':scope > ol.ladder');
  const solution = q.querySelector(':scope > .solution');
  const wrongBox = q.querySelector(':scope > ul.wrong');
  const optionList = q.querySelector(':scope > ul.options');
  const text = q.querySelector(':scope > .qtext');
  // "Type it like ..." tells a screen user how to enter the answer; on paper it is only noise, so it is marked to be left out of a worksheet.
  if (text && !text.querySelector('.type-hint')) {
    const html = text.innerHTML;
    const marked = html.replace(/Type it like [^<]*?\.(?=\s|$|<)/, (hint) => `<span class="type-hint">${hint}</span>`);
    if (marked !== html) text.innerHTML = marked;
  }
  // A practice paper of long questions in parts (data-question, written by scripts/beyond-papers.mjs) numbers each part
  // by its question, so the four parts of question 2 all show 2 beside their labels (i) to (iv), never 5 to 8.
  const spokenNumber = 'picture' in q.dataset ? `picture puzzle ${q.dataset.question}` : `question ${index + 1}`;
  const number = el('span', { class: 'qnum', 'aria-hidden': 'true', text: q.dataset.question ?? String(index + 1) });
  text?.prepend(number);

  const feedback = el('div', { class: 'q-feedback', role: 'status', 'aria-live': 'polite' });
  const isKs2Mission = Boolean(q.closest('main.ks2'));
  const isKs1Mission = Boolean(q.closest('main.ks1')); // ages 5 to 7: its own short words for right, wrong and stuck (book-praise.mjs)
  const rungs = ladder ? [...ladder.children].map((li) => li.innerHTML) : [];
  const authoredClueCount = rungs.length;
  if (isKs1Mission) { if (rungs.length) rungs.push(KS1_STILL_STUCK); } else if (isKs2Mission) rungs.push({ talk: 'ks2', choice: Boolean(optionList), custom: q.dataset.talk }); // KS2: every ladder ends with "Talk it through"
  else {
    if ((ladder?.children.length ?? 0) > 1) rungs.push({ talk: talkLevelOf(q), choice: Boolean(optionList), custom: q.dataset.talk });
    rungs.push('Still stuck? Show a friend, or take a photo of the question to show your teacher. Everyone gets stuck, and a person can often unstick you in a minute.');
  }
  let rungsShown = 0;
  // A practice paper's clue button counts the clues ("Another clue (2 of 3)"); the closing "Still stuck?" rung is not a clue.
  const isPaperPage = Boolean(q.closest('main[data-book-page="paper"]'));
  const isAskRung = (rung) => typeof rung === 'string' && (rung.startsWith('Still stuck?') || rung === KS1_STILL_STUCK);
  const clueCount = rungs.filter((rung) => !isAskRung(rung)).length;
  const firstClueText = isPaperPage && clueCount ? `Give me a clue (1 of ${clueCount})` : 'Give me a clue';
  let wrongCount = 0;
  let usedClue = false;
  let hasSeenSolution = false;
  let solved = false;
  let openedMarkScheme = () => {}; // a paper's written question: its mark scheme has been opened (set below)
  let resetAnswer = () => {}; // each kind of question (typed, multiple choice, show) clears its own answer: set below
  // Each kind of question also says how it looks when it was answered before: which options were tried.
  let showWrongOptions = () => {};
  let showRightOption = () => {};

  /** How this question was left, as saved: null when there is no record, or it is for an older wording. */
  const savedView = (progress) => unpackView(progress.view[qid], {
    fingerprint, optionCount: optionList?.children.length ?? 0, clueCount: rungs.length, markCount: markSchemeItems.length,
  });

  /** Save what the student has now done. `changesTo` is given the question as it is saved, which another tab may have changed or cleared. */
  function remember(changesTo) {
    if (!keepsAnswers) return;
    saveChange((progress) => {
      const left = savedView(progress) ?? untouchedView();
      const record = packView({ ...left, ...changesTo(left) }, fingerprint);
      if (record) progress.view[qid] = record;
      else delete progress.view[qid];
    });
  }

  const help = el('div', { class: 'q-help' });
  const hintList = el('ol', { class: 'rungs', 'aria-live': 'polite' });
  const helpBtn = el('button', { type: 'button', class: 'btn-stuck', text: firstClueText });
  help.append(helpBtn, hintList);

  function showSolution() {
    if (solution) {
      solution.classList.add('open');
      hasSeenSolution = true; // stays true after "I'm ready to try again", so later praise never says "first go"
    }
  }

  function revealRung() {
    if (rungsShown < rungs.length) {
      const li = el('li');
      const rung = rungs[rungsShown];
      const asking = isAskRung(rung);
      if (!solved) usedClue = true;
      if (typeof rung === 'object') talkItThroughRung(li, q, rung);
      else {
        li.innerHTML = rung;
        if (asking) li.className = 'ask-rung';
      }
      // The letter is drawn by CSS for sighted readers; this is the same words for a screen reader ("Clue A").
      if (!asking) li.prepend(el('span', { class: 'sr-only', text: `Clue ${String.fromCharCode(65 + rungsShown)}: ` }));
      hintList.append(li);
      rungsShown += 1;
    }
    if (rungsShown >= rungs.length) {
      helpBtn.textContent = solution && !solved ? 'Show me the answer' : 'No more hints';
      helpBtn.dataset.final = '1';
      if (!solution || solved) helpBtn.disabled = true;
    } else if (isPaperPage) {
      helpBtn.textContent = rungsShown < clueCount ? `Another clue (${rungsShown + 1} of ${clueCount})` : 'Still stuck?';
    } else {
      helpBtn.textContent = 'Another clue';
    }
  }

  helpBtn.addEventListener('click', () => {
    if (helpBtn.dataset.final) {
      showSolution();
      remember(() => ({ isSolutionOpen: true }));
      helpBtn.disabled = true;
      openedMarkScheme();
      if (solution) {
        solution.setAttribute('tabindex', '-1');
        solution.focus({ preventScroll: false });
      }
      return;
    }
    revealRung();
    const opened = rungsShown;
    remember((left) => ({ clueCount: Math.max(left.clueCount, opened) }));
  });

  // "I'm ready to try again" (Clue C): the answer box is emptied and editable again (after a right answer it was read-only),
  // and the message and worked solution are put away. The clues already opened stay open (owner's plan, 22 Dec 2026), so
  // the student can read them while having another go. Progress already earned is kept: a question marked done stays done.
  q.addEventListener('q-reset', () => {
    solved = false;
    q.classList.remove('q-correct', 'q-restored');
    solution?.classList.remove('open');
    feedback.className = 'q-feedback';
    feedback.replaceChildren();
    helpBtn.hidden = false;
    // With every clue open the button offers the worked answer again (it was closed with the solution above).
    if (helpBtn.dataset.final && solution) {
      helpBtn.disabled = false;
      helpBtn.textContent = 'Show me the answer';
    }
    q.querySelector('.btn-check[disabled]')?.removeAttribute('disabled');
    resetAnswer();
    remember(() => ({ answer: null, wrongOptions: [], isSolutionOpen: false }));
  });

  // Mark scheme with tick boxes: the student ticks each mark they earned. Counted on screen only.
  const markSchemeItems = [...(solution?.querySelectorAll('ul.markscheme > li') ?? [])];
  let showTickedMarks = () => {}; // set by addSelfMarking when there is a mark scheme
  function addSelfMarking() {
    const items = markSchemeItems;
    if (items.length === 0) return;
    const total = el('p', { class: 'mark-total', role: 'status', 'aria-live': 'polite', text: `Tick each mark you earned. Marks: 0 of ${items.length}.` });
    const boxes = items.map((li, i) => {
      const box = el('input', { type: 'checkbox', class: 'mark-box', 'aria-label': `I earned mark ${i + 1} of ${items.length}` });
      li.prepend(box, ' ');
      return box;
    });
    const showTotal = () => {
      const n = boxes.filter((x) => x.checked).length;
      total.textContent = `Marks: ${n} of ${items.length}.${n === items.length ? ' Full marks!' : n >= items.length - 1 ? ' So close: look at the mark you missed.' : ''}`;
      return n;
    };
    let savedTicks = []; // the marks this page has saved, for a page that does not keep its answers
    const update = (i) => {
      const isTicked = boxes[i].checked;
      const isFullMarks = showTotal() === items.length;
      const withThisTick = (ticked) => [...ticked.filter((mark) => mark !== i), ...(isTicked ? [i] : [])].sort((a, b) => a - b);
      remember((left) => ({ tickedMarks: withThisTick(left.tickedMarks) }));
      saveChange((progress) => {
        if (keepsAnswers) savedTicks = savedView(progress)?.tickedMarks ?? [];
        else savedTicks = withThisTick(progress.marks[qid] ? savedTicks : []);
        progress.marks[qid] = [savedTicks.length, items.length];
      });
      if (isFullMarks && savedTicks.length === items.length && !solved) {
        showAsSolved();
        markDone(qid, wrongCount === 0 && rungsShown === 0);
      }
    };
    boxes.forEach((box, i) => box.addEventListener('change', () => update(i)));
    showTickedMarks = (ticked, isSolutionOpen) => {
      for (const i of ticked) boxes[i].checked = true;
      if (showTotal() === items.length && isSolutionOpen) showAsSolved();
    };
    solution.append(total);
  }

  // Clear then set, so a screen reader announces the same message again if the student repeats a slip.
  function say(cls, text, html) {
    feedback.className = 'q-feedback';
    feedback.textContent = '';
    setTimeout(() => {
      feedback.className = cls;
      if (html) feedback.innerHTML = html;
      else feedback.textContent = text;
    }, 40);
  }

  // KS2: warm, varied praise that is true of how the child got there (public/js/book-praise.mjs). Called before the
  // worked answer opens, so it can tell whether the child had already seen it.
  function nextPraise(praise) {
    const attempt = { wrongAnswers: wrongCount, usedClue, sawAnswer: hasSeenSolution || Boolean(solution?.classList.contains('open')) };
    const route = routeTo(attempt);
    if (!solvedRoutes.has(qid)) solvedRoutes.set(qid, route); // the first time counts, not a second go
    const turn = praiseTurns.get(route) ?? 0;
    praiseTurns.set(route, turn + 1);
    return praise(attempt, turn, hashOf(pageKey()));
  }
  const isStretch = Boolean(q.closest('section[data-challenge], section[data-push]'));
  const nextKs2Praise = () => nextPraise(isStretch ? ks2StretchPraise : ks2Praise);
  // KS1: the same idea in the KS1 word list, with "Here is why." only when there is a worked answer to show.
  const nextKs1Praise = () => `${nextPraise(ks1Praise)}${solution ? ` ${KS1_HERE_IS_WHY}` : ''}`;

  function showAsSolved() {
    solved = true;
    q.classList.add('q-correct');
  }

  function success() {
    showAsSolved();
    q.dispatchEvent(new CustomEvent('mc-solved', { bubbles: true }));
    const isKs2 = Boolean(q.closest('main.ks2, main.ks3')); // the small books: shorter success message, Check switched off
    say('q-feedback ok', q.closest('main.ks3') ? 'Right. Here is why:' : isKs1Mission ? nextKs1Praise() : isKs2Mission ? `${nextKs2Praise()} Here is why:` : `${CHEERS[hashOf(qid) % CHEERS.length]} The worked solution is below.`);
    if (isKs2) q.querySelector('.btn-check')?.setAttribute('disabled', '');
    showSolution();
    markDone(qid, wrongCount === 0 && rungsShown === 0);
    setDoneBanner(q);
    restartClues();
    remember(() => ({ answer: 'right', clueCount: 0 }));
  }

  // Keep Help available after a right answer, and start the hints again from Hint A.
  function restartClues() {
    hintList.replaceChildren();
    rungsShown = 0;
    delete helpBtn.dataset.final;
    helpBtn.disabled = false;
    helpBtn.textContent = 'Another way to see it';
    helpBtn.hidden = isPaperPage || isKs1Mission; // KS1: the answer is right and explained, so nothing more to press (docs/ks1-design.md section 11) // a paper's worked solution is showing, so its clues have nothing to add
  }

  function failure(message, html) {
    wrongCount += 1;
    remember(() => ({ answer: 'wrong' }));
    q.classList.add('q-tried');
    // An empty message (nothing specific to say) still gets a nudge, so a wrong answer is never met with silence.
    say('q-feedback oops', message || genericNudge(wrongCount), html);
    // KS1: after the second wrong answer with no clue open, the first clue opens by itself, so help comes before the child gives up.
    // KS2 the same, for a typed answer (a choice has its own reason for every option).
    const opensClue = isKs1Mission ? ks1OpensClue(wrongCount, rungsShown, authoredClueCount)
      : isKs2Mission && q.dataset.type !== 'mc' && ks2OpensClue(wrongCount, rungsShown, authoredClueCount);
    if (opensClue) {
      remember((left) => ({ clueCount: Math.max(left.clueCount, 1) }));
      // KS2: after say() has put its words in, so a screen reader hears "Here is a clue" before the clue.
      if (isKs2Mission) setTimeout(() => { if (rungsShown === 0) revealRung(); }, 80);
      else revealRung();
    }
  }
  /** What to say to a wrong answer the page has no message for; `wrongAnswers` counts this one. */
  function genericNudge(wrongAnswers) {
    const cluesShown = Math.min(rungsShown, authoredClueCount);
    if (isKs1Mission) return ks1Nudge(wrongAnswers, cluesShown, authoredClueCount);
    if (isKs2Mission) return ks2Nudge(wrongAnswers, cluesShown, authoredClueCount);
    return NUDGES[Math.min(wrongAnswers - 1, NUDGES.length - 1)];
  }

  // The value is right but the form is not what was asked for: not a mistake, so no cross.
  function nearly(messageHtml) {
    remember(() => ({ answer: 'nearly' }));
    q.classList.add('q-tried');
    say('q-feedback nearly', '', messageHtml);
  }

  if (q.dataset.type === 'mc' && optionList) {
    const source = [...optionList.children];
    const items = q.hasAttribute('data-fixed-order') ? [...source] : shuffle([...source]); // Always / Sometimes / Never keeps its order
    const group = el('div', { class: 'mc', role: 'group', 'aria-label': `Choose one answer for ${spokenNumber}` });
    const buttonAt = []; // the buttons in the written order
    const markRight = (btn) => {
      btn.classList.add('is-right');
      group.querySelectorAll('.mc-option').forEach((o) => o.setAttribute('aria-disabled', 'true'));
    };
    const markWrong = (btn) => {
      btn.classList.add('is-wrong');
      btn.setAttribute('aria-disabled', 'true');
      btn.append(el('span', { class: 'sr-only', text: ' (incorrect)' }));
      // A button with an aria-label ignores its content, so the label has to say it too.
      if (btn.hasAttribute('aria-label')) btn.setAttribute('aria-label', `${btn.getAttribute('aria-label')} (incorrect)`);
    };
    for (const li of items) {
      const correct = li.hasAttribute('data-correct');
      const why = li.dataset.why;
      const btn = el('button', { type: 'button', class: 'mc-option' });
      btn.innerHTML = li.innerHTML;
      // An option made only of maths has no name a screen reader can use: name it from the maths' own text alternative,
      // starting with the drawn text when the alternative does not contain it (label in name, WCAG 2.5.3).
      const plain = btn.cloneNode(true);
      plain.querySelectorAll('math').forEach((m) => m.remove());
      if (!plain.textContent.trim()) {
        const alt = [...btn.querySelectorAll('math[alttext]')].map((m) => m.getAttribute('alttext')).join(' ');
        if (alt) btn.setAttribute('aria-label', mathOptionName(btn.textContent, alt));
      } else if (btn.querySelector('math[alttext]') && !btn.querySelector('.sr-only, [aria-hidden="true"]')) {
        // (An option with its own hidden spoken form, as some A-level ones have, is named by that: left as it is.)
        // Words and maths together: name it from the words, with each formula read out in place after its drawn text.
        btn.setAttribute('aria-label', mixedOptionName(optionParts(btn)));
      }
      // On screen the options are shuffled; a printed worksheet lists them in the written order, lettered A, B, C, D.
      const at = source.indexOf(li);
      buttonAt[at] = btn;
      btn.dataset.letter = String.fromCharCode(65 + at);
      btn.style.setProperty('--src', String(at));
      btn.addEventListener('click', () => {
        if (solved) return;
        if (correct) {
          markRight(btn);
          success();
        } else {
          if (!btn.classList.contains('is-wrong')) {
            markWrong(btn);
            remember((left) => ({ wrongOptions: [...left.wrongOptions.filter((option) => option !== at), at] }));
          }
          failure(why ?? genericNudge(wrongCount + 1));
        }
      });
      group.append(btn);
    }
    optionList.after(group);
    group.after(feedback);
    showWrongOptions = (wrongOptions) => {
      for (const at of wrongOptions) markWrong(buttonAt[at]);
      return source[wrongOptions.at(-1)]?.dataset.why ?? null;
    };
    showRightOption = () => markRight(buttonAt[source.findIndex((li) => li.hasAttribute('data-correct'))]);
    resetAnswer = () => {
      for (const option of group.querySelectorAll('.mc-option')) {
        option.classList.remove('is-right', 'is-wrong');
        option.removeAttribute('aria-disabled');
        option.querySelectorAll(':scope > .sr-only').forEach((note) => { if (note.textContent === ' (incorrect)') note.remove(); });
        const name = option.getAttribute('aria-label');
        if (name?.endsWith(' (incorrect)')) option.setAttribute('aria-label', name.slice(0, -' (incorrect)'.length));
      }
    };
  } else if (q.dataset.type === 'show') {
    // "Show that" / explain questions: written on paper, then marked against the mark scheme. Nothing typed, nothing stored.
    const reveal = el('button', { type: 'button', class: 'btn-check', text: 'I have written my answer: show me the mark scheme' });
    reveal.addEventListener('click', (event) => {
      showSolution();
      remember(() => ({ isSolutionOpen: true }));
      reveal.disabled = true;
      if (isPaperPage) helpBtn.hidden = true; // the clues already opened stay
      openedMarkScheme();
      // A real press (not the timed set marking everything at once): move to the mark scheme and say what to do.
      if (event.isTrusted && solution) {
        solution.setAttribute('tabindex', '-1');
        solution.focus({ preventScroll: false });
        say('q-feedback', 'Mark scheme shown. Tick each mark you earned.');
      }
    });
    (q.querySelector(':scope > .qfig, :scope > .qfig-lg') ?? text ?? q).after(reveal);
    reveal.after(feedback);
    if (isPaperPage) {
      // On a paper a part is finished once its mark scheme has been opened, however many marks the student ticks.
      openedMarkScheme = () => {
        reveal.disabled = true;
        markDone(qid);
      };
    }
  } else {
    const answers = splitList(q.dataset.answers);
    const mode = parseAnswerMode(q.dataset.mode);
    const options = questionOptions(q.dataset); // data-complete, data-simplified and data-form: see questionOptions
    if (BOOK_ID === 'ks3') options.simplified = true; // KS3: 2x+7*2 and 14(x+1.5) are not simplified
    if (mode === 'modarg') Object.assign(options, modArgOptions(q.dataset)); // the unit, the range and whether the modulus is asked for (an unknown value throws)
    const modArgSettings = mode === 'modarg' ? options : null;
    const wrongs = wrongBox
      ? [...wrongBox.children].map((li) => ({ list: splitList(li.dataset.if), message: li.innerHTML }))
      : [];
    const inputId = `ans-${(uid += 1)}`;
    // Number-only answers get the number pad on a phone; the symbol row below gives minus, fraction bar, point and percent.
    const numeric = mode !== 'modarg' && answers.every((a) => /^[0-9.,]+$/.test(a)); // an angle needs minus, pi and the degree sign, which the number pad lacks
    const input = el('input', {
      id: inputId, type: 'text', class: 'q-input', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', maxlength: mode === 'matrix' ? '260' : '60',
      ...(numeric ? { inputmode: 'decimal' } : {}),
    });
    // A matrix answer is written in a grid of small boxes (data-rows by data-cols); the grid keeps the answer box above up to date, and hides it.
    const grid = mode === 'matrix'
      ? createMatrixGrid({ rows: Number(q.dataset.rows), cols: Number(q.dataset.cols), questionNumber: index + 1, answerBox: input, idPrefix: inputId })
      : null;
    const symbols = el('div', { class: 'sym-row', role: 'group', 'aria-label': 'Symbol keys' });
    const symbolList = BOOK_ID === 'ks1' ? ks1KeysForAnswers(answers) : keysForAnswers(answers, q.querySelector(':scope > .qtext')?.textContent ?? '');
    // A complex answer is typed with i, plus and minus, and a fraction bar: no percent key, and a key for i.
    if (mode === 'complex') symbolList.splice(0, symbolList.length, ['i', 'the imaginary unit i'], ['+', 'plus'], ['-', 'minus'], ['/', 'fraction bar'], ['.', 'decimal point'], ['(', 'open bracket'], [')', 'close bracket'], ['sqrt(', 'sqrt, the square root']);
    // A modulus and argument: pi, the brackets and comma of (r, theta), i, cos and sin, e^(, a root, the signs, and k and the degree sign where the question needs them.
    if (mode === 'modarg') {
      const keys = q.dataset.asks === 'argument'
        ? [['pi', 'pi'], ['(', 'open bracket'], [')', 'close bracket'], ['+', 'plus'], ['-', 'minus'], ['/', 'fraction bar'], ['.', 'decimal point']]
        : [['pi', 'pi'], ['(', 'open bracket'], [')', 'close bracket'], [',', 'comma'], ['i', 'the imaginary unit i'], ['+', 'plus'], ['-', 'minus'], ['/', 'fraction bar'], ['.', 'decimal point'], ['sqrt(', 'sqrt, the square root'], ['cos(', 'cos'], ['sin(', 'sin'], ['e^(', 'e to the power']];
      if (q.dataset.angleRange === 'general') keys.push(['k', 'the whole number k']);
      if (q.dataset.angleUnit === 'degrees') keys.push(['\u00b0', 'degrees sign']);
      symbolList.splice(0, symbolList.length, ...keys);
    }
    // A matrix entry is a whole number, a fraction, a decimal or a surd: minus, fraction bar and decimal point, typed into the box that has focus.
    if (mode === 'matrix') symbolList.splice(0, symbolList.length, ['-', 'minus'], ['/', 'fraction bar'], ['.', 'decimal point']);
    if (answers.some((a) => a.includes('^'))) symbolList.push(['^', 'power']);
    if (answers.some((a) => a.includes(':'))) symbolList.push([':', 'colon']);
    // data-keys="n x y + - / ^": a question names its own symbol keys (algebra answers need letters and signs). Single characters only.
    const KEY_NAMES = { '-': 'minus', '+': 'plus', '/': 'fraction bar', '.': 'decimal point', '%': 'percent', '^': 'power', ':': 'colon', '=': 'equals', '(': 'open bracket', ')': 'close bracket', '*': 'times' };
    const ownKeys = (q.dataset.keys ?? '').split(/\s+/).filter((k) => k.length === 1).slice(0, 12);
    if (ownKeys.length) symbolList.splice(0, symbolList.length, ...ownKeys.map((k) => [k, KEY_NAMES[k] ?? `letter ${k}`]));
    for (const [ch, name] of symbolList) {
      const b = el('button', { type: 'button', class: 'sym-btn', text: ch, 'aria-label': `Type ${name}`, tabindex: '-1' });
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => {
        const target = grid ? grid.activeCell() : input; // in a matrix grid, the box that last had focus
        if (target.readOnly) return;
        const at = target.selectionStart ?? target.value.length;
        target.setRangeText(ch, at, target.selectionEnd ?? at, 'end');
        if (grid) target.dispatchEvent(new Event('input', { bubbles: true })); // the grid rewrites the answer box
        target.focus();
      });
      symbols.append(b);
    }
    input.addEventListener('focus', () => {
      if (isRestoringFocusAfterCalculator || !window.matchMedia('(max-width: 640px)').matches) return;
      // Not once the calculator sheet is open: centring the box would slide it back under the sheet.
      setTimeout(() => { if (!isCalculatorSheetOpen()) input.scrollIntoView({ block: 'center', behavior: scrollBehaviour() }); }, 250);
    });
    const label = el('label', { class: 'sr-only', for: inputId, text: `Your answer to ${spokenNumber}` });
    const check = el('button', { type: 'submit', class: 'btn-check', text: 'Check' });
    const form = el('form', { class: 'q-form', novalidate: '' }, grid ? grid.element : label, input, check, ...(symbolList.length ? [symbols] : []));
    resetAnswer = () => {
      input.readOnly = false;
      input.value = '';
      grid?.reset();
    };
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (solved) return;
      const value = input.value;
      if (grid ? grid.isEmpty() : value.trim() === '') {
        say('q-feedback oops', 'Type an answer first.');
        return;
      }
      // The question and its worked solution tell the checker which units are sensible (a typed "60 km" is not right for metres).
      const unitContext = { question: readableText(text), solution: readableText(solution) };
      if (matches(value, answers, mode, unitContext, options)) {
        input.readOnly = true;
        if (grid) { grid.mark(matrixCellStates(value, answers)); grid.lock(); }
        success();
        const commaTip = mode === 'complex' || mode === 'matrix' ? null : decimalCommaTip(value, answers);
        if (commaTip) feedback.append(` ${commaTip}`);
        return;
      }
      if (options.complete === 'linear' && hasNonLinearBracket(value)) {
        failure(null, 'Factorise the quadratic as well.');
        return;
      }
      if (options.form === 'squared-bracket' && !hasSquaredBracket(value) && matches(value, answers, mode, unitContext, { ...options, form: undefined })) {
        failure(null, squaredBracketMessage(value));
        return;
      }
      const specific = wrongs.find((w) => matches(value, w.list, mode, '', modArgSettings ?? {}));
      const rightValue = mode === 'exact' && rightValueWrongForm(value, answers);
      const complexNote = mode === 'complex' ? complexNearly(value, answers) : null; // right value, not written as a + bi
      const matrixNote = mode === 'matrix' ? matrixNearly(value, answers) : null; // every entry has the right value, not all in the form asked for
      const modArgNote = mode === 'modarg' ? modArgNearly(value, answers, options) : null; // right value, but outside the range or not in the standard form
      if (grid) grid.mark(matrixCellStates(value, answers)); // each box: right, nearly or not right
      if (matrixNote) {
        nearly(specific ? specific.message : matrixNote);
      } else if (mode === 'matrix' && !specific) {
        failure(matrixNudge(value, answers) ?? 'Not yet. Check each entry, then have another go.');
      } else if (complexNote) {
        nearly(specific ? specific.message : complexNote);
      } else if (mode === 'complex' && !specific) {
        failure(complexNudge(value, answers) ?? 'Not yet. Write the number as a real part and an i part, like 3 - 2i, then have another go.');
      } else if (modArgNote) {
        nearly(specific ? specific.message : modArgNote);
      } else if (mode === 'modarg' && !specific) {
        failure(modArgNudge(value, answers, options) ?? 'Not yet. Check the modulus and the argument, then have another go.');
      } else if (rightValue) {
        nearly(specific ? specific.message : 'Right value! The question wants it in a different form (for example, fully simplified). One more step.');
      } else if (specific) {
        failure(null, specific.message);
      } else {
        // KS1: the checker's own guesses ("10 times too big, check the decimal point") are not words for a 5 year old.
        // KS2 keeps the guesses, and has its own changing lines when there is none.
        failure(isKs1Mission ? '' : isKs2Mission ? feedbackFor(value, answers, unitContext) : feedbackOrDefault(value, answers, unitContext));
      }
    });
    (q.querySelector(':scope > .qfig, :scope > .qfig-lg') ?? text ?? q).after(form);
    form.after(feedback);
  }

  // A paper's written question offers a clue before it offers the mark scheme.
  const isClueFirst = isPaperPage && q.dataset.type === 'show';
  if (isClueFirst) q.querySelector(':scope > .btn-check').before(help);
  else feedback.after(help);
  if (solution) (isClueFirst ? feedback : help).after(solution);
  // A calculator only where the question allows one (its tag, or data-calc); non-calculator questions never get the button.
  if (calcAllowed(q)) feedback.after(createCalculator(layoutFor(q)).root);
  addSelfMarking();
  ladder?.remove();
  wrongBox?.remove();
  optionList?.remove();

  if (store.done[qid]) q.classList.add('q-was-done');

  const saved = keepsAnswers ? savedView(store) : null;
  if (saved) showAsLeft(saved);
  else if (keepsAnswers) delete store.view[qid]; // a record of an older wording of this question is no use to anyone

  // Show the question as it was left on this device. All at once and in silence: no focus, no scrolling, no event for the
  // stickers and sounds to hear, and the messages are in place before a screen reader first meets them.
  function showAsLeft(view) {
    if (view.isSolutionOpen || view.answer === 'right') showSolution();
    const optionReason = showWrongOptions(view.wrongOptions);
    if (view.answer === 'right') {
      showAsSolved();
      q.classList.add('q-restored'); // hides the empty answer box (what was typed is never saved) and stills the tick
      showRightOption();
      restartClues();
      feedback.className = 'q-feedback ok';
      feedback.textContent = `You got this one right. ${q.closest('main.ks2, main.ks3') ? 'Here is why:' : 'The worked solution is below.'}`;
      setDoneBanner(q);
    } else if (view.answer) {
      wrongCount = view.answer === 'wrong' ? Math.max(1, view.wrongOptions.length) : 0;
      q.classList.add('q-tried');
      feedback.className = `q-feedback ${view.answer === 'wrong' ? 'oops' : 'nearly'}`;
      // The reason for a wrong option is shown again. A typed answer gets a general message: which one it had is not saved.
      feedback.textContent = optionReason ?? (view.answer === 'wrong' ? 'Your last answer was not right yet. Have another go.' : 'Your last answer was nearly there: the right value, but not in the form the question asks for. Have another go.');
    }
    for (let clue = 0; clue < view.clueCount; clue += 1) revealRung();
    if (view.tickedMarks.length) showTickedMarks(view.tickedMarks, view.isSolutionOpen);
    if (view.isSolutionOpen && helpBtn.dataset.final) helpBtn.disabled = true;
    if (view.isSolutionOpen && q.dataset.type === 'show') {
      q.querySelector(':scope > .btn-check')?.setAttribute('disabled', '');
      if (isPaperPage) helpBtn.hidden = true;
    }
  }
}

// A page showing answers from an earlier visit offers a fresh start, so it can be practised again. Only what the page shows is
// cleared: finished questions, marks and review dates are kept.
function offerFreshStart() {
  if (!KEEPS_ANSWERS) return;
  const questionIds = [...document.querySelectorAll('.q[data-qid]')].map((q) => q.dataset.qid);
  const line = document.querySelector('[data-topic-progress]');
  if (!line || !questionIds.some((qid) => store.view[qid])) return;
  const button = el('button', { type: 'button', class: 'fast-toggle', text: 'Start this page again' });
  button.addEventListener('click', () => {
    if (!window.confirm('Clear the answers, clues and mark ticks shown on this page? The questions you have finished still count.')) return;
    saveChange((progress) => { for (const qid of questionIds) delete progress.view[qid]; });
    window.location.reload();
  });
  line.after(el('p', { class: 'fresh-start' }, button));
}

// ---------- progress ----------

function updateProgress() {
  const key = pageKey();
  const line = document.querySelector('[data-topic-progress]');
  if (line) {
    const qs = [...document.querySelectorAll('.q')];
    const got = qs.filter((q) => store.done[q.dataset.qid]).length;
    // A paper to choose from (data-paper-answer): count parts, and say that not every question is needed.
    const paper = document.querySelector('main[data-paper-answer]')?.dataset;
    const unit = paper ? 'parts' : 'questions';
    line.innerHTML = '';
    const bar = el('span', { class: 'bar', role: 'img', 'aria-label': `${got} of ${qs.length} ${unit} finished` });
    bar.append(el('span', { class: 'bar-fill', style: `width:${qs.length ? Math.round((got / qs.length) * 100) : 0}%` }));
    const words = paper
      ? ` You have finished ${got} of ${qs.length} parts. A part counts once you have opened its mark scheme. You only need to answer ${paper.paperAnswer} of the ${paper.paperFrom} questions.`
      : ` You have finished ${got} of ${qs.length} questions on this page.`;
    line.append(bar, el('span', { text: words }));
  }
  const doneCountByTopic = new Map();
  for (const node of document.querySelectorAll('[data-progress-for]')) {
    const id = node.dataset.progressFor;
    const total = Number(node.dataset.total);
    const got = Object.keys(store.done).filter((k) => k.startsWith(`${id}-`)).length;
    doneCountByTopic.set(id, { got, total });
    node.textContent = got > 0 ? `${got} of ${total} done` : `${total} questions`;
    node.classList.toggle('has-progress', got > 0);
  }
  markNextTopics(doneCountByTopic);
  return key;
}

// A topic counts as finished, for the map, once most of its questions are done (not every one: the
// stretch questions at the end should not hold a student back from the next step).
const FINISHED_SHARE = 0.8;

// On the topic map: "Ready for you" on a topic not started yet whose every same-book foundation is
// finished, and "Start here" on the first step 1 topic on the map while nothing in the book has been started
// (one mark, so it says where to begin, not five places at once).
// Words, not colour alone, carry the meaning. Progress is read from this device only.
function markNextTopics(doneCountByTopic) {
  const mapNodes = [...document.querySelectorAll('.pyr-node[data-needs]')];
  if (!mapNodes.length) return;
  const isFinished = (id) => {
    const counts = doneCountByTopic.get(id);
    return Boolean(counts && counts.total > 0 && counts.got >= Math.ceil(counts.total * FINISHED_SHARE));
  };
  const hasStartedAnything = [...doneCountByTopic.values()].some((counts) => counts.got > 0);
  let hasMarkedStart = false;
  for (const node of mapNodes) {
    node.querySelector('.next-mark')?.remove();
    node.classList.remove('is-next');
    const id = node.querySelector('[data-topic-id]')?.dataset.topicId;
    if (!id || (doneCountByTopic.get(id)?.got ?? 0) > 0) continue;
    const needs = node.dataset.needs.split(' ').filter(Boolean);
    let markText = '';
    if (!hasStartedAnything && needs.length === 0 && !hasMarkedStart) { markText = 'Start here'; hasMarkedStart = true; }
    else if (hasStartedAnything && needs.length > 0 && needs.every(isFinished)) markText = 'Ready for you';
    if (!markText) continue;
    node.classList.add('is-next');
    node.querySelector('.node-title')?.append(' ', el('span', { class: 'next-mark', text: markText }));
  }
}

// ---------- tick lists ----------

function enhanceChecklists() {
  for (const list of document.querySelectorAll('[data-checklist]')) {
    const id = list.dataset.checklist;
    const saved = store.ticks[id] ?? [];
    const boxes = [...list.querySelectorAll('input[type="checkbox"]')];
    boxes.forEach((box, i) => {
      box.checked = Boolean(saved[i]);
      box.addEventListener('change', () => {
        const isTicked = box.checked;
        saveChange((progress) => {
          const before = Array.isArray(progress.ticks[id]) ? progress.ticks[id] : [];
          progress.ticks[id] = boxes.map((_, at) => (at === i ? isTicked : Boolean(before[at])));
        });
      });
    });
  }
}

// ---------- terms: tap a teal word for its meaning ----------

/**
 * A pop-up picture is a copy, so its stripes and clip shapes have the same ids as the hidden original. The browser
 * finds the hidden one first and draws no stripes, or clips nothing. Give the copy's own fills and clips new ids.
 */
function giveOwnFillIds(pictureCopy, popUpId) {
  const shapes = Array.from(pictureCopy.querySelectorAll('*'));
  const definitions = new Map(shapes.filter((shape) => shape.id).map((shape) => [shape.id, shape]));
  const usedIds = new Set();
  for (const attribute of shapes.flatMap((shape) => Array.from(shape.attributes))) {
    if (!attribute.value.includes('url(#')) continue;
    attribute.value = attribute.value.replace(/url\(#([^)]+)\)/g, (reference, fillId) => {
      if (!definitions.has(fillId)) return reference;
      usedIds.add(fillId);
      return `url(#${popUpId}-${fillId})`;
    });
  }
  for (const fillId of usedIds) definitions.get(fillId).id = `${popUpId}-${fillId}`;
}

function enhanceTerms() {
  let open = null;
  let hideTimer = null;
  const close = () => {
    clearTimeout(hideTimer);
    if (open) {
      open.pop.remove();
      open.link.removeAttribute('aria-describedby');
      open = null;
    }
  };
  const scheduleHide = () => {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(close, 250);
  };
  const show = (link, moveFocus) => {
    clearTimeout(hideTimer);
    if (open && open.link === link) {
      if (moveFocus) open.pop.querySelector('.term-pop-more')?.focus({ preventScroll: true });
      return;
    }
    close();
    const id = `pop-${(uid += 1)}`;
    const pop = el('span', { class: 'term-pop', id, role: 'note' });
    const def = el('span', { class: 'term-pop-def' });
    def.innerHTML = link.dataset.def ?? '';
    pop.append(def);
    const fig = link.dataset.term ? document.querySelector(`[data-term-figure="${link.dataset.term}"]`) : null;
    if (fig) {
      const box = el('span', { class: 'term-pop-fig' });
      box.innerHTML = fig.innerHTML;
      giveOwnFillIds(box, id);
      pop.append(box);
    }
    const more = el('a', { class: 'term-pop-more', href: link.getAttribute('href'), text: 'Full entry in the glossary \u2192' });
    pop.append(more);
    pop.addEventListener('mouseenter', () => clearTimeout(hideTimer));
    pop.addEventListener('mouseleave', scheduleHide);
    document.body.append(pop);
    const position = () => {
      const rect = link.getBoundingClientRect();
      const width = Math.min(pop.offsetWidth, window.innerWidth - 16);
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      const place = BOOK_ID === 'a-level' || BOOK_ID === 'further' ? placeInView(rect, width, pop.offsetHeight, left) : { left, top: rect.bottom + 6 };
      pop.style.left = `${place.left + window.scrollX}px`;
      pop.style.top = `${place.top + window.scrollY}px`;
    };
    position();
    if (BOOK_ID === 'a-level' || BOOK_ID === 'further') whenAtRest(link, () => pop.isConnected, position);
    link.setAttribute('aria-describedby', id);
    if (moveFocus) more.focus({ preventScroll: true });
    open = { link, pop, scrollY: window.scrollY, width: window.innerWidth };
  };

  const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (canHover) {
    document.addEventListener('mouseover', (event) => {
      const link = event.target instanceof Element ? event.target.closest('a.term') : null;
      if (link) show(link, false);
    });
    document.addEventListener('mouseout', (event) => {
      const link = event.target instanceof Element ? event.target.closest('a.term') : null;
      if (link) scheduleHide();
    });
  }
  let quiet = false; // true while focus is handed back after Escape, so the pop-up does not reopen
  document.addEventListener('focusin', (event) => {
    if (quiet) return;
    const link = event.target instanceof Element ? event.target.closest('a.term') : null;
    if (link) show(link, false);
  });
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a.term') : null;
    if (!link) {
      if (!(event.target instanceof Element) || !event.target.closest('.term-pop')) close();
      return;
    }
    event.preventDefault();
    // A mouse or touch click on an open pop-up closes it; the keyboard (Enter) moves into it instead.
    if (event.detail !== 0 && open && open.link === link && open.moved) { close(); return; }
    show(link, true);
    if (open) open.moved = true;
  });
  // Close after a real scroll (not the small nudge that comes from opening it).
  window.addEventListener('scroll', () => {
    const focusInside = document.activeElement && (document.activeElement === open?.link || document.activeElement.closest?.('.term-pop'));
    if (open && !focusInside && Math.abs(window.scrollY - open.scrollY) > 120) close();
  }, { passive: true });
  window.addEventListener('resize', () => { if (open && window.innerWidth !== open.width) close(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && open) {
      const { link } = open;
      close();
      quiet = true;
      link.focus();
      quiet = false;
    }
  });
}

// ---------- glossary page ----------

function enhanceGlossary() {
  const filter = document.querySelector('[data-glossary-filter]');
  const search = document.querySelector('[data-glossary-search]');
  const status = document.querySelector('[data-glossary-status]');
  if (!filter || !search) return;
  const entries = [...document.querySelectorAll('.g-entry')];
  // The two boxes on this page do different jobs, so they are named differently (the header box searches the whole course).
  const label = document.querySelector(`label[for="${search.id}"]`);
  if (label) label.textContent = 'Find a word in this glossary';
  // The same forgiving matching as the header search (typos, plurals, other names), loaded the first time it is needed.
  const terms = entries.map((e) => ({ t: e.querySelector('h3').firstChild.textContent.trim(), u: e.id, k: 'Term' }));
  let find = null;
  let finderRequested = false;
  const loadFinder = () => {
    if (finderRequested) return;
    finderRequested = true;
    import('./book-search.mjs').then((m) => { find = m.searchIndex; apply(); }, () => {});
  };
  // Each entry's own letter section, so a search can lift the matches into one ranked list and put them back after.
  const homes = entries.map((entry) => ({ entry, section: entry.parentElement }));
  const firstSection = document.querySelector('.g-letter');
  const resultsHeading = el('h2', { class: 'g-results-h', text: 'Best matches first' }); // keeps the heading outline whole while the letter headings are hidden
  const results = el('div', { class: 'g-results' }, resultsHeading);
  results.hidden = true;
  firstSection?.before(results);
  const jumpLinks = [...document.querySelectorAll('.g-jump a[href^="#letter-"]')];
  for (const link of jumpLinks) link.dataset.letterHref = link.getAttribute('href');
  // 0 the name is the query; 1 the name starts with it; 2 the name has it inside; 3 a near miss on the name (a typo, a plural);
  // 4 the words are only in the definition or notes.
  const matchRank = (name, query, entry, isNearMiss) => {
    const lowerName = name.toLowerCase();
    if (lowerName === query) return 0;
    if (lowerName.startsWith(query)) return 1;
    if (lowerName.includes(query)) return 2;
    if (isNearMiss) return 3;
    return entry.textContent.toLowerCase().includes(query) ? 4 : -1;
  };
  const apply = () => {
    const strand = filter.value;
    const query = search.value.trim().toLowerCase();
    if (query) loadFinder();
    const similar = find && query ? new Set(find(query, terms, terms.length).map((t) => t.u)) : null;
    const visibleEntries = [];
    entries.forEach((entry, index) => {
      const okStrand = strand === 'all' || entry.dataset.strand === strand;
      const rank = query === '' ? 0 : matchRank(terms[index].t, query, entry, similar?.has(entry.id) ?? false);
      entry.hidden = !(okStrand && rank >= 0);
      if (!entry.hidden) visibleEntries.push({ entry, rank, index });
    });
    const searching = query !== '';
    if (searching) {
      // Name matches first (stable, so each rank stays in A to Z order), then terms that only mention the word.
      visibleEntries.sort((x, y) => x.rank - y.rank || x.index - y.index);
      for (const { entry } of visibleEntries) results.append(entry);
      for (const { entry, section } of homes) if (entry.hidden) section.append(entry); // a non-match goes back to its letter
    } else {
      for (const { entry, section } of homes) section.append(entry);
    }
    results.hidden = !searching;
    for (const group of document.querySelectorAll('.g-letter')) {
      group.hidden = searching || ![...group.querySelectorAll('.g-entry')].some((e) => !e.hidden);
    }
    markJumpLetters(visibleEntries.map(({ entry }) => entry), searching, strand !== 'all');
    status.textContent = `Showing ${visibleEntries.length} of ${entries.length} terms.`;
  };
  // While a filter or search is on, a letter with nothing showing is greyed and dropped from the Tab order; a letter with
  // results jumps to its first visible entry (the letter sections themselves are hidden while a search lists by rank).
  const markJumpLetters = (visible, isSearching, isFilteringByStrand) => {
    const isFiltering = isSearching || isFilteringByStrand;
    const firstEntryByLetter = new Map();
    for (const entry of visible) {
      const letter = homes.find((h) => h.entry === entry)?.section.id.replace('letter-', '');
      if (letter && !firstEntryByLetter.has(letter)) firstEntryByLetter.set(letter, entry);
    }
    for (const link of jumpLinks) {
      const letter = link.dataset.letterHref.replace('#letter-', '');
      const hasResults = !isFiltering || firstEntryByLetter.has(letter);
      if (hasResults) {
        link.removeAttribute('aria-disabled');
        link.setAttribute('href', isSearching ? `#${firstEntryByLetter.get(letter).id}` : link.dataset.letterHref);
        link.removeAttribute('tabindex');
      } else {
        link.setAttribute('aria-disabled', 'true');
        link.removeAttribute('href');
        link.setAttribute('tabindex', '-1');
      }
    }
  };
  filter.addEventListener('change', apply);
  search.addEventListener('input', apply);
  search.addEventListener('focus', loadFinder, { once: true });
  apply();
}


// ---------- reading options ----------
// Size, an easy-read font stack, a tinted page and a reading ruler. Saved on this device only.

const READ_KEY = `mc-${BOOK_ID}-read`;

function loadRead() {
  try {
    const raw = window.localStorage.getItem(READ_KEY);
    const d = raw ? JSON.parse(raw) : {};
    return {
      size: Math.min(3, Math.max(0, Number(d.size) || 0)), easy: Boolean(d.easy), tint: Boolean(d.tint), ruler: Boolean(d.ruler), nolisten: Boolean(d.nolisten),
      voice: typeof d.voice === 'string' ? d.voice : '', rate: [0.8, 0.92, 1.05].includes(Number(d.rate)) ? Number(d.rate) : 0.92,
    };
  } catch { return { size: 0, easy: false, tint: false, ruler: false, nolisten: false, voice: '', rate: 0.92 }; }
}

function applyRead(prefs) {
  const c = document.documentElement.classList;
  for (const n of [1, 2, 3]) c.remove(`read-big${n}`);
  if (prefs.size) c.add(`read-big${prefs.size}`);
  c.toggle('read-easy', prefs.easy);
  c.toggle('read-tint', prefs.tint);
  c.toggle('read-ruler-on', prefs.ruler);
  c.toggle('read-nolisten', prefs.nolisten);
}

function initReadingTools() {
  const main = document.querySelector('main.book');
  if (!main) return;
  const prefs = loadRead();
  applyRead(prefs);
  let sizeLabelNode = null;
  const persist = () => {
    try { window.localStorage.setItem(READ_KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
    applyRead(prefs);
    if (sizeLabelNode) sizeLabelNode.textContent = `Text size ${prefs.size + 1} of 4`;
  };

  const details = el('details', { class: 'read-tools' });
  details.append(el('summary', { text: 'Reading options' }));
  const row = el('div', { class: 'read-row' });
  const smaller = el('button', { type: 'button', class: 'read-btn', 'aria-label': 'A\u2212, smaller text', text: 'A\u2212' });
  const bigger = el('button', { type: 'button', class: 'read-btn', 'aria-label': 'A+, bigger text', text: 'A+' });
  smaller.addEventListener('click', () => { prefs.size = Math.max(0, prefs.size - 1); persist(); });
  bigger.addEventListener('click', () => { prefs.size = Math.min(3, prefs.size + 1); persist(); });
  row.append(smaller, bigger);
  const toggle = (key, label) => {
    const b = el('button', { type: 'button', class: 'read-btn', 'aria-pressed': String(prefs[key]), text: label });
    b.addEventListener('click', () => {
      prefs[key] = !prefs[key];
      b.setAttribute('aria-pressed', String(prefs[key]));
      persist();
    });
    return b;
  };
  row.append(toggle('easy', 'Easy-read font'), toggle('tint', 'Tinted page'), toggle('ruler', 'Reading ruler'));
  // For anyone who never uses Listen, or finds the buttons a distraction: hide them everywhere.
  if (!NO_AUDIO && 'speechSynthesis' in window) {
    const hideListen = toggle('nolisten', 'Hide the Listen buttons');
    hideListen.addEventListener('click', () => { if (prefs.nolisten) stopListening(); });
    row.append(hideListen);
    // A big Voice on/off switch in the hero (KS2: pages with data-voice-switch), for classrooms. It is the same
    // setting as "Hide the Listen buttons", so the two always agree.
    const slot = main.dataset.voiceSwitch !== undefined ? main.querySelector('.hero .ks2-start-wrap, .hero .ks3-start-wrap') ?? main.querySelector('.hero .lead') : null;
    if (slot) {
      // KS2: a toggle. aria-pressed says whether voice is on, and the visible name says it in words too.
      // KS3: the name changes ("Listen buttons: on") and there is no aria-pressed, so a screen reader hears the state once.
      const stateInNameOnly = main.classList.contains('ks3');
      const voiceSwitch = el('button', { type: 'button', class: 'voice-switch' });
      const label = () => {
        voiceSwitch.textContent = stateInNameOnly ? `Listen buttons: ${prefs.nolisten ? 'off' : 'on'}` : prefs.nolisten ? 'Voice: off' : 'Voice: on';
        if (!stateInNameOnly) voiceSwitch.setAttribute('aria-pressed', String(!prefs.nolisten));
      };
      voiceSwitch.addEventListener('mc-sync', label);
      label();
      voiceSwitch.addEventListener('click', () => {
        prefs.nolisten = !prefs.nolisten;
        if (prefs.nolisten) stopListening();
        hideListen.setAttribute('aria-pressed', String(prefs.nolisten));
        label();
        persist();
      });
      hideListen.addEventListener('click', label);
      slot.after(voiceSwitch);
    }
  }
  const sizeLabel = el('span', { class: 'read-size', 'aria-live': 'polite', text: `Text size ${prefs.size + 1} of 4` });
  const reset = el('button', { type: 'button', class: 'read-btn read-reset', text: 'Reset' });
  reset.addEventListener('click', () => {
    Object.assign(prefs, { size: 0, easy: false, tint: false, ruler: false, nolisten: false, voice: '', rate: 0.92 });
    row.querySelectorAll('[aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    persist();
    main.querySelector('.voice-switch')?.dispatchEvent(new Event('mc-sync')); // the hero switch is outside this row
  });
  if (!NO_AUDIO && 'speechSynthesis' in window) {
    const voiceField = el('label', { class: 'read-select', text: 'Voice ' });
    const voiceSelect = el('select', { 'aria-label': 'Voice for Listen' });
    const fillVoices = () => {
      const voices = window.speechSynthesis.getVoices().filter((v) => rankVoice(v) >= 0).sort((a, b) => rankVoice(b) - rankVoice(a));
      voiceSelect.replaceChildren(el('option', { value: '', text: 'Best on this device' }), ...voices.map((v) => {
        const o = el('option', { value: v.name, text: voiceLabel(v) });
        if (v.name === prefs.voice) o.selected = true;
        return o;
      }));
    };
    fillVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', fillVoices);
    voiceSelect.addEventListener('change', () => { prefs.voice = voiceSelect.value; persist(); });
    voiceField.append(voiceSelect);
    const rateLabel = el('label', { class: 'read-select', text: 'Speed ' });
    const rateSelect = el('select', { 'aria-label': 'Speed for Listen' });
    for (const [value, label] of [[0.8, 'Slow'], [0.92, 'Normal'], [1.05, 'Fast']]) {
      const o = el('option', { value: String(value), text: label });
      if (value === prefs.rate) o.selected = true;
      rateSelect.append(o);
    }
    rateSelect.addEventListener('change', () => { prefs.rate = Number(rateSelect.value); persist(); });
    rateLabel.append(rateSelect);
    row.append(voiceField, rateLabel);
  }
  row.append(sizeLabel, reset);
  sizeLabelNode = sizeLabel;
  details.append(row);
  const firstSection = main.querySelector('section');
  // A KS1 mission page keeps its page tools in one row: Reading options joins Calm and Play in the stage bar
  // (docs/ks1-design.md section 11). The contents box and the rest still follow the first step, as before.
  const ks1Tools = main.matches('.ks1[data-ks1-stage]') ? main.querySelector('[data-ks1-controls]') : null;
  if (ks1Tools && firstSection) ks1Tools.append(details);
  else if (firstSection) firstSection.after(details); else main.prepend(details);
  const afterTools = ks1Tools && firstSection ? firstSection : details;
  markContentColumn(main, afterTools);
  initToc(main, afterTools);
  foldWordsOnPhone(main);
  markWideTables(main);

  const ruler = el('div', { class: 'read-ruler', 'aria-hidden': 'true' });
  document.body.append(ruler);
  const move = (y) => { ruler.style.top = `${y - ruler.offsetHeight / 2}px`; };
  window.addEventListener('mousemove', (e) => move(e.clientY), { passive: true });
  window.addEventListener('touchmove', (e) => { if (e.touches[0]) move(e.touches[0].clientY); }, { passive: true });
}

// Reading options, "On this page" and the fast-route bar line up with the content under them. The first section after
// Reading options says which column that is, and the CSS (book.css, ks2.css, ks3.css) lines the controls up with it:
// "narrow" (a .wrap.narrow), "wide" (a plain .wrap) or "bare" (no .wrap: the section's own box).
function markContentColumn(main, readingOptions) {
  let content = readingOptions.nextElementSibling;
  while (content && !content.matches('section, nav')) content = content.nextElementSibling;
  const wrap = content?.querySelector(':scope > .wrap');
  main.dataset.contentColumn = !content || wrap?.classList.contains('narrow') ? 'narrow' : wrap ? 'wide' : 'bare';
}

// ---------- on this page, and back to top ----------

function initToc(main, after) {
  const kind = main.dataset.bookPage;
  if (kind === 'glossary') { addTopButton(); return; } // a glossary is one long page: Top, but no "On this page" box
  if (kind !== 'topic' && kind !== 'grades') return;
  const heads = [...main.querySelectorAll('section h2')].filter((h) => !h.closest('.bys, .words-strip, .ckw .q'));
  if (heads.length < 4) return;
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const used = new Set([...document.querySelectorAll('[id]')].map((n) => n.id));
  const list = el('ol');
  heads.forEach((h, i) => {
    if (!h.id) {
      let id = slug(h.textContent) || `part-${i + 1}`;
      while (used.has(id)) id += '-x';
      used.add(id);
      h.id = id;
    }
    const li = el('li');
    li.append(el('a', { href: `#${h.id}`, text: h.textContent.replace(/^\u270E\s*/, '').trim() }));
    list.append(li);
  });
  // A page with a roadmap ({roadmap}: the lesson sections, linked, near the top) needs no "On this page" box as well;
  // the fast-route bar and the calculator then sit straight after Reading options.
  let toc = after;
  // A KS1 mission page has its own "On this page", built first, before the work (scripts/build-ks1.mjs).
  if (!main.querySelector('.roadmap') && !main.querySelector('.ks1-contents')) {
    toc = el('details', { class: 'toc' });
    toc.append(el('summary', { text: 'On this page' }), list);
    after.after(toc);
  }
  if (kind === 'topic') addFastRoute(main, toc);

  // The A-level course's one calculator: an icon button stacked above Top, opening a floating keypad.
  const calcRoot = usesPageCalculator(main) ? createCalculator(layoutFor(main), { floating: true }) : null;
  addTopButton();
  if (calcRoot) addPageCalculator(calcRoot, toc);
}

// The floating Top button (a page long enough to need one: a topic, a grades page, a glossary).
function addTopButton() {
  const top = el('button', { type: 'button', class: 'to-top', 'aria-label': 'Back to top' });
  top.append(el('span', { class: 'to-top-word', text: 'Top ' }), document.createTextNode('\u2191')); // a phone shows the arrow alone (CSS)
  top.hidden = true;
  top.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: scrollBehaviour() });
    document.querySelector('main')?.focus({ preventScroll: true });
  });
  document.body.append(top);
  // On a phone, fade the button while it would sit on top of a clue, a message or a table, so no text is ever hidden by it.
  // (The calculator icon never fades: a student needs it most when stuck.)
  const dodge = () => {
    if (top.hidden || !window.matchMedia('(max-width: 640px)').matches) { top.classList.remove('top-fade'); return; }
    const t = top.getBoundingClientRect();
    const covers = [...document.querySelectorAll('.rungs li, .q-feedback.oops, .q-feedback.nearly, .data-region')].some((n) => {
      const r = n.getBoundingClientRect();
      return r.width > 0 && r.bottom > t.top && r.top < t.bottom && r.right > t.left && r.left < t.right;
    });
    top.classList.toggle('top-fade', covers);
  };
  let dodgeQueued = false;
  const queueDodge = () => { if (!dodgeQueued) { dodgeQueued = true; window.requestAnimationFrame(() => { dodgeQueued = false; dodge(); }); } };
  window.addEventListener('scroll', () => { top.hidden = window.scrollY < topShowsAfterPx(); queueDodge(); }, { passive: true });
  document.addEventListener('click', () => setTimeout(queueDodge, 60));
  document.addEventListener('focusin', (e) => { top.classList.toggle('top-away', Boolean(e.target.matches?.('.q-input, .mx-cell, .duck-text, .timed-filter'))); });
  document.addEventListener('focusout', () => top.classList.remove('top-away'));
}

// How far down the page the Top button first shows: a screenful or two, or three screens on a phone, where it is least wanted.
function topShowsAfterPx() {
  return window.matchMedia('(max-width: 480px)').matches ? Math.max(1200, window.innerHeight * 3) : 1200;
}

// Tabbing to a word scrolls it into view, gliding unless the reader has asked for less movement, and the glide goes on
// after the pop-up has opened. Calls back once the word has stayed in the same place for a few frames.
function whenAtRest(word, stillWanted, callBack) {
  const framesToBeSure = 10; // a glide can take a frame or two to start
  let lastTopPx = word.getBoundingClientRect().top;
  let stillFrames = 0;
  const check = () => {
    if (!stillWanted()) return;
    const topPx = word.getBoundingClientRect().top;
    stillFrames = topPx === lastTopPx ? stillFrames + 1 : 0;
    lastTopPx = topPx;
    if (stillFrames < framesToBeSure) requestAnimationFrame(check);
    else callBack();
  };
  requestAnimationFrame(check);
}

// Where a tall pop-up can be seen whole: under its word, else above it, else beside it. If none of these has room it
// stays under the word, where scrolling reaches it. Positions are within the window.
function placeInView(word, widthPx, heightPx, leftUnderPx) {
  const pageWidthPx = document.documentElement.clientWidth; // without the scrollbar
  const left = Math.max(8, Math.min(leftUnderPx, pageWidthPx - widthPx - 8));
  const under = { left, top: word.bottom + 6 };
  if (under.top + heightPx <= window.innerHeight) return under;
  if (word.top - 6 - heightPx >= 0) return { left, top: word.top - 6 - heightPx };
  const beside = [word.right + 8, word.left - 8 - widthPx].find((x) => x >= 8 && x + widthPx <= pageWidthPx - 8);
  if (beside === undefined || heightPx > window.innerHeight - 16) return under;
  return { left: beside, top: Math.max(8, Math.min(word.top - heightPx / 2, window.innerHeight - heightPx - 8)) };
}

// A table that scrolls sideways in its own box (.data-region, the Statistics book) says so in a line above it, but only
// while it is wider than the box: that depends on the screen, so it is checked again when the window changes size.
function markWideTables(main) {
  const pairs = [...main.querySelectorAll('.data-region')].map((region) => {
    const hint = el('p', { class: 'scroll-hint', text: 'Scroll sideways to see all columns' });
    region.before(hint);
    return { region, hint };
  });
  if (pairs.length === 0) return;
  const update = () => pairs.forEach(({ region, hint }) => { hint.hidden = region.scrollWidth <= region.clientWidth + 1; });
  update();
  window.addEventListener('resize', update);
}

// Place the A-level page's one calculator (see createCalculator in book-calc.mjs).
function addPageCalculator({ root, toggle, panel }, toc) {
  // Early in the page, so the icon is among the first Tab stops; it is fixed to the screen, so where it sits in the page does not matter.
  toc.after(root);
  // Not over the title and intro: the icon appears once the first question or worked example is on screen, and stays.
  if ('IntersectionObserver' in window) {
    toggle.hidden = true;
    const reveal = () => { toggle.hidden = false; seen.disconnect(); document.removeEventListener('keydown', onKey); };
    const seen = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) reveal(); });
    // A keyboard user gets it at once, so it is in the Tab order before they tab past it.
    const onKey = (e) => { if (e.key === 'Tab') reveal(); };
    document.addEventListener('keydown', onKey);
    document.querySelectorAll('main .q, main .worked').forEach((n) => seen.observe(n));
  }
  // The question being worked on: the one last focused, else the one nearest the top of the screen.
  let current = null;
  // The answer box the student was typing into when they opened the calculator (the last one focused).
  let answerBoxInUse = null;
  document.addEventListener('focusin', (e) => {
    current = e.target.closest?.('.q') ?? current;
    if (e.target.matches?.(ANSWER_BOX)) answerBoxInUse = e.target;
  });
  const questionInUse = () => current ?? [...document.querySelectorAll('main .q')].find((q) => q.getBoundingClientRect().bottom > 80);
  new MutationObserver(() => {
    const open = !panel.hidden;
    const isPhone = window.matchMedia('(max-width: 640px)').matches;
    // On a phone the open keypad is a sheet over the bottom of the screen: let the page scroll clear of it.
    document.body.style.paddingBottom = open && isPhone ? `${panel.offsetHeight}px` : '';
    if (!open) {
      // Closing the sheet on a phone takes the student back to the box they were typing into.
      if (isPhone && answerBoxInUse) {
        isRestoringFocusAfterCalculator = true;
        answerBoxInUse.focus({ preventScroll: true });
        isRestoringFocusAfterCalculator = false;
      }
      return;
    }
    // Where the keypad would cover the work, bring the question to the top of the screen, above the keypad.
    if (window.matchMedia('(max-width: 1099px)').matches) questionInUse()?.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (isPhone) keepAnswerBoxAboveSheet(answerBoxInUse ?? questionInUse()?.querySelector(ANSWER_BOX), panel);
  }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
}

// Typed answer boxes: the places a student types an answer, which the calculator sheet must never cover.
const ANSWER_BOX = '.q-input, .mx-cell';
// True for the moment the page puts focus back in an answer box after the calculator closes (no re-centring then).
let isRestoringFocusAfterCalculator = false;
const isCalculatorSheetOpen = () => document.querySelector('.calc-floating:not([hidden])') !== null;
const SHEET_GAP_PX = 12; // clear space between the answer box and the top of the sheet

/** Scroll the page (at once, never smoothly) so the answer box sits fully on screen just above the calculator sheet. */
function keepAnswerBoxAboveSheet(answerBox, sheet) {
  if (!answerBox || answerBox.offsetParent === null) return;
  const overlapPx = answerBox.getBoundingClientRect().bottom + SHEET_GAP_PX - sheet.getBoundingClientRect().top;
  if (overlapPx > 0) window.scrollBy({ top: overlapPx, behavior: 'instant' });
}

// The two KS1 print icons: a printer, and a printer with a tick on the paper. Plain shapes in currentColor.
const KS1_PRINT_ICONS = {
  worksheet: '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" focusable="false"><path d="M9 12V4h14v8"/><rect x="3" y="12" width="26" height="12" rx="3"/><rect x="9" y="19" width="14" height="9" fill="var(--white, #fff)"/></svg>',
  answers: '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" focusable="false"><path d="M9 12V4h14v8"/><rect x="3" y="12" width="26" height="12" rx="3"/><rect x="9" y="19" width="14" height="10" fill="var(--white, #fff)"/><path d="M12 24l3 3 5-6"/></svg>',
};

// A short bar for students who already know the basics: jump to the hard parts, or fold away the recaps and check sets.
function addFastRoute(main, after) {
  const find = (re) => [...main.querySelectorAll('section h2')].find((h) => re.test(h.textContent));
  find(/^Going further/i)?.closest('section')?.classList.add('going-further');
  find(/^Warm-up/i)?.closest('section')?.classList.add('warmup-sec');
  const bar = el('div', { class: 'fast-route', role: 'group', 'aria-label': 'Fast route for confident students' });
  // KS1 pages have no "Skip the basics" (docs/ks1-design.md section 11): no label, no jump links, no switch; only printing stays here.
  const isKs1 = main.classList.contains('ks1');
  if (!isKs1) bar.append(el('span', { class: 'fast-label', text: 'Know the basics?' }));
  // A page with a roadmap links these from its "Also on this page" line, so the bar does not repeat them.
  const hasRoadmap = Boolean(main.querySelector('.roadmap'));
  for (const [re, label] of hasRoadmap || isKs1 ? [] : [[/^Exam style/i, 'Jump to exam style'], [/^Going further/i, 'Jump to going further'], [/^I can/i, 'Jump to the checklist']]) {
    const h = find(re);
    if (h && h.id) bar.append(el('a', { href: `#${h.id}`, class: 'fast-link', text: label }));
  }
  const FAST_KEY = `mc-${BOOK_ID}-fast`;
  const toggle = el('button', { type: 'button', class: 'fast-toggle', 'aria-pressed': 'false', text: 'Skip the basics' });
  const setFast = (on) => {
    main.classList.toggle('fast-route-on', on);
    toggle.setAttribute('aria-pressed', String(on));
    toggle.textContent = on ? 'Show everything again' : 'Skip the basics';
  };
  const announce = el('span', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
  toggle.addEventListener('click', () => {
    const on = !main.classList.contains('fast-route-on');
    setFast(on);
    try { window.localStorage.setItem(FAST_KEY, on ? '1' : '0'); } catch { /* storage may be unavailable */ }
    announce.textContent = on ? 'Showing only the harder parts.' : 'Showing everything.';
    // Skipping the basics lands you on the exam-style questions, so the page does not just go quiet under your feet.
    const exam = find(/^Exam style/i);
    if (on && exam) {
      exam.setAttribute('tabindex', '-1');
      exam.scrollIntoView({ block: 'start', behavior: scrollBehaviour() });
      exam.focus({ preventScroll: true });
    }
  });
  if (!isKs1) {
    try { if (window.localStorage.getItem(FAST_KEY) === '1') setFast(true); } catch { /* ignore */ }
    bar.append(toggle, announce);
  }
  // Printing: questions only (a worksheet) or with the worked answers.
  const nameLine = el('p', { class: 'print-name', text: `Name: ____________________   Date: ____________   ${document.querySelector('h1')?.textContent ?? ''}` });
  main.prepend(nameLine);
  // A page with a roadmap keeps the top short: the skip bar follows the plan, and the print buttons wait at the end of the page.
  const roadmapSection = main.querySelector('.roadmap')?.closest('main > section');
  const printBar = roadmapSection
    ? el('div', { class: 'print-route', role: 'group', 'aria-label': 'Print this page' })
    : bar;
  if (roadmapSection) printBar.append(el('span', { class: 'fast-label', text: 'Print this page' }));
  // KS1 pages show the two print buttons as icons in a small group at the side, with the floating Top button (CSS: ks1.css).
  const ks1PrintGroup = isKs1 ? el('div', { class: 'ks1-print-tools', role: 'group', 'aria-label': 'Print this page' }) : null;
  for (const [label, withAnswers] of [['Print worksheet (questions only)', false], ['Print with answers', true]]) {
    const btn = el('button', { type: 'button', class: 'fast-toggle fast-print', text: label });
    if (ks1PrintGroup) {
      btn.className = 'ks1-print-btn';
      btn.title = label;
      btn.textContent = '';
      btn.append(el('span', { class: 'sr-only', text: label }));
      const icon = el('span', { class: 'ks1-print-icon', 'aria-hidden': 'true' });
      icon.innerHTML = KS1_PRINT_ICONS[withAnswers ? 'answers' : 'worksheet']; // fixed markup written here, never page text
      btn.append(icon);
    }
    btn.addEventListener('click', () => {
      main.classList.toggle('print-answers', withAnswers);
      main.classList.toggle('print-sheet', !withAnswers);
      const done = () => { main.classList.remove('print-answers', 'print-sheet'); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      window.print();
    });
    (ks1PrintGroup ?? printBar).append(btn);
  }
  if (ks1PrintGroup) { document.body.append(ks1PrintGroup); return; }
  if (roadmapSection) main.append(printBar);
  (roadmapSection ?? after).after(bar);
  if (hasRoadmap) foldReferenceNotesOnPhone(main);
}

// On a phone (600px or less), a page with a roadmap shows the parts above the lesson that are not the lesson closed, so
// the plan and the warm-up come sooner: the "Words you need" strip (foldWordsOnPhone) and the reference notes
// (foldReferenceNotesOnPhone). Wider screens keep them open and hide the summary (CSS). Without JavaScript nothing folds.
const PHONE_WIDTH_QUERY = '(max-width: 600px)';

/** Move everything in `box` except `keep` (a heading, so the outline does not change) into a <details> that is closed on a phone. */
function foldOnPhone(box, summaryText, foldClass, keep = null) {
  const phone = window.matchMedia(PHONE_WIDTH_QUERY);
  const fold = el('details', { class: `phone-fold ${foldClass}` });
  fold.append(el('summary', { text: summaryText }));
  const body = el('div', { class: `${foldClass}-body` });
  for (const child of [...box.childNodes]) if (child !== keep) body.append(child);
  fold.append(body);
  box.append(fold);
  const syncWithScreen = () => { fold.open = !phone.matches; };
  phone.addEventListener('change', syncWithScreen);
  syncWithScreen();
}

function foldWordsOnPhone(main) {
  if (main.matches('.ks2, .ks3')) return; // KS2 and KS3 fold their own (initFolds in ks-ui.mjs)
  const strip = main.querySelector('.roadmap') && main.querySelector('.words-strip');
  if (!strip) return;
  foldOnPhone(strip, `Show the ${strip.querySelectorAll('dt').length} words`, 'words-fold', strip.querySelector(':scope > h2'));
}

// Reference notes between the plan and the warm-up that start with a bold title ("Which exam boards need this?",
// "Calculator.", "Formula sheet.") fold under that title. Not the first note in a box that holds an in-page link
// ("Before you start" with its Skip link), and not the Further Maths "learn this early" box.
function foldReferenceNotesOnPhone(main) {
  if (main.matches('.ks2, .ks3')) return; // KS2 and KS3 fold their own (initFolds in ks-ui.mjs)
  const roadmap = main.querySelector('.roadmap');
  const warm = main.querySelector('.warmup-sec');
  if (!roadmap || !warm) return;
  for (const note of main.querySelectorAll('.key:not(.learn-early) > p')) {
    const title = note.firstElementChild;
    const isAfterPlan = Boolean(roadmap.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING);
    const isBeforeWarmUp = Boolean(note.compareDocumentPosition(warm) & Node.DOCUMENT_POSITION_FOLLOWING);
    const holdsSkipLink = note === note.parentElement.firstElementChild && note.parentElement.querySelector('a[href^="#"]') !== null;
    if (!isAfterPlan || !isBeforeWarmUp || holdsSkipLink) continue;
    if (title?.tagName !== 'B' || note.firstChild !== title) continue;
    if (note.querySelector('a.term')) continue; // glossary links stay out of folds (test/mech-book.spec.ts)
    const wrapper = el('div', { class: 'note-fold' });
    note.replaceWith(wrapper);
    wrapper.append(note);
    foldOnPhone(wrapper, title.textContent.replace(/[.:]\s*$/, ''), 'reference-fold');
  }
}

// ---------- listen (the browser's own voice; nothing is sent anywhere) ----------

// Only voices that run on this device are used unless the student picks an online one (see book-voice.mjs).
// Returns true when the browser voice started; `onEnd` runs when it finishes (or fails).
function speak(text, onEnd = () => {}) {
  const synth = window.speechSynthesis;
  synth.cancel();
  const prefs = loadRead();
  const voice = bestVoice(window.speechSynthesis.getVoices(), prefs.voice);
  // No on-device voice: say nothing rather than let the browser pick one, which may be an online voice that sends the text away.
  if (!voice) return false;
  // Short sentences in turn sound more natural and avoid the browser cutting off long text.
  const sentences = splitSentences(text);
  sentences.forEach(({ text: sentence, question }, i) => {
    const u = new window.SpeechSynthesisUtterance(sentence);
    u.lang = voice?.lang ?? 'en-GB';
    if (voice) u.voice = voice;
    u.rate = prefs.rate;
    // A question lifts at the end (voices do this for a "?"); a touch more pitch helps flat voices.
    u.pitch = question ? 1.1 : 1;
    if (i === sentences.length - 1) { u.onend = onEnd; u.onerror = onEnd; }
    synth.speak(u);
  });
  return sentences.length > 0;
}

// One Listen button at a time: { btn, id } for the one that is loading or playing, so presses never overlap.
let listening = null;
let listenCounter = 0;

function listenState(btn, state) {
  const label = btn.dataset.label;
  btn.classList.toggle('is-playing', state === 'playing');
  btn.setAttribute('aria-pressed', String(state === 'playing'));
  if (state === 'loading') { btn.setAttribute('aria-busy', 'true'); btn.setAttribute('aria-disabled', 'true'); } else { btn.removeAttribute('aria-busy'); btn.removeAttribute('aria-disabled'); }
  if (state === 'loading') { btn.textContent = 'Loading voice\u2026'; btn.setAttribute('aria-label', `Loading voice for ${label}`); }
  else if (state === 'playing') { btn.textContent = 'Stop'; btn.setAttribute('aria-label', `Stop listening to ${label}`); }
  else { btn.textContent = 'Listen'; btn.setAttribute('aria-label', `Listen to ${label}`); }
}

function stopListening() {
  const was = listening;
  listening = null;
  stopClip();
  if (window.speechSynthesis.speaking) window.speechSynthesis.cancel();
  if (was) listenState(was.btn, 'idle');
}

function addListenButtons(root = document) {
  if (NO_AUDIO) return;
  if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return;
  // The list of recordings is fetched on the first press of Listen, not on every page.
  for (const node of root.querySelectorAll('.qtext, .key, .g-entry')) {
    if (node.querySelector(':scope > .listen') || node.querySelector(':scope > h3 > .listen')) continue;
    const number = node.querySelector('.qnum')?.textContent;
    const isEntry = node.classList.contains('g-entry');
    const entryName = isEntry ? node.querySelector('h3')?.firstChild?.textContent.trim() : '';
    const btn = el('button', { type: 'button', class: 'listen', 'aria-pressed': 'false', 'data-label': isEntry ? `the glossary entry for ${entryName}` : number ? `${node.closest('[data-picture]') ? 'picture puzzle' : 'question'} ${number}` : 'this key idea', text: 'Listen' });
    btn.setAttribute('aria-label', `Listen to ${btn.dataset.label}`);
    btn.addEventListener('click', async () => {
      // A press while a voice is loading is ignored, so three quick presses never give three overlapping clips.
      if (btn.getAttribute('aria-busy') === 'true' || document.querySelector('.listen[aria-busy="true"]')) return;
      // A press on the one that is playing stops it; a press on another one stops that and starts this one.
      if (listening?.btn === btn) { stopListening(); return; }
      stopListening();
      listenCounter += 1;
      const id = listenCounter;
      listening = { btn, id };
      const end = () => {
        if (listening?.id !== id) return;
        listening = null;
        listenState(btn, 'idle');
      };
      listenState(btn, 'loading');
      const text = unitText(node);
      // A recording of exactly this text (made by the build tooling, or the owner's own voice) wins; otherwise the browser voice reads it.
      const played = await playClip(text, loadRead().rate, end);
      if (listening?.id !== id) return; // it ended while loading
      if (played) { listenState(btn, 'playing'); return; }
      if (speak(text, end)) listenState(btn, 'playing');
      else end();
    });
    (isEntry ? node.querySelector('h3') : node).append(btn);
  }
}

// ---------- mixed practice ("Give me five") ----------
// Pulls questions from the topic pages (same-origin only), favouring ones you have not finished.

async function startPractice() {
  const root = document.querySelector('[data-practice]');
  if (!root) return;
  const setBox = root.querySelector('[data-practice-set]');
  const status = root.querySelector('[data-practice-status]');
  const boxes = [...root.querySelectorAll('input[name="practice-topic"]')];
  const pool = new Map(); // topic id -> array of .q nodes
  const loadTopic = async (id) => {
    if (pool.has(id)) return pool.get(id);
    if (!/^[a-z0-9-]+$/.test(id)) return [];
    let res;
    try { res = await fetch(`${id}.html`); } catch { return []; }
    if (!res.ok) return [];
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const qs = [...doc.querySelectorAll('.q[data-qid]')];
    pool.set(id, qs);
    return qs;
  };
  let dealToken = 0;
  const deal = async () => {
    const mine = (dealToken += 1);
    const chosen = boxes.filter((b) => b.checked).map((b) => b.value);
    if (chosen.length === 0) { status.textContent = 'Pick at least one topic.'; return; }
    status.textContent = 'Getting your questions\u2026';
    let all = [];
    for (const id of chosen) all = all.concat(await loadTopic(id));
    if (mine !== dealToken) return; // a newer press replaced this one while its pages were loading
    if (all.length === 0) { status.textContent = 'Could not get questions. Check your connection, then press the button to try again.'; return; }
    shuffle(all);
    const now = today();
    const due = all.filter((q) => isDue(store.rq[q.dataset.qid], now));
    const rest = all.filter((q) => !due.includes(q));
    // Ready-to-revisit questions first (never more than three, so a backlog never feels like a debt),
    // then ones not finished yet, then anything else.
    rest.sort((a, b) => (store.done[a.dataset.qid] ? 1 : 0) - (store.done[b.dataset.qid] ? 1 : 0));
    const dueChosen = due.slice(0, 3);
    const five = shuffle([...dueChosen, ...rest.slice(0, 5 - dueChosen.length)]);
    setBox.replaceChildren();
    five.forEach((src, i) => {
      const q = document.importNode(src, true);
      setBox.append(q);
      enhanceQuestion(q, i);
    });
    addListenButtons(setBox);
    stopBtn.hidden = false;
    const n = store.days.length;
    const ready = due.length;
    status.textContent = `Five questions, mixed up. ${ready > 0 ? `${ready} ${ready === 1 ? 'question is' : 'questions are'} ready to revisit, and some are in this set. ` : ''}You have practised on ${n} ${n === 1 ? 'day' : 'days'} so far.`;
  };
  const stopBtn = el('button', { type: 'button', class: 'btn btn-ghost', text: 'Stop for today' });
  stopBtn.hidden = true;
  stopBtn.addEventListener('click', () => { status.textContent = 'Done for today. What you finished is saved on this device. See you next time.'; stopBtn.hidden = true; });
  status.after(stopBtn);
  setBox.addEventListener('mc-solved', () => {
    const all = setBox.querySelectorAll('.q');
    if (all.length > 0 && setBox.querySelectorAll('.q-correct').length === all.length) status.textContent = 'That is your five. Stop here, or press the button for five more.';
  });
  root.querySelector('[data-practice-new]')?.addEventListener('click', deal);
  boxes.forEach((b) => b.addEventListener('change', () => { status.textContent = 'Press the button for new questions.'; }));
  await deal();
}


// ---------- find your gaps (diagnostic) ----------
// Eleven questions scored in the browser. Results live in localStorage as plain numbers: nothing is sent anywhere.

function startDiagnostic() {
  const root = document.querySelector('[data-diagnostic]');
  if (!root) return;
  const items = [...root.querySelectorAll('.dq')];
  items.forEach((d, i) => {
    const id = `dq-${i + 1}`;
    const text = d.querySelector('.qtext');
    text.prepend(el('span', { class: 'qnum', 'aria-hidden': 'true', text: String(i + 1) }));
    const input = el('input', { id, type: 'text', class: 'q-input', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: '60' });
    d.append(el('label', { class: 'sr-only', for: id, text: `Your answer to question ${i + 1}` }), input);
  });
  // A half-finished check is kept only until the tab is closed (sessionStorage), so a reload does not lose it.
  const DRAFT_KEY = `mc-${BOOK_ID}-diag-draft`;
  const readDraft = () => { try { const v = JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const progress = el('p', { class: 'diag-progress', role: 'status', 'aria-live': 'polite' });
  root.querySelector('[data-diag-finish]').before(progress);
  const updateProgress = () => {
    const values = items.map((d) => d.querySelector('input').value);
    try { window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values.map((v) => v.slice(0, 60)))); } catch { /* storage may be unavailable */ }
    const n = values.filter((v) => v.trim() !== '').length;
    progress.textContent = n === 0 ? 'Answer what you can. Leave any you do not know: that is how we find your first topics.' : 'Saved while you work. Leave any you do not know.';
  };
  const draft = readDraft();
  items.forEach((d, i) => {
    const input = d.querySelector('input');
    if (typeof draft[i] === 'string') input.value = draft[i].slice(0, 60);
    input.addEventListener('input', updateProgress);
  });
  updateProgress();
  const results = root.querySelector('[data-diag-results]');
  const historyBox = root.querySelector('[data-diag-history]');
  const showHistory = () => {
    historyBox.replaceChildren();
    if (store.diag.length === 0) return;
    historyBox.append(el('h2', { text: 'Your earlier checks' }));
    const list = el('ul', { class: 'diag-list' });
    for (const r of store.diag.slice(-8)) {
      const li = el('li');
      const bar = el('span', { class: 'bar', role: 'img', 'aria-label': `${r.score} of ${r.total}` });
      bar.append(el('span', { class: 'bar-fill', style: `width:${Math.round((r.score / r.total) * 100)}%` }));
      li.append(el('span', { text: `${r.date}: ${r.score} of ${r.total} ` }), bar);
      list.append(li);
    }
    historyBox.append(list, el('p', { class: 'muted', text: 'Come back in about a month and check again.' }));
  };
  showHistory();
  root.querySelector('[data-diag-finish]').addEventListener('click', () => {
    const wrong = [];
    const rows = [];
    items.forEach((d, i) => {
      const input = d.querySelector('input');
      const ok = matches(input.value, splitList(d.dataset.answers), parseAnswerMode(d.dataset.mode));
      rows.push({ n: i + 1, ok, typed: input.value.trim(), answer: splitList(d.dataset.answers)[0] });
      if (!ok) wrong.push({ topic: d.dataset.topic, title: d.dataset.title, layer: Number(d.dataset.layer) });
    });
    const score = items.length - wrong.length;
    saveChange((progress) => {
      progress.diag = [...progress.diag, { date: today(), score, total: items.length, wrong: wrong.map((w) => w.topic) }].slice(-20);
    });
    try { window.sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    results.replaceChildren();
    results.append(el('h2', { text: score === items.length ? 'Your foundations look secure' : 'Where to start' }));
    if (wrong.length === 0) {
      results.append(el('p', { text: 'Nothing to fix here. Try the Higher-tier extras or Give me five.' }));
    } else {
      results.append(el('p', { text: 'Start at the top of this list. Lower topics come first because the later ones stand on them.' }));
      const sorted = wrong.sort((a, b) => a.layer - b.layer);
      const ol = el('ol', { class: 'diag-start' });
      for (const w of sorted.slice(0, 3)) {
        const li = el('li');
        li.append(el('a', { href: `${w.topic}.html`, text: w.title }));
        ol.append(li);
      }
      results.append(ol);
      if (sorted.length > 3) {
        const more = el('details', { class: 'diag-more' });
        more.append(el('summary', { text: 'Other things to look at later' }));
        const ul2 = el('ul');
        for (const w of sorted.slice(3)) {
          const li = el('li');
          li.append(el('a', { href: `${w.topic}.html`, text: w.title }));
          ul2.append(li);
        }
        more.append(ul2);
        results.append(more);
      }
    }
    const details = el('details', { class: 'diag-answers' });
    details.append(el('summary', { text: 'See my answers' }));
    const ul = el('ul');
    for (const r of rows) ul.append(el('li', { text: `${r.n}. ${r.ok ? 'Right' : 'Not yet'}. You typed: ${r.typed || '(nothing)'}. Answer: ${r.answer}.` }));
    details.append(ul);
    results.append(details);
    const summary = `GCSE maths gaps check ${today()}: ${score} of ${items.length}. Start with: ${wrong.map((w) => w.title).join(', ') || 'nothing, all secure'}.`;
    const box = el('textarea', { class: 'duck-text', readonly: '', rows: '2', 'aria-label': 'Results you can copy for your teacher' });
    box.value = summary;
    results.append(el('p', { class: 'muted', text: 'To show your teacher, copy this line:' }), box);
    showHistory();
    results.scrollIntoView({ behavior: scrollBehaviour(), block: 'start' });
  });
}

// ---------- my marks (hub) ----------
// A plain list of where the marks you gave yourself were lost, lowest first. Stays on this device.

function showMarksSummary() {
  const root = document.querySelector('[data-marks-summary]');
  if (!root) return;
  const byTopic = new Map();
  for (const [qid, [earned, total]] of Object.entries(store.marks)) {
    const topic = qid.replace(/-\d+$/, '');
    const row = byTopic.get(topic) ?? { earned: 0, total: 0 };
    row.earned += earned;
    row.total += total;
    byTopic.set(topic, row);
  }
  if (byTopic.size === 0) return;
  const list = root.querySelector('[data-marks-list]');
  const rows = [...byTopic.entries()].sort((a, b) => a[1].earned / a[1].total - b[1].earned / b[1].total);
  list.replaceChildren();
  for (const [topic, r] of rows) {
    const title = document.querySelector(`.pyr-node a[href="${topic}"]`)?.textContent?.trim() || (topic === 'stretch' ? 'Stretch papers' : topic);
    const li = el('li');
    li.append(el('a', { href: topic === 'stretch' ? 'stretch.html' : `${topic}.html`, text: title }), ` ${r.earned} of ${r.total} marks (${Math.round((r.earned / r.total) * 100)}%)`);
    list.append(li);
  }
  root.hidden = false;
}

// ---------- start-up ----------

// ---------- timed set (stretch papers) ----------
// Five questions, one minute per mark, hints hidden until time is up. The clock and the marks live on screen only.

function startTimed() {
  const main = document.querySelector('main[data-book-page="stretch"], main[data-book-page="foundation"]');
  if (!main) return;
  const all = [...main.querySelectorAll('.q')];
  const panel = el('section', { class: 'timed-panel' });
  const wrap = el('div', { class: 'wrap narrow' });
  const startBtn = el('button', { type: 'button', class: 'btn btn-navy', text: 'Start a timed set (5 questions)' });
  const filter = el('select', { class: 'timed-filter', 'aria-label': 'Calculator or non-calculator' });
  for (const [value, label] of [['', 'Calculator and non-calculator mixed'], ['Non-calculator', 'Non-calculator questions only'], ['Calculator', 'Calculator questions only']]) filter.append(el('option', { value, text: label }));
  // A topic picker built from the "Uses:" links on the questions.
  const topicOf = (q) => q.querySelector('.qtag-from')?.getAttribute('href') ?? '';
  const calcOf = (q) => q.querySelector('.qtag-calc')?.textContent.trim() ?? '';
  const topicFilter = el('select', { class: 'timed-filter', 'aria-label': 'Which topic' });
  topicFilter.append(el('option', { value: '', text: 'Any topic' }));
  const seen = new Map();
  for (const q of all) {
    const link = q.querySelector('.qtag-from');
    if (link && !seen.has(topicOf(q))) seen.set(topicOf(q), link.textContent.replace(/^Uses:\s*/, ''));
  }
  for (const [href, label] of [...seen.entries()].sort((a, b) => a[1].localeCompare(b[1]))) topicFilter.append(el('option', { value: href, text: label }));
  // Choices made before starting: no clock at all, extra time (+25%), or a clock that starts out hidden.
  const tickBox = (label) => {
    const box = el('input', { type: 'checkbox' });
    return { box, label: el('label', { class: 'timed-tick' }, box, ` ${label}`) };
  };
  const noClockTick = tickBox('No clock: practise without time (you still mark your answers and tick your marks)');
  const extraTick = tickBox('Extra time (+25%)');
  const hideClockTick = tickBox('Hide the clock (you can show it again any time)');
  const options = el('div', { class: 'timed-options', role: 'group', 'aria-label': 'Options for the timed set' }, noClockTick.label, extraTick.label, hideClockTick.label);
  noClockTick.box.addEventListener('change', () => {
    extraTick.box.disabled = noClockTick.box.checked;
    hideClockTick.box.disabled = noClockTick.box.checked;
  });
  const clock = el('p', { class: 'timed-clock', role: 'timer', 'aria-live': 'off' });
  const clockBtn = el('button', { type: 'button', class: 'btn btn-ghost', text: 'Hide the clock' });
  const pauseBtn = el('button', { type: 'button', class: 'btn btn-ghost', text: 'Pause' });
  const moreBtn = el('button', { type: 'button', class: 'btn btn-ghost', text: 'Add 5 minutes' });
  const status = el('p', { class: 'timed-status', role: 'status', 'aria-live': 'polite', tabindex: '-1' });
  const finishBtn = el('button', { type: 'button', class: 'btn btn-gold', text: 'Finish and mark my answers' });
  const leaveBtn = el('button', { type: 'button', class: 'btn btn-ghost', text: 'Back to all questions' });
  const running = [clockBtn, pauseBtn, moreBtn, finishBtn, leaveBtn];
  running.forEach((b) => { b.hidden = true; });
  wrap.append(el('h2', { text: 'Try it against the clock' }), el('p', { text: 'You get five questions and one minute for every mark, like a real paper. Hints stay hidden until time is up. Write your working on paper. You can pause, hide the clock or add time, or practise with no clock at all.' }), filter, topicFilter, options, startBtn, clockBtn, pauseBtn, moreBtn, status, finishBtn, leaveBtn, clock);
  panel.append(wrap);
  main.querySelector('.key')?.closest('section')?.after(panel);
  let timer = null;
  let focusTimer = null;
  let chosen = [];
  let left = 0;
  let paused = false;
  let hiddenSections = [];
  const helpOf = (q, hidden) => q.querySelectorAll('.q-help').forEach((h) => { h.hidden = hidden; });
  const timeLeft = () => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  const paint = () => { clock.textContent = `Time left: ${timeLeft()}`; };
  const tally = () => {
    const earned = chosen.reduce((n, q) => n + q.querySelectorAll('.mark-box:checked').length, 0);
    const total = chosen.reduce((n, q) => n + Number(q.dataset.marks || 0), 0);
    status.textContent = `Marks so far: ${earned} of ${total}.`;
  };
  const stop = (message) => {
    window.clearInterval(timer);
    main.classList.remove('timed-running');
    clock.textContent = message;
    status.textContent = message;
    chosen.forEach((q) => helpOf(q, false));
    finishBtn.hidden = false;
    pauseBtn.hidden = true;
    moreBtn.hidden = true;
  };
  const tick = () => {
    if (paused) return;
    left -= 1;
    paint();
    if (left === 300) status.textContent = '5 minutes left.';
    if (left === 60) status.textContent = '1 minute left.';
    if (left <= 0) stop('Time is up. Open each mark scheme and tick your marks.');
  };
  // A section whose questions are all hidden would show nothing but its heading, so it is hidden too (and shown again afterwards).
  const hideEmptySections = () => {
    hiddenSections = [...main.querySelectorAll('section')].filter((sec) => {
      const qs = [...sec.querySelectorAll('.q')];
      return qs.length > 0 && qs.every((q) => q.hidden);
    });
    hiddenSections.forEach((sec) => { sec.hidden = true; });
  };
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  startBtn.addEventListener('click', () => {
    const wantCalc = (q) => !filter.value || calcOf(q) === filter.value;
    const wantTopic = (q) => !topicFilter.value || topicOf(q) === topicFilter.value;
    let pool = all.filter((q) => wantCalc(q) && wantTopic(q));
    let note = '';
    if (pool.length === 0) {
      // Nothing of that exact kind: keep the calculator choice (it changes which skills you practise) and drop the topic.
      pool = all.filter(wantCalc);
      note = ' No questions matched both choices, so the topic was dropped.';
      if (pool.length === 0) pool = [...all];
    } else if (pool.length < 5) {
      note = ` Only ${plural(pool.length, 'question')} matched your choices, so this set is shorter.`;
    }
    for (let k = pool.length - 1; k > 0; k -= 1) {
      const m = Math.floor(Math.random() * (k + 1));
      [pool[k], pool[m]] = [pool[m], pool[k]];
    }
    chosen = pool.slice(0, 5);
    const noClock = noClockTick.box.checked;
    const minutes = chosen.reduce((n, q) => n + Number(q.dataset.marks || 0), 0);
    const extra = extraTick.box.checked && !noClock;
    left = Math.ceil(minutes * 60 * (extra ? 1.25 : 1));
    paused = false;
    pauseBtn.textContent = 'Pause';
    all.forEach((q) => { q.hidden = !chosen.includes(q); });
    hideEmptySections();
    chosen.forEach((q) => helpOf(q, true));
    startBtn.hidden = true;
    filter.hidden = true;
    topicFilter.hidden = true;
    options.hidden = true;
    [leaveBtn, finishBtn].forEach((b) => { b.hidden = false; });
    if (!noClock) [clockBtn, pauseBtn, moreBtn].forEach((b) => { b.hidden = false; });
    main.classList.add('timed-running');
    // The clock sits at the top of the page and sticks there, taking its own room so it never covers a question.
    main.prepend(clock);
    clock.hidden = noClock || hideClockTick.box.checked;
    clockBtn.textContent = clock.hidden ? 'Show the clock' : 'Hide the clock';
    window.clearTimeout(focusTimer);
    if (noClock) {
      status.textContent = `${plural(chosen.length, 'question')}, no clock. Press Finish when you are ready.${note}`;
    } else {
      const shown = Math.ceil(left / 60);
      status.textContent = `${plural(chosen.length, 'question')}, ${plural(shown, 'minute')}${extra ? ' (with 25% extra time)' : ''}.${note}`;
      paint();
      timer = window.setInterval(tick, 1000);
    }
    const first = chosen[0];
    first.scrollIntoView({ block: 'start' });
    // Say what the set is first: moving focus straight away would cut that announcement off.
    focusTimer = window.setTimeout(() => first.querySelector('.q-input:not([hidden]), .mx-cell, .mc-option, .btn-check')?.focus({ preventScroll: true }), 2500);
  });
  clockBtn.addEventListener('click', () => { clock.hidden = !clock.hidden; clockBtn.textContent = clock.hidden ? 'Show the clock' : 'Hide the clock'; });
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? 'Carry on' : 'Pause';
    status.textContent = paused ? 'Paused. The clock is stopped.' : 'Carrying on.';
  });
  moreBtn.addEventListener('click', () => { left += 300; paint(); status.textContent = `5 minutes added. Time left: ${timeLeft()}.`; });
  finishBtn.addEventListener('click', () => {
    window.clearTimeout(focusTimer);
    stop('Marking time. Open each mark scheme and tick the marks you earned.');
    chosen.forEach((q) => {
      q.querySelectorAll('.btn-check').forEach((b) => { if (!b.disabled && /mark scheme/.test(b.textContent)) b.click(); });
      q.querySelector('.solution')?.classList.add('open');
    });
    finishBtn.hidden = true;
    tally();
    status.focus({ preventScroll: false });
  });
  main.addEventListener('change', (e) => { if (chosen.length && e.target.classList?.contains('mark-box')) tally(); });
  leaveBtn.addEventListener('click', () => {
    window.clearInterval(timer);
    window.clearTimeout(focusTimer);
    main.classList.remove('timed-running');
    all.forEach((q) => { q.hidden = false; helpOf(q, false); });
    hiddenSections.forEach((sec) => { sec.hidden = false; });
    hiddenSections = [];
    chosen = [];
    clock.textContent = '';
    clock.hidden = false;
    wrap.append(clock);
    status.textContent = '';
    startBtn.hidden = false;
    filter.hidden = false;
    topicFilter.hidden = false;
    options.hidden = false;
    running.forEach((b) => { b.hidden = true; });
    startBtn.focus();
  });
}

// "Set complete" under a Check-your-knowledge set once every question in it is done.
function setDoneBanner(q) {
  const section = q.closest('section.ckw, main.ks2 section.flip-section'); // KS2's Flip it is a part of the sticker too
  if (!section) return;
  const qs = [...section.querySelectorAll('.q')];
  if (qs.length === 0 || !qs.every((x) => store.done[x.dataset.qid])) return;
  if (section.querySelector('.set-done')) return;
  const wrap = section.querySelector('.wrap') ?? section;
  const next = section.nextElementSibling?.querySelector('h2');
  // KS2 says one true thing about how the part went, and ks2-rewards.mjs puts the filling sticker beside it.
  const isKs2 = Boolean(q.closest('main.ks2'));
  const words = isKs2 ? ks2PartEnding(qs.map((x) => solvedRoutes.get(x.dataset.qid))) : `Set complete: ${qs.length} of ${qs.length} done.`;
  const banner = el('p', { class: 'set-done', role: 'status', text: `${words} ` });
  if (next?.id) banner.append(el('a', { href: `#${next.id}`, text: `Next: ${next.textContent.replace(/^\u270E\s*/, '').trim()}` }));
  wrap.append(banner);
  if (isKs2) section.dispatchEvent(new CustomEvent('mc-part-done', { bubbles: true }));
}

// Anchors on every question (#q12), and ?q=5-12 shows only those questions (a homework link).
function questionRanges() {
  const page = document.querySelector('main[data-book-page="topic"]');
  if (!page) return;
  const numberOf = (q) => Number((q.dataset.qid ?? '').replace(/^.*-/, ''));
  for (const q of document.querySelectorAll('.q[data-qid]')) { if (!q.id) q.id = `q${numberOf(q)}`; }
  const asked = parseRanges(new URLSearchParams(window.location.search).get('q'));
  // Only questions this page really has: a link that asks for 1-500 must not claim to show 1-500.
  const have = new Set([...document.querySelectorAll('.q[data-qid]')].map(numberOf));
  const wanted = new Set(asked.filter((n) => have.has(n)));
  if (wanted.size === 0) return;
  document.querySelectorAll('details.recap').forEach((d) => { d.open = true; });
  for (const q of document.querySelectorAll('.q[data-qid]')) q.hidden = !wanted.has(numberOf(q));
  for (const sec of document.querySelectorAll('main section')) {
    if (sec.querySelector('.q') && ![...sec.querySelectorAll('.q')].some((q) => !q.hidden)) sec.hidden = true;
  }
  const banner = el('p', { class: 'range-banner', role: 'status', text: `${rangeBanner([...wanted].sort((x, y) => x - y))} ` });
  banner.append(el('a', { href: window.location.pathname, text: 'Show the whole page' }));
  document.querySelector('main')?.prepend(banner);
}

// Teacher answer key pages: a button to show or hide the worked solutions.
function keyPageTools() {
  const main = document.querySelector('main[data-book-page="key"]');
  if (!main) return;
  const btn = el('button', { type: 'button', class: 'btn btn-navy', 'aria-pressed': 'false', text: 'Show worked solutions' });
  btn.addEventListener('click', () => {
    const on = main.classList.toggle('show-working');
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? 'Hide worked solutions' : 'Show worked solutions';
  });
  main.querySelector('.hero-actions')?.prepend(btn);
}

// A display equation wider than the screen scrolls sideways. A scrollable box must be reachable by keyboard,
// so only the ones that really overflow become focusable (the rest are not extra Tab stops). Each one is a region,
// and two regions with the same name are a landmark-unique fault, so each is numbered in page order.
function enhanceEquations() {
  let wideEquationNumber = 0;
  for (const eq of document.querySelectorAll('.eq')) {
    if (eq.scrollWidth > eq.clientWidth + 1) {
      wideEquationNumber += 1;
      eq.setAttribute('tabindex', '0');
      eq.setAttribute('role', 'region');
      eq.setAttribute('aria-label', `Equation ${wideEquationNumber} (scroll sideways if it does not fit)`);
    }
  }
}

function start() {
  if (REVIEW) startReviewMode();
  initReadingTools();
  // A Beyond A-level practice paper in exam conditions (data-paper-kind="open") marks its own questions, all at once,
  // when the student presses "Check my paper" (public/js/beyond-paper.mjs), so they are left alone here.
  // KS2's picture puzzles (data-picture) have letters, so the questions after them keep the numbers the answer key prints.
  let pictureCount = 0;
  document.querySelectorAll('.q').forEach((q, place) => {
    const index = place - pictureCount;
    if ('picture' in q.dataset) pictureCount += 1;
    if (REVIEW || !q.closest('[data-paper-kind="open"]')) enhanceQuestion(q, index, { keepsAnswers: KEEPS_ANSWERS });
  });
  offerFreshStart();
  if (!REVIEW) document.querySelectorAll('.worked.faded').forEach(enhanceFaded);
  addListenButtons();
  startPractice().catch((e) => console.error('practice failed', e));
  startDiagnostic();
  startTimed();
  questionRanges();
  keyPageTools();
  showMarksSummary();
  enhanceChecklists();
  startExplain(BOOK_ID);
  enhanceTerms();
  enhanceEquations();
  if (BOOK_ID === 'a-level' || BOOK_ID === 'further') boxWideContent(document.querySelector('main.book'));
  enhanceGlossary();
  updateProgress();
  document.querySelector('[data-reset-progress]')?.addEventListener('click', () => {
    if (window.confirm('Clear all your saved ticks, answers and notes on this device?')) {
      saveChange((progress) => Object.assign(progress, emptyStore()));
      try { window.localStorage.removeItem(READ_KEY); } catch { /* storage may be unavailable */ }
      try { clearNotesStore(window.localStorage, BOOK_ID); } catch { /* storage may be unavailable */ }
      window.location.reload();
    }
  });
}

try {
  start();
} catch (error) {
  // If anything goes wrong, fall back to the plain page: hints and answers visible.
  document.documentElement.classList.remove('js');
  console.error('book.mjs failed; showing the static page.', error);
}
