// Figures for the "Diagrams for one variable" topic page (src/pages/courses/a-level-statistics/single-variable.html).
// Every figure is drawn from its data by src/book/stats/figure-lib.mjs, so a bar, a point or a box cannot disagree with
// the working on the page. The figures marked "from the data set" read the practice data set
// (src/book/stats/data-set/met-office-stations-v1.csv) at build time. A question figure's desc gives the data a reader
// needs (class boundaries and bar heights, or the five numbers of a box plot) but never the answer.
import { readFileSync } from 'node:fs';
import { histogram, boxPlot, cumulativeFrequency, frame, finish } from '../figure-lib.mjs';
import { drawOver, levelSpan, picture, stroke, uprightSpan, words } from '../figure-extras.mjs';

const CSV = new URL('../data-set/met-office-stations-v1.csv', import.meta.url);

/** The values of one column of the clean data set for one station (and one month, if given), smallest first. Empty
 * cells (a missing sunshine value) are left out. */
export function stationValues(station, column, month = null) {
  const [header, ...lines] = readFileSync(CSV, 'utf8').trim().split(/\r?\n/);
  const names = header.split(',');
  const at = names.indexOf(column);
  if (at < 0) throw new Error(`single-variable figures: no column "${column}" in the data set`);
  return lines
    .map((line) => line.split(','))
    .filter((cells) => cells[0] === station && (month === null || Number(cells[2]) === month) && cells[at] !== '')
    .map((cells) => Number(cells[at]))
    .sort((a, b) => a - b);
}

/** Counts the values in each class lo <= x < hi. */
export function classCounts(values, bounds) {
  return bounds.slice(0, -1).map((lo, i) => [lo, bounds[i + 1], values.filter((v) => v >= lo && v < bounds[i + 1]).length]);
}

/** The five numbers of a box plot for 30 values in order, the way the page teaches it: the median is the mean of the
 * 15th and 16th values, the lower quartile the middle (8th) value of the lower 15, the upper quartile the middle (23rd)
 * value of the upper 15. */
export function fiveNumbersOfThirty(values) {
  if (values.length !== 30) throw new Error('fiveNumbersOfThirty: give exactly 30 values');
  return { min: values[0], q1: values[7], median: Math.round(((values[14] + values[15]) / 2) * 100) / 100, q3: values[22], max: values[29] };
}

/** "0 to 25 has height 1.48, 25 to 50 has height 2.6, ..." for a description. */
const listHeights = (classes) => classes.map(([lo, hi, f]) => `${lo} to ${hi} has height ${Math.round((f / (hi - lo)) * 1e6) / 1e6}`).join(', ');

// Upper class boundaries of the two data-set histograms.
export const LERWICK_SUNSHINE_BOUNDS = [0, 25, 50, 100, 150, 200, 270];
export const OXFORD_RAIN_BOUNDS = [0, 20, 40, 60, 80, 120, 200];

// Lesson 1's first example: the masses of 50 apples, [from, to, frequency].
export const APPLE_CLASSES = [[100, 120, 8], [120, 130, 14], [130, 140, 16], [140, 160, 12]];

/** The apples as four bars, all on one x scale, drawn with `heightOf` as the height and `textOf` written on each bar. */
function appleBars({ kind, heightOf, textOf, ylabel, ymax, yStep, id, title, desc }) {
  const yticks = Array.from({ length: Math.round(ymax / yStep) }, (_, i) => Math.round((i + 1) * yStep * 1e6) / 1e6);
  const p = frame(kind, { xmin: 100, xmax: 160, ymax, xticks: [100, 120, 130, 140, 160], yticks, xlabel: 'Mass of an apple (grams)', ylabel });
  for (const [lo, hi, frequency] of APPLE_CLASSES) {
    const height = heightOf(lo, hi, frequency);
    p.raw(`<rect class="stat-bar" data-lo="${lo}" data-hi="${hi}" data-f="${frequency}" data-height="${Math.round(height * 1e6) / 1e6}" x="${p.X(lo).toFixed(2)}" y="${p.Y(height).toFixed(2)}" width="${(p.X(hi) - p.X(lo)).toFixed(2)}" height="${(p.Y(0) - p.Y(height)).toFixed(2)}"/>`);
    p.raw(words((p.X(lo) + p.X(hi)) / 2, p.Y(height) - 10, textOf(frequency), { size: 'small' }));
  }
  return finish(kind, p, { id, title, desc });
}

