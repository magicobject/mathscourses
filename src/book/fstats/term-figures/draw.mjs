// A small drawing kit for the glossary pictures of both statistics books (src/book/fstats/ and src/book/stats/, term-figures/*.mjs).
// Every picture is 320 units wide with text of 14 to 16 units (the "term-big" size of docs/book-authoring.md, "Glossary
// diagrams"), so it reads at 480px on the glossary page and 280px in the pop-up. Curves are drawn FROM their formulas
// (maths.mjs and scripts/fstats-distributions.mjs), never placed by eye.
//
//   const c = canvas({ id: 'tf-poisson', x: [-0.5, 12.5], y: [0, 0.3], height: 210, pad: { bottom: 46 } });
//   c.axisX({ ticks: [[0, '0'], [5, '5']], name: 'number of events' });  c.bar(3, 0.22);  c.path(fn);
//   return c.done('Bars for a Poisson distribution ...');           // the aria-label: describes, never answers
//
// Styles are in public/css/book-stats.css, which both books load (".graph-svg.term-big ..."): hatching is stripes, never colour alone; the
// second kind of hatch runs the other way and is drawn in the red of book.css. Colour pairs are listed there and
// recomputed by test-unit/fstats-term-figures.test.mjs. Source files are plain ASCII: symbols come from SYM.
import { label } from '../../alevel/figure-lib.mjs';

const cp = (code) => String.fromCodePoint(code);
/** Symbols as code points, so this source stays ASCII. */
export const SYM = Object.freeze({
  mu: cp(0x3bc), sigma: cp(0x3c3), lambda: cp(0x3bb), alpha: cp(0x3b1), beta: cp(0x3b2), theta: cp(0x3b8), rho: cp(0x3c1),
  chi: cp(0x3c7), nu: cp(0x3bd), minus: cp(0x2212), times: cp(0xd7), le: cp(0x2264), ge: cp(0x2265), sum: cp(0x3a3),
  bar: cp(0x304), hat: cp(0x302), root: cp(0x221a), arrowRight: cp(0x2192), arrowDown: cp(0x2193), arrowUp: cp(0x2191),
  approx: cp(0x2248), divide: cp(0xf7), ne: cp(0x2260), tick: cp(0x2713),
});

const r2 = (n) => String(Math.round(n * 100) / 100);
const escapeAttribute = (text) => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/**
 * Hatching is drawn as real stripes (lines clipped to the region), not as an SVG pattern: a picture is shown twice on a
 * page, once in a hidden block the pop-up reads from, and a pattern defined inside a hidden block is not drawn.
 * Kind 'a' runs up to the right on pale blue, kind 'b' the other way on pale red; the stripes are 6 units apart.
 */
