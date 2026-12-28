// Glossary diagrams for coordinates, graphs, number lines and inequalities (KS3). See kit.mjs for the helpers.
import { figure, line, poly, polyline, rect, circle, dot, text, arrow, tick, head, pt, path, axes, group, minus } from './kit.mjs';

const smooth = (fn, from, to, steps, X, Y) => {
  const points = [];
  for (let k = 0; k <= steps; k += 1) { const x = from + ((to - from) * k) / steps; points.push([X(x), Y(fn(x))]); }
  return points;
};
const curve = (points, cls) => polyline(points, cls);

// Axes without numbers, from (ox, oy): x runs right to ox + width, y runs up to oy - height.
const bareAxes = (ox, oy, width, height, xName = '', yName = '') => group(
  arrow(ox, oy, ox + width, oy), arrow(ox, oy, ox, oy - height), xName ? text(ox + width, oy - 10, xName, 'sm', 'end') : '', yName ? text(ox + 10, Math.max(oy - height + 6, 20), yName, 'sm', 'start') : '');

// A number line from x1 to x2 at height y, with a tick and label at each [x, label].
const lineWith = (x1, x2, y, ticks) => group(arrow(x1, y, x2, y, '', true), ticks.map(([x, label]) => group(line(x, y - 7, x, y + 7, 'thin'), label === '' ? '' : text(x, y + 26, label, 'sm'))));

const scatterPoints = [[1, 2.1], [2, 2.9], [3, 3.4], [4, 4.7], [5, 4.9], [6, 6.1], [7, 6.7], [8, 7.8], [9, 8.4]];
const SX = (x) => 52 + x * 22;
const SY = (y) => 166 - y * 15;
const scatterDots = (points = scatterPoints) => points.map(([x, y]) => dot(SX(x), SY(y), 5, 'f-blue'));
const fitLine = (from, to, cls) => line(SX(from), SY(0.78 * from + 1.3), SX(to), SY(0.78 * to + 1.3), cls);

