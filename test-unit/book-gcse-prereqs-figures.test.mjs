// Owner decisions, 12 Dec 2026, for three GCSE topics:
//   - squares-roots needs negative-numbers, shapes-angles needs algebra-basics, solving-equations needs fractions,
//     and the topic graph still has no cycle;
//   - every figure on shapes-angles that said "Not drawn to scale" is now drawn at its labelled angles, so the note is
//     gone from the page: the two parallel-line figures (40 degrees with its co-interior 140, and x = 45 with 3x = 135)
//     and the two triangles (x, 2x, 3x drawn at 30, 60, 90; 3x, 4x, 5x drawn at 45, 60, 75).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOPICS } from '../src/book/topics.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readPage = (name) => readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', `${name}.html`), 'utf8').replace(/\r\n/g, '\n');
const topicById = new Map(TOPICS.map((topic) => [topic.id, topic]));

test('the three new prerequisites are in the GCSE topic graph', () => {
  const expectedNeeds = { 'squares-roots': 'negative-numbers', 'shapes-angles': 'algebra-basics', 'solving-equations': 'fractions' };
  for (const [topicId, prerequisiteId] of Object.entries(expectedNeeds)) {
    assert.ok(topicById.get(topicId).needs.includes(prerequisiteId), `${topicId} needs ${prerequisiteId}`);
  }
});

test('the GCSE topic graph has no cycle', () => {
  const finished = new Set();
  const visit = (topicId, path) => {
    assert.ok(!path.includes(topicId), `cycle: ${[...path, topicId].join(' -> ')}`);
    if (finished.has(topicId)) return;
    for (const prerequisiteId of topicById.get(topicId)?.needs ?? []) visit(prerequisiteId, [...path, topicId]);
    finished.add(topicId);
  };
  for (const topic of TOPICS) visit(topic.id, []);
});

// ---------- the two parallel-line figures are drawn to scale ----------
const TOP_LINE_Y = 45;
const BOTTOM_LINE_Y = 125;
const figureWithTitleId = (html, titleId) => {
  const figure = new RegExp(`<figure class="figure qfig"><svg[^>]*aria-labelledby="${titleId} [^"]*"[\\s\\S]*?</figure>`).exec(html)?.[0];
  assert.ok(figure, `a figure titled ${titleId}`);
  return figure;
};
const sloping = (figure) => {
  const lines = [...figure.matchAll(/<line class="ln" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"\/>/g)].map((match) => match.slice(1).map(Number));
  const notHorizontal = lines.filter(([, y1, , y2]) => y1 !== y2);
  assert.equal(notHorizontal.length, 1, 'one sloping line');
  return notHorizontal[0];
};
const crossingAt = ([x1, y1, x2, y2], y) => [x1 + ((x2 - x1) * (y - y1)) / (y2 - y1), y];
const arcs = (figure) => [...figure.matchAll(/<path class="arc" d="M([\d.]+) ([\d.]+) A([\d.]+) [\d.]+ 0 0 0 ([\d.]+) ([\d.]+)"\/>/g)]
  .map((match) => ({ start: [Number(match[1]), Number(match[2])], radius: Number(match[3]), end: [Number(match[4]), Number(match[5])] }));
const degreesBetween = (centre, first, second) => {
  const toFirst = [first[0] - centre[0], first[1] - centre[1]];
  const toSecond = [second[0] - centre[0], second[1] - centre[1]];
  const cos = (toFirst[0] * toSecond[0] + toFirst[1] * toSecond[1]) / (Math.hypot(...toFirst) * Math.hypot(...toSecond));
  return (Math.acos(cos) * 180) / Math.PI;
};
const near = (actual, expected, tolerance, message) => assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} is not within ${tolerance} of ${expected}`);

/**
 * The point halfway along an SVG arc "M start A r r 0 0 0 end" (small arc, sweep flag 0). Of the two circles of
 * radius r through both ends, sweep flag 0 takes the one on which the arc turns the negative way (anticlockwise on
 * screen) from start to end by less than half a turn.
 */
const arcMidpoint = ({ start, end, radius }) => {
  const chord = [end[0] - start[0], end[1] - start[1]];
  const chordLength = Math.hypot(...chord);
  const fromMiddle = Math.sqrt(Math.max(radius * radius - (chordLength / 2) ** 2, 0));
  const across = [-chord[1] / chordLength, chord[0] / chordLength];
  const middle = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2];
  const signedTurn = (centre) => {
    let turn = Math.atan2(end[1] - centre[1], end[0] - centre[0]) - Math.atan2(start[1] - centre[1], start[0] - centre[0]);
    while (turn > Math.PI) turn -= 2 * Math.PI;
    while (turn <= -Math.PI) turn += 2 * Math.PI;
    return turn;
  };
  const centre = [1, -1].map((side) => [middle[0] + side * fromMiddle * across[0], middle[1] + side * fromMiddle * across[1]]).find((candidate) => signedTurn(candidate) < 0);
  assert.ok(centre, 'the arc turns the negative way about one of its two possible centres');
  const midAngle = Math.atan2(start[1] - centre[1], start[0] - centre[0]) + signedTurn(centre) / 2;
  return [centre[0] + radius * Math.cos(midAngle), centre[1] + radius * Math.sin(midAngle)];
};
/** The arc's midpoint lies inside the angle, one radius out from the corner, at `corner` between the rays to `firstEdge` and `secondEdge`. */
const assertArcInsideAngle = (arc, corner, firstEdge, secondEdge, message) => {
  const midpoint = arcMidpoint(arc);
  const whole = degreesBetween(corner, firstEdge, secondEdge);
  const toFirst = degreesBetween(corner, firstEdge, midpoint);
  const toSecond = degreesBetween(corner, midpoint, secondEdge);
  near(toFirst + toSecond, whole, 0.6, `${message}: the arc's midpoint lies inside the angle`);
  near(toFirst, whole / 2, 1, `${message}: the arc's midpoint is halfway round the angle`);
  near(Math.hypot(midpoint[0] - corner[0], midpoint[1] - corner[1]), arc.radius, 0.3, `${message}: the arc bulges away from the corner, one radius out`);
};

