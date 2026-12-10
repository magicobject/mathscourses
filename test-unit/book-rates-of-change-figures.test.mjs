// The rates-of-change figures: labels clear of every plotted curve, chord and tangent, and the figure not giving a "show that" answer away.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFigure, textBox, boxTouchesSegment, crossingsOfLabel } from './support/figure-label-boxes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src/pages/courses/gcse/rates-of-change.html'), 'utf8');

const figures = [...html.matchAll(/<svg[^>]*aria-labelledby="([a-z0-9-]+)-t[\s\S]*?<\/svg>/g)].map(([svg, id]) => ({
  id,
  svg,
  description: /<desc [^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1],
  ...parseFigure(svg),
}));

test('the label geometry finds a plotted curve piece through a label and clear of one', () => {
  const box = textBox({ text: '(3, 9)', x: 100, y: 50, anchor: 'start', fontSize: 15 });
  assert.ok(boxTouchesSegment(box, { x1: 90, y1: 70, x2: 130, y2: 30, halfStroke: 1.5 }));
  assert.ok(!boxTouchesSegment(box, { x1: 90, y1: 120, x2: 130, y2: 90, halfStroke: 1.5 }));
});

test('every figure is found, has labels, and the graphs have a plotted curve or line', () => {
  assert.ok(figures.length >= 50, `only ${figures.length} figures`);
  for (const figure of figures) assert.ok(figure.texts.length >= 2, `${figure.id} has no labels`);
  assert.ok(figures.filter((figure) => figure.curves.length > 0).length >= 40, 'most figures plot a curve or line');
});

// Which label of which figure may cross a line, and why. Empty: every label is placed clear of every curve, chord and tangent.
const ALLOWED_CROSSINGS = [];

test('every allowed crossing has a reason, and is still a real crossing', () => {
  for (const { figure, label, reason } of ALLOWED_CROSSINGS) {
    assert.ok(typeof reason === 'string' && reason.length >= 20, `${figure} "${label}": give a reason`);
    const found = figures.find((candidate) => candidate.id === figure);
    const text = found?.texts.find((candidate) => candidate.text === label);
    assert.ok(text && crossingsOfLabel(found, text).length > 0, `${figure} "${label}" no longer crosses anything: remove it from the list`);
  }
});

test('no text label in any figure crosses a plotted curve, chord or tangent', () => {
  const crossings = [];
  for (const figure of figures) {
    for (const label of figure.texts) {
      const allowed = ALLOWED_CROSSINGS.some((entry) => entry.figure === figure.id && entry.label === label.text);
      const found = crossingsOfLabel(figure, label);
      if (found.length > 0 && !allowed) crossings.push(`${figure.id} "${label.text}" crosses ${found.join(' and ')}`);
    }
  }
  assert.deepEqual(crossings, []);
});

test('every label stays inside the picture', () => {
  const outside = [];
  for (const figure of figures) for (const { text, box } of figure.texts) if (box.left < 0 || box.right > 320 || box.top < 0 || box.bottom > 236) outside.push(`${figure.id} "${text}"`);
  assert.deepEqual(outside, []);
});

const questionBlocks = [...html.matchAll(/<div class="q"([^>]*)>([\s\S]*?)(?=<div class="q"|<h2|<\/section)/g)];

test('a "show that" question gives nothing away: its figure does not draw the target, and its description does not name it', () => {
  const showBlocks = questionBlocks.filter(([, attributes]) => /data-type="show"/.test(attributes));
  assert.ok(showBlocks.length >= 1, 'there is a show-that question');
  for (const [, , body] of showBlocks) {
    const target = /\bshow that[^.]*?(-?\d+(?:\.\d+)?)/i.exec(body.replace(/<[^>]+>/g, ' '))?.[1];
    for (const [, id] of body.matchAll(/aria-labelledby="([a-z0-9-]+)-t/g)) {
      const figure = figures.find((candidate) => candidate.id === id);
      assert.equal(figure.rightAngleMarkers, 0, `${id} has a right-angle marker`);
      assert.doesNotMatch(figure.description, /right angle|square/i, `${id}: the description names a right angle`);
      if (target) assert.ok(!figure.texts.some((label) => label.text === target), `${id} draws the target ${target}`);
    }
  }
});

test('a figure with a right-angle marker says "right angle" in its description, and one without does not', () => {
  for (const figure of figures) {
    if (figure.rightAngleMarkers > 0) assert.match(figure.description, /right angle/i, `${figure.id} has a marker but no mention`);
    else assert.doesNotMatch(figure.description, /right angle/i, `${figure.id} has no marker but its description says "right angle"`);
  }
});

test('a figure whose description names a question mark draws it', () => {
  const unknownFigures = figures.filter((figure) => /question mark/.test(figure.description));
  for (const figure of unknownFigures) assert.ok(figure.texts.some((label) => /\?/.test(label.text)), `${figure.id} names a ? but does not draw it`);
});
