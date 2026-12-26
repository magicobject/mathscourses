// Works out the answers on the Probability and statistics page (src/pages/university/probability-statistics.html) by listing
// every case, a different route from the adding rule the page teaches, and checks the other numbers it quotes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { indicatorTable, outcomesWithTotal } from '../src/book/university/figures/probability-statistics.mjs';
import { questionsOf } from './support/ks3-lints.mjs';
import { PAGE_SOURCES } from './support/university-pages.mjs';

const source = PAGE_SOURCES['probability-statistics.html'];
const questions = questionsOf(source);
const questionSaying = (words) => {
  const found = questions.filter((question) => question.includes(words));
  assert.equal(found.length, 1, `one question says "${words}"`);
  return found[0];
};
const answerTo = (words) => Number(questionSaying(words).match(/data-answers="([^"]*)"/)[1]);
const integers = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const mean = (values) => values.reduce((total, value) => total + value, 0) / values.length;
const isClose = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

function permutations(items) {
  if (items.length === 0) return [[]];
  return items.flatMap((item, index) => permutations(items.toSpliced(index, 1)).map((rest) => [item, ...rest]));
}
const luckyCount = (coats) => coats.filter((coat, friend) => coat === friend).length;

test('the average number of friends with their own coat is 1, for every party small enough to list', () => {
  for (const friends of integers(1, 8)) isClose(mean(permutations(integers(0, friends - 1)).map(luckyCount)), 1);
  assert.equal(answerTo('average of your six counts'), 1);
  assert.equal(integers(1, 10).reduce((product, factor) => product * factor, 1), 3628800);
});

test('the chance that nobody gets their own coat', () => {
  const chanceOfNone = (friends) => mean(permutations(integers(0, friends - 1)).map((coats) => (luckyCount(coats) === 0 ? 1 : 0)));
  isClose(chanceOfNone(3), 1 / 3);
  isClose(chanceOfNone(4), 0.375);
  assert.equal(Math.floor(chanceOfNone(5) * 1e4), 3666);
  assert.equal(Math.floor(chanceOfNone(6) * 1e4), 3680);
  // Too many to list for 10: count them with the recurrence D(n) = (n - 1)(D(n - 1) + D(n - 2)), checked against the list for 6.
  const derangements = [1, 0];
  for (const n of integers(2, 10)) derangements[n] = (n - 1) * (derangements[n - 1] + derangements[n - 2]);
  isClose(derangements[6] / 720, chanceOfNone(6));
  assert.equal(Math.floor((derangements[10] / 3628800) * 1e5), 36787);
  assert.equal(Math.floor((1 / Math.E) * 1e5), 36787);
  assert.equal(((1 - 1 / 10) ** 10).toFixed(3), '0.349');
  assert.equal(Math.floor((1 - 1 / 1e6) ** 1e6 * 1e5), 36787);
  let [sum, term] = [1, 1];
  for (const n of integers(1, 6)) { term /= -n; sum += term; }
  isClose(sum, chanceOfNone(6));
});

test('the scores on opposite faces of a die: adding is safe, multiplying is not', () => {
  const scores = integers(1, 6);
  isClose(mean(scores.map((score) => score + (7 - score))), 2 * 3.5);
  isClose(mean(scores.map((score) => score * (7 - score))), 56 / 6);
});

test('neighbours of different colours in every order of six red and four blue cards', () => {
  const orders = integers(0, 2 ** 10 - 1).map((bits) => integers(0, 9).map((place) => (bits >> place) & 1)).filter((cards) => cards.filter(Boolean).length === 4);
  assert.equal(orders.length, 210);
  isClose(mean(orders.map((cards) => cards.filter((card, place) => place > 0 && card !== cards[place - 1]).length)), answerTo('Six red cards'));
});

test('how many rolls give an average of 8 matches with the roll before', () => {
  // The average number of matches in n rolls, by following the chance of each score rather than counting chances to match.
  const expectedMatches = (rolls) => {
    let matches = 0;
    let chances = Array(6).fill(1 / 6);
    for (let roll = 2; roll <= rolls; roll += 1) {
      matches += chances.reduce((total, chance) => total + chance * (1 / 6), 0);
      chances = chances.map(() => chances.reduce((total, chance) => total + chance / 6, 0));
    }
    return matches;
  };
  assert.deepEqual(integers(1, 300).filter((rolls) => Math.abs(expectedMatches(rolls) - 8) < 1e-6), [answerTo('How many rolls are there')]);
});

test('only the red die showing 3 is independent of a total of 7', () => {
  const rolls = integers(1, 6).flatMap((red) => integers(1, 6).map((blue) => ({ red, blue })));
  const isTotalSeven = ({ red, blue }) => red + blue === 7;
  const isIndependentOfSeven = (event) => 36 * rolls.filter((roll) => event(roll) && isTotalSeven(roll)).length === rolls.filter(event).length * rolls.filter(isTotalSeven).length;
  const eventByOption = {
    'The red die shows 3': ({ red }) => red === 3,
    'The total is even': ({ red, blue }) => (red + blue) % 2 === 0,
    'The two dice show the same score': ({ red, blue }) => red === blue,
    'At least one die shows 6': ({ red, blue }) => red === 6 || blue === 6,
  };
  const options = [...questionSaying('Two fair dice').matchAll(/<li (data-correct|data-why="[^"]*")>([^<]*)<\/li>/g)];
  assert.equal(options.length, 4);
  for (const [, attribute, text] of options) assert.equal(isIndependentOfSeven(eventByOption[text]), attribute === 'data-correct', text);
});

test('the number of red balls that makes red, red, blue most likely', () => {
  const isRed = (ball, redCount) => ball < redCount;
  const waysToSeeIt = (redCount) => {
    let ways = 0;
    for (const first of integers(0, 9)) for (const second of integers(0, 9)) for (const third of integers(0, 9)) if (isRed(first, redCount) && isRed(second, redCount) && !isRed(third, redCount)) ways += 1;
    return ways;
  };
  const ways = integers(0, 10).map(waysToSeeIt);
  assert.equal(ways.indexOf(Math.max(...ways)), answerTo('A bag holds 10 balls'));
  assert.deepEqual(ways.slice(5, 9), [125, 144, 147, 128]);
});

test('the grid of indicators covers all six ways, and its totals and averages are right', () => {
  const { rows, columnAverages } = indicatorTable();
  assert.equal(new Set(rows.map(({ way }) => way)).size, 6);
  for (const { way, entries, total } of rows) {
    assert.deepEqual(entries, [...way].map((coat, friend) => (coat === 'abc'[friend] ? 1 : 0)));
    assert.equal(total, luckyCount([...way].map((coat) => 'abc'.indexOf(coat))));
  }
  columnAverages.forEach(({ numerator, denominator }, column) => isClose(numerator / denominator, mean(rows.map(({ entries }) => entries[column]))));
});

test('the total 7 is once in every row and once in every column of the two dice', () => {
  const sevens = outcomesWithTotal(7);
  assert.equal(sevens.length, 6);
  for (const score of ['red', 'blue']) assert.deepEqual(sevens.map((outcome) => outcome[score]).sort(), integers(1, 6));
});
