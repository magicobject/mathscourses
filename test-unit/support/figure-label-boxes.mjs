// Geometry for the circle-equation figures: where each <text> label sits, and whether it crosses a tangent line or the circle.
// Used by test-unit/book-circle-equation-figures.test.mjs. Text width is estimated (no browser): a generous 0.62 em per character.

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
  const figure = { circles: [], tangents: [], otherLines: [], texts: [], rightAngleMarkers: 0 };
  for (const [tag] of svg.matchAll(/<circle [^>]*>/g)) {
    const radius = numberOf(tag, 'r');
    if (radius > 10) figure.circles.push({ cx: numberOf(tag, 'cx'), cy: numberOf(tag, 'cy'), r: radius, halfStroke: numberOf(tag, 'stroke-width') / 2 });
  }
  for (const [tag] of svg.matchAll(/<line [^>]*>/g)) {
    const segment = { x1: numberOf(tag, 'x1'), y1: numberOf(tag, 'y1'), x2: numberOf(tag, 'x2'), y2: numberOf(tag, 'y2'), halfStroke: numberOf(tag, 'stroke-width') / 2 };
    (attributeOf(tag, 'stroke') === TANGENT_STROKE ? figure.tangents : figure.otherLines).push(segment);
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
    ...figure.tangents.filter((segment) => boxTouchesSegment(label.box, segment)).map(() => 'a tangent line'),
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

function arcChords(start, end, radius, largeArc, sweep) {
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
  const points = Array.from({ length: ARC_STEPS + 1 }, (_, step) => {
    const angle = startAngle + (sweepAngle * step) / ARC_STEPS;
    return [centre[0] + radius * Math.cos(angle), centre[1] + radius * Math.sin(angle)];
  });
  return points.slice(1).map((point, step) => [points[step], point]);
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
