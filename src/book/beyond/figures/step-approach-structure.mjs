// Figures for step-approach-structure: the sketches behind shapes 4, 6 and 9 of the gallery. Curves are drawn from
// the equations the page names (see docs/diagrams-review/beyond.md, BEY-48 to BEY-51).
import { graph, equal, frame, rect, text, arrow, seg, dot } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;

const familyMember = (k) => (x) => x * x - 2 * k * x + 2 * k;
const lowestPoint = (k) => [k, familyMember(k)(k)];
const lowestPointsCurve = (x) => 2 * x - x * x;

function familyOfParabolas() {
  const p = graph({ xmin: -2.2, xmax: 4.2, ymin: -4.4, ymax: 7, grid: false, ticks: false, height: 460 });
  for (const k of [-1, 0, 1, 2, 3]) p.curve(familyMember(k), { cls: 'guide family' });
  p.curve(lowestPointsCurve, { cls: 'curve-b' });
  for (const k of [-1, 0, 2, 3]) p.point(...lowestPoint(k), { open: true });
  p.point(1, familyMember(0)(1));
  p.text(1, 1, '(1, 1)', { cls: 'small', dy: -22 });
  for (const [k, x, y, anchor] of [[-1, -1.25, -3.55, 'end'], [0, -0.45, -0.65, 'end'], [2, 2.45, -0.65, 'start'], [3, 3.25, -3.55, 'start']]) {
    p.text(x, y, `k = ${k < 0 ? `−${-k}` : k}`, { cls: 'small', anchor });
  }
  p.text(1, -2.6, 'y = 2x − x^2', { cls: 'small' });
  // The members of the family are solid lines in the soft colour; only the curve of lowest points is dashed.
  const svg = p.svg({
    id: 'fig-structure-family',
    title: 'Five curves of the family y = x squared − 2kx + 2k, and the curve through their lowest points',
    desc: 'Five solid parabolas, for k = −1, 0, 1, 2 and 3, all pass through one filled point, (1, 1). Each lowest point is marked, and a dashed curve, y = 2x − x squared, runs through them all. The lowest point for k = 1 is the point (1, 1) itself.',
  }).replaceAll('class="guide family"', 'class="guide" style="stroke-dasharray:none;stroke-width:2.5"');
  return wrap(svg, 'Every curve goes through (1,&nbsp;1), which is also the lowest point when k&nbsp;=&nbsp;1. The lowest points lie on the dashed curve.');
}

function circleAndOrigin() {
  const centre = -1;
  const radius = 2;
  const nearest = centre + radius;
  const furthest = centre - radius;
  const p = equal({ xmin: -4, xmax: 2.4, height: 440, right: 68, grid: false, ticks: false, xlabel: 'Re', ylabel: 'Im' });
  p.parametric((t) => centre + radius * Math.cos(t), (t) => radius * Math.sin(t), 0, 2 * Math.PI);
  p.line(furthest, 0, nearest, 0, { cls: 'curve' });
  p.line(centre, 0, centre, -radius, { cls: 'guide' });
  // A bracket above the diameter for each distance from the origin.
  for (const end of [furthest, nearest]) {
    const inward = -Math.sign(end) * 0.03;
    p.line(end + inward, 0.32, -inward, 0.32, { cls: 'line' });
    p.line(end + inward, 0.2, end + inward, 0.44, { cls: 'line' }).line(-inward, 0.2, -inward, 0.44, { cls: 'line' });
    p.text(end / 2, 0.32, String(Math.abs(end)), { dy: -10 });
  }
  p.point(furthest, 0).point(nearest, 0).point(centre, 0, { open: true }).point(0, 0, { open: true });
  p.text(furthest, 0, `−${-furthest}`, { cls: 'small', anchor: 'end', dx: -10, dy: 28 });
  p.text(furthest, 0, 'furthest', { cls: 'small', anchor: 'end', dx: -10, dy: 54 });
  p.text(nearest, 0, String(nearest), { cls: 'small', anchor: 'start', dx: 10, dy: 28 });
  p.text(nearest, 0, 'nearest', { cls: 'small', anchor: 'start', dx: 10, dy: 54 });
  p.text(centre, 0, `−${-centre}`, { cls: 'small', anchor: 'end', dx: -10, dy: 28 });
  p.text(0, 0, 'O', { cls: 'small', anchor: 'start', dx: 10, dy: 28 });
  p.text(centre, -radius / 2, String(radius), { anchor: 'start', dx: 12, dy: 12 });
  return wrap(p.svg({
    id: 'fig-structure-circle',
    title: 'The circle with centre −1 and radius 2 on an Argand diagram, with the origin inside it',
    desc: 'The diameter along the real axis passes through the centre, −1, and the origin, O. Its end at 1 is the point of the circle nearest the origin, at distance 1. Its end at −3 is the furthest, at distance 3.',
  }), 'The diameter through the origin ends at the nearest and the furthest points of the circle.');
}

