import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { loadMixedPage, registerMixedStructureTests, roots, PI, integral } from './support/mixed-page';

// Mixed problems: vectors and geometry. Every key and slip is recomputed from the coordinates in the question
// (distances from components, tangent points found from a right angle, a root scan for the line and circle).
const FILE = 'mixed-vectors-geometry.html';
const { expectKeysToBe, expectSlip, expectListKeys, expectSlipList, question } = loadMixedPage(FILE);

registerMixedStructureTests({ file: FILE, heading: 'Mixed problems: vectors and geometry', count: 10, exampleQuestions: [2, 3, 9], topicLines: 6, pushQuestions: [10] });

type Point3 = [number, number, number];
const length = (...parts: number[]) => Math.hypot(...parts);
const minus = (a: Point3, b: Point3): Point3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

test('1: A(1, 2, 3) and B(4, -2, 15) are 13 apart', () => {
  const change = minus([4, -2, 15], [1, 2, 3]);
  expectKeysToBe(1, length(...change));
  expectSlip(1, '169', change.reduce((total, c) => total + c * c, 0), /square root/);
});

test('2: P with AP:PB = 1:3 on A(1, 2, 3), B(9, -6, 11) has OP = sqrt(34)', () => {
  const A: Point3 = [1, 2, 3];
  const B: Point3 = [9, -6, 11];
  const pointAt = (fraction: number) => A.map((a, i) => a + fraction * (B[i] - a)) as Point3;
  expect(pointAt(1 / 4)).toEqual([3, 0, 5]); // one part in four of the way
  expectKeysToBe(2, length(...pointAt(1 / 4)));
  expectSlip(2, 'sqrt(146)', length(...pointAt(3 / 4)), /ratio 3:1/);
});

test('3: the tangent from P(9, 6) to x^2 + y^2 - 6x + 4y - 12 = 0 has length 5 sqrt(3)', () => {
  const centre = [3, -2];
  const radius = Math.sqrt(centre[0] ** 2 + centre[1] ** 2 + 12); // from x^2 + y^2 - 6x + 4y - 12 = 0 completed to a square
  expect(radius).toBe(5);
  const P = [9, 6];
  // The contact points T are where the radius CT is at right angles to PT. Found by scanning the angle round the circle.
  const rightAngle = (theta: number) => {
    const T = [centre[0] + radius * Math.cos(theta), centre[1] + radius * Math.sin(theta)];
    return (T[0] - P[0]) * (T[0] - centre[0]) + (T[1] - P[1]) * (T[1] - centre[1]);
  };
  const angles = roots(rightAngle, 0, 2 * PI);
  expect(angles).toHaveLength(2);
  const lengths = angles.map((theta) => Math.hypot(centre[0] + radius * Math.cos(theta) - P[0], centre[1] + radius * Math.sin(theta) - P[1]));
  expect(lengths[0]).toBeCloseTo(lengths[1], 6);
  expectKeysToBe(3, lengths[0]);
  const toCentre = Math.hypot(P[0] - centre[0], P[1] - centre[1]);
  expectSlip(3, '10', toCentre, /distance from P to the centre/);
  expectSlip(3, '5sqrt(5)', Math.sqrt(toCentre ** 2 + radius ** 2), /Pythagoras/);
});

test('4: y = 2x + k touches x^2 + y^2 = 5 for k = 5 (or -5)', () => {
  // The line touches the circle when its distance from the centre (the origin) equals the radius.
  const distanceMinusRadius = (k: number) => Math.abs(k) / Math.hypot(2, -1) - Math.sqrt(5);
  const both = roots(distanceMinusRadius, -20, 20);
  expect(both).toHaveLength(2);
  const k = both.find((v) => v > 0)!;
  expectKeysToBe(4, k);
  expectSlip(4, '-5', both.find((v) => v < 0)!, /k is positive/);
  expectSlip(4, '25', k * k, /k\^2/);
});

test('5: BC in the triangle with AB = 7, AC = 9 and angle 40 degrees is 5.79', () => {
  const angle = (40 * PI) / 180;
  const B = [7, 0];
  const C = [9 * Math.cos(angle), 9 * Math.sin(angle)]; // A at the origin, so BC is read from coordinates
  const BC = Math.hypot(C[0] - B[0], C[1] - B[1]);
  expectKeysToBe(5, BC, 2);
  const inRadians = Math.sqrt(7 ** 2 + 9 ** 2 - 2 * 7 * 9 * Math.cos(40)); // the calculator left in radians
  expectSlip(5, '14.6', inRadians, /radians/, 3);
  expectSlip(5, '33.5', BC ** 2, /square root/, 3);
});

test('6: the perpendicular bisector of A(-1, 3) and B(5, 1) meets the y-axis at -4', () => {
  // A point (0, y) on the bisector is as far from A as from B.
  const equalDistance = (y: number) => Math.hypot(0 - -1, y - 3) - Math.hypot(0 - 5, y - 1);
  const [c] = roots(equalDistance, -50, 50);
  expectKeysToBe(6, c);
  expectSlip(6, '2', (3 + 1) / 2, /y-coordinate of the midpoint/);
  const gradientAB = (1 - 3) / (5 - -1);
  const wrongGradient = 1 / gradientAB; // the reciprocal taken without the change of sign
  expectSlip(6, '8', 2 + wrongGradient * (0 - 2), /negative reciprocal|reciprocal of the gradient of AB/);
  expect(2 + (-1 / gradientAB) * (0 - 2)).toBeCloseTo(c, 6);
});

