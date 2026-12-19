// Glossary diagrams for probability and sets (KS3). See kit.mjs for the helpers.
import { figure, line, rect, circle, ellipse, dot, text, arrow, sector, pt, path, group } from './kit.mjs';

// The pip positions on a dice face of the given size, for 1 to 6.
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const diceFace = (x, y, n, size = 44, cls = 'fw') => group(rect(x, y, size, size, cls, 6), PIPS[n].map(([px, py]) => dot(x + size / 2 + px * size * 0.26, y + size / 2 + py * size * 0.26, 4.2, 'fi')));

/** A spinner: sectors given as [angle in degrees, fill class, label], starting at the top and running clockwise. */
const spinner = (cx, cy, radius, parts) => {
  let start = 90;
  const pieces = parts.map(([size, cls, label]) => {
    const end = start - size;
    const mid = (start + end) / 2;
    const out = group(sector(cx, cy, radius, end, start, cls), text(...pt(cx, cy, radius * 0.62, mid).map((v, i) => v + (i ? 6 : 0)), label, 'lg'));
    start = end;
    return out;
  });
  return group(pieces, `<polygon class="k-hl" points="${cx - 8},${cy - radius - 16} ${cx + 8},${cy - radius - 16} ${cx},${cy - radius + 4}"/>`, dot(cx, cy, 5, 'fi'));
};

