// The KS1 part-whole tool (docs/ks1-plan.md section 7): a "cherry" with a whole at the top and two parts below it. The
// whole stays the same; the child moves one from one part to the other and sees that the two parts always make the whole.
// Every change is said in words in a live region. A "play first" tool: no marks, no right answer, nothing kept and nothing
// sent anywhere. Calm: only numbers and outlines change, so nothing animates (design section 5). Part 1 and part 2 are
// told apart by their words and numbers, never by colour.
// Reusable: a mission reads `data-first` and `data-second` (the two parts) from the tool element, and sets the whole with
// data-whole (1 to 20, default 10) and where part 1 begins with data-start (default 0, so part 2 holds the whole).
// data-mode="make" is for "Make 18" questions: the top shows the number to make, each part has its own Add one and Take one
// buttons, and the parts need not make that number (so a wrong answer is possible). data-start and data-start-second say
// where the two parts begin.

import { numberSaying, partsSaying, sayFromTool } from './ks1-tool-says.mjs';

export const MIN_WHOLE = 1;
export const MAX_WHOLE = 20;
export const DEFAULT_WHOLE = 10;

/** A clean whole: a whole number from 1 to 20, else 10. */
export function safeWhole(whole) {
  return Number.isInteger(whole) && whole >= MIN_WHOLE && whole <= MAX_WHOLE ? whole : DEFAULT_WHOLE;
}

/** The two parts for a whole, with part 1 holding `first` (kept between 0 and the whole; nonsense gives 0). */
export function partsOf(whole, first = 0) {
  const total = safeWhole(whole);
  const one = Number.isInteger(first) ? Math.min(Math.max(first, 0), total) : 0;
  return { first: one, second: total - one };
}

/** The parts after one moves across: `toPart` (1 or 2) gets one more and the other gets one fewer. At the edge nothing moves. */
export function moveOne(parts, toPart) {
  if (toPart === 1) return parts.second > 0 ? { first: parts.first + 1, second: parts.second - 1 } : parts;
  if (toPart === 2) return parts.first > 0 ? { first: parts.first - 1, second: parts.second + 1 } : parts;
  return parts;
}

/** The parts of a "make" tool: each is a whole number from 0 to the number to make, else 0. */
export function freeParts(whole, first = 0, second = 0) {
  const top = safeWhole(whole);
  const clean = (part) => (Number.isInteger(part) ? Math.min(Math.max(part, 0), top) : 0);
  return { first: clean(first), second: clean(second) };
}

/** The parts of a "make" tool after one is added to (or taken from) part 1 or 2. At the edge the same parts come back. */
export function changePart(parts, part, by, whole) {
  const key = part === 2 ? 'second' : 'first';
  const next = parts[key] + by;
  return next >= 0 && next <= safeWhole(whole) ? { ...parts, [key]: next } : parts;
}

/** The words after a change in a "make" tool. It never adds the two parts up: that is the child's job. */
export function makeWords(parts, part, by, moved = true) {
  const line = `Part 1 is ${parts.first}. Part 2 is ${parts.second}.`;
  if (moved) return line;
  return `Part ${part} is ${by < 0 ? 'empty' : 'full'}. ${line}`;
}

/** The group's label of a "make" tool. */
export function makeGroupLabel(parts, whole) {
  return `Make ${safeWhole(whole)}. Part 1 is ${parts.first}. Part 2 is ${parts.second}.`;
}

/** What the screen reader hears after every change. It says what moved and where, and a move that cannot happen says which
 *  part has none left, so the child never hears nothing. The sentence about the whole always comes last. */
export function partWholeWords(parts, toPart, moved = true) {
  const whole = parts.first + parts.second;
  const line = `${parts.first} add ${parts.second} makes ${whole}.`;
  if (moved) return `One goes to part ${toPart}. ${line}`;
  return `Part ${toPart === 1 ? 2 : 1} is empty. ${line}`;
}

/** The label of a move button. The words on the button are the words a screen reader and a voice control use. */
export function moreLabel(toPart) {
  return `Move one to part ${toPart}`;
}

