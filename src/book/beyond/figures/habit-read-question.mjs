// Figures for habit-read-question: which ends of a range count, on two number lines; and multiples of 4 or of 6 but not
// both, as two overlapping collections. The counts are computed.
import { frame, numline, ring, seg, text, TINT } from '../../alevel/term-figures/draw.mjs';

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

/** The whole numbers from one end to the other, first with both ends counted and then with neither. */
function endsOfARange() {
  const [low, high] = [5, 8];
  const scale = { min: 4, max: 9, x0: 50, x1: 470 };
  const X = (value) => scale.x0 + ((value - scale.min) / (scale.max - scale.min)) * (scale.x1 - scale.x0);
  const wholes = Array.from({ length: high - low + 1 }, (_, index) => low + index);
  const inside = wholes.slice(1, -1);
  const [topY, bottomY] = [110, 222];
  let body = text(260, 30, `from ${low} to ${high}: ${wholes.length} numbers`);
  body += numline({ y: topY, ...scale, marks: wholes.map((at) => ({ at })) });
  // one numbered bracket over each gap between neighbouring dots
  wholes.slice(0, -1).forEach((start, index) => {
    const [from, to, height] = [X(start) + 8, X(start + 1) - 8, topY - 26];
    body += seg(from, height, to, height) + seg(from, height, from, height + 10) + seg(to, height, to, height + 10);
    body += text((from + to) / 2, height - 10, String(index + 1), { cls: 'small' });
  });
  body += text(260, 184, `between ${low} and ${high}: ${inside.length} numbers`);
  body += numline({ y: bottomY, ...scale, marks: [{ at: low, open: true }, ...inside.map((at) => ({ at })), { at: high, open: true }] });
  return `<figure class="figure-lg">${frame('fig-read-ends', `The whole numbers from ${low} to ${high}, and those between ${low} and ${high}`,
    `Two number lines. On the first, ${wholes.join(', ')} are filled dots and the ${wholes.length - 1} gaps between them are numbered. On the second, ${low} and ${high} are hollow dots and ${inside.join(' and ')} are filled.`,
    body, { height: 270 })}<figcaption>There are ${wholes.length - 1} gaps but ${wholes.length} numbers. A hollow dot marks an end that is left out.</figcaption></figure>`;
}

export const FIGURES = {
  'habit-read-question-ends': endsOfARange,
  'habit-read-question-venn': vennOfMultiples,
};
