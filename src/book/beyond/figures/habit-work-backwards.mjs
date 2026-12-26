// Figures for habit-work-backwards. The values in each picture are computed from the steps of its example.
import { graph, frame, text, seg, ring, box, arrow } from '../../alevel/term-figures/draw.mjs';

const wrap = (body, caption) => `<figure class="figure-lg">${body}<figcaption>${caption}</figcaption></figure>`;
const signed = (value) => String(value).replace('-', '−');

/** Double and add 7 to reach 31, then the same chain run back with each step undone. */
function flow() {
  const answer = 31;
  const middle = answer - 7;
  const start = middle / 2;
  const columns = [50, 260, 470];
  const [forwardY, backY] = [70, 200];
  const node = (x, y, value) => box(x, y, 70, 56, value);
  let body = text(260, 22, 'forwards', { cls: 'alt' }) + text(260, 152, 'backwards', { cls: 'alt' });
  body += node(columns[0], forwardY, '?') + node(columns[1], forwardY, '…') + node(columns[2], forwardY, String(answer));
  body += node(columns[0], backY, String(start)) + node(columns[1], backY, String(middle)) + node(columns[2], backY, String(answer));
  body += arrow(91, forwardY, 219, forwardY) + arrow(301, forwardY, 429, forwardY);
  body += arrow(429, backY, 301, backY) + arrow(219, backY, 91, backY);
  body += text(155, forwardY - 14, 'double', { cls: 'small' }) + text(365, forwardY - 14, 'add 7', { cls: 'small' });
  body += text(365, backY - 14, 'subtract 7', { cls: 'small' }) + text(155, backY - 14, 'halve', { cls: 'small' });
  return wrap(frame('fig-back-flow', 'A chain of two steps, run forwards and then backwards',
    `The top row runs left to right: an unknown number, double, add 7, giving ${answer}. The bottom row runs right to left from ${answer}: subtract 7 to reach ${middle}, then halve to reach ${start}.`,
    body, { height: 240 }),
  'Read the top row from left to right and the bottom row from right to left. Each step is undone, the last one first.');
}

/** A curved arrow: a quadratic path with a head pointing the way it arrives. */
function arc([x1, y1], [controlX, controlY], [x2, y2], returning) {
  const length = Math.hypot(x2 - controlX, y2 - controlY);
  const [ux, uy] = [(x2 - controlX) / length, (y2 - controlY) / length];
  return `<path class="${returning ? 'curve' : 'curve-b'}" d="M${x1} ${y1} Q${controlX} ${controlY} ${x2} ${y2}"/>`
    + arrow(x2 - ux * 17, y2 - uy * 17, x2, y2, { colour: returning ? 'strand' : 'ink', width: 4 });
}

/** The safe totals in the race to 20, found back from the end, and one round of play from 14. */
function game() {
  const [target, largestStep] = [20, 2];
  const period = largestStep + 1;
  const good = Array.from({ length: target + 1 }, (_, value) => value).filter((value) => value > 0 && (target - value) % period === 0);
  const X = (value) => 30 + value * 23;
  let line = seg(X(0) - 10, 60, X(target) + 10, 60, 'axis');
  for (let value = 0; value <= target; value += 1) line += seg(X(value), 52, X(value), 68, 'tick');
  line += text(X(0), 104, '0', { cls: 'small' });
  for (const value of good) line += ring(X(value), 60, 21, { fill: 'var(--paper,#f8f5ee)' }) + text(X(value), 68, String(value), { cls: 'small' });
  const track = frame('fig-back-track', `The good totals on a number line from 0 to ${target}`,
    `A number line from 0 to ${target} with rings round ${good.join(', ')}. The ringed totals are ${period} apart.`,
    line, { height: 115 });

  const mine = 14;
  const reply = mine + period;
  const level = 130;
  let body = text(260, 24, 'their move: add 1 or 2', { cls: 'small' });
  [70, 195, 325, 450].forEach((x, index) => {
    const value = mine + index;
    if (good.includes(value)) body += ring(x, level, 27);
    body += text(x, level + 9, String(value));
  });
  body += arc([80, 100], [137, 45], [195, 108], false) + arc([60, 100], [190, -20], [325, 108], false);
  body += arc([195, 152], [325, 290], [462, 162], true) + arc([325, 152], [385, 215], [440, 162], true);
  body += text(260, 260, `your move: up to ${reply}`, { cls: 'small' });
  const round = frame('fig-back-round', `One round of play from ${mine}`,
    `The totals ${mine} to ${reply}. Dashed arrows above go from ${mine} to ${mine + 1} and to ${mine + 2}, the two moves your opponent can make. Solid arrows below go from each of those to ${reply}. ${mine} and ${reply} are ringed.`,
    body, { height: 275 });
  return wrap(track + round, `Ringed totals are good ones to say. From ${mine}, whichever dashed move your opponent makes, a solid move takes you to ${reply}.`);
}

