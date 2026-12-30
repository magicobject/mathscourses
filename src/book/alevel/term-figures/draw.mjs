// Shared drawing helpers for the A-level glossary pictures in the "-more" files of this folder.
//
// Graphs are drawn from their functions with plane() (../figure-lib.mjs); anything that is not a graph (Venn diagrams,
// flow boxes, mapping diagrams, dot patterns) is drawn here in pixel coordinates, with y measured DOWN the picture,
// using only the figure classes in public/css/book-alevel.css (line, box, curve, shade, svg-t, pt ...), so every colour pair
// is one that stylesheet already checks for WCAG AA. A picture is 520 wide: shown at 540px on the glossary page and 340px
// in the pop-up (labels never drop below about 16px there).
import { plane, label } from '../figure-lib.mjs';

export const WIDTH = 520;
export const CLS = 'graph-svg term-svg';

const f = (n) => (Math.round(n * 100) / 100).toString();
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Options for .svg() of a plane picture: the id gets 'tf-' in front of it. */
export const opts = (id, title, desc) => ({ id: `tf-${id}`, title, desc, cls: CLS });

/** A graph picture, 520 wide. */
export function graph(o = {}) {
  const p = plane({ width: WIDTH, height: 360, ...o });
  if (o.clearLabels) return p;
  // Labels on a graph get an outline in the paper colour, so a gridline or axis behind a label never makes it hard to read.
  p.text = (x, y, t, { cls = '', anchor = 'middle', dx = 0, dy = 0 } = {}) => p.raw(`<text class="svg-t ${cls}" x="${f(p.X(x) + dx)}" y="${f(p.Y(y) + dy)}" text-anchor="${anchor}" style="paint-order:stroke;stroke:var(--paper,#f8f5ee);stroke-width:7px;stroke-linejoin:round">${label(t)}</text>`);
  return p;
}

/** A graph whose labels nothing is printed over: see `clearLabels` in ../figure-lib.mjs. The A-level Pure pictures use it. */
export const clearGraph = (o = {}) => graph({ ...o, clearLabels: true });

/**
 * For a picture whose labels are all clear of its lines and curves: draws them without the outline, which can clip the letter
 * before a raised one, and sets raised and lowered letters large enough to read in a pop-up.
 */
export const unoutlined = (svg) => svg.replace('<g class="on-top">', '<g>').replaceAll('font-size="72%"', 'font-size="100%"');

/** A pixel picture: `body` is a string of the shapes below. */
export function frame(id, title, desc, body, { width = WIDTH, height = 360 } = {}) {
  return `<svg class="${CLS}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="tf-${id}-t tf-${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="tf-${id}-t">${esc(title)}</title><desc id="tf-${id}-d">${esc(desc)}</desc>${body}</svg>`;
}

export const COLOUR = { ink: 'var(--ink)', strand: 'var(--strand,var(--navy))', red: 'var(--c-oops)', soft: 'var(--ink-soft)' };

/** Text at pixel (x, y); ^ and _ make scripts. cls: '', 'small', 'big', 'alt'. */
export const text = (x, y, t, { cls = '', anchor = 'middle', size = 0 } = {}) => `<text class="svg-t ${cls}" x="${f(x)}" y="${f(y)}" text-anchor="${anchor}"${size ? ` style="font-size:${size}px"` : ''}>${label(t)}</text>`;

/** A straight segment. cls: line, guide, curve, curve-b, curve-c, tangent, axis. */
export const seg = (x1, y1, x2, y2, cls = 'line') => `<line class="${cls}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;

/** A circle: `cls` is the stroke class; `fill` an optional CSS colour. */
export const ring = (cx, cy, r, { cls = 'line', fill = 'none', dash = '' } = {}) => `<circle class="${cls}" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" style="fill:${fill}${dash ? `;stroke-dasharray:${dash}` : ''}"/>`;

/** A filled dot. */
export const dot = (cx, cy, r = 7, cls = 'pt') => `<circle class="${cls}" cx="${f(cx)}" cy="${f(cy)}" r="${r}"/>`;

