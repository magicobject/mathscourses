// Number pictures for KS1 mission pages: a number line with jumps, tens and ones, a bar over its two parts, a row of
// halves and a pattern row. Pure functions from numbers to { body, width, height, title, desc }; src/book/ks1/figures.mjs
// wraps them as SVG and reads the page tokens. Every landing number, total and position is worked out here from the
// numbers in the token, never typed, so a picture cannot disagree with its sum. `desc` says what is drawn.
import { objectShape, crossOut, OBJECT_KINDS } from './object-shapes.mjs';
import { FLAT, flatShape } from '../../../public/js/ks1-shapes.mjs';

const WIDTH = 348;
const round = (value) => Number(value.toFixed(1));
const label = (x, y, text, cls = 'ks1-pic-number') => `<text class="${cls}" x="${round(x)}" y="${round(y)}" text-anchor="middle" dominant-baseline="central">${text}</text>`;
const wholeNumbers = (...values) => values.every((value) => Number.isInteger(value) && value >= 0);

const LINE_MARGIN = 24;
const LABEL_ROOM = 28; // the least space between two numbers under the line
const MOST_NUMBERED = 11; // past this many ticks, only the numbers the jumps use are written

/**
 * A number line from `from` to `to`, a dot on `start` and one labelled arc for each jump. All the jumps go one way, so
 * no arc is drawn over another. `tick` is the step between marks.
 */
export function lineShapes(from, to, start, jumps, tick = 1) {
  if (!wholeNumbers(from, to, start, tick) || to <= from || tick === 0 || (to - from) % tick !== 0) throw new Error(`line: bad line ${from} to ${to} in steps of ${tick}`);
  if (!jumps.length || !jumps.every((jump) => Number.isInteger(jump) && jump !== 0)) throw new Error('line: jumps must be whole numbers like +2 or -1');
  if (new Set(jumps.map(Math.sign)).size > 1) throw new Error('line: all the jumps must go the same way');
  const stops = [start];
  for (const jump of jumps) stops.push(stops.at(-1) + jump);
  if (stops.some((stop) => stop < from || stop > to || (stop - from) % tick !== 0)) throw new Error(`line: a jump leaves the marks of the line (${stops.join(', ')})`);
  const at = (value) => LINE_MARGIN + ((value - from) / (to - from)) * (WIDTH - 2 * LINE_MARGIN);
  const longest = Math.max(...stops.slice(1).map((stop, i) => Math.abs(at(stop) - at(stops[i]))));
  const heightOf = (x1, x2) => 18 + Math.abs(x2 - x1) * 0.28;
  const base = Math.ceil(heightOf(0, longest) + 34);
  const marks = Array.from({ length: (to - from) / tick + 1 }, (_, i) => from + i * tick);
  const numbered = marks.length <= MOST_NUMBERED ? marks : marks.filter((mark) => stops.includes(mark));
  numbered.slice(1).forEach((mark, i) => { if (at(mark) - at(numbered[i]) < LABEL_ROOM) throw new Error(`line: ${numbered[i]} and ${mark} are too close together to be read`); });
  const arcs = jumps.map((jump, i) => {
    const [x1, x2] = [at(stops[i]), at(stops[i + 1])];
    const top = base - heightOf(x1, x2);
    const way = Math.sign(jump);
    // The arc is a cubic whose ends stand nearly straight up, so its arrowhead points down at the mark it lands on.
    const control = base - 8 - (base - 8 - top) * 4 / 3;
    const lean = Math.abs(x2 - x1) * 0.12 * way;
    const [endX, endY] = [x2 - 2 * way, base - 8];
    return `<path class="ks1-jump" d="M${round(x1 + 2 * way)} ${base - 8} C${round(x1 + lean)} ${round(control)} ${round(x2 - lean)} ${round(control)} ${round(endX)} ${endY - 6}"/>`
      + `<polygon class="ks1-jump-head" points="${round(endX)},${endY + 4} ${round(endX - 6)},${endY - 8} ${round(endX + 6)},${endY - 8}"/>`
      + label((x1 + x2) / 2, top - 13, `${jump > 0 ? '+' : '&minus;'}${Math.abs(jump)}`, 'ks1-pic-number ks1-jump-label');
  }).join('');
  const ticks = marks.map((mark) => `<line class="ks1-gauge-tick" x1="${round(at(mark))}" y1="${base - (numbered.includes(mark) ? 8 : 5)}" x2="${round(at(mark))}" y2="${base + (numbered.includes(mark) ? 8 : 5)}"/>`).join('');
  const body = `<line class="ks1-line-base" x1="${LINE_MARGIN - 12}" y1="${base}" x2="${WIDTH - LINE_MARGIN + 12}" y2="${base}"/>${ticks}${arcs}`
    + `<circle class="ks1-line-start" cx="${round(at(start))}" cy="${base}" r="8"/>${numbered.map((mark) => label(at(mark), base + 24, mark)).join('')}`;
  const same = jumps.every((jump) => jump === jumps[0]);
  const direction = jumps[0] > 0 ? 'on' : 'back';
  const landings = same
    ? `${jumps.length} ${jumps.length === 1 ? 'jump' : 'jumps'} of ${Math.abs(jumps[0])} ${direction}, to ${stops.slice(1).join(', ')}.`
    : jumps.map((jump, i) => `A jump of ${Math.abs(jump)} ${direction}, to ${stops[i + 1]}.`).join(' ');
  return { body, width: WIDTH, height: base + 40, title: 'A number line', desc: `A number line from ${from} to ${to}. A dot is on ${start}. ${landings}` };
}

