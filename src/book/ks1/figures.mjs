// Pictures for KS1 mission pages, drawn from data so a picture can never disagree with its question
// (docs/ks1-plan.md section 10). `desc` gives the counts a blind child needs and never the answer to a question:
// a picture that is the question's own count says how many, a picture that is the answer is not used in a question.
// Page tokens (used in a mission's page.html):  {ten-frame:N}  {objects:KIND:N}  {objects:KIND:N:hide}
// {parts:SHAPE:N:K}  {parts:SHAPE:N:K:unequal}  a circle, square or rectangle cut into N parts with K shaded (fractions).
// {objects:KIND:N:groups:G}  N shared into G equal rows; with hide, {objects:KIND:N:hide:groups:G} says only the row size.
// {objects:KIND:N:groups:G:ring:R}  the same with a ring round each of the first R rows.
// {objects:KIND:N:pairs}  N (2 to 10) in two rows, a loop round each pair and a dashed ring round one left over.
// {coins:1p,10p,£1}  coins and notes in rows.  {clock:3:30}  a clock face, five minute steps.
// {gauge:ruler|jug|thermometer|dial:N}  a measuring picture.  {strips:Pip=10,Dot=6}  strips to compare.
// {dot-faces-you}  Dot looking at the child; {dot-faces-you:left} (a reason) with Dot's left hand up and named.
// {seesaw:apple,leaf,left}  a balance, naming what is on each side and which side is down.
// {shapes:circle,square}  {solids:cube,cone}  lettered shapes.  {mirror:triangle:down}  a shape and a dashed line.
// {scene:cat=2.2,box=2.1}  named things, column.row.  {arrow:up}  an arrow.
// {chart:tally|pictogram|blocks|table:cats=3,dogs=5}  a chart drawn from its counts.
// {objects:KIND:N:split:A}  the first A things, a gap, then the rest as a second part (hollow counters, or a ring round each).
// {objects:KIND:N:away:K}  N things, the last K crossed out.
// {ten-frame:N:split:A}  A counters then the rest hollow; N past 10 fills two frames. With :away the first A are crossed out.
// {ten-frame:N:empty}  one frame with a dashed ring in each empty square (for a reason: "2 squares are empty").
// {ten-frame:30}  3 full frames.
// {line:0-10:start=9:jumps=-1,-1}  a number line with a dot and jumps all one way; :tick=10 sets the step between marks.
// {number-square:100:column=10}  the numbers from 1 in rows of ten, with a ring round one column.
// {tens-ones:T:O}  bars of ten and single ones, with one of :add:T:O (put with them, hollow), :plus:T:O (beside them, with a
// plus sign) or :away:T:O (crossed out), and :ring (a ring round ten of the ones).
// {rods:8,5}  rods of joined squares to compare, each with its length at its end.
// {bar:7:3,4}  a whole over its two parts; one number may be ?.  {halves:3}  circles in halves with the count under them.
// {pattern:apple,star,apple}  things or flat shapes in one row, with :numbered and :next (an empty box at the end).
// {turn:up:quarter:clockwise}  a turn with its arc (quarter|half|three-quarter|whole; clockwise|anticlockwise|right|left), with
// :corner for the square corner of a quarter turn.  {wire:cube|pyramid}  a solid with its hidden edges dashed; {wire:cube:face},
// :edge, :corner mark one, :names names all six faces.  {net:cube}  the cube opened out.
// {minutes:30}  a clock with the minutes 5 to 30 round it; {minutes:past-to} its two halves.  {clock:2:15:gone} shades the part
// the long hand has gone round, {clock:2:45:togo} the part still to go.
// {clock:2:45:gone:minutes} writes the minutes gone round the outside.
// {fold:triangle:down}  a shape folded along the dashed line of {mirror:triangle:down}.
// {counted:triangle:sides}  a shape with its sides (or its corners) marked and numbered.
// {sorted:circle,square}  the shapes of {shapes:...} in two boxes, no corners and has corners, each with its letter.
// {week:Monday=today,Saturday=party}  the days in a list, some with a word; :hops draws arrows from today to the others.
// KIND is apple, greenapple, star, bird, frontbird (facing you, so both eyes show) or counter. `hide` gives a desc that does not say how many (for "How many?" questions).

