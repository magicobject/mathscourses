// The Further Statistics figure library (docs/further-statistics-plan.md, stage E4). It re-exports the Statistics
// figures this book reuses unchanged (src/book/stats/figure-lib.mjs: a title and a desc or it throws, ids prefixed,
// data-* attributes carrying the inputs, hatching never colour alone, deterministic output) and adds the few it needs:
//   eventLine({ length, events, unitLabel })        events as marks on a time line (data-at on each mark)
//   barsWithMean({ ...distributionBars, mark })     distribution bars plus a dashed vertical line at mark.at, labelled
//   trialStrip({ outcomes, labels })                a row of boxes, one per trial (F, S or ?)
//   densityCurve({ fn, domain, shade, marks, second, third, legend })  a curve from its function, hatched areas,
//                                                   marked values; a second curve dashed and a third dotted. Optional:
//                                                   yticks, readings (a point read across and down), points, callouts,
//                                                   axisBands (a thick stretch of an axis) and spans (labelled distances)
//   twoNormalCurves({ nullCurve, alternativeCurve, critical, tail })  two normal curves, the Type I area hatched one way
//                                                   and the Type II area the other; spans adds labelled distances
//   comparisonBars({ categories, observed, expected })  observed bars solid beside expected bars hatched
//   horizontalBars({ categories, values })          one solid horizontal bar per named category (long names fit)
//   intervalStack({ mu, intervals })                repeated confidence intervals against the true mean; a miss is dashed
//   pairedDots({ pairs, labels })                   paired values, one row each: a filled dot, an open dot, a joining line
//   scatterWithGuides({ meanLines, meanPoint, residuals, lineOfXOnY, lineLabels })  a scatter diagram with dashed
//                                                   mean lines, residuals to the given line and a line of x on y
//   rankLine({ values: [{ x, group, rank }], centre, labels })  values on a number line, each with its rank above it;
//                                                   group 'first' a filled dot, 'second' an open square; a dashed centre
import { distributionBars, normalCurve, scatter, histogram } from '../stats/figure-lib.mjs';
import { plane, label, HATCH_FILL, HATCH_STROKE } from '../alevel/figure-lib.mjs';

export { distributionBars, normalCurve, scatter, histogram };

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const num = (n) => String(Math.round(n * 1e6) / 1e6);

const requireMeta = (name, { id, title, desc }) => {
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error(`${name}: id must be lower-case letters, digits and hyphens`);
  if (!title || !String(title).trim()) throw new Error(`${name} "${id}": the title must not be empty`);
  if (!desc || !String(desc).trim()) throw new Error(`${name} "${id}": the desc must not be empty`);
};

/** A time line from 0 to `length` with a mark for each event, so "events at random in an interval" can be seen. */
export function eventLine({ length, events, unitLabel, tickEvery = 1, id, title, desc }) {
  requireMeta('eventLine', { id, title, desc });
  if (!Number.isFinite(length) || !(length > 0)) throw new Error('eventLine: length must be above 0');
  if (!unitLabel) throw new Error('eventLine: the line needs a unit label');
  if (!Number.isFinite(tickEvery) || !(tickEvery > 0)) throw new Error('eventLine: tickEvery must be above 0');
  if (!Array.isArray(events)) throw new Error('eventLine: events must be a list of times');
  for (const at of events) {
    if (!Number.isFinite(at) || at < 0 || at > length) throw new Error(`eventLine: the event at ${at} is outside 0 to ${length}`);
  }
  const p = plane({ xmin: 0, xmax: length, ymin: 0, ymax: 1, width: 720, height: 200, left: 40, right: 40, top: 40, bottom: 80, grid: false, axes: false, ticks: false });
  const baseline = p.Y(0.5);
  p.raw(`<line class="axis" x1="${fmt(p.X(0))}" y1="${fmt(baseline)}" x2="${fmt(p.X(length))}" y2="${fmt(baseline)}"/>`);
  for (let t = 0; t <= length + 1e-9; t += tickEvery) {
    p.raw(`<line class="tick" x1="${fmt(p.X(t))}" y1="${fmt(baseline)}" x2="${fmt(p.X(t))}" y2="${fmt(baseline + 8)}"/>`);
    p.raw(`<text class="svg-t small" data-tick-x="${num(t)}" x="${fmt(p.X(t))}" y="${fmt(baseline + 32)}" text-anchor="middle">${label(num(t))}</text>`);
  }
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt(p.X(length / 2))}" y="${fmt(baseline + 62)}" text-anchor="middle">${label(unitLabel)}</text>`);
  for (const at of events) {
    // A filled diamond on the line: a shape, so the events do not rely on colour.
    const [cx, half] = [p.X(at), 11];
    p.raw(`<polygon class="event-mark" data-at="${num(at)}" points="${fmt(cx)},${fmt(baseline - half)} ${fmt(cx + half)},${fmt(baseline)} ${fmt(cx)},${fmt(baseline + half)} ${fmt(cx - half)},${fmt(baseline)}"/>`);
  }
  return p.svg({ id, title, desc }).replace('<svg class="graph-svg"', `<svg class="graph-svg stats-fig" data-figure="eventLine" data-length="${num(length)}" data-events="${events.length}"`);
}

const attributeOf = (tag, name) => Number(new RegExp(`${name}="([-\\d.]+)"`).exec(tag)[1]);

/** distributionBars with a dashed vertical line at `mark.at` (for example the mean) and its label above the picture's
 * top edge of the bars. The line's position is read back from the bars' own positions, so it always agrees with them.
 * `marks` takes several in place of one: [{ at, label, row }], each name centred over its own line, row 1 the highest. Give two
 * marks that are close different rows, and a yStep that leaves room above the bars. */
