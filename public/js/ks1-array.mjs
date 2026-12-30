// The KS1 array tool (docs/ks1-plan.md section 7): counters in equal rows and columns. The child adds or takes a row or
// a column, or turns the array so rows become columns, and sees that 3 rows of 4 and 4 rows of 3 hold the same number.
// Five buttons are the only tab stops (an array has up to 100 places, so the places themselves are not buttons). Every
// change is said in words in a live region. A "play first" tool: no marks, no right answer, nothing kept or sent anywhere.
// Calm: nothing animates (design section 5). The size is shown by the dots, by a number under them and by the words,
// never by colour or motion.
// Reusable: a mission sets the start with data-rows and data-columns (default 2 and 3), the most of either with data-max
// (1 to 10, default 10), and can fix one side with data-fixed-rows or data-fixed-columns (that side's buttons and the turn
// button are not made; counting in 5s fixes the columns at 5). The tool writes data-rows, data-columns and data-total
// back on the element so a mission can read the state.

import { numberSaying, sayFromTool } from './ks1-tool-says.mjs';

export const MIN_COUNT = 1;
export const MAX_MAX = 10;
export const DEFAULT_MAX = 10;
export const LINES = ['row', 'column'];

/** A clean most-per-line: a whole number from 1 to 10, else 10. */
export function safeMax(max) {
  return Number.isInteger(max) && max >= MIN_COUNT && max <= MAX_MAX ? max : DEFAULT_MAX;
}

/** A clean number of rows or columns: a whole number from 1 up to the most; nonsense gives `fallback`. */
export function safeCount(count, max = DEFAULT_MAX, fallback = MIN_COUNT) {
  return Number.isInteger(count) ? Math.min(Math.max(count, MIN_COUNT), safeMax(max)) : Math.min(fallback, safeMax(max));
}

/** How many places in all. */
export function totalOf(shape) {
  return shape.rows * shape.columns;
}

/** The shape after one `line` ("row" or "column") is added (change 1) or taken (change -1). At the edge nothing changes and
 *  the same object comes back. */
export function changeOne(shape, line, change, max = DEFAULT_MAX) {
  if (!LINES.includes(line) || (change !== 1 && change !== -1)) return shape;
  const key = `${line}s`;
  const next = shape[key] + change;
  if (next < MIN_COUNT || next > safeMax(max)) return shape;
  return { ...shape, [key]: next };
}

/** Rows and columns swapped. When either would go beyond the most, nothing changes and the same object comes back. */
export function turnIt(shape, max = DEFAULT_MAX) {
  if (shape.rows === shape.columns) return shape;
  if (shape.columns > safeMax(max) || shape.rows > safeMax(max)) return shape;
  return { rows: shape.columns, columns: shape.rows };
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** "3 rows of 4. 12 in all." The shape and the total, in words a screen reader reads and a voice says. */
export function shapeWords(shape) {
  return `${plural(shape.rows, 'row')} of ${shape.columns}. ${totalOf(shape)} in all.`;
}

/** What the screen reader hears after every change. A change that cannot happen says why, so the child never hears nothing. */
export function arrayWords(shape, action, moved = true) {
  const state = shapeWords(shape);
  if (action === 'turn') return moved ? `Now ${state}` : `It is the same. ${state}`;
  const [line, direction] = action.split('-');
  if (moved) return `${direction === 'add' ? 'One more' : 'One fewer'} ${line}. ${state}`;
  if (direction === 'add') return `It is full. ${state}`;
  return `That is the last ${line}. ${state}`;
}

/** The label of a button; also what a voice control says. */
export function buttonLabel(action) {
  if (action === 'turn') return 'Turn it';
  const [line, direction] = action.split('-');
  return `${direction === 'add' ? 'Add' : 'Take'} a ${line}`;
}

/** The group's label: the shape and the total, so the state can be found without the live region. */
export function groupLabel(shape) {
  return `The array. ${shapeWords(shape)}`;
}

/** Builds the tool inside every `[data-manip="array"]` in `doc`. */
export function initArray(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="array"]')];
  for (const tool of tools) {
    const max = safeMax(Number(tool.dataset.max ?? DEFAULT_MAX));
    const fixedRows = tool.hasAttribute('data-fixed-rows');
    const fixedColumns = tool.hasAttribute('data-fixed-columns');
    let shape = { rows: safeCount(Number(tool.dataset.rows ?? 2), max, 2), columns: safeCount(Number(tool.dataset.columns ?? 3), max, 3) };
    let announceTimer = 0;
    // The group's label says everything the dots show, so the dots are hidden from a screen reader (they would be read 100 times).
    const group = doc.createElement('div');
    group.className = 'ks1-arr-group';
    group.setAttribute('role', 'group');
    const grid = doc.createElement('div');
    grid.className = 'ks1-arr-grid';
    grid.setAttribute('aria-hidden', 'true');
    const total = doc.createElement('p');
    total.className = 'ks1-arr-total';
    total.setAttribute('aria-hidden', 'true');
    group.append(grid, total);
    const controls = doc.createElement('div');
    controls.className = 'ks1-arr-controls';
    const live = doc.createElement('p');
    live.className = 'ks1-arr-words';
    live.setAttribute('role', 'status');
    const render = (announce, action = 'turn', moved = true) => {
      group.setAttribute('aria-label', groupLabel(shape));
      grid.style.setProperty('--ks1-arr-columns', String(shape.columns));
      grid.replaceChildren(...Array.from({ length: totalOf(shape) }, () => {
        const dot = doc.createElement('span');
        dot.className = 'ks1-arr-dot';
        return dot;
      }));
      total.textContent = shapeWords(shape);
      tool.dataset.rows = String(shape.rows);
      tool.dataset.columns = String(shape.columns);
      tool.dataset.total = String(totalOf(shape));
      // The text is cleared first, so the same words said twice are heard twice; an earlier pending message is cancelled.
      live.textContent = '';
      clearTimeout(announceTimer);
      if (announce) announceTimer = setTimeout(() => { live.textContent = arrayWords(shape, action, moved); }, 50);
      if (announce) sayFromTool(tool, numberSaying(totalOf(shape))); // how many in all: turning it says the same number again
    };
    const actions = [];
    if (!fixedRows) actions.push('row-add', 'row-take');
    if (!fixedColumns) actions.push('column-add', 'column-take');
    if (!fixedRows && !fixedColumns) actions.push('turn');
    for (const action of actions) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-switch ks1-arr-button';
      button.textContent = buttonLabel(action);
      button.addEventListener('click', () => {
        const next = action === 'turn' ? turnIt(shape, max) : changeOne(shape, action.split('-')[0], action.endsWith('add') ? 1 : -1, max);
        const moved = next !== shape;
        shape = next;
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

if (typeof document !== 'undefined') initArray(document);
