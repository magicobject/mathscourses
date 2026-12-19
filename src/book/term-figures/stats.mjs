// Glossary pictures: probability and statistics. Keys are glossary term ids.
import { COL, FILL, line, polyline, rect, circle, dot, sectorPath, txt, arrow, fig, axes, pt } from './lib.mjs';

const note = (x, y, s, color = COL.ink, size = 15, anchor = 'middle') => txt(x, y, s, { color, size, anchor, halo: false });
const cell = (x, y, w, h, s, { fill = '#fff', size = 17, color = COL.ink } = {}) => `${rect(x, y, w, h, { fill, w: 2 })}${s === '' ? '' : note(x + w / 2, y + h / 2 + size * 0.34, s, color, size)}`;
const bothWays = (p, q, o) => `${arrow(p, q, o)}${arrow(q, p, o)}`;

// Venn diagram: a box for everything, with two overlapping circles A and B.
const BOX = [20, 18, 280, 150];
const CA = [128, 92];
const CB = [192, 92];
const RADIUS = 52;
const vennBox = (fill) => rect(...BOX, { fill, w: 3 });
const vennCircles = (fillA, fillB) => `${circle(CA, RADIUS, { fill: fillA, w: 3 })}${circle(CB, RADIUS, { fill: fillB, w: 3 })}`;
const universeName = note(BOX[0] + 10, BOX[1] + 20, 'U', COL.grey, 16, 'start');
const vennNames = `${note(CA[0] - 30, 38, 'A', COL.navy, 20)}${note(CB[0] + 30, 38, 'B', COL.navy, 20)}${universeName}`;
const caption = (s) => note(160, 190, s, COL.grey, 15);

// Scatter graph: ten points rising from lower left to upper right with a little scatter.
const SCATTER = [[1, 1.4], [1.5, 2.5], [2, 1.9], [2.6, 3.4], [3, 2.9], [3.6, 4.2], [4, 3.7], [4.6, 5], [5, 4.5], [5.5, 5.4]];
const scatterAxes = () => axes({ x0: 0, x1: 6.4, y0: 0, y1: 6.4, left: 40, right: 270, top: 22, bottom: 174, labels: false, xName: 'x', yName: 'y' });
const scatterDots = (g) => SCATTER.map(([x, y]) => dot([g.X(x), g.Y(y)])).join('');

// A small panel of dots for the three kinds of correlation.
const correlationPanel = (x, slope, name) => {
  const wobble = [6, -8, 5, -3, 9, -7, 3, -9, 7];
  const spread = [0.1, 0.62, 0.35, 0.9, 0.05, 0.48, 0.78, 0.25, 0.7];
  const dots = wobble.map((w, i) => {
    const t = i / 8;
    const y = slope === 0 ? 62 + spread[i] * 56 : 96 - slope * (t - 0.5) * 70 + w;
    return dot([x + 14 + t * 66, y], COL.pink, 5);
  }).join('');
  return `${rect(x, 34, 94, 120, { fill: '#fff', w: 2, stroke: '#8793a3' })}${dots}${note(x + 47, 176, name, COL.ink, 15)}`;
};

// Time series: twelve values with a repeating rise and fall on a slow upward drift.
const TIME_VALUES = [3, 5, 4, 2, 4, 6, 5, 3, 5, 7, 6, 4];
const timeAxes = () => axes({ x0: 0, x1: 12, y0: 0, y1: 8, left: 40, right: 262, top: 22, bottom: 172, labels: false, xName: 'time', yName: 'value' });
const timePoints = (g) => TIME_VALUES.map((v, i) => [g.X(i + 0.5), g.Y(v)]);

// Histograms sit on one baseline.
const BASE = 160;
const QUARTILE_X = (v) => 24 + v * 4.6;