import { tenFrameSvg } from './preview/figures.mjs';
export { tenFrameSvg };
import { OBJECT_KINDS, objectShape as shape, secondPartShape, crossedShape } from './object-shapes.mjs';
export { OBJECT_KINDS };
import { lineShapes, tensOnesShapes, barShapes, rodShapes, halvesShapes, patternShapes, numberSquareShapes } from './number-pictures.mjs';
import { turnShapes, wireShapes, netShapes, minutesShapes, pastToShapes, sweepShapes } from './space-pictures.mjs';
import { weekShapes } from './week-picture.mjs';
import { foldShapes } from './fold-picture.mjs';
import { countedShapes, sortedShapes } from './shape-pictures.mjs';
import { chartShapes } from '../../../public/js/ks1-charts.mjs';
import { shapeRow, mirrorLine, sceneShapes, arrowShapes } from '../../../public/js/ks1-shapes.mjs';
import { dotFacesYouSvg } from './characters.mjs';
import { moneyShapes, clockShapes, handWords, checkTime, gaugeShapes, gaugeWords, stripShapes, seesawShapes } from '../../../public/js/ks1-draw.mjs';

const CELL = 56;
const PER_ROW = 5;

const PAIR_COLUMN = 68; // room for a loop round two things, and a gap before the next loop
const PAIR_TOP = 40; // centre of the top row: an apple's stem reaches 27 above its centre, clear of the loop
const PAIR_BOTTOM = PAIR_TOP + CELL;

/** Things standing in columns, so that each column is a pair: the top row takes the one left over. */
function pairsSvg(kind, count, id) {
  if (!Number.isInteger(count) || count < 2 || count > 10) throw new Error(`objects: pairs needs a count of 2 to 10, got ${count}`);
  const pairs = Math.floor(count / 2);
  const leftOver = count % 2;
  const columnCentre = (column) => 6 + column * PAIR_COLUMN + PAIR_COLUMN / 2;
  // A bird's beak reaches further right than its tail reaches left, so it stands a little to the left.
  const nudge = kind === 'bird' ? 5 : 0;
  const parts = [];
  for (let column = 0; column < pairs + leftOver; column += 1) {
    const x = columnCentre(column);
    parts.push(shape(kind, x - nudge, PAIR_TOP));
    if (column < pairs) parts.push(shape(kind, x - nudge, PAIR_BOTTOM), `<rect class="ks1-pair-loop" x="${x - 31}" y="6" width="62" height="${PAIR_BOTTOM + 22}" rx="28"/>`);
    else parts.push(`<circle class="ks1-left-over" cx="${x}" cy="${PAIR_TOP - 1}" r="29"/>`);
  }
  const names = OBJECT_KINDS[kind];
  const left = leftOver ? `1 ${names.one} is left over.` : `No ${names.one} is left over.`;
  const desc = `${count} ${names.many}, in ${pairs} ${pairs === 1 ? 'pair' : 'pairs'}. ${left}`;
  // Never narrower than the other object pictures, so the things are drawn at much the same size.
  const width = Math.max(PER_ROW * CELL + 12, (pairs + leftOver) * PAIR_COLUMN + 12);
  return pictureSvg('ks1-objects', { body: parts.join(''), width, height: PAIR_BOTTOM + 34 }, id, `${count} ${names.many}`, desc);
}

const things = (kind, count) => `${count} ${count === 1 ? OBJECT_KINDS[kind].one : OBJECT_KINDS[kind].many}`;
const placeOf = (i) => [6 + (i % PER_ROW) * CELL + CELL / 2, 6 + Math.floor(i / PER_ROW) * CELL + CELL / 2];
const PART_GAP = 14; // clear space between the rows of the first part and the rows of the second

