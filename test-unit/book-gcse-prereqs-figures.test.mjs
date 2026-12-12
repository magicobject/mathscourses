// Owner decisions, 12 Dec 2026, for three GCSE topics:
//   - squares-roots needs negative-numbers, shapes-angles needs algebra-basics, solving-equations needs fractions,
//     and the topic graph still has no cycle;
//   - the two parallel-line figures on shapes-angles that said "Not drawn to scale" are now drawn at their labelled
//     angles (40 degrees with its co-interior 140, and x = 45 with 3x = 135), so the note is gone from them.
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
    for (const [arc, centre, expectedDegrees] of [[bottomArc, bottomCrossing, bottomDegrees], [topArc, topCrossing, topDegrees]]) {
      for (const end of [arc.start, arc.end]) near(Math.hypot(end[0] - centre[0], end[1] - centre[1]), arc.radius, 0.3, `${titleId}: the arc is centred on the crossing`);
      near(degreesBetween(centre, arc.start, arc.end), expectedDegrees, 0.6, `${titleId}: the arc spans the labelled angle`);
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
