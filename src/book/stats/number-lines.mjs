// Number lines 0 to `max`, one row for each phrase such as "at most 4": a filled dot on every whole number the phrase
// takes in, and only a tick on every other one (a shape, not only a colour, marks the difference). Used by the
// discrete distributions and binomial pages. Each dot carries data-row and data-value, so a test can read it back.
import { label } from '../alevel/figure-lib.mjs';

const WIDTH = 720;
const LINE_LEFT = 200;
const LINE_RIGHT = 690;
const ROW_HEIGHT = 80;

const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** The whole numbers from `from` to `to`, both included. */
const wholeNumbers = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** `rows` is a list of { words, from, to }: the phrase, and the first and last whole number it takes in. */
export function numberLines({ rows, max = 10, id, title, desc }) {
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error('numberLines: id must be lower-case letters, digits and hyphens');
  if (!title || !String(title).trim()) throw new Error(`numberLines "${id}": the title must not be empty`);
  if (!desc || !String(desc).trim()) throw new Error(`numberLines "${id}": the desc must not be empty`);
  if (!Number.isInteger(max) || max < 1 || max > 20) throw new Error('numberLines: max must be a whole number from 1 to 20');
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('numberLines: give at least one row');
  const xOf = (value) => LINE_LEFT + (value * (LINE_RIGHT - LINE_LEFT)) / max;
  const parts = rows.map(({ words, from, to }, row) => {
    if (!words || !String(words).trim()) throw new Error('numberLines: every row needs its words');
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to > max || from > to) throw new Error(`numberLines "${words}": from and to must be whole numbers from 0 to ${max}, in order`);
    const y = 30 + row * ROW_HEIGHT;
    const ticks = wholeNumbers(0, max).map((value) => `<line class="tick" x1="${xOf(value)}" y1="${y - 8}" x2="${xOf(value)}" y2="${y + 8}"/>`
      + `<text class="svg-t small" x="${xOf(value)}" y="${y + 36}" text-anchor="middle">${label(String(value))}</text>`);
    const dots = wholeNumbers(from, to).map((value) => `<circle class="pt" data-row="${row + 1}" data-value="${value}" cx="${xOf(value)}" cy="${y}" r="10"/>`);
    return `<g data-words="${esc(words)}"><text class="svg-t alt" x="10" y="${y + 8}" text-anchor="start">${label(words)}</text>`
      + `<line class="axis" x1="${LINE_LEFT - 10}" y1="${y}" x2="${LINE_RIGHT + 10}" y2="${y}"/>${ticks.join('')}${dots.join('')}</g>`;
  });
  const height = rows.length * ROW_HEIGHT + 10;
  return `<svg class="graph-svg stats-fig" data-figure="numberLines" viewBox="0 0 ${WIDTH} ${height}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${parts.join('')}</svg>`;
}

/** "at most 4: dots on 0, 1, 2, 3 and 4" for each row, for a description. */
export const describeRows = (rows) => rows.map(({ words, from, to }) => {
  const values = wholeNumbers(from, to);
  return `${words}: dots on ${values.slice(0, -1).join(', ')} and ${values.at(-1)}`;
}).join('; ');
