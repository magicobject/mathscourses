// The KS1 corner finder (public/js/ks1-corners.mjs): which shapes, where their corners are, and what it says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SHAPES, cornerPlaces, shapesFrom } from '../public/js/ks1-corners.mjs';
import { MOST_CORNERS, allToolSayings, cornersSaying } from '../public/js/ks1-tool-says.mjs';
import { FLAT } from '../public/js/ks1-shapes.mjs';

test('each shape has a place to tap at every corner, inside the picture and far enough apart for a finger', () => {
  const corners = { circle: 0, triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
  for (const name of Object.keys(FLAT)) {
    const places = cornerPlaces(name);
    assert.equal(places.length, corners[name], name);
    for (const [x, y] of places) assert.ok(x > 0 && x < 100 && y > 0 && y < 100, name);
  }
  for (const name of DEFAULT_SHAPES) for (const [i, a] of cornerPlaces(name).entries()) for (const b of cornerPlaces(name).slice(i + 1)) {
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) / 100 * 240 >= 56, `${name}: two buttons touch in a 240px picture`);
  }
});

test('the page picks the shapes, and a misspelt list falls back to the usual four', () => {
  assert.deepEqual(shapesFrom('hexagon, circle'), ['hexagon', 'circle']);
  assert.deepEqual(shapesFrom('blob'), DEFAULT_SHAPES);
  assert.deepEqual(shapesFrom(undefined), DEFAULT_SHAPES);
});

test('it counts each tap, says when that is all of them, and every line it can say is on the list to record', () => {
  assert.deepEqual(cornersSaying(2, 4), ['2.']);
  assert.deepEqual(cornersSaying(4, 4), ['That is all 4 corners.']);
  assert.deepEqual(cornersSaying(0, 0), ['No corners here.']);
  assert.deepEqual(cornersSaying(5, 4), []);
  const listed = new Set(allToolSayings());
  for (let corners = 3; corners <= MOST_CORNERS; corners += 1) for (let tapped = 0; tapped <= corners; tapped += 1) {
    for (const line of cornersSaying(tapped, corners)) assert.ok(listed.has(line), line);
  }
});
