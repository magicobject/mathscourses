// Drawings for the KS2 picture puzzles (src/book/ks2/missions/<id>/pictures.html), made from numbers so a picture can never
// disagree with its question. Tokens:
//   {pic:groups:5:4}            5 rings with 4 counters in each
//   {pic:bars:5:7:2}            2 bars, each cut into 5 equal parts, with 7 parts shaded from the left
//   {pic:tiles:11}              11 loose tiles in a heap
//   {pic:strip:3:8}             a strip of 3 red tiles, then 8 blue tiles
//   {pic:cover:5:8:3:4}         5 rows of 8 crates; a cloth hides the bottom right corner, 3 rows of 4
//   {pic:take:6:9:5}            sixths: 9 shaded at the start, 5 shaded at the end
//   {pic:torn:5:3}              a sheet 5 tiles wide with 3 rows showing, torn off below
//   {pic:parts:1:8:5}           1 red part marked 5, then 8 blue parts of the same size, with ? for the blue
// Each describes what a sighted child can count or read, and never the answer to be typed (test-unit/ks2-pictures.test.mjs).
// Colour never works alone: red and blue tiles carry R and B, crossed-out and hidden things have a pattern.
// The colours are classes in public/css/ks2.css; contrast is in docs/ks2-design.md.

const round = (value) => String(Math.round(value * 10) / 10);
const rect = (x, y, w, h, cls, rx = 2) => `<rect class="${cls}" x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${rx}"/>`;
const label = (x, y, words, cls = 'pz-text', size = 16) => `<text class="${cls}" x="${round(x)}" y="${round(y)}" font-size="${size}" text-anchor="middle">${words}</text>`;
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const TOP = 3; // room for a line's thickness at the edge

function groups(count, each) {
  const perRow = Math.min(count, 3);
  const across = each > 6 ? 4 : each > 4 ? 3 : 2;
  const down = Math.ceil(each / across);
  const w = across * 18 + 16;
  const h = down * 18 + 16;
  let shapes = '';
  for (let g = 0; g < count; g += 1) {
    const x = TOP + (g % perRow) * (w + 10);
    const y = TOP + Math.floor(g / perRow) * (h + 10);
    shapes += rect(x, y, w, h, 'pz-ring', 14);
    for (let i = 0; i < each; i += 1) shapes += `<circle class="pz-counter" cx="${x + 17 + (i % across) * 18}" cy="${y + 17 + Math.floor(i / across) * 18}" r="6.5"/>`;
  }
  return {
    width: perRow * (w + 10) - 10 + 2 * TOP, height: Math.ceil(count / perRow) * (h + 10) - 10 + 2 * TOP, shapes,
    title: 'Rings with counters inside', desc: `${plural(count, 'ring')}. Counters in each ring: ${Array(count).fill(each).join(', ')}.`,
  };
}

const BAR_WIDTH = 260;
const BAR_HEIGHT = 40;
function barRow(parts, shaded, y) {
  const w = BAR_WIDTH / parts;
  return Array.from({ length: parts }, (_, i) => rect(TOP + i * w, y, w, BAR_HEIGHT, i < shaded ? 'pz-shaded' : 'pz-empty', 0)).join('');
}
const shadedIn = (bar, parts, shaded) => Math.max(0, Math.min(parts, shaded - bar * parts));

function bars(parts, shaded, count) {
  const each = Array.from({ length: count }, (_, i) => shadedIn(i, parts, shaded));
  return {
    width: BAR_WIDTH + 2 * TOP, height: count * (BAR_HEIGHT + 10) - 10 + 2 * TOP,
    shapes: each.map((n, i) => barRow(parts, n, TOP + i * (BAR_HEIGHT + 10))).join(''),
    title: 'Shaded bars',
    desc: `${plural(count, 'bar')}, ${count === 1 ? '' : 'each '}cut into ${parts} equal parts. Shaded parts: ${each.join(', then ')}.`,
  };
}

