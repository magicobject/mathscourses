// The KS1 number track tool (docs/ks1-plan.md section 7, "number-track / hundred-square"): numbered squares from 1 up to 100
// in rows of ten, so the patterns of counting show. The child taps a square to start counting from it (or starts at 0), then
// counts forwards or backwards in steps of 1, 2, 3, 5 or 10, and the squares counted to are filled in, so counting in 2s, 5s and 10s leaves a pattern to look at. It is for counting on and back and
// for seeing patterns; the number line is for hopping between numbers. One group says everything the squares show, and the
// buttons above the grid and the grid (one tab stop; arrow keys move between the squares) are the only tab stops. Every change is said in words in a live region. A "play first" tool: no marks, no right
// answer, nothing kept or sent anywhere. Calm: nothing animates (design section 5). A landed-on square is filled in and the
// words and a line of numbers say the same, so nothing relies on colour or motion.
// Reusable: a mission sets the biggest number with data-max (10 to 100, default 100), where counting starts with data-start
// (0 to the biggest, default 0), the step with data-step (default 1) and the steps the child may choose with data-steps
// (a list such as "1,2,5,10", from 1, 2, 3, 5 and 10; one step only means no step buttons, so counting in 10s is fixed).
// The tool writes data-step, data-position and data-landed (the numbers jumped on to, such as "5,10,15") back on the element
// so a mission can read the state.

import { numberSaying, sayFromTool } from './ks1-tool-says.mjs';

export const MIN_MAX = 10;
export const DEFAULT_MAX = 100;
export const COLUMNS = 10;
export const STEPS = [1, 2, 3, 5, 10];
export const ACTIONS = ['on', 'back', 'start'];

/** A clean biggest number: a whole number from 10 to 100, else 100. */
export function safeMax(max) {
  return Number.isInteger(max) && max >= MIN_MAX && max <= DEFAULT_MAX ? max : DEFAULT_MAX;
}

/** The steps a child may choose: those of the list that are real steps, in order; nothing usable gives 1, 2, 5 and 10. */
export function safeSteps(text) {
  const wanted = String(text ?? '').split(',').map((part) => Number(part.trim()));
  const steps = STEPS.filter((step) => wanted.includes(step));
  return steps.length ? steps : [1, 2, 5, 10];
}

/** The step in use: the one asked for if it may be chosen, else the first that may. */
export function safeStep(step, steps) {
  return steps.includes(step) ? step : steps[0];
}

/** Where counting starts: a whole number from 0 to the biggest, else 0. */
export function safeStart(start, max) {
  return Number.isInteger(start) && start >= 0 && start <= max ? start : 0;
}

/** The numbers counted to: every step after the start, forwards up to where the child is, or backwards down to it. The start itself is not counted. */
export function landedNumbers(start, step, position) {
  const numbers = [];
  if (position >= start) for (let at = start + step; at <= position; at += step) numbers.push(at);
  else for (let at = start - step; at >= position; at -= step) numbers.push(at);
  return numbers;
}

/** The position after one action. At an edge nothing changes and the same state comes back. */
export function change(state, action, max = DEFAULT_MAX) {
  if (action === 'on') return state.position + state.step <= max ? { ...state, position: state.position + state.step } : state;
  if (action === 'back') return state.position - state.step >= 0 ? { ...state, position: state.position - state.step } : state;
  if (action === 'start') return state.position === state.start ? state : { ...state, position: state.start };
  return state;
}

/** A tapped square: counting starts from that number, and the child is on it. Anything that is not a square of the track changes nothing. */
export function pickStart(state, number, max = DEFAULT_MAX) {
  if (!Number.isInteger(number) || number < 1 || number > max) return state;
  return state.start === number && state.position === number ? state : { ...state, start: number, position: number };
}

/** The same count with another step: back at the start. */
export function withStep(state, step) {
  return { ...state, step, position: state.start };
}

/** "5, 10, 15", or nothing yet. */
export function landedWords(state) {
  const numbers = landedNumbers(state.start, state.step, state.position);
  return numbers.length ? numbers.join(', ') : 'No jumps';
}

/** "On 15." with the step; at the start of nothing, "On 0, the start." */
export function positionWords(state) {
  const place = state.position === state.start ? `On ${state.position}, the start.` : `On ${state.position}.`;
  return `Count in ${state.step}s. ${place} ${landedWords(state)}.`;
}

/** What the screen reader hears after every change. A change that cannot happen says why, so the child never hears nothing. */
export function trackWords(state, action, moved = true) {
  const words = positionWords(state);
  if (action.startsWith('step')) return words;
  if (action === 'pick') return `Start from ${state.position}. ${words}`;
  if (!moved) {
    if (action === 'on' || action === 'back') return `There are no more squares. ${words}`;
    return `You are at the start. ${words}`;
  }
  if (action === 'on') return `One step forwards. ${words}`;
  if (action === 'back') return `One step backwards. ${words}`;
  return `Back at the start. ${words}`;
}

/** The label of a button; also what a voice control says. */
export function buttonLabel(action) {
  if (action === 'on') return 'Count forwards';
  if (action === 'back') return 'Count backwards';
  if (action === 'start') return 'Back to the start';
  return `Count in ${action.split('-')[1]}s`;
}

/** The group's label: the track, the step and where the child is, so the state can be found without the live region. */
export function groupLabel(state) {
  return `The numbers. ${positionWords(state)}`;
}

