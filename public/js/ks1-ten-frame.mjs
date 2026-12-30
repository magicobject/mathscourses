// The KS1 ten-frame tool (docs/ks1-plan.md section 7): ten places in two rows of five. A child taps a place to put a counter
// on it or take it off. Every change is said in words in a live region (and its number is said aloud: ks1-tool-says.mjs). It is a
// "play first" tool: no marks, no right answer, nothing kept and nothing sent anywhere. Calm: a counter only changes
// colour and outline, so nothing needs to move (design section 5).

import { numberSaying, sayFromTool } from './ks1-tool-says.mjs';

export const PLACES = 10;

/** A frame with `count` counters filled from the first place, as an array of booleans. */
export function frameWith(count) {
  const safe = Number.isInteger(count) ? Math.min(Math.max(count, 0), PLACES) : 0;
  return Array.from({ length: PLACES }, (_, place) => place < safe);
}

/** The frame after the child taps place `index`: a counter goes on an empty place and comes off a full one. */
export function toggled(frame, index) {
  if (!Number.isInteger(index) || index < 0 || index >= PLACES) return frame;
  return frame.map((full, place) => (place === index ? !full : full));
}

export function countOf(frame) {
  return frame.filter(Boolean).length;
}

/** What the screen reader hears after every change. It names both counts, so nothing depends on colour. */
export function frameWords(frame) {
  const counters = countOf(frame);
  const empty = PLACES - counters;
  const counterPart = counters === 0 ? 'No counters' : counters === 1 ? '1 counter' : `${counters} counters`;
  const emptyPart = empty === 0 ? 'No empty places' : empty === 1 ? '1 empty place' : `${empty} empty places`;
  return `${counterPart}. ${emptyPart}.${counters === PLACES ? ' The frame is full.' : ''}`;
}

/** The label of one place. The state (pressed or not) is said once, by aria-pressed, so the label never changes. */
export function placeLabel(index) {
  return `Place ${index + 1} of ${PLACES}`;
}

/** Builds the tool inside every `[data-manip="ten-frame"]` in `doc`. */
export function initTenFrames(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="ten-frame"]')];
  for (const tool of tools) {
    let frame = frameWith(Number(tool.dataset.start ?? 0));
    const grid = doc.createElement('div');
    grid.className = 'ks1-tf-grid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Ten frame: ten places in two rows of five');
    const buttons = frame.map((_, index) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-tf-place';
      button.setAttribute('aria-label', placeLabel(index));
      button.innerHTML = '<span class="ks1-tf-dot" aria-hidden="true"></span>';
      button.addEventListener('click', () => { frame = toggled(frame, index); render(true); });
      grid.append(button);
      return button;
    });
    const clear = doc.createElement('button');
    clear.type = 'button';
    clear.className = 'ks1-switch ks1-tf-clear';
    clear.textContent = 'Clear the frame';
    clear.addEventListener('click', () => { frame = frameWith(0); render(true); });
    const live = doc.createElement('p');
    live.className = 'ks1-tf-count';
    live.setAttribute('role', 'status');
    const render = (announce) => {
      buttons.forEach((button, index) => {
        button.setAttribute('aria-pressed', String(frame[index]));
        button.dataset.full = String(frame[index]);
      });
      live.textContent = announce ? frameWords(frame) : '';
      tool.dataset.count = String(countOf(frame));
      if (announce) sayFromTool(tool, numberSaying(countOf(frame)));
    };
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(grid, clear, live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initTenFrames(document);
