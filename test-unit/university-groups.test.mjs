// Works out the answers on the Groups page (src/pages/university/groups.html) by doing the moves, the clock steps and the
// shuffles, a different route from the reasoning on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARD_MOVE_WORDS, PATTERNS, cardTable } from '../src/book/university/figures/groups.mjs';
import { questionsOf } from './support/ks3-lints.mjs';
import { PAGE_SOURCES } from './support/university-pages.mjs';

const page = PAGE_SOURCES['groups.html'];
const answerTo = (words) => {
  const found = questionsOf(page).filter((question) => question.includes(words));
  assert.equal(found.length, 1, `one question says "${words}"`);
  return Number(found[0].match(/data-answers="([^"]*)"/)[1]);
};
/** How many times `step` is done, from `start`, until it is back there. */
const stepsUntilBack = (start, step) => {
  let place = step(start);
  let count = 1;
  while (String(place) !== String(start)) { place = step(place); count += 1; }
  return count;
};
/** For a finite group given by its elements and operation: how many steps each element takes to reach the identity. */
const ordersIn = (elements, combine, identity) => elements.map((element) => stepsUntilBack(identity, (place) => combine(place, element)));
const wholeNumbersBelow = (count) => Array.from({ length: count }, (_, index) => index);

// The card in space: a move is what it does to a point (across, up, out of the table).
const CARD_MOVES = { alone: ([x, y, z]) => [x, y, z], halfTurn: ([x, y, z]) => [-x, -y, z], pageFlip: ([x, y, z]) => [-x, y, -z], endFlip: ([x, y, z]) => [x, -y, -z] };
const POINT_ON_CARD = [1, 2, 3];
const nameOfMove = (move) => Object.keys(CARD_MOVES).find((name) => String(CARD_MOVES[name](POINT_ON_CARD)) === String(move(POINT_ON_CARD)));

test('the card: a page flip and then an end flip is a half turn, and no move visits all four positions', () => {
  assert.equal(nameOfMove((point) => CARD_MOVES.endFlip(CARD_MOVES.pageFlip(point))), 'halfTurn');
  for (const first of Object.values(CARD_MOVES)) for (const second of Object.values(CARD_MOVES)) assert.ok(nameOfMove((point) => second(first(point))), 'closed');
  assert.deepEqual(Object.values(CARD_MOVES).map((move) => stepsUntilBack(POINT_ON_CARD, move)), [1, 2, 2, 2]);
});

test('the four-hour clock is a group, and subtraction is not associative', () => {
  const hours = wholeNumbersBelow(4);
  const add = (a, b) => (a + b) % 4;
  for (const a of hours) {
    assert.equal(add(a, 0), a);
    assert.ok(hours.some((b) => add(a, b) === 0));
    for (const b of hours) for (const c of hours) assert.equal(add(add(a, b), c), add(a, add(b, c)));
  }
  assert.deepEqual([(8 - 3) - 2, 8 - (3 - 2)], [3, 7]);
});

test('adding 8 on a 12-hour clock', () => {
  assert.equal(stepsUntilBack(0, (hour) => (hour + 8) % 12), answerTo('keep adding 8 hours'));
});

test('the clocks on which adding 6 takes exactly 5 steps', () => {
  const clocks = wholeNumbersBelow(1000).slice(1).filter((n) => stepsUntilBack(0, (hour) => (hour + 6) % n) === 5);
  assert.deepEqual(clocks, [5, 10, 15, 30]);
  assert.equal(clocks.at(-1), answerTo('design the clock'));
});

