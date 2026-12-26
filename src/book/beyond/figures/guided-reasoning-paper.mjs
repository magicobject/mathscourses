// Figures for the practice paper guided-reasoning-paper. They sit inside worked solutions only, never in a question
// (docs/beyond-papers-authoring.md). The curve is drawn from its equation and every dot from the roots worked out here.
import { graph } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure qfig">${svg}<figcaption>${caption}</figcaption></figure>`;

const curve = (x) => x * x - 4 * Math.abs(x);

/** Where y = k meets y = x^2 - 4|x|: for x >= 0, x^2 - 4x - k = 0, and the curve is even. */
function meetingPoints(k) {
  if (k < -4) return [];
  const root = Math.sqrt(4 + k);
  const positive = [...new Set([2 - root, 2 + root])].filter((x) => x >= 0);
  return [...new Set(positive.flatMap((x) => [x, x === 0 ? 0 : -x]))];
}

function wShapeAndLevels() {
  const reach = 5.2;
  const p = graph({ xmin: -reach, xmax: reach, ymin: -6, ymax: 5.5, grid: false, ticks: false, axes: false, left: 100, right: 62, bottom: 16, height: 440 });
  p.line(0, -6, 0, 5.5, { cls: 'axis' }).line(-reach, 0, reach, 0, { cls: 'axis' });
  p.text(0, 5.5, 'y', { cls: 'alt', dy: -14 });
  p.text(reach, 5.5, 'meets', { dx: 24, dy: -14 });
  for (const k of [-5, -4, -2, 0, 3]) {
    if (k !== 0) p.line(-reach, k, reach, k, { cls: 'guide' });
    p.text(-reach, k, `k = ${k}`, { anchor: 'end', dx: -12, dy: 8 });
    p.text(reach, k, String(meetingPoints(k).length), { dx: 30, dy: 8 });
  }
  p.curve(curve, { from: -5, to: 5 });
  for (const k of [-4, -2, 0, 3]) for (const x of meetingPoints(k)) p.point(x, k);
  p.text(4, 0, '4', { dx: 18, dy: 30 }).text(-4, 0, '−4', { dx: -22, dy: 30 });
  p.text(-2.4, 4.4, 'y = x^2 − 4|x|', { cls: 'alt' });
  return wrap(p.svg({
    id: 'fig-guided-reasoning-paper-levels',
    title: 'The W-shaped curve y = x² − 4|x| with five level lines y = k',
    desc: 'The curve comes down from the left to a lowest point at height −4 when x is −2, rises to 0 at the origin, falls to −4 again when x is 2 and rises through x = 4. Level lines are drawn for k = −5, −4, −2, 0 and 3, the line for 0 being the x-axis. At the right of each line is the number of times it meets the curve: 0, 2, 4, 3 and 2.',
  }), 'The number at the right of each level line is how many times it meets the curve.');
}

export const FIGURES = {
  'guided-reasoning-paper-levels': wShapeAndLevels,
};
