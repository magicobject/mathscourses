// The circle-equation figures and wrong-answer messages: labels clear of lines, right-angle markers, and slip messages that match their value.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFigure, textBox, boxTouchesSegment, boxTouchesRing, crossingsOfLabel } from './support/figure-label-boxes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src/pages/courses/gcse/circle-equation.html'), 'utf8');

const figures = [...html.matchAll(/<svg[^>]*aria-labelledby="([a-z0-9-]+)-t[\s\S]*?<\/svg>/g)].map(([svg, id]) => ({
  id,
  svg,
  description: /<desc [^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1],
  ...parseFigure(svg),
}));

// ---- the geometry helpers themselves ----

test('the label geometry: a box is found on, beside and clear of a line and of the circle', () => {
  const box = textBox({ text: 'P(7, 1)', x: 100, y: 50, anchor: 'start', fontSize: 15 });
  assert.ok(box.right - box.left > 60 && box.right - box.left < 80, 'seven characters at 15px are about 65px wide');
  assert.equal(textBox({ text: 'ab', x: 100, y: 50, anchor: 'end', fontSize: 10 }).right, 100);
  const line = { x1: 90, y1: 0, x2: 130, y2: 100, halfStroke: 1.75 };
  assert.ok(boxTouchesSegment(box, line), 'a line through the box');
  assert.ok(!boxTouchesSegment(box, { ...line, x1: 300, x2: 300 }), 'a line far to the right');
  assert.ok(!boxTouchesSegment(box, { x1: 0, y1: 0, x2: 50, y2: 200, halfStroke: 1.75 }), 'a line well to the left');
  const ring = { cx: 100, cy: 50, r: 40, halfStroke: 1.5 };
  assert.ok(boxTouchesRing({ left: 120, right: 150, top: 40, bottom: 55 }, ring), 'a box straddling the circle');
  assert.ok(!boxTouchesRing({ left: 95, right: 105, top: 45, bottom: 55 }, ring), 'a box wholly inside');
  assert.ok(!boxTouchesRing({ left: 160, right: 190, top: 45, bottom: 55 }, ring), 'a box wholly outside');
});

test('the figures are all found; every one has labels, and only the first (a point and its distance from O) has no circle', () => {
  assert.ok(figures.length >= 57, `only ${figures.length} figures`);
  for (const figure of figures) assert.ok(figure.texts.length >= 2, `${figure.id} has no labels`);
  assert.deepEqual(figures.filter((figure) => figure.circles.length === 0).map((figure) => figure.id), ['ce1']);
});

// ---- (a) no label crosses a tangent line or the circle ----

// Each entry says which label of which figure may cross a line, and why. Keep this short: move the label instead.
const ALLOWED_CROSSINGS = [];

test('every allowed crossing has a reason, and is still a real crossing', () => {
  for (const { figure, label, reason } of ALLOWED_CROSSINGS) {
    assert.ok(typeof reason === 'string' && reason.length >= 20, `${figure} "${label}": give a reason`);
    const found = figures.find((candidate) => candidate.id === figure);
    assert.ok(found, `${figure}: no such figure`);
    const text = found.texts.find((candidate) => candidate.text === label);
    assert.ok(text && crossingsOfLabel(found, text).length > 0, `${figure} "${label}" no longer crosses anything: remove it from the list`);
  }
});

