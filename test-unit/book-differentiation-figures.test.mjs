// The figures of the Differentiation page: every label clear of the curves, tangents, axes and other labels, inside the picture and
// close to its point; every marked point on its curve; and no figure giving an answer away.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clutterAroundLabel, crossingsOfLabel, distanceToNearestDot, parseFigure } from './support/figure-label-boxes.mjs';

const html = readFileSync(new URL('../src/pages/courses/gcse/differentiation.html', import.meta.url), 'utf8');
const figures = [...html.matchAll(/<svg viewBox="0 0 320 (\d+)"[^>]*aria-labelledby="([a-z0-9]+)-t [\s\S]*?<\/svg>/g)].map(([svg, height, id]) => ({
  id,
  height: Number(height),
  words: `${/<title[^>]*>([^<]*)/.exec(svg)[1]} ${/<desc[^>]*>([^<]*)/.exec(svg)[1]}`,
  ...parseFigure(svg),
}));
const figureOf = (id) => figures.find((figure) => figure.id === id);
const labelFaults = (faultOf) => figures.flatMap((figure) => figure.texts.flatMap((label) => {
  const fault = faultOf(figure, label);
  return fault ? [`${figure.id} "${label.text}" ${fault}`] : [];
}));

test('all eleven figures are found, each with a curve and a marked point', () => {
  assert.deepEqual(figures.map((figure) => figure.id), ['df1', 'df2', 'df3', 'df4', 'df5', 'dff1', 'dff2', 'dff3', 'dff4', 'df6', 'df7']);
  for (const figure of figures) assert.ok(figure.curves.length > 0 && figure.dots.length > 0, figure.id);
});

test('no label crosses a curve or tangent, sits on an axis or another label, or leaves the picture', () => {
  assert.deepEqual(labelFaults((figure, label) => crossingsOfLabel(figure, label).join(' and ')), []);
  // These graphs keep their tick numbers at the left edge of the plot, so where the y-axis crosses the middle no numbers stand beside it.
  const hasAxisInTheMiddle = (figure) => figure.axes.some((axis) => axis.x1 === axis.x2 && axis.x1 > 46);
  const clutter = (figure, label) => clutterAroundLabel(figure, label).filter((fault) => !(hasAxisInTheMiddle(figure) && fault.startsWith('the column of tick numbers')));
  assert.deepEqual(labelFaults((figure, label) => clutter(figure, label).join(' and ')), []);
  assert.deepEqual(labelFaults((figure, { box }) => (box.left < 0 || box.right > 320 || box.top < 0 || box.bottom > figure.height ? 'is outside' : '')), []);
});

test('a coordinate label is within 36px of its point', () => {
  const isCoordinates = (text) => /^\([^,]+, [^,]+\)$/.test(text);
  assert.deepEqual(labelFaults((figure, label) => (isCoordinates(label.text) && distanceToNearestDot(figure, label) > 36 ? 'is far from its point' : '')), []);
});

test('every marked point lies on the curve or the tangent', () => {
  const distanceToSegment = ({ cx, cy }, { x1, y1, x2, y2 }) => {
    const along = Math.max(0, Math.min(1, ((cx - x1) * (x2 - x1) + (cy - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2 || 1)));
    return Math.hypot(cx - x1 - along * (x2 - x1), cy - y1 - along * (y2 - y1));
  };
  for (const figure of figures) {
    for (const dot of figure.dots) {
      const distances = [...figure.curves, ...figure.tangents].map((segment) => distanceToSegment(dot, segment));
      assert.ok(Math.min(...distances) < 1.5, `${figure.id}: a point off the curve`);
    }
  }
});

test('the figures of the questions do not give the answers away', () => {
  assert.doesNotMatch(figureOf('df2').words, /minus 2|gradient/i); // the gradient of the tangent
  assert.doesNotMatch(figureOf('df3').words, /gradient|negative/i); // where the gradient is negative
  assert.doesNotMatch(figureOf('df6').words, /minus 5|gradient/i); // the gradient at E
  assert.doesNotMatch(figureOf('df7').words, /108|x is 3/); // the coordinates of M
  for (const id of ['dff1', 'dff2', 'dff3', 'dff4']) {
    assert.ok(/question mark/.test(figureOf(id).words) && figureOf(id).texts.some((label) => label.text.includes('?')), id);
  }
});
