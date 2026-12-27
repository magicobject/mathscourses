// Figures for the "Modelling with probability" topic page (src/pages/courses/a-level-statistics/probability-modelling.html).
// Two probability trees and two bar charts from the Statistics figure library, each drawn from the numbers the page uses.
// The bar charts are counted here from the practice data set's CSV (src/book/stats/data-set/met-office-stations-v1.csv),
// so a picture cannot disagree with the data. Every description gives each branch's or bar's number, so a reader who
// cannot see the picture has the same data. A question figure's title and description give the data only, never the
// answer.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { distributionBars, finish, frame, tree } from '../figure-lib.mjs';
import { words } from '../figure-extras.mjs';

const CSV_PATH = join(dirname(fileURLToPath(import.meta.url)), '..', 'data-set', 'met-office-stations-v1.csv');

/** The rows of one station, as objects keyed by the CSV's column names. */
function stationRows(station) {
  const [header, ...lines] = readFileSync(CSV_PATH, 'utf8').trim().split(/\r?\n/);
  const columns = header.split(',');
  return lines
    .map((line) => Object.fromEntries(line.split(',').map((cell, i) => [columns[i], cell])))
    .filter((row) => row.station === station);
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** How many rows of each calendar month (1 to 12) pass the test. */
function countsByMonth(rows, passes) {
  return MONTH_NAMES.map((_, i) => rows.filter((row) => Number(row.month) === i + 1 && passes(row)).length);
}

/** A bar chart of the share of the chosen months that fall in each calendar month (the shares add up to 1). */
function shareByMonth({ counts, what, ylabel, id, title, descStart }) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  const listed = counts.map((n, i) => `${MONTH_NAMES[i]} ${n}`).join(', ');
  return distributionBars({
    table: counts.map((n, i) => [i + 1, n / total]),
    xlabel: 'Calendar month (1 is January)',
    ylabel,
    yStep: 0.05,
    id,
    title,
    desc: `${descStart} Each bar is the number of ${what} in that calendar month divided by ${total}. The counts are: ${listed}.`,
  });
}

/** "First stage: Main fails 0.02 and Main works 0.98. After Main fails: ..." for a two-stage tree's description. */
function treeDesc(first, second) {
  const show = (b) => `${b.label} ${b.p}`;
  const after = first.map((b, i) => `After ${b.label}, the branches are ${second[i].map(show).join(' and ')}.`).join(' ');
  return `A probability tree with two stages. The first branches are ${first.map(show).join(' and ')}. ${after}`;
}

const twoStageTree = ({ first, second, id, title }) => tree({ first, second, id, title, desc: treeDesc(first, second) });

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** The probability of a visit on each day of the week from the days' weights, the weekend hatched, on a scale to 0.3. */
function dayChart(weights, { id, title, descStart }) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const p = frame('dayBars', { xmin: 0, xmax: 8, ymax: 0.3, xticks: [1, 2, 3, 4, 5, 6, 7], yticks: [0.1, 0.2, 0.3], xlabel: 'Day of the visit', ylabel: 'Probability', xtickFormat: (day) => DAYS[day - 1] });
  weights.forEach((weight, i) => {
    const [day, height] = [i + 1, weight / total];
    const look = day > 5 ? 'class="bar-hatch" fill="url(#hatch)"' : 'class="stat-bar"';
    p.raw(`<rect ${look} data-day="${DAYS[i]}" data-weight="${weight}" data-total="${total}" x="${p.X(day - 0.2).toFixed(2)}" y="${p.Y(height).toFixed(2)}" width="${(p.X(0.4) - p.X(0)).toFixed(2)}" height="${(p.Y(0) - p.Y(height)).toFixed(2)}"/>`);
    p.raw(words(p.X(day), p.Y(height) - 12, `${weight}/${total}`, { size: 'small' }));
  });
  return finish('dayBars', p, { id, title, desc: `${descStart} The bars are: ${weights.map((weight, i) => `${DAYS[i]} ${weight}/${total}`).join(', ')}. The bars for Saturday and Sunday are hatched.` });
}

export const FIGURES = {
  // ---- lesson 3, worked example: visits equally likely on every day, then weighted towards the weekend ----
  'probability-modelling-equal-days': () => dayChart([1, 1, 1, 1, 1, 1, 1], {
    id: 'probability-modelling-equal-days',
    title: 'The probability of a visit on each day when every day is equally likely',
    descStart: 'Seven thin bars of the same height, one for each day from Monday to Sunday, with probability on the vertical axis.',
  }),
  'probability-modelling-weighted-days': () => dayChart([1, 1, 1, 1, 1, 3, 3], {
    id: 'probability-modelling-weighted-days',
    title: 'The probability of a visit on each day when a weekend day has three times the weight of a weekday',
    descStart: 'Seven thin bars, one for each day from Monday to Sunday, on the same scale as before. The five weekday bars are shorter than they were, and the two weekend bars are three times as tall as a weekday bar.',
  }),

  // ---- lesson 3, worked example: a main server and a backup that can fail for the same reason ----
  'probability-modelling-servers': () => twoStageTree({
    first: [{ label: 'Main fails', p: 0.02 }, { label: 'Main works', p: 0.98 }],
    second: [
      [{ label: 'Backup fails', p: 0.25 }, { label: 'Backup works', p: 0.75 }],
      [{ label: 'Backup fails', p: 0.015 }, { label: 'Backup works', p: 0.985 }],
    ],
    id: 'probability-modelling-servers',
    title: 'A tree for whether the main server fails, then whether the backup server fails',
  }),

  // ---- lesson 3, check questions: a sunny Saturday, then a sunny Sunday ----
  'probability-modelling-q-weekend': () => twoStageTree({
    first: [{ label: 'Saturday sunny', p: 0.4 }, { label: 'Saturday not sunny', p: 0.6 }],
    second: [
      [{ label: 'Sunday sunny', p: 0.7 }, { label: 'Sunday not sunny', p: 0.3 }],
      [{ label: 'Sunday sunny', p: 0.2 }, { label: 'Sunday not sunny', p: 0.8 }],
    ],
    id: 'probability-modelling-q-weekend',
    title: 'A tree for whether Saturday is sunny, then whether Sunday is sunny',
  }),

  // ---- lesson 4, worked example: where Oxford's frosty months fall in the year (1991 to 2020) ----
  'probability-modelling-oxford-frost': () => shareByMonth({
    counts: countsByMonth(stationRows('Oxford'), (row) => Number(row.airfrost_days) >= 1),
    what: 'frosty months',
    ylabel: 'Share of the frosty months',
    id: 'probability-modelling-oxford-frost',
    title: 'Oxford, 1991 to 2020: the share of the frosty months that fall in each calendar month',
    descStart: 'Twelve thin bars, one for each calendar month from 1 (January) to 12 (December). A frosty month is a month with at least one day of air frost.',
  }),

  // ---- lesson 4, check question: where Lerwick's wet months fall in the year (1991 to 2020) ----
  'probability-modelling-q-lerwick': () => shareByMonth({
    counts: countsByMonth(stationRows('Lerwick'), (row) => Number(row.rain_mm) > 100),
    what: 'wet months',
    ylabel: 'Share of the wet months',
    id: 'probability-modelling-q-lerwick',
    title: 'Lerwick, 1991 to 2020: the share of the wet months that fall in each calendar month',
    descStart: 'Twelve thin bars, one for each calendar month from 1 (January) to 12 (December). A wet month is a month with more than 100 millimetres of rain.',
  }),
};
