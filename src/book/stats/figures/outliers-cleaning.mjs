// Figures for the "Outliers and cleaning data" topic page (src/pages/courses/a-level-statistics/outliers-cleaning.html).
// Three box plots with their outliers marked by crosses. The Oxford March one is drawn from the practice data set itself
// (src/book/stats/data-set/met-office-stations-v1.csv), read here at build time, with the quartile rule taught in
// Location and spread (the median of each half, leaving out the median when the count is odd), so the figure cannot
// disagree with the data or with the working on the page.
import { readFileSync } from 'node:fs';
import { boxPlot, frame, finish } from '../figure-lib.mjs';
import { levelSpan, stroke, words } from '../figure-extras.mjs';

const CSV = new URL('../data-set/met-office-stations-v1.csv', import.meta.url);

/** The values of one column for one station and month, all 30 years, from the clean data set. */
export function monthlyValues(station, month, columnName) {
  const [header, ...lines] = readFileSync(CSV, 'utf8').trim().split(/\r?\n/);
  const names = header.split(',');
  const at = names.indexOf(columnName);
  return lines.map((line) => line.split(',')).filter((cells) => cells[0] === station && Number(cells[2]) === month).map((cells) => Number(cells[at]));
}

const medianOfSorted = (sorted) => {
  const middle = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(middle)] : (sorted[middle - 1] + sorted[middle]) / 2;
};

/** The quartiles by the median-of-each-half rule, the 1.5 x IQR fences, and the box plot's whisker ends and outliers. */
export function boxPlotSummary(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  const q1 = medianOfSorted(sorted.slice(0, half));
  const q3 = medianOfSorted(sorted.slice(sorted.length - half));
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const kept = sorted.filter((v) => v >= lowerFence && v <= upperFence);
  const round = (v) => Math.round(v * 1e6) / 1e6;
  return {
    min: kept[0], q1: round(q1), median: round(medianOfSorted(sorted)), q3: round(q3), max: kept[kept.length - 1],
    outliers: sorted.filter((v) => v < lowerFence || v > upperFence),
  };
}

/** Lesson 1's twelve cycling times, in minutes, in the order the page gives them. */
export const CYCLING_TIMES = [18, 22, 25, 19, 47, 21, 24, 23, 20, 26, 17, 28];

