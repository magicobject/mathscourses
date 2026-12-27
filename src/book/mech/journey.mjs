// The journey picture of the A-level Mechanics book: motion along a straight line, one leg above another. It is not a graph:
// the track is the line the particle moves on. Used by the kinematics-graphs and kinematics-calculus figures.
import { DRAWING_HELPERS } from './figure-lib.mjs';
import { label } from '../alevel/figure-lib.mjs';

const { fmt, num, wrap, arrowSvg } = DRAWING_HELPERS;

const words = (x, y, text, { anchor = 'middle', cls = 'small' } = {}) => `<text class="svg-t ${cls}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`;

/**
 * A journey along a straight track, one leg above another so that a leg that goes back over the same ground can be seen.
 * `times` are when the particle starts, turns round and stops; `position` gives where it is at each. Every leg is an arrow
 * from where it starts to where it ends, to scale above a track from `range[0]` to `range[1]` metres. `names` may name a
 * place on the track by its position, such as { 30: 'A' }.
 */
export function journey({ id, title, desc, times, position, range: [min, max], names = {} }) {
  const [left, right, firstRow, rowGap] = [40, 640, 64, 72];
  const x = (metres) => left + ((metres - min) / (max - min)) * (right - left);
  const stops = times.map(position);
  const trackY = firstRow + (stops.length - 1) * rowGap + 8;
  const minus = (value) => num(value).replace('-', '\u2212');
  const legs = stops.slice(1).map((end, index) => {
    const start = stops[index];
    const y = firstRow + index * rowGap;
    const away = end > start ? 1 : -1;
    const startLabel = index === 0 ? words(x(start) - away * 16, y + 8, `t = ${times[0]}`, { anchor: away > 0 ? 'end' : 'start' }) : '';
    return `<g class="journey-leg" data-from="${num(start)}" data-to="${num(end)}">${arrowSvg(x(start), y, x(end), y, { kind: 'motion' })}<circle class="body-particle" cx="${fmt(x(start))}" cy="${y}" r="8"/>`
      + `${words((x(start) + x(end)) / 2, y - 16, `${num(Math.abs(end - start))} m`, { cls: '' })}${words(x(end) + away * 14, y + 8, `t = ${times[index + 1]}`, { anchor: away > 0 ? 'start' : 'end' })}${startLabel}</g>`;
  }).join('');
  const guides = stops.map((at, index) => `<line class="guide" x1="${fmt(x(at))}" y1="${firstRow + Math.max(0, index - 1) * rowGap + 10}" x2="${fmt(x(at))}" y2="${trackY}"/>`).join('');
  const ticks = [...new Set(stops)].map((at) => `<line class="tick" x1="${fmt(x(at))}" y1="${trackY - 8}" x2="${fmt(x(at))}" y2="${trackY + 8}"/>${words(x(at), trackY + 36, at === 0 ? 'O' : `${names[at] ? `${names[at]}, ` : ''}${minus(at)}`)}`).join('');
  const track = `<line class="axis" x1="${left - 20}" y1="${trackY}" x2="${right + 34}" y2="${trackY}"/><polygon class="arrowhead" points="${right + 46},${trackY} ${right + 32},${trackY - 8} ${right + 32},${trackY + 8}"/>${words(right + 34, trackY + 36, 's (m)', { cls: 'alt' })}`;
  return wrap('journey', { id, title, desc }, 720, trackY + 50, guides + track + ticks + legs, ` data-range="${min},${max}"`);
}
