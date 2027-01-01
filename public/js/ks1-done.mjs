// Which missions have been finished, kept on this device only (owner decision, 31 Dec 2026; docs/ks1-recommendations.md
// R17). Nothing is sent anywhere. A mission is finished when every step before the last has its star and the last is on
// show (ks1-stage.mjs). The missions page marks those cards, offers the next lesson, and can forget them all again, for a
// tablet that several children use.

export const DONE_KEY = 'mc-ks1-done-v1';
export const STARS_KEY = 'mc-ks1-stars-v1';
/** The stage's own key (ks1-stage.mjs, STAGE_KEY), cleared by "Start again" so a mission opens at its first step. */
const STEP_KEY = 'mc-ks1-stage-v1';
const MAX_KEPT = 200;
const MISSION_ID = /^y[12]-[a-z0-9-]+$/;

/** The finished missions' ids. Anything stored that is not a list of mission ids is read as nothing. */
export function readDone(storage) {
  try {
    const kept = JSON.parse(storage.getItem(DONE_KEY) ?? '[]');
    return new Set(Array.isArray(kept) ? kept.filter((id) => typeof id === 'string' && MISSION_ID.test(id)).slice(0, MAX_KEPT) : []);
  } catch {
    return new Set();
  }
}

export function markDone(storage, id) {
  const done = readDone(storage);
  if (!MISSION_ID.test(id) || done.has(id)) return;
  done.add(id);
  try { storage.setItem(DONE_KEY, JSON.stringify([...done])); } catch { /* storage may be unavailable */ }
}

function readAllStars(storage) {
  try {
    const kept = JSON.parse(storage.getItem(STARS_KEY) ?? '{}');
    return kept && typeof kept === 'object' && !Array.isArray(kept) ? kept : {};
  } catch {
    return {};
  }
}

/** The numbers of the steps of one mission whose star has been earned on this device. */
export function readStars(storage, id) {
  const kept = readAllStars(storage)[id];
  return new Set(Array.isArray(kept) ? kept.filter((step) => Number.isInteger(step) && step >= 0 && step < 20) : []);
}

export function keepStars(storage, id, steps) {
  if (!MISSION_ID.test(id) || steps.length === 0) return;
  const all = readAllStars(storage);
  all[id] = [...steps];
  try { storage.setItem(STARS_KEY, JSON.stringify(all)); } catch { /* storage may be unavailable */ }
}

/** The first mission not yet finished, in the order the page lists them; null when there is none. */
export const nextToDo = (ids, done) => ids.find((id) => !done.has(id)) ?? null;

/** Marks the missions page: a "Done" badge on each finished card, and the next lesson above the list. */
export function initDone(doc, storage) {
  const main = doc.querySelector('main[data-book-page="hub"].ks1');
  // Once only: the stage imports this module too, and a browser may load it a second time under its stamped address.
  if (!main || main.dataset.doneMarked !== undefined) return;
  main.dataset.doneMarked = '';
  const cards = [...main.querySelectorAll('.ks1-card.live[data-mission]')];
  const done = readDone(storage);
  const finished = cards.filter((card) => done.has(card.dataset.mission));
  if (finished.length === 0) return;
  for (const card of finished) {
    const badge = doc.createElement('p');
    badge.className = 'ks1-done';
    badge.textContent = 'Done';
    card.querySelector('h3').after(badge);
  }
  const box = doc.createElement('div');
  box.className = 'ks1-carry-on';
  const nextId = nextToDo(cards.map((card) => card.dataset.mission), done);
  const next = cards.find((card) => card.dataset.mission === nextId)?.querySelector('h3 a');
  if (next) {
    const link = doc.createElement('a');
    link.className = 'ks1-switch ks1-next-lesson';
    link.href = next.getAttribute('href');
    link.textContent = `Next lesson: ${next.textContent}`;
    box.append(link);
  }
  const forget = doc.createElement('button');
  forget.type = 'button';
  forget.className = 'ks1-switch ks1-forget';
  forget.textContent = 'Start again';
  forget.addEventListener('click', () => {
    // One press could be a slip: the first asks, the second clears.
    if (forget.dataset.asked === undefined) {
      forget.dataset.asked = '';
      forget.textContent = 'Yes, start again';
      return;
    }
    try { for (const key of [DONE_KEY, STARS_KEY, STEP_KEY]) storage.removeItem(key); } catch { /* ignore */ }
    for (const badge of main.querySelectorAll('.ks1-done')) badge.remove();
    const said = doc.createElement('p');
    said.setAttribute('role', 'status');
    said.tabIndex = -1;
    box.replaceChildren(said);
    said.textContent = 'No missions are marked as done.';
    said.focus();
  });
  box.append(forget);
  main.querySelector('nav.ks1-years:not(.ks1-adults)')?.after(box);
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  try { initDone(document, window.localStorage); } catch { /* storage may be unavailable */ }
}