export const FIGURES = {
  // ---- lesson 5: the same times with and without 47, as two box plots on one scale ----
  'outliers-cleaning-without-47': () => {
    const plots = [
      { name: 'All 12 times', ...boxPlotSummary(CYCLING_TIMES), top: 76 },
      { name: 'Without 47', ...boxPlotSummary(CYCLING_TIMES.filter((time) => time !== 47)), top: 226 },
    ];
    const p = frame('twoBoxPlots', { xmin: 15, xmax: 50, ymax: 1, xticks: [15, 20, 25, 30, 35, 40, 45, 50], xlabel: 'Time to cycle to work (minutes)', height: 440, leftAxis: false });
    const at = (value) => Number(p.X(value).toFixed(2));
    for (const { name, min, q1, median, q3, max, outliers, top } of plots) {
      const [middle, foot] = [top + 38, top + 76];
      const whiskers = [stroke(at(min), middle, at(q1), middle), stroke(at(q3), middle, at(max), middle), ...[min, max].map((end) => stroke(at(end), middle - 18, at(end), middle + 18))].join('');
      const box = `<rect class="box" x="${at(q1)}" y="${top}" width="${(at(q3) - at(q1)).toFixed(2)}" height="${foot - top}"/>${stroke(at(median), top, at(median), foot, 'line median')}`;
      const crosses = outliers.map((value) => `<path class="line outlier" data-value="${value}" d="M${at(value) - 8} ${middle - 8}l16 16m-16 0l16 -16"/>`).join('');
      p.raw(`<g class="box-plot" data-min="${min}" data-q1="${q1}" data-median="${median}" data-q3="${q3}" data-max="${max}">${words(at(15) + 4, top - 18, name, { anchor: 'start', alt: true })}${whiskers}${box}${crosses}</g>`);
    }
    const [all, without] = plots;
    return finish('twoBoxPlots', p, {
      id: 'outliers-cleaning-without-47',
      title: 'Box plots of the cycling times with and without 47 minutes, on one scale',
      desc: `Two box plots, one above the other, on one scale from 15 to 50 minutes. The upper one, for all 12 times, has whiskers from ${all.min} to ${all.max}, a box from ${all.q1} to ${all.q3}, the median at ${all.median} and a cross at 47. The lower one, for the 11 times without 47, has whiskers from ${without.min} to ${without.max}, a box from ${without.q1} to ${without.q3} and the median at ${without.median}. It has no cross.`,
    });
  },

  // ---- lesson 3, worked example: the cut-offs of both rules on one scale ----
  'outliers-cleaning-two-rules': () => {
    const { q1, q3 } = boxPlotSummary(CYCLING_TIMES);
    const mean = CYCLING_TIMES.reduce((total, time) => total + time, 0) / CYCLING_TIMES.length;
    const sigma = Math.sqrt(CYCLING_TIMES.reduce((total, time) => total + (time - mean) ** 2, 0) / CYCLING_TIMES.length);
    const p = frame('twoRules', { xmin: 5, xmax: 50, ymax: 1, xticks: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], xlabel: 'Time to cycle to work (minutes)', height: 460, leftAxis: false });
    const rules = [
      { name: '1.5 \u00d7 IQR rule', from: q1 - 1.5 * (q3 - q1), to: q3 + 1.5 * (q3 - q1), y: 190, look: 'guide' },
      { name: 'mean \u00b1 2 standard deviations', from: mean - 2 * sigma, to: mean + 2 * sigma, y: 90, look: 'guide-dot' },
    ];
    for (const { name, from, to, y, look } of rules) {
      p.raw(`<g data-rule-from="${from.toFixed(2)}" data-rule-to="${to.toFixed(2)}">${[from, to].map((at) => stroke(p.X(at), y, p.X(at), p.Y(0), look)).join('')}${levelSpan(p.X(from), p.X(to), y)}</g>`);
      p.raw(words(p.X((from + to) / 2), y - 18, name, { size: 'small' }) + words(p.X(to) + 12, y + 8, to.toFixed(look === 'guide' ? 1 : 2), { anchor: 'start', size: 'small', alt: true }));
    }
    const [fences, twoSigma] = rules; // the lower ends: the first inside its line, clear of the other rule's line
    p.raw(words(p.X(fences.from) + 8, fences.y + 32, fences.from.toFixed(1), { anchor: 'start', size: 'small', alt: true }) + words(p.X(twoSigma.from) - 8, twoSigma.y + 32, twoSigma.from.toFixed(2), { anchor: 'end', size: 'small', alt: true }));
    p.raw(words(p.X(mean), 122, `mean ${mean.toFixed(2)}`, { size: 'small', alt: true }));
    p.raw(`<g data-mean="${mean.toFixed(2)}">${stroke(p.X(mean), 81, p.X(mean), 99, 'line')}</g>`);
    for (const time of [...CYCLING_TIMES].sort((a, b) => a - b)) p.raw(`<circle class="pt" data-value="${time}" cx="${p.X(time).toFixed(2)}" cy="300" r="5"/>`);
    p.raw(words(p.X(47), 280, '47', { alt: true }));
    return finish('twoRules', p, {
      id: 'outliers-cleaning-two-rules',
      title: 'The cut-offs of both rules for the twelve cycling times, on one scale',
      desc: `Twelve dots on a scale from 5 to 50 minutes, at ${[...CYCLING_TIMES].sort((a, b) => a - b).join(', ')}. Above them are two level bars. The lower one, for the 1.5 times IQR rule, runs from the fence at ${rules[0].from} to the fence at ${rules[0].to}. The upper one, for the mean plus or minus 2 standard deviations, runs from ${rules[1].from.toFixed(2)} to ${rules[1].to.toFixed(2)}, with a mark in its middle at the mean, ${mean.toFixed(2)}. The upper bar is longer at both ends. The dot at 47 is beyond both bars.`,
    });
  },

  // ---- lesson 1: the fences, 1.5 box-lengths beyond the quartiles, with the twelve times as dots below ----
  'outliers-cleaning-fences': () => {
    const { q1, q3, median, outliers } = boxPlotSummary(CYCLING_TIMES);
    const reach = 1.5 * (q3 - q1);
    const [lower, upper] = [q1 - reach, q3 + reach];
    const p = frame('fences', { xmin: 5, xmax: 50, ymax: 1, xticks: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], xlabel: 'Time to cycle to work (minutes)', height: 460, leftAxis: false });
    for (const [name, at] of [['lower fence', lower], ['upper fence', upper]]) {
      p.raw(`<g data-fence="${at}">${stroke(p.X(at), p.Y(0.94), p.X(at), p.Y(0), 'guide')}</g>`);
      p.raw(words(p.X(at), p.Y(0.94) - 12, name, { size: 'small', alt: true }));
    }
    const [boxTop, boxFoot, spans] = [p.Y(0.58), p.Y(0.36), p.Y(0.7)];
    p.raw(`<rect class="box" data-q1="${q1}" data-q3="${q3}" x="${p.X(q1).toFixed(2)}" y="${boxTop.toFixed(2)}" width="${(p.X(q3) - p.X(q1)).toFixed(2)}" height="${(boxFoot - boxTop).toFixed(2)}"/>`);
    p.raw(stroke(p.X(median), boxTop, p.X(median), boxFoot, 'line median'));
    for (const [from, to, name] of [[lower, q1, '1.5 \u00d7 IQR'], [q1, q3, 'IQR'], [q3, upper, '1.5 \u00d7 IQR']]) {
      p.raw(levelSpan(p.X(from), p.X(to), spans) + words((p.X(from) + p.X(to)) / 2, spans - 18, name, { size: 'small' }));
    }
    const row = p.Y(0.14);
    for (const time of [...CYCLING_TIMES].sort((a, b) => a - b)) {
      p.raw(`<circle class="pt" data-value="${time}" data-outlier="${outliers.includes(time)}" cx="${p.X(time).toFixed(2)}" cy="${row.toFixed(2)}" r="5"/>`);
    }
    p.raw(words(p.X(outliers[0]), row - 20, `${outliers[0]}`, { alt: true }));
    return finish('fences', p, {
      id: 'outliers-cleaning-fences',
      title: 'The twelve cycling times, the box from quartile to quartile, and the two fences',
      desc: `Twelve dots on a scale from 5 to 50 minutes, at ${[...CYCLING_TIMES].sort((a, b) => a - b).join(', ')}. Above them a box runs from the lower quartile, ${q1}, to the upper quartile, ${q3}; its length is the interquartile range (IQR). A dashed line, the lower fence, stands 1.5 of those lengths to the left of the box, at ${lower}, and another, the upper fence, 1.5 lengths to the right, at ${upper}. Every dot is between the fences except the one at ${outliers[0]}, beyond the upper fence.`,
    });
  },

  // ---- lesson 2: the commuters' cycling times from lesson 1, with the one outlier marked ----
  'outliers-cleaning-commute': () => boxPlot({
    min: 17, q1: 19.5, median: 22.5, q3: 25.5, max: 28, outliers: [47],
    scale: { from: 15, to: 50, step: 5 },
    xlabel: 'Time to cycle to work (minutes)',
    id: 'outliers-cleaning-commute',
    title: 'Box plot of the 12 cycling times, with one outlier marked',
    desc: 'A box plot on a scale from 15 to 50 minutes. The lower whisker starts at 17. The box runs from the lower quartile, 19.5, to the upper quartile, 25.5, with the median at 22.5. The upper whisker ends at 28, the largest time that is not an outlier. A cross at 47 marks the outlier, well to the right of the whisker.',
  }),

  // ---- check your knowledge, lesson 2: a box plot with two outliers (the question asks for the range) ----
  'outliers-cleaning-clinic': () => boxPlot({
    min: 12, q1: 18, median: 21, q3: 25, max: 33, outliers: [41, 46],
    scale: { from: 10, to: 50, step: 5 },
    xlabel: 'Waiting time (minutes)',
    id: 'outliers-cleaning-clinic',
    title: 'Box plot of the waiting times at a clinic',
    desc: 'A box plot on a scale from 10 to 50 minutes. The lower whisker starts at 12. The box runs from 18 to 25, with the median at 21. The upper whisker ends at 33. Two crosses, at 41 and at 46, mark outliers to the right of the upper whisker.',
  }),

  // ---- lesson 4: Oxford's 30 March values of the mean daily maximum temperature, from the data set ----
  'outliers-cleaning-oxford-march': () => {
    const summary = boxPlotSummary(monthlyValues('Oxford', 3, 'tmax_degC'));
    return boxPlot({
      ...summary,
      scale: { from: 6, to: 15, step: 1 },
      xlabel: 'Mean daily maximum temperature (degrees Celsius)',
      id: 'outliers-cleaning-oxford-march',
      title: 'Box plot of the mean daily maximum temperature in March at Oxford, 1991 to 2020',
      desc: `A box plot of the 30 March values on a scale from 6 to 15 degrees Celsius. The lower whisker starts at ${summary.min}. The box runs from the lower quartile, ${summary.q1}, to the upper quartile, ${summary.q3}, with the median at ${summary.median}. The upper whisker ends at ${summary.max}. One cross, at ${summary.outliers.join(' and ')}, marks an outlier well to the left of the lower whisker.`,
    });
  },
};
