// Works out the answers on the Mechanics page (src/pages/university/mechanics.html) by moving a ball in small steps under
// an inverse square law, a different route from the formula the page proves, and checks the other numbers it quotes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FASTER_SPEEDS, moonFall, placeOnPath } from '../src/book/university/figures/mechanics.mjs';
import { questionsOf } from './support/ks3-lints.mjs';
import { PAGE_SOURCES } from './support/university-pages.mjs';

const questions = questionsOf(PAGE_SOURCES['mechanics.html']);
const answerTo = (words) => {
  const found = questions.filter((question) => question.includes(words));
  assert.equal(found.length, 1, `one question says "${words}"`);
  return Number(found[0].match(/data-answers="([^"]*)"/)[1]);
};

const GRAVITY = 9.8;
const EARTH_RADIUS = 6_400_000;

/** Fires a ball level from the surface and follows it (velocity Verlet). Gives the lowest and highest distance from the centre, and the time to go once round. */
function followBall({ speed, gravity = GRAVITY, radius = EARTH_RADIUS, power = 2, stepSeconds = 0.5, maxSeconds = 20_000 }) {
  const accelerationAt = ([x, y]) => {
    const distance = Math.hypot(x, y);
    const size = gravity * (radius / distance) ** power;
    return [(-size * x) / distance, (-size * y) / distance];
  };
  let position = [0, radius];
  let velocity = [speed, 0];
  let acceleration = accelerationAt(position);
  let [lowest, highest, lapSeconds] = [radius, radius, null];
  for (let seconds = stepSeconds; seconds <= maxSeconds && lapSeconds === null; seconds += stepSeconds) {
    const wasLeft = position[0] < 0;
    position = position.map((value, axis) => value + velocity[axis] * stepSeconds + 0.5 * acceleration[axis] * stepSeconds ** 2);
    const next = accelerationAt(position);
    velocity = velocity.map((value, axis) => value + 0.5 * (acceleration[axis] + next[axis]) * stepSeconds);
    acceleration = next;
    lowest = Math.min(lowest, Math.hypot(...position));
    highest = Math.max(highest, Math.hypot(...position));
    if (wasLeft && position[0] >= 0 && position[1] > 0) lapSeconds = seconds;
  }
  return { lowest, highest, lapSeconds };
}

test('the fast ball falls 4.9 metres in the first second, like the one that is dropped', () => {
  const steps = 100_000;
  let [height, downwardSpeed] = [0, 0];
  for (let step = 0; step < steps; step += 1) { height += downwardSpeed / steps; downwardSpeed += GRAVITY / steps; }
  assert.equal(height.toFixed(3), answerTo('One ball is dropped').toFixed(3));
});

test('the speed for a circle close to the ground: slower hits the ground, faster rises', () => {
  const quoted = answerTo('falling for ever') * 1000;
  assert.ok(followBall({ speed: quoted - 50 }).lowest < EARTH_RADIUS - 10_000);
  assert.ok(followBall({ speed: quoted + 50 }).highest > EARTH_RADIUS + 10_000);
  assert.ok(followBall({ speed: 5000, maxSeconds: 600 }).lowest < EARTH_RADIUS - 100_000);
});

test('once round takes 85 minutes', () => {
  const { lapSeconds, lowest, highest } = followBall({ speed: Math.sqrt(GRAVITY * EARTH_RADIUS) });
  assert.ok(highest - lowest < 100, 'the path is a circle');
  assert.equal(Math.round(lapSeconds / 60), answerTo('once round the Earth'));
});

test('gravity on the small planet keeps a ball at 3000 metres per second in a circle', () => {
  const { lowest, highest } = followBall({ speed: 3000, gravity: answerTo('A small planet has no air'), radius: 2_500_000 });
  assert.ok(highest - lowest < 100, `${lowest} to ${highest}`);
});

