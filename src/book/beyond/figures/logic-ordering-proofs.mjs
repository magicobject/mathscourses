// Figures for logic-ordering-proofs: which line of a proof rests on which, as arrows meaning "is used by".
import { frame, rect, text, arrow, seg, TINT } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;
const node = (cx, cy, name) => rect(cx - 36, cy - 30, 72, 60) + text(cx, cy + 9, name, { cls: 'big' });

const oddSquare = () => wrap(frame('fig-logic-uses-odd', 'Which line of the proof about an odd square uses which',
  'Four boxes lettered Q, P, R and S. Arrows run from Q to P and from Q to R, and from P to S and from R to S. P is above R, and both are between Q and S.',
  node(60, 130, 'Q') + node(260, 55, 'P') + node(260, 205, 'R') + node(460, 130, 'S')
  + arrow(98, 112, 222, 62) + arrow(98, 148, 222, 198) + arrow(298, 62, 422, 112) + arrow(298, 198, 422, 148),
  { height: 260 }),
'An arrow means “is used by”. P and R use nothing of each other, so either can come first.');

const bothOdd = () => wrap(frame('fig-logic-uses-parity', 'Which line of the proof about two odd numbers uses which',
  'Five boxes. Arrows run from R to P, from P to S and from S to T in a row. A separate box Q has one arrow up to T.',
  node(50, 60, 'R') + node(190, 60, 'P') + node(330, 60, 'S') + node(470, 60, 'T') + node(470, 210, 'Q')
  + arrow(88, 60, 152, 60) + arrow(228, 60, 292, 60) + arrow(368, 60, 432, 60) + arrow(470, 178, 470, 94),
  { height: 260 }),
'Q rests on nothing and is used only by T, so it can go anywhere before T.');

/** Induction as a chain: the base case, then the step carrying the result from each value of n to the next. */
function chainOfCases() {
  const links = [['1', 56], ['2', 56], ['3', 56], ['…', 28], ['k', 56], ['k+1', 64]];
  const gap = 38;
  let x = (520 - links.reduce((sum, [, width]) => sum + width, 0) - gap * (links.length - 1)) / 2;
  let body = text(x, 32, 'base case', { cls: 'small', anchor: 'start' }) + text(300, 74, 'the statement for n =', { cls: 'small' });
  links.forEach(([name, width], index) => {
    if (name !== '…') body += rect(x, 90, width, 56, { fill: index === 0 ? TINT : '' });
    body += text(x + width / 2, 126, name);
    if (index === 0) body += seg(x + width / 2, 42, x + width / 2, 86, 'guide');
    if (index < links.length - 1) body += arrow(x + width + 3, 118, x + width + gap - 3, 118);
    x += width + gap;
  });
  body += text(260, 184, 'each arrow is the step', { cls: 'small' });
  return wrap(frame('fig-logic-induction', 'Induction as a chain of cases, each handing on to the next',
    'A row of boxes for n = 1, 2, 3 and so on to k and k + 1, with an arrow from each to the next, standing for the step. The first box is tinted and labelled base case.',
    body, { height: 200 }),
  'Each box is the statement for one value of n. The step, proved once for a general k, is every arrow.');
}

export const FIGURES = {
  'logic-ordering-proofs-chain': chainOfCases,
  'logic-ordering-proofs-odd': oddSquare,
  'logic-ordering-proofs-parity': bothOdd,
};
