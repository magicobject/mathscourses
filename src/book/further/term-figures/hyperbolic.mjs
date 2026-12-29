// Pictures for the Further Pure hyperbolic glossary (fp-hyperbolic): { '<term id>': '<svg ...>' }. Keys are ids of terms in
// ../glossary/hyperbolic.mjs. Every graph is drawn from its function, so a picture cannot disagree with its equation.
// Greek letters are built from character codes so the source stays plain ASCII.
import { graph, equal, opts } from '../../alevel/term-figures/draw.mjs';
import { withoutOriginLabel, unlabelledMinusOne } from './tick-labels.mjs';

const sinh = Math.sinh;
const cosh = Math.cosh;
const tanh = Math.tanh;
const arsinh = Math.asinh;
const arcosh = Math.acosh;
const artanh = Math.atanh;

function hyperbolicFunctions() {
  const p = graph({ xmin: -3, xmax: 3, ymin: -3, ymax: 4, xstep: 1, ystep: 1, height: 380, });
  p.curve(cosh, { cls: 'curve' });
  p.curve(sinh, { cls: 'curve-b' });
  p.curve(tanh, { cls: 'curve-c' });
  p.text(1.65, 3.6, 'cosh x', { cls: 'alt', anchor: 'end' });
  p.text(-1.6, -2.1, 'sinh x', { anchor: 'end' });
  p.text(1.9, 0.5, 'tanh x', { cls: 'tangent-t', anchor: 'start', dy: 12 });
  return withoutOriginLabel(p.svg(opts('hyperbolic-functions', 'The graphs of cosh, sinh and tanh',
    'Three curves on one set of axes. The solid curve, cosh x, is a U shape with its lowest point at 0, 1. The dashed curve, sinh x, rises from bottom left to top right through the origin. The dotted red curve, tanh x, also rises through the origin but flattens out near 1 on the right and near minus 1 on the left.')));
}

function hyperbolicSine() {
  const p = graph({ xmin: -2.5, xmax: 2.5, ymin: -7, ymax: 7, xstep: 1, ystep: 2, xtickFormat: unlabelledMinusOne });
  p.curve(sinh);
  p.point(0, 0, { label: 'O', dx: 14, dy: 30 });
  p.text(-2.4, 5, 'y = sinh x', { cls: 'alt', anchor: 'start' });
  return withoutOriginLabel(p.svg(opts('hyperbolic-sine', 'The graph of sinh x',
    'The graph of y equals sinh x. It passes through the origin, always rises from bottom left to top right, and has rotational symmetry about the origin, so it is an odd function. It takes every y value.')));
}

function hyperbolicCosine() {
  const p = graph({ xmin: -2.5, xmax: 2.5, ymin: -1, ymax: 7, xstep: 1, ystep: 1, ytickFormat: (y) => (Math.abs(y) === 1 ? '' : String(y)) }); // the point (0, 1) names the 1
  p.curve(cosh);
  p.hline(1, { cls: 'guide' });
  p.point(0, 1, { label: '(0, 1)', dx: 14, dy: -40 });
  p.text(0.25, 6.1, 'y = cosh x', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('hyperbolic-cosine', 'The graph of cosh x',
    'The graph of y equals cosh x. It is a U shape, symmetric about the y axis, with its lowest point at 0, 1. Its values are never below 1. It is an even function.'));
}

function hyperbolicTangent() {
  const p = graph({ xmin: -4, xmax: 4, ymin: -1.6, ymax: 1.6, xstep: 1, ystep: 1 });
  p.curve(tanh);
  p.hline(1, { cls: 'guide' });
  p.hline(-1, { cls: 'guide' });
  p.text(-3.9, 1, 'y = 1', { anchor: 'start', dy: -12 });
  p.text(3.9, -1, 'y = -1', { anchor: 'end', dy: 30 });
  p.text(1.2, 0.35, 'y = tanh x', { cls: 'alt', anchor: 'start', dy: 6 });
  return withoutOriginLabel(p.svg(opts('hyperbolic-tangent', 'The graph of tanh x',
    'The graph of y equals tanh x. It passes through the origin and rises steadily, but it always stays between the two dashed horizontal lines y equals 1 and y equals minus 1, getting closer to them without reaching them.')));
}

