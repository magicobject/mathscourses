// Drawing helpers for the KS2 glossary diagrams (src/book/ks2/term-figures/*.mjs). Every picture is a self-contained
// white card, so it reads the same in the glossary page (light or dark) and in the white pop-up. The colours below are
// the KS2 year colours (docs/ks2-design.md) and are fixed, because the card behind them is always white:
//   ink #1d1b2e on white 16.82:1; blue #1a5fb4 6.29; orange #a3400a 6.37; green #1f7a3a 5.38; purple #7a2db3 7.36;
//   the grid grey #8c88a3 is 3.41:1 on white (lines are never the only carrier of meaning).
// Ink on each tint: orange 13.71, green 14.41, blue 13.54, purple 13.35. Coloured text on its own tint: 4.6 or more.
// No ids, markers or clip paths are used: many pictures sit in one page, and an id would repeat.

export const INK = '#1d1b2e';
export const BLUE = '#1a5fb4';
export const ORANGE = '#a3400a';
export const GREEN = '#1f7a3a';
export const PURPLE = '#7a2db3';
export const GREY = '#8c88a3';
export const T_ORANGE = '#ffe3cc';
export const T_GREEN = '#d6f5df';
export const T_BLUE = '#d8e8ff';
export const T_PURPLE = '#efdfff';
export const WHITE = '#ffffff';

const num = (value) => String(Math.round(value * 10) / 10);

/** The whole picture: a 320 by 200 white card with a label for screen readers (no double quotes inside). */
export function fig(label, ...parts) {
  if (label.includes('"')) throw new Error(`term figure label has a quote: ${label}`);
  return `<svg viewBox="0 0 320 200" class="term-svg term-big" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">`
    + `<rect width="320" height="200" rx="12" fill="${WHITE}"/>${parts.join('')}</svg>`;
}

/** The smallest lettering on the 320 wide card: it is 12px or more wherever the picture is shown on a 320px phone. */
const MIN_TEXT_SIZE = 15;

/** A line of text. options: size (16), anchor ('middle'), fill (ink), weight (700), rotate (degrees about x,y). */
export function text(x, y, words, { size = 16, anchor = 'middle', fill = INK, weight = 700, rotate = 0 } = {}) {
  const drawn = Math.max(size, MIN_TEXT_SIZE);
  const turn = rotate ? ` transform="rotate(${rotate} ${num(x)} ${num(y)})"` : '';
  return `<text x="${num(x)}" y="${num(y)}" font-size="${drawn}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}"${turn}>${words}</text>`;
}

export function line(x1, y1, x2, y2, { stroke = INK, width = 3, dash = '' } = {}) {
  const dashing = dash ? ` stroke-dasharray="${dash}"` : '';
  return `<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"${dashing}/>`;
}

export function rect(x, y, w, h, { fill = 'none', stroke = INK, width = 3, rx = 0, dash = '' } = {}) {
  const dashing = dash ? ` stroke-dasharray="${dash}"` : '';
  return `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dashing}/>`;
}

export function circle(cx, cy, r, { fill = 'none', stroke = INK, width = 3, dash = '' } = {}) {
  const dashing = dash ? ` stroke-dasharray="${dash}"` : '';
  return `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dashing}/>`;
}

export function dot(cx, cy, r = 5, fill = INK) {
  return `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${fill}"/>`;
}

/** A closed shape from [[x, y], ...]. */
export function poly(points, { fill = 'none', stroke = INK, width = 3 } = {}) {
  const list = points.map(([x, y]) => `${num(x)},${num(y)}`).join(' ');
  return `<polygon points="${list}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
}

export function path(d, { fill = 'none', stroke = INK, width = 3, dash = '' } = {}) {
  const dashing = dash ? ` stroke-dasharray="${dash}"` : '';
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dashing}/>`;
}

/** A straight arrow from (x1, y1) to (x2, y2) with a solid head. */
export function arrow(x1, y1, x2, y2, { stroke = INK, width = 3, head = 10 } = {}) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const baseX = x2 - ux * head;
  const baseY = y2 - uy * head;
  const wing = head * 0.55;
  return line(x1, y1, baseX, baseY, { stroke, width })
    + poly([[x2, y2], [baseX - uy * wing, baseY + ux * wing], [baseX + uy * wing, baseY - ux * wing]], { fill: stroke, stroke, width: 1 });
}