export function barsWithMean({ mark, marks, ...barOptions }) {
  const svg = distributionBars(barOptions);
  if (mark && marks) throw new Error('barsWithMean: give mark or marks, not both');
  const allMarks = marks ?? [mark];
  if (!Array.isArray(allMarks) || allMarks.length < 1 || !allMarks.every((each) => each && Number.isFinite(each.at) && each.label)) throw new Error('barsWithMean: give mark: { at, label }, or marks: a list of them');
  const bars = [...svg.matchAll(/<rect [^>]*data-x="[^"]*"[^>]*>/g)].map(([tag]) => ({ x: attributeOf(tag, 'data-x'), centre: attributeOf(tag, ' x') + attributeOf(tag, 'width') / 2, bottom: attributeOf(tag, ' y') + attributeOf(tag, 'height') }));
  if (bars.length < 2) throw new Error('barsWithMean: needs at least two bars to place the line');
  const [first, last] = [bars[0], bars[bars.length - 1]];
  for (const { at: value } of allMarks) if (value < first.x || value > last.x) throw new Error(`barsWithMean: the mark at ${value} is outside the bars`);
  const placeOf = (value) => first.centre + ((value - first.x) / (last.x - first.x)) * (last.centre - first.centre);
  const top = attributeOf(/<line class="axis" x1="([\d.]+)" y1="[\d.]+" x2="\1"[^>]*>/.exec(svg)[0], 'y2'); // the vertical axis's upper end
  if (marks) {
    const named = marks.map(({ at: value, label: name, row = 1 }) => {
      const baseline = top + 14 + (row - 1) * 28;
      return `<line class="guide mean-mark" data-mark="${num(value)}" x1="${fmt(placeOf(value))}" y1="${fmt(bars[0].bottom)}" x2="${fmt(placeOf(value))}" y2="${fmt(baseline + 7)}"/>`
        + `<text class="svg-t small mean-label" x="${fmt(placeOf(value))}" y="${fmt(baseline)}" text-anchor="middle">${label(name)}</text>`;
    });
    return svg.replace('</svg>', `${named.join('')}</svg>`);
  }
  const at = placeOf(mark.at);
  const anchor = at > 520 ? 'end' : 'start';
  const textX = anchor === 'end' ? at - 8 : at + 8;
  const extra = `<line class="guide mean-mark" data-mark="${num(mark.at)}" x1="${fmt(at)}" y1="${fmt(bars[0].bottom)}" x2="${fmt(at)}" y2="${fmt(top)}"/>`
    + `<text class="svg-t small mean-label" x="${fmt(textX)}" y="${fmt(top + 14)}" text-anchor="${anchor}">${label(mark.label)}</text>`;
  return svg.replace('</svg>', `${extra}</svg>`);
}

const TRIAL_OUTCOMES = new Set(['F', 'S', '?']);

/** A row of boxes, one per trial in order, each holding F (a failure), S (a success) or ? (a trial to fill in), with
 * the trial number under it. A success box has a thicker border as well as its letter, so it never relies on colour. */
export function trialStrip({ outcomes, labels, id, title, desc }) {
  requireMeta('trialStrip', { id, title, desc });
  if (!Array.isArray(outcomes) || outcomes.length === 0 || outcomes.length > 12) throw new Error('trialStrip: give 1 to 12 outcomes');
  for (const outcome of outcomes) if (!TRIAL_OUTCOMES.has(outcome)) throw new Error(`trialStrip: an outcome must be F, S or ?, not ${outcome}`);
  const underneath = labels ?? outcomes.map((_, i) => String(i + 1));
  if (underneath.length !== outcomes.length) throw new Error('trialStrip: give one label for each outcome');
  const p = plane({ xmin: 0, xmax: outcomes.length, ymin: 0, ymax: 1, width: 720, height: 220, left: 30, right: 30, top: 30, bottom: 70, grid: false, axes: false, ticks: false });
  const side = Math.min(p.X(1) - p.X(0) - 12, 110);
  const top = p.Y(1) + 10;
  outcomes.forEach((outcome, i) => {
    const centre = (p.X(i) + p.X(i + 1)) / 2;
    const look = outcome === 'S' ? 'curve trial-success' : 'axis trial-box';
    p.raw(`<rect class="${look}" data-trial="${i + 1}" data-outcome="${outcome}" x="${fmt(centre - side / 2)}" y="${fmt(top)}" width="${fmt(side)}" height="${fmt(side)}" rx="8"/>`);
    p.raw(`<text class="svg-t big" x="${fmt(centre)}" y="${fmt(top + side / 2 + 10)}" text-anchor="middle">${label(outcome)}</text>`);
    p.raw(`<text class="svg-t small" data-label="${i + 1}" x="${fmt(centre)}" y="${fmt(top + side + 34)}" text-anchor="middle">${label(underneath[i])}</text>`);
  });
  return p.svg({ id, title, desc }).replace('<svg class="graph-svg"', `<svg class="graph-svg stats-fig" data-figure="trialStrip" data-trials="${outcomes.length}"`);
}

const niceStep = (span, target = 6) => {
  const raw = span / target;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw);
};
/** Steps from `from` to `to` (inclusive) at `step`, without floating drift. */
const stepsOf = (from, to, step) => {
  const out = [];
  for (let i = 0; from + i * step <= to + 1e-9; i += 1) out.push(Math.round((from + i * step) * 1e9) / 1e9);
  return out;
};
/** The text anchor and x for a label at pixel `at` in a 720-wide picture, so a long label never runs off either side. */
const anchoredAt = (at) => (at > 540 ? ['end', at - 8] : at < 180 ? ['start', at + 8] : ['middle', at]);

// solid, dashed, dotted (book-alevel.css): the curves differ by line style, never colour alone
const CURVE_LOOKS = ['curve', 'curve-b', 'curve-c'];

/** A tick given as a number is labelled with it; { at, text } is labelled with its text (such as 1/3, or a letter). */
const tickOf = (tick) => (typeof tick === 'number' ? { at: tick, text: num(tick) } : { at: tick?.at, text: tick?.text });

/** What densityCurve can add to its curves. Every position is in graph coordinates, so each addition agrees with the
 * curve it is about:
 *   readings   [{ x, curve }]                a dot on the curve (1, 2 or 3) at x, with dashed lines to both axes
 *   points     [x, ...]                      a dot on the first curve at each x, with no dashed lines
 *   callouts   [{ x, y, text, to: [x, y] }]  text beside the curves, with a thin line to the place it names
 *   axisBands  [{ axis, from, to, label }]   a thick stretch of the x-axis or y-axis, to show a set of values
 *   spans      [{ from, to, y, label }]      a two-headed arrow at height y, labelled with the distance it shows, and
 *                                            a dashed line from each end down to the x-axis */
