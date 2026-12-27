import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { loadMixedPage, registerMixedStructureTests, derivative, integral, roots, PI } from './support/mixed-page';
import { unbracketedTrigSnippets } from './support/trig-brackets';

const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'mixed-parametric-calculus.html'), 'utf8');

// Mixed problems: parametric equations and calculus. Every key and slip is recomputed from the parametric equations
// (numerical derivatives in t, Simpson's rule, a scan for stationary points, the area of a polygon round the curve).
const FILE = 'mixed-parametric-calculus.html';
const { expectKeysToBe, expectSlip, expectPairKeys, expectSlipPair } = loadMixedPage(FILE);

registerMixedStructureTests({ file: FILE, heading: 'Mixed problems: parametric equations and calculus', count: 9, exampleQuestions: [7, 8], topicLines: 8, pushQuestions: [9] });

test('1: x = t^2, y = t^3 - 3t has gradient 9/4 at t = 2', () => {
  const x = (t: number) => t * t;
  const y = (t: number) => t ** 3 - 3 * t;
  expectKeysToBe(1, derivative(y, 2) / derivative(x, 2));
  expectSlip(1, '4/9', derivative(x, 2) / derivative(y, 2), /wrong way up/);
  expectSlip(1, '9', derivative(y, 2), /found frac\(dy, dt\)/);
});

test('2: x = 2t + 1, y = t^2 - 3 gives y = (x - 1)^2 / 4 - 3', () => {
  const kFor = (t: number) => ((2 * t + 1 - 1) ** 2) / (t * t - 3 + 3); // (x - 1)^2 / (y + 3)
  for (const t of [0.5, 1, 2.3, -1.7]) expect(kFor(t)).toBeCloseTo(4, 9);
  expectKeysToBe(2, kFor(1));
  expectSlip(2, '2', 2, /whole of[\s\S]*squared/); // t = (x - 1)/2, and only the numerator squared gives (x - 1)^2 / 2
});

test('3: x = 3t^2, y = 2t^3: the tangent at t = 1 meets the y-axis at -1', () => {
  const x = (t: number) => 3 * t * t;
  const y = (t: number) => 2 * t ** 3;
  const m = derivative(y, 1) / derivative(x, 1);
  expect(m).toBeCloseTo(1, 6);
  expectKeysToBe(3, y(1) - m * x(1));
  expectSlip(3, '2', y(1), /y-coordinate of the point of contact/);
  expectSlip(3, '5', y(1) + m * x(1), /sign when you put/);
});

test('4: the area under x = t^2, y = t + 1 from x = 0 to 4 is 28/3', () => {
  const x = (t: number) => t * t;
  const y = (t: number) => t + 1;
  const area = integral((t) => y(t) * derivative(x, t), 0, 2); // x = 4 at t = 2
  expectKeysToBe(4, area);
  expectSlip(4, '4', integral(y, 0, 2), /with respect to t/);
  expectSlip(4, '176/3', integral((t) => y(t) * derivative(x, t), 0, 4), /values of x/); // the x-limits used as t-limits
});

test('5: x^2 + xy + y^2 = 7 has gradient -4/5 at (1, 2)', () => {
  const F = (x: number, y: number) => x * x + x * y + y * y - 7;
  expect(F(1, 2)).toBe(0);
  const fx = (F(1 + 1e-6, 2) - F(1 - 1e-6, 2)) / 2e-6;
  const fy = (F(1, 2 + 1e-6) - F(1, 2 - 1e-6)) / 2e-6;
  expectKeysToBe(5, -fx / fy);
  expectSlip(5, '-2/5', -(2 * 1) / (1 + 2 * 2), /product rule[\s\S]*y itself/); // d/dx of xy taken as x dy/dx
  expectSlip(5, '4/5', fx / fy, /sign/);
});

test('6: x = 2t, y = t^3 - 12t is stationary at t = 2 (t > 0)', () => {
  const y = (t: number) => t ** 3 - 12 * t;
  const found = roots((t) => derivative(y, t), -10, 10);
  expect(found).toHaveLength(2);
  expectKeysToBe(6, found.find((t) => t > 0)!);
  expectSlip(6, '4', found.find((t) => t > 0)! ** 2, /t\^2/);
  expectSlip(6, '-2', found.find((t) => t < 0)!, /positive value/);
});

test('7: x = sin t, y = cos 2t gives y = 1 - 2x^2', () => {
  const x = (t: number) => Math.sin(t);
  const y = (t: number) => Math.cos(2 * t);
  const B = (y(PI / 2) - y(0)) / (x(PI / 2) ** 2 - x(0) ** 2); // from two points
  const A = y(0) - B * x(0) ** 2;
  for (const t of [0.3, 1.1, 2.4, 4]) expect(A + B * x(t) ** 2).toBeCloseTo(y(t), 9);
  expectPairKeys(7, [A, B]);
  expectSlipPair(7, 'A=1,B=-1', [1, -1], /double-angle formula/); // cos 2t = 1 - sin^2 t
  expectSlipPair(7, 'A=-1,B=2', [-1, 2], /double-angle formula/); // the cos^2 form, 2 cos^2 t - 1, put in as 2 sin^2 t - 1
});

