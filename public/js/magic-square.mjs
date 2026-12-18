// The magic square page (games/magic-square.html): draws the square, checks it, gives hints and shows the answer.
import { setUpPuzzlePage } from './puzzle-common.mjs';
import { makeMagicSquare, cellsRight, firstUnfinished } from './magic-square-logic.mjs';

/** @param {HTMLElement} sheet @returns {HTMLInputElement[]} */
const inputsIn = (sheet) => [...sheet.querySelectorAll('input')];

/** The cells a player has to fill, as positions 0 to 8. @param {import('./magic-square-logic.mjs').MagicSquare} puzzle */
const emptyPositions = (puzzle) => puzzle.given.map((given, index) => (given ? -1 : index)).filter((index) => index >= 0);

/** What is typed, as nine entries: the number, or null for a given cell or a blank. @param {import('./magic-square-logic.mjs').MagicSquare} puzzle @param {HTMLInputElement[]} inputs */
function typedSquare(puzzle, inputs) {
  /** @type {(number | null)[]} */
  const typed = new Array(9).fill(null);
  emptyPositions(puzzle).forEach((position, i) => {
    const text = inputs[i].value.trim();
    typed[position] = /^\d+$/.test(text) ? Number(text) : null;
  });
  return typed;
}

/** @param {HTMLInputElement} input @param {boolean} wrong */
function mark(input, wrong) {
  input.classList.toggle('pz-wrong', wrong);
  input.setAttribute('aria-invalid', String(wrong));
}

setUpPuzzlePage({
  build: makeMagicSquare,
  show(puzzle, ui) {
    const note = document.createElement('p');
    note.className = 'pz-note';
    note.textContent = puzzle.showTotal ? `Every row, column and diagonal adds up to ${puzzle.total}.` : 'Every row, column and diagonal adds up to the same total.';
    const table = document.createElement('table');
    table.className = 'pz-square';
    table.setAttribute('aria-label', 'Magic square: three rows of three numbers');
    for (let row = 0; row < 3; row += 1) {
      const tr = document.createElement('tr');
      for (let column = 0; column < 3; column += 1) {
        const index = row * 3 + column;
        const td = document.createElement('td');
        if (puzzle.given[index]) {
          td.textContent = String(puzzle.cells[index]);
          td.className = 'pz-given';
        } else {
          const input = document.createElement('input');
          input.type = 'text';
          input.inputMode = 'numeric';
          input.autocomplete = 'off';
          input.maxLength = 3;
          input.setAttribute('aria-label', `Row ${row + 1}, column ${column + 1}`);
          td.append(input);
        }
        tr.append(td);
      }
      table.append(tr);
    }
    ui.sheet.append(note, table);
  },
  check(puzzle, ui) {
    const inputs = inputsIn(ui.sheet);
    const right = cellsRight(puzzle, typedSquare(puzzle, inputs));
    let wrong = 0;
    let blank = 0;
    emptyPositions(puzzle).forEach((position, i) => {
      const isBlank = inputs[i].value.trim() === '';
      const isWrong = !right[position] && !isBlank;
      mark(inputs[i], isWrong);
      if (isWrong) wrong += 1;
      if (isBlank) blank += 1;
    });
    if (wrong === 0 && blank === 0) { ui.celebrate('Well done! Every number is right.'); return 'Every number is right. Well done!'; }
    if (wrong === 0) return `Everything so far is right. ${blank} ${blank === 1 ? 'cell is' : 'cells are'} still empty.`;
    return `${wrong} ${wrong === 1 ? 'number is' : 'numbers are'} not right yet (marked with a dashed border).${blank ? ` ${blank} still empty.` : ''}`;
  },
  hint(puzzle, ui) {
    const inputs = inputsIn(ui.sheet);
    const next = firstUnfinished(puzzle, typedSquare(puzzle, inputs));
    if (next === -1) return 'The square is finished.';
    const input = inputs[emptyPositions(puzzle).indexOf(next)];
    input.value = String(puzzle.cells[next]);
    mark(input, false);
    input.focus();
    return `Here is one for you: row ${Math.floor(next / 3) + 1}, column ${(next % 3) + 1} is ${puzzle.cells[next]}.`;
  },
  reveal(puzzle, ui) {
    const inputs = inputsIn(ui.sheet);
    emptyPositions(puzzle).forEach((position, i) => { inputs[i].value = String(puzzle.cells[position]); mark(inputs[i], false); });
    return `Here is the answer. Every row, column and diagonal adds up to ${puzzle.total}.`;
  },
});
