// Pictures for Foundations and proof (src/pages/university/foundations.html), used on the page as {fig:foundations-...}.
import { TINT, arrow, dot, frame, graph, opts, rect, ring, seg, text } from '../../alevel/term-figures/draw.mjs';
import { MAPPINGS, rowsOf } from '../term-figures/foundations.mjs';

const COLUMNS = ['1', '2', '3', '4', '5'];

/** Each whole number above its double, with an arrow from one to the other; the row goes on for ever. */
function pairing() {
  const xOf = (index) => 44 + index * 86;
  const columns = COLUMNS.map((number, index) => text(xOf(index), 50, number, { cls: 'big' })
    + arrow(xOf(index), 66, xOf(index), 126, { colour: 'strand' })
    + text(xOf(index), 162, String(2 * Number(number)), { cls: 'big' })).join('');
  const goesOn = text(xOf(5), 50, '\u2026', { cls: 'big' }) + text(xOf(5), 162, '\u2026', { cls: 'big' });
  const description = 'Two rows. The top row is 1, 2, 3, 4, 5 and so on. An arrow goes down from each number to its double in the bottom row: 2, 4, 6, 8, 10 and so on.';
  return `<figure class="figure-lg">${frame('foundations-pairing', 'Each whole number paired with its double', description, columns + goesOn, { height: 190 })}<figcaption>Pair each whole number with its double.</figcaption></figure>`;
}

const SET_A_X = 70;
const SET_B_X = 240;
const MARK_LABEL_X = 357;

/** How many arrows end at each dot of B. */
const arrowsInto = ({ outputOf, outputCount }) => Array.from({ length: outputCount }, (_, row) => outputOf.filter((output) => output === row).length);

/** A ring and a word beside a dot of B: dashed for a dot with no arrow, solid where arrows meet. */
function markOnDot(y, arrowCount) {
  if (arrowCount === 1) return '';
  const isLeftOver = arrowCount === 0;
  return ring(SET_B_X, y, 19, { dash: isLeftOver ? '6 5' : '' }) + text(MARK_LABEL_X, y + 9, isLeftOver ? 'left over' : 'two meet');
}

/** One kind of function as dots and arrows from set A to set B, with the same pairs as the glossary pop-up. */
function mappingFigure(kind, title, description, caption) {
  const mapping = MAPPINGS[kind];
  const inputRows = rowsOf(mapping.outputOf.length);
  const outputRows = rowsOf(mapping.outputCount);
  const oval = (x) => `<ellipse class="line" cx="${x}" cy="190" rx="54" ry="126" style="fill:${TINT}"/>`;
  const body = text(SET_A_X, 40, 'A', { cls: 'big' }) + text(SET_B_X, 40, 'B', { cls: 'big' }) + oval(SET_A_X) + oval(SET_B_X)
    + mapping.outputOf.map((output, input) => arrow(SET_A_X + 14, inputRows[input], SET_B_X - 22, outputRows[output], { colour: 'strand' })).join('')
    + inputRows.map((y) => dot(SET_A_X, y, 8)).join('') + outputRows.map((y) => dot(SET_B_X, y, 8)).join('')
    + arrowsInto(mapping).map((arrowCount, row) => markOnDot(outputRows[row], arrowCount)).join('');
  const picture = frame(`foundations-${kind}`, title, description, body, { width: 420, height: 330 }).replace('<svg ', '<svg style="max-width:440px" ');
  return `<figure class="figure-lg">${picture}<figcaption>${caption}</figcaption></figure>`;
}

const injective = () => mappingFigure('injective', 'Injective but not surjective',
  'Set A has three dots and set B has four. Each dot of A has an arrow to a different dot of B. One dot of B has no arrow: it is ringed with a dashed line and marked left over.',
  'Injective but not surjective: look for the dot of B that is left over.');

const surjective = () => mappingFigure('surjective', 'Surjective but not injective',
  'Set A has four dots and set B has three. Every dot of B has an arrow to it. Two arrows meet at one dot of B, which is ringed and marked two meet.',
  'Surjective but not injective: look for the two arrows that meet.');

const bijective = () => mappingFigure('bijective', 'Bijective',
  'Set A has three dots and set B has three. Each dot of A has an arrow to its own dot of B, and every dot of B has exactly one arrow to it.',
  'Bijective: every dot is used exactly once.');

/** The square function of the non-example, and the two outputs its level lines stand for. */
export const squareOf = (x) => x * x;
export const SHARED_OUTPUT = 9;
export const MISSED_OUTPUT = -1;

/** The inputs that the square function sends to `output`. */
export const inputsGiving = (output) => (output < 0 ? [] : [-Math.sqrt(output), Math.sqrt(output)]);

const withMinus = (value) => String(value).replace('-', '\u2212');