test('8 (challenge): x = 3 cos t, y = 2 sin t encloses 6 pi', () => {
  const polygonArea = (from: number, to: number) => { // the shoelace formula on 200000 points round the curve, closed up
    const n = 200000;
    const points = Array.from({ length: n + 1 }, (_, i) => { const t = from + ((to - from) * i) / n; return [3 * Math.cos(t), 2 * Math.sin(t)]; });
    let twice = 0;
    for (let i = 0; i < n; i += 1) twice += points[i][0] * points[i + 1][1] - points[i + 1][0] * points[i][1];
    twice += points[n][0] * points[0][1] - points[0][0] * points[n][1];
    return Math.abs(twice) / 2;
  };
  const whole = polygonArea(0, 2 * PI);
  expectKeysToBe(8, whole);
  expectSlip(8, '3pi', polygonArea(0, PI), /above the x-axis only/);
  expectSlip(8, '12pi', 2 * whole, /integral of sin\^2\(t\)/);
});

test('9 (push it): the tangent to x = 3t, y = 2/t cuts off a triangle of area 12 with the axes, for every t', () => {
  const x = (t: number) => 3 * t;
  const y = (t: number) => 2 / t;
  for (const t of [0.25, 0.5, 1, 2, 7]) {
    const slope = derivative(y, t) / derivative(x, t);
    const xAxis = x(t) - y(t) / slope; // where the tangent has y = 0
    const yAxis = y(t) - slope * x(t); // where the tangent has x = 0
    expectKeysToBe(9, 0.5 * xAxis * yAxis);
    expectSlip(9, '24', xAxis * yAxis, /rectangle[\s\S]*half/);
    expectSlip(9, '6', [0.5 * x(t) * yAxis, 0.5 * xAxis * y(t)], /coordinate of P/);
    // P is the midpoint of the part of the tangent between the axes, as the solution says
    expect(xAxis / 2).toBeCloseTo(x(t), 6);
    expect(yAxis / 2).toBeCloseTo(y(t), 6);
  }
});

// Brackets on every trig function (spec 3.3, B5, docs/specs/improvements/a-level/trig-identities.md). The page source writes
// each sin, cos, tan, sec, cosec and cot with its angle in brackets, so 2 sin(t) cos(t) is never misread.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/mixed-parametric-calculus.mjs');
  const figureText = Object.values(FIGURES as Record<string, () => string>).map((draw) => draw());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

test('the triangle picture sits under question 9, draws the curve and a tangent that touches it at P, and gives no length or area', async () => {
  const { FIGURES, CURVE, AT } = await import('../src/book/alevel/figures/mixed-parametric-calculus.mjs');
  const id = 'mixed-parametric-calculus-q-triangle';
  expect(Object.keys(FIGURES)).toEqual([id]);
  expect(SOURCE).toMatch(new RegExp(`<b>9\\.</b>[^\\n]*</p>\\r?\\n      <figure class="qfig-lg">\\{fig:${id}\\}</figure>`));
  for (const t of [0.5, AT, 2]) expect([CURVE.fx(t), CURVE.fy(t)]).toEqual([3 * t, 2 / t]);
  const svg = (FIGURES as Record<string, () => string>)[id]();
  // the corners of the shaded triangle are the origin and the two places the tangent at P meets the axes: (6t, 0) and (0, 4/t)
  const corners = /<polygon class="shade" points="([^"]*)"/.exec(svg)![1].split(' ').map((pair) => pair.split(',').map(Number));
  const [origin, onX, onY] = corners;
  const unitX = (onX[0] - origin[0]) / (6 * AT);
  const unitY = (origin[1] - onY[1]) / (4 / AT);
  const dot = /<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/.exec(svg)!;
  // P is half way along the sloping side
  expect((+dot[1] - origin[0]) / unitX).toBeCloseTo(3 * AT, 1);
  expect((origin[1] - +dot[2]) / unitY).toBeCloseTo(2 / AT, 1);
  const labels = [...svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
  expect(labels.sort()).toEqual(['O', 'P', 'x', 'x = 3t, y = 2/t', 'y']);
  const words = [...svg.matchAll(/<(title|desc) [^>]*>([^<]*)</g)].map((m) => m[2]).join(' ');
  expect(words).not.toMatch(/\b12\b|\b6t\b|4\/t|midpoint|area/i);
});