function drawAdditions(p, { curves, readings, points, callouts, axisBands, spans, top }) {
  const isInside = (x, y) => Number.isFinite(x) && Number.isFinite(y) && x >= p.xmin && x <= p.xmax && y >= 0 && y <= top;
  for (const { x, curve = 1 } of readings) {
    const y = curves[curve - 1]?.(x);
    if (!isInside(x, y)) throw new Error(`densityCurve: the reading at ${x} is not on curve ${curve} inside the picture`);
    p.line(p.xmin, y, x, y, { cls: 'guide' });
    p.line(x, 0, x, y, { cls: 'guide' });
    p.raw(`<circle class="pt" data-reading-x="${num(x)}" data-reading-y="${num(y)}" cx="${fmt(p.X(x))}" cy="${fmt(p.Y(y))}" r="7"/>`);
  }
  for (const x of points) {
    const y = curves[0](x);
    if (!isInside(x, y)) throw new Error(`densityCurve: the point at ${x} is not on the curve inside the picture`);
    p.raw(`<circle class="pt" data-point-x="${num(x)}" data-point-y="${num(y)}" cx="${fmt(p.X(x))}" cy="${fmt(p.Y(y))}" r="7"/>`);
  }
  for (const { axis, from, to, label: text } of axisBands) {
    if (axis !== 'x' && axis !== 'y') throw new Error('densityCurve: an axis band is on the x or the y axis');
    if (!(to > from) || !(axis === 'x' ? isInside(from, 0) && isInside(to, 0) : isInside(p.xmin, from) && isInside(p.xmin, to))) throw new Error('densityCurve: an axis band must run upwards, inside the picture');
    const ends = axis === 'x' ? [p.X(from), p.Y(0), p.X(to), p.Y(0)] : [p.X(p.xmin), p.Y(from), p.X(p.xmin), p.Y(to)];
    p.raw(`<line class="curve axis-band" style="stroke-width:12" data-band="${axis}" data-from="${num(from)}" data-to="${num(to)}" x1="${fmt(ends[0])}" y1="${fmt(ends[1])}" x2="${fmt(ends[2])}" y2="${fmt(ends[3])}"/>`);
    if (!text) continue;
    if (axis === 'x') p.raw(`<text class="svg-t small" data-band-label="x" x="${fmt((ends[0] + ends[2]) / 2)}" y="${fmt(ends[1] - 18)}" text-anchor="middle">${label(text)}</text>`);
    else p.raw(`<text class="svg-t small" data-band-label="y" x="${fmt(ends[0] + 16)}" y="${fmt((ends[1] + ends[3]) / 2 + 7)}" text-anchor="start">${label(text)}</text>`);
  }
  for (const { from, to, y, label: text } of spans) {
    if (!(to > from) || !isInside(from, y) || !isInside(to, y)) throw new Error('densityCurve: a labelled distance must run upwards, inside the picture');
    if (!text) throw new Error('densityCurve: every distance needs a label');
    const [x1, x2, height] = [p.X(from), p.X(to), p.Y(y)];
    for (const x of [from, to]) p.line(x, 0, x, y, { cls: 'guide' });
    p.raw(`<line class="axis" data-span="${num(to - from)}" data-from="${num(from)}" data-to="${num(to)}" x1="${fmt(x1)}" y1="${fmt(height)}" x2="${fmt(x2)}" y2="${fmt(height)}"/>`);
    for (const [x, inward] of [[x1, 12], [x2, -12]]) p.raw(`<polygon class="arrowhead" points="${fmt(x)},${fmt(height)} ${fmt(x + inward)},${fmt(height - 6)} ${fmt(x + inward)},${fmt(height + 6)}"/>`);
    p.raw(`<text class="svg-t" data-span-label="${num(to - from)}" x="${fmt((x1 + x2) / 2)}" y="${fmt(height - 14)}" text-anchor="middle">${label(text)}</text>`);
  }
  for (const { x, y, text, to, anchor = 'middle' } of callouts) {
    if (!text) throw new Error('densityCurve: every callout needs its text');
    if (!isInside(x, y) || !Array.isArray(to) || !isInside(...to)) throw new Error('densityCurve: a callout and the place it names must be inside the picture');
    p.raw(`<line class="tick" data-callout-to="${to.map(num).join(',')}" x1="${fmt(p.X(x))}" y1="${fmt(p.Y(y) + 8)}" x2="${fmt(p.X(to[0]))}" y2="${fmt(p.Y(to[1]))}"/>`);
    p.raw(`<text class="svg-t small" data-callout="true" x="${fmt(p.X(x))}" y="${fmt(p.Y(y))}" text-anchor="${anchor}">${label(text)}</text>`);
  }
}

/** Any density (or other curve) drawn from its function over `domain`, with up to two more curves (dashed, then
 * dotted) and a legend naming each, hatched areas under the first curve (data-from/data-to), areas under the second
 * curve hatched the other way (shadeSecond, the Type II area of twoNormalCurves), areas under the first curve hatched
 * the other way (shadeOther; with isOver the hatching has no background, so it can cross an area hatched already), and marked x values
 * (data-mark) such as a critical value. The vertical scale is labelled only at the `yticks` given: a density's height
 * is rarely read. A curve that is NaN outside an interval is drawn only inside it. drawAdditions, above, lists the
 * readings, points, callouts, axis bands and labelled distances that can be added. */
