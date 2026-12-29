// Glossary diagrams for angles, turns and positions on a grid.
import {
  INK, BLUE, ORANGE, GREEN, GREY, T_ORANGE, T_GREEN, T_BLUE, T_PURPLE, WHITE,
  fig, text, line, rect, circle, dot, poly, path, arrow, polar, arcPath, squareMark, grid, clockPoint,
} from './lib.mjs';

/** Two arms from a corner: one along the base, one turned by `degrees`; arms are `length` long. */
function armsFrom(cx, cy, degrees, length, { baseColour = INK, turnColour = INK } = {}) {
  const [x, y] = polar(cx, cy, length, degrees);
  return line(cx, cy, cx + length, cy, { stroke: baseColour, width: 5 }) + line(cx, cy, x, y, { stroke: turnColour, width: 5 }) + dot(cx, cy, 6, INK);
}

/** A solid arrow head at (x, y) pointing along the unit direction (ux, uy). */
function head(x, y, ux, uy, fill) {
  return poly([[x, y], [x - ux * 14 - uy * 8, y - uy * 14 + ux * 8], [x - ux * 14 + uy * 8, y - uy * 14 - ux * 8]], { fill, stroke: fill, width: 1 });
}

/** A clock face centred at (cx, cy) with hands at the given angles (degrees clockwise from 12). */
function clockFace(cx, cy, r, hourAngle, minuteAngle, { hourColour = INK, minuteColour = INK, numbers = true } = {}) {
  let out = circle(cx, cy, r, { fill: T_BLUE, width: 4 });
  for (let h = 1; h <= 12; h += 1) {
    const [x, y] = clockPoint(cx, cy, r * 0.76, h * 30);
    out += numbers ? text(x, y + 5, String(h), { size: 15 }) : '';
    const [ax, ay] = clockPoint(cx, cy, r * 0.94, h * 30);
    const [bx, by] = clockPoint(cx, cy, r, h * 30);
    out += line(ax, ay, bx, by, { width: 3 });
  }
  // The long hand stops short of a number it points at.
  const [hx, hy] = clockPoint(cx, cy, r * 0.42, hourAngle);
  const [mx, my] = clockPoint(cx, cy, r * (minuteAngle % 30 === 0 ? 0.62 : 0.72), minuteAngle);
  return out + line(cx, cy, hx, hy, { stroke: hourColour, width: 8 }) + line(cx, cy, mx, my, { stroke: minuteColour, width: 5 }) + dot(cx, cy, 6, INK);
}

/** A turn drawn round a clock face: a curved arrow from `fromAngle` to `toAngle` (clock degrees), clockwise or not. */
function turnArrow(cx, cy, r, fromAngle, toAngle, clockwise, colour) {
  const [x0, y0] = clockPoint(cx, cy, r, fromAngle);
  const [x1, y1] = clockPoint(cx, cy, r, toAngle);
  const radians = (toAngle * Math.PI) / 180;
  const direction = clockwise ? 1 : -1;
  const ux = direction * Math.cos(radians);
  const uy = direction * Math.sin(radians);
  const large = Math.abs(toAngle - fromAngle) > 180 ? 1 : 0;
  return path(`M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${large} ${clockwise ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}`, { stroke: colour, width: 5 }) + head(x1, y1, ux, uy, colour);
}

/** The first-quadrant grid used for coordinates: origin at (46, 168), each step 24 wide, axes labelled 0 to 6. */
const ORIGIN_X = 46;
const ORIGIN_Y = 168;
const STEP = 24;
function quadrantGrid() {
  let out = grid(ORIGIN_X, ORIGIN_Y - 6 * STEP, 6, 6, STEP);
  out += line(ORIGIN_X, ORIGIN_Y, ORIGIN_X + 6 * STEP + 8, ORIGIN_Y, { width: 4 }) + line(ORIGIN_X, ORIGIN_Y, ORIGIN_X, ORIGIN_Y - 6 * STEP - 8, { width: 4 });
  for (let i = 0; i <= 6; i += 1) {
    out += text(ORIGIN_X + i * STEP, ORIGIN_Y + 18, String(i), { size: 14 });
    if (i > 0) out += text(ORIGIN_X - 12, ORIGIN_Y - i * STEP + 5, String(i), { size: 14 });
  }
  return out;
}

