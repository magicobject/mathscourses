// Glossary diagrams for statistics: charts, tables, averages and spread (KS3). See kit.mjs for the helpers.
import { figure, line, poly, polyline, rect, circle, dot, text, arrow, sector, pt, path, group, head } from './kit.mjs';

/** A chart's two axes: vertical from (ox, oy) up by height, horizontal right by width, and a baseline. */
const chartAxes = (ox, oy, width, height) => group(arrow(ox, oy, ox, oy - height), arrow(ox, oy, ox + width, oy));

/** A table of rows of text, each cell w by h, starting at (x, y). The first row is a heading; classes by column are optional. */
const table = (x, y, w, h, rows, columnClasses = []) => rows.map((row, r) => row.map((cell, c) => group(
  rect(x + c * w, y + r * h, w, h, r === 0 ? 'fb' : columnClasses[c] || 'fw'), text(x + c * w + w / 2, y + r * h + h / 2 + 5, cell, r === 0 ? 'sm' : 'lg'))));

/** Tally marks: groups of four upright strokes crossed by a fifth, then the leftover strokes. */
const tallyMarks = (x, y, count) => {
  const parts = [];
  let cursor = x;
  for (let left = count; left > 0; left -= 5) {
    const strokes = Math.min(left, 5) === 5 ? 4 : left;
    for (let k = 0; k < strokes; k += 1) parts.push(line(cursor + k * 7, y - 11, cursor + k * 7, y + 11, 'thin'));
    if (left >= 5) parts.push(line(cursor - 4, y + 8, cursor + 4 * 7 - 3, y - 8, 'thin s-hl'));
    cursor += strokes * 7 + 12;
  }
  return parts;
};

const histogram = (ox, oy, heights, width, unit, cls = 'fb') => heights.map((h, i) => rect(ox + i * width, oy - h * unit, width, h * unit, typeof cls === 'function' ? cls(i) : cls));