/** A point on a circle; the angle is in degrees, anticlockwise from the right (the usual maths way, y up). */
export function polar(cx, cy, r, degrees) {
  const radians = (degrees * Math.PI) / 180;
  return [cx + r * Math.cos(radians), cy - r * Math.sin(radians)];
}

/** A point on a clock face; the angle is in degrees clockwise from 12. */
export function clockPoint(cx, cy, r, degrees) {
  const radians = (degrees * Math.PI) / 180;
  return [cx + r * Math.sin(radians), cy - r * Math.cos(radians)];
}

/** An arc from angle a0 to angle a1 (degrees, anticlockwise from the right), drawn the short way round when it is under 180. */
export function arcPath(cx, cy, r, a0, a1) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 0 : 1;
  return `M${num(x0)} ${num(y0)} A${num(r)} ${num(r)} 0 ${large} ${sweep} ${num(x1)} ${num(y1)}`;
}

/** A slice of a circle (a sector), from angle a0 to a1 as in arcPath. */
export function slice(cx, cy, r, a0, a1, { fill = 'none', stroke = INK, width = 3 } = {}) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 0 : 1;
  return path(`M${num(cx)} ${num(cy)} L${num(x0)} ${num(y0)} A${num(r)} ${num(r)} 0 ${large} ${sweep} ${num(x1)} ${num(y1)} Z`, { fill, stroke, width });
}

/** A row of equal parts across (x, y, w, h); the first `shaded` parts are filled. Returns the part width too. */
export function fractionBar(x, y, w, h, parts, shaded, { fill = T_BLUE, stroke = INK, width = 3 } = {}) {
  const cell = w / parts;
  let out = '';
  for (let i = 0; i < parts; i += 1) out += rect(x + i * cell, y, cell, h, { fill: i < shaded ? fill : WHITE, stroke, width });
  return out;
}

/** A small mark for a right angle at the corner (x, y); the two arms go in the directions of (dx1, dy1) and (dx2, dy2). */
export function squareMark(x, y, dx1, dy1, dx2, dy2, size = 14, stroke = INK) {
  const a = [x + dx1 * size, y + dy1 * size];
  const b = [x + (dx1 + dx2) * size, y + (dy1 + dy2) * size];
  const c = [x + dx2 * size, y + dy2 * size];
  return path(`M${num(a[0])} ${num(a[1])} L${num(b[0])} ${num(b[1])} L${num(c[0])} ${num(c[1])}`, { stroke, width: 2.5 });
}

/** A box seen from the front and a little from above and the right (oblique drawing). */
export function box(x, y, w, h, dx, dy, { front = T_BLUE, top = WHITE, side = T_PURPLE, stroke = INK, width = 3 } = {}) {
  return poly([[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]], { fill: top, stroke, width })
    + poly([[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]], { fill: side, stroke, width })
    + rect(x, y, w, h, { fill: front, stroke, width });
}

/** A square grid of cells: columns by rows, each cell `cell` wide, with its top left corner at (x, y). */
export function grid(x, y, columns, rows, cell, { stroke = GREY, width = 1.5 } = {}) {
  let out = '';
  for (let c = 0; c <= columns; c += 1) out += line(x + c * cell, y, x + c * cell, y + rows * cell, { stroke, width });
  for (let r = 0; r <= rows; r += 1) out += line(x, y + r * cell, x + columns * cell, y + r * cell, { stroke, width });
  return out;
}

/** A number line from (x1, y) to (x2, y) with a tick and a label at each of the given values (value, label). */
export function numberLine(x1, x2, y, from, to, labelled, { tick = 8, size = 15, every = 1, unlabelledTicks = true } = {}) {
  const at = (value) => x1 + ((value - from) / (to - from)) * (x2 - x1);
  let out = line(x1, y, x2, y, { width: 3 });
  for (let value = from; value <= to + 1e-9; value += every) {
    const x = at(value);
    const isLabelled = labelled.some(([v]) => Math.abs(v - value) < 1e-9);
    if (isLabelled || unlabelledTicks) out += line(x, y - tick, x, y + tick, { width: isLabelled ? 3 : 2 });
  }
  for (const [value, label] of labelled) out += text(at(value), y + tick + size + 2, label, { size });
  return out;
}
