// KS2: "Swipe sideways to see more". A place value chart or a number line that is wider than a phone scrolls sideways inside
// its own box. This puts a short hint just before each such box, and shows it only while the box really does overflow
// (so it is gone on a desktop, and when a phone is turned sideways). The box's aria-label already tells a screen reader
// to scroll, so the hint is hidden from one. Hand-maintained (not generated); nothing is stored or sent anywhere.

const SCROLL_BOXES = 'main.ks2 .qtable-wide, main.ks2 .nl-slider';
const HINT_TEXT = 'Swipe sideways to see more';
const SPARE_PX = 1; // sub-pixel rounding must not count as overflow

function addHint(scrollBox) {
  if (scrollBox.dataset.scrollHint) return;
  scrollBox.dataset.scrollHint = '1';
  const hint = document.createElement('p');
  hint.className = 'ks2-scroll-hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.textContent = HINT_TEXT;
  hint.hidden = true;
  scrollBox.before(hint);
  const update = () => { hint.hidden = scrollBox.scrollWidth <= scrollBox.clientWidth + SPARE_PX; };
  // The box changes size with the window; its content (the table or the drawing) changes size when fonts load.
  const watcher = new ResizeObserver(update);
  watcher.observe(scrollBox);
  if (scrollBox.firstElementChild) watcher.observe(scrollBox.firstElementChild);
  update();
}

const addHints = () => document.querySelectorAll(SCROLL_BOXES).forEach(addHint);
addHints();
// ks2.mjs builds the number lines after this script runs: catch the ones it adds.
new MutationObserver(addHints).observe(document.querySelector('main.ks2') ?? document.body, { childList: true, subtree: true });