export const STATS_FIGURES = {
  'bar-chart': figure('A bar chart with four bars of different heights standing on a horizontal line, labelled cat, dog, fish and bird, with numbers up the side',
    chartAxes(50, 160, 240, 140), ...[0, 2, 4, 6, 8, 10].map((v) => group(line(46, 160 - v * 13, 54, 160 - v * 13, 'thin'), text(40, 165 - v * 13, String(v), 'sm', 'end'))),
    ...[['cat', 6], ['dog', 9], ['fish', 3], ['bird', 5]].map(([name, v], i) => group(rect(66 + i * 56, 160 - v * 13, 44, v * 13, ['fb', 'fg', 'fy', 'fp'][i]), text(88 + i * 56, 182, name, 'sm'))), text(190, 24, 'taller bar = bigger number', 'sm')),

  pictogram: figure('A chart with two rows of small circles, three whole circles in one row and two and a half in the other, and a key saying each circle stands for four',
    text(22, 62, 'dogs', 'lg', 'start'), ...[0, 1, 2].map((k) => circle(110 + k * 40, 56, 16, 'fy')), text(22, 122, 'cats', 'lg', 'start'), ...[0, 1].map((k) => circle(110 + k * 40, 116, 16, 'fy')), path('M190 100 A16 16 0 0 0 190 132 Z', 'fy'),
    circle(110, 170, 12, 'fy thin'), text(130, 176, '= 4 pets', 'lg', 'start'), text(250, 176, 'half = 2', 'sm')),

  'pie-chart': figure('A circle cut into three slices from its centre, one taking half the circle and two each taking a quarter, each labelled',
    sector(160, 100, 78, 0, 180, 'fb'), sector(160, 100, 78, 180, 270, 'fg'), sector(160, 100, 78, 270, 360, 'fy'), text(160, 72, 'dogs', 'lg'), text(116, 148, 'cats', 'lg'), text(204, 148, 'fish', 'lg'), text(160, 194, 'the whole circle is 360&deg;', 'sm')),

  'tally-chart': figure('A table with two rows, red and blue, and a column of tally marks in groups of five with a fifth stroke crossing four, and a column with the total for each row',
    rect(20, 26, 280, 36, 'fb'), text(65, 50, 'colour', 'sm'), text(190, 50, 'tally', 'sm'), text(272, 50, 'total', 'sm'),
    rect(20, 62, 280, 44, 'fw'), text(65, 92, 'red', 'lg'), ...tallyMarks(110, 84, 7), text(272, 92, '7', 'lg'), rect(20, 106, 280, 44, 'fw'), text(65, 136, 'blue', 'lg'), ...tallyMarks(110, 128, 12), text(272, 136, '12', 'lg'),
    text(160, 180, 'four strokes, then one across: fives', 'sm')),

  frequency: figure('A table of sports and how many times each was chosen, with the number column picked out as the frequency',
    ...table(40, 36, 120, 36, [['sport', 'frequency'], ['swimming', '7'], ['cycling', '4'], ['running', '9']], [null, 'fy']).flat(), text(160, 22, 'frequency = how many times', 'sm c-hl')),

  'grouped-frequency-table': figure('A table with groups of heights in one column, written with the lowest value included and the highest value not included, and the number in each group in the next column',
    ...table(10, 20, 150, 38, [['height (cm)', 'frequency'], ['140 &le; h &lt; 150', '6'], ['150 &le; h &lt; 160', '11'], ['160 &le; h &lt; 170', '5']], [null, 'fy']).flat(), text(160, 194, 'each row is a class', 'sm')),

  'class-interval': figure('A number line from ten to thirty with two stretches, one from ten to twenty with a filled dot at ten and an empty circle at twenty, and the next from twenty to thirty with a filled dot at twenty, so no value is in both or neither',
    line(30, 110, 290, 110, 'thin'), ...[10, 20, 30].map((v) => group(line(40 + (v - 10) * 12, 102, 40 + (v - 10) * 12, 118, 'thin'), text(40 + (v - 10) * 12, 142, String(v), 'lg'))),
    line(40, 90, 160, 90, 's-teal bold'), line(160, 90, 280, 90, 's-plum bold'), dot(40, 90, 7, 'f-teal'), `<circle class="tf-ln fw s-teal" cx="160" cy="90" r="7"/>`, dot(160, 90, 7, 'f-plum'),
    text(100, 70, '10 &le; x &lt; 20', 'sm c-teal'), text(220, 70, '20 &le; x &lt; 30', 'sm c-plum'), text(160, 180, 'no gaps and no overlaps', 'sm')),

  'frequency-polygon': figure('A chart with pale bars standing side by side, and dots above the middle of each bar joined by straight lines',
    chartAxes(40, 160, 250, 140), ...histogram(50, 160, [3, 7, 10, 6, 2], 46, 12, 'fb'), polyline([[73, 124], [119, 76], [165, 40], [211, 88], [257, 136]], 's-hl bold'), ...[[73, 124], [119, 76], [165, 40], [211, 88], [257, 136]].map(([x, y]) => dot(x, y, 6, 'f-hl')),
    text(165, 188, 'points at the middle of each class', 'sm')),

  'modal-class': figure('A chart with five bars side by side where the tallest bar is coloured and picked out',
    chartAxes(40, 160, 250, 140), ...histogram(50, 160, [3, 7, 10, 6, 2], 46, 12, (i) => (i === 2 ? 'fy' : 'fb')), rect(142, 40, 46, 120, 's-hl bold'), text(165, 28, 'modal class', 'lg c-hl'), text(165, 188, 'the tallest bar: the biggest frequency', 'sm')),

  mean: figure('Three bars of different heights with a dashed level line across them, and a curved arrow carrying the extra part of the tall bar to fill the short bar until all three reach the line',
    line(30, 170, 290, 170), rect(50, 114, 56, 56, 'fb'), rect(130, 86, 56, 84, 'fb'), rect(210, 58, 56, 112, 'fb'), line(30, 86, 290, 86, 's-teal dash bold'), rect(210, 58, 56, 28, 'fy s-hl'), rect(50, 86, 56, 28, 'fw s-hl dash'),
    path('M236 50 Q160 10 78 80', 's-hl'), head(78, 80, 135, 'k-hl'), text(160, 192, 'share out equally: the level is the mean', 'sm'), text(278, 82, 'mean', 'sm c-teal', 'start')),

  median: figure('Five number cards in order from smallest to biggest, with the one in the middle coloured and the words smallest, middle and biggest under the cards',
    ...[1, 4, 6, 9, 13].map((v, i) => group(rect(24 + i * 56, 66, 48, 56, i === 2 ? 'fy s-hl' : 'fb'), text(48 + i * 56, 102, String(v), 'xl'))), text(48, 150, 'smallest', 'sm'), text(160, 150, 'middle', 'lg c-hl'), text(272, 150, 'biggest', 'sm'), text(160, 40, 'put them in order first', 'sm'), text(160, 190, 'median = the middle value', 'sm')),

  mode: figure('A chart of stacked dots above a number line, with one tall stack of dots above one number and shorter stacks above others, the tallest stack picked out',
    line(30, 160, 290, 160), ...[[2, 1], [3, 4], [5, 2], [7, 1]].map(([v, n]) => group(line(30 + v * 34, 152, 30 + v * 34, 168, 'thin'), text(30 + v * 34, 188, String(v), 'sm'), ...Array.from({ length: n }, (_, k) => dot(30 + v * 34, 140 - k * 22, 9, v === 3 ? 'f-hl' : 'f-blue')))),
    text(160, 24, 'the tallest stack is the mode', 'sm')),

  range: figure('A number line with a dot at the smallest value and a dot at the biggest value, joined by a double headed arrow above the line, with the dots between them in grey',
    line(20, 130, 300, 130), ...[1, 4, 6, 9, 20].map((v) => dot(30 + v * 12, 130, 8, v === 1 || v === 20 ? 'f-hl' : 'f-blue')), arrow(42, 90, 270, 90, 's-teal', true), text(167, 72, 'range = biggest &minus; smallest', 'lg c-teal'),
    text(42, 166, 'smallest', 'sm c-hl'), text(270, 166, 'biggest', 'sm c-hl')),

  spread: figure('Two number lines of dots, the top with dots bunched close together and the bottom with dots spread far apart, labelled small spread and big spread',
    line(20, 70, 300, 70), ...[0, 1, 2, 3, 4, 5, 6].map((k) => dot(112 + k * 16, 70, 7, 'f-blue')), text(160, 30, 'small spread', 'lg c-teal'),
    line(20, 150, 300, 150), ...[34, 80, 128, 170, 222, 276].map((x) => dot(x, 150, 8, 'f-hl')), text(160, 112, 'big spread', 'lg c-hl'), text(160, 190, 'how far apart the values are', 'sm')),

  'discrete-data': figure('A number line with separate dots on the whole numbers only, and the gaps between them marked as having no values',
    line(30, 100, 290, 100, 'thin'), ...[0, 1, 2, 3, 4, 5].map((v) => group(dot(50 + v * 44, 100, 9, 'f-blue'), text(50 + v * 44, 136, String(v), 'lg'))), text(94, 76, 'no 0.5', 'sm c-hl'), line(94, 82, 94, 92, 's-hl dash thin'),
    text(160, 36, 'goals in a match: counted', 'lg'), text(160, 176, 'only certain separate values', 'sm')),

  'continuous-data': figure('A number line with a thick unbroken stretch along it, with a ruler shape above, showing that every value in between is possible',
    rect(30, 34, 260, 26, 'fy thin'), ...Array.from({ length: 27 }, (_, k) => line(30 + k * 10, 34, 30 + k * 10, k % 5 === 0 ? 50 : 43, 'thin')), line(30, 120, 290, 120, 'thin'), line(60, 120, 250, 120, 's-blue bold'), dot(150, 120, 9, 'f-hl'),
    text(160, 98, 'a height: any value in between', 'lg'), text(160, 168, 'measured, so values run on smoothly', 'sm')),
};
