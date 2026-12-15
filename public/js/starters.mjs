// The lesson starters (docs/starters.md): today's starter, a random one, a chosen number, the filters on the front page,
// arrow keys for previous and next, full-screen presenting, and the class picker. The class a teacher picks is kept on
// this device only (localStorage, CLASS_KEY); nothing is sent anywhere.

const DAYS_BEFORE_MONTH = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

/**
 * Day of the year as if every year had 365 days: 1 for 1 January, 365 for 31 December. 29 February counts as 28 February,
 * so a starter placed on a date (Pi Day is 73) is on that date in leap years too.
 * @param {Date} date
 */
export function dayOfYear(date) {
  const month = date.getMonth();
  const day = month === 1 ? Math.min(date.getDate(), 28) : date.getDate();
  return DAYS_BEFORE_MONTH[month] + day;
}

/** Starters 1 to 365 follow the calendar; any after that are extras, reached by number, the list, Random or Next. */
export const CALENDAR_DAYS = 365;

/** Today's starter for a class: today's number, or the next calendar starter (1 to 365) that suits the class. Never an extra. @param {Date} date @param {string} levelCodes @param {string} chosen */
export function todaysNumberFor(date, levelCodes, chosen) {
  const calendarCodes = levelCodes.slice(0, CALENDAR_DAYS);
  return nearestSuiting(calendarCodes, todaysNumber(date, calendarCodes.length), 0, chosen);
}

/** Today's starter number: the day of the year, wrapping round if there are fewer starters than days. */
export function todaysNumber(date, count) {
  return ((dayOfYear(date) - 1) % Math.min(count, CALENDAR_DAYS)) + 1;
}

/** The classes a teacher can pick, youngest first. A starter suits a class if its own level is that stage or younger. */
const CLASS_ORDER = /** @type {const} */ (['ks3', 'gcse', 'alevel']);
/** The classes the picker offers (no A-level starters yet). */
const PICKABLE_CLASSES = /** @type {const} */ (['ks3', 'gcse']);
const LEVEL_CODES = /** @type {const} */ ({ k: 'ks3', g: 'gcse', a: 'alevel' });
const CLASS_KEY = 'mc-starters-class';

/** A stored or chosen class, or '' (any class) for anything else. @param {unknown} value */
export function parseClass(value) {
  return PICKABLE_CLASSES.includes(/** @type {never} */ (value)) ? /** @type {string} */ (value) : '';
}

/** Whether a starter of this level suits the class ('' suits everything). @param {string} level @param {string} chosen */
export function suitsClass(level, chosen) {
  if (!chosen) return true;
  const levelPlace = CLASS_ORDER.indexOf(/** @type {never} */ (level));
  return levelPlace !== -1 && levelPlace <= CLASS_ORDER.indexOf(/** @type {never} */ (chosen));
}

/**
 * The nearest starter number from `from` going `step` (1 or -1), wrapping round, that suits the class; `from` itself if
 * none does. `levelCodes` holds one letter per starter (k, g or a), in number order. Checks `from` first when `step` is 0.
 * @param {string} levelCodes @param {number} from @param {1 | -1 | 0} step @param {string} chosen
 */
export function nearestSuiting(levelCodes, from, step, chosen) {
  const count = levelCodes.length;
  const levelOf = (number) => LEVEL_CODES[/** @type {'k' | 'g' | 'a'} */ (levelCodes[number - 1])] ?? '';
  const stride = step === 0 ? 1 : step;
  let number = step === 0 ? from : ((from - 1 + stride + count) % count) + 1;
  for (let tries = 0; tries < count; tries += 1) {
    if (suitsClass(levelOf(number), chosen)) return number;
    number = ((number - 1 + stride + count) % count) + 1;
  }
  return from;
}

function readClass() {
  try { return parseClass(localStorage.getItem(CLASS_KEY)); } catch { return ''; }
}
function saveClass(chosen) {
  try { if (chosen) localStorage.setItem(CLASS_KEY, chosen); else localStorage.removeItem(CLASS_KEY); } catch { /* storage off: the choice lasts for this page only */ }
}

/** A whole number from 1 to count, or null. @param {string | null} text @param {number} count */
export function parseStarterNumber(text, count) {
  if (!text || !/^\s*\d+\s*$/.test(text)) return null;
  const number = Number(text);
  return number >= 1 && number <= count ? number : null;
}

