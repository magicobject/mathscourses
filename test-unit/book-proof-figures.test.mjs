// The figures on the Proof page: every label the description names is drawn, no label crosses a line, a circle or another label,
// a right-angle marker is in the picture if and only if the description says "right angle", and the colours clear WCAG AA.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDrawing, everyCrossingOfLabel, angleArcs } from './support/figure-label-boxes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src/pages/courses/gcse/proof.html'), 'utf8');

const figures = [...html.matchAll(/<svg[^>]*aria-labelledby="([a-z0-9-]+)-t [\s\S]*?<\/svg>/g)].map(([svg, id]) => ({
  id,
  svg,
  title: /<title [^>]*>([\s\S]*?)<\/title>/.exec(svg)[1],
  description: /<desc [^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1],
  drawing: parseDrawing(svg),
}));
const geometryFigures = figures.filter((figure) => !figure.id.startsWith('ff-'));

test('the page has 14 geometry figures and 4 flip-it figures, each with a unique id and a title and description', () => {
  assert.equal(geometryFigures.length, 14);
  assert.equal(figures.filter((figure) => figure.id.startsWith('ff-')).length, 4);
  assert.equal(new Set(figures.map((figure) => figure.id)).size, figures.length);
  for (const figure of figures) assert.ok(figure.title.length > 5 && figure.description.length > 30, figure.id);
});

test('no text label in any figure crosses a line, an arc, a circle or another label', () => {
  const crossings = [];
  for (const figure of figures) {
    for (const label of figure.drawing.texts) {
      const found = everyCrossingOfLabel(figure.drawing, label);
      if (found.length > 0) crossings.push(`${figure.id} "${label.text}" crosses ${found.join(' and ')}`);
    }
  }
  assert.deepEqual(crossings, []);
});

test('the crossing check catches a label that sits on a line', () => {
  const svg = '<svg><line x1="0" y1="50" x2="200" y2="50" stroke="#0f2440" stroke-width="2"/><text x="100" y="52" text-anchor="middle" style="font-size:15px">AB</text></svg>';
  const drawing = parseDrawing(svg);
  assert.equal(everyCrossingOfLabel(drawing, drawing.texts[0]).length, 1);
  const clear = parseDrawing(svg.replace('y="52"', 'y="30"'));
  assert.equal(everyCrossingOfLabel(clear, clear.texts[0]).length, 0);
});

test('every label stays inside the picture', () => {
  const outside = [];
  for (const figure of figures) for (const { text, box } of figure.drawing.texts) if (box.left < 0 || box.right > 320 || box.top < 0 || box.bottom > 236) outside.push(`${figure.id} "${text}"`);
  assert.deepEqual(outside, []);
});

test('every geometry figure has at least three labels, and every point the description names as a quoted label is drawn', () => {
  for (const figure of geometryFigures) {
    const labels = figure.drawing.texts.map((label) => label.text);
    assert.ok(labels.length >= 3, `${figure.id} has ${labels.length} labels`);
    for (const [, quoted] of figure.description.matchAll(/(?:labelled|marked) "([^"]+)"/g)) assert.ok(labels.includes(quoted), `${figure.id}: no "${quoted}" label`);
    // every capital-letter point the description names (A, B, O, M ...) appears as a label
    for (const [, letter] of figure.description.matchAll(/\bpoints? ([A-Z](?:, [A-Z])*(?: and [A-Z])?)\b/g)) {
      for (const point of letter.split(/, | and /)) assert.ok(labels.includes(point), `${figure.id}: the description names point ${point} but it is not labelled`);
    }
  }
});