/** Builds the tool inside every `[data-manip="number-track"]` in `doc`. */
export function initNumberTrack(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="number-track"]')];
  for (const tool of tools) {
    const max = safeMax(Number(tool.dataset.max ?? DEFAULT_MAX));
    const steps = safeSteps(tool.dataset.steps);
    const start = safeStart(Number(tool.dataset.start ?? 0), max);
    let state = { start, step: safeStep(Number(tool.dataset.step ?? 1), steps), position: start };
    let announceTimer = 0;
    // The group's label says everything the squares show. The squares are buttons (tap one to start counting from it) but are
    // one tab stop: arrow keys move between them, so a keyboard does not have to pass 100 of them.
    const group = doc.createElement('div');
    group.className = 'ks1-nt-group';
    group.setAttribute('role', 'group');
    const grid = doc.createElement('div');
    grid.className = 'ks1-nt-grid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'The squares. Tap one to start from it.');
    const cells = Array.from({ length: max }, (_, index) => {
      const cell = doc.createElement('button');
      cell.type = 'button';
      cell.className = 'ks1-nt-cell';
      cell.textContent = String(index + 1);
      cell.setAttribute('aria-label', `Start from ${index + 1}`);
      cell.tabIndex = -1;
      if (index + 1 > 99) cell.setAttribute('data-wide', 'true');
      cell.addEventListener('click', () => {
        const next = pickStart(state, index + 1, max);
        const moved = next !== state;
        state = next;
        render(true, 'pick', moved);
      });
      cell.addEventListener('keydown', (event) => {
        const movesBy = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLUMNS, ArrowDown: COLUMNS }[event.key];
        const target = event.key === 'Home' ? 0 : event.key === 'End' ? max - 1 : movesBy === undefined ? -1 : index + movesBy;
        if (target < 0 || target >= max) return;
        event.preventDefault();
        focusCell(target);
      });
      return cell;
    });
    const focusCell = (index) => {
      for (const cell of cells) cell.tabIndex = -1;
      cells[index].tabIndex = 0;
      cells[index].focus();
    };
    grid.append(...cells);
    const said = doc.createElement('p');
    said.className = 'ks1-nt-said';
    said.setAttribute('aria-hidden', 'true');
    group.append(grid, said);
    const controls = doc.createElement('div');
    controls.className = 'ks1-nt-controls';
    const stepControls = doc.createElement('div');
    stepControls.className = 'ks1-nt-steps';
    const live = doc.createElement('p');
    live.className = 'ks1-nt-words';
    live.setAttribute('role', 'status');
    const stepButtons = new Map();
    const render = (announce, action = 'start', moved = true) => {
      const landed = landedNumbers(state.start, state.step, state.position);
      group.setAttribute('aria-label', groupLabel(state));
      cells.forEach((cell, index) => {
        const number = index + 1;
        if (landed.includes(number)) cell.setAttribute('data-landed', 'true'); else cell.removeAttribute('data-landed');
        if (number === state.position) cell.setAttribute('data-here', 'true'); else cell.removeAttribute('data-here');
      });
      said.textContent = positionWords(state);
      // The one tab stop of the grid is the square the child is on (square 1 before any square is picked).
      const here = state.position >= 1 ? state.position - 1 : 0;
      for (const [index, cell] of cells.entries()) if (cell !== doc.activeElement) cell.tabIndex = index === here ? 0 : -1;
      if (doc.activeElement && cells.includes(doc.activeElement)) { for (const cell of cells) cell.tabIndex = -1; doc.activeElement.tabIndex = 0; }
      tool.dataset.start = String(state.start);
      for (const [step, button] of stepButtons) button.setAttribute('aria-pressed', String(step === state.step));
      tool.dataset.step = String(state.step);
      tool.dataset.position = String(state.position);
      tool.dataset.landed = landed.join(',');
      // The text is cleared first, so the same words said twice are heard twice; an earlier pending message is cancelled.
      live.textContent = '';
      clearTimeout(announceTimer);
      if (announce) announceTimer = setTimeout(() => { live.textContent = trackWords(state, action, moved); }, 50);
      if (announce) sayFromTool(tool, numberSaying(state.position));
    };
    group.style.setProperty('--ks1-nt-columns', String(COLUMNS));
    for (const action of ACTIONS) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-switch ks1-nt-button';
      button.textContent = buttonLabel(action);
      button.addEventListener('click', () => {
        const next = change(state, action, max);
        const moved = next !== state;
        state = next;
        render(true, action, moved);
      });
      controls.append(button);
    }
    if (steps.length > 1) {
      stepControls.setAttribute('role', 'group');
      stepControls.setAttribute('aria-label', 'Count in');
      for (const step of steps) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'ks1-switch ks1-nt-button';
        button.setAttribute('aria-pressed', 'false');
        button.textContent = buttonLabel(`step-${step}`);
        button.addEventListener('click', () => {
          const moved = step !== state.step;
          if (moved) state = withStep(state, step);
          render(true, `step-${step}`, moved);
        });
        stepButtons.set(step, button);
        stepControls.append(button);
      }
    }
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    // All the buttons sit together in one box above the squares, so it is plain that they work together.
    const panel = doc.createElement('div');
    panel.className = 'ks1-nt-panel';
    panel.append(controls);
    if (steps.length > 1) panel.append(stepControls);
    tool.append(panel, group, live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initNumberTrack(document);
