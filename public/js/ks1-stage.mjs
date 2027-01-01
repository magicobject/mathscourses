import { keepStars, markDone, readStars } from './ks1-done.mjs';
// The KS1 stage (docs/ks1-design.md section 4): a mission page shown one step at a time, with a path of stars.
// The page is an ordinary scrolling page first; this only hides the steps that are not current. With scripts off,
// or with "Show the whole page" chosen, every step is on show. Where the child got to is kept in this browser's
// localStorage only (key mc-ks1-stage-v1). Nothing is sent anywhere.

export const STAGE_KEY = 'mc-ks1-stage-v1';
export const PLAIN_KEY = 'mc-ks1-plain-v1';

/** Keeps a step number inside 0 .. count - 1; anything that is not a whole number becomes the first step. */
export function clampStep(index, count) {
  if (!Number.isInteger(index) || count < 1) return 0;
  return Math.min(Math.max(index, 0), count - 1);
}

/**
 * A step is finished (owner decision, 20 Dec 2026: the star rewards finishing, not moving on) when it has questions and every
 * one is answered right, or, for a step with no question to answer, when the child has gone on past it.
 * @param {number} questionCount @param {number} rightCount @param {boolean} isPassed
 */
export function isStepFinished(questionCount, rightCount, isPassed) {
  return questionCount > 0 ? rightCount >= questionCount : isPassed;
}

/** For the star path: a finished step is "done" (lit), the current step is "now", every other step is still to do. */
export function starStates(index, finished) {
  return finished.map((isFinished, step) => (isFinished ? 'done' : step === index ? 'now' : 'todo'));
}

/**
 * Where Next or Back goes (owner, 29 Dec 2026: one question on the screen at a time). A step with several questions shows
 * them one by one, and the same two buttons walk through them before they change the step.
 * @param {number} step the current step @param {number} question the question on show in it
 * @param {number[]} questionCounts how many questions each step has @param {1 | -1} direction
 * @returns {{ step: number, question: number | null }} question is null when the step changes (it keeps its own place)
 */
export function nextPlace(step, question, questionCounts, direction) {
  const count = questionCounts[step] ?? 0;
  if (direction > 0 && question < count - 1) return { step, question: question + 1 };
  if (direction < 0 && question > 0 && count > 0) return { step, question: question - 1 };
  return { step: clampStep(step + direction, questionCounts.length), question: null };
}

/** "Question 2 of 4" */
export function questionWords(index, count) {
  return `Question ${index + 1} of ${count}`;
}

/** The words for the star path's screen-reader text and the live message. */
export function stepWords(index, count, label) {
  return `Step ${index + 1} of ${count}: ${label}`;
}

export const STATE_WORDS = { done: 'done', now: 'you are here', todo: 'still to do' };

/** @param {Storage} storage @param {string} pageId */
export function readStep(storage, pageId) {
  try { return Number(JSON.parse(storage.getItem(STAGE_KEY) ?? '{}')[pageId]); } catch { return 0; }
}

/** @param {Storage} storage @param {string} pageId @param {number} index */
export function saveStep(storage, pageId, index) {
  try {
    const all = JSON.parse(storage.getItem(STAGE_KEY) ?? '{}');
    storage.setItem(STAGE_KEY, JSON.stringify({ ...all, [pageId]: index }));
  } catch { /* storage may be unavailable */ }
}

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><polygon points="12,2 15,9 22,9.5 16.5,14 18.5,21.5 12,17.5 5.5,21.5 7.5,14 2,9.5 9,9"/></svg>';

