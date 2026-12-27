// Pictures for Groups (src/pages/university/groups.html), used on the page as {fig:groups-...}.
import { SOLID, TINT, arrow, frame, poly, rect, ring, seg, text } from '../../alevel/term-figures/draw.mjs';

const CARD_WIDTH = 92;
const CARD_HEIGHT = 130;

/** The four positions of a card. `corners` are the marks at the top left, top right, bottom left and bottom right. */
const POSITIONS = [
  { name: ['leave it', 'alone'], corners: ['A', 'B', 'C', 'D'], isFaceUp: true },
  { name: ['half', 'turn'], corners: ['D', 'C', 'B', 'A'], isFaceUp: true },
  { name: ['page', 'flip'], corners: ['B', 'A', 'D', 'C'], isFaceUp: false },
  { name: ['end', 'flip'], corners: ['C', 'D', 'A', 'B'], isFaceUp: false },
];

/** One position of the card, with its top left corner at (x, y). `sideClass` sizes the word face or back. */
function cardShape(x, y, { corners, isFaceUp }, sideClass) {
  const places = [[20, 30], [72, 30], [20, 116], [72, 116]];
  return rect(x, y, CARD_WIDTH, CARD_HEIGHT, { fill: isFaceUp ? 'var(--white)' : TINT })
    + corners.map((corner, place) => text(x + places[place][0], y + places[place][1], corner)).join('')
    + text(x + CARD_WIDTH / 2, y + 72, isFaceUp ? 'face' : 'back', { cls: sideClass });
}

function card() {
  const body = POSITIONS.map((position, index) => {
    const x = 14 + index * 133;
    const { name } = position;
    return cardShape(x, 16, position, 'small')
      + name.map((line, row) => text(x + CARD_WIDTH / 2, 182 + row * 27, line)).join('');
  }).join('');
  const description = 'Four cards side by side, with the corners marked A, B, C and D so that you can follow them. Leave it alone: face up, with A and B along the top and C and D along the bottom. Half turn: face up, with D and C along the top and B and A along the bottom. Page flip: face down, with B and A along the top and D and C along the bottom. End flip: face down, with C and D along the top and A and B along the bottom.';
  return `<figure class="figure-lg">${frame('groups-card', 'The four moves of a card', description, body, { height: 226 })}<figcaption>Where each move leaves the card. Each corner has the same letter on the face and on the back.</figcaption></figure>`;
}

/** A picture 420 wide, so that its labels stay readable on a phone. */
const phoneFigure = (id, title, description, body, height, caption) => {
  const picture = frame(id, title, description, body, { width: 420, height }).replace('<svg ', '<svg style="max-width:520px" ');
  return `<figure class="figure-lg">${picture}<figcaption>${caption}</figcaption></figure>`;
};

const COASTER_HALF_SIDE = 42;
const COASTER_MARK_SIDE = 36;
const COASTER_NEAR = 58;
const COASTER_FAR = 362;

/** A quarter turn clockwise on the screen, about the origin (y is measured down the picture). */
const turnClockwise = ([x, y]) => [-y, x];
const turnTimes = (point, quarterTurns) => (quarterTurns === 0 ? point : turnTimes(turnClockwise(point), quarterTurns - 1));

/** The coaster after `quarterTurns` turns: its marked corner starts at the top left. */
function coasterShape([cx, cy], quarterTurns) {
  const inner = COASTER_HALF_SIDE - COASTER_MARK_SIDE;
  const mark = [[-COASTER_HALF_SIDE, -COASTER_HALF_SIDE], [-inner, -COASTER_HALF_SIDE], [-COASTER_HALF_SIDE, -inner]]
    .map((point) => turnTimes(point, quarterTurns))
    .map(([x, y]) => [cx + x, cy + y]);
  return rect(cx - COASTER_HALF_SIDE, cy - COASTER_HALF_SIDE, 2 * COASTER_HALF_SIDE, 2 * COASTER_HALF_SIDE, { fill: 'var(--white)' })
    + poly(mark, { fill: SOLID });
}

