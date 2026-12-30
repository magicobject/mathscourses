// The KS1 balance tool (docs/ks1-plan.md section 7): two sides, each holding some counters. The child adds or takes away one
// at a time and sees when the sides are the same, which is what the equals sign means. Every change is said in words in a
// live region. A "play first" tool: no marks, no right answer, nothing kept and nothing sent anywhere. Calm: nothing
// animates (design section 5). Which side has more is shown by position (that side sits lower), by a word under each
// side and by the dots, never by colour or motion.
// Reusable: a mission sets how many each side starts with with data-start-left and data-start-right (default 0), and the
// most a side can hold with data-max (1 to 20, default 10). The tool writes data-left, data-right and data-balance
// ("same", "left-more" or "right-more") back on the element so a mission can read the state.

import { numberSaying, sayFromTool } from './ks1-tool-says.mjs';

export const MIN_MAX = 1;
export const MAX_MAX = 20;
export const DEFAULT_MAX = 10;
export const SIDES = ['left', 'right'];

/** A clean most-per-side: a whole number from 1 to 20, else 10. */
export function safeMax(max) {
  return Number.isInteger(max) && max >= MIN_MAX && max <= MAX_MAX ? max : DEFAULT_MAX;
}

/** A clean count for one side: a whole number from 0 up to the most; nonsense gives 0. */
export function safeCount(count, max = DEFAULT_MAX) {
  return Number.isInteger(count) ? Math.min(Math.max(count, 0), safeMax(max)) : 0;
}

/** Which side has more: "same", "left-more" or "right-more". */
export function balanceOf(sides) {
  if (sides.left === sides.right) return 'same';
  return sides.left > sides.right ? 'left-more' : 'right-more';
}

/** The sides after one is added to (change 1) or taken from (change -1) `side`. At the edge nothing changes and the same
 *  object comes back. */
export function changeOne(sides, side, change, max = DEFAULT_MAX) {
  if (!SIDES.includes(side) || (change !== 1 && change !== -1)) return sides;
  const next = sides[side] + change;
  if (next < 0 || next > safeMax(max)) return sides;
  return { ...sides, [side]: next };
}

const sideName = (side) => (side === 'left' ? 'The left side' : 'The right side');

/** The sentence about how the sides compare. When they are the same it also says what the equals sign will mean: "is the
 *  same as". */
export function verdictWords(sides) {
  const balance = balanceOf(sides);
  if (balance === 'same') return `The sides are the same. ${sides.left} is the same as ${sides.right}.`;
  return `${sideName(balance === 'left-more' ? 'left' : 'right')} has more.`;
}

/** The numbers, in words that cannot be mistaken for "3 more": each side "has" its number. */
export function countWords(sides) {
  return `${sideName('left')} has ${sides.left}. ${sideName('right')} has ${sides.right}.`;
}

/** What the screen reader hears after every change. It says what happened, both sides and how they compare. A change that
 *  cannot happen says why, so the child never hears nothing. */
export function balanceWords(sides, side, change, moved = true) {
  const state = `${countWords(sides)} ${verdictWords(sides)}`;
  if (moved) return `${change === 1 ? 'One more on' : 'One fewer on'} ${sideName(side).toLowerCase()}. ${state}`;
  return `${sideName(side)} has ${sides[side]}. ${change === 1 ? 'It is full.' : 'It has no more to take.'} ${verdictWords(sides)}`;
}

/** The label of a change button. The words on the button are the words a screen reader and a voice control use. */
export function changeLabel(side, change) {
  return `${change === 1 ? 'Add one to' : 'Take one from'} ${sideName(side).toLowerCase()}`;
}

/** The words shown on a change button. Each button sits under its own side, so the side is in the label, not the text. */
export function changeText(change) {
  return change === 1 ? 'Add one' : 'Take one';
}

/** The group's label: both sides and how they compare, so the state can be found without the live region. */
export function groupLabel(sides) {
  return `${countWords(sides)} ${verdictWords(sides)}`;
}

