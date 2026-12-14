// The lesson starters (docs/starters.md): today's starter, a random one, a chosen number, the filters on the front page,
// arrow keys for previous and next, and full-screen presenting. Nothing is stored and nothing is sent anywhere.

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

/** Today's starter number: the day of the year, wrapping round if there are fewer starters than days. */
export function todaysNumber(date, count) {
  return ((dayOfYear(date) - 1) % count) + 1;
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
      let number = Math.floor(Math.random() * count) + 1;
      if (count > 1 && number === current) number = (number % count) + 1;
      go(number);
    });
  }

  const todayNumber = todaysNumber(new Date(), count);
  for (const link of document.querySelectorAll('a.st-today')) link.setAttribute('href', `${todayNumber}.html`);

  if (onIndex) {
    const box = document.querySelector('.st-today-box');
    const card = document.querySelectorAll('.st-card a')[todayNumber - 1];
    if (box instanceof HTMLElement && card) {
      const link = /** @type {HTMLAnchorElement} */ (card.cloneNode(true));
      box.querySelector('.st-today-link')?.append(link);
      box.hidden = false;
    }
    setUpFilters();
  }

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

// A class chooses the stage it is at; a starter suits it if the starter's own level is that stage or younger.
const LEVEL_ORDER = ['ks3', 'gcse', 'alevel'];

/** The words typed in the search box, as the cards hold them: lower case, no accents. Each must start a word on the card. */
export function searchTermsFrom(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

function setUpFilters() {
  const form = document.querySelector('.st-filters');
  const shown = document.querySelector('.st-shown');
  if (!(form instanceof HTMLFormElement)) return;
  const apply = () => {
    const data = new FormData(form);
    const topic = String(data.get('topic') ?? '');
    const theme = String(data.get('theme') ?? '');
    const level = String(data.get('level') ?? '');
    const searchTerms = searchTermsFrom(String(data.get('q') ?? ''));
    let visible = 0;
    for (const card of document.querySelectorAll('.st-card')) {
      if (!(card instanceof HTMLElement)) continue;
      const matches = (!topic || (card.dataset.topics ?? '').split(' ').includes(topic))
        && (!theme || card.dataset.theme === theme)
        && searchTerms.every((term) => (card.dataset.words ?? '').split(' ').some((word) => word.startsWith(term)))
        && (!level || LEVEL_ORDER.indexOf(card.dataset.level ?? '') <= LEVEL_ORDER.indexOf(level));
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    if (shown) shown.textContent = `${visible} ${visible === 1 ? 'starter' : 'starters'}`;
  };
  form.addEventListener('change', apply);
  form.addEventListener('input', apply);
  form.addEventListener('submit', (event) => event.preventDefault());
}

if (typeof document !== 'undefined') setUp();