test('a figure has a right-angle marker if and only if its description says "right angle", and a show-that figure never draws one', () => {
  for (const figure of geometryFigures) {
    const hasMarker = /<polyline [^>]*fill="none"/.test(figure.svg);
    assert.equal(/right angle/i.test(figure.description), hasMarker, `${figure.id}: marker ${hasMarker}, description "${figure.description.slice(0, 60)}"`);
  }
  const showQuestions = [...html.matchAll(/<div class="q" data-type="show"[\s\S]*?<div class="solution">/g)].map((match) => match[0]);
  for (const question of showQuestions) {
    for (const [, id] of question.matchAll(/aria-labelledby="([a-z0-9-]+)-t /g)) {
      const figure = geometryFigures.find((candidate) => candidate.id === id);
      assert.doesNotMatch(figure.description, /congruent|equal|bisect|perpendicular/i, `${id}: the description gives away what is to be proved`);
    }
  }
});

test('no description gives an answer away: no figure says what is proved, only what is drawn', () => {
  for (const figure of geometryFigures) assert.doesNotMatch(`${figure.title} ${figure.description}`, /\bproves?\b|\bshows that\b|\btherefore\b/i, figure.id);
});

test('each flip-it figure names the unknown with a question mark in its description and draws it', () => {
  for (const figure of figures.filter((candidate) => candidate.id.startsWith('ff-'))) {
    assert.match(figure.description, /question mark/, figure.id);
    assert.ok(figure.drawing.texts.some((label) => label.text.includes('?')), `${figure.id} draws a ?`);
  }
});

// ---------- colours ----------
const luminance = (hex) => {
  const channel = (index) => { const value = parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255; return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
};
const contrast = (a, b) => { const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (light + 0.05) / (dark + 0.05); };

test('the figure colours clear WCAG AA (navy lines, magenta marks and ink labels on the pale fill and on white)', () => {
  for (const background of ['#e4eefb', '#ffffff']) {
    assert.ok(contrast('#0f2440', background) >= 3, `navy on ${background}`);
    assert.ok(contrast('#ad1f5c', background) >= 3, `magenta on ${background}`);
    assert.ok(contrast('#1b2430', background) >= 4.5, `ink on ${background}`);
  }
  const checked = new Set(['#e4eefb', '#0f2440', '#ad1f5c', '#1b2430', '#cfe0f6', '#e1f3e6', '#ffffff']);
  const used = new Set([...html.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{6})"/g)].map((match) => match[1].toLowerCase()));
  assert.deepEqual([...used].filter((colour) => !checked.has(colour)), [], 'only colours that have been checked');
});

// ---------- angle labels belong to their own arc ----------
const distanceBetween = (first, second) => Math.hypot(first[0] - second[0], first[1] - second[1]);
const labelCentre = ({ box }) => [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
const strayAngleLabels = (svg) => {
  const arcs = angleArcs(svg);
  const stray = [];
  for (const label of parseDrawing(svg).texts.filter(({ text }) => /^[a-z]$/.test(text))) {
    const centre = labelCentre(label);
    const nearestArc = arcs.reduce((best, arc) => (distanceBetween(centre, arc.middle) < distanceBetween(centre, best.middle) ? arc : best));
    const nearestVertex = arcs.reduce((best, arc) => (distanceBetween(centre, arc.vertex) < distanceBetween(centre, best.vertex) ? arc : best));
    if (distanceBetween(centre, nearestArc.middle) > 24) stray.push(`"${label.text}" is more than 24 from every arc`);
    else if (distanceBetween(centre, nearestVertex.vertex) > distanceBetween(centre, nearestArc.vertex) + 0.5) stray.push(`"${label.text}" is nearer another arc's vertex than its own`);
  }
  return stray;
};

test('a single-letter angle label sits next to its own arc, and is nearest that arc\'s vertex', () => {
  const stray = [];
  for (const figure of geometryFigures) if (angleArcs(figure.svg).length > 0) stray.push(...strayAngleLabels(figure.svg).map((problem) => `${figure.id}: ${problem}`));
  assert.deepEqual(stray, []);
});

test('the stray-label check catches a label that is nowhere near its arc', () => {
  const arc = '<path d="M130 100 A30 30 0 0 1 100 130" fill="none" stroke="#ad1f5c" stroke-width="2"/>';
  const label = (y) => `<svg>${arc}<text x="121" y="${y}" text-anchor="middle" style="font-size:15px">a</text></svg>`;
  assert.equal(strayAngleLabels(label(126)).length, 0);
  assert.equal(strayAngleLabels(label(210)).length, 1);
});

// ---------- parallel marks: one arrow for one pair of sides, two for the other ----------
const arrowCountsBySide = (svg) => {
  const { segments } = parseDrawing(svg);
  const sides = segments.filter((segment) => segment.halfStroke === 1.25);
  const arrows = [...svg.matchAll(/<path d="M(-?[\d.]+) (-?[\d.]+) L(-?[\d.]+) (-?[\d.]+) L(-?[\d.]+) (-?[\d.]+)" fill="none"/g)].map((match) => [Number(match[3]), Number(match[4])]);
  const distanceToSide = (point, side) => {
    const [dx, dy] = [side.x2 - side.x1, side.y2 - side.y1];
    const along = Math.max(0, Math.min(1, ((point[0] - side.x1) * dx + (point[1] - side.y1) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(point[0] - (side.x1 + along * dx), point[1] - (side.y1 + along * dy));
  };
  const counts = sides.map(() => 0);
  for (const tip of arrows) counts[sides.reduce((best, side, index) => (distanceToSide(tip, side) < distanceToSide(tip, sides[best]) ? index : best), 0)] += 1;
  return counts;
};

test('in each parallelogram the sides are marked with one arrow on one pair and two on the other, and opposite sides match', () => {
  for (const id of ['pf-para', 'pf-pang']) {
    const figure = geometryFigures.find((candidate) => candidate.id === id);
    const [bottom, right, top, left] = arrowCountsBySide(figure.svg);
    assert.equal(bottom, top, `${id}: AB and DC carry the same number of arrows`);
    assert.equal(left, right, `${id}: AD and BC carry the same number of arrows`);
    assert.deepEqual([bottom, left].sort(), [1, 2], `${id}: one pair has one arrow, the other pair two`);
    assert.match(figure.description, /one arrow[\s\S]*two arrows/i, `${id}: the description says which pair has one arrow and which two`);
  }
});
