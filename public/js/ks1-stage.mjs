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
  bar.append(plainSwitch);
  bar.after(path, status);
  main.append(nav);

  let current = clampStep(readStep(storage, pageId), steps.length);
  let plain = false;
  try { plain = storage.getItem(PLAIN_KEY) === 'on'; } catch { /* ignore */ }

  const contentsLinks = [...main.querySelectorAll('.ks1-contents a')];
  const finishedSteps = new Set();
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
    const states = starStates(current, finished);
    stars.forEach((star, index) => {
      star.dataset.state = states[index];
      star.querySelector('span').textContent = `${steps[index].dataset.stepLabel}: ${STATE_WORDS[states[index]]}${index === current && states[index] === 'done' ? ', you are here' : ''}`;
      if (index === current) star.setAttribute('aria-current', 'step'); else star.removeAttribute('aria-current');
    });
    contentsLinks.forEach((link, index) => { if (index === current && !plain) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current'); });
    back.disabled = current === 0;
    next.disabled = current === steps.length - 1;
    nav.hidden = plain;
    path.hidden = plain;
    plainSwitch.textContent = plain ? 'Show one step at a time' : 'Show the whole page';
    plainSwitch.setAttribute('aria-pressed', String(plain));
    const statusWords = plain ? '' : stepWords(current, steps.length, steps[current].dataset.stepLabel);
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
  const go = (index) => { current = clampStep(index, steps.length); saveStep(storage, pageId, current); render(true); };
  // "On this page": a tap on a part goes to that step (the other steps are hidden, so the link's own jump would find nothing).
  contentsLinks.forEach((link, index) => link.addEventListener('click', (event) => {
    if (plain) return; // the whole page is on show: the link scrolls as usual
    event.preventDefault();
    go(index);
  }));
  back.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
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
  return { go, get current() { return current; } };
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') initStage(document, window.localStorage);