export function densityCurve({ fn, domain, shade = [], shadeSecond = [], shadeOther = [], marks = [], second, third, legend, xticks, yticks = [], ymax, readings = [], points = [], callouts = [], axisBands = [], spans = [], xlabel, ylabel = '', id, title, desc }) {
  requireMeta('densityCurve', { id, title, desc });
  if (typeof fn !== 'function') throw new Error('densityCurve: fn must be a function of x');
  if (!Array.isArray(domain) || domain.length !== 2 || !domain.every(Number.isFinite) || !(domain[1] > domain[0])) throw new Error('densityCurve: domain must be [from, to], running upwards');
  if (!xlabel) throw new Error('densityCurve: the x-axis needs a name');
  if (third && !second) throw new Error('densityCurve: give a second curve before a third');
  const curves = [fn, second, third].filter(Boolean);
  if (curves.some((curve) => typeof curve !== 'function')) throw new Error('densityCurve: every curve must be a function of x');
  if (legend !== undefined && (!Array.isArray(legend) || legend.length !== curves.length)) throw new Error('densityCurve: give one legend entry for each curve');
  const [xmin, xmax] = domain;
  const heights = curves.flatMap((curve) => Array.from({ length: 401 }, (_, i) => curve(xmin + ((xmax - xmin) * i) / 400)).filter(Number.isFinite));
  const top = ymax ?? Math.max(...heights) * 1.15;
  if (!(top > 0)) throw new Error('densityCurve: the curves never rise above 0');
  const ticks = (xticks ?? stepsOf(xmin, xmax, niceStep(xmax - xmin))).map(tickOf);
  for (const { at: x, text } of ticks) if (!Number.isFinite(x) || x < xmin || x > xmax || !text) throw new Error(`densityCurve: the tick ${x} is outside the domain`);
  const heightTicks = yticks.map(tickOf);
  for (const { at: y, text } of heightTicks) if (!Number.isFinite(y) || y < 0 || y > top || !text) throw new Error(`densityCurve: the height tick ${y} is outside the picture`);
  const p = plane({ xmin, xmax, ymin: 0, ymax: top, width: 720, height: 400, left: heightTicks.length > 0 ? 88 : 56, right: 40, top: 56, bottom: 96, grid: false, axes: false, ticks: false });
  const bottom = p.Y(0);
  for (const { from = xmin, to = xmax } of shade) {
    if (!Number.isFinite(from) || !Number.isFinite(to) || !(to > from)) throw new Error('densityCurve: a shaded region must run upwards');
    if (from < xmin || to > xmax) throw new Error(`densityCurve: the shaded region ${from} to ${to} is outside the domain`);
    p.shade(fn, () => 0, from, to, { cls: 'shade-hatch' });
    p.raw(`<g class="shaded-region" data-from="${num(from)}" data-to="${num(to)}"></g>`);
  }
  if (shadeSecond.length > 0 && !second) throw new Error('densityCurve: shadeSecond needs a second curve');
  const otherWay = [...shadeSecond.map((region) => ({ ...region, under: second, name: 'shaded-region-b' })), ...shadeOther.map((region) => ({ ...region, under: fn, name: 'shaded-region-other' }))];
  for (const { from = xmin, to = xmax, under, name, isOver = false } of otherWay) {
    if (!Number.isFinite(from) || !Number.isFinite(to) || !(to > from)) throw new Error('densityCurve: a shaded region must run upwards');
    if (from < xmin || to > xmax) throw new Error(`densityCurve: the shaded region ${from} to ${to} is outside the domain`);
    const patternId = `${id}-hatch-${isOver ? 'c' : 'b'}`;
    p.defs(`<pattern id="${patternId}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">${isOver ? '' : `<rect width="12" height="12" fill="${HATCH_FILL}"/>`}<line x1="0" y1="0" x2="0" y2="12" stroke="${HATCH_STROKE}" stroke-width="3"/></pattern>`);
    const outline = [];
    for (let i = 0; i <= 240; i += 1) { const x = from + ((to - from) * i) / 240; outline.push(`${fmt(p.X(x))},${fmt(p.Y(under(x)))}`); }
    outline.push(`${fmt(p.X(to))},${fmt(bottom)}`, `${fmt(p.X(from))},${fmt(bottom)}`);
    p.raw(`<polygon class="shade-hatch-b" fill="url(#${patternId})" points="${outline.join(' ')}"/>`);
    p.raw(`<g class="${name}" data-from="${num(from)}" data-to="${num(to)}"></g>`);
  }
  curves.forEach((curve, i) => p.curve(curve, { cls: CURVE_LOOKS[i], samples: 400 }));
  p.raw(`<line class="axis" x1="${fmt(p.X(xmin))}" y1="${fmt(bottom)}" x2="${fmt(p.X(xmax))}" y2="${fmt(bottom)}"/>`);
  for (const { at: x, text } of ticks) {
    p.raw(`<line class="tick" x1="${fmt(p.X(x))}" y1="${fmt(bottom)}" x2="${fmt(p.X(x))}" y2="${fmt(bottom + 8)}"/>`);
    p.raw(`<text class="svg-t small" data-tick-x="${num(x)}" x="${fmt(p.X(x))}" y="${fmt(bottom + 32)}" text-anchor="middle">${label(text)}</text>`);
  }
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt((p.X(xmin) + p.X(xmax)) / 2)}" y="${fmt(bottom + 72)}" text-anchor="middle">${label(xlabel)}</text>`);
  for (const { at: y, text } of heightTicks) {
    p.raw(`<line class="tick" x1="${fmt(p.X(xmin) - 8)}" y1="${fmt(p.Y(y))}" x2="${fmt(p.X(xmin))}" y2="${fmt(p.Y(y))}"/>`);
    p.raw(`<text class="svg-t small" data-tick-y="${num(y)}" x="${fmt(p.X(xmin) - 14)}" y="${fmt(p.Y(y) + 7)}" text-anchor="end">${label(text)}</text>`);
  }
  if (ylabel) {
    p.raw(`<line class="axis" x1="${fmt(p.X(xmin))}" y1="${fmt(bottom)}" x2="${fmt(p.X(xmin))}" y2="${fmt(p.Y(top))}"/>`);
    p.raw(`<text class="svg-t alt" data-axis="y" x="${fmt(p.X(xmin))}" y="${fmt(p.Y(top) - 18)}" text-anchor="start">${label(ylabel)}</text>`);
  }
  drawAdditions(p, { curves, readings, points, callouts, axisBands, spans, top });
  for (const { x, label: text, height: markHeight = 0.55, anchor: chosenAnchor } of marks) {
    if (!Number.isFinite(x) || x < xmin || x > xmax) throw new Error(`densityCurve: the mark at ${x} is outside the domain`);
    if (!text) throw new Error('densityCurve: every mark needs a label');
    // `height` (a share of the picture's) lifts a name above a curve that would cross it; `anchor` puts it to one side.
    const lineTop = p.Y(top * markHeight);
    const [anchor, textX] = chosenAnchor === 'end' ? ['end', p.X(x) - 8] : chosenAnchor === 'start' ? ['start', p.X(x) + 8] : anchoredAt(p.X(x));
    p.raw(`<line class="guide value-mark" data-mark="${num(x)}" x1="${fmt(p.X(x))}" y1="${fmt(bottom)}" x2="${fmt(p.X(x))}" y2="${fmt(lineTop)}"/>`);
    p.raw(`<text class="svg-t small mark-label" x="${fmt(textX)}" y="${fmt(lineTop - 12)}" text-anchor="${anchor}">${label(text)}</text>`);
  }
  (legend ?? []).forEach((text, i) => {
    const y = 30 + i * 34;
    p.raw(`<line class="${CURVE_LOOKS[i]}" data-legend="${i + 1}" x1="${fmt(620)}" y1="${fmt(y - 7)}" x2="${fmt(676)}" y2="${fmt(y - 7)}"/>`);
    p.raw(`<text class="svg-t small" x="${fmt(608)}" y="${fmt(y)}" text-anchor="end">${label(text)}</text>`);
  });
  return p.svg({ id, title, desc }).replace('<svg class="graph-svg"', `<svg class="graph-svg stats-fig" data-figure="densityCurve" data-curves="${curves.length}"`);
}

const normalDensity = ({ mu, sigma }) => (x) => Math.exp(-(((x - mu) / sigma) ** 2) / 2) / (sigma * Math.sqrt(2 * Math.PI));

/** The sampling distribution of a test statistic if H0 is true (solid) and if H1 is true (dashed), with a marked
 * critical value. The Type I error area (under the H0 curve, in the critical region) is hatched one way and the
 * Type II error area (under the H1 curve, outside the critical region) the other, so the two can be told apart without
 * colour. `tail` is 'upper' when H1 says the mean is larger (the critical region is on the right) or 'lower'. Each
 * curve is { mu, sigma }; the picture runs `reach` standard deviations beyond the two means. `spans` adds labelled
 * distances above the curves and `callouts` names the two areas (both as in densityCurve; give `ymax` to make room).
 * With `isCriticalMarked: false` the critical value is named by its tick and not by a mark of its own. */
export function twoNormalCurves({ nullCurve, alternativeCurve, critical, tail = 'upper', reach = 4, spans, callouts, ymax, isCriticalMarked = true, xlabel, xticks, id, title, desc }) {
  requireMeta('twoNormalCurves', { id, title, desc });
  for (const curve of [nullCurve, alternativeCurve]) {
    if (!curve || !Number.isFinite(curve.mu) || !Number.isFinite(curve.sigma) || !(curve.sigma > 0)) throw new Error('twoNormalCurves: each curve needs a mean mu and a standard deviation sigma above 0');
  }
  if (tail !== 'upper' && tail !== 'lower') throw new Error('twoNormalCurves: tail must be "upper" or "lower"');
  if (!Number.isFinite(reach) || !(reach > 0)) throw new Error('twoNormalCurves: reach must be above 0');
  const low = Math.min(nullCurve.mu - reach * nullCurve.sigma, alternativeCurve.mu - reach * alternativeCurve.sigma);
  const high = Math.max(nullCurve.mu + reach * nullCurve.sigma, alternativeCurve.mu + reach * alternativeCurve.sigma);
  if (!Number.isFinite(critical) || critical <= low || critical >= high) throw new Error('twoNormalCurves: the critical value is outside the picture');
  const isUpper = tail === 'upper';
  return densityCurve({
    fn: normalDensity(nullCurve),
    second: normalDensity(alternativeCurve),
    legend: ['H0 true', 'H1 true'],
    domain: [low, high],
    shade: [isUpper ? { from: critical, to: high } : { from: low, to: critical }],
    shadeSecond: [isUpper ? { from: low, to: critical } : { from: critical, to: high }],
    marks: isCriticalMarked ? [{ x: critical, label: 'critical value' }] : [],
    spans,
    callouts,
    ymax,
    xticks,
    xlabel,
    id,
    title,
    desc,
  }).replace('data-figure="densityCurve"', 'data-figure="twoNormalCurves"');
}

