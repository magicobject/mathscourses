// Figures for the Arrangements, selections and probability topic page (src/pages/courses/further-statistics/arrangements-selections.html).
// Two are rows of places to fill: each box is a place, and the label under it says how many objects can go there.
// The others draw every order of a small case, with a ring round the orders that count as the same.
// A description never gives the answer to a question.
import { trialStrip } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';

/** Lesson 2: the six orders of red 1, red 2 and blue, in the pairs that look alike. */
export const COUNTER_PAIRS = [['R_1 R_2 B', 'R_2 R_1 B'], ['R_1 B R_2', 'R_2 B R_1'], ['B R_1 R_2', 'B R_2 R_1']].map((pair) => pair.map((order) => order.split(' ')));
/** A row of square boxes that touch, each with its text. */
const rowOfBoxes = (s, x, y, side, texts, data = {}) => texts.forEach((text, i) => s.box(x + i * side, y, side, side, text, { size: 'normal', data }));

export const FIGURES = {
  // ---- lesson 1: three places, 3 choices then 2 then 1 ----
  'arrangements-selections-places': () => trialStrip({
    outcomes: ['?', '?', '?'],
    labels: ['3 choices', '2 choices', '1 choice'],
    id: 'arrangements-selections-places',
    title: 'Three places in a row, with 3 choices for the first, 2 for the second and 1 for the third',
    desc: 'Three boxes in a row, each holding a question mark, for a place not yet filled. Under the first box is the label 3 choices, under the second 2 choices and under the third 1 choice.',
  }),

  // ---- lesson 3: a fixed place is filled first ----
  'arrangements-selections-fixed-first': () => trialStrip({
    outcomes: ['?', '?', '?', '?', '?'],
    labels: ['1 way', '4 choices', '3 choices', '2 choices', '1 choice'],
    id: 'arrangements-selections-fixed-first',
    title: 'Five places in a row, with the first place fixed',
    desc: 'Five boxes in a row, each holding a question mark. Under the first box is the label 1 way, because that place must hold one particular object. Under the other four boxes are the labels 4 choices, 3 choices, 2 choices and 1 choice.',
  }),

  // ---- lesson 1: every order is one path through the tree ----
  'arrangements-selections-tree': () => {
    const s = sketch({
      figure: 'orderTree',
      height: 420,
      id: 'arrangements-selections-tree',
      title: 'A tree of the finishing orders of three runners: three branches, then two, then one',
      desc: 'Three branches start on the left, one for each runner in 1st place. Each splits into two branches for 2nd place, and each of those has one branch for 3rd place. The six ends are 123, 132, 213, 231, 312 and 321.',
    });
    const [rowHeight, top] = [58, 78];
    const rowY = (row) => top + row * rowHeight;
    [['1st', 190], ['2nd', 350], ['3rd', 510], ['order', 650]].forEach(([heading, x]) => s.text(x, 30, heading, { tone: 'alt' }));
    const branch = (x1, y1, x2, y2) => s.line(x1 + 20, y1, x2 - 20, y2, { look: 'tick' });
    const rootY = (rowY(0) + rowY(5)) / 2;
    let row = 0;
    for (const first of [1, 2, 3]) {
      const firstY = (rowY(row) + rowY(row + 1)) / 2;
      branch(10, rootY, 190, firstY);
      s.text(190, firstY + 9, String(first), { size: 'normal' });
      for (const second of [1, 2, 3].filter((runner) => runner !== first)) {
        const third = 6 - first - second;
        const y = rowY(row);
        branch(190, firstY, 350, y);
        branch(350, y, 510, y);
        s.text(350, y + 9, String(second), { size: 'normal' }).text(510, y + 9, String(third), { size: 'normal' });
        s.text(650, y + 9, `${first}${second}${third}`, { size: 'normal', data: { order: `${first}${second}${third}` } });
        row += 1;
      }
    }
    return s.svg();
  },

  // ---- lesson 2: two orders that differ only by swapping the reds look the same ----
  'arrangements-selections-alike': () => {
    const s = sketch({
      figure: 'alikePairs',
      height: 330,
      id: 'arrangements-selections-alike',
      title: 'The six orders of red 1, red 2 and blue, in pairs, each pair giving one line of counters',
      desc: 'Three rows. In each row two orders that differ only by swapping red 1 and red 2 are ringed together, and an arrow leads from the ring to the one line they both look like: red red blue, red blue red, and blue red red.',
    });
    s.text(192, 28, 'reds numbered').text(612, 28, 'reds alike');
    COUNTER_PAIRS.forEach((pair, row) => {
      const y = 56 + row * 92;
      pair.forEach((order, i) => rowOfBoxes(s, 22 + i * 180, y, 54, order, { row: row + 1 }));
      s.ring(8, y - 12, 376, 78);
      s.arrow(388, y + 27, 520, y + 27);
      rowOfBoxes(s, 532, y, 54, pair[0].map((text) => text[0]), { alike: row + 1 });
    });
    return s.svg();
  },

  // ---- lesson 3: two friends as one block, then swapped inside it ----
  'arrangements-selections-block': () => {
    const s = sketch({
      figure: 'blockOrders',
      height: 252,
      id: 'arrangements-selections-block',
      title: 'The four orders with friends 1 and 2 together: the block first or last, and each with 1 and 2 swapped',
      desc: 'Two columns and two rows. In the left column a ringed block of friends 1 and 2 comes first and friend 3 comes last. In the right column friend 3 comes first and the block comes last. In the top row the block reads 1, 2 and in the bottom row it reads 2, 1.',
    });
    s.text(174, 28, 'block, then 3').text(546, 28, '3, then block');
    [['1', '2'], ['2', '1']].forEach((block, row) => {
      const y = 62 + row * 100;
      rowOfBoxes(s, 64, y, 64, block, { block: block.join('') });
      s.ring(52, y - 12, 152, 88).box(220, y, 64, 64, '3');
      s.box(436, y, 64, 64, '3');
      rowOfBoxes(s, 528, y, 64, block, { block: block.join('') });
      s.ring(516, y - 12, 152, 88);
    });
    return s.svg();
  },

  // ---- lesson 4: twelve ordered choices, each pair of people counted twice ----
  'arrangements-selections-pairs': () => {
    const s = sketch({
      figure: 'countedTwice',
      height: 170,
      id: 'arrangements-selections-pairs',
      title: 'The twelve ordered choices of two people from four, ringed in twos',
      desc: 'Two rows of six. The top row is 12, 13, 14, 23, 24, 34 and the bottom row is 21, 31, 41, 32, 42, 43. Each choice in the top row is ringed with the one below it, which is the same two people in the other order. There are six rings.',
    });
    ['12', '13', '14', '23', '24', '34'].forEach((choice, i) => {
      const x = 65 + i * 118;
      s.text(x, 68, choice, { size: 'big', data: { choice } }).text(x, 122, [...choice].reverse().join(''), { size: 'big', data: { choice: [...choice].reverse().join('') } });
      s.ring(x - 46, 22, 92, 124);
    });
    return s.svg();
  },
};
