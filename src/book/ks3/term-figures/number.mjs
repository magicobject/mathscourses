// Glossary diagrams for number: fractions, decimals, percentages, factors, powers and rounding (KS3). See kit.mjs for the helpers.
import { figure, line, poly, rect, circle, dot, text, arc, arrow, head, pt, gridLines, path, group, minus } from './kit.mjs';

/** A bar cut into equal parts, the first `shaded` of them coloured. */
const fractionBar = (x, y, width, height, parts, shaded, cls = 'fy') => {
  const cell = width / parts;
  return Array.from({ length: parts }, (_, k) => rect(x + k * cell, y, cell, height, k < shaded ? cls : 'fw'));
};

/** A fraction written with numerator over denominator, centred on x; top and bottom are text. */
const fractionText = (x, y, top, bottom, size = 'xl', topCls = '', bottomCls = '') => group(
  text(x, y - 8, top, `${size} ${topCls}`), line(x - 24, y, x + 24, y, 'thin'), text(x, y + 28, bottom, `${size} ${bottomCls}`));

const dotsGrid = (x, y, cols, rows, gap, cls = 'f-blue', radius = 5) => {
  const parts = [];
  for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) parts.push(dot(x + c * gap, y + r * gap, radius, cls));
  return parts;
};

/** A tidy two-circle Venn diagram of factors: left-only, both, right-only lists. */
const factorVenn = (leftOnly, both, rightOnly, leftName, rightName, bothClass) => group(
  circle(120, 108, 68, 'fb'), circle(200, 108, 68, 'fg'),
  text(90, 22, leftName, 'sm'), text(230, 22, rightName, 'sm'),
  leftOnly.map((v, i) => text(82, 114 + (i - (leftOnly.length - 1) / 2) * 24, String(v), 'lg')),
  both.map((v, i) => text(160, 114 + (i - (both.length - 1) / 2) * 24, String(v), `lg ${bothClass}`)),
  rightOnly.map((v, i) => text(238, 114 + (i - (rightOnly.length - 1) / 2) * 24, String(v), 'lg')));

const digitBoxes = (x, y, digits, size, classes = []) => digits.map((d, i) => group(
  d === '.' ? text(x + i * size + size / 2, y + size - 8, '.', 'xl') : group(rect(x + i * size, y, size, size, classes[i] || 'fw'), text(x + i * size + size / 2, y + size / 2 + 9, d, 'xl'))));

