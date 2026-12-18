// The number pyramid page (games/number-pyramid.html): draws the pyramid, checks it, gives hints and shows the answer.
import { setUpPuzzlePage } from './puzzle-common.mjs';
import { makeNumberPyramid, bricksRight, nextHint } from './number-pyramid-logic.mjs';

/** @param {HTMLElement} sheet @param {number} row @param {number} column @returns {HTMLInputElement | null} */
const inputAt = (sheet, row, column) => sheet.querySelector(`input[data-at="${row},${column}"]`);

/** What is typed, row by row from the bottom: the number or null (a given brick or a blank). @param {import('./number-pyramid-logic.mjs').NumberPyramid} puzzle @param {HTMLElement} sheet */
function typedBricks(puzzle, sheet) {
  return puzzle.values.map((line, row) => line.map((_, column) => {
    const text = inputAt(sheet, row, column)?.value.trim() ?? '';
    return /^\d+$/.test(text) ? Number(text) : null;
  }));
}

/** @param {HTMLInputElement} input @param {boolean} wrong */
function mark(input, wrong) {
  input.classList.toggle('pz-wrong', wrong);
  input.setAttribute('aria-invalid', String(wrong));
}

setUpPuzzlePage({
  build: makeNumberPyramid,
  show(puzzle, ui) {
    const note = document.createElement('p');
    note.className = 'pz-note';
    note.textContent = 'Each brick is the sum of the two bricks directly under it.';
    const pyramid = document.createElement('div');
    pyramid.className = 'pz-pyramid';
    pyramid.setAttribute('role', 'group');
    pyramid.setAttribute('aria-label', `Number pyramid with ${puzzle.rows} rows`);
    for (let row = puzzle.rows - 1; row >= 0; row -= 1) {
      const line = document.createElement('div');
      line.className = 'pz-pyramid-row';
      const fromTop = puzzle.rows - row;
      for (let column = 0; column < puzzle.rows - row; column += 1) {
        const brick = document.createElement('div');
        brick.className = 'pz-brick';
        if (puzzle.given[row][column]) {
          brick.classList.add('pz-given');
          brick.textContent = String(puzzle.values[row][column]);
        } else {
          const input = document.createElement('input');
          input.type = 'text';
          input.inputMode = 'numeric';
          input.autocomplete = 'off';
          input.maxLength = 4;
          input.setAttribute('data-at', `${row},${column}`);
          input.setAttribute('aria-label', `Row ${fromTop} from the top, brick ${column + 1}`);
          brick.append(input);
        }
        line.append(brick);
      }
      pyramid.append(line);
    }
    ui.sheet.append(note, pyramid);
  },
  check(puzzle, ui) {
    const right = bricksRight(puzzle, typedBricks(puzzle, ui.sheet));
    let wrong = 0;
    let blank = 0;
    puzzle.values.forEach((line, row) => line.forEach((_, column) => {
      const input = inputAt(ui.sheet, row, column);
      if (!input) return;
      const isBlank = input.value.trim() === '';
      const isWrong = !right[row][column] && !isBlank;
      mark(input, isWrong);
      if (isWrong) wrong += 1;
      if (isBlank) blank += 1;
    }));
    if (wrong === 0 && blank === 0) { ui.celebrate('Well done! Every brick is right.'); return 'Every brick is right. Well done!'; }
    if (wrong === 0) return `Everything so far is right. ${blank} ${blank === 1 ? 'brick is' : 'bricks are'} still empty.`;
    return `${wrong} ${wrong === 1 ? 'brick is' : 'bricks are'} not right yet (marked with a dashed border).${blank ? ` ${blank} still empty.` : ''}`;
  },
  hint(puzzle, ui) {
    const next = nextHint(puzzle, typedBricks(puzzle, ui.sheet));
    if (!next) return 'The pyramid is finished.';
    const input = inputAt(ui.sheet, next.row, next.column);
    if (!input) return 'The pyramid is finished.';
    input.value = String(puzzle.values[next.row][next.column]);
    mark(input, false);
    input.focus();
    return `Here is one for you: row ${puzzle.rows - next.row} from the top, brick ${next.column + 1} is ${puzzle.values[next.row][next.column]}.`;
  },
  reveal(puzzle, ui) {
    puzzle.values.forEach((line, row) => line.forEach((value, column) => {
      const input = inputAt(ui.sheet, row, column);
      if (input) { input.value = String(value); mark(input, false); }
    }));
    return `Here is the answer. The top brick is ${puzzle.values[puzzle.rows - 1][0]}.`;
  },
});
