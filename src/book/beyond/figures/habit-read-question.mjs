// Figure for habit-read-question: multiples of 4 or of 6 but not both, as two overlapping collections. The counts are computed.
import { frame, ring, seg, text, TINT } from '../../alevel/term-figures/draw.mjs';

const LIMIT = 200;
const multiplesUpToLimit = (step) => Math.floor(LIMIT / step);

function vennOfMultiples() {
  const inBoth = multiplesUpToLimit(12);
  const fourOnly = multiplesUpToLimit(4) - inBoth;
  const sixOnly = multiplesUpToLimit(6) - inBoth;
  const [leftX, rightX, centreY, radius] = [190, 330, 200, 140];
  const middleX = (leftX + rightX) / 2;
  const halfChord = Math.sqrt(radius ** 2 - (middleX - leftX) ** 2);
  const [top, bottom] = [centreY - halfChord, centreY + halfChord].map((y) => Math.round(y * 100) / 100);
  // both circles are tinted, then the overlap is painted over in the paper colour and the two outlines drawn on top
  let body = ring(leftX, centreY, radius, { fill: TINT }) + ring(rightX, centreY, radius, { fill: TINT });
  body += `<path class="line" d="M${middleX} ${top} A${radius} ${radius} 0 0 1 ${middleX} ${bottom} A${radius} ${radius} 0 0 1 ${middleX} ${top} Z" style="fill:var(--paper,#f8f5ee)"/>`;
  body += ring(leftX, centreY, radius) + ring(rightX, centreY, radius);
  body += text(150, 38, 'multiples of 4') + text(370, 38, 'multiples of 6');
  body += text(120, 196, String(fourOnly), { cls: 'big' }) + text(120, 232, 'counted', { cls: 'small' });
  body += text(400, 196, String(sixOnly), { cls: 'big' }) + text(400, 232, 'counted', { cls: 'small' });
  body += text(middleX, 176, String(inBoth), { cls: 'big' }) + text(middleX, 214, 'left out', { cls: 'small' });
  body += seg(middleX, 240, middleX, 352, 'guide') + text(middleX, 382, 'overlap: multiples of 12', { cls: 'small' });
  return `<figure class="figure-lg">${frame('fig-read-venn', 'Two overlapping circles, multiples of 4 and multiples of 6, up to 200',
    'Each of the three regions has its count written in it. The two outer parts are tinted and marked counted. The overlap, the multiples of 12, is left untinted and marked left out.',
    body, { height: 400 })}<figcaption>The tinted parts are the numbers asked for: multiples of exactly one of 4 and 6. The untinted overlap is left out.</figcaption></figure>`;
}

export const FIGURES = { 'habit-read-question-venn': vennOfMultiples };
