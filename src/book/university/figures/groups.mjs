// Pictures for Groups (src/pages/university/groups.html), used on the page as {fig:groups-...}.
import { TINT, arrow, frame, rect, text } from '../../alevel/term-figures/draw.mjs';

const CARD_WIDTH = 92;
const CARD_HEIGHT = 130;

/** The four positions of a card. `corners` are the marks at the top left, top right, bottom left and bottom right. */
const POSITIONS = [
  { name: ['leave it', 'alone'], corners: ['A', 'B', 'C', 'D'], isFaceUp: true },
  { name: ['half', 'turn'], corners: ['D', 'C', 'B', 'A'], isFaceUp: true },
  { name: ['page', 'flip'], corners: ['B', 'A', 'D', 'C'], isFaceUp: false },
  { name: ['end', 'flip'], corners: ['C', 'D', 'A', 'B'], isFaceUp: false },
];

function card() {
  const body = POSITIONS.map(({ name, corners, isFaceUp }, index) => {
    const x = 14 + index * 133;
    const places = [[20, 30], [72, 30], [20, 116], [72, 116]];
    return rect(x, 16, CARD_WIDTH, CARD_HEIGHT, { fill: isFaceUp ? 'var(--white)' : TINT })
      + corners.map((corner, place) => text(x + places[place][0], 16 + places[place][1], corner)).join('')
      + text(x + CARD_WIDTH / 2, 88, isFaceUp ? 'face' : 'back', { cls: 'small' })
      + name.map((line, row) => text(x + CARD_WIDTH / 2, 182 + row * 27, line)).join('');
  }).join('');
  const description = 'Four cards side by side, with the corners marked A, B, C and D so that you can follow them. Leave it alone: face up, with A and B along the top and C and D along the bottom. Half turn: face up, with D and C along the top and B and A along the bottom. Page flip: face down, with B and A along the top and D and C along the bottom. End flip: face down, with C and D along the top and A and B along the bottom.';
  return `<figure class="figure-lg">${frame('groups-card', 'The four moves of a card', description, body, { height: 226 })}<figcaption>Where each move leaves the card. Each corner has the same letter on the face and on the back.</figcaption></figure>`;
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

export const FIGURES = { 'groups-card': card, 'groups-shuffle': shuffle };
