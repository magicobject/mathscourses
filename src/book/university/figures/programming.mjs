// Pictures for Programming and computation (src/pages/university/programming.html), used on the page as {fig:programming-...}.
import { TINT, arrow, frame, rect, seg, text } from '../../alevel/term-figures/draw.mjs';

/** The squares that Euclid's algorithm cuts from a rectangle: as many of the largest as fit, then the same with the strip that is left. */
export function euclidSquares(width, height) {
  const squares = [];
  let [left, top, remainingWidth, remainingHeight] = [0, 0, width, height];
  while (remainingWidth > 0 && remainingHeight > 0) {
    const side = Math.min(remainingWidth, remainingHeight);
    squares.push({ left, top, side });
    if (remainingWidth >= remainingHeight) { left += side; remainingWidth -= side; } else { top += side; remainingHeight -= side; }
  }
  return squares;
}

function euclid() {
  const [width, height] = [84, 30];
  const scale = 5.6;
  const margin = { left: 40, top: 50 };
  const body = euclidSquares(width, height).map(({ left, top, side }, index) => {
    const size = side * scale;
    const [x, y] = [margin.left + left * scale, margin.top + top * scale];
    return rect(x, y, size, size, { fill: index % 2 ? 'var(--white)' : TINT, rx: 0 }) + text(x + size / 2, y + size / 2 + (side < 10 ? 6 : 10), String(side), { cls: side < 10 ? 'small' : 'big' });
  }).join('') + text(margin.left + (width * scale) / 2, 34, '84') + text(20, margin.top + (height * scale) / 2 + 8, '30');
  const picture = frame('programming-euclid', 'A rectangle 84 by 30 cut into squares', 'A rectangle 84 wide and 30 high. Two squares of side 30 are cut from it, then one square of side 24, and four squares of side 6 fill what is left exactly.', body, { height: 240 });
  return `<figure class="figure-lg">${picture}<figcaption>Two squares of side 30, one of side 24, four of side 6: the same 2, 1 and 4 as in the lines above.</figcaption></figure>`;
}

/** A circular arrow that leaves a point and comes round to it again. */
function loopArrow(centreX, centreY, radius) {
  const pointAt = (degrees) => [centreX + radius * Math.cos((degrees * Math.PI) / 180), centreY + radius * Math.sin((degrees * Math.PI) / 180)];
  const [startX, startY] = pointAt(-60);
  const [endX, endY] = pointAt(240);
  // The head points along the circle, clockwise on the screen.
  const [alongX, alongY] = [-Math.sin((240 * Math.PI) / 180), Math.cos((240 * Math.PI) / 180)];
  const head = [[endX + alongX * 14, endY + alongY * 14], [endX - alongY * 9, endY + alongX * 9], [endX + alongY * 9, endY - alongX * 9]];
  return `<path class="line" d="M ${startX.toFixed(2)} ${startY.toFixed(2)} A ${radius} ${radius} 0 1 1 ${endX.toFixed(2)} ${endY.toFixed(2)}"/>`
    + `<polygon class="arrowhead" points="${head.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')}"/>`;
}

/** Lines of text centred at x, the first with its baseline at y. */
const lines = (x, y, rows) => rows.map((row, index) => text(x, y + index * 34, row)).join('');

/**
 * The contrary program as a machine: what goes in, the question it puts to the checker, and what it does with each answer.
 * The box round the question grows with its lines, and everything below moves down with it.
 */
function contraryMachine(inputName, questionRows) {
  const [stopsX, neverStopsX] = [110, 310];
  const questionBottom = 168 + 34 * questionRows.length + 16;
  const outcomeTop = questionBottom + 104;
  const answerBranch = (x, answer) => seg(x, questionBottom, x, questionBottom + 22) + text(x, questionBottom + 52, answer, { cls: 'alt' }) + arrow(x, questionBottom + 64, x, outcomeTop - 2);
  const height = outcomeTop + 140;
  const body = rect(50, 12, 320, 50, { fill: TINT }) + text(210, 45, inputName)
    + rect(8, 104, 404, height - 116) + text(210, 144, 'contrary program')
    + arrow(210, 62, 210, 104)
    + rect(34, 168, 352, questionBottom - 168, { fill: 'var(--white)' }) + lines(210, 202, questionRows)
    + answerBranch(stopsX, 'it stops') + rect(22, outcomeTop, 176, 112) + text(stopsX, outcomeTop + 32, 'run for ever') + loopArrow(stopsX, outcomeTop + 76, 22)
    + answerBranch(neverStopsX, 'it never stops') + rect(248, outcomeTop, 124, 60, { fill: TINT }) + text(neverStopsX, outcomeTop + 39, 'stop');
  return { body, height };
}

const OUTCOMES = 'If the checker answers that it stops, an arrow leads to a box where the contrary program runs for ever, drawn as an arrow curling back on itself. If the checker answers that it never stops, an arrow leads to a box where the contrary program stops.';

function contrary() {
  const description = `A flow diagram read from top to bottom. Any program P goes into a large box, the contrary program. Inside, it asks the checker: would P stop, given P to read? ${OUTCOMES}`;
  const { body, height } = contraryMachine('any program P', ['ask the checker:', 'would P stop,', 'given P to read?']);
  const picture = frame('programming-contrary', 'The contrary program, built round a checker', description, body, { width: 420, height })
    .replace('<svg ', '<svg style="max-width:520px" ');
  return `<figure class="figure-lg">${picture}<figcaption>It asks the checker about the program it was given, then does the opposite of the answer.</figcaption></figure>`;
}

function contraryItself() {
  const description = `The same flow diagram, with the contrary program itself as the input. Inside, it asks the checker: would the contrary program stop, given itself to read? ${OUTCOMES}`;
  const { body, height } = contraryMachine('the contrary program', ['ask the checker:', 'would the contrary', 'program stop,', 'given itself to read?']);
  const picture = frame('programming-contrary-itself', 'The contrary program given a copy of itself', description, body, { width: 420, height })
    .replace('<svg ', '<svg style="max-width:440px" ');
  return `<figure class="figure-lg">${picture}<figcaption>The same machine. This time the program it reads is a copy of itself.</figcaption></figure>`;
}

export const FIGURES = { 'programming-euclid': euclid, 'programming-contrary': contrary, 'programming-contrary-itself': contraryItself };
