// Figures for the "Scatter diagrams and correlation" topic page (src/pages/courses/a-level-statistics/bivariate.html).
// Every figure is a scatter diagram drawn from the pairs listed here (or, for the data-set figure, read from the practice
// data set at build time), and every description lists every pair, so a reader who cannot see the picture has the same
// data. A question figure's title and description describe the data, never the answer (they never name the kind of
// correlation). The only lines drawn are GIVEN regression lines, written on the page with the same a and b.
import { readFileSync } from 'node:fs';
import { scatter, frame, finish } from '../figure-lib.mjs';
import { drawOver, picture, stroke, words } from '../figure-extras.mjs';

const CSV = new URL('../data-set/met-office-stations-v1.csv', import.meta.url);

const pairs = (xs, ys) => xs.map((x, i) => [x, ys[i]]);
const listPairs = (points) => points.map(([x, y]) => `(${x}, ${y})`).join(', ');

/** The made-up data sets on the page, as [x, y] pairs. test-unit/stats-bivariate.test.mjs keeps its own copy. */
export const DATA = {
  // Lessons 1 and 5: the highest temperature (degrees Celsius) and the cold drinks a cafe sold, on 10 days.
  cafe: pairs([13, 15, 16, 18, 19, 21, 22, 24, 26, 28], [22, 30, 27, 38, 35, 46, 44, 52, 58, 64]),
  // Lesson 2: height above sea level (metres) and the temperature at noon (degrees Celsius), 10 places on a path.
  mountain: pairs([150, 240, 310, 400, 480, 560, 650, 720, 810, 900], [17.6, 17.9, 16.5, 16.9, 15.4, 16.0, 14.6, 15.1, 13.4, 13.9]),
  // Check your knowledge 2: the mass of 12 apples (grams) and the number of seeds in each.
  apples: pairs([112, 120, 128, 135, 141, 150, 156, 163, 170, 178, 185, 192], [6, 4, 8, 5, 7, 4, 8, 5, 6, 9, 5, 8]),
  // Check your knowledge 2: the house number and the letters delivered in a week, 12 houses in one street.
  houses: pairs([2, 7, 11, 15, 18, 23, 26, 31, 34, 39, 42, 47], [9, 4, 12, 6, 8, 11, 5, 10, 7, 13, 6, 8]),
  // Check your knowledge 2: fertiliser (grams per square metre) and the yield of a plot (kilograms), 11 plots.
  fertiliser: pairs([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], [2.1, 3.4, 4.4, 5.1, 5.5, 5.6, 5.3, 4.8, 4.0, 3.0, 1.9]),
  // Check your knowledge 3: hours a battery has been in use, and the charge left (per cent), 10 readings.
  battery: pairs([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [92, 88, 76, 74, 61, 63, 49, 46, 40, 26]),
  // Check your knowledge 3: hours of revision and a quiz mark out of 50, 10 students; the last pair is far from the rest.
  revision: pairs([2, 3, 4, 5, 7, 8, 9, 10, 11, 6], [8, 9, 13, 12, 19, 18, 24, 23, 28, 41]),
};

/** The cafe's regression line of drinks on temperature, as the page gives it: y = -14.2 + 2.76x. */
export const CAFE_LINE = [-14.2, 2.76];

/** The clean data set's rows as objects, with the numbers as numbers. */
function readRows() {
  const [header, ...lines] = readFileSync(CSV, 'utf8').trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], /^-?\d+(\.\d+)?$/.test(cell) ? Number(cell) : cell])));
}

/** July (sunshine hours, mean daily maximum) pairs for one station, in year order. */
export function julyPairs(station) {
  return readRows().filter((row) => row.station === station && row.month === 7).sort((a, b) => a.year - b.year).map((row) => [row.sun_hours, row.tmax_degC]);
}

// ---------- small invented clouds for lessons 2 and 3 ----------

const sum = (values) => values.reduce((total, value) => total + value, 0);
const centred = (values) => values.map((value) => value - sum(values) / values.length);

