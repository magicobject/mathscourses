// Figure for gym-exact-arithmetic: (s - d)(s + d) = s^2 - d^2 as areas, with s = 100. The strip is drawn wider than
// scale (d is any distance), and both pictures use one scale, so the moved piece is the same size in each.
import { frame, rect, text, TINT } from '../../alevel/term-figures/draw.mjs';

const SIDE = 240; // the side of length 100, in pixels
const STRIP = 60; // the distance d, in pixels
const [LEFT, TOP] = [110, 44];

const cornerOutline = () => `<rect class="guide" x="${LEFT + SIDE - STRIP}" y="${TOP + SIDE - STRIP}" width="${STRIP}" height="${STRIP}"/>`
  + text(LEFT + SIDE - STRIP / 2, TOP + SIDE - STRIP / 2 + 7, 'd × d', { cls: 'small' });

function squareWithStrip() {
  const stripTop = TOP + SIDE - STRIP;
  const body = rect(LEFT, TOP, SIDE, SIDE - STRIP, { rx: 0 })
    + rect(LEFT, stripTop, SIDE - STRIP, STRIP, { fill: TINT, rx: 0 })
    + text(LEFT + (SIDE - STRIP) / 2, stripTop + STRIP / 2 + 7, 'this moves', { cls: 'small' })
    + cornerOutline()
    + text(LEFT + SIDE / 2, TOP - 12, '100') + text(LEFT - 16, TOP + SIDE / 2 + 8, '100', { anchor: 'end' })
    + text(LEFT + SIDE + 16, stripTop + STRIP / 2 + 8, 'd', { anchor: 'start' });
  return frame('fig-exact-square', 'A square of side 100 with a strip of width d along the bottom',
    'The strip is in two parts: a long tinted piece, labelled this moves, and a small corner of size d by d with a dashed edge.',
    body, { height: 300 });
}

function rearrangedRectangle() {
  const body = rect(LEFT, TOP, SIDE, SIDE - STRIP, { rx: 0 })
    + rect(LEFT + SIDE, TOP, STRIP, SIDE - STRIP, { fill: TINT, rx: 0 })
    + cornerOutline()
    + text(LEFT + (SIDE + STRIP) / 2, TOP - 12, '100 + d') + text(LEFT - 12, TOP + (SIDE - STRIP) / 2 + 8, '100 − d', { anchor: 'end' })
    + text(LEFT + SIDE - STRIP / 2, TOP + SIDE + 28, 'left over', { cls: 'small' });
  return frame('fig-exact-rectangle', 'The same pieces as a rectangle, 100 + d wide and 100 − d tall',
    'The tinted piece now stands on end at the right of the upper part. The small d by d corner is left out, shown with a dashed edge below the rectangle.',
    body, { height: 324 });
}

const differenceOfSquares = () => `<figure class="figure-lg">${squareWithStrip()}${rearrangedRectangle()}<figcaption>Move the tinted piece to the side. The rectangle is the square of side 100 with the small d&nbsp;by&nbsp;d square taken off. The strip is not drawn to scale.</figcaption></figure>`;

export const FIGURES = { 'gym-exact-arithmetic-squares': differenceOfSquares };