export const ANGLE_FIGURES = {
  angle: fig(
    'Two straight lines that meet at a corner, with a curved mark between them showing the turn from one line to the other.',
    armsFrom(70, 150, 50, 190, { turnColour: BLUE }),
    path(arcPath(70, 150, 52, 0, 50), { stroke: ORANGE, width: 5 }),
    text(158, 134, 'angle', { size: 20, fill: ORANGE }),
    text(160, 190, 'How far one line is turned from another.', { size: 15 }),
  ),

  'right-angle': fig(
    'Two lines that meet in a square corner, with a small square drawn in the corner to show it is a quarter of a turn.',
    line(80, 150, 250, 150, { width: 6 }), line(80, 150, 80, 24, { width: 6 }),
    squareMark(80, 150, 1, 0, 0, -1, 28, ORANGE),
    text(176, 112, 'right angle', { size: 20, fill: ORANGE }),
    text(176, 134, 'a quarter turn', { size: 15 }),
    text(160, 177, 'A square corner,', { size: 14 }), text(160, 195, 'like the corner of a book.', { size: 14 }),
  ),

  'acute-angle': fig(
    'A narrow angle between two lines, drawn with a dashed square corner beside it to show it is smaller.',
    line(70, 150, 70, 30, { stroke: GREY, dash: '6 6', width: 3 }),
    squareMark(70, 150, 1, 0, 0, -1, 18, GREY),
    armsFrom(70, 150, 40, 190, { turnColour: BLUE }),
    path(arcPath(70, 150, 60, 0, 40), { stroke: ORANGE, width: 5 }),
    text(166, 128, 'acute', { size: 20, fill: ORANGE }),
    text(160, 188, 'Smaller than a right angle.', { size: 16 }),
  ),

  'obtuse-angle': fig(
    'A wide angle between two lines, bigger than the dashed square corner drawn beside it.',
    line(150, 150, 150, 28, { stroke: GREY, dash: '6 6', width: 3 }),
    squareMark(150, 150, 1, 0, 0, -1, 18, GREY),
    armsFrom(150, 150, 130, 124, { turnColour: BLUE }), line(150, 150, 280, 150, { width: 5 }),
    path(arcPath(150, 150, 36, 0, 130), { stroke: ORANGE, width: 5 }),
    text(236, 120, 'obtuse', { size: 20, fill: ORANGE }),
    text(160, 178, 'Wider than a right angle,', { size: 15 }), text(160, 196, 'less than a straight line.', { size: 15 }),
  ),

  'reflex-angle': fig(
    'Two lines meeting at a corner with a curved mark going the long way round the outside, showing an angle bigger than a straight line.',
    armsFrom(160, 112, 70, 92, { turnColour: BLUE }), line(160, 112, 270, 112, { width: 5 }),
    path(arcPath(160, 112, 34, 70, 360), { stroke: ORANGE, width: 5 }),
    text(236, 150, 'reflex', { size: 20, fill: ORANGE }),
    text(160, 180, 'More than a straight line,', { size: 15 }), text(160, 197, 'less than a whole turn.', { size: 15 }),
  ),

  degree: fig(
    'A circle with a quarter of it marked by a right-angle sign and a whole turn marked all the way round, with the number of degrees written for each.',
    circle(105, 100, 72, { fill: T_BLUE }),
    line(105, 100, 177, 100, { width: 4 }), line(105, 100, 105, 28, { width: 4 }),
    squareMark(105, 100, 1, 0, 0, -1, 20, ORANGE),
    text(138, 74, '90&#176;', { size: 18, fill: ORANGE }),
    circle(105, 100, 86, { stroke: GREEN, width: 3, dash: '4 6' }),
    text(255, 82, 'whole turn', { size: 16 }), text(255, 108, '360&#176;', { size: 24, fill: GREEN }),
    text(255, 146, '&#176; means', { size: 14 }), text(255, 164, 'degrees', { size: 14 }),
  ),

  protractor: (() => {
    const centreX = 160;
    const centreY = 150;
    let marks = '';
    for (let a = 0; a <= 180; a += 10) {
      const [x1, y1] = polar(centreX, centreY, a % 30 === 0 ? 104 : 110, a);
      const [x2, y2] = polar(centreX, centreY, 120, a);
      marks += line(x1, y1, x2, y2, { width: a % 30 === 0 ? 3 : 2 });
    }
    let labels = '';
    for (let a = 0; a <= 180; a += 30) {
      const [x, y] = polar(centreX, centreY, 86, a);
      labels += text(x, y + (a === 0 || a === 180 ? -12 : 5), String(a), { size: 14 });
    }
    const [armX, armY] = polar(centreX, centreY, 120, 40);
    return fig(
      'A see-through half circle with a scale of degrees round the edge, laid on a corner with one arm along the bottom line and the other arm crossing the scale.',
      path(`M40 150 A120 120 0 0 1 280 150 Z`, { fill: T_BLUE, width: 3.5 }),
      marks, labels,
      line(centreX, centreY, 285, centreY, { stroke: INK, width: 4 }),
      line(centreX, centreY, armX, armY, { stroke: ORANGE, width: 5 }), dot(centreX, centreY, 7, ORANGE),
      text(160, 174, 'Put the centre on the corner,', { size: 15 }),
      text(160, 194, 'one arm along the 0 line.', { size: 15 }),
    );
  })(),

  'vertically-opposite': (() => {
    const cx = 160;
    const cy = 98;
    const arcMark = (from, to, colour, radius) => path(arcPath(cx, cy, radius, from, to), { stroke: colour, width: 4 });
    const label = (angle, words, colour) => { const [x, y] = polar(cx, cy, 62, angle); return text(x, y + 5, words, { size: 15, fill: colour }); };
    const [ax, ay] = polar(cx, cy, 82, 20);
    const [bx, by] = polar(cx, cy, 82, 200);
    const [dx, dy] = polar(cx, cy, 82, 85);
    const [ex, ey] = polar(cx, cy, 82, 265);
    return fig(
      'Two straight lines crossing, with the angles that face each other across the crossing marked in matching colours.',
      line(ax, ay, bx, by, { width: 5 }), line(dx, dy, ex, ey, { width: 5 }), dot(cx, cy, 5),
      arcMark(20, 85, ORANGE, 24), arcMark(200, 265, ORANGE, 24), arcMark(85, 200, BLUE, 36), arcMark(265, 380, BLUE, 36),
      label(52.5, '65&#176;', ORANGE), label(232.5, '65&#176;', ORANGE), label(142.5, '115&#176;', BLUE), label(322.5, '115&#176;', BLUE),
      text(160, 196, 'Angles that face each other are equal.', { size: 15 }),
    );
  })(),

  clockwise: fig(
    'A clock face with a curved arrow going round the outside from the top, in the same direction the hands move.',
    clockFace(105, 100, 66, 75, 195), turnArrow(105, 100, 82, 10, 110, true, ORANGE),
    text(255, 86, 'clockwise', { size: 22, fill: ORANGE }), text(255, 112, 'the way the', { size: 15 }), text(255, 132, 'hands turn', { size: 15 }),
  ),

  anticlockwise: fig(
    'A clock face with a curved arrow going round the outside from the top, in the opposite direction to the way the hands move.',
    clockFace(105, 100, 66, 75, 195), turnArrow(105, 100, 82, 350, 250, false, ORANGE),
    text(245, 86, 'anticlockwise', { size: 20, fill: ORANGE }), text(245, 112, 'the opposite way', { size: 15 }), text(245, 132, 'to the hands', { size: 15 }),
  ),

  coordinates: fig(
    'A grid with numbers along the bottom and up the side, and a point marked with dashed lines going across and up to it.',
    quadrantGrid(),
    line(ORIGIN_X + 3 * STEP, ORIGIN_Y, ORIGIN_X + 3 * STEP, ORIGIN_Y - 5 * STEP, { stroke: ORANGE, dash: '6 5', width: 3.5 }),
    line(ORIGIN_X, ORIGIN_Y - 5 * STEP, ORIGIN_X + 3 * STEP, ORIGIN_Y - 5 * STEP, { stroke: ORANGE, dash: '6 5', width: 3.5 }),
    dot(ORIGIN_X + 3 * STEP, ORIGIN_Y - 5 * STEP, 8, ORANGE),
    text(240, 78, '(3, 5)', { size: 26, fill: ORANGE }),
    text(240, 108, '3 across,', { size: 17 }), text(240, 130, 'then 5 up', { size: 17 }),
  ),

  origin: fig(
    'A grid with numbers along the bottom and up the side, and the corner where the two number lines meet marked and named.',
    quadrantGrid(),
    dot(ORIGIN_X, ORIGIN_Y, 9, ORANGE),
    arrow(196, 152, 62, 160, { stroke: ORANGE, width: 3.5 }),
    text(250, 120, 'origin', { size: 24, fill: ORANGE }), text(250, 148, '(0, 0)', { size: 20 }),
  ),

  axis: fig(
    'A bar chart with its upright number line picked out, showing the steps between the numbers.',
    line(60, 28, 60, 150, { stroke: ORANGE, width: 5 }), line(60, 150, 300, 150, { stroke: INK, width: 4 }),
    [0, 4, 8, 12].map((v) => line(52, 150 - v * 10, 68, 150 - v * 10, { stroke: ORANGE, width: 4 }) + text(40, 156 - v * 10, String(v), { size: 16 })).join(''),
    rect(100, 70, 44, 80, { fill: T_BLUE }), rect(170, 110, 44, 40, { fill: T_BLUE }), rect(240, 30, 44, 120, { fill: T_BLUE }),
    text(122, 172, 'A', { size: 16 }), text(192, 172, 'B', { size: 16 }), text(262, 172, 'C', { size: 16 }),
    text(160, 194, 'Look at how much each step goes up by.', { size: 15 }),
  ),

  quadrant: (() => {
    const centreX = 100;
    const centreY = 100;
    return fig(
      'A grid with a horizontal and an upright number line crossing in the middle, splitting the grid into four parts, with the top right part shaded.',
      rect(centreX, centreY - 80, 80, 80, { fill: T_ORANGE, width: 0 }),
      grid(centreX - 80, centreY - 80, 8, 8, 20),
      line(centreX - 88, centreY, centreX + 88, centreY, { width: 4 }), line(centreX, centreY - 88, centreX, centreY + 88, { width: 4 }),
      text(centreX + 40, centreY - 36, '1st', { size: 16 }), text(centreX - 40, centreY - 36, '2nd', { size: 16 }),
      text(centreX - 40, centreY + 44, '3rd', { size: 16 }), text(centreX + 40, centreY + 44, '4th', { size: 16 }),
      text(255, 76, 'top right:', { size: 17, fill: ORANGE }), text(255, 100, 'both numbers', { size: 15 }), text(255, 120, 'are positive', { size: 15 }),
    );
  })(),
};

export { clockFace, turnArrow, head };
