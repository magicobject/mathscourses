// Glossary diagrams for fractions: bars and circles cut into equal parts.
import {
  INK, BLUE, ORANGE, GREEN, T_ORANGE, T_GREEN, T_BLUE, WHITE,
  fig, text, line, arrow, slice, fractionBar,
} from './lib.mjs';

/** A fraction written the way we say it: top number, line, bottom number, centred on x. */
function stacked(x, top, bottom, { size = 36, topFill = INK, bottomFill = INK, lineY = 100 } = {}) {
  return text(x, lineY - 14, top, { size, fill: topFill })
    + line(x - size * 0.6, lineY, x + size * 0.6, lineY, { width: 4 })
    + text(x, lineY + size, bottom, { size, fill: bottomFill });
}

/** A circle cut into equal slices, the first `shaded` filled. */
function cutCircle(cx, cy, r, parts, shaded, fill) {
  const step = 360 / parts;
  let out = '';
  for (let i = 0; i < parts; i += 1) out += slice(cx, cy, r, 90 - (i + 1) * step, 90 - i * step, { fill: i < shaded ? fill : WHITE });
  return out;
}

/** A bar of equal parts with a stacked fraction, naming the top or the bottom number in a few short lines. */
function fractionWords(label, parts, shaded, which, name, lines) {
  const topPicked = which === 'top';
  const targetY = topPicked ? 96 : 150;
  return fig(
    label,
    fractionBar(20, 18, 280, 40, parts, shaded, { fill: T_BLUE }),
    stacked(70, String(shaded), String(parts), { size: 38, lineY: 120, topFill: topPicked ? ORANGE : INK, bottomFill: topPicked ? INK : ORANGE }),
    arrow(150, 112, 108, targetY, { stroke: ORANGE, width: 3.5 }),
    text(160, 112, name, { size: 20, anchor: 'start', fill: ORANGE }),
    lines.map((words, i) => text(160, 136 + i * 20, words, { size: 15, anchor: 'start' })).join(''),
  );
}

