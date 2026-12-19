// Drawing helpers for the KS3 glossary diagrams. Every picture is 320 wide and 200 high (viewBox "0 0 320 200"), drawn with the
// classes in public/css/ks3.css (tf-ln, tf-t, fb, fg, ... and the accents hl, teal, blue and plum), so colours follow light and dark.
// Angles are in degrees, measured anticlockwise from the right (east), like a maths diagram. No ids are used (many pictures share a page).

const rad = (degrees) => (degrees * Math.PI) / 180;
const num = (n) => String(Math.round(n * 10) / 10);

/** The point at distance radius from (cx, cy), at the given angle (degrees anticlockwise from east). */
export const pt = (cx, cy, radius, degrees) => [cx + radius * Math.cos(rad(degrees)), cy - radius * Math.sin(rad(degrees))];

const pairs = (points) => points.map(([x, y]) => `${num(x)},${num(y)}`).join(' ');

/** One whole picture. The label describes the picture and must not give away an answer a question could ask for. It is also the svg's title and description (no ids: many pictures share a page), which the unit-page lint requires of every figure. */
export const figure = (label, ...body) => `<svg viewBox="0 0 320 200" class="geo-svg term-svg term-big" role="img" aria-label="${label}"><title>${label}</title><desc>${label}</desc>${body.flat().join('')}</svg>`;

export const line = (x1, y1, x2, y2, cls = '') => `<line class="tf-ln ${cls}" x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}"/>`;
export const poly = (points, cls = '') => `<polygon class="tf-ln ${cls}" points="${pairs(points)}"/>`;
export const polyline = (points, cls = '') => `<polyline class="tf-ln ${cls}" points="${pairs(points)}"/>`;
export const path = (d, cls = '') => `<path class="tf-ln ${cls}" d="${d}"/>`;
export const circle = (cx, cy, radius, cls = '') => `<circle class="tf-ln ${cls}" cx="${num(cx)}" cy="${num(cy)}" r="${num(radius)}"/>`;
export const ellipse = (cx, cy, rx, ry, cls = '') => `<ellipse class="tf-ln ${cls}" cx="${num(cx)}" cy="${num(cy)}" rx="${num(rx)}" ry="${num(ry)}"/>`;
export const rect = (x, y, w, h, cls = '', corner = 0) => `<rect class="tf-ln ${cls}" x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"${corner ? ` rx="${corner}"` : ''}/>`;

/** A filled point. */
export const dot = (x, y, radius = 5.5, cls = 'f-hl') => `<circle class="tf-ln ${cls}" cx="${num(x)}" cy="${num(y)}" r="${radius}" style="stroke-width:2.5"/>`;

/** A text label. cls may hold sm, lg, xl, c-hl, c-teal, c-blue or c-plum. Content may hold entities such as &deg; and &times;. */
export const text = (x, y, content, cls = '', anchor = 'middle') => `<text class="tf-t ${cls}" x="${num(x)}" y="${num(y)}" text-anchor="${anchor}">${content}</text>`;

/** An arc round (cx, cy) from angle a0 to a1, anticlockwise. */
export const arcPath = (cx, cy, radius, a0, a1) => {
  const [x0, y0] = pt(cx, cy, radius, a0);
  const [x1, y1] = pt(cx, cy, radius, a1);
  const sweep = (((a1 - a0) % 360) + 360) % 360;
  return `M${num(x0)} ${num(y0)} A${radius} ${radius} 0 ${sweep > 180 ? 1 : 0} 0 ${num(x1)} ${num(y1)}`;
};
export const arc = (cx, cy, radius, a0, a1, cls = 's-blue') => path(arcPath(cx, cy, radius, a0, a1), cls);

