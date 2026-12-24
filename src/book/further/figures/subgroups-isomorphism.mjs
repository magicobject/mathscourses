// Figures for the Further Pure "Subgroups, Lagrange and isomorphism" page (src/pages/courses/further-pure/subgroups-isomorphism.html).
//
// One lesson picture, drawn for lesson 2: two rows of squares that show why rs = sr^3. Row 1 starts, reflects, then turns. Row 2
// starts, turns three times, then reflects. The corner numbers are not typed in: each move is applied to the corners here, and the
// unit test checks them against its own independent version. The drawing is movesPicture() from the Groups page's figure.
import { movesPicture } from './groups.mjs';

/** Which corner (1 to 4) sits at each place of the square. */
export const START = { topLeft: 1, bottomLeft: 2, bottomRight: 3, topRight: 4 };
/** A quarter turn anticlockwise: top left goes to bottom left, and so on round the square. */
export const turn = (corners) => ({ topLeft: corners.topRight, bottomLeft: corners.topLeft, bottomRight: corners.bottomLeft, topRight: corners.bottomRight });
/** Reflect in the line through the top left and bottom right places: the other two swap. */
export const reflect = (corners) => ({ ...corners, bottomLeft: corners.topRight, topRight: corners.bottomLeft });

const afterReflecting = reflect(START);
const afterThreeTurns = turn(turn(turn(START)));
/** The three pictures of each row, and the name of the move on each arrow. */
export const ROWS = [
  { corners: [START, afterReflecting, turn(afterReflecting)], moves: ['s', 'r'] },
  { corners: [START, afterThreeTurns, reflect(afterThreeTurns)], moves: ['r\u00b3', 's'] },
];

const inWords = ({ topLeft, topRight, bottomRight, bottomLeft }) => `${topLeft} is top left, ${topRight} top right, ${bottomRight} bottom right and ${bottomLeft} bottom left`;

export const FIGURES = {
  // ---- lesson 2: reflect then turn, against turn three times then reflect ----
  'subgroups-isomorphism-square-moves': () => movesPicture({
    rows: ROWS,
    placeAngles: { topLeft: -135, bottomLeft: 135, bottomRight: 45, topRight: -45 },
    mirrorAngles: [-135, 45],
    mirrorRadius: [78, 78],
    id: 'subgroups-isomorphism-square-moves',
    title: 'Two ways to move a square that end with the corners in the same places',
    desc: `Two rows of three squares with numbered corners, joined by arrows. Both rows start with the same square: ${inWords(START)}. In row 1 the first arrow is the reflection s: ${inWords(ROWS[0].corners[1])}. The second arrow is the quarter turn r: ${inWords(ROWS[0].corners[2])}. In row 2 the first arrow is three quarter turns, r cubed: ${inWords(ROWS[1].corners[1])}. The second arrow is the reflection s: ${inWords(ROWS[1].corners[2])}. The last squares of the two rows match.`,
  }),
};
