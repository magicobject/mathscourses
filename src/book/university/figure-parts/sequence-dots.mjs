// A sequence drawn as dots against n, with level lines, an optional band round a level and an optional upright line at N.
// Used by the limit pictures in ../figures/ (every file in that folder is loaded as a page's figures, so this is not there).
// The picture is 420 wide, so that its labels stay readable on a phone.
import { dot, frame, rect, seg, text } from '../../alevel/term-figures/draw.mjs';

const WIDTH = 420;
const HEIGHT = 440;
const PLOT_LEFT = 58;
const PLOT_RIGHT = 336;
const PLOT_TOP = 50;
const PLOT_BOTTOM = 392;
const LEVEL_LABEL_X = PLOT_RIGHT + 8;
const GAP_BRACKET_X = PLOT_RIGHT + 60;

/** The values u_1 ... u_count of the sequence `term`. */
export const sequenceValues = (term, count) => Array.from({ length: count }, (_, index) => term(index + 1));

/**
 * The picture, as a <figure>.
 * `levels` are level lines { value, label, cls, labelShift }. `band` { centre, halfWidth } shades the values within
 * halfWidth of centre. `lastPlaceBefore` is N: an upright line there, hollow dots up to N and large solid ones after it.
 */
export function sequenceFigure({
  id, title, description, caption, term, count, yMin, yMax, yTicks, nTicks, levels, band = null, lastPlaceBefore = null,
}) {
  const xOf = (n) => PLOT_LEFT + (n / (count + 0.4)) * (PLOT_RIGHT - PLOT_LEFT);
  const yOf = (value) => PLOT_BOTTOM - ((value - yMin) / (yMax - yMin)) * (PLOT_BOTTOM - PLOT_TOP);
  const values = sequenceValues(term, count);
  if (values.some((value) => value < yMin || value > yMax)) throw new Error(`${id}: a term is off the picture`);

  let shading = '';
  let gapBracket = '';
  if (band) {
    const top = yOf(band.centre + band.halfWidth);
    const bottom = yOf(band.centre - band.halfWidth);
    const centreY = yOf(band.centre);
    shading = rect(PLOT_LEFT, top, PLOT_RIGHT - PLOT_LEFT, bottom - top, { cls: 'shade', rx: 0 })
      + seg(PLOT_LEFT, top, PLOT_RIGHT, top, 'guide') + seg(PLOT_LEFT, bottom, PLOT_RIGHT, bottom, 'guide');
    gapBracket = seg(GAP_BRACKET_X, centreY, GAP_BRACKET_X, top, 'line')
      + seg(GAP_BRACKET_X - 7, centreY, GAP_BRACKET_X + 7, centreY, 'line') + seg(GAP_BRACKET_X - 7, top, GAP_BRACKET_X + 7, top, 'line')
      + text(GAP_BRACKET_X + 16, (centreY + top) / 2 + 6, '\u03b5');
  }

  const axes = seg(PLOT_LEFT, PLOT_TOP - 8, PLOT_LEFT, PLOT_BOTTOM, 'axis') + seg(PLOT_LEFT, PLOT_BOTTOM, PLOT_RIGHT + 8, PLOT_BOTTOM, 'axis')
    + yTicks.map((value) => seg(PLOT_LEFT - 6, yOf(value), PLOT_LEFT + 6, yOf(value), 'tick') + text(PLOT_LEFT - 10, yOf(value) + 8, String(value), { anchor: 'end' })).join('')
    + nTicks.map((n) => seg(xOf(n), PLOT_BOTTOM - 6, xOf(n), PLOT_BOTTOM + 6, 'tick') + text(xOf(n), PLOT_BOTTOM + 34, String(n))).join('')
    + text(PLOT_RIGHT + 24, PLOT_BOTTOM + 8, 'n');

  const levelLines = levels.map(({ value, label, cls = 'curve', labelShift = 0 }) => seg(PLOT_LEFT, yOf(value), PLOT_RIGHT, yOf(value), cls)
    + text(LEVEL_LABEL_X, yOf(value) + 8 + labelShift, label, { anchor: 'start' })).join('');

  const placeLine = lastPlaceBefore === null ? '' : seg(xOf(lastPlaceBefore), PLOT_TOP - 8, xOf(lastPlaceBefore), PLOT_BOTTOM, 'line')
    + text(xOf(lastPlaceBefore), PLOT_TOP - 16, `N = ${lastPlaceBefore}`);

  const dots = values.map((value, index) => {
    const n = index + 1;
    if (lastPlaceBefore === null) return dot(xOf(n), yOf(value), 7);
    return n > lastPlaceBefore ? dot(xOf(n), yOf(value), 8) : dot(xOf(n), yOf(value), 6, 'pt-open');
  }).join('');

  const picture = frame(id, title, description, shading + axes + levelLines + placeLine + gapBracket + dots, { width: WIDTH, height: HEIGHT })
    .replace('<svg ', '<svg style="max-width:560px" ');
  return `<figure class="figure-lg">${picture}<figcaption>${caption}</figcaption></figure>`;
}