/** Builds the stage around the steps of `main`. Returns a small handle so a test can drive it. */
export function initStage(doc, storage) {
  const main = doc.querySelector('main[data-ks1-stage]');
  if (!main) return null;
  const steps = [...main.querySelectorAll(':scope > section.ks1-step')];
  if (steps.length < 2) return null;
  const pageId = main.dataset.topic ?? 'page';

  const bar = main.querySelector('.ks1-stage-bar');
  const path = doc.createElement('ol');
  path.className = 'ks1-stars';
  path.setAttribute('aria-label', 'Your path of stars');
  const stars = steps.map(() => {
    const item = doc.createElement('li');
    item.className = 'ks1-star';
    item.innerHTML = `${STAR}<span class="ks1-visually-hidden"></span>`;
    path.append(item);
    return item;
  });
  const status = doc.createElement('p');
  status.className = 'ks1-visually-hidden';
  status.setAttribute('role', 'status');
  const back = doc.createElement('button');
  back.type = 'button'; back.className = 'ks1-nav ks1-nav-back'; back.textContent = 'Back';
  const next = doc.createElement('button');
  next.type = 'button'; next.className = 'ks1-nav ks1-nav-next'; next.textContent = 'Next';
  const nav = doc.createElement('div');
  nav.className = 'ks1-stage-nav';
  nav.append(back, next);
  const plainSwitch = doc.createElement('button');
  plainSwitch.type = 'button'; plainSwitch.className = 'ks1-switch ks1-plain-switch';
  // Calm, Play, Reading options and the whole-page switch sit behind one Options button, so the lesson starts higher on a
  // phone (owner decision, 31 Dec 2026). It starts closed on every visit. The CSS does the hiding; while the whole page is
  // on show its "Show one step at a time" button stays out, so nobody is left without a way back.
  const options = doc.createElement('button');
  options.type = 'button'; options.className = 'ks1-switch ks1-options-switch'; options.textContent = 'Options';
  options.setAttribute('aria-expanded', 'false');
  options.addEventListener('click', () => {
    options.setAttribute('aria-expanded', String(bar.classList.toggle('ks1-options-open')));
  });
  const controls = bar.querySelector('[data-ks1-controls]');
  if (controls) {
    controls.id ||= 'ks1-controls';
    options.setAttribute('aria-controls', controls.id);
    controls.before(options, plainSwitch);
  } else bar.append(options, plainSwitch);
  bar.after(path, status);
  main.append(nav);

  let current = clampStep(readStep(storage, pageId), steps.length);
  let plain = false;
  try { plain = storage.getItem(PLAIN_KEY) === 'on'; } catch { /* ignore */ }

  const contentsLinks = [...main.querySelectorAll('.ks1-contents a')];
  // Stars earned on an earlier visit stay lit (ks1-done.mjs): the answers themselves start fresh.
  const earned = readStars(storage, pageId);
  const finishedSteps = new Set(steps.filter((_, index) => earned.has(index)));
  // One question at a time: a step's questions, the one on show in each step, and a row of dots that says how many there are.
  const questionsOf = steps.map((step) => [...step.querySelectorAll(':scope > .q, :scope > .ks1-q')]);
  const questionAt = steps.map(() => 0);
  let printing = false;
  const dotsOf = questionsOf.map((questions) => {
    if (questions.length < 2) return null;
    const row = doc.createElement('ol');
    row.className = 'ks1-q-dots';
    row.setAttribute('aria-label', 'Questions in this step');
    row.append(...questions.map(() => { const dot = doc.createElement('li'); dot.innerHTML = '<span class="ks1-visually-hidden"></span>'; return dot; }));
    questions[0].before(row);
    return row;
  });
  const isRight = (question) => question.classList.contains('q-correct');
  // "Press Next" is shown, and read aloud, only while there is a Next button to press.
  const nextLines = [...main.querySelectorAll('[data-next-words]')];
  const renderNextLines = () => { for (const line of nextLines) line.hidden = plain || printing; };
  const renderQuestions = () => {
    questionsOf.forEach((questions, stepIndex) => {
      const row = dotsOf[stepIndex];
      if (!row) return;
      const isOneAtATime = !plain && !printing;
      row.hidden = !isOneAtATime;
      questions.forEach((question, index) => {
        question.hidden = isOneAtATime && index !== questionAt[stepIndex];
        const dot = row.children[index];
        const state = isRight(question) ? 'done' : index === questionAt[stepIndex] ? 'now' : 'todo';
        dot.dataset.state = state;
        dot.querySelector('span').textContent = `${questionWords(index, questions.length)}: ${STATE_WORDS[state]}${state === 'done' && index === questionAt[stepIndex] ? ', you are here' : ''}`;
        if (index === questionAt[stepIndex]) dot.setAttribute('aria-current', 'step'); else dot.removeAttribute('aria-current');
      });
    });
  };
  const render = (moveFocus) => {
    main.classList.toggle('ks1-stage-on', !plain);
    // "On this page" comes before the work on the first step only (CSS): on a phone it pushed every later step two screens down.
    main.classList.toggle('ks1-step-first', current === 0);
    steps.forEach((step, index) => { step.hidden = !plain && index !== current; });
    const finished = steps.map((step, index) => {
      const questions = step.querySelectorAll('.q, .ks1-q');
      if (!finishedSteps.has(step) && isStepFinished(questions.length, step.querySelectorAll('.q.q-correct, .ks1-q.q-correct').length, index < current)) finishedSteps.add(step);
      return finishedSteps.has(step); // once finished a star stays lit, even if a question is tried again
    });
    keepStars(storage, pageId, finished.flatMap((isFinished, index) => (isFinished ? [index] : [])));
    // Every step before the last has its star, and the child is on the last: the mission is finished (ks1-done.mjs).
    if (current === steps.length - 1 && finished.slice(0, -1).every(Boolean)) markDone(storage, pageId);
    const states = starStates(current, finished);
    stars.forEach((star, index) => {
      star.dataset.state = states[index];
      star.querySelector('span').textContent = `${steps[index].dataset.stepLabel}: ${STATE_WORDS[states[index]]}${index === current && states[index] === 'done' ? ', you are here' : ''}`;
      if (index === current) star.setAttribute('aria-current', 'step'); else star.removeAttribute('aria-current');
    });
    contentsLinks.forEach((link, index) => { if (index === current && !plain) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current'); });
    renderQuestions();
    renderNextLines();
    const shownQuestions = plain ? 0 : questionsOf[current].length;
    const isLastQuestion = shownQuestions < 2 || questionAt[current] >= shownQuestions - 1;
    back.disabled = current === 0 && (shownQuestions < 2 || questionAt[current] === 0);
    next.disabled = current === steps.length - 1 && isLastQuestion;
    // Next stands out once the question on show is right: that is the moment to press it.
    next.classList.toggle('ks1-nav-go', shownQuestions > 0 && isRight(questionsOf[current][questionAt[current]]));
    nav.hidden = plain;
    path.hidden = plain;
    plainSwitch.textContent = plain ? 'Show one step at a time' : 'Show the whole page';
    plainSwitch.setAttribute('aria-pressed', String(plain));
    const whichQuestion = shownQuestions > 1 ? `. ${questionWords(questionAt[current], shownQuestions)}` : '';
    const statusWords = plain ? '' : `${stepWords(current, steps.length, steps[current].dataset.stepLabel)}${whichQuestion}`;
    if (status.textContent !== statusWords) status.textContent = statusWords; // not said again when only a star changed
    if (moveFocus && !plain) {
      const heading = steps[current].querySelector('h2');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        // The new step starts at the top of the screen (on the first step, the top of the page, where "On this page" is).
        if (current === 0) main.scrollIntoView({ block: 'start' }); else heading.scrollIntoView({ block: 'start' });
      }
    }
  };
  // Tells the voice what the child's press has just brought on (public/js/ks1-voice.mjs reads it aloud with Play on).
  const announce = () => { if (!plain) steps[current].dispatchEvent(new CustomEvent('ks1-on-show')); };
  const go = (index) => { current = clampStep(index, steps.length); saveStep(storage, pageId, current); render(true); announce(); };
  // Back and Next walk through a step's questions first, then change the step.
  const move = (direction) => {
    if (plain) { go(current + direction); return; }
    const place = nextPlace(current, questionAt[current], questionsOf.map((questions) => (questions.length > 1 ? questions.length : 0)), direction);
    if (place.question === null) { go(place.step); return; }
    questionAt[current] = place.question;
    render(false);
    const question = questionsOf[current][place.question];
    const words = question.querySelector('.qtext') ?? question;
    words.tabIndex = -1;
    words.focus({ preventScroll: true });
    (dotsOf[current] ?? question).scrollIntoView({ block: 'start' });
    announce();
  };
  // "On this page": a tap on a part goes to that step (the other steps are hidden, so the link's own jump would find nothing).
  contentsLinks.forEach((link, index) => link.addEventListener('click', (event) => {
    if (plain) return; // the whole page is on show: the link scrolls as usual
    event.preventDefault();
    go(index);
  }));
  back.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  // Every step and question is open while printing, whatever is on the screen. book.css then keeps a worksheet to its
  // typed questions ("Try it"); "Print with answers" has every step.
  if (typeof window !== 'undefined') {
    const hidden = new Set();
    window.addEventListener('beforeprint', () => {
      printing = true;
      renderQuestions();
      renderNextLines();
      for (const step of steps) if (step.hidden) { hidden.add(step); step.hidden = false; }
    });
    window.addEventListener('afterprint', () => {
      printing = false;
      for (const step of hidden) step.hidden = true;
      hidden.clear();
      renderQuestions();
      renderNextLines();
    });
  }
  plainSwitch.addEventListener('click', () => {
    plain = !plain;
    try { storage.setItem(PLAIN_KEY, plain ? 'on' : 'off'); } catch { /* ignore */ }
    render(false);
  });
  // The side buttons (Top, the two print icons) are fixed to the corner where Next is: while Back and Next are on the
  // screen they stand aside (CSS), so they never sit on top of Next.
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver((entries) => {
      for (const entry of entries) doc.body.classList.toggle('ks1-nav-in-view', entry.isIntersecting);
    }).observe(nav);
  }
  // Answering the last question of a step finishes it: its star lights now, not when the child moves on.
  main.addEventListener('mc-solved', () => render(false));
  render(false);
  return { go, move, get current() { return current; }, get question() { return questionAt[current]; } };
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') initStage(document, window.localStorage);