function coaster() {
  // Clockwise round the larger square, the same way as the turn itself.
  const centres = [[COASTER_NEAR, COASTER_NEAR], [COASTER_FAR, COASTER_NEAR], [COASTER_FAR, COASTER_FAR], [COASTER_NEAR, COASTER_FAR]];
  const gap = COASTER_HALF_SIDE + 8;
  const arrows = centres.map(([x1, y1], index) => {
    const [x2, y2] = centres[(index + 1) % centres.length];
    const alongX = Math.sign(x2 - x1);
    const alongY = Math.sign(y2 - y1);
    return arrow(x1 + alongX * gap, y1 + alongY * gap, x2 - alongX * gap, y2 - alongY * gap, { colour: 'strand' });
  }).join('');
  const middle = (COASTER_NEAR + COASTER_FAR) / 2;
  const labels = text(middle, COASTER_NEAR - 16, 'quarter turn') + text(middle, COASTER_FAR + 34, 'quarter turn')
    + [COASTER_NEAR + 62, COASTER_FAR - 62].map((x) => text(x, middle - 8, 'quarter') + text(x, middle + 22, 'turn')).join('');
  const description = 'Four positions of a square coaster with one marked corner, placed at the corners of a larger square. The marked corner is at the top left, then the top right, then the bottom right, then the bottom left. Four arrows, each labelled quarter turn, go clockwise from each position to the next and from the last back to the first, making one loop through all four.';
  return phoneFigure('groups-coaster-loop', 'The coaster under quarter turns', description,
    centres.map(coasterShape).join('') + arrows + labels, 420,
    'The coaster: repeating one move, the quarter turn, walks round all four positions.');
}

/** An arrow with a head at each end. */
const twoWayArrow = (x1, y1, x2, y2) => {
  const middleX = (x1 + x2) / 2;
  const middleY = (y1 + y2) / 2;
  return arrow(middleX, middleY, x1, y1, { colour: 'strand' }) + arrow(middleX, middleY, x2, y2, { colour: 'strand' });
};

function cardMoves() {
  const [start, ...moved] = POSITIONS;
  const startX = 8;
  const startY = 170;
  const movedX = 420 - CARD_WIDTH - 8;
  const movedY = (row) => 10 + row * 160;
  const startMiddle = startY + CARD_HEIGHT / 2;
  // Where each move's name goes: above the upper two arrows and below the lowest one.
  const labelPlaces = [[166, 120], [210, startMiddle - 14], [166, 370]];
  const moves = moved.map((position, row) => twoWayArrow(startX + CARD_WIDTH + 6, startMiddle + (row - 1) * 36, movedX - 8, movedY(row) + CARD_HEIGHT / 2)
    + cardShape(movedX, movedY(row), position, '')
    + text(...labelPlaces[row], position.name.join(' '))).join('');
  const description = 'The starting position of the card, joined to each of the other three positions by its own arrow with a head at both ends. The three arrows are labelled half turn, page flip and end flip. Each move goes from the start to one position and back again, and no arrow joins one of those three to another.';
  return phoneFigure('groups-card-moves', 'Each move of the card goes there and back', description,
    cardShape(startX, startY, start, '') + text(startX + CARD_WIDTH / 2, startY + CARD_HEIGHT + 34, 'start') + moves, 466,
    'The card: repeating one move only goes there and back. Coaster and card both have four positions; only one can be walked round by repeating a single move.');
}

const BEFORE = [1, 2, 3, 4, 5, 6, 7, 8];
const AFTER = [1, 5, 2, 6, 3, 7, 4, 8];

/** One perfect shuffle of eight cards. The two halves differ in tint, so you can see them fall alternately. */
function shuffle() {
  const xOf = (index) => 8 + index * 64.5;
  const row = (cards, y) => cards.map((number, index) => rect(xOf(index), y, 52, 62, { fill: number > 4 ? TINT : 'var(--white)' })
    + text(xOf(index) + 26, y + 41, String(number), { cls: 'big' })).join('');
  const falls = BEFORE.map((number, index) => arrow(xOf(index) + 26, 88, xOf(AFTER.indexOf(number)) + 26, 180, { colour: number > 4 ? 'strand' : 'soft', width: 3 })).join('');
  const description = 'Two rows of eight cards, with the top of the pack on the left. The first row is 1, 2, 3, 4, 5, 6, 7, 8. Arrows lead to the second row, which is 1, 5, 2, 6, 3, 7, 4, 8.';
  return `<figure class="figure-lg">${frame('groups-shuffle', 'One perfect shuffle of eight cards', description, row(BEFORE, 20) + falls + row(AFTER, 186), { height: 262 })}<figcaption>The pack is cut between 4 and 5. Then the two halves fall alternately.</figcaption></figure>`;
}

const CLOCK_HOURS = [0, 1, 2, 3];
const CLOCK_RADIUS = 58;

