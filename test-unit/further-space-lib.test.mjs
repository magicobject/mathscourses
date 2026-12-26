// Checks for src/book/further/space-lib.mjs: each drawing is where its three coordinates say, by the drawing rule of the A-level figures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scene, finish, r, project } from '../src/book/alevel/figures/vectors-3d.mjs';
import { circlePoint, shadeFace, axisInFace, faintLines, turn, equalMarks, squareCorner, words } from '../src/book/further/space-lib.mjs';

const near = (a, b, tolerance = 0.02) => Math.abs(a - b) <= tolerance;
const draw = (calls) => {
  const st = scene('space', { axes: { x: 2, y: 2, z: 2 } });
  calls(st);
  return { svg: finish(st, { title: 'A test', desc: 'A test' }), st };
};
const pointsIn = (text) => text.split(' ').map((pair) => pair.split(',').map(Number));

test('a circle in space keeps its radius and turns from the first direction to the second', () => {
  const circle = { centre: r(1, 2, 3), u: r(0, 1, 0), v: r(0, 0, 1), radius: 2 };
  assert.deepEqual(circlePoint(circle, 0), [1, 4, 3]);
  circlePoint(circle, Math.PI / 2).forEach((value, axis) => assert.ok(near(value, [1, 2, 5][axis], 1e-9)));
  const point = circlePoint(circle, 0.7);
  assert.ok(near(Math.hypot(point[0] - 1, point[1] - 2, point[2] - 3), 2, 1e-9));
});

test('a shaded face is drawn at its corners, and may lie below or behind the axes', () => {
  const corners = [r(0, 0, -2), r(2, 0, -2), r(2, -1, -2), r(0, -1, -2)];
  const { svg, st } = draw((picture) => shadeFace(picture, { name: 'low', corners }));
  const drawn = pointsIn(/<polygon class="shade" data-face="low" data-corners="[^"]*" points="([^"]*)"/.exec(svg)[1]);
  const [originX, originY] = st.px([0, 0, 0]);
  drawn.forEach(([x, y], index) => {
    const [across, up] = project(corners[index]);
    assert.ok(near(x, originX + st.unit * across) && near(y, originY - st.unit * up));
    assert.ok(x >= 0 && x <= st.width && y >= 0 && y <= st.height, 'inside the picture');
  });
});

test('a curved arrow ends at its last point, and its head points the way it turns', () => {
  const { svg, st } = draw((picture) => turn(picture, { name: 'z', centre: r(0, 0, 0), u: r(1, 0, 0), v: r(0, 1, 0), radius: 1, from: 0, to: Math.PI / 2, head: 16 }));
  const group = svg.slice(svg.indexOf('<g data-turn="z"'));
  const [tip, left, right] = pointsIn(/<polygon class="arrowhead" points="([^"]*)"/.exec(group)[1]);
  const end = st.px([0, 1, 0]);
  assert.ok(near(tip[0], end[0]) && near(tip[1], end[1]));
  assert.ok((left[0] + right[0]) / 2 < tip[0], 'from the x-axis, on the left, to the y-axis, on the right');
  assert.match(group, /^<g data-turn="z" data-start="1,0,0"/);
});

test('equal marks cross the middle of their segment at right angles, two on each', () => {
  const [from, to] = [r(0, 0, 0), r(1, 2, 1)];
  const { svg, st } = draw((picture) => equalMarks(picture, { name: 'half', from, to }));
  const start = svg.indexOf('<g data-equal="half"');
  const group = svg.slice(start, svg.indexOf('</g>', start));
  const strokes = [...group.matchAll(/x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"/g)].map((found) => found.slice(1).map(Number));
  assert.equal(strokes.length, 2);
  const [a, b] = [st.px(from), st.px(to)];
  for (const [x1, y1, x2, y2] of strokes) assert.ok(Math.abs((x2 - x1) * (b[0] - a[0]) + (y2 - y1) * (b[1] - a[1])) < 5);
  const middle = [0, 1].map((axis) => strokes.reduce((total, stroke) => total + stroke[axis] + stroke[axis + 2], 0) / 4);
  assert.ok(near(middle[0], (a[0] + b[0]) / 2) && near(middle[1], (a[1] + b[1]) / 2));
});

test('an axis in a face is drawn again over it, with a tick at each whole unit', () => {
  const { svg, st } = draw((picture) => { shadeFace(picture, { name: 'flat', corners: [r(0, 0, 0), r(2.5, 0, 0), r(2.5, 2, 0), r(0, 2, 0)] }); axisInFace(picture, { name: 'x', end: r(2.5, 0, 0) }); });
  const start = svg.indexOf('<g data-axis-in-face="x"');
  assert.ok(start > svg.indexOf('data-face="flat"'), 'on top of the face');
  const group = svg.slice(start, svg.indexOf('</g>', start));
  const lines = [...group.matchAll(/x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"/g)].map((found) => found.slice(1).map(Number));
  assert.equal(lines.length, 3);
  [1, 2].forEach((unit) => { const [x, y] = st.px(r(unit, 0, 0)); const [x1, y1, x2, y2] = lines[unit]; assert.ok(near((x1 + x2) / 2, x) && near((y1 + y2) / 2, y), `tick ${unit}`); });
});

test('a square corner, faint lines and a label put by hand are drawn where they are told', () => {
  const { svg, st } = draw((picture) => {
    squareCorner(picture, { name: 'right', corner: r(0, 1, 0), u: r(1, 0, 0), v: r(0, 0, 1), size: 0.5 });
    faintLines(picture, { name: 'grid', lines: [[r(0, 0, 0), r(0, 2, 2)]] });
    words(picture, { name: 'note', at: r(0, 2, 2), text: 'note', dx: 10, dy: -6, anchor: 'start' });
  });
  assert.match(svg, /data-square="right" data-corners="0\.5,1,0 0\.5,1,0\.5 0,1,0\.5"/);
  assert.match(svg, /class="guide-dot" data-faint="grid" data-from="0,0,0" data-to="0,2,2"/);
  const [x, y] = st.px([0, 2, 2]);
  const placed = /data-for="note" x="([^"]*)" y="([^"]*)"/.exec(svg).slice(1).map(Number);
  assert.ok(near(placed[0], x + 10) && near(placed[1], y - 6));
});