function tiles(count) {
  const perRow = 4;
  const size = 26;
  const shapes = Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / perRow);
    // Nudged and turned a little, so the heap is not already a rectangle.
    const x = TOP + 8 + (i % perRow) * (size + 10) + (row % 2) * 12;
    const y = TOP + 6 + row * (size + 9);
    return `<g transform="rotate(${((i * 37) % 21) - 10} ${x + size / 2} ${y + size / 2})">${rect(x, y, size, size, 'pz-tile')}</g>`;
  }).join('');
  return { width: perRow * (size + 10) + 26, height: Math.ceil(count / perRow) * (size + 9) + 14, shapes, title: 'A heap of square tiles', desc: `${count} square tiles.` };
}

// 20 units: a strip in an option is drawn at about 0.61 of its size on a 320px phone, and no letter may be under 12px there.
const TILE_LETTER = 20;
const colourTile = (x, y, size, red) => rect(x, y, size, size, red ? 'pz-red' : 'pz-blue') + label(x + size / 2, y + size / 2 + 7, red ? 'R' : 'B', 'pz-on-colour', TILE_LETTER);
function strip(red, blue) {
  const size = 24;
  return {
    width: (red + blue) * size + 2 * TOP, height: size + 2 * TOP,
    shapes: Array.from({ length: red + blue }, (_, i) => colourTile(TOP + i * size, TOP, size, i < red)).join(''),
    title: 'A strip of red and blue tiles', desc: `Red tiles: ${red}. Blue tiles: ${blue}.`,
  };
}

function cover(rows, columns, hiddenRows, hiddenColumns) {
  const size = 32;
  let shapes = '';
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < columns; c += 1) {
      if (r >= rows - hiddenRows && c >= columns - hiddenColumns) continue;
      const x = TOP + c * size;
      const y = TOP + r * size;
      shapes += rect(x + 2, y + 2, size - 4, size - 4, 'pz-tile') + `<path class="pz-line" d="M${x + 2} ${y + 12} h${size - 4} M${x + 2} ${y + 20} h${size - 4}"/>`;
    }
  }
  const x = TOP + (columns - hiddenColumns) * size;
  const y = TOP + (rows - hiddenRows) * size;
  const w = hiddenColumns * size;
  const h = hiddenRows * size;
  shapes += rect(x, y, w, h, 'pz-cloth', 6) + label(x + w / 2, y + h / 2 + 12, '?', 'pz-on-colour', 36);
  return {
    width: columns * size + 2 * TOP, height: rows * size + 2 * TOP, shapes,
    title: 'Rows of crates, some under a cloth',
    desc: `${rows} equal rows of crates. The top row shows ${columns} crates. A cloth covers part of the bottom ${hiddenRows} rows, where only ${plural(columns - hiddenColumns, 'crate')} in each row can be seen.`,
  };
}

function take(parts, before, after) {
  const count = Math.ceil(before / parts);
  const rowGap = BAR_HEIGHT + 10;
  const drawRows = (shaded, top) => Array.from({ length: count }, (_, i) => barRow(parts, shadedIn(i, parts, shaded), top + i * rowGap)).join('');
  const startTop = 26;
  const endTop = startTop + count * rowGap + 28;
  const each = (shaded) => Array.from({ length: count }, (_, i) => shadedIn(i, parts, shaded)).join(', then ');
  return {
    width: BAR_WIDTH + 2 * TOP, height: endTop + count * rowGap - 10 + TOP,
    shapes: label(TOP + 30, 18, 'At first') + drawRows(before, startTop) + label(TOP + 42, endTop - 8, 'At the end') + drawRows(after, endTop),
    title: 'Shaded bars, at first and at the end',
    desc: `${plural(count, 'bar')}, ${count === 1 ? '' : 'each '}cut into ${parts} equal parts. Parts shaded at first: ${each(before)}. Parts shaded at the end: ${each(after)}.`,
  };
}

