// Pictures for Foundations and proof (src/pages/university/foundations.html), used on the page as {fig:foundations-...}.
import { TINT, arrow, dot, frame, ring, text } from '../../alevel/term-figures/draw.mjs';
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
const MARK_LABEL_X = 362;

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

export const FIGURES = {
  'foundations-pairing': pairing,
  'foundations-injective': injective,
  'foundations-surjective': surjective,
  'foundations-bijective': bijective,
};
