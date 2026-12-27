// Figures for the normal distribution topic page (src/pages/courses/a-level-statistics/normal.html).
// Each is drawn from the numbers it shows: the normal curves from their mean and standard deviation (normalCurve works
// out the curve itself), the histograms from their class frequencies, which each description lists in full so that a
// reader who cannot see the picture has the same data. The question figure (the Oxford rainfall) gives its data and
// never says what shape it has: that is the question.
import { histogram, normalCurve, frame, finish } from '../figure-lib.mjs';
import { normalBelow, stroke, words, wordsOnHatch, zBelow } from '../figure-extras.mjs';

/** "993 to 995 grams: 3, 995 to 997 grams: 8, ..." for a description. */
const listClasses = (classes, unit) => classes.map(([lo, hi, frequency]) => `${lo} to ${hi} ${unit}: ${frequency}`).join(', ');

// Lesson 1: 500 bags of rice from one machine (the page's own made-up data). The frequencies are the counts that
// N(1005, 4 squared) gives for 500 bags, rounded, where each end class also takes the tail beyond it (so the first
// class counts every bag under 995 grams: 3, where 993 to 995 alone would be 2). They add up to 500 and are
// symmetrical about 1005.
export const RICE_CLASSES = [
  [993, 995, 3], [995, 997, 8], [997, 999, 22], [999, 1001, 46], [1001, 1003, 75], [1003, 1005, 96],
  [1005, 1007, 96], [1007, 1009, 75], [1009, 1011, 46], [1011, 1013, 22], [1013, 1015, 8], [1015, 1017, 3],
];

// Lesson 5: the lengths of 200 leaves from one tree (the page's own made-up data).
export const LEAF_CLASSES = [[3, 4, 6], [4, 5, 28], [5, 6, 66], [6, 7, 68], [7, 8, 27], [8, 9, 5]];

// Lesson 5 question: the monthly rainfall at Oxford in the practice data set (rain_mm, all 360 months from 1991 to
// 2020), counted into these classes. test-unit/stats-normal.test.mjs counts them again from the CSV.
export const OXFORD_RAIN_CLASSES = [
  [0, 20, 40], [20, 40, 82], [40, 60, 94], [60, 80, 60], [80, 100, 51], [100, 120, 22], [120, 140, 6], [140, 160, 4], [160, 200, 1],
];

// The rice model of lessons 1 to 3 and the Flip it examples: N(1005, 4 squared), masses in grams.
const RICE = { mu: 1005, sigma: 4 };
const bell = (z) => Math.exp(-(z * z) / 2); // the curve's height as a share of its peak, z standard deviations out
/** The area, as a percentage, within k standard deviations of the mean: 68, 95 and 99.7 as the page rounds them. */
const percentWithin = (k) => { const area = 100 * (2 * normalBelow(k) - 1); return k === 3 ? Math.round(area * 10) / 10 : Math.round(area); };

/**
 * One rice curve with named boundaries. `edges`: [{ at, name, anchor }], a line down from the curve with its name under the
 * axis (anchor 'end' keeps the name to the left of the line, clear of the mean);
 * `shade`: { from, to } hatched; `areas`: [{ z, height, text, hatched }], words placed z standard deviations from the
 * mean at a height given as a share of the peak.
 */
function riceCurve({ edges = [], shade, areas, xticks = [RICE.mu], id, title, desc }) {
  const { mu, sigma } = RICE;
  const [xmin, xmax] = [mu - 4 * sigma, mu + 4 * sigma];
  const p = frame('normalCurve', { xmin, xmax, ymax: 1.15, xticks, xlabel: 'Mass of a bag, x (grams)', leftAxis: false, height: 380 });
  const height = (x) => bell((x - mu) / sigma);
  const [from, to] = [shade.from ?? xmin, shade.to ?? xmax];
  p.shade(height, () => 0, from, to, { cls: 'shade-hatch' }).raw(`<g class="shaded-region" data-from="${from.toFixed(4)}" data-to="${to.toFixed(4)}"></g>`);
  p.curve(height, { samples: 400 });
  for (const { at, name, anchor = 'middle' } of edges) {
    p.raw(`<g data-edge="${name}" data-at="${at.toFixed(4)}">${stroke(p.X(at), p.Y(height(at)), p.X(at), p.Y(0) + 8, 'line')}</g>`);
    if (name) p.raw(words(p.X(at) + (anchor === 'end' ? 8 : 0), p.Y(0) + 32, name, { alt: true, anchor }));
  }
  for (const { z, height: up, text, hatched = false } of areas) p.raw((hatched ? wordsOnHatch : words)(p.X(mu + z * sigma), p.Y(up), text));
  return finish('normalCurve', p, { id, title, desc }, ` data-mu="${mu}" data-sigma="${sigma}"`);
}