/** Two parts of one number: the first part in its own rows, then the second below a gap, drawn a second way. */
function splitSvg(kind, count, first, id) {
  if (!Number.isInteger(count) || count > 20 || first >= count) throw new Error(`objects: cannot split ${count} at ${first}`);
  const firstRows = Math.ceil(first / PER_ROW);
  const parts = Array.from({ length: first }, (_, i) => shape(kind, ...placeOf(i)));
  for (let i = 0; i < count - first; i += 1) { const [x, y] = placeOf(i); parts.push(secondPartShape(kind, x, y + firstRows * CELL + PART_GAP)); }
  const height = (firstRows + Math.ceil((count - first) / PER_ROW)) * CELL + PART_GAP + 12;
  return pictureSvg('ks1-objects', { body: parts.join(''), width: PER_ROW * CELL + 12, height }, id, `Two parts: ${OBJECT_KINDS[kind].many}`, `${things(kind, first)}. Then ${count - first} more, drawn another way.`);
}

/** Taking away: every thing that was there, the last `away` of them crossed out. */
function awaySvg(kind, count, away, id) {
  if (!Number.isInteger(count) || count > 20 || away > count) throw new Error(`objects: cannot take ${away} away from ${count}`);
  const parts = Array.from({ length: count }, (_, i) => { const [x, y] = placeOf(i); const drawn = shape(kind, x, y); return i < count - away ? drawn : crossedShape(drawn, x, y); });
  return pictureSvg('ks1-objects', { body: parts.join(''), width: PER_ROW * CELL + 12, height: Math.ceil(count / PER_ROW) * CELL + 12 }, id, things(kind, count), `${things(kind, count)}, in rows of five. ${away} ${away === 1 ? 'is' : 'are'} crossed out.`);
}

const FRAME_CELL = 52;

/** Ten frames holding `count` counters (a new frame past each 10), the first `split` solid and the rest hollow. */
export function tenFramesSvg(count, id, { split = count, away = false } = {}) {
  if (count === 30 && split !== count) throw new Error('ten frame: 3 frames are drawn full and whole');
  if (!Number.isInteger(count) || count < 1 || (count > 20 && count !== 30) || split < 1 || split > count) throw new Error(`ten frame: cannot draw ${count} split at ${split}`);
  if (away && split === count) throw new Error('ten frame: away needs a split');
  const frames = Math.ceil(count / 10);
  const parts = [];
  for (let place = 0; place < frames * 10; place += 1) {
    const x = 2 + (place % 5) * FRAME_CELL;
    const y = 2 + Math.floor(place / 5) * FRAME_CELL + Math.floor(place / 10) * PART_GAP;
    const [cx, cy] = [x + FRAME_CELL / 2, y + FRAME_CELL / 2];
    parts.push(`<rect class="ks1-tf-cell" x="${x}" y="${y}" width="${FRAME_CELL}" height="${FRAME_CELL}" rx="8"/>`);
    if (place < split) { const counter = `<circle class="ks1-tf-counter" cx="${cx}" cy="${cy}" r="17"/>`; parts.push(away ? crossedShape(counter, cx, cy, 17) : counter); }
    else if (place < count) parts.push(secondPartShape('counter', cx, cy));
  }
  const inFrames = frames === 1 ? 'A ten frame' : `${frames} ten frames`;
  let desc = `${inFrames} with ${count} counters.`;
  if (frames === 3) desc = '3 ten frames. Each has 10 counters.';
  if (split < count) desc = `${inFrames} with ${split} counters, then ${count - split} more drawn another way.`;
  if (away) desc += ` The first ${split} are crossed out.`;
  return pictureSvg('ks1-tenframe', { body: parts.join(''), width: 5 * FRAME_CELL + 4, height: frames * 2 * FRAME_CELL + (frames - 1) * PART_GAP + 4 }, id, frames === 1 ? 'A ten frame' : 'Ten frames', desc);
}

