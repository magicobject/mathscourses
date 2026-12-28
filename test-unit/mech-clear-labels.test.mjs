// The last step of a Mechanics picture moves labels out of the way of lines (src/book/mech/clear-labels.mjs). These
// pin what it may and may not touch. That no label is crossed afterwards is measured in the browser
// (test/mech-figure-text.spec.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { clearLabels } from '../src/book/mech/clear-labels.mjs';

const figureFolder = new URL('../src/book/mech/figures/', import.meta.url);
const picture = (body) => `<svg class="graph-svg mech-fig" viewBox="0 0 720 440"><title>t</title>${body}</svg>`;
const words = (x, y, text, extra = '') => `<text class="svg-t small" x="${x}" y="${y}" text-anchor="start"${extra}>${text}</text>`;
const positionOf = (svg) => [/<text[^>]* x="([^"]*)"/.exec(svg)[1], /<text[^>]* y="([^"]*)"/.exec(svg)[1]].map(Number);
const withoutTextPositions = (svg) => svg.replace(/<text\b[^>]*>/g, (tag) => tag.replace(/ [xy]="[^"]*"/g, ''));

test('a label with a line through it moves off the line', () => {
  const crossed = picture(`<line class="force-arrow" x1="0" y1="200" x2="720" y2="200"/>${words(300, 208, '150 N')}`);
  const [, y] = positionOf(clearLabels(crossed));
  assert.ok(y - 32 * 0.76 > 200 || y + 32 * 0.26 < 200, `the label's baseline ${y} is still on the line`);
});

test('a label that is already clear stays exactly where it was', () => {
  const clear = picture(`<line class="force-arrow" x1="0" y1="40" x2="720" y2="40"/>${words(300, 208, '150 N')}`);
  assert.equal(clearLabels(clear), clear);
});

const tickNumber = (extra, anchor = 'middle') => `<text class="svg-t small" x="300" y="232" text-anchor="${anchor}"${extra}>10</text>`;

test('a crossed number on the time axis stays at its mark: under it, or straight above it', () => {
  const lines = [
    '<line class="curve" x1="260" y1="100" x2="340" y2="300"/>',
    '<line class="curve" x1="200" y1="225" x2="400" y2="225"/>',
  ];
  for (const line of lines) {
    const [x, y] = positionOf(clearLabels(picture(`${line}${tickNumber(' data-tick-x="10"')}`)));
    assert.ok(Math.abs(x - 300) <= (y < 232 ? 4 : 12), `the tick number went sideways to ${x}, ${y}`);
    assert.ok((y >= 232 && y <= 264) || (y <= 192 && y >= 168), `the tick number went to ${x}, ${y}`);
  }
});

test('on a graph of y against x, an unmarked whole number is an axis number and stays at its mark', () => {
  const crossed = picture(`<line class="curve" x1="260" y1="100" x2="340" y2="300"/>${tickNumber('')}`)
    .replace('mech-fig"', 'mech-fig" data-figure="xyPlane"');
  const [x, y] = positionOf(clearLabels(crossed));
  assert.ok(Math.abs(x - 300) <= (y < 232 ? 4 : 12), `the axis number went to ${x}, ${y}`);
  assert.ok((y >= 232 && y <= 264) || (y <= 192 && y >= 168), `the axis number went to ${x}, ${y}`);
});

test('an angle keeps its label inside the angle', () => {
  const mark = '<g class="angle-group" data-from="0" data-to="40" data-label="40°"><path class="angle-mark" d="M164 300 A64 64 0 0 0 149.03 258.86"/>';
  const crossed = picture(`<line class="string" x1="190" y1="200" x2="190" y2="400"/>${mark}${words(180, 290, '40°')}</g>`);
  const [x, y] = positionOf(clearLabels(crossed));
  const degrees = (Math.atan2(300 - (y - 10), x + 25 - 100) * 180) / Math.PI;
  assert.ok(degrees >= 0 && degrees <= 40, `the label is at ${degrees.toFixed(0)} degrees`);
});

test('on every figure of the book, nothing but the position of a label changes', async () => {
  let compared = 0;
  for (const file of readdirSync(figureFolder).filter((name) => name.endsWith('.mjs'))) {
    const { FIGURES } = await import(new URL(file, figureFolder));
    for (const [id, draw] of Object.entries(FIGURES ?? {})) {
      const drawn = draw();
      assert.equal(withoutTextPositions(clearLabels(drawn)), withoutTextPositions(drawn), id);
      compared += 1;
    }
  }
  assert.ok(compared > 300, `only ${compared} figures were compared`);
});
