// Pictures for Probability and statistics (src/pages/university/probability-statistics.html), used as {fig:probability-statistics-...}.
import { arrow, dot, frame, rect, seg, text } from '../../alevel/term-figures/draw.mjs';

const FRIENDS = ['Amy', 'Ben', 'Cal'];
const WAYS = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'];

/** The six ways to give three coats to three friends: a row for each friend, a column for each way. */
function coats() {
  const columnX = (index) => 128 + index * 70;
  const rowY = (index) => 84 + index * 58;
  const headings = text(48, 40, 'Way') + WAYS.map((_, index) => text(columnX(index), 40, String(index + 1))).join('');
  const rows = FRIENDS.map((friend, row) => text(48, rowY(row) + 8, friend)
    + WAYS.map((way, index) => rect(columnX(index) - 24, rowY(row) - 24, 48, 48) + text(columnX(index), rowY(row) + 8, way[row], { cls: 'big' })).join('')).join('');
  const description = `A table with a row for each friend and a column for each of the six ways. ${WAYS.map((way, index) => `Way ${index + 1}: ${FRIENDS.map((friend, row) => `${friend} takes coat ${way[row]}`).join(', ')}.`).join(' ')}`;
  const picture = frame('probability-statistics-coats', 'Six ways to give out three coats', description, headings + seg(14, 54, 506, 54, 'guide') + rows, { height: 240 });
  return `<figure class="figure-lg">${picture}<figcaption>Coat a is Amy&rsquo;s, coat b is Ben&rsquo;s and coat c is Cal&rsquo;s.</figcaption></figure>`;
}

/** How many friends get their own coat in one way: Amy's coat is a, Ben's is b and Cal's is c. */
const luckyFriends = (way) => FRIENDS.filter((friend, index) => way[index] === friend[0].toLowerCase()).length;

/** The random variable of the puzzle drawn as a mapping: an arrow from each way to its number of lucky friends. */
function mapping() {
  const counts = WAYS.map(luckyFriends);
  const boxY = (index) => 100 + index * 60;
  const lineX = 330;
  const numberY = (value) => 100 + (FRIENDS.length - value) * 100;
  const values = [...Array(FRIENDS.length + 1).keys()];
  const headings = text(85, 34, 'outcomes') + text(lineX, 26, 'the number') + text(lineX, 58, 'X gives');
  const boxes = WAYS.map((way, index) => rect(20, boxY(index) - 23, 130, 46) + text(85, boxY(index) + 9, `${index + 1}: ${way}`)).join('');
  // Arrows to 0 are dashed, so that they can be followed where another arrow crosses them.
  const arrows = counts.map((count, index) => arrow(150, boxY(index), lineX - 10, numberY(count), count === 0 ? { dash: '10 7' } : {})).join('');
  const numberLine = seg(lineX, numberY(FRIENDS.length) - 24, lineX, numberY(0) + 24, 'axis')
    + values.map((value) => dot(lineX, numberY(value)) + text(lineX + 34, numberY(value) + 9, String(value), { cls: 'big' })).join('');
  const description = `On the left, the six ways as a column of boxes, numbered as before. Each box lists the coats taken by Amy, Ben and Cal in that order. On the right, a number line marked ${values.join(', ')}. One arrow goes from each box to its number of lucky friends. ${WAYS.map((way, index) => `Way ${index + 1}, ${way}, goes to ${counts[index]}.`).join(' ')} No arrow goes to ${values.filter((value) => !counts.includes(value)).join(' or ')}.`;
  const picture = frame('probability-statistics-mapping', 'Each way of giving out the coats goes to one number', description, headings + boxes + numberLine + arrows, { width: 420, height: 430 })
    .replace('<svg ', '<svg style="max-width:560px" ');
  return `<figure class="figure-lg">${picture}<figcaption>The luck is in which box you land in. The arrow from that box is fixed.</figcaption></figure>`;
}

export const FIGURES = { 'probability-statistics-coats': coats, 'probability-statistics-mapping': mapping };
