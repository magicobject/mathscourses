// Figure for step-polynomial-roots: adding 1 to both roots is sliding the parabola 1 to the right. Roots are computed.
import { graph, garrow } from '../../alevel/term-figures/draw.mjs';

const original = (x) => x * x - 5 * x + 3;
const shift = 1;
const moved = (x) => original(x - shift);

function slidRoots() {
  const spread = Math.sqrt(5 * 5 - 4 * 3);
  const [alpha, beta] = [(5 - spread) / 2, (5 + spread) / 2];
  const [vertexX, vertexY] = [5 / 2, original(5 / 2)];
  const p = graph({ xmin: -0.6, xmax: 6.4, ymin: -4.8, ymax: 5, grid: false, ticks: false, height: 380 });
  p.curve(original, { cls: 'curve-b' });
  p.curve(moved);
  garrow(p, vertexX, vertexY, vertexX + shift, vertexY);
  p.text(vertexX + shift / 2, vertexY, `${shift} right`, { cls: 'small', dy: 30 });
  for (const root of [alpha, beta]) p.point(root, 0).point(root + shift, 0);
  p.text(alpha, 0, 'α', { anchor: 'end', dx: -10, dy: 28 });
  p.text(alpha + shift, 0, 'α + 1', { cls: 'small', anchor: 'start', dx: 6, dy: -16 });
  p.text(beta, 0, 'β', { anchor: 'end', dx: -8, dy: -14 });
  p.text(beta + shift, 0, 'β + 1', { cls: 'small', anchor: 'start', dx: 4, dy: 30 });
  return `<figure class="figure-lg">${p.svg({
    id: 'fig-roots-shift',
    title: 'The parabola y = x squared − 5x + 3 and the same parabola moved 1 to the right',
    desc: 'The first parabola, dashed, crosses the x-axis at alpha and beta. The solid copy, 1 to the right, crosses at alpha + 1 and beta + 1. An arrow joins the lowest points.',
  })}<figcaption>Dashed: the old equation. Solid: the new one. Adding 1 to each root slides the whole curve 1 to the right.</figcaption></figure>`;
}

export const FIGURES = { 'step-polynomial-roots-shift': slidRoots };