/** A clock with four hours, 0 at the top, with a ring round the hour it shows. */
function clockShape([cx, cy], hourShown) {
  const numbers = CLOCK_HOURS.map((hour) => {
    const [x, y] = turnTimes([0, -36], hour);
    const marker = hour === hourShown ? ring(cx + x, cy + y, 19, { fill: TINT }) : '';
    return marker + text(cx + x, cy + y + 9, String(hour));
  }).join('');
  return ring(cx, cy, CLOCK_RADIUS, { fill: 'var(--white)' }) + numbers;
}

function clockAndCoaster() {
  const [clockX, coasterX] = [66, 276];
  const rowMiddle = (hour) => 104 + hour * 156;
  const rows = CLOCK_HOURS.map((hour) => {
    const y = rowMiddle(hour);
    const down = (x, reach) => (hour === 3 ? '' : arrow(x, y + reach + 5, x, y + 156 - reach - 5, { colour: 'strand' }));
    return clockShape([clockX, y], hour) + coasterShape([coasterX, y], hour)
      + seg(clockX + CLOCK_RADIUS + 10, y, coasterX - COASTER_HALF_SIDE - 10, y, 'guide-dot')
      + down(clockX, CLOCK_RADIUS) + down(coasterX, COASTER_HALF_SIDE);
  }).join('');
  const description = 'Four rows, with a dotted line across each. On the left is a clock with the hours 0, 1, 2 and 3, showing 0, then 1, then 2, then 3. Arrows down the left side are headed add 1. On the right is a square coaster with one marked corner: first left alone, then after one quarter turn, then after two, then after three. Arrows down the right side are headed quarter turn.';
  const picture = frame('groups-clock-coaster', 'The clock with four hours, matched with the coaster', description,
    text(clockX, 30, 'add 1') + text(coasterX - 8, 30, 'quarter turn') + rows, { width: 350, height: 636 }).replace('<svg ', '<svg style="max-width:380px" ');
  return `<figure class="figure-lg">${picture}<figcaption>Isomorphic: each hour has its own position of the coaster, and adding 1 on the clock matches a quarter turn. One more step takes both back to the top.</figcaption></figure>`;
}

/** The position that a card reaches from `corners` when the move that made `move` is done to it. */
const afterMove = (corners, move) => move.map((corner) => corners['ABCD'.indexOf(corner)]);

/** The full table of the card's moves, as places in POSITIONS: the row is the move done first, and the column the one done next. */
export const cardTable = () => POSITIONS.map((first) => POSITIONS.map((then) => {
  const result = afterMove(first.corners, then.corners).join('');
  return POSITIONS.findIndex(({ corners }) => corners.join('') === result);
}));

export const CARD_MOVE_WORDS = ['leave', 'half', 'page', 'end'];
const TINTED_ROW = 1;

function cardMoveTable() {
  const [left, top, cellWidth, cellHeight] = [92, 86, 80, 62];
  const middleOf = (column) => left + (column + 0.5) * cellWidth;
  const baseline = (row) => top + row * cellHeight + cellHeight / 2 + 9;
  const heads = text(left + 2 * cellWidth, 28, 'then', { cls: 'alt' }) + text(left / 2, 66, 'first', { cls: 'alt' })
    + CARD_MOVE_WORDS.map((word, place) => text(middleOf(place), 66, word) + text(left / 2, baseline(place), word)).join('');
  const cells = cardTable().map((row, rowIndex) => row.map((move, column) => rect(left + column * cellWidth, top + rowIndex * cellHeight, cellWidth, cellHeight, { rx: 0, fill: rowIndex === TINTED_ROW ? TINT : 'var(--white)' })
    + text(middleOf(column), baseline(rowIndex), CARD_MOVE_WORDS[move], { cls: rowIndex === TINTED_ROW ? 'alt' : '' })).join('')).join('');
  const tintedRowEdge = rect(left, top + TINTED_ROW * cellHeight, 4 * cellWidth, cellHeight, { rx: 0, cls: 'line', fill: 'none' });
  const description = 'A table with four rows and four columns. The rows are the move done first and the columns are the move done next: leave it alone, half turn, page flip and end flip. Each cell holds the single move that does the same as the two together. In the tinted row, where the half turn comes first, the cells are half turn, leave it alone, end flip and page flip: each move once.';
  return phoneFigure('groups-card-table', 'The table of the card moves', description, heads + cells + tintedRowEdge, 340,
    'The full table for the card. Each cell is the one move that does the same as the two together. Look along the tinted row, or any other: each move is there once.');
}