test('7: A(2, 1, -1), B(4, 5, 3) and C(6, 9, k) are on a line when k = 7', () => {
  const AB = [2, 4, 4];
  const parallelGap = (k: number) => { const AC = [4, 8, k + 1]; return AC[2] * AB[0] - AC[0] * AB[2]; }; // AC x AB, third component
  const [k] = roots(parallelGap, -50, 50);
  expectKeysToBe(7, k);
  const alsoNeeded = [4, 8, 4 * 2].map((v, i) => v / AB[i]);
  expect(alsoNeeded).toEqual([2, 2, 2]);
  expectSlip(7, '8', roots((t) => t * AB[0] - 4 * AB[2], -50, 50)[0], /negative/); // z-component of AC taken as k instead of k + 1
});

test('8: the segment of a sector with radius 10 and angle 1.2 radians has area 13.4', () => {
  const radius = 10;
  const angle = 1.2;
  // Centre at the origin, the chord at x = r cos(angle/2); the segment is between the chord and the arc, for y from -h to h.
  const halfChord = radius * Math.sin(angle / 2);
  const segment = integral((y) => Math.sqrt(radius * radius - y * y) - radius * Math.cos(angle / 2), -halfChord, halfChord);
  expectKeysToBe(8, segment, 1);
  const sector = 0.5 * radius * radius * angle;
  expectSlip(8, '60', sector, /whole sector/);
  const inDegrees = sector - 0.5 * radius * radius * Math.sin((angle * PI) / 180); // sin of 1.2 degrees, not 1.2 radians
  expectSlip(8, '59.0', inDegrees, /calculator was in degrees/, 1);
});

test('8: the picture draws the radii, angle and chord of the question, and gives no area', async () => {
  const { FIGURES, SECTOR } = await import('../src/book/alevel/figures/mixed-vectors-geometry.mjs');
  const svg = (FIGURES as Record<string, () => string>)['mixed-vectors-geometry-q-sector']();
  expect(SECTOR).toEqual({ radius: 10, angle: 1.2 });
  // the shaded polygon is the segment: its area in pixels, turned back into square centimetres by the drawn radius OA
  const corners = /<polygon class="shade" points="([^"]*)"/.exec(svg)![1].split(' ').map((c) => c.split(',').map(Number));
  const twice = corners.reduce((total, [x, y], i) => { const [nx, ny] = corners[(i + 1) % corners.length]; return total + x * ny - nx * y; }, 0);
  const [ox, oy, ax] = /<line class="line" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)"/.exec(svg)!.slice(1).map(Number);
  const perCm = (ax - ox) / 10;
  expect(oy).toBeGreaterThan(0);
  expect(Math.abs(twice) / 2 / perCm ** 2).toBeCloseTo(50 * (1.2 - Math.sin(1.2)), 1);
  for (const label of ['10 cm', '1.2 rad', 'segment']) expect(svg).toContain(`>${label}</text>`);
  for (const words of svg.match(/>[^<>]+</g) ?? []) expect(words).not.toMatch(/13\.4|46\.6|\b60\b|area/i);
  expect(readFileSync(join(__dirname, '..', 'src', 'pages', 'courses', 'a-level', FILE), 'utf8')).toContain('{fig:mixed-vectors-geometry-q-sector}');
});

test('9 (challenge): y = x meets the circle with centre (3, 4) and radius 5 at points 7 sqrt(2) apart', () => {
  const found = roots((x) => (x - 3) ** 2 + (x - 4) ** 2 - 25, -20, 20);
  expect(found).toHaveLength(2);
  const distance = Math.hypot(found[1] - found[0], found[1] - found[0]);
  expectKeysToBe(9, distance);
  expectSlip(9, '7', found[1] - found[0], /x-coordinates only/);
  expectSlip(9, '98', distance ** 2, /square of the distance/);
});

test('10 (push it): P on the y-axis sees A(-1, 0) and B(9, 0) at a right angle when y = -3 or 3', () => {
  const A = [-1, 0];
  const B = [9, 0];
  // PA and PB are at right angles when (A - P).(B - P) = 0, a test the page does not use
  const rightAngle = (y: number) => (A[0] - 0) * (B[0] - 0) + (A[1] - y) * (B[1] - y);
  const found = roots(rightAngle, -20, 20);
  expect(found).toHaveLength(2);
  expectListKeys(10, found);
  expectSlipList(10, '3', [Math.max(...found)], /one of them/);
  const radius = Math.hypot(B[0] - A[0], B[1] - A[1]) / 2;
  expectSlipList(10, '-5 or 5', [-radius, radius], /radius of the circle/);
  // y^2 typed in place of y: every number in the entry is 9 or -9
  const squared = question(10).wrongs.find((w) => w.values.includes('9'))!;
  for (const form of squared.values) for (const part of form.split(' or ')) expect(Math.abs(Number(part))).toBeCloseTo(found[1] ** 2, 6);
  expect(squared.text).toMatch(/square root/);
  // the second way: the circle with diameter AB meets the y-axis at the same points
  const centre = [(A[0] + B[0]) / 2, 0];
  for (const y of found) expect(Math.hypot(0 - centre[0], y - centre[1])).toBeCloseTo(radius, 6);
});