/**
 * A normal curve whose mean or standard deviation is not known: the axis names only the values the question gives, and
 * the mean as \u03bc. `edges`: [{ below, name }], a boundary with that much area to its left; `hatched`: [[from, to]],
 * areas between those shares of the whole; `areas`: [{ z, height, text, onHatch }], as in riceCurve.
 */
function unknownCurve({ edges, hatched, areas, id, title, desc }) {
  const p = frame('normalCurve', { xmin: -4, xmax: 4, ymax: 1.15, xticks: [], xlabel: 'x', leftAxis: false, height: 380 });
  const boundary = (share) => (share <= 0 ? p.xmin : share >= 1 ? p.xmax : zBelow(share));
  for (const [from, to] of hatched) p.shade(bell, () => 0, boundary(from), boundary(to), { cls: 'shade-hatch' }).raw(`<g class="shaded-region" data-area-from="${from}" data-area-to="${to}"></g>`);
  p.curve(bell, { samples: 400 });
  p.raw(`${stroke(p.X(0), p.Y(1), p.X(0), p.Y(0) + 8, 'guide')}${words(p.X(0), p.Y(0) + 32, '\u03bc', { alt: true })}`);
  for (const { below, name } of edges) {
    const z = zBelow(below);
    p.raw(`<g data-edge="${name}" data-below="${below}">${stroke(p.X(z), p.Y(bell(z)), p.X(z), p.Y(0) + 8, 'line')}${words(p.X(z), p.Y(0) + 32, name)}</g>`);
  }
  for (const { z, height, text, onHatch = false } of areas) p.raw((onHatch ? wordsOnHatch : words)(p.X(z), p.Y(height), text));
  return finish('normalCurve', p, { id, title, desc });
}