// Lesson 4: the museum graph's points, and the read-off for the median, which the page works out by interpolation.
const MUSEUM_POINTS = [[0, 0], [20, 10], [40, 36], [60, 74], [90, 104], [120, 120]];

/** The segment a cumulative frequency falls in, and the value there on the straight line between its two points. */
export function interpolate(points, height) {
  const i = points.findIndex(([, cf], at) => at > 0 && height <= cf && height > points[at - 1][1]);
  if (i < 0) throw new Error(`interpolate: no class holds the cumulative frequency ${height}`);
  const [[lower, before], [upper, after]] = [points[i - 1], points[i]];
  return { lower, upper, before, after, value: lower + ((height - before) / (after - before)) * (upper - lower) };
}

const januaryBox = (station) => {
  const five = fiveNumbersOfThirty(stationValues(station, 'tmax_degC', 1));
  const id = `single-variable-january-${station.toLowerCase()}`;
  return boxPlot({
    ...five,
    scale: { from: 4, to: 11, step: 1 },
    xlabel: 'Mean daily maximum in January (degrees Celsius)',
    id,
    title: `Box plot of the mean daily maximum temperature in January at ${station}, 1991 to 2020`,
    desc: `A box plot of 30 values on a scale from 4 to 11 degrees Celsius. Smallest ${five.min}, lower quartile ${five.q1}, median ${five.median}, upper quartile ${five.q3}, largest ${five.max}.`,
  });
};

// Lesson 2's worked example: the journeys, and the three pieces of bars that lie between 12 and 25 minutes.
const JOURNEY_CLASSES = [[0, 10, 18], [10, 15, 27], [15, 20, 40], [20, 30, 45], [30, 50, 20]];
const JOURNEY_PART = [12, 25];

/** One bar of a histogram drawn on frame p, in the look of `attributes`. */
const barOn = (p, lo, hi, height, attributes) => `<rect ${attributes} x="${p.X(lo).toFixed(2)}" y="${p.Y(height).toFixed(2)}" width="${(p.X(hi) - p.X(lo)).toFixed(2)}" height="${(p.Y(0) - p.Y(height)).toFixed(2)}"/>`;

/** Five invented numbers for the labelled box plot of lesson 5. No question uses them. */
export const NAMED_BOX = { smallest: 4, lowerQuartile: 14, median: 20, upperQuartile: 29, largest: 47 };

/** Lesson 6's time series: 24 months at one station, in date order. */
const SERIES = { station: 'Tiree', years: [2018, 2019] };
export function monthlySeries({ station, years }) {
  const [header, ...lines] = readFileSync(CSV, 'utf8').trim().split(/\r?\n/);
  const at = header.split(',').indexOf('tmax_degC');
  return lines.map((line) => line.split(',')).filter((cells) => cells[0] === station && years.includes(Number(cells[1])))
    .sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((cells) => Number(cells[at]));
}

