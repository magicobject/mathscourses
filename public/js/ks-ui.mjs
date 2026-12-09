// Small helpers shared by the KS-level books' scripts (ks2.mjs and ks3.mjs use them). Hand-maintained. Nothing here stores or sends anything.

export const make = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const kid of kids) if (kid != null) el.append(kid);
  return el;
};

export const num = (value, fallback = 0) => (Number.isFinite(Number(value)) && value !== '' && value != null ? Number(value) : fallback);

export const button = (text, label, onclick) => make('button', { type: 'button', class: 'manip-btn', 'aria-label': label, text, onclick });

// A polite live region: a tool writes what changed here, in words.
export const live = () => make('p', { class: 'manip-say', 'aria-live': 'polite' });

const SVG_NS = 'http://www.w3.org/2000/svg';
export const svg = (tag, attrs = {}) => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

// ---------- phones: the parts for grown-ups fold away ----------
// "Before you start", "Words you need" and the skip/print bar sit in closed <details> on a phone (600px or less), so a
// student reaches the lesson without scrolling past them. On a bigger screen they stay open and the summary is hidden by
// CSS. The headings stay outside the <details>, so the page outline does not change. `prefix` is the book's class prefix.
export function initFolds(prefix) {
  const phone = window.matchMedia('(max-width: 600px)');
  const folds = [];
  const main = () => document.querySelector(`main.${prefix}`);
  function foldInto(box, summaryText, { keepHeading }) {
    if (box.dataset.foldDone) return;
    box.dataset.foldDone = '1';
    const details = make('details', { class: `${prefix}-fold` }, make('summary', { text: summaryText }));
    const body = make('div', { class: `${prefix}-fold-body` });
    const heading = keepHeading ? box.querySelector(':scope > h2') : null;
    for (const child of [...box.childNodes]) if (child !== heading) body.append(child);
    details.append(body);
    box.append(details);
    details.open = !phone.matches;
    folds.push(details);
  }
  function foldAll() {
    for (const box of document.querySelectorAll(`main.${prefix} .bys:not(.unlocks)`)) foldInto(box, 'What to know first', { keepHeading: true });
    for (const box of document.querySelectorAll(`main.${prefix} .words-strip`)) foldInto(box, `Words you need (${box.querySelectorAll('dt').length})`, { keepHeading: true });
    for (const box of document.querySelectorAll(`main.${prefix} .fast-route`)) foldInto(box, prefix === 'ks3' ? 'Skip ahead' : 'Skip ahead or print', { keepHeading: false }); // KS3 prints from its own "Print" group (ks3.mjs)
  }
  phone.addEventListener('change', () => { for (const details of folds) details.open = !phone.matches; });
  foldAll();
  new MutationObserver(foldAll).observe(main() ?? document.body, { childList: true, subtree: true });
}

// The hero's Start button is a normal in-page link; focus moves to the first lesson heading so a keyboard or
// screen-reader user carries on from there instead of from the top of the page.
export function initStartFocus(startClass) {
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest(`a.${startClass}`) : null;
    const target = link ? document.getElementById(link.hash.slice(1)) : null;
    if (!target) return;
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}
