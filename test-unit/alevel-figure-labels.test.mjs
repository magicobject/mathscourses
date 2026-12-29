// plane() draws the labels after everything else, so no curve is printed over them, and keeps the axis numbers apart from
// each other and off the dots. (test/alevel-label-lines.spec.ts looks at the finished pages.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plane as ordinaryPlane, clearPlane as plane } from '../src/book/alevel/figure-lib.mjs';

const textsIn = (svg) => [...svg.matchAll(/<text class="([^"]*)" x="([^"]*)" y="([^"]*)"[^>]*>(.*?)<\/text>/g)]
  .map(([, classes, x, y, words]) => ({ classes, x: Number(x), y: Number(y), words }));
const drawn = (p) => p.svg({ id: 'x', title: 't', desc: 'd' });

test('a curve asked for after a label is still drawn before it, so it passes behind the label', () => {
  const p = plane();
  p.text(1, 1, 'label');
  p.curve((x) => x);
  const svg = drawn(p);
  const curveAt = svg.indexOf('class="curve"');
  assert.ok(curveAt < svg.indexOf('>label</text>'), 'the curve is drawn over the label');
  assert.ok(curveAt < svg.indexOf('>\u22121</text>'), 'the curve is drawn over the axis numbers');
  assert.match(svg, /<g class="on-top">.*>label<\/text>.*<\/g>/, 'the label is in the outlined group');
});

test('where the units are too small for every axis number, no two are printed over each other', () => {
  const p = plane({ xmin: -8, xmax: 8, ymin: -8, ymax: 8, width: 520, height: 360 });
  const numbers = textsIn(drawn(p)).filter((text) => text.classes.includes('small'));
  for (const [at, one] of numbers.entries()) {
    for (const other of numbers.slice(at + 1)) {
      assert.ok(Math.abs(one.x - other.x) >= 10 || Math.abs(one.y - other.y) >= 18, `"${one.words}" and "${other.words}" overlap`);
    }
  }
});

test('an axis number a dot would cover is moved clear of it', () => {
  const p = plane({ xmin: -1, xmax: 5, ymin: -4, ymax: 4 });
  p.point(2, -0.5);
  const two = textsIn(drawn(p)).find((text) => text.words === '2' && text.classes.includes('small') && Math.abs(text.x - p.X(2)) <= 10);
  assert.ok(two, 'the number 2 is still on the x-axis');
  assert.ok(two.y < p.Y(0) || Math.abs(two.x - p.X(2)) >= 10, 'the number 2 is still under the dot');
});

test('a plane that does not ask for clear labels draws in the order asked for, as the other books expect', () => {
  const p = ordinaryPlane();
  p.text(1, 1, 'label');
  p.curve((x) => x);
  const svg = drawn(p);
  assert.ok(svg.indexOf('>label</text>') < svg.indexOf('class="curve"'));
  assert.doesNotMatch(svg, /on-top/);
});
