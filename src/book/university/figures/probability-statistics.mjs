// Pictures for Probability and statistics (src/pages/university/probability-statistics.html), used as {fig:probability-statistics-...}.
import { TINT, arrow, dot, frame, rect, seg, text } from '../../alevel/term-figures/draw.mjs';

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

const greatestCommonDivisor = (first, second) => (second === 0 ? first : greatestCommonDivisor(second, first % second));

/**
 * The coats table as indicators: a row for each way, with 1 for a friend who gets their own coat and 0 for one who does
 * not, then the total of each row and the average of each column as a fraction in lowest terms.
 */
export function indicatorTable() {
  const rows = WAYS.map((way) => {
    const entries = FRIENDS.map((friend, index) => (way[index] === friend[0].toLowerCase() ? 1 : 0));
    return { way, entries, total: entries.reduce((sum, entry) => sum + entry, 0) };
  });
  const columnAverages = FRIENDS.map((friend, column) => {
    const ones = rows.reduce((sum, row) => sum + row.entries[column], 0);
    const common = greatestCommonDivisor(rows.length, ones);
    return { numerator: ones / common, denominator: rows.length / common };
  });
  return { rows, columnAverages };
}

/** The indicators in a grid: add along a row, average down a column. */
function indicators() {
  const { rows, columnAverages } = indicatorTable();
  const [labelX, totalX, cellWidth, rowHeight, firstRowTop] = [55, 325, 56, 42, 88];
  const columnX = (column) => 140 + column * cellWidth;
  const bottom = firstRowTop + rows.length * rowHeight;
  const headings = text(198, 28, 'add along a row') + arrow(84, 44, 344, 44, { colour: 'strand' })
    + text(labelX, 76, 'way') + FRIENDS.map((friend, column) => text(columnX(column), 76, friend)).join('') + text(totalX, 76, 'total');
  const grid = rows.map((row, index) => {
    const top = firstRowTop + index * rowHeight;
    const baseline = top + rowHeight / 2 + 9;
    return text(labelX, baseline, String(index + 1))
      + row.entries.map((entry, column) => rect(columnX(column) - cellWidth / 2, top, cellWidth, rowHeight, { rx: 0, fill: entry ? TINT : 'var(--white)' })
        + text(columnX(column), baseline, String(entry), { cls: entry ? 'big' : '' })).join('')
      + text(totalX, baseline, String(row.total), { cls: 'big alt' });
  }).join('') + seg(302, firstRowTop, 302, bottom, 'line');
  const averages = columnAverages.map(({ numerator, denominator }, column) => arrow(columnX(column), bottom + 4, columnX(column), bottom + 40, { colour: 'strand' })
    + text(columnX(column), bottom + 70, `${numerator}/${denominator}`, { cls: 'big alt' })).join('')
    + text(labelX, bottom + 70, 'average') + text(198, bottom + 110, 'average down a column');
  const description = `A grid with a row for each of the six ways and a column for each friend. A cell holds 1 if that friend gets their own coat and 0 if not. ${rows.map((row, index) => `Way ${index + 1}: ${row.entries.join(', ')}, total ${row.total}.`).join(' ')} Under the columns are the column averages: ${columnAverages.map(({ numerator, denominator }, column) => `${FRIENDS[column]} ${numerator}/${denominator}`).join(', ')}.`;
  const picture = frame('probability-statistics-indicators', 'The coats as a grid of indicators', description, headings + grid + averages, { width: 360, height: bottom + 124 })
    .replace('<svg ', '<svg style="max-width:440px" ');
  return `<figure class="figure-lg">${picture}<figcaption>Each cell is one friend&rsquo;s indicator. A row total is the number of lucky friends in that way.</figcaption></figure>`;
}

const FACES = [1, 2, 3, 4, 5, 6];

/** The outcomes of a red and a blue die whose scores add up to `total`. */
export const outcomesWithTotal = (total) => FACES.flatMap((red) => FACES.filter((blue) => red + blue === total).map((blue) => ({ red, blue })));

/** The 36 outcomes of two dice, with those of total 7 tinted and marked. */
function dice() {
  const sevens = outcomesWithTotal(7);
  const [cell, left, top] = [42, 70, 76];
  const columnX = (blue) => left + (blue - 0.5) * cell;
  const rowY = (red) => top + (red - 0.5) * cell;
  const headings = text(left + 3 * cell, 28, 'blue score') + text(32, 62, 'red')
    + FACES.map((blue) => text(columnX(blue), 62, String(blue))).join('') + FACES.map((red) => text(32, rowY(red) + 9, String(red))).join('');
  const cells = FACES.map((red) => FACES.map((blue) => {
    const isSeven = sevens.some((outcome) => outcome.red === red && outcome.blue === blue);
    return rect(left + (blue - 1) * cell, top + (red - 1) * cell, cell, cell, { rx: 0, fill: isSeven ? TINT : 'var(--white)' })
      + (isSeven ? text(columnX(blue), rowY(red) + 9, '7', { cls: 'big alt' }) : '');
  }).join('')).join('');
  const description = `A six by six grid of the ${FACES.length ** 2} outcomes, with the red score down the side and the blue score across the top. The cells where the total is 7 are tinted and marked 7: ${sevens.map(({ red, blue }) => `red ${red} with blue ${blue}`).join(', ')}. There is exactly one in every row and one in every column.`;
  const picture = frame('probability-statistics-dice', 'Where the total 7 lies among the outcomes of two dice', description, headings + cells, { width: 330, height: top + 6 * cell + 8 })
    .replace('<svg ', '<svg style="max-width:400px" ');
  return `<figure class="figure-lg">${picture}<figcaption>Every row has one 7: whatever the red die shows, one blue score makes the total 7.</figcaption></figure>`;
}

export const FIGURES = {
  'probability-statistics-coats': coats, 'probability-statistics-mapping': mapping,
  'probability-statistics-indicators': indicators, 'probability-statistics-dice': dice,
};