export const NUMBER_FIGURES = {
  numerator: figure('A bar cut into eight equal parts with three of them coloured, and beside it the fraction three over eight with the number above the line picked out',
    fractionBar(20, 70, 176, 40, 8, 3), fractionText(256, 100, '3', '8', 'xl', 'c-hl'), text(256, 40, 'numerator', 'lg c-hl'), text(160, 170, 'counts the parts you have', 'sm'), text(108, 134, '8 equal parts', 'sm')),

  denominator: figure('A bar cut into five equal parts with two of them coloured, and beside it the fraction two over five with the number below the line picked out',
    fractionBar(20, 70, 180, 40, 5, 2), fractionText(256, 100, '2', '5', 'xl', '', 'c-hl'), text(256, 178, 'denominator', 'lg c-hl'), text(160, 152, 'how many equal parts make the whole', 'sm')),

  'equivalent-fraction': figure('Three bars of the same length, cut into two, four and eight equal parts, each coloured to the same length',
    fractionBar(24, 24, 200, 36, 2, 1), fractionBar(24, 82, 200, 36, 4, 2), fractionBar(24, 140, 200, 36, 8, 4), text(268, 50, '1/2', 'lg'), text(268, 108, '2/4', 'lg'), text(268, 166, '4/8', 'lg'),
    text(160, 196, 'same amount, different sized pieces', 'sm')),

  'improper-fraction': figure('Two bars each cut into three equal parts, the first completely coloured and the second coloured in two parts',
    fractionBar(20, 60, 130, 40, 3, 3), fractionBar(170, 60, 130, 40, 3, 2), text(160, 40, '5/3', 'xl c-hl'), text(160, 140, 'more than one whole:', 'sm'), text(160, 162, 'the numerator is bigger', 'sm')),

  'mixed-number': figure('Three bars each cut into four equal parts, the first two completely coloured and the third coloured in three parts, showing a whole number and a fraction together',
    fractionBar(10, 60, 92, 40, 4, 4), fractionBar(114, 60, 92, 40, 4, 4), fractionBar(218, 60, 92, 40, 4, 3), text(160, 34, '2 and 3/4', 'xl c-hl'), text(160, 140, 'whole numbers and a fraction', 'sm'), text(160, 162, 'written together', 'sm')),

  'simplest-form': figure('A bar of eight parts with six coloured above a bar of four parts with three coloured, both the same length, with an arrow marked divide by two on each number',
    fractionBar(30, 30, 200, 36, 8, 6), fractionBar(30, 110, 200, 36, 4, 3), text(268, 56, '6/8', 'lg'), text(268, 136, '3/4', 'lg c-hl'), arrow(160, 76, 160, 102, 's-teal'), text(176, 94, '&divide; 2 each number', 'sm c-teal', 'start'),
    text(160, 182, 'no number divides both: simplest form', 'sm')),

  'place-value': figure('Four columns headed hundreds, tens, ones and tenths with a digit in each, and arrows between them showing times ten going left and divide by ten going right',
    ...['hundreds', 'tens', 'ones', 'tenths'].map((name, i) => { const x = [30, 94, 158, 242][i]; return group(rect(x, 70, 58, 60, i === 1 ? 'fy' : 'fb'), text(x + [20, 33, 37, 29][i], 60, name, 'sm'), text(x + 29, 112, ['2', '7', '4', '6'][i], 'xl')); }),
    text(228, 120, '.', 'xl'),
    arrow(290, 160, 40, 160, 's-hl'), text(165, 184, '&times; 10 each step left', 'sm c-hl'), arrow(40, 34, 290, 34, 's-teal'), text(165, 24, '&divide; 10 each step right', 'sm c-teal')),

  decimal: figure('A square cut into one hundred small squares, three whole columns and seven more squares coloured, with the decimal written beside it',
    gridLines(30, 30, 10, 10, 14, 'thin'), rect(30, 30, 42, 140, 'fb thin'), `<rect class="tf-ln thin fy" x="72" y="${30 + 70}" width="14" height="70"/>`, gridLines(30, 30, 10, 10, 14, 'thin'),
    text(235, 70, '0.37', 'xl c-hl'), text(235, 106, '3 tenths', 'sm'), text(244, 126, '+ 7 hundredths', 'sm')),

  percent: figure('A square cut into one hundred small squares with twenty eight of them coloured, two full rows of ten and eight more',
    ...(() => {
      const cells = [];
      for (let k = 0; k < 28; k += 1) cells.push(rect(30 + (k % 10) * 14, 170 - 14 - Math.floor(k / 10) * 14, 14, 14, 'fy thin'));
      return [cells.join(''), gridLines(30, 30, 10, 10, 14, 'thin')];
    })(), text(240, 84, '28%', 'xl c-hl'), text(240, 116, '28 out of', 'sm'), text(240, 136, 'every 100', 'sm')),

  reciprocal: figure('A fraction with the numerator and denominator swapped by a curved arrow, and the two fractions multiplied together to give one',
    fractionText(70, 90, '3', '4'), arc(160, 90, 40, 30, 150, 's-teal'), head(...pt(160, 90, 40, 150), 240, 'k-teal'), text(160, 30, 'flip', 'lg c-teal'), fractionText(250, 90, '4', '3', 'xl', 'c-hl', 'c-hl'),
    text(160, 164, '3/4 &times; 4/3 = 1', 'lg'), text(160, 190, 'a number times its reciprocal is 1', 'sm')),

  factor: figure('Twenty dots arranged in three different tidy rectangles, four by five, two by ten and one by twenty, each showing a pair of whole numbers that multiply to twenty',
    ...dotsGrid(30, 36, 5, 4, 14), ...dotsGrid(130, 36, 10, 2, 14, 'f-teal'), ...dotsGrid(30, 130, 20, 1, 14, 'f-plum'), text(66, 108, '4 &times; 5', 'sm'), text(194, 80, '2 &times; 10', 'sm'), text(164, 164, '1 &times; 20', 'sm'),
    text(160, 194, 'each rectangle shows a pair of factors', 'sm')),

  multiple: figure('A number line marked from zero in equal jumps of six, with a curved arrow for each jump',
    line(20, 120, 300, 120), ...[0, 6, 12, 18, 24, 30, 36].map((v) => group(line(24 + v * 7, 112, 24 + v * 7, 128, 'thin'), text(24 + v * 7, 150, String(v), 'sm'))),
    ...[0, 6, 12, 18, 24, 30].map((v) => path(`M${24 + v * 7} 118 Q${24 + v * 7 + 21} 70 ${24 + (v + 6) * 7} 118`, 's-hl thin')), text(160, 40, 'counting in 6s', 'lg c-hl'), text(160, 190, 'multiples of 6', 'sm')),

  'common-factor': figure('Two overlapping circles, one for the factors of eighteen and one for the factors of twenty seven, with the numbers in the overlap picked out as common to both',
    factorVenn([2, 6, 18], [1, 3, 9], [27], 'factors of 18', 'factors of 27', 'c-hl'), text(160, 194, 'in both circles: common factors', 'sm c-hl')),

  hcf: figure('Two overlapping circles, one for the factors of eighteen and one for the factors of twenty seven, with the biggest number in the overlap picked out',
    factorVenn([2, 6, 18], [1, 3, 9], [27], 'factors of 18', 'factors of 27', ''), rect(142, 120, 36, 26, 's-hl'), text(160, 196, 'the biggest one in the overlap', 'sm c-hl')),

  lcm: figure('Two rows of dots on a number line, the multiples of six above and the multiples of nine below, with a dashed line joining the first place where both rows have a dot',
    ...[6, 12, 18, 24].map((v) => group(dot(24 + v * 9, 60, 7, 'f-teal'), text(24 + v * 9, 44, String(v), 'sm'))), ...[9, 18, 27].map((v) => group(dot(24 + v * 9, 140, 7, 'f-plum'), text(24 + v * 9, 170, String(v), 'sm'))),
    line(24 + 18 * 9, 60, 24 + 18 * 9, 140, 's-hl dash'), text(24 + 18 * 9 + 10, 106, 'first match', 'lg c-hl', 'start'), text(20, 24, 'multiples of 6', 'sm c-teal', 'start'), text(20, 192, 'multiples of 9', 'sm c-plum', 'start')),

  'prime-number': figure('The numbers one to thirty in a grid, with the prime numbers coloured and the rest left plain',
    ...Array.from({ length: 30 }, (_, k) => {
      const n = k + 1;
      const isPrime = n > 1 && [...Array(n).keys()].slice(2).every((d) => n % d !== 0);
      const x = 20 + (k % 10) * 28;
      const y = 28 + Math.floor(k / 10) * 40;
      return group(rect(x, y, 28, 40, isPrime ? 'fy s-hl' : 'fw thin'), text(x + 14, y + 26, String(n), isPrime ? 'sm c-hl' : 'sm'));
    }), text(160, 172, 'prime numbers: exactly two factors', 'sm c-hl'), text(160, 192, '1 is not prime: it has only one factor', 'sm')),

  'prime-factorisation': figure('A factor tree: a number at the top splits into two numbers, which keep splitting until every number at the ends of the branches is a prime, drawn in coloured circles',
    ...[[160, 38, 100, 90], [160, 38, 220, 90], [100, 100, 70, 150], [100, 100, 130, 150], [220, 100, 190, 150], [220, 100, 250, 150]].map(([a, b, c, d]) => line(a, b + 8, c, d - 14, 'thin')),
    text(160, 40, '90', 'xl'), text(100, 102, '9', 'xl'), text(220, 102, '10', 'xl'),
    ...[[70, '3'], [130, '3'], [190, '2'], [250, '5']].map(([x, n]) => group(circle(x, 148, 18, 'fy s-hl'), text(x, 156, n, 'lg c-hl'))), text(160, 190, 'keep splitting until every end is a prime', 'sm')),

  remainder: figure('Seventeen dots, with three groups of five dots in tidy boxes and two dots left over outside the boxes',
    ...[0, 1, 2].map((r) => group(rect(40, 24 + r * 50, 100, 38, 'fb thin'), dotsGrid(58, 43 + r * 50, 5, 1, 18, 'f-blue', 6))), rect(190, 24, 56, 38, 's-hl dash thin'), ...dotsGrid(206, 43, 2, 1, 22, 'f-hl', 6),
    text(218, 84, 'left over', 'sm c-hl', 'middle'), text(90, 188, '3 full groups of 5', 'sm'), text(260, 150, 'remainder', 'lg c-hl')),

  round: figure('A number line from two hundred and thirty to two hundred and forty with a point near the upper end, a mark at the halfway value, and an arrow showing the point moving to the closer ten',
    line(30, 110, 290, 110), ...[230, 235, 240].map((v) => group(line(40 + (v - 230) * 24, 100, 40 + (v - 230) * 24, 120, 'thin'), text(40 + (v - 230) * 24, 144, String(v), 'lg'))),
    dot(40 + 8 * 24, 110, 8, 'f-hl'), text(40 + 8 * 24, 84, 'this number', 'sm c-hl'), arrow(40 + 8 * 24 + 8, 96, 276, 96, 's-teal'), text(160, 56, 'halfway', 'sm'), line(160, 62, 160, 100, 'dash thin'), text(160, 190, 'closer to 240, so round up', 'sm')),

  'significant-figure': figure('The number zero point zero zero four seven two nine in boxes, with the leading zeros greyed out and the digits that count numbered first, second, third and fourth',
    ...digitBoxes(40, 70, ['0', '.', '0', '0', '4', '7', '2', '9'], 30, ['fw', '', 'fw', 'fw', 'fy', 'fy', 'fy', 'fy']), text(40 + 3.5 * 30, 160, 'zeros at the start do not count', 'sm'),
    ...['1st', '2nd', '3rd', '4th'].map((n, i) => text(40 + (4 + i) * 30 + 15, i % 2 ? 36 : 56, n, 'sm c-hl')), text(160, 192, 'count from the first digit that is not zero', 'sm')),

  'decimal-place': figure('The number three point eight four six in boxes with the digits after the point labelled first, second and third decimal place',
    ...digitBoxes(50, 60, ['3', '.', '8', '4', '6'], 44, ['fb', '', 'fy', 'fy', 'fy']), ...['1st', '2nd', '3rd'].map((n, i) => group(text(50 + (2 + i) * 44 + 22, 140, n, 'lg c-hl'), text(50 + (2 + i) * 44 + 22, 162, 'd.p.', 'sm c-hl'))),
    text(160, 36, 'digits after the decimal point', 'sm')),

  'standard-form': figure('A large number written in boxes with a curved arrow showing the decimal point moving five places left, and the result written as a number between one and ten times a power of ten',
    ...digitBoxes(50, 50, ['3', '6', '0', '0', '0', '0'], 34, ['fy', 'fy', 'fw', 'fw', 'fw', 'fw']), path('M258 116 Q154 190 88 116', 's-hl'), head(88, 116, 100, 'k-hl'), text(168, 104, 'move the point 5 places', 'sm c-hl'),
    text(92, 192, '3.6 &times; 10<tspan class="lg c-hl" dy="-12">5</tspan>', 'xl', 'start')),

  'square-root': figure('A square with its area and the length of one side labelled with letters',
    rect(80, 40, 100, 100, 'fy'), text(130, 96, 'area A', 'lg'), text(130, 174, 'side s', 'lg c-hl'), line(80, 150, 180, 150, 's-hl bold'), text(250, 70, 's &times; s = A', 'lg', 'middle'), text(250, 106, 's = &radic;A', 'xl c-hl'),
    text(250, 140, 'the square', 'sm'), text(250, 158, 'root is the', 'sm'), text(250, 176, 'side length', 'sm')),

  surd: figure('A square with sides of length one and a thick diagonal labelled with the square root of two, with a note that this length cannot be written exactly as a whole number or a fraction',
    rect(50, 50, 100, 100, 'fy'), line(50, 150, 150, 50, 's-hl bold'), text(100, 172, '1', 'lg'), text(36, 106, '1', 'lg'), text(125, 125, '&radic;2', 'xl c-hl'),
    text(172, 78, 'a surd is a root', 'sm', 'start'), text(172, 98, 'with a decimal that', 'sm', 'start'), text(172, 118, 'never ends, so we', 'sm', 'start'), text(172, 138, 'keep the root sign', 'sm', 'start')),

  'square-number': figure('Four squares of dots, one dot, two by two, three by three and four by four',
    ...dotsGrid(24, 150, 1, 1, 14), ...dotsGrid(70, 136, 2, 2, 14, 'f-teal'), ...dotsGrid(134, 122, 3, 3, 14, 'f-plum'), ...dotsGrid(214, 108, 4, 4, 14, 'f-hl'),
    text(24, 188, '1', 'lg'), text(77, 188, '4', 'lg'), text(148, 188, '9', 'lg'), text(235, 188, '16', 'lg'), text(160, 26, 'a number times itself', 'sm')),

  'triangular-number': figure('Four triangles of dots with one, three, six and ten dots in them, each row one longer than the row above',
    ...[[40, 1], [100, 2], [170, 3], [250, 4]].map(([x, rows]) => Array.from({ length: rows }, (_, r) => dotsGrid(x - r * 8, 60 + r * 20, r + 1, 1, 16, 'f-blue', 6)).flat()),
    text(40, 180, '1', 'lg'), text(100, 180, '3', 'lg'), text(170, 180, '6', 'lg'), text(250, 180, '10', 'lg'), text(160, 26, 'add one more row each time', 'sm')),

  'even-number': figure('Eight dots arranged in four pairs with none left over',
    ...[0, 1, 2, 3].map((k) => group(rect(30 + k * 66, 60, 56, 36, 'fb thin'), dot(46 + k * 66, 78, 7, 'f-blue'), dot(70 + k * 66, 78, 7, 'f-blue'))), text(160, 140, 'every dot has a partner', 'lg'), text(160, 170, 'even numbers: 2n', 'lg c-hl')),

  'odd-number': figure('Seven dots arranged in three pairs with one dot left over on its own',
    ...[0, 1, 2].map((k) => group(rect(30 + k * 66, 60, 56, 36, 'fb thin'), dot(46 + k * 66, 78, 7, 'f-blue'), dot(70 + k * 66, 78, 7, 'f-blue'))), dot(250, 78, 7, 'f-hl'), circle(250, 78, 16, 's-hl dash thin'), text(250, 120, 'one left over', 'sm c-hl'),
    text(160, 160, 'odd numbers: 2n + 1', 'lg c-hl')),

  'consecutive-numbers': figure('Three boxes in a row holding n, n plus one and n plus two, with a plus one arrow between each pair',
    ...['n', 'n + 1', 'n + 2'].map((label, i) => group(rect(30 + i * 100, 70, 80, 50, 'fb'), text(70 + i * 100, 104, label, 'lg'))), arrow(112, 56, 128, 56, 's-hl'), arrow(212, 56, 228, 56, 's-hl'), text(120, 46, '+1', 'sm c-hl'), text(220, 46, '+1', 'sm c-hl'),
    text(160, 164, 'numbers that follow each other', 'sm')),

  power: figure('The number two with a small raised five, labelled base and power, and below it five twos multiplied together',
    text(120, 100, '2', 'xl'), text(140, 80, '5', 'lg c-hl'), text(70, 144, 'base', 'lg c-teal'), arrow(86, 128, 112, 108, 's-teal'), text(190, 56, 'power', 'lg c-hl', 'start'), arrow(196, 62, 150, 76, 's-hl'),
    text(160, 190, '2 &times; 2 &times; 2 &times; 2 &times; 2', 'lg')),

  'inverse-operation': figure('An arrow from x through an add seven box to y, and a second arrow going back from y through a take away seven box to x',
    text(40, 66, 'x', 'xl'), arrow(60, 60, 130, 60, 's-hl'), rect(130, 42, 60, 34, 'fy'), text(160, 66, '+ 7', 'lg'), arrow(190, 60, 260, 60, 's-hl'), text(284, 66, 'y', 'xl'),
    arrow(264, 130, 194, 130, 's-teal'), rect(130, 112, 60, 34, 'fg'), text(160, 136, '&minus; 7', 'lg'), arrow(126, 130, 56, 130, 's-teal'), text(40, 136, 'x', 'xl'), text(160, 190, 'the inverse undoes the operation', 'sm')),
};
