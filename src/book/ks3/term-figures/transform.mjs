// Glossary diagrams for transformations, symmetry and scale (KS3). See kit.mjs for the helpers.
import { figure, line, poly, rect, dot, text, arc, arrow, tick, head, pt, gridLines } from './kit.mjs';

const mirror = (points, x) => points.map(([px, py]) => [2 * x - px, py]);

/** One blade of a pinwheel or propeller, pointing in direction a (degrees). */
const bladePoints = (cx, cy, a) => [[cx, cy], pt(cx, cy, 78, a), pt(cx, cy, 52, a - 50)];
const blade = (cx, cy, a) => poly(bladePoints(cx, cy, a), 'fb');
const bladeMiddle = (cx, cy, a) => {
  const points = bladePoints(cx, cy, a);
  return [points.reduce((sum, p) => sum + p[0], 0) / 3, points.reduce((sum, p) => sum + p[1], 0) / 3 + 6];
};

const triangleObject = [[50, 40], [130, 40], [130, 130]];

export const TRANSFORM_FIGURES = {
  reflection: figure('A triangle on the left of a dashed mirror line and its flipped copy on the right, the same distance from the line, with matching corners joined by dashed lines',
    poly(triangleObject, 'fb'), poly(mirror(triangleObject, 160), 'fy'), line(160, 14, 160, 176, 's-hl dash'),
    line(130, 40, 190, 40, 'dash thin'), line(130, 130, 190, 130, 'dash thin'), tick(130, 40, 160, 40, 1), tick(160, 40, 190, 40, 1), tick(130, 130, 160, 130, 2), tick(160, 130, 190, 130, 2),
    text(80, 158, 'object', 'lg'), text(240, 158, 'image', 'lg'), text(160, 194, 'mirror line', 'lg c-hl')),

  'mirror-line': figure('A triangle above a dashed horizontal mirror line and its flipped copy below it, the same distance from the line',
    poly([[50, 30], [130, 30], [130, 80]], 'fb'), poly([[50, 170], [130, 170], [130, 120]], 'fy'), line(20, 100, 300, 100, 's-hl dash'),
    arrow(152, 80, 152, 97, 's-teal'), arrow(152, 120, 152, 103, 's-teal'), text(168, 72, 'same distance', 'sm c-teal', 'start'),
    text(250, 130, 'mirror line', 'lg c-hl'), text(210, 40, 'object', 'sm'), text(210, 170, 'image', 'sm')),

  image: figure('A triangle labelled A on the left, an arrow to the right, and a copy of the triangle labelled A dash on the right',
    poly([[30, 150], [100, 150], [30, 80]], 'fb'), poly([[220, 150], [290, 150], [220, 80]], 'fy'), arrow(112, 130, 208, 130, 's-teal'),
    text(50, 134, 'A', 'xl'), text(240, 134, 'A&prime;', 'xl'), text(60, 62, 'object', 'lg'), text(255, 62, 'image', 'lg c-hl'), text(160, 112, 'transformation', 'sm c-teal'), text(160, 190, 'the image is what you get after the move', 'sm')),

  'invariant-point': figure('A triangle with one corner on a dashed mirror line, its flipped copy on the other side, and the shared corner on the line marked with a large dot',
    poly([[160, 40], [75, 100], [105, 165]], 'fb'), poly(mirror([[160, 40], [75, 100], [105, 165]], 160), 'fy'), line(160, 14, 160, 176, 's-hl dash'),
    dot(160, 40, 8, 'f-hl'), text(176, 36, 'does not move', 'sm c-hl', 'start'), text(160, 194, 'a point on the mirror line stays put', 'sm')),

  'line-of-symmetry': figure('A house shape with a dashed line down its middle, and matching points on each side joined by a double headed arrow',
    poly([[100, 170], [100, 92], [160, 42], [220, 92], [220, 170]], 'fb'), line(160, 26, 160, 178, 's-hl dash'), arrow(106, 130, 214, 130, 's-teal', true),
    text(160, 16, 'line of symmetry', 'lg c-hl'), text(160, 196, 'fold along it and both halves match', 'sm')),

  rotation: figure('A triangle and a copy of it turned a quarter turn clockwise about a marked centre point, with a curved arrow showing the turn',
    poly([[60, 40], [110, 40], [60, 80]], 'fb'), poly([[250, 30], [250, 80], [210, 30]], 'fy'), line(160, 130, 60, 40, 'dash thin'), line(160, 130, 250, 30, 'dash thin'),
    arc(160, 130, 62, 48, 138, 's-teal'), head(...pt(160, 130, 62, 48), -42, 'k-teal'), dot(160, 130, 7, 'f-hl'), text(160, 162, 'centre', 'lg c-hl'),
    text(85, 26, 'object', 'sm'), text(240, 18, 'image', 'sm'), text(160, 192, 'a turn about a point', 'sm')),

  'rotational-symmetry': figure('A four bladed pinwheel with a curved arrow showing it being turned a part of the way round and landing looking exactly the same',
    ...[0, 90, 180, 270].map((a) => blade(160, 100, a + 20)), arc(160, 100, 96, 20, 85, 's-teal'), head(...pt(160, 100, 96, 85), 175, 'k-teal'), dot(160, 100, 5, 'f-hl'),
    text(160, 196, 'looks the same after a part turn', 'sm')),

  'order-of-rotational-symmetry': figure('A three bladed propeller with its blades numbered one, two and three, to show how many positions it fits onto itself in one full turn',
    ...[90, 210, 330].map((a) => blade(160, 98, a)), dot(160, 98, 5, 'f-hl'), ...[[90, '1'], [210, '2'], [330, '3']].map(([a, n]) => text(...bladeMiddle(160, 98, a), n, 'lg c-hl')),
    text(160, 194, 'how many times it fits in one full turn', 'sm')),

  translation: figure('A triangle on a grid and a copy of it slid along the grid, with dashed arrows from each corner to its new place, all pointing the same way',
    gridLines(40, 30, 8, 5, 30, 'grid'), poly([[70, 150], [130, 150], [70, 90]], 'fb'), poly([[190, 90], [250, 90], [190, 30]], 'fy'),
    arrow(70, 150, 190, 90, 's-teal dash thin'), arrow(130, 150, 250, 90, 's-teal dash thin'), arrow(70, 90, 190, 30, 's-teal dash thin'), text(160, 194, 'slide: no turning, no flipping', 'sm')),

  enlargement: figure('A small triangle and a larger copy of the same shape, with dashed lines running from a marked centre point through matching corners of both',
    line(40, 170, 140, 110, 'dash thin'), line(40, 170, 200, 110, 'dash thin'), line(40, 170, 140, 50, 'dash thin'),
    poly([[90, 140], [120, 140], [90, 110]], 'fb'), poly([[140, 110], [200, 110], [140, 50]], 'fy'),
    dot(40, 170, 6, 'f-hl'), text(62, 192, 'centre', 'sm c-hl'), text(250, 70, 'image', 'lg'), text(100, 168, 'object', 'sm', 'start')),

  'scale-factor': figure('A small rectangle on the left and a bigger rectangle on the right with the same shape, each side labelled in centimetres and an arrow between them marked times three',
    rect(24, 110, 40, 20, 'fb'), rect(124, 70, 120, 60, 'fy'), text(44, 152, '2 cm', 'sm'), text(70, 124, '1 cm', 'sm', 'start'), text(184, 152, '6 cm', 'sm'), text(252, 104, '3 cm', 'sm', 'start'),
    arrow(40, 56, 120, 56, 's-hl'), text(80, 44, '&times; 3', 'lg c-hl'), text(160, 190, 'every length is multiplied by it', 'sm')),

  'scale-drawing': figure('A plan of a room drawn small, with a scale bar below it showing that one centimetre on the drawing stands for a longer real distance',
    rect(70, 24, 180, 90, 'fb'), text(160, 76, 'drawing', 'lg'),
    line(60, 148, 100, 148, 'bold'), line(60, 140, 60, 156, 'thin'), line(100, 140, 100, 156, 'thin'), text(80, 134, '1 cm', 'sm'), text(114, 154, 'stands for 2 m', 'lg c-hl', 'start'),
    text(160, 192, 'scale: 1 cm on paper = 2 m in real life', 'sm')),

  tolerance: figure('A number line with a target mark in the middle and a green zone either side of it where lengths are accepted, with the outside marked as too short or too long',
    ...(() => {
      const x = (v) => 40 + (v - 11.25) * 160;
      return [rect(x(11.5), 84, x(12.5) - x(11.5), 36, 'fg'), line(24, 102, 296, 102, 'thin'), ...[11.5, 12, 12.5].map((v) => line(x(v), 92, x(v), 112, 'thin')),
        ...[[11.5, '11.5'], [12, '12'], [12.5, '12.5']].map(([v, l]) => text(x(v), 140, l, 'sm')), line(x(12), 62, x(12), 120, 's-hl bold'), text(x(12), 52, 'target 12 cm', 'lg c-hl'),
        arrow(x(12) + 6, 160, x(12.5) - 1, 160, 's-teal'), text(x(12.25), 182, 'tolerance 0.5 cm', 'sm c-teal'), text(48, 80, 'too short', 'sm'), text(272, 80, 'too long', 'sm'), text(x(12.25) + 8, 76, 'accepted', 'sm')];
    })()),
};