test('perfect shuffles of 8 and of 52 cards', () => {
  const pack = (size) => wholeNumbersBelow(size).map((index) => index + 1);
  const halves = (cards) => [cards.slice(0, cards.length / 2), cards.slice(cards.length / 2)];
  const interleave = (first, second) => first.flatMap((card, index) => [card, second[index]]);
  const topCardStays = (cards) => interleave(...halves(cards));
  const topCardMoves = (cards) => interleave(...halves(cards).reverse());
  assert.deepEqual(topCardStays(pack(8)), [1, 5, 2, 6, 3, 7, 4, 8]);
  assert.deepEqual(topCardStays(topCardStays(pack(8))), [1, 3, 5, 7, 2, 4, 6, 8]);
  assert.equal(stepsUntilBack(pack(8), topCardStays), answerTo('Keep doing exactly that shuffle'));
  assert.equal(stepsUntilBack(pack(52), topCardStays), 8);
  assert.equal(stepsUntilBack(pack(52), topCardMoves), 52);
});

test('the polygon with 20 symmetries: count the moves of its corners that keep every distance', () => {
  const symmetryCount = (sides) => {
    const corners = wholeNumbersBelow(sides);
    const apart = (a, b) => Math.min((a - b + sides) % sides, (b - a + sides) % sides);
    let count = 0;
    for (const first of corners) for (const second of corners.filter((corner) => apart(corner, first) === 1)) {
      const step = (second - first + sides) % sides;
      const image = corners.map((corner) => (first + corner * step) % sides);
      if (corners.every((a) => corners.every((b) => apart(image[a], image[b]) === apart(a, b)))) count += 1;
    }
    return count;
  };
  assert.equal(symmetryCount(4), 8);
  assert.deepEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((sides) => symmetryCount(sides) === 20), [answerTo('exactly 20 symmetries')]);
});

test('only the odd numbers with remainders on division by 8 match the card', () => {
  assert.deepEqual(ordersIn([1, 3, 5, 7], (a, b) => (a * b) % 8, 1), [1, 2, 2, 2]);
  assert.deepEqual(ordersIn([1, 2, 3, 4], (a, b) => (a * b) % 5, 1), [1, 4, 4, 2]);
  assert.deepEqual(ordersIn([0, 1, 2, 3], (a, b) => (a + b) % 4, 0), [1, 4, 2, 4]);
});

test('the closing puzzle: the orders on the 12-hour clock are as listed, and divide 12', () => {
  const orders = ordersIn(wholeNumbersBelow(12), (a, b) => (a + b) % 12, 0);
  assert.ok(page.includes(`the orders are ${orders.join(', ')}.`));
  for (const order of orders) assert.equal(12 % order, 0);
});

test('the table of card moves in the picture agrees with the moves themselves', () => {
  const names = Object.keys(CARD_MOVES);
  const wordOf = { alone: 'leave', halfTurn: 'half', pageFlip: 'page', endFlip: 'end' };
  assert.deepEqual(names.map((name) => wordOf[name]), CARD_MOVE_WORDS);
  cardTable().forEach((row, first) => {
    assert.equal(new Set(row).size, 4);
    row.forEach((move, then) => assert.equal(names[move], nameOfMove((point) => CARD_MOVES[names[then]](CARD_MOVES[names[first]](point)))));
  });
});

test('the two wallpaper patches: one has quarter turns and no mirrors, the other upright mirrors and no turns', () => {
  const lettersOf = ({ shapes }, move) => shapes.map((shape) => shape.map((point) => move(point).map((value) => value + 0).join(',')).sort().join(' ')).sort().join(' | ');
  const moves = {
    alone: ([x, y]) => [x, y], quarter: ([x, y]) => [-y, x], half: ([x, y]) => [-x, -y],
    upright: ([x, y]) => [-x, y], level: ([x, y]) => [x, -y], sloping: ([x, y]) => [y, x], otherSloping: ([x, y]) => [-y, -x],
  };
  const symmetriesOf = (pattern) => Object.keys(moves).filter((name) => lettersOf(pattern, moves[name]) === lettersOf(pattern, moves.alone));
  assert.deepEqual(symmetriesOf(PATTERNS.turning), ['alone', 'quarter', 'half']);
  assert.deepEqual(symmetriesOf(PATTERNS.mirrored), ['alone', 'upright']);
});