/** The product-moment correlation coefficient of some pairs. */
export function correlationOf(points) {
  const [dx, dy] = [0, 1].map((i) => centred(points.map((point) => point[i])));
  return sum(dx.map((d, i) => d * dy[i])) / Math.sqrt(sum(dx.map((d) => d * d)) * sum(dy.map((d) => d * d)));
}

// Uneven spacings across, and three uneven scatters up and down; none means anything beyond "an uneven cloud".
const ACROSS = [1, 1.8, 3.1, 3.9, 5.2, 6, 7.1, 7.8, 9.2, 10, 11.1, 12];
const SCATTERS = [
  [0.4, -1.1, 0.9, 1.3, -0.8, -1.4, 0.7, 1.5, -0.3, -1.2, 1.1, -0.6],
  [-0.9, 1.2, 0.3, -1.4, 1.1, 0.2, -1.2, 0.8, 1.4, -0.7, -1.1, 0.9],
  [1.2, -0.4, -1.3, 0.8, 1.4, -1, 0.3, -1.5, 1, 1.2, -0.9, 0.1],
];

/** Twelve invented points whose r is the one asked for: a straight part, plus a scatter made to have no straight-line
 * part of its own, mixed in the shares that r needs. */
export function cloudWith(r, which) {
  const x = centred(ACROSS);
  const raw = centred(SCATTERS[which]);
  const slope = sum(raw.map((v, i) => v * x[i])) / sum(x.map((v) => v * v));
  const rest = raw.map((v, i) => v - slope * x[i]);
  const size = (values) => Math.sqrt(sum(values.map((v) => v * v)));
  const share = Math.sqrt(1 - r * r);
  return ACROSS.map((across, i) => [across, (r * x[i]) / size(x) + (share * rest[i]) / size(rest)]);
}

/** Points that climb to a peak and come down again: a clear relationship, but not a straight line. */
export const CURVED_CLOUD = ACROSS.map((across, i) => [across, 1 - ((across - 6.5) / 5.5) ** 2 + 0.06 * SCATTERS[0][i]]);

/** Small scatter diagrams side by side, two to a row (one left over goes in the middle), each with its label above it.
 * Each fills its own box unless `span` fixes the height that the values stand for, so that steepness can be compared. */
function scatterPanels({ panels, span = null, id, title, desc }) {
  const [boxWidth, boxHeight, rowHeight] = [270, 170, 240];
  const rows = Math.ceil(panels.length / 2);
  const markup = panels.map(({ name, points }, i) => {
    const alone = i === panels.length - 1 && panels.length % 2 === 1;
    const left = alone ? 225 : 40 + (i % 2) * 370;
    const top = 50 + Math.floor(i / 2) * rowHeight;
    const [foot, right] = [top + boxHeight, left + boxWidth];
    const ups = points.map(([, up]) => up);
    const [low, high] = span ?? [Math.min(...ups), Math.max(...ups)];
    const X = (x) => left + 22 + ((x - 1) / 11) * (boxWidth - 44);
    const Y = (y) => foot - 18 - ((y - low) / (high - low)) * (boxHeight - 36);
    const dots = points.map(([x, y]) => `<circle class="pt" data-x="${x}" data-y="${Math.round(y * 1e6) / 1e6}" cx="${X(x).toFixed(2)}" cy="${Y(y).toFixed(2)}" r="7"/>`).join('');
    return `<g data-panel="${name}">${words(left + boxWidth / 2, top - 14, name)}${stroke(left, top, left, foot, 'axis')}${stroke(left, foot, right, foot, 'axis')}${dots}</g>`;
  }).join('');
  return picture('scatterPanels', { id, title, desc, height: 10 + rows * rowHeight }, markup);
}

const rounded = (r) => String(Math.round(r * 100) / 100);