function squareGraph() {
  const picture = graph({ width: 370, height: 400, left: 20, right: 46, top: 60, bottom: 16, xmin: -4.5, xmax: 4.5, ymin: -3, ymax: 13, grid: false, ticks: false });
  picture.curve(squareOf, { from: -3.6, to: 3.6 }).hline(SHARED_OUTPUT, { cls: 'line' }).hline(MISSED_OUTPUT, { cls: 'curve-c' });
  for (const x of inputsGiving(SHARED_OUTPUT)) {
    picture.line(x, 0, x, SHARED_OUTPUT, { cls: 'guide' }).point(x, SHARED_OUTPUT);
    picture.text(x, 0, withMinus(x), { dy: -10, dx: x < 0 ? -22 : 22 });
    picture.text(x, SHARED_OUTPUT, `(${withMinus(x)}, ${SHARED_OUTPUT})`, { dy: -16, dx: x < 0 ? 12 : -12, anchor: x < 0 ? 'start' : 'end' });
  }
  picture.text(0, SHARED_OUTPUT, `y = ${SHARED_OUTPUT}`, { dy: 36, dx: 44 });
  picture.text(0, MISSED_OUTPUT, `y = ${withMinus(MISSED_OUTPUT)}`, { dy: 36, dx: -16, anchor: 'end' });
  picture.text(0, MISSED_OUTPUT, 'never met', { dy: 36, dx: 16, anchor: 'start' });
  const svg = picture.svg(opts('foundations-square', 'The graph of y = x squared with two level lines',
    'The U-shaped graph of y equals x squared, touching zero at the origin. A solid level line at y = 9 meets the curve twice, at x = minus 3 and at x = 3. A dotted level line at y = minus 1 lies wholly below the curve and never meets it.'))
    .replace('<svg ', '<svg style="max-width:480px" ');
  return `<figure class="figure-lg">${svg}<figcaption>Two inputs share the output 9. No input gives the output {m:-1}.</figcaption></figure>`;
}

/** The integers in the order of the list on the page: 0, 1, -1, 2, -2, ... */
export const listedIntegers = (count) => Array.from({ length: count }, (_, index) => (index % 2 === 1 ? (index + 1) / 2 : -index / 2));

/** The last position the picture numbers. It stops short of anything the questions ask for. */
export const LAST_POSITION_DRAWN = 7;

function hops() {
  const [zeroX, unit, lineY] = [210, 45, 168];
  const xOf = (integer) => zeroX + integer * unit;
  // One more integer than is numbered: the hop to it is dotted, to show that the list goes on.
  const visited = listedIntegers(LAST_POSITION_DRAWN + 1);
  const positionDisc = (x, y, position) => ring(x, y, 17, { fill: 'var(--white)' }) + text(x, y + 9, String(position));
  const arcs = visited.slice(1).map((to, index) => {
    const from = visited[index];
    const position = index + 2;
    const side = to > from ? -1 : 1;
    const span = Math.abs(to - from);
    const apexY = lineY + side * ((side < 0 ? 40 : 62) + span * 17);
    const startY = lineY + side * 20;
    const controlX = (xOf(from) + xOf(to)) / 2;
    const controlY = 2 * apexY - startY;
    const isNumbered = position <= LAST_POSITION_DRAWN;
    const headLength = Math.hypot(xOf(to) - controlX, startY - controlY);
    const [towardX, towardY] = [(xOf(to) - controlX) / headLength, (startY - controlY) / headLength];
    const head = `<polygon points="${xOf(to)},${startY} ${(xOf(to) - towardX * 15 - towardY * 7).toFixed(1)},${(startY - towardY * 15 + towardX * 7).toFixed(1)} ${(xOf(to) - towardX * 15 + towardY * 7).toFixed(1)},${(startY - towardY * 15 - towardX * 7).toFixed(1)}" style="fill:var(--strand,var(--navy))"/>`;
    return {
      path: `<path class="curve" style="stroke-width:3${isNumbered ? '' : ';stroke-dasharray:2 8'}" d="M${xOf(from)} ${startY} Q${controlX} ${controlY} ${xOf(to)} ${startY}"/>${head}`,
      label: isNumbered ? positionDisc(controlX, apexY, position) : '',
    };
  });
  const integers = Array.from({ length: 9 }, (_, index) => index - 4).map((integer) => rect(xOf(integer) - 18, lineY - 18, 36, 36, { fill: 'var(--white)', rx: 3 }) + text(xOf(integer), lineY + 9, withMinus(integer))).join('');
  const line = seg(xOf(-4) - 26, lineY, xOf(4) + 26, lineY, 'axis');
  const body = line + arcs.map(({ path }) => path).join('') + integers + arcs.map(({ label }) => label).join('') + positionDisc(xOf(0), lineY + 42, 1);
  const inOrder = listedIntegers(LAST_POSITION_DRAWN).map((integer, index) => `position ${index + 1} is ${withMinus(integer).replace('\u2212', 'minus ')}`).join(', ');
  const picture = frame('foundations-hops', 'The list of integers as hops along a number line',
    `A number line from minus 4 to 4. Curved arrows hop from one integer to the next in the order of the list, each hop longer than the last, turn about above and below the line. In circles: ${inOrder}. A last dotted hop shows that the list goes on.`,
    body, { width: 420, height: 372 }).replace('<svg ', '<svg style="max-width:520px" ');
  return `<figure class="figure-lg">${picture}<figcaption>The numbers in squares are integers on a number line. Each hop has a circled number: the position in the list of the integer it lands on. The list starts at 0, in position 1.</figcaption></figure>`;
}

