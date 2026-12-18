// The code cracker page (games/code-cracker.html): draws the clues and the boxes for the code, checks it, hints and answers.
import { setUpPuzzlePage } from './puzzle-common.mjs';
import { makeCodeCracker, codeRight, clueText } from './code-cracker-logic.mjs';
import { makeDigitInput, markWrong, moveOnWhenTyped } from './puzzle-digit-input.mjs';

/** @param {HTMLElement} sheet @returns {HTMLInputElement[]} */
const boxes = (sheet) => [.../** @type {NodeListOf<HTMLInputElement>} */ (sheet.querySelectorAll('.pz-cc-answer input'))];

setUpPuzzlePage({
  build: makeCodeCracker,
  show(puzzle, ui) {
    const note = document.createElement('p');
    note.className = 'pz-note';
    note.textContent = `The secret code has ${puzzle.length} digits, and every digit in it is different. Each clue is a guess that has been marked.`;
    const clues = document.createElement('ol');
    clues.className = 'pz-cc-clues';
    for (const clue of puzzle.clues) {
      const item = document.createElement('li');
      const guess = document.createElement('span');
      guess.className = 'pz-cc-guess';
      guess.setAttribute('role', 'img');
      guess.setAttribute('aria-label', `Guess ${clue.guess.join(' ')}`);
      for (const digit of clue.guess) { const cell = document.createElement('span'); cell.setAttribute('aria-hidden', 'true'); cell.textContent = String(digit); guess.append(cell); }
      const words = document.createElement('span');
      words.textContent = clueText(clue);
      item.append(guess, words);
      clues.append(item);
    }
    const answer = document.createElement('div');
    answer.className = 'pz-cc-answer';
    answer.setAttribute('role', 'group');
    answer.setAttribute('aria-label', 'The secret code');
    const label = document.createElement('p');
    label.className = 'pz-note';
    label.textContent = 'The secret code is:';
    for (let place = 0; place < puzzle.length; place += 1) answer.append(makeDigitInput({ label: `Digit ${place + 1} of the code`, at: String(place), max: 9 }));
    moveOnWhenTyped(ui.sheet);
    ui.sheet.append(note, clues, label, answer);
  },
  check(puzzle, ui) {
    const inputs = boxes(ui.sheet);
    const right = codeRight(puzzle, inputs.map((input) => input.value));
    let wrong = 0;
    let blank = 0;
    inputs.forEach((input, place) => {
      const isBlank = input.value.trim() === '';
      const isWrong = !right[place] && !isBlank;
      markWrong(input, isWrong);
      if (isWrong) wrong += 1;
      if (isBlank) blank += 1;
    });
    if (wrong === 0 && blank === 0) { ui.celebrate('Code cracked! Well done.'); return 'You have cracked the code. Well done!'; }
    if (wrong === 0) return `Everything so far is right. ${blank} ${blank === 1 ? 'digit is' : 'digits are'} still empty.`;
    return `${wrong} ${wrong === 1 ? 'digit is' : 'digits are'} not right yet (marked with a dashed border).${blank ? ` ${blank} still empty.` : ''}`;
  },
  hint(puzzle, ui) {
    const inputs = boxes(ui.sheet);
    const right = codeRight(puzzle, inputs.map((input) => input.value));
    const place = right.indexOf(false);
    if (place === -1) return 'The code is finished.';
    inputs[place].value = String(puzzle.code[place]);
    markWrong(inputs[place], false);
    inputs[place].focus();
    return `Here is one for you: digit ${place + 1} of the code is ${puzzle.code[place]}.`;
  },
  reveal(puzzle, ui) {
    boxes(ui.sheet).forEach((input, place) => { input.value = String(puzzle.code[place]); markWrong(input, false); });
    return `Here is the answer. The code is ${puzzle.code.join('')}.`;
  },
});