export const GRAPH_FIGURES = {
  coordinates: figure('A grid with two axes and a point marked P, with dashed lines running from P down to the horizontal axis and across to the vertical axis',
    axes({ ox: 50, oy: 150, unit: 30, maxX: 7, maxY: 4 }), line(50, 60, 170, 60, 's-hl dash thin'), line(170, 60, 170, 150, 's-hl dash thin'), dot(170, 60, 7, 'f-hl'),
    text(182, 52, 'P', 'lg c-hl', 'start'), text(110, 52, 'across', 'sm c-hl'), text(232, 108, 'then up', 'sm c-hl'), text(160, 196, 'P = (across, up)', 'sm')),

  origin: figure('A grid with two axes crossing, and the crossing point marked with a large dot',
    axes({ ox: 160, oy: 94, unit: 25, minX: -5, maxX: 5, minY: -3, maxY: 3, labels: false }), dot(160, 94, 8, 'f-hl'), text(176, 118, 'origin (0, 0)', 'lg c-hl', 'start'), text(160, 196, 'where the axes cross', 'sm')),

  quadrant: figure('A grid split by its two axes into four regions, each labelled with the signs of the x and y numbers inside it',
    `<rect class="fb" x="160" y="14" width="130" height="86"/><rect class="fg" x="30" y="14" width="130" height="86"/><rect class="fy" x="30" y="100" width="130" height="86"/><rect class="fp" x="160" y="100" width="130" height="86"/>`,
    arrow(30, 100, 302, 100), arrow(160, 186, 160, 8),
    text(225, 52, '1st', 'lg'), text(225, 74, '(+, +)', 'sm'), text(95, 52, '2nd', 'lg'), text(95, 74, '(&minus;, +)', 'sm'),
    text(95, 138, '3rd', 'lg'), text(95, 160, '(&minus;, &minus;)', 'sm'), text(225, 138, '4th', 'lg'), text(225, 160, '(+, &minus;)', 'sm')),

  midpoint: figure('A grid with a line segment from point A to point B, with its middle point M marked and equal marks on both halves',
    axes({ ox: 40, oy: 170, unit: 30, maxX: 8, maxY: 5, labels: false }), line(70, 140, 250, 20, 's-blue bold'), tick(70, 140, 160, 80, 2), tick(160, 80, 250, 20, 2),
    dot(70, 140, 6, 'fi'), dot(250, 20, 6, 'fi'), dot(160, 80, 7, 'f-hl'), text(58, 160, 'A', 'lg'), text(266, 26, 'B', 'lg'), text(176, 98, 'M', 'lg c-hl', 'start'), text(160, 196, 'halfway between A and B', 'sm')),

  gradient: figure('A rising straight line with a right-angled step drawn under it, the flat side of the step labelled run and the upright side labelled rise',
    bareAxes(30, 170, 270, 150, 'x', 'y'), line(40, 160, 290, 40, 's-blue bold'), line(110, 126.4, 230, 126.4, 's-teal bold'), line(230, 126.4, 230, 68.8, 's-hl bold'),
    text(170, 148, 'run', 'lg c-teal'), text(244, 102, 'rise', 'lg c-hl', 'start'), text(160, 196, 'gradient = rise &divide; run', 'lg')),

  'y-intercept': figure('A rising straight line crossing the vertical axis, with the crossing point marked with a large dot',
    axes({ ox: 110, oy: 150, unit: 32, minX: -3, maxX: 5, minY: -1, maxY: 4, labels: false }), line(30, 166, 180, 16, 's-blue bold'), dot(110, 86, 7, 'f-hl'), text(124, 112, 'y-intercept', 'lg c-hl', 'start')),

  'linear-function': figure('A straight line on a grid with dots at some of the points it passes through, and the general rule for a straight line written below',
    axes({ ox: 50, oy: 165, unit: 35, maxX: 6, maxY: 4, labels: false }), line(50, 130, 260, 25, 's-blue bold'), ...[0, 2, 4, 6].map((x) => dot(50 + x * 35, 130 - x * 17.5, 5.5, 'f-hl')),
    text(160, 196, 'y = mx + c', 'lg')),

  parabola: figure('A smooth U shaped curve with its lowest point marked and a dashed line of symmetry down the middle',
    bareAxes(30, 150, 270, 130), curve(smooth((x) => x * x, -3, 3, 60, (x) => 160 + 36 * x, (y) => 150 - 11 * y), 's-blue bold'), line(160, 28, 160, 150, 's-hl dash thin'),
    dot(160, 150, 7, 'f-hl'), text(172, 172, 'turning point', 'sm c-hl', 'start'), text(172, 36, 'symmetry', 'sm c-hl', 'start'), text(160, 196, 'a parabola', 'lg')),

  quadratic: figure('Two curves on one pair of axes, a U shape above the horizontal axis and an upside down U below it',
    bareAxes(30, 100, 270, 80), arrow(160, 180, 160, 14), curve(smooth((x) => x * x + 1, -2.3, 2.3, 40, (x) => 160 + 40 * x, (y) => 100 - 10 * y), 's-blue bold'),
    curve(smooth((x) => -x * x - 1, -2.3, 2.3, 40, (x) => 160 + 40 * x, (y) => 100 - 10 * y), 's-plum bold'), text(262, 44, 'U shape', 'sm c-blue', 'start'), text(262, 164, 'n shape', 'sm c-plum', 'start'), text(160, 195, 'highest power of x is 2', 'sm')),

  'turning-point': figure('A wavy curve that rises to a peak and then falls to a dip, with the peak and the dip each marked with a large dot',
    curve(smooth((x) => Math.sin(x), 0.1, 6.2, 80, (x) => 30 + 42 * x, (y) => 100 - 55 * y), 's-blue bold'), dot(30 + 42 * (Math.PI / 2), 45, 7, 'f-hl'), dot(30 + 42 * (3 * Math.PI / 2), 155, 7, 'f-hl'),
    text(30 + 42 * (Math.PI / 2), 28, 'maximum', 'lg c-hl'), text(30 + 42 * (3 * Math.PI / 2), 184, 'minimum', 'lg c-hl')),

  root: figure('A U shaped curve that dips below the horizontal axis and crosses it at two points, each marked with a large dot',
    bareAxes(20, 100, 290, 90), arrow(160, 172, 160, 8), curve(smooth((x) => x * x - 4, -3.1, 3.1, 60, (x) => 160 + 40 * x, (y) => 100 - 16 * y), 's-blue bold'),
    dot(80, 100, 7, 'f-hl'), dot(240, 100, 7, 'f-hl'), text(58, 124, 'root', 'lg c-hl'), text(262, 124, 'root', 'lg c-hl'), text(160, 196, 'where the curve crosses the x-axis', 'sm')),

  exponential: figure('A curve that starts very flat, then climbs steeper and steeper to the right',
    bareAxes(40, 170, 260, 150), curve(smooth((x) => 2 ** x, -1, 4.1, 60, (x) => 80 + 50 * x, (y) => 170 - 9 * y), 's-blue bold'),
    text(112, 128, 'slow at first', 'sm'), text(190, 70, 'then very steep', 'sm', 'end'), text(236, 196, 'y = 2<tspan class="sup" dy="-8">x</tspan>', 'lg c-blue')),

  'inverse-proportion': figure('A smooth curve that falls steeply and then flattens out, getting close to both axes without touching them',
    bareAxes(40, 170, 260, 150, 'x', 'y'), curve(smooth((x) => 12 / x, 1, 12, 80, (x) => 40 + 20 * x, (y) => 170 - 11 * y), 's-blue bold'),
    text(180, 80, 'one goes up,', 'sm', 'start'), text(180, 100, 'the other goes down', 'sm', 'start')),

  'direct-proportion': figure('A straight line starting at the corner where the axes meet, with a point on the line and a second point at double the distance across, which is also at double the height',
    bareAxes(50, 165, 250, 140), line(50, 165, 290, 45, 's-blue bold'), dot(50, 165, 5, 'f-hl'), line(110, 165, 110, 135, 's-teal dash'), line(170, 165, 170, 105, 's-teal dash'),
    dot(110, 135, 5.5, 'f-hl'), dot(170, 105, 5.5, 'f-hl'), text(110, 185, 'x', 'lg'), text(170, 185, '2x', 'lg'), text(36, 140, 'y', 'lg', 'end'), text(36, 110, '2y', 'lg', 'end')),

  'constant-of-proportionality': figure('A small table with three rows of pairs of numbers and a third column showing that dividing the second number by the first gives the same answer every time',
    ...(() => {
      const rows = [['x', 'y', 'y &divide; x'], ['2', '6', '3'], ['4', '12', '3'], ['5', '15', '3']];
      const cells = [];
      rows.forEach((row, r) => row.forEach((cell, c) => { cells.push(rect(30 + c * 86, 24 + r * 36, 86, 36, r === 0 ? 'fb' : c === 2 ? 'fy' : 'fw')); cells.push(text(30 + c * 86 + 43, 24 + r * 36 + 24, cell, r === 0 || c === 2 ? 'lg c-hl' : 'lg')); }));
      return [cells.join(''), text(160, 190, 'the same every time: that number is k', 'sm')];
    })()),

  'conversion-graph': figure('A rising straight line from the corner of two axes, with an arrow going up from the horizontal axis to the line and then across to the vertical axis',
    bareAxes(50, 165, 240, 145, 'miles', 'km'), line(50, 165, 270, 45, 's-blue bold'), line(150, 165, 150, 110, 's-hl dash'), arrow(150, 110, 52, 110, 's-hl dash'), dot(150, 165, 5.5, 'f-hl'),
    text(160, 190, 'read up to the line, then across', 'sm c-hl')),

  'distance-time-graph': figure('A journey graph with distance up and time along: a steep rising part, then a flat part, then a gentler rising part',
    bareAxes(40, 165, 260, 150, 'time', 'distance'), polyline([[40, 165], [110, 70], [170, 70], [270, 40]], 's-blue bold'),
    text(90, 132, 'fast', 'lg c-hl', 'start'), text(140, 58, 'stopped', 'lg c-hl'), text(228, 82, 'slower', 'lg c-hl')),

  'rate-of-change': figure('Two straight lines rising from the corner of two axes, a steep one and a gentle one, each with a step of the same width drawn under it',
    bareAxes(40, 165, 260, 145, 'time', 'amount'), line(40, 165, 190, 35, 's-blue bold'), line(40, 165, 290, 100, 's-plum bold'),
    line(110, 104.3, 150, 104.3, 's-teal bold'), line(150, 104.3, 150, 69.7, 's-hl bold'), line(110, 146.8, 150, 146.8, 's-teal bold'), line(150, 146.8, 150, 136.4, 's-plum bold'),
    text(160, 96, 'big change', 'sm c-hl', 'start'), text(220, 144, 'small', 'sm c-plum'), text(220, 159, 'change', 'sm c-plum'), text(130, 180, 'same step', 'sm c-teal'),
    text(160, 196, 'change in amount for each step of time', 'sm')),

  'piece-wise-graph': figure('A graph made of two straight pieces: a flat piece first, then a rising piece that starts where the flat one ends',
    bareAxes(40, 165, 260, 145, 'x', 'y'), line(40, 125, 130, 125, 's-hl bold'), line(130, 125, 280, 45, 's-blue bold'), dot(130, 125, 6, 'fi'),
    text(85, 108, 'piece 1', 'sm c-hl'), text(228, 112, 'piece 2', 'sm c-blue'), text(160, 192, 'each piece has its own rule', 'sm')),

  'line-graph': figure('A graph with a line joining dots that rise and then fall as time goes along',
    bareAxes(40, 165, 260, 145, 'time'), polyline([[70, 128], [110, 98], [150, 62], [190, 52], [230, 82], [270, 130]], 's-blue bold'),
    ...[[70, 128], [110, 98], [150, 62], [190, 52], [230, 82], [270, 130]].map(([x, y]) => dot(x, y, 6, 'f-hl')), text(160, 194, 'how something changes over time', 'sm')),

  'scatter-graph': figure('A graph with a cloud of dots rising from the lower left towards the upper right',
    bareAxes(40, 170, 260, 150, 'first measure', 'second'), ...scatterPoints.map(([x, y]) => dot(SX(x), SY(y), 5.5, 'f-blue')), text(160, 196, 'each dot is one pair of values', 'sm')),

  correlation: figure('Three small graphs side by side: dots rising to the right, dots falling to the right, and dots scattered with no pattern',
    ...[[10, [[1, 1.2], [2, 2.4], [3, 2.9], [4, 4.1], [5, 4.6], [6, 5.8]], 'positive'], [112, [[1, 5.8], [2, 4.9], [3, 4.4], [4, 3.1], [5, 2.5], [6, 1.2]], 'negative'], [214, [[1, 3.2], [2, 5.4], [3, 1.6], [4, 4.8], [5, 2.2], [6, 4.1]], 'none']].map(([x0, pts, name]) => group(
      arrow(x0, 140, x0 + 92, 140), arrow(x0, 140, x0, 24), pts.map(([x, y]) => dot(x0 + 8 + x * 13, 140 - y * 16, 4.5, 'f-blue')), text(x0 + 46, 168, name, 'lg'))),
    text(160, 194, 'the link between two sets of data', 'sm')),

  'line-of-best-fit': figure('A cloud of dots rising to the right with a straight line drawn through the middle of them, close to as many dots above as below',
    bareAxes(40, 170, 260, 150), fitLine(0.5, 9.4, 's-hl bold'), ...scatterPoints.map(([x, y]) => dot(SX(x), SY(y), 5.5, 'f-blue')), text(160, 196, 'about as many dots above as below', 'sm')),

  interpolation: figure('A cloud of dots with a line through them, a shaded band marking where the dots are, and a point on the line inside that band',
    `<rect class="fy" x="${SX(1) - 10}" y="14" width="${SX(9) - SX(1) + 20}" height="156"/>`, bareAxes(40, 170, 260, 150), ...scatterPoints.map(([x, y]) => dot(SX(x), SY(y), 5, 'f-blue')),
    fitLine(0.5, 9.4, 's-hl bold'), line(SX(5.5), SY(0.78 * 5.5 + 1.3), SX(5.5), 170, 'dash thin'), dot(SX(5.5), SY(0.78 * 5.5 + 1.3), 7, 'fi'), text(SX(5.5) + 10, 150, 'estimate', 'lg', 'start'), text(160, 196, 'inside the data: usually reliable', 'sm')),

  extrapolation: figure('A cloud of dots with a solid line through them that carries on as a dashed line beyond the last dot, ending at a question mark point',
    bareAxes(40, 170, 220, 150), ...scatterPoints.slice(0, 6).map(([x, y]) => dot(SX(x), SY(y), 5, 'f-blue')), fitLine(0.5, 6.4, 's-hl bold'), line(SX(6.4), SY(0.78 * 6.4 + 1.3), SX(10), SY(0.78 * 10 + 1.3), 's-hl dash bold'),
    dot(SX(10), SY(0.78 * 10 + 1.3), 7, 'fw'), text(SX(10) - 4, SY(0.78 * 10 + 1.3) - 14, '?', 'lg c-hl'), text(160, 196, 'beyond the data: the pattern may change', 'sm')),

  outlier: figure('A row of dots on a number line with five dots bunched together on the left and one dot far away on the right, circled with a dashed ring',
    line(20, 130, 300, 130), ...[5, 6, 7, 31].map((v) => line(30 + 8 * v, 124, 30 + 8 * v, 136, 'thin')), dot(70, 120, 4.5, 'f-blue'), dot(78, 120, 4.5, 'f-blue'), dot(78, 110, 4.5, 'f-blue'), dot(86, 120, 4.5, 'f-blue'),
    dot(278, 120, 4.5, 'f-blue'), circle(278, 120, 14, 's-hl dash thin'), text(75, 160, 'main group', 'lg'), text(278, 82, 'outlier', 'lg c-hl')),

  'simultaneous-equations': figure('Two straight lines on a grid that cross at one point, which is marked with a large dot',
    axes({ ox: 40, oy: 170, unit: 30, maxX: 8, maxY: 5, labels: false }), line(40, 140, 250, 20, 's-blue bold'), line(70, 30, 250, 150, 's-plum bold'), dot(160, 77, 8, 'f-hl'),
    text(258, 24, 'line 1', 'sm c-blue', 'start'), text(258, 154, 'line 2', 'sm c-plum', 'start'), text(178, 81, 'solution', 'lg c-hl', 'start'), text(160, 196, 'true for both: where the lines cross', 'sm')),

  inequality: figure('Two number lines from zero to six: the top one has an empty circle at three with an arrow pointing right, and the bottom one has a filled circle at three with an arrow pointing left',
    lineWith(30, 296, 62, [0, 1, 2, 3, 4, 5, 6].map((v) => [40 + 40 * v, String(v)])), line(160, 62, 290, 62, 's-hl bold'), head(292, 62, 0, 'k-hl', 14), `<circle class="tf-ln fw s-hl" cx="160" cy="62" r="8"/>`, text(160, 30, 'x &gt; 3', 'lg c-hl'),
    lineWith(30, 296, 148, [0, 1, 2, 3, 4, 5, 6].map((v) => [40 + 40 * v, String(v)])), line(40, 148, 160, 148, 's-teal bold'), head(32, 148, 180, 'k-teal', 14), dot(160, 148, 8, 'f-teal'), text(160, 116, 'x &le; 3', 'lg c-teal')),

  'negative-number': figure('A number line running from below zero to above zero with the part left of zero highlighted and one negative number marked with a dot',
    lineWith(20, 300, 100, [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => [160 + 30 * v, minus(v)])), line(40, 100, 160, 100, 's-hl bold'), dot(100, 100, 8, 'f-hl'), text(100, 70, 'a negative number', 'sm c-hl'),
    text(90, 150, 'less than zero', 'lg c-hl'), text(160, 192, 'left of zero', 'sm')),

  integer: figure('A number line with dots on the whole numbers and a hollow marker between two of them, labelled as not a whole number',
    lineWith(20, 300, 110, [-3, -2, -1, 0, 1, 2, 3].map((v) => [160 + 40 * v, minus(v)])), ...[-3, -2, -1, 0, 1, 2, 3].map((v) => dot(160 + 40 * v, 110, 7, 'f-hl')),
    `<circle class="tf-ln fw s-plum" cx="220" cy="110" r="8"/>`, text(220, 80, '1.5', 'lg c-plum'), text(220, 62, 'not an integer', 'sm c-plum'), text(160, 192, 'whole numbers, positive, negative or zero', 'sm')),

  'error-interval': figure('A number line with a shaded stretch between a filled dot on the left and an empty circle on the right, and a rounded value marked inside the stretch',
    line(30, 110, 290, 110), rect(70, 100, 180, 20, 'fy'), line(30, 110, 290, 110, 'thin'), dot(70, 110, 8, 'f-hl'), `<circle class="tf-ln fw s-hl" cx="250" cy="110" r="8"/>`,
    line(160, 86, 160, 134, 's-teal bold'), text(160, 74, 'rounded value', 'lg c-teal'), text(70, 156, 'lower bound', 'sm', 'middle'), text(70, 176, 'included', 'sm c-hl'), text(250, 156, 'upper bound', 'sm'), text(250, 176, 'not included', 'sm c-hl'), text(160, 30, 'a &le; x &lt; b', 'lg')),
};