/** The fractions in the order of the walk along the diagonals of the table, turning round at each edge. */
export function walkedFractions(diagonalCount) {
  return Array.from({ length: diagonalCount }, (_, index) => index + 1).flatMap((length) => {
    const downwards = Array.from({ length }, (_, step) => ({ numerator: length - step, denominator: step + 1 }));
    return length % 2 === 0 ? downwards : downwards.reverse();
  });
}

const greatestCommonDivisor = (a, b) => (b === 0 ? a : greatestCommonDivisor(b, a % b));
/** Whether the walk has met this number already, as a fraction in its lowest terms. */
export const isRepeat = ({ numerator, denominator }) => greatestCommonDivisor(numerator, denominator) > 1;

const TABLE_SIZE = 4;

function fractionTable() {
  const [firstX, firstY, cell, discRadius] = [96, 104, 78, 26];
  const xOf = (numerator) => firstX + (numerator - 1) * cell;
  const yOf = (denominator) => firstY + (denominator - 1) * cell;
  const oneToFour = Array.from({ length: TABLE_SIZE }, (_, index) => index + 1);
  const walk = walkedFractions(TABLE_SIZE);
  const steps = walk.slice(1).map((to, index) => {
    const from = walk[index];
    const [x1, y1, x2, y2] = [xOf(from.numerator), yOf(from.denominator), xOf(to.numerator), yOf(to.denominator)];
    const length = Math.hypot(x2 - x1, y2 - y1);
    const [inset, exset] = [(discRadius + 1) / length, (discRadius + 4) / length];
    return arrow(x1 + (x2 - x1) * inset, y1 + (y2 - y1) * inset, x2 - (x2 - x1) * exset, y2 - (y2 - y1) * exset, { colour: 'strand' });
  }).join('');
  const last = walk.at(-1);
  const [lastX, lastY] = [xOf(last.numerator), yOf(last.denominator)];
  const goesOn = arrow(lastX, lastY + discRadius + 4, lastX, lastY + 72, { colour: 'strand', dash: '2 8' });
  const cells = oneToFour.flatMap((denominator) => oneToFour.map((numerator) => ring(xOf(numerator), yOf(denominator), discRadius, { fill: 'var(--white)', dash: isRepeat({ numerator, denominator }) ? '5 5' : '' })
    + text(xOf(numerator), yOf(denominator) + 9, numerator + '/' + denominator))).join('');
  const edges = text(xOf(2.5), 26, 'numerator')
    + oneToFour.map((number) => text(xOf(number), 62, String(number), { cls: 'alt' }) + text(55, yOf(number) + 9, String(number), { cls: 'alt' })).join('')
    + '<text class="svg-t" text-anchor="middle" transform="translate(35 ' + yOf(2.5) + ') rotate(-90)">denominator</text>'
    + oneToFour.map((number) => text(xOf(TABLE_SIZE) + 46, yOf(number) + 6, '\u2026') + (number === 1 ? '' : text(xOf(number), yOf(TABLE_SIZE) + 62, '\u22ee'))).join('');
  const ringed = oneToFour.flatMap((denominator) => oneToFour.map((numerator) => ({ numerator, denominator }))).filter(isRepeat).map(({ numerator, denominator }) => numerator + '/' + denominator).join(', ');
  const order = walk.map(({ numerator, denominator }) => numerator + '/' + denominator).join(', ');
  const picture = frame('foundations-fractions', 'A path through the table of positive fractions',
    'A table of fractions with numerators 1 to 4 along the top and denominators 1 to 4 down the side. Dots show that it goes on to the right and downwards. One path of arrows runs along the diagonals, turning round at each edge: ' + order + '. A dotted arrow then leads down out of the picture. These have dashed rings: ' + ringed + '.',
    steps + goesOn + cells + edges, { width: 420, height: 426 }).replace('<svg ', '<svg style="max-width:520px" ');
  return '<figure class="figure-lg">' + picture + '<figcaption>The table never ends in two directions, yet one path visits every place in it. A dashed ring means that the number has an earlier place on the path, as {m:frac(2,2)} is 1 again. Leave those out and the path is a list.</figcaption></figure>';
}

export const FIGURES = {
  'foundations-pairing': pairing,
  'foundations-injective': injective,
  'foundations-surjective': surjective,
  'foundations-bijective': bijective,
  'foundations-square': squareGraph,
  'foundations-hops': hops,
  'foundations-fractions': fractionTable,
};