/** One ten frame with `count` counters and a dashed ring in each empty square, so that the empty squares can be counted. */
function emptySquaresSvg(count, id) {
  if (!Number.isInteger(count) || count < 0 || count > 9) throw new Error(`ten frame: empty needs a count of 0 to 9, got ${count}`);
  const parts = [];
  for (let place = 0; place < 10; place += 1) {
    const [x, y] = [2 + (place % 5) * FRAME_CELL, 2 + Math.floor(place / 5) * FRAME_CELL];
    const [cx, cy] = [x + FRAME_CELL / 2, y + FRAME_CELL / 2];
    parts.push(`<rect class="ks1-tf-cell" x="${x}" y="${y}" width="${FRAME_CELL}" height="${FRAME_CELL}" rx="8"/>`);
    parts.push(place < count ? `<circle class="ks1-tf-counter" cx="${cx}" cy="${cy}" r="17"/>` : `<circle class="ks1-left-over" cx="${cx}" cy="${cy}" r="17"/>`);
  }
  const empty = 10 - count;
  const desc = `A ten frame with ${count} ${count === 1 ? 'counter' : 'counters'}. ${empty} ${empty === 1 ? 'square is' : 'squares are'} empty, with a dashed ring in ${empty === 1 ? 'it' : 'each'}.`;
  return pictureSvg('ks1-tenframe', { body: parts.join(''), width: 5 * FRAME_CELL + 4, height: 2 * FRAME_CELL + 4 }, id, 'A ten frame', desc);
}

/** `count` objects of one kind, five to a row (so the child can see 5 and a bit), as a titled, described picture. */
export function objectsSvg(kind, count, id, { hideCount = false, groups = 0, ringed = 0, pairs = false, split = 0, away = 0 } = {}) {
  if (!OBJECT_KINDS[kind]) throw new Error(`objects: unknown kind "${kind}"`);
  if ([hideCount || groups > 0, pairs, split > 0, away > 0].filter(Boolean).length > 1) throw new Error('objects: use only one of hide or groups, pairs, split and away');
  if (split) return splitSvg(kind, count, split, id);
  if (away) return awaySvg(kind, count, away, id);
  if (pairs) return pairsSvg(kind, count, id);
  if (!Number.isInteger(count) || count < 0 || count > 20) throw new Error(`objects: count must be 0 to 20, got ${count}`);
  if (groups && (count % groups !== 0 || count / groups > 10)) throw new Error(`objects: ${count} does not make ${groups} equal rows of up to 10`);
  if (ringed && (!groups || hideCount || ringed > groups)) throw new Error('objects: ring needs groups, at least as many as the rings, and no hide');
  // With groups, each row is one equal group, so a picture of sharing shows equal shares.
  const perRow = groups ? count / groups : PER_ROW;
  const rows = Math.max(1, Math.ceil(count / perRow));
  const parts = [];
  for (let i = 0; i < count; i += 1) parts.push(shape(kind, 6 + (i % perRow) * CELL + CELL / 2, 6 + Math.floor(i / perRow) * CELL + CELL / 2));
  for (let row = 0; row < ringed; row += 1) parts.push(`<rect class="ks1-pair-loop" x="4" y="${6 + row * CELL + 3}" width="${perRow * CELL + 4}" height="${CELL - 6}" rx="25"/>`);
  const names = OBJECT_KINDS[kind];
  const title = hideCount ? `Some ${names.many}` : `${count} ${count === 1 ? names.one : names.many}`;
  // A hidden count must not be worked out from the words, so with groups it gives the row size and not the number of rows.
  let desc;
  if (groups) desc = hideCount ? `Some ${names.many} in equal rows. Each row has ${perRow}. Count them.` : `${count} ${names.many}, in ${groups} equal rows of ${perRow}.${ringed ? ` ${ringed} of the rows ${ringed === 1 ? 'has a ring' : 'have a ring'} round ${ringed === 1 ? 'it' : 'them'}.` : ''}`;
  else if (hideCount) desc = `Some ${names.many} in rows of five. Count them.`;
  else desc = `${count} ${count === 1 ? names.one : names.many}, in rows of five${count > 5 ? `. ${rows - 1} full ${rows - 1 === 1 ? 'row' : 'rows'}${count % 5 ? ` and ${count % 5} more` : ''}` : ''}.`;
  return `<svg class="ks1-figure ks1-objects" viewBox="0 0 ${Math.max(PER_ROW, perRow) * CELL + 12} ${rows * CELL + 12}" role="img" aria-labelledby="${id}-title ${id}-desc">`
    + `<title id="${id}-title">${title}</title><desc id="${id}-desc">${desc}</desc>${parts.join('')}</svg>`;
}

