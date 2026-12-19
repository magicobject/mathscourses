// Glossary diagrams for solids, nets, plans and volume (KS3). See kit.mjs for the helpers.
import { figure, line, poly, polyline, rect, circle, ellipse, path, dot, text, arc, arcPath, rightMark, tick, arrow, textTurned, pt, gridLines } from './kit.mjs';

// A cuboid drawn in oblique view: front face at (x, y) of size w by h, the back edges shifted by (dx, -dy) up and to the right.
const cuboid = ({ x, y, w, h, dx, dy, front = 'fb', top = 'fg', side = 'fy', hidden = true }) => {
  const FBL = [x, y + h], FBR = [x + w, y + h], FTL = [x, y], FTR = [x + w, y];
  const BTL = [x + dx, y - dy], BTR = [x + w + dx, y - dy], BBR = [x + w + dx, y + h - dy], BBL = [x + dx, y + h - dy];
  return [
    hidden ? [line(...BBL, ...FBL, 'dash thin'), line(...BBL, ...BBR, 'dash thin'), line(...BBL, ...BTL, 'dash thin')] : '',
    poly([FTL, FTR, BTR, BTL], top), poly([FTR, FBR, BBR, BTR], side), poly([FTL, FTR, FBR, FBL], front),
  ];
};
const corners = (x, y, w, h, dx, dy) => ({ FBL: [x, y + h], FBR: [x + w, y + h], FTL: [x, y], FTR: [x + w, y], BTL: [x + dx, y - dy], BTR: [x + w + dx, y - dy], BBR: [x + w + dx, y + h - dy] });

// A cuboid made of unit cubes: cols across, rows high, layers deep, each cell the given size, each layer shifted by (lx, -ly).
const cubeBlock = ({ x, y, cols, rows, layers, cell, lx, ly }) => {
  const w = cols * cell, h = rows * cell, dx = layers * lx, dy = layers * ly;
  const parts = [...cuboid({ x, y, w, h, dx, dy, hidden: false }).flat()];
  for (let c = 1; c < cols; c += 1) parts.push(line(x + c * cell, y, x + c * cell, y + h, 'thin'), line(x + c * cell, y, x + c * cell + dx, y - dy, 'thin'));
  for (let r = 1; r < rows; r += 1) parts.push(line(x, y + r * cell, x + w, y + r * cell, 'thin'), line(x + w, y + r * cell, x + w + dx, y + r * cell - dy, 'thin'));
  for (let l = 1; l < layers; l += 1) parts.push(line(x + l * lx, y - l * ly, x + w + l * lx, y - l * ly, 'thin'), line(x + w + l * lx, y - l * ly, x + w + l * lx, y + h - l * ly, 'thin'));
  return parts;
};

// A triangular prism lying on a rectangle: front triangle F1 F2 F3, back shifted by (80, -45).
const F1 = [55, 165], F2 = [165, 165], F3 = [110, 82];
const shift = ([px, py], k = 1) => [px + 80 * k, py - 45 * k];
const prism = (frontClass = 'fb', extra = '') => [
  line(...F1, ...shift(F1), 'dash thin'), line(...shift(F1), ...shift(F2), 'dash thin'), line(...shift(F1), ...shift(F3), 'dash thin'),
  poly([F2, F3, shift(F3), shift(F2)], 'fg'), extra, poly([F1, F2, F3], frontClass),
];

// A cross-shaped net of a cube with squares of the given size, top-left at (x, y); faces is a list of classes for the six squares.
const crossNet = (x, y, size, classes, labels = []) => {
  const cells = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]];
  return cells.map(([c, r], i) => [rect(x + c * size, y + r * size, size, size, classes[i]), labels[i] ? text(x + c * size + size / 2, y + r * size + size / 2 + 6, labels[i], 'lg') : '']);
};

const isoDot = (cx, cy, i, j) => [cx + i * 24.25, cy + j * 14];

