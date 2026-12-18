// The cross-number page (games/cross-number.html): draws the grid and the clues, moves between squares as digits are typed,
// checks the answers, gives hints and shows the answer.
import { setUpPuzzlePage } from './puzzle-common.mjs';
import { makeCrossNumber } from './cross-number-logic.mjs';

/** @param {HTMLElement} sheet @param {number} row @param {number} column @returns {HTMLInputElement | null} */
const inputAt = (sheet, row, column) => sheet.querySelector(`input[data-at="${row},${column}"]`);

/** @param {HTMLInputElement} input @param {boolean} wrong */
function mark(input, wrong) {
  input.classList.toggle('pz-wrong', wrong);
  input.setAttribute('aria-invalid', String(wrong));
}

/** Every white square as [row, column, input], in reading order. @param {import('./cross-number-logic.mjs').CrossNumber} puzzle @param {HTMLElement} sheet */
function whiteSquares(puzzle, sheet) {
  /** @type {[number, number, HTMLInputElement][]} */
  const squares = [];
  puzzle.digits.forEach((line, row) => line.forEach((digit, column) => {
    const input = inputAt(sheet, row, column);
    if (digit !== null && input) squares.push([row, column, input]);
  }));
  return squares;
}

setUpPuzzlePage({
  build: makeCrossNumber,
  show(puzzle, ui) {
    const table = document.createElement('table');
    table.className = 'pz-cross';
    table.setAttribute('aria-label', `Cross-number grid, ${puzzle.size} rows of ${puzzle.size} squares`);
    puzzle.digits.forEach((line, row) => {
      const tr = document.createElement('tr');
      line.forEach((digit, column) => {
        const td = document.createElement('td');
        if (digit === null) {
          td.className = 'pz-black';
        } else {
          const label = puzzle.labels[row][column];
          if (label > 0) {
            const number = document.createElement('span');
            number.className = 'pz-clue-number';
            number.setAttribute('aria-hidden', 'true');
            number.textContent = String(label);
            td.append(number);
          }
          const starts = puzzle.entries.filter((entry) => entry.row === row && entry.column === column).map((entry) => `${entry.label} ${entry.direction}`);
          const input = document.createElement('input');
          input.type = 'text';
          input.inputMode = 'numeric';
          input.autocomplete = 'off';
          input.maxLength = 1;
          input.setAttribute('data-at', `${row},${column}`);
          input.setAttribute('aria-label', `Row ${row + 1}, column ${column + 1}${starts.length ? `, starts ${starts.join(' and ')}` : ''}`);
          td.append(input);
        }
        tr.append(td);
      });
      table.append(tr);
    });

    const clueList = (/** @type {'across' | 'down'} */ direction) => {
      const heading = document.createElement('h3');
      heading.textContent = direction === 'across' ? 'Across' : 'Down';
      const list = document.createElement('ul');
      list.className = 'pz-clues';
      for (const entry of puzzle.entries.filter((candidate) => candidate.direction === direction)) {
        const item = document.createElement('li');
        const number = document.createElement('strong');
        number.textContent = `${entry.label}. `;
        item.append(number, `${entry.text} (${entry.length} digits)`);
        list.append(item);
      }
      const box = document.createElement('div');
      box.append(heading, list);
      return box;
    };
    const clues = document.createElement('div');
    clues.className = 'pz-clue-lists';
    clues.append(clueList('across'), clueList('down'));
    ui.sheet.append(table, clues);

    // Moving about: arrow keys, and a typed digit moves on to the next square along (or down if the row ends).
    table.addEventListener('keydown', (event) => {
      const input = /** @type {HTMLInputElement} */ (event.target);
      const [row, column] = (input.getAttribute('data-at') ?? '').split(',').map(Number);
      const moves = /** @type {Record<string, [number, number]>} */ ({ ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] });
      if (event.key in moves) {
        event.preventDefault();
        const [dr, dc] = moves[event.key];
        inputAt(ui.sheet, row + dr, column + dc)?.focus();
      } else if (event.key === 'Backspace' && input.value === '') {
        (inputAt(ui.sheet, row, column - 1) ?? inputAt(ui.sheet, row - 1, column))?.focus();
      }
    });
    table.addEventListener('input', (event) => {
      const input = /** @type {HTMLInputElement} */ (event.target);
      input.value = input.value.replace(/\D/g, '').slice(0, 1);
      mark(input, false);
      if (input.value === '') return;
      const [row, column] = (input.getAttribute('data-at') ?? '').split(',').map(Number);
      (inputAt(ui.sheet, row, column + 1) ?? inputAt(ui.sheet, row + 1, column))?.focus();
    });
  },
  check(puzzle, ui) {
    let wrong = 0;
    let blank = 0;
    for (const [row, column, input] of whiteSquares(puzzle, ui.sheet)) {
      const isBlank = input.value === '';
      const isWrong = !isBlank && input.value !== String(puzzle.digits[row][column]);
      mark(input, isWrong);
      if (isWrong) wrong += 1;
      if (isBlank) blank += 1;
    }
    if (wrong === 0 && blank === 0) { ui.celebrate('Well done! Every square is right.'); return 'Every square is right. Well done!'; }
    if (wrong === 0) return `Everything so far is right. ${blank} ${blank === 1 ? 'square is' : 'squares are'} still empty.`;
    return `${wrong} ${wrong === 1 ? 'square is' : 'squares are'} not right yet (marked with a dashed border).${blank ? ` ${blank} still empty.` : ''}`;
  },
  hint(puzzle, ui) {
    const next = whiteSquares(puzzle, ui.sheet).find(([row, column, input]) => input.value !== String(puzzle.digits[row][column]));
    if (!next) return 'The grid is finished.';
    const [row, column, input] = next;
    input.value = String(puzzle.digits[row][column]);
    mark(input, false);
    input.focus();
    return `Here is one for you: row ${row + 1}, column ${column + 1} is ${puzzle.digits[row][column]}.`;
  },
  reveal(puzzle, ui) {
    for (const [row, column, input] of whiteSquares(puzzle, ui.sheet)) { input.value = String(puzzle.digits[row][column]); mark(input, false); }
    return 'Here is the answer.';
  },
});
