import { test, expect } from './support/fixtures';
import { loadMixedPage, registerMixedStructureTests, derivative, integral, stationaryPoints, root, rungeKutta, PI } from './support/mixed-page';

// Mixed problems: exponentials and calculus. Every key and every slip is recomputed here from the question's own function
// (numerical differentiation, Simpson's rule, a Runge-Kutta solution of the differential equation), not retyped from the page.
const FILE = 'mixed-exp-calculus.html';
const { expectKeysToBe, expectSlip } = loadMixedPage(FILE);
const E = Math.E;
const ln = Math.log;

registerMixedStructureTests({ file: FILE, heading: 'Mixed problems: exponentials and calculus', count: 10, exampleQuestions: [1, 2, 4, 6, 8], topicLines: 10, pushQuestions: [10] });

test('1: the maximum value of y = x e^(-x) is 1/e', () => {
  const y = (x: number) => x * Math.exp(-x);
  const [x] = stationaryPoints(y, 0, 5);
  expect(x).toBeCloseTo(1, 4);
  expectKeysToBe(1, y(x));
  // e^(-x) differentiated as e^(-x) gives dy/dx = e^(-x)(1 + x), zero at x = -1.
  const wrongSlope = (t: number) => Math.exp(-t) + t * Math.exp(-t);
  expectSlip(1, '-e', y(root(wrongSlope, -3, 0)), /chain rule[\s\S]*factor/);
  expectSlip(1, '1', x, /x-coordinate/);
});

test('2: the integral of x e^x from 0 to ln 2 is 2 ln 2 - 1', () => {
  const value = integral((x) => x * Math.exp(x), 0, ln(2));
  expectKeysToBe(2, value);
  const F = (x: number) => x * Math.exp(x) - Math.exp(x); // an antiderivative, checked below
  expect(derivative(F, 0.7)).toBeCloseTo(0.7 * Math.exp(0.7), 6);
  expectSlip(2, '2ln(2)-2', F(ln(2)), /only the upper limit/);
  const wrongF = (x: number) => x * Math.exp(x) + Math.exp(x); // the new integral added instead of subtracted
  expectSlip(2, '2ln(2)+1', wrongF(ln(2)) - wrongF(0), /added the new integral/);
  expectSlip(2, '2ln(2)-3', F(ln(2)) + F(0), /value at the lower limit[\s\S]*keep its sign/);
});

test('3: dP/dt = 0.05 P with P = 500 reaches 1000 at t = 13.9', () => {
  const population = (t: number) => rungeKutta((_t, p) => 0.05 * p, 0, 500, t, 4000);
  const t = root((s) => population(s) - 1000, 1, 40);
  expectKeysToBe(3, t, 1);
  expectSlip(3, '138.2', ln(1000) / 0.05, /forgot the starting value of 500/); // P = 1000 put into e^(0.05 t) instead of 500 e^(0.05 t)
  expectSlip(3, '0.7', ln(1000 / 500), /divide by 0.05/, 3);
  expectSlip(3, '40', 2 / 0.05, /did not take a logarithm/);
});

test('4: the tangent to y = x^2 ln x at x = e meets the y-axis at -2e^2', () => {
  const f = (x: number) => x * x * ln(x);
  const slope = derivative(f, E);
  expect(slope).toBeCloseTo(3 * E, 5);
  const intercept = (m: number) => f(E) - m * E;
  expectKeysToBe(4, intercept(slope));
  expectSlip(4, '-e^2', intercept(2 * E * ln(E)), /left out a term/); // x^2 * (1/x) missing
  expectSlip(4, '0', intercept(E * E * (1 / E)), /only ln x/); // only ln x differentiated
});

test('5: the minimum value of y = e^(2x) - 8e^x is -16', () => {
  const y = (x: number) => Math.exp(2 * x) - 8 * Math.exp(x);
  const points = stationaryPoints(y, -3, 3);
  expect(points).toHaveLength(1);
  expect(derivative((x) => derivative(y, x, 1e-4), points[0], 1e-3)).toBeGreaterThan(0); // a minimum
  expectKeysToBe(5, y(points[0]));
  const wrongSlope = (x: number) => Math.exp(2 * x) - 8 * Math.exp(x); // e^(2x) differentiated as e^(2x)
  expectSlip(5, '0', y(root(wrongSlope, 0, 4)), /k e\^\(kx\)[\s\S]*factor 2/);
  expectSlip(5, 'ln(4)', points[0], /x-coordinate/);
});

