import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import { loadMixedPage, registerMixedStructureTests, derivative, integral, roots, round } from './support/mixed-page';

// Mixed problems: numerical methods and calculus. Every key and slip is recomputed here with the methods the page teaches,
// but written separately: a root scan, a Newton step with a numerical derivative, a trapezium sum, an iteration, Simpson's rule.
const FILE = 'mixed-numerical-calculus.html';
const { expectKeysToBe, expectSlip, question, source } = loadMixedPage(FILE);

registerMixedStructureTests({ file: FILE, heading: 'Mixed problems: numerical methods and calculus', count: 9, exampleQuestions: [], topicLines: 7, mcQuestions: [6], pushQuestions: [9] });

/** One Newton-Raphson step from x0, with the derivative found numerically. */
const newtonStep = (f: (x: number) => number, x0: number) => x0 - f(x0) / derivative(f, x0);
/** The trapezium rule for f from a to b with n equal strips, added up strip by strip. */
function trapezium(f: (x: number) => number, a: number, b: number, n: number): number {
  const h = (b - a) / n;
  let total = 0;
  for (let i = 0; i < n; i += 1) total += ((f(a + i * h) + f(a + (i + 1) * h)) / 2) * h;
  return total;
}

test('1: x^3 - 5x + 1 = 0 has the root 2.128 between 2 and 3', () => {
  const f = (x: number) => x ** 3 - 5 * x + 1;
  expect(f(2) * f(3)).toBeLessThan(0);
  const [root] = roots(f, 2, 3);
  expectKeysToBe(1, root, 3);
  expectSlip(1, '0.202', roots(f, 0, 1)[0], /different root/, 4);
});

test('2: one Newton-Raphson step on x^2 - 7 from 3 gives 8/3', () => {
  const f = (x: number) => x * x - 7;
  expectKeysToBe(2, newtonStep(f, 3));
  expectSlip(2, '10/3', 3 + f(3) / derivative(f, 3), /added it/);
  expectSlip(2, '0', 3 - derivative(f, 3) / f(3), /formula divides f by/);
});

test('3: the trapezium rule with 4 strips for 1/(1 + x^2) from 0 to 1 gives 0.7828', () => {
  const f = (x: number) => 1 / (1 + x * x);
  const estimate = trapezium(f, 0, 1, 4);
  expectKeysToBe(3, estimate, 4);
  expectSlip(3, '0.7854', integral(f, 0, 1), /exact value/);
  const hInFront = 0.25 * (f(0) + 2 * (f(0.25) + f(0.5) + f(0.75)) + f(1)); // h in front of the bracket, not h/2
  expectSlip(3, '1.5656', hInFront, /h\/2|frac\(h, 2\)|h, 2/);
});

test('4: x(n+1) = sqrt(2 x(n) + 3) from 4 gives x2 = 3.104, heading for 3', () => {
  const g = (x: number) => Math.sqrt(2 * x + 3);
  const x1 = g(4);
  const x2 = g(x1);
  expectKeysToBe(4, x2, 3);
  expectSlip(4, '3.317', x1, /x_1/, 3);
  let limit = 4;
  for (let i = 0; i < 100; i += 1) limit = g(limit);
  expectSlip(4, '3', limit, /heading towards/);
});

test('5: the integral of x^(-1/2) from 1 to 4 is 2', () => {
  expectKeysToBe(5, integral((x) => x ** -0.5, 1, 4));
  expectSlip(5, '1', Math.sqrt(4) - Math.sqrt(1), /divide by the new power/); // sqrt(x) without the factor 2
});

