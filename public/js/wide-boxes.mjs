// A formula or table too wide for its column scrolls inside its own box, so that the page never scrolls sideways. MathML
// cannot break inside one formula, and which formulas are too wide depends on the screen and the reader's text size, so
// this is measured in the browser, again whenever the text holding the formula changes size (a solution opening, a window
// resizing, a bigger reading size). Only a box that really scrolls becomes a Tab stop. Used by every book.

const HOLDERS = 'p, li, td, th, div, figcaption, summary';
const LABELS = { formula: 'Formula, scroll sideways to see all of it', table: 'Table, scroll sideways to see all of it' };

const SMALLEST_FORMULA_PX = 12;

// A formula a little wider than its text may use the space beside it, up to the edge of its card (give or take half a
// pixel of rounding) or of the screen: seen whole there, it is better than in a box that hides its end.
const CARDS = '.q, .worked, .flip-side, .key, .callout, .check-line, .g-entry, .scroll-own';
const CARD_EDGE_TOLERANCE_PX = 0.5;

function roomFor(holder) {
  const style = getComputedStyle(holder);
  const box = holder.getBoundingClientRect();
  const insideLeftPx = box.left + parseFloat(style.paddingLeft || '0');
  // In a table the space ends at the cell's own edge: the next cell is not spare.
  if (holder.closest('td, th')) return box.right - insideLeftPx;
  // A card with no padding of its own (a "Check my answer" fold in a worked example) shares the space of the one around it.
  let card = holder.closest(CARDS);
  while (card && parseFloat(getComputedStyle(card).paddingRight || '0') === 0) card = card.parentElement.closest(CARDS);
  const cardRightPx = card?.getBoundingClientRect().right ?? Infinity;
  return Math.min(cardRightPx + CARD_EDGE_TOLERANCE_PX, document.documentElement.clientWidth) - insideLeftPx;
}

// Judged by the content's own width, not where it happens to sit: a heading word too long for the phone can make a
// paragraph wider than the screen, and a short formula on its far side needs no box.
const isTooWide = (contentWidthPx, holder) => contentWidthPx > roomFor(holder);

// A full stop or comma kept on the same line as its formula may sit in the last few pixels, beyond the room for the
// formula itself: a box would hide far more than that. (It still may not widen the page.)
function closingPunctuationPx(content, math, holder) {
  if (!math || content === math || !/^[.,;:?!]+$/.test(content.textContent.slice(math.textContent.length))) return 0;
  const punctuationPx = content.getBoundingClientRect().right - math.getBoundingClientRect().right;
  const endsAtPx = holder.getBoundingClientRect().left + parseFloat(getComputedStyle(holder).paddingLeft || '0') + content.getBoundingClientRect().width;
  return endsAtPx < document.documentElement.clientWidth ? punctuationPx : 0;
}

const dropTabStop = (box) => ['tabindex', 'role', 'aria-label'].forEach((name) => box.removeAttribute(name));

// Only attributes that change are written, so a box that stays a box keeps the keyboard focus. One that no longer scrolls
// while it has the focus stays a Tab stop until the focus moves on.
function setScrolling(box, scrolls, label) {
  box.classList.toggle('scroll-own', scrolls);
  if (scrolls && box.scrollWidth > box.clientWidth + 1) {
    box.setAttribute('tabindex', '0');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', label);
  } else if (document.activeElement === box) {
    box.addEventListener('blur', () => { if (box.scrollWidth <= box.clientWidth + 1) dropTabStop(box); }, { once: true });
  } else dropTabStop(box);
}

// Put `content` in a box the first time it is too wide; the box does nothing while it does not have the class.
function boxFor(content, tag) {
  if (content.parentElement.dataset.wideBox !== undefined) return content.parentElement;
  const box = document.createElement(tag);
  box.dataset.wideBox = '';
  content.before(box);
  box.append(content);
  // The full stop or comma after a formula stays with it, not alone on the next line.
  const after = box.nextSibling;
  const punctuation = tag === 'span' && after instanceof Text ? after.data.match(/^[.,;:?!]+/)?.[0] : undefined;
  if (punctuation) {
    after.deleteData(0, punctuation.length);
    box.append(punctuation);
  }
  return box;
}

function textWidthPx(holder) {
  const style = getComputedStyle(holder);
  return holder.getBoundingClientRect().width - parseFloat(style.paddingLeft || '0') - parseFloat(style.paddingRight || '0');
}