const SCALE_FIGURES = [
  { titleId: 'sa25-t', bottomDegrees: 40, topDegrees: 140, answer: 140 },
  { titleId: 'sa27-t', bottomDegrees: 45, topDegrees: 135, answer: 45 },
];
for (const { titleId, bottomDegrees, topDegrees, answer } of SCALE_FIGURES) {
  test(`${titleId}: the sloping line and both marked angles are drawn at the angles the question labels`, () => {
    const figure = figureWithTitleId(readPage('shapes-angles'), titleId);
    const line = sloping(figure);
    const bottomCrossing = crossingAt(line, BOTTOM_LINE_Y);
    const topCrossing = crossingAt(line, TOP_LINE_Y);
    const rightOfBottom = [bottomCrossing[0] + 50, BOTTOM_LINE_Y];
    const upTheLine = topCrossing;
    near(degreesBetween(bottomCrossing, rightOfBottom, upTheLine), bottomDegrees, 0.3, `${titleId}: the angle between the sloping line and the bottom line`);

    const [bottomArc, topArc] = arcs(figure);
    assert.ok(bottomArc && topArc, `${titleId}: two angle arcs`);
    const rightOfTop = [topCrossing[0] + 50, TOP_LINE_Y];
    for (const [arc, centre, expectedDegrees, edges] of [[bottomArc, bottomCrossing, bottomDegrees, [rightOfBottom, topCrossing]], [topArc, topCrossing, topDegrees, [rightOfTop, bottomCrossing]]]) {
      for (const end of [arc.start, arc.end]) near(Math.hypot(end[0] - centre[0], end[1] - centre[1]), arc.radius, 0.3, `${titleId}: the arc is centred on the crossing`);
      near(degreesBetween(centre, arc.start, arc.end), expectedDegrees, 0.6, `${titleId}: the arc spans the labelled angle`);
      assertArcInsideAngle(arc, centre, edges[0], edges[1], `${titleId}: the ${expectedDegrees} degree arc`);
    }
  });

  test(`${titleId}: drawn to scale, so it no longer says "Not drawn to scale", and its text still hides the answer`, () => {
    const figure = figureWithTitleId(readPage('shapes-angles'), titleId);
    assert.doesNotMatch(figure, /Not drawn to scale/);
    const words = /<title[^>]*>([^<]*)<\/title><desc[^>]*>([^<]*)<\/desc>/.exec(figure);
    assert.ok(words, `${titleId}: a title and a description`);
    assert.doesNotMatch(words[1] + words[2], new RegExp(`\\b${answer}\\b`), `${titleId}: the title and description do not give the answer`);
  });
}

