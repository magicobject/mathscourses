// Drawing kit for the Further Mechanics glossary diagrams (src/book/fmech/term-figures/*.mjs).
//
// A glossary diagram is drawn on a canvas 320 units wide and shown at up to 480px (page) or 280px (pop-up), so its text is
// 14 to 16 units and its lines are thin; the figure library's own figures are 720 wide and cannot be reused at this size.
// This kit keeps the same standard (docs/alevel-mechanics-plan.md, section 8; docs/further-mechanics-plan.md): a force is a
// SOLID arrow, a velocity a DASHED arrow, an acceleration a DOTTED arrow with a double head, so nothing relies on colour;
// the weight points straight down; a distance is a dimension line with end ticks and a label; an angle is an arc with its
// name; a hatched region is hatched with lines, never filled with colour alone. Output is deterministic.
//
// Source files are plain ASCII: write Greek letters and signs as {theta}, {omega}, {half}, {times}... (SYMBOLS below).
// Superscripts and subscripts use the figure library's label(): "x^2", "v_2", "m s^-1".
// Colours and line styles are the classes `tf-*` in public/css/book-fmech.css, which use only the existing tokens.
import { label } from '../../alevel/figure-lib.mjs';

const round2 = (n) => String(Math.round(n * 100) / 100);
const escapeAttribute = (text) => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const SYMBOLS = Object.freeze({
  theta: '\u03b8', phi: '\u03c6', alpha: '\u03b1', beta: '\u03b2', omega: '\u03c9', lambda: '\u03bb', mu: '\u03bc', rho: '\u03c1', delta: '\u03b4',
  Delta: '\u0394', pi: '\u03c0', half: '\u00bd', times: '\u00d7', minus: '\u2212', sqrt: '\u221a', dot: '\u00b7', deg: '\u00b0', arrow: '\u2192',
  approx: '\u2248', integral: '\u222b', ge: '\u2265', le: '\u2264', Sigma: '\u03a3', infinity: '\u221e', plusminus: '\u00b1',
});

/** Replaces {theta} and the other symbol names, refusing an unknown one. */
export function withSymbols(text) {
  return String(text).replace(/\{(\w+)\}/g, (whole, name) => {
    if (!(name in SYMBOLS)) throw new Error(`term figure: unknown symbol ${whole}`);
    return SYMBOLS[name];
  });
}

const ARROWHEAD_LENGTH = 10;
const ARROWHEAD_HALF_WIDTH = 4.5;
const DOUBLE_HEAD_GAP = 8;
const TAU = Math.PI * 2;
const radians = (degrees) => (degrees * Math.PI) / 180;

/** The point at `distance` from (x, y) in direction `degrees` (anticlockwise from the right, drawn upwards). */
export const polar = (x, y, distance, degrees) => [x + distance * Math.cos(radians(degrees)), y - distance * Math.sin(radians(degrees))];

export class Canvas {
  constructor() { this.parts = []; }

  raw(markup) { this.parts.push(markup); return this; }

  line(x1, y1, x2, y2, cls = 'tf-line') { return this.raw(`<line class="${cls}" x1="${round2(x1)}" y1="${round2(y1)}" x2="${round2(x2)}" y2="${round2(y2)}"/>`); }

  polygon(points, cls = 'tf-body') { return this.raw(`<polygon class="${cls}" points="${points.map(([x, y]) => `${round2(x)},${round2(y)}`).join(' ')}"/>`); }

  polyline(points, cls = 'tf-curve') { return this.raw(`<polyline class="${cls}" points="${points.map(([x, y]) => `${round2(x)},${round2(y)}`).join(' ')}"/>`); }

  rect(x, y, width, height, cls = 'tf-body') { return this.raw(`<rect class="${cls}" x="${round2(x)}" y="${round2(y)}" width="${round2(width)}" height="${round2(height)}"/>`); }

  circle(x, y, radius, cls = 'tf-body') { return this.raw(`<circle class="${cls}" cx="${round2(x)}" cy="${round2(y)}" r="${round2(radius)}"/>`); }

  ellipse(x, y, radiusX, radiusY, cls = 'tf-body') { return this.raw(`<ellipse class="${cls}" cx="${round2(x)}" cy="${round2(y)}" rx="${round2(radiusX)}" ry="${round2(radiusY)}"/>`); }

  path(d, cls = 'tf-line') { return this.raw(`<path class="${cls}" d="${d}"/>`); }

