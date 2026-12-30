// The KS1 number line tool (docs/ks1-plan.md section 7): a line of numbers from a start to an end, a marker and hops.
// A child taps a number to put the marker on it (the line is one tab stop: the arrow keys move along it), or hops the marker on or back by the jump size. Every change is said in
// words in a live region. A "play first" tool: no marks, no right answer, nothing kept and nothing sent anywhere. Calm:
// the marker only changes outline and a dot, so nothing animates (design section 5). The line scrolls sideways inside its
// own box when the screen is narrow, so the page never does.
// Reusable: a mission reads `data-position` (the number the marker is on) from the tool element, and sets the line with
// data-min, data-max (default 0 to 20), data-start (where the marker begins) and data-jump (1, 2, 5 or 10; default 1).

import { numberSaying, sayFromTool } from './ks1-tool-says.mjs';

export const DEFAULT_MIN = 0;
export const DEFAULT_MAX = 20;
export const LONGEST_LINE = 100;
export const JUMP_SIZES = [1, 2, 5, 10];

/** A clean line: whole numbers with min below max and at most 100 steps long, else 0 to 20. */
export function safeRange(min, max) {
  const valid = Number.isInteger(min) && Number.isInteger(max) && min >= 0 && max > min && max - min <= LONGEST_LINE;
  return valid ? { min, max } : { min: DEFAULT_MIN, max: DEFAULT_MAX };
}

/** A jump of 1, 2, 5 or 10, else 1. */
export function safeJump(jump) {
  return JUMP_SIZES.includes(jump) ? jump : 1;
}

/** The marker's start, kept on the line; nonsense gives the first number. */
export function safeStart(start, range) {
  return Number.isInteger(start) ? Math.min(Math.max(start, range.min), range.max) : range.min;
}

/** The marker after a hop of `jump` forwards (1) or back (-1): it stops at the end of the line instead of leaving it. */
export function hopSpot(position, direction, jump, range) {
  const step = direction < 0 ? -safeJump(jump) : safeJump(jump);
  return Math.min(Math.max(position + step, range.min), range.max);
}

/** Every number on the line, in order. */
export function numbersOn(range) {
  return Array.from({ length: range.max - range.min + 1 }, (_, index) => range.min + index);
}

/** What the screen reader hears after every change. A tap says where the marker now is; a hop says how far it went, and
 *  a hop that cannot go any further says why (the end of the line), so the child never hears nothing. */
export function lineWords(position, previous, range) {
  if (range === undefined) return `Now on ${position}.`;
  if (previous === position) return `${position === range.max ? 'That is the end of the line.' : 'That is the start of the line.'} Now on ${position}.`;
  return `${position > previous ? 'Hop on' : 'Hop back'} ${Math.abs(position - previous)}. Now on ${position}.`;
}

/** The number an arrow key, Home or End moves the keyboard's place to from `value`; null for any other key, or when the
 *  line has no more numbers that way. The line is one tab stop, and the arrow keys walk along it (as on the number track). */
export function keySpot(value, key, range) {
  const next = { ArrowLeft: value - 1, ArrowDown: value - 1, ArrowRight: value + 1, ArrowUp: value + 1, Home: range.min, End: range.max }[key];
  return next === undefined || next < range.min || next > range.max ? null : next;
}

/** The label of one number on the line. Whether the marker is there is said once, by aria-current. */
export function numberLabel(value) {
  return `Number ${value}`;
}

/** Builds the tool inside every `[data-manip="number-line"]` in `doc`. */
export function initNumberLines(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="number-line"]')];
  for (const tool of tools) {
    const range = safeRange(Number(tool.dataset.min ?? DEFAULT_MIN), Number(tool.dataset.max ?? DEFAULT_MAX));
    const jump = safeJump(Number(tool.dataset.jump ?? 1));
    let position = safeStart(Number(tool.dataset.start ?? range.min), range);
    const track = doc.createElement('div');
    track.className = 'ks1-nl-track';
    track.setAttribute('role', 'group');
    track.setAttribute('aria-label', `Number line from ${range.min} to ${range.max}`);
    const buttons = numbersOn(range).map((value) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-nl-tick';
      button.setAttribute('aria-label', numberLabel(value));
      button.innerHTML = '<span class="ks1-nl-marker" aria-hidden="true"></span><span class="ks1-nl-number" aria-hidden="true"></span>';
      button.querySelector('.ks1-nl-number').textContent = String(value);
      button.addEventListener('click', () => move(value, button));
      button.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const next = keySpot(value, event.key, range);
        if (next === null) return;
        event.preventDefault();
        tabStop(next);
        buttons[next - range.min].focus();
      });
      return button;
    });
    // One tab stop for the whole line: Tab lands on one number and the arrow keys move along the rest.
    const tabStop = (value) => buttons.forEach((button, index) => { button.tabIndex = range.min + index === value ? 0 : -1; });
    track.append(...buttons);
    // A plain arrow with a fade at the right edge says "there are more numbers this way". It shows only while the line runs on
    // past the box, and it never moves. It is drawn, not spoken: the number buttons already say every number.
    const frame = doc.createElement('div');
    frame.className = 'ks1-nl-frame';
    const more = doc.createElement('span');
    more.className = 'ks1-nl-more';
    more.setAttribute('aria-hidden', 'true');
    more.textContent = '\u25B6';
    frame.append(track, more);
    const showMore = () => { more.hidden = !(track.scrollWidth - track.clientWidth - track.scrollLeft > 4); };
    track.addEventListener('scroll', showMore);
    const makeHop = (label, direction) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-switch ks1-nl-hop';
      button.textContent = label;
      button.addEventListener('click', () => move(hopSpot(position, direction, jump, range), button, true));
      return button;
    };
    const controls = doc.createElement('div');
    controls.className = 'ks1-nl-controls';
    controls.append(makeHop(jump === 1 ? 'Hop back' : `Hop back ${jump}`, -1), makeHop(jump === 1 ? 'Hop on' : `Hop on ${jump}`, 1));
    const live = doc.createElement('p');
    live.className = 'ks1-nl-words';
    live.setAttribute('role', 'status');
    const render = (announce, previous, hopped) => {
      buttons.forEach((button, index) => {
        const here = range.min + index === position;
        if (here) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
        button.dataset.marker = String(here);
      });
      tabStop(position);
      const current = buttons[position - range.min];
      // Keep the marker in view inside the line's own box only; scrollIntoView would also move the page.
      const left = current.offsetLeft - (track.clientWidth - current.offsetWidth) / 2;
      if (track.scrollWidth > track.clientWidth) track.scrollLeft = Math.max(left, 0);
      // The text is cleared first, so the same words said twice are heard twice.
      live.textContent = '';
      if (announce) requestAnimationFrame(() => { live.textContent = lineWords(position, previous, hopped ? range : undefined); });
      tool.dataset.position = String(position);
      showMore();
    };
    function move(next, focused, hopped = false) {
      const previous = position;
      position = next;
      render(true, previous, hopped);
      sayFromTool(tool, numberSaying(position)); // the number landed on is said: that is counting on
      focused.focus();
    }
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(frame, controls, live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initNumberLines(document);