/** Observed frequencies (solid bars) beside expected ones (hatched bars), one pair per category, so the gap between
 * the data and a model can be seen. Each bar carries data-category and data-observed or data-expected. `keyNames` renames the
 * two sets of bars when they are not observed and expected (such as two distributions side by side). */
export function comparisonBars({ categories, observed, expected, keyNames = ['Observed', 'Expected'], xlabel, ylabel = 'Frequency', yStep, id, title, desc }) {
  requireMeta('comparisonBars', { id, title, desc });
  if (!Array.isArray(categories) || categories.length < 2 || categories.length > 10) throw new Error('comparisonBars: give 2 to 10 categories');
  if (!Array.isArray(observed) || !Array.isArray(expected) || observed.length !== categories.length || expected.length !== categories.length) throw new Error('comparisonBars: give one observed and one expected frequency for each category');
  for (const value of [...observed, ...expected]) if (!Number.isFinite(value) || value < 0) throw new Error(`comparisonBars: ${value} is not a frequency`);
  if (!xlabel) throw new Error('comparisonBars: the x-axis needs a name');
  const highest = Math.max(...observed, ...expected);
  if (!(highest > 0)) throw new Error('comparisonBars: every frequency is 0');
  const step = yStep ?? niceStep(highest, 5);
  const top = Math.ceil((highest * 1.1) / step) * step;
  const p = plane({ xmin: 0, xmax: categories.length, ymin: 0, ymax: top, width: 720, height: 460, left: 88, right: 40, top: 80, bottom: 96, grid: false, axes: false, ticks: false });
  const [left, bottom] = [p.X(0), p.Y(0)];
  p.raw(`<line class="axis" x1="${fmt(left)}" y1="${fmt(bottom)}" x2="${fmt(p.X(categories.length))}" y2="${fmt(bottom)}"/>`);
  p.raw(`<line class="axis" x1="${fmt(left)}" y1="${fmt(bottom)}" x2="${fmt(left)}" y2="${fmt(p.Y(top))}"/>`);
  for (const y of stepsOf(step, top, step)) {
    p.raw(`<line class="tick" x1="${fmt(left - 8)}" y1="${fmt(p.Y(y))}" x2="${fmt(left)}" y2="${fmt(p.Y(y))}"/>`);
    p.raw(`<text class="svg-t small" data-tick-y="${num(y)}" x="${fmt(left - 14)}" y="${fmt(p.Y(y) + 7)}" text-anchor="end">${label(num(y))}</text>`);
  }
  p.raw(`<text class="svg-t alt" data-axis="y" x="${fmt(left)}" y="${fmt(p.Y(top) - 18)}" text-anchor="start">${label(ylabel)}</text>`);
  const barWidth = Math.min((p.X(1) - p.X(0)) * 0.34, 44);
  categories.forEach((name, i) => {
    const centre = p.X(i + 0.5);
    p.raw(`<rect class="stat-bar" data-category="${i + 1}" data-observed="${num(observed[i])}" x="${fmt(centre - barWidth - 2)}" y="${fmt(p.Y(observed[i]))}" width="${fmt(barWidth)}" height="${fmt(bottom - p.Y(observed[i]))}"/>`);
    p.raw(`<rect class="bar-hatch" fill="url(#hatch)" data-category="${i + 1}" data-expected="${num(expected[i])}" x="${fmt(centre + 2)}" y="${fmt(p.Y(expected[i]))}" width="${fmt(barWidth)}" height="${fmt(bottom - p.Y(expected[i]))}"/>`);
    p.raw(`<text class="svg-t small" data-label="${i + 1}" x="${fmt(centre)}" y="${fmt(bottom + 32)}" text-anchor="middle">${label(String(name))}</text>`);
  });
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt((left + p.X(categories.length)) / 2)}" y="${fmt(bottom + 72)}" text-anchor="middle">${label(xlabel)}</text>`);
  // The key, top right: a solid box for observed and a hatched box for expected, each named.
  if (!Array.isArray(keyNames) || keyNames.length !== 2 || !keyNames.every((name) => typeof name === 'string' && name.trim())) throw new Error('comparisonBars: give a key name for each set of bars');
  // Laid out from the right edge, at the size of the text on a phone (about 15 units a character), so no name runs into the next box.
  const secondKeyX = 720 - 10 - 34 - keyNames[1].length * 15;
  const firstKeyX = secondKeyX - 24 - keyNames[0].length * 15 - 34;
  p.raw(`<rect class="stat-bar" data-key="observed" x="${fmt(firstKeyX)}" y="${fmt(14)}" width="${fmt(26)}" height="${fmt(22)}"/><text class="svg-t small" x="${fmt(firstKeyX + 34)}" y="${fmt(32)}" text-anchor="start">${label(keyNames[0])}</text>`);
  p.raw(`<rect class="bar-hatch" fill="url(#hatch)" data-key="expected" x="${fmt(secondKeyX)}" y="${fmt(14)}" width="${fmt(26)}" height="${fmt(22)}"/><text class="svg-t small" x="${fmt(secondKeyX + 34)}" y="${fmt(32)}" text-anchor="start">${label(keyNames[1])}</text>`);
  return p.svg({ id, title, desc }).replace('<svg class="graph-svg"', `<svg class="graph-svg stats-fig" data-figure="comparisonBars" data-categories="${categories.length}"`);
}

/** One solid horizontal bar per named category, longest value furthest right, so the biggest of several values (such
 * as the contributions to a chi-squared statistic) can be seen at once. The names sit to the left of the bars, so they
 * can be long. Each bar carries data-category and data-value. */
