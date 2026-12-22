import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SMALLEST_ANGLE_DEGREES, cornerWedges, lineUpWedges, randomTriangle, wedgeBetween, wedgePath } from '../public/js/big-ideas-angles.mjs';

const BOX = { x: 20, y: 14, width: 280, height: 170 };
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-6, `${message}: ${actual} is not ${expected}`);
const degrees = (radians) => (radians * 180) / Math.PI;

test('any triangle the maker can draw has three corners adding to half a turn, stays in the box and has no thin corner', () => {
  const values = [0, 0.1, 0.35, 0.5, 0.75, 0.999];
  for (const first of values) {
    for (const second of values) {
      const draws = [first, second];
      const points = randomTriangle(BOX, () => draws.shift());
      const wedges = cornerWedges(points);
      close(wedges.reduce((sum, wedge) => sum + wedge.sweep, 0), Math.PI, 'sum of the corners');
      for (const wedge of wedges) assert.ok(degrees(wedge.sweep) > SMALLEST_ANGLE_DEGREES - 1e-6, `corner of ${degrees(wedge.sweep)}`);
      for (const { x, y } of points) {
        assert.ok(x >= BOX.x - 1e-6 && x <= BOX.x + BOX.width + 1e-6, `x ${x}`);
        assert.ok(y >= BOX.y - 1e-6 && y <= BOX.y + BOX.height + 1e-6, `y ${y}`);
      }
    }
  }
});

test('lined up, the wedges share one point and fill the half turn above the line with no gap or overlap', () => {
  const home = cornerWedges([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: -3 }]);
  const lined = lineUpWedges(home, { x: 10, y: 10 });
  close(lined[0].start, Math.PI, 'starts along the line to the left');
  for (let index = 1; index < 3; index += 1) close(lined[index].start, lined[index - 1].start + lined[index - 1].sweep, 'no gap');
  close(lined[2].start + lined[2].sweep, 2 * Math.PI, 'ends along the line to the right');
  for (const wedge of lined) assert.deepEqual(wedge.apex, { x: 10, y: 10 });
});

test('a wedge part of the way keeps its size, starts where it was and ends where it is going', () => {
  const home = cornerWedges([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 1, y: -3 }]);
  const lined = lineUpWedges(home, { x: 2, y: 5 });
  for (let index = 0; index < 3; index += 1) {
    assert.equal(wedgePath(wedgeBetween(home[index], lined[index], 0), 20), wedgePath(home[index], 20));
    assert.equal(wedgePath(wedgeBetween(home[index], lined[index], 1), 20), wedgePath(lined[index], 20));
    close(wedgeBetween(home[index], lined[index], 0.5).sweep, home[index].sweep, 'size');
  }
});
