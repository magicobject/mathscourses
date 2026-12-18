// The missing digits page (games/missing-digits.html): draws the additions, checks them, gives hints and shows the answer.
import { setUpPuzzlePage } from './puzzle-common.mjs';
import { makeMissingDigits, digitsRight, nextHint } from './missing-digits-logic.mjs';
import { makeDigitInput, markWrong, moveOnWhenTyped } from './puzzle-digit-input.mjs';

const ROW_NAMES = ['first number', 'second number', 'answer'];

/** @param {HTMLElement} sheet @param {number} sum @param {number} row @param {number} place @returns {HTMLInputElement | null} */
const inputAt = (sheet, sum, row, place) => sheet.querySelector(`input[data-at="${sum},${row},${place}"]`);

/** The text in every box, by sum, row and place ('' for a shown digit). @param {import('./missing-digits-logic.mjs').MissingDigits} puzzle @param {HTMLElement} sheet */
const typedDigits = (puzzle, sheet) => puzzle.sums.map((sum, s) => sum.rows.map((text, row) => [...text].map((_, place) => inputAt(sheet, s, row, place)?.value ?? '')));

setUpPuzzlePage({
  build: makeMissingDigits,
  show(puzzle, ui) {
    const note = document.createElement('p');
    note.className = 'pz-note';
    note.textContent = 'Some digits have been rubbed out of each addition. Work out what they were.';
    const list = document.createElement('div');
    list.className = 'pz-sums';
    puzzle.sums.forEach((sum, s) => {
      const width = sum.rows[2].length;
      const block = document.createElement('div');
      block.className = 'pz-sum';
      block.setAttribute('role', 'group');
      block.setAttribute('aria-label', `Addition ${s + 1}`);
      block.style.setProperty('--pz-width', String(width));
      sum.rows.forEach((text, row) => {
        const line = document.createElement('div');
        line.className = 'pz-sum-row';
        const operator = document.createElement('span');
        operator.className = 'pz-op';
        operator.textContent = row === 1 ? '+' : '';
        if (row === 1) operator.setAttribute('aria-label', 'plus');
        line.append(operator);
        for (let pad = text.length; pad < width; pad += 1) line.append(document.createElement('span'));
        [...text].forEach((digit, place) => {
          const cell = document.createElement('span');
          cell.className = 'pz-digit';
          if (sum.hidden[row][place]) cell.append(makeDigitInput({ label: `Addition ${s + 1}, ${ROW_NAMES[row]}, digit ${place + 1} from the left`, at: `${s},${row},${place}`, max: 9 }));
          else { cell.classList.add('pz-given'); cell.textContent = digit; }
          line.append(cell);
        });
        block.append(line);
        if (row === 1) { const rule = document.createElement('div'); rule.className = 'pz-rule'; rule.setAttribute('aria-hidden', 'true'); block.append(rule); }
      });
      list.append(block);
    });
    moveOnWhenTyped(ui.sheet);
    ui.sheet.append(note, list);
  },
  check(puzzle, ui) {
    const right = digitsRight(puzzle, typedDigits(puzzle, ui.sheet));
    let wrong = 0;
    let blank = 0;
    puzzle.sums.forEach((sum, s) => sum.rows.forEach((text, row) => [...text].forEach((_, place) => {
      const input = inputAt(ui.sheet, s, row, place);
      if (!input) return;
      const isBlank = input.value.trim() === '';
      const isWrong = !right[s][row][place] && !isBlank;
      markWrong(input, isWrong);
      if (isWrong) wrong += 1;
      if (isBlank) blank += 1;
    })));
    if (wrong === 0 && blank === 0) { ui.celebrate('Well done! Every digit is right.'); return 'Every digit is right. Well done!'; }
    if (wrong === 0) return `Everything so far is right. ${blank} ${blank === 1 ? 'digit is' : 'digits are'} still empty.`;
    return `${wrong} ${wrong === 1 ? 'digit is' : 'digits are'} not right yet (marked with a dashed border).${blank ? ` ${blank} still empty.` : ''}`;
  },
  hint(puzzle, ui) {
    const next = nextHint(puzzle, typedDigits(puzzle, ui.sheet));
    const input = next && inputAt(ui.sheet, next.sum, next.row, next.place);
    if (!next || !input) return 'Every digit is in.';
    input.value = puzzle.sums[next.sum].rows[next.row][next.place];
    markWrong(input, false);
    input.focus();
    return `Here is one for you: in addition ${next.sum + 1}, the ${ROW_NAMES[next.row]}, digit ${next.place + 1} from the left is ${input.value}.`;
  },
  reveal(puzzle, ui) {
    puzzle.sums.forEach((sum, s) => sum.rows.forEach((text, row) => [...text].forEach((digit, place) => {
      const input = inputAt(ui.sheet, s, row, place);
      if (input) { input.value = digit; markWrong(input, false); }
    })));
    return 'Here is the answer. Every digit is filled in.';
  },
});
