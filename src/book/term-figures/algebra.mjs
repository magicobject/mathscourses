// Glossary pictures: algebra, sequences and inequality regions. Keys are glossary term ids.
import { COL, FILL, line, poly, rect, dot, path, txt, arrow, fig, axes, curve } from './lib.mjs';

const MINUS = '&minus;';
const note = (x, y, s, color = COL.ink, size = 15, anchor = 'middle') => txt(x, y, s, { color, size, anchor, halo: false });
const box = (x, y, w, h, label, { fill = FILL.blue, size = 20, stroke = COL.navy } = {}) => `${rect(x, y, w, h, { fill, stroke, w: 2.5 })}${note(x + w / 2, y + h / 2 + size * 0.34, label, COL.ink, size)}`;
const arc = (x0, x1, y, lift, color, w = 3) => path(`M${x0} ${y} Q${(x0 + x1) / 2} ${y - lift} ${x1} ${y}`, { stroke: color, w });

/** A row of boxes holding the terms of a sequence, with a labelled curved arrow from each box to the next. */
const termRow = (terms, step, { y = 96, color = COL.teal, boxW = 40, gap = 22 } = {}) => {
  const x0 = (320 - (terms.length * boxW + (terms.length - 1) * gap)) / 2;
  return terms.map((t, i) => {
    const x = x0 + i * (boxW + gap);
    const next = i < terms.length - 1 ? arc(x + boxW / 2, x + boxW + gap + boxW / 2, y, 40, color) + note(x + boxW + gap / 2, y - 32, step, color, 16) : '';
    return box(x, y, boxW, 40, String(t)) + next;
  }).join('');
};
const machine = (x, y, label, w = 70) => `${rect(x, y, w, 50, { fill: FILL.orange, stroke: COL.orange, w: 3 })}${note(x + w / 2, y + 32, label, COL.ink, 20)}`;