test('the fall of the Moon in one second, and the power of the distance that explains it', () => {
  const moonDistance = 384_000_000;
  const angleInOneSecond = (2 * Math.PI) / (27.3 * 24 * 60 * 60);
  const fallMillimetres = 1000 * moonDistance * (1 / Math.cos(angleInOneSecond) - 1); // from the straight line back to the circle
  assert.equal(fallMillimetres.toFixed(2), '1.36');
  assert.equal(moonDistance / EARTH_RADIUS, 60);
  assert.ok(Math.abs(Math.log(4900 / fallMillimetres) / Math.log(60) - answerTo('60 times as far')) < 0.001);
  assert.equal(Math.round(Math.log(4900 / 1.36) / Math.log(60)), answerTo('60 times as far'));
});

test('gravity 400 km up is almost nine tenths of gravity on the ground', () => {
  const share = (EARTH_RADIUS / (EARTH_RADIUS + 400_000)) ** 2;
  assert.ok(share > 0.88 && share < 0.9, String(share));
});

test('a nudged circle comes back under an inverse square, and does not under an inverse cube', () => {
  const circleSpeed = Math.sqrt(GRAVITY * EARTH_RADIUS);
  const nudged = { speed: circleSpeed * 1.001, stepSeconds: 5, maxSeconds: 400_000 };
  assert.ok(followBall(nudged).highest < 1.01 * EARTH_RADIUS);
  assert.ok(followBall({ ...nudged, power: 3 }).highest > 1.01 * EARTH_RADIUS);
  assert.ok(followBall({ ...nudged, speed: circleSpeed * 0.999, power: 3, maxSeconds: 20_000 }).lowest < 0.99 * EARTH_RADIUS);
});

test('in the Moon picture the fall runs from the tangent straight towards the Earth, and ends on the orbit', () => {
  const centre = { x: 0, y: 0 };
  const { start, straightOn, later } = moonFall({ centre, orbitRadius: 100, turnedDegrees: 38 });
  assert.equal(straightOn.y, start.y);
  assert.ok(Math.abs(Math.hypot(later.x, later.y) - 100) < 1e-9);
  assert.ok(Math.abs(straightOn.x * later.y - straightOn.y * later.x) < 1e-9);
  assert.ok(Math.hypot(straightOn.x, straightOn.y) > 100);
});

test('beyond the circle: the picture draws an ellipse with a focus at the centre of the Earth, and a path that leaves', () => {
  const launch = placeOnPath(0, FASTER_SPEEDS.ellipse);
  const farthest = placeOnPath(Math.PI, FASTER_SPEEDS.ellipse);
  const otherFocus = { x: 0, y: launch.y + farthest.y };
  const longAxis = launch.y - farthest.y;
  for (let degrees = 0; degrees < 360; degrees += 7) {
    const { x, y } = placeOnPath((degrees * Math.PI) / 180, FASTER_SPEEDS.ellipse);
    assert.ok(Math.abs(Math.hypot(x, y) + Math.hypot(x - otherFocus.x, y - otherFocus.y) - longAxis) < 1e-9);
  }
  // The same launches followed step by step under an inverse square law, with the launch at distance 1.
  const farthestReached = (speed) => {
    let [x, y, vx, vy, highest] = [0, 1, speed, 0, 1];
    for (let step = 0; step < 40_000; step += 1) {
      const cubed = Math.hypot(x, y) ** 3;
      vx -= (x / cubed) * 0.001; vy -= (y / cubed) * 0.001; x += vx * 0.001; y += vy * 0.001;
      highest = Math.max(highest, Math.hypot(x, y));
    }
    return highest;
  };
  assert.ok(Math.abs(farthestReached(FASTER_SPEEDS.ellipse) - -farthest.y / launch.y) < 0.01);
  assert.ok(FASTER_SPEEDS.open > Math.SQRT2 && farthestReached(FASTER_SPEEDS.open) > 25);
});