function setUp() {
  const main = document.querySelector('[data-starter-count]');
  if (!(main instanceof HTMLElement)) return;
  const count = Number(main.dataset.starterCount);
  const current = Number(main.dataset.starter) || null;
  const levelCodes = main.dataset.levels ?? '';
  let chosenClass = readClass();
  const onIndex = !current;
  const go = (number) => { location.href = `${number}.html`; };

  // ?n=42 on the front page (the number box, or a typed address) goes straight to that starter.
  if (onIndex) {
    const asked = new URLSearchParams(location.search).get('n');
    const number = parseStarterNumber(asked, count);
    if (number) { location.replace(`${number}.html`); return; }
  }

  const random = document.querySelector('.st-random');
  if (random instanceof HTMLButtonElement) {
    random.hidden = false;
    random.addEventListener('click', () => {
      let number = nearestSuiting(levelCodes, Math.floor(Math.random() * count) + 1, 0, chosenClass);
      if (count > 1 && number === current) number = nearestSuiting(levelCodes, number, 1, chosenClass);
      go(number);
    });
  }

  // Today's starter, Previous and Next keep to starters that suit the chosen class.
  const pointLinks = () => {
    const todayNumber = todaysNumberFor(new Date(), levelCodes, chosenClass);
    for (const link of document.querySelectorAll('a.st-today')) link.setAttribute('href', `${todayNumber}.html`);
    if (current) {
      document.querySelector('a[rel="prev"]')?.setAttribute('href', `${nearestSuiting(levelCodes, current, -1, chosenClass)}.html`);
      document.querySelector('a[rel="next"]')?.setAttribute('href', `${nearestSuiting(levelCodes, current, 1, chosenClass)}.html`);
    }
    const box = document.querySelector('.st-today-box');
    const card = document.querySelectorAll('.st-card a')[todayNumber - 1];
    if (box instanceof HTMLElement && card) {
      const link = /** @type {HTMLAnchorElement} */ (card.cloneNode(true));
      box.querySelector('.st-today-link')?.replaceChildren(link);
      box.hidden = false;
    }
  };

  const picker = document.querySelector('.st-class select');
  const applyFilters = onIndex ? setUpFilters(() => chosenClass) : () => {};
  if (picker instanceof HTMLSelectElement) {
    picker.value = chosenClass;
    picker.closest('label')?.removeAttribute('hidden');
    picker.addEventListener('change', () => {
      chosenClass = parseClass(picker.value);
      saveClass(chosenClass);
      pointLinks();
      applyFilters();
    });
  }
  pointLinks();
  applyFilters();

  // Arrow keys move between starters, except while typing in a box or anywhere in the feedback form (so a half-written
  // note is never lost).
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('input, select, textarea, [contenteditable], [data-page-feedback]')) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const link = document.querySelector(`[data-st-key="${event.key}"]`);
    if (link instanceof HTMLAnchorElement) link.click();
  });

  const present = document.querySelector('.st-present');
  if (present instanceof HTMLButtonElement) {
    present.hidden = false;
    const setPresenting = (on) => {
      document.documentElement.classList.toggle('st-presenting', on);
      present.setAttribute('aria-pressed', String(on));
      present.textContent = on ? 'Stop presenting' : 'Present full screen';
    };
    present.addEventListener('click', async () => {
      const on = !document.documentElement.classList.contains('st-presenting');
      setPresenting(on);
      try {
        if (on && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
        if (!on && document.fullscreenElement) await document.exitFullscreen();
      } catch { /* full screen refused: the large-text view still works */ }
    });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setPresenting(false); });
  }
}

/** The words typed in the search box, as the cards hold them: lower case, no accents. Each must start a word on the card. */
export function searchTermsFrom(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

/** The front page's search and filters, plus the chosen class. Returns the function that re-applies them. @param {() => string} classNow */
function setUpFilters(classNow) {
  const form = document.querySelector('.st-filters');
  const shown = document.querySelector('.st-shown');
  if (!(form instanceof HTMLFormElement)) return () => {};
  const apply = () => {
    const data = new FormData(form);
    const topic = String(data.get('topic') ?? '');
    const theme = String(data.get('theme') ?? '');
    const level = classNow();
    const searchTerms = searchTermsFrom(String(data.get('q') ?? ''));
    let visible = 0;
    for (const card of document.querySelectorAll('.st-card')) {
      if (!(card instanceof HTMLElement)) continue;
      const matches = (!topic || (card.dataset.topics ?? '').split(' ').includes(topic))
        && (!theme || card.dataset.theme === theme)
        && searchTerms.every((term) => (card.dataset.words ?? '').split(' ').some((word) => word.startsWith(term)))
        && suitsClass(card.dataset.level ?? '', level);
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    if (shown) shown.textContent = `${visible} ${visible === 1 ? 'starter' : 'starters'}`;
  };
  form.addEventListener('change', apply);
  form.addEventListener('input', apply);
  form.addEventListener('submit', (event) => event.preventDefault());
  return apply;
}

if (typeof document !== 'undefined') setUp();
