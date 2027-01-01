// Pictures of a method, for KS3 worked examples and worked answers (docs/ks3-authoring.md, "A picture of the method").
// Each is made from numbers or terms, and the build works the maths out again, so a picture cannot disagree with its sum.
// Write one as a token on its own, after the words it shows. A caption may follow a "|".
//   {see:grid:x,4:x,-3}                     a multiplication grid: x and 4 across the top, x and -3 down the side
//   {see:grid-try:x,4:x,-3}                 the same grid with empty boxes ("?"), for "Now you finish it"
//   {see:grid-back:2x,3:4}                  the boxes filled and the edges "?", for factorising
//   {see:table:Hours=3,1;Kilometres=270,90} a ratio table: every row is multiplied or divided by the same number
//   {see:parts:Red=3;Blue=5:8}              a bar for each name, cut into equal parts of 8, with its total at the end
//   {see:strip:Red=3;Blue=5}                one bar of 8 equal parts, 3 named Red and 5 named Blue
// A "~" before a table number, or before a name in "parts", draws "?" in its place (and the size of a part is "?" too).
// It is still checked. Colours are the page's own ink (currentColor), so they follow light and dark.

const EDGE = 3; // room for a line's thickness
const WIDTH = 320;
const TEXT = 15;
const LETTER_WIDTH = 0.6; // of the text size: a little generous, because other machines' fonts are wider
const MINUS = '\u2212';
const round = (value) => String(Math.round(value * 100) / 100);
const textWidth = (words, size = TEXT) => String(words).length * size * LETTER_WIDTH;
const text = (x, y, words, anchor = 'middle', size = TEXT) => `<text x="${round(x)}" y="${round(y)}" font-size="${size}" text-anchor="${anchor}" fill="currentColor">${words}</text>`;
const box = (x, y, w, h, shade = 0) => `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" fill="${shade ? 'currentColor' : 'none'}" fill-opacity="${Number(shade) * 0.15}" stroke="currentColor" stroke-width="1.5"/>`;
const path = (d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
const fail = (why) => { throw new Error(`ks3 method picture: ${why}`); };
const fits = (words, width) => { if (textWidth(words) > width) fail(`"${words}" does not fit its box`); };

// ---------- the multiplication grid ----------

/** "-3x^2" as { times: -3, letter: 'x', power: 2 }. */
function readTerm(written) {
  const [, sign, digits, letter, power] = /^(-?)(\d*)(?:([a-z])(?:\^(\d))?)?$/.exec(written) ?? [];
  if (sign === undefined || (!digits && !letter)) fail(`"${written}" is not a term`);
  return { times: Number(`${sign}${digits || 1}`), letter: letter ?? '', power: letter ? Number(power ?? 1) : 0 };
}
function multiply(a, b) {
  if (a.letter && b.letter && a.letter !== b.letter) fail('a grid uses one letter');
  return { times: a.times * b.times, letter: a.letter || b.letter, power: a.power + b.power };
}
const POWERS = { 2: ['\u00b2', ' squared'], 3: ['\u00b3', ' cubed'] };
function writeTerm({ times, letter, power }, isSpoken = false) {
  const size = Math.abs(times);
  const number = letter && size === 1 ? '' : String(size);
  const sign = times < 0 ? (isSpoken ? 'minus ' : MINUS) : '';
  return `${sign}${number}${letter}${POWERS[power]?.[isSpoken ? 1 : 0] ?? ''}`;
}

function grid(top, side, hides) {
  const tops = top.split(',').map(readTerm);
  const sides = side.split(',').map(readTerm);
  const cells = sides.map((s) => tops.map((t) => multiply(t, s)));
  // Like terms share a shading: one light, and a second, darker one when three brackets make two kinds.
  const powers = cells.flat().map((cell) => cell.power);
  const likePowers = sides.length > 1 ? [...new Set(powers)].filter((power) => powers.filter((other) => other === power).length > 1) : [];
  const shadeOf = (cell) => likePowers.indexOf(cell.power) + 1;
  const left = 46;
  const w = tops.length > 2 ? 84 : 110;
  const h = 46;
  const y0 = 26;
  let shapes = '';
  tops.forEach((term, i) => { shapes += text(left + (i + 0.5) * w, 17, hides === 'edges' ? '?' : writeTerm(term)); });
  sides.forEach((term, r) => {
    const y = y0 + r * h;
    shapes += text(left / 2, y + h / 2 + 5, hides === 'edges' ? '?' : writeTerm(term));
    cells[r].forEach((cell, i) => {
      const isHidden = hides === 'boxes';
      shapes += box(left + i * w, y, w, h, isHidden ? 0 : shadeOf(cell)) + text(left + (i + 0.5) * w, y + h / 2 + 5, isHidden ? '?' : writeTerm(cell));
    });
  });
  const say = (terms) => terms.map((term) => writeTerm(term, true)).join(', then ');
  const edges = hides === 'edges' ? 'The labels along the top and down the side are question marks.' : `Across the top: ${say(tops)}. Down the side: ${say(sides)}.`;
  const inside = hides === 'boxes' ? 'Every box is a question mark.' : cells.map((row, r) => `${cells.length > 1 ? `Row ${r + 1}` : 'The boxes'}: ${say(row)}.`).join(' ');
  return {
    width: left + tops.length * w + EDGE, height: y0 + sides.length * h + EDGE, shapes, cells,
    title: hides === 'boxes' ? 'A grid to fill in' : hides === 'edges' ? 'A grid with its edges missing' : 'A multiplication grid', desc: `${edges} ${inside}`,
  };
}

// ---------- the ratio table ----------

const isNeat = (value) => Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-6;
/** What takes one number to the next: "× 2.5", or "÷ 6" when that is the whole or shorter number. */
function stepBetween(from, to) {
  const up = to / from;
  const down = from / to;
  if (up < 1 && isNeat(down)) return ['\u00f7', String(Math.round(down * 1000) / 1000), 'divided by'];
  if (isNeat(up)) return ['\u00d7', String(Math.round(up * 1000) / 1000), 'multiplied by'];
  if (isNeat(down)) return ['\u00f7', String(Math.round(down * 1000) / 1000), 'divided by'];
  return fail(`no short multiplier takes ${from} to ${to}`);
}
/** A name on one or two lines, for the column of row names. */
function nameLines(name, width) {
  const words = name.split(' ');
  for (let cut = words.length; cut > 0; cut -= 1) {
    const lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')].filter(Boolean);
    if (lines.every((line) => textWidth(line, 14) <= width)) return lines;
  }
  return fail(`the name "${name}" is too long`);
}
const drawName = (name, x, middle, width) => {
  const lines = nameLines(name, width);
  return lines.map((line, i) => text(x, middle + 5 + (i - (lines.length - 1) / 2) * 17, line, 'start', 14)).join('');
};
// A number is shown as the page writes it: "2_400" in a token is 2,400 on the page.
const asShown = (written) => written.replace('_', ',');

function table(rowsWritten) {
  const rows = rowsWritten.split(';').map((row) => {
    const [name, values] = row.split('=');
    if (!name || !values) fail(`"${row}" is not "Name=number,number"`);
    return { name, cells: values.split(',').map((value) => {
      const written = value.replace('~', '');
      const number = Number(written.replace('_', ''));
      if (!/^\d+(_\d{3})?(\.\d+)?$/.test(written) || number === 0) fail(`"${value}" is not a number`);
      return { value: number, isHidden: value.startsWith('~'), shown: value.startsWith('~') ? '?' : asShown(written) };
    }) };
  });
  const columns = rows[0].cells.length;
  if (rows.length < 2 || columns < 2 || columns > 3 || rows.some((row) => row.cells.length !== columns)) fail(`"${rowsWritten}" needs 2 or more rows of the same 2 or 3 numbers`);
  const names = 108; // room for "Percentage" at the 12px a phone is given
  const w = (WIDTH - names - EDGE) / columns;
  const h = 38;
  const top = 42;
  const bottom = top + rows.length * h;
  const middleOf = (i) => names + (i + 0.5) * w;
  let shapes = '';
  rows.forEach((row, r) => {
    shapes += drawName(row.name, EDGE, top + (r + 0.5) * h, 88);
    row.cells.forEach((cell, i) => {
      fits(cell.shown, w - 6);
      // the column for 1 is the unit amount: the speed, the density, the price of one
      shapes += box(names + i * w, top + r * h, w, h, rows[0].cells[i].value === 1) + text(middleOf(i), top + (r + 0.5) * h + 5, cell.shown);
    });
  });
  const steps = [];
  for (let i = 1; i < columns; i += 1) {
    const [[sign, by, spoken], ...others] = rows.map((row) => stepBetween(row.cells[i - 1].value, row.cells[i].value));
    if (others.some(([otherSign, otherBy]) => otherSign !== sign || otherBy !== by)) fail(`"${rowsWritten}": the rows do not change by the same number`);
    const isKnown = rows.every((row) => !row.cells[i - 1].isHidden && !row.cells[i].isHidden);
    steps.push({ isKnown, words: isKnown ? `${spoken} ${by}` : '' });
    const [from, to, mid] = [middleOf(i - 1) + 6, middleOf(i) - 6, (middleOf(i - 1) + middleOf(i)) / 2];
    shapes += path(`M${round(from)} ${top - 4} V${top - 14} H${round(to)} V${top - 5} m-4 -5 l4 5 l4 -5`) + path(`M${round(from)} ${bottom + 4} V${bottom + 14} H${round(to)} V${bottom + 5} m-4 5 l4 -5 l4 5`);
    if (isKnown) shapes += text(mid, top - 21, `${sign} ${by}`) + text(mid, bottom + 31, `${sign} ${by}`);
  }
  const isDone = steps.every((step) => step.isKnown);
  return {
    width: WIDTH, height: bottom + (steps.some((step) => step.isKnown) ? 37 : 17), shapes, rows,
    title: isDone ? 'A ratio table' : 'A ratio table to finish',
    desc: `${rows.map((row) => `${row.name}: ${row.cells.map((cell) => (cell.isHidden ? 'a question mark' : cell.shown)).join(', then ')}.`).join(' ')} ${steps.map((step, i) => (step.isKnown ? `From column ${i + 1} to column ${i + 2}, every row is ${step.words}.` : '')).filter(Boolean).join(' ')}`.trim(),
  };
}

// ---------- equal parts ----------

const readNames = (written) => written.split(';').map((entry) => {
  const [, hidden, name, count] = /^(~?)([^=~]+)=([1-9]\d*)$/.exec(entry) ?? [];
  if (!name) fail(`"${entry}" is not "Name=parts"`);
  return { name, count: Number(count), isHidden: Boolean(hidden) };
});

function parts(written, each) {
  const size = Number(each);
  if (!(size > 0)) fail(`"${each}" is not the size of a part`);
  const rows = readNames(written);
  const isTry = rows.some((row) => row.isHidden);
  const names = 86;
  const totals = 44;
  const w = Math.min(40, (WIDTH - names - totals) / Math.max(...rows.map((row) => row.count)));
  const partText = isTry ? '?' : each;
  fits(partText, w);
  const h = 34;
  let shapes = '';
  rows.forEach((row, r) => {
    const y = EDGE + r * (h + 10);
    shapes += drawName(row.name, EDGE, y + h / 2, names - 2 * EDGE);
    for (let i = 0; i < row.count; i += 1) shapes += box(names + i * w, y, w, h, r % 2 === 0) + text(names + (i + 0.5) * w, y + h / 2 + 5, partText);
    shapes += text(names + row.count * w + 7, y + h / 2 + 5, row.isHidden ? '?' : round(row.count * size), 'start');
  });
  return {
    width: WIDTH, height: 2 * EDGE + rows.length * (h + 10) - 10, shapes, rows, size,
    title: 'Bars made of equal parts',
    desc: `${rows.map((row) => `${row.name}: ${row.count} equal ${row.count === 1 ? 'part' : 'parts'}, total ${row.isHidden ? 'a question mark' : round(row.count * size)}.`).join(' ')} Each part is ${isTry ? 'a question mark' : each}.`,
  };
}

function strip(written) {
  const rows = readNames(written);
  if (rows.some((row) => row.isHidden)) fail('a strip hides nothing');
  const all = rows.reduce((total, row) => total + row.count, 0);
  const w = (WIDTH - 2 * EDGE) / all;
  const [top, h] = [32, 34];
  let x = EDGE;
  let shapes = path(`M${EDGE + 1} ${top - 4} v-6 H${WIDTH - EDGE - 1} v6`) + text(WIDTH / 2, 15, `${all} equal parts`);
  rows.forEach((row, r) => {
    for (let i = 0; i < row.count; i += 1) shapes += box(x + i * w, top, w, h, r % 2 === 0);
    const under = `${row.name}: ${row.count}`;
    fits(under, row.count * w + 12);
    shapes += path(`M${round(x + 2)} ${top + h + 4} v6 H${round(x + row.count * w - 2)} v-6`) + text(x + (row.count * w) / 2, top + h + 27, under);
    x += row.count * w;
  });
  return { width: WIDTH, height: top + h + 34, shapes, rows, title: 'One bar for the whole amount', desc: `A bar cut into ${all} equal parts. ${rows.map((row) => `${row.name}: ${row.count} ${row.count === 1 ? 'part' : 'parts'}.`).join(' ')}` };
}

const KINDS = {
  grid: [2, (top, side) => grid(top, side)], 'grid-try': [2, (top, side) => grid(top, side, 'boxes')], 'grid-back': [2, (top, side) => grid(top, side, 'edges')],
  table: [1, table], parts: [2, parts], strip: [1, strip],
};

export const METHOD_PICTURE = /\{see:([^{}|]*)(?:\|([^{}]*))?\}/g;

const SIGNS = { pound: '\u00a3', sup3: '\u00b3' };

export function drawMethodPicture(token) {
  const [kind, ...given] = token.replace(/&(pound|sup3);/g, (_, name) => SIGNS[name]).split(':'); // their ";" would split a row
  const [wanted, draw] = KINDS[kind] ?? fail(`unknown kind "${kind}"`);
  if (given.length !== wanted || given.some((value) => !value)) fail(`"${token}" is not how ${kind} is written`);
  return draw(...given);
}

// A picture with nothing hidden may show an answer, so it goes only where the student has chosen to look, or in a worked example.
const ALLOWED = /<div class="solution">[\s\S]*?<\/div>|<div class="worked(?: faded)?">[\s\S]*?<\/div>/g;
const countIn = (html) => (html.match(METHOD_PICTURE) ?? []).length;
const isComplete = (token) => !/~|-try:|-back:/.test(token);

/** Draw every {see:...}. */
export function expandMethodPictures(html, unitId) {
  const allowed = html.match(ALLOWED) ?? [];
  if (allowed.reduce((n, part) => n + countIn(part), 0) !== countIn(html)) throw new Error(`ks3 ${unitId}: a {see:...} picture is outside a worked example or a worked answer`);
  for (const part of allowed.filter((found) => found.startsWith('<div class="worked faded">'))) {
    const open = part.replace(/<details class="check-line">[\s\S]*?<\/details>/g, '');
    for (const [, token] of open.matchAll(METHOD_PICTURE)) if (isComplete(token)) throw new Error(`ks3 ${unitId}: {see:${token}} gives away a "Now you finish it" answer`);
  }
  let at = 0;
  return html.replace(METHOD_PICTURE, (_, token, caption) => {
    at += 1;
    const { width, height, shapes, title, desc } = drawMethodPicture(token);
    const id = `${unitId}-see${at}`;
    return `<figure class="figure qfig see-fig"><svg viewBox="0 0 ${round(width)} ${round(height)}" role="img" aria-labelledby="${id}-t ${id}-d" class="geo-svg"><title id="${id}-t">${title}</title><desc id="${id}-d">${desc}</desc>${shapes}</svg>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
  });
}

/** The page's words alone, for the answer keys. */
export const withoutMethodPictures = (html) => html.replace(METHOD_PICTURE, '');
