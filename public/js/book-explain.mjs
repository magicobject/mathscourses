// "Explain the idea": a box at the end of a topic where a student explains the big idea out loud, or writes notes for
// their future self, then checks the explanation against a model and a short checklist.
//
// Privacy (docs/explain-the-idea-design.md, security-architect review 23 Dec 2026):
//  - The notes and ticks live in their own localStorage key, apart from progress, so a stale tab or a page restored by
//    the Back button can never write a deleted note back. Every write re-reads the key and changes one topic only.
//  - Nothing is sent anywhere. The box turns spellcheck off, because some browsers send spellchecked text to a third party.
//  - A note is only ever put on the page through .value and textContent, never as HTML.

export const NOTE_MAX_CHARACTERS = 1500;
export const POINTS_MAX = 8;
// Books for younger children: spoken only. No notes box, nothing typed and nothing stored (owner decision, 22 Dec 2026).
const SPOKEN_ONLY_BOOKS = new Set(['ks2']);
export const isSpokenOnly = (bookId) => SPOKEN_ONLY_BOOKS.has(bookId);
const TOPIC_ID = /^[a-z0-9-]{1,60}$/;
const TOPICS_MAX = 200;
const SAVE_DELAY_MS = 400;

export const notesKey = (bookId) => `mc-${bookId}-notes-v1`;

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// Turns whatever is in storage into a store with only well-formed topics, notes and ticks.
export function cleanNotesStore(raw) {
  const clean = { notes: {}, ticks: {} };
  if (!isPlainObject(raw)) return clean;
  let topics = 0;
  if (isPlainObject(raw.notes)) {
    for (const topic of Object.keys(raw.notes)) {
      if (topics >= TOPICS_MAX) break;
      const note = raw.notes[topic];
      if (TOPIC_ID.test(topic) && typeof note === 'string' && note.length > 0) {
        clean.notes[topic] = note.slice(0, NOTE_MAX_CHARACTERS);
        topics += 1;
      }
    }
  }
  if (isPlainObject(raw.ticks)) {
    for (const topic of Object.keys(raw.ticks)) {
      const ticks = raw.ticks[topic];
      if (TOPIC_ID.test(topic) && Array.isArray(ticks) && ticks.length > 0 && Object.keys(clean.ticks).length < TOPICS_MAX) {
        clean.ticks[topic] = ticks.slice(0, POINTS_MAX).map((tick) => (tick === 1 ? 1 : 0));
      }
    }
  }
  return clean;
}

export function readNotesStore(storage, bookId) {
  try {
    const text = storage.getItem(notesKey(bookId));
    return cleanNotesStore(text ? JSON.parse(text) : null);
  } catch {
    return cleanNotesStore(null);
  }
}

