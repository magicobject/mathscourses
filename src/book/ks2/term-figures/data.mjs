// Glossary diagrams for handling data: charts, graphs, tables and averages.
import {
  INK, BLUE, ORANGE, GREEN, PURPLE, GREY, T_ORANGE, T_GREEN, T_BLUE, T_PURPLE, WHITE,
  fig, text, line, rect, circle, dot, path, arrow,
} from './lib.mjs';

/** One tally group: `count` marks from x, with a slash across a group of five. Returns the marks and the width used. */
function tallyMarks(x, centreY, count) {
  let out = '';
  for (let i = 0; i < Math.min(count, 4); i += 1) out += line(x + i * 7, centreY - 14, x + i * 7, centreY + 14, { width: 3 });
  if (count === 5) out += line(x - 5, centreY + 8, x + 4 * 7 + 5, centreY - 8, { stroke: ORANGE, width: 3 });
  return out;
}

/** The tally marks for a whole number: bundles of five, then the rest. */
function tallyFor(x, centreY, total) {
  let out = '';
  let cursor = x;
  let left = total;
  while (left > 0) {
    const group = Math.min(left, 5);
    out += tallyMarks(cursor, centreY, group);
    cursor += group === 5 ? 40 : group * 7 + 12;
    left -= group;
  }
  return out;
}

/** Bars of different heights shared out into equal bars: the shared height is the mean. */
function meanPicture(label, values, captionLines) {
  const unit = 15;
  const baseY = 150;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const meanY = baseY - mean * unit;
  let out = '';
  values.forEach((v, i) => {
    out += rect(24 + i * 46, baseY - v * unit, 40, v * unit, { fill: T_BLUE })
      + text(44 + i * 46, baseY + 18, String(v), { size: 16 });
  });
  out += line(10, baseY, 310, baseY, { width: 3 });
  out += line(10, meanY, 310, meanY, { stroke: ORANGE, dash: '7 6', width: 3.5 });
  out += text(70, meanY - 10, `mean = ${mean}`, { size: 16, fill: ORANGE });
  out += arrow(172, 110, 212, 110, { stroke: INK, width: 3.5 }) + text(192, 98, 'share', { size: 14 }) + text(192, 134, 'equally', { size: 14 });
  values.forEach((v, i) => {
    out += rect(228 + i * 30, meanY, 26, mean * unit, { fill: T_ORANGE })
      + text(241 + i * 30, baseY + 18, String(mean), { size: 16 });
  });
  captionLines.forEach((words, i) => { out += text(160, captionLines.length > 1 ? 181 + i * 16 : 194, words, { size: 15 }); });
  return fig(label, out);
}

const AXIS_X = 50;
const AXIS_BOTTOM = 150;