/** The dots for a side, in groups of five so the count can be seen at a glance. */
export function dotsFor(count) {
  const groups = [];
  for (let from = 0; from < count; from += 5) groups.push('\u25CF'.repeat(Math.min(5, count - from)));
  return groups.join(' ');
}

/** Builds the tool inside every `[data-manip="balance"]` in `doc`. */
export function initBalance(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="balance"]')];
  for (const tool of tools) {
    const max = safeMax(Number(tool.dataset.max ?? DEFAULT_MAX));
    let sides = { left: safeCount(Number(tool.dataset.startLeft ?? 0), max), right: safeCount(Number(tool.dataset.startRight ?? 0), max) };
    let announceTimer = 0;
    // The group's label says everything the boxes show, so what is inside is hidden from a screen reader (it would be read twice).
    const scale = doc.createElement('div');
    scale.className = 'ks1-bal-scale';
    scale.setAttribute('role', 'group');
    const cells = {};
    const controls = doc.createElement('div');
    controls.className = 'ks1-bal-controls';
    for (const side of SIDES) {
      const box = doc.createElement('div');
      box.className = `ks1-bal-side ks1-bal-${side}`;
      box.setAttribute('aria-hidden', 'true');
      const title = doc.createElement('span');
      title.className = 'ks1-bal-title';
      title.textContent = side === 'left' ? 'Left side' : 'Right side';
      const dots = doc.createElement('span');
      dots.className = 'ks1-bal-dots';
      const number = doc.createElement('span');
      number.className = 'ks1-bal-number';
      box.append(title, dots, number);
      cells[side] = { box, dots, number };
      scale.append(box);
      const column = doc.createElement('div');
      column.className = 'ks1-bal-column';
      column.dataset.side = side;
      // The words over each pair of buttons: which side they change. The arrow points the way the side sits.
      const heading = doc.createElement('span');
      heading.className = 'ks1-bal-column-title';
      heading.setAttribute('aria-hidden', 'true');
      heading.textContent = side === 'left' ? '\u25C0 Left side' : 'Right side \u25B6';
      column.append(heading);
      controls.append(column);
    }
    const verdict = doc.createElement('p');
    verdict.className = 'ks1-bal-verdict';
    verdict.setAttribute('aria-hidden', 'true');
    const live = doc.createElement('p');
    live.className = 'ks1-bal-words';
    live.setAttribute('role', 'status');
    const render = (announce, side = 'left', change = 1, moved = true) => {
      scale.setAttribute('aria-label', groupLabel(sides));
      tool.dataset.balance = balanceOf(sides);
      scale.dataset.balance = balanceOf(sides);
      for (const name of SIDES) {
        cells[name].number.textContent = String(sides[name]);
        cells[name].dots.textContent = dotsFor(sides[name]);
        tool.dataset[name] = String(sides[name]);
      }
      verdict.textContent = verdictWords(sides);
      // The text is cleared first, so the same words said twice are heard twice; an earlier pending message is cancelled.
      live.textContent = '';
      clearTimeout(announceTimer);
      if (announce) announceTimer = setTimeout(() => { live.textContent = balanceWords(sides, side, change, moved); }, 50);
      if (announce) sayFromTool(tool, numberSaying(sides[side])); // the side that was pressed
    };
    for (const side of SIDES) {
      for (const change of [1, -1]) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'ks1-switch ks1-bal-change';
        button.textContent = changeText(change);
        button.setAttribute('aria-label', changeLabel(side, change));
        button.addEventListener('click', () => {
          const next = changeOne(sides, side, change, max);
          const moved = next !== sides;
          sides = next;
          render(true, side, change, moved);
        });
        controls.querySelector(`[data-side="${side}"]`).append(button);
      }
    }
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    const beam = doc.createElement('div');
    beam.className = 'ks1-bal-beam';
    beam.setAttribute('aria-hidden', 'true');
    tool.append(scale, beam, verdict, controls, live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initBalance(document);