function writeNotesStore(storage, bookId, store) {
  try {
    if (Object.keys(store.notes).length === 0 && Object.keys(store.ticks).length === 0) storage.removeItem(notesKey(bookId));
    else storage.setItem(notesKey(bookId), JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

// Changes one topic and leaves the rest as it finds them. Returns true when the change reached storage.
// `change` may hold `note` (a string; empty removes it) and/or `ticks` (an array of 0 and 1).
export function saveTopic(storage, bookId, topic, change) {
  if (!TOPIC_ID.test(topic)) return false;
  const store = readNotesStore(storage, bookId);
  if (typeof change.note === 'string') {
    if (change.note.length === 0) delete store.notes[topic];
    else store.notes[topic] = change.note.slice(0, NOTE_MAX_CHARACTERS);
  }
  if (Array.isArray(change.ticks)) {
    const ticks = change.ticks.slice(0, POINTS_MAX).map((tick) => (tick === 1 ? 1 : 0));
    if (ticks.some((tick) => tick === 1)) store.ticks[topic] = ticks;
    else delete store.ticks[topic];
  }
  return writeNotesStore(storage, bookId, store);
}

// "Clear my ticks on this device" calls this: every note and tick goes.
export function clearNotesStore(storage, bookId) {
  try { storage.removeItem(notesKey(bookId)); return true; } catch { return false; }
}

// ---------- the box on the page ----------

function el(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  node.append(...kids);
  return node;
}

function browserStorage() {
  try { return window.localStorage; } catch { return null; }
}

export function enhanceExplain(section, bookId) {
  const topic = section.dataset.explain ?? '';
  const pointItems = [...section.querySelectorAll('.explain-points > li')].slice(0, POINTS_MAX);
  const model = section.querySelector('.explain-model');
  if (!TOPIC_ID.test(topic) || !model || pointItems.length === 0) return;
  const spokenOnly = isSpokenOnly(bookId);
  const storage = spokenOnly ? null : browserStorage();
  addHelp(section);
  const checkBody = el('div', { class: 'explain-check-body', id: `explain-check-${topic}` });
  checkBody.hidden = true;
  model.before(checkBody);
  checkBody.append(model, section.querySelector('.explain-points-wrap') ?? section.querySelector('.explain-points'));

  const checkButton = el('button', { type: 'button', class: 'btn btn-navy explain-check-button', 'aria-expanded': 'false', 'aria-controls': checkBody.id, text: 'Check my explanation' });
  if (spokenOnly) wireSpokenOnly(section, checkBody, checkButton, pointItems);
  else wireWithNotes(section, checkBody, checkButton, pointItems, topic, bookId, storage);
}

// A short, fixed note on how to explain well (the Feynman technique). Plain text built here, so every book's box gets the same words.
function addHelp(section) {
  const prompt = section.querySelector('.explain-prompt');
  if (!prompt) return;
  const help = el('details', { class: 'explain-help' },
    el('summary', { text: 'How to explain well' }),
    el('p', { text: 'Explain the idea as if to someone who has never met it. Listen to yourself as you go. Notice any point where you skip a step, slow down or hand wave ("and then it works out"). That is a gap in your understanding. Go back to the lesson, fill the gap, then explain again, in simpler words.' }),
    el('p', { text: 'This way of learning is often called the Feynman technique.' }));
  const sayLine = prompt.nextElementSibling;
  (sayLine?.tagName === 'P' ? sayLine : prompt).after(help);
}

function wireSpokenOnly(section, checkBody, checkButton, pointItems) {
  checkBody.before(checkButton);
  const boxes = pointItems.map((item) => {
    const back = item.querySelector('.explain-back');
    const text = el('span', { class: 'explain-point-text' });
    for (const node of [...item.childNodes]) if (node !== back) text.append(node);
    const box = el('input', { type: 'checkbox' });
    item.prepend(el('label', {}, box, text));
    // An unticked point shows its "Look again" link from the start.
    return { box, back };
  });
  boxes.forEach(({ box, back }) => box.addEventListener('change', () => { if (back) back.hidden = box.checked; }));
  checkButton.addEventListener('click', () => {
    const opening = checkBody.hidden;
    checkBody.hidden = !opening;
    checkButton.setAttribute('aria-expanded', String(opening));
    checkButton.textContent = opening ? 'Hide my check' : 'Check my explanation';
  });
}

function wireWithNotes(section, checkBody, checkButton, pointItems, topic, bookId, storage) {
  // Notes for future me
  const areaId = `explain-notes-${topic}`;
  const area = el('textarea', {
    id: areaId, class: 'explain-text', rows: '6', maxlength: String(NOTE_MAX_CHARACTERS), autocomplete: 'off', autocapitalize: 'off',
    spellcheck: 'false', placeholder: 'Explain the idea in your own words. Use an example with numbers.',
  });
  const label = el('label', { for: areaId, class: 'explain-label', text: 'Your notes for future you' });
  const privacyNote = el('p', { class: 'muted explain-note', text: 'Saved in this browser. Anyone who uses it can read this. Please do not write your name, your school or where you live.' });
  const status = el('p', { class: 'muted explain-status', role: 'status', 'aria-live': 'polite' });
  const deleteButton = el('button', { type: 'button', class: 'btn btn-ghost explain-delete', text: 'Delete this note' });
  const notes = el('details', { class: 'duck-typed explain-notes' }, el('summary', { text: 'Notes for future me' }), label, area, privacyNote, deleteButton, status);

  checkBody.before(notes, checkButton);

  // The checklist: a tick box on each point. An unticked point shows a link back to the lesson.
  const boxes = pointItems.map((item) => {
    const back = item.querySelector('.explain-back');
    const text = el('span', { class: 'explain-point-text' });
    for (const node of [...item.childNodes]) if (node !== back) text.append(node);
    const box = el('input', { type: 'checkbox' });
    item.prepend(el('label', {}, box, text));
    if (back) back.hidden = true;
    return { box, back };
  });
  const showBackLinks = () => boxes.forEach(({ box, back }) => { if (back) back.hidden = box.checked; });

  const readTicks = () => boxes.map(({ box }) => (box.checked ? 1 : 0));
  const showSavedState = () => {
    const store = readNotesStore(storage, bookId);
    area.value = store.notes[topic] ?? '';
    const ticks = store.ticks[topic] ?? [];
    boxes.forEach(({ box }, index) => { box.checked = ticks[index] === 1; });
    showBackLinks();
    deleteButton.disabled = area.value.length === 0;
    if (area.value.length > 0) notes.open = true;
  };
  if (storage) showSavedState();
  else status.textContent = 'Notes cannot be saved in this browser, so they will be lost when you leave the page.';
  deleteButton.disabled = area.value.length === 0;

  let pendingSave = 0;
  const cancelPendingSave = () => { window.clearTimeout(pendingSave); pendingSave = 0; };
  const reportSave = (saved) => { status.textContent = saved ? 'Saved in this browser.' : 'This could not be saved in this browser.'; };
  const saveNow = () => {
    cancelPendingSave();
    if (!storage) return;
    reportSave(saveTopic(storage, bookId, topic, { note: area.value }));
    deleteButton.disabled = area.value.length === 0;
  };

  area.addEventListener('input', () => {
    cancelPendingSave();
    deleteButton.disabled = area.value.length === 0;
    pendingSave = window.setTimeout(saveNow, SAVE_DELAY_MS);
  });
  deleteButton.addEventListener('click', () => {
    cancelPendingSave();
    const deleted = storage ? saveTopic(storage, bookId, topic, { note: '' }) : true;
    if (deleted) {
      area.value = '';
      deleteButton.disabled = true;
      status.textContent = 'Note deleted.';
    } else {
      status.textContent = 'This note could not be deleted. Clear this site\u2019s data in your browser to remove it.';
    }
    area.focus();
  });
  boxes.forEach(({ box }) => box.addEventListener('change', () => {
    showBackLinks();
    if (storage) saveTopic(storage, bookId, topic, { ticks: readTicks() });
  }));
  checkButton.addEventListener('click', () => {
    const opening = checkBody.hidden;
    checkBody.hidden = !opening;
    checkButton.setAttribute('aria-expanded', String(opening));
    checkButton.textContent = opening ? 'Hide my check' : 'Check my explanation';
  });

  // A page put back from memory, or a change made in another tab, must not write old text over a newer store.
  window.addEventListener('pageshow', (event) => { if (event.persisted) { cancelPendingSave(); if (storage) showSavedState(); } });
  window.addEventListener('storage', (event) => { if (event.key === notesKey(bookId) || event.key === null) { cancelPendingSave(); if (storage) showSavedState(); } });
  window.addEventListener('pagehide', () => { if (pendingSave) saveNow(); });
}

export function startExplain(bookId) {
  for (const section of document.querySelectorAll('.explain-idea')) enhanceExplain(section, bookId);
}