const SQUARE = { width: 34, height: 32 };

/** The numbers 1 to `to` in rows of ten, with a ring round one column. */
export function numberSquareShapes(to, column) {
  if (!Number.isInteger(to) || to < 10 || to > 100 || to % 10 !== 0) throw new Error(`number-square: must end on a ten up to 100, got ${to}`);
  if (!Number.isInteger(column) || column < 1 || column > 10) throw new Error(`number-square: column must be 1 to 10, got ${column}`);
  const cells = Array.from({ length: to }, (_, i) => {
    const [x, y] = [4 + (i % 10) * SQUARE.width, 5 + Math.floor(i / 10) * SQUARE.height];
    return `<rect class="ks1-square-cell${i % 10 === column - 1 ? ' ks1-square-picked' : ''}" x="${x}" y="${y}" width="${SQUARE.width}" height="${SQUARE.height}"/>${label(x + SQUARE.width / 2, y + SQUARE.height / 2 + 1, i + 1, 'ks1-square-number')}`;
  }).join('');
  const height = (to / 10) * SQUARE.height;
  const ring = `<rect class="ks1-square-ring" x="${4 + (column - 1) * SQUARE.width}" y="5" width="${SQUARE.width}" height="${height}" rx="6"/>`;
  const where = column === 10 ? 'the last number in each row' : `number ${column} in each row`;
  return { body: cells + ring, width: WIDTH, height: height + 10, title: 'A number square', desc: `The numbers 1 to ${to}, in rows of 10. A ring goes round ${where}.` };
}

const PITCH = 25; // one ten, or one place of the ones
const STICK = { width: 20, height: 110 };
const PER_ROW = 5;

/** One ten: a bar of ten squares, as in the place value tool. */
function tenBar(x, y, { added = false, gone = false } = {}) {
  const step = STICK.height / 10;
  const cuts = Array.from({ length: 9 }, (_, i) => `M${x} ${y + step * (i + 1)} h${STICK.width}`).join(' ');
  const bar = `<rect class="ks1-ten${added ? ' ks1-ten-added' : ''}" x="${x}" y="${y}" width="${STICK.width}" height="${STICK.height}" rx="2"/><path class="ks1-ten-cuts${added ? ' ks1-ten-cuts-added' : ''}" d="${cuts}"/>`;
  return gone ? `<g class="ks1-gone">${bar}</g>${crossOut(x + STICK.width / 2, y + STICK.height / 2, 11, 40)}` : bar;
}

function oneDot(x, y, { added = false, gone = false } = {}) {
  const dot = `<circle class="ks1-one${added ? ' ks1-one-added' : ''}" cx="${x}" cy="${y}" r="9"/>`;
  return gone ? `<g class="ks1-gone">${dot}</g>${crossOut(x, y, 9)}` : dot;
}

/** Tens on the left, ones in rows of five on the right, from `left`; returns the drawing and where it ends. */
function tensOnesGroup(left, top, { tens, ones, added = [0, 0], away = [0, 0], ring = false }) {
  const allTens = tens + added[0];
  const allOnes = ones + added[1];
  let body = '';
  for (let i = 0; i < allTens; i += 1) body += tenBar(left + i * PITCH, top, { added: i >= tens, gone: i >= allTens - away[0] });
  const onesLeft = left + allTens * PITCH + (allTens ? 12 : 0);
  for (let i = 0; i < allOnes; i += 1) body += oneDot(onesLeft + 10 + (i % PER_ROW) * PITCH, top + 11 + Math.floor(i / PER_ROW) * PITCH + (ring && i >= 10 ? 8 : 0), { added: i >= ones, gone: i >= allOnes - away[1] });
  if (ring) body += `<rect class="ks1-ring-ten" x="${onesLeft - 5}" y="${top - 4}" width="${PER_ROW * PITCH + 5}" height="${2 * PITCH + 5}" rx="12"/>`;
  const rows = Math.ceil(allOnes / PER_ROW);
  return { body, right: allOnes ? onesLeft + Math.min(allOnes, PER_ROW) * PITCH : left + allTens * PITCH, bottom: top + Math.max(allTens ? STICK.height : 0, rows * PITCH + (ring ? 8 : 0)) };
}