/** A rectangle with the `box` look, optionally filled with a CSS colour. */
export const rect = (x, y, w, h, { fill = '', cls = 'box', rx = 6 } = {}) => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}"${fill ? ` style="fill:${fill}"` : ''}/>`;

/** A closed shape through the points. */
export const poly = (points, { cls = 'line', fill = 'none' } = {}) => `<polygon class="${cls}" points="${points.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" style="fill:${fill}"/>`;

/** An arrow from (x1, y1) to (x2, y2) in pixels. */
export function arrow(x1, y1, x2, y2, { colour = 'ink', width = 4, dash = '' } = {}) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const head = 16;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const c = COLOUR[colour];
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(bx + ux * 2)}" y2="${f(by + uy * 2)}" style="stroke:${c};stroke-width:${width};stroke-linecap:round;${dash ? `stroke-dasharray:${dash};` : ''}"/>`
    + `<polygon points="${f(x2)},${f(y2)} ${f(bx - uy * 8)},${f(by + ux * 8)} ${f(bx + uy * 8)},${f(by - ux * 8)}" style="fill:${c}"/>`;
}

/** The pale tint used to fill a region (the same fill as .shade). */
export const TINT = 'var(--tint,#e4eefb)';

/** A graph arrow between two points in graph coordinates. */
export const garrow = (p, x1, y1, x2, y2, o) => p.raw(arrow(p.X(x1), p.Y(y1), p.X(x2), p.Y(y2), o));

/** A thick dashed vertical drop marking where something is read on an axis. */
export const mark = (p, x, text2, { dy = 34 } = {}) => p.text(x, 0, text2, { cls: 'small', dy });

/** The strand colour as a solid fill (a shaded part that has to read clearly against the paper). */
export const SOLID = 'var(--strand,var(--navy))';

/**
 * A number line drawn in pixels: ticks and labels every `step`, thick stretches for `ranges` [{ from, to }], and dots for
 * `marks` [{ at, open, label }]. Returns shapes to put in a frame().
 */
export function numline({ y = 100, min = -5, max = 5, step = 1, x0 = 50, x1 = 470, ranges = [], marks = [], format = (v) => String(Math.round(v * 1000) / 1000) } = {}) {
  const X = (v) => x0 + ((v - min) / (max - min)) * (x1 - x0);
  let s = seg(x0 - 14, y, x1 + 14, y, 'axis');
  s += `<polygon class="arrowhead" points="${x1 + 26},${y} ${x1 + 12},${y - 7} ${x1 + 12},${y + 7}"/><polygon class="arrowhead" points="${x0 - 26},${y} ${x0 - 12},${y - 7} ${x0 - 12},${y + 7}"/>`;
  for (const r of ranges) s += `<line class="curve" x1="${f(X(Math.max(r.from, min)))}" y1="${y}" x2="${f(X(Math.min(r.to, max)))}" y2="${y}" style="stroke-width:10"/>`;
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + 1e-9; v += step) s += seg(X(v), y - 8, X(v), y + 8, 'tick') + text(X(v), y + 34, format(v), { cls: 'small' });
  for (const m of marks) s += dot(X(m.at), y, 9, m.open ? 'pt-open' : 'pt') + (m.label ? text(X(m.at), y - 24, m.label) : '');
  return s;
}

/** A labelled rounded box centred at (cx, cy). */
export const box = (cx, cy, w, h, t, { fill = '', cls = '' } = {}) => rect(cx - w / 2, cy - h / 2, w, h, { fill }) + text(cx, cy + 8, t, { cls });

/**
 * A graph with the same scale on both axes: x runs from xmin to xmax and y is centred on cy.
 * Needed for circles, ellipses and anything where a right angle must look like one.
 */
export function equal({ xmin, xmax, cy = 0, width = WIDTH, height = 360, left = 64, right = 48, top = 44, bottom = 52, ...rest }) {
  const half = (((xmax - xmin) * (height - top - bottom)) / (width - left - right)) / 2;
  return graph({ xmin, xmax, ymin: cy - half, ymax: cy + half, width, height, left, right, top, bottom, ...rest });
}

/** equal(), with labels nothing is printed over. */
export const clearEqual = (o) => equal({ ...o, clearLabels: true });