/** Lesson 2's six kinds of pattern. */
export const KINDS = [
  { name: 'strong positive', points: cloudWith(0.96, 0) },
  { name: 'strong negative', points: cloudWith(-0.96, 1) },
  { name: 'weak positive', points: cloudWith(0.35, 1) },
  { name: 'weak negative', points: cloudWith(-0.35, 2) },
  { name: 'no correlation', points: cloudWith(0, 0) },
  { name: 'a curve, not linear', points: CURVED_CLOUD },
];

/** Lesson 3's five clouds along the scale of r; each label is worked out from the points drawn. */
export const SCALE_OF_R = [cloudWith(-1, 0), cloudWith(1, 0), cloudWith(-0.65, 2), cloudWith(0.65, 1), cloudWith(0, 2)]
  .map((points) => ({ name: `r = ${rounded(correlationOf(points) + 0)}`.replace('= -0 ', '= 0'), points }));

/** Lesson 3: points exactly on a steep line and exactly on a shallow one. */
export const STEEP_AND_SHALLOW = [['steep', 1], ['shallow', 0.25]]
  .map(([word, gradient]) => ({ word, points: ACROSS.map((x) => [x, gradient * (x - 1)]) }))
  .map(({ word, points }) => ({ name: `${word}: r = ${rounded(correlationOf(points))}`, points }));

/** Lesson 6's worked example: y = 84.5 - 0.92x, from data with x between 20 and 60. */
export const SUGAR_LINE = [84.5, -0.92];
export const SUGAR_RANGE = [20, 60];

/** An open square, the second marker shape, centred on (x, y). */
const squareMark = (x, y, data = '') => `<rect class="pt-open"${data} x="${(x - 7).toFixed(2)}" y="${(y - 7).toFixed(2)}" width="14" height="14"/>`;

// Lesson 7's two invented pictures, each of two sections of 12 points, drawn in a box 12 wide and 10 tall.
const APART = [cloudWith(0, 0), cloudWith(0, 2)].map((cloud, i) => cloud.map(([x, up]) => [0.4 + i * 6.4 + x * 0.4, 2.6 + i * 4.6 + up * 3.4]));
const CROSSED = [cloudWith(0.95, 0), cloudWith(-0.95, 1)].map((cloud) => cloud.map(([x, up]) => [0.2 + x * 0.93, 5 + up * 8]));
export const SECTIONS = [{ name: 'a pattern appears', sections: APART }, { name: 'patterns are hidden', sections: CROSSED }];

