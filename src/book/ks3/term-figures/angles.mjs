// Glossary diagrams for angles, lines and bearings (KS3). See kit.mjs for the helpers.
import { figure, line, poly, polyline, circle, dot, text, arc, rightMark, arrow, tick, parallelMark, soft, pt, head, cornerArc, cornerMiddle, direction, path, arcPath } from './kit.mjs';

const V = [70, 150];

/** Two parallel lines (y = 70 and y = 140) crossed by a slanting line; P1 is the top crossing and P2 the bottom one. */
const P1 = [200, 70];
const P2 = [120, 140];
const crossedLines = () => [
  line(30, 70, 290, 70), line(30, 140, 290, 140), line(82, 173, 244, 31),
  parallelMark(30, 70, 100, 70), parallelMark(30, 140, 100, 140),
];

export const ANGLE_FIGURES = {
  angle: figure('Two lines that meet at a point, with a curved mark showing the turn between them',
    line(...V, 270, 150), line(...V, ...pt(...V, 170, 45)), arc(...V, 48, 0, 45),
    dot(...V, 5.5, 'f-teal'), text(130, 120, 'angle', 'lg c-blue', 'start'), text(70, 177, 'where the lines meet', 'sm c-teal', 'start')),

  'acute-angle': figure('An angle that is smaller than the square corner drawn dashed beside it',
    line(60, 150, 280, 150), line(60, 150, ...pt(60, 150, 160, 50)), line(60, 150, 60, 30, 'dash thin'),
    arc(60, 150, 55, 0, 50, 's-hl'), text(130, 135, 'acute', 'lg c-hl', 'start'), text(60, 22, 'a right angle', 'sm'), text(190, 182, 'smaller than a right angle', 'sm')),

  'right-angle': figure('A square corner, a quarter of a turn, marked with a small square',
    line(90, 150, 270, 150), line(90, 150, 90, 25), rightMark(90, 150, 1, -1, 26), text(150, 120, '90&deg;', 'xl c-blue', 'start'),
    text(160, 183, 'a square corner: a quarter turn', 'sm')),

  'obtuse-angle': figure('An angle wider than a square corner but narrower than a straight line',
    line(150, 150, 290, 150), line(150, 150, ...pt(150, 150, 130, 135)), line(150, 150, 150, 30, 'dash thin'), line(150, 150, 20, 150, 'dash thin'),
    arc(150, 150, 55, 0, 135, 's-hl'), text(206, 100, 'obtuse', 'lg c-hl', 'start'), text(160, 184, 'wider than a right angle', 'sm')),

  'reflex-angle': figure('An angle that turns past a straight line, drawn as a long curved mark going most of the way round',
    line(160, 105, 290, 105), line(160, 105, ...pt(160, 105, 110, 125)), line(160, 105, 40, 105, 'dash thin'),
    arc(160, 105, 38, 125, 360, 's-hl'), text(160, 172, 'reflex', 'lg c-hl'), text(160, 192, 'over half a turn, under a full turn', 'sm')),

  'angle-bisector': figure('An angle cut into two equal angles by a dashed line, each half marked with the same small stroke',
    line(60, 160, 270, 160), line(60, 160, ...pt(60, 160, 140, 80)), line(60, 160, ...pt(60, 160, 190, 40), 'dash s-teal'),
    arc(60, 160, 62, 0, 40, 's-blue'), arc(60, 160, 62, 40, 80, 's-blue'),
    line(...pt(60, 160, 55, 20), ...pt(60, 160, 69, 20), 'thin s-blue'), line(...pt(60, 160, 55, 60), ...pt(60, 160, 69, 60), 'thin s-blue'),
    text(228, 40, 'bisector', 'lg c-teal', 'start'), text(300, 186, 'two equal angles', 'sm', 'end')),

  bisect: figure('A line cut exactly in half at its middle point, with equal marks on both halves',
    line(40, 85, 280, 85), tick(40, 85, 160, 85, 2), tick(160, 85, 280, 85, 2),
    dot(40, 85, 6, 'fi'), dot(280, 85, 6, 'fi'), dot(160, 85, 6, 'f-hl'),
    text(40, 66, 'A', 'lg'), text(280, 66, 'B', 'lg'), text(160, 66, 'M', 'lg c-hl'),
    arrow(46, 130, 154, 130, 's-teal', true), arrow(166, 130, 274, 130, 's-teal', true),
    text(100, 160, 'same length', 'c-teal'), text(220, 160, 'same length', 'c-teal'), text(160, 190, 'to bisect is to cut in half', 'sm')),

  'alternate-angles': figure('Two parallel lines crossed by a third line, with the two angles inside the Z shape marked the same',
    soft(polyline([[130, 70], P1, P2, [190, 140]], 'bold s-hl')), ...crossedLines(),
    arc(...P1, 34, 180, 221.2, 's-blue'), arc(...P2, 34, 0, 41.2, 's-blue'),
    text(152, 90, 'a', 'lg c-blue'), text(169, 128, 'a', 'lg c-blue'), text(52, 112, 'Z shape', 'c-hl')),

  'corresponding-angles': figure('Two parallel lines crossed by a third line, with the two angles in the same position at each crossing marked the same',
    soft(polyline([[255, 70], P1, P2, [82, 173]], 'bold s-hl'), line(...P2, 175, 140, 'bold s-hl')), ...crossedLines(),
    arc(...P1, 34, 0, 41.2, 's-blue'), arc(...P2, 34, 0, 41.2, 's-blue'),
    text(245, 62, 'a', 'lg c-blue'), text(165, 130, 'a', 'lg c-blue'), text(268, 112, 'F shape', 'c-hl')),

  'co-interior-angles': figure('Two parallel lines crossed by a third line, with two angles between the lines on the same side of the crossing line marked a and b',
    soft(polyline([[130, 70], P1, P2, [130, 140]], 'bold s-hl')), ...crossedLines(),
    arc(...P1, 34, 180, 221.2, 's-blue'), arc(...P2, 34, 41.2, 180, 's-plum'),
    text(152, 90, 'a', 'lg c-blue'), text(100, 94, 'b', 'lg c-plum'), text(242, 112, 'C shape', 'c-hl'), text(160, 190, 'a + b = 180&deg;', 'lg')),

  'vertically-opposite': figure('Two straight lines crossing, with each pair of angles that face each other marked the same',
    line(50, 40, 270, 160), line(50, 160, 270, 40),
    arc(160, 100, 46, -28.6, 28.6, 's-blue'), arc(160, 100, 46, 151.4, 208.6, 's-blue'),
    arc(160, 100, 24, 28.6, 151.4, 's-plum'), arc(160, 100, 24, 208.6, 331.4, 's-plum'),
    text(222, 106, 'a', 'lg c-blue'), text(98, 106, 'a', 'lg c-blue'), text(160, 58, 'b', 'lg c-plum'), text(160, 156, 'b', 'lg c-plum')),

  transversal: figure('Two parallel lines with a third line crossing both of them',
    line(30, 70, 290, 70), line(30, 140, 290, 140), line(82, 173, 244, 31, 's-hl bold'),
    parallelMark(30, 70, 100, 70), parallelMark(30, 140, 100, 140), text(236, 22, 'transversal', 'lg c-hl', 'end'),
    text(70, 112, 'parallel', 'sm', 'middle'), text(160, 192, 'a line that crosses other lines', 'sm')),

  parallel: figure('Two straight lines that stay the same distance apart, each marked with the same arrow heads',
    line(30, 60, 290, 60), line(30, 140, 290, 140), parallelMark(30, 60, 290, 60), parallelMark(30, 140, 290, 140),
    arrow(80, 66, 80, 134, 's-teal', true), arrow(240, 66, 240, 134, 's-teal', true),
    text(160, 98, 'same distance', 'c-teal'), text(160, 118, 'apart', 'c-teal'), text(160, 182, 'they never meet', 'sm')),

  perpendicular: figure('Two straight lines that cross at a square corner',
    line(30, 120, 290, 120), line(150, 20, 150, 180), rightMark(150, 120, 1, -1, 22), text(215, 98, '90&deg;', 'lg c-blue'),
    text(60, 100, 'line 1', 'sm'), text(240, 40, 'line 2', 'sm', 'start')),

  'interior-angle': figure('A triangle with a curved mark inside each of its three corners',
    poly([[50, 165], [270, 165], [190, 35]], 'fb'),
    cornerArc([50, 165], [270, 165], [190, 35], 30), cornerArc([270, 165], [50, 165], [190, 35], 30), cornerArc([190, 35], [50, 165], [270, 165], 30),
    text(168, 128, 'inside', 'lg c-blue'), text(160, 192, 'interior: inside the shape', 'sm')),

  'exterior-angle': figure('A triangle with one side stretched out in a straight line, and the angle outside the triangle marked between the stretched side and the next side',
    poly([[40, 165], [210, 165], [130, 50]], 'fb'), line(210, 165, 300, 165, 'dash'),
    arc(210, 165, 34, 0, 125.8, 's-hl'), text(262, 118, 'exterior', 'lg c-hl'), text(160, 192, 'outside the shape, next to a corner', 'sm')),

  'included-angle': figure('A triangle with the two sides that meet at the top corner drawn thick, and the angle between them marked',
    poly([[50, 165], [150, 40], [270, 165]], 'fb'), line(50, 165, 150, 40, 's-teal bold'), line(150, 40, 270, 165, 's-teal bold'),
    cornerArc([150, 40], [50, 165], [270, 165], 38, 's-hl'), text(34, 172, 'A', 'lg'), text(150, 28, 'B', 'lg'), text(286, 172, 'C', 'lg'),
    text(150, 118, 'included', 'c-hl'), text(160, 192, 'between sides AB and BC', 'sm')),

  'angle-of-elevation': figure('A person on the ground looking up along a line of sight to the top of a tower, with the angle between level ground and the line of sight marked',
    line(15, 170, 305, 170), poly([[236, 170], [236, 55], [266, 55], [266, 170]], 'fb'),
    line(70, 145, 70, 170), circle(70, 135, 8, 'fw'), line(70, 148, 251, 148, 'dash thin'), line(70, 148, 251, 55, 's-teal'),
    arc(70, 148, 66, 0, 27.2, 's-hl'), text(120, 165, 'level', 'sm'), text(119, 90, 'line of sight', 'sm c-teal', 'middle'),
    text(160, 194, 'angle of elevation: measured up from level', 'sm c-hl')),

  bearing: figure('A point A with a line pointing north and a second line to point B, and a curved arrow measuring the turn clockwise from north to the second line',
    line(100, 150, 100, 30, 'dash'), line(100, 150, 240, 100), arc(100, 150, 70, 20, 90, 's-hl'), head(...pt(100, 150, 70, 20), -70, 'k-hl'),
    dot(100, 150, 6, 'fi'), dot(240, 100, 6, 'f-teal'), text(100, 20, 'N', 'lg'), text(84, 170, 'A', 'lg'), text(258, 94, 'B', 'lg c-teal', 'start'),
    text(132, 72, 'bearing', 'lg c-hl', 'start'), text(160, 192, 'turn clockwise from north', 'sm')),

  protractor: figure('A see-through half circle with degree marks round its edge, its centre on the corner of an angle, one side of the angle along its flat edge',
    (() => {
      const parts = [path(`M30 165 A130 130 0 0 1 290 165 Z`, 'fb thin')];
      for (let d = 0; d <= 180; d += 10) parts.push(line(...pt(160, 165, 130, d), ...pt(160, 165, d % 30 === 0 ? 108 : 118, d), 'thin'));
      parts.push(line(20, 165, 300, 165), line(160, 165, ...pt(160, 165, 150, 52), 's-hl'), dot(160, 165, 5.5, 'f-hl'));
      parts.push(text(256, 154, '0', 'sm'), text(160, 72, '90', 'sm'), text(64, 154, '180', 'sm'), text(160, 190, 'centre on the corner', 'sm c-hl'));
      return parts;
    })()),

  compasses: figure('A pair of compasses with its sharp point on a centre and its pencil swinging round to draw a curved arc',
    line(150, 20, 110, 128, 'bold'), line(150, 20, 190, 128, 'bold'), circle(150, 20, 7, 'fw'), line(110, 128, 110, 136, 'thin'),
    dot(110, 136, 4.5, 'fi'), polyline([[186, 126], [196, 126], [190, 140], [186, 126]], 'f-hl thin'), line(110, 136, 190, 136, 'dash thin s-teal'),
    arc(110, 136, 80, -30, 0, 's-hl'), text(96, 142, 'point', 'sm', 'end'), text(206, 142, 'pencil', 'sm', 'start'), text(10, 194, 'set the distance, swing the pencil round', 'sm', 'start')),
};
