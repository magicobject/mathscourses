// Drawing tools for the Further Statistics diagrams that are not graphs (docs/diagrams-review/further-statistics.md):
// rows of boxes, grids, brackets, arrows, intervals on a number line. A graph belongs to figure-lib.mjs.
//   sketch({ figure, id, title, desc, height })   a blank picture and the marks to put on it, in the picture's own units
//   eventRows({ rows, to, ticks, xlabel })        named time lines, one under the other, each with its events as marks
//   intervalRows({ rows, claim, ... })            one or more intervals on one number line, each named, with a claimed value
// The rules are the library's own: a title and a desc or it throws, data-* attributes carry the inputs, a hatching or a
// line style (never colour alone) tells two things apart, and the output is deterministic. sketch() also refuses a
// picture whose words overlap or leave the picture at the size a phone shows them (the larger sizes of book-alevel.css).
import { label, HATCH_FILL, HATCH_STROKE } from '../alevel/figure-lib.mjs';

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const num = (n) => String(Math.round(n * 1e6) / 1e6);
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const WIDTH = 720;
/** The font size of each text look on a phone, where book-stats.css makes figure text larger. */
const PHONE_FONT_SIZE = Object.freeze({ small: 27.2, normal: 27.2, big: 31 });
/** The space the words keep clear inside the picture's edge. */
const EDGE = 2;