export const DATA_FIGURES = {
  'bar-chart': fig(
    'A bar chart with three bars of different lengths standing on a line, a number scale up the side and a name under each bar.',
    [0, 4, 8, 12].map((v) => line(AXIS_X, AXIS_BOTTOM - v * 10, 300, AXIS_BOTTOM - v * 10, { stroke: GREY, width: 1.5 }) + text(AXIS_X - 10, AXIS_BOTTOM - v * 10 + 5, String(v), { size: 14, anchor: 'end' })).join(''),
    [['Cats', 12, T_ORANGE], ['Dogs', 8, T_BLUE], ['Fish', 4, T_GREEN]].map(([name, value, fill], i) => rect(80 + i * 76, AXIS_BOTTOM - value * 10, 52, value * 10, { fill })
      + text(106 + i * 76, 168, name, { size: 16 })).join(''),
    line(AXIS_X, 24, AXIS_X, AXIS_BOTTOM, { width: 4 }), line(AXIS_X, AXIS_BOTTOM, 300, AXIS_BOTTOM, { width: 4 }),
    text(160, 182, 'The longer the bar,', { size: 14 }), text(160, 197, 'the bigger the number.', { size: 14 }),
  ),

  pictogram: fig(
    'A pictogram: rows of small round pictures, a different number in each row, with a key saying how many each picture is worth.',
    [['Cats', 3], ['Dogs', 5], ['Fish', 2]].map(([name, count], i) => text(14, 56 + i * 40, name, { size: 17, anchor: 'start' })
      + Array.from({ length: count }, (_, k) => circle(100 + k * 38, 50 + i * 40, 15, { fill: T_ORANGE, stroke: ORANGE, width: 3.5 })).join('')).join(''),
    line(10, 148, 310, 148, { stroke: GREY, width: 2 }),
    text(14, 178, 'Key:', { size: 16, anchor: 'start' }), circle(80, 172, 13, { fill: T_ORANGE, stroke: ORANGE, width: 3.5 }),
    text(104, 178, '= 4 children', { size: 17, anchor: 'start' }),
  ),

  'tally-chart': fig(
    'A tally chart: a row for each group with marks in bundles of five, each bundle drawn as four lines crossed by a fifth, and a total on the right.',
    text(14, 26, 'Pet', { size: 14, anchor: 'start' }), text(100, 26, 'Tally', { size: 14, anchor: 'start' }), text(305, 26, 'Total', { size: 14, anchor: 'end' }),
    line(10, 34, 310, 34, { stroke: GREY, width: 2 }),
    [['Cats', 13], ['Dogs', 7], ['Fish', 4]].map(([name, total], i) => text(14, 76 + i * 48, name, { size: 17, anchor: 'start' })
      + tallyFor(100, 70 + i * 48, total) + text(305, 76 + i * 48, String(total), { size: 22, anchor: 'end' })
      + line(10, 94 + i * 48, 310, 94 + i * 48, { stroke: GREY, width: 1.5 })).join(''),
  ),

  'line-graph': (() => {
    const px = (hour) => 56 + ((hour - 8) / 8) * 236;
    const py = (degrees) => 150 - degrees * 6;
    const points = [[8, 6], [10, 9], [12, 14], [14, 16], [16, 12]];
    return fig(
      'A line graph: dots joined by straight lines, with times of the day along the bottom and numbers up the side.',
      [0, 5, 10, 15, 20].map((v) => line(56, py(v), 296, py(v), { stroke: GREY, width: 1.5 }) + text(46, py(v) + 5, String(v), { size: 14, anchor: 'end' })).join(''),
      line(56, 26, 56, 150, { width: 4 }), line(56, 150, 296, 150, { width: 4 }),
      path(points.map(([h, t], i) => `${i ? 'L' : 'M'}${px(h).toFixed(1)} ${py(t)}`).join(' '), { stroke: ORANGE, width: 4 }),
      points.map(([h, t]) => dot(px(h), py(t), 6.5, ORANGE)).join(''),
      [8, 10, 12, 14, 16].map((h) => text(px(h), 170, String(h), { size: 14 })).join(''),
      text(176, 194, 'time of day (hours)', { size: 14 }), text(14, 90, 'degrees', { size: 14, rotate: -90 }),
    );
  })(),

  'time-graph': (() => {
    const px = (week) => 56 + (week - 1) * 59;
    const py = (centimetres) => 150 - centimetres * 7.5;
    const points = [[1, 2], [2, 5], [3, 9], [4, 12], [5, 16]];
    return fig(
      'A graph where time goes along the bottom and a measurement goes up the side, with a line of dots rising from left to right.',
      [0, 4, 8, 12, 16].map((v) => line(56, py(v), 296, py(v), { stroke: GREY, width: 1.5 }) + text(46, py(v) + 5, String(v), { size: 14, anchor: 'end' })).join(''),
      line(56, 26, 56, 150, { width: 4 }), line(56, 150, 296, 150, { width: 4 }),
      path(points.map(([w, h], i) => `${i ? 'L' : 'M'}${px(w)} ${py(h)}`).join(' '), { stroke: BLUE, width: 4 }),
      points.map(([w, h]) => dot(px(w), py(h), 6.5, BLUE)).join(''),
      [1, 2, 3, 4, 5].map((w) => text(px(w), 170, String(w), { size: 14 })).join(''),
      text(176, 194, 'time goes along the bottom (weeks)', { size: 14 }), text(14, 90, 'height (cm)', { size: 14, rotate: -90 }),
    );
  })(),

  'two-way-table': fig(
    'A table that sorts children in two ways at once, by pet in the columns and by boy or girl in the rows, with totals at the end of each row and column.',
    [['', 'Cats', 'Dogs', 'Total'], ['Boys', '6', '9', '15'], ['Girls', '8', '7', '15'], ['Total', '14', '16', '30']].map((row, r) => row.map((cell, c) => rect(15 + (c === 0 ? 0 : 80 + (c - 1) * 70), 22 + r * 38, c === 0 ? 80 : 70, 38,
      { fill: r === 0 || c === 0 ? T_PURPLE : (r === 3 || c === 3 ? T_ORANGE : WHITE), width: 2.5 })
      + text((c === 0 ? 55 : 80 + (c - 1) * 70 + 50), 47 + r * 38, cell, { size: c === 0 || r === 0 ? 17 : 22 })).join('')).join(''),
    text(160, 192, 'Sorted two ways at once, with totals.', { size: 15 }),
  ),

  mean: meanPicture(
    'Three bars of different heights, and then the same amount shared out equally into three bars of the same height, with a dashed line at that height.',
    [4, 6, 8], ['(4 + 6 + 8) &#247; 3 = 6'],
  ),

  average: meanPicture(
    'Three bars of different heights, and then the same amount shared out equally into three bars of the same height, with a dashed line at that height.',
    [3, 5, 7], ['One number that stands', 'for the whole set.'],
  ),
};
