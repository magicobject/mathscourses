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
  const figure = { circles: [], dots: [], axes: [], tangents: [], curves: [], otherLines: [], texts: [], rightAngleMarkers: 0 };
  for (const [tag] of svg.matchAll(/<circle [^>]*>/g)) {
    const radius = numberOf(tag, 'r');
    if (radius <= 10) figure.dots.push({ cx: numberOf(tag, 'cx'), cy: numberOf(tag, 'cy') });
    if (radius > 10) figure.circles.push({ cx: numberOf(tag, 'cx'), cy: numberOf(tag, 'cy'), r: radius, halfStroke: numberOf(tag, 'stroke-width') / 2 });
  }
  for (const [tag] of svg.matchAll(/<line [^>]*>/g)) {
    const segment = { x1: numberOf(tag, 'x1'), y1: numberOf(tag, 'y1'), x2: numberOf(tag, 'x2'), y2: numberOf(tag, 'y2'), halfStroke: numberOf(tag, 'stroke-width') / 2 };
    if (attributeOf(tag, 'stroke-width') === '1.6') figure.axes.push(segment); // a graph's two axes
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

// ---- Whole-drawing checks (every line, marker and arc), used by the proof-topic figures ----
// The tangent-only checks above are right for the circle-equation figures. A proof figure draws sides, equal-length ticks, angle arcs and
// right-angle boxes, and a label must stay clear of every one of them, so these helpers read all of it.

const ARC_STEPS = 16;

/** The straight pieces of an SVG path made of M, L and circular-arc A commands (arcs are sampled into short chords). */
export function pathSegments(pathData, halfStroke) {
  const tokens = pathData.match(/[MLA]|-?\d+(?:\.\d+)?/g) ?? [];
  const segments = [];
  let current = null;
  let index = 0;
  const next = () => Number(tokens[index++]);
  while (index < tokens.length) {
    const command = tokens[index++];
    if (command === 'M') { current = [next(), next()]; continue; }
    if (command === 'L') {
      const target = [next(), next()];
      segments.push({ x1: current[0], y1: current[1], x2: target[0], y2: target[1], halfStroke });
      current = target;
      continue;
    }
    if (command === 'A') {
      const radius = next(); next(); next(); const largeArc = next(); const sweep = next();
      const target = [next(), next()];
      for (const [from, to] of arcChords(current, target, radius, largeArc, sweep)) segments.push({ x1: from[0], y1: from[1], x2: to[0], y2: to[1], halfStroke });
      current = target;
    }
  }
  return segments;
}

function arcGeometry(start, end, radius, largeArc, sweep) {
  // the SVG endpoint-to-centre conversion for a circular arc
  const midX = (start[0] - end[0]) / 2;
  const midY = (start[1] - end[1]) / 2;
  const halfChordSquared = midX * midX + midY * midY;
  const scale = Math.sqrt(Math.max(0, (radius * radius - halfChordSquared) / halfChordSquared));
  const sign = largeArc === sweep ? -1 : 1;
  const centre = [(start[0] + end[0]) / 2 + sign * scale * midY, (start[1] + end[1]) / 2 - sign * scale * midX];
  const startAngle = Math.atan2(start[1] - centre[1], start[0] - centre[0]);
  let sweepAngle = Math.atan2(end[1] - centre[1], end[0] - centre[0]) - startAngle;
  if (sweep === 1 && sweepAngle < 0) sweepAngle += 2 * Math.PI;
  if (sweep === 0 && sweepAngle > 0) sweepAngle -= 2 * Math.PI;
  return { centre, startAngle, sweepAngle };
}

function arcChords(start, end, radius, largeArc, sweep) {
  const { centre, startAngle, sweepAngle } = arcGeometry(start, end, radius, largeArc, sweep);
  const points = Array.from({ length: ARC_STEPS + 1 }, (_, step) => {
    const angle = startAngle + (sweepAngle * step) / ARC_STEPS;
    return [centre[0] + radius * Math.cos(angle), centre[1] + radius * Math.sin(angle)];
  });
  return points.slice(1).map((point, step) => [points[step], point]);
}

/**
 * The angle arcs of a figure (a path that is one M then one A, in the angle colour): the vertex each is drawn round and the point half way along it.
 * A label for that angle belongs next to the middle of its arc.
 */
export function angleArcs(svg) {
  const arcs = [];
  for (const [tag] of svg.matchAll(/<path [^>]*>/g)) {
    const match = /^M(-?[\d.]+) (-?[\d.]+) A(-?[\d.]+) -?[\d.]+ 0 ([01]) ([01]) (-?[\d.]+) (-?[\d.]+)$/.exec((attributeOf(tag, 'd') ?? '').trim());
    if (!match) continue;
    const [start, end] = [[Number(match[1]), Number(match[2])], [Number(match[6]), Number(match[7])]];
    const radius = Number(match[3]);
    const { centre, startAngle, sweepAngle } = arcGeometry(start, end, radius, Number(match[4]), Number(match[5]));
    const half = startAngle + sweepAngle / 2;
    arcs.push({ vertex: centre, middle: [centre[0] + radius * Math.cos(half), centre[1] + radius * Math.sin(half)], radius });
  }
  return arcs;
}

/** Everything drawn in a figure that a label must not touch: lines, polyline markers, paths, and rings of circles. */
export function parseDrawing(svg) {
  const figure = parseFigure(svg);
  const segments = [...figure.tangents, ...figure.otherLines];
  for (const [tag] of svg.matchAll(/<polyline [^>]*>/g)) {
    const coordinates = (attributeOf(tag, 'points') ?? '').trim().split(/[\s,]+/).map(Number);
    const halfStroke = (numberOf(tag, 'stroke-width') || 1.5) / 2;
    for (let i = 0; i + 3 < coordinates.length; i += 2) segments.push({ x1: coordinates[i], y1: coordinates[i + 1], x2: coordinates[i + 2], y2: coordinates[i + 3], halfStroke });
  }
  for (const [tag] of svg.matchAll(/<path [^>]*>/g)) {
    segments.push(...pathSegments(attributeOf(tag, 'd') ?? '', (numberOf(tag, 'stroke-width') || 1.5) / 2));
  }
  return { segments, rings: figure.circles, texts: figure.texts };
}

/** What a label's box crosses anywhere in the drawing, as short descriptions (empty when it is clear). */
export function everyCrossingOfLabel(drawing, label) {
  return [
    ...drawing.segments.filter((segment) => boxTouchesSegment(label.box, segment)).map((segment) => `a line near (${Math.round(segment.x1)}, ${Math.round(segment.y1)})`),
    ...drawing.rings.filter((ring) => boxTouchesRing(label.box, ring)).map(() => 'the circle'),
    ...drawing.texts.filter((other) => other !== label && boxesOverlap(label.box, other.box)).map((other) => `the label "${other.text}"`),
  ];
}

const TICK_LABEL_FONT_SIZE = 14;

const LABEL_BREATHING_SPACE_PX = 6; // two labels closer than this read as one run of numbers, such as "36 35"
const TICK_COLUMN_SPACE_PX = 20; // a label level with a tick label and this close to it reads as part of the scale

/** What a graph label may not sit on or crowd: an axis, a tick label (and the space beside it) or another label. Used by the rates-of-change figures. */
export function clutterAroundLabel(figure, label) {
  if (label.fontSize === TICK_LABEL_FONT_SIZE) return [];
  const grown = (box, space) => ({ left: box.left - space, right: box.right + space, top: box.top, bottom: box.bottom });
  return [
    ...figure.axes.filter((segment) => boxTouchesSegment(label.box, segment)).map(() => 'an axis'),
    ...figure.axes.filter((segment) => segment.x1 === segment.x2 && label.box.left < segment.x1 && label.box.top >= Math.min(segment.y1, segment.y2)).map(() => 'the column of tick numbers left of the vertical axis'),
    ...figure.texts.filter((other) => other !== label && other.fontSize === TICK_LABEL_FONT_SIZE && !label.text.startsWith('(') && boxesOverlap(grown(label.box, 0), grown(other.box, TICK_COLUMN_SPACE_PX))).map((other) => `the tick label ${other.text}`),
    ...figure.texts.filter((other) => other !== label && other.fontSize !== TICK_LABEL_FONT_SIZE && boxesOverlap(grown(label.box, LABEL_BREATHING_SPACE_PX / 2), grown(other.box, LABEL_BREATHING_SPACE_PX / 2))).map((other) => `the label ${other.text}`),
  ];
}

/** The distance in pixels from a label's box to the nearest dot (Infinity when the figure has no dots). */
export function distanceToNearestDot(figure, label) {
  return Math.min(Infinity, ...figure.dots.map(({ cx, cy }) => Math.hypot(Math.max(label.box.left - cx, 0, cx - label.box.right), Math.max(label.box.top - cy, 0, cy - label.box.bottom))));
}
