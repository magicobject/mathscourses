// The word-search page (games/word-search.html): make a random puzzle, play it on screen by dragging across
// letters (or with the keyboard), see what each word means, show the answers and print it. The words and their meanings
// are in the page (built from the site's glossary). A puzzle's code goes in the address after the # so it can be made again;
// nothing is stored or sent anywhere.
import { celebrate, clearCelebration } from './celebrate.mjs';
import { makePuzzle, answerCells, puzzleCode, parsePuzzleCode, lineBetween, wordSelected, MIXED, GRID_SIZE } from './word-search-logic.mjs';

const SEED_LIMIT = 1_000_000;

/** @template {Element} T @param {ParentNode} root @param {string} selector @returns {T} */
function need(root, selector) {
  const found = /** @type {T | null} */ (root.querySelector(selector));
  if (!found) throw new Error(`word-search: missing ${selector}`);
  return found;
}

function setUp() {
  const game = document.querySelector('[data-word-search]');
  if (!game) return;
  const topicSelect = /** @type {HTMLSelectElement} */ (need(game, 'select[name="topic"]'));
  const levelSelect = /** @type {HTMLSelectElement} */ (need(game, 'select[name="level"]'));
  const answersBox = /** @type {HTMLInputElement} */ (need(game, 'input[name="answers"]'));
  const gridBox = need(game, '.ws-grid');
  const list = need(game, '.ws-words');
  const codeBox = need(game, '.ws-code');
  const heading = need(game, '.ws-puzzle-title');
  const status = need(game, '.ws-status');
  const meaning = need(game, '.ws-meaning');
  const sheetBox = /** @type {HTMLElement} */ (need(game, '.ws-sheet'));
  let soundOn = true;
  const soundButton = need(game, '.ws-sound');
  soundButton.addEventListener('click', () => {
    soundOn = !soundOn;
    soundButton.setAttribute('aria-pressed', String(!soundOn));
    soundButton.textContent = soundOn ? 'Sound on' : 'Sound off';
  });
  // Escape puts a shown meaning away (WCAG 1.4.13) until the pointer or focus moves to another word.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') for (const item of list.querySelectorAll('li')) item.classList.add('ws-tip-off');
  });
  list.addEventListener('pointerover', (event) => { for (const item of list.querySelectorAll('.ws-tip-off')) if (!item.contains(/** @type {Node} */ (event.target))) item.classList.remove('ws-tip-off'); });
  list.addEventListener('focusin', () => { for (const item of list.querySelectorAll('.ws-tip-off')) item.classList.remove('ws-tip-off'); });
  const topicLabels = new Map([...topicSelect.options].map((option) => [option.value, option.textContent ?? '']));

  /** Every word the page knows, with its meaning, read from the page. */
  const bank = [...game.querySelectorAll('.ws-bank li')].map((item) => ({
    word: item.getAttribute('data-word') ?? '',
    term: item.getAttribute('data-term') ?? '',
    topic: item.getAttribute('data-topic') ?? '',
    href: item.getAttribute('data-href') ?? '',
    meaningHtml: item.querySelector('span')?.innerHTML ?? '',
  }));
  const byWord = new Map(bank.map((entry) => [entry.word, entry]));
  const topicIds = [...topicLabels.keys()].filter((id) => id !== MIXED);
  game.removeAttribute('hidden');

  /** @type {import('./word-search-logic.mjs').Puzzle | null} */ let puzzle = null;
  /** @type {Set<string>} */ let found = new Set();
  /** @type {{ row: number, column: number } | null} */ let anchor = null;
  let dragging = false;
  let focusRow = 0;
  let focusColumn = 0;

  const cellAt = (/** @type {number} */ row, /** @type {number} */ column) => /** @type {HTMLElement | null} */ (gridBox.querySelector(`td[data-at="${row},${column}"]`));
  const positionOf = (/** @type {Element | null | undefined} */ element) => {
    const cell = element?.closest('td');
    if (!cell) return null;
    const [row, column] = (cell.getAttribute('data-at') ?? '').split(',').map(Number);
    return { row, column };
  };

  const clearPreview = () => { for (const cell of gridBox.querySelectorAll('.ws-preview,.ws-anchor')) cell.classList.remove('ws-preview', 'ws-anchor'); };
  const say = (/** @type {string} */ text) => { status.textContent = text; };
  const tellProgress = () => {
    if (!puzzle) return;
    const finished = found.size === puzzle.words.length;
    say(finished ? `You found all ${puzzle.words.length} words. Well done!` : `Found ${found.size} of ${puzzle.words.length} words.`);
    if (finished && !answersBox.checked) celebrate({ host: sheetBox, message: `Well done! You found all ${puzzle.words.length} words.`, soundOn });
    else if (!finished) clearCelebration(sheetBox);
  };

  const showMeaning = (/** @type {string} */ word) => {
    const entry = byWord.get(word);
    if (!entry) return;
    const title = document.createElement('strong');
    title.textContent = entry.term;
    const text = document.createElement('span');
    text.innerHTML = entry.meaningHtml; // the page's own glossary text, written by the build
    const link = document.createElement('a');
    link.href = entry.href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = `See ${entry.term} in the glossary (opens in a new window)`;
    const lead = document.createElement('p');
    lead.append(title, ': ', text);
    const more = document.createElement('p');
    more.append(link);
    meaning.replaceChildren(lead, more);
    meaning.hidden = false;
  };

  const showAnswers = () => {
    if (!puzzle) return;
    const keys = answerCells(puzzle.placements);
    for (const cell of gridBox.querySelectorAll('td')) cell.classList.toggle('ws-answer', answersBox.checked && keys.has(cell.getAttribute('data-at') ?? ''));
  };

  const markFound = (/** @type {string} */ word, /** @type {{ row: number, column: number }[]} */ line) => {
    found.add(word);
    for (const { row, column } of line) cellAt(row, column)?.classList.add('ws-found-cell');
    const item = list.querySelector(`li[data-word="${word}"]`);
    item?.classList.add('ws-found');
    const note = item?.querySelector('.ws-found-note');
    if (note) note.textContent = ' (found)';
    showMeaning(word);
    tellProgress();
  };

  /** A player has chosen a first and a last letter: does the line between them spell a word on the list? */
  const choose = (/** @type {{ row: number, column: number }} */ from, /** @type {{ row: number, column: number }} */ to) => {
    clearPreview();
    anchor = null;
    if (!puzzle) return;
    const line = lineBetween(from, to);
    const word = line ? wordSelected(puzzle.grid, line, puzzle.words) : null;
    if (!line || !word) { say('That is not one of the words. Try again.'); return; }
    if (found.has(word)) { say(`You have already found ${word}.`); return; }
    markFound(word, line);
  };

  const preview = (/** @type {{ row: number, column: number }} */ from, /** @type {{ row: number, column: number }} */ to) => {
    clearPreview();
    const line = lineBetween(from, to) ?? [from];
    for (const { row, column } of line) cellAt(row, column)?.classList.add('ws-preview');
  };

  const moveFocus = (/** @type {number} */ row, /** @type {number} */ column) => {
    cellAt(focusRow, focusColumn)?.setAttribute('tabindex', '-1');
    focusRow = Math.min(GRID_SIZE - 1, Math.max(0, row));
    focusColumn = Math.min(GRID_SIZE - 1, Math.max(0, column));
    const cell = cellAt(focusRow, focusColumn);
    cell?.setAttribute('tabindex', '0');
    cell?.focus();
    if (anchor) preview(anchor, { row: focusRow, column: focusColumn });
  };

  /** @param {import('./word-search-logic.mjs').Puzzle} next */
  const show = (next) => {
    puzzle = next;
    found = new Set();
    anchor = null;
    focusRow = 0;
    focusColumn = 0;
    const topicLabel = topicLabels.get(next.topic) ?? 'Mixed';
    heading.textContent = `Maths word search: ${topicLabel}`;
    gridBox.replaceChildren(...next.grid.map((line, row) => {
      const tr = document.createElement('tr');
      line.forEach((letter, column) => {
        const td = document.createElement('td');
        td.textContent = letter;
        td.setAttribute('role', 'gridcell');
        td.setAttribute('data-at', `${row},${column}`);
        td.setAttribute('tabindex', row === 0 && column === 0 ? '0' : '-1');
        tr.append(td);
      });
      return tr;
    }));
    list.replaceChildren(...next.words.map((word) => {
      const item = document.createElement('li');
      item.setAttribute('data-word', word);
      const box = document.createElement('span');
      box.className = 'ws-box';
      box.setAttribute('aria-hidden', 'true');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ws-word';
      button.textContent = word;
      button.setAttribute('aria-label', `${word}: what does it mean?`);
      button.addEventListener('click', () => showMeaning(word));
      const entry = byWord.get(word);
      const note = document.createElement('span');
      note.className = 'ws-found-note';
      // The meaning, in the glossary's own words: shown beside the word on hover or focus, and always on the printed sheet.
      const tip = document.createElement('span');
      tip.className = 'ws-tip';
      tip.id = `ws-tip-${word}`;
      tip.setAttribute('role', 'tooltip');
      if (entry) {
        tip.innerHTML = entry.meaningHtml;
        button.setAttribute('aria-describedby', tip.id);
        const glossary = document.createElement('a');
        glossary.className = 'ws-glossary-link';
        glossary.href = entry.href;
        glossary.target = '_blank';
        glossary.rel = 'noopener';
        glossary.textContent = 'Glossary';
        glossary.setAttribute('aria-label', `${entry.term} in the glossary (opens in a new window)`);
        tip.append(' ', glossary);
      }
      item.append(box, button, note, tip);
      return item;
    }));
    clearCelebration(sheetBox);
    meaning.replaceChildren();
    meaning.hidden = true;
    codeBox.textContent = `Puzzle code: ${puzzleCode(next)}. Put this after the # in the page address to make the same puzzle again.`;
    topicSelect.value = next.topic;
    levelSelect.value = next.level;
    tellProgress();
    showAnswers();
  };

  const wordsFor = (/** @type {string} */ topic) => bank.filter((entry) => topic === MIXED || entry.topic === topic).map((entry) => entry.word);
  const build = (/** @type {string} */ topic, /** @type {'easier' | 'harder'} */ level, /** @type {number} */ seed) => makePuzzle(wordsFor(topic), topic, level, seed);

  const make = () => {
    const next = build(topicSelect.value, /** @type {'easier' | 'harder'} */ (levelSelect.value), Math.floor(Math.random() * SEED_LIMIT));
    history.replaceState(null, '', `#${puzzleCode(next)}`);
    answersBox.checked = false;
    show(next);
  };

  // Dragging with a mouse, pen or finger.
  gridBox.addEventListener('pointerdown', (event) => {
    const start = positionOf(/** @type {Element} */ (event.target));
    if (!start) return;
    event.preventDefault();
    dragging = true;
    anchor = start;
    gridBox.setPointerCapture(event.pointerId);
    preview(start, start);
  });
  gridBox.addEventListener('pointermove', (event) => {
    if (!dragging || !anchor) return;
    const here = positionOf(document.elementFromPoint(event.clientX, event.clientY));
    if (here) preview(anchor, here);
  });
  gridBox.addEventListener('pointerup', (event) => {
    if (!dragging || !anchor) return;
    dragging = false;
    const end = positionOf(document.elementFromPoint(event.clientX, event.clientY));
    if (end) choose(anchor, end);
    else { clearPreview(); anchor = null; }
  });
  gridBox.addEventListener('pointercancel', () => { dragging = false; anchor = null; clearPreview(); });

  // The keyboard: arrows to move, Enter or Space on the first and then the last letter, Escape to start again.
  gridBox.addEventListener('keydown', (event) => {
    const cell = positionOf(/** @type {Element} */ (event.target));
    if (!cell) return;
    const moves = /** @type {Record<string, [number, number]>} */ ({ ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] });
    if (event.key in moves) {
      event.preventDefault();
      moveFocus(cell.row + moves[event.key][0], cell.column + moves[event.key][1]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!anchor) {
        anchor = cell;
        preview(cell, cell);
        cellAt(cell.row, cell.column)?.classList.add('ws-anchor');
        say('First letter chosen. Move to the last letter and press Enter.');
      } else choose(anchor, cell);
    } else if (event.key === 'Escape') {
      anchor = null;
      clearPreview();
      say('Selection cleared.');
    }
  });

  const fromAddress = parsePuzzleCode(location.hash.slice(1), topicIds);
  if (fromAddress) show(build(fromAddress.topic, fromAddress.level, fromAddress.seed));
  else make();

  need(game, '.ws-new').addEventListener('click', make);
  need(game, '.ws-print').addEventListener('click', () => window.print());
  topicSelect.addEventListener('change', make);
  levelSelect.addEventListener('change', make);
  answersBox.addEventListener('change', showAnswers);
}

if (typeof document !== 'undefined') setUp();
