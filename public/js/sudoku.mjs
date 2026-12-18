// The sudoku page (games/sudoku.html): draws the grid, checks it, gives hints and shows the answer.
import { setUpPuzzlePage } from './puzzle-common.mjs';
import { makeSudoku, squaresRight } from './sudoku-logic.mjs';
import { makeDigitInput, markWrong, moveOnWhenTyped } from './puzzle-digit-input.mjs';

/** @param {HTMLElement} sheet @param {number} index @returns {HTMLInputElement | null} */
const inputAt = (sheet, index) => sheet.querySelector(`input[data-at="${index}"]`);

/** What is typed in every square ('' for a given square, which is checked as right anyway). @param {import('./sudoku-logic.mjs').Sudoku} puzzle @param {HTMLElement} sheet */
const typedSquares = (puzzle, sheet) => puzzle.solution.map((_, index) => inputAt(sheet, index)?.value ?? '');

setUpPuzzlePage({
  build: makeSudoku,
  show(puzzle, ui) {
    const note = document.createElement('p');
    note.className = 'pz-note';
    note.textContent = `Put the digits 1 to ${puzzle.size} in every row, every column and every ${puzzle.boxCols} by ${puzzle.boxRows} box (the boxes have thicker lines), so that none is repeated.`;
    const table = document.createElement('table');
    table.className = 'pz-sudoku';
    table.setAttribute('aria-label', `Sudoku, ${puzzle.size} by ${puzzle.size}`);
    for (let row = 0; row < puzzle.size; row += 1) {
      const line = document.createElement('tr');
      for (let column = 0; column < puzzle.size; column += 1) {
        const index = row * puzzle.size + column;
        const cell = document.createElement('td');
        if ((column + 1) % puzzle.boxCols === 0 && column < puzzle.size - 1) cell.classList.add('pz-box-right');
        if ((row + 1) % puzzle.boxRows === 0 && row < puzzle.size - 1) cell.classList.add('pz-box-bottom');
        if (puzzle.given[index]) { cell.classList.add('pz-given'); cell.textContent = String(puzzle.solution[index]); }
        else cell.append(makeDigitInput({ label: `Row ${row + 1}, column ${column + 1}`, at: String(index), max: puzzle.size }));
        line.append(cell);
      }
      table.append(line);
    }
    moveOnWhenTyped(ui.sheet);
    ui.sheet.append(note, table);
  },
  check(puzzle, ui) {
    const right = squaresRight(puzzle, typedSquares(puzzle, ui.sheet));
    let wrong = 0;
    let blank = 0;
    puzzle.solution.forEach((_, index) => {
      const input = inputAt(ui.sheet, index);
      if (!input) return;
      const isBlank = input.value.trim() === '';
      const isWrong = !right[index] && !isBlank;
      markWrong(input, isWrong);
      if (isWrong) wrong += 1;
      if (isBlank) blank += 1;
    });
    if (wrong === 0 && blank === 0) { ui.celebrate('Well done! The sudoku is complete.'); return 'The sudoku is complete. Well done!'; }
    if (wrong === 0) return `Everything so far is right. ${blank} ${blank === 1 ? 'square is' : 'squares are'} still empty.`;
    return `${wrong} ${wrong === 1 ? 'square is' : 'squares are'} not right yet (marked with a dashed border).${blank ? ` ${blank} still empty.` : ''}`;
  },
  hint(puzzle, ui) {
    const right = squaresRight(puzzle, typedSquares(puzzle, ui.sheet));
    const index = right.indexOf(false);
    const input = index === -1 ? null : inputAt(ui.sheet, index);
    if (index === -1 || !input) return 'The sudoku is finished.';
    input.value = String(puzzle.solution[index]);
    markWrong(input, false);
    input.focus();
    return `Here is one for you: row ${Math.floor(index / puzzle.size) + 1}, column ${(index % puzzle.size) + 1} is ${puzzle.solution[index]}.`;
  },
  reveal(puzzle, ui) {
    puzzle.solution.forEach((digit, index) => {
      const input = inputAt(ui.sheet, index);
      if (input) { input.value = String(digit); markWrong(input, false); }
    });
    return 'Here is the answer. Every square is filled in.';
  },
});