export const FRACTION_FIGURES = {
  fraction: fig(
    'A circle cut into equal slices with most of them shaded, and the same amount written as a fraction beside it.',
    cutCircle(95, 98, 70, 4, 3, T_ORANGE),
    stacked(235, '3', '4', { size: 44 }),
    text(160, 188, 'part of a whole, cut into equal parts', { size: 14 }),
  ),

  numerator: fractionWords(
    'A bar cut into equal parts with some shaded, and a fraction written beside it with the number above the line named.',
    5, 3, 'top', 'numerator', ['above the line:', 'how many parts', 'you have'],
  ),

  denominator: fractionWords(
    'A bar cut into equal parts with some shaded, and a fraction written beside it with the number below the line named.',
    5, 3, 'bottom', 'denominator', ['below the line:', 'how many equal', 'parts in all'],
  ),

  whole: fig(
    'A whole round pizza cut into equal slices, every slice shaded, with the same amount written as a fraction.',
    cutCircle(100, 100, 72, 8, 8, T_ORANGE),
    text(240, 78, 'A whole', { size: 18 }), text(240, 102, 'pizza', { size: 18 }),
    text(240, 140, '= 8/8', { size: 22 }), text(240, 172, '= 1 whole', { size: 20, fill: ORANGE }),
  ),

  'unit-fraction': fig(
    'Two bars cut into different numbers of equal parts, each with exactly one part shaded, and the fractions written beside them.',
    fractionBar(20, 34, 180, 44, 4, 1, { fill: T_ORANGE }), text(255, 66, '1/4', { size: 26 }),
    fractionBar(20, 100, 180, 44, 10, 1, { fill: T_ORANGE }), text(255, 132, '1/10', { size: 26 }),
    text(160, 180, 'A numerator of 1: one equal part.', { size: 16 }),
  ),

  'non-unit-fraction': fig(
    'A bar cut into equal parts with more than one part shaded, each shaded part labelled with the same small fraction.',
    fractionBar(20, 40, 280, 56, 4, 3, { fill: T_BLUE }),
    [0, 1, 2].map((i) => text(55 + i * 70, 75, '1/4', { size: 18 })).join(''),
    text(160, 140, '3/4 is 3 lots of 1/4', { size: 22, fill: BLUE }),
    text(160, 176, 'A numerator bigger than 1.', { size: 16 }),
  ),

  'equivalent-fraction': fig(
    'Two bars of the same length cut into different numbers of parts, with the shaded amounts lined up to show they are the same size.',
    fractionBar(20, 34, 200, 44, 2, 1, { fill: T_GREEN }), text(268, 66, '1/2', { size: 26 }),
    fractionBar(20, 104, 200, 44, 4, 2, { fill: T_GREEN }), text(268, 136, '2/4', { size: 26 }),
    line(120, 82, 120, 100, { stroke: ORANGE, dash: '4 4', width: 3 }),
    text(268, 100, '=', { size: 30, fill: ORANGE }),
    text(160, 184, 'Same size, different numbers.', { size: 16 }),
  ),

  simplify: fig(
    'A bar cut into many equal parts with some shaded, above a bar cut into fewer equal parts with the same amount shaded, joined by an arrow that divides the numerator and the denominator.',
    text(36, 58, '6/8', { size: 20 }), fractionBar(70, 32, 220, 36, 8, 6, { fill: T_ORANGE }),
    arrow(180, 76, 180, 106, { stroke: ORANGE, width: 4 }), text(196, 98, '&#247; 2', { size: 18, anchor: 'start', fill: ORANGE }),
    text(36, 138, '3/4', { size: 20 }), fractionBar(70, 112, 220, 36, 4, 3, { fill: T_ORANGE }),
    text(160, 173, 'Divide numerator and', { size: 15 }), text(160, 192, 'denominator by 2.', { size: 15 }),
  ),

  'improper-fraction': fig(
    'Two bars each cut into equal parts, the first completely shaded and the second partly shaded, written together as one fraction with a numerator bigger than the denominator.',
    fractionBar(16, 34, 136, 40, 4, 4, { fill: T_ORANGE }), fractionBar(168, 34, 136, 40, 4, 3, { fill: T_ORANGE }),
    text(160, 118, '7 quarters = 7/4', { size: 22 }),
    text(160, 150, 'The numerator is bigger,', { size: 15 }),
    text(160, 172, 'so it is 1 whole or more.', { size: 15 }),
  ),

  'mixed-number': fig(
    'A completely shaded bar and a partly shaded bar side by side, labelled as a whole number and a fraction written together.',
    text(84, 28, '1 whole', { size: 16 }), text(236, 28, 'and 3/4', { size: 16 }),
    fractionBar(16, 38, 136, 44, 4, 4, { fill: T_GREEN }), fractionBar(168, 38, 136, 44, 4, 3, { fill: T_GREEN }),
    text(160, 134, '1 and 3/4', { size: 30, fill: GREEN }),
    text(160, 170, 'A whole number and a fraction.', { size: 16 }),
  ),

  'common-denominator': fig(
    'Four bars lined up: two cut into different numbers of equal parts, and below them two bars each cut into the same larger number of parts.',
    fractionBar(20, 14, 220, 26, 4, 1, { fill: T_BLUE }), text(272, 35, '1/4', { size: 18 }),
    fractionBar(20, 46, 220, 26, 6, 1, { fill: T_ORANGE }), text(272, 67, '1/6', { size: 18 }),
    text(160, 96, 'Cut both into 12 equal parts:', { size: 15 }),
    fractionBar(20, 106, 220, 26, 12, 3, { fill: T_BLUE }), text(272, 127, '3/12', { size: 18 }),
    fractionBar(20, 138, 220, 26, 12, 2, { fill: T_ORANGE }), text(272, 159, '2/12', { size: 18 }),
    text(160, 190, 'Now the denominators match.', { size: 15 }),
  ),
};