export const PROB_FIGURES = {
  probability: figure('A line from zero to one with impossible at the left end, even chance in the middle, certain at the right end, and unlikely and likely marked between',
    rect(30, 84, 260, 24, 'fb thin'), line(30, 76, 30, 116), line(160, 76, 160, 116), line(290, 76, 290, 116), text(30, 140, '0', 'xl'), text(160, 140, '1/2', 'xl'), text(290, 140, '1', 'xl'),
    text(30, 60, 'impossible', 'sm', 'start'), text(160, 40, 'even chance', 'sm'), text(290, 60, 'certain', 'sm', 'end'), text(95, 172, 'unlikely', 'lg c-teal'), text(225, 172, 'likely', 'lg c-hl')),

  outcome: figure('The six faces of a dice, one to six, each drawn in its own box',
    ...[1, 2, 3, 4, 5, 6].map((n, i) => diceFace(52 + (i % 3) * 90, 28 + Math.floor(i / 3) * 70, n, 50, 'fy')), text(160, 192, 'six possible outcomes', 'lg')),

  'sample-space': figure('A small table with heads and tails down the side for the first coin and heads and tails across the top for the second coin, with every pair of results written in the four boxes',
    ...['H', 'T'].map((v, i) => group(text(140 + i * 80, 64, v, 'xl c-hl'), text(84, 108 + i * 48, v, 'xl c-hl', 'end'))), text(180, 26, 'second coin', 'sm'), text(36, 124, 'first', 'sm'), text(36, 142, 'coin', 'sm'),
    ...[['HH', 'HT'], ['TH', 'TT']].map((row, r) => row.map((cell, c) => group(rect(100 + c * 80, 76 + r * 48, 80, 48, 'fb'), text(140 + c * 80, 108 + r * 48, cell, 'xl')))), text(160, 194, 'every possible outcome of two coins', 'sm')),

  fair: figure('A round spinner split into four equal quarters, each a different colour and numbered, with a pointer at the top',
    spinner(160, 108, 70, [[90, 'fb', '1'], [90, 'fg', '2'], [90, 'fy', '3'], [90, 'fp', '4']]), text(160, 196, 'equal sectors: equal chances', 'sm')),

  biased: figure('A round spinner where one sector takes up half the circle and the other two share the rest, each numbered, with a pointer at the top',
    spinner(160, 108, 70, [[180, 'fb', '1'], [90, 'fg', '2'], [90, 'fy', '3']]), text(160, 196, 'one outcome is much more likely', 'sm')),

  'equally-likely': figure('A coin shown heads side and tails side, each with a note that it has one chance in two',
    circle(90, 90, 50, 'fy'), text(90, 100, 'H', 'xl'), circle(230, 90, 50, 'fb'), text(230, 100, 'T', 'xl'), text(90, 170, '1 chance in 2', 'lg'), text(230, 170, '1 chance in 2', 'lg'), text(160, 98, '=', 'xl'), text(160, 30, 'same chance each', 'sm c-hl')),

  'relative-frequency': figure('A fraction with the number of times the outcome happened on the top and the number of trials on the bottom',
    text(160, 68, 'number of times it happened', 'lg c-hl'), line(40, 86, 280, 86), text(160, 120, 'number of trials', 'lg c-teal'), text(160, 172, 'an estimate of the probability', 'sm')),

  'mutually-exclusive': figure('A rectangle holding two separate circles that do not touch, one for rolling a two and one for rolling a five',
    rect(20, 24, 280, 140, 'fw'), circle(95, 94, 48, 'fb'), circle(225, 94, 48, 'fg'), text(95, 100, 'roll a 2', 'lg'), text(225, 100, 'roll a 5', 'lg'), text(160, 194, 'they cannot both happen at once', 'sm')),

  'independent-events': figure('A coin on the left and a dice face on the right, with a dashed line between them crossed out to show that neither changes the other',
    circle(70, 90, 40, 'fy'), text(70, 100, 'H', 'xl'), diceFace(206, 68, 5, 44, 'fb'), line(120, 90, 196, 90, 'dash'), line(150, 72, 166, 108, 's-hl bold'), line(166, 72, 150, 108, 's-hl bold'), text(160, 160, 'one does not change the other', 'sm')),

  'tree-diagram': figure('A tree that starts at a point on the left, splits into heads and tails for a first coin, and each of those splits again into heads and tails for a second coin, with one half written on every branch and the four endings listed',
    ...[[30, 100, 130, 60], [30, 100, 130, 140], [130, 60, 230, 30], [130, 60, 230, 80], [130, 140, 230, 120], [130, 140, 230, 170]].map(([a, b, c, d]) => line(a, b, c, d, 'thin')),
    dot(30, 100, 6, 'fi'), ...[[130, 60, 'H'], [130, 140, 'T']].map(([x, y, l]) => group(circle(x, y, 14, 'fb thin'), text(x, y + 5, l, 'lg'))), ...[[230, 30], [230, 80], [230, 120], [230, 170]].map(([x, y], i) => text(x + 12, y + 5, ['HH', 'HT', 'TH', 'TT'][i], 'lg', 'start')),
    ...[[68, 66], [68, 146], [178, 36], [178, 86], [178, 126], [178, 176]].map(([x, y]) => text(x, y, '1/2', 'sm c-hl'))),

  'venn-diagram': figure('A rectangle holding two overlapping circles, one for football and one for netball, with the overlap for both and the space outside for neither',
    rect(14, 20, 292, 164, 'fw'), circle(118, 102, 64, 'fb'), circle(202, 102, 64, 'fg'), circle(118, 102, 64), text(94, 108, 'football', 'sm'), text(226, 108, 'netball', 'sm'), text(160, 108, 'both', 'sm c-hl'), text(26, 38, 'neither', 'sm c-hl', 'start')),

  set: figure('A closed loop drawn around some numbers, with the word set written beside it',
    ellipse(130, 96, 100, 64, 'fb'), ...[[84, 72, '1'], [130, 64, '2'], [176, 72, '3'], [100, 112, '4'], [146, 112, '6'], [124, 140, '12']].map(([x, y, n]) => text(x, y, n, 'xl')), text(268, 96, 'set', 'xl c-hl'), text(160, 188, 'a collection of things', 'sm')),

  element: figure('A closed loop drawn around some numbers with one of them picked out by an arrow marked element',
    ellipse(130, 96, 100, 64, 'fb'), ...[[84, 72, '1'], [130, 64, '2'], [176, 72, '3'], [150, 108, '6'], [160, 142, '12']].map(([x, y, n]) => text(x, y, n, 'xl')), circle(100, 110, 18, 'fy s-hl'), text(100, 118, '4', 'xl'), arrow(60, 172, 90, 132, 's-hl'), text(60, 192, 'element', 'lg c-hl'), text(244, 104, '4 &isin; set', 'lg', 'start')),

  'two-way-table': figure('A table with two rows, boys and girls, and two columns, walking and bus, with a total at the end of each row and column',
    ...['', 'walk', 'bus', 'total'].map((h, i) => group(rect(20 + i * 70, 24, 70, 36, 'fb'), (h ? text(55 + i * 70, 48, h, 'sm') : ''))),
    ...[['boys', '8', '5', '13'], ['girls', '6', '9', '15'], ['total', '14', '14', '28']].map((row, r) => row.map((cell, c) => group(rect(20 + c * 70, 60 + r * 36, 70, 36, c === 0 ? 'fb' : (r === 2 || c === 3) ? 'fy' : 'fw'), text(55 + c * 70, 84 + r * 36, cell, c === 0 ? 'sm' : 'lg')))),
    text(160, 192, 'sorted two ways at once, with totals', 'sm')),
};
