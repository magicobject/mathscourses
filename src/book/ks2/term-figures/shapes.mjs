// Glossary diagrams for flat shapes, circles and solid shapes.
import {
  INK, BLUE, ORANGE, GREEN, PURPLE, GREY, T_ORANGE, T_GREEN, T_BLUE, T_PURPLE, WHITE,
  fig, text, line, rect, circle, dot, poly, path, arrow, polar, arcPath, slice, grid, squareMark, box,
} from './lib.mjs';

/** Equal-side marks (short cross strokes) in the middle of the side from p to q; `count` strokes. */
function tick(p, q, count = 1) {
  const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / length;
  const uy = (q[1] - p[1]) / length;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const shift = (i - (count - 1) / 2) * 7;
    const cx = mx + ux * shift;
    const cy = my + uy * shift;
    out += line(cx - uy * 7, cy + ux * 7, cx + uy * 7, cy - ux * 7, { stroke: ORANGE, width: 3 });
  }
  return out;
}

/** Parallel-side marks (arrow heads pointing along the side) in the middle of the side from p to q. */
function chevrons(p, q, count = 1, along = 0.5) {
  const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / length;
  const uy = (q[1] - p[1]) / length;
  const mx = p[0] + (q[0] - p[0]) * along;
  const my = p[1] + (q[1] - p[1]) * along;
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const shift = (i - (count - 1) / 2) * 9;
    const cx = mx + ux * shift;
    const cy = my + uy * shift;
    out += path(`M${cx - ux * 5 - uy * 7} ${cy - uy * 5 + ux * 7} L${cx + ux * 4} ${cy + uy * 4} L${cx - ux * 5 + uy * 7} ${cy - uy * 5 - ux * 7}`, { stroke: BLUE, width: 3 });
  }
  return out;
}

/** The corners of a regular polygon with `sides` sides, the first one straight up. */
function regularPoints(cx, cy, radius, sides) {
  return Array.from({ length: sides }, (_, i) => polar(cx, cy, radius, 90 + (360 / sides) * i));
}

/** A small arc inside the corner `corner`, between the sides that go to `before` and `after`. */
function cornerArc(before, corner, after, radius = 14) {
  const toBefore = (Math.atan2(corner[1] - before[1], before[0] - corner[0]) * 180) / Math.PI;
  const toAfter = (Math.atan2(corner[1] - after[1], after[0] - corner[0]) * 180) / Math.PI;
  const turn = ((toAfter - toBefore + 540) % 360) - 180;
  return path(arcPath(corner[0], corner[1], radius, toBefore, toBefore + turn), { stroke: BLUE, width: 3 });
}

/** A solid cuboid at the front corner (70, 80): 120 wide, 70 high, with a back offset of (50, -40); its corners by name. */
const CUBOID = { x: 70, y: 80, w: 120, h: 70, dx: 50, dy: 40 };
const cuboid = (colours = { front: T_BLUE, top: T_GREEN, side: T_PURPLE }) => box(CUBOID.x, CUBOID.y, CUBOID.w, CUBOID.h, CUBOID.dx, CUBOID.dy, colours);