test('6: the trapezium rule overestimates the integral of x^(-1/2) from 1 to 4, because the curve is convex', () => {
  const f = (x: number) => x ** -0.5;
  const secondDerivative = (x: number) => (f(x + 1e-3) - 2 * f(x) + f(x - 1e-3)) / 1e-6;
  for (const x of [1, 1.7, 2.5, 3.3, 4]) expect(secondDerivative(x), `x = ${x}`).toBeGreaterThan(0);
  const estimate = trapezium(f, 1, 4, 3);
  expect(estimate).toBeGreaterThan(integral(f, 1, 4));
  const options = [...question(6).block.matchAll(/<li( data-correct| data-why="[^"]*")>([\s\S]*?)<\/li>/g)].map((m) => ({ correct: m[1].trim() === 'data-correct', text: m[2] }));
  expect(options.find((o) => o.correct)!.text).toMatch(/overestimate/);
  expect(options.filter((o) => !o.correct).every((o) => !/^An overestimate/.test(o.text))).toBe(true);
});

test('7: one Newton-Raphson step on x - cos x from 1 gives 0.750', () => {
  const f = (x: number) => x - Math.cos(x);
  expectKeysToBe(7, newtonStep(f, 1), 3);
  expectSlip(7, '1.25', 1 + f(1) / derivative(f, 1), /added it/, 3);
  expectSlip(7, '0.46', f(1), /f\(1\)/, 3);
  // the calculator left in degrees: cos and sin of 1 degree, and the same step
  const degrees = (1 * Math.PI) / 180;
  const inDegrees = 1 - (1 - Math.cos(degrees)) / (1 + Math.sin(degrees));
  expectSlip(7, '1', inDegrees, /calculator was in degrees/, 4);
});

test('8 (challenge): e^x = 3x has the larger root 1.512 and the smaller root 0.619', () => {
  const f = (x: number) => Math.exp(x) - 3 * x;
  const found = roots(f, 0, 3);
  expect(found).toHaveLength(2);
  expectKeysToBe(8, found[1], 3);
  expectSlip(8, '0.619', found[0], /smaller root/, 3);
  let x = 1.5; // the iteration the solution uses
  for (let i = 0; i < 30; i += 1) x = Math.log(3 * x);
  expect(x).toBeCloseTo(found[1], 6);
  // the values the solution prints are the values the iteration gives
  const printed = (name: string) => Number(new RegExp(`${name}=(\\d\\.\\d+)`).exec(source.slice(source.indexOf('Taking logarithms of')))![1]);
  let value = 1.5;
  const values: number[] = [value];
  for (let i = 1; i <= 14; i += 1) { value = Math.log(3 * value); values.push(value); }
  expect(printed('x_1')).toBeCloseTo(round(values[1], 4), 4);
  expect(printed('x_2')).toBeCloseTo(round(values[2], 4), 4);
  expect(printed('x_3')).toBeCloseTo(round(values[3], 4), 4);
  expect(printed('x_\\(11\\)')).toBeCloseTo(round(values[11], 4), 4);
  for (const n of [11, 12, 13]) expect(round(values[n], 3), `x_${n} to 3 decimal places`).toBe(1.512);
});

test('9 (push it): one Newton-Raphson step on sin x from 3 gives 3.14255, closer to pi than 4 times the trapezium estimate of question 3', () => {
  const x1 = newtonStep(Math.sin, 3);
  expectKeysToBe(9, x1, 5);
  expectSlip(9, '2.85745', 3 + Math.sin(3) / derivative(Math.sin, 3), /subtracts/, 5);
  const degrees = (x: number) => Math.sin((x * Math.PI) / 180);
  expectSlip(9, '2.94759', 3 - degrees(3) / Math.cos((3 * Math.PI) / 180), /degrees/, 5); // the calculator in degrees for sin and cos
  // what the solution says about the two roads
  const trapeziumRoad = round(4 * round(trapezium((x) => 1 / (1 + x * x), 0, 1, 4), 4), 4);
  const solution = question(9).solution;
  expect(solution).toContain(`4*0.7828=${trapeziumRoad}`);
  expect(round(Math.PI - trapeziumRoad, 4)).toBe(0.0104);
  expect(round(x1 - Math.PI, 4)).toBe(0.001);
  expect(Math.round((Math.PI - trapeziumRoad) / (x1 - Math.PI))).toBe(11);
  expect(solution).toMatch(/about 0\.0104[\s\S]*about 0\.0010[\s\S]*factor of about 11/);
  expect(Math.abs(newtonStep(Math.sin, x1) - Math.PI)).toBeLessThan(0.5e-8); // "a second step is correct to 8 decimal places"
  // "thousands of strips": 1000 strips are still not enough for 8 decimal places
  expect(Math.abs(4 * trapezium((x) => 1 / (1 + x * x), 0, 1, 1000) - Math.PI)).toBeGreaterThan(0.5e-8);
});

// Brackets on every trig function (spec 3.3, B5). The page source writes each sin, cos, tan, sec, cosec and cot with its
// angle in brackets, so -sin(x) and 1+sin(x) are never misread. Answers and wrong-answer values are not checked here.
test('every sin, cos, tan, sec, cosec and cot on the page takes its angle in brackets', () => {
  const pageSourceWithoutAnswers = source.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect(unbracketedTrigSnippets(pageSourceWithoutAnswers)).toEqual([]);
});
