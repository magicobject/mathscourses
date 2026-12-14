// The Further Statistics figure library (docs/further-statistics-plan.md, stage E4). It re-exports the Statistics
// figures this book reuses unchanged (src/book/stats/figure-lib.mjs: a title and a desc or it throws, ids prefixed,
// data-* attributes carrying the inputs, hatching never colour alone, deterministic output) and adds the few it needs:
//   eventLine({ length, events, unitLabel })        events as marks on a time line (data-at on each mark)
//   barsWithMean({ ...distributionBars, mark })     distribution bars plus a dashed vertical line at mark.at, labelled
import { distributionBars, normalCurve, scatter, histogram } from '../stats/figure-lib.mjs';
import { plane, label } from '../alevel/figure-lib.mjs';

export { distributionBars, normalCurve, scatter, histogram };

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const num = (n) => String(Math.round(n * 1e6) / 1e6);

const requireMeta = (name, { id, title, desc }) => {
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error(`${name}: id must be lower-case letters, digits and hyphens`);
  if (!title || !String(title).trim()) throw new Error(`${name} "${id}": the title must not be empty`);
  if (!desc || !String(desc).trim()) throw new Error(`${name} "${id}": the desc must not be empty`);
};

/** A time line from 0 to `length` with a mark for each event, so "events at random in an interval" can be seen. */
export function eventLine({ length, events, unitLabel, id, title, desc }) {
  requireMeta('eventLine', { id, title, desc });
  if (!Number.isFinite(length) || !(length > 0)) throw new Error('eventLine: length must be above 0');
  if (!unitLabel) throw new Error('eventLine: the line needs a unit label');
  if (!Array.isArray(events)) throw new Error('eventLine: events must be a list of times');
  for (const at of events) {
    if (!Number.isFinite(at) || at < 0 || at > length) throw new Error(`eventLine: the event at ${at} is outside 0 to ${length}`);
  }
  const p = plane({ xmin: 0, xmax: length, ymin: 0, ymax: 1, width: 720, height: 200, left: 40, right: 40, top: 40, bottom: 80, grid: false, axes: false, ticks: false });
  const baseline = p.Y(0.5);
  p.raw(`<line class="axis" x1="${fmt(p.X(0))}" y1="${fmt(baseline)}" x2="${fmt(p.X(length))}" y2="${fmt(baseline)}"/>`);
  for (let t = 0; t <= length + 1e-9; t += 1) {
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
 * top edge of the bars. The line's position is read back from the bars' own positions, so it always agrees with them. */
export function barsWithMean({ mark, ...barOptions }) {
  const svg = distributionBars(barOptions);
  if (!mark || !Number.isFinite(mark.at) || !mark.label) throw new Error('barsWithMean: give mark: { at, label }');
  const bars = [...svg.matchAll(/<rect [^>]*data-x="[^"]*"[^>]*>/g)].map(([tag]) => ({ x: attributeOf(tag, 'data-x'), centre: attributeOf(tag, ' x') + attributeOf(tag, 'width') / 2, bottom: attributeOf(tag, ' y') + attributeOf(tag, 'height') }));
  if (bars.length < 2) throw new Error('barsWithMean: needs at least two bars to place the line');
  const [first, last] = [bars[0], bars[bars.length - 1]];
  if (mark.at < first.x || mark.at > last.x) throw new Error(`barsWithMean: the mark at ${mark.at} is outside the bars`);
  const at = first.centre + ((mark.at - first.x) / (last.x - first.x)) * (last.centre - first.centre);
  const top = attributeOf(/<line class="axis" x1="([\d.]+)" y1="[\d.]+" x2="\1"[^>]*>/.exec(svg)[0], 'y2'); // the vertical axis's upper end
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
