// Pictures of the glossary words of Foundations and proof: Or (a Venn diagram) and the three kinds of function (dots and
// arrows between two sets). Drawn at 520 wide; docs/glossary-structure.md, section 4.
import { TINT, arrow, dot, frame, ring, text } from '../../alevel/term-figures/draw.mjs';

const LEFT_X = 140;
const RIGHT_X = 380;
const HEIGHT = 330;

/** The three kinds of function, shared with the page's pictures. `outputOf[i]` is the row of the output of input i. */
export const MAPPINGS = {
  injective: { outputOf: [0, 1, 3], outputCount: 4 },
  surjective: { outputOf: [0, 1, 1, 2], outputCount: 3 },
  bijective: { outputOf: [1, 0, 2], outputCount: 3 },
};

/** The heights of a column of `count` dots, centred on y = 190. */
export const rowsOf = (count) => Array.from({ length: count }, (_, row) => 190 + (row - (count - 1) / 2) * 56);

/** Two sets of dots with an arrow from each input to its output. */
function mappingDiagram(id, title, description, { outputOf, outputCount }) {
  const inputRows = rowsOf(outputOf.length);
  const outputRows = rowsOf(outputCount);
  const oval = (x) => `<ellipse class="line" cx="${x}" cy="190" rx="78" ry="126" style="fill:${TINT}"/>`;
  const body = text(LEFT_X, 40, 'inputs') + text(RIGHT_X, 40, 'codomain') + oval(LEFT_X) + oval(RIGHT_X)
    + outputOf.map((output, input) => arrow(LEFT_X + 14, inputRows[input], RIGHT_X - 14, outputRows[output], { colour: 'strand' })).join('')
    + inputRows.map((y) => dot(LEFT_X, y, 8)).join('') + outputRows.map((y) => dot(RIGHT_X, y, 8)).join('');
  return frame(id, title, description, body, { height: HEIGHT });
}

const orDiagram = () => frame('or', 'P or Q', 'Two overlapping circles labelled P and Q. The whole of both circles is shaded, including the part where they overlap.',
  ring(200, 170, 110, { fill: TINT }) + ring(320, 170, 110, { fill: TINT }) + ring(200, 170, 110)
  + text(145, 178, 'P', { cls: 'big' }) + text(375, 178, 'Q', { cls: 'big' }) + text(260, 178, 'both') + text(260, 316, 'All of the shaded part is \u201cP or Q\u201d'), { height: 340 });

export const FIGS = {
  or: orDiagram(),
  injective: mappingDiagram('injective', 'An injective function', 'Three dots on the left, four on the right. An arrow goes from each left dot to a different right dot. One right dot has no arrow.', MAPPINGS.injective),
  surjective: mappingDiagram('surjective', 'A surjective function', 'Four dots on the left, three on the right. Every right dot has at least one arrow going to it, and one of them has two.', MAPPINGS.surjective),
  bijective: mappingDiagram('bijective', 'A bijective function', 'Three dots on the left, three on the right. Each left dot has an arrow to its own right dot, and no right dot is left over.', MAPPINGS.bijective),
};
