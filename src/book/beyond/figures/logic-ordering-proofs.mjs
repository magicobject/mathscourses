// Figures for logic-ordering-proofs: which line of a proof rests on which, as arrows meaning "is used by".
import { frame, rect, text, arrow } from '../../alevel/term-figures/draw.mjs';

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

export const FIGURES = {
  'logic-ordering-proofs-odd': oddSquare,
  'logic-ordering-proofs-parity': bothOdd,
};