export const PART_SHAPES = ['circle', 'square', 'rectangle'];
// Widths of unequal upright strips, as shares of the whole: plainly different, so "not equal" can be seen at a glance.
const UNEQUAL = { 2: [3, 1], 3: [4, 1, 1], 4: [5, 1, 1, 1] };

/** A shape cut into `parts`, the first `shaded` of them filled. `unequal` cuts a square or rectangle into strips of
 *  clearly different widths. The description says what can be seen and never names a fraction. */
export function partsSvg(shapeName, parts, shaded, id, { unequal = false } = {}) {
  if (!PART_SHAPES.includes(shapeName)) throw new Error(`parts: unknown shape "${shapeName}"`);
  if (![2, 3, 4].includes(parts)) throw new Error(`parts: parts must be 2, 3 or 4, got ${parts}`);
  if (!Number.isInteger(shaded) || shaded < 0 || shaded > parts) throw new Error(`parts: shaded must be 0 to ${parts}, got ${shaded}`);
  if (unequal && shapeName === 'circle') throw new Error('parts: a circle has equal parts only');
  const cls = (index) => (index < shaded ? 'ks1-part ks1-part-shaded' : 'ks1-part');
  let width = 172;
  const shapes = [];
  if (shapeName === 'circle') {
    const point = (index) => { const angle = (-90 + index * 360 / parts) * Math.PI / 180; return `${(86 + 80 * Math.cos(angle)).toFixed(1)} ${(86 + 80 * Math.sin(angle)).toFixed(1)}`; };
    for (let i = 0; i < parts; i += 1) shapes.push(`<path class="${cls(i)}" d="M86 86 L${point(i)} A80 80 0 0 1 ${point(i + 1)} Z"/>`);
  } else {
    const total = shapeName === 'square' ? 160 : 260;
    width = total + 12;
    const shares = unequal ? UNEQUAL[parts] : Array.from({ length: parts }, () => 1);
    const sum = shares.reduce((a, b) => a + b, 0);
    let x = 6;
    shares.forEach((share, i) => {
      const w = total * share / sum;
      shapes.push(`<rect class="${cls(i)}" x="${x.toFixed(1)}" y="6" width="${w.toFixed(1)}" height="160"/>`);
      x += w;
    });
  }
  const shadedWords = shaded === 0 ? 'No part is shaded' : `${shaded} ${shaded === 1 ? 'part is' : 'parts are'} shaded`;
  const sizes = unequal ? `The first part is much wider than the ${parts === 2 ? 'other' : 'others'}` : 'The parts are the same size';
  return `<svg class="ks1-figure ks1-parts" viewBox="0 0 ${width} 172" role="img" aria-labelledby="${id}-title ${id}-desc">`
    + `<title id="${id}-title">A ${shapeName} in ${parts} parts</title><desc id="${id}-desc">${sizes}. ${shadedWords}.</desc>${shapes.join('')}</svg>`;
}

