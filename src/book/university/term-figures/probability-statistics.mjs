// Pictures of the glossary words of Probability and statistics. docs/glossary-structure.md, section 4.
import { TINT, arrow, dot, frame, rect, text } from '../../alevel/term-figures/draw.mjs';

const OUTCOMES = [{ name: 'HH', heads: 2 }, { name: 'HT', heads: 1 }, { name: 'TH', heads: 1 }, { name: 'TT', heads: 0 }];

/** Two tosses of a coin: an arrow from each outcome to the number of heads in it. */
function randomVariable() {
  const outcomeY = (index) => 98 + index * 62;
  const valueY = (heads) => 191 + (1 - heads) * 80;
  const body = rect(60, 60, 130, 262, { fill: TINT, rx: 40 }) + text(125, 38, 'outcomes') + text(395, 38, 'numbers')
    + OUTCOMES.map(({ name, heads }, index) => text(110, outcomeY(index) + 8, name) + dot(158, outcomeY(index)) + arrow(172, outcomeY(index), 378, valueY(heads), { colour: 'strand' })).join('')
    + [0, 1, 2].map((heads) => text(405, valueY(heads) + 9, String(heads), { cls: 'big' })).join('');
  return frame('random-variable', 'A random variable is a function', 'Four outcomes of two coin tosses on the left: HH, HT, TH and TT. An arrow goes from each to its number of heads: HH to 2, HT to 1, TH to 1 and TT to 0.', body, { height: 340 });
}

/** The six scores on a die, with the even ones inside a boundary: an event is a set of outcomes. */
function event() {
  const scores = [1, 3, 5].map((score, index) => ({ score, x: 140 + index * 120, y: 88 })).concat([2, 4, 6].map((score, index) => ({ score, x: 140 + index * 120, y: 198 })));
  const body = rect(20, 20, 480, 250, { rx: 20 }) + rect(80, 150, 360, 92, { fill: TINT, rx: 40 })
    + scores.map(({ score, x, y }) => text(x, y + 9, String(score), { cls: 'big' })).join('') + text(260, 304, 'the event \u201cthe score is even\u201d');
  return frame('event', 'An event is a set of outcomes', 'The six scores on a die inside a large box. A line is drawn round the scores 2, 4 and 6, which make up the event that the score is even.', body, { height: 324 });
}

export const FIGS = { 'random-variable': randomVariable(), event: event() };