// The build sets a function name off with thin spaces ("a sin x", never "asin x": scripts/book-math.mjs). A formula wider
// than its text is drawn a few percent smaller, just enough to make up for those spaces: they never cost a reader a scroll
// box, and never have to be left out.
const FUNCTION_NAME_SPACE = 'mspace[width="0.1667em"]';
const SIZE_STEPS = 6;
const SIZE_STEP_PX = 0.25;

function makeUpForFunctionSpaces(math, measureWidthPx, roomPx) {
  if (math.dataset.drawnSmaller !== undefined) { // measure it at its full size
    delete math.dataset.drawnSmaller;
    math.style.removeProperty('font-size');
  }
  const spacesPx = [...math.querySelectorAll(FUNCTION_NAME_SPACE)].reduce((sumPx, space) => sumPx + space.getBoundingClientRect().width, 0);
  if (spacesPx === 0) return;
  const widthPx = measureWidthPx();
  const wholeRoomPx = Math.ceil(roomPx); // scrollWidth is a whole number: in 612.5px of room a formula that fits can report 613
  if (widthPx <= wholeRoomPx) return;
  const targetPx = Math.max(wholeRoomPx, widthPx - spacesPx);
  const fullSizePx = parseFloat(getComputedStyle(math).fontSize);
  math.dataset.drawnSmaller = '';
  // Browsers round the width of each letter, so a formula does not shrink exactly in step with its size: measure, and go on if need be.
  for (let step = 0; step < SIZE_STEPS; step += 1) {
    const sizePx = Math.max(SMALLEST_FORMULA_PX, fullSizePx * (targetPx / widthPx) - step * SIZE_STEP_PX);
    math.style.setProperty('font-size', `${sizePx.toFixed(2)}px`, 'important');
    if (measureWidthPx() <= targetPx) return;
  }
}

function fit(content, holder) {
  if (!content.isConnected || !holder.getClientRects().length) return; // not shown: it is measured when it is
  const isTable = content.matches('table');
  const wrapper = content.parentElement.dataset.wideBox !== undefined ? content.parentElement : null;
  const scrolledToPx = wrapper?.scrollLeft ?? 0;
  wrapper?.classList.remove('scroll-own'); // measure it as it would sit without the box
  const math = isTable ? null : content.matches('math') ? content : content.querySelector('math');
  // A <math> element can be narrower than what it draws, so its own scroll width counts too.
  const measureWidthPx = () => Math.max(content.getBoundingClientRect().width, math?.scrollWidth ?? (isTable ? content.scrollWidth : 0));
  if (math) makeUpForFunctionSpaces(math, measureWidthPx, textWidthPx(holder));
  const widthPx = measureWidthPx();
  const label = isTable ? LABELS.table : LABELS.formula;
  if (isTooWide(widthPx - closingPunctuationPx(content, math, holder), holder)) {
    const box = boxFor(content, isTable ? 'div' : 'span');
    setScrolling(box, true, label);
    box.scrollLeft = scrolledToPx;
  } else if (wrapper) setScrolling(wrapper, false, label);
}

// An answer button cannot hold a second Tab stop, so a formula too wide for one is drawn just small enough to fit. All the
// answers to a question shrink together: one smaller than the rest would look like a hint.
function shrinkIntoControls(controls) {
  const formulas = controls.filter((control) => control.getClientRects().length)
    .flatMap((control) => [...control.querySelectorAll('math, .ks3 .m')].map((formula) => ({ control, formula })));
  formulas.forEach(({ formula }) => formula.style.removeProperty('font-size'));
  const measured = formulas.map(({ control, formula }) => {
    const style = getComputedStyle(control);
    const roomPx = control.clientWidth - parseFloat(style.paddingLeft || '0') - parseFloat(style.paddingRight || '0');
    const widthPx = Math.max(formula.getBoundingClientRect().width, formula.scrollWidth);
    return { formula, sizePx: parseFloat(getComputedStyle(formula).fontSize), share: roomPx / widthPx };
  });
  const smallestShare = Math.min(1, ...measured.map(({ share }) => share));
  if (smallestShare === 1) return;
  measured.forEach(({ formula, sizePx }) => {
    formula.style.setProperty('font-size', `${Math.max(SMALLEST_FORMULA_PX, Math.floor(sizePx * smallestShare * 0.98))}px`, 'important');
  });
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
  const equation = scroller.matches('.eq') ? scroller.querySelector('math') : null;
  if (equation) makeUpForFunctionSpaces(equation, () => Math.max(equation.getBoundingClientRect().width, equation.scrollWidth), textWidthPx(scroller));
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
        watch(math, control, () => shrinkIntoControls([...(control.closest('.mc')?.querySelectorAll('button, label') ?? [control])]));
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