const stateBox = (cx, cy, width, words) => rect(cx - width / 2, cy - 26, width, 52) + text(cx, cy + 8, words);

function gameTree() {
  const column = 200;
  const winColumn = 438;
  let body = stateBox(column, 50, 190, 'Ann to throw') + stateBox(column, 196, 190, 'Ben to throw') + stateBox(column, 342, 260, 'Ann to throw again');
  body += stateBox(winColumn, 50, 140, 'Ann wins') + stateBox(winColumn, 196, 140, 'Ben wins');
  for (const y of [50, 196]) body += arrow(column + 95, y, winColumn - 70, y) + text((column + 95 + winColumn - 70) / 2, y - 12, '1/6', { cls: 'small' });
  for (const y of [50, 196]) body += arrow(column, y + 26, column, y + 120) + text(column + 16, y + 80, '5/6', { cls: 'small', anchor: 'start' });
  // The way back: a curve from the last box to the first, with its arrow head on the end.
  body += '<path class="line" d="M70 342 C20 342 20 50 88 50"/>' + arrow(84, 50, 105, 50);
  body += `<g transform="rotate(-90 24 196)">${text(24, 196, 'the same game: w', { cls: 'small' })}</g>`;
  return wrap(frame('fig-structure-game', 'A tree diagram of the die game, with a branch that leads back to the start',
    'From Ann to throw, a branch labelled 1/6 goes to Ann wins and a branch labelled 5/6 goes to Ben to throw. From there, a branch labelled 1/6 goes to Ben wins and a branch labelled 5/6 goes to Ann to throw again. A curved arrow leads from that box back to the start, labelled the same game: w.',
    `<g transform="translate(10,0)">${body}</g>`, { height: 380, width: 530 }),
  'w is the chance that Ann wins, counted from the start. If both miss, the chance from there on is w again.');
}

/** Three throws at the same speed over level ground: 15 and 75 degrees land together, 45 degrees goes twice as far. */
function sameRangeThrows() {
  // With the greatest range as the unit of length, y = x tan(angle) - x^2 / (2 cos^2(angle)), and the range is sin(2 angle).
  const [launchX, groundY, pixelsPerUnit] = [40, 260, 440];
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const rangeOf = (degrees) => Math.sin(2 * radians(degrees));
  const X = (x) => launchX + x * pixelsPerUnit;
  const Y = (y) => groundY - y * pixelsPerUnit;
  const path = (degrees, cls) => {
    const points = Array.from({ length: 121 }, (_, index) => {
      const x = (rangeOf(degrees) * index) / 120;
      const y = x * Math.tan(radians(degrees)) - (x * x) / (2 * Math.cos(radians(degrees)) ** 2);
      return `${index ? 'L' : 'M'}${X(x).toFixed(2)} ${Y(y).toFixed(2)}`;
    });
    return `<path class="${cls}" d="${points.join(' ')}"/>`;
  };
  const [half, full] = [X(rangeOf(15)), X(rangeOf(45))];
  let body = seg(launchX - 20, groundY, full + 20, groundY, 'axis') + path(45, 'curve-b') + path(15, 'curve') + path(75, 'curve');
  body += dot(launchX, groundY) + dot(half, groundY) + dot(full, groundY);
  const apex = (degrees) => Math.sin(radians(degrees)) ** 2 / 2;
  body += text(X(rangeOf(75) / 2), Y(apex(75)) - 12, '75°') + text(X(rangeOf(45) / 2) + 40, Y(apex(45)) - 14, '45°') + text(X(rangeOf(15) / 2), Y(apex(15)) - 12, '15°');
  for (const [end, y, words] of [[half, 288, 'half as far'], [full, 340, 'greatest range']]) {
    body += seg(launchX, y, end, y) + seg(launchX, y - 8, launchX, y + 8) + seg(end, y - 8, end, y + 8) + text((launchX + end) / 2, y + 30, words, { cls: 'small' });
  }
  return wrap(frame('fig-structure-throws', 'Three throws at the same speed, at 15, 45 and 75 degrees',
    'Over level ground, the low path at 15 degrees and the high path at 75 degrees land at the same point. The dashed path at 45 degrees lands twice as far away.',
    body, { height: 384 }),
  'Two different angles, one low and one high, give half the greatest range.');
}

export const FIGURES = {
  'step-approach-structure-throws': sameRangeThrows,
  'step-approach-structure-family': familyOfParabolas,
  'step-approach-structure-circle': circleAndOrigin,
  'step-approach-structure-game': gameTree,
};
