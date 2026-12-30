// A formula or table too wide for its column scrolls inside its own box, so that the page never scrolls sideways. MathML
// cannot break inside one formula, and which formulas are too wide depends on the screen and the reader's text size, so
// this is measured in the browser, again whenever the text holding the formula changes size (a solution opening, a window
// resizing, a bigger reading size). Only a box that really scrolls becomes a Tab stop. Used by every book.

const HOLDERS = 'p, li, td, th, div, figcaption, summary';
const LABELS = { formula: 'Formula, scroll sideways to see all of it', table: 'Table, scroll sideways to see all of it' };

// A pixel or two past the text column sits in the margin beside it and is not worth a box; anything past the page is.
const SPILL_ALLOWED_PX = 2;

const SMALLEST_FORMULA_PX = 12;

// Judged by the content's own width, not where it happens to sit: a heading word too long for the phone can make a
// paragraph wider than the screen, and a short formula on its far side needs no box.
function isTooWide(contentWidthPx, holder) {
  const style = getComputedStyle(holder);
  const box = holder.getBoundingClientRect();
  const insideLeftPx = box.left + parseFloat(style.paddingLeft || '0');
  const insideWidthPx = box.right - parseFloat(style.paddingRight || '0') - insideLeftPx;
  return contentWidthPx > insideWidthPx + SPILL_ALLOWED_PX || contentWidthPx > document.documentElement.clientWidth - insideLeftPx;
}

// Only attributes that change are written, so a box that stays a box keeps the keyboard focus.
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
  if (!content.isConnected || !holder.getClientRects().length) return; // not shown: it is measured when it is
  const isTable = content.matches('table');
  const wrapper = content.parentElement.dataset.wideBox !== undefined ? content.parentElement : null;
  const scrolledToPx = wrapper?.scrollLeft ?? 0;
  wrapper?.classList.remove('scroll-own'); // measure it as it would sit without the box
  const math = isTable ? null : content.matches('math') ? content : content.querySelector('math');
  // A <math> element can be narrower than what it draws, so its own scroll width counts too.
  const widthPx = Math.max(content.getBoundingClientRect().width, math?.scrollWidth ?? (isTable ? content.scrollWidth : 0));
  const label = isTable ? LABELS.table : LABELS.formula;
  if (isTooWide(widthPx, holder)) {
    const box = boxFor(content, isTable ? 'div' : 'span');
    setScrolling(box, true, label);
    box.scrollLeft = scrolledToPx;
  } else if (wrapper) setScrolling(wrapper, false, label);
}

// An answer button cannot hold a second Tab stop, so a formula too wide for one is drawn just small enough to fit.
function shrinkIntoControl(math, control) {
  if (!math.isConnected || !control.getClientRects().length) return;
  math.style.removeProperty('font-size');
  const style = getComputedStyle(control);
  const roomPx = control.clientWidth - parseFloat(style.paddingLeft || '0') - parseFloat(style.paddingRight || '0');
  const widthPx = Math.max(math.getBoundingClientRect().width, math.scrollWidth);
  if (widthPx <= roomPx) return;
  const fittingSizePx = parseFloat(getComputedStyle(math).fontSize) * (roomPx / widthPx) * 0.98;
  math.style.setProperty('font-size', `${Math.max(SMALLEST_FORMULA_PX, Math.floor(fittingSizePx))}px`, 'important');
}

// A table that a page already keeps in a scrolling region of its own needs no second box.
function alreadyScrolls(table) {
  for (let around = table.parentElement; around && !around.matches('main'); around = around.parentElement) {
    if (around.dataset.wideBox === undefined && /auto|scroll/.test(getComputedStyle(around).overflowX)) return true;
  }
  return false;
}

// A display equation (.eq) and a wide table of working (.qtable-wide) already scroll by themselves. They still have to
// be reachable by keyboard, including the ones inside a solution that is closed when the page loads.
function reachScroller(scroller) {
  if (!scroller.getClientRects().length) return;
  const overflows = scroller.scrollWidth > scroller.clientWidth + 1;
  const madeReachableHere = scroller.dataset.reachable !== undefined;
  if (overflows && !scroller.hasAttribute('tabindex')) {
    scroller.dataset.reachable = '';
    scroller.setAttribute('tabindex', '0');
    scroller.setAttribute('role', 'group');
    scroller.setAttribute('aria-label', scroller.matches('.eq') ? LABELS.formula : LABELS.table);
  } else if (!overflows && madeReachableHere) {
    delete scroller.dataset.reachable;
    ['tabindex', 'role', 'aria-label'].forEach((name) => scroller.removeAttribute(name));
  }
}

export function boxWideContent(main) {
  if (!('ResizeObserver' in window) || !('MutationObserver' in window)) return;
  const jobsByHolder = new Map();
  const watched = new WeakSet();
  const sizes = new ResizeObserver((entries) => entries.forEach((entry) => jobsByHolder.get(entry.target)?.forEach((job) => job())));
  const watch = (content, holder, job) => {
    if (!holder || watched.has(content)) return;
    watched.add(content);
    jobsByHolder.set(holder, [...(jobsByHolder.get(holder) ?? []), job]);
    sizes.observe(holder);
  };
  const scan = (root) => {
    const within = (selector) => [...(root.matches(selector) ? [root] : []), ...root.querySelectorAll(selector)];
    // KS3 writes a formula as text that never breaks (.m), which behaves the same way.
    within('math, .ks3 .m').forEach((math) => {
      const control = math.closest('button, label');
      if (control) {
        watch(math, control, () => shrinkIntoControl(math, control));
        return;
      }
      // A table and a display equation scroll as a whole, except an answer key's table, whose text columns stay in view.
      if (math.closest('table:not(.key-table), .eq, a, svg')) return;
      const content = math.closest('.mw') ?? math;
      const holder = content.parentElement.closest(HOLDERS);
      watch(content, holder, () => fit(content, holder));
    });
    within('table').forEach((table) => {
      if (table.parentElement.closest('table') || table.closest('button, label') || alreadyScrolls(table)) return;
      const holder = table.parentElement.closest(HOLDERS);
      // A table already in its box belongs to the text around the box.
      const around = holder?.dataset.wideBox !== undefined ? holder.parentElement : holder;
      watch(table, around, () => fit(table, around));
    });
    within('.eq, .qtable-wide').forEach((scroller) => watch(scroller, scroller, () => reachScroller(scroller)));
  };
  scan(main);
  // Clues and wrong-answer notes are written into the page only when the student asks for them.
  new MutationObserver((changes) => changes.forEach((change) => change.addedNodes.forEach((node) => {
    if (node instanceof Element) scan(node);
  }))).observe(main, { childList: true, subtree: true });
}
