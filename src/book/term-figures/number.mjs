// Glossary pictures: number, fractions, decimals, ratio and number lines. Keys are glossary term ids.
import { COL, FILL, pt, line, poly, rect, circle, dot, ring, path, sectorPath, txt, arrow, measure, fig, polarTxt } from './lib.mjs';

const MINUS = '&minus;';
const signed = (n) => String(n).replace('-', MINUS);
const note = (x, y, s, color = COL.ink, size = 15, anchor = 'middle') => txt(x, y, s, { color, size, anchor, halo: false });

/** A number line from `from` to `to`, drawn between x0 and x1 at height y, with a label under every whole number. */
const numberLine = ({ from, to, y = 100, x0 = 26, x1 = 290, step = 1, labelEvery = 1, size = 15 }) => {
  const X = (v) => x0 + ((v - from) / (to - from)) * (x1 - x0);
  let svg = arrow([x0 - 12, y], [x1 + 16, y], { w: 3 });
  for (let v = from; v <= to + 1e-9; v += step) {
    svg += line([X(v), y - 7], [X(v), y + 7], { w: 2.5 });
    if (Math.round((v - from) / step) % labelEvery === 0) svg += txt(X(v), y + 28, signed(Math.round(v * 100) / 100), { size, halo: false, bold: false });
  }
  return { X, svg };
};

/** A row of equal boxes, the first `shaded` of them filled. */
const bar = (x, y, parts, shaded, w, h = 34, fill = FILL.pink) => Array.from({ length: parts }, (_, i) => rect(x + (i * w) / parts, y, w / parts, h, { fill: i < shaded ? fill : '#fff', w: 2.5 })).join('');

/** A cube made of n by n by n small cubes, in the same oblique view as the solids. */
const cubeOfCubes = (n, s, origin, depthStep) => {
  const front = (i, j) => [origin[0] + i * s, origin[1] - j * s];
  const along = (k) => [depthStep[0] * k, depthStep[1] * k];
  const shift = (p, v) => [p[0] + v[0], p[1] + v[1]];
  let svg = '';
  for (let k = 0; k < n; k += 1) for (let j = 0; j < n; j += 1) {
    const p = shift(front(n, j), along(k));
    svg += poly([p, shift(p, along(1)), shift(p, [along(1)[0], along(1)[1] - s]), shift(p, [0, -s])], { fill: FILL.orange, w: 1.8 });
  }
  for (let k = 0; k < n; k += 1) for (let i = 0; i < n; i += 1) {
    const p = shift(front(i, n), along(k));
    svg += poly([p, shift(p, [s, 0]), shift(p, [s + along(1)[0], along(1)[1]]), shift(p, along(1))], { fill: FILL.green, w: 1.8 });
  }
  for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) svg += rect(front(i, j + 1)[0], front(i, j + 1)[1], s, s, { fill: FILL.blue, w: 1.8 });
  return svg;
};

/** A factor tree: nodes are [label, x, y, isPrime], links are [parentIndex, childIndex]. */
const tree = (nodes, links) => links.map(([a, b]) => line([nodes[a][1], nodes[a][2] + 14], [nodes[b][1], nodes[b][2] - 14], { w: 2.5 })).join('')
  + nodes.map(([label, x, y, isPrime]) => (isPrime ? circle([x, y], 17, { fill: FILL.pink, stroke: COL.pink, w: 3 }) + txt(x, y + 6, label, { size: 18, halo: false }) : txt(x, y + 6, label, { size: 19, halo: false }))).join('');

