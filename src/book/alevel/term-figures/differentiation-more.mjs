// More pictures for differentiation glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/differentiation.mjs. Curves and tangents are drawn from their functions with graph() and
// equal(); a tangent is computed from the derivative, never placed by eye.
import { frame, clearGraph as graph, clearEqual as equal, opts, text, rect, seg, ring, arrow, box, TINT, unoutlined } from './draw.mjs';

const E = Math.E;
const PI = Math.PI;

/** A short key line: a sample of a line style, then its meaning (graph coordinates). */
function key(p, x, y, cls, words, { span = 0.45 } = {}) {
  p.line(x, y, x + span, y, { cls });
  p.text(x + span + 0.08, y, words, { cls: 'small', anchor: 'start', dy: 7 });
}

function limitFigure() {
  const f = (x) => x * x;
  const p = graph({ xmin: -0.5, xmax: 4.2, ymin: -2, ymax: 18, xstep: 1, ystep: 2 });
  p.curve(f);
  for (const h of [2, 0.8]) p.line(-0.5, 4 + (4 + h) * -2.5, 4.2, 4 + (4 + h) * 2.2, { cls: 'curve-c' });
  p.line(-0.5, 4 - 4 * 2.5, 4.2, 4 + 4 * 2.2, { cls: 'tangent' });
  p.point(4, f(4)).point(2.8, f(2.8)).point(2, 4);
  p.text(2, 4, 'P', { cls: 'big', dx: 18, dy: 36 });
  key(p, 0.15, 17, 'curve-c', 'h = 2: gradient 6');
  key(p, 0.15, 15.6, 'curve-c', 'h = 0.8: gradient 4.8');
  key(p, 0.15, 14.2, 'tangent', 'tangent: gradient 4');
  return p.svg(opts('limit', 'A limit: chords closing in on a tangent', 'The curve y equals x squared with a fixed point P at (2, 4). Two dotted chords run from P to points further along the curve: one to x equals 4 (gradient 6) and one closer, to x equals 2.8 (gradient 4.8). As the second point comes closer to P, the chord gets closer to the solid tangent at P, whose gradient is 4. That value, 4, is the limit of the chord gradients.'));
}

function derivativeFigure() {
  const f = (x) => x * x;
  const p = graph({ xmin: -1, xmax: 4.5, ymin: -2, ymax: 16, xstep: 1, ystep: 4 });
  p.curve(f);
  p.line(1.2, 9 - 6 * 1.8, 4.2, 9 + 6 * 1.2, { cls: 'tangent' });
  p.line(3, 9, 4, 9, { cls: 'guide' }).line(4, 9, 4, 15, { cls: 'guide' });
  p.point(3, 9, { label: '(3, 9)', dx: -14, dy: 6, anchor: 'end' });
  p.text(3.5, 9, 'across 1', { cls: 'small', dy: 30 }).text(4.05, 12, 'up 6', { cls: 'small', anchor: 'start', dx: 4 });
  p.text(0.3, 14.5, 'y = x^2', { cls: 'alt', anchor: 'start' }).text(0.3, 12.5, 'dy/dx = 2x', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('derivative', 'The derivative is the gradient at each point', 'The curve y equals x squared with its tangent drawn at the point (3, 9). A step of 1 across and 6 up along the tangent shows its gradient is 6, which is what the derivative 2x gives at x equals 3. The derivative gives the gradient of the curve at every point.'));
}

function differentiableFigure() {
  const p = graph({ xmin: -3, xmax: 3, ymin: -1, ymax: 4.4, xstep: 1, ystep: 1, height: 430, bottom: 122 });
  p.curve(Math.abs);
  p.line(-2.8, 2.8, -1.2, 1.2, { cls: 'tangent' }).line(1.2, 1.2, 2.8, 2.8, { cls: 'tangent' });
  p.point(0, 0, { open: true });
  p.note(260, 384, 'a corner: two different', { cls: 'alt small', anchor: 'middle' });
  p.note(260, 414, 'gradients, so no derivative', { cls: 'alt small', anchor: 'middle' });
  p.text(-2.95, 3.75, 'gradient \u22121', { cls: 'small', anchor: 'start' }).text(2.95, 3.75, 'gradient 1', { cls: 'small', anchor: 'end' });
  return p.svg(opts('differentiable', 'Where a function is not differentiable', 'The V-shaped graph of y equals the modulus of x. Away from the origin it is smooth with a single tangent: the left arm has gradient minus 1 and the right arm gradient 1, both shown as short tangents. At the corner, the origin, marked with an open circle, the two sides disagree, so there is no single gradient and the function is not differentiable there.'));
}

