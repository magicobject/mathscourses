// Pictures for Groups (src/pages/university/groups.html), used on the page as {fig:groups-...}.
import { SOLID, TINT, arrow, frame, poly, rect, text } from '../../alevel/term-figures/draw.mjs';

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

export const FIGURES = {
  'groups-card': card,
  'groups-coaster-loop': coaster,
  'groups-card-moves': cardMoves,
  'groups-shuffle': shuffle,
};
