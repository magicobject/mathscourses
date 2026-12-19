// Glossary diagrams for ratio, proportion, money and rates (KS3). See kit.mjs for the helpers.
import { figure, line, poly, rect, circle, dot, text, arrow, path, group } from './kit.mjs';

/** A filled circle and a square, so the two kinds differ by shape as well as colour. */
const bead = (x, y) => dot(x, y, 10, 'f-hl');
const block = (x, y) => rect(x - 9, y - 9, 18, 18, 'f-blue');

/** A triangle for rules such as speed = distance divided by time: the top letter over the two bottom letters. */
const ruleTriangle = (top, left, right, topCls = '') => group(
  poly([[160, 24], [60, 172], [260, 172]], 'fb'), line(86, 118, 234, 118, 'thin'), line(160, 118, 160, 172, 'thin'),
  text(160, 100, top, `xl ${topCls}`), text(110, 156, left, 'xl'), text(210, 156, right, 'xl'));

export const RATIO_FIGURES = {
  ratio: figure('A row of three round beads followed by two square beads, to compare how many of one kind there are with the other kind',
    ...[0, 1, 2].map((k) => bead(60 + k * 30, 90)), ...[0, 1].map((k) => block(180 + k * 30, 90)), text(105, 140, '3 round', 'lg c-hl'), text(195, 140, '2 square', 'lg c-blue'), text(160, 40, 'a way to compare amounts', 'sm'), text(160, 184, 'round : square = 3 : 2', 'lg')),

  'equivalent-ratio': figure('Two rows of beads: one round and four square on top, and two round and eight square below, with arrows between marking that both sides were multiplied by the same number',
    ...[0].map((k) => bead(24 + k * 20, 50)), ...[0, 1, 2, 3].map((k) => block(64 + k * 20, 50)), ...[0, 1].map((k) => bead(24 + k * 20, 130)), ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => block(84 + k * 20, 130)),
    text(306, 58, '1 : 4', 'xl', 'end'), text(306, 138, '2 : 8', 'xl c-hl', 'end'), arrow(160, 76, 160, 108, 's-teal'), text(176, 98, '&times; 2 both parts', 'sm c-teal', 'start'), text(160, 190, 'same comparison, bigger numbers', 'sm')),

  proportion: figure('A bar cut into five equal parts with two coloured and three plain, and the whole bar marked as the whole',
    rect(30, 76, 50, 44, 'fy'), rect(80, 76, 50, 44, 'fy'), rect(130, 76, 50, 44, 'fw'), rect(180, 76, 50, 44, 'fw'), rect(230, 76, 50, 44, 'fw'), path('M30 64 H280', 's-teal'), text(155, 54, 'the whole', 'lg c-teal'),
    text(80, 150, '2 parts', 'lg c-hl'), text(205, 150, '3 parts', 'lg'), text(160, 188, 'coloured part: 2 out of 5 of the whole', 'sm')),

  'unitary-method': figure('Three boxes in a row: four apples cost twelve pence, then one apple costs a question mark, then six apples cost a question mark, with a divide by four arrow and a times six arrow between them',
    rect(14, 60, 92, 70, 'fb'), text(60, 90, '4 apples', 'sm'), text(60, 114, '12p', 'lg'), rect(114, 60, 92, 70, 'fy'), text(160, 90, '1 apple', 'sm'), text(160, 114, '?', 'xl c-hl'), rect(214, 60, 92, 70, 'fg'), text(260, 90, '6 apples', 'sm'), text(260, 114, '?', 'xl c-hl'),
    arrow(60, 48, 160, 48, 's-hl'), text(110, 38, '&divide; 4', 'lg c-hl'), arrow(160, 142, 260, 142, 's-teal'), text(210, 168, '&times; 6', 'lg c-teal'), text(160, 192, 'find one first', 'sm')),

  rate: figure('A row of four equal boxes holding a question mark each, under a bar showing sixty litres, to show an amount shared out per minute',
    rect(30, 50, 260, 30, 'fb'), text(160, 72, '60 litres', 'lg'), ...[0, 1, 2, 3].map((k) => group(rect(30 + k * 65, 110, 65, 40, 'fy'), text(62 + k * 65, 138, '?', 'lg c-hl'), text(62 + k * 65, 170, 'minute ' + (k + 1), 'sm'))),
    text(160, 24, 'in 4 minutes', 'sm'), text(160, 196, 'litres per minute', 'sm c-hl')),

  speed: figure('A triangle split into three parts with distance on top and speed and time along the bottom, used to remember the speed rule',
    ruleTriangle('D', 'S', 'T', 'c-hl'), text(160, 196, 'speed = distance &divide; time', 'sm')),

  density: figure('A triangle split into three parts with mass on top and density and volume along the bottom, used to remember the density rule',
    ruleTriangle('M', 'D', 'V', 'c-hl'), text(160, 196, 'density = mass &divide; volume', 'sm')),

  multiplier: figure('Two pairs of bars: a bar with an extra piece added to the end for an increase, and a bar with a piece cut off the end for a decrease, each marked with the number you multiply by',
    rect(30, 28, 120, 30, 'fb'), rect(150, 28, 18, 30, 'fy s-hl'), text(250, 52, '&times; 1.15', 'lg c-hl'), text(30, 76, 'increase: 100% + 15%', 'sm', 'start'),
    rect(30, 110, 102, 30, 'fb'), rect(132, 110, 18, 30, 'fw s-hl dash'), text(250, 134, '&times; 0.85', 'lg c-teal'), text(30, 158, 'decrease: 100% &minus; 15%', 'sm', 'start'), text(160, 190, 'one multiplication does the whole change', 'sm')),

  'percentage-change': figure('Two bars one above the other: an original bar, and below it a longer bar made of the original length plus an extra coloured piece marked change',
    rect(30, 40, 150, 34, 'fb'), text(105, 63, 'original', 'lg'), rect(30, 100, 150, 34, 'fb'), rect(180, 100, 40, 34, 'fy s-hl'), text(105, 123, 'original', 'lg'),
    text(200, 156, 'change', 'lg c-hl'), text(160, 190, 'change &divide; original &times; 100', 'lg')),

  vat: figure('A bar for the price before tax with a fifth-sized piece added on the end for tax, and the total bar underneath',
    rect(30, 50, 200, 40, 'fb'), rect(230, 50, 40, 40, 'fy s-hl'), text(130, 76, 'price: 100%', 'lg'), text(250, 76, '20%', 'sm c-hl'), text(250, 108, 'VAT', 'lg c-hl'),
    path('M30 120 H270', 's-teal'), text(150, 146, 'you pay: 120%', 'lg c-teal'), text(160, 190, 'VAT is a tax added to the price', 'sm')),

  'profit-and-loss': figure('Two pairs of bars: a cost bar with a longer selling bar below it, the extra piece marked profit, and a cost bar with a shorter selling bar below it, the missing piece marked loss',
    rect(20, 24, 120, 26, 'fb'), text(80, 43, 'cost', 'sm'), rect(20, 56, 120, 26, 'fg'), rect(140, 56, 40, 26, 'fy s-hl'), text(80, 75, 'sold', 'sm'), text(164, 110, 'profit', 'lg c-hl'),
    rect(190, 24, 110, 26, 'fb'), text(245, 43, 'cost', 'sm'), rect(190, 56, 70, 26, 'fg'), rect(260, 56, 40, 26, 'fw s-hl dash'), text(225, 75, 'sold', 'sm'), text(256, 110, 'loss', 'lg c-hl'),
    text(80, 150, 'sold for more', 'sm'), text(245, 150, 'sold for less', 'sm'), text(160, 188, 'selling price compared with cost price', 'sm')),

  'simple-interest': figure('A staircase of four bars, the first the starting amount and each next bar the same amount taller, with each extra piece the same size',
    ...[0, 1, 2, 3].map((k) => group(rect(36 + k * 66, 90 - k * 18, 56, 60 + k * 18, 'fb'), k ? rect(36 + k * 66, 90 - k * 18, 56, k * 18, 'fy s-hl') : '', text(64 + k * 66, 172, k ? 'year ' + k : 'start', 'sm'))),
    text(160, 24, 'the same extra amount every year', 'sm c-hl'), text(160, 196, 'interest only on the original amount', 'sm')),
};
