// The KS1 place value tool (docs/ks1-plan.md section 7): a number made of tens (bars of ten) and ones (single dots). The
// child adds or takes a ten or a one, and swaps 10 ones for 1 ten, or 1 ten for 10 ones, and sees that the number does not
// change. Six buttons are the only tab stops. Every change is said in words in a live region. A "play first" tool: no marks,
// no right answer, nothing kept or sent anywhere. Calm: nothing animates (design section 5). The number is shown by the
// shapes, by the numeral under them and by the words, never by colour or motion.
// Reusable: a mission sets the start with data-tens and data-ones (default 2 and 3), the biggest number it may show with
// data-max (10 to 100, default 100; Year 1 uses 20 or 50), and can fix a place with data-fixed-tens or data-fixed-ones (that
// place's buttons and both swap buttons are not made; counting in 10s fixes the ones at 0). The tool writes data-tens,
// data-ones and data-total back on the element so a mission can read the state.

import { numberSaying, sayFromTool } from './ks1-tool-says.mjs';

export const MIN_MAX = 10;
export const DEFAULT_MAX = 100;
export const MAX_ONES = 20;
export const ACTIONS = ['ten-add', 'ten-take', 'one-add', 'one-take', 'swap-up', 'swap-down'];

/** A clean biggest number: a whole number from 10 to 100, else 100. */
export function safeMax(max) {
  return Number.isInteger(max) && max >= MIN_MAX && max <= DEFAULT_MAX ? max : DEFAULT_MAX;
}

/** The number the tens and ones make. */
export function totalOf(state) {
  return state.tens * 10 + state.ones;
}

/** A clean starting state: whole numbers, at least 0, ones at most 20, and the number no bigger than `max`. Nonsense gives
 *  the fallback; a state that is too big loses ones first, then tens. */
export function safeState(state, max = DEFAULT_MAX, fallback = { tens: 2, ones: 3 }) {
  const biggest = safeMax(max);
  const clean = (n, other) => (Number.isInteger(n) && n >= 0 ? n : other);
  let tens = clean(state.tens, fallback.tens);
  let ones = Math.min(clean(state.ones, fallback.ones), MAX_ONES);
  tens = Math.min(tens, Math.floor(biggest / 10));
  ones = Math.min(ones, biggest - tens * 10);
  return { tens, ones };
}