/** A pie slice (a sector) from angle a0 to a1, anticlockwise. */
export const sector = (cx, cy, radius, a0, a1, cls = '') => {
  const [x0, y0] = pt(cx, cy, radius, a0);
  const sweep = (((a1 - a0) % 360) + 360) % 360;
  const [x1, y1] = pt(cx, cy, radius, a1);
  return path(`M${num(cx)} ${num(cy)} L${num(x0)} ${num(y0)} A${radius} ${radius} 0 ${sweep > 180 ? 1 : 0} 0 ${num(x1)} ${num(y1)} Z`, cls);
};

/** A small square marking a right angle at the corner (x, y); the two legs run towards (x + sx, y) and (x, y + sy) (use -1 or 1). */
export const rightMark = (x, y, sx = 1, sy = -1, size = 13) => polyline([[x + sx * size, y], [x + sx * size, y + sy * size], [x, y + sy * size]], 'thin');

/** An arrow head of the given size at (x, y) pointing in direction degrees (anticlockwise from east). */
export const head = (x, y, degrees, cls = 'k-i', size = 11) => {
  const tip = [x, y];
  const left = pt(x, y, size, degrees + 180 - 28);
  const right = pt(x, y, size, degrees + 180 + 28);
  return `<polygon class="${cls}" points="${pairs([tip, left, right])}"/>`;
};

/** A straight arrow from (x1, y1) to (x2, y2), with the head at the end (and at the start too when both is true). */
export const arrow = (x1, y1, x2, y2, cls = '', both = false) => {
  const degrees = (Math.atan2(y1 - y2, x2 - x1) * 180) / Math.PI;
  const colour = /s-(hl|teal|blue|plum)/.exec(cls);
  const fill = colour ? `k-${colour[1]}` : 'k-i';
  const shortenBy = 7;
  const [sx, sy] = both ? pt(x1, y1, shortenBy, degrees) : [x1, y1];
  const [ex, ey] = pt(x2, y2, shortenBy, degrees + 180);
  return `${line(sx, sy, ex, ey, cls)}${head(x2, y2, degrees, fill)}${both ? head(x1, y1, degrees + 180, fill) : ''}`;
};

/** A short mark across the middle of a side, one per count: equal marks mean equal sides. */
export const tick = (x1, y1, x2, y2, count = 1, cls = '') => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const nx = -uy;
  const ny = ux;
  const parts = [];
  for (let k = 0; k < count; k += 1) {
    const offset = (k - (count - 1) / 2) * 6;
    const cx = mx + ux * offset;
    const cy = my + uy * offset;
    parts.push(line(cx - nx * 8, cy - ny * 8, cx + nx * 8, cy + ny * 8, `thin ${cls}`));
  }
  return parts.join('');
};

/** Arrow heads along a line, one per count: parallel lines carry the same arrows. */
export const parallelMark = (x1, y1, x2, y2, count = 1, cls = '') => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const degrees = (Math.atan2(y1 - y2, x2 - x1) * 180) / Math.PI;
  const parts = [];
  for (let k = 0; k < count; k += 1) {
    const [cx, cy] = pt(mx, my, (k - (count - 1) / 2) * 12, degrees);
    const a = pt(cx, cy, 9, degrees + 150);
    const b = pt(cx, cy, 9, degrees - 150);
    parts.push(polyline([a, [cx, cy], b], `thin ${cls}`));
  }
  return parts.join('');
};

/** A square grid of lines: cols by rows cells of the given size, top-left corner at (x, y). */
export const gridLines = (x, y, cols, rows, size, cls = 'grid') => {
  const parts = [];
  for (let c = 0; c <= cols; c += 1) parts.push(line(x + c * size, y, x + c * size, y + rows * size, cls));
  for (let r = 0; r <= rows; r += 1) parts.push(line(x, y + r * size, x + cols * size, y + r * size, cls));
  return parts.join('');
};

