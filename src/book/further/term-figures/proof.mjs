// Pictures for the Further Pure proof glossary terms (glossary/proof.mjs): { '<term id>': '<svg ...>' }, drawn in pixels with frame().
import { frame, text, rect, arrow, numline, TINT } from '../../alevel/term-figures/draw.mjs';

function labelledBox(cx, cy, w, h, t, { fill = '' } = {}) {
  return rect(cx - w / 2, cy - h / 2, w, h, { fill }) + text(cx, cy + 8, t, {});
}

function proofByInduction() {
  const cy = 150;
  const w = 58;
  const h = 56;
  const centres = [45, 135, 225, 350, 458];
  const widths = [w, w, w, w, 84];
  const names = ['P(1)', 'P(2)', 'P(3)', 'P(k)', 'P(k+1)'];
  let body = '';
  centres.forEach((cx, i) => { body += labelledBox(cx, cy, widths[i], h, names[i], { fill: i === 0 ? TINT : '' }); });
  for (const [a, b] of [[0, 1], [1, 2], [3, 4]]) body += arrow(centres[a] + widths[a] / 2 + 4, cy, centres[b] - widths[b] / 2 - 4, cy, { colour: 'strand', width: 4 });
  body += text(288, cy + 8, '...', { cls: 'big' });
  body += text(45, cy - 76, 'basis', { cls: 'small' }) + text(45, cy - 40, 'true', { cls: 'small' });
  body += text(398, cy - 56, 'step', { cls: 'small' });
  body += text(260, 262, 'P(1) is true, and each one', { cls: 'small' }) + text(260, 298, 'makes the next one true,', { cls: 'small' });
  body += text(260, 334, 'so every P(n) is true', { cls: 'small' });
  return frame('proof-by-induction', 'How proof by induction works', 'A row of boxes labelled P of 1, P of 2, P of 3, a gap marked with dots, then P of k and P of k plus 1. The first box is shaded and marked basis, true. An arrow runs from each box to the next, and the arrow from P of k to P of k plus 1 is marked step. Below, the sentence says that P of 1 is true and each one makes the next one true, so every P of n is true.', body);
}

function inductionStep() {
  const cy = 140;
  let body = labelledBox(110, cy, 150, 70, 'P(k)', { fill: TINT }) + labelledBox(410, cy, 150, 70, 'P(k+1)', {});
  body += arrow(190, cy, 330, cy, { colour: 'strand', width: 5 });
  body += text(110, cy - 56, 'assume this', { cls: 'small' }) + text(410, cy - 56, 'show this', { cls: 'small' });
  body += text(260, cy - 18, 'step', { cls: 'small' });
  body += text(260, 250, 'write the k + 1 case using the k case,', { cls: 'small' });
  body += text(260, 282, 'use the assumption once, and reach the target', { cls: 'small' });
  return frame('induction-step', 'The inductive step', 'Two boxes joined by an arrow. The left box, shaded, is labelled P of k and marked assume this. The right box is labelled P of k plus 1 and marked show this. The arrow between them is labelled step. Below, a line says to write the k plus 1 case using the k case, use the assumption once, and reach the target.', body);
}

function startingValueInduction() {
  const min = 0;
  const max = 7;
  const x0 = 50;
  const x1 = 470;
  const X = (v) => x0 + ((v - min) / (max - min)) * (x1 - x0);
  let body = numline({ y: 140, min, max, step: 1, marks: [1, 2, 3, 4, 5, 6].map((at) => ({ at, open: at < 3 })) });
  body += text(X(1.5), 90, 'false', { cls: 'small' }) + text(X(4.5), 90, 'true from here on', { cls: 'small' });
  body += text(X(3), 214, 'starting value', { cls: 'small' });
  body += text(260, 290, 'the claim n^2 > 2n + 1 for n = 1, 2, 3, ...', { cls: 'small' });
  return frame('starting-value-induction', 'A starting value other than 1', 'A number line with the whole numbers 1 to 6 marked. The dots at 1 and 2 are open and marked false, and the dots from 3 onwards are filled and marked true from here on. The value 3 is labelled starting value. The caption gives the claim n squared greater than 2n plus 1.', body);
}

export const FIGS = {
  'proof-by-induction': proofByInduction(),
  'induction-step': inductionStep(),
  'starting-value-induction': startingValueInduction(),
};