export function horizontalBars({ categories, values, xlabel, xStep, id, title, desc }) {
  requireMeta('horizontalBars', { id, title, desc });
  if (!Array.isArray(categories) || categories.length < 2 || categories.length > 12) throw new Error('horizontalBars: give 2 to 12 categories');
  if (!Array.isArray(values) || values.length !== categories.length) throw new Error('horizontalBars: give one value for each category');
  for (const value of values) if (!Number.isFinite(value) || value < 0) throw new Error(`horizontalBars: ${value} is not a value of 0 or more`);
  if (!xlabel) throw new Error('horizontalBars: the x-axis needs a name');
  const highest = Math.max(...values);
  if (!(highest > 0)) throw new Error('horizontalBars: every value is 0');
  const step = xStep ?? niceStep(highest, 5);
  const right = Math.ceil((highest * 1.05) / step) * step;
  const rowHeight = 44;
  const p = plane({ xmin: 0, xmax: right, ymin: 0, ymax: categories.length, width: 720, height: 40 + categories.length * rowHeight + 100, left: 300, right: 40, top: 40, bottom: 100, grid: false, axes: false, ticks: false });
  const [left, bottom] = [p.X(0), p.Y(0)];
  p.raw(`<line class="axis" x1="${fmt(left)}" y1="${fmt(bottom)}" x2="${fmt(p.X(right))}" y2="${fmt(bottom)}"/>`);
  p.raw(`<line class="axis" x1="${fmt(left)}" y1="${fmt(bottom)}" x2="${fmt(left)}" y2="${fmt(p.Y(categories.length))}"/>`);
  for (const x of stepsOf(0, right, step)) {
    p.raw(`<line class="tick" x1="${fmt(p.X(x))}" y1="${fmt(bottom)}" x2="${fmt(p.X(x))}" y2="${fmt(bottom + 8)}"/>`);
    p.raw(`<text class="svg-t small" data-tick-x="${num(x)}" x="${fmt(p.X(x))}" y="${fmt(bottom + 32)}" text-anchor="middle">${label(num(x))}</text>`);
  }
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt((left + p.X(right)) / 2)}" y="${fmt(bottom + 72)}" text-anchor="middle">${label(xlabel)}</text>`);
  const barHeight = rowHeight * 0.6;
  categories.forEach((name, i) => {
    const centre = p.Y(categories.length - i - 0.5); // the first category at the top
    p.raw(`<rect class="stat-bar" data-category="${i + 1}" data-value="${num(values[i])}" x="${fmt(left)}" y="${fmt(centre - barHeight / 2)}" width="${fmt(p.X(values[i]) - left)}" height="${fmt(barHeight)}"/>`);
    p.raw(`<text class="svg-t small" data-label="${i + 1}" x="${fmt(left - 12)}" y="${fmt(centre + 7)}" text-anchor="end">${label(String(name))}</text>`);
  });
  return p.svg({ id, title, desc }).replace('<svg class="graph-svg"', `<svg class="graph-svg stats-fig" data-figure="horizontalBars" data-categories="${categories.length}"`);
}

const tickPositions = (svg, axis) => [...svg.matchAll(new RegExp(`data-tick-${axis}="([-\\d.]+)" x="([\\d.]+)" y="([\\d.]+)"`, 'g'))]
  .map((m) => ({ value: Number(m[1]), x: Number(m[2]), y: Number(m[3]) }));
/** The linear map from a data value to a pixel, read back from two ticks of the picture's own axis. */
const axisMap = (ticks, pixelOf) => {
  if (ticks.length < 2) throw new Error('scatterWithGuides: each axis needs at least two ticks');
  const [first, last] = [ticks[0], ticks[ticks.length - 1]];
  const scale = (pixelOf(last) - pixelOf(first)) / (last.value - first.value);
  return (value) => pixelOf(first) + (value - first.value) * scale;
};

/**
 * The Statistics scatter diagram (with its dashed given line of y on x, if any) plus, each only when asked for:
 * meanLines: { x, y } dashed lines at the two means, labelled; meanPoint: true a hollow square at (mean of x, mean of y);
 * residuals: true a dotted vertical segment from each point to the given line (data-residual = y minus the line);
 * lineOfXOnY: [c, d] the line x = c + d y, solid, clipped to the axes. Every position is read back from the picture's
 * own ticks, so the extras always agree with the points.
 */
export function scatterWithGuides({ meanLines, meanPoint = false, residuals = false, lineOfXOnY, lineLabels, ...scatterOptions }) {
  const svg = scatter(scatterOptions);
  const [xmin, xmax] = scatterOptions.x;
  const [ymin, ymax] = scatterOptions.y;
  const X = axisMap(tickPositions(svg, 'x'), (tick) => tick.x);
  const Y = axisMap(tickPositions(svg, 'y'), (tick) => tick.y - 7); // a y tick's label sits 7 below its line
  const extra = [];
  if (meanLines) {
    const { x: meanX, y: meanY } = meanLines;
    if (!Number.isFinite(meanX) || !Number.isFinite(meanY) || meanX < xmin || meanX > xmax || meanY < ymin || meanY > ymax) throw new Error('scatterWithGuides: the means must be inside the axes');
    extra.push(`<line class="guide mean-line" data-mean-x="${num(meanX)}" x1="${fmt(X(meanX))}" y1="${fmt(Y(ymin))}" x2="${fmt(X(meanX))}" y2="${fmt(Y(ymax))}"/>`);
    extra.push(`<line class="guide mean-line" data-mean-y="${num(meanY)}" x1="${fmt(X(xmin))}" y1="${fmt(Y(meanY))}" x2="${fmt(X(xmax))}" y2="${fmt(Y(meanY))}"/>`);
    // The name of the mean stands beside its line, never on it: to the left, unless there is no room there.
    const [anchor, textX] = X(meanX) > 300 ? ['end', X(meanX) - 8] : ['start', X(meanX) + 8];
    extra.push(`<text class="svg-t small mean-label" x="${fmt(textX)}" y="${fmt(Y(ymax) + 22)}" text-anchor="${anchor}">${label(`mean of x = ${num(meanX)}`)}</text>`);
    extra.push(`<text class="svg-t small mean-label" x="${fmt(X(xmax) - 6)}" y="${fmt(Y(meanY) - 10)}" text-anchor="end">${label(`mean of y = ${num(meanY)}`)}</text>`);
  }
  if (meanPoint) {
    if (!meanLines) throw new Error('scatterWithGuides: give meanLines to mark the mean point');
    extra.push(`<rect class="axis mean-point" data-mean-point="${num(meanLines.x)},${num(meanLines.y)}" x="${fmt(X(meanLines.x) - 8)}" y="${fmt(Y(meanLines.y) - 8)}" width="16" height="16" fill="none"/>`);
  }
  if (residuals) {
    if (!scatterOptions.line) throw new Error('scatterWithGuides: residuals need the given line');
    const [a, b] = scatterOptions.line;
    for (const [px, py] of scatterOptions.points) {
      const onLine = a + b * px;
      extra.push(`<line class="guide-dot residual" data-x="${num(px)}" data-residual="${num(py - onLine)}" x1="${fmt(X(px))}" y1="${fmt(Y(py))}" x2="${fmt(X(px))}" y2="${fmt(Y(onLine))}"/>`);
    }
  }
  if (lineOfXOnY) {
    const [c, d] = lineOfXOnY;
    if (!Number.isFinite(c) || !Number.isFinite(d) || d === 0) throw new Error('scatterWithGuides: the line of x on y needs numbers c and d, with d not 0');
    // x = c + d y, kept to the part of the line inside the axes
    const ends = [ymin, ymax].map((y) => [c + d * y, y])
      .map(([x, y]) => (x < xmin ? [xmin, (xmin - c) / d] : x > xmax ? [xmax, (xmax - c) / d] : [x, y]));
    if (ends.some(([x, y]) => y < ymin - 1e-9 || y > ymax + 1e-9) || Math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1]) === 0) throw new Error('scatterWithGuides: the line of x on y misses the axes');
    extra.push(`<line class="curve line-x-on-y" data-line-c="${num(c)}" data-line-d="${num(d)}" x1="${fmt(X(ends[0][0]))}" y1="${fmt(Y(ends[0][1]))}" x2="${fmt(X(ends[1][0]))}" y2="${fmt(Y(ends[1][1]))}"/>`);
  }
  for (const { at: [lx, ly], text } of lineLabels ?? []) {
    if (!(lx >= xmin && lx <= xmax && ly >= ymin && ly <= ymax) || !text) throw new Error('scatterWithGuides: a line label needs a place inside the axes and some text');
    const [anchor, textX] = anchoredAt(X(lx));
    extra.push(`<text class="svg-t small line-label" x="${fmt(textX)}" y="${fmt(Y(ly))}" text-anchor="${anchor}">${label(text)}</text>`);
  }
  return svg.replace('</svg>', `${extra.join('')}</svg>`).replace('data-figure="scatter"', 'data-figure="scatterWithGuides"');
}

