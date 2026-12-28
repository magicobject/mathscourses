// Glossary diagrams for number words: place value, decimals, calculation methods, factors and sequences.
// Non-ASCII characters are written as HTML entities (&#215; is the multiplication sign, &#247; division,
// &#8722; minus, &#163; the pound sign, &#178; and &#179; squared and cubed).
import {
  INK, BLUE, ORANGE, GREEN, PURPLE, GREY, T_ORANGE, T_GREEN, T_BLUE, T_PURPLE, WHITE,
  fig, text, line, rect, circle, dot, poly, path, arrow, fractionBar, numberLine,
} from './lib.mjs';

const FULL_NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'];
const SHORT_NAMES = ['O', 'T', 'H', 'Th', 'TTh', 'HTh', 'M', 'TM'];

/** A place value chart for `digits`; the column `highlight` places from the left is picked out and explained in two lines. */
function placeValueChart(label, digits, highlight, firstLine, secondLine) {
  const count = digits.length;
  const columnWidth = count <= 3 ? 80 : count === 4 ? 70 : count <= 6 ? 48 : 38;
  const left = (320 - count * columnWidth) / 2;
  const useFullNames = count <= 3;
  let body = '';
  for (let i = 0; i < count; i += 1) {
    const x = left + i * columnWidth;
    const placeIndex = count - 1 - i;
    const picked = i === highlight;
    body += rect(x, 22, columnWidth, 36, { fill: T_PURPLE, width: 3 });
    body += text(x + columnWidth / 2, 46, useFullNames ? FULL_NAMES[placeIndex] : SHORT_NAMES[placeIndex], { size: useFullNames || count > 6 ? 14 : 16 });
    body += rect(x, 58, columnWidth, 58, { fill: picked ? T_ORANGE : WHITE, width: picked ? 5 : 3 });
    body += text(x + columnWidth / 2, 100, digits[i], { size: 36 });
  }
  // a long first line comes as two
  const words = [firstLine].flat();
  words.forEach((line_, i) => { body += text(160, words.length > 1 ? 139 + i * 21 : 148, line_, { size: 17 }); });
  body += text(160, words.length > 1 ? 186 : 176, secondLine, { size: 17, fill: ORANGE });
  return fig(label, body);
}

