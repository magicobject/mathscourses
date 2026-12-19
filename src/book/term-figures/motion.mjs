// Glossary pictures: travel graphs, rates of change, repeating waves and shaded regions. Keys are glossary term ids.
import { COL, FILL, line, poly, polyline, dot, path, txt, arrow, measure, fig, axes, curve } from './lib.mjs';

const PINK = { stroke: COL.pink, w: 4 };
const GUIDE = { stroke: '#6b778a', w: 2, dash: '6 5' };
const note = (x, y, s, color = COL.ink, size = 14, anchor = 'middle') => txt(x, y, s, { color, size, anchor, halo: false });
/** Time across, a quantity up. Unlabelled grid, with axis names. */
const travelAxes = (xMax, yMax, yName) => axes({ x0: 0, x1: xMax, y0: 0, y1: yMax, left: 44, right: 266, top: 26, bottom: 172, labels: false, grid: true, xName: 'time', yName });
const through = (g, points, o = PINK) => polyline(points.map(([x, y]) => [g.X(x), g.Y(y)]), o);

export const FIGS = {
  'distance-time-graph': (() => {
    const g = travelAxes(8, 6, 'distance');
    return fig('A graph with time across and distance up: a line climbing steadily, then going flat, then falling back to the start, with each part labelled',
      `${g.svg}${through(g, [[0, 0], [2.5, 4], [4.5, 4], [7.5, 0]])}${note(g.X(0.1), g.Y(5.3), 'moving away', COL.pink, 15, 'start')}${note(g.X(3.5), g.Y(4.7), 'stopped', COL.pink, 15)}${note(g.X(7.95), g.Y(3.4), 'coming', COL.pink, 15, 'end')}${note(g.X(7.95), g.Y(2.6), 'back', COL.pink, 15, 'end')}`);
  })(),

  'velocity-time-graph': (() => {
    const g = travelAxes(8, 6, 'speed');
    const area = [[0, 0], [2, 4], [5.5, 4], [7.5, 0]].map(([x, y]) => [g.X(x), g.Y(y)]);
    return fig('A graph with time across and speed up: a line rising, then going level, then falling to zero, with the area underneath it shaded',
      `${g.svg}${poly(area, { fill: FILL.orange, stroke: 'none', w: 0 })}${through(g, [[0, 0], [2, 4], [5.5, 4], [7.5, 0]])}${note(g.X(1.1), g.Y(0.7), 'speeding up', COL.pink, 15, 'start')}${note(g.X(3.8), g.Y(4.7), 'steady', COL.pink, 15)}${note(g.X(7.95), g.Y(3.4), 'slowing', COL.pink, 15, 'end')}${note(g.X(7.95), g.Y(2.6), 'down', COL.pink, 15, 'end')}${note(g.X(3.8), g.Y(2.2), 'area underneath', COL.ink, 16)}`);
  })(),

  'acceleration': (() => {
    const g = travelAxes(8, 6, 'speed');
    const [a, b, c] = [[1, 1], [6, 1], [6, 5]].map(([x, y]) => [g.X(x), g.Y(y)]);
    return fig('A graph with time across and speed up, showing a straight line rising; a right-angled triangle under it has its horizontal side labelled change in time and its upright side labelled change in speed',
      `${g.svg}${polyline([[g.X(0), g.Y(0.2)], [g.X(7.2), g.Y(5.8)]], PINK)}${poly([a, b, c], { fill: FILL.orange, stroke: COL.orange, w: 3 })}${txt((a[0] + b[0]) / 2, a[1] + 21, 'change in time', { size: 14, color: COL.teal })}${txt(b[0] + 8, (b[1] + c[1]) / 2 + 5, 'change in', { size: 14, color: COL.orange, anchor: 'start' })}${txt(b[0] + 8, (b[1] + c[1]) / 2 + 21, 'speed', { size: 14, color: COL.orange, anchor: 'start' })}`);
  })(),

  'speed': (() => {
    const g = travelAxes(8, 6, 'distance');
    return fig('A graph with time across and distance up showing two straight lines from the start: a steep one labelled faster and a shallower one labelled slower',
      `${g.svg}${through(g, [[0, 0], [3.5, 5.6]])}${through(g, [[0, 0], [7.6, 3.2]], { stroke: COL.teal, w: 4 })}${note(g.X(3.9), g.Y(5.1), 'faster', COL.pink, 18, 'start')}${note(g.X(4.2), g.Y(0.5), 'slower', COL.teal, 18, 'start')}`);
  })(),

  'rate-of-change': (() => {
    const g = axes({ x0: 0, x1: 4, y0: 0, y1: 5, left: 44, right: 286, top: 26, bottom: 172, labels: false, xName: 'x', yName: 'y' });
    const f = (x) => (x * x) / 3.4;
    const [p, q] = [1, 3].map((x) => [g.X(x), g.Y(f(x))]);
    return fig('A curve that gets steeper from left to right, with a straight line joining two points on it; the straight line shows the average rate of change between the two points',
      `${g.svg}${curve(f, 0, 4, g.X, g.Y, { stroke: COL.navy, w: 3.5 })}${line([p[0] - 30, p[1] - (q[1] - p[1]) / (q[0] - p[0]) * 30], [q[0] + 26, q[1] + (q[1] - p[1]) / (q[0] - p[0]) * 26], { stroke: COL.pink, w: 4 })}${dot(p, COL.pink, 6)}${dot(q, COL.pink, 6)}${note(g.X(0.3), g.Y(4.4), 'average rate of change', COL.pink, 15, 'start')}${note(g.X(0.3), g.Y(3.8), 'between two points', COL.pink, 15, 'start')}`);
  })(),

  'instantaneous-rate': (() => {
    const g = axes({ x0: 0, x1: 4, y0: 0, y1: 5, left: 44, right: 286, top: 26, bottom: 172, labels: false, xName: 'x', yName: 'y' });
    const f = (x) => (x * x) / 3.4;
    const x0 = 2.2;
    const slope = (2 * x0) / 3.4;
    const at = [g.X(x0), g.Y(f(x0))];
    const unitPx = [g.X(1) - g.X(0), g.Y(0) - g.Y(1)];
    const reach = 1.5;
    return fig('A curve that gets steeper from left to right, with a straight line that just touches it at one marked point; the slope of that touching line is the rate of change at that instant',
      `${g.svg}${curve(f, 0, 4, g.X, g.Y, { stroke: COL.navy, w: 3.5 })}${line([at[0] - reach * unitPx[0], at[1] + slope * reach * unitPx[1]], [at[0] + reach * unitPx[0], at[1] - slope * reach * unitPx[1]], { stroke: COL.pink, w: 4 })}${dot(at, COL.pink, 7)}${note(g.X(0.3), g.Y(4.4), 'rate of change', COL.pink, 15, 'start')}${note(g.X(0.3), g.Y(3.8), 'at this instant', COL.pink, 15, 'start')}`);
  })(),

  'period': (() => {
    const g = axes({ x0: 0, x1: 720, y0: -1.4, y1: 1.4, left: 24, right: 290, top: 26, bottom: 176, labels: false, grid: false, xName: 'x', yName: 'y' });
    const wave = (x) => Math.sin((x * Math.PI) / 180);
    const y = g.Y(-1.25);
    return fig('A smooth wave that goes up and down twice, repeating the same pattern; a double-headed arrow underneath marks the length of one complete cycle',
      `${g.svg}${curve(wave, 0, 720, g.X, g.Y, PINK, 160)}${line([g.X(0), y - 5], [g.X(0), y + 5], { w: 3 })}${line([g.X(360), y - 5], [g.X(360), y + 5], { w: 3 })}${measure([g.X(0) + 2, y], [g.X(360) - 2, y], { stroke: COL.teal })}${note(g.X(180), y + 22, 'one full cycle: the period', COL.teal, 15)}`);
  })(),
};