/** Coordinate axes with numbered ticks. Origin at (ox, oy), unit pixels per step, reaching maxX and maxY (and minX, minY when given). */
export const axes = ({ ox, oy, unit, maxX, maxY, minX = 0, minY = 0, labels = true, grid = true, xName = 'x', yName = 'y', labelEvery = 1 }) => {
  const parts = [];
  if (grid) {
    for (let x = minX; x <= maxX; x += 1) parts.push(line(ox + x * unit, oy - maxY * unit, ox + x * unit, oy - minY * unit, 'grid'));
    for (let y = minY; y <= maxY; y += 1) parts.push(line(ox + minX * unit, oy - y * unit, ox + maxX * unit, oy - y * unit, 'grid'));
  }
  parts.push(arrow(ox + minX * unit - 6 * (minX < 0 ? 1 : 0), oy, ox + maxX * unit + 12, oy));
  parts.push(arrow(ox, oy - minY * unit + 6 * (minY < 0 ? 1 : 0), ox, oy - maxY * unit - 12));
  parts.push(text(ox + maxX * unit + 18, oy + 5, xName, 'sm c-blue', 'start'));
  parts.push(text(ox + 12, Math.max(oy - maxY * unit - 12, 20), yName, 'sm c-blue', 'start'));
  if (labels) {
    for (let x = minX; x <= maxX; x += labelEvery) if (x !== 0) parts.push(text(ox + x * unit, oy + 18, String(x).replace('-', '&minus;'), 'sm'));
    for (let y = minY; y <= maxY; y += labelEvery) if (y !== 0) parts.push(text(ox - 9, oy - y * unit + 5, String(y).replace('-', '&minus;'), 'sm', 'end'));
  }
  return parts.join('');
};

/** A number line from x1 to x2 at height y with a tick and a label at each value in values (positions are computed by the caller). */
export const numberLine = (x1, x2, y, ticks, cls = '') => {
  const parts = [arrow(x1, y, x2, y, cls)];
  for (const [x, label] of ticks) {
    parts.push(line(x, y - 7, x, y + 7, 'thin'));
    if (label !== '') parts.push(text(x, y + 26, label, 'sm'));
  }
  return parts.join('');
};

/** Join two lists of parts into one string. */
export const group = (...parts) => parts.flat().join('');

/** A minus sign for text. */
export const minus = (n) => String(n).replace('-', '&minus;');

/** Draws its parts pale, for a background highlight such as the Z shape of alternate angles. */
export const soft = (...parts) => `<g opacity="0.45">${parts.flat().join('')}</g>`;

/** The angle (degrees anticlockwise from east, 0 to 360) of the direction from (x1, y1) to (x2, y2), screen y pointing down. */
export const direction = (x1, y1, x2, y2) => (((Math.atan2(y1 - y2, x2 - x1) * 180) / Math.PI) + 360) % 360;

/** The arc marking the angle at corner p between the directions to q and to r (the smaller way round), with its middle direction. */
export const cornerArc = (p, q, r, radius, cls = 's-blue') => {
  const a = direction(p[0], p[1], q[0], q[1]);
  const b = direction(p[0], p[1], r[0], r[1]);
  const [from, to] = (((b - a) % 360) + 360) % 360 <= 180 ? [a, b] : [b, a];
  return arc(p[0], p[1], radius, from, to, cls);
};

/** The point at distance radius from corner p, in the middle of the angle between the directions to q and to r. */
export const cornerMiddle = (p, q, r, radius) => {
  const a = direction(p[0], p[1], q[0], q[1]);
  const b = direction(p[0], p[1], r[0], r[1]);
  const [from, to] = (((b - a) % 360) + 360) % 360 <= 180 ? [a, b] : [b, a];
  const sweep = (((to - from) % 360) + 360) % 360;
  return pt(p[0], p[1], radius, from + sweep / 2);
};

/** A label turned by degrees (anticlockwise on screen) about its own position, for text that sits along a sloping line. */
export const textTurned = (x, y, content, degrees, cls = '', anchor = 'middle') => `<text class="tf-t ${cls}" x="${num(x)}" y="${num(y)}" text-anchor="${anchor}" transform="rotate(${num(-degrees)} ${num(x)} ${num(y)})">${content}</text>`;