function reciprocalHyperbolicFunctions() {
  const p = graph({ xmin: -3, xmax: 3, ymin: -0.5, ymax: 4, xstep: 1, ystep: 1, ytickFormat: (y) => (y === 1 ? '' : String(y)) }); // both curves run through the 1
  p.curve(cosh, { cls: 'curve-b' });
  p.curve((x) => 1 / cosh(x), { cls: 'curve' });
  p.point(0, 1, { label: '(0, 1)', dx: -4, dy: -40, anchor: 'end' });
  p.text(1.7, 0.35, 'sech x', { cls: 'alt', anchor: 'start', dy: -16 });
  p.text(1.4, 3.4, 'cosh x', { anchor: 'start' });
  return p.svg(opts('reciprocal-hyperbolic-functions', 'The graph of sech x beside cosh x',
    'Two curves that both pass through 0, 1. The dashed U-shaped curve is cosh x. The solid bell-shaped curve is sech x, equal to 1 divided by cosh x, which is highest at 0, 1 and gets closer to the x axis on both sides.'));
}

function hyperbolicIdentity() {
  const p = equal({ xmin: -1.5, xmax: 3.5, cy: 0, height: 420, ticks: false, grid: false, xlabel: 'x', ylabel: 'y' });
  p.parametric((t) => cosh(t), (t) => sinh(t), -1.4, 1.4, { cls: 'curve' });
  const t0 = 0.9;
  p.drop(cosh(t0), sinh(t0));
  p.point(cosh(t0), sinh(t0), { label: '(cosh t, sinh t)', dx: -12, dy: -10, anchor: 'end' });
  p.note(24, 44, 'x^2 - y^2 = 1', { cls: 'big alt' });
  return p.svg(opts('hyperbolic-identity', 'The hyperbola behind cosh squared minus sinh squared equals one',
    'The right-hand branch of the hyperbola x squared minus y squared equals 1. A point on it has coordinates cosh t and sinh t, with dashed lines down to the axes. Because the point is on the hyperbola, cosh squared t minus sinh squared t equals 1.'));
}

function catenary() {
  const a = 1.5;
  const p = graph({ xmin: -3.2, xmax: 3.2, ymin: 0, ymax: 7, xstep: 1, ystep: 1, height: 380 });
  p.curve((x) => a * cosh(x / a), { from: -2.6, to: 2.6 });
  p.line(-2.6, 0, -2.6, a * cosh(2.6 / a), { cls: 'line' });
  p.line(2.6, 0, 2.6, a * cosh(2.6 / a), { cls: 'line' });
  p.point(0, a, { label: '(0, a)', dx: 14, dy: 34 });
  p.text(-3.0, 6.3, 'y = a cosh(x/a)', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('catenary', 'A catenary',
    'A chain hanging freely between two upright posts, drawn as the curve y equals a cosh of x over a. It is symmetric about the y axis and its lowest point is at 0, a.'));
}

function inversePair(id, title, description, forward, inverse, window, { curveFrom, curveTo, forwardFrom, forwardTo, labels, verticals = [], mirrorFrom = window.xmin, dots = [] }) {
  const p = equal({ ...window, ticks: true, grid: true, xstep: 1, ystep: 1 });
  p.line(mirrorFrom, mirrorFrom, window.xmax, window.xmax, { cls: 'guide-dot' });
  for (const x of verticals) p.vline(x, { cls: 'guide' });
  p.curve(forward, { cls: 'curve-b', from: forwardFrom, to: forwardTo });
  p.curve(inverse, { cls: 'curve', from: curveFrom, to: curveTo });
  for (const [x, y] of dots) p.point(x, y);
  for (const [x, y, t, options] of labels) p.text(x, y, t, options);
  return p.svg(opts(id, title, description));
}