  /** A particle: a solid dot. */
  particle(x, y, radius = 5) { return this.circle(x, y, radius, 'tf-particle'); }

  /** A point that is only marked (a centre, a pivot): a small hollow dot. */
  mark(x, y, radius = 3.5) { return this.circle(x, y, radius, 'tf-mark'); }

  /** The centre of mass: a ringed dot with its letter. */
  centreOfMass(x, y, name = 'G', { dx = 9, dy = -8, anchor = 'start' } = {}) {
    this.circle(x, y, 5, 'tf-centre');
    return this.text(x + dx, y + dy, name, { anchor, cls: 'alt' });
  }

  /** Text: (x, y) is the baseline. `cls` may be 'small' or 'alt' (the strand colour). */
  text(x, y, text, { anchor = 'middle', cls = '' } = {}) {
    return this.raw(`<text class="tf-t ${cls}" x="${round2(x)}" y="${round2(y)}" text-anchor="${anchor}">${label(withSymbols(text))}</text>`);
  }

  /**
   * An arrow from (x1, y1) to the tip (x2, y2). kind: 'force' (solid), 'velocity' (dashed), 'acceleration' (dotted, double head),
   * 'vector' (solid, in the strand colour: a displacement or other plain vector), 'plain' (thin ink). `text` is placed beyond the tip, or at `at: [x, y, anchor]`.
   */
  arrow(x1, y1, x2, y2, { kind = 'force', text = null, at = null, cls = '' } = {}) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    if (length < ARROWHEAD_LENGTH * 1.5) throw new Error(`term figure: an arrow of length ${round2(length)} is too short to draw`);
    const unitX = (x2 - x1) / length;
    const unitY = (y2 - y1) / length;
    const head = (tipX, tipY) => {
      const baseX = tipX - unitX * ARROWHEAD_LENGTH;
      const baseY = tipY - unitY * ARROWHEAD_LENGTH;
      const corners = [[tipX, tipY], [baseX - unitY * ARROWHEAD_HALF_WIDTH, baseY + unitX * ARROWHEAD_HALF_WIDTH], [baseX + unitY * ARROWHEAD_HALF_WIDTH, baseY - unitX * ARROWHEAD_HALF_WIDTH]];
      return { baseX, baseY, markup: `<polygon class="tf-head tf-head-${kind} ${cls}" points="${corners.map(([x, y]) => `${round2(x)},${round2(y)}`).join(' ')}"/>` };
    };
    const front = head(x2, y2);
    const back = kind === 'acceleration' ? head(x2 - unitX * DOUBLE_HEAD_GAP, y2 - unitY * DOUBLE_HEAD_GAP) : front;
    this.raw(`<g class="tf-arrow-${kind}"><line class="tf-${kind} ${cls}" x1="${round2(x1)}" y1="${round2(y1)}" x2="${round2(back.baseX)}" y2="${round2(back.baseY)}"/>${kind === 'acceleration' ? back.markup : ''}${front.markup}</g>`);
    if (text !== null) {
      if (at) this.text(at[0], at[1], text, { anchor: at[2] ?? 'middle' });
      else {
        const tipGap = 9;
        const labelX = x2 + unitX * tipGap;
        const labelY = y2 + unitY * tipGap;
        const anchor = unitX > 0.35 ? 'start' : unitX < -0.35 ? 'end' : 'middle';
        const baselineShift = unitY > 0.35 ? 11 : unitY < -0.35 ? -3 : 5;
        this.text(labelX, labelY + baselineShift, text, { anchor });
      }
    }
    return this;
  }

  /** A dimension line from (x1, y1) to (x2, y2) with an end tick at each end; the label sits `labelOffset` units off the middle (normal, clockwise side first). */
  dimension(x1, y1, x2, y2, text, { labelOffset = 14, labelAt = null, tick = 5 } = {}) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const unitX = (x2 - x1) / length;
    const unitY = (y2 - y1) / length;
    this.line(x1, y1, x2, y2, 'tf-dim');
    for (const [x, y] of [[x1, y1], [x2, y2]]) this.line(x - unitY * tick, y + unitX * tick, x + unitY * tick, y - unitX * tick, 'tf-dim');
    if (text !== null && text !== '') {
      const middleX = (x1 + x2) / 2;
      const middleY = (y1 + y2) / 2;
      if (labelAt) this.text(labelAt[0], labelAt[1], text, { anchor: labelAt[2] ?? 'middle' });
      else this.text(middleX - unitY * labelOffset, middleY + unitX * labelOffset + 5, text);
    }
    return this;
  }

  /** The ground: a line with short hatching below it. */
  ground(x1, x2, y, { hatchHeight = 7, gap = 9 } = {}) {
    this.line(x1, y, x2, y, 'tf-ground');
    for (let x = x1 + gap; x <= x2 + 0.01; x += gap) this.line(x, y, x - hatchHeight, y + hatchHeight, 'tf-hatch');
    return this;
  }

  /** A vertical wall: a line with hatching on its `side` ('left' or 'right'). */
  wall(x, y1, y2, side = 'right', { hatchWidth = 7, gap = 9 } = {}) {
    this.line(x, y1, x, y2, 'tf-ground');
    const direction = side === 'right' ? 1 : -1;
    for (let y = y1 + gap; y <= y2 + 0.01; y += gap) this.line(x, y, x + direction * hatchWidth, y - hatchWidth, 'tf-hatch');
    return this;
  }

  /** A ceiling: a line with hatching above it. */
  ceiling(x1, x2, y, { hatchHeight = 7, gap = 9 } = {}) {
    this.line(x1, y, x2, y, 'tf-ground');
    for (let x = x1 + gap; x <= x2 + 0.01; x += gap) this.line(x, y, x - hatchHeight, y - hatchHeight, 'tf-hatch');
    return this;
  }

  /** A coiled spring from (x1, y1) to (x2, y2) with straight ends of `lead` units. */
  spring(x1, y1, x2, y2, { coils = 7, amplitude = 8, lead = 10 } = {}) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const unitX = (x2 - x1) / length;
    const unitY = (y2 - y1) / length;
    const coilLength = length - 2 * lead;
    const points = [[x1, y1], [x1 + unitX * lead, y1 + unitY * lead]];
    for (let step = 0; step < coils * 2; step += 1) {
      const along = lead + coilLength * ((step + 0.5) / (coils * 2));
      const side = step % 2 === 0 ? amplitude : -amplitude;
      points.push([x1 + unitX * along - unitY * side, y1 + unitY * along + unitX * side]);
    }
    points.push([x2 - unitX * lead, y2 - unitY * lead], [x2, y2]);
    return this.polyline(points, 'tf-spring');
  }

  /** A circular arc about (cx, cy) from angle `from` to angle `to` (degrees, anticlockwise from the right), drawn the short way round anticlockwise. */
  arc(cx, cy, radius, from, to, cls = 'tf-mark-line') {
    const [startX, startY] = polar(cx, cy, radius, from);
    const [endX, endY] = polar(cx, cy, radius, to);
    const sweepDegrees = (((to - from) % 360) + 360) % 360;
    return this.path(`M${round2(startX)},${round2(startY)} A${round2(radius)},${round2(radius)} 0 ${sweepDegrees > 180 ? 1 : 0} 0 ${round2(endX)},${round2(endY)}`, cls);
  }

  /** A curved arrow about (cx, cy) from angle `from` to angle `to` (degrees, anticlockwise from the right); it turns clockwise when `to` is less than `from`. Its head is at `to`. */
  turn(cx, cy, radius, from, to, { kind = 'plain' } = {}) {
    const steps = Math.max(8, Math.ceil(Math.abs(to - from) / 3));
    const points = [];
    for (let step = 0; step <= steps; step += 1) points.push(polar(cx, cy, radius, from + ((to - from) * step) / steps));
    const [beforeX, beforeY] = points[steps - 2];
    const [tipX, tipY] = points[steps];
    this.polyline(points.slice(0, steps - 1).concat([[beforeX + (tipX - beforeX) * 0.5, beforeY + (tipY - beforeY) * 0.5]]), kind === 'force' ? 'tf-force' : 'tf-plain');
    const length = Math.hypot(tipX - beforeX, tipY - beforeY);
    const unitX = (tipX - beforeX) / length;
    const unitY = (tipY - beforeY) / length;
    const baseX = tipX - unitX * ARROWHEAD_LENGTH;
    const baseY = tipY - unitY * ARROWHEAD_LENGTH;
    const corners = [[tipX, tipY], [baseX - unitY * ARROWHEAD_HALF_WIDTH, baseY + unitX * ARROWHEAD_HALF_WIDTH], [baseX + unitY * ARROWHEAD_HALF_WIDTH, baseY - unitX * ARROWHEAD_HALF_WIDTH]];
    return this.raw(`<polygon class="tf-head tf-head-${kind === 'force' ? 'force' : 'plain'}" points="${corners.map(([x, y]) => `${round2(x)},${round2(y)}`).join(' ')}"/>`);
  }

  /** An angle: an arc about (cx, cy) between two directions with its name beside it. */
  angle(cx, cy, radius, from, to, name, { labelRadius = radius + 14 } = {}) {
    this.arc(cx, cy, radius, from, to, 'tf-angle');
    const middle = from + ((((to - from) % 360) + 360) % 360) / 2;
    const [labelX, labelY] = polar(cx, cy, labelRadius, middle);
    return this.text(labelX, labelY + 5, name);
  }

  /** A small square marking a right angle at (x, y), between the unit directions (ux, uy) and (vx, vy). */
  rightAngle(x, y, ux, uy, vx, vy, size = 8) {
    return this.polyline([[x + ux * size, y + uy * size], [x + (ux + vx) * size, y + (uy + vy) * size], [x + vx * size, y + vy * size]], 'tf-angle');
  }

  /** Diagonal hatching inside a simple polygon (no colour is used to say the region is chosen). */
  hatch(points, { gap = 7 } = {}) {
    const sums = points.map(([x, y]) => x + y);
    const first = Math.ceil(Math.min(...sums) / gap) * gap;
    for (let level = first; level < Math.max(...sums); level += gap) {
      const crossings = [];
      points.forEach(([ax, ay], index) => {
        const [bx, by] = points[(index + 1) % points.length];
        const sideA = ax + ay - level;
        const sideB = bx + by - level;
        if ((sideA < 0 && sideB >= 0) || (sideA >= 0 && sideB < 0)) {
          const along = sideA / (sideA - sideB);
          crossings.push([ax + (bx - ax) * along, ay + (by - ay) * along]);
        }
      });
      crossings.sort((p, q) => p[0] - q[0]);
      for (let pair = 0; pair + 1 < crossings.length; pair += 2) this.line(crossings[pair][0], crossings[pair][1], crossings[pair + 1][0], crossings[pair + 1][1], 'tf-hatchline');
    }
    return this;
  }

  /** A polyline through the sampled function: x runs over [from, to], mapX and mapY turn graph values into drawing units. */
  curve(fn, from, to, mapX, mapY, { steps = 60, cls = 'tf-curve' } = {}) {
    const points = [];
    for (let step = 0; step <= steps; step += 1) {
      const x = from + ((to - from) * step) / steps;
      points.push([mapX(x), mapY(fn(x))]);
    }
    return this.polyline(points, cls);
  }

  /** Two axes meeting at (originX, originY), the x axis to `xEnd`, the y axis up to `yEnd`, each with its name at the end. */
  axes(originX, originY, xEnd, yEnd, xName, yName) {
    this.arrow(originX, originY, xEnd, originY, { kind: 'plain' });
    this.arrow(originX, originY, originX, yEnd, { kind: 'plain' });
    this.text(xEnd, originY + 20, xName, { anchor: 'end' });
    this.text(originX + 10, yEnd + 6, yName, { anchor: 'start' });
    return this;
  }

  /** A block (a rectangle with its top-left corner at (x, y)). */
  block(x, y, width, height, name = null) {
    this.rect(x, y, width, height, 'tf-body');
    if (name) this.text(x + width / 2, y + height / 2 + 5, name);
    return this;
  }

  svg({ id, height, title, desc }) {
    if (!id || !title || !desc) throw new Error('term figure: an id, a title and a desc are required');
    const wording = `${title}. ${desc}`;
    return `<svg class="graph-svg term-svg term-big" id="${id}" viewBox="0 0 320 ${height}" role="img" aria-label="${escapeAttribute(wording)}">`
      + `<title>${escapeAttribute(title)}</title><desc>${escapeAttribute(desc)}</desc>${this.parts.join('')}</svg>`;
  }
}

/** Draws one glossary diagram: `draw(canvas)` adds the parts; the id is `tf-` plus the term id. */
export function termFigure({ term, height, title, desc, draw }) {
  const canvas = new Canvas();
  draw(canvas);
  return canvas.svg({ id: `tf-${term}`, height, title, desc });
}

export { TAU, radians };
