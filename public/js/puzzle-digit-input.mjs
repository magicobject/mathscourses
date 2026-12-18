// A one-digit box for the puzzles that fill in single digits (missing digits, code cracker, sudoku): the box itself, and
// moving along to the next box when a digit is typed, so a pupil can type a whole row without reaching for the mouse.

/** @param {{ label: string, at: string, max: number }} options max is the largest digit allowed (9, or 6 for a 6 by 6 sudoku) */
export function makeDigitInput({ label, at, max }) {
  const input = document.createElement('input');
  input.type = 'text';
  input.inputMode = 'numeric';
  input.autocomplete = 'off';
  input.maxLength = 1;
  input.setAttribute('data-at', at);
  input.setAttribute('data-max', String(max));
  input.setAttribute('aria-label', label);
  return input;
}

/** Marks an entry wrong with more than colour (a dashed border, set in games.css) and tells screen readers. @param {HTMLInputElement} input @param {boolean} wrong */
export function markWrong(input, wrong) {
  input.classList.toggle('pz-wrong', wrong);
  input.setAttribute('aria-invalid', String(wrong));
}

/** A digit typed in a box moves to the next box; anything that is not a single digit is cleared. A digit outside the puzzle's range stays and is marked wrong by Check. @param {HTMLElement} sheet */
export function moveOnWhenTyped(sheet) {
  if (sheet.hasAttribute('data-moves-on')) return; // the sheet is reused for every new puzzle: listen once
  sheet.setAttribute('data-moves-on', '');
  sheet.addEventListener('input', (event) => {
    const input = /** @type {HTMLInputElement} */ (event.target);
    if (!(input instanceof HTMLInputElement) || !input.hasAttribute('data-at')) return;
    if (!/^\d$/.test(input.value)) { input.value = ''; return; }
    const boxes = [...sheet.querySelectorAll('input[data-at]')];
    boxes[boxes.indexOf(input) + 1]?.focus();
  });
}
