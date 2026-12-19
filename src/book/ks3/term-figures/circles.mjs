// Glossary diagrams for circles (KS3). See kit.mjs for the helpers.
import { figure, line, circle, path, dot, text, arc, arcPath, sector, rightMark, pt, tick, textTurned, arrow, rect } from './kit.mjs';

const C = [160, 98];
const R = 70;
const radiusTo = (degrees) => line(...C, ...pt(...C, R, degrees), 's-teal');

export const CIRCLE_FIGURES = {
  circle: figure('A round shape with a dot at its centre and four lines of the same length running from the centre to the edge, each marked with a small stroke',
    circle(...C, R, 'fb'), ...[20, 110, 200, 300].map((d) => [radiusTo(d), tick(...C, ...pt(...C, R, d))]),
    dot(...C, 6, 'fi'), text(154, 146, 'centre', 'sm'), text(160, 192, 'the edge is always the same distance away', 'sm')),

  circumference: figure('A circle with its whole edge drawn thick, going all the way round',
    circle(...C, R, 'fb'), circle(...C, R, 'bold s-hl'), text(...C, 'circumference', 'lg c-hl'), text(160, 192, 'the distance all the way round', 'sm')),

  radius: figure('A circle with a line from its centre to its edge',
    circle(...C, R, 'fb'), line(...C, ...pt(...C, R, 25), 's-hl bold'), dot(...C, 6, 'fi'), text(190, 112, 'radius', 'lg c-hl'),
    text(160, 192, 'centre to edge: half the diameter', 'sm')),

  diameter: figure('A circle with a straight line across it, passing through the centre from one side of the edge to the other',
    circle(...C, R, 'fb'), line(...pt(...C, R, 160), ...pt(...C, R, -20), 's-hl bold'), dot(...C, 6, 'fi'),
    dot(...pt(...C, R, 160), 5.5, 'f-hl'), dot(...pt(...C, R, -20), 5.5, 'f-hl'), text(C[0] + 8, C[1] - 28, 'diameter', 'lg c-hl', 'middle'), text(160, 192, 'across the circle, through the centre', 'sm')),

  chord: figure('A circle with a straight line joining two points on its edge, not passing through the centre',
    circle(...C, R, 'fb'), line(...pt(...C, R, 250), ...pt(...C, R, 10), 's-hl bold'), dot(...C, 5.5, 'fi'),
    dot(...pt(...C, R, 250), 5.5, 'f-hl'), dot(...pt(...C, R, 10), 5.5, 'f-hl'), text(244, 128, 'chord', 'lg c-hl', 'start'),
    text(160, 192, 'joins two points on the edge', 'sm')),

  tangent: figure('A circle with a straight line touching its edge at exactly one point, with a square corner marked between that line and the radius to the touching point',
    circle(130, 100, 62, 'fb'), line(192, 20, 192, 182, 's-hl bold'), line(130, 100, 192, 100, 'dash thin'), dot(130, 100, 5, 'fi'), dot(192, 100, 6, 'f-hl'),
    rightMark(192, 100, -1, -1, 14), text(204, 44, 'tangent', 'lg c-hl', 'start'), text(204, 130, 'touches at', 'sm', 'start'), text(204, 150, 'one point', 'sm', 'start')),

  arc: figure('A circle drawn faintly with one part of its edge drawn thick and curved',
    circle(...C, R, 'fb'), path(arcPath(...C, R, 15, 135), 'bold s-hl'), dot(...pt(...C, R, 15), 5.5, 'f-hl'), dot(...pt(...C, R, 135), 5.5, 'f-hl'),
    text(...pt(...C, R + 20, 75), 'arc', 'lg c-hl'), text(160, 192, 'a part of the edge of a circle', 'sm')),

  sector: figure('A circle with a slice shaped like a pizza slice picked out, bounded by two straight lines from the centre and the curved edge between them',
    circle(...C, R, 'fb'), sector(...C, R, -35, 45, 'fy s-hl bold'), dot(...C, 5, 'fi'), text(C[0] + 42, C[1] + 6, 'sector', 'lg', 'middle'),
    text(160, 192, 'two radii and the arc between them', 'sm')),

  segment: figure('A circle cut by a straight line, with the smaller cap between the line and the curved edge picked out',
    circle(160, 88, 70, 'fb'), `<path class="tf-ln fy s-hl" style="stroke-width:5" d="${arcPath(160, 88, 70, 210, 330)} Z"/>`,
    text(160, 143, 'segment', 'lg'), text(160, 192, 'a chord and the arc it cuts off', 'sm')),

  semicircle: figure('Half of a circle, cut off by a straight line through the centre, with a curved edge on top',
    `<path class="tf-ln fb" d="${arcPath(160, 130, 90, 0, 180)} Z"/>`, dot(160, 130, 5, 'fi'),
    text(160, 108, 'semicircle', 'lg'), text(160, 156, 'diameter', 'sm'), text(160, 192, 'half a circle', 'sm')),

  pi: figure('A circle with its diameter marked, and below it a straight line showing its circumference laid out flat, a little more than three diameters long',
    circle(70, 46, 34, 'fb'), line(36, 46, 104, 46, 's-hl bold'), text(130, 52, 'diameter', 'lg c-hl', 'start'),
    line(20, 114, 20 + 3.14159 * 68, 114, 'thin'), line(20, 102, 20, 126, 'thin'), line(88, 102, 88, 126, 'thin'), line(156, 102, 156, 126, 'thin'), line(224, 102, 224, 126, 'thin'), line(20 + 3.14159 * 68, 102, 20 + 3.14159 * 68, 126, 'thin'),
    text(54, 96, 'd', 'lg c-hl'), text(122, 96, 'd', 'lg c-hl'), text(190, 96, 'd', 'lg c-hl'), text(242, 120, '+ a bit', 'sm', 'start'), text(20, 144, 'the circumference, laid out flat', 'sm', 'start'),
    text(160, 172, 'circumference &divide; diameter', 'lg'), text(160, 194, '= &pi; &asymp; 3.14', 'lg c-blue')),
};