/** Coins and notes. Each has its value written on it, so the description may list them. */
export function coinsSvg(names, id) {
  if (!names.length || names.length > 12) throw new Error(`coins: 1 to 12 coins or notes, got ${names.length}`);
  const { body, width, height } = moneyShapes(names);
  return `<svg class="ks1-figure ks1-money" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title ${id}-desc">`
    + `<title id="${id}-title">Money</title><desc id="${id}-desc">${names.join(', ')}.</desc>${body}</svg>`;
}

/** A clock face. The description says where the hands point and never the time. */
export function clockSvg(hour, minute, id) {
  checkTime(hour, minute);
  return `<svg class="ks1-figure ks1-clock" viewBox="0 0 200 200" role="img" aria-labelledby="${id}-title ${id}-desc">`
    + `<title id="${id}-title">A clock</title><desc id="${id}-desc">${handWords(hour, minute)}</desc>${clockShapes(hour, minute)}</svg>`;
}

const pictureSvg = (cls, { body, width, height }, id, title, desc) => `<svg class="ks1-figure ${cls}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title ${id}-desc">`
  + `<title id="${id}-title">${title}</title><desc id="${id}-desc">${desc}</desc>${body}</svg>`;

export const gaugeSvg = (kind, value, id) => pictureSvg(`ks1-gauge ks1-gauge-${kind}`, gaugeShapes(kind, value), id, 'Measuring', gaugeWords(kind, value));

/** Strips to compare. The description gives each length in squares, which the child can compare but must order. */
export function stripsSvg(list, id) {
  const strips = list.split(',').map((entry) => { const [name, length] = entry.split('='); return [name, Number(length)]; });
  if (strips.some(([name, length]) => !name || !Number.isInteger(length) || length < 1 || length > 20)) throw new Error(`strips: write Name=1 to 20, got "${list}"`);
  return pictureSvg('ks1-strips', stripShapes(strips), id, 'Strips from the same line', `${strips.map(([name, length]) => `${name}: ${length} steps long`).join('. ')}.`);
}

export function seesawSvg(left, right, down, id) {
  const desc = `${left} is on one side and ${right} is on the other. ${down === 'level' ? 'The two sides are level.' : `The side with ${down === 'left' ? left : right} is lower.`}`;
  return pictureSvg('ks1-seesaw', seesawShapes(left, right, down), id, 'A balance', desc);
}

export const shapesSvg = (list, id, solid) => { const shapes = shapeRow(list.split(','), { solid }); return pictureSvg(shapes.body.includes('<text') ? 'ks1-shapes' : 'ks1-arrow-picture', shapes, id, shapes.body.includes('<text') ? 'Shapes' : 'A shape', shapes.desc); };
export const mirrorSvg = (name, direction, id) => { const drawn = mirrorLine(name, direction); return pictureSvg('ks1-arrow-picture', drawn, id, 'A shape and a line', drawn.desc); };
export const arrowSvg = (direction, id) => { const drawn = arrowShapes(direction); return pictureSvg('ks1-arrow-picture', drawn, id, 'An arrow', drawn.desc); };
export function sceneSvg(list, id) {
  const things = list.split(',').map((entry) => { const found = /^([^=]+)=(\d)\.(\d)$/.exec(entry); if (!found) throw new Error(`scene: write name=column.row, got "${entry}"`); return [found[1], Number(found[2]), Number(found[3])]; });
  const drawn = sceneShapes(things);
  return pictureSvg('ks1-scene', drawn, id, 'Where things are', drawn.desc);
}

export function chartSvg(kind, list, id) {
  const rows = list.split(',').map((entry) => { const [name, count] = entry.split('='); return [name, Number(count)]; });
  const drawn = chartShapes(kind, rows);
  return pictureSvg('ks1-chart', drawn, id, 'A chart', drawn.desc);
}