export const FIGS = {
  'number-line': (() => {
    const nl = numberLine({ from: -5, to: 5, y: 100, x0: 30, x1: 286 });
    return fig('A horizontal number line from minus five to five, with evenly spaced marks, zero highlighted in the middle, negative numbers on the left and positive numbers on the right',
      `${nl.svg}${dot([nl.X(0), 100], COL.pink, 8)}${note(nl.X(-2.5), 66, 'negative', COL.grey, 19)}${note(nl.X(2.5), 66, 'positive', COL.grey, 19)}${note(nl.X(0), 150, 'zero', COL.pink, 17)}${note(60, 176, 'smaller', COL.grey, 15)}${note(260, 176, 'bigger', COL.grey, 15)}`);
  })(),

  'negative-number': (() => {
    const nl = numberLine({ from: -5, to: 5, y: 110, x0: 30, x1: 286 });
    return fig('A number line from minus five to five with an arrow from zero going left to the marked point minus three, showing that a negative number is below zero',
      `${nl.svg}${arrow([nl.X(0), 74], [nl.X(-3) + 3, 74], { stroke: COL.pink, w: 4 })}${dot([nl.X(-3), 110], COL.pink, 8)}${note((nl.X(0) + nl.X(-3)) / 2, 56, '3 below zero', COL.pink, 17)}${note(nl.X(0), 160, 'zero', COL.grey, 15)}${note(nl.X(3), 74, 'positive', COL.grey, 15)}`);
  })(),

  'integer': (() => {
    const nl = numberLine({ from: -3, to: 3, y: 104, x0: 40, x1: 280 });
    const whole = [-3, -2, -1, 0, 1, 2, 3].map((v) => dot([nl.X(v), 104], COL.pink, 7)).join('');
    return fig('A number line from minus three to three with a pink dot on every whole number, and two grey rings halfway between whole numbers labelled as not integers',
      `${nl.svg}${whole}${ring([nl.X(1.5), 104], true, COL.grey)}${ring([nl.X(-2.5), 104], true, COL.grey)}${note(nl.X(1.5), 76, '1.5', COL.grey, 17)}${note(nl.X(-2.5), 76, `${MINUS}2.5`, COL.grey, 17)}${note(160, 160, 'dots: whole numbers (integers)', COL.pink, 15)}${note(160, 182, 'rings: not integers', COL.grey, 15)}`);
  })(),

  'factor': (() => {
    const grid = (x0, y0, rows, cols, gap) => Array.from({ length: rows * cols }, (_, i) => dot([x0 + (i % cols) * gap, y0 + Math.floor(i / cols) * gap], COL.teal, 6)).join('');
    return fig('Twelve dots arranged in neat rectangles in two different ways: three rows of four, and two rows of six, showing numbers that multiply to make twelve',
      `${grid(36, 54, 3, 4, 24)}${note(72, 142, '3 &times; 4', COL.ink, 20)}${grid(166, 66, 2, 6, 24)}${note(216, 142, '2 &times; 6', COL.ink, 20)}${note(160, 184, 'each pair of numbers multiplies to make 12', COL.grey, 14)}`);
  })(),

  'multiple': (() => {
    const nl = numberLine({ from: 0, to: 20, y: 134, x0: 24, x1: 288, step: 1, labelEvery: 4 });
    const hops = [0, 4, 8, 12, 16].map((v) => path(`M${nl.X(v)} 134 Q${nl.X(v + 2)} 80 ${nl.X(v + 4)} 134`, { stroke: COL.teal, w: 3.5 })).join('');
    const marks = [0, 4, 8, 12, 16, 20].map((v) => dot([nl.X(v), 134], COL.pink, 7)).join('');
    return fig('A number line from zero to twenty with curved hops of equal size from zero upwards, landing on a pink dot at each stop',
      `${nl.svg}${hops}${marks}${note(160, 44, 'hops of the same size', COL.teal, 17)}${note(160, 182, 'the numbers you land on are multiples', COL.grey, 14)}`);
  })(),

  'hcf': fig('Two overlapping circles: the left holds the factors of 16 only, the right holds the factors of 24 only, and the overlap holds the factors of both, with the biggest shared factor ringed',
    `${circle([118, 92], 70, { fill: FILL.blue, w: 3 })}${circle([202, 92], 70, { fill: FILL.green, w: 3 })}${note(88, 62, 'factors', COL.ink, 13)}${note(88, 78, 'of 16', COL.ink, 13)}${note(232, 62, 'factors', COL.ink, 13)}${note(232, 78, 'of 24', COL.ink, 13)}`
    + `${note(80, 112, '16', COL.ink, 19)}${note(234, 100, '3  6', COL.ink, 19)}${note(234, 124, '12', COL.ink, 19)}${note(234, 148, '24', COL.ink, 19)}${note(160, 66, '1  2', COL.ink, 19)}${note(160, 92, '4', COL.ink, 19)}${circle([160, 124], 17, { fill: FILL.pink, stroke: COL.pink, w: 3 })}${note(160, 131, '8', COL.ink, 19)}${note(160, 176, 'the biggest shared factor is the', COL.grey, 14)}${note(160, 194, 'highest common factor', COL.pink, 15)}`),

  'lcm': (() => {
    const X = (v) => 30 + v * 11.2;
    const row = (y, step, color) => `${line([X(0), y], [X(24), y], { w: 2, stroke: '#b4bccb' })}${Array.from({ length: Math.floor(24 / step) }, (_, i) => dot([X((i + 1) * step), y], color, 7)).join('')}`;
    return fig('Two rows of dots along a number line from zero to twenty-four: one row of multiples of 4 and one row of multiples of 6; the first place where both rows have a dot is ringed',
      `${row(66, 4, COL.teal)}${row(116, 6, COL.orange)}${note(30, 46, 'multiples of 4', COL.teal, 15, 'start')}${note(30, 142, 'multiples of 6', COL.orange, 15, 'start')}${line([X(12), 74], [X(12), 108], { stroke: COL.pink, w: 3, dash: '5 4' })}${ring([X(12), 66], true, COL.pink)}${ring([X(12), 116], true, COL.pink)}${note(X(12), 170, 'first shared: lowest common multiple', COL.pink, 14)}`);
  })(),

  'square-number': (() => {
    const s = 34;
    const [x0, y0] = [70, 22];
    const cells = Array.from({ length: 16 }, (_, i) => rect(x0 + (i % 4) * s, y0 + Math.floor(i / 4) * s, s, s, { fill: FILL.blue, w: 2 })).join('');
    return fig('A square made of four rows of four small squares, with the side labelled 4 and the sum 4 times 4 beside it',
      `${cells}${rect(x0, y0, 4 * s, 4 * s, { fill: 'none', w: 4 })}${note(x0 + 2 * s, y0 + 4 * s + 22, '4', COL.ink, 18)}${note(x0 - 14, y0 + 2 * s + 6, '4', COL.ink, 18)}${note(250, 84, '4 &times; 4', COL.ink, 21)}${note(250, 112, '= 4&sup2;', COL.pink, 21)}`);
  })(),

  'cube-number': fig('A cube built from two layers of two by two small cubes, with each edge labelled 2, and the sum 2 times 2 times 2 beside it',
    `${cubeOfCubes(2, 46, [40, 170], [22, -14])}${note(63, 190, '2', COL.ink, 17)}${note(256, 82, '2 &times; 2 &times; 2', COL.ink, 19)}${note(256, 110, '= 2&sup3;', COL.pink, 21)}`),

  'square-root': (() => {
    const s = 22;
    const [x0, y0] = [40, 26];
    const cells = Array.from({ length: 36 }, (_, i) => rect(x0 + (i % 6) * s, y0 + Math.floor(i / 6) * s, s, s, { fill: FILL.green, w: 1.5 })).join('');
    return fig('A square made of six rows of six small squares, with its area marked as 36 and one side marked with a question mark: the square root is the length of the side',
      `${cells}${rect(x0, y0, 6 * s, 6 * s, { fill: 'none', w: 4 })}${txt(x0 + 3 * s, y0 + 3 * s + 8, 'area 36', { size: 20 })}${measure([x0, y0 + 6 * s + 16], [x0 + 6 * s, y0 + 6 * s + 16], { stroke: COL.pink })}${note(x0 + 3 * s, y0 + 6 * s + 36, '?', COL.pink, 20)}${note(240, 90, '&radic;36', COL.ink, 24)}${note(240, 118, 'is the side', COL.grey, 15)}`);
  })(),

  'cube-root': fig('A cube built from four layers of four by four small cubes, marked as 64 small cubes in all, with an edge marked with a question mark: the cube root is the length of the edge',
    `${cubeOfCubes(4, 26, [30, 172], [14, -10])}${note(82, 192, '?', COL.pink, 20)}${note(256, 76, '64 cubes', COL.ink, 19)}${note(256, 108, '&#8731;64', COL.ink, 24)}${note(256, 134, 'is the edge', COL.grey, 15)}`),

  'fraction': (() => {
    const c = [96, 100];
    const slices = Array.from({ length: 8 }, (_, i) => sectorPath(c, 74, 90 - (i + 1) * 45, 90 - i * 45, { fill: i < 3 ? FILL.pink : '#fff', stroke: COL.navy, w: 3 }));
    return fig('A circle cut into eight equal slices with three of them shaded pink, with the words 3 of 8 equal parts beside it',
      `${slices.join('')}${note(240, 90, '3 of 8', COL.ink, 28)}${note(240, 118, 'equal parts', COL.grey, 17)}`);
  })(),

  'numerator': fig('A fraction three over eight with the top number, three, highlighted in pink and labelled as the number of parts you have; a bar of eight equal parts below has three parts shaded to match',
    `${note(90, 66, '3', COL.pink, 54)}${line([54, 82], [126, 82], { w: 4 })}${note(90, 134, '8', COL.ink, 54)}${arrow([166, 56], [136, 56], { stroke: COL.pink, w: 3 })}${note(176, 52, 'numerator:', COL.pink, 17, 'start')}${note(176, 72, 'parts you have', COL.pink, 16, 'start')}${bar(176, 120, 8, 3, 124, 36)}${note(238, 180, '3 parts shaded', COL.grey, 14)}`),

  'denominator': fig('A fraction three over eight with the bottom number, eight, highlighted in pink and labelled as the number of equal parts in the whole; a bar of eight equal parts below has three parts shaded to match',
    `${note(90, 66, '3', COL.ink, 54)}${line([54, 82], [126, 82], { w: 4 })}${note(90, 134, '8', COL.pink, 54)}${arrow([166, 128], [136, 128], { stroke: COL.pink, w: 3 })}${note(176, 118, 'denominator:', COL.pink, 17, 'start')}${note(176, 138, 'equal parts in', COL.pink, 16, 'start')}${note(176, 156, 'the whole', COL.pink, 16, 'start')}${bar(176, 40, 8, 3, 124, 36)}${note(238, 34, 'whole bar: 8 parts', COL.grey, 14)}`),

  'equivalent-fractions': fig('Three bars of the same length, split into 2, 4 and 8 equal parts, with the shaded part covering exactly the same amount of each bar',
    `${bar(40, 34, 2, 1, 240, 30)}${bar(40, 92, 4, 2, 240, 30)}${bar(40, 150, 8, 4, 240, 30)}${note(160, 26, '1 out of 2', COL.ink, 16)}${note(160, 84, '2 out of 4', COL.ink, 16)}${note(160, 142, '4 out of 8', COL.ink, 16)}${note(160, 196, 'same amount, different names', COL.grey, 14)}`),

  'improper-fraction': fig('Two bars each cut into four equal parts: the first bar is shaded completely and the second has three parts shaded, showing seven quarters, which is more than one whole',
    `${bar(40, 26, 4, 4, 240, 40)}${bar(40, 78, 4, 3, 240, 40)}${note(160, 146, '7 quarters', COL.pink, 26)}${note(160, 176, 'the top number is bigger than the bottom', COL.grey, 14)}`),

  'mixed-number': fig('Two bars each cut into four equal parts: the first bar is shaded completely, which is one whole, and the second has three parts shaded, which is three quarters, so the amount is one and three quarters',
    `${bar(40, 34, 4, 4, 240, 40, FILL.orange)}${bar(40, 94, 4, 3, 240, 40)}${note(40, 26, 'a whole one', COL.orange, 15, 'start')}${note(40, 150, 'and three quarters more', COL.pink, 15, 'start')}${note(160, 184, '1 and 3 quarters', COL.ink, 22)}`),

  'percentage': (() => {
    const s = 15;
    const [x0, y0] = [28, 24];
    const cells = Array.from({ length: 100 }, (_, i) => {
      const row = Math.floor(i / 10);
      const col = i % 10;
      return rect(x0 + col * s, y0 + (9 - row) * s, s, s, { fill: i < 35 ? FILL.pink : '#fff', w: 1.2, stroke: '#8793a3' });
    }).join('');
    return fig('A square grid of one hundred small squares in ten rows of ten, with thirty-five of them shaded pink, with the words 35 out of 100 beside it',
      `${cells}${rect(x0, y0, 10 * s, 10 * s, { fill: 'none', w: 3.5 })}${note(246, 88, '35%', COL.pink, 34)}${note(246, 114, '35 out of', COL.grey, 15)}${note(246, 132, '100 squares', COL.grey, 15)}`);
  })(),

  'decimal': (() => {
    const cell = (x, digit, head, color = COL.blue) => `${rect(x, 70, 56, 62, { fill: FILL.blue, w: 3 })}${note(x + 28, 114, digit, COL.ink, 38)}${note(x + 28, 58, head, color, 14)}`;
    return fig('The number 3.25 written in boxes with a headed column for each digit: ones, tenths and hundredths, and a pink decimal point between the ones and the tenths',
      `${cell(30, '3', 'ones')}${dot([104, 124], COL.pink, 7)}${cell(124, '2', 'tenths')}${cell(204, '5', 'hundredths')}${note(104, 156, 'decimal point', COL.pink, 14)}${note(160, 186, 'digits after the point get smaller', COL.grey, 14)}`);
  })(),

  'place-value': (() => {
    const heads = ['thousands', 'hundreds', 'tens', 'ones'];
    const digits = ['4', '3', '8', '2'];
    return fig('The number 4382 written in four boxes headed thousands, hundreds, tens and ones, with the tens box shaded pink to show that the 8 in it is worth eighty',
      heads.map((h, i) => `${rect(10 + i * 76, 70, 72, 66, { fill: i === 2 ? FILL.pink : FILL.blue, w: 3 })}${note(46 + i * 76, 116, digits[i], COL.ink, 40)}${note(46 + i * 76, 60, h, COL.ink, 13)}`).join('') + `${note(160, 168, 'the 8 is in the tens column', COL.pink, 16)}${note(160, 188, 'so it is worth 8 tens', COL.pink, 16)}`);
  })(),

  'round': (() => {
    const nl = numberLine({ from: 40, to: 50, y: 124, x0: 30, x1: 286, labelEvery: 5 });
    return fig('A number line from 40 to 50 with the halfway point marked by a dashed line, a pink dot just beyond the halfway point, and a curved arrow from the dot to the nearer ten',
      `${nl.svg}${line([nl.X(45), 92], [nl.X(45), 116], { stroke: COL.grey, w: 2, dash: '5 4' })}${note(nl.X(45), 84, 'halfway', COL.grey, 15)}${dot([nl.X(47), 124], COL.pink, 8)}${path(`M${nl.X(47)} 108 Q${nl.X(48.5)} 52 ${nl.X(50)} 104`, { stroke: COL.pink, w: 3.5 })}${arrow([nl.X(49.8), 90], [nl.X(50), 108], { stroke: COL.pink, w: 3.5 })}${note(160, 184, '47 is closer to 50, so round up', COL.pink, 16)}`);
  })(),

  'factor-tree': (() => {
    const nodes = [['60', 160, 28, false], ['6', 96, 82, false], ['10', 224, 82, false], ['2', 62, 140, true], ['3', 130, 140, true], ['2', 194, 140, true], ['5', 254, 140, true]];
    return fig('A tree that splits the number 60 into 6 and 10, then splits those into the smaller numbers 2, 3, 2 and 5; the numbers at the ends of the branches are ringed in pink',
      `${tree(nodes, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]])}${note(160, 190, 'keep splitting until every end is prime', COL.grey, 14)}`);
  })(),

  'prime-factorisation': (() => {
    const nodes = [['36', 160, 28, false], ['4', 96, 82, false], ['9', 224, 82, false], ['2', 62, 140, true], ['2', 130, 140, true], ['3', 194, 140, true], ['3', 254, 140, true]];
    return fig('A tree that splits 36 into 4 and 9, then into the prime numbers 2, 2, 3 and 3, which are ringed in pink, with them multiplied together underneath',
      `${tree(nodes, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]])}${note(160, 186, '36 = 2 &times; 2 &times; 3 &times; 3', COL.pink, 19)}`);
  })(),

  'error-interval': (() => {
    const nl = numberLine({ from: 4, to: 6, y: 106, x0: 40, x1: 280, step: 0.5, labelEvery: 2 });
    return fig('A number line from 4 to 6 with a thick pink bar from 4.5 to 5.5, a solid dot at 4.5, an open ring at 5.5 and the value 5 marked in the middle',
      `${nl.svg}${line([nl.X(4.5), 106], [nl.X(5.5), 106], { stroke: COL.pink, w: 8 })}${ring([nl.X(4.5), 106], false, COL.pink)}${ring([nl.X(5.5), 106], true, COL.pink)}${note(nl.X(4.5), 76, '4.5', COL.pink, 17)}${note(nl.X(5.5), 76, '5.5', COL.pink, 17)}${note(nl.X(5), 54, '4.5 &le; x &lt; 5.5', COL.ink, 20)}${note(nl.X(5), 168, 'all the values that round to 5', COL.grey, 14)}`);
  })(),

  'lower-bound': (() => {
    const nl = numberLine({ from: 4, to: 6, y: 106, x0: 40, x1: 280, step: 0.5, labelEvery: 2 });
    return fig('A number line from 4 to 6 with a solid pink dot at 4.5, the smallest value that rounds to 5, and a thin bar showing the other values up to 5.5',
      `${nl.svg}${line([nl.X(4.5), 106], [nl.X(5.5), 106], { stroke: '#e3a9c1', w: 8 })}${ring([nl.X(4.5), 106], false, COL.pink)}${note(nl.X(4.5), 76, '4.5', COL.pink, 20)}${note(nl.X(4.5), 150, 'lower bound', COL.pink, 17)}${note(nl.X(5), 176, 'the smallest value that rounds to 5', COL.grey, 14)}`);
  })(),

  'upper-bound': (() => {
    const nl = numberLine({ from: 4, to: 6, y: 106, x0: 40, x1: 280, step: 0.5, labelEvery: 2 });
    return fig('A number line from 4 to 6 with an open pink ring at 5.5, the limit above which values no longer round to 5, and a thin bar showing the other values down to 4.5',
      `${nl.svg}${line([nl.X(4.5), 106], [nl.X(5.5), 106], { stroke: '#e3a9c1', w: 8 })}${ring([nl.X(5.5), 106], true, COL.pink)}${note(nl.X(5.5), 76, '5.5', COL.pink, 20)}${note(nl.X(5.5), 150, 'upper bound', COL.pink, 17)}${note(nl.X(5), 176, 'the limit: values stop short of this', COL.grey, 14)}`);
  })(),

  'ratio': fig('A bar split into five equal parts, two shaded pink and three shaded blue, with the ratio 2 to 3 written above it',
    `${bar(40, 84, 2, 2, 96, 50, FILL.pink)}${bar(136, 84, 3, 3, 144, 50, FILL.blue)}${note(88, 74, '2 parts', COL.pink, 18)}${note(208, 74, '3 parts', COL.blue, 18)}${note(160, 40, '2 : 3', COL.ink, 34)}${note(160, 172, 'compares one part with another', COL.grey, 15)}`),

  'proportion': fig('A bar split into five equal parts with two of them shaded, showing that the shaded part is two out of five of the whole',
    `${bar(40, 70, 5, 2, 240, 56, FILL.pink)}${note(100, 60, '2 parts', COL.pink, 18)}${note(220, 60, '5 parts in all', COL.grey, 16)}${note(160, 160, '2 out of 5 is the proportion', COL.ink, 20)}${note(160, 184, 'compares one part with the whole', COL.grey, 15)}`),

  'equivalent-ratios': (() => {
    const unit = (x, y, n, w, fill) => Array.from({ length: n }, (_, i) => rect(x + i * w, y, w, w, { fill, w: 2 })).join('');
    return fig('Two rows of squares: the top row has two pink squares and three blue squares, and the bottom row has four pink squares and six blue squares, in the same proportions as the top row',
      `${unit(34, 36, 2, 40, FILL.pink)}${unit(114, 36, 3, 40, FILL.blue)}${note(268, 64, '2 : 3', COL.ink, 22)}${unit(34, 110, 4, 20, FILL.pink)}${unit(114, 110, 6, 20, FILL.blue)}${note(268, 130, '4 : 6', COL.ink, 22)}${note(160, 184, 'same pattern, same ratio', COL.grey, 15)}`);
  })(),

  'inequality': (() => {
    const upper = numberLine({ from: -4, to: 4, y: 74, x0: 30, x1: 280 });
    const lower = numberLine({ from: -4, to: 4, y: 156, x0: 30, x1: 280 });
    return fig('Two number lines from minus four to four: the first has an open ring at 2 and a pink arrow going right; the second has a solid dot at minus 1 and a pink arrow going left',
      `${upper.svg}${arrow([upper.X(2), 74], [upper.X(4) + 20, 74], { stroke: COL.pink, w: 7 })}${ring([upper.X(2), 74], true, COL.pink)}${note(30, 34, 'x &gt; 2', COL.ink, 22, 'start')}`
      + `${lower.svg}${arrow([lower.X(-1), 156], [lower.X(-4) - 14, 156], { stroke: COL.pink, w: 7 })}${ring([lower.X(-1), 156], false, COL.pink)}${note(30, 126, `x &le; ${MINUS}1`, COL.ink, 22, 'start')}`);
  })(),

  'double-inequality': (() => {
    const nl = numberLine({ from: -4, to: 4, y: 110, x0: 30, x1: 280 });
    return fig('A number line from minus four to four with a thick pink bar between minus one and 3, a solid dot at minus one and an open ring at 3',
      `${nl.svg}${line([nl.X(-1), 110], [nl.X(3), 110], { stroke: COL.pink, w: 8 })}${ring([nl.X(-1), 110], false, COL.pink)}${ring([nl.X(3), 110], true, COL.pink)}${note(160, 54, `${MINUS}1 &le; x &lt; 3`, COL.ink, 26)}${note(160, 176, 'x is between the two end values', COL.grey, 14)}`);
  })(),

  'remainder': (() => {
    const group = (x, count, color) => `${rect(x, 60, 56, 56, { fill: 'none', w: 2.5, stroke: color })}${Array.from({ length: count }, (_, i) => dot([x + 16 + (i % 2) * 24, 78 + Math.floor(i / 2) * 24], color, 8)).join('')}`;
    return fig('Fourteen counters shared into groups of four: three full groups of four and two counters left over, shown on their own, called the remainder',
      `${group(22, 4, COL.teal)}${group(88, 4, COL.teal)}${group(154, 4, COL.teal)}${group(236, 2, COL.pink)}${note(260, 140, 'left over', COL.pink, 16)}${note(260, 158, '(remainder)', COL.pink, 15)}${note(100, 140, '3 full groups of 4', COL.teal, 16)}${note(160, 188, '14 &divide; 4', COL.ink, 20)}`);
  })(),
};
