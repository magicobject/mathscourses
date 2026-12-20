// The KS1 number track tool (docs/ks1-plan.md section 7, "number-track / hundred-square"): numbered squares from 1 up to 100
// in rows of ten, so the patterns of counting show. The child jumps on or back in steps of 1, 2, 3, 5 or 10 and the squares
// jumped on to are filled in, so counting in 2s, 5s and 10s leaves a pattern to look at. It is for counting on and back and
// for seeing patterns; the number line is for hopping between numbers. One group says everything the squares show, and the
// buttons are the only tab stops. Every change is said in words in a live region. A "play first" tool: no marks, no right
// answer, nothing kept or sent anywhere. Calm: nothing animates (design section 5). A landed-on square is filled in and the
// words and a line of numbers say the same, so nothing relies on colour or motion.
// Reusable: a mission sets the biggest number with data-max (10 to 100, default 100), where counting starts with data-start
// (0 to the biggest, default 0), the step with data-step (default 1) and the steps the child may choose with data-steps
// (a list such as "1,2,5,10", from 1, 2, 3, 5 and 10; one step only means no step buttons, so counting in 10s is fixed).
// The tool writes data-step, data-position and data-landed (the numbers jumped on to, such as "5,10,15") back on the element
// so a mission can read the state.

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

/** The numbers jumped on to: every step after the start up to where the child is. The start itself is not a jump. */
export function landedNumbers(start, step, position) {
  const numbers = [];
  for (let at = start + step; at <= position; at += step) numbers.push(at);
  return numbers;
}

/** The position after one action. At an edge nothing changes and the same state comes back. */
export function change(state, action, max = DEFAULT_MAX) {
  if (action === 'on') return state.position + state.step <= max ? { ...state, position: state.position + state.step } : state;
  if (action === 'back') return state.position - state.step >= state.start ? { ...state, position: state.position - state.step } : state;
  if (action === 'start') return state.position === state.start ? state : { ...state, position: state.start };
  return state;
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
  if (!moved) {
    if (action === 'on') return `There are no more squares. ${words}`;
    return `You are at the start. ${words}`;
  }
  if (action === 'on') return `One jump on. ${words}`;
  if (action === 'back') return `One jump back. ${words}`;
  return `Back at the start. ${words}`;
}

/** The label of a button; also what a voice control says. */
export function buttonLabel(action) {
  if (action === 'on') return 'Jump on';
  if (action === 'back') return 'Jump back';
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
    // The group's label says everything the squares show, so the squares are hidden from a screen reader (they would be read 100 times).
    const group = doc.createElement('div');
    group.className = 'ks1-nt-group';
    group.setAttribute('role', 'group');
    const grid = doc.createElement('div');
    grid.className = 'ks1-nt-grid';
    grid.setAttribute('aria-hidden', 'true');
    const cells = Array.from({ length: max }, (_, index) => {
      const cell = doc.createElement('span');
      cell.className = 'ks1-nt-cell';
      cell.textContent = String(index + 1);
      if (index + 1 > 99) cell.setAttribute('data-wide', 'true');
      return cell;
    });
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
      for (const [step, button] of stepButtons) button.setAttribute('aria-pressed', String(step === state.step));
      tool.dataset.step = String(state.step);
      tool.dataset.position = String(state.position);
      tool.dataset.landed = landed.join(',');
      // The text is cleared first, so the same words said twice are heard twice; an earlier pending message is cancelled.
      live.textContent = '';
      clearTimeout(announceTimer);
      if (announce) announceTimer = setTimeout(() => { live.textContent = trackWords(state, action, moved); }, 50);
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
    tool.append(group, controls);
    if (steps.length > 1) tool.append(stepControls);
    tool.append(live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initNumberTrack(document);