const pairOf = (text) => text.split(':').map(Number);
const flagsOf = (text, known, token) => { const flags = (text ?? '').split(':').filter(Boolean); for (const flag of flags) if (!known.includes(flag)) throw new Error(`${token}: unknown option "${flag}"`); return Object.fromEntries(known.map((flag) => [flag, flags.includes(flag)])); };
const mustMatch = (pattern, text, token) => { const found = pattern.exec(text); if (!found) throw new Error(`${token}: cannot read "${text}"`); return found; };

// Each of these tokens is {name:rest}; the reader turns `rest` into a drawing. The class sets the size on the page.
const DRAWN_TOKENS = {
  line: ['ks1-line', (rest) => { const [, from, to, start, jumps, tick] = mustMatch(/^(\d+)-(\d+):start=(\d+):jumps=([+\-\d,]+)(?::tick=(\d+))?$/, rest, 'line'); return lineShapes(Number(from), Number(to), Number(start), jumps.split(',').map(Number), Number(tick ?? 1)); }],
  'number-square': ['ks1-number-square', (rest) => { const [, to, column] = mustMatch(/^(\d+):column=(\d+)$/, rest, 'number-square'); return numberSquareShapes(Number(to), Number(column)); }],
  'tens-ones': ['ks1-tens-ones', (rest) => { const [, tens, ones, option, second, ring] = mustMatch(/^(\d+):(\d+)(?::(add|plus|away):(\d+:\d+))?(:ring)?$/, rest, 'tens-ones'); return tensOnesShapes(Number(tens), Number(ones), { ring: Boolean(ring), ...(option ? { [option === 'add' ? 'added' : option]: pairOf(second) } : {}) }); }],
  bar: ['ks1-bars', (rest) => { const [, whole, parts] = mustMatch(/^(\d+|\?):([\d?,]+)$/, rest, 'bar'); return barShapes(whole, parts.split(',')); }],
  rods: ['ks1-bars', (rest) => rodShapes(rest.split(',').map(Number))],
  halves: ['ks1-halves', (rest) => halvesShapes(Number(rest))],
  pattern: ['ks1-pattern', (rest) => { const [, names, options] = mustMatch(/^([a-z,]+)((?::[a-z]+)*)$/, rest, 'pattern'); return patternShapes(names.split(','), flagsOf(options, ['numbered', 'next'], 'pattern')); }],
  turn: ['ks1-turn-picture', (rest) => { const [, from, size, way, corner] = mustMatch(/^([a-z]+):([a-z-]+):([a-z]+)(:corner)?$/, rest, 'turn'); return turnShapes(from, size, way, { corner: Boolean(corner) }); }],
  wire: ['ks1-wire', (rest) => wireShapes(...rest.split(':'))],
  week: ['ks1-week', (rest) => { const [, marks, hops] = mustMatch(/^([A-Za-z=,]+?)(:hops)?$/, rest, 'week'); return weekShapes(marks.split(',').map((mark) => mark.split('=')), { hops: Boolean(hops) }); }],
  counted: ['ks1-counted', (rest) => countedShapes(...rest.split(':'))],
  sorted: ['ks1-shapes', (rest) => sortedShapes(rest.split(','))],
  fold: ['ks1-arrow-picture', (rest) => foldShapes(...rest.split(':'))],
  net: ['ks1-net', (rest) => netShapes(rest)],
  minutes: ['ks1-minutes', (rest) => (rest === 'past-to' ? pastToShapes() : minutesShapes(Number(rest)))],
};

