// Pictures for KS1 mission pages, drawn from data so a picture can never disagree with its question
// (docs/ks1-plan.md section 10). `desc` gives the counts a blind child needs and never the answer to a question:
// a picture that is the question's own count says how many, a picture that is the answer is not used in a question.
// Page tokens (used in a mission's page.html):  {ten-frame:N}  {objects:KIND:N}  {objects:KIND:N:hide}
// {parts:SHAPE:N:K}  {parts:SHAPE:N:K:unequal}  a circle, square or rectangle cut into N parts with K shaded (fractions).
// {objects:KIND:N:groups:G}  N shared into G equal rows; with hide, {objects:KIND:N:hide:groups:G} says only the row size.
// {objects:KIND:N:pairs}  N (2 to 10) in two rows, a loop round each pair and a dashed ring round one left over.
// {coins:1p,10p,£1}  coins and notes in rows.  {clock:3:30}  a clock face, five minute steps.
// {gauge:ruler|jug|thermometer|dial:N}  a measuring picture.  {strips:Pip=10,Dot=6}  strips to compare.
// {seesaw:apple,leaf,left}  a balance, naming what is on each side and which side is down.
// {shapes:circle,square}  {solids:cube,cone}  lettered shapes.  {mirror:triangle:down}  a shape and a dashed line.
// {scene:cat=2.2,box=2.1}  named things, column.row.  {arrow:up}  an arrow.
// {chart:tally|pictogram|blocks|table:cats=3,dogs=5}  a chart drawn from its counts.
// KIND is apple, star, bird or counter. `hide` gives a desc that does not say how many (for "How many?" questions).

import { tenFrameSvg } from './preview/figures.mjs';
export { tenFrameSvg };
import { chartShapes } from '../../../public/js/ks1-charts.mjs';
import { shapeRow, mirrorLine, sceneShapes, arrowShapes } from '../../../public/js/ks1-shapes.mjs';
import { moneyShapes, clockShapes, handWords, checkTime, gaugeShapes, gaugeWords, stripShapes, seesawShapes } from '../../../public/js/ks1-draw.mjs';

export const OBJECT_KINDS = {
  apple: { one: 'apple', many: 'apples' },
  star: { one: 'star', many: 'stars' },
  bird: { one: 'bird', many: 'birds' },
  counter: { one: 'counter', many: 'counters' },
};

const CELL = 56;
const PER_ROW = 5;

function shape(kind, cx, cy) {
  if (kind === 'apple') return `<circle class="ks1-obj ks1-obj-apple" cx="${cx}" cy="${cy + 3}" r="19"/><path class="ks1-obj-stem" d="M${cx} ${cy - 14} q2 -9 8 -11" fill="none"/><ellipse class="ks1-obj-leaf" cx="${cx + 9}" cy="${cy - 20}" rx="7" ry="3.5"/>`;
  if (kind === 'star') return `<polygon class="ks1-obj ks1-obj-star" points="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const r = i % 2 === 0 ? 23 : 10; const a = (-90 + i * 36) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ')}"/>`;
  if (kind === 'bird') return `<ellipse class="ks1-obj ks1-obj-bird" cx="${cx}" cy="${cy + 3}" rx="19" ry="14"/><circle class="ks1-obj-bird-head" cx="${cx + 14}" cy="${cy - 8}" r="9"/><polygon class="ks1-obj-beak" points="${cx + 22},${cy - 9} ${cx + 31},${cy - 6} ${cx + 22},${cy - 4}"/><circle class="ks1-obj-eye" cx="${cx + 16}" cy="${cy - 10}" r="2"/>`;
  return `<circle class="ks1-obj ks1-obj-counter" cx="${cx}" cy="${cy}" r="19"/>`;
}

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

