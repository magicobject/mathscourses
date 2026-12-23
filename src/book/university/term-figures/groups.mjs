// Pictures of the glossary words of Groups (docs/glossary-structure.md, section 4).
import { TINT, arrow, dot, frame, poly, ring, seg, text } from '../../alevel/term-figures/draw.mjs';

/** A rectangle with its two mirror lines, and a half turn marked at the centre. */
const symmetryDiagram = () => frame('symmetry', 'The symmetries of a rectangle',
  'A rectangle with two dashed mirror lines through its centre, one across and one up and down, and a dot at the centre labelled half turn. The fourth symmetry is to leave it alone.',
  poly([[110, 80], [410, 80], [410, 260], [110, 260]], { fill: TINT }) + seg(60, 170, 460, 170, 'guide') + seg(260, 40, 260, 300, 'guide')
  + dot(260, 170, 9) + text(276, 156, 'half turn', { anchor: 'start' }) + text(274, 52, 'mirror line', { cls: 'small', anchor: 'start' })
  + text(462, 200, 'mirror', { cls: 'small' }) + text(260, 332, 'and leave it alone', { cls: 'small' }), { height: 350 });

/** The permutation 1 -> 2 -> 3 -> 1. */
function permutationDiagram() {
  const outputOf = { 1: 2, 2: 3, 3: 1 };
  const yOf = (number) => 40 + number * 70;
  const arrows = Object.entries(outputOf).map(([from, to]) => arrow(160, yOf(Number(from)) - 8, 350, yOf(to) - 8, { colour: 'strand' })).join('');
  const column = (x) => [1, 2, 3].map((number) => text(x, yOf(number), String(number), { cls: 'big' })).join('');
  return frame('permutation', 'A permutation of 1, 2 and 3', 'The numbers 1, 2 and 3 in a column on the left and again on the right. Arrows go from 1 to 2, from 2 to 3 and from 3 to 1, so each number on the right has exactly one arrow coming to it.',
    text(130, 50, 'from') + text(380, 50, 'to') + column(130) + column(380) + arrows, { height: 280 });
}

/** The rotations of a square matched with the hours of a four-hour clock. */
function isomorphismDiagram() {
  const matches = [['0 degrees', '0'], ['90 degrees', '1'], ['180 degrees', '2'], ['270 degrees', '3']];
  const rows = matches.map(([turn, hour], index) => {
    const y = 104 + index * 56;
    return text(40, y, turn, { anchor: 'start' }) + arrow(220, y - 8, 330, y - 8, { colour: 'strand' }) + ring(380, y - 8, 22, { fill: TINT }) + text(380, y, hour);
  }).join('');
  return frame('isomorphism', 'Rotations of a square matched with a four-hour clock', 'Two columns with arrows from left to right. A rotation of 0 degrees goes to 0, 90 degrees to 1, 180 degrees to 2 and 270 degrees to 3.',
    text(40, 46, 'turn a square', { anchor: 'start' }) + text(380, 46, 'hours') + rows, { height: 310 });
}

export const FIGS = { symmetry: symmetryDiagram(), permutation: permutationDiagram(), isomorphism: isomorphismDiagram() };