function secondDerivativeFigure() {
  const p = graph({ xmin: -2.3, xmax: 2.3, ymin: -5, ymax: 5, xstep: 1, ystep: 1 });
  p.curve((x) => x ** 3 - 3 * x);
  p.point(0, 0, { label: "f'' = 0", dx: 14, dy: -20, anchor: 'start' });
  p.text(-2.2, 3.6, "f'' < 0", { cls: 'alt', anchor: 'start' }).text(-2.2, 2.7, 'bends down', { cls: 'small', anchor: 'start' });
  p.text(2.2, -3.0, "f'' > 0", { cls: 'alt', anchor: 'end' }).text(2.2, -3.9, 'bends up', { cls: 'small', anchor: 'end' });
  return p.svg(opts('second-derivative', 'What the second derivative says about the bend', 'The curve y equals x cubed minus 3x. On the left, where x is negative, the curve bends downwards like the top of a hill, and the second derivative is negative. On the right, where x is positive, it bends upwards like the bottom of a bowl, and the second derivative is positive. At the origin, marked, the second derivative is 0 and the bend changes.'));
}

function inflectionTest() {
  const f = (x) => x ** 4 - 6 * x * x;
  // no numbers up the y-axis: only where the sign changes matters, and the labels need the room
  const p = graph({ xmin: -2.6, xmax: 2.6, ymin: -10, ymax: 10, xstep: 1, ystep: 2, ytickFormat: () => '', height: 430, bottom: 122 });
  p.vline(-1).vline(1);
  p.curve(f);
  p.point(-1, f(-1)).point(1, f(1));
  p.text(-2.0, 7.5, "f'' > 0", { cls: 'alt small' }).text(0.5, 7.5, "f'' < 0", { cls: 'alt small' }).text(2.0, 7.5, "f'' > 0", { cls: 'alt small' });
  p.note(260, 384, 'the sign changes', { cls: 'small', anchor: 'middle' });
  p.note(260, 414, 'at x = \u22121 and x = 1', { cls: 'small', anchor: 'middle' });
  return p.svg(opts('inflection-test', 'Testing for a point of inflection', 'The curve y equals x to the 4 minus 6 x squared with two dashed vertical lines at x equals minus 1 and x equals 1, where the second derivative is 0. The regions are labelled: to the left of minus 1 the second derivative is positive, between the lines it is negative, and to the right of 1 it is positive again. The sign changes at each line, so both marked points are points of inflection.'));
}

function stationaryInflection() {
  const p = graph({ xmin: -2, xmax: 2, ymin: -6, ymax: 6, xstep: 1, ystep: 2 });
  p.curve((x) => x ** 3);
  p.line(-1.6, 0, 1.6, 0, { cls: 'tangent' });
  p.point(0, 0, { label: 'gradient 0', dx: 10, dy: 62, anchor: 'start' });
  p.text(-1.9, 4.6, 'y = x^3', { cls: 'alt', anchor: 'start' });
  p.text(1.95, -3.6, 'keeps rising', { cls: 'small', anchor: 'end' }).text(1.95, -4.8, 'on both sides', { cls: 'small', anchor: 'end' });
  return p.svg(opts('stationary-point-of-inflection', 'A stationary point of inflection', 'The curve y equals x cubed with a flat horizontal tangent drawn at the origin, which is marked and labelled gradient 0. The curve passes through the flat spot and carries on rising on both sides: it does not turn round, as it would at a maximum or minimum.'));
}

