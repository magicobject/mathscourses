// Works out the answers on the Calculus page (src/pages/university/calculus.html) with small steps in place of the rules
// of differentiation, a different route from the algebra on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questionsOf } from './support/ks3-lints.mjs';
import { CLOSE_UP_REACH, HILL_POINT, coolingRate, curvedPath, drinkAfter, hillHeight, hillSlopes, isInStrip, saddleHeight, straightPath } from '../src/book/university/figures/calculus.mjs';
import { PAGE_SOURCES } from './support/university-pages.mjs';

const page = PAGE_SOURCES['calculus.html'];
const answerTo = (words) => {
  const found = questionsOf(page).filter((question) => question.includes(words));
  assert.equal(found.length, 1, `one question says "${words}"`);
  return Number(found[0].match(/data-answers="([^"]*)"/)[1]);
};
const STEP = 1e-4;
const slopeInX = (f) => (x, y) => (f(x + STEP, y) - f(x - STEP, y)) / (2 * STEP);
const slopeInY = (f) => (x, y) => (f(x, y + STEP) - f(x, y - STEP)) / (2 * STEP);
const assertClose = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-5, `${message ?? ''} ${actual} is not ${expected}`);

test('the fog puzzle: every straight path starts by going up, and the curved one goes down', () => {
  const height = (x, y) => (y - x ** 2) * (y - 3 * x ** 2);
  for (let degrees = 0; degrees < 360; degrees += 1) {
    const angle = (degrees * Math.PI) / 180;
    for (const distance of [1e-3, 1e-4]) assert.ok(height(distance * Math.cos(angle), distance * Math.sin(angle)) > 0, `${degrees} degrees`);
  }
  for (const x of [1, 0.5, 0.1, 0.01, -0.3]) assert.ok(height(x, 2 * x ** 2) < 0);
  assert.equal(height(1, 2), answerTo('height of the ground when you reach'));
});

test('the partial derivative at (2, 1), and the two slips', () => {
  const f = (x, y) => x ** 3 * y + 5 * y ** 2;
  assertClose(slopeInX(f)(2, 1), answerTo('at the point (2, 1)'));
  assertClose(slopeInY(f)(2, 1), 18);
  assert.equal(f(2, 1), 13);
});

test('the slopes fit one surface only for this a', () => {
  const fits = (a) => Math.abs(slopeInY((x, y) => 4 * x * y + 1)(3, 2) - slopeInX((x) => a * x ** 2 + 5)(3, 2)) < 1e-6;
  const found = Array.from({ length: 41 }, (_, index) => index / 2 - 10).filter(fits);
  assert.deepEqual(found, [answerTo('What must')]);
  const surface = (x, y) => 2 * x ** 2 * y + x + 5 * y;
  for (const [x, y] of [[0, 0], [1, 2], [-3, 1.5]]) {
    assertClose(slopeInX(surface)(x, y), 4 * x * y + 1);
    assertClose(slopeInY(surface)(x, y), found[0] * x ** 2 + 5);
  }
});

test('only the surface xy goes both up and down from the origin', () => {
  const surfaces = { 'x times y': (x, y) => x * y, 'x&sup2; + y&sup2;': (x, y) => x ** 2 + y ** 2, '&minus;x&sup2; &minus; 3y&sup2;': (x, y) => -(x ** 2) - 3 * y ** 2, 'x&sup2; + 5y&sup2;': (x, y) => x ** 2 + 5 * y ** 2 };
  const saddles = Object.entries(surfaces).filter(([, f]) => {
    const heights = Array.from({ length: 72 }, (_, index) => f(Math.cos((index * Math.PI) / 36), Math.sin((index * Math.PI) / 36)));
    return Math.max(...heights) > 0.1 && Math.min(...heights) < -0.1;
  });
  assert.deepEqual(saddles.map(([name]) => name), ['x times y']);
  for (const name of Object.keys(surfaces)) assert.ok(page.includes(`The surface with height ${name}</li>`), name);
});

test('the cooling drink: the rate at this temperature is a third of the rate at 80', () => {
  const T = answerTo('cooling at 1 degree a minute');
  const k = 3 / (80 - 20);
  assertClose(k * (T - 20), 1);
  assertClose(k * (60 - 20), 2, 'the message for 60');
});

test('the fish settle towards 500, stepping the equation forward', () => {
  let fish = 200;
  assertClose(0.1 * fish * (1 - fish / 500), 12, 'the message for staying at 200');
  for (let step = 0; step < 20000; step += 1) {
    const next = fish + 0.01 * 0.1 * fish * (1 - fish / 500);
    assert.ok(next >= fish && next <= 500);
    fish = next;
  }
  assert.ok(fish > 499.99);
});

test('the area under e to the minus x squared is the square root of pi', () => {
  let area = 0;
  for (let index = -100000; index < 100000; index += 1) area += Math.exp(-(((index + 0.5) * STEP) ** 2)) * STEP;
  assertClose(area, Math.sqrt(Math.PI));
});

test('the saddle in the pictures has the height on the page, and is level at the origin', () => {
  assert.ok(page.includes('{m:f(x, y)=x^2-y^2}'));
  for (const step of [-1, -0.5, 0.5, 1]) {
    assertClose(saddleHeight(step, 0), step ** 2);
    assertClose(saddleHeight(0, step), -(step ** 2));
  }
  assertClose(slopeInX(saddleHeight)(0, 0), 0);
  assertClose(slopeInY(saddleHeight)(0, 0), 0);
});

test('the hidden path stays in the low strip, and close to the origin the straight one is outside it', () => {
  for (let x = 0.001; x <= 1; x += 0.001) assert.ok(isInStrip(x, curvedPath(x)));
  for (let x = 0.001; x <= CLOSE_UP_REACH; x += 0.001) assert.ok(!isInStrip(x, straightPath(x)));
});

test('on the hill picture both slopes are uphill, and the gradient is at right angles to the contour', () => {
  const [x, y] = HILL_POINT;
  const [east, north] = hillSlopes(x, y);
  assertClose(east, slopeInX(hillHeight)(x, y));
  assertClose(north, slopeInY(hillHeight)(x, y));
  assert.ok(east > 0 && north > 0);
  const tinyStep = 1e-4;
  assertClose(hillHeight(x - north * tinyStep, y + east * tinyStep), hillHeight(x, y));
});

test('the curves on the slope field solve the cooling equation of the page', () => {
  assert.ok(page.includes('{m:frac(dT,dt)=-k(T-20)}'));
  assertClose(coolingRate(80), -3);
  for (const start of [95, 58]) {
    const temperature = drinkAfter(start);
    assertClose(temperature(0), start);
    for (const minutes of [1, 20, 50]) assertClose((temperature(minutes + 1e-4) - temperature(minutes - 1e-4)) / 2e-4, coolingRate(temperature(minutes)));
  }
});