/** About how wide a text is, in the picture's units: Source Sans characters are narrow, wide or in between. */
export function textWidth(text, size) {
  const shown = String(text).replace(/[\^_()]/g, (mark) => (mark === '(' || mark === ')' ? mark : ''));
  const ems = [...shown].reduce((total, character) => total + (/[ijlIft.,:;'|!()\u2019 -]/.test(character) ? 0.33 : /[mwMW%]/.test(character) ? 0.86 : /[A-Z]/.test(character) ? 0.62 : 0.54), 0);
  return ems * PHONE_FONT_SIZE[size];
}

const boxesOverlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** A blank picture `height` units tall and 720 wide. Every position is in those units, from the top left. */
export function sketch({ figure, id, title, desc, height, data = {} }) {
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error(`${figure}: id must be lower-case letters, digits and hyphens`);
  if (!title || !String(title).trim()) throw new Error(`${figure} "${id}": the title must not be empty`);
  if (!desc || !String(desc).trim()) throw new Error(`${figure} "${id}": the desc must not be empty`);
  if (!(height > 0)) throw new Error(`${figure} "${id}": give a height above 0`);
  const parts = [];
  const words = [];
  const attributes = (values) => Object.entries(values).map(([name, value]) => ` data-${name}="${esc(typeof value === 'number' ? num(value) : value)}"`).join('');

  const api = {
    /** Words at (x, y), y on the baseline. size: small, normal or big; tone 'alt' is the strand colour. */
    text(x, y, text, { size = 'small', tone = '', anchor = 'middle', data: values = {} } = {}) {
      const width = textWidth(text, size);
      const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
      const extent = { text, left, right: left + width, top: y - PHONE_FONT_SIZE[size] * 0.72, bottom: y + PHONE_FONT_SIZE[size] * 0.2 };
      if (extent.left < EDGE || extent.right > WIDTH - EDGE || extent.top < EDGE || extent.bottom > height - EDGE) throw new Error(`${figure} "${id}": "${text}" runs off the picture`);
      const clash = words.find((other) => boxesOverlap(extent, other));
      if (clash) throw new Error(`${figure} "${id}": "${text}" overlaps "${clash.text}"`);
      words.push(extent);
      const look = ['svg-t', size === 'normal' ? '' : size, tone].filter(Boolean).join(' ');
      parts.push(`<text class="${look}"${attributes(values)} x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`);
      return api;
    },
    /** A line in one of the book's looks: axis, tick, line, curve (solid), curve-b (dashed), guide (thin, dashed). */
    line(x1, y1, x2, y2, { look = 'axis', data: values = {} } = {}) {
      parts.push(`<line class="${look}"${attributes(values)} x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`);
      return api;
    },
    /** A box with words in it. look: plain, strong (a thick border in the strand colour) or hatched, whose words sit on
     * a plain plate so that the hatching never runs behind them. */
    box(x, y, width, boxHeight, text = '', { look = 'plain', size = 'normal', data: values = {} } = {}) {
      const looks = { plain: 'class="axis"', strong: 'class="curve"', hatched: 'class="bar-hatch" fill="url(#hatch)"' };
      if (!looks[look]) throw new Error(`${figure} "${id}": a box is plain, strong or hatched, not ${look}`);
      parts.push(`<rect ${looks[look]}${attributes({ box: look, ...values })} x="${fmt(x)}" y="${fmt(y)}" width="${fmt(width)}" height="${fmt(boxHeight)}" rx="6"/>`);
      if (text === '') return api;
      const lines = Array.isArray(text) ? text : [text];
      const lineHeight = PHONE_FONT_SIZE[size] * 1.12;
      const widest = Math.max(...lines.map((words_) => textWidth(words_, size)));
      if (widest > width - 8) throw new Error(`${figure} "${id}": "${lines.join(' ')}" is wider than its box`);
      const firstBaseline = y + boxHeight / 2 - ((lines.length - 1) * lineHeight) / 2 + PHONE_FONT_SIZE[size] * 0.34;
      if (look === 'hatched') {
        const plateHeight = lines.length * lineHeight + 4;
        parts.push(`<rect class="box plate" style="stroke:none" x="${fmt(x + width / 2 - widest / 2 - 6)}" y="${fmt(y + boxHeight / 2 - plateHeight / 2)}" width="${fmt(widest + 12)}" height="${fmt(plateHeight)}" rx="4"/>`);
      }
      lines.forEach((words_, i) => api.text(x + width / 2, firstBaseline + i * lineHeight, words_, { size }));
      return api;
    },
    /** A dashed outline round things that belong together. */
    ring(x, y, width, ringHeight, { data: values = {} } = {}) {
      parts.push(`<rect class="curve-b"${attributes({ ring: 'true', ...values })} x="${fmt(x)}" y="${fmt(y)}" width="${fmt(width)}" height="${fmt(ringHeight)}" rx="16"/>`);
      return api;
    },
    /** A line from the first point to the second, with an arrowhead at the second. */
    arrow(x1, y1, x2, y2, { data: values = {} } = {}) {
      const length = Math.hypot(x2 - x1, y2 - y1);
      if (length < 14) throw new Error(`${figure} "${id}": an arrow is too short to see`);
      const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
      const [baseX, baseY] = [x2 - ux * 13, y2 - uy * 13];
      api.line(x1, y1, baseX, baseY, { look: 'tick', data: { arrow: 'true', ...values } });
      parts.push(`<polygon class="arrowhead" points="${fmt(x2)},${fmt(y2)} ${fmt(baseX - uy * 7)},${fmt(baseY + ux * 7)} ${fmt(baseX + uy * 7)},${fmt(baseY - ux * 7)}"/>`);
      return api;
    },
    /** A square bracket along a row of things, from x1 to x2 at height y, its ends turned towards them. The words sit on
     * the other side. side: above or below the things it brackets. */
    bracket(x1, x2, y, text, { side = 'below', size = 'small', data: values = {} } = {}) {
      const turn = side === 'below' ? -10 : 10;
      parts.push(`<polyline class="axis"${attributes({ bracket: text, ...values })} points="${fmt(x1)},${fmt(y + turn)} ${fmt(x1)},${fmt(y)} ${fmt(x2)},${fmt(y)} ${fmt(x2)},${fmt(y + turn)}"/>`);
      return api.text((x1 + x2) / 2, side === 'below' ? y + 28 : y - 12, text, { size });
    },
    /** One marker: a filled dot, an open ring, an open square or a filled diamond, so that shape tells kinds apart. */
    marker(x, y, shape = 'dot', { data: values = {} } = {}) {
      const shapes = {
        dot: `<circle class="pt"${attributes(values)} cx="${fmt(x)}" cy="${fmt(y)}" r="8"/>`,
        ring: `<circle class="pt-open"${attributes(values)} cx="${fmt(x)}" cy="${fmt(y)}" r="8"/>`,
        square: `<rect class="pt-open"${attributes(values)} x="${fmt(x - 8)}" y="${fmt(y - 8)}" width="16" height="16"/>`,
        diamond: `<polygon class="arrowhead"${attributes(values)} points="${fmt(x)},${fmt(y - 11)} ${fmt(x + 11)},${fmt(y)} ${fmt(x)},${fmt(y + 11)} ${fmt(x - 11)},${fmt(y)}"/>`,
      };
      if (!shapes[shape]) throw new Error(`${figure} "${id}": a marker is a dot, ring, square or diamond, not ${shape}`);
      parts.push(shapes[shape]);
      return api;
    },
    /** A number line at height y with a labelled mark at each tick (a number, or { at, text }) and a name under it.
     * Returns the map from a value to its place across the picture. */
    numberLine({ y, from, to, ticks, name, left = 40, right = 680 }) {
      if (!Number.isFinite(from) || !Number.isFinite(to) || !(to > from)) throw new Error(`${figure} "${id}": a number line runs upwards`);
      const place = (value) => left + ((value - from) / (to - from)) * (right - left);
      api.line(left, y, right, y);
      for (const tick of ticks) {
        const { at, text } = typeof tick === 'number' ? { at: tick, text: num(tick) } : tick;
        if (at < from || at > to) throw new Error(`${figure} "${id}": the tick ${at} is off the number line`);
        api.line(place(at), y, place(at), y + 9, { look: 'tick', data: { 'tick-x': at } });
        api.text(place(at), y + 32, text);
      }
      if (name) api.text((left + right) / 2, y + 66, name, { size: 'normal', tone: 'alt', data: { axis: 'x' } });
      return place;
    },
    /** Any extra SVG, in the picture's units. */
    raw(markup) { parts.push(markup); return api; },
    svg() {
      const body = parts.join('').replaceAll('url(#hatch)', `url(#${id}-hatch)`);
      const hatch = body.includes(`url(#${id}-hatch)`) ? `<defs><pattern id="${id}-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${HATCH_FILL}"/><line x1="0" y1="0" x2="0" y2="12" stroke="${HATCH_STROKE}" stroke-width="3"/></pattern></defs>` : '';
      return `<svg class="graph-svg stats-fig" data-figure="${figure}"${attributes(data)} viewBox="0 0 ${WIDTH} ${fmt(height)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${hatch}${body}</svg>`;
    },
  };
  return api;
}

const INTERVAL_ROW = 76;

/** One to four intervals on one number line, the first at the top, each a solid segment with upright ends and its name
 * above it. `centre` marks a value inside an interval (such as the sample mean) with a dot. `claim` is one value for
 * every row (such as a claimed mean), a dashed upright line named at the top. */
export function intervalRows({ rows, claim, from, to, ticks, xlabel, id, title, desc }) {
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 4) throw new Error('intervalRows: give 1 to 4 intervals');
  for (const { lower, upper, centre, name } of rows) {
    if (![lower, upper].every(Number.isFinite) || !(upper > lower) || lower < from || upper > to) throw new Error('intervalRows: an interval runs upwards, inside the number line');
    if (centre !== undefined && !(centre > lower && centre < upper)) throw new Error('intervalRows: the marked centre lies inside its interval');
    if (!name) throw new Error('intervalRows: every interval needs a name');
  }
  if (claim && (!(claim.at >= from && claim.at <= to) || !claim.label)) throw new Error('intervalRows: the claimed value needs a label and a place on the number line');
  if (!xlabel) throw new Error('intervalRows: the number line needs a name');
  const top = claim ? 48 : 12;
  const axisY = top + rows.length * INTERVAL_ROW + 16;
  const s = sketch({ figure: 'intervalRows', id, title, desc, height: axisY + 80, data: { intervals: rows.length } });
  const place = s.numberLine({ y: axisY, from, to, ticks, name: xlabel });
  if (claim) {
    const x = place(claim.at);
    s.line(x, axisY, x, top - 10, { look: 'guide', data: { claim: claim.at } });
    const [anchor, textX] = x > 520 ? ['end', Math.min(x + 60, 712)] : x < 200 ? ['start', Math.max(x - 60, 8)] : ['middle', x];
    s.text(textX, top - 20, claim.label, { anchor });
  }
  rows.forEach(({ lower, upper, centre, name }, i) => {
    const y = top + i * INTERVAL_ROW + 52;
    const [x1, x2] = [place(lower), place(upper)];
    s.line(x1, y, x2, y, { look: 'curve', data: { row: i + 1, lower, upper, ...(claim ? { miss: String(claim.at < lower || claim.at > upper) } : {}) } });
    for (const x of [x1, x2]) s.line(x, y - 10, x, y + 10, { look: 'curve' });
    if (centre !== undefined) s.marker(place(centre), y, 'dot', { data: { centre } });
    // The name is centred over its interval, or moved to one side when the claimed value's line would run through it.
    const half = textWidth(name, 'small') / 2;
    const claimX = claim ? place(claim.at) : -Infinity;
    const middle = Math.min(Math.max((x1 + x2) / 2, half + 8), 712 - half);
    const isCrossed = Math.abs(claimX - middle) < half + 8;
    const toTheLeft = claimX - half - 10;
    s.text(!isCrossed ? middle : toTheLeft - half > 4 ? toTheLeft : claimX + half + 10, y - 22, name);
  });
  return s.svg();
}

const EVENT_ROW = 84;

/** One to four named time lines of the same length, one under the other, over one labelled scale. Each row is
 * { name, marks: [{ at, shape }] }: a mark's shape (see marker, above) says which source its event came from. */
export function eventRows({ rows, from = 0, to, ticks, xlabel, id, title, desc }) {
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 4) throw new Error('eventRows: give 1 to 4 rows');
  const axisY = rows.length * EVENT_ROW + 24;
  const s = sketch({ figure: 'eventRows', id, title, desc, height: axisY + 84, data: { rows: rows.length } });
  const place = s.numberLine({ y: axisY, from, to, ticks, name: xlabel });
  rows.forEach(({ name, marks }, i) => {
    const y = i * EVENT_ROW + 66;
    s.text(40, y - 28, name, { anchor: 'start' });
    s.line(40, y, 680, y);
    for (const { at, shape } of marks) {
      if (!(at >= from && at <= to)) throw new Error(`eventRows: the event at ${at} is outside ${from} to ${to}`);
      s.marker(place(at), y, shape, { data: { 'event-row': i + 1, at } });
    }
  });
  return s.svg();
}