const countOf = (count, name) => `${count} ${count === 1 ? name : `${name}s`}`;
const tensAndOnes = (tens, ones) => [tens ? countOf(tens, 'ten') : '', ones || !tens ? countOf(ones, 'one') : ''].filter(Boolean).join(' and ');

/**
 * Tens and ones. `added` is a second number put into the same picture, drawn hollow; `plus` is a second number beside
 * the first with a plus sign between; `away` crosses some out; `ring` puts a ring round ten of the ones.
 */
export function tensOnesShapes(tens, ones, { added = null, plus = null, away = null, ring = false } = {}) {
  for (const [t, o] of [[tens, ones], added, plus, away].filter(Boolean)) if (!wholeNumbers(t, o)) throw new Error('tens-ones: tens and ones must be whole numbers');
  if ([added, plus, away].filter(Boolean).length > 1) throw new Error('tens-ones: use only one of add, plus and away');
  const allTens = tens + (added?.[0] ?? 0);
  const allOnes = ones + (added?.[1] ?? 0);
  if (allTens > 9 || allOnes > 20 || allTens + allOnes === 0) throw new Error(`tens-ones: cannot draw ${allTens} tens and ${allOnes} ones`);
  if (ring && (allOnes < 10 || plus)) throw new Error('tens-ones: a ring needs ten ones or more in one picture');
  if (away && (away[0] > tens || away[1] > ones)) throw new Error('tens-ones: more taken away than there are');
  const first = tensOnesGroup(8, 8, { tens, ones, added: added ?? undefined, away: away ?? undefined, ring });
  let { body, right, bottom } = first;
  if (plus) {
    body += label(right + 14, 8 + STICK.height / 2, '+', 'ks1-pic-number ks1-pic-sign');
    const second = tensOnesGroup(right + 32, 8, { tens: plus[0], ones: plus[1] });
    body += second.body;
    right = second.right;
    bottom = Math.max(bottom, second.bottom);
  }
  let desc = `${tensAndOnes(tens, ones)}.`;
  if (added) desc += ` Put with them, ${tensAndOnes(...added)} more.`;
  if (plus) desc = `${tensAndOnes(tens, ones)}, add ${tensAndOnes(...plus)}.`;
  if (away) desc += ` ${tensAndOnes(...away)} ${away[0] + away[1] === 1 ? 'is' : 'are'} crossed out.`;
  if (ring) desc += ' A ring goes round 10 of the ones.';
  return { body, width: Math.max(WIDTH, right + 8), height: bottom + 8, title: 'Tens and ones', desc };
}

const ROD = { square: 25, height: 30, row: 46, left: 8 };
const LONGEST_ROD = 10;

/** Rods of joined squares, one under another from the same line, each with its length written at its end. */
export function rodShapes(lengths) {
  if (lengths.length < 2 || lengths.length > 4 || !lengths.every((length) => wholeNumbers(length) && length >= 1 && length <= LONGEST_ROD)) throw new Error(`rods: 2 to 4 lengths of 1 to ${LONGEST_ROD}, got ${lengths.join(',')}`);
  const rods = lengths.map((length, i) => {
    const top = 8 + i * ROD.row;
    const cuts = Array.from({ length: length - 1 }, (_, cut) => `M${ROD.left + (cut + 1) * ROD.square} ${top + 2} V${top + ROD.height - 2}`).join(' ');
    return `<rect class="ks1-ten" x="${ROD.left}" y="${top}" width="${length * ROD.square}" height="${ROD.height}" rx="3"/>${cuts ? `<path class="ks1-ten-cuts" d="${cuts}"/>` : ''}`
      + label(ROD.left + length * ROD.square + 26, top + ROD.height / 2 + 1, length, 'ks1-pic-number ks1-bar-number');
  }).join('');
  const line = `<line class="ks1-gauge-tick" x1="${ROD.left}" y1="2" x2="${ROD.left}" y2="${lengths.length * ROD.row}"/>`;
  return { body: rods + line, width: WIDTH, height: lengths.length * ROD.row + 4, title: 'Rods of squares', desc: `Rods of squares, one under another, from the same line. Their lengths in order are ${lengths.join(', ')} squares.` };
}

