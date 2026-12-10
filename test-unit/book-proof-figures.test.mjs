// The figures on the Proof page: every label the description names is drawn, no label crosses a line, a circle or another label,
// a right-angle marker is in the picture if and only if the description says "right angle", and the colours clear WCAG AA.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDrawing, everyCrossingOfLabel } from './support/figure-label-boxes.mjs';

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
