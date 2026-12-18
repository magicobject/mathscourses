// The reading scales page (games/reading-scales.html): draws each number line, checks the answers, gives hints and shows them.
import { setUpPuzzlePage } from './puzzle-common.mjs';
import { makeReadingScales, answersRight, formatThousandths } from './reading-scales-logic.mjs';
import { markWrong } from './puzzle-digit-input.mjs';

const SVG = 'http://www.w3.org/2000/svg';
const LEFT = 36;
const RIGHT = 564;
const LINE_Y = 66;

/** @param {string} name @param {Record<string, string | number>} attributes @param {string} [text] */
function svgElement(name, attributes, text) {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  if (text !== undefined) element.textContent = text;
  return element;
}

/** @param {import('./reading-scales-logic.mjs').ScaleQuestion} question */
function drawScale(question) {
  const { low, step, divisions, mark } = question;
  const high = low + step * divisions;
  const svg = svgElement('svg', { viewBox: '0 0 600 112', class: 'pz-scale-svg', role: 'img', 'aria-label': `A number line from ${formatThousandths(low)} to ${formatThousandths(high)} with ${divisions} equal divisions, and an arrow pointing at one of the marks.` });
  svg.append(svgElement('line', { x1: LEFT, y1: LINE_Y, x2: RIGHT, y2: LINE_Y, stroke: 'currentColor', 'stroke-width': 3 }));
  const x = (/** @type {number} */ index) => LEFT + ((RIGHT - LEFT) * index) / divisions;
  for (let index = 0; index <= divisions; index += 1) {
    const tall = index === 0 || index === divisions;
    svg.append(svgElement('line', { x1: x(index), y1: LINE_Y - (tall ? 16 : 10), x2: x(index), y2: LINE_Y + (tall ? 16 : 10), stroke: 'currentColor', 'stroke-width': tall ? 3 : 2 }));
  }
  svg.append(svgElement('text', { x: x(0), y: 106, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: 'currentColor' }, formatThousandths(low)));
  svg.append(svgElement('text', { x: x(divisions), y: 106, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: 'currentColor' }, formatThousandths(high)));
  svg.append(svgElement('path', { d: `M${x(mark)} ${LINE_Y - 20} l-11 -26 h22 z`, fill: 'currentColor' }));
  return svg;
}

/** @param {HTMLElement} sheet @returns {HTMLInputElement[]} */
const boxes = (sheet) => [.../** @type {NodeListOf<HTMLInputElement>} */ (sheet.querySelectorAll('.pz-scales input'))];

setUpPuzzlePage({
  build: makeReadingScales,
  show(puzzle, ui) {
    const note = document.createElement('p');
    note.className = 'pz-note';
    note.textContent = 'Each number line has equal divisions and is labelled only at its two ends. Work out what number the arrow points to.';
    const list = document.createElement('ol');
    list.className = 'pz-scales';
    puzzle.questions.forEach((question, index) => {
      const item = document.createElement('li');
      const figure = document.createElement('figure');
      figure.className = 'pz-scale';
      figure.append(drawScale(question));
      const label = document.createElement('label');
      label.textContent = 'The arrow points to ';
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.maxLength = 8;
      input.setAttribute('aria-label', `Question ${index + 1}: the number the arrow points to`);
      label.append(input);
      item.append(figure, label);
      list.append(item);
    });
    ui.sheet.append(note, list);
  },
  check(puzzle, ui) {
    const inputs = boxes(ui.sheet);
    const right = answersRight(puzzle, inputs.map((input) => input.value));
    let wrong = 0;
    let blank = 0;
    inputs.forEach((input, index) => {
      const isBlank = input.value.trim() === '';
      const isWrong = !right[index] && !isBlank;
      markWrong(input, isWrong);
      if (isWrong) wrong += 1;
      if (isBlank) blank += 1;
    });
    if (wrong === 0 && blank === 0) { ui.celebrate('Well done! Every scale is read correctly.'); return 'Every answer is right. Well done!'; }
    if (wrong === 0) return `Everything so far is right. ${blank} ${blank === 1 ? 'answer is' : 'answers are'} still empty.`;
    return `${wrong} ${wrong === 1 ? 'answer is' : 'answers are'} not right yet (marked with a dashed border).${blank ? ` ${blank} still empty.` : ''}`;
  },
  hint(puzzle, ui) {
    const inputs = boxes(ui.sheet);
    const index = answersRight(puzzle, inputs.map((input) => input.value)).indexOf(false);
    if (index === -1) return 'Every answer is in.';
    const question = puzzle.questions[index];
    inputs[index].value = formatThousandths(question.answer);
    markWrong(inputs[index], false);
    inputs[index].focus();
    return `Here is one for you: in question ${index + 1} each division is ${formatThousandths(question.step)}, so the arrow points to ${formatThousandths(question.answer)}.`;
  },
  reveal(puzzle, ui) {
    boxes(ui.sheet).forEach((input, index) => { input.value = formatThousandths(puzzle.questions[index].answer); markWrong(input, false); });
    return 'Here is the answer. Every scale is filled in.';
  },
});