export const SOLID_FIGURES = {
  cuboid: figure('A box shape with six rectangular faces, drawn so that you can see the front, the top and one side',
    cuboid({ x: 55, y: 70, w: 130, h: 85, dx: 70, dy: 45 }), text(120, 120, 'cuboid', 'lg'), text(160, 190, 'six rectangular faces', 'sm')),

  face: figure('A box shape with its front face coloured and thick, to show one face of the solid',
    cuboid({ x: 55, y: 70, w: 130, h: 85, dx: 70, dy: 45 }), rect(55, 70, 130, 85, 'fy s-hl bold'), text(120, 118, 'face', 'lg c-hl'), text(160, 190, 'a flat (or curved) surface of a solid', 'sm')),

  edge: figure('A box shape with one of its edges, where two faces meet, drawn thick',
    cuboid({ x: 55, y: 70, w: 130, h: 85, dx: 70, dy: 45 }), line(185, 70, 185, 155, 's-hl bold'), text(172, 118, 'edge', 'lg c-hl', 'end'), text(160, 190, 'where two faces meet', 'sm')),

  vertex: figure('A box shape with one corner marked with a large dot',
    cuboid({ x: 55, y: 70, w: 130, h: 85, dx: 70, dy: 45 }), dot(185, 155, 8, 'f-hl'), text(200, 176, 'vertex', 'lg c-hl', 'start'), text(160, 190, 'a corner of a solid', 'sm')),

  'cube-number': figure('A cube built from small cubes, three along each edge',
    cubeBlock({ x: 50, y: 70, cols: 3, rows: 3, layers: 3, cell: 30, lx: 18, ly: 12 }), text(215, 104, '3 &times; 3 &times; 3', 'lg', 'start'), text(215, 128, '= 3&sup3;', 'lg c-blue', 'start'), text(160, 190, 'a cube number counts the small cubes', 'sm')),

  'cube-root': figure('A cube with its volume and the length of one edge labelled',
    cuboid({ x: 40, y: 70, w: 90, h: 90, dx: 48, dy: 34 }), text(85, 122, 'volume', 'lg'), text(85, 184, 'edge e', 'lg c-hl'), line(40, 168, 130, 168, 's-hl'),
    text(200, 78, 'volume = e&sup3;', 'lg', 'start'), text(200, 112, 'so e is the', 'sm', 'start'), text(200, 132, 'cube root of', 'sm c-blue', 'start'), text(200, 152, 'the volume', 'sm c-blue', 'start')),

  'cubic-centimetre': figure('A small cube with each edge labelled 1 centimetre',
    cuboid({ x: 90, y: 70, w: 90, h: 90, dx: 50, dy: 34 }), text(135, 120, '1 cm&sup3;', 'lg'), text(135, 182, '1 cm', 'lg c-teal'), text(242, 108, '1 cm', 'lg c-teal', 'start'), text(238, 40, '1 cm', 'lg c-teal', 'start')),

  volume: figure('A block made of small cubes, three long, two wide and two high, with its length, width and height labelled',
    cubeBlock({ x: 70, y: 74, cols: 3, rows: 2, layers: 2, cell: 36, lx: 26, ly: 18 }), text(124, 176, 'length', 'lg c-teal'), text(256, 140, 'width', 'lg c-teal', 'start'), text(56, 116, 'height', 'lg c-teal', 'end'),
    text(160, 24, 'volume = how many cubes fit inside', 'sm')),

  capacity: figure('A tall measuring jug with marks up its side, partly full of liquid',
    rect(110, 30, 80, 140, 'thin'), `<rect class="tf-ln fb" x="110" y="100" width="80" height="70"/>`, ...[30, 65, 100, 135].map((y) => line(190, y, 204, y, 'thin')),
    text(214, 36, '1 litre', 'sm', 'start'), text(214, 106, '500 ml', 'sm', 'start'), text(214, 176, '0', 'sm', 'start'), text(160, 194, 'how much a container can hold', 'sm')),

  'surface-area': figure('A cube opened out flat into a cross made of six squares, each square numbered',
    crossNet(96, 12, 42, ['fb', 'fg', 'fy', 'fp', 'fg', 'fb'], ['1', '2', '3', '4', '5', '6']), text(232, 80, 'add up the', 'sm', 'start'), text(232, 100, 'areas of', 'sm', 'start'), text(232, 120, 'all faces', 'sm', 'start')),

  net: figure('A cube opened out flat into a cross of six squares with dashed fold lines, and beside it the cube it folds up into',
    crossNet(30, 14, 40, ['fb', 'fb', 'fb', 'fb', 'fb', 'fb']), ...[[70, 54, 110, 54], [70, 54, 70, 94], [110, 54, 110, 94], [70, 94, 110, 94], [70, 134, 110, 134]].map((p) => line(...p, 'dash thin s-teal')),
    ...cuboid({ x: 190, y: 90, w: 60, h: 60, dx: 34, dy: 24 }), arrow(150, 112, 184, 112, 's-teal'), text(230, 28, 'folds up', 'sm'), text(230, 176, 'to make a cube', 'sm')),

  prism: figure('A solid with the same triangle shape all the way along its length, joined by rectangular faces',
    ...prism('fy'), text(160, 24, 'the same cross-section all the way along', 'sm'), text(160, 192, 'triangular prism', 'sm')),

  'cross-section': figure('A triangular prism with a triangle cut straight through its middle, picked out',
    ...prism('fb', poly([shift(F1, 0.5), shift(F2, 0.5), shift(F3, 0.5)], 'fy s-hl')), text(210, 158, 'cross-section', 'lg c-hl', 'start'), text(160, 192, 'the shape you see on a straight cut', 'sm')),

  pyramid: figure('A pyramid with a square base and four triangular faces meeting at a point on top',
    line(120, 125, 165, 30, 'dash thin'), line(120, 125, 70, 160, 'dash thin'), line(120, 125, 265, 125, 'dash thin'),
    poly([[165, 30], [215, 160], [265, 125]], 'fg'), poly([[165, 30], [70, 160], [215, 160]], 'fb'), text(145, 128, 'pyramid', 'lg'), text(160, 192, 'triangles meeting at a point', 'sm')),

  cone: figure('A cone standing on a flat circular base, with a curved surface rising to a single point at the top',
    `<path class="tf-ln fb" d="M90 140 L160 25 L230 140 A70 20 0 0 1 90 140 Z"/>`, `<path class="tf-ln dash thin" d="M90 140 A70 20 0 0 1 230 140"/>`, dot(160, 25, 6, 'f-hl'),
    text(176, 28, 'apex', 'lg c-hl', 'start'), text(228, 82, 'curved', 'sm', 'start'), text(228, 100, 'surface', 'sm', 'start'), text(160, 182, 'flat circular face', 'sm')),

  cylinder: figure('A can-shaped solid with a flat circle on top and on the bottom and a curved surface between them',
    `<path class="tf-ln fb" d="M90 48 L90 150 A70 20 0 0 0 230 150 L230 48 Z"/>`, ellipse(160, 48, 70, 20, 'fy'), text(160, 108, 'cylinder', 'lg'), text(160, 190, '2 flat circles and a curved surface', 'sm')),

  sphere: figure('A perfectly round ball shape with its centre marked and a line from the centre to the surface',
    circle(160, 96, 70, 'fb'), `<path class="tf-ln dash thin" d="M90 96 A70 20 0 0 0 230 96"/>`, `<path class="tf-ln thin" d="M90 96 A70 20 0 0 1 230 96"/>`, line(160, 96, 215, 62, 's-hl bold'), dot(160, 96, 5, 'fi'),
    text(160, 192, 'same distance from the centre', 'sm')),

  plan: figure('A can-shaped solid on the left, a downward arrow above it, and on the right the circle seen when looking straight down at it',
    `<path class="tf-ln fb" d="M30 76 L30 140 A40 12 0 0 0 110 140 L110 76 Z"/>`, ellipse(70, 76, 40, 12, 'fy'), arrow(70, 20, 70, 54, 's-hl'), text(70, 14, 'look down', 'sm c-hl'),
    arrow(126, 108, 170, 108, 's-teal'), circle(240, 108, 48, 'fy'), text(240, 114, 'plan', 'lg'), text(160, 192, 'the view from directly above', 'sm')),

  elevation: figure('A cone standing on its base on the left, an arrow pointing right, and on the right the triangle seen when looking at the cone from the front',
    `<path class="tf-ln fb" d="M30 140 L75 40 L120 140 A45 14 0 0 1 30 140 Z"/>`, `<path class="tf-ln dash thin" d="M30 140 A45 14 0 0 1 120 140"/>`,
    arrow(134, 100, 176, 100, 's-teal'), poly([[190, 140], [235, 40], [280, 140]], 'fy'), text(235, 120, 'front', 'sm'), text(160, 192, 'the view from the front or the side', 'sm')),

  'isometric-drawing': figure('A cube drawn on dotted paper made of triangles, with three of its faces showing and its upright edges drawn upright',
    ...(() => {
      const dots = [];
      for (let i = -6; i <= 6; i += 1) for (let j = -6; j <= 6; j += 1) {
        if ((i + j) % 2 === 0) { const [px, py] = isoDot(160, 104, i, j); if (py > 8 && py < 192 && px > 8 && px < 312) dots.push(`<circle class="f-gr" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.4"/>`); }
      }
      const c = [160, 104];
      const v = (i, j) => isoDot(c[0], c[1], i, j);
      return [dots.join(''), poly([v(0, 0), v(-2, -2), v(0, -4), v(2, -2)], 'fg'), poly([v(0, 0), v(-2, -2), v(-2, 2), v(0, 4)], 'fb'), poly([v(0, 0), v(2, -2), v(2, 2), v(0, 4)], 'fy')];
    })(), text(160, 194, 'drawn on isometric dotted paper', 'sm')),
};