test('6: the integral of x e^(x^2) from 0 to 2 is (e^4 - 1)/2', () => {
  const value = integral((x) => x * Math.exp(x * x), 0, 2);
  expectKeysToBe(6, value);
  expectSlip(6, 'e^4-1', 2 * value, /divide by 2/);
  expectSlip(6, 'e^4/2', Math.exp(4) / 2, /only the upper limit/);
  expectSlip(6, '(e^2-1)/2', integral((x) => x * Math.exp(x * x), 0, Math.SQRT2), /kept the x-limits/); // u still running 0 to 2, so x only to root 2
});

test('7: T = 20 + 60 e^(-0.05 t) falls at 1.82 degrees per minute at t = 10', () => {
  const T = (t: number) => 20 + 60 * Math.exp(-0.05 * t);
  expectKeysToBe(7, -derivative(T, 10), 2);
  expectSlip(7, '36.4', 60 * Math.exp(-0.5), /factor/, 3);
  expectSlip(7, '-1.82', derivative(T, 10), /falling[\s\S]*negative/);
  expectSlip(7, '56.4', T(10), /temperature at 10 minutes/, 3);
});

test('8: y = x e^(-3x) has its point of inflection at x = 2/3', () => {
  const y = (x: number) => x * Math.exp(-3 * x);
  const firstDerivative = (x: number) => derivative(y, x);
  const secondDerivative = (x: number) => derivative(firstDerivative, x);
  const inflection = root(secondDerivative, 0, 3);
  expectKeysToBe(8, inflection);
  expect(secondDerivative(inflection - 0.1) * secondDerivative(inflection + 0.1)).toBeLessThan(0); // the sign changes, so it is a point of inflection
  expectSlip(8, '1/3', root(firstDerivative, 0, 3), /first derivative is zero/);
  const wrongSecond = (x: number) => -Math.exp(-3 * x) + (1 - x) * -Math.exp(-3 * x); // e^(-3x) differentiated as -e^(-3x), twice
  expectSlip(8, '2', root(wrongSecond, 0, 5), /chain rule/);
});

test('9 (challenge): the integral of (ln x)^2 from 1 to e^2 is 2e^2 - 2', () => {
  const value = integral((x) => ln(x) ** 2, 1, E * E);
  expectKeysToBe(9, value);
  const F = (x: number) => x * ln(x) ** 2 - 2 * x * ln(x) + 2 * x;
  expect(derivative(F, 1.9)).toBeCloseTo(ln(1.9) ** 2, 6);
  const secondRoundDropsTheTwo = (x: number) => x * ln(x) ** 2 - (x * ln(x) - x); // the new integral taken as the integral of ln x, not 2 ln x
  expectSlip(9, '3e^2-1', secondRoundDropsTheTwo(E * E) - secondRoundDropsTheTwo(1), /second round of parts[\s\S]*the 2 stays/);
  expectSlip(9, '2e^2', F(E * E), /only the upper limit/);
  expectSlip(9, '2e^2+2', F(E * E) + F(1), /subtraction/);
  expect(PI).toBeGreaterThan(3);
});

test('10 (push it): the integral of e^x (ln x + 1/x) from 1 to 2 is e^2 ln 2', () => {
  const integrand = (x: number) => Math.exp(x) * (ln(x) + 1 / x);
  const value = integral(integrand, 1, 2);
  expectKeysToBe(10, value);
  // the product the solution names really has this derivative, at several points
  for (const x of [1, 1.3, 1.7, 2]) expect(derivative((t) => Math.exp(t) * ln(t), x)).toBeCloseTo(integrand(x), 5);
  expectSlip(10, 'e^2ln(2)-e', E * E * ln(2) - E * 1, /lower limit/); // ln(1) taken as 1
  expectSlip(10, 'e^2ln(2)+e^2/2-e', integrand(2) - integrand(1), /Integrate it first/); // the limits put into the integrand
});