// ---------- the two triangle figures are drawn to scale ----------
const polygonVertices = (figure) => /<polygon points="([^"]+)"/.exec(figure)[1].trim().split(/\s+/).map((pair) => pair.split(',').map(Number));

/** Vertices in the polygon's order (bottom left, bottom right, top); arcs in the same order. */
const TRIANGLE_FIGURES = [
  { titleId: 'sa11-t', degrees: [90, 30, 60], answer: 30 },
  { titleId: 'sa20-t', degrees: [45, 60, 75], answer: 75 },
];
for (const { titleId, degrees, answer } of TRIANGLE_FIGURES) {
  test(`${titleId}: each angle of the triangle, and the arc that marks it, is the angle the question labels`, () => {
    const figure = figureWithTitleId(readPage('shapes-angles'), titleId);
    const corners = polygonVertices(figure);
    assert.equal(corners.length, 3, `${titleId}: a triangle`);
    const angleArcs = arcs(figure);
    assert.equal(angleArcs.length, 3, `${titleId}: three angle arcs`);
    corners.forEach((corner, index) => {
      const before = corners[(index + 2) % 3];
      const after = corners[(index + 1) % 3];
      near(degreesBetween(corner, before, after), degrees[index], 0.3, `${titleId}: the angle at corner ${index}`);
      const arc = angleArcs[index];
      for (const end of [arc.start, arc.end]) near(Math.hypot(end[0] - corner[0], end[1] - corner[1]), arc.radius, 0.3, `${titleId}: arc ${index} is centred on its corner`);
      near(degreesBetween(corner, arc.start, arc.end), degrees[index], 0.6, `${titleId}: arc ${index} spans its corner's angle`);
      assertArcInsideAngle(arc, corner, before, after, `${titleId}: arc ${index}`);
    });
  });

  test(`${titleId}: drawn to scale, so no "Not drawn to scale", and its title and description still hide the answer`, () => {
    const figure = figureWithTitleId(readPage('shapes-angles'), titleId);
    assert.doesNotMatch(figure, /Not drawn to scale/);
    const words = /<title[^>]*>([^<]*)<\/title><desc[^>]*>([^<]*)<\/desc>/.exec(figure);
    assert.ok(words, `${titleId}: a title and a description`);
    assert.doesNotMatch(words[1] + words[2], new RegExp(`\\b${answer}\\b`), `${titleId}: the title and description do not give the answer`);
  });
}

// ---------- the page no longer uses the "blank box" picture of a letter ----------
// Algebra basics is now a prerequisite, so the page's own box picture went, and every hint is in Algebra basics' terms.
test('shapes-angles never calls a letter a "box": hints and messages use the algebra from Algebra basics', () => {
  const pageText = readPage('shapes-angles').replace(/viewBox|checkbox/gi, '');
  const boxLines = pageText.split('\n').map((line, index) => ({ line: index + 1, words: line.match(/\bbox(es)?\b/gi) })).filter(({ words }) => words);
  assert.deepEqual(boxLines.map(({ line }) => line), [], 'lines that still say "box" or "boxes"');
});

test('no figure on shapes-angles says "Not drawn to scale": every one is drawn at its labelled angles', () => {
  const figuresWithNote = [...readPage('shapes-angles').matchAll(/<figure class="figure qfig">[\s\S]*?<\/figure>/g)]
    .map((match) => match[0])
    .filter((figure) => /Not drawn to scale/i.test(figure))
    .map((figure) => /<title id="([^"]+)"/.exec(figure)?.[1] ?? 'untitled');
  assert.deepEqual(figuresWithNote, [], 'figures still marked "Not drawn to scale": draw them to scale (and add them to the checks above)');
});
