// Glossary diagrams for algebra and sequences (KS3). See kit.mjs for the helpers.
import { figure, line, poly, rect, dot, text, arrow, path, group } from './kit.mjs';

/** A row of boxes holding the given terms, left to right, each box w wide, starting at x. */
const termBoxes = (x, y, w, h, terms, cls = 'fb') => terms.map((t, i) => group(rect(x + i * (w + 10), y, w, h, cls), text(x + i * (w + 10) + w / 2, y + h / 2 + 6, t, 'lg')));

/** Curved arrows over a row of boxes, each labelled with the step between neighbours. */
const stepArcs = (x, y, w, count, label, cls = 'c-hl', stroke = 's-hl') => Array.from({ length: count }, (_, i) => {
  const x0 = x + i * (w + 10) + w / 2;
  const x1 = x0 + w + 10;
  return group(path(`M${x0} ${y} Q${(x0 + x1) / 2} ${y - 44} ${x1} ${y}`, `${stroke} thin`), text((x0 + x1) / 2, y - 30, label, `sm ${cls}`));
});

const unitSquare = (x, y, cls = 'fy') => rect(x, y, 16, 16, `${cls} thin`);

export const ALGEBRA_FIGURES = {
  equation: figure('A balance beam resting level on a middle support, with a block marked x and four small squares on the left and nine small squares on the right, because both sides are equal',
    line(26, 122, 294, 122, 'bold'), poly([[160, 124], [136, 166], [184, 166]], 'fb'),
    rect(36, 88, 34, 30, 'fb'), text(53, 109, 'x', 'lg'), ...Array.from({ length: 4 }, (_, k) => rect(76 + (k % 2) * 16, 104 - Math.floor(k / 2) * 14, 16, 14, 'fy thin')),
    ...Array.from({ length: 9 }, (_, k) => rect(224 + (k % 3) * 16, 104 - Math.floor(k / 3) * 14, 16, 14, 'fy thin')),
    text(160, 40, 'x + 4 = 9', 'xl'), text(160, 192, 'both sides are equal', 'sm')),

  expand: figure('A rectangle four units high split into two parts along its width, one part marked x and one marked 3, with the area of each part written inside',
    rect(60, 60, 110, 70, 'fb'), rect(170, 60, 90, 70, 'fg'), text(115, 100, '4x', 'xl'), text(215, 100, '12', 'xl'), text(115, 48, 'x', 'lg'), text(215, 48, '3', 'lg'), text(44, 100, '4', 'lg', 'end'),
    text(160, 168, '4(x + 3) = 4x + 12', 'lg'), text(160, 194, 'multiply every term inside the bracket', 'sm')),

  factorise: figure('A rectangle split into two parts with areas eight x and sixteen, and a number eight written beside the whole rectangle as the shared height',
    rect(80, 56, 120, 74, 'fb'), rect(200, 56, 60, 74, 'fg'), text(140, 100, '8x', 'xl'), text(230, 100, '16', 'xl'), text(140, 44, 'x', 'lg'), text(230, 44, '2', 'lg'), text(62, 100, '8', 'lg c-hl', 'end'),
    text(160, 168, '8x + 16 = 8(x + 2)', 'lg'), text(160, 194, 'take the common factor outside', 'sm')),

  'like-terms': figure('Two small groups of long tiles all marked x are joined together into one group, while a differently coloured tile marked y stays on its own',
    ...[0, 1, 2].map((k) => group(rect(20 + k * 38, 40, 34, 24, 'fb'), text(37 + k * 38, 58, 'x', 'lg'))), ...[0, 1].map((k) => group(rect(150 + k * 38, 40, 34, 24, 'fb'), text(167 + k * 38, 58, 'x', 'lg'))),
    text(66, 30, '3x', 'sm'), text(184, 30, '2x', 'sm'), arrow(160, 80, 160, 104, 's-teal'), ...[0, 1, 2, 3, 4].map((k) => group(rect(40 + k * 38, 112, 34, 24, 'fb'), text(57 + k * 38, 130, 'x', 'lg'))),
    rect(252, 112, 34, 24, 'fp'), text(269, 130, 'y', 'lg'), text(120, 160, '5x', 'lg c-teal'), text(269, 160, 'not like', 'sm c-hl'), text(160, 192, 'same letter part: they can be added', 'sm')),

  term: figure('The expression four x minus seven y plus three with each of its three parts drawn inside its own box, the sign in front of each part kept inside the box',
    rect(24, 66, 80, 50, 'fb'), text(64, 100, '4x', 'xl'), rect(120, 66, 100, 50, 'fg'), text(170, 100, '&minus;7y', 'xl'), rect(236, 66, 60, 50, 'fy'), text(266, 100, '+3', 'xl'),
    text(64, 142, 'term', 'lg c-hl'), text(170, 142, 'term', 'lg c-hl'), text(266, 142, 'term', 'lg c-hl'), text(160, 192, 'each term keeps the sign in front of it', 'sm')),

  coefficient: figure('The term five x with an arrow from the five labelled coefficient and an arrow from the x labelled letter, and five blocks marked x underneath',
    text(150, 90, '5', 'xl c-hl'), text(172, 90, 'x', 'xl'), text(70, 48, 'coefficient', 'lg c-hl'), arrow(94, 54, 142, 76, 's-hl'), text(250, 48, 'letter', 'lg'), arrow(236, 54, 180, 76),
    ...[0, 1, 2, 3, 4].map((k) => group(rect(40 + k * 50, 120, 44, 28, 'fb'), text(62 + k * 50, 141, 'x', 'lg'))), text(160, 180, 'how many x there are', 'sm')),

  variable: figure('Two boxes holding the letter n, one with the number two next to it and one with the number ten, with the same rule times three applied to each',
    rect(30, 50, 100, 44, 'fb'), text(80, 80, 'n = 2', 'lg'), rect(190, 50, 100, 44, 'fb'), text(240, 80, 'n = 10', 'lg'), arrow(80, 100, 80, 126, 's-hl'), arrow(240, 100, 240, 126, 's-hl'),
    text(80, 152, 'n &times; 3', 'lg c-hl'), text(240, 152, 'n &times; 3', 'lg c-hl'), text(160, 190, 'a letter standing for different numbers', 'sm')),

  formula: figure('A rectangle with its length and width labelled with letters, and the rule for its area written below using those letters',
    rect(70, 36, 180, 90, 'fb'), text(160, 90, 'area A', 'lg'), text(160, 28, 'length l', 'lg c-teal'), text(40, 86, 'width', 'sm c-hl', 'middle'), text(40, 104, 'w', 'lg c-hl'), text(160, 168, 'A = l &times; w', 'xl'), text(160, 194, 'a rule written with letters', 'sm')),

  'nth-term': figure('Three patterns of dots: one group of three dots plus two extra dots, then two groups plus two extra, then three groups plus two extra, with the number of groups matching the pattern number',
    ...[1, 2, 3].map((n) => {
      const x0 = 20 + (n - 1) * 100 + (n === 1 ? 0 : 0);
      return group(...Array.from({ length: n }, (_, g) => [0, 1, 2].map((r) => dot(x0 + g * 22 + 10, 40 + r * 22, 7, 'f-blue'))).flat(), dot(x0 + 10, 130, 7, 'f-hl'), dot(x0 + 32, 130, 7, 'f-hl'), text(x0 + 30, 172, `n = ${n}`, 'lg'));
    }), text(160, 196, 'groups of 3, plus 2 extra: 3n + 2', 'sm')),

  'position-to-term-rule': figure('A row of position numbers one to four above a row of terms, with a rule box between them applying the same rule to every position',
    ...[1, 2, 3, 4].map((p, i) => group(rect(30 + i * 68, 26, 50, 36, 'fb'), text(55 + i * 68, 52, String(p), 'lg'), line(55 + i * 68, 62, 55 + i * 68, 130, 'thin'), rect(30 + i * 68, 130, 50, 36, 'fy'), text(55 + i * 68, 156, String(2 * p + 3), 'lg'))),
    rect(70, 80, 180, 32, 'fw s-hl'), text(160, 102, 'rule: 2n + 3', 'lg c-hl'), text(160, 192, 'position in, term out', 'sm')),

  sequence: figure('A row of numbers that go up by the same step each time, followed by an empty box with a question mark for the next term, with the position under each box',
    ...termBoxes(20, 70, 44, 40, ['6', '10', '14', '18']), rect(236, 70, 44, 40, 's-hl dash fw'), text(258, 98, '?', 'lg c-hl'), ...['1st', '2nd', '3rd', '4th', '5th'].map((s, i) => text(42 + i * 54, 140, s, 'sm')),
    text(160, 40, 'numbers in order, following a rule', 'sm')),

  'arithmetic-sequence': figure('A row of numbers with a curved arrow over each gap, every arrow marked plus five, to show the gap is the same each time',
    ...termBoxes(20, 100, 52, 40, ['2', '7', '12', '17']), ...stepArcs(20, 96, 52, 3, '+5'), text(160, 186, 'the same gap every time', 'sm')),

  'common-difference': figure('A row of numbers going down with a curved arrow over each gap, every arrow marked minus four',
    ...termBoxes(20, 100, 52, 40, ['30', '26', '22', '18']), ...stepArcs(20, 96, 52, 3, '&minus;4'), text(160, 176, 'common difference: &minus;4', 'lg c-hl'), text(160, 195, 'negative when the terms go down', 'sm')),

  'term-to-term-rule': figure('A row of numbers with a curved arrow over each gap, each marked plus three, and the rule written beneath',
    ...termBoxes(20, 100, 52, 40, ['2', '5', '8', '11']), ...stepArcs(20, 96, 52, 3, '+3'), text(160, 176, 'rule: add 3 to get the next term', 'lg')),

  'geometric-sequence': figure('A row of numbers with a curved arrow over each gap, every arrow marked times four',
    ...termBoxes(14, 100, 56, 40, ['1', '4', '16', '64']), ...stepArcs(14, 96, 56, 3, '&times;4'), text(160, 176, 'multiply by the same number each time', 'sm')),

  'common-ratio': figure('A row of numbers getting smaller with a curved arrow over each gap, every arrow marked times one half',
    ...termBoxes(14, 100, 56, 40, ['64', '32', '16', '8']), ...stepArcs(14, 96, 56, 3, '&times; 1/2'), text(160, 176, 'common ratio: 1/2', 'lg c-hl'), text(160, 195, 'the number you multiply by each time', 'sm')),

  'fibonacci-sequence': figure('A row of numbers one, one, two, three, five, eight, with the last two numbers before the eight picked out and curved arrows showing them being added to make it',
    ...termBoxes(14, 90, 38, 38, ['1', '1', '2', '3', '5', '8'], 'fb').slice(0, 3), ...termBoxes(158, 90, 38, 38, ['3', '5'], 'fy').map((x, i) => x).slice(0, 2), ...termBoxes(254, 90, 38, 38, ['8'], 'fg'),
    path('M177 84 Q215 40 273 84', 's-hl'), path('M225 84 Q240 56 273 84', 's-hl'), text(228, 40, '3 + 5 = 8', 'lg c-hl'), text(160, 176, 'each term is the sum of the two before it', 'sm')),

  'quadratic-sequence': figure('A row of numbers with a second row beneath showing the gaps between them, and a third row beneath that showing the gaps between those gaps, which are all the same',
    text(20, 30, 'terms', 'sm', 'start'), ...termBoxes(20, 38, 44, 32, ['2', '5', '10', '17', '26'], 'fb'),
    text(42, 94, 'first gaps', 'sm', 'start'), ...termBoxes(42, 102, 44, 32, ['3', '5', '7', '9'], 'fg'),
    text(64, 150, 'second gaps', 'sm', 'start'), ...termBoxes(64, 158, 44, 32, ['2', '2', '2'], 'fy')),
};