/** Repeated confidence intervals, one row each, against a dashed vertical line at the true mean `mu`. An interval that
 * catches mu is solid with a short upright end mark; one that misses is dashed with an open circle at each end, so the
 * two never differ by colour alone. Each row carries data-lower, data-upper and data-miss, read back by the tests. */
export function intervalStack({ mu, intervals, xlabel, mulabel = 'True mean', id, title, desc }) {
  requireMeta('intervalStack', { id, title, desc });
  if (!Number.isFinite(mu)) throw new Error('intervalStack: mu must be a number');
  if (!Array.isArray(intervals) || intervals.length < 2 || intervals.length > 30) throw new Error('intervalStack: give 2 to 30 intervals');
  for (const interval of intervals) if (!Array.isArray(interval) || interval.length !== 2 || !interval.every(Number.isFinite) || !(interval[1] > interval[0])) throw new Error('intervalStack: each interval is [lower, upper], running upwards');
  if (!xlabel) throw new Error('intervalStack: the x-axis needs a name');
  const lowest = Math.min(...intervals.map(([lower]) => lower), mu);
  const highest = Math.max(...intervals.map(([, upper]) => upper), mu);
  const step = niceStep(highest - lowest, 6);
  const [xmin, xmax] = [Math.floor(lowest / step) * step, Math.ceil(highest / step) * step];
  const rowHeight = 22;
  const p = plane({ xmin, xmax, ymin: 0, ymax: intervals.length, width: 720, height: 70 + intervals.length * rowHeight + 100, left: 40, right: 40, top: 50, bottom: 100, grid: false, axes: false, ticks: false });
  const bottom = p.Y(0);
  p.raw(`<line class="axis" x1="${fmt(p.X(xmin))}" y1="${fmt(bottom)}" x2="${fmt(p.X(xmax))}" y2="${fmt(bottom)}"/>`);
  for (const x of stepsOf(xmin, xmax, step)) {
    p.raw(`<line class="tick" x1="${fmt(p.X(x))}" y1="${fmt(bottom)}" x2="${fmt(p.X(x))}" y2="${fmt(bottom + 8)}"/>`);
    p.raw(`<text class="svg-t small" data-tick-x="${num(x)}" x="${fmt(p.X(x))}" y="${fmt(bottom + 32)}" text-anchor="middle">${label(num(x))}</text>`);
  }
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt((p.X(xmin) + p.X(xmax)) / 2)}" y="${fmt(bottom + 72)}" text-anchor="middle">${label(xlabel)}</text>`);
  const [anchor, textX] = anchoredAt(p.X(mu));
  p.raw(`<line class="guide mu-mark" data-mark="${num(mu)}" x1="${fmt(p.X(mu))}" y1="${fmt(bottom)}" x2="${fmt(p.X(mu))}" y2="${fmt(p.Y(intervals.length) - 8)}"/>`);
  p.raw(`<text class="svg-t small mean-label" x="${fmt(textX)}" y="${fmt(p.Y(intervals.length) - 16)}" text-anchor="${anchor}">${label(mulabel)}</text>`);
  intervals.forEach(([lower, upper], i) => {
    const y = p.Y(i + 0.5);
    const isMiss = mu < lower || mu > upper;
    const [x1, x2] = [p.X(lower), p.X(upper)];
    p.raw(`<line class="${isMiss ? 'curve-b' : 'curve'}" data-row="${i + 1}" data-lower="${num(lower)}" data-upper="${num(upper)}" data-miss="${isMiss}" x1="${fmt(x1)}" y1="${fmt(y)}" x2="${fmt(x2)}" y2="${fmt(y)}"/>`);
    for (const x of [x1, x2]) {
      p.raw(isMiss
        ? `<circle class="pt-open" data-end="miss" cx="${fmt(x)}" cy="${fmt(y)}" r="6"/>`
        : `<line class="curve" data-end="hit" x1="${fmt(x)}" y1="${fmt(y - 6)}" x2="${fmt(x)}" y2="${fmt(y + 6)}"/>`);
    }
  });
  return p.svg({ id, title, desc }).replace('<svg class="graph-svg"', `<svg class="graph-svg stats-fig" data-figure="intervalStack" data-intervals="${intervals.length}"`);
}

/** Paired values, one row per pair: the first value is a filled dot, the second an open dot, and a line joins them, so
 * each pair's change can be seen and the two values never differ by colour alone. A key above the rows names the two
 * dots. Each row carries data-pair, data-first and data-second, read back by the tests. */
