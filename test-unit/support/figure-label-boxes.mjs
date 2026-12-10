// Geometry for the circle-equation and rates-of-change figures: where each <text> label sits, and whether it crosses a tangent or chord line, a plotted curve or the circle.
// Used by test-unit/book-circle-equation-figures.test.mjs and test-unit/book-rates-of-change-figures.test.mjs. Text width is estimated (no browser): a generous 0.62 em per character.

const TANGENT_STROKE = '#ad1f5c';
const AVERAGE_CHARACTER_WIDTH_EM = 0.62;
const ASCENT_EM = 0.8;
const DESCENT_EM = 0.25;

const NAMED_ENTITIES = { '&minus;': '−', '&deg;': '°', '&radic;': '√', '&sup2;': '²', '&times;': '×', '&divide;': '÷' };
const decodeEntities = (text) => text.replace(/&[a-z]+;/g, (entity) => NAMED_ENTITIES[entity] ?? entity);

const attributeOf = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const numberOf = (tag, name) => Number(attributeOf(tag, name));

export function textBox({ text, x, y, anchor, fontSize }) {
  const width = [...text].length * fontSize * AVERAGE_CHARACTER_WIDTH_EM;
  const left = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x;
  return { left, right: left + width, top: y - fontSize * ASCENT_EM, bottom: y + fontSize * DESCENT_EM };
}

export function parseFigure(svg) {
  const figure = { circles: [], tangents: [], curves: [], otherLines: [], texts: [], rightAngleMarkers: 0 };
  for (const [tag] of svg.matchAll(/<circle [^>]*>/g)) {
    const radius = numberOf(tag, 'r');
    if (radius > 10) figure.circles.push({ cx: numberOf(tag, 'cx'), cy: numberOf(tag, 'cy'), r: radius, halfStroke: numberOf(tag, 'stroke-width') / 2 });
  }
  for (const [tag] of svg.matchAll(/<line [^>]*>/g)) {
    const segment = { x1: numberOf(tag, 'x1'), y1: numberOf(tag, 'y1'), x2: numberOf(tag, 'x2'), y2: numberOf(tag, 'y2'), halfStroke: numberOf(tag, 'stroke-width') / 2 };
    (attributeOf(tag, 'stroke') === TANGENT_STROKE ? figure.tangents : figure.otherLines).push(segment);
  }
  // a plotted curve or graph line: a path of straight pieces (M and L only), drawn with a stroke
  for (const [tag] of svg.matchAll(/<path [^>]*>/g)) {
    const path = attributeOf(tag, 'd') ?? '';
    if (!/^M[\d.\s-]+(?:L[\d.\s-]+)*$/.test(path)) continue;
    const corners = [...path.matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map((match) => [Number(match[1]), Number(match[2])]);
    for (let index = 0; index + 1 < corners.length; index += 1) {
      figure.curves.push({ x1: corners[index][0], y1: corners[index][1], x2: corners[index + 1][0], y2: corners[index + 1][1], halfStroke: numberOf(tag, 'stroke-width') / 2 });
    }
  }
  for (const [tag] of svg.matchAll(/<polyline [^>]*fill="none"[^>]*>/g)) if (/points="(?:[\d.\s,-]+)"/.test(tag)) figure.rightAngleMarkers += 1;
  for (const [, tag, content] of svg.matchAll(/(<text [^>]*>)([\s\S]*?)<\/text>/g)) {
    const label = {
      text: decodeEntities(content.replace(/<[^>]+>/g, '')),
      x: numberOf(tag, 'x'),
      y: numberOf(tag, 'y'),
      anchor: attributeOf(tag, 'text-anchor') ?? 'start',
      fontSize: Number(/font-size:(\d+(?:\.\d+)?)px/.exec(attributeOf(tag, 'style') ?? '')?.[1] ?? 15),
    };
    figure.texts.push({ ...label, box: textBox(label) });
  }
  return figure;
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function boxTouchesSegment(box, { x1, y1, x2, y2, halfStroke }) {
  const padded = { left: box.left - halfStroke, right: box.right + halfStroke, top: box.top - halfStroke, bottom: box.bottom + halfStroke };
  // Liang-Barsky clipping of the segment against the padded rectangle.
  let entering = 0;
  let leaving = 1;
  const deltaX = x2 - x1;
  const deltaY = y2 - y1;
  for (const [direction, distance] of [[-deltaX, x1 - padded.left], [deltaX, padded.right - x1], [-deltaY, y1 - padded.top], [deltaY, padded.bottom - y1]]) {
    if (direction === 0) { if (distance < 0) return false; continue; }
    const ratio = distance / direction;
    if (direction < 0) entering = Math.max(entering, ratio); else leaving = Math.min(leaving, ratio);
  }
  return entering <= leaving;
}

export function boxTouchesRing(box, { cx, cy, r, halfStroke }) {
  const nearestX = clamp(cx, box.left, box.right);
  const nearestY = clamp(cy, box.top, box.bottom);
  const nearest = Math.hypot(nearestX - cx, nearestY - cy);
  const farthest = Math.max(...[box.left, box.right].flatMap((x) => [box.top, box.bottom].map((y) => Math.hypot(x - cx, y - cy))));
  return nearest <= r + halfStroke && farthest >= r - halfStroke;
}

export function boxesOverlap(first, second) {
  return first.left < second.right && second.left < first.right && first.top < second.bottom && second.top < first.bottom;
}

/** The tangent lines and circles that a label's box crosses, as short descriptions. */
export function crossingsOfLabel(figure, label) {
  return [
    ...figure.tangents.filter((segment) => boxTouchesSegment(label.box, segment)).map(() => 'a tangent or chord line'),
    ...figure.curves.filter((segment) => boxTouchesSegment(label.box, segment)).map(() => 'a plotted curve'),
    ...figure.circles.filter((ring) => boxTouchesRing(label.box, ring)).map(() => 'the circle'),
  ];
}