function chainRuleFlow() {
  const body = box(50, 100, 70, 62, 'x') + arrow(88, 100, 188, 100) + box(260, 100, 150, 62, '3x + 1', { fill: TINT }) + arrow(338, 100, 400, 100) + box(460, 100, 90, 62, 'y', { fill: TINT })
    + text(138, 58, 'u = 3x + 1', { cls: 'small alt' }) + text(369, 58, 'y = u^5', { cls: 'small alt' })
    + text(138, 168, 'du/dx = 3', { cls: 'alt' }) + text(380, 168, 'dy/du = 5u^4', { cls: 'alt' })
    + seg(40, 200, 480, 200, 'line')
    + text(260, 252, 'dy/dx = dy/du \u00d7 du/dx', { cls: 'big' })
    + text(260, 304, '= 5u^4 \u00d7 3 = 15(3x + 1)^4', { cls: 'alt' });
  return frame('chain-rule', 'The chain rule links two steps', 'A chain of boxes: x goes through the inner step u equals 3x plus 1 and then the outer step y equals u to the 5. Under the arrows are the rates for each step, du by dx equals 3 and dy by du equals 5u to the 4. Multiplying them gives dy by dx equals 15 times 3x plus 1, to the 4.', body, { height: 330 });
}

function innerOuter() {
  const body = rect(60, 40, 400, 230, { fill: TINT, rx: 16 })
    + text(260, 84, 'outer: ( ) ^5', { cls: 'alt' })
    + rect(150, 120, 220, 100, { fill: 'var(--paper)', rx: 12 })
    + text(260, 160, 'inner:', { cls: 'small' }) + text(260, 200, '3x + 1', { cls: 'big' })
    + text(260, 312, 'y = (3x + 1)^5: the inner step happens first', { cls: 'small' });
  return frame('inner-and-outer-function', 'Inner and outer functions', 'A large rounded box labelled outer, to the power 5, with a smaller box inside it labelled inner, 3x plus 1. The picture shows y equals 3x plus 1, all to the power 5: the inner function, 3x plus 1, is worked out first and the outer function, raising to the power 5, is applied to the result.', body, { height: 340 });
}

function productRule() {
  const x0 = 70;
  const y0 = 120;
  const u = 230;
  const v = 150;
  const du = 54;
  const dv = 44;
  const body = rect(x0, y0, u, v, { fill: TINT, rx: 0 }) + text(x0 + u / 2, y0 + v / 2 + 8, 'u v', { cls: 'big alt' })
    + rect(x0 + u, y0, du, v, { fill: 'var(--paper)', rx: 0 }) + rect(x0, y0 - dv, u, dv, { fill: 'var(--paper)', rx: 0 }) + rect(x0 + u, y0 - dv, du, dv, { rx: 0, fill: '#fff' })
    + text(x0 + u / 2, y0 + v + 32, 'u') + text(x0 - 18, y0 + v / 2 + 8, 'v', { anchor: 'end' })
    + text(x0 + u + du / 2, y0 + v + 32, 'du', { cls: 'small' }) + text(x0 - 18, y0 - dv / 2 + 8, 'dv', { cls: 'small', anchor: 'end' })
    + seg(x0 + u + du, y0 + v / 2, 380, y0 + v / 2, 'guide') + text(388, y0 + v / 2 + 8, 'v du', { cls: 'alt', anchor: 'start' })
    + seg(x0 + u / 2, y0 - dv, x0 + u / 2, 50, 'guide') + text(x0 + u / 2, 38, 'u dv', { cls: 'alt' })
    + text(388, y0 - dv / 2 + 8, 'tiny', { cls: 'small', anchor: 'start' })
    + text(260, 352, 'change in u v \u2248 u dv + v du', { cls: 'big' });
  return frame('product-rule', 'Why the product rule has two terms', 'A rectangle of width u and height v, so its area is u times v. A thin strip of width du is added on the right and another of height dv on the top. The right strip has area v du and the top strip has area u dv. The tiny square in the corner is too small to matter. So the change in u v is about u dv plus v du.', body, { height: 376 });
}