export function pairedDots({ pairs, labels, xlabel, id, title, desc }) {
  requireMeta('pairedDots', { id, title, desc });
  if (!Array.isArray(pairs) || pairs.length < 2 || pairs.length > 20) throw new Error('pairedDots: give 2 to 20 pairs');
  for (const pair of pairs) if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(Number.isFinite)) throw new Error('pairedDots: each pair is [first, second], two numbers');
  if (!Array.isArray(labels) || labels.length !== 2 || !labels.every((text) => typeof text === 'string' && text.trim())) throw new Error('pairedDots: give a label for the first and for the second value');
  if (!xlabel) throw new Error('pairedDots: the x-axis needs a name');
  const values = pairs.flat();
  const step = niceStep(Math.max(...values) - Math.min(...values) || 1, 6);
  const [xmin, xmax] = [Math.floor(Math.min(...values) / step) * step, Math.ceil(Math.max(...values) / step) * step];
  const rowHeight = 30;
  const p = plane({ xmin, xmax, ymin: 0, ymax: pairs.length, width: 720, height: 90 + pairs.length * rowHeight + 100, left: 40, right: 40, top: 90, bottom: 100, grid: false, axes: false, ticks: false });
  const bottom = p.Y(0);
  p.raw(`<line class="axis" x1="${fmt(p.X(xmin))}" y1="${fmt(bottom)}" x2="${fmt(p.X(xmax))}" y2="${fmt(bottom)}"/>`);
  for (const x of stepsOf(xmin, xmax, step)) {
    p.raw(`<line class="tick" x1="${fmt(p.X(x))}" y1="${fmt(bottom)}" x2="${fmt(p.X(x))}" y2="${fmt(bottom + 8)}"/>`);
    p.raw(`<text class="svg-t small" data-tick-x="${num(x)}" x="${fmt(p.X(x))}" y="${fmt(bottom + 32)}" text-anchor="middle">${label(num(x))}</text>`);
  }
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt((p.X(xmin) + p.X(xmax)) / 2)}" y="${fmt(bottom + 72)}" text-anchor="middle">${label(xlabel)}</text>`);
  p.raw(`<circle class="pt" data-key="first" cx="60" cy="30" r="6"/><text class="svg-t small" x="76" y="37" text-anchor="start">${label(labels[0])}</text>`);
  p.raw(`<circle class="pt-open" data-key="second" cx="380" cy="30" r="6"/><text class="svg-t small" x="396" y="37" text-anchor="start">${label(labels[1])}</text>`);
  pairs.forEach(([first, second], i) => {
    const y = p.Y(pairs.length - i - 0.5);
    p.raw(`<line class="curve" data-pair="${i + 1}" data-first="${num(first)}" data-second="${num(second)}" x1="${fmt(p.X(first))}" y1="${fmt(y)}" x2="${fmt(p.X(second))}" y2="${fmt(y)}"/>`);
    p.raw(`<circle class="pt" cx="${fmt(p.X(first))}" cy="${fmt(y)}" r="6"/>`);
    p.raw(`<circle class="pt-open" cx="${fmt(p.X(second))}" cy="${fmt(y)}" r="6"/>`);
  });
  return p.svg({ id, title, desc }).replace('<svg class="graph-svg"', `<svg class="graph-svg stats-fig" data-figure="pairedDots" data-pairs="${pairs.length}"`);
}

/** Values on one number line, each with its rank written above it. A value in group 'first' is a filled dot and one in
 * group 'second' an open square, so the two groups never differ by colour alone; a key above the line names them. An
 * optional dashed upright line marks a centre (such as the median in H0) and is labelled with its value. Each marker
 * carries data-x, data-group and data-rank, read back by the tests. */
export function rankLine({ values, centre, labels, xlabel, id, title, desc }) {
  requireMeta('rankLine', { id, title, desc });
  if (!Array.isArray(values) || values.length < 2 || values.length > 20) throw new Error('rankLine: give 2 to 20 values');
  for (const value of values) {
    if (!value || !Number.isFinite(value.x)) throw new Error('rankLine: each value needs a number x');
    if (value.group !== 'first' && value.group !== 'second') throw new Error('rankLine: each value\'s group is first or second');
    if (!Number.isFinite(value.rank)) throw new Error('rankLine: each value needs a rank');
  }
  if (centre !== undefined && !Number.isFinite(centre)) throw new Error('rankLine: centre must be a number');
  if (!Array.isArray(labels) || labels.length !== 2 || !labels.every((text) => typeof text === 'string' && text.trim())) throw new Error('rankLine: give a label for each group');
  if (!xlabel) throw new Error('rankLine: the line needs a name');
  const xs = [...values.map((value) => value.x), ...(centre === undefined ? [] : [centre])];
  const step = niceStep(Math.max(...xs) - Math.min(...xs) || 1, 6);
  const [xmin, xmax] = [Math.floor(Math.min(...xs) / step) * step, Math.ceil(Math.max(...xs) / step) * step];
  const p = plane({ xmin, xmax, ymin: 0, ymax: 1, width: 720, height: 300, left: 40, right: 40, top: 60, bottom: 100, grid: false, axes: false, ticks: false });
  const baseline = p.Y(0.3);
  p.raw(`<line class="axis" x1="${fmt(p.X(xmin))}" y1="${fmt(baseline)}" x2="${fmt(p.X(xmax))}" y2="${fmt(baseline)}"/>`);
  for (const x of stepsOf(xmin, xmax, step)) {
    p.raw(`<line class="tick" x1="${fmt(p.X(x))}" y1="${fmt(baseline)}" x2="${fmt(p.X(x))}" y2="${fmt(baseline + 8)}"/>`);
    p.raw(`<text class="svg-t small" data-tick-x="${num(x)}" x="${fmt(p.X(x))}" y="${fmt(baseline + 32)}" text-anchor="middle">${label(num(x))}</text>`);
  }
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt((p.X(xmin) + p.X(xmax)) / 2)}" y="${fmt(baseline + 72)}" text-anchor="middle">${label(xlabel)}</text>`);
  p.raw(`<circle class="pt" data-key="first" cx="60" cy="30" r="6"/><text class="svg-t small" x="76" y="37" text-anchor="start">${label(labels[0])}</text>`);
  p.raw(`<rect class="pt-open" data-key="second" x="374" y="24" width="12" height="12"/><text class="svg-t small" x="396" y="37" text-anchor="start">${label(labels[1])}</text>`);
  if (centre !== undefined) {
    const [anchor, textX] = anchoredAt(p.X(centre));
    p.raw(`<line class="guide" data-centre="${num(centre)}" x1="${fmt(p.X(centre))}" y1="${fmt(baseline + 8)}" x2="${fmt(p.X(centre))}" y2="${fmt(p.Y(0.95))}"/>`);
    p.raw(`<text class="svg-t small" x="${fmt(textX)}" y="${fmt(p.Y(0.95) - 6)}" text-anchor="${anchor}">${label(num(centre))}</text>`);
  }
  for (const { x, group, rank } of values) {
    const cx = p.X(x);
    p.raw(group === 'first'
      ? `<circle class="pt" data-x="${num(x)}" data-group="first" data-rank="${num(rank)}" cx="${fmt(cx)}" cy="${fmt(baseline)}" r="7"/>`
      : `<rect class="pt-open" data-x="${num(x)}" data-group="second" data-rank="${num(rank)}" x="${fmt(cx - 7)}" y="${fmt(baseline - 7)}" width="14" height="14"/>`);
    p.raw(`<text class="svg-t small" data-rank-of="${num(x)}" x="${fmt(cx)}" y="${fmt(baseline - 18)}" text-anchor="middle">${label(num(rank))}</text>`);
  }
  return p.svg({ id, title, desc }).replace('<svg class="graph-svg"', `<svg class="graph-svg stats-fig" data-figure="rankLine" data-values="${values.length}"`);
}
