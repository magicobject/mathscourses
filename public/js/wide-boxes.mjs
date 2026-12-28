// A formula or table too wide for its column scrolls inside its own box, so that the page never scrolls sideways. MathML
// cannot break inside one formula, and which formulas are too wide depends on the screen and the reader's text size, so
// this is measured in the browser, again whenever the text holding the formula changes size (a solution opening, a window
// resizing). Only a box that really scrolls becomes a Tab stop. Used by A-level Pure and Further Pure.

const HOLDERS = 'p, li, td, th, div, figcaption, summary';
const LABELS = { formula: 'Formula, scroll sideways to see all of it', table: 'Table, scroll sideways to see all of it' };

// A pixel or two past the text column sits in the margin beside it and is not worth a box; anything past the page is.
const SPILL_ALLOWED_PX = 2;

function isTooWide(rightPx, holder) {
  const insideRightPx = holder.getBoundingClientRect().right - parseFloat(getComputedStyle(holder).paddingRight || '0');
  return rightPx > insideRightPx + SPILL_ALLOWED_PX || rightPx > document.documentElement.clientWidth;
}

function setScrolling(box, scrolls, label) {
  box.classList.toggle('scroll-own', scrolls);
  if (scrolls) {
    box.setAttribute('tabindex', '0');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', label);
  } else ['tabindex', 'role', 'aria-label'].forEach((name) => box.removeAttribute(name));
}

// Put `content` in a box the first time it is too wide; the box does nothing while it does not have the class.
function boxFor(content, tag) {
  if (content.parentElement.dataset.wideBox !== undefined) return content.parentElement;
  const box = document.createElement(tag);
  box.dataset.wideBox = '';
  content.before(box);
  box.append(content);
  return box;
}

function fit(content, holder) {
  if (!holder.getClientRects().length) return; // not shown: it is measured when it is
  const isTable = content.matches('table');
  const wrapper = content.parentElement.dataset.wideBox !== undefined ? content.parentElement : null;
  if (wrapper) setScrolling(wrapper, false, ''); // measure it as it would sit without the box
  const math = isTable ? null : content.matches('math') ? content : content.querySelector('math');
  const box = content.getBoundingClientRect();
  // A <math> element can be narrower than what it draws, so its own scroll width counts too.
  const right = Math.max(box.right, math ? math.getBoundingClientRect().left + math.scrollWidth : box.right);
  if (isTooWide(right, holder)) setScrolling(boxFor(content, isTable ? 'div' : 'span'), true, isTable ? LABELS.table : LABELS.formula);
}

export function boxWideContent(main) {
  if (!('ResizeObserver' in window)) return;
  const byHolder = new Map();
  const add = (holder, job) => byHolder.set(holder, [...(byHolder.get(holder) ?? []), job]);
  main.querySelectorAll('math').forEach((math) => {
    // A table and a display equation scroll as a whole; a control cannot hold a second Tab stop.
    if (math.closest('table.data, .qtable-wide, .eq, button, a, label, svg')) return;
    const content = math.closest('.mw') ?? math;
    const holder = content.parentElement.closest(HOLDERS);
    if (holder) add(holder, () => fit(content, holder));
  });
  main.querySelectorAll('table.data').forEach((table) => {
    const holder = table.parentElement;
    add(holder, () => fit(table, holder));
  });
  // A display equation (.eq) and a wide table of working (.qtable-wide) already scroll by themselves. They still have to
  // be reachable by keyboard, including the ones inside a solution that is closed when the page loads.
  main.querySelectorAll('.eq, .qtable-wide').forEach((scroller) => add(scroller, () => {
    if (!scroller.hasAttribute('tabindex') && scroller.scrollWidth > scroller.clientWidth + 1) {
      scroller.setAttribute('tabindex', '0');
      scroller.setAttribute('role', 'group');
      scroller.setAttribute('aria-label', scroller.matches('.eq') ? LABELS.formula : LABELS.table);
    }
  }));
  const observer = new ResizeObserver((entries) => entries.forEach((entry) => byHolder.get(entry.target)?.forEach((job) => job())));
  byHolder.forEach((jobs, holder) => observer.observe(holder));
}