function torn(columns, rowsShowing) {
  const size = 36;
  let shapes = '';
  for (let r = 0; r < rowsShowing; r += 1) for (let c = 0; c < columns; c += 1) shapes += rect(TOP + c * size, TOP + r * size, size, size, 'pz-tile', 0);
  const y = TOP + rowsShowing * size;
  const w = columns * size;
  const teeth = Array.from({ length: columns * 2 }, (_, i) => `L${TOP + w - (i + 0.5) * (size / 2)} ${y + (i % 2 ? 6 : 18)}`).join(' ');
  shapes += `<path class="pz-tile" d="M${TOP} ${y} H${TOP + w} V${y + 10} ${teeth} L${TOP} ${y + 10} Z"/>`;
  return {
    width: w + 2 * TOP, height: y + 22, shapes, title: 'A torn sheet of square tiles',
    desc: `A rectangle ${columns} tiles wide. The top ${rowsShowing} rows can be seen. The rest is torn off.`,
  };
}

function parts(red, blue, redWorth) {
  const w = 30;
  const h = 44;
  const top = 26;
  const blueX = TOP + red * w;
  const shapes = Array.from({ length: red + blue }, (_, i) => rect(TOP + i * w, top, w, h, i < red ? 'pz-red' : 'pz-blue', 0) + label(TOP + (i + 0.5) * w, top + 28, i < red ? 'R' : 'B', 'pz-on-colour')).join('')
    + label(TOP + (red * w) / 2, 18, redWorth)
    + `<path class="pz-line" d="M${blueX + 3} ${top + h + 6} v8 H${blueX + blue * w - 3} v-8"/>`
    + label(blueX + (blue * w) / 2, top + h + 34, '?', 'pz-text', 20);
  return {
    width: (red + blue) * w + 2 * TOP, height: top + h + 40, shapes, title: 'A bar cut into equal parts',
    desc: `Equal parts, red then blue. Red parts: ${red}, marked ${redWorth}. Blue parts: ${blue}, marked with a question mark.`,
  };
}

const PICTURES = { groups: [groups, 2], bars: [bars, 3], tiles: [tiles, 1], strip: [strip, 2], cover: [cover, 4], take: [take, 3], torn: [torn, 2], parts: [parts, 3] };

export function drawPicture(kind, numbers) {
  const [draw, wants] = PICTURES[kind] ?? [];
  if (!draw) throw new Error(`ks2 picture: unknown kind "${kind}"`);
  if (numbers.length !== wants || numbers.some((n) => !Number.isInteger(n) || n < 1)) throw new Error(`ks2 picture: ${kind} needs ${wants} whole numbers from 1, got "${numbers.join(':')}"`);
  return draw(...numbers);
}

const openSvg = ({ width, height }, attrs) => `<svg class="pz" viewBox="0 0 ${round(width)} ${round(height)}" style="--pz-width:${round(width)}px" ${attrs}>`;

/** The picture as an option to choose: the words are hidden text, because a button's own words are its name. */
function optionPicture(picture) {
  return `${openSvg(picture, 'aria-hidden="true" focusable="false"')}${picture.shapes}</svg><span class="sr-only">${picture.desc}</span>`;
}

export function figurePicture(picture, id, cls = 'figure qfig') {
  return `<figure class="${cls}">${openSvg(picture, `role="img" aria-labelledby="${id}-t ${id}-d"`)}<title id="${id}-t">${picture.title}</title><desc id="${id}-d">${picture.desc}</desc>${picture.shapes}</svg></figure>`;
}

/** Swap every {pic:...} for its drawing: inside a list item it is an option, anywhere else a figure. */
export function expandPictures(html, idPrefix) {
  let figures = 0;
  return html.replace(/(<li[^>]*>)?\{pic:([a-z]+)((?::\d+)+)\}/g, (_, item, kind, list) => {
    const picture = drawPicture(kind, list.slice(1).split(':').map(Number));
    if (item) return `${item}${optionPicture(picture)}`;
    figures += 1;
    return figurePicture(picture, `${idPrefix}-fig${figures}`);
  });
}