export const NUMBER_FIGURES = {
  ones: placeValueChart('A place value chart with the ones column picked out.', '352', 2, 'The ones are on the right.', '2 ones = 2'),
  tens: placeValueChart('A place value chart with the tens column picked out.', '352', 1, 'The tens are next to the ones.', '5 tens = 50'),
  hundreds: placeValueChart('A place value chart with the hundreds column picked out.', '352', 0, ['The hundreds are', 'three from the right.'], '3 hundreds = 300'),
  thousands: placeValueChart('A place value chart with the thousands column picked out.', '4305', 0, 'Th = thousands', '4 thousands = 4000'),
  'ten-thousands': placeValueChart('A place value chart with the ten thousands column picked out.', '52000', 0, 'TTh = ten thousands', '5 ten thousands = 50,000'),
  'hundred-thousands': placeValueChart('A place value chart with the hundred thousands column picked out.', '830000', 0, 'HTh = hundred thousands', '8 hundred thousands = 800,000'),
  million: placeValueChart('A place value chart with the millions column picked out.', '1000000', 0, 'M = millions', '1 million = 1,000,000'),
  'ten-million': placeValueChart('A place value chart with the ten millions column picked out.', '10000000', 0, 'TM = ten millions', '1 ten million = 10,000,000'),

  'place-value': fig(
    'A place value chart with hundreds, tens and ones columns, each digit shown with what it is worth.',
    ['hundreds', 'tens', 'ones'].map((name, i) => rect(30 + i * 90, 24, 90, 34, { fill: [T_ORANGE, T_GREEN, T_BLUE][i] })
      + text(75 + i * 90, 47, name, { size: 16 })
      + rect(30 + i * 90, 58, 90, 58, { fill: WHITE })
      + text(75 + i * 90, 102, ['3', '5', '2'][i], { size: 38 })
      + text(75 + i * 90, 142, ['= 300', '= 50', '= 2'][i], { size: 20, fill: [ORANGE, GREEN, BLUE][i] })).join(''),
    text(160, 174, 'The place a digit sits in', { size: 15 }), text(160, 192, 'tells you its worth.', { size: 15 }),
  ),

  digit: fig(
    'The ten digits on tiles in a row, and a number made from some of them.',
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => rect(12 + d * 30, 24, 28, 44, { fill: T_BLUE, width: 2.5 }) + text(26 + d * 30, 56, String(d), { size: 24 })).join(''),
    ['3', '5', '2'].map((d, i) => rect(100 + i * 40, 98, 40, 52, { fill: WHITE }) + text(120 + i * 40, 136, d, { size: 32 })).join(''),
    text(160, 180, 'A number is made from digits.', { size: 16 }),
  ),

  partition: fig(
    'A number split into hundreds, tens and ones boxes that add back to make it.',
    text(160, 50, '352', { size: 42 }),
    [60, 160, 260].map((x) => line(160, 62, x, 100, { width: 2.5 })).join(''),
    rect(20, 100, 80, 46, { fill: T_ORANGE }), text(60, 134, '300', { size: 26 }),
    rect(120, 100, 80, 46, { fill: T_GREEN }), text(160, 134, '50', { size: 26 }),
    rect(220, 100, 80, 46, { fill: T_BLUE }), text(260, 134, '2', { size: 26 }),
    text(110, 130, '+', { size: 26 }), text(210, 130, '+', { size: 26 }),
    text(60, 172, 'hundreds', { size: 15 }), text(160, 172, 'tens', { size: 15 }), text(260, 172, 'ones', { size: 15 }),
  ),

  'decimal-point': fig(
    'A decimal with its decimal point picked out, whole ones on the left of the point and parts on the right.',
    rect(50, 40, 90, 60, { fill: WHITE }), rect(140, 40, 40, 60, { fill: T_ORANGE, width: 5 }), rect(180, 40, 90, 60, { fill: WHITE }),
    text(95, 33, 'ones', { size: 15 }), text(225, 33, 'tenths', { size: 15 }),
    text(95, 88, '4', { size: 44 }), text(225, 88, '7', { size: 44 }), dot(160, 86, 6, INK),
    arrow(160, 144, 160, 108, { stroke: ORANGE }),
    text(160, 162, 'decimal point', { size: 18, fill: ORANGE }),
    text(160, 179, 'whole ones on the left,', { size: 14 }), text(160, 196, 'parts on the right', { size: 14 }),
  ),

  'decimal-place': fig(
    'A decimal with its first and second decimal places marked under the digits after the point.',
    rect(27, 40, 70, 60, { fill: WHITE }), rect(97, 40, 36, 60, { fill: T_ORANGE }), rect(133, 40, 80, 60, { fill: T_BLUE }), rect(213, 40, 80, 60, { fill: T_GREEN }),
    text(62, 33, 'ones', { size: 14 }), text(173, 33, 'tenths', { size: 14 }), text(253, 33, 'hundredths', { size: 14 }),
    text(62, 88, '0', { size: 44 }), dot(115, 86, 6), text(173, 88, '2', { size: 44 }), text(253, 88, '7', { size: 44 }),
    line(138, 112, 208, 112, { stroke: BLUE }), text(173, 134, '1st place', { size: 15, fill: BLUE }),
    line(218, 112, 288, 112, { stroke: GREEN }), text(253, 134, '2nd place', { size: 15, fill: GREEN }),
    text(160, 176, '2 decimal places', { size: 20 }),
  ),

  decimal: fig(
    'A decimal number in a place value chart with ones, tenths and hundredths, and a decimal point between the ones and the tenths.',
    rect(35, 38, 60, 56, { fill: T_ORANGE }), rect(95, 38, 30, 56, { fill: WHITE }), rect(125, 38, 70, 56, { fill: T_GREEN }), rect(195, 38, 90, 56, { fill: T_BLUE }),
    text(65, 30, 'ones', { size: 14 }), text(160, 30, 'tenths', { size: 14 }), text(240, 30, 'hundredths', { size: 14 }),
    text(65, 82, '2', { size: 42 }), dot(110, 80, 6), text(160, 82, '7', { size: 42 }), text(240, 82, '5', { size: 42 }),
    text(160, 132, 'The digits after the point', { size: 17 }), text(160, 156, 'are parts of a whole.', { size: 17 }),
    text(160, 186, 'Decimals have a point.', { size: 15, fill: PURPLE }),
  ),

  tenth: fig(
    'A bar for one whole cut into ten equal parts, with some parts shaded and written as tenths.',
    line(20, 36, 300, 36, { width: 2.5 }), line(20, 30, 20, 42, { width: 2.5 }), line(300, 30, 300, 42, { width: 2.5 }),
    text(160, 27, '1 whole', { size: 15 }),
    fractionBar(20, 50, 280, 46, 10, 3, { fill: T_ORANGE }),
    text(160, 132, 'Each part is 1 tenth = 1/10', { size: 17 }),
    text(160, 164, '3 shaded parts = 3/10 = 0.3', { size: 17, fill: ORANGE }),
  ),

  hundredth: fig(
    'A square grid of one hundred small squares with some of them shaded.',
    Array.from({ length: 100 }, (_, i) => {
      const column = Math.floor(i / 10);
      const row = i % 10;
      return rect(22 + column * 14, 30 + row * 14, 14, 14, { fill: i < 27 ? T_BLUE : WHITE, width: 1.5, stroke: GREY });
    }).join(''),
    rect(22, 30, 140, 140, { width: 4 }),
    text(235, 62, '1 square is', { size: 16 }), text(235, 84, '1 hundredth', { size: 17 }), text(235, 108, '= 1/100', { size: 16 }), text(235, 130, '= 0.01', { size: 16 }),
    text(235, 160, '27 squares:', { size: 16, fill: BLUE }), text(235, 183, '27/100 = 0.27', { size: 16, fill: BLUE }),
  ),

  thousandth: fig(
    'A number line from 0 to one hundredth cut into ten equal steps, with a thick stretch drawn along some of the steps.',
    text(160, 32, 'The gap from 0 to 0.01 cut into 10 steps', { size: 15 }),
    line(25, 100, 295, 100, { width: 3 }),
    Array.from({ length: 11 }, (_, i) => line(25 + i * 27, 90, 25 + i * 27, 110, { width: i === 0 || i === 10 ? 3 : 2.5 })).join(''),
    line(25, 100, 25 + 7 * 27, 100, { stroke: ORANGE, width: 7 }),
    dot(25 + 7 * 27, 100, 8, ORANGE),
    text(25, 134, '0', { size: 16 }), text(295, 134, '0.01', { size: 16 }),
    text(25 + 7 * 27, 74, '0.007', { size: 17, fill: ORANGE }),
    text(160, 162, 'Each step is 1 thousandth = 0.001', { size: 16 }),
    text(160, 188, '1000 thousandths make 1 whole', { size: 15 }),
  ),

  exchange: fig(
    'Ten small squares on the left are swapped for one tall bar of ten squares on the right.',
    Array.from({ length: 10 }, (_, i) => rect(20 + (i % 5) * 24, 58 + Math.floor(i / 5) * 24, 24, 24, { fill: T_BLUE, width: 2.5 })).join(''),
    arrow(150, 82, 190, 82, { stroke: ORANGE, width: 4 }), text(170, 62, 'swap', { size: 17, fill: ORANGE }),
    Array.from({ length: 10 }, (_, i) => rect(222, 28 + i * 11, 24, 11, { fill: T_GREEN, width: 2 })).join(''),
    text(80, 140, '10 ones', { size: 18 }), text(234, 160, '1 ten', { size: 18 }),
    text(160, 190, 'The amount stays the same.', { size: 15 }),
  ),

  'negative-number': fig(
    'A number line that goes below zero and above it, with the numbers below zero shaded and one of them marked.',
    rect(20, 50, 144, 38, { fill: T_ORANGE, width: 2 }), rect(164, 50, 141, 38, { fill: T_GREEN, width: 2 }),
    text(92, 76, 'below zero', { size: 15 }), text(234, 76, 'above zero', { size: 15 }),
    line(20, 100, 305, 100, { width: 3 }),
    Array.from({ length: 11 }, (_, i) => line(28 + i * 27.2, 92, 28 + i * 27.2, 108, { width: 3 })
      + text(28 + i * 27.2, 130, i < 5 ? `&#8722;${5 - i}` : String(i - 5), { size: 15 })).join(''),
    dot(28 + 2 * 27.2, 100, 9, ORANGE),
    text(160, 156, 'A minus sign shows', { size: 15 }), text(160, 174, 'a number below zero.', { size: 15 }),
    text(160, 194, 'Zero is in the middle.', { size: 15 }),
  ),

  round: fig(
    'A number line between two tens with the halfway point marked and a counter placed near one end.',
    line(30, 100, 290, 100, { width: 3 }),
    Array.from({ length: 11 }, (_, i) => line(30 + i * 26, 92, 30 + i * 26, 108, { width: i % 5 === 0 ? 3 : 2 })).join(''),
    text(30, 134, '340', { size: 16 }), text(160, 134, '345', { size: 16 }), text(290, 134, '350', { size: 16 }),
    line(160, 58, 160, 100, { stroke: GREY, dash: '5 5', width: 2.5 }), text(160, 52, 'halfway', { size: 15 }),
    dot(30 + 7 * 26, 100, 9, ORANGE), text(30 + 7 * 26, 66, '347', { size: 17, fill: ORANGE }),
    path('M224 90 Q256 66 288 90', { stroke: ORANGE, width: 3.5 }),
    text(160, 170, 'Past halfway? Round up.', { size: 17 }),
    text(160, 192, 'Before halfway? Round down.', { size: 15 }),
  ),

  'greater-than': fig(
    'Two numbers with a greater-than sign between them; the open side of the sign faces the bigger number.',
    text(65, 112, '600', { size: 42 }), text(255, 112, '599', { size: 42 }),
    path('M135 55 L190 100 L135 145', { stroke: ORANGE, width: 9 }),
    text(125, 172, 'wide', { size: 15, fill: ORANGE }), text(200, 172, 'point', { size: 15, fill: ORANGE }),
    text(160, 194, 'The point faces the smaller number.', { size: 14 }),
  ),

  'less-than': fig(
    'Two numbers with a less-than sign between them; the point of the sign faces the smaller number.',
    text(65, 112, '599', { size: 42 }), text(255, 112, '600', { size: 42 }),
    path('M185 55 L130 100 L185 145', { stroke: ORANGE, width: 9 }),
    text(195, 172, 'wide', { size: 15, fill: ORANGE }), text(120, 172, 'point', { size: 15, fill: ORANGE }),
    text(160, 194, 'The point faces the smaller number.', { size: 14 }),
  ),

  compare: fig(
    'Two three-digit numbers one above the other in boxes, with the digits compared one column at a time from the left.',
    ['345', '354'].map((n, row) => [0, 1, 2].map((i) => rect(100 + i * 44, 30 + row * 52, 44, 44, { fill: i === 1 ? T_ORANGE : WHITE, width: i === 1 ? 4.5 : 3 })
      + text(122 + i * 44, 62 + row * 52, n[i], { size: 28 })).join('')).join(''),
    text(160, 148, 'Start at the left. The first digit', { size: 15 }), text(160, 168, 'that is different decides.', { size: 15 }),
    text(160, 192, '354 is greater than 345', { size: 17, fill: ORANGE }),
  ),

  interval: fig(
    'A number line with equal steps counted one by one from a smaller number to a bigger number, each step numbered.',
    numberLine(25, 295, 130, 2, 9, [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8'], [9, '9']]),
    Array.from({ length: 7 }, (_, i) => path(`M${25 + i * (270 / 7) + 4} 122 Q${25 + (i + 0.5) * (270 / 7)} 74 ${25 + (i + 1) * (270 / 7) - 4} 122`, { stroke: BLUE, width: 3 })
      + text(25 + (i + 0.5) * (270 / 7), 82, String(i + 1), { size: 16, fill: BLUE })).join(''),
    text(160, 48, 'Count the steps between them.', { size: 16 }),
    text(160, 190, 'That count is the interval.', { size: 16 }),
  ),

  numeral: fig(
    'A number written with digits in a box, joined to the same number written in words.',
    rect(100, 28, 120, 60, { fill: T_BLUE }), text(160, 72, '537', { size: 40 }),
    arrow(160, 94, 160, 122, { stroke: ORANGE, width: 3.5 }),
    text(160, 148, 'five hundred and thirty-seven', { size: 18 }),
    text(160, 177, 'A numeral is a number', { size: 14 }), text(160, 195, 'written with digits.', { size: 14 }),
  ),

  order: fig(
    'Three number cards in a row from the smallest on the left to the greatest on the right, with an arrow underneath.',
    ['235', '253', '325'].map((n, i) => rect(20 + i * 100, 40, 80, 60, { fill: T_BLUE }) + text(60 + i * 100, 82, n, { size: 28 })).join(''),
    arrow(30, 130, 290, 130, { stroke: ORANGE, width: 4 }),
    text(60, 162, 'smallest', { size: 16 }), text(262, 162, 'greatest', { size: 16 }),
    text(160, 190, 'Put them in order.', { size: 15 }),
  ),

  'number-bond': fig(
    'A part-whole diagram: a whole in a circle at the top joined to two parts in circles below it.',
    line(150, 62, 100, 100, { width: 3 }), line(170, 62, 220, 100, { width: 3 }),
    circle(160, 38, 28, { fill: T_ORANGE }), text(160, 48, '10', { size: 24 }),
    circle(90, 128, 28, { fill: T_BLUE }), text(90, 138, '3', { size: 26 }),
    circle(230, 128, 28, { fill: T_BLUE }), text(230, 138, '7', { size: 26 }),
    text(160, 188, '3 + 7 = 10', { size: 22 }),
  ),

  multiply: fig(
    'Rows of equal groups of dots, drawn as an array, with the multiplication written beside it.',
    [0, 1, 2].map((row) => rect(18, 30 + row * 44, 160, 38, { fill: T_BLUE, width: 2.5 })
      + [0, 1, 2, 3, 4].map((c) => dot(40 + c * 30, 49 + row * 44, 10, INK)).join('')).join(''),
    text(250, 62, '3 groups', { size: 17 }), text(250, 84, 'of 5', { size: 17 }),
    text(250, 130, '3 &#215; 5', { size: 24 }), text(250, 160, '= 15', { size: 24, fill: ORANGE }),
  ),

  product: fig(
    'A grid of dots in rows and columns, with a multiplication written beside it and its answer picked out.',
    Array.from({ length: 42 }, (_, i) => dot(32 + (i % 7) * 22, 40 + Math.floor(i / 7) * 22, 8, INK)).join(''),
    rect(16, 24, 160, 138, { fill: 'none', width: 3 }),
    text(250, 70, '6 &#215; 7 =', { size: 24 }), text(250, 118, '42', { size: 46, fill: ORANGE }),
    text(250, 148, 'the product', { size: 17, fill: ORANGE }),
    text(160, 177, 'The product is the answer', { size: 14 }),
    text(160, 195, 'to a multiplication.', { size: 14 }),
  ),

  'times-table': fig(
    'A list of the first six lines of one times table, each with its answer in a different colour.',
    text(160, 28, 'The 5 times table', { size: 18 }),
    [1, 2, 3, 4, 5, 6].map((n, i) => rect(70, 38 + i * 23, 180, 23, { fill: i % 2 ? WHITE : T_BLUE, width: 1.5, stroke: GREY })
      + text(160, 56 + i * 23, `${n} &#215; 5 = <tspan fill="${ORANGE}">${n * 5}</tspan>`, { size: 17 })).join(''),
    text(160, 190, 'Count in 5s: 5, 10, 15, 20...', { size: 14 }),
  ),

  multiple: fig(
    'A number line with equal jumps from zero; the numbers it lands on are marked.',
    line(20, 120, 300, 120, { width: 3 }),
    Array.from({ length: 17 }, (_, i) => line(20 + i * 17.5, 120 - (i % 4 === 0 ? 8 : 4), 20 + i * 17.5, 120 + (i % 4 === 0 ? 8 : 4), { width: 2.5 })).join(''),
    [0, 1, 2, 3].map((j) => path(`M${20 + j * 70} 118 Q${55 + j * 70} 62 ${90 + j * 70} 118`, { stroke: BLUE, width: 3.5 })
      + text(55 + j * 70, 74, '+4', { size: 16, fill: BLUE })).join(''),
    [0, 4, 8, 12, 16].map((n) => dot(20 + n * 17.5, 120, 7, ORANGE) + text(20 + n * 17.5, 150, String(n), { size: 17 })).join(''),
    text(160, 188, 'Counting in 4s lands on multiples of 4.', { size: 15 }),
  ),

  'common-multiple': fig(
    'Two rows of dots for the multiples of two different numbers, with dashed lines joining the numbers that appear in both rows.',
    text(14, 22, 'Multiples of 4', { size: 15, anchor: 'start', fill: BLUE }),
    line(20, 56, 300, 56, { width: 2.5 }),
    [4, 8, 12, 16, 20, 24].map((n) => dot(20 + n * 11.67, 56, 6, BLUE) + text(20 + n * 11.67, 46, String(n), { size: 14 })).join(''),
    text(14, 98, 'Multiples of 6', { size: 15, anchor: 'start', fill: ORANGE }),
    line(20, 132, 300, 132, { width: 2.5 }),
    [6, 12, 18, 24].map((n) => dot(20 + n * 11.67, 132, 6, ORANGE) + text(20 + n * 11.67, 156, String(n), { size: 14 })).join(''),
    [12, 24].map((n) => line(20 + n * 11.67, 64, 20 + n * 11.67, 124, { stroke: PURPLE, dash: '6 5', width: 3 })).join(''),
    text(160, 188, '12 and 24 are in both rows.', { size: 15, fill: PURPLE }),
  ),

  divide: fig(
    'Counters shared equally into boxes, the same number in each.',
    [0, 1, 2].map((box) => rect(14 + box * 102, 36, 92, 86, { fill: T_BLUE, width: 3 })
      + [0, 1, 2, 3].map((c) => dot(40 + box * 102 + (c % 2) * 40, 62 + Math.floor(c / 2) * 40, 14, INK)).join('')).join(''),
    text(160, 156, '12 shared between 3 is 4 each', { size: 17 }),
    text(160, 186, '12 &#247; 3 = 4', { size: 22, fill: ORANGE }),
  ),

  remainder: fig(
    'Counters put into equal groups, with a few left over in a dashed box.',
    [0, 1, 2].map((box) => rect(8 + box * 76, 34, 68, 70, { fill: T_BLUE, width: 3 })
      + [0, 1, 2, 3, 4].map((c) => dot(24 + box * 76 + (c % 3) * 21 + (c > 2 ? 10 : 0), 56 + Math.floor(c / 3) * 28, 8, INK)).join('')).join(''),
    rect(240, 34, 70, 70, { fill: T_ORANGE, dash: '7 5', width: 3 }), dot(262, 69, 8, INK), dot(288, 69, 8, INK),
    text(114, 130, '3 groups of 5', { size: 16 }), text(275, 130, 'left over', { size: 16, fill: ORANGE }),
    text(160, 170, '17 &#247; 5 = 3 remainder 2', { size: 20 }),
    text(160, 193, 'The remainder is what is left over.', { size: 14 }),
  ),

  factor: fig(
    'The factors of a number in a row, with curved lines joining the pairs that multiply to make it.',
    path('M35 130 Q160 -46 285 130', { stroke: ORANGE, width: 3.5 }), text(160, 34, '1 &#215; 12', { size: 15, fill: ORANGE }),
    path('M85 130 Q160 10 235 130', { stroke: GREEN, width: 3.5 }), text(160, 62, '2 &#215; 6', { size: 15, fill: GREEN }),
    path('M135 130 Q160 70 185 130', { stroke: BLUE, width: 3.5 }), text(160, 92, '3 &#215; 4', { size: 15, fill: BLUE }),
    [1, 2, 3, 4, 6, 12].map((n, i) => rect(12 + i * 50, 132, 46, 40, { fill: T_PURPLE }) + text(35 + i * 50, 160, String(n), { size: 22 })).join(''),
    text(160, 194, 'Factor pairs of 12 multiply to make 12.', { size: 14 }),
  ),

  'common-factor': fig(
    'Two overlapping circles of factors of two numbers; the numbers in the overlap are in both lists.',
    circle(115, 104, 70, { stroke: BLUE, width: 4 }), circle(205, 104, 70, { stroke: ORANGE, width: 4 }),
    text(84, 22, 'Factors of 6', { size: 15, fill: BLUE }), text(236, 22, 'Factors of 9', { size: 15, fill: ORANGE }),
    ['2', '6'].map((n, i) => text(80, 92 + i * 30, n, { size: 22 })).join(''),
    ['1', '3'].map((n, i) => text(160, 92 + i * 30, n, { size: 22, fill: PURPLE })).join(''),
    text(238, 107, '9', { size: 22 }),
    text(160, 194, 'In both circles: common factors', { size: 15, fill: PURPLE }),
  ),

  'composite-number': fig(
    'Squares arranged into two different rectangles with more than one row, showing a number that can be built in several ways.',
    Array.from({ length: 12 }, (_, i) => rect(14 + (i % 6) * 22, 54 + Math.floor(i / 6) * 22, 22, 22, { fill: T_BLUE, width: 2 })).join(''),
    Array.from({ length: 12 }, (_, i) => rect(190 + (i % 4) * 22, 40 + Math.floor(i / 4) * 22, 22, 22, { fill: T_GREEN, width: 2 })).join(''),
    text(80, 122, '2 rows of 6', { size: 16 }), text(234, 122, '3 rows of 4', { size: 16 }),
    text(160, 160, '12 = 2 &#215; 6 = 3 &#215; 4', { size: 20 }),
    text(160, 188, 'More than two factors', { size: 16, fill: ORANGE }),
  ),

  'prime-number': fig(
    'A small number of squares: one long row is the only rectangle they make, and a try with two rows leaves one square over.',
    Array.from({ length: 7 }, (_, i) => rect(55 + i * 30, 34, 30, 30, { fill: T_BLUE, width: 2.5 })).join(''),
    text(160, 90, '1 &#215; 7 is the only rectangle', { size: 16 }),
    Array.from({ length: 6 }, (_, i) => rect(70 + (i % 3) * 30, 106 + Math.floor(i / 3) * 30, 30, 30, { fill: T_GREEN, width: 2.5 })).join(''),
    rect(185, 106, 30, 30, { fill: T_ORANGE, dash: '5 4', width: 3 }),
    text(160, 188, '2 rows of 3 leaves 1 over', { size: 16 }),
  ),

  'prime-factor': fig(
    'A factor tree for a number, splitting it step by step until only prime numbers are left; the prime numbers are circled in green.',
    line(150, 50, 118, 78, { width: 2.5 }), line(170, 50, 202, 78, { width: 2.5 }),
    line(105, 108, 82, 130, { width: 2.5 }), line(121, 108, 144, 130, { width: 2.5 }),
    circle(160, 34, 18, { fill: WHITE }), text(160, 41, '20', { size: 18 }),
    circle(110, 92, 18, { fill: WHITE }), text(110, 99, '4', { size: 18 }),
    circle(210, 92, 18, { fill: T_GREEN, stroke: GREEN }), text(210, 99, '5', { size: 18 }),
    circle(76, 148, 18, { fill: T_GREEN, stroke: GREEN }), text(76, 155, '2', { size: 18 }),
    circle(148, 148, 18, { fill: T_GREEN, stroke: GREEN }), text(148, 155, '2', { size: 18 }),
    text(262, 108, 'green =', { size: 15 }), text(262, 128, 'prime', { size: 15 }),
    text(160, 190, '20 = 2 &#215; 2 &#215; 5', { size: 20 }),
  ),

  'square-number': fig(
    'A square of small squares in equal rows and columns, with the multiplication that counts them.',
    Array.from({ length: 25 }, (_, i) => rect(24 + (i % 5) * 26, 28 + Math.floor(i / 5) * 26, 26, 26, { fill: T_BLUE, width: 2 })).join(''),
    rect(24, 28, 130, 130, { width: 4 }),
    text(235, 78, '5 &#215; 5 = 25', { size: 20 }),
    text(235, 114, '5&#178; = 25', { size: 22, fill: ORANGE }),
    text(160, 177, 'Square numbers make', { size: 14 }), text(160, 195, 'a square of squares.', { size: 14 }),
  ),

  'cube-number': fig(
    'A big cube made from small cubes, the same number along each edge, with the multiplication that counts them.',
    poly([[40, 60], [70, 30], [160, 30], [130, 60]], { fill: T_GREEN }),
    poly([[130, 60], [160, 30], [160, 120], [130, 150]], { fill: T_PURPLE }),
    rect(40, 60, 90, 90, { fill: T_BLUE }),
    [1, 2].map((k) => line(40 + 30 * k, 60, 40 + 30 * k, 150, { width: 2 }) + line(40, 60 + 30 * k, 130, 60 + 30 * k, { width: 2 })
      + line(40 + 30 * k, 60, 70 + 30 * k, 30, { width: 2 }) + line(130, 60 + 30 * k, 160, 30 + 30 * k, { width: 2 })
      + line(40 + 10 * k, 60 - 10 * k, 130 + 10 * k, 60 - 10 * k, { width: 2 }) + line(130 + 10 * k, 60 - 10 * k, 130 + 10 * k, 150 - 10 * k, { width: 2 })).join(''),
    text(240, 76, '3 &#215; 3 &#215; 3', { size: 20 }), text(240, 108, '= 27', { size: 22 }),
    text(240, 142, '3&#179; = 27', { size: 22, fill: ORANGE }),
    text(160, 188, 'A cube number builds a cube.', { size: 15 }),
  ),

  carry: fig(
    'A column addition with a small carried digit written above the next column.',
    text(190, 30, 'ones', { size: 14 }), text(140, 30, 'tens', { size: 14 }),
    rect(165, 34, 50, 140, { fill: T_ORANGE, width: 2, stroke: GREY }),
    text(140, 56, '1', { size: 22, fill: ORANGE }),
    text(140, 90, '2', { size: 32 }), text(190, 90, '7', { size: 32 }),
    text(95, 128, '+', { size: 32 }), text(140, 128, '1', { size: 32 }), text(190, 128, '5', { size: 32 }),
    line(85, 140, 215, 140, { width: 4 }),
    text(140, 172, '4', { size: 32 }), text(190, 172, '2', { size: 32 }),
    text(262, 90, '7 + 5 = 12', { size: 15 }), text(262, 112, 'write the 2', { size: 15 }), text(262, 134, 'carry the 1', { size: 15, fill: ORANGE }),
  ),

  'column-method': fig(
    'A column addition with hundreds, tens and ones lined up one under the other, worked from the right.',
    text(100, 28, 'H', { size: 15 }), text(150, 28, 'T', { size: 15 }), text(200, 28, 'O', { size: 15 }),
    rect(176, 34, 48, 140, { fill: T_ORANGE, width: 2, stroke: GREY }),
    text(100, 76, '2', { size: 32 }), text(150, 76, '3', { size: 32 }), text(200, 76, '4', { size: 32 }),
    text(55, 114, '+', { size: 32 }), text(100, 114, '1', { size: 32 }), text(150, 114, '2', { size: 32 }), text(200, 114, '5', { size: 32 }),
    line(45, 126, 230, 126, { width: 4 }),
    text(100, 162, '3', { size: 32 }), text(150, 162, '5', { size: 32 }), text(200, 162, '9', { size: 32 }),
    text(160, 192, 'Start on the right, with the ones.', { size: 15 }),
  ),

  'short-multiplication': fig(
    'A multiplication of a two-digit number by a one-digit number, written in columns with a small carried digit.',
    text(85, 60, '4', { size: 32 }), text(130, 60, '7', { size: 32 }),
    text(40, 98, '&#215;', { size: 30 }), text(130, 98, '6', { size: 32 }),
    line(25, 110, 150, 110, { width: 4 }),
    text(40, 148, '2', { size: 32 }), text(85, 148, '8', { size: 32 }), text(130, 148, '2', { size: 32 }),
    text(85, 180, '4', { size: 20, fill: ORANGE }),
    text(180, 62, '7 &#215; 6 = 42', { size: 15, anchor: 'start' }), text(180, 84, 'write 2, carry 4', { size: 15, anchor: 'start', fill: ORANGE }),
    text(180, 112, '4 &#215; 6 = 24', { size: 15, anchor: 'start' }), text(180, 134, '24 + 4 = 28', { size: 15, anchor: 'start' }),
  ),

  'short-division': fig(
    'A division by a one-digit number written in the bus stop layout, with a small carried digit.',
    text(50, 100, '3', { size: 34 }),
    line(72, 50, 215, 50, { width: 4 }), line(72, 50, 72, 118, { width: 4 }),
    text(100, 40, '2', { size: 32 }), text(145, 40, '5', { size: 32 }), text(190, 40, '2', { size: 32 }),
    text(100, 100, '7', { size: 34 }), text(145, 100, '5', { size: 34 }), text(190, 100, '6', { size: 34 }),
    text(122, 74, '1', { size: 18, fill: ORANGE }),
    text(160, 150, '7 &#247; 3 = 2 remainder 1: carry the 1', { size: 15 }),
    text(160, 178, '15 &#247; 3 = 5, then 6 &#247; 3 = 2', { size: 15 }),
  ),

  'long-multiplication': fig(
    'A multiplication by a two-digit number written in columns, with a row for the ones and a row for the tens, added together.',
    text(215, 34, '324', { size: 26, anchor: 'end' }),
    text(215, 64, '12', { size: 26, anchor: 'end' }), text(105, 64, '&#215;', { size: 26 }),
    line(95, 74, 225, 74, { width: 3.5 }),
    text(215, 102, '648', { size: 26, anchor: 'end' }), text(240, 102, '324 &#215; 2', { size: 14, anchor: 'start', fill: BLUE }),
    text(215, 132, '3240', { size: 26, anchor: 'end' }), text(240, 132, '324 &#215; 10', { size: 14, anchor: 'start', fill: GREEN }),
    text(105, 132, '+', { size: 26 }),
    line(95, 142, 225, 142, { width: 3.5 }),
    text(215, 176, '3888', { size: 28, anchor: 'end' }),
  ),

  'long-division': fig(
    'A long division written in the bus stop layout, with each subtraction written underneath.',
    text(52, 62, '14', { size: 26 }),
    line(76, 36, 196, 36, { width: 4 }), line(76, 36, 76, 70, { width: 4 }),
    text(132, 28, '4', { size: 26 }), text(164, 28, '8', { size: 26 }),
    text(100, 62, '6', { size: 26 }), text(132, 62, '7', { size: 26 }), text(164, 62, '2', { size: 26 }),
    text(100, 94, '5', { size: 26 }), text(132, 94, '6', { size: 26 }),
    line(90, 100, 148, 100, { width: 3 }),
    text(100, 128, '1', { size: 26 }), text(132, 128, '1', { size: 26 }), text(164, 128, '2', { size: 26, fill: ORANGE }),
    text(100, 160, '1', { size: 26 }), text(132, 160, '1', { size: 26 }), text(164, 160, '2', { size: 26 }),
    line(90, 166, 180, 166, { width: 3 }), text(164, 194, '0', { size: 26 }),
    text(205, 94, '4 &#215; 14 = 56', { size: 14, anchor: 'start' }),
    text(205, 122, 'bring down', { size: 14, anchor: 'start', fill: ORANGE }), text(205, 140, 'the 2', { size: 14, anchor: 'start', fill: ORANGE }),
    text(205, 168, '8 &#215; 14 = 112', { size: 14, anchor: 'start' }),
  ),

  inverse: fig(
    'Two number boxes with an arrow going one way for an operation and a second arrow coming back the other way that undoes it.',
    rect(18, 64, 100, 56, { fill: T_BLUE }), text(68, 100, '346', { size: 28 }),
    rect(202, 64, 100, 56, { fill: T_GREEN }), text(252, 100, '624', { size: 28 }),
    arrow(124, 82, 196, 82, { stroke: BLUE, width: 4 }), text(160, 70, '+ 278', { size: 17, fill: BLUE }),
    arrow(196, 106, 124, 106, { stroke: ORANGE, width: 4 }), text(160, 134, '&#8722; 278', { size: 17, fill: ORANGE }),
    text(160, 180, 'The inverse undoes it.', { size: 17 }),
  ),

  difference: fig(
    'A number line with two numbers marked and a curved line between them showing the gap.',
    numberLine(25, 295, 120, 3, 10, [[3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8'], [9, '9'], [10, '10']]),
    dot(25 + (2 / 7) * 270, 120, 8, ORANGE), dot(25 + (5 / 7) * 270, 120, 8, ORANGE),
    path(`M${25 + (2 / 7) * 270} 106 Q${25 + (3.5 / 7) * 270} 40 ${25 + (5 / 7) * 270} 106`, { stroke: ORANGE, width: 4 }),
    text(25 + (3.5 / 7) * 270, 50, 'the difference', { size: 17, fill: ORANGE }),
    text(160, 186, 'Take the smaller from the bigger.', { size: 15 }),
  ),

  estimate: fig(
    'A number line from 0 to 100 with an arrow pointing to a place close to the middle.',
    numberLine(25, 295, 120, 0, 100, [[0, '0'], [50, '50'], [100, '100']], { every: 10 }),
    arrow(163, 66, 163, 108, { stroke: ORANGE, width: 4 }), text(163, 56, 'about here', { size: 17, fill: ORANGE }),
    text(160, 178, 'A sensible guess close to the answer.', { size: 15 }),
  ),

  subtract: fig(
    'A row of nine counters with some crossed out to show taking away.',
    Array.from({ length: 9 }, (_, i) => {
      const cx = 26 + i * 33.5;
      const crossed = i >= 5;
      return circle(cx, 56, 14, { fill: crossed ? T_ORANGE : T_BLUE })
        + (crossed ? line(cx - 9, 47, cx + 9, 65, { stroke: ORANGE }) + line(cx + 9, 47, cx - 9, 65, { stroke: ORANGE }) : '');
    }).join(''),
    text(93, 98, '5 left', { size: 17 }), text(243, 98, 'take away 4', { size: 17, fill: ORANGE }),
    text(160, 156, '9 &#8722; 4 = 5', { size: 32 }),
    text(160, 188, 'Subtract means take away.', { size: 15 }),
  ),

  brackets: fig(
    'A calculation with brackets round part of it, and the next line showing that part worked out first.',
    rect(42, 36, 168, 62, { fill: T_ORANGE, width: 2.5 }),
    text(60, 82, '(', { size: 40 }), text(92, 82, '3', { size: 36 }), text(125, 82, '+', { size: 36 }), text(158, 82, '4', { size: 36 }), text(190, 82, ')', { size: 40 }),
    text(235, 82, '&#215;', { size: 36 }), text(275, 82, '5', { size: 36 }),
    arrow(126, 104, 126, 128, { stroke: ORANGE, width: 3.5 }), text(190, 122, 'brackets first', { size: 15, fill: ORANGE, anchor: 'start' }),
    text(160, 164, '7 &#215; 5 = 35', { size: 30 }),
  ),

  'order-of-operations': fig(
    'Three steps in order, brackets then multiply and divide then add and subtract, beside a short worked example.',
    rect(12, 38, 188, 40, { fill: T_ORANGE }), text(106, 64, '1  Brackets', { size: 17 }),
    rect(12, 86, 188, 40, { fill: T_GREEN }), text(106, 112, '2  Multiply, divide', { size: 17 }),
    rect(12, 134, 188, 40, { fill: T_BLUE }), text(106, 160, '3  Add, subtract', { size: 17 }),
    text(262, 40, 'Example', { size: 15 }),
    text(262, 80, '3 + 4 &#215; 5', { size: 19 }), text(262, 112, '= 3 + 20', { size: 19 }), text(262, 144, '= 23', { size: 19, fill: ORANGE }),
    text(160, 194, 'Same rank: work from left to right.', { size: 14 }),
  ),

  sequence: fig(
    'A row of number boxes that follow a pattern, ending with three dots to show it carries on.',
    [5, 9, 13, 17].map((n, i) => rect(10 + i * 62, 64, 54, 56, { fill: T_BLUE }) + text(37 + i * 62, 100, String(n), { size: 26 })).join(''),
    text(285, 102, '...', { size: 30 }),
    text(160, 156, 'Numbers that follow a rule,', { size: 17 }), text(160, 180, 'in order.', { size: 17 }),
  ),

  term: fig(
    'A row of number boxes, each labelled as a term of the sequence, with the third one picked out.',
    [5, 9, 13, 17].map((n, i) => text(48 + i * 74, 62, `${['1st', '2nd', '3rd', '4th'][i]} term`, { size: 14, fill: i === 2 ? ORANGE : INK })
      + rect(14 + i * 74, 72, 68, 56, { fill: i === 2 ? T_ORANGE : T_BLUE, width: i === 2 ? 5 : 3 }) + text(48 + i * 74, 108, String(n), { size: 26 })).join(''),
    text(160, 166, 'Each number in the list', { size: 17 }), text(160, 190, 'is a term.', { size: 17 }),
  ),

  'term-to-term-rule': fig(
    'A row of number boxes with a curved arrow from each box to the next, all labelled with the same step.',
    [5, 9, 13, 17].map((n, i) => rect(20 + i * 76, 96, 56, 50, { fill: T_BLUE }) + text(48 + i * 76, 130, String(n), { size: 26 })).join(''),
    [0, 1, 2].map((i) => path(`M${48 + i * 76} 92 Q${86 + i * 76} 40 ${124 + i * 76} 92`, { stroke: ORANGE, width: 3.5 }) + text(86 + i * 76, 52, '+4', { size: 18, fill: ORANGE })).join(''),
    text(160, 174, 'The rule gets you from', { size: 14 }), text(160, 193, 'one term to the next.', { size: 14 }),
  ),

  'position-to-term-rule': fig(
    'A table of positions in a sequence and the terms they give, with a rule written in letters above.',
    text(160, 34, 'rule: 4n + 1', { size: 24, fill: ORANGE }),
    text(10, 86, 'position n', { size: 14, anchor: 'start' }), text(10, 134, 'term', { size: 14, anchor: 'start' }),
    [1, 2, 3, 4].map((p, i) => rect(94 + i * 54, 62, 54, 40, { fill: T_PURPLE, width: 2.5 }) + text(121 + i * 54, 90, String(p), { size: 20 })
      + rect(94 + i * 54, 110, 54, 40, { fill: T_BLUE, width: 2.5 }) + text(121 + i * 54, 138, String(4 * p + 1), { size: 20 })).join(''),
    text(160, 186, 'Use the position to find any term.', { size: 15 }),
  ),

  unknown: fig(
    'A bar for a total split into two parts, one part a box with a question mark and a letter standing for it.',
    rect(30, 40, 260, 40, { fill: T_GREEN }), text(160, 68, '11', { size: 24 }),
    rect(30, 88, 118.2, 40, { fill: T_ORANGE }), text(89, 118, 'n  ?', { size: 24 }),
    rect(148.2, 88, 141.8, 40, { fill: T_BLUE }), text(219, 118, '6', { size: 24 }),
    text(160, 164, 'n + 6 = 11', { size: 26 }),
    text(160, 190, 'A letter stands for the unknown.', { size: 15 }),
  ),

  equation: fig(
    'A balance with an expression on one pan and a number on the other, showing both sides have the same value.',
    line(40, 78, 280, 78, { width: 6 }), line(160, 78, 160, 150, { width: 6 }), line(110, 156, 210, 156, { width: 6 }),
    line(66, 78, 28, 104, { width: 2.5 }), line(66, 78, 104, 104, { width: 2.5 }),
    line(254, 78, 216, 104, { width: 2.5 }), line(254, 78, 292, 104, { width: 2.5 }),
    rect(14, 104, 104, 42, { fill: T_ORANGE }), text(66, 134, 'x + y', { size: 22 }),
    rect(202, 104, 104, 42, { fill: T_BLUE }), text(254, 134, '10', { size: 22 }),
    text(160, 52, '=', { size: 40 }),
    text(160, 186, 'Both sides have the same value.', { size: 16 }),
  ),

  formula: fig(
    'A rectangle with letters for its sides, w along the top and bottom and h up the sides, and a rule in letters for the distance round it.',
    rect(85, 52, 150, 80, { fill: T_BLUE }),
    text(160, 42, 'w', { size: 22 }), text(160, 156, 'w', { size: 22 }),
    text(68, 100, 'h', { size: 22 }), text(252, 100, 'h', { size: 22 }),
    text(160, 190, 'P = 2w + 2h', { size: 24, fill: ORANGE }),
  ),

  systematic: fig(
    'A list of number pairs written in order, with an arrow down the side showing the order.',
    arrow(40, 30, 40, 142, { stroke: ORANGE, width: 4 }),
    ['1 + 5 = 6', '2 + 4 = 6', '3 + 3 = 6'].map((s, i) => rect(80, 28 + i * 40, 170, 34, { fill: T_BLUE, width: 2.5 }) + text(165, 53 + i * 40, s, { size: 22 })).join(''),
    text(160, 170, 'An orderly list: none missed,', { size: 16 }), text(160, 192, 'none twice.', { size: 16 }),
  ),

  'roman-numerals': fig(
    'The Roman numeral letters with their values in a row, and two examples of a small letter written before a bigger one.',
    [['I', 1], ['V', 5], ['X', 10], ['L', 50], ['C', 100], ['D', 500], ['M', 1000]].map(([letter, value], i) => rect(10 + i * 44, 24, 40, 62, { fill: T_PURPLE })
      + text(30 + i * 44, 56, letter, { size: 26 }) + text(30 + i * 44, 78, String(value), { size: 14 })).join(''),
    text(160, 108, 'A small letter before', { size: 15 }), text(160, 126, 'a big one takes away.', { size: 15 }),
    text(160, 152, 'IV = 5 &#8722; 1 = 4', { size: 20 }), text(160, 182, 'IX = 10 &#8722; 1 = 9', { size: 20 }),
  ),

  percent: fig(
    'A square of one hundred small squares with some of them shaded, and the amount written as a percentage and a fraction.',
    Array.from({ length: 100 }, (_, i) => {
      const row = Math.floor(i / 10);
      const column = i % 10;
      return rect(22 + column * 14, 30 + row * 14, 14, 14, { fill: i < 37 ? T_ORANGE : WHITE, width: 1.5, stroke: GREY });
    }).join(''),
    rect(22, 30, 140, 140, { width: 4 }),
    text(235, 74, '37%', { size: 36, fill: ORANGE }), text(235, 106, '= 37 out of', { size: 16 }), text(235, 128, 'every 100', { size: 16 }),
    text(235, 160, '= 37/100', { size: 18 }),
  ),

  ratio: fig(
    'A row of beads in two colours, grouped and labelled, with the ratio written underneath.',
    [0, 1, 2].map((i) => circle(60 + i * 50, 56, 19, { fill: T_ORANGE, stroke: ORANGE, width: 4 })).join(''),
    [3, 4].map((i) => circle(60 + i * 50, 56, 19, { fill: T_BLUE, stroke: BLUE, width: 4 })).join(''),
    line(36, 92, 184, 92, { stroke: ORANGE, width: 3.5 }), text(110, 120, '3 red', { size: 18, fill: ORANGE }),
    line(194, 92, 284, 92, { stroke: BLUE, width: 3.5 }), text(239, 120, '2 blue', { size: 18, fill: BLUE }),
    text(160, 168, 'red : blue = 3 : 2', { size: 24 }),
  ),

  proportion: fig(
    'A bar cut into equal parts with some shaded, written as a fraction, a decimal and a percentage.',
    fractionBar(30, 40, 260, 56, 5, 2, { fill: T_ORANGE }),
    text(160, 130, '2 of the 5 parts', { size: 18 }),
    text(160, 164, '= 2/5 = 0.4 = 40%', { size: 24, fill: ORANGE }),
  ),

  change: fig(
    'A bar for the money paid, split below into the price of the item and the change.',
    rect(30, 36, 260, 44, { fill: T_GREEN }), text(160, 66, 'You pay &#163;5.00', { size: 20 }),
    rect(30, 90, 166.4, 56, { fill: T_BLUE }), text(113, 114, 'toy', { size: 16 }), text(113, 136, '&#163;3.20', { size: 18 }),
    rect(196.4, 90, 93.6, 56, { fill: T_ORANGE }), text(243, 114, 'change', { size: 16 }), text(243, 136, '&#163;1.80', { size: 18 }),
    text(160, 180, '&#163;5.00 &#8722; &#163;3.20 = &#163;1.80', { size: 20 }),
  ),

  pence: fig(
    'A row of coins of the same small value, equal in worth to one pound coin.',
    Array.from({ length: 5 }, (_, i) => circle(60 + i * 50, 50, 20, { fill: T_ORANGE, width: 3 }) + text(60 + i * 50, 56, '20p', { size: 15 })).join(''),
    text(160, 100, '5 &#215; 20p = 100p', { size: 20 }),
    circle(100, 150, 27, { fill: T_GREEN, stroke: GREEN, width: 4 }), text(100, 159, '&#163;1', { size: 22 }),
    text(215, 160, '= 100p', { size: 26 }),
  ),

  pound: fig(
    'Several pound coins in a row and the total money they make, with the value of one pound in pence.',
    [0, 1, 2].map((i) => circle(70 + i * 90, 62, 32, { fill: T_GREEN, stroke: GREEN, width: 4 }) + text(70 + i * 90, 72, '&#163;1', { size: 26 })).join(''),
    text(160, 134, '3 &#215; &#163;1 = &#163;3', { size: 24 }),
    text(160, 172, '&#163;1 is the same as 100 pence', { size: 16 }),
  ),
};