test('no text label in any figure crosses a tangent line or the circle (the minus sign of a gradient stays visible)', () => {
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

// ---- (b) and (c) right-angle markers ----

const questionBlocks = [...html.matchAll(/<div class="q"([^>]*)>([\s\S]*?)(?=<div class="q"|<h2|<\/section)/g)];

test('a "show that" question never draws the right angle: the figure must not give the method away', () => {
  const showFigureIds = questionBlocks.filter(([, attributes]) => /data-type="show"/.test(attributes)).flatMap(([, , body]) => [...body.matchAll(/aria-labelledby="([a-z0-9-]+)-t/g)].map((match) => match[1]));
  assert.ok(showFigureIds.length >= 2, 'there are show-that questions with figures');
  for (const id of showFigureIds) {
    const figure = figures.find((candidate) => candidate.id === id);
    assert.equal(figure.rightAngleMarkers, 0, `${id} is in a show-that question and has a right-angle marker`);
    assert.doesNotMatch(figure.description, /right angle|square/i, `${id}: the description names the right angle`);
  }
});

test('a figure with a right-angle marker says "right angle" in its description, and one without does not', () => {
  const withMarker = figures.filter((figure) => figure.rightAngleMarkers > 0);
  assert.ok(withMarker.length >= 10, 'some figures have a marker');
  for (const figure of figures) {
    if (figure.rightAngleMarkers > 0) assert.match(figure.description, /right angle/i, `${figure.id} has a marker but its description does not say "right angle"`);
    else assert.doesNotMatch(figure.description, /right angle/i, `${figure.id} has no marker but its description says "right angle"`);
  }
});

test('the unknown-point figure shown with its gradient names the point P(?, ?) in its description', () => {
  const figure = figures.find((candidate) => candidate.id === 'ff-circle-equation-3');
  assert.match(figure.description, /P\(\?, \?\)/);
  assert.ok(figure.texts.some((label) => label.text === 'P(?, ?)'), 'the figure draws the label the description names');
});

// ---- (d) named slips in wrong-answer messages agree with their value ----

const NAMED_ENTITIES = { '&minus;': '-', '&times;': '*', '&divide;': '/', '&sup2;': '^2', '&radic;': 'sqrt' };
const plainText = (text) => text.replace(/&[a-z]+;/g, (entity) => NAMED_ENTITIES[entity] ?? entity);
const numberOf = (text) => {
  const fraction = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(text);
  return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(text);
};
const wrongAnswers = [...html.matchAll(/data-if="([^"]*)">([^<]*)/g)].map(([, values, message]) => ({ values: values.split(';'), message: plainText(message) }));

// Each slip names what the message claims the student did; `value` is the wrong answer the message is attached to.
const SLIPS = [
  { slip: 'halved the number', pattern: /That halves (\d+)\b/, expected: (value, [, original]) => Math.abs(value - Number(original) / 2) < 1e-9 },
  { slip: 'added two numbers', pattern: /That adds (-?\d+) and (-?\d+)\b/, expected: (value, [, first, second]) => value === Number(first) + Number(second) },
  { slip: 'added the squares', pattern: /sum of the squares, (\d+) \+ (\d+)/, expected: (value, [, first, second]) => value === Number(first) + Number(second) },
  { slip: 'subtracted the squares', pattern: /subtracts the squares, (\d+) − (\d+)|subtracts the squares, (\d+) - (\d+)/, expected: (value, match) => value === Number(match[1] ?? match[3]) - Number(match[2] ?? match[4]) },
  { slip: 'gave the radius for the square root', pattern: /That is the radius, sqrt(\d+)/, expected: (value, [, squared]) => value * value === Number(squared) },
  { slip: 'divided by the wrong coordinate', pattern: /That is (\d+) \/ (\d+), which divides/, expected: (value, [, top, bottom]) => Math.abs(value - Number(top) / Number(bottom)) < 0.05 },
];

test('each named slip in a wrong-answer message matches the wrong value it is attached to', () => {
  const checked = new Map(SLIPS.map(({ slip }) => [slip, 0]));
  for (const { values, message } of wrongAnswers) {
    for (const { slip, pattern, expected } of SLIPS) {
      const match = pattern.exec(message);
      if (!match) continue;
      checked.set(slip, checked.get(slip) + 1);
      assert.ok(values.some((value) => expected(numberOf(value), match)), `"${message}" says the student ${slip}, but the value is ${values.join(' or ')}`);
    }
  }
  for (const [slip, count] of checked) assert.ok(count >= 1, `no wrong-answer message names the slip "${slip}": the table entry is stale`);
});

test('the diameter-of-x²+y²=75 slip says what the student did, then what to do', () => {
  const wrongHalf = wrongAnswers.find(({ values }) => values.includes('37.5'));
  assert.equal(wrongHalf.message, 'That halves 75. First take the square root to get the radius, then double it.');
});