/** Replaces the figure tokens in a page's source. `prefix` keeps the ids unique on the page. */
export function expandFigures(html, prefix) {
  let n = 0;
  return html
    .replace(/\{(line|number-square|tens-ones|bar|rods|halves|pattern|turn|wire|week|fold|counted|sorted|net|minutes):([^}]+)\}/g, (_, token, rest) => { n += 1; const [cls, draw] = DRAWN_TOKENS[token]; const drawn = draw(rest); return pictureSvg(cls, drawn, `${prefix}-f${n}`, drawn.title, drawn.desc); })
    .replace(/\{clock:(\d+):(\d\d):(gone|togo)(:minutes)?\}/g, (_, hour, minute, sweep, minutes) => { n += 1; const drawn = sweepShapes(Number(hour), Number(minute), sweep, { minutes: Boolean(minutes) }); return pictureSvg(minutes ? 'ks1-minutes' : 'ks1-clock', drawn, `${prefix}-f${n}`, drawn.title, drawn.desc); })
    .replace(/\{chart:([a-z]+):([^}]+)\}/g, (_, kind, list) => { n += 1; return chartSvg(kind, list, `${prefix}-f${n}`); })
    .replace(/\{(shapes|solids):([a-z,]+)\}/g, (_, kind, list) => { n += 1; return shapesSvg(list, `${prefix}-f${n}`, kind === 'solids'); })
    .replace(/\{mirror:([a-z]+):([a-z]+)\}/g, (_, name, direction) => { n += 1; return mirrorSvg(name, direction, `${prefix}-f${n}`); })
    .replace(/\{scene:([^}]+)\}/g, (_, list) => { n += 1; return sceneSvg(list, `${prefix}-f${n}`); })
    .replace(/\{dot-faces-you(:left)?\}/g, (_, left) => { n += 1; return dotFacesYouSvg(`${prefix}-f${n}`, Boolean(left)); })
    .replace(/\{arrow:([a-z]+)\}/g, (_, direction) => { n += 1; return arrowSvg(direction, `${prefix}-f${n}`); })
    .replace(/\{gauge:([a-z]+):(\d+)\}/g, (_, kind, value) => { n += 1; return gaugeSvg(kind, Number(value), `${prefix}-f${n}`); })
    .replace(/\{strips:([^}]+)\}/g, (_, list) => { n += 1; return stripsSvg(list, `${prefix}-f${n}`); })
    .replace(/\{seesaw:([^,}]+),([^,}]+),([a-z]+)\}/g, (_, left, right, down) => { n += 1; return seesawSvg(left, right, down, `${prefix}-f${n}`); })
    .replace(/\{coins:([^}]+)\}/g, (_, names) => { n += 1; return coinsSvg(names.split(','), `${prefix}-f${n}`); })
    .replace(/\{clock:(\d+):(\d\d)\}/g, (_, hour, minute) => { n += 1; return clockSvg(Number(hour), Number(minute), `${prefix}-f${n}`); })
    .replace(/\{ten-frame:(\d+):empty\}/g, (_, count) => { n += 1; return emptySquaresSvg(Number(count), `${prefix}-f${n}`); })
    .replace(/\{ten-frame:(\d+)(?::split:(\d+)(:away)?)?\}/g, (_, count, split, away) => { n += 1; const id = `${prefix}-f${n}`; return split || count > 10 ? tenFramesSvg(Number(count), id, { split: Number(split ?? count), away: Boolean(away) }) : tenFrameSvg(Number(count), id); })
    .replace(/\{parts:([a-z]+):(\d+):(\d+)(:unequal)?\}/g, (_, shapeName, parts, shaded, unequal) => { n += 1; return partsSvg(shapeName, Number(parts), Number(shaded), `${prefix}-f${n}`, { unequal: Boolean(unequal) }); })
    .replace(/\{objects:([a-z]+):(\d+)(:hide)?(?::groups:(\d+)(?::ring:(\d+))?)?(:pairs)?(?::split:(\d+))?(?::away:(\d+))?\}/g, (_, kind, count, hide, groups, ring, pairs, split, away) => { n += 1; return objectsSvg(kind, Number(count), `${prefix}-f${n}`, { hideCount: Boolean(hide), groups: Number(groups ?? 0), ringed: Number(ring ?? 0), pairs: Boolean(pairs), split: Number(split ?? 0), away: Number(away ?? 0) }); });
}