/** A long bar over the bars of its two parts, cut in proportion. One of the three numbers may be '?'. */
export function barShapes(whole, parts) {
  if (parts.length !== 2) throw new Error('bar: write WHOLE:PART,PART');
  const written = [whole, ...parts];
  if (written.filter((value) => value === '?').length > 1) throw new Error('bar: only one number can be ?');
  const [total, first, second] = written.map((value) => (value === '?' ? null : Number(value)));
  const values = [total ?? first + second, first ?? total - second, second ?? total - first];
  if (!wholeNumbers(...values) || values[1] + values[2] !== values[0] || values[1] === 0 || values[2] === 0) throw new Error(`bar: ${parts.join(' and ')} do not make ${whole}`);
  const long = WIDTH - 12;
  const cut = round(6 + long * Math.min(0.82, Math.max(0.18, values[1] / values[0])));
  const box = (x, y, width, value, cls) => `<rect class="${cls}" x="${x}" y="${y}" width="${round(width)}" height="56" rx="6"/>${label(x + width / 2, y + 29, value, 'ks1-pic-number ks1-bar-number')}`;
  const body = box(6, 6, long, whole, 'ks1-bar ks1-bar-whole') + box(6, 66, cut - 6, parts[0], 'ks1-bar') + box(cut, 66, 6 + long - cut, parts[1], 'ks1-bar');
  const say = (value) => (value === '?' ? 'a question mark' : value);
  return { body, width: WIDTH, height: 128, title: 'A whole and its parts', desc: `A long bar with ${say(whole)} on it. Under it, 2 parts that are as long as it: ${say(parts[0])} and ${say(parts[1])}.` };
}

/** `wholes` circles, each cut in two, with the count in halves written under each half: 1/2, 1, 1 1/2, 2 and so on. */
export function halvesShapes(wholes) {
  if (!Number.isInteger(wholes) || wholes < 1 || wholes > 3) throw new Error(`halves: 1 to 3 wholes, got ${wholes}`);
  const cell = 116;
  const [r, cy, y] = [48, 54, 128];
  const half = (x) => `${label(x, y - 11, 1, 'ks1-pic-digit')}<line class="ks1-pic-fraction-line" x1="${x - 7}" y1="${y}" x2="${x + 7}" y2="${y}"/>${label(x, y + 12, 2, 'ks1-pic-digit')}`;
  const body = Array.from({ length: wholes }, (_, i) => {
    const cx = cell * i + cell / 2;
    const count = i ? `${label(cx - 34, y, i)}${half(cx - 17)}` : half(cx - 26);
    return `<path class="ks1-part ks1-part-shaded" d="M${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx} ${cy + r} Z"/><path class="ks1-part ks1-part-second" d="M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} Z"/>${count}${label(cx + 26, y, i + 1)}`;
  }).join('');
  const names = Array.from({ length: wholes }, (_, i) => `${i ? `${i} and a half` : 'one half'}, ${i + 1}`).join(', ');
  return { body, width: cell * wholes, height: 152, title: 'Counting in halves', desc: `${wholes} ${wholes === 1 ? 'circle' : 'circles'}, each cut into 2 halves. The count under the halves is ${names}.` };
}

const PATTERN_CELL = 58;
const MOST_IN_ROW = 6;

/** Things or flat shapes in one row, in the order given. `numbered` writes 1, 2, 3 under them; `next` ends with an empty box. */
export function patternShapes(names, { numbered = false, next = false } = {}) {
  if (names.length < 2 || names.length + (next ? 1 : 0) > MOST_IN_ROW) throw new Error(`pattern: 2 to ${MOST_IN_ROW} places in a row, got ${names.length}`);
  const cy = 33;
  const things = names.map((name, i) => {
    const cx = 4 + i * PATTERN_CELL + PATTERN_CELL / 2;
    if (Object.hasOwn(OBJECT_KINDS, name)) return objectShape(name, cx, cy);
    if (Object.hasOwn(FLAT, name)) return `<g transform="translate(${cx} ${cy}) scale(.55)">${flatShape(name, 0, 0)}</g>`;
    throw new Error(`pattern: unknown thing "${name}"`);
  });
  if (next) things.push(`<rect class="ks1-empty-box" x="${4 + names.length * PATTERN_CELL + 5}" y="${cy - 24}" width="48" height="48" rx="8"/>`);
  if (numbered) names.forEach((_, i) => things.push(label(4 + i * PATTERN_CELL + PATTERN_CELL / 2, 76, i + 1)));
  const list = numbered ? names.map((name, i) => `${i + 1} is ${name}`) : names;
  return { body: things.join(''), width: 8 + MOST_IN_ROW * PATTERN_CELL, height: numbered ? 92 : 66, title: 'A pattern', desc: `A row in order: ${list.join(', ')}${next ? ', then an empty box' : ''}.` };
}