/** y = x - 5 against both halves of y^2 = x + 7: squaring finds a meeting on each. */
function extraneous() {
  const root = (x) => Math.sqrt(Math.max(x + 7, 0));
  // squaring x - 5 = sqrt(x + 7) gives x^2 - 11x + 18 = 0
  const [dashedAt, solidAt] = [-1, 1].map((sign) => (11 + sign * Math.sqrt(11 * 11 - 4 * 18)) / 2);
  const p = graph({ xmin: -8, xmax: 12, ymin: -5.5, ymax: 6, grid: false, ticks: false, height: 380 });
  p.curve(root, { from: -7, samples: 2000 });
  p.curve((x) => -root(x), { from: -7, cls: 'curve-b', samples: 2000 });
  p.line(-8, -13, 12, 7);
  p.line(solidAt, 0, solidAt, solidAt - 5, { cls: 'guide' }).line(dashedAt, 0, dashedAt, dashedAt - 5, { cls: 'guide' });
  p.point(solidAt, solidAt - 5).point(dashedAt, dashedAt - 5);
  p.text(solidAt, 0, `x = ${solidAt}`, { dy: 30 }).text(dashedAt, 0, `x = ${dashedAt}`, { dy: -12 });
  p.text(9.6, 5.2, 'y = x - 5', { anchor: 'end' });
  p.text(-4.4, 3.5, 'y = √(x + 7)', { cls: 'alt' }).text(-4.4, -3.8, 'y = −√(x + 7)');
  return wrap(p.svg({
    id: 'fig-back-extraneous',
    title: 'The line y = x − 5 and both halves of the squared equation',
    desc: `The solid curve y = √(x + 7) and its mirror image below the x-axis, dashed, together form a sideways U. The line y = x − 5 meets the solid half at x = ${solidAt} and the dashed half at x = ${dashedAt}.`,
  }), 'Squaring cannot tell the two halves apart, so it finds both meetings. Only the one on the solid half solves the original equation.');
}

/** g(g(x)) = 8 undone one link at a time, from right to left, for g(x) = x^2 - 2x. */
function tree() {
  // g(t) = c means (t - 1)^2 = c + 1, so there are two real branches when c + 1 > 0 and none when c + 1 < 0.
  const undo = (value) => (value + 1 < 0 ? [] : [1 + Math.sqrt(value + 1), 1 - Math.sqrt(value + 1)]);
  const [upper, lower] = undo(8);
  const underRoot = upper + 1; // the x branches from the upper value are 1 ± √(upper + 1)
  let body = text(70, 24, 'x', { cls: 'alt' }) + text(280, 24, 'y = g(x)', { cls: 'alt' }) + text(462, 24, 'g(y)', { cls: 'alt' });
  body += box(462, 180, 70, 56, '8') + box(280, 110, 84, 56, String(upper)) + box(280, 250, 84, 56, String(lower));
  body += box(70, 70, 120, 56, `1 + √${underRoot}`) + box(70, 150, 120, 56, `1 - √${underRoot}`);
  body += arrow(425, 166, 324, 118) + arrow(425, 194, 324, 242);
  body += arrow(236, 98, 132, 74) + arrow(236, 122, 132, 146);
  if (undo(lower).length === 0) {
    body += arrow(236, 250, 102, 250, { dash: '10 8' });
    body += seg(52, 232, 88, 268, 'curve-c') + seg(52, 268, 88, 232, 'curve-c');
    body += text(70, 302, 'no real x', { cls: 'small' });
  }
  return wrap(frame('fig-back-tree', 'Undoing g(g(x)) = 8 one link at a time',
    `A tree read from right to left. From 8 two branches go to y = ${upper} and y = ${signed(lower)}. From ${upper} two branches go to 1 + √${underRoot} and 1 − √${underRoot}. The branch from ${signed(lower)} ends in a cross marked no real x.`,
    body, { height: 320 }),
  'Start at the right. Each step back can split in two, and a branch with no real value of x stops.');
}

export const FIGURES = {
  'habit-work-backwards-flow': flow,
  'habit-work-backwards-game': game,
  'habit-work-backwards-extraneous': extraneous,
  'habit-work-backwards-tree': tree,
};