function parametricFigure() {
  const p = graph({ xmin: -1, xmax: 7, ymin: -5, ymax: 5, xstep: 1, ystep: 1 });
  p.parametric((t) => t * t, (t) => 2 * t, -2.45, 2.45);
  p.line(0, 1, 3, 4, { cls: 'tangent' });
  p.point(1, 2, { label: 't = 1', dx: 14, dy: 40, anchor: 'start' });
  p.text(4.2, -2.6, 'x = t^2, y = 2t', { cls: 'alt', anchor: 'start' });
  p.text(1.2, 4.6, 'dy/dx = 1/t = 1 here', { cls: 'alt small', anchor: 'start' });
  return p.svg(opts('parametric-differentiation', 'A gradient on a parametric curve', 'The curve drawn from x equals t squared and y equals 2t, a parabola lying on its side. The point where t equals 1, which is (1, 2), is marked and a tangent is drawn there. Its gradient is dy by dx equals 1 over t, which is 1 at this point.'));
}

function connectedRates() {
  const cx = 150;
  const cy = 180;
  const body = ring(cx, cy, 130, { cls: 'curve', fill: TINT }) + ring(cx, cy, 85, { cls: 'guide' }) + ring(cx, cy, 40, { cls: 'guide' })
    + arrow(cx, cy, cx + 130 * Math.cos(0.7), cy - 130 * Math.sin(0.7), { colour: 'red', width: 4 }) + text(cx + 24, cy - 44, 'r', { cls: 'big' })
    + `<circle class="pt" cx="${cx}" cy="${cy}" r="7"/>`
    + text(320, 90, 'the radius grows:', { cls: 'small', anchor: 'start' }) + text(320, 124, 'dr/dt = 2', { cls: 'alt', anchor: 'start' })
    + text(320, 180, 'the area A = \u03c0 r^2', { cls: 'small', anchor: 'start' }) + text(320, 214, 'grows too:', { cls: 'small', anchor: 'start' })
    + text(320, 250, 'dA/dt = 4\u03c0 r', { cls: 'alt', anchor: 'start' });
  return frame('connected-rates-of-change', 'A ripple: connected rates of change', 'Three circles, one inside another, spreading out from a dot at the centre, with an arrow marked r running from the centre to the outer circle. Beside it are the rates: the radius grows at 2, written dr by dt equals 2, and so the area, pi r squared, grows at a rate of 4 pi r, written dA by dt. The two rates are linked by the formula for the area.', body, { height: 340 });
}

function derivativeOfInverse() {
  const p = equal({ xmin: -1.5, xmax: 9.5, cy: 3, xstep: 1, ystep: 1 });
  p.line(-1, -1, 7, 7, { cls: 'guide' });
  p.curve((x) => x * x, { from: 0 });
  p.curve(Math.sqrt, { from: 0, cls: 'curve-b' });
  p.line(1.3, 4 + 4 * (1.3 - 2), 2.7, 4 + 4 * (2.7 - 2), { cls: 'tangent' }).line(2.4, 2 + 0.25 * (2.4 - 4), 7, 2 + 0.25 * 3, { cls: 'tangent' });
  p.point(2, 4).point(4, 2);
  p.text(9.4, 1.3, 'gradient 4 at (2, 4)', { cls: 'small', anchor: 'end' }).text(9.4, 0.6, 'gradient 1/4 at (4, 2)', { cls: 'small', anchor: 'end' });
  p.text(0.3, 6.4, 'y = x^2', { cls: 'alt', anchor: 'start' }).text(9.4, 3.4, 'y = \u221ax', { anchor: 'end' });
  return p.svg(opts('derivative-of-inverse', 'Gradients of a function and its inverse', 'The curves y equals x squared (solid) and its inverse y equals the square root of x (dashed), mirror images in the dotted line y equals x. At the point (2, 4) on the first curve the tangent has gradient 4. At the matching point (4, 2) on the second curve the tangent has gradient one quarter, which is 1 divided by 4.'));
}

