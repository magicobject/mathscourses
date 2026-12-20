// KS1 rewards on the stage (docs/ks1-plan.md section 4.4, docs/ks1-design.md sections 2, 5, 6). Three small things, and no more:
//  - a right answer gets a short sparkle and a rising chime;
//  - "have another go" gets one soft low note (and nothing drawn);
//  - finishing a step lights its star on the path (owner decision, 20 Dec 2026: the star rewards finishing, not moving on), once per
//    visit to the page, (a small shine mark, so lit and unlit differ by shape and not colour) with a little "ting". The stage works out
//    when a step is finished (ks1-stage.mjs, isStepFinished); this file only notices the star light up.
// Never: streaks, timers, scores, leaderboards, random or "mystery" rewards, or anything that is spent. A reward is told by
// words and shape as well (the page's own message and the star), never by sound or movement alone. Calm: the sparkle is not
// drawn at all (design section 5, rule 4). The sound follows the Sound switch (ks1-sounds.mjs). Nothing is kept or sent.
// It asks for a sound by sending a page event; ks1-sounds.mjs listens, so the sound switch is honoured in one place.

export const EFFECT_EVENT = 'ks1-effect';

export const SPARKLE_MAX_MS = 800;

/** What a feedback message's class says: a right answer, "have another go", or neither. */
export function feedbackKind(className, text = '') {
  const classes = String(className ?? '').split(/\s+/);
  if (classes.includes('ok')) return 'right';
  // "Nearly" (right value, wrong form) and pressing Check on an empty box are not wrong answers: no low note.
  if (classes.includes('oops') && !/^Type an answer first/.test(String(text).trim())) return 'again';
  return null;
}

/** A star is earned when it goes from "now" to "done" (its step finished); going back, or loading a finished page, earns nothing new. */
export function starJustEarned(before, after) {
  return before === 'now' && after === 'done';
}

/** The sparkle is drawn only when the page is not calm. */
export function shouldDrawSparkle(calm) {
  return !calm;
}

const SHINE = '<path class="ks1-shine" d="M8 6.5 L10.5 4.5" fill="none"/>';
const SPARKLE = '<svg viewBox="0 0 48 24" aria-hidden="true" focusable="false"><path d="M10 2 L12 10 L20 12 L12 14 L10 22 L8 14 L0 12 L8 10 Z"/><path d="M34 4 L35.5 10 L42 12 L35.5 14 L34 20 L32.5 14 L26 12 L32.5 10 Z"/></svg>';

/** Draws one sparkle on a question and takes it away again; one at a time. */
export function drawSparkle(doc, question, win) {
  question.querySelector(':scope > .ks1-sparkle')?.remove();
  const mark = doc.createElement('span');
  mark.className = 'ks1-sparkle';
  mark.setAttribute('aria-hidden', 'true');
  mark.innerHTML = SPARKLE;
  question.append(mark);
  win.setTimeout(() => mark.remove(), SPARKLE_MAX_MS + 100);
}

/** @param {Document} doc @param {Window} win */
export function initRewards(doc, win) {
  const main = doc.querySelector('main.ks1');
  if (!main) return;
  const playEffect = (name) => doc.dispatchEvent(new win.CustomEvent(EFFECT_EVENT, { detail: name }));
  const isCalm = () => doc.documentElement.classList.contains('ks1-calm');

  main.addEventListener('mc-solved', (event) => {
    const question = event.target instanceof win.Element ? event.target.closest('.q, .ks1-q') : null;
    playEffect('right');
    if (question && shouldDrawSparkle(isCalm())) drawSparkle(doc, question, win);
  });

  const feedbackWatcher = new win.MutationObserver((records) => {
    for (const record of records) {
      const target = record.target;
      if (!(target instanceof win.Element) || !target.classList.contains('q-feedback')) continue;
      if (feedbackKind(target.className, target.textContent) === 'again' && feedbackKind(record.oldValue) !== 'again') playEffect('again');
    }
  });
  feedbackWatcher.observe(main, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });

  const stars = [...main.querySelectorAll('.ks1-star')];
  const lastState = new Map();
  const tinged = new Set();
  for (const star of stars) {
    lastState.set(star, star.dataset.state);
    star.querySelector('svg')?.insertAdjacentHTML('beforeend', SHINE);
  }
  const starWatcher = new win.MutationObserver((records) => {
    for (const record of records) {
      const star = record.target;
      const before = lastState.get(star);
      const after = star.dataset.state;
      lastState.set(star, after);
      if (starJustEarned(before, after) && !tinged.has(star)) { tinged.add(star); playEffect('star'); }
    }
  });
  for (const star of stars) starWatcher.observe(star, { attributes: true, attributeFilter: ['data-state'] });
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') initRewards(document, window);