/** The state after one action. At an edge nothing changes and the same object comes back. */
export function change(state, action, max = DEFAULT_MAX) {
  const biggest = safeMax(max);
  let next = state;
  if (action === 'ten-add') next = { ...state, tens: state.tens + 1 };
  else if (action === 'ten-take') next = { ...state, tens: state.tens - 1 };
  else if (action === 'one-add') next = { ...state, ones: state.ones + 1 };
  else if (action === 'one-take') next = { ...state, ones: state.ones - 1 };
  else if (action === 'swap-up') next = { tens: state.tens + 1, ones: state.ones - 10 };
  else if (action === 'swap-down') next = { tens: state.tens - 1, ones: state.ones + 10 };
  else return state;
  if (next.tens < 0 || next.ones < 0 || next.ones > MAX_ONES || totalOf(next) > biggest) return state;
  return next;
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** "3 tens and 4 ones. 34 in all." The tens, the ones and the number, in words a screen reader reads and a voice says. */
export function stateWords(state) {
  const tens = plural(state.tens, 'ten');
  return `${tens} and ${plural(state.ones, 'one')}. ${totalOf(state)} in all.`;
}

/** What the screen reader hears after every change. A change that cannot happen says why, so the child never hears nothing. */
export function placeValueWords(state, action, moved = true) {
  const words = stateWords(state);
  if (!moved) {
    if (action === 'swap-up') return `There are not 10 ones. ${words}`;
    if (action === 'swap-down') return `There is no ten to swap. ${words}`;
    return action.endsWith('add') ? `It is full. ${words}` : `There are no ${action.split('-')[0]}s to take. ${words}`;
  }
  if (action === 'swap-up') return `10 ones are the same as 1 ten. ${words}`;
  if (action === 'swap-down') return `1 ten is the same as 10 ones. ${words}`;
  const [place, direction] = action.split('-');
  return `${direction === 'add' ? 'One more' : 'One fewer'} ${place}. ${words}`;
}

/** The label of a button; also what a voice control says. */
export function buttonLabel(action) {
  if (action === 'swap-up') return 'Swap 10 ones for 1 ten';
  if (action === 'swap-down') return 'Swap 1 ten for 10 ones';
  const [place, direction] = action.split('-');
  return `${direction === 'add' ? 'Add' : 'Take'} a ${place}`;
}

/** The group's label: the tens, the ones and the number, so the state can be found without the live region. */
export function groupLabel(state) {
  return `The number. ${stateWords(state)}`;
}

/** Builds the tool inside every `[data-manip="place-value"]` in `doc`. */
export function initPlaceValue(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="place-value"]')];
  for (const tool of tools) {
    const max = safeMax(Number(tool.dataset.max ?? DEFAULT_MAX));
    const fixedTens = tool.hasAttribute('data-fixed-tens');
    const fixedOnes = tool.hasAttribute('data-fixed-ones');
    let state = safeState({ tens: Number(tool.dataset.tens ?? 2), ones: Number(tool.dataset.ones ?? 3) }, max);
    let announceTimer = 0;
    // The group's label says everything the shapes show, so the shapes are hidden from a screen reader.
    const group = doc.createElement('div');
    group.className = 'ks1-pv-group';
    group.setAttribute('role', 'group');
    const picture = doc.createElement('div');
    picture.className = 'ks1-pv-picture';
    picture.setAttribute('aria-hidden', 'true');
    const tensBox = doc.createElement('div');
    tensBox.className = 'ks1-pv-tens';
    const onesBox = doc.createElement('div');
    onesBox.className = 'ks1-pv-ones';
    picture.append(tensBox, onesBox);
    const total = doc.createElement('p');
    total.className = 'ks1-pv-total';
    total.setAttribute('aria-hidden', 'true');
    group.append(picture, total);
    const controls = doc.createElement('div');
    controls.className = 'ks1-pv-controls';
    const live = doc.createElement('p');
    live.className = 'ks1-pv-words';
    live.setAttribute('role', 'status');
    const shapes = (count, className) => Array.from({ length: count }, () => {
      const shape = doc.createElement('span');
      shape.className = className;
      return shape;
    });
    const render = (announce, action = 'ten-add', moved = true) => {
      group.setAttribute('aria-label', groupLabel(state));
      tensBox.replaceChildren(...shapes(state.tens, 'ks1-pv-ten'));
      onesBox.replaceChildren(...shapes(state.ones, 'ks1-pv-one'));
      total.textContent = `${totalOf(state)}`;
      tool.dataset.tens = String(state.tens);
      tool.dataset.ones = String(state.ones);
      tool.dataset.total = String(totalOf(state));
      // The text is cleared first, so the same words said twice are heard twice; an earlier pending message is cancelled.
      live.textContent = '';
      clearTimeout(announceTimer);
      if (announce) announceTimer = setTimeout(() => { live.textContent = placeValueWords(state, action, moved); }, 50);
      if (announce) sayFromTool(tool, numberSaying(totalOf(state))); // a swap says the same number again
    };
    const actions = ACTIONS.filter((action) => {
      if (action.startsWith('swap')) return !fixedTens && !fixedOnes;
      return action.startsWith('ten') ? !fixedTens : !fixedOnes;
    });
    for (const action of actions) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-switch ks1-pv-button';
      button.textContent = buttonLabel(action);
      button.addEventListener('click', () => {
        const next = change(state, action, max);
        const moved = next !== state;
        state = next;
        render(true, action, moved);
      });
      controls.append(button);
    }
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(group, controls, live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initPlaceValue(document);