export const FIGURES = {
  // ---- lesson 2, worked example: the part of the bars from 12 to 25 minutes ----
  'single-variable-journeys-part': () => {
    const [from, to] = JOURNEY_PART;
    const p = frame('histogramPart', { xmin: 0, xmax: 50, ymax: 10, xticks: [0, 10, 15, 20, 30, 50], yticks: [2, 4, 6, 8, 10], xlabel: 'Journey time (minutes)', ylabel: 'Frequency density' });
    for (const [lo, hi, frequency] of JOURNEY_CLASSES) {
      const density = frequency / (hi - lo);
      p.raw(barOn(p, lo, hi, density, `class="stat-bar" data-lo="${lo}" data-hi="${hi}" data-f="${frequency}"`));
      const [start, end] = [Math.max(lo, from), Math.min(hi, to)];
      if (end > start) p.raw(barOn(p, start, end, density, `class="bar-hatch" fill="url(#hatch)" data-part-from="${start}" data-part-to="${end}" data-part-area="${Math.round(density * (end - start) * 1e6) / 1e6}"`));
    }
    for (const at of [from, to]) p.raw(stroke(p.X(at), p.Y(0), p.X(at), p.Y(8.4), 'guide') + words(p.X(at), p.Y(8.4) - 8, String(at), { alt: true }));
    return finish('histogramPart', p, {
      id: 'single-variable-journeys-part',
      title: 'The histogram of journey times with the part from 12 to 25 minutes hatched',
      desc: 'The same five bars, with class boundaries 0, 10, 15, 20, 30 and 50 minutes and heights 1.8, 5.4, 8, 4.5 and 1. Dashed lines stand at 12 and 25 minutes. Between them the bars are hatched, in three pieces: from 12 to 15, the last part of the 10 to 15 bar; from 15 to 20, a whole bar; and from 20 to 25, the first half of the 20 to 30 bar.',
    });
  },

  // ---- lesson 2: two bars on squared paper, with no scale up the side ----
  'single-variable-squared-paper': () => {
    const cm = 70;
    const [left, top, across, up] = [80, 20, 8, 4];
    const foot = top + up * cm;
    const bars = [{ from: 1, width: 2, height: 3, text: '45 cars' }, { from: 3, width: 4, height: 2.5, text: '?' }];
    const X = (n) => left + n * cm;
    const markup = [
      ...bars.map(({ from, width, height }) => `<rect class="stat-bar" data-width-cm="${width}" data-height-cm="${height}" x="${X(from)}" y="${foot - height * cm}" width="${width * cm}" height="${height * cm}"/>`),
      ...Array.from({ length: across + 1 }, (_, i) => stroke(X(i), top, X(i), foot, 'grid')),
      ...Array.from({ length: up + 1 }, (_, i) => stroke(left, foot - i * cm, X(across), foot - i * cm, 'grid')),
      stroke(left, foot, X(across), foot, 'axis'),
      ...bars.map(({ from, width, height, text }) => words(X(from + width / 2), foot - (height / 2) * cm + 8, text)),
      ...bars.map(({ from, width }) => levelSpan(X(from), X(from + width), foot + 26) + words(X(from + width / 2), foot + 64, `${width} cm`)),
      uprightSpan(X(0.7), foot - 3 * cm, foot) + words(X(0.7) - 16, foot - 1.5 * cm + 8, '3 cm', { anchor: 'end' }),
      uprightSpan(X(7.3), foot - 2.5 * cm, foot) + words(X(7.3) + 14, foot - 1.25 * cm + 8, '2.5 cm', { anchor: 'start' }),
    ].join('');
    return picture('squaredPaper', {
      id: 'single-variable-squared-paper',
      title: 'Two bars of a histogram on squared paper with no vertical scale',
      desc: 'Two touching bars on a grid of 1 centimetre squares, with no numbers up the side. The first is 2 centimetres wide and 3 centimetres tall and is labelled 45 cars. The second is 4 centimetres wide and 2.5 centimetres tall and is labelled with a question mark.',
      height: 376,
    }, markup);
  },

  // ---- lesson 5: a box plot with its five numbers and its four parts named ----
  'single-variable-box-named': () => {
    const { smallest, lowerQuartile, median, upperQuartile, largest } = NAMED_BOX;
    const p = frame('namedBox', { xmin: 0, xmax: 50, ymax: 1, xticks: [0, 10, 20, 30, 40, 50], xlabel: 'Value', height: 500, leftAxis: false });
    const [boxTop, middle, boxFoot] = [180, 220, 260];
    const markup = [
      `<g data-box="${[smallest, lowerQuartile, median, upperQuartile, largest].join(' ')}">`,
      stroke(p.X(smallest), middle, p.X(lowerQuartile), middle), stroke(p.X(upperQuartile), middle, p.X(largest), middle),
      ...[smallest, largest].map((x) => stroke(p.X(x), middle - 24, p.X(x), middle + 24)),
      `<rect class="box" x="${p.X(lowerQuartile).toFixed(2)}" y="${boxTop}" width="${(p.X(upperQuartile) - p.X(lowerQuartile)).toFixed(2)}" height="${boxFoot - boxTop}"/>`,
      stroke(p.X(median), boxTop, p.X(median), boxFoot, 'line median'), '</g>',
      stroke(p.X(median), 52, p.X(median), boxTop - 4, 'guide') + words(p.X(median), 42, 'median'),
      stroke(p.X(lowerQuartile), 92, p.X(lowerQuartile), boxTop - 4, 'guide') + words(p.X(lowerQuartile) - 8, 104, 'lower quartile', { anchor: 'end' }),
      stroke(p.X(upperQuartile), 92, p.X(upperQuartile), boxTop - 4, 'guide') + words(p.X(upperQuartile) + 8, 104, 'upper quartile', { anchor: 'start' }),
      words(p.X(smallest) - 40, middle - 40, 'smallest', { anchor: 'start' }), words(p.X(largest) + 36, middle - 40, 'largest', { anchor: 'end' }),
      ...[[smallest, lowerQuartile], [lowerQuartile, median], [median, upperQuartile], [upperQuartile, largest]].map(([from, to]) => words(p.X((from + to) / 2), boxFoot + 34, '25%', { size: 'small', alt: true })),
      levelSpan(p.X(lowerQuartile), p.X(upperQuartile), boxFoot + 62) + words(p.X((lowerQuartile + upperQuartile) / 2), boxFoot + 98, 'interquartile range', { alt: true }),
    ].join('');
    p.raw(markup);
    return finish('namedBox', p, {
      id: 'single-variable-box-named',
      title: 'A box plot with its five numbers and its four parts named',
      desc: `A box plot on a scale from 0 to 50. The smallest value is ${smallest}, the lower quartile ${lowerQuartile}, the median ${median}, the upper quartile ${upperQuartile} and the largest value ${largest}, each named on the picture. Each of the four parts, the two whiskers and the two halves of the box, is marked 25%, because each holds about a quarter of the values. A bracket under the box, from quartile to quartile, is named the interquartile range. The upper whisker is much longer than the lower one.`,
    });
  },

  // ---- lesson 6: a frequency polygon over its histogram ----
  'single-variable-polygon': () => {
    const p = frame('frequencyPolygon', { xmin: 100, xmax: 160, ymax: 2, xticks: [100, 120, 130, 140, 160], yticks: [0.4, 0.8, 1.2, 1.6, 2], xlabel: 'Mass of an apple (grams)', ylabel: 'Frequency density' });
    const points = APPLE_CLASSES.map(([lo, hi, frequency]) => [(lo + hi) / 2, frequency / (hi - lo)]);
    APPLE_CLASSES.forEach(([lo, hi], i) => p.raw(barOn(p, lo, hi, points[i][1], 'class="tick" fill="none"')));
    for (const [x, y] of points) p.raw(stroke(p.X(x), p.Y(0), p.X(x), p.Y(y), 'guide'));
    p.raw(`<polyline class="curve" points="${points.map(([x, y]) => `${p.X(x).toFixed(2)},${p.Y(y).toFixed(2)}`).join(' ')}"/>`);
    for (const [x, y] of points) p.raw(`<circle class="pt" data-x="${x}" data-y="${y}" cx="${p.X(x).toFixed(2)}" cy="${p.Y(y).toFixed(2)}" r="8"/>`);
    return finish('frequencyPolygon', p, {
      id: 'single-variable-polygon',
      title: 'A frequency polygon of the masses of 50 apples, drawn over their histogram',
      desc: `The histogram of the apples has bars from 100 to 120, 120 to 130, 130 to 140 and 140 to 160 grams. A dot stands at the middle of the top of each bar, at ${points.map(([x, y]) => `${x} grams and height ${y}`).join(', ')}, with a dashed line down to the axis. Straight lines join the four dots.`,
    });
  },

  // ---- lesson 6: a time-series graph, from the data set ----
  'single-variable-time-series': () => {
    const values = monthlySeries(SERIES);
    const names = { 0: 'Jan 2018', 6: 'Jul 2018', 12: 'Jan 2019', 18: 'Jul 2019' };
    const p = frame('timeSeries', { xmin: 0, xmax: 23, ymax: 20, xticks: Object.keys(names).map(Number), yticks: [5, 10, 15, 20], xlabel: 'Month', ylabel: 'Mean daily maximum (degrees Celsius)', xtickFormat: (month) => names[month] });
    p.raw(`<polyline class="curve" points="${values.map((value, month) => `${p.X(month).toFixed(2)},${p.Y(value).toFixed(2)}`).join(' ')}"/>`);
    values.forEach((value, month) => p.raw(`<circle class="pt" data-month="${month}" data-value="${value}" cx="${p.X(month).toFixed(2)}" cy="${p.Y(value).toFixed(2)}" r="6"/>`));
    return finish('timeSeries', p, {
      id: 'single-variable-time-series',
      title: 'A time-series graph of the mean daily maximum temperature at Tiree, month by month, 2018 and 2019',
      desc: `24 points joined in date order, one for each month from January 2018 to December 2019. The values are ${values.join(', ')} degrees Celsius. They rise to a peak in the summer and fall in the winter, twice.`,
    });
  },

  // ---- lesson 1: the 50 apples drawn the wrong way, then the right way, on one x scale ----
  'single-variable-apples-misleading': () => appleBars({
    kind: 'frequencyBars',
    heightOf: (lo, hi, frequency) => frequency,
    textOf: (frequency) => `${frequency}`,
    ylabel: 'Frequency',
    ymax: 20,
    yStep: 4,
    id: 'single-variable-apples-misleading',
    title: 'A misleading chart of the masses of 50 apples: each bar as tall as its frequency',
    desc: `Four touching bars with frequency on the vertical axis. The classes and heights are: ${APPLE_CLASSES.map(([lo, hi, f]) => `${lo} to ${hi} grams, height ${f}`).join('; ')}. The first and last bars are twice as wide as the two in the middle, so the last bar covers the most space on the page, although the class from 130 to 140 grams has more apples.`,
  }),
  'single-variable-apples-density': () => appleBars({
    kind: 'histogram',
    heightOf: (lo, hi, frequency) => frequency / (hi - lo),
    textOf: (frequency) => `area ${frequency}`,
    ylabel: 'Frequency density',
    ymax: 2,
    yStep: 0.4,
    id: 'single-variable-apples-density',
    title: 'The histogram of the same 50 apples: each bar as tall as its frequency density',
    desc: `Four touching bars with frequency density on the vertical axis, each labelled with its area. The classes, heights and areas are: ${APPLE_CLASSES.map(([lo, hi, f]) => `${lo} to ${hi} grams, height ${Math.round((f / (hi - lo)) * 1e6) / 1e6}, area ${f}`).join('; ')}. The two narrow bars in the middle are now much taller than the two wide bars at the ends.`,
  }),

  // ---- lesson 1: the worked example's histogram (heights rounded to the nearest millimetre, so the bars start at .5) ----
  'single-variable-seedlings': () => histogram({
    classes: [[19.5, 29.5, 12], [29.5, 34.5, 15], [34.5, 39.5, 21], [39.5, 49.5, 24], [49.5, 69.5, 8]],
    xlabel: 'Height of a seedling (mm)',
    id: 'single-variable-seedlings',
    title: 'Histogram of the heights of 80 seedlings',
    desc: 'Five touching bars with frequency density on the vertical axis. The class boundaries are 19.5, 29.5, 34.5, 39.5, 49.5 and 69.5 millimetres, and the bar heights, from left to right, are 1.2, 3, 4.2, 2.4 and 0.4. The tallest bar is from 34.5 to 39.5, and the widest is from 49.5 to 69.5.',
  }),

  // ---- lesson 2: the worked example's histogram (part of a bar) ----
  'single-variable-journeys': () => histogram({
    classes: [[0, 10, 18], [10, 15, 27], [15, 20, 40], [20, 30, 45], [30, 50, 20]],
    xlabel: 'Journey time (minutes)',
    id: 'single-variable-journeys',
    title: 'Histogram of the journey times of 150 commuters',
    desc: 'Five touching bars with frequency density on the vertical axis. The class boundaries are 0, 10, 15, 20, 30 and 50 minutes, and the bar heights, from left to right, are 1.8, 5.4, 8, 4.5 and 1.',
  }),

  // ---- lesson 2: the worked example with a missing bar (the class from 5 to 10 minutes has no bar) ----
  'single-variable-calls-missing': () => histogram({
    classes: [[0, 2, 26], [2, 5, 51], [10, 20, 40], [20, 40, 25]],
    xlabel: 'Length of a call (minutes)',
    id: 'single-variable-calls-missing',
    title: 'Histogram of the lengths of 200 phone calls, with one bar missing',
    desc: 'Bars with frequency density on the vertical axis for the classes 0 to 2, 2 to 5, 10 to 20 and 20 to 40 minutes, with heights 13, 17, 4 and 1.25. There is a gap where the bar for 5 to 10 minutes should be.',
  }),

  // ---- check your knowledge, lesson 2: the total frequency from the areas ----
  'single-variable-q-total': () => histogram({
    classes: [[0, 4, 10], [4, 6, 17], [6, 10, 26], [10, 16, 12]],
    xlabel: 'Time to load a page (seconds)',
    id: 'single-variable-q-total',
    title: 'Histogram of the times taken to load a web page',
    desc: 'Four touching bars with frequency density on the vertical axis. The class boundaries are 0, 4, 6, 10 and 16 seconds, and the bar heights, from left to right, are 2.5, 8.5, 6.5 and 2.',
  }),

  // ---- lesson 4: the worked example's cumulative frequency graph ----
  'single-variable-museum': () => {
    const drawn = cumulativeFrequency({
      points: MUSEUM_POINTS,
      xStep: 10,
      yStep: 20,
      xlabel: 'Time spent in the museum (minutes)',
      id: 'single-variable-museum',
      title: 'Cumulative frequency graph of the times 120 visitors spent in a museum',
      desc: 'Six points joined by straight lines: (0, 0), (20, 10), (40, 36), (60, 74), (90, 104) and (120, 120). Each point is an upper class boundary and the number of visitors who spent that long or less. The graph is steepest between 40 and 60 minutes. A dashed line runs across from the height 60 on the vertical axis to the graph, then straight down to the horizontal axis, where its foot, between 40 and 60 minutes, is labelled median.',
    });
    // Read the positions back from the drawn points and the drawn axis, so the read-off sits exactly on the graph.
    const { lower, value } = interpolate(MUSEUM_POINTS, 60);
    const at = MUSEUM_POINTS.findIndex(([x]) => x === lower);
    const dots = [...drawn.matchAll(/<circle class="pt"[^>]* cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
    const share = (value - lower) / (MUSEUM_POINTS[at + 1][0] - lower);
    const x = dots[at][0] + share * (dots[at + 1][0] - dots[at][0]);
    const y = dots[at][1] + share * (dots[at + 1][1] - dots[at][1]);
    const [left, bottom] = dots[0]; // the first point, (0, 0), is where the axes meet
    return drawOver(drawn, `<g data-read-off="60" data-read-value="${value.toFixed(2)}">${stroke(left, y, x, y, 'guide')}${stroke(x, y, x, bottom, 'guide')}</g>${words(x + 10, bottom - 14, 'median', { anchor: 'start', alt: true })}`);
  },

  // ---- lesson 4: the one segment the median falls in, close up, with the lengths the interpolation uses ----
  'single-variable-museum-close-up': () => {
    const { lower, upper, before, after, value } = interpolate(MUSEUM_POINTS, 60);
    const [left, right, base, crown] = [110, 580, 360, 70];
    const X = (time) => left + ((time - lower) / (upper - lower)) * (right - left);
    const Y = (cf) => base - ((cf - before) / (after - before)) * (base - crown);
    const [xm, ym] = [X(value), Y(60)];
    const markup = [
      stroke(left, base, right, base, 'guide'), stroke(right, base, right, crown, 'guide'), stroke(xm, ym, xm, base, 'guide'),
      stroke(left, base, right, crown, 'curve'),
      ...[[left, base], [xm, ym], [right, crown]].map(([x, y]) => `<circle class="pt" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="7"/>`),
      words(left + 6, base - 34, `(${lower}, ${before})`, { anchor: 'end', size: 'small' }),
      words(right, crown - 24, `(${upper}, ${after})`, { size: 'small' }),
      words(xm - 16, ym - 14, 'median, height 60', { anchor: 'end', size: 'small' }),
      words(xm + 14, (ym + base) / 2 + 8, `${60 - before}`, { anchor: 'start', alt: true }),
      uprightSpan(right + 34, crown, base), words(right + 52, (crown + base) / 2 + 8, `${after - before}`, { anchor: 'start', alt: true }),
      levelSpan(left, xm, base + 30), words((left + xm) / 2, base + 64, '?', { alt: true }),
      levelSpan(left, right, base + 90), words((left + right) / 2, base + 124, `${upper - lower} minutes`, { alt: true }),
    ].join('');
    return picture('interpolation', {
      id: 'single-variable-museum-close-up',
      title: 'A close-up of the museum graph between 40 and 60 minutes',
      desc: `One straight, rising segment of the graph, from the point (${lower}, ${before}) to the point (${upper}, ${after}). The whole segment goes ${upper - lower} minutes across and rises ${after - before}. A dot on the segment marks the median, at height 60, where the graph has risen ${60 - before} of the ${after - before}. The distance across from ${lower} minutes to the median is marked with a question mark.`,
      height: 500,
    }, markup);
  },

  // ---- check your knowledge, lesson 4: the potatoes ----
  'single-variable-potatoes': () => cumulativeFrequency({
    points: [[80, 0], [120, 14], [140, 44], [160, 96], [200, 140], [260, 160]],
    xStep: 20,
    yStep: 20,
    xlabel: 'Mass of a potato (grams)',
    id: 'single-variable-potatoes',
    title: 'Cumulative frequency graph of the masses of 160 potatoes',
    desc: 'Six points joined by straight lines: (80, 0), (120, 14), (140, 44), (160, 96), (200, 140) and (260, 160). Each point is an upper class boundary and the number of potatoes of that mass or less.',
  }),

  // ---- lesson 5: two egg farms on one scale ----
  'single-variable-eggs-a': () => boxPlot({
    min: 48, q1: 56, median: 61, q3: 64, max: 73,
    scale: { from: 40, to: 85, step: 5 },
    xlabel: 'Farm A: mass of an egg (grams)',
    id: 'single-variable-eggs-a',
    title: 'Box plot of the masses of 40 eggs from farm A',
    desc: 'A box plot on a scale from 40 to 85 grams. Smallest 48, lower quartile 56, median 61, upper quartile 64, largest 73.',
  }),
  'single-variable-eggs-b': () => boxPlot({
    min: 45, q1: 52, median: 58, q3: 66, max: 79,
    scale: { from: 40, to: 85, step: 5 },
    xlabel: 'Farm B: mass of an egg (grams)',
    id: 'single-variable-eggs-b',
    title: 'Box plot of the masses of 40 eggs from farm B',
    desc: 'A box plot on a scale from 40 to 85 grams. Smallest 45, lower quartile 52, median 58, upper quartile 66, largest 79.',
  }),

  // ---- check your knowledge, lesson 5: the trout ----
  'single-variable-trout': () => boxPlot({
    min: 21, q1: 26, median: 29, q3: 33, max: 45,
    scale: { from: 15, to: 50, step: 5 },
    xlabel: 'Length of a trout (cm)',
    id: 'single-variable-trout',
    title: 'Box plot of the lengths of 120 trout',
    desc: 'A box plot on a scale from 15 to 50 centimetres. Smallest 21, lower quartile 26, median 29, upper quartile 33, largest 45.',
  }),

  // ---- lesson 6, from the data set: January at Lerwick and at Oxford, on one scale ----
  'single-variable-january-lerwick': () => januaryBox('Lerwick'),
  'single-variable-january-oxford': () => januaryBox('Oxford'),

  // ---- check your knowledge, lesson 6, from the data set: monthly sunshine at Lerwick ----
  'single-variable-lerwick-sunshine': () => {
    const classes = classCounts(stationValues('Lerwick', 'sun_hours'), LERWICK_SUNSHINE_BOUNDS);
    return histogram({
      classes,
      xlabel: 'Total sunshine in a month (hours)',
      id: 'single-variable-lerwick-sunshine',
      title: 'Histogram of the total sunshine in each of the 360 months at Lerwick, 1991 to 2020',
      desc: `Six touching bars with frequency density on the vertical axis. The class boundaries are ${LERWICK_SUNSHINE_BOUNDS.join(', ')} hours. The bar heights are: ${listHeights(classes)}.`,
    });
  },

  // ---- the flip: reading the table back from a histogram ----
  'single-variable-batteries': () => histogram({
    classes: [[0, 4, 14], [4, 6, 18], [6, 12, 24], [12, 20, 6]],
    xlabel: 'Battery life (hours)',
    id: 'single-variable-batteries',
    title: 'Histogram of the lives of a batch of batteries',
    desc: 'Four touching bars with frequency density on the vertical axis. The class boundaries are 0, 4, 6, 12 and 20 hours, and the bar heights, from left to right, are 3.5, 9, 4 and 0.75.',
  }),

  // ---- exam style, from the data set: monthly rainfall at Oxford ----
  'single-variable-oxford-rain': () => {
    const classes = classCounts(stationValues('Oxford', 'rain_mm'), OXFORD_RAIN_BOUNDS);
    return histogram({
      classes,
      xlabel: 'Total rainfall in a month (mm)',
      id: 'single-variable-oxford-rain',
      title: 'Histogram of the total rainfall in each of the 360 months at Oxford, 1991 to 2020',
      desc: `Six touching bars with frequency density on the vertical axis. The class boundaries are ${OXFORD_RAIN_BOUNDS.join(', ')} millimetres. The bar heights are: ${listHeights(classes)}.`,
    });
  },
};