const STRIPE_GAP = 6;
function hatchPath(points, kind) {
  const step = STRIPE_GAP * Math.SQRT2;
  // kind a: lines x + y = k (going up to the right); kind b: x - y = k (going down to the right)
  const sign = kind === 'a' ? 1 : -1;
  const value = (p) => p[0] + sign * p[1];
  const [low, high] = [Math.min(...points.map(value)), Math.max(...points.map(value))];
  let d = '';
  for (let k = Math.ceil(low / step) * step + 0.37; k < high; k += step) {
    const crossings = [];
    for (let i = 0; i < points.length; i += 1) {
      const [p, q] = [points[i], points[(i + 1) % points.length]];
      const [vp, vq] = [value(p) - k, value(q) - k];
      if ((vp < 0) !== (vq < 0)) {
        const t = vp / (vp - vq);
        crossings.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
    crossings.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (let i = 0; i + 1 < crossings.length; i += 2) d += `M${r2(crossings[i][0])} ${r2(crossings[i][1])}L${r2(crossings[i + 1][0])} ${r2(crossings[i + 1][1])}`;
  }
  return d;
}

/**
 * A drawing area. `x` and `y` are the graph ranges; `pad` the pixel margins inside the 320-wide picture.
 * Every method returns the canvas so calls chain; `done(ariaLabel)` returns the finished <svg>.
 */
export function canvas({ id, width = 320, height = 200, x, y, pad = {} }) {
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error('canvas: id must be lower-case letters, digits and hyphens');
  const [xmin, xmax] = x;
  const [ymin, ymax] = y;
  const { left = 30, right = 14, top = 26, bottom = 40 } = pad;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const X = (value) => left + ((value - xmin) / (xmax - xmin)) * plotWidth;
  const Y = (value) => top + plotHeight - ((value - ymin) / (ymax - ymin)) * plotHeight;
  const parts = [];
  const add = (markup) => { parts.push(markup); return c; };
  const textMarkup = (px, py, text, { cls = '', anchor = 'middle' } = {}) => `<text class="svg-t ${cls}" x="${r2(px)}" y="${r2(py)}" text-anchor="${anchor}">${label(text)}</text>`;

  const c = {
    X, Y, left, top, width, height, plotWidth, plotHeight, xmin, xmax, ymin, ymax, id,
    raw: add,
    /** Text at graph coordinates; cls may be 'small', 'big', 'hi' (the red) or 'nv' (navy). dx and dy are pixel nudges. */
    text(gx, gy, text, { cls = '', anchor = 'middle', dx = 0, dy = 0 } = {}) { return add(textMarkup(X(gx) + dx, Y(gy) + dy, text, { cls, anchor })); },
    /** Text at pixel coordinates inside the picture. */
    pixelText(px, py, text, options = {}) { return add(textMarkup(px, py, text, options)); },
    /** y = fn(x) as a line. cls is curve (solid), curve-b (dashed) or curve-c (dotted). */
    path(fn, { from = xmin, to = xmax, cls = 'curve', samples = 240 } = {}) {
      let d = '';
      for (let i = 0; i <= samples; i += 1) {
        const at = from + ((to - from) * i) / samples;
        d += `${i ? 'L' : 'M'}${r2(X(at))} ${r2(Y(fn(at)))} `;
      }
      return add(`<path class="${cls}" d="${d.trim()}"/>`);
    },
    /** The area between y = fn(x) and `base` from `from` to `to`, hatched (kind 'a' or 'b'). */
    fill(fn, from, to, { kind = 'a', base = () => 0, samples = 160 } = {}) {
      const points = [];
      for (let i = 0; i <= samples; i += 1) { const at = from + ((to - from) * i) / samples; points.push(`${r2(X(at))},${r2(Y(fn(at)))}`); }
      for (let i = samples; i >= 0; i -= 1) { const at = from + ((to - from) * i) / samples; points.push(`${r2(X(at))},${r2(Y(base(at)))}`); }
      return c.region(points.map((point) => point.split(',').map(Number)), kind);
    },
    /** A hatched polygon given as pixel points [[x, y], ...]: a pale fill and the stripes. kind 'a' or 'b'. */
    region(polygon, kind = 'a') {
      add(`<polygon class="tf-fill-${kind}" points="${polygon.map(([px, py]) => `${r2(px)},${r2(py)}`).join(' ')}"/>`);
      const stripes = hatchPath(polygon, kind);
      return stripes ? add(`<path class="tf-hatch-${kind}" d="${stripes}"/>`) : c; // a shape too small for a stripe
    },
    /** A hatched rectangle at pixel x, y, width, height; `outline` draws the navy edge as well. */
    rectRegion(px, py, rectWidth, rectHeight, kind = 'a', { outline = true } = {}) {
      c.region([[px, py], [px + rectWidth, py], [px + rectWidth, py + rectHeight], [px, py + rectHeight]], kind);
      return outline ? add(`<rect class="tf-bar-outline" x="${r2(px)}" y="${r2(py)}" width="${r2(rectWidth)}" height="${r2(rectHeight)}"/>`) : c;
    },
    /** A straight segment between two graph points. cls: line, guide (dashed grey), curve, curve-b, ... */
    seg(x1, y1, x2, y2, cls = 'line') { return add(`<line class="${cls}" x1="${r2(X(x1))}" y1="${r2(Y(y1))}" x2="${r2(X(x2))}" y2="${r2(Y(y2))}"/>`); },
    /** A line between two pixel points. */
    pixelSeg(x1, y1, x2, y2, cls = 'line') { return add(`<line class="${cls}" x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}"/>`); },
    /** A filled dot (open: a ring) at a graph point. */
    dot(gx, gy, { open = false, size = 4.5 } = {}) { return add(`<circle class="${open ? 'pt-open' : 'pt'}" cx="${r2(X(gx))}" cy="${r2(Y(gy))}" r="${size}"/>`); },
    /** A dot at a pixel point. */
    pixelDot(px, py, { open = false, size = 4.5 } = {}) { return add(`<circle class="${open ? 'pt-open' : 'pt'}" cx="${r2(px)}" cy="${r2(py)}" r="${size}"/>`); },
    /** A square marker (used for a second group), at a graph point. */
    square(gx, gy, { open = false } = {}) { return add(`<rect class="${open ? 'tf-sq-open' : 'tf-sq'}" x="${r2(X(gx) - 4.5)}" y="${r2(Y(gy) - 4.5)}" width="9" height="9"/>`); },
    /** A square marker at a pixel point. */
    pixelSquare(px, py, { open = false } = {}) { return add(`<rect class="${open ? 'tf-sq-open' : 'tf-sq'}" x="${r2(px - 4.5)}" y="${r2(py - 4.5)}" width="9" height="9"/>`); },
    /** A bar centred on x, from 0 up to `height`. kind: '' plain, 'a' or 'b' hatched. */
    bar(gx, barHeight, { halfWidth = 0.4, kind = '' } = {}) {
      const top0 = Y(barHeight);
      const [leftEdge, widthPx, heightPx] = [X(gx - halfWidth), X(gx + halfWidth) - X(gx - halfWidth), Y(0) - top0];
      if (kind) return c.rectRegion(leftEdge, top0, widthPx, heightPx, kind);
      return add(`<rect class="tf-bar" x="${r2(leftEdge)}" y="${r2(top0)}" width="${r2(widthPx)}" height="${r2(heightPx)}"/>`);
    },
    /** A key: a short sample of each line style with its meaning beside it, from pixel (px, py) downwards. */
    legend(items, px, py, { anchor = 'start' } = {}) {
      items.forEach(({ cls, text }, i) => {
        const rowY = py + i * 20;
        const [lineStart, textX] = anchor === 'start' ? [px, px + 34] : [px - 32, px - 40];
        add(`<line class="${cls}" x1="${r2(lineStart)}" y1="${r2(rowY - 5)}" x2="${r2(lineStart + 28)}" y2="${r2(rowY - 5)}"/>`);
        add(textMarkup(textX, rowY, text, { cls: 'small', anchor }));
      });
      return c;
    },
    /** An arrow head (filled triangle) at pixel (px, py) pointing along `angle` (radians, screen direction). */
    head(px, py, angle, size = 7) {
      const back = [px - size * Math.cos(angle), py - size * Math.sin(angle)];
      const [nx, ny] = [-Math.sin(angle) * size * 0.45, Math.cos(angle) * size * 0.45];
      return add(`<polygon class="arrowhead" points="${r2(px)},${r2(py)} ${r2(back[0] + nx)},${r2(back[1] + ny)} ${r2(back[0] - nx)},${r2(back[1] - ny)}"/>`);
    },
    /** A line with an arrow head at its end (and at its start too when `both`), between graph points. */
    arrow(x1, y1, x2, y2, { both = false, cls = 'line' } = {}) {
      const [px1, py1, px2, py2] = [X(x1), Y(y1), X(x2), Y(y2)];
      const angle = Math.atan2(py2 - py1, px2 - px1);
      const inset = 6;
      c.pixelSeg(both ? px1 + inset * Math.cos(angle) : px1, both ? py1 + inset * Math.sin(angle) : py1, px2 - inset * Math.cos(angle), py2 - inset * Math.sin(angle), cls);
      c.head(px2, py2, angle);
      if (both) c.head(px1, py1, angle + Math.PI);
      return c;
    },
    /** The x axis along the bottom (at y = `at`), with labelled ticks [[value, text], ...] and a name under them. */
    axisX({ ticks = [], name = '', at = ymin, nameGap = 40, labelGap = 21 } = {}) {
      c.seg(xmin, at, xmax, at, 'axis');
      for (const [value, text] of ticks) {
        add(`<line class="tick" x1="${r2(X(value))}" y1="${r2(Y(at))}" x2="${r2(X(value))}" y2="${r2(Y(at) + 6)}"/>`);
        if (text !== '') add(textMarkup(X(value), Y(at) + labelGap, text, { cls: 'small' }));
      }
      if (name) add(textMarkup((X(xmin) + X(xmax)) / 2, Y(at) + nameGap, name, { cls: 'nv' }));
      return c;
    },
    /** The y axis along the left edge, with an optional name above its top. */
    axisY({ name = '', ticks = [] } = {}) {
      c.seg(xmin, ymin, xmin, ymax, 'axis');
      for (const [value, text] of ticks) {
        add(`<line class="tick" x1="${r2(X(xmin) - 6)}" y1="${r2(Y(value))}" x2="${r2(X(xmin))}" y2="${r2(Y(value))}"/>`);
        add(textMarkup(X(xmin) - 10, Y(value) + 5, text, { cls: 'small', anchor: 'end' }));
      }
      if (name) add(textMarkup(X(xmin), top - 9, name, { cls: 'nv', anchor: 'start' }));
      return c;
    },
    /** The picture's markup without the <svg> wrapper (for compose). */
    markup() {
      const body = parts.join('');
      return { body };
    },
    /** The finished <svg>; `ariaLabel` describes the picture without giving away anything a question could ask for. */
    done(ariaLabel) {
      if (!ariaLabel || ariaLabel.length < 20) throw new Error(`term figure "${id}": write an aria-label that describes the picture`);
      const { body } = c.markup();
      return `<svg class="graph-svg term-svg term-big" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeAttribute(ariaLabel)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
    },
  };
  return c;
}

/** A repeatable pseudo-random sequence (so a scatter diagram is the same on every build). */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}

/** Several canvases placed side by side or one under another in one picture: [{ canvas, dx, dy }]. */
export function compose({ width = 320, height, placed, ariaLabel }) {
  if (!ariaLabel || ariaLabel.length < 20) throw new Error('compose: write an aria-label that describes the picture');
  const pieces = placed.map(({ canvas: piece, dx = 0, dy = 0 }) => `<g transform="translate(${dx} ${dy})">${piece.markup().body}</g>`);
  return `<svg class="graph-svg term-svg term-big" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeAttribute(ariaLabel)}" xmlns="http://www.w3.org/2000/svg">${pieces.join('')}</svg>`;
}
