// KS2 book: the "put these in order" answer. Hand-maintained (not generated). Authoring: docs/ks2-authoring.md.
// A question marked data-order lists its items in a <ul class="order-items"> (in the order the child starts with). This turns
// the list into a column the child can rearrange, and writes the arrangement ("136, 163, 316") into the question's own answer
// box, so the normal Check button, wrong-answer messages, clues and worked answer all work unchanged (book.mjs).
//
// Three equivalent ways to move an item, so nobody needs a mouse or a steady hand:
//   1. drag it (pointer or touch) to a new place,
//   2. press its Up or Down button (44px targets),
//   3. focus it and press the arrow keys (Home and End go to the ends).
// Every move is said in words (aria-live). A line above the column says which end is which ("Top = smallest. Bottom = greatest."). If this script does not run, the typed answer box stays, and the list is visible.
// Nothing is stored or sent anywhere.
import { make, live } from './ks-ui.mjs?m=1';

const DRAG_START_PX = 6;
let nextId = 0;

/** "136, 163 and 316". */
const sayList = (values) => (values.length < 2 ? values.join('') : `${values.slice(0, -1).join(', ')} and ${values.at(-1)}`);

export function initOrder(question) {
  const list = question.querySelector(':scope > ul.order-items');
  const form = question.querySelector('.q-form');
  const answerBox = form?.querySelector('input.q-input');
  if (!list || !form || !answerBox || question.dataset.orderReady) return;
  question.dataset.orderReady = '1';

  const [startName, endName] = (question.dataset.ends ?? '').split('|').map((s) => s.trim());
  const id = `ord-${nextId += 1}`;
  const items = [...list.children].map((li) => ({ value: li.textContent.trim(), row: make('li', { class: 'ord-item' }) }));
  let order = [...items];
  let locked = false;

  const announce = live();
  const rule = `Top = ${startName}. Bottom = ${endName}.`;
  const help = make('p', { class: 'manip-help ord-help', id: `${id}-help`, text: 'Drag a number to a new place, or use its Up and Down buttons. On a keyboard, tab to a number and press the up or down arrow key.' });
  const ruleLine = make('p', { class: 'ord-rule', text: rule });
  const column = make('ol', { class: 'ord-list', 'aria-label': `Your order. ${rule}` });
  // Cleared and set again a moment later, so the same message twice is still announced.
  let announceTimer = 0;
  const say = (text) => {
    announce.textContent = '';
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => { announce.textContent = text; }, 60);
  };

  const render = () => {
    const count = order.length;
    order.forEach((item, index) => {
      item.pos.textContent = String(index + 1);
      item.grab.setAttribute('aria-label', `${item.value}, place ${index + 1} of ${count}`);
      item.up.setAttribute('aria-disabled', String(index === 0));
      item.down.setAttribute('aria-disabled', String(index === count - 1));
    });
    column.append(...order.map((item) => item.row));
    answerBox.value = order.map((item) => item.value).join(', ');
  };

  const move = (item, to, { refocus = null } = {}) => {
    if (locked) return;
    const from = order.indexOf(item);
    const target = Math.max(0, Math.min(order.length - 1, to));
    if (target === from) {
      say(`${item.value} stays in position ${from + 1} of ${order.length}.`);
      return;
    }
    order.splice(from, 1);
    order.splice(target, 0, item);
    render();
    refocus?.focus();
    say(`${item.value} moved to position ${target + 1} of ${order.length}. The order is now ${sayList(order.map((o) => o.value))}.`);
  };

  for (const item of items) {
    item.pos = make('span', { class: 'ord-pos', 'aria-hidden': 'true' });
    item.grab = make('button', { type: 'button', class: 'ord-grab', 'aria-describedby': `${id}-help`, text: item.value });
    item.up = make('button', { type: 'button', class: 'manip-btn ord-up', 'aria-label': `Move ${item.value} up`, text: 'Up' });
    item.down = make('button', { type: 'button', class: 'manip-btn ord-down', 'aria-label': `Move ${item.value} down`, text: 'Down' });
    // aria-disabled (not disabled) keeps the button in the tab order, so focus is never lost at the ends.
    // At an end the move is refused out loud ("stays in position"), the same as the arrow keys.
    item.up.addEventListener('click', () => move(item, order.indexOf(item) - 1, { refocus: item.up }));
    item.down.addEventListener('click', () => move(item, order.indexOf(item) + 1, { refocus: item.down }));
    item.grab.addEventListener('keydown', (event) => {
      const at = order.indexOf(item);
      const target = { ArrowUp: at - 1, ArrowLeft: at - 1, ArrowDown: at + 1, ArrowRight: at + 1, Home: 0, End: order.length - 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      move(item, target, { refocus: item.grab });
    });
    item.grab.addEventListener('pointerdown', (event) => {
      if (locked || event.button !== 0) return;
      const startY = event.clientY;
      // The other rows stay still while this one is dragged, so their middles can be measured once, now.
      const middles = order.filter((o) => o !== item).map((o) => { const r = o.row.getBoundingClientRect(); return r.top + r.height / 2; });
      const others = order.filter((o) => o !== item);
      const clearMarker = () => { for (const o of others) o.row.classList.remove('ord-drop-before', 'ord-drop-after'); };
      let dragging = false;
      item.grab.setPointerCapture(event.pointerId);
      const onMove = (e) => {
        const dy = e.clientY - startY;
        if (!dragging && Math.abs(dy) < DRAG_START_PX) return;
        dragging = true;
        item.row.classList.add('is-dragging');
        item.row.style.transform = `translateY(${dy}px)`;
        // A thin line shows where it would land: above the row it would go before, or under the last row.
        const place = middles.filter((m) => m < e.clientY).length;
        clearMarker();
        if (place < others.length) others[place].row.classList.add('ord-drop-before');
        else others.at(-1)?.row.classList.add('ord-drop-after');
      };
      const onEnd = (e) => {
        item.grab.removeEventListener('pointermove', onMove);
        item.grab.removeEventListener('pointerup', onEnd);
        item.grab.removeEventListener('pointercancel', onEnd);
        clearMarker();
        if (!dragging) return;
        item.row.classList.remove('is-dragging');
        item.row.style.transform = '';
        if (e.type === 'pointercancel') return;
        move(item, middles.filter((m) => m < e.clientY).length, { refocus: item.grab });
      };
      item.grab.addEventListener('pointermove', onMove);
      item.grab.addEventListener('pointerup', onEnd);
      item.grab.addEventListener('pointercancel', onEnd);
    });
    item.row.append(item.pos, item.grab, item.up, item.down);
  }

  // Once the question is answered right, the column is fixed in place.
  question.addEventListener('wm-solved', () => {
    locked = true;
    question.classList.add('ord-locked');
    for (const item of items) for (const control of [item.grab, item.up, item.down]) control.disabled = true;
  });

  list.remove();
  form.before(help, ruleLine, column, announce);
  question.classList.add('q-order-ready');
  render();
}
