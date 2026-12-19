// Glossary diagrams for flat shapes, right-angled triangles and their sides (KS3). See kit.mjs for the helpers.
import { figure, line, poly, polyline, rect, circle, dot, text, arc, rightMark, tick, parallelMark, textTurned, cornerArc, pt, gridLines, arrow, direction } from './kit.mjs';

const ticksOnSides = (points, counts) => points.map((p, i) => tick(...p, ...points[(i + 1) % points.length], counts[i]));
const ticksOn = (points, counts) => points.map((p, i) => (counts[i] ? tick(...p, ...points[(i + 1) % points.length], counts[i]) : '')).join('');
const cornerArcs = (points, radius, cls = 's-blue') => points.map((p, i) => cornerArc(p, points[(i + 1) % points.length], points[(i + points.length - 1) % points.length], radius, cls)).join('');

// A right-angled triangle for the trigonometry words: the angle at A, the right angle at B.
const A = [60, 165];
const B = [250, 165];
const T = [250, 55];
const triangleBase = (...extra) => [poly([A, B, T], 'fb thin'), rightMark(...B, -1, -1, 16), arc(...A, 42, 0, 30.1, 's-blue'), text(112, 156, '&theta;', 'lg c-blue'), ...extra];
const sideLabels = () => [textTurned(160, 152, '', 0), text(155, 187, 'A', 'lg'), text(268, 112, 'O', 'lg'), textTurned(139, 93, 'H', 30.1, 'lg')];

const hexagon = [90, 150, 210, 270, 330, 30].map((d) => pt(160, 98, 72, d));

const unit = 14;
const pythagorasShift = 50;

