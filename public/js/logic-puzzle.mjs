// The logic puzzle page (games/logic-puzzle.html): draws the clues and a choice box for each person, checks, hints and answers.
import { setUpPuzzlePage } from './puzzle-common.mjs';
import { makeLogicPuzzle, itemsRight, clueText, CATEGORIES, NAMES } from './logic-puzzle-logic.mjs';
import { markWrong } from './puzzle-digit-input.mjs';

/** @param {HTMLElement} sheet @param {number} person @param {number} category @returns {HTMLSelectElement | null} */
const selectAt = (sheet, person, category) => sheet.querySelector(`select[data-at="${person},${category}"]`);

/** @param {import('./logic-puzzle-logic.mjs').LogicPuzzle} puzzle @param {HTMLElement} sheet */
const typedItems = (puzzle, sheet) => Array.from({ length: puzzle.people }, (_, person) => Array.from({ length: puzzle.categories }, (_, category) => selectAt(sheet, person, category)?.value ?? ''));

setUpPuzzlePage({
  build: makeLogicPuzzle,
  show(puzzle, ui) {
    const note = document.createElement('p');
    note.className = 'pz-note';
    note.textContent = `${puzzle.people} friends each have one of each thing. Nobody shares: no two friends have the same pet, drink or snack. Use the clues to work out who has what, then choose from the lists.`;
    const clues = document.createElement('ol');
    clues.className = 'pz-clues pz-logic-clues';
    for (const clue of puzzle.clues) { const item = document.createElement('li'); item.textContent = clueText(clue); clues.append(item); }
    const grid = document.createElement('div');
    grid.className = 'pz-logic';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Your answers');
    for (let person = 0; person < puzzle.people; person += 1) {
      const row = document.createElement('div');
      row.className = 'pz-logic-row';
      const name = document.createElement('strong');
      name.textContent = NAMES[person];
      row.append(name);
      for (let category = 0; category < puzzle.categories; category += 1) {
        const { label, items } = CATEGORIES[category];
        const select = document.createElement('select');
        select.setAttribute('data-at', `${person},${category}`);
        select.setAttribute('aria-label', `${NAMES[person]}: ${label.toLowerCase()}`);
        select.append(new Option(`${label}…`, ''));
        items.slice(0, puzzle.people).forEach((item, index) => select.append(new Option(item, String(index))));
        row.append(select);
      }
      grid.append(row);
    }
    ui.sheet.append(note, clues, grid);
  },
  check(puzzle, ui) {
    const right = itemsRight(puzzle, typedItems(puzzle, ui.sheet));
    let wrong = 0;
    let blank = 0;
    for (let person = 0; person < puzzle.people; person += 1) {
      for (let category = 0; category < puzzle.categories; category += 1) {
        const select = selectAt(ui.sheet, person, category);
        if (!select) continue;
        const isBlank = select.value === '';
        const isWrong = !right[person][category] && !isBlank;
        markWrong(/** @type {HTMLInputElement} */ (/** @type {unknown} */ (select)), isWrong);
        if (isWrong) wrong += 1;
        if (isBlank) blank += 1;
      }
    }
    if (wrong === 0 && blank === 0) { ui.celebrate('Well done! Everyone has the right things.'); return 'Everything is right. Well done!'; }
    if (wrong === 0) return `Everything so far is right. ${blank} ${blank === 1 ? 'choice is' : 'choices are'} still empty.`;
    return `${wrong} ${wrong === 1 ? 'choice is' : 'choices are'} not right yet (marked with a dashed border).${blank ? ` ${blank} still empty.` : ''}`;
  },
  hint(puzzle, ui) {
    const right = itemsRight(puzzle, typedItems(puzzle, ui.sheet));
    for (let person = 0; person < puzzle.people; person += 1) {
      for (let category = 0; category < puzzle.categories; category += 1) {
        const select = selectAt(ui.sheet, person, category);
        if (right[person][category] || !select) continue;
        select.value = String(puzzle.answer[category][person]);
        markWrong(/** @type {HTMLInputElement} */ (/** @type {unknown} */ (select)), false);
        select.focus();
        return `Here is one for you: ${NAMES[person]}'s ${CATEGORIES[category].label.toLowerCase()} is ${CATEGORIES[category].items[puzzle.answer[category][person]]}.`;
      }
    }
    return 'Every choice is in.';
  },
  reveal(puzzle, ui) {
    for (let person = 0; person < puzzle.people; person += 1) {
      for (let category = 0; category < puzzle.categories; category += 1) {
        const select = selectAt(ui.sheet, person, category);
        if (select) { select.value = String(puzzle.answer[category][person]); markWrong(/** @type {HTMLInputElement} */ (/** @type {unknown} */ (select)), false); }
      }
    }
    return 'Here is the answer. Everyone has their things.';
  },
});