/** `count` objects of one kind, five to a row (so the child can see 5 and a bit), as a titled, described picture. */
export function objectsSvg(kind, count, id, { hideCount = false, groups = 0, pairs = false } = {}) {
  if (!OBJECT_KINDS[kind]) throw new Error(`objects: unknown kind "${kind}"`);
  if (pairs) {
    if (hideCount || groups) throw new Error('objects: pairs cannot be used with hide or groups');
    return pairsSvg(kind, count, id);
  }
  if (!Number.isInteger(count) || count < 0 || count > 20) throw new Error(`objects: count must be 0 to 20, got ${count}`);
  if (groups && (count % groups !== 0 || count / groups > PER_ROW)) throw new Error(`objects: ${count} does not make ${groups} equal rows`);
  // With groups, each row is one equal group, so a picture of sharing shows equal shares.
  const perRow = groups ? count / groups : PER_ROW;
  const rows = Math.max(1, Math.ceil(count / perRow));
  const parts = [];
  for (let i = 0; i < count; i += 1) parts.push(shape(kind, 6 + (i % perRow) * CELL + CELL / 2, 6 + Math.floor(i / perRow) * CELL + CELL / 2));
  const names = OBJECT_KINDS[kind];
  const title = hideCount ? `Some ${names.many}` : `${count} ${count === 1 ? names.one : names.many}`;
  // A hidden count must not be worked out from the words, so with groups it gives the row size and not the number of rows.
  let desc;
  if (groups) desc = hideCount ? `Some ${names.many} in equal rows. Each row has ${perRow}. Count them.` : `${count} ${names.many}, in ${groups} equal rows of ${perRow}.`;
  else if (hideCount) desc = `Some ${names.many} in rows of five. Count them.`;
  else desc = `${count} ${count === 1 ? names.one : names.many}, in rows of five${count > 5 ? `. ${rows - 1} full ${rows - 1 === 1 ? 'row' : 'rows'}${count % 5 ? ` and ${count % 5} more` : ''}` : ''}.`;
  return `<svg class="ks1-figure ks1-objects" viewBox="0 0 ${PER_ROW * CELL + 12} ${rows * CELL + 12}" role="img" aria-labelledby="${id}-title ${id}-desc">`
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

/** Replaces the figure tokens in a page's source. `prefix` keeps the ids unique on the page. */
export function expandFigures(html, prefix) {
  let n = 0;
  return html
    .replace(/\{chart:([a-z]+):([^}]+)\}/g, (_, kind, list) => { n += 1; return chartSvg(kind, list, `${prefix}-f${n}`); })
    .replace(/\{(shapes|solids):([a-z,]+)\}/g, (_, kind, list) => { n += 1; return shapesSvg(list, `${prefix}-f${n}`, kind === 'solids'); })
    .replace(/\{mirror:([a-z]+):([a-z]+)\}/g, (_, name, direction) => { n += 1; return mirrorSvg(name, direction, `${prefix}-f${n}`); })
    .replace(/\{scene:([^}]+)\}/g, (_, list) => { n += 1; return sceneSvg(list, `${prefix}-f${n}`); })
    .replace(/\{arrow:([a-z]+)\}/g, (_, direction) => { n += 1; return arrowSvg(direction, `${prefix}-f${n}`); })
    .replace(/\{gauge:([a-z]+):(\d+)\}/g, (_, kind, value) => { n += 1; return gaugeSvg(kind, Number(value), `${prefix}-f${n}`); })
    .replace(/\{strips:([^}]+)\}/g, (_, list) => { n += 1; return stripsSvg(list, `${prefix}-f${n}`); })
    .replace(/\{seesaw:([^,}]+),([^,}]+),([a-z]+)\}/g, (_, left, right, down) => { n += 1; return seesawSvg(left, right, down, `${prefix}-f${n}`); })
    .replace(/\{coins:([^}]+)\}/g, (_, names) => { n += 1; return coinsSvg(names.split(','), `${prefix}-f${n}`); })
    .replace(/\{clock:(\d+):(\d\d)\}/g, (_, hour, minute) => { n += 1; return clockSvg(Number(hour), Number(minute), `${prefix}-f${n}`); })
    .replace(/\{ten-frame:(\d+)\}/g, (_, count) => { n += 1; return tenFrameSvg(Number(count), `${prefix}-f${n}`); })
    .replace(/\{parts:([a-z]+):(\d+):(\d+)(:unequal)?\}/g, (_, shapeName, parts, shaded, unequal) => { n += 1; return partsSvg(shapeName, Number(parts), Number(shaded), `${prefix}-f${n}`, { unequal: Boolean(unequal) }); })
    .replace(/\{objects:([a-z]+):(\d+)(:hide)?(?::groups:(\d+))?(:pairs)?\}/g, (_, kind, count, hide, groups, pairs) => { n += 1; return objectsSvg(kind, Number(count), `${prefix}-f${n}`, { hideCount: Boolean(hide), groups: Number(groups ?? 0), pairs: Boolean(pairs) }); });
}
