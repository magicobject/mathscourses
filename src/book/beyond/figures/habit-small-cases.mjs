// Figures for habit-small-cases: dot squares, handshakes and a difference table. Every number is computed.
import { frame, text, seg, ring, dot, poly, TINT } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;
const sizes = (count) => Array.from({ length: count }, (_, index) => index + 1);

/** Dot squares of side 1 to 5, built from L-shaped layers; alternate layers differ in tint and in dot style. */
function oddSquares() {
  const [spacing, gap, floor] = [28, 22, 160];
  let body = '';
  let left = 6;
  for (const side of sizes(5)) {
    for (let layer = 0; layer < side; layer += 1) {
      const [inner, outer] = [layer * spacing, (layer + 1) * spacing];
      const corners = [[inner, 0], [outer, 0], [outer, outer], [0, outer], [0, inner], [inner, inner]];
      body += poly(corners.map(([x, up]) => [left + x, floor - up]), { fill: layer % 2 === 0 ? TINT : 'none' });
    }
    for (let column = 0; column < side; column += 1) {
      for (let row = 0; row < side; row += 1) {
        const layer = Math.max(column, row);
        body += dot(left + (column + 0.5) * spacing, floor - (row + 0.5) * spacing, 8, layer % 2 === 0 ? 'pt' : 'pt-open');
      }
    }
    body += text(left + (side * spacing) / 2, floor + 34, String(2 * side - 1));
    left += side * spacing + gap;
  }
  return wrap(frame('fig-small-squares', 'Five dot squares built from L-shaped layers',
    'Squares of dots with sides 1, 2, 3, 4 and 5. Each is the one before with one more L-shaped layer along its top and right side. The layers alternate between filled and hollow dots. Under the squares are the sizes of their newest layers: 1, 3, 5, 7 and 9.',
    body, { height: 210 }),
  'Each new L-shaped layer is the next odd number of dots, and it turns one square into the next. The number under each square counts its newest layer.');
}

/** Points on a circle for 2 to 5 people, every pair joined; the newcomer's lines are solid and thick, the rest dashed. */
function handshakes() {
  const [panelWidth, panelHeight, radius] = [260, 235, 58];
  let body = '';
  [2, 3, 4, 5].forEach((people, panel) => {
    const [left, top] = [(panel % 2) * panelWidth, Math.floor(panel / 2) * panelHeight];
    const [centreX, centreY] = [left + panelWidth / 2, top + 112];
    const points = Array.from({ length: people }, (_, index) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * index) / people;
      return [centreX + radius * Math.cos(angle), centreY + radius * Math.sin(angle)];
    });
    let oldLines = '';
    let newLines = '';
    for (let first = 0; first < people; first += 1) {
      for (let second = first + 1; second < people; second += 1) {
        const line = seg(...points[first], ...points[second], first === 0 ? 'curve' : 'guide');
        if (first === 0) newLines += line; else oldLines += line;
      }
    }
    const total = (people * (people - 1)) / 2;
    body += oldLines + newLines + points.map(([x, y]) => dot(x, y, 9)).join('') + ring(...points[0], 16);
    body += text(centreX, top + 28, `${people} people`);
    body += text(centreX, top + 212, `total ${total}, new ${people - 1}`, { cls: 'small' });
  });
  return wrap(frame('fig-small-handshakes', 'Handshakes for 2, 3, 4 and 5 people',
    'Four pictures with people as dots on a circle and a line for each handshake. The newest person is circled, and the lines to that person are thick and solid while the earlier lines are dashed. The totals are 1, 3, 6 and 10, with 1, 2, 3 and 4 new lines.',
    body, { height: 2 * panelHeight }),
  'The circled newcomer shakes hands with everyone already there (solid lines). The dashed handshakes had happened before.');
}

/** The terms, then their differences, then the differences of those, each between the pair above it. */
function differences() {
  const terms = [2, 5, 10, 17, 26];
  const stepsOf = (values) => values.slice(1).map((value, index) => value - values[index]);
  const rows = [terms, stepsOf(terms), stepsOf(stepsOf(terms))];
  const [firstX, spacing, rowGap, firstY] = [190, 76, 90, 40];
  const X = (row, index) => firstX + (index + row / 2) * spacing;
  let body = '';
  rows.forEach((values, row) => {
    const y = firstY + row * rowGap;
    values.forEach((value, index) => {
      body += text(X(row, index), y, String(value));
      if (row > 0) {
        body += seg(X(row - 1, index), y - rowGap + 12, X(row, index) - 5, y - 28);
        body += seg(X(row - 1, index + 1), y - rowGap + 12, X(row, index) + 5, y - 28);
      }
    });
  });
  body += text(8, firstY, 'terms', { cls: 'small', anchor: 'start' });
  ['first', 'second'].forEach((name, index) => {
    const y = firstY + (index + 1) * rowGap;
    body += text(8, y - 14, name, { cls: 'small', anchor: 'start' }) + text(8, y + 12, 'differences', { cls: 'small', anchor: 'start' });
  });
  return wrap(frame('fig-small-differences', 'A difference table for the sequence 2, 5, 10, 17, 26',
    'Three staggered rows. The terms are 2, 5, 10, 17 and 26. Below, between each pair, are the first differences 3, 5, 7 and 9. Below those are the second differences 2, 2 and 2. Two short lines join each pair to its difference.',
    body, { height: 250 }),
  'Each number in a lower row is the difference of the two just above it: the one on the right take away the one on the left.');
}

export const FIGURES = {
  'habit-small-cases-odd-squares': oddSquares,
  'habit-small-cases-handshakes': handshakes,
  'habit-small-cases-differences': differences,
};