/** The group's label: the whole and the two parts, so the state can be found without the live region. */
export function groupLabel(parts) {
  return `The whole is ${parts.first + parts.second}. Part 1 is ${parts.first}. Part 2 is ${parts.second}.`;
}

/** Builds the tool inside every `[data-manip="part-whole"]` in `doc`. */
export function initPartWhole(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="part-whole"]')];
  for (const tool of tools) {
    const whole = safeWhole(Number(tool.dataset.whole ?? DEFAULT_WHOLE));
    const isMake = tool.dataset.mode === 'make';
    let parts = isMake
      ? freeParts(whole, Number(tool.dataset.start ?? 0), Number(tool.dataset.startSecond ?? 0))
      : partsOf(whole, Number(tool.dataset.start ?? 0));
    const cherry = doc.createElement('div');
    cherry.className = 'ks1-pw-cherry';
    cherry.setAttribute('role', 'group');
    const cell = (kind, heading) => {
      const box = doc.createElement('div');
      box.className = `ks1-pw-cell ks1-pw-${kind}`;
      const title = doc.createElement('span');
      title.className = 'ks1-pw-title';
      title.textContent = heading;
      const number = doc.createElement('span');
      number.className = 'ks1-pw-number';
      box.append(title, number);
      return { box, number };
    };
    const top = cell('whole', isMake ? 'Make' : 'Whole');
    const left = cell('part', 'Part 1');
    const right = cell('part', 'Part 2');
    top.number.textContent = String(whole);
    const arms = doc.createElement('div');
    arms.className = 'ks1-pw-arms';
    arms.setAttribute('aria-hidden', 'true');
    const bottom = doc.createElement('div');
    bottom.className = 'ks1-pw-parts';
    bottom.append(left.box, right.box);
    cherry.append(top.box, arms, bottom);
    const live = doc.createElement('p');
    live.className = 'ks1-pw-words';
    live.setAttribute('role', 'status');
    const makeMore = (toPart) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-switch ks1-pw-more';
      button.textContent = moreLabel(toPart);
      button.addEventListener('click', () => {
        const next = moveOne(parts, toPart);
        const changed = next !== parts;
        parts = next;
        render(true, changed, toPart);
      });
      return button;
    };
    const controls = doc.createElement('div');
    controls.className = 'ks1-pw-controls';
    if (isMake) {
      // Each part has its own two buttons, inside its box, so there is no doubt which part a button changes.
      [left, right].forEach(({ box }, at) => {
        const part = at + 1;
        const buttons = doc.createElement('div');
        buttons.className = 'ks1-pw-own';
        for (const [by, text, name] of [[1, 'Add one', `Add one to part ${part}`], [-1, 'Take one', `Take one from part ${part}`]]) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.className = 'ks1-switch ks1-pw-more';
          button.textContent = text;
          button.setAttribute('aria-label', name);
          button.addEventListener('click', () => {
            const next = changePart(parts, part, by, whole);
            const changed = next !== parts;
            parts = next;
            render(true, changed, part, by);
          });
          buttons.append(button);
        }
        box.append(buttons);
      });
    } else controls.append(makeMore(1), makeMore(2));
    const render = (announce, changed = true, toPart = 1, by = 1) => {
      cherry.setAttribute('aria-label', isMake ? makeGroupLabel(parts, whole) : groupLabel(parts));
      left.number.textContent = String(parts.first);
      right.number.textContent = String(parts.second);
      tool.dataset.first = String(parts.first);
      tool.dataset.second = String(parts.second);
      // The text is cleared first, so the same words said twice are heard twice.
      live.textContent = '';
      if (announce) setTimeout(() => { live.textContent = isMake ? makeWords(parts, toPart, by, changed) : partWholeWords(parts, toPart, changed); }, 50);
      // The voice says the two parts ("6 and 4"); a "make" tool says the part that was pressed, and never adds them up.
      if (announce) sayFromTool(tool, isMake ? numberSaying(toPart === 2 ? parts.second : parts.first) : partsSaying(parts.first, parts.second));
    };
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(cherry, ...(isMake ? [] : [controls]), live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initPartWhole(document);