function derivativeOfExponential() {
  const p = graph({ xmin: -2, xmax: 2.3, ymin: -1, ymax: 8, xstep: 1, ystep: 1, height: 430, bottom: 122 });
  p.curve(Math.exp);
  p.line(-1, 1 + 1 * -1, 1.2, 1 + 1 * 1.2, { cls: 'tangent' });
  p.line(0.2, E + E * (0.2 - 1), 1.9, E + E * 0.9, { cls: 'tangent' });
  p.point(0, 1).point(1, E);
  p.text(-1.9, 7.4, 'y = e^x', { cls: 'alt', anchor: 'start' });
  p.note(260, 384, '(0, 1): gradient 1', { cls: 'small', anchor: 'middle' });
  p.note(260, 414, '(1, e): gradient e', { cls: 'small', anchor: 'middle' });
  return p.svg(opts('derivative-of-exponential', 'e to the x has gradient equal to its height', 'The curve y equals e to the x with tangents drawn at two points. At (0, 1) the height is 1 and the tangent has gradient 1. At (1, e), a height of about 2.72, the tangent has gradient e, the same number. For this curve the gradient is always equal to the height, so its derivative is itself.'));
}

function derivativeOfAToTheX() {
  // 1 is left off the y-axis: all three curves and the tangent cross it there
  const p = graph({ xmin: -2, xmax: 2, ymin: -1, ymax: 6, xstep: 1, ystep: 1, height: 520, bottom: 170, ytickFormat: (v) => (v === 1 ? '' : String(v).replace('-', '\u2212')) });
  p.curve((x) => 3 ** x, { cls: 'curve-c' });
  p.curve(Math.exp, { cls: 'curve-b' });
  p.curve((x) => 2 ** x);
  const slope = Math.LN2;
  p.line(-1.2, 1 - 1.2 * slope, 1.6, 1 + 1.6 * slope, { cls: 'tangent' });
  p.point(0, 1).text(0.22, 0.3, '(0, 1)', { cls: 'small', anchor: 'start' });
  // the key and the note are under the graph, clear of the curves
  const sample = (px, cls, words) => {
    p.raw(`<line class="${cls}" x1="${px}" y1="382" x2="${px + 40}" y2="382"/>`);
    p.note(px + 50, 390, words);
  };
  sample(80, 'curve-c', '3^x');
  sample(220, 'curve-b', 'e^x');
  sample(360, 'curve', '2^x');
  p.note(260, 438, 'gradient at (0, 1) of a^x is ln a;', { anchor: 'middle' });
  p.note(260, 478, 'ln 2 \u2248 0.69 here', { cls: 'alt', anchor: 'middle' });
  return unoutlined(p.svg(opts('derivative-of-a-to-the-x', 'The gradient of a to the x at x = 0 is ln a', 'The curves y equals 2 to the x (solid), y equals e to the x (dashed) and y equals 3 to the x (dotted), all passing through the point (0, 1). A tangent to the solid curve at that point is drawn, with gradient the natural logarithm of 2, about 0.69. The note says that at (0, 1) the gradient of a to the x is the natural logarithm of a.')));
}

function derivativeOfLn() {
  const p = graph({ xmin: -1, xmax: 6, ymin: -3, ymax: 3, xstep: 1, ystep: 1 });
  p.curve(Math.log, { from: 0.01 });
  const a = 2;
  p.line(0.4, Math.log(a) + (0.4 - a) / a, 5.2, Math.log(a) + (5.2 - a) / a, { cls: 'tangent' });
  p.point(a, Math.log(a));
  p.text(0.4, 1.9, 'gradient 1/2', { cls: 'small', anchor: 'start' });
  p.text(5.9, -2.4, 'gradient of ln x is 1/x', { cls: 'alt', anchor: 'end' });
  p.text(4.4, 2.3, 'y = ln x', { cls: 'alt' });
  return p.svg(opts('derivative-of-ln', 'The gradient of ln x is 1 over x', 'The curve y equals ln x, which rises steeply near x equals 0 and then more and more gently. A tangent is drawn at the marked point where x equals 2. Its gradient is one half, which is 1 over x at that point. Further right the curve is flatter, matching a smaller 1 over x.'));
}