function arsinhFigure() {
  return inversePair('arsinh', 'The graph of arsinh x',
    'Two curves that mirror each other in the dotted line y equals x. The dashed curve is y equals sinh x. The solid curve is y equals arsinh x, its inverse. Both pass through the origin and both are defined for every x.',
    sinh, arsinh, { xmin: -4, xmax: 4, cy: 0, xtickFormat: unlabelledMinusOne }, {
      curveFrom: -4, curveTo: 4, forwardFrom: -2.2, forwardTo: 2.2,
      labels: [[3.4, 1.9, 'arsinh x', { cls: 'alt', anchor: 'middle', dy: 36 }], [1.35, 2.7, 'sinh x', { anchor: 'start', dx: -14 }]],
    });
}

function arcoshFigure() {
  return inversePair('arcosh', 'The graph of arcosh x',
    'Two curves that mirror each other in the dotted line y equals x. The dashed curve is the right half of y equals cosh x, starting at 0, 1. The solid curve is y equals arcosh x, its inverse, which starts at 1, 0 and is only defined for x at least 1.',
    cosh, arcosh, { xmin: -1, xmax: 5, cy: 2 }, {
      curveFrom: 1, curveTo: 5, forwardFrom: 0, forwardTo: 2.3, mirrorFrom: 1, dots: [[1, 0]],
      labels: [[3.6, 1.35, 'arcosh x', { cls: 'alt', anchor: 'middle', dy: 36 }], [1.0, 3.5, 'cosh x', { anchor: 'start', dx: 14 }], [1, 0, '(1, 0)', { anchor: 'end', dx: -10, dy: -12 }]],
    });
}

function artanhFigure() {
  return inversePair('artanh', 'The graph of artanh x',
    'Two curves that mirror each other in the dotted line y equals x. The dashed curve is y equals tanh x, which levels off near 1 and minus 1. The solid curve is y equals artanh x, which is only defined for x between minus 1 and 1 and climbs steeply towards the vertical lines x equals 1 and x equals minus 1.',
    tanh, artanh, { xmin: -3, xmax: 3, cy: 0 }, {
      curveFrom: -0.995, curveTo: 0.995, forwardFrom: -3, forwardTo: 3, verticals: [-1, 1], mirrorFrom: -1.3,
      labels: [[-1.15, -1.8, 'artanh x', { cls: 'alt', anchor: 'end' }], [2.2, 0.95, 'tanh x', { anchor: 'middle', dy: -14 }]],
    });
}

function principalValue() {
  const p = graph({ xmin: -2.5, xmax: 2.5, ymin: -2, ymax: 5, xstep: 1, ystep: 1, ytickFormat: (y) => (y < 2 ? '' : String(y)) });
  p.curve(cosh);
  const x0 = Math.log(2);
  p.hline(1.25, { cls: 'guide' });
  for (const side of [-1, 1]) p.line(side * x0, 1.25, side * x0, -0.95, { cls: 'guide-dot' });
  p.point(x0, 1.25).point(-x0, 1.25);
  p.text(1.3, -1.8, 'principal value').text(-1.3, -1.8, 'other solution');
  p.text(1.75, 4.6, 'y = cosh x', { cls: 'alt', anchor: 'end' });
  return withoutOriginLabel(p.svg(opts('principal-value-of-an-inverse-function', 'The principal value of arcosh',
    'The graph of y equals cosh x with a dashed horizontal line across it at height 1.25. The line meets the curve twice, at plus and minus the same number. The positive one, on the right, is the principal value of arcosh. The other is its negative.')));
}

export const FIGS = {
  'hyperbolic-functions': hyperbolicFunctions(),
  'hyperbolic-sine': hyperbolicSine(),
  'hyperbolic-cosine': hyperbolicCosine(),
  'hyperbolic-tangent': hyperbolicTangent(),
  'reciprocal-hyperbolic-functions': reciprocalHyperbolicFunctions(),
  'hyperbolic-identity': hyperbolicIdentity(),
  'catenary': catenary(),
  'arsinh': withoutOriginLabel(arsinhFigure()),
  'arcosh': arcoshFigure(),
  'artanh': withoutOriginLabel(artanhFigure()),
  'principal-value-of-an-inverse-function': principalValue(),
};
