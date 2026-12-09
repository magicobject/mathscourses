// The matrix answer grid (Further Pure): a grid of small inputs laid out as the matrix, one box per entry, for a question that says
// data-mode="matrix" data-rows="2" data-cols="2". Hand-maintained (not generated). Design: docs/further-pure-engine-design.md ("Matrix grid").
//
// The grid writes the matrix as text ("3, -1 | 0, 2") into the question's own answer box on every keystroke, so the normal Check button,
// wrong-answer messages, hints and worked solution all work unchanged (book.mjs); the answer box itself is hidden while the grid is shown.
// After a check, each box can be marked right, nearly (right value, wrong form) or not right.
//
// Accessible by construction:
//   - a <fieldset> with a <legend>, so a screen reader says what the group is when focus enters it;
//   - every box has its own name, "Row 1, column 2";
//   - the Tab order is the reading order (across each row, then down); the Up and Down arrow keys move to the box above or below;
//   - a mark is a word as well as a colour and a symbol, and is read out with the box;
//   - no box is a fixed pixel size, so the grid works at 320px wide and at 200% zoom.
// A 4 by 4 grid is the largest. Nothing typed is stored or sent anywhere.
import { serializeMatrix, MAX_SIDE, MAX_ENTRY_LENGTH } from './book-answer-matrix.mjs';

/** What each mark says to a screen reader, and the symbol shown beside the box (colour is never the only cue). */
const MARKS = {
  right: { symbol: '✓', words: 'right' },
  nearly: { symbol: '≈', words: 'right value, but not in the form asked for' },
  wrong: { symbol: '✗', words: 'not right' },
  empty: { symbol: '✗', words: 'empty: write 0 if the entry is zero' },
};

const make = (tag, attributes = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name === 'text') node.textContent = value;
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
};

/**
 * Build the grid for one question.
 * @param {{ rows: number, cols: number, questionNumber: number, answerBox: HTMLInputElement, idPrefix: string }} options
 *   `answerBox` is the question's ordinary answer box: the grid keeps it up to date and hides it.
 * @returns {{ element: HTMLElement, activeCell: () => HTMLInputElement, isEmpty: () => boolean, mark: (result: { states: string[][] } | null) => void, lock: () => void, reset: () => void }}
 */
export function createMatrixGrid({ rows, cols, questionNumber, answerBox, idPrefix }) {
  if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 1 || cols < 1 || rows > MAX_SIDE || cols > MAX_SIDE) {
    throw new Error(`matrix grid: data-rows and data-cols must each be a whole number from 1 to ${MAX_SIDE}`);
  }
  const cells = [];
  const markWords = [];
  const body = make('tbody');
  for (let row = 0; row < rows; row += 1) {
    const tr = make('tr');
    cells.push([]);
    markWords.push([]);
    for (let col = 0; col < cols; col += 1) {
      const stateId = `${idPrefix}-state-${row + 1}-${col + 1}`;
      const input = make('input', {
        type: 'text', class: 'mx-cell', id: `${idPrefix}-cell-${row + 1}-${col + 1}`, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
        enterkeyhint: 'done', maxlength: String(MAX_ENTRY_LENGTH), 'aria-label': `Row ${row + 1}, column ${col + 1}`, 'aria-describedby': stateId,
      });
      const symbol = make('span', { class: 'mx-symbol', 'aria-hidden': 'true' });
      const words = make('span', { class: 'sr-only', id: stateId });
      cells[row].push(input);
      markWords[row].push({ symbol, words });
      tr.append(make('td', { class: 'mx-box' }, input, symbol, words));
    }
    body.append(tr);
  }
  // The table is layout only (each box names itself), so it is hidden from a screen reader's table navigation.
  const table = make('table', { class: 'mx-table', role: 'presentation' }, body);
  const legend = make('legend', { class: 'mx-legend', text: `Your answer to question ${questionNumber}: write the matrix in the boxes.` });
  const element = make('fieldset', { class: 'mx-grid', 'data-rows': String(rows), 'data-cols': String(cols) }, legend, make('div', { class: 'mx-bracket' }, table));

  let active = cells[0][0];
  const values = () => cells.map((row) => row.map((input) => input.value));
  const isEmpty = () => values().every((row) => row.every((entry) => entry.trim() === ''));
  const write = () => { answerBox.value = serializeMatrix(values()); };

  const clearMark = (row, col) => {
    const input = cells[row][col];
    input.classList.remove('mx-right', 'mx-nearly', 'mx-wrong');
    input.removeAttribute('aria-invalid');
    markWords[row][col].symbol.textContent = '';
    markWords[row][col].words.textContent = '';
  };

  const setMark = (row, col, state) => {
    clearMark(row, col);
    const input = cells[row][col];
    const { symbol, words } = MARKS[state];
    input.classList.add(state === 'empty' ? 'mx-wrong' : `mx-${state}`);
    if (state === 'wrong' || state === 'empty') input.setAttribute('aria-invalid', 'true');
    markWords[row][col].symbol.textContent = symbol;
    markWords[row][col].words.textContent = words;
  };

  cells.forEach((line, row) => line.forEach((input, col) => {
    input.addEventListener('input', () => {
      write();
      clearMark(row, col); // an edited box is no longer the one that was checked
    });
    input.addEventListener('focus', () => { active = input; });
    input.addEventListener('keydown', (event) => {
      const target = { ArrowUp: [row - 1, col], ArrowDown: [row + 1, col] }[event.key];
      if (!target || !cells[target[0]]) return;
      event.preventDefault();
      cells[target[0]][target[1]].focus();
    });
  }));

  write();
  answerBox.hidden = true;
  answerBox.setAttribute('aria-hidden', 'true');
  answerBox.tabIndex = -1;

  return {
    element,
    /** The box that last had focus (where a symbol key types). */
    activeCell: () => active,
    isEmpty,
    /**
     * Mark each box after a check. `result` is { states: [['right', 'wrong'], ...] } (see matrixCellStates), or null when the matrix could not be
     * read as a whole: then only the empty boxes are marked.
     */
    mark(result) {
      cells.forEach((line, row) => line.forEach((input, col) => {
        if (result) setMark(row, col, result.states[row][col]);
        else if (input.value.trim() === '') setMark(row, col, 'empty');
        else clearMark(row, col);
      }));
    },
    /** After a right answer: every box is read-only. */
    lock() {
      element.classList.add('mx-locked');
      for (const line of cells) for (const input of line) input.readOnly = true;
      answerBox.readOnly = true;
    },
    /** "Done: let me try again": every box empty, unmarked and editable again. */
    reset() {
      element.classList.remove('mx-locked');
      cells.forEach((line, row) => line.forEach((input, col) => {
        input.readOnly = false;
        input.value = '';
        clearMark(row, col);
      }));
      answerBox.readOnly = false;
      answerBox.value = '';
    },
  };
}
