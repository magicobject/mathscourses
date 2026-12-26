// Pictures for Calculus and differential equations (src/pages/university/calculus.html), used on the page as
// {fig:calculus-...}. The regions are drawn from the function on the page: f(x, y) = (y - x^2)(y - 3x^2).
import { TINT, frame, graph, opts, text } from '../../alevel/term-figures/draw.mjs';

const lowerCurve = (x) => x ** 2;
const upperCurve = (x) => 3 * x ** 2;
const TOP = 3;

/** The ground of the fog puzzle seen from above: it is below 0 only between the two parabolas. */
function fog() {
  const picture = graph({ xmin: -2, xmax: 2, ymin: -1, ymax: TOP, grid: false, ticks: false, height: 420 });
  picture.shade((x) => Math.min(upperCurve(x), TOP), (x) => Math.min(lowerCurve(x), TOP), -Math.sqrt(TOP), Math.sqrt(TOP));
  picture.curve(lowerCurve).curve(upperCurve);
  picture.straight(1, 0, { cls: 'guide' }).straight(-2, 0, { cls: 'guide' });
  picture.point(0, 0).text(0.35, -0.5, 'you', { anchor: 'start' });
  for (const side of [1, -1]) picture.text(side * 1.24, 2.45, 'below', { cls: 'small' });
  for (const [x, y] of [[0, 2.45], [1.35, 0.4], [-1.35, 0.4]]) picture.text(x, y, 'above', { cls: 'small' });
  const description = 'A map seen from above, with you at the origin. Two curves, y = x squared and y = 3 x squared, touch at the origin and open upwards. The strip between them is shaded and labelled below. The rest is labelled above. Two dashed straight lines through the origin start outside the shaded strip.';
  return `<figure class="figure-lg">${picture.svg(opts('calculus-fog', 'The ground around you, seen from above', description))}<figcaption>The curves are {m:y=x^2} and {m:y=3x^2}. Between them the ground is below 0, and outside them it is above 0. The dashed lines are two of the straight paths you tried.</figcaption></figure>`;
}

/** The height of the surface in the non-example. */
export const saddleHeight = (x, y) => x ** 2 - y ** 2;

/** One slice of the saddle: the height along one axis, in the line style that the same curve has on the surface. */
function slice({ id, title, description, heading, height, lineStyle, axisName }) {
  const picture = graph({ width: 340, height: 316, left: 34, right: 40, top: 92, bottom: 20, xmin: -1.15, xmax: 1.15, ymin: -1.15, ymax: 1.15, grid: false, ticks: false, xlabel: axisName, ylabel: 'height' });
  picture.curve(height, { from: -1, to: 1, cls: lineStyle }).point(0, 0);
  picture.note(170, 32, heading, { anchor: 'middle' });
  return picture.svg(opts(id, title, description)).replace('<svg ', '<svg style="flex:1 1 250px;max-width:350px;margin:0" ');
}

function saddleSlices() {
  const alongX = slice({ id: 'calculus-saddle-x', heading: 'along the x-axis', axisName: 'x', height: (x) => saddleHeight(x, 0), lineStyle: 'curve',
    title: 'The height as you walk along the x-axis', description: 'A graph of height against x. The curve is a dip: it is level at the origin and rises on both sides.' });
  const alongY = slice({ id: 'calculus-saddle-y', heading: 'along the y-axis', axisName: 'y', height: (y) => saddleHeight(0, y), lineStyle: 'curve-b',
    title: 'The height as you walk along the y-axis', description: 'A graph of height against y. The curve is the top of a hill: it is level at the origin and falls on both sides.' });
  return `<figure class="figure-lg"><div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center">${alongX}${alongY}</div><figcaption>Two walks through the same point. On one you go down into a dip and up again. On the other you go over the top of a hill.</figcaption></figure>`;
}

const PATCHES_PER_SIDE = 16;
const VIEW = { turn: (-25 * Math.PI) / 180, tilt: (36 * Math.PI) / 180, stretch: 0.6, scale: 140, centre: [210, 160] };

/** Where a point of the surface lands in the picture, seen from above and to one side, and how far away it is. */
function lookAt(x, y, height) {
  const across = x * Math.cos(VIEW.turn) - y * Math.sin(VIEW.turn);
  const away = x * Math.sin(VIEW.turn) + y * Math.cos(VIEW.turn);
  return {
    point: [VIEW.centre[0] + VIEW.scale * across, VIEW.centre[1] - VIEW.scale * (away * Math.sin(VIEW.tilt) + height * VIEW.stretch * Math.cos(VIEW.tilt))],
    away,
  };
}

/** The saddle in small patches, painted from the furthest to the nearest so that near ones hide what is behind them. */
function saddleSurface() {
  const place = (index) => -1 + (2 * index) / PATCHES_PER_SIDE;
  const at = (x, y) => lookAt(x, y, saddleHeight(x, y));
  const list = (points) => points.map(({ point }) => point.map((value) => Math.round(value * 10) / 10).join(',')).join(' ');
  const pieces = [];
  for (let i = 0; i < PATCHES_PER_SIDE; i += 1) {
    for (let j = 0; j < PATCHES_PER_SIDE; j += 1) {
      const corners = [at(place(i), place(j)), at(place(i + 1), place(j)), at(place(i + 1), place(j + 1)), at(place(i), place(j + 1))];
      const middle = lookAt(place(i + 0.5), place(j + 0.5), 0).away;
      pieces.push({ away: middle, svg: `<polygon points="${list(corners)}" style="fill:${TINT};stroke:var(--ink-soft);stroke-width:.8"/>` });
    }
    const patch = 2 / PATCHES_PER_SIDE;
    const alongX = [at(place(i), 0), at(place(i + 1), 0)];
    const alongY = [at(0, place(i)), at(0, place(i + 1))];
    pieces.push({ away: Math.min(...alongX.map(({ away }) => away)) - patch, svg: `<polyline class="curve" points="${list(alongX)}"/>` });
    if (i % 2 === 0) pieces.push({ away: Math.min(...alongY.map(({ away }) => away)) - patch, svg: `<polyline class="curve-b" style="stroke-dasharray:none" points="${list(alongY)}"/>` });
  }
  const surface = pieces.sort((one, other) => other.away - one.away).map(({ svg }) => svg).join('');
  const [px, py] = at(0, 0).point;
  const levelPoint = `<circle class="pt" cx="${px}" cy="${py}" r="8"/>`;
  const [[xEndAcross, xEndDown], [yEndAcross, yEndDown]] = [at(-1, 0).point, at(0, -1).point];
  const axisNames = text(xEndAcross - 18, xEndDown - 4, 'x', { cls: 'big alt' }) + text(yEndAcross - 10, yEndDown + 36, 'y', { cls: 'big' });
  const description = 'The surface seen from above and to one side, shaped like a saddle. A solid curve along the x-axis dips to the middle and rises at both ends. A dashed curve along the y-axis crosses it there. It falls away towards you at the near end, and out of sight behind the surface at the far end. A dot marks the level point where they cross.';
  const svg = frame('calculus-saddle-surface', 'The surface with height x squared minus y squared', description, surface + levelPoint + axisNames, { width: 420, height: 350 });
  return `<figure class="figure-lg">${svg.replace('<svg ', '<svg style="max-width:560px" ')}<figcaption>The whole surface, with the same two walks drawn on it. At the dot it is level, and yet it is neither the highest point nor the lowest.</figcaption></figure>`;
}

export const FIGURES = { 'calculus-fog': fog, 'calculus-saddle-slices': saddleSlices, 'calculus-saddle-surface': saddleSurface };
