// Glossary pictures: graphs and the pictures that go with them. Keys are glossary term ids.
import { COL, FILL, line, poly, polyline, rect, dot, path, txt, rightMark, arrow, measure, fig, circle, axes, curve, scaleTo } from './lib.mjs';

const PINK = { stroke: COL.pink, w: 4 };
const GUIDE = { stroke: '#6b778a', w: 2, dash: '6 5' };
const MINUS = '&minus;';

/** A straight line y = m x + c drawn across the graph from x = from to x = to. */
const straight = (g, m, c, from, to, o = PINK) => line([g.X(from), g.Y(m * from + c)], [g.X(to), g.Y(m * to + c)], o);
/** A text label with no outline, for use inside shaded areas. */
const note = (x, y, s, color = COL.ink, size = 14, anchor = 'middle') => txt(x, y, s, { color, size, anchor, halo: false });

/** y = (x - 1)^2 - 4 : roots at -1 and 3, lowest point at (1, -4). */
const PARABOLA = (x) => (x - 1) * (x - 1) - 4;
const parabolaGraph = () => {
  const g = axes({ x0: -3, x1: 5, y0: -5, y1: 5, left: 36, right: 290, top: 24, bottom: 182, labels: false, xName: 'x', yName: 'y' });
  return { g, svg: g.svg + curve(PARABOLA, -1.9, 3.9, g.X, g.Y, { stroke: COL.pink, w: 4 }) };
};

/** A row of boxes holding the terms of a sequence, with an arrow label between each pair. */
const sequenceBoxes = (terms, step, { y = 88, color = COL.teal, fill = FILL.blue, boxW = 40, gap = 20 } = {}) => {
  const total = terms.length * boxW + (terms.length - 1) * gap;
  const x0 = (320 - total) / 2;
  let s = '';
  terms.forEach((t, i) => {
    const x = x0 + i * (boxW + gap);
    s += rect(x, y, boxW, 40, { fill, w: 2.5 }) + txt(x + boxW / 2, y + 27, String(t), { size: 18, halo: false });
    if (i < terms.length - 1) s += path(`M${x + boxW / 2} ${y} Q${x + boxW + gap / 2} ${y - 36} ${x + boxW + gap + boxW / 2} ${y}`, { stroke: color, w: 3 }) + txt(x + boxW + gap / 2, y - 24, step, { size: 15, color });
  });
  return s;
};

const numberLine = ({ from, to, y = 100, marks = [], x0 = 28, x1 = 292 }) => {
  const X = (v) => x0 + ((v - from) / (to - from)) * (x1 - x0);
  let s = arrow([x0 - 8, y], [x1 + 14, y], { w: 3 });
  for (let v = from; v <= to; v += 1) s += line([X(v), y - 6], [X(v), y + 6], { w: 2.5 }) + txt(X(v), y + 26, String(v).replace('-', MINUS), { size: 14, halo: false, bold: false });
  return { X, svg: s };
};