export const FIGURES = {
  // ---- lesson 5: the vertical distances whose squares the regression line makes as small as possible ----
  'bivariate-cafe-distances': () => {
    const [a, b] = CAFE_LINE;
    const p = frame('verticalDistances', { xmin: 12, xmax: 30, ymin: 15, ymax: 70, xticks: [15, 20, 25, 30], yticks: [20, 30, 40, 50, 60, 70], xlabel: 'Highest temperature, x (degrees Celsius)', ylabel: 'Cold drinks sold, y', height: 660 });
    p.line(12, a + b * 12, 30, a + b * 30, { cls: 'line given-line' });
    for (const [x, y] of DATA.cafe) p.raw(`<g data-distance="${(y - a - b * x).toFixed(2)}">${stroke(p.X(x), p.Y(y), p.X(x), p.Y(a + b * x))}</g>`);
    for (const [x, y] of DATA.cafe) p.raw(`<circle class="pt" data-x="${x}" data-y="${y}" cx="${p.X(x).toFixed(2)}" cy="${p.Y(y).toFixed(2)}" r="4"/>`);
    p.raw(stroke(p.X(19) + 6, p.Y(36.6), p.X(21), p.Y(31), 'tick') + words(p.X(21) + 6, p.Y(29.4), 'vertical distance', { anchor: 'start' }));
    return finish('verticalDistances', p, {
      id: 'bivariate-cafe-distances',
      title: 'The cafe data and its regression line, with the vertical distance from each point to the line',
      desc: `The 10 points of the cafe data, as (temperature, drinks): ${listPairs(DATA.cafe)}, with the dashed regression line y = -14.2 + 2.76x, seen closer up. A short vertical line joins each point to the regression line. For four of the points, at 13, 24, 26 and 28 degrees, it is so short that the dot hides most of it. One of them, at 19 degrees, is labelled vertical distance. Some points are above the line and some below, and every distance is small.`,
    });
  },

  // ---- lesson 7: putting two sections together can make a pattern or hide one ----
  'bivariate-sections': () => {
    const markup = SECTIONS.map(({ name, sections }, i) => {
      const [left, top, width, height] = [40 + i * 350, 50, 300, 260];
      const [X, Y] = [(x) => left + (x / 12) * width, (y) => top + height - (y / 10) * height];
      const marks = sections.map((points, section) => `<g data-section="${section + 1}">${points.map(([x, y]) => {
        const data = ` data-x="${x.toFixed(3)}" data-y="${y.toFixed(3)}"`;
        return section === 0 ? `<circle class="pt"${data} cx="${X(x).toFixed(2)}" cy="${Y(y).toFixed(2)}" r="8"/>` : squareMark(X(x), Y(y), data);
      }).join('')}</g>`).join('');
      return `<g data-panel="${name}">${words(left + width / 2, top - 16, name)}${stroke(left, top, left, top + height, 'axis')}${stroke(left, top + height, left + width, top + height, 'axis')}${marks}</g>`;
    }).join('');
    return picture('sections', {
      id: 'bivariate-sections',
      title: 'Two pictures, each of two sections of a population, one with filled circles and one with open squares',
      desc: 'Two small scatter diagrams of invented points. In the first, called a pattern appears, the circles are a loose cloud at the bottom left and the squares a loose cloud at the top right; neither cloud has a pattern of its own, but together they rise. In the second, called patterns are hidden, the circles rise from left to right close to a line and the squares fall from left to right close to a line, crossing in the middle; together they have no pattern.',
      height: 330,
    }, markup);
  },

  // ---- Why it works: the four quarters made by the two means ----
  'bivariate-cafe-quarters': () => {
    const [meanX, meanY] = [0, 1].map((i) => sum(DATA.cafe.map((point) => point[i])) / DATA.cafe.length);
    const p = frame('quarters', { xmin: 10, xmax: 30, ymin: 0, ymax: 80, xticks: [10, 15, 20, 25, 30], yticks: [0, 20, 40, 60, 80], xlabel: 'Highest temperature, x (degrees Celsius)', ylabel: 'Cold drinks sold, y' });
    p.raw(`<g data-mean-x="${meanX}" data-mean-y="${meanY}">`).vline(meanX).hline(meanY).raw('</g>');
    p.raw(words(p.X(meanX) + 8, p.Y(75), 'mean of x', { anchor: 'start', size: 'small', alt: true }) + words(p.X(10) + 8, p.Y(meanY) - 10, 'mean of y', { anchor: 'start', size: 'small', alt: true }));
    for (const [x, y, name] of [[15, 62, 'top left'], [27.4, 47, 'top right'], [16, 8, 'bottom left'], [25.2, 8, 'bottom right']]) p.raw(words(p.X(x), p.Y(y), name));
    for (const [x, y] of DATA.cafe) p.raw(`<circle class="pt" data-x="${x}" data-y="${y}" cx="${p.X(x).toFixed(2)}" cy="${p.Y(y).toFixed(2)}" r="6"/>`);
    return finish('quarters', p, {
      id: 'bivariate-cafe-quarters',
      title: 'The cafe data split into four quarters by the mean of the x-values and the mean of the y-values',
      desc: `The 10 points of the cafe data, as (temperature, drinks): ${listPairs(DATA.cafe)}. A dashed vertical line at the mean temperature, ${meanX}, and a dashed horizontal line at the mean number of drinks, ${meanY}, split the diagram into quarters named top left, top right, bottom left and bottom right. Five points are in the top right and five in the bottom left. The other two quarters are empty.`,
    });
  },

  // ---- lesson 2: the words for correlation, each beside a cloud it describes ----
  'bivariate-kinds': () => scatterPanels({
    panels: KINDS,
    id: 'bivariate-kinds',
    title: 'Six small scatter diagrams, each labelled with the kind of pattern it shows',
    desc: 'Six scatter diagrams of 12 points each. Strong positive: the points rise from left to right, close to a straight line. Strong negative: the points fall from left to right, close to a straight line. Weak positive: a wide cloud that rises a little. Weak negative: a wide cloud that falls a little. None: a cloud that neither rises nor falls. A curve, not linear: the points climb to a peak in the middle and come down again.',
  }),

  // ---- lesson 3: what r looks like, and what it does not measure ----
  'bivariate-scale-of-r': () => scatterPanels({
    panels: SCALE_OF_R,
    id: 'bivariate-scale-of-r',
    title: 'Five small scatter diagrams, each labelled with its value of r',
    desc: `Five scatter diagrams of 12 points each, labelled ${SCALE_OF_R.map(({ name }) => name).join(', ')}. With r = -1 every point is exactly on a falling line, and with r = 1 exactly on a rising line. With r = -0.65 the points fall from left to right but are spread out, and with r = 0.65 they rise in the same loose way. With r = 0 the cloud neither rises nor falls.`,
  }),
  'bivariate-steep-shallow': () => scatterPanels({
    panels: STEEP_AND_SHALLOW,
    span: [0, 11],
    id: 'bivariate-steep-shallow',
    title: 'Points exactly on a steep line and points exactly on a shallow line, on the same scales',
    desc: 'Two scatter diagrams of 12 points each, drawn on the same scales. On the left every point lies exactly on a steep rising line. On the right every point lies exactly on a shallow rising line, a quarter as steep. Both are labelled r = 1.',
  }),

  // ---- lesson 6: the worked example, inside and outside the range of the data ----
  'bivariate-sugar-range': () => {
    const [a, b] = SUGAR_LINE;
    const [from, to] = SUGAR_RANGE;
    const timeAt = (x) => a + b * x;
    const p = frame('extrapolation', { xmin: 0, xmax: 100, ymin: -20, ymax: 100, xticks: [0, 20, 40, 60, 80, 100], yticks: [-20, 0, 20, 40, 60, 80, 100], xlabel: 'Water temperature, x (degrees Celsius)', ylabel: 'Time, y (seconds)', height: 540 });
    p.raw(`<g data-range-from="${from}" data-range-to="${to}">`).shade(() => 100, () => -20, from, to).vline(from).vline(to).raw('</g>');
    p.line(0, 0, 100, 0, { cls: 'tick' });
    p.raw(words((p.X(from) + p.X(to)) / 2, p.Y(-14), 'range of the data', { size: 'small' }));
    p.line(0, timeAt(0), from, timeAt(from), { cls: 'curve-b' }).line(from, timeAt(from), to, timeAt(to), { cls: 'curve' }).line(to, timeAt(to), 100, timeAt(100), { cls: 'curve-b' });
    p.raw(stroke(p.X(35), p.Y(timeAt(35)) + 12, p.X(35), p.Y(38), 'tick'));
    for (const [x, name, at] of [[35, 'interpolation', [36, 30]], [95, 'extrapolation', [83, -17]]]) {
      p.raw(`<circle class="pt" data-x="${x}" data-y="${timeAt(x).toFixed(1)}" cx="${p.X(x).toFixed(2)}" cy="${p.Y(timeAt(x)).toFixed(2)}" r="8"/>`);
      p.raw(words(p.X(at[0]), p.Y(at[1]), name));
    }
    return finish('extrapolation', p, {
      id: 'bivariate-sugar-range',
      title: 'The line y = 84.5 - 0.92x inside and outside the range of the data',
      desc: 'A falling straight line on axes of water temperature, from 0 to 100 degrees Celsius, and time, from -20 to 100 seconds. The band from 20 to 60 degrees is shaded and labelled range of the data; the line is solid inside it and dashed outside it. A dot on the line at 35 degrees, inside the band, is labelled interpolation. A dot at 95 degrees, far to the right of the band and below the level of 0 seconds, is labelled extrapolation.',
    });
  },

  // ---- lesson 1: a scatter diagram, one point per day ----
  'bivariate-cafe': () => scatter({
    points: DATA.cafe,
    x: [10, 30, 5],
    y: [0, 70, 10],
    xlabel: 'Highest temperature (degrees Celsius)',
    ylabel: 'Cold drinks sold',
    id: 'bivariate-cafe',
    title: 'Cold drinks sold against the highest temperature, on 10 days at a cafe',
    desc: `A scatter diagram with one point for each of 10 days. The horizontal axis is the highest temperature, from 10 to 30 degrees Celsius. The vertical axis is the number of cold drinks sold, from 0 to 70. The points, as (temperature, drinks), are ${listPairs(DATA.cafe)}. They rise from left to right, close to a straight line.`,
  }),

  // ---- lesson 2: describing correlation (the worked example) ----
  'bivariate-mountain': () => scatter({
    points: DATA.mountain,
    x: [0, 1000, 200],
    y: [12, 19, 1],
    xlabel: 'Height above sea level (metres)',
    ylabel: 'Temperature at noon (degrees Celsius)',
    id: 'bivariate-mountain',
    title: 'Temperature at noon against height above sea level, at 10 places on a mountain path',
    desc: `A scatter diagram with one point for each of 10 places. The horizontal axis is the height above sea level, from 0 to 1000 metres. The vertical axis is the temperature at noon, from 12 to 19 degrees Celsius. The points, as (height, temperature), are ${listPairs(DATA.mountain)}. They fall from left to right, close to a straight line.`,
  }),

  // ---- Check your knowledge 2: question figures (the desc gives the data, never the kind of correlation) ----
  'bivariate-apples': () => scatter({
    points: DATA.apples,
    x: [100, 200, 20],
    y: [0, 10, 2],
    xlabel: 'Mass of the apple (grams)',
    ylabel: 'Number of seeds',
    id: 'bivariate-apples',
    title: 'The number of seeds against the mass, for 12 apples',
    desc: `A scatter diagram with one point for each of 12 apples. The horizontal axis is the mass, from 100 to 200 grams. The vertical axis is the number of seeds, from 0 to 10. The points, as (mass, seeds), are ${listPairs(DATA.apples)}.`,
  }),
  'bivariate-houses': () => scatter({
    points: DATA.houses,
    x: [0, 50, 10],
    y: [0, 14, 2],
    xlabel: 'House number',
    ylabel: 'Letters delivered in a week',
    id: 'bivariate-houses',
    title: 'Letters delivered in one week against the house number, for 12 houses in a street',
    desc: `A scatter diagram with one point for each of 12 houses. The horizontal axis is the house number, from 0 to 50. The vertical axis is the number of letters delivered in the week, from 0 to 14. The points, as (house number, letters), are ${listPairs(DATA.houses)}.`,
  }),
  'bivariate-fertiliser': () => scatter({
    points: DATA.fertiliser,
    x: [0, 100, 20],
    y: [0, 6, 1],
    xlabel: 'Fertiliser (grams per square metre)',
    ylabel: 'Yield (kilograms)',
    id: 'bivariate-fertiliser',
    title: 'The yield of 11 plots against the amount of fertiliser given',
    desc: `A scatter diagram with one point for each of 11 plots. The horizontal axis is the fertiliser, from 0 to 100 grams per square metre. The vertical axis is the yield, from 0 to 6 kilograms. The points, as (fertiliser, yield), are ${listPairs(DATA.fertiliser)}.`,
  }),

  // ---- Check your knowledge 3: a question figure (the desc gives the data, never r) ----
  'bivariate-battery': () => scatter({
    points: DATA.battery,
    x: [0, 10, 2],
    y: [0, 100, 20],
    xlabel: 'Hours in use',
    ylabel: 'Charge left (per cent)',
    id: 'bivariate-battery',
    title: 'The charge left in a battery against the number of hours it has been in use, 10 readings',
    desc: `A scatter diagram with one point for each of 10 readings. The horizontal axis is the hours in use, from 0 to 10. The vertical axis is the charge left, from 0 to 100 per cent. The points, as (hours, charge), are ${listPairs(DATA.battery)}.`,
  }),

  'bivariate-revision': () => scatter({
    points: DATA.revision,
    x: [0, 12, 2],
    y: [0, 50, 10],
    xlabel: 'Hours of revision',
    ylabel: 'Quiz mark (out of 50)',
    id: 'bivariate-revision',
    title: 'The quiz mark against the hours of revision, for 10 students',
    desc: `A scatter diagram with one point for each of 10 students. The horizontal axis is the hours of revision, from 0 to 12. The vertical axis is the quiz mark, from 0 to 50. The points, as (hours, mark), are ${listPairs(DATA.revision)}. Nine of the points run from (2, 8) at the left to (11, 28) at the right; the point (6, 41) lies far above them.`,
  }),

  // ---- lesson 5: the cafe data again, with its given regression line ----
  'bivariate-cafe-line': () => scatter({
    points: DATA.cafe,
    line: CAFE_LINE,
    x: [10, 30, 5],
    y: [0, 70, 10],
    xlabel: 'Highest temperature, x (degrees Celsius)',
    ylabel: 'Cold drinks sold, y',
    id: 'bivariate-cafe-line',
    title: 'The cafe data with the regression line y = -14.2 + 2.76x',
    desc: `The 10 points of the cafe data, as (temperature, drinks): ${listPairs(DATA.cafe)}. A dashed straight line, the regression line y = -14.2 + 2.76x, runs from about 13.4 drinks at 10 degrees Celsius to about 68.6 drinks at 30 degrees Celsius. The points lie close to it, some above and some below.`,
  }),

  // ---- lesson 7: two distinct sections of the data set on one diagram ----
  'bivariate-july-two-stations': () => {
    const oxford = julyPairs('Oxford');
    const lerwick = julyPairs('Lerwick');
    const drawn = scatter({
      points: [...lerwick, ...oxford],
      x: [50, 350, 50],
      y: [10, 30, 5],
      xlabel: 'Total sunshine in July (hours)',
      ylabel: 'Mean daily maximum (degrees Celsius)',
      id: 'bivariate-july-two-stations',
      title: 'July at Lerwick and Oxford, 1991 to 2020: mean daily maximum temperature against total sunshine',
      desc: `A scatter diagram with 60 points, one for each July from 1991 to 2020 at each of two stations. The horizontal axis is the total sunshine in the month, from 50 to 350 hours; the vertical axis is the mean daily maximum temperature, from 10 to 30 degrees Celsius. The points form two separate groups. Lerwick's 30 points, as (sunshine, temperature), are ${listPairs(lerwick)}. Oxford's 30 points are ${listPairs(oxford)}. Every Lerwick point is an open square, below 17 degrees Celsius, and every Oxford point is a filled circle, above 20 degrees Celsius.`,
    });
    // Lerwick's points come first: turn each of those circles into an open square, the second marker shape.
    let seen = 0;
    const marked = drawn.replace(/<circle class="pt"( data-x="[^"]*" data-y="[^"]*") cx="([\d.]+)" cy="([\d.]+)" r="6"\/>/g, (circle, data, x, y) => {
      seen += 1;
      return seen <= lerwick.length ? squareMark(Number(x), Number(y), data) : circle;
    });
    return drawOver(marked, `<g data-key="stations"><circle class="pt" cx="470" cy="292" r="7"/>${words(488, 300, 'Oxford', { anchor: 'start' })}${squareMark(470, 332)}${words(488, 340, 'Lerwick', { anchor: 'start' })}</g>`);
  },
};