export const FIGS = {
  'probability': (() => {
    const X = (p) => 36 + p * 248;
    return fig('A horizontal scale from 0 to 1 with marks at 0, one half and 1; the left end is labelled impossible, the middle even chance and the right end certain',
      `${arrow([22, 100], [304, 100], { w: 3.5 })}${[0, 0.5, 1].map((p) => line([X(p), 88], [X(p), 112], { w: 3.5 })).join('')}${note(X(0), 138, '0', COL.ink, 22)}${note(X(0.5), 138, '1/2', COL.ink, 22)}${note(X(1), 138, '1', COL.ink, 22)}${note(X(0), 70, 'impossible', COL.pink, 16, 'start')}${note(X(0.5), 50, 'even chance', COL.teal, 16)}${note(X(1) + 10, 70, 'certain', COL.pink, 16, 'end')}${note(X(0.25), 176, 'unlikely', COL.grey, 15)}${note(X(0.75), 176, 'likely', COL.grey, 15)}`);
  })(),

  'tree-diagram': (() => {
    const root = [28, 98];
    const middle = [[128, 52], [128, 144]];
    const ends = [[232, 26], [232, 78], [232, 118], [232, 170]];
    const branch = (from, to, text, above) => `${line(from, to, { w: 3 })}${note((from[0] + to[0]) / 2 - 8, (from[1] + to[1]) / 2 + (above ? -8 : 18), text, COL.pink, 16)}`;
    return fig('A tree diagram: a first pair of branches labelled p and 1 minus p, and from the end of each a second pair of branches labelled q and 1 minus q, giving four ends',
      `${branch(root, middle[0], 'p', true)}${branch(root, middle[1], '1 &minus; p', false)}${branch(middle[0], ends[0], 'q', true)}${branch(middle[0], ends[1], '1 &minus; q', false)}${branch(middle[1], ends[2], 'q', true)}${branch(middle[1], ends[3], '1 &minus; q', false)}${[root, ...middle, ...ends].map((p) => dot(p, COL.navy, 5.5)).join('')}${note(246, 100, 'multiply', COL.grey, 14, 'start')}${note(246, 118, 'along the', COL.grey, 14, 'start')}${note(246, 136, 'branches', COL.grey, 14, 'start')}`);
  })(),

  'venn-diagram': fig('A rectangle for everything with two overlapping circles labelled A and B, giving four regions: only A, both in the lens-shaped overlap, only B, and neither',
    `${vennBox('#fff')}${circle(CA, RADIUS, { fill: FILL.blue, stroke: 'none', w: 0 })}${circle(CB, RADIUS, { fill: FILL.green, stroke: 'none', w: 0 })}<clipPath id="vennLensA"><circle cx="${CA[0]}" cy="${CA[1]}" r="${RADIUS}"/></clipPath><circle cx="${CB[0]}" cy="${CB[1]}" r="${RADIUS}" fill="#ad1f5c" fill-opacity="0.3" clip-path="url(#vennLensA)"/>${circle(CA, RADIUS, { fill: 'none', w: 3 })}${circle(CB, RADIUS, { fill: 'none', w: 3 })}${vennNames}${caption('four regions: A only, both, B only, neither')}`),

  'universal-set': fig('A rectangle labelled U containing two circles A and B; the whole rectangle is shaded to show it is the universal set, everything being considered',
    `${vennBox(FILL.orange)}${vennCircles('#fff', '#fff')}${vennNames}${caption('everything being considered')}`),

  'union': fig('Two overlapping circles A and B inside a rectangle, with both circles completely shaded, which is everything in A or B or both',
    `${vennBox('#fff')}${vennCircles(FILL.pink, FILL.pink)}${vennNames}${caption('in A, or in B, or in both')}`),

  'intersection': fig('Two overlapping circles A and B inside a rectangle, with only the lens-shaped overlap shaded, which is everything in both A and B',
    `${vennBox('#fff')}${vennCircles('#fff', '#fff')}<clipPath id="inCircleA"><circle cx="${CA[0]}" cy="${CA[1]}" r="${RADIUS}"/></clipPath><circle cx="${CB[0]}" cy="${CB[1]}" r="${RADIUS}" fill="#ad1f5c" fill-opacity="0.3" clip-path="url(#inCircleA)"/>${circle(CA, RADIUS, { fill: 'none', w: 3 })}${circle(CB, RADIUS, { fill: 'none', w: 3 })}${vennNames}${caption('in A and in B')}`),

  'complement': fig('A rectangle containing a circle A; everything in the rectangle outside the circle is shaded, and the circle itself is left white',
    `${vennBox(FILL.pink)}${circle([160, 92], 54, { fill: '#fff', w: 3 })}${note(160, 100, 'A', COL.navy, 24)}${universeName}${caption('everything not in A')}`),

  'two-way-table': (() => {
    const [x0, y0, w, h] = [40, 30, 62, 30];
    const at = (col, row, s, fill) => cell(x0 + col * w, y0 + row * h, w, h, s, { fill, size: 15 });
    const heads = [[1, 0, 'Cat'], [2, 0, 'Dog'], [3, 0, 'Total'], [0, 1, 'Boys'], [0, 2, 'Girls'], [0, 3, 'Total']].map(([c, r, s]) => at(c, r, s, FILL.blue)).join('');
    const counts = [[1, 1], [2, 1], [1, 2], [2, 2]].map(([c, r]) => at(c, r, '', '#fff')).join('');
    const totals = [[3, 1], [3, 2], [1, 3], [2, 3]].map(([c, r]) => at(c, r, '', FILL.green)).join('');
    return fig('A table with two headings across the top, a heading down the side, and rows and columns of totals; each empty cell counts the items that have both a row property and a column property',
      `${at(0, 0, '', FILL.blue)}${heads}${counts}${totals}${at(3, 3, '', FILL.orange)}${caption('rows and columns add up to the totals')}`);
  })(),

  'sample-space': (() => {
    const [x0, y0, size] = [86, 24, 23];
    const numbers = [1, 2, 3, 4, 5, 6];
    const grid = numbers.map((r) => numbers.map((c) => cell(x0 + c * size, y0 + r * size, size, size, String(r + c), { size: 13, fill: r + c === 7 ? FILL.pink : '#fff' })).join('')).join('');
    const heads = numbers.map((n) => `${note(x0 + n * size + size / 2, y0 + size - 6, String(n), COL.pink, 15)}${note(x0 + size / 2 + 2, y0 + n * size + size / 2 + 5, String(n), COL.pink, 15)}`).join('');
    return fig('A six by six grid showing every outcome of adding two dice, with the numbers 1 to 6 along the top and down the side; the cells showing one particular total are shaded along a diagonal',
      `${grid}${heads}`);
  })(),

  'scatter-graph': (() => {
    const g = scatterAxes();
    return fig('A graph with a horizontal axis and a vertical axis and ten dots, each dot showing one person or thing measured on both axes',
      `${g.svg}${scatterDots(g)}`);
  })(),

  'correlation': fig('Three boxes of dots: on the left dots rising from lower left to upper right, in the middle dots scattered with no pattern, and on the right dots falling from upper left to lower right',
    `${correlationPanel(10, 1, 'positive')}${correlationPanel(113, 0, 'none')}${correlationPanel(216, -1, 'negative')}`),

  'line-of-best-fit': (() => {
    const g = scatterAxes();
    return fig('A scatter graph of ten dots rising to the right with one straight line drawn through the middle of them so that about as many dots are above it as below it',
      `${g.svg}${line([g.X(0.4), g.Y(0.9)], [g.X(6), g.Y(5.8)], { stroke: COL.teal, w: 3.5 })}${scatterDots(g)}`);
  })(),

  'outlier': (() => {
    const g = scatterAxes();
    const odd = [g.X(2), g.Y(5.6)];
    return fig('A scatter graph of dots rising in a band from lower left to upper right with one dot circled that sits far away from all the others',
      `${g.svg}${scatterDots(g)}${dot(odd, COL.orange, 6)}${circle(odd, 14, { fill: 'none', stroke: COL.orange, w: 3 })}${note(odd[0] + 22, odd[1] - 14, 'far from the rest', COL.orange, 14, 'start')}`);
  })(),

  'pie-chart': (() => {
    const centre = [160, 100];
    let from = 90;
    const body = [[90, 'A', FILL.blue], [180, 'B', FILL.green], [60, 'C', FILL.orange], [30, 'D', FILL.pink]].map(([angle, name, fill]) => {
      const to = from - angle;
      const labelAt = pt(centre[0], centre[1], 52, (from + to) / 2);
      const slice = `${sectorPath(centre, 78, to, from, { fill, stroke: COL.navy, w: 3 })}${note(labelAt[0], labelAt[1] + 6, name, COL.ink, 20)}`;
      from = to;
      return slice;
    }).join('');
    return fig('A circle cut into four labelled slices A, B, C and D of different sizes; the bigger the slice, the bigger the share of the whole',
      `${body}${note(160, 194, 'the whole circle is 360&deg;', COL.grey, 14)}`);
  })(),

  'box-plot': (() => {
    const X = QUARTILE_X;
    const [lowest, lowerQuartile, median, upperQuartile, highest] = [8, 24, 33, 42, 54];
    const y = 82;
    return fig('A box and whisker diagram on a number line: a box from the lower quartile to the upper quartile with a line inside it at the median, and thin whiskers out to the lowest and highest values',
      `${arrow([16, 150], [308, 150], { w: 2.5 })}${line([X(lowest), y + 15], [X(lowerQuartile), y + 15], { w: 3.5 })}${line([X(upperQuartile), y + 15], [X(highest), y + 15], { w: 3.5 })}${rect(X(lowerQuartile), y, X(upperQuartile) - X(lowerQuartile), 30, { fill: FILL.blue, w: 3.5 })}${line([X(median), y], [X(median), y + 30], { stroke: COL.pink, w: 5 })}${line([X(lowest), y + 5], [X(lowest), y + 25], { w: 3.5 })}${line([X(highest), y + 5], [X(highest), y + 25], { w: 3.5 })}${note(X(lowest), 66, 'lowest', COL.ink, 14)}${note(X(lowerQuartile), 36, 'lower quartile', COL.ink, 14)}${note(X(median), 138, 'median', COL.pink, 15)}${note(X(upperQuartile), 50, 'upper quartile', COL.ink, 14)}${note(X(highest), 66, 'highest', COL.ink, 14)}`);
  })(),

  'interquartile-range': (() => {
    const X = QUARTILE_X;
    const [lowerQuartile, upperQuartile] = [24, 42];
    return fig('A box from the lower quartile to the upper quartile with a double headed arrow underneath spanning the full width of the box, showing the interquartile range is the length of the box',
      `${rect(X(lowerQuartile), 40, X(upperQuartile) - X(lowerQuartile), 40, { fill: FILL.blue, w: 3.5 })}${line([X(33), 40], [X(33), 80], { stroke: COL.pink, w: 4 })}${line([X(lowerQuartile), 80], [X(lowerQuartile), 110], { w: 2, dash: '4 4' })}${line([X(upperQuartile), 80], [X(upperQuartile), 110], { w: 2, dash: '4 4' })}${bothWays([X(lowerQuartile) + 2, 104], [X(upperQuartile) - 2, 104], { stroke: COL.teal, w: 3 })}${note(X(lowerQuartile) + 12, 140, 'lower quartile', COL.ink, 15, 'end')}${note(X(upperQuartile) - 12, 140, 'upper quartile', COL.ink, 15, 'start')}${note(160, 176, 'upper &minus; lower', COL.teal, 17)}`);
  })(),

  'cumulative-frequency': (() => {
    const g = axes({ x0: 0, x1: 60, y0: 0, y1: 100, left: 44, right: 262, top: 22, bottom: 170, xStep: 10, yStep: 25, labels: false, xName: 'value', yName: 'cumulative' });
    const pts = [[0, 0], [10, 6], [20, 24], [30, 55], [40, 82], [50, 95], [60, 100]].map(([x, y]) => [g.X(x), g.Y(y)]);
    return fig('A graph of a smooth S-shaped curve that starts flat at zero, climbs steeply in the middle and levels off at the top, with a cross marked at each class boundary',
      `${g.svg}${polyline(pts, { stroke: COL.teal, w: 3.5 })}${pts.map((p) => dot(p, COL.pink, 5)).join('')}`);
  })(),

  'histogram': (() => {
    const bars = [[30, 70, 28], [70, 120, 70], [120, 170, 96], [170, 200, 40], [200, 280, 16]];
    return fig('A histogram: touching bars of different widths with no gaps, where the area of each bar and not its height shows the frequency',
      `${arrow([26, BASE], [296, BASE], { w: 2.5 })}${arrow([26, BASE], [26, 20], { w: 2.5 })}${bars.map(([left, right, height]) => rect(left, BASE - height, right - left, height, { fill: FILL.blue, w: 2.5 })).join('')}${note(36, 22, 'frequency density', COL.ink, 14, 'start')}${note(160, 186, 'area of a bar = frequency', COL.pink, 15)}`);
  })(),

  'frequency-density': (() => {
    const [left, width, height] = [90, 130, 80];
    return fig('One bar of a histogram with its width marked along the bottom and its height up the side, and the word frequency written inside it',
      `${rect(left, BASE - height, width, height, { fill: FILL.blue, w: 3 })}${bothWays([left, BASE + 14], [left + width, BASE + 14], { w: 2 })}${note(left + width / 2, BASE + 34, 'class width', COL.teal, 15)}${bothWays([left - 14, BASE], [left - 14, BASE - height], { w: 2 })}${note(left - 22, BASE - height / 2 + 5, 'density', COL.pink, 15, 'end')}${note(left + width / 2, BASE - height / 2 + 6, 'frequency', COL.ink, 20)}`);
  })(),

  'frequency-polygon': (() => {
    const bars = [[40, 90, 40], [90, 140, 80], [140, 190, 110], [190, 240, 70], [240, 290, 30]];
    const tops = bars.map(([left, right, height]) => [(left + right) / 2, BASE - height]);
    return fig('Five touching grey bars of different heights with dots at the middle of each top edge joined by straight lines, forming a polygon, with the line returning to the horizontal axis at both ends',
      `${arrow([30, BASE], [304, BASE], { w: 2.5 })}${bars.map(([left, right, height]) => rect(left, BASE - height, right - left, height, { fill: FILL.grey, w: 1.5, stroke: '#8793a3' })).join('')}${polyline([[40, BASE], ...tops, [290, BASE]], { stroke: COL.pink, w: 3.5 })}${tops.map((p) => dot(p, COL.pink, 5)).join('')}${note(160, 188, 'join the middle of each class', COL.grey, 15)}`);
  })(),

  'class-midpoint': (() => {
    const [left, right, height] = [70, 250, 70];
    const middle = (left + right) / 2;
    return fig('One class drawn as a bar with a dashed line up from its exact middle labelled midpoint, and its lower and upper ends marked at the sides',
      `${rect(left, BASE - height, right - left, height, { fill: FILL.blue, w: 3 })}${line([middle, BASE - height - 20], [middle, BASE], { stroke: COL.pink, w: 3, dash: '6 5' })}${note(middle, BASE - height - 28, 'midpoint', COL.pink, 17)}${note(left, BASE + 22, 'lower', COL.ink, 15)}${note(right, BASE + 22, 'upper', COL.ink, 15)}`);
  })(),

  'stem-and-leaf': (() => {
    const rows = [['1', '2 5 8'], ['2', '0 3 3 7 9'], ['3', '1 4 6'], ['4', '2']];
    return fig('A stem and leaf diagram: a column of stems on the left separated by a vertical line from rows of single digit leaves in order, with a key underneath explaining how to read one entry',
      `${line([86, 40], [86, 150], { w: 3.5 })}${note(70, 30, 'stem', COL.pink, 15, 'end')}${note(102, 30, 'leaf', COL.pink, 15, 'start')}${rows.map(([stem, leaves], i) => `${note(76, 66 + i * 26, stem, COL.ink, 20, 'end')}${note(100, 66 + i * 26, leaves, COL.ink, 20, 'start')}`).join('')}${note(160, 182, 'Key: 2 | 3 means 23', COL.teal, 16)}`);
  })(),

  'time-series': (() => {
    const g = timeAxes();
    const pts = timePoints(g);
    return fig('A graph with time along the bottom and a value up the side; points for each period are joined by straight lines which rise and fall in a repeating up and down pattern',
      `${g.svg}${polyline(pts, { stroke: COL.teal, w: 3 })}${pts.map((p) => dot(p, COL.pink, 5)).join('')}`);
  })(),

  'trend': (() => {
    const g = timeAxes();
    const pts = timePoints(g);
    return fig('A zig zag line of points that rises and falls, with a straight dashed line sloping gently upwards through the middle of it showing the overall direction',
      `${g.svg}${polyline(pts, { stroke: '#8793a3', w: 2.5 })}${pts.map((p) => dot(p, COL.navy, 4)).join('')}${line([g.X(0.5), g.Y(2.8)], [g.X(11.5), g.Y(5.8)], { stroke: COL.pink, w: 4, dash: '8 6' })}`);
  })(),
};