export const FIGS = {
  'term': fig('The expression 3x plus 5y minus 2 written as three separate boxes, each with the word term underneath, with the plus and minus signs between the boxes',
    `${box(20, 64, 72, 50, '3x', { size: 26 })}${note(108, 100, '+', COL.ink, 28)}${box(124, 64, 72, 50, '5y', { size: 26 })}${note(212, 100, MINUS, COL.ink, 28)}${box(228, 64, 72, 50, '2', { size: 26 })}${[56, 160, 264].map((x) => note(x, 142, 'term', COL.pink, 17)).join('')}${note(160, 184, 'terms are separated by + and &minus; signs', COL.grey, 14)}`),

  'coefficient': fig('The term 7x with the 7 in a pink box labelled as the coefficient, the number that multiplies, and the x in a teal box labelled as the unknown',
    `${box(86, 56, 70, 64, '7', { fill: FILL.pink, size: 38, stroke: COL.pink })}${box(160, 56, 70, 64, 'x', { fill: FILL.green, size: 38, stroke: COL.teal })}${line([121, 124], [121, 146], { stroke: COL.pink, w: 2.5 })}${line([195, 124], [195, 146], { stroke: COL.teal, w: 2.5 })}${note(130, 166, 'coefficient', COL.pink, 17, 'end')}${note(130, 186, 'the number multiplying', COL.grey, 13, 'end')}${note(188, 166, 'unknown', COL.teal, 17, 'start')}${note(188, 186, 'a letter', COL.grey, 13, 'start')}`),

  'expression': fig('The algebra 3x plus 5 inside a box, with a note that it has no equals sign, so it is a statement that can be simplified but not solved',
    `${rect(50, 56, 220, 70, { fill: FILL.blue, w: 3 })}${note(160, 104, '3x + 5', COL.ink, 38)}${note(160, 156, 'no equals sign', COL.pink, 18)}${note(160, 180, 'so there is nothing to solve', COL.grey, 14)}`),

  'equation': (() => {
    const beam = [[50, 66], [270, 66]];
    const pan = (x) => `${line([x, 66], [x - 22, 116], { w: 2 })}${line([x, 66], [x + 22, 116], { w: 2 })}${line([x - 34, 116], [x + 34, 116], { w: 5 })}`;
    return fig('A balance with a flat beam on a central stand; the left pan holds x plus 3 and the right pan holds 7, and the beam is level because both sides are equal',
      `${line(...beam, { w: 5 })}${poly([[160, 66], [136, 150], [184, 150]], { fill: FILL.grey })}${line([120, 150], [200, 150], { w: 5 })}${pan(70)}${pan(250)}${box(40, 80, 60, 32, 'x + 3', { size: 17 })}${box(224, 80, 52, 32, '7', { size: 17 })}${dot([160, 66], COL.pink, 7)}${note(160, 184, 'both sides must stay equal', COL.pink, 16)}${note(160, 38, '=', COL.pink, 34)}`);
  })(),

  'expand': (() => {
    const [x0, y0, cw, rh] = [70, 40, [110, 66], [84, 44]];
    const cells = [[0, 0, 'x&sup2;', FILL.blue], [1, 0, '3x', FILL.green], [0, 1, '2x', FILL.green], [1, 1, '6', FILL.orange]];
    const at = (c, r) => [x0 + (c ? cw[0] : 0), y0 + (r ? rh[0] : 0)];
    return fig('A rectangle split into four parts, with x and 3 marked along the top and x and 2 down the side; the four parts are labelled x squared, 3x, 2x and 6, showing a product of two brackets multiplied out',
      `${cells.map(([c, r, label, fill]) => `${rect(at(c, r)[0], at(c, r)[1], cw[c], rh[r], { fill, w: 3 })}${note(at(c, r)[0] + cw[c] / 2, at(c, r)[1] + rh[r] / 2 + 7, label, COL.ink, 22)}`).join('')}`
      + `${note(x0 + cw[0] / 2, y0 - 10, 'x', COL.pink, 20)}${note(x0 + cw[0] + cw[1] / 2, y0 - 10, '3', COL.pink, 20)}${note(x0 - 14, y0 + rh[0] / 2 + 7, 'x', COL.pink, 20)}${note(x0 - 14, y0 + rh[0] + rh[1] / 2 + 7, '2', COL.pink, 20)}${note(160, 190, 'each part: one letter or number times another', COL.grey, 14)}`);
  })(),

  'factorise': (() => {
    const [x0, y0, cw, rh] = [96, 52, [100, 60], [76, 40]];
    return fig('One large rectangle whose sides are marked x plus 3 across the top and x plus 2 down the side, with the total area written in the middle as a sum, showing an expression written as a product of brackets',
      `${rect(x0, y0, cw[0] + cw[1], rh[0] + rh[1], { fill: FILL.green, w: 4 })}${note(x0 + (cw[0] + cw[1]) / 2, y0 + (rh[0] + rh[1]) / 2 + 6, 'x&sup2; + 5x + 6', COL.ink, 22)}${line([x0 + cw[0], y0], [x0 + cw[0], y0 + rh[0] + rh[1]], { w: 1.5, dash: '4 5', stroke: '#8793a3' })}${line([x0, y0 + rh[0]], [x0 + cw[0] + cw[1], y0 + rh[0]], { w: 1.5, dash: '4 5', stroke: '#8793a3' })}`
      + `${note(x0 + (cw[0] + cw[1]) / 2, y0 - 12, '(x + 3)', COL.pink, 20)}${note(x0 - 10, y0 + (rh[0] + rh[1]) / 2 + 6, '(x + 2)', COL.pink, 20, 'end')}${note(160, 190, 'area = length &times; width', COL.grey, 14)}`);
  })(),

  'difference-of-two-squares': (() => {
    const [a, b] = [76, 32];
    return fig('On the left a large square with a small square cut out of one corner; on the right the same area rearranged into a long rectangle, with its sides marked a plus b and a minus b',
      `${poly([[16, 56], [16 + a - b, 56], [16 + a - b, 56 + b], [16 + a, 56 + b], [16 + a, 56 + a], [16, 56 + a]], { fill: FILL.blue, w: 3 })}${note(16 + a / 2, 56 + a + 20, 'a', COL.pink, 18)}${note(16 + a - b / 2, 56 + b / 2 + 6, 'b', COL.pink, 15)}${note(16 + a / 2, 46, 'a&sup2; &minus; b&sup2;', COL.ink, 17)}`
      + `${arrow([112, 100], [150, 100], { stroke: COL.grey, w: 3 })}${rect(160, 78, a + b, a - b, { fill: FILL.green, w: 3 })}${note(160 + (a + b) / 2, 68, 'a + b', COL.pink, 18)}${note(160 + a + b + 8, 78 + (a - b) / 2 + 6, 'a &minus; b', COL.pink, 17, 'start')}${note(160 + (a + b) / 2, 78 + (a - b) / 2 + 7, '(a + b)(a &minus; b)', COL.ink, 15)}${note(160, 190, 'same area, so the two are equal', COL.grey, 14)}`);
  })(),

  'function': fig('A box labelled f with an arrow going in from the left marked input x and an arrow coming out on the right marked output f of x',
    `${machine(110, 70, 'f', 100)}${arrow([30, 95], [108, 95], { w: 4 })}${arrow([212, 95], [296, 95], { w: 4 })}${note(60, 78, 'x', COL.pink, 22)}${note(60, 124, 'input', COL.grey, 15)}${note(256, 78, 'f(x)', COL.pink, 20)}${note(256, 124, 'output', COL.grey, 15)}${note(160, 160, 'one input gives one output', COL.grey, 15)}`),

  'composite-function': fig('Two boxes in a row: the first labelled g and the second labelled f, with an arrow from x into g, an arrow from g of x into f, and an arrow out marked f of g of x',
    `${arrow([8, 96], [66, 96], { w: 3.5 })}${machine(68, 70, 'g', 60)}${arrow([130, 96], [186, 96], { w: 3.5 })}${machine(188, 70, 'f', 60)}${arrow([250, 96], [312, 96], { w: 3.5 })}${note(36, 76, 'x', COL.pink, 20)}${note(158, 76, 'g(x)', COL.pink, 17)}${note(284, 76, 'f(g(x))', COL.pink, 15)}${note(160, 160, 'do g first, then f', COL.grey, 16)}`),

  'inverse-function': fig('Two rows of boxes: the top row takes x through a box f to give y, and the bottom row takes y back through a box f inverse to give x again, with the arrows pointing backwards',
    `${arrow([8, 52], [78, 52], { w: 3.5 })}${machine(80, 28, 'f', 70)}${arrow([152, 52], [236, 52], { w: 3.5 })}${note(40, 36, 'x', COL.pink, 19)}${note(194, 36, 'y', COL.pink, 19)}`
    + `${arrow([312, 140], [242, 140], { stroke: COL.teal, w: 3.5 })}${machine(160, 116, 'f&minus;&sup1;', 80)}${arrow([156, 140], [84, 140], { stroke: COL.teal, w: 3.5 })}${note(278, 124, 'y', COL.teal, 19)}${note(120, 124, 'x', COL.teal, 19)}${note(160, 190, 'the inverse undoes f', COL.grey, 15)}`),

  'inverse-operation': fig('Two numbers, 5 and 15, with a curved arrow above them from 5 to 15 marked times 3 and a curved arrow below them from 15 back to 5 marked divide by 3',
    `${box(40, 80, 60, 44, '5', { size: 24 })}${box(220, 80, 60, 44, '15', { size: 24 })}${path('M100 80 Q160 20 220 80', { stroke: COL.teal, w: 4 })}${arrow([212, 70], [220, 80], { stroke: COL.teal, w: 4 })}${note(160, 44, '&times; 3', COL.teal, 22)}${path('M220 124 Q160 184 100 124', { stroke: COL.pink, w: 4 })}${arrow([108, 134], [100, 124], { stroke: COL.pink, w: 4 })}${note(160, 172, '&divide; 3', COL.pink, 22)}`),

  'linear-sequence': (() => {
    const g = axes({ x0: 0, x1: 5, y0: 0, y1: 13, left: 40, right: 270, top: 22, bottom: 172, labels: false, xName: 'n', yName: 'term' });
    const pts = [[1, 2], [2, 5], [3, 8], [4, 11]].map(([x, y]) => [g.X(x), g.Y(y)]);
    return fig('A graph with position across and the term up showing four dots that lie exactly on one straight dashed line, which is what a linear sequence looks like',
      `${g.svg}${line([g.X(0.4), g.Y(0.2)], [g.X(4.6), g.Y(12.8)], { stroke: COL.grey, w: 2.5, dash: '6 5' })}${pts.map((p) => dot(p, COL.pink, 7)).join('')}${note(g.X(0.3), g.Y(11.5), 'a straight line', COL.grey, 15, 'start')}`);
  })(),

  'common-difference': (() => {
    const terms = [2, 5, 8, 11];
    return fig('Four bars rising like steps, each bar the same amount taller than the one before; the matching step between each pair of bars is marked plus 3',
      `${terms.map((t, i) => rect(40 + i * 62, 172 - t * 12, 52, t * 12, { fill: FILL.blue, w: 2.5 })).join('')}${[0, 1, 2].map((i) => note(66 + (i + 1) * 62, 172 - terms[i + 1] * 12 - 8, '+3', COL.pink, 17)).join('')}${note(160, 192, 'the same step every time', COL.grey, 14)}`);
  })(),

  'geometric-sequence': fig('Five boxes holding 1, 2, 4, 8 and 16 with a curved arrow from each box to the next, each marked times 2',
    termRow([1, 2, 4, 8, 16], '&times;2', { boxW: 38, gap: 24, color: COL.pink }) + note(160, 172, 'multiply by the same number each time', COL.grey, 15)),

  'term-to-term-rule': fig('Four boxes holding 3, 5, 9 and 17 with a curved arrow from each box to the next, each marked times 2 then minus 1; the rule says how to get the next term from the one before',
    termRow([3, 5, 9, 17], '&times;2 &minus; 1', { boxW: 44, gap: 38, color: COL.teal }) + note(160, 172, 'the rule uses the term before', COL.grey, 15)),

  'position-to-term-rule': (() => {
    const pos = [1, 2, 3, 4];
    const terms = [7, 11, 15, 19];
    const xs = pos.map((_, i) => 70 + i * 62);
    return fig('A table with the position numbers 1 to 4 in a top row and the matching terms in a bottom row, with an arrow from each position down to its term and the rule four times the position plus three written between them',
      `${note(8, 44, 'position', COL.grey, 14, 'start')}${pos.map((p, i) => box(xs[i] - 20, 52, 40, 36, String(p), { size: 19 })).join('')}${pos.map((_, i) => arrow([xs[i], 90], [xs[i], 132], { stroke: COL.pink, w: 3 })).join('')}${note(8, 166, 'term', COL.grey, 14, 'start')}${terms.map((t, i) => box(xs[i] - 20, 136, 40, 36, String(t), { size: 19, fill: FILL.green })).join('')}${note(160, 194, 'term = 4 &times; position + 3', COL.pink, 16)}`);
  })(),

  'quadratic-sequence': (() => {
    const rows = [[3, 6, 11, 18], [3, 5, 7], [2, 2]];
    const ys = [44, 100, 156];
    const names = ['the sequence', 'first differences', 'second differences (the same)'];
    return fig('Three rows of numbers: a sequence, the differences between neighbouring terms below it, and the differences of those differences at the bottom, which are all the same',
      rows.map((row, r) => `${note(10, ys[r] - 14, names[r], r === 2 ? COL.pink : COL.grey, 13, 'start')}${row.map((v, i) => `${box(30 + r * 28 + i * 56 - 17 + 12, ys[r], 40, 30, String(v), { size: 17, fill: r === 2 ? FILL.pink : FILL.blue })}`).join('')}`).join(''));
  })(),

  'boundary-line': (() => {
    const panel = (x, dashed, caption, sub) => `${rect(x, 24, 136, 118, { fill: '#fff', w: 2, stroke: '#8793a3' })}${poly([[x, 120], [x + 136, 48], [x + 136, 142], [x, 142]], { fill: FILL.pink, stroke: 'none', w: 0 })}${line([x, 120], [x + 136, 48], { stroke: COL.pink, w: 4.5, dash: dashed ? '9 7' : undefined })}${note(x + 68, 166, caption, COL.ink, 16)}${note(x + 68, 186, sub, COL.grey, 13)}`;
    return fig('Two boxes each with a sloping line and the area below it shaded: in the first box the line is solid, and in the second the line is dashed',
      `${panel(14, false, 'solid line', 'points on it count')}${panel(170, true, 'dashed line', 'points on it do not count')}`);
  })(),

  'solution-region': (() => {
    const g = axes({ x0: 0, x1: 6, y0: 0, y1: 6, left: 40, right: 270, top: 22, bottom: 176, labels: false, xName: 'x', yName: 'y' });
    const P = (x, y) => [g.X(x), g.Y(y)];
    return fig('A grid with three straight lines, one vertical, one horizontal and one sloping down, enclosing a shaded triangle marked R, the region where all three rules are true',
      `${g.svg}${poly([P(1, 1), P(4, 1), P(1, 4)], { fill: FILL.pink, stroke: 'none', w: 0 })}${line(P(1, 0), P(1, 6), { stroke: COL.pink, w: 3.5 })}${line(P(0, 1), P(6, 1), { stroke: COL.teal, w: 3.5 })}${line(P(0, 5), P(5, 0), { stroke: COL.orange, w: 3.5 })}${note(...P(1.7, 1.9).map((n, i) => (i ? n + 6 : n)), 'R', COL.ink, 26)}`);
  })(),

  'quadratic-inequality': (() => {
    const f = (x) => (x - 0.5) * (x - 0.5) - 4;
    const g = axes({ x0: -3, x1: 4, y0: -5, y1: 5, left: 36, right: 280, top: 24, bottom: 182, labels: false, xName: 'x', yName: 'y' });
    return fig('A U-shaped curve crossing the horizontal x axis at two points; the part of the curve below the axis, and the stretch of the axis directly above it between the two crossing points, are drawn thick and pink',
      `${g.svg}${curve(f, -1.5, 2.5, g.X, g.Y, { stroke: COL.pink, w: 6 }, 40)}${curve(f, -2.4, -1.5, g.X, g.Y, { stroke: COL.navy, w: 3 })}${curve(f, 2.5, 3.4, g.X, g.Y, { stroke: COL.navy, w: 3 })}${line([g.X(-1.5), g.Y(0)], [g.X(2.5), g.Y(0)], { stroke: COL.pink, w: 7 })}${dot([g.X(-1.5), g.Y(0)], COL.navy, 6)}${dot([g.X(2.5), g.Y(0)], COL.navy, 6)}${note(g.X(0.5), g.Y(0) - 16, 'curve below the axis', COL.pink, 15)}`);
  })(),
};