export const FIGURES = {
  // ---- lesson 1: the histogram scaled to area 1, with the curve over it ----
  'normal-rice-scaled': () => {
    const { mu, sigma } = RICE;
    const bags = RICE_CLASSES.reduce((total, [, , frequency]) => total + frequency, 0);
    const density = (x) => bell((x - mu) / sigma) / (sigma * Math.sqrt(2 * Math.PI));
    const p = frame('normalCurve', { xmin: mu - 4 * sigma, xmax: mu + 4 * sigma, ymax: 0.12, xticks: [993, 997, 1001, 1005, 1009, 1013, 1017], yticks: [0.02, 0.04, 0.06, 0.08, 0.1, 0.12], xlabel: 'Mass of a bag, x (grams)', ylabel: 'Scaled so that the total area is 1' });
    for (const [lo, hi, frequency] of RICE_CLASSES) {
      const height = frequency / (bags * (hi - lo));
      p.raw(`<rect class="stat-bar" data-lo="${lo}" data-hi="${hi}" data-density="${height.toFixed(4)}" x="${p.X(lo).toFixed(2)}" y="${p.Y(height).toFixed(2)}" width="${(p.X(hi) - p.X(lo)).toFixed(2)}" height="${(p.Y(0) - p.Y(height)).toFixed(2)}"/>`);
    }
    p.curve(density, { samples: 400 });
    return finish('normalCurve', p, {
      id: 'normal-rice-scaled',
      title: 'The rice histogram scaled to a total area of 1, with a smooth bell-shaped curve over the bars',
      desc: `The same twelve bars, from 993 to 1017 grams, with a new vertical scale that makes their total area 1. The heights are ${RICE_CLASSES.map(([lo, hi, frequency]) => `${lo} to ${hi} grams: ${(frequency / (bags * (hi - lo))).toFixed(3)}`).join(', ')}. A smooth bell-shaped curve, highest at 1005 grams, is drawn over the bars. It passes close to the middle of the top of every bar.`,
    }, ` data-mu="${mu}" data-sigma="${sigma}"`);
  },

  // ---- lesson 2, worked examples: less than 1001.4 and more than 1012 ----
  'normal-rice-less-than': () => riceCurve({
    edges: [{ at: 1001.4, name: '1001.4', anchor: 'end' }],
    shade: { to: 1001.4 },
    areas: [],
    id: 'normal-rice-less-than',
    title: 'The rice curve with the area to the left of 1001.4 grams hatched',
    desc: 'The normal curve with mean 1005. A line stands at 1001.4 grams, to the left of the mean. The area under the curve to the left of the line is hatched. It is less than half of the whole area.',
  }),
  'normal-rice-more-than': () => riceCurve({
    edges: [{ at: 1012, name: '1012' }],
    shade: { from: 1012 },
    areas: [],
    id: 'normal-rice-more-than',
    title: 'The rice curve with the area to the right of 1012 grams hatched',
    desc: 'The normal curve with mean 1005. A line stands at 1012 grams, well to the right of the mean. The small area under the curve to the right of the line is hatched.',
  }),

  // ---- lesson 3: the mirror image of the area to the right of -0.84 ----
  'normal-standard-mirror': () => normalCurve({
    mu: 0,
    sigma: 1,
    shade: [{ to: 0.84 }],
    xlabel: 'z',
    id: 'normal-standard-mirror',
    title: 'The standard normal curve, with the area to the left of z = 0.84 hatched',
    desc: 'The bell-shaped curve of Z again, with the axis marked at -3, -2, -1, 0, 1, 2 and 3. The area under the curve to the left of 0.84 is hatched: all of the left half and part of the right half. It is the mirror image, in the line z = 0, of the area to the right of -0.84.',
  }),

  // ---- lesson 4, worked examples: sketches with an unknown mean ----
  'normal-unknown-mean': () => unknownCurve({
    edges: [{ below: 0.85, name: '20' }],
    hatched: [[0, 0.85]],
    areas: [{ z: 0, height: 0.35, text: '0.85', onHatch: true }],
    id: 'normal-unknown-mean',
    title: 'A normal curve with unknown mean, and an area of 0.85 hatched to the left of 20',
    desc: 'A bell-shaped curve with its centre marked \u03bc. A line at 20 stands to the right of the centre. The area to its left, most of the area under the curve, is hatched and labelled 0.85. The axis shows only \u03bc and 20.',
  }),
  'normal-both-unknown': () => unknownCurve({
    edges: [{ below: 0.1, name: '31' }, { below: 0.75, name: '58' }],
    hatched: [[0, 0.1], [0.75, 1]],
    areas: [{ z: -2.3, height: 0.26, text: '0.1' }, { z: 1.9, height: 0.42, text: '0.25' }],
    id: 'normal-both-unknown',
    title: 'A normal curve with unknown mean and standard deviation, with a lower tail and an upper tail hatched',
    desc: 'A bell-shaped curve with its centre marked \u03bc. A line at 31 stands to the left of the centre, and the area to its left is hatched and labelled 0.1. A line at 58 stands to the right of the centre, nearer to it, and the area to its right is hatched and labelled 0.25. The axis shows only 31, \u03bc and 58.',
  }),

  // ---- lesson 5, worked example: a model that gives probability to negative masses ----
  'normal-parcels': () => {
    const [mu, sigma] = [2.1, 1.6];
    const height = (x) => bell((x - mu) / sigma);
    const p = frame('normalCurve', { xmin: -4, xmax: 8, ymax: 1.15, xticks: [-4, -2, 0, 2, 4, 6, 8], xlabel: 'Mass of a parcel, x (kg)', leftAxis: false, height: 380 });
    p.shade(height, () => 0, p.xmin, 0, { cls: 'shade-hatch' }).raw(`<g class="shaded-region" data-from="${p.xmin}" data-to="0"></g>`).curve(height, { samples: 400 });
    p.raw(stroke(p.X(0), p.Y(height(0)), p.X(0), p.Y(0), 'line'));
    p.raw(words(110, 130, 'below 0 kg:', { anchor: 'start' }) + words(110, 164, 'impossible', { anchor: 'start' }) + stroke(190, 176, p.X(-0.35), p.Y(0.12), 'tick'));
    return finish('normalCurve', p, {
      id: 'normal-parcels',
      title: 'The normal curve with mean 2.1 and standard deviation 1.6, with the area below 0 kg hatched',
      desc: 'A bell-shaped curve, highest at 2.1 kg, on an axis marked from -4 to 8 kg. The area to the left of 0 is hatched and labelled impossible: about 9% of the whole area.',
    }, ` data-mu="${mu}" data-sigma="${sigma}"`);
  },

  // ---- lesson 1: 68%, 95% and 99.7%, three copies of the rice curve on one axis ----
  'normal-rice-bands': () => {
    const { mu, sigma } = RICE;
    const p = frame('normalBands', { xmin: mu - 4 * sigma, xmax: mu + 4 * sigma, ymax: 3.6, xticks: [-3, -2, -1, 0, 1, 2, 3].map((k) => mu + k * sigma), xlabel: 'Mass of a bag, x (grams)', leftAxis: false, height: 640 });
    [1, 2, 3].forEach((k, i) => {
      const floor = 2.4 - i * 1.2;
      const curve = (x) => floor + bell((x - mu) / sigma);
      const [from, to] = [mu - k * sigma, mu + k * sigma];
      p.raw(`<g data-within="${k}" data-from="${from}" data-to="${to}" data-percent="${percentWithin(k)}">`);
      p.shade(curve, () => floor, from, to, { cls: 'shade-hatch' }).curve(curve, { samples: 400 });
      if (floor > 0) p.raw(stroke(p.X(p.xmin), p.Y(floor), p.X(p.xmax), p.Y(floor), 'tick'));
      for (const x of [from, to]) p.raw(stroke(p.X(x), p.Y(curve(x)), p.X(x), p.Y(floor), 'line'));
      p.raw(wordsOnHatch(p.X(mu), p.Y(floor + 0.3), `about ${percentWithin(k)}%`, { size: k === 1 ? 'small' : '' }));
      p.raw('</g>');
    });
    return finish('normalBands', p, {
      id: 'normal-rice-bands',
      title: 'Three copies of the rice curve, with the area within 1, 2 and 3 standard deviations of the mean hatched',
      desc: 'Three copies of the normal curve with mean 1005 and standard deviation 4, one above another on the same axis, marked at 993, 997, 1001, 1005, 1009, 1013 and 1017 grams. In the first, the area from 1001 to 1009 grams is hatched and labelled about 68%. In the second, the area from 997 to 1013 grams is hatched and labelled about 95%. In the third, the area from 993 to 1017 grams is hatched and labelled about 99.7%: nearly everything under the curve.',
    });
  },

  // ---- lesson 1, worked example: 68% in the middle leaves 16% in each tail ----
  'normal-rice-tails': () => {
    const tail = `${(100 - percentWithin(1)) / 2}%`;
    return riceCurve({
      xticks: [RICE.mu - RICE.sigma, RICE.mu, RICE.mu + RICE.sigma],
      edges: [{ at: RICE.mu - RICE.sigma, name: '' }, { at: RICE.mu + RICE.sigma, name: '' }],
      shade: { from: RICE.mu + RICE.sigma },
      areas: [{ z: 0, height: 0.35, text: `${percentWithin(1)}%` }, { z: -2.1, height: 0.32, text: tail }, { z: 2.1, height: 0.32, text: tail }],
      id: 'normal-rice-tails',
      title: 'The rice curve split at 1001 and 1009 grams, with the area above 1009 hatched',
      desc: 'The normal curve with mean 1005 and standard deviation 4, split into three areas by lines at 1001 and 1009 grams. The middle area is labelled 68%. The two tails, below 1001 and above 1009, are the same size and each is labelled 16%. The upper tail is hatched.',
    });
  },

  // ---- lesson 3: the same area on the scale of x and on the scale of z ----
  'normal-two-scales': () => {
    const { mu, sigma } = RICE;
    const at = 1011;
    const z = (at - mu) / sigma;
    const p = frame('normalCurve', { xmin: mu - 4 * sigma, xmax: mu + 4 * sigma, ymin: -0.55, ymax: 1.1, xticks: [], xlabel: 'z, standard deviations above the mean', leftAxis: false, height: 560 });
    const height = (x) => bell((x - mu) / sigma);
    p.shade(height, () => 0, p.xmin, at, { cls: 'shade-hatch' }).raw(`<g class="shaded-region" data-from="${p.xmin}" data-to="${at}" data-z="${z}"></g>`);
    p.curve(height, { samples: 400 });
    p.raw(stroke(p.X(p.xmin), p.Y(0), p.X(p.xmax), p.Y(0), 'axis'));
    for (const k of [-3, -2, -1, 0, 1, 2, 3]) {
      const x = p.X(mu + k * sigma);
      p.raw(stroke(x, p.Y(0), x, p.Y(0) + 8, 'tick') + words(x, p.Y(0) + 32, `${mu + k * sigma}`, { size: 'small' }));
      p.raw(stroke(x, p.Y(-0.55), x, p.Y(-0.55) + 8, 'tick') + words(x, p.Y(-0.55) + 32, `${k}`, { size: 'small' }));
    }
    p.raw(words((p.X(p.xmin) + p.X(at)) / 2 - 16, p.Y(0) + 72, 'Mass of a bag, x (grams)', { alt: true }));
    p.raw(stroke(p.X(at), p.Y(0.62), p.X(at), p.Y(0), 'line') + stroke(p.X(at), p.Y(0), p.X(at), p.Y(-0.55), 'guide'));
    p.raw(words(p.X(at) + 12, p.Y(0.72), `x = ${at}`, { anchor: 'start' }) + words(p.X(at) + 12, p.Y(0.58), `z = ${z}`, { anchor: 'start' }));
    // The frame marks a break on its own axis, which here is the z scale; the break belongs to the grams, which start at 989.
    const drawn = finish('normalCurve', p, {
      id: 'normal-two-scales',
      title: 'One normal curve with two scales under it: the mass in grams, and the z-value',
      desc: 'A normal curve above two axes. The first is the mass of a bag, marked at 993, 997, 1001, 1005, 1009, 1013 and 1017 grams. The second, lined up under it, is z, marked at -3, -2, -1, 0, 1, 2 and 3, so 1005 grams is above z = 0 and 1009 grams is above z = 1. A line at 1011 grams runs down through both axes and meets the second at z = 1.5. The area under the curve to the left of the line is hatched: it is the same area on either scale.',
    }, ` data-mu="${mu}" data-sigma="${sigma}"`);
    const rise = (p.Y(-0.55) - p.Y(0)).toFixed(2);
    return drawn.replace('<polyline class="axis axis-break"', `<polyline class="axis axis-break" transform="translate(0 -${rise})"`);
  },

  // ---- Flip it, three worked examples: the area is known, the boundary is not ----
  'normal-flip-lower-area': () => riceCurve({
    edges: [{ at: RICE.mu + zBelow(0.9) * RICE.sigma, name: 'a' }],
    shade: { to: RICE.mu + zBelow(0.9) * RICE.sigma },
    areas: [{ z: 0, height: 0.35, text: 'area 0.9', hatched: true }],
    id: 'normal-flip-lower-area',
    title: 'The rice curve with an area of 0.9 hatched to the left of a boundary a',
    desc: 'The normal curve with mean 1005. A line at a boundary marked a stands well to the right of the mean. The area to its left, most of the area under the curve, is hatched and labelled area 0.9.',
  }),
  'normal-flip-upper-area': () => riceCurve({
    edges: [{ at: RICE.mu + zBelow(0.95) * RICE.sigma, name: 'b' }],
    shade: { from: RICE.mu + zBelow(0.95) * RICE.sigma },
    areas: [{ z: 0, height: 0.35, text: '0.95' }, { z: 2.3, height: 0.26, text: '0.05' }],
    id: 'normal-flip-upper-area',
    title: 'The rice curve with an area of 0.05 hatched to the right of a boundary b',
    desc: 'The normal curve with mean 1005. A line at a boundary marked b stands well to the right of the mean. The small area to its right is hatched and labelled 0.05. The rest of the area, to the left of b, is labelled 0.95.',
  }),
  'normal-flip-middle-area': () => riceCurve({
    edges: [{ at: RICE.mu + zBelow(0.025) * RICE.sigma, name: 'lower limit' }, { at: RICE.mu + zBelow(0.975) * RICE.sigma, name: 'upper limit' }],
    shade: { from: RICE.mu + zBelow(0.025) * RICE.sigma, to: RICE.mu + zBelow(0.975) * RICE.sigma },
    areas: [{ z: 0, height: 0.35, text: '0.95', hatched: true }, { z: -2.7, height: 0.2, text: '0.025' }, { z: 2.7, height: 0.2, text: '0.025' }],
    id: 'normal-flip-middle-area',
    title: 'The rice curve with the middle area of 0.95 hatched, between a lower and an upper limit',
    desc: 'The normal curve with mean 1005. Two lines, marked lower limit and upper limit, stand at the same distance on either side of the mean. The area between them is hatched and labelled 0.95. Each of the two small tails outside them is labelled 0.025.',
  }),

  // ---- lesson 1: the data that suggests a normal model ----
  'normal-rice-histogram': () => histogram({
    classes: RICE_CLASSES,
    xlabel: 'Mass of a bag (grams)',
    id: 'normal-rice-histogram',
    title: 'A histogram of the masses of 500 bags of rice',
    desc: `Twelve bars of equal width, 2 grams each, from 993 to 1017 grams, with frequency density on the vertical axis. The bars rise to the two tallest in the middle, either side of 1005 grams, and fall away the same on both sides. The frequencies are ${listClasses(RICE_CLASSES, 'grams')}.`,
  }),

  // ---- lesson 1: the model N(1005, 4 squared), with its points of inflection ----
  'normal-rice-curve': () => normalCurve({
    mu: 1005,
    sigma: 4,
    inflection: true,
    xlabel: 'Mass of a bag, x (grams)',
    id: 'normal-rice-curve',
    title: 'The normal curve with mean 1005 and standard deviation 4',
    desc: 'A bell-shaped curve, highest at 1005 grams, with a dashed line down from the peak to the axis. It is symmetrical about that line. The axis is marked at 993, 997, 1001, 1005, 1009, 1013 and 1017 grams: the mean and 1, 2 and 3 standard deviations either side. Dots mark the two points of inflection, at 1001 and 1009 grams. The curve is almost touching the axis beyond 993 and 1017 grams.',
  }),

  // ---- lesson 2: P(998 < X < 1008), the third worked example ----
  'normal-rice-between': () => normalCurve({
    mu: 1005,
    sigma: 4,
    shade: [{ from: 998, to: 1008 }],
    xlabel: 'Mass of a bag, x (grams)',
    id: 'normal-rice-between',
    title: 'The normal curve with mean 1005 and standard deviation 4, with the area from 998 to 1008 hatched',
    desc: 'The bell-shaped curve of the rice model, highest at 1005 grams, with the axis marked at 993, 997, 1001, 1005, 1009, 1013 and 1017 grams. The area under the curve from 998 grams to 1008 grams is hatched. It covers the peak and more of the curve on the left of the mean than on the right.',
  }),

  // ---- lesson 3: P(Z > -0.84), the second worked example ----
  'normal-standard-shaded': () => normalCurve({
    mu: 0,
    sigma: 1,
    shade: [{ from: -0.84 }],
    xlabel: 'z',
    id: 'normal-standard-shaded',
    title: 'The standard normal curve, with the area to the right of z = -0.84 hatched',
    desc: 'The bell-shaped curve of Z, highest at 0, with the axis marked at -3, -2, -1, 0, 1, 2 and 3. The area under the curve to the right of -0.84 is hatched: all of the right half and part of the left half.',
  }),

  // ---- lesson 5: a sample whose histogram looks normal ----
  'normal-leaves-histogram': () => histogram({
    classes: LEAF_CLASSES,
    xlabel: 'Length of a leaf (cm)',
    id: 'normal-leaves-histogram',
    title: 'A histogram of the lengths of 200 leaves',
    desc: `Six bars of equal width, 1 cm each, from 3 to 9 cm, with frequency density on the vertical axis. The two tallest bars are in the middle, from 5 to 7 cm, and the bars fall away on both sides, roughly the same on each side. The frequencies are ${listClasses(LEAF_CLASSES, 'cm')}.`,
  }),

  // ---- lesson 5 question: is a normal model reasonable for the Oxford rainfall? (the shape is not described) ----
  'normal-oxford-rain': () => histogram({
    classes: OXFORD_RAIN_CLASSES,
    xlabel: 'Monthly rainfall at Oxford (mm)',
    id: 'normal-oxford-rain',
    title: 'A histogram of the monthly rainfall at Oxford, 1991 to 2020',
    desc: `A histogram of all 360 months, with frequency density on the vertical axis. The classes are 20 mm wide up to 160 mm, and the last class is 40 mm wide. The frequencies are ${listClasses(OXFORD_RAIN_CLASSES, 'mm')}.`,
  }),
};