export const SHAPE_FIGURES = {
  circle: fig(
    'A circle with its centre marked and three equal lines from the centre to the edge.',
    circle(110, 100, 72, { fill: T_BLUE }),
    [30, 150, 270].map((angle) => { const [x, y] = polar(110, 100, 72, angle); return line(110, 100, x, y, { stroke: ORANGE, width: 3.5 }); }).join(''),
    dot(110, 100, 6, INK),
    text(250, 78, 'all edge points', { size: 15 }), text(250, 100, 'are the same', { size: 15 }),
    text(250, 122, 'distance from', { size: 15 }), text(250, 144, 'the centre', { size: 15 }),
  ),

  centre: fig(
    'A circle with a dot in the middle, joined by an arrow to the word centre.',
    circle(100, 100, 72, { fill: T_BLUE }), dot(100, 100, 8, ORANGE),
    arrow(222, 100, 120, 100, { stroke: ORANGE, width: 3.5 }),
    text(262, 106, 'centre', { size: 20, fill: ORANGE }),
    text(160, 190, 'The point in the middle of a circle.', { size: 15 }),
  ),

  radius: fig(
    'A circle with one straight line drawn from its centre to its edge and named.',
    circle(110, 100, 72, { fill: T_BLUE }),
    line(110, 100, 182, 100, { stroke: ORANGE, width: 6 }), dot(110, 100, 6, INK),
    text(146, 86, 'radius', { size: 17, fill: ORANGE }),
    text(250, 90, 'half of the', { size: 15 }), text(250, 112, 'diameter', { size: 15 }),
  ),

  diameter: fig(
    'A circle with a straight line drawn across it through the centre, from one side to the other, and named.',
    circle(110, 100, 72, { fill: T_BLUE }),
    line(38, 100, 182, 100, { stroke: BLUE, width: 6 }), dot(110, 100, 6, INK),
    text(110, 86, 'diameter', { size: 17, fill: BLUE }),
    text(74, 124, 'r', { size: 16 }), text(146, 124, 'r', { size: 16 }),
    text(250, 90, 'twice the', { size: 15 }), text(250, 112, 'radius', { size: 15 }),
  ),

  circumference: fig(
    'A circle with its edge drawn thick all the way round and named.',
    circle(110, 100, 72, { fill: T_BLUE, stroke: ORANGE, width: 8 }),
    dot(110, 100, 5, INK),
    text(250, 84, 'circumference', { size: 15, fill: ORANGE }),
    text(250, 110, 'the distance', { size: 15 }), text(250, 130, 'all the way', { size: 15 }), text(250, 150, 'round', { size: 15 }),
  ),

  sector: fig(
    'A circle with one slice from the centre to the edge picked out in colour and named.',
    circle(105, 100, 72, { fill: WHITE }),
    slice(105, 100, 72, 0, 90, { fill: T_ORANGE, width: 4 }),
    arrow(224, 56, 162, 68, { stroke: ORANGE, width: 3 }),
    text(262, 50, 'sector', { size: 20, fill: ORANGE }),
    text(255, 100, 'a slice of', { size: 15 }), text(255, 120, 'a circle', { size: 15 }),
  ),

  'pie-chart': fig(
    'A pie chart: a circle cut into sectors of different sizes, each named with its group.',
    slice(100, 100, 66, 90, 270, { fill: T_BLUE }), slice(100, 100, 66, 270, 360, { fill: T_ORANGE }),
    slice(100, 100, 66, 0, 45, { fill: T_GREEN }), slice(100, 100, 66, 45, 90, { fill: T_PURPLE }),
    text(62, 105, 'Dogs', { size: 16 }), text(130, 140, 'Cats', { size: 16 }),
    line(...polar(100, 100, 50, 22.5), 218, 90, { width: 2 }), text(224, 95, 'Fish', { size: 16, anchor: 'start' }),
    line(...polar(100, 100, 50, 67.5), 218, 52, { width: 2 }), text(224, 57, 'Birds', { size: 16, anchor: 'start' }),
    text(235, 150, 'whole circle', { size: 15 }), text(235, 170, '= 360&#176;', { size: 15 }),
  ),

  polygon: fig(
    'Three flat shapes with straight sides that join up all the way round: a triangle, a pentagon and a hexagon.',
    poly(regularPoints(56, 82, 46, 3), { fill: T_BLUE }), text(56, 150, 'triangle', { size: 15 }),
    poly(regularPoints(160, 84, 46, 5), { fill: T_GREEN }), text(160, 150, 'pentagon', { size: 15 }),
    poly(regularPoints(264, 84, 46, 6), { fill: T_ORANGE }), text(264, 150, 'hexagon', { size: 15 }),
    text(160, 184, 'Straight sides, closed all the way round.', { size: 14 }),
  ),

  'regular-polygon': (() => {
    const corners = regularPoints(110, 98, 72, 6);
    return fig(
      'A six-sided shape with every side marked as equal and every corner marked with the same angle sign.',
      poly(corners, { fill: T_GREEN }),
      corners.map((p, i) => tick(p, corners[(i + 1) % 6])).join(''),
      corners.map((p, i) => cornerArc(corners[(i + 5) % 6], p, corners[(i + 1) % 6], 16)).join(''),
      text(250, 80, 'all sides equal', { size: 15 }), text(250, 128, 'all angles equal', { size: 15 }),
    );
  })(),

  'irregular-polygon': fig(
    'Two flat shapes with straight sides where the sides and angles are not all the same: a long rectangle and a lopsided five-sided shape.',
    poly([[24, 70], [134, 70], [134, 130], [24, 130]], { fill: T_BLUE }),
    poly([[190, 50], [270, 60], [296, 120], [230, 150], [176, 108]], { fill: T_ORANGE }),
    text(79, 156, 'rectangle', { size: 15 }),
    text(160, 190, 'Sides or angles are not all equal.', { size: 15 }),
  ),

  quadrilateral: fig(
    'Three flat shapes that each have four straight sides and four corners: a square, a rectangle and a rhombus.',
    poly([[22, 50], [94, 50], [94, 122], [22, 122]], { fill: T_BLUE }), text(58, 150, 'square', { size: 15 }),
    poly([[116, 62], [216, 62], [216, 118], [116, 118]], { fill: T_GREEN }), text(166, 150, 'rectangle', { size: 15 }),
    poly([[270, 40], [306, 86], [270, 132], [234, 86]], { fill: T_ORANGE }), text(270, 150, 'rhombus', { size: 15 }),
    text(160, 184, '4 straight sides, 4 corners', { size: 16 }),
  ),

  'equilateral-triangle': (() => {
    const a = [94, 150];
    const b = [226, 150];
    const c = [160, 35.7];
    return fig(
      'A triangle with all three sides marked equal, each labelled with the same length.',
      poly([a, b, c], { fill: T_GREEN }), tick(a, b), tick(b, c), tick(c, a),
      text(160, 176, '8 cm', { size: 16 }), text(200, 84, '8 cm', { size: 16, anchor: 'start' }), text(120, 84, '8 cm', { size: 16, anchor: 'end' }),
      text(160, 196, '3 equal sides', { size: 14 }),
    );
  })(),

  'isosceles-triangle': (() => {
    const a = [132, 150];
    const b = [188, 150];
    const c = [160, 56];
    return fig(
      'A tall triangle with two of its sides marked equal and labelled with the same length; the third side is shorter and labelled.',
      poly([a, b, c], { fill: T_BLUE }), tick(a, c), tick(c, b),
      text(160, 176, '4 cm', { size: 16 }), text(188, 96, '7 cm', { size: 16, anchor: 'start' }), text(132, 96, '7 cm', { size: 16, anchor: 'end' }),
      text(160, 196, '2 equal sides', { size: 14 }),
    );
  })(),

  'scalene-triangle': (() => {
    const a = [90, 150];
    const b = [210, 150];
    const c = [90, 60];
    return fig(
      'A triangle with all three sides different lengths, each labelled.',
      poly([a, b, c], { fill: T_ORANGE }),
      text(150, 176, '4 cm', { size: 16 }), text(76, 108, '3 cm', { size: 16, anchor: 'end' }), text(164, 96, '5 cm', { size: 16, anchor: 'start' }),
      text(160, 196, 'no equal sides', { size: 14 }),
    );
  })(),

  rhombus: (() => {
    const corners = [[85, 100], [160, 42], [235, 100], [160, 158]];
    return fig(
      'A four-sided shape with all four sides marked equal and both pairs of opposite sides marked parallel.',
      poly(corners, { fill: T_PURPLE }),
      corners.map((p, i) => tick(p, corners[(i + 1) % 4])).join(''),
      chevrons(corners[0], corners[1], 1, 0.25), chevrons(corners[3], corners[2], 1, 0.25),
      chevrons(corners[1], corners[2], 2, 0.25), chevrons(corners[0], corners[3], 2, 0.25),
      text(160, 192, '4 equal sides, 2 pairs of parallel sides', { size: 14 }),
    );
  })(),

  parallelogram: (() => {
    const corners = [[50, 150], [210, 150], [270, 56], [110, 56]];
    return fig(
      'A four-sided shape that leans over, with opposite sides marked equal and parallel.',
      poly(corners, { fill: T_GREEN }),
      tick(corners[0], corners[1], 1), tick(corners[2], corners[3], 1), tick(corners[1], corners[2], 2), tick(corners[3], corners[0], 2),
      chevrons(corners[0], corners[1], 1, 0.25), chevrons(corners[3], corners[2], 1, 0.25),
      chevrons(corners[1], corners[2], 2, 0.25), chevrons(corners[0], corners[3], 2, 0.25),
      text(160, 182, 'Opposite sides are equal and parallel.', { size: 14 }),
    );
  })(),

  trapezium: (() => {
    const corners = [[50, 150], [270, 150], [220, 56], [100, 56]];
    return fig(
      'A four-sided shape with just one pair of parallel sides marked, a long side at the bottom and a shorter one at the top.',
      poly(corners, { fill: T_ORANGE }),
      chevrons(corners[0], corners[1], 1), chevrons(corners[3], corners[2], 1),
      text(160, 182, 'Just 1 pair of parallel sides.', { size: 15 }),
    );
  })(),

  rectilinear: (() => {
    const corners = [[60, 36], [140, 36], [140, 96], [260, 96], [260, 156], [60, 156]];
    const marks = [
      squareMark(60, 36, 1, 0, 0, 1), squareMark(140, 36, -1, 0, 0, 1), squareMark(140, 96, 0, -1, 1, 0),
      squareMark(260, 96, -1, 0, 0, 1), squareMark(260, 156, -1, 0, 0, -1), squareMark(60, 156, 1, 0, 0, -1),
    ].join('');
    return fig(
      'An L-shaped flat shape with only straight sides, and a small square marked in each of its six corners.',
      poly(corners, { fill: T_BLUE }), marks,
      text(160, 188, 'Straight sides and square corners only.', { size: 15 }),
    );
  })(),

  'composite-shape': fig(
    'An L-shaped flat shape split by a dashed line into two rectangles in different colours.',
    rect(60, 36, 80, 120, { fill: T_ORANGE }), rect(140, 96, 120, 60, { fill: T_GREEN }),
    poly([[60, 36], [140, 36], [140, 96], [260, 96], [260, 156], [60, 156]], { stroke: INK, width: 3.5 }),
    line(140, 96, 140, 156, { stroke: INK, dash: '7 6', width: 3 }),
    text(100, 106, 'A', { size: 26 }), text(200, 134, 'B', { size: 26 }),
    text(160, 188, 'Two simpler shapes joined together.', { size: 15 }),
  ),

  cube: fig(
    'A cube drawn as a solid, with every face a square the same size.',
    box(100, 75, 80, 80, 36, 36, { front: T_BLUE, top: T_GREEN, side: T_PURPLE }),
    text(160, 188, '6 square faces, all the same size', { size: 16 }),
  ),

  cuboid: fig(
    'A cuboid drawn as a solid, like a box, with rectangle faces.',
    cuboid(),
    text(160, 188, '6 rectangle faces, like a box', { size: 16 }),
  ),

  prism: fig(
    'A prism drawn as a solid: a triangle at the front and the same triangle running all the way back.',
    poly([[150, 150], [230, 120], [190, 50], [110, 80]], { fill: T_GREEN }),
    poly([[70, 150], [150, 150], [110, 80]], { fill: T_BLUE }),
    line(70, 150, 150, 120, { stroke: INK, dash: '6 5', width: 2.5 }), line(150, 120, 230, 120, { stroke: INK, dash: '6 5', width: 2.5 }), line(150, 120, 190, 50, { stroke: INK, dash: '6 5', width: 2.5 }),
    text(160, 188, 'The same shape all the way along.', { size: 16 }),
  ),

  pyramid: fig(
    'A square-based pyramid drawn as a solid, with triangle faces that meet at a point at the top.',
    poly([[210, 150], [260, 115], [170, 36]], { fill: T_PURPLE }),
    poly([[80, 150], [210, 150], [170, 36]], { fill: T_ORANGE }),
    line(80, 150, 130, 115, { stroke: INK, dash: '6 5', width: 2.5 }), line(130, 115, 260, 115, { stroke: INK, dash: '6 5', width: 2.5 }),
    line(130, 115, 170, 36, { stroke: INK, dash: '6 5', width: 2.5 }),
    text(160, 188, 'A square base and 4 triangle faces', { size: 15 }),
  ),

  net: fig(
    'A flat pattern of six squares joined in a cross shape, with dashed fold lines between the squares.',
    poly([[1, 0], [2, 0], [2, 1], [4, 1], [4, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]].map(([x, y]) => [80 + x * 40, 24 + y * 40]), { fill: T_BLUE }),
    [[1, 1, 2, 1], [1, 2, 2, 2], [1, 1, 1, 2], [2, 1, 2, 2], [3, 1, 3, 2]].map(([x1, y1, x2, y2]) => line(80 + x1 * 40, 24 + y1 * 40, 80 + x2 * 40, 24 + y2 * 40, { stroke: ORANGE, dash: '6 5', width: 3 })).join(''),
    text(160, 164, 'folds up to make a cube', { size: 17 }),
    text(160, 188, 'The dashed lines are the folds.', { size: 14 }),
  ),

  face: fig(
    'A cuboid with its front face coloured in and named.',
    cuboid({ front: T_ORANGE, top: WHITE, side: WHITE }),
    arrow(62, 116, 98, 116, { stroke: ORANGE, width: 3.5 }),
    text(34, 123, 'face', { size: 22, fill: ORANGE }),
    text(160, 186, 'A face is a flat side of a solid.', { size: 15 }),
  ),

  edge: fig(
    'A cuboid with one edge drawn thick and named.',
    cuboid(),
    line(CUBOID.x + CUBOID.w, CUBOID.y, CUBOID.x + CUBOID.w + CUBOID.dx, CUBOID.y - CUBOID.dy, { stroke: ORANGE, width: 8 }),
    arrow(256, 84, 222, 62, { stroke: ORANGE, width: 3.5 }), text(282, 96, 'edge', { size: 22, fill: ORANGE }),
    text(160, 186, 'An edge is where two faces meet.', { size: 15 }),
  ),

  vertex: fig(
    'A cuboid with its corners marked with dots, one of them named.',
    cuboid(),
    [[70, 80], [190, 80], [190, 150], [70, 150], [120, 40], [240, 40], [240, 110]].map(([x, y]) => dot(x, y, 7, ORANGE)).join(''),
    arrow(278, 150, 246, 118, { stroke: ORANGE, width: 3 }), text(262, 172, 'vertex', { size: 20, fill: ORANGE }),
    text(150, 190, 'A vertex is a corner.', { size: 15 }),
  ),

  parallel: fig(
    'Two straight lines side by side with arrow marks pointing the same way, and two equal gaps measured between them.',
    line(30, 60, 290, 60, { stroke: BLUE, width: 5 }), line(30, 140, 290, 140, { stroke: BLUE, width: 5 }),
    chevrons([30, 60], [290, 60], 1), chevrons([30, 140], [290, 140], 1),
    arrow(100, 66, 100, 134, { stroke: ORANGE, width: 3 }), arrow(100, 134, 100, 66, { stroke: ORANGE, width: 3 }),
    arrow(220, 66, 220, 134, { stroke: ORANGE, width: 3 }), arrow(220, 134, 220, 66, { stroke: ORANGE, width: 3 }),
    text(160, 106, 'same gap', { size: 15, fill: ORANGE }),
    text(160, 184, 'Always the same distance apart.', { size: 15 }),
  ),

  perpendicular: fig(
    'Two straight lines that meet in a corner, with a small square marking the right angle where they meet.',
    line(40, 140, 280, 140, { width: 6 }), line(130, 140, 130, 30, { width: 6 }),
    squareMark(130, 140, 1, 0, 0, -1, 22, ORANGE),
    text(200, 112, 'right angle', { size: 17, fill: ORANGE }),
    text(160, 184, 'Lines that meet at a right angle.', { size: 15 }),
  ),

  horizontal: fig(
    'A flat sea with the sky above it, and a straight level line where they meet running from side to side.',
    rect(10, 20, 300, 160, { fill: 'none', width: 3 }), circle(268, 56, 16, { fill: T_ORANGE, stroke: ORANGE, width: 3 }),
    rect(10, 110, 300, 70, { fill: T_BLUE, width: 0 }),
    path('M30 164 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 M170 164 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0', { stroke: BLUE, width: 3 }),
    line(10, 110, 310, 110, { stroke: ORANGE, width: 6 }),
    arrow(230, 140, 300, 140, { stroke: INK, width: 3 }), arrow(90, 140, 20, 140, { stroke: INK, width: 3 }),
    text(160, 146, 'horizontal', { size: 20 }),
    text(160, 80, 'level, from side to side', { size: 15 }),
  ),

  vertical: fig(
    'A flagpole standing straight up from the ground with a flag at the top and an arrow pointing up and down.',
    rect(10, 150, 300, 40, { fill: T_GREEN, width: 0 }),
    line(130, 150, 130, 24, { stroke: ORANGE, width: 7 }),
    poly([[133, 28], [190, 44], [133, 60]], { fill: T_ORANGE }),
    squareMark(130, 150, 1, 0, 0, -1, 14),
    arrow(230, 70, 230, 28, { stroke: INK, width: 3 }), arrow(230, 100, 230, 140, { stroke: INK, width: 3 }),
    text(230, 90, 'vertical', { size: 17, anchor: 'middle' }),
    text(160, 178, 'straight up and down', { size: 15 }),
  ),

  'line-of-symmetry': fig(
    'A kite shape with a dashed line down the middle, where the shape folds so that both halves match exactly.',
    poly([[160, 24], [220, 92], [160, 172], [100, 92]], { fill: T_ORANGE }),
    line(160, 14, 160, 182, { stroke: BLUE, dash: '8 6', width: 4 }),
    text(262, 98, 'line of', { size: 16, fill: BLUE }), text(262, 118, 'symmetry', { size: 16, fill: BLUE }),
    text(51, 98, 'both halves', { size: 14 }), text(51, 118, 'match', { size: 14 }),
  ),

  'mirror-line': fig(
    'A triangle on one side of a dashed mirror line and its reflection on the other, with dotted lines showing equal distances to the mirror.',
    line(160, 18, 160, 168, { stroke: BLUE, dash: '8 6', width: 4 }),
    line(60, 62, 260, 62, { stroke: GREY, dash: '3 5', width: 2 }), line(130, 62, 190, 62, { stroke: GREY, dash: '3 5', width: 2 }),
    poly([[60, 62], [130, 62], [60, 132]], { fill: T_ORANGE }), poly([[260, 62], [190, 62], [260, 132]], { fill: T_GREEN }),
    text(160, 192, 'mirror line', { size: 17, fill: BLUE }),
  ),

  reflection: fig(
    'A letter-shaped flag on the left of a dashed mirror line and its flipped copy on the right, facing the other way.',
    line(160, 18, 160, 168, { stroke: BLUE, dash: '8 6', width: 4 }),
    poly([[60, 40], [120, 40], [120, 60], [82, 60], [82, 84], [112, 84], [112, 104], [82, 104], [82, 150], [60, 150]], { fill: T_ORANGE }),
    poly([[260, 40], [200, 40], [200, 60], [238, 60], [238, 84], [208, 84], [208, 104], [238, 104], [238, 150], [260, 150]], { fill: T_GREEN }),
    text(160, 190, 'They face opposite ways.', { size: 15 }),
  ),

  translation: (() => {
    const px = (gx) => 25 + gx * 30;
    const py = (gy) => 8 + gy * 30;
    return fig(
      'A grid with a triangle and a copy of it slid across and upwards without turning, with arrows showing the moves.',
      grid(25, 8, 9, 5, 30),
      poly([[px(1), py(4)], [px(3), py(4)], [px(1), py(2)]], { fill: T_ORANGE }),
      poly([[px(4), py(2)], [px(6), py(2)], [px(4), py(0)]], { fill: T_GREEN }),
      line(px(2), py(3), px(5), py(3), { stroke: BLUE, width: 4 }),
      arrow(px(5), py(3), px(5), py(1), { stroke: BLUE, width: 4 }),
      text(px(4.3), py(3) + 22, '3 right', { size: 15, fill: BLUE }),
      text(px(5) + 10, py(2) + 24, '2 up', { size: 15, fill: BLUE, anchor: 'start' }),
      text(160, 177, 'Slid to a new place,', { size: 14 }), text(160, 195, 'not turned or flipped.', { size: 14 }),
    );
  })(),

  enlargement: fig(
    'A small rectangle and a bigger copy of it with the same shape, each drawn on a square grid, with an arrow between them.',
    grid(24, 110, 2, 3, 20), rect(24, 110, 40, 60, { fill: 'none', width: 3.5, stroke: ORANGE }),
    grid(130, 50, 4, 6, 20), rect(130, 50, 80, 120, { fill: 'none', width: 3.5, stroke: ORANGE }),
    arrow(74, 140, 120, 140, { stroke: INK, width: 3.5 }), text(97, 126, '&#215; 2', { size: 16 }),
    text(44, 190, '2 by 3', { size: 14 }), text(170, 190, '4 by 6', { size: 14 }),
    text(268, 86, 'every length', { size: 15 }), text(268, 108, 'is doubled', { size: 15 }),
  ),

  'scale-factor': fig(
    'A short bar and a longer bar, with an arrow between them showing the number everything is multiplied by.',
    rect(24, 40, 60, 30, { fill: T_ORANGE }), text(96, 62, '6 cm', { size: 17, anchor: 'start' }),
    arrow(44, 78, 44, 114, { stroke: INK, width: 3.5 }), text(58, 102, '&#215; 2', { size: 20, anchor: 'start', fill: ORANGE }),
    rect(24, 122, 120, 30, { fill: T_GREEN }), text(156, 144, '12 cm', { size: 17, anchor: 'start' }),
    text(262, 86, 'scale factor', { size: 16 }), text(262, 108, 'is 2', { size: 16, fill: ORANGE }),
  ),

  'similar-shapes': (() => {
    const arcAt = (x, y, scale) => path(arcPath(x, y, 14 * scale, 146.3, 180), { stroke: BLUE, width: 3 });
    return fig(
      'A small triangle and a bigger triangle with the same shape, each with matching marks on the same corners.',
      poly([[30, 150], [90, 150], [30, 110]], { fill: T_ORANGE }),
      squareMark(30, 150, 1, 0, 0, -1, 10), arcAt(90, 150, 1),
      poly([[130, 150], [250, 150], [130, 70]], { fill: T_GREEN }),
      squareMark(130, 150, 1, 0, 0, -1, 14), arcAt(250, 150, 1.5),
      text(160, 184, 'Same shape, different size.', { size: 16 }),
    );
  })(),

  scale: fig(
    'A recipe with each amount made bigger, shown as pairs of amounts joined by an arrow that multiplies by the same number.',
    text(160, 30, 'Recipe for 4 people', { size: 15 }), text(160, 120, 'Recipe for 8 people', { size: 15 }),
    ['flour 200 g', 'eggs 2'].map((s, i) => rect(30 + i * 140, 40, 120, 36, { fill: T_BLUE }) + text(90 + i * 140, 64, s, { size: 16 })).join(''),
    arrow(160, 80, 160, 104, { stroke: ORANGE, width: 4 }), text(180, 98, '&#215; 2', { size: 18, anchor: 'start', fill: ORANGE }),
    ['flour 400 g', 'eggs 4'].map((s, i) => rect(30 + i * 140, 130, 120, 36, { fill: T_GREEN }) + text(90 + i * 140, 154, s, { size: 16 })).join(''),
    text(160, 180, 'Multiply every amount', { size: 14 }), text(160, 196, 'by the same number.', { size: 14 }),
  ),

  area: fig(
    'A rectangle made of equal small squares, each numbered one after the other, with the total count beside it.',
    Array.from({ length: 12 }, (_, i) => rect(20 + (i % 4) * 36, 36 + Math.floor(i / 4) * 36, 36, 36, { fill: T_BLUE, width: 2.5 })
      + text(38 + (i % 4) * 36, 60 + Math.floor(i / 4) * 36, String(i + 1), { size: 14 })).join(''),
    text(238, 70, 'Area is the', { size: 16 }), text(238, 92, 'flat space', { size: 16 }), text(238, 114, 'inside', { size: 16 }),
    text(238, 152, '12 squares', { size: 20, fill: ORANGE }),
  ),

  perimeter: fig(
    'A square with its edge drawn thick all the way round and each side labelled with the same length, with the total beside it.',
    rect(46, 38, 96, 96, { fill: T_BLUE, width: 8, stroke: ORANGE }),
    text(94, 28, '3 cm', { size: 16 }), text(94, 156, '3 cm', { size: 16 }),
    text(24, 91, '3 cm', { size: 16 }), text(162, 91, '3 cm', { size: 16, anchor: 'start' }),
    text(262, 80, '3 + 3 + 3 + 3', { size: 15 }), text(262, 112, '= 12 cm', { size: 24, fill: ORANGE }),
    text(160, 188, 'The distance all the way round.', { size: 15 }),
  ),

  volume: (() => {
    const front = { x: 40, y: 70, cell: 36 };
    return fig(
      'A solid block made of small equal cubes, with the number of cubes beside it.',
      poly([[40, 70], [72, 38], [180, 38], [148, 70]], { fill: T_GREEN }),
      poly([[148, 70], [180, 38], [180, 110], [148, 142]], { fill: T_PURPLE }),
      rect(40, 70, 108, 72, { fill: T_BLUE }),
      [1, 2].map((k) => line(front.x + front.cell * k, 70, front.x + front.cell * k, 142, { width: 2 }) + line(front.x + front.cell * k, 70, 72 + front.cell * k, 38, { width: 2 })).join(''),
      line(40, 106, 148, 106, { width: 2 }), line(148, 106, 180, 74, { width: 2 }),
      line(56, 54, 164, 54, { width: 2 }), line(164, 54, 164, 126, { width: 2 }),
      text(252, 78, '12 cubes', { size: 18 }), text(252, 104, 'each 1 cm&#179;', { size: 15 }),
      text(252, 140, 'volume =', { size: 16 }), text(252, 164, '12 cm&#179;', { size: 22, fill: ORANGE }),
    );
  })(),

  'square-centimetre': fig(
    'A single square with each side marked as one centimetre long.',
    rect(110, 44, 100, 100, { fill: T_BLUE, width: 4 }),
    text(160, 34, '1 cm', { size: 17 }), text(224, 100, '1 cm', { size: 17, anchor: 'start' }),
    text(160, 102, '1 cm&#178;', { size: 24, fill: ORANGE }),
    text(160, 178, 'A square with sides of 1 cm', { size: 15 }),
  ),

  'square-metre': fig(
    'A floor made of equal big squares, each marked as one square metre.',
    Array.from({ length: 12 }, (_, i) => rect(24 + (i % 4) * 44, 40 + Math.floor(i / 4) * 44, 44, 44, { fill: T_GREEN, width: 2.5 })
      + text(46 + (i % 4) * 44, 68 + Math.floor(i / 4) * 44, '1 m&#178;', { size: 14 })).join(''),
    text(112, 30, '4 m', { size: 16 }), text(14, 112, '3 m', { size: 16, rotate: -90 }),
    text(255, 100, '12 m&#178;', { size: 26, fill: ORANGE }), text(255, 128, 'in all', { size: 16 }),
  ),

  'cubic-centimetre': fig(
    'A single small cube with each edge marked as one centimetre.',
    box(100, 78, 70, 70, 35, 35, { front: T_BLUE, top: T_GREEN, side: T_PURPLE }),
    text(135, 168, '1 cm', { size: 17 }), text(214, 120, '1 cm', { size: 17, anchor: 'start' }),
    text(60, 70, '1 cm&#179;', { size: 24, fill: ORANGE }),
    text(160, 194, 'A cube with edges of 1 cm', { size: 14 }),
  ),

  'cubic-metre': fig(
    'A big cube with every edge marked as one metre.',
    box(96, 72, 80, 80, 40, 40, { front: T_BLUE, top: T_GREEN, side: T_PURPLE }),
    text(136, 172, '1 m long', { size: 16 }), text(228, 104, '1 m high', { size: 16, anchor: 'start' }), text(224, 50, '1 m wide', { size: 16, anchor: 'start' }),
    text(60, 62, '1 m&#179;', { size: 24, fill: ORANGE }),
    text(160, 194, 'A cube 1 metre long, wide and high', { size: 14 }),
  ),
};
