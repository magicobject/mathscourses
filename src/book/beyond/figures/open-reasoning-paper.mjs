// Figures for the practice paper open-reasoning-paper. They sit inside worked solutions only, never in a question
// (docs/beyond-papers-authoring.md). Curves are drawn from their equations and points worked out from them.
import { equal, graph } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure qfig">${svg}<figcaption>${caption}</figcaption></figure>`;

function parabolaAndLine() {
  const parabola = (x) => x * (4 - x);
  const line = (x) => x;
  const meet = 3; // 4x - x^2 = x gives x = 0 or x = 3
  const p = graph({ xmin: -0.8, xmax: 5, ymin: -1.2, ymax: 5.3, grid: false, ticks: false, left: 40, right: 40, bottom: 16, height: 420 });
  p.shade(parabola, line, 0, meet);
  p.line(meet, 0, meet, line(meet), { cls: 'guide' });
  p.curve(parabola, { from: -0.25, to: 4.25 });
  p.curve(line, { from: -0.8, to: 4.6, cls: 'curve-b' });
  p.point(0, 0).point(meet, line(meet));
  p.text(meet, line(meet), '(3, 3)', { anchor: 'start', dx: 24, dy: 9 });
  p.text(meet, 0, '3', { dy: 30 }).text(4, 0, '4', { dx: 26, dy: 30 });
  p.text(2, 4, 'y = x(4 − x)', { cls: 'alt', dy: -22 });
  p.text(4.1, 4.35, 'y = x', { anchor: 'end' });
  return wrap(p.svg({
    id: 'fig-open-reasoning-paper-region',
    title: 'The region between the curve y = x(4 − x) and the line y = x',
    desc: 'A downward parabola crosses the x-axis at 0 and 4. A dashed straight line through the origin cuts it again at the point (3, 3), above 3 on the x-axis. The region between the curve above and the line below, from x = 0 to x = 3, is tinted.',
  }), 'The tinted region lies under the curve and above the dashed line. It ends at x&nbsp;=&nbsp;3, not at 4.');
}

function tangentFromOrigin() {
  const centre = 4;
  const radius = 2;
  const angle = Math.asin(radius / centre); // the angle at the origin: 30 degrees
  const length = Math.sqrt(centre ** 2 - radius ** 2); // the tangent from the origin to the point of contact
  const touch = [length * Math.cos(angle), length * Math.sin(angle)];
  const p = equal({ xmin: -0.8, xmax: 6.8, cy: 0.4, grid: false, ticks: false, left: 30, right: 40, bottom: 16, height: 380 });
  p.parametric((t) => centre + radius * Math.cos(t), (t) => radius * Math.sin(t), 0, 2 * Math.PI);
  p.line(0, 0, 5.4, 5.4 * Math.tan(angle), { cls: 'line' });
  p.line(centre, 0, touch[0], touch[1], { cls: 'curve-b' });
  // The right-angle mark, with one side along the tangent (back to the origin) and one along the radius.
  const side = 0.3;
  const back = [-Math.cos(angle) * side, -Math.sin(angle) * side];
  const inwards = [((centre - touch[0]) / radius) * side, (-touch[1] / radius) * side];
  const corner = [touch[0] + back[0] + inwards[0], touch[1] + back[1] + inwards[1]];
  p.line(touch[0] + back[0], touch[1] + back[1], corner[0], corner[1], { cls: 'tick' });
  p.line(corner[0], corner[1], touch[0] + inwards[0], touch[1] + inwards[1], { cls: 'tick' });
  p.parametric((t) => Math.cos(t), (t) => Math.sin(t), 0, angle, { cls: 'line' });
  p.point(0, 0).point(centre, 0).point(touch[0], touch[1]);
  p.text(1.4, 0.25, 'θ').text(1.1, 0, 'length 4', { dy: 30 }).text(centre, 0, '(4, 0)', { dy: 32 });
  p.text((centre + touch[0]) / 2, touch[1] / 2, '2', { dx: 22, dy: 4 });
  p.text(5, 5 * Math.tan(angle), 'y = mx', { anchor: 'start', dx: 4, dy: 30 });
  return wrap(p.svg({
    id: 'fig-open-reasoning-paper-tangent',
    title: 'The tangent from the origin to the circle with centre (4, 0) and radius 2',
    desc: 'A circle with centre (4, 0). A line rises from the origin and touches the top left of the circle. The radius to the point of contact, of length 2, is drawn dashed and meets the line at a marked right angle. The distance from the origin to the centre, along the x-axis, is 4. The angle between the axis and the line at the origin is labelled theta.',
  }), 'A right-angled triangle: longest side 4, side opposite θ equal to the radius, 2.');
}

export const FIGURES = {
  'open-reasoning-paper-region': parabolaAndLine,
  'open-reasoning-paper-tangent': tangentFromOrigin,
};