function squareSymmetries() {
  const [centre, halfSide] = [180, 92];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const outline = poly(corners.map(([x, y]) => [centre + x * halfSide, centre + y * halfSide]), { fill: 'var(--white)' });
  const mirrorLines = [[1, 0, 136], [0, 1, 136], [1, 1, 124], [1, -1, 124]]
    .map(([x, y, reach]) => seg(centre - x * reach, centre - y * reach, centre + x * reach, centre + y * reach, 'curve-b')).join('');
  const letters = corners.map(([x, y], index) => text(centre + x * (halfSide + 20), centre + y * halfSide + (y < 0 ? 26 : -8), 'ABCD'[index])).join('');
  // A quarter turn clockwise, as an arc about the centre that starts and ends between two mirror lines.
  const arcRadius = 54;
  const onArc = (degrees) => [centre + arcRadius * Math.cos((degrees * Math.PI) / 180), centre + arcRadius * Math.sin((degrees * Math.PI) / 180)];
  const [[startX, startY], [endX, endY], [nearX, nearY]] = [onArc(-68), onArc(8), onArc(4)];
  const turn = `<path class="curve" d="M${startX} ${startY} A${arcRadius} ${arcRadius} 0 0 1 ${endX} ${endY}"/>` + arrow(nearX, nearY, ...onArc(22), { colour: 'strand' });
  const description = 'A square with corners A, B, C and D. Four dashed mirror lines cross at its centre: one upright, one level, and two through opposite corners. A curved arrow at the centre shows a quarter turn.';
  const picture = frame('groups-square-symmetries', 'The symmetries of a square', description, outline + mirrorLines + turn + letters, { width: 360, height: 360 }).replace('<svg ', '<svg style="max-width:380px" ');
  return `<figure class="figure-lg">${picture}<figcaption>Each dashed mirror line gives one flip, so there are 4. The arrow is a quarter turn. Repeat it for the 4 rotations: the fourth time, the square is back where it began.</figcaption></figure>`;
}

const REPEAT = 64;
/** The two repeating patterns, as the corners of one motif about its own centre; each motif is repeated every REPEAT both ways. */
const PINWHEEL_BLADE = [[0, 0], [26, 0], [14, 14]];
export const PATTERNS = {
  turning: { repeat: REPEAT, shapes: [0, 1, 2, 3].map((quarterTurns) => PINWHEEL_BLADE.map((point) => turnTimes(point, quarterTurns))) },
  mirrored: { repeat: REPEAT, shapes: [[[0, -24], [20, 18], [0, 6], [-20, 18]]] },
};

function wallpaper() {
  const [turningX, mirroredX, firstY] = [40, 252, 82];
  const places = [0, 1, 2].map((step) => step * REPEAT);
  const between = [0, 1].map((step) => (step + 0.5) * REPEAT);
  const patch = (firstX, { shapes }) => places.flatMap((down) => places.flatMap((across) => shapes
    .map((shape) => poly(shape.map(([x, y]) => [firstX + across + x, firstY + down + y]), { fill: 'var(--white)' })))).join('');
  const turningPoint = (x, y) => rect(x - 6, y - 6, 12, 12, { rx: 0, cls: 'line', fill: SOLID });
  const turningPoints = [places, between].flatMap((along) => along.flatMap((down) => along.map((across) => turningPoint(turningX + across, firstY + down)))).join('');
  const mirrors = [...places, ...between].map((across) => seg(mirroredX + across, firstY - 36, mirroredX + across, firstY + 2 * REPEAT + 36, 'curve-b')).join('');
  const body = text(turningX + REPEAT, 28, 'quarter turns') + text(mirroredX + REPEAT, 28, 'mirror lines')
    + patch(turningX, PATTERNS.turning) + turningPoints + patch(mirroredX, PATTERNS.mirrored) + mirrors;
  const description = 'Two patches of repeating pattern. The left one is rows of pinwheels with four blades, all leaning the same way. A small solid square marks the centre of each pinwheel and the middle of each gap between four of them. The right one is rows of arrowheads that all point up. Dashed upright lines run through the middle of each column of arrowheads and halfway between the columns.';
  return phoneFigure('groups-wallpaper', 'Two repeating patterns with different symmetry', description, body, 256,
    'Imagine both patterns going on for ever. On the left, a quarter turn about any small square leaves the pattern looking the same, but no flip does. On the right, a flip in any dashed line does, but no quarter turn or half turn. So they are two different kinds.');
}

export const FIGURES = {
  'groups-wallpaper': wallpaper,
  'groups-clock-coaster': clockAndCoaster,
  'groups-card-table': cardMoveTable,
  'groups-square-symmetries': squareSymmetries,
  'groups-card': card,
  'groups-coaster-loop': coaster,
  'groups-card-moves': cardMoves,
  'groups-shuffle': shuffle,
};