export const SHAPE_FIGURES = {
  polygon: figure('A closed shape with straight sides on the left, and on the right a zig-zag of straight lines that does not close up',
    poly([[30, 130], [26, 70], [80, 36], [140, 52], [150, 112], [96, 160]], 'fb'), polyline([[190, 150], [200, 60], [250, 120], [285, 50]], 's-hl'),
    dot(285, 50, 5, 'f-hl'), dot(190, 150, 5, 'f-hl'), text(88, 112, 'polygon', 'lg'), text(240, 178, 'not closed', 'sm c-hl'), text(160, 194, 'closed, straight sides', 'sm')),

  'regular-polygon': figure('A hexagon with every side marked with the same small stroke and every corner marked with the same curved mark',
    poly(hexagon, 'fb'), ticksOn(hexagon, hexagon.map(() => 1)), cornerArcs(hexagon, 22), text(160, 104, 'regular', 'lg'), text(160, 194, 'equal sides and equal angles', 'sm')),

  quadrilateral: figure('A shape with four straight sides and four corners',
    poly([[50, 150], [255, 160], [285, 60], [105, 28]], 'fb'), ...[[50, 150], [255, 160], [285, 60], [105, 28]].map((p) => dot(...p, 5, 'f-hl')),
    text(165, 106, 'quadrilateral', 'lg'), text(160, 194, '4 sides and 4 corners', 'sm')),

  kite: figure('A kite shape with two short equal sides at the top, two long equal sides at the bottom, and a dashed line of symmetry joining the top and bottom corners',
    poly([[105, 20], [170, 90], [105, 180], [40, 90]], 'fb'), line(105, 20, 105, 180, 'dash thin s-teal'), line(40, 90, 170, 90, 'thin'),
    tick(105, 20, 170, 90, 1), tick(105, 20, 40, 90, 1), tick(170, 90, 105, 180, 2), tick(40, 90, 105, 180, 2), rightMark(105, 90, 1, -1, 11),
    text(200, 80, '2 pairs of', 'sm', 'start'), text(200, 100, 'equal sides', 'sm', 'start'), text(200, 120, 'next to each', 'sm', 'start'), text(200, 140, 'other', 'sm', 'start')),

  rhombus: figure('A slanted four-sided shape with all four sides marked with the same small stroke, and the opposite sides marked with matching arrow heads',
    poly([[80, 160], [200, 160], [260, 56], [140, 56]], 'fb'), ticksOn([[80, 160], [200, 160], [260, 56], [140, 56]], [1, 1, 1, 1]),
    parallelMark(80, 160, 200, 160, 1, 's-teal'), parallelMark(140, 56, 260, 56, 1, 's-teal'), parallelMark(200, 160, 260, 56, 2, 's-teal'), parallelMark(80, 160, 140, 56, 2, 's-teal'),
    text(160, 194, '4 equal sides, 2 pairs of parallel sides', 'sm')),

  parallelogram: figure('A leaning four-sided shape where the opposite sides are parallel, shown by matching arrow heads',
    poly([[50, 160], [225, 160], [280, 52], [105, 52]], 'fb'), parallelMark(50, 160, 225, 160, 1, 's-teal'), parallelMark(105, 52, 280, 52, 1, 's-teal'),
    parallelMark(225, 160, 280, 52, 2, 's-teal'), parallelMark(50, 160, 105, 52, 2, 's-teal'), text(165, 112, 'parallelogram', 'lg'),
    text(160, 194, '2 pairs of parallel sides', 'sm')),

  trapezium: figure('A four-sided shape with one pair of parallel sides, the top and bottom, shown by matching arrow heads',
    poly([[45, 160], [275, 160], [210, 55], [110, 55]], 'fb'), parallelMark(45, 160, 275, 160, 1, 's-teal'), parallelMark(110, 55, 210, 55, 1, 's-teal'),
    text(160, 118, 'trapezium', 'lg'), text(160, 194, 'just 1 pair of parallel sides', 'sm')),

  'equilateral-triangle': figure('A triangle whose three sides carry the same small stroke and whose three corners carry the same curved mark',
    poly([[80, 168], [240, 168], [160, 29.4]], 'fb'), ticksOn([[80, 168], [240, 168], [160, 29.4]], [1, 1, 1]), cornerArcs([[80, 168], [240, 168], [160, 29.4]], 26),
    text(160, 134, 'equilateral', 'lg'), text(160, 194, 'all 3 sides equal', 'sm')),

  'isosceles-triangle': figure('A triangle with two sides carrying the same small stroke and the two corners at the bottom carrying the same curved mark',
    poly([[70, 168], [250, 168], [160, 30]], 'fb'), ticksOn([[70, 168], [250, 168], [160, 30]], [0, 1, 1]), cornerArc([70, 168], [250, 168], [160, 30], 28), cornerArc([250, 168], [160, 30], [70, 168], 28),
    text(160, 142, 'isosceles', 'lg'), text(160, 194, '2 equal sides and 2 equal angles', 'sm')),

  'scalene-triangle': figure('A triangle whose three sides carry different numbers of small strokes, so no two are the same length',
    poly([[45, 168], [275, 148], [120, 30]], 'fb'), tick(45, 168, 275, 148, 1), tick(275, 148, 120, 30, 2), tick(120, 30, 45, 168, 3),
    text(158, 122, 'scalene', 'lg'), text(160, 194, 'no sides equal', 'sm')),

  'right-angled-triangle': figure('A triangle with a square corner marked at its bottom left',
    poly([[70, 168], [260, 168], [70, 36]], 'fb'), rightMark(70, 168, 1, -1, 22), text(100, 144, '90&deg;', 'xl c-blue', 'start'),
    text(160, 194, 'one angle is a right angle', 'sm')),

  diagonal: figure('A rectangle with a line joining two opposite corners drawn thick, and a second line joining the other two corners drawn thin',
    rect(60, 40, 200, 110, 'fb'), line(60, 150, 260, 40, 'thin dash'), line(60, 40, 260, 150, 's-hl bold'), dot(60, 40, 5.5, 'f-hl'), dot(260, 150, 5.5, 'f-hl'),
    textTurned(92, 90, 'diagonal', -28.8, 'lg c-hl'), text(160, 182, 'joins corners not next to each other', 'sm')),

  'perpendicular-height': figure('A triangle with a dashed line dropped from the top corner straight down to the bottom side, meeting it at a square corner, and the sloping side labelled as not the height',
    poly([[40, 165], [250, 165], [135, 40]], 'fb'), line(135, 40, 135, 165, 's-hl bold dash'), rightMark(135, 165, 1, -1, 14),
    text(148, 135, 'height', 'lg c-hl', 'start'), text(145, 188, 'base', 'lg'), textTurned(214, 79, 'not the height', -47.4, 'sm', 'middle')),

  'composite-shape': figure('An L-shaped figure split by a dashed line into two rectangles',
    rect(70, 36, 80, 134, 'fb'), rect(150, 110, 100, 60, 'fg'), line(150, 110, 150, 170, 'dash thin s-teal'),
    text(110, 100, 'rectangle', 'sm'), text(110, 122, '1', 'lg'), text(200, 136, 'rectangle', 'sm'), text(200, 158, '2', 'lg'), text(160, 194, 'made by joining simpler shapes', 'sm')),

  area: figure('A rectangle made of 15 equal squares in 5 columns and 3 rows, with one square coloured',
    rect(60, 40, 200, 120, 'fb thin'), gridLines(60, 40, 5, 3, 40, 'thin'), rect(140, 80, 40, 40, 'fy s-hl'), text(160, 105, '1', 'lg'),
    text(160, 186, 'area: how many squares fit inside', 'sm'), text(160, 26, 'square units', 'sm c-hl')),

  perimeter: figure('A rectangle with arrows running all the way round just outside its four sides',
    rect(70, 55, 180, 90, 'fb'), arrow(80, 38, 240, 38, 's-hl'), arrow(268, 65, 268, 135, 's-hl'), arrow(240, 162, 80, 162, 's-hl'), arrow(52, 135, 52, 65, 's-hl'),
    text(160, 106, 'perimeter', 'lg'), text(160, 192, 'the distance all the way round', 'sm')),

  'square-centimetre': figure('A square with each side labelled 1 centimetre',
    rect(110, 40, 100, 100, 'fy'), arrow(110, 156, 210, 156, 's-teal', true), arrow(228, 140, 228, 40, 's-teal', true), text(160, 182, '1 cm', 'lg c-teal'), text(262, 94, '1 cm', 'lg c-teal'),
    text(160, 96, '1 cm&sup2;', 'xl')),

  congruent: figure('Two triangles of exactly the same size and shape, one a mirror image of the other, with matching marks on matching sides',
    poly([[30, 160], [140, 160], [60, 50]], 'fb'), poly([[290, 160], [180, 160], [260, 50]], 'fb'),
    tick(30, 160, 140, 160, 1), tick(140, 160, 60, 50, 2), tick(60, 50, 30, 160, 3), tick(290, 160, 180, 160, 1), tick(180, 160, 260, 50, 2), tick(260, 50, 290, 160, 3),
    text(160, 108, '=', 'xl'), text(160, 192, 'the same shape and the same size', 'sm')),

  'similar-shapes': figure('Two right-angled triangles with the same angles, one twice as big as the other',
    poly([[25, 172], [175, 172], [25, 62]], 'fb'), poly([[210, 172], [285, 172], [210, 117]], 'fb'),
    rightMark(25, 172, 1, -1, 16), rightMark(210, 172, 1, -1, 12), arc(175, 172, 36, 143.7, 180, 's-blue'), arc(285, 172, 24, 143.7, 180, 's-blue'),
    text(160, 24, 'same angles, different size', 'sm')),

  hypotenuse: figure('A right-angled triangle with its longest side, the one facing the square corner, drawn thick',
    ...triangleBase(), line(...A, ...T, 's-hl bold'), textTurned(148, 96, 'hypotenuse', 30.1, 'lg c-hl'), text(160, 192, 'the longest side, opposite the right angle', 'sm')),

  'opposite-side': figure('A right-angled triangle with the side facing the marked angle theta drawn thick',
    ...triangleBase(), line(...B, ...T, 's-hl bold'), text(238, 112, 'opposite', 'lg c-hl', 'end'), text(160, 192, 'across from the angle, not touching it', 'sm')),

  'adjacent-side': figure('A right-angled triangle with the side next to the marked angle theta, other than the longest side, drawn thick',
    ...triangleBase(), line(...A, ...B, 's-hl bold'), text(160, 188, 'adjacent', 'lg c-hl'), text(160, 26, 'next to the angle (not the longest side)', 'sm', 'middle')),

  sine: figure('A right-angled triangle with the side opposite the marked angle and the longest side picked out, and the sine ratio written underneath',
    ...triangleBase(), line(...B, ...T, 's-teal bold'), line(...A, ...T, 's-hl bold'), text(268, 112, 'O', 'lg c-teal'), textTurned(139, 93, 'H', 30.1, 'lg c-hl'), text(155, 187, 'A', 'lg'),
    text(40, 36, 'sin &theta; = O &divide; H', 'lg', 'start')),

  cosine: figure('A right-angled triangle with the side next to the marked angle and the longest side picked out, and the cosine ratio written underneath',
    ...triangleBase(), line(...A, ...B, 's-teal bold'), line(...A, ...T, 's-hl bold'), text(268, 112, 'O', 'lg'), textTurned(139, 93, 'H', 30.1, 'lg c-hl'), text(155, 187, 'A', 'lg c-teal'),
    text(40, 36, 'cos &theta; = A &divide; H', 'lg', 'start')),

  'tangent-ratio': figure('A right-angled triangle with the side opposite the marked angle and the side next to it picked out, and the tangent ratio written underneath',
    ...triangleBase(), line(...B, ...T, 's-teal bold'), line(...A, ...B, 's-hl bold'), text(268, 112, 'O', 'lg c-teal'), textTurned(139, 93, 'H', 30.1, 'lg'), text(155, 187, 'A', 'lg c-hl'),
    text(40, 36, 'tan &theta; = O &divide; A', 'lg', 'start')),

  'perpendicular-bisector': figure('A line AB with a second line crossing it exactly at its middle point, meeting it at a square corner, with equal marks on the two halves of AB',
    line(40, 130, 280, 130), tick(40, 130, 160, 130, 2), tick(160, 130, 280, 130, 2), line(160, 24, 160, 186, 's-hl bold'), rightMark(160, 130, 1, -1, 16),
    dot(40, 130, 6, 'fi'), dot(280, 130, 6, 'fi'), dot(160, 130, 6, 'f-teal'), text(40, 158, 'A', 'lg'), text(280, 158, 'B', 'lg'), text(172, 156, 'M', 'lg c-teal', 'start'), text(176, 44, 'perpendicular', 'sm c-hl', 'start'), text(176, 62, 'bisector', 'sm c-hl', 'start')),

  'inverse-trig': figure('A right-angled triangle with the angle at the left marked with a question mark, the sides opposite and next to it picked out, and the rule for finding the angle from the sides written above',
    poly([A, B, T], 'fb thin'), rightMark(...B, -1, -1, 16), arc(...A, 42, 0, 30.1, 's-hl'), text(112, 156, '?', 'xl c-hl'), line(...B, ...T, 's-teal bold'), line(...A, ...B, 's-teal bold'), text(268, 112, 'O', 'lg c-teal'), text(155, 187, 'A', 'lg c-teal'),
    text(24, 30, 'angle = tan', 'lg', 'start'), text(112, 22, '&minus;1', 'sup', 'start'), text(124, 30, '(O &divide; A)', 'lg', 'start')),

  'pythagorean-triple': figure('A right-angled triangle with a square drawn on each of its three sides, the squares having areas written inside them',
    poly([[160, 140], [160, 98], [160 - 3 * unit, 98], [160 - 3 * unit, 140]], 'fb'),
    poly([[160, 140], [160 + 4 * unit, 140], [160 + 4 * unit, 140 + 4 * unit], [160, 140 + 4 * unit]], 'fg'),
    poly([[160, 98], [160 + 4 * unit, 140], [258, 84], [202, 42]], 'fy'),
    poly([[160, 98], [216, 140], [160, 140]], 'fw thin'), rightMark(160, 140, 1, -1, 10),
    text(139, 124, '9', 'lg'), text(188, 172, '16', 'lg'), text(209, 91, '25', 'lg'), text(12, 28, '3&sup2; + 4&sup2; = 5&sup2;', 'lg', 'start'), text(12, 50, '9 + 16 = 25', 'lg', 'start')),
};
