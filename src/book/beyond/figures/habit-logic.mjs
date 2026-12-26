// Figure for habit-logic: the multiples of 6 as a ring inside the ring of even numbers.
import { frame, text, dot, ring, TINT } from '../../alevel/term-figures/draw.mjs';

function nestedRings() {
  const body = ring(160, 132, 112) + ring(160, 162, 72, { fill: TINT })
    + text(160, 52, 'even', { cls: 'small' }) + text(160, 76, 'numbers', { cls: 'small' })
    + text(160, 136, 'multiples', { cls: 'small' }) + text(160, 160, 'of 6', { cls: 'small' })
    + dot(144, 192) + text(160, 200, '12', { anchor: 'start' })
    + dot(68, 130) + text(68, 162, '4')
    + dot(288, 208) + text(288, 240, '7');
  const svg = frame('fig-habit-logic-rings', 'The multiples of 6 drawn as a ring inside the ring of even numbers',
    'A large ring holds the even numbers and a smaller ring inside it holds the multiples of 6. The number 12 is inside the small ring, 4 is in the large ring only and 7 is outside both.',
    body, { width: 320, height: 250 });
  return `<figure class="figure-lg">${svg}<figcaption>Everything in the small ring is in the large one. Not everything in the large ring is in the small one: 4 is there, and it is why the converse is false.</figcaption></figure>`;
}

export const FIGURES = { 'habit-logic-rings': nestedRings };