const piLabel = (x) => {
  const k = Math.round(x / (PI / 2));
  if (k === 0) return '0';
  const a = Math.abs(k);
  const sign = k < 0 ? '\u2212' : '';
  if (a % 2 === 0) return `${sign}${a / 2 === 1 ? '' : a / 2}\u03c0`;
  return `${sign}${a === 1 ? '' : a}\u03c0/2`;
};

function derivativeOfSine() {
  const p = graph({ xmin: -0.6, xmax: 2 * PI + 0.6, ymin: -1.5, ymax: 1.5, xstep: PI / 2, ystep: 0.5, xtickFormat: piLabel });
  const a = PI / 3;
  p.curve(Math.sin, { from: 0, to: 2 * PI });
  p.curve(Math.cos, { from: 0, to: 2 * PI, cls: 'curve-b' });
  p.line(a - 0.9, Math.sin(a) - 0.9 * Math.cos(a), a + 0.9, Math.sin(a) + 0.9 * Math.cos(a), { cls: 'tangent' });
  p.line(a, Math.sin(a), a, Math.cos(a), { cls: 'guide' });
  p.point(a, Math.sin(a)).point(a, Math.cos(a));
  p.text(1.57, 1.3, 'sin(x)', { cls: 'alt' }).text(5.9, 1.3, 'cos(x) (dashed)', { cls: 'small' }).text(PI, -1.3, 'gradient of sin(x) = cos(x)', { cls: 'small' });
  return p.svg(opts('derivative-of-sine-cosine', 'The gradient of sin(x) is cos(x)', 'The solid curve is y equals sin(x) and the dashed curve is y equals cos(x), for x from 0 to 2 pi. At x equals pi over 3 a tangent is drawn on the sine curve, and a dotted line links the point on the sine curve to the point on the cosine curve above the same x. The height of the cosine curve there, one half, equals the gradient of the tangent on the sine curve.'));
}

function derivativeOfTan() {
  // The curve runs under the axis where -0.5 would be printed, so that number goes above it.
  const q = graph({ xmin: -1.6, xmax: 1.6, ymin: -4, ymax: 4, xstep: 0.5, ystep: 1, xtickFormat: (v) => (v === -0.5 ? '' : String(v).replace('-', '\u2212')) });
  q.text(-0.5, 0, '-0.5', { cls: 'small', dy: -16 });
  const a = PI / 4;
  q.curve(Math.tan, { samples: 600 });
  q.line(a - 0.7, 1 - 2 * 0.7, a + 0.7, 1 + 2 * 0.7, { cls: 'tangent' });
  q.point(a, 1);
  q.text(1.03, 0.68, 'gradient 2', { cls: 'small tangent-t', anchor: 'start' });
  q.text(-1.5, 3.3, 'y = tan(x)', { cls: 'alt', anchor: 'start' });
  q.text(0, -3.2, 'gradient = sec\u00b2(x)', { cls: 'small', anchor: 'start', dx: 22 });
  return q.svg(opts('derivative-of-tan', 'The gradient of tan(x) is sec squared x', 'The curve y equals tan(x) for x from minus 1.6 to 1.6 radians, with a tangent at the marked point where x equals pi over 4 and y equals 1. The tangent has gradient 2, which is sec squared of pi over 4. The curve gets steeper and steeper towards the vertical gaps at either side.'));
}

export const FIGS = {
  limit: limitFigure(),
  derivative: derivativeFigure(),
  differentiable: differentiableFigure(),
  'second-derivative': secondDerivativeFigure(),
  'inflection-test': inflectionTest(),
  'stationary-point-of-inflection': stationaryInflection(),
  'chain-rule': chainRuleFlow(),
  'inner-and-outer-function': innerOuter(),
  'product-rule': productRule(),
  'parametric-differentiation': parametricFigure(),
  'connected-rates-of-change': connectedRates(),
  'derivative-of-inverse': derivativeOfInverse(),
  'derivative-of-exponential': derivativeOfExponential(),
  'derivative-of-a-to-the-x': derivativeOfAToTheX(),
  'derivative-of-ln': derivativeOfLn(),
  'derivative-of-sine-cosine': derivativeOfSine(),
  'derivative-of-tan': derivativeOfTan(),
};