export const FIGS = {
  'gradient': (() => {
    const g = axes({ x0: 0, x1: 6, y0: 0, y1: 4, left: 36, right: 296, top: 14, bottom: 176, labels: false, xName: 'x', yName: 'y' });
    const [P, Q, R] = [[1, 1], [5, 1], [5, 3]].map(([x, y]) => [g.X(x), g.Y(y)]);
    return fig('A straight line sloping upwards on a grid with a right-angled triangle drawn under it; the horizontal side is labelled run and the vertical side is labelled rise',
      `${g.svg}${straight(g, 0.5, 0.5, 0, 6)}${poly([P, Q, R], { fill: FILL.orange, stroke: COL.orange, w: 3 })}${txt((P[0] + Q[0]) / 2, P[1] + 22, 'run', { size: 17, color: COL.teal })}${txt(R[0] + 10, (Q[1] + R[1]) / 2 + 6, 'rise', { size: 17, color: COL.orange, anchor: 'start' })}${dot(P, COL.navy, 4.5)}${dot(R, COL.navy, 4.5)}${note(66, 34, 'gradient = rise &divide; run', COL.ink, 15, 'start')}`);
  })(),

  'y-intercept': (() => {
    const g = axes({ x0: -3, x1: 5, y0: -2, y1: 5, left: 36, right: 296, top: 24, bottom: 180, xStep: 1, yStep: 1, labels: false, xName: 'x', yName: 'y' });
    return fig('A straight line crossing the vertical y axis at a marked point, labelled as the y-intercept',
      `${g.svg}${straight(g, 0.6, 1.5, -3, 4.2)}${dot([g.X(0), g.Y(1.5)], COL.pink, 7)}${txt(g.X(0) - 14, g.Y(1.5) - 20, 'y-intercept', { size: 18, color: COL.pink, anchor: 'end' })}${line([g.X(0) - 10, g.Y(1.5) - 14], [g.X(0) - 4, g.Y(1.5) - 6], { stroke: COL.pink, w: 2.5 })}`);
  })(),

  'direct-proportion': (() => {
    const g = axes({ x0: 0, x1: 5, y0: 0, y1: 6, left: 36, right: 296, top: 14, bottom: 178, labels: false, xName: 'x', yName: 'y' });
    const one = [g.X(1), g.Y(1.5)];
    const two = [g.X(2), g.Y(3)];
    return fig('A straight line starting at the origin; when the horizontal value doubles from 1 to 2, the vertical value doubles too, shown by dashed guide lines',
      `${g.svg}${straight(g, 1.5, 0, 0, 4)}${line([g.X(1), g.Y(0)], one, GUIDE)}${line([g.X(2), g.Y(0)], two, GUIDE)}${line([g.X(0), one[1]], one, GUIDE)}${line([g.X(0), two[1]], two, GUIDE)}${dot(one, COL.navy, 5)}${dot(two, COL.navy, 5)}${note(g.X(2.4), g.Y(0.7), 'double x, double y', COL.ink, 15, 'start')}`);
  })(),

  'inverse-proportion': (() => {
    const g = axes({ x0: 0, x1: 6, y0: 0, y1: 5, left: 36, right: 296, top: 14, bottom: 178, labels: false, xName: 'x', yName: 'y' });
    return fig('A curve that falls steeply and then flattens out; when the horizontal value doubles from 1 to 2, the vertical value halves, shown by dashed guide lines',
      `${g.svg}${curve((x) => 4 / x, 0.82, 5.8, g.X, g.Y, PINK)}${[[1, 4], [2, 2]].map(([x, y]) => `${line([g.X(x), g.Y(0)], [g.X(x), g.Y(y)], GUIDE)}${line([g.X(0), g.Y(y)], [g.X(x), g.Y(y)], GUIDE)}${dot([g.X(x), g.Y(y)], COL.navy, 5)}`).join('')}${note(g.X(2.7), g.Y(3.6), 'double x, half y', COL.ink, 15, 'start')}`);
  })(),

  'constant-of-proportionality': (() => {
    const g = axes({ x0: 0, x1: 4, y0: 0, y1: 6, left: 40, right: 270, top: 14, bottom: 178, labels: false, xName: 'x', yName: 'y' });
    const top = [g.X(1), g.Y(2)];
    return fig('A straight line from the origin with a dashed step: one unit across, then up to the line; that height, marked k, is the constant of proportionality',
      `${g.svg}${straight(g, 2, 0, 0, 2.8)}${line([g.X(0), g.Y(0)], [g.X(1), g.Y(0)], { stroke: COL.teal, w: 4 })}${line([g.X(1), g.Y(0)], top, { stroke: COL.orange, w: 4 })}${dot(top, COL.navy, 5)}${txt(g.X(0.5), g.Y(0) + 18, '1', { size: 17, color: COL.teal })}${txt(top[0] + 10, (g.Y(0) + top[1]) / 2 + 6, 'k', { size: 20, color: COL.orange, anchor: 'start' })}${note(g.X(1.5), g.Y(5.4), 'y = kx', COL.ink, 20, 'start')}`);
  })(),

  'quadratic': (() => {
    const { g, svg } = parabolaGraph();
    return fig('A smooth U-shaped curve drawn on axes, the graph of a quadratic',
      `${svg}${note(g.X(1), g.Y(3.4), 'y = ax&sup2; + bx + c', COL.ink, 17)}`);
  })(),

  'parabola': (() => {
    const g = axes({ x0: -4, x1: 4, y0: -5, y1: 5, left: 36, right: 290, top: 24, bottom: 182, labels: false, xName: 'x', yName: 'y' });
    return fig('Two parabolas on axes sharing one point at the origin: a pink U-shaped curve opening upwards and a teal upside-down curve opening downwards',
      `${g.svg}${curve((x) => (x * x) / 3, -3.9, 3.9, g.X, g.Y, PINK)}${curve((x) => -(x * x) / 3, -3.9, 3.9, g.X, g.Y, { stroke: COL.teal, w: 4 })}${note(g.X(0), g.Y(3.7), 'opens up', COL.pink, 16)}${note(g.X(0), g.Y(-3.9), 'opens down', COL.teal, 16)}`);
  })(),

  'turning-point': (() => {
    const { g, svg } = parabolaGraph();
    return fig('A U-shaped curve with a large dot at its lowest point, labelled as the turning point, where the curve stops going down and starts going up',
      `${svg}${dot([g.X(1), g.Y(-4)], COL.navy, 7.5)}${txt(g.X(1) + 14, g.Y(-4) + 24, 'turning point', { size: 16, color: COL.ink, anchor: 'start' })}`);
  })(),

  'axis-of-symmetry': (() => {
    const { g, svg } = parabolaGraph();
    return fig('A U-shaped curve with a dashed vertical line down its middle, the axis of symmetry, and two matching points on either side of it marked at the same height',
      `${svg}${line([g.X(1), g.Y(5)], [g.X(1), g.Y(-5)], { stroke: COL.teal, w: 3, dash: '8 6' })}${line([g.X(-1.5), g.Y(PARABOLA(-1.5))], [g.X(3.5), g.Y(PARABOLA(3.5))], { stroke: COL.grey, w: 2, dash: '3 4' })}${dot([g.X(-1.5), g.Y(PARABOLA(-1.5))], COL.navy, 5.5)}${dot([g.X(3.5), g.Y(PARABOLA(3.5))], COL.navy, 5.5)}${txt(g.X(1) + 8, g.Y(5) + 8, 'axis of symmetry', { size: 14, color: COL.teal, anchor: 'start' })}`);
  })(),

  'root-of-equation': (() => {
    const { g, svg } = parabolaGraph();
    return fig('A U-shaped curve crossing the horizontal x axis at two points, marked with large dots and labelled as roots',
      `${svg}${dot([g.X(-1), g.Y(0)], COL.navy, 7.5)}${dot([g.X(3), g.Y(0)], COL.navy, 7.5)}${txt(g.X(-1) - 8, g.Y(0) - 14, 'root', { size: 16, color: COL.ink, anchor: 'end' })}${txt(g.X(3) + 8, g.Y(0) - 14, 'root', { size: 16, color: COL.ink, anchor: 'start' })}${note(160, 190, 'where the curve crosses the x axis', COL.grey, 13)}`);
  })(),

  'discriminant': (() => {
    const panel = (x0, vertexY, label, sub) => {
      const cx = x0 + 48;
      const axisY = 104;
      const f = (x) => vertexY - ((x - cx) * (x - cx)) / 60;
      return `${line([x0, axisY], [x0 + 96, axisY], { w: 2.5 })}${curve(f, x0 + 6, x0 + 90, (v) => v, (v) => v, { stroke: COL.pink, w: 4 }, 40)}${txt(cx, 152, label, { size: 17, halo: false })}${txt(cx, 172, sub, { size: 14, color: COL.grey, bold: false, halo: false })}`;
    };
    // the first number of each panel is the height of the U's lowest point on screen, in pixels
    return fig('Three U-shaped curves each above a horizontal line: the first crosses the line twice, the second just touches it once, and the third stays above it and never meets it',
      `${panel(8, 122, '&gt; 0', 'two roots')}${panel(112, 104, '= 0', 'one root')}${panel(216, 86, '&lt; 0', 'no roots')}${txt(160, 22, 'the value of b&sup2; &minus; 4ac', { size: 16 })}`);
  })(),

  'cubic': (() => {
    const g = axes({ x0: -3, x1: 3, y0: -4, y1: 4, left: 36, right: 290, top: 24, bottom: 182, labels: false, xName: 'x', yName: 'y' });
    return fig('A smooth S-shaped curve with one hill and one valley, drawn on axes, the graph of a cubic',
      `${g.svg}${curve((x) => (x * x * x - 3 * x) / 2.2, -2.3, 2.3, g.X, g.Y, PINK)}${note(g.X(-2.9), g.Y(3.5), 'y = ax&sup3; + &hellip;', COL.ink, 16, 'start')}`);
  })(),

  'asymptote': (() => {
    const g = axes({ x0: -4, x1: 4, y0: -4, y1: 4, left: 36, right: 296, top: 14, bottom: 182, labels: false, grid: false });
    const o = [g.X(0), g.Y(0)];
    return fig('The two curved branches of the graph of one divided by x, each getting closer and closer to the two axes, shown as dashed pink lines, without ever touching them',
      `${g.svg}${line([g.X(-4), g.Y(0)], [g.X(4), g.Y(0)], { stroke: COL.pink, w: 3, dash: '8 6' })}${line([o[0], g.Y(-4)], [o[0], g.Y(4)], { stroke: COL.pink, w: 3, dash: '8 6' })}${curve((x) => 1 / x, 0.27, 3.9, g.X, g.Y, { stroke: COL.navy, w: 4 })}${curve((x) => 1 / x, -3.9, -0.27, g.X, g.Y, { stroke: COL.navy, w: 4 })}${txt(g.X(2), g.Y(0) + 18, 'asymptote', { size: 15, color: COL.pink })}`);
  })(),

  'exponential': (() => {
    const g = axes({ x0: -3, x1: 4, y0: -1, y1: 9, left: 36, right: 290, top: 24, bottom: 182, labels: false, xName: 'x', yName: 'y' });
    return fig('A curve that rises slowly on the left, crosses the vertical axis at a marked point, and then climbs faster and faster to the right; on the left it flattens towards the x axis',
      `${g.svg}${curve((x) => 2 ** x, -3, 3.1, g.X, g.Y, PINK)}${dot([g.X(0), g.Y(1)], COL.navy, 6)}${txt(g.X(0) - 12, g.Y(1) - 14, 'crosses the y axis', { size: 14, color: COL.ink, anchor: 'end' })}${note(g.X(-2.9), g.Y(7.5), 'grows faster and faster', COL.ink, 15, 'start')}`);
  })(),

  'simultaneous-equations': (() => {
    const g = axes({ x0: 0, x1: 6, y0: 0, y1: 6, left: 36, right: 290, top: 24, bottom: 182, labels: false, xName: 'x', yName: 'y' });
    const p = [g.X(2), g.Y(3)];
    return fig('Two straight lines on a grid that cross at one marked point, which is the only point on both lines',
      `${g.svg}${straight(g, 1, 1, 0, 5, PINK)}${straight(g, -0.5, 4, 0, 6, { stroke: COL.teal, w: 4 })}${dot(p, COL.navy, 7.5)}${line([p[0], p[1] - 34], [p[0], p[1] - 10], { w: 2.5 })}${txt(p[0], p[1] - 42, 'solution', { size: 17 })}`);
  })(),

  'circle-equation': (() => {
    const g = axes({ x0: -4, x1: 4, y0: -4, y1: 4, left: 70, right: 230, top: 20, bottom: 180, labels: false, grid: false, xName: 'x', yName: 'y' });
    const o = [g.X(0), g.Y(0)];
    const r = g.X(3) - g.X(0);
    const px = g.X(1.8);
    const py = g.Y(2.4);
    return fig('A circle drawn on axes with its centre at the origin; a line from the centre to a point on the circle is the radius, with a dashed right-angled triangle showing the x and y distances to that point',
      `${g.svg}${circle(o, r, { fill: 'none', stroke: COL.navy, w: 3.5 })}${line(o, [px, py], { stroke: COL.pink, w: 4 })}${line(o, [px, o[1]], { stroke: COL.teal, w: 3, dash: '6 5' })}${line([px, o[1]], [px, py], { stroke: COL.orange, w: 3, dash: '6 5' })}${dot([px, py], COL.pink, 5.5)}${txt((o[0] + px) / 2, o[1] + 20, 'x', { size: 17, color: COL.teal })}${txt(px + 12, (o[1] + py) / 2 + 6, 'y', { size: 17, color: COL.orange, anchor: 'start' })}${txt((o[0] + px) / 2 - 12, (o[1] + py) / 2 - 6, 'r', { size: 18, color: COL.pink })}${note(262, 44, 'x&sup2; + y&sup2; = r&sup2;', COL.ink, 16)}`);
  })(),
};
