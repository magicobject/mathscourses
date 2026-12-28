// Pictures for the motion terms of the A-level Mechanics glossary: velocity-time graphs and their gradient and area,
// displacement, distance, velocity, speed, acceleration, free fall and the sign convention. See draw.mjs.
import {
  picture, text, line, arrow, ground, block, dot, axes, curvePath, dimension, hatchFill, labelledForce, round,
} from './draw.mjs';

// ---- a graph frame: the origin and the scales, so every picture maps numbers to the page the same way ----
const GRAPH_LEFT = 50;

/** A graph whose horizontal axis (time) runs from the left edge for `tMax` units over `widthPx`, and whose vertical axis runs `up` units above and `down` units below the origin at height `originY`. */
function frame({ tMax, widthPx = 210, up, down = 0, originY, scaleY }) {
  return {
    X: (t) => GRAPH_LEFT + (t / tMax) * widthPx,
    Y: (value) => originY - value * scaleY,
    originY,
    axes: (xName, yName) => axes(GRAPH_LEFT, originY, widthPx + 30, up * scaleY, xName, yName),
    bottom: originY + down * scaleY,
  };
}

const marker = (x, y) => `<circle class="pt" cx="${round(x)}" cy="${round(y)}" r="5"/>`;
const timeAxis = 't (s)';
const velocityAxis = 'v (m s^-1)';

// A straight velocity-time line from (0, u) to (T, v), drawn at fixed page positions so the pictures that share it match.
const LINE = { x0: 50, x1: 250, axisY: 166, startY: 118, endY: 50 };

function velocityLine({ id, description, extra = [], withArea = false, height = 206 }) {
  const { x0, x1, axisY, startY, endY } = LINE;
  const body = [
    withArea ? `<polygon fill="${hatchFill(id)}" points="${x0},${axisY} ${x1},${axisY} ${x1},${endY} ${x0},${startY}"/>` : '',
    axes(x0, axisY, 250, 130, timeAxis, velocityAxis),
    line(x0, startY, x1, endY, 'curve'),
    ...extra,
  ];
  return picture({ id, height, description, body, withHatch: withArea });
}

export const MOTION_FIGURES = {
  'variable-acceleration': (() => {
    const g = frame({ tMax: 4, up: 16, originY: 166, scaleY: 8.1 });
    const speed = (t) => t * t;
    const tangentAt = (t) => { const slope = 2 * t; return line(g.X(t - 0.6), g.Y(speed(t) - 0.6 * slope), g.X(t + 0.6), g.Y(speed(t) + 0.6 * slope), 'tangent'); };
    return picture({
      id: 'variable-acceleration',
      height: 206,
      description: 'A velocity-time graph whose curve starts flat and bends steadily upward. Two short tangent lines touch the curve, a gentle one early on and a much steeper one later, showing the gradient, the acceleration, changing.',
      body: [
        g.axes(timeAxis, velocityAxis),
        curvePath((x) => g.Y(speed((x - 50) / 52.5)), g.X(0), g.X(3.9), 'curve', 3),
        tangentAt(1), tangentAt(3), marker(g.X(1), g.Y(1)), marker(g.X(3), g.Y(9)),
        text(68, g.Y(1) - 34, 'gentle slope', { anchor: 'start' }), text(g.X(3) - 14, g.Y(9) - 12, 'steep slope', { anchor: 'end' }),
      ],
    });
  })(),

  'constant-of-integration': (() => {
    const g = frame({ tMax: 3, widthPx: 190, up: 13, down: 3, originY: 140, scaleY: 8 });
    const curveFor = (c, cls) => curvePath((x) => g.Y(((x - 50) / (190 / 3)) ** 2 + c), g.X(0), g.X(3), cls, 3);
    return picture({
      id: 'constant-of-integration',
      height: 200,
      description: 'Three curves of the same shape, one above another, each a copy of the others moved straight up or down. They cross the vertical axis at different heights, labelled c equals 3, c equals 0 and c equals minus 2.',
      body: [
        g.axes('t', 'v'),
        curveFor(3, 'curve'), curveFor(0, 'curve-b'), curveFor(-2, 'curve-c'),
        marker(g.X(0), g.Y(3)), marker(g.X(0), g.Y(0)), marker(g.X(0), g.Y(-2)),
        text(g.X(3) + 8, g.Y(12) + 5, 'c = 3', { anchor: 'start' }), text(g.X(3) + 8, g.Y(9) + 5, 'c = 0', { anchor: 'start' }), text(g.X(3) + 8, g.Y(7) + 12, 'c = \u22122', { anchor: 'start' }),
        text(160, 192, 'the value at t = 0 fixes c', { cls: 'small' }),
      ],
    });
  })(),

  'instantaneously-at-rest': (() => {
    const g = frame({ tMax: 6, widthPx: 230, up: 8.5, down: 4, originY: 112, scaleY: 9 });
    const speed = (t) => 8 - 2 * t;
    return picture({
      id: 'instantaneously-at-rest',
      height: 214,
      description: 'A velocity-time graph: a straight line sloping steadily downward from a positive velocity, crossing the time axis at a marked point labelled v equals 0 and carrying on below the axis, where the velocity is negative.',
      body: [
        g.axes(timeAxis, velocityAxis),
        line(g.X(0), g.Y(speed(0)), g.X(6), g.Y(speed(6)), 'curve'), marker(g.X(4), g.Y(0)),
        text(g.X(4) + 12, g.Y(0) - 14, 'v = 0', { anchor: 'start' }),
        text(g.X(1.1), g.Y(2.5), 'v > 0', {}), text(g.X(5.5), g.Y(-6.2), 'v < 0', {}),
        text(160, 208, 'at rest for an instant', { cls: 'small' }),
      ],
    });
  })(),

  displacement: (() => {
    const [trackY, originX, farX, nearX] = [88, 160, 252, 68];
    return picture({
      id: 'displacement',
      height: 156,
      description: 'A straight track with a marked origin O in the middle. One particle is to the right of O with a dashed arrow from O to it, positive. Another is to the left of O with a dashed arrow from O to it pointing left, negative.',
      body: [
        line(20, trackY, 300, trackY, 'axis'), line(originX, trackY - 8, originX, trackY + 8, 'tick'),
        text(originX - 12, trackY - 12, 'O', { anchor: 'end' }), text(304, trackY + 5, '+', { anchor: 'start', cls: 'big' }), text(16, trackY + 5, '\u2212', { anchor: 'end', cls: 'big' }),
        dot(farX, trackY), dot(nearX, trackY),
        line(originX, trackY, originX, 50, 'guide'), line(farX, trackY, farX, 50, 'guide'), arrow(originX, 50, farX, 50, 'velocity'), text((originX + farX) / 2, 36, 'displacement is positive'),
        line(nearX, trackY, nearX, 128, 'guide'), line(originX, trackY, originX, 128, 'guide'), arrow(originX, 128, nearX, 128, 'velocity'), text((originX + nearX) / 2, 150, 'displacement is negative'),
      ],
    });
  })(),

  'distance-travelled': (() => {
    const [trackY, startX, turnX, endX] = [140, 90, 250, 150];
    return picture({
      id: 'distance-travelled',
      height: 186,
      description: 'A straight track with three marked positions: the start, a position further right where the particle turns round, and the end, between the two. A dashed path runs out to the turning point and then back to the end, drawn on two rows so both parts can be seen.',
      body: [
        line(30, trackY, 300, trackY, 'axis'),
        dot(startX, trackY), dot(turnX, trackY), dot(endX, trackY),
        line(startX, trackY, startX, 56, 'guide'), line(turnX, trackY, turnX, 84, 'guide'), line(endX, trackY, endX, 84, 'guide'),
        arrow(startX, 56, turnX, 56, 'velocity'), text((startX + turnX) / 2, 44, 'out'),
        line(turnX, 56, turnX, 84, 'line'), arrow(turnX, 84, endX, 84, 'velocity'), text((turnX + endX) / 2, 106, 'back'),
        text(startX, trackY + 26, 'start'), text(turnX, trackY + 26, 'turns'), text(endX, trackY + 26, 'end'),
        text(160, 14, 'distance = length of the whole path', { cls: 'small' }),
      ],
    });
  })(),

  velocity: (() => {
    const [trackY, y2] = [110, 188];
    return picture({
      id: 'velocity',
      height: 226,
      description: 'A direction is marked as positive, to the right. Above, a block moves to the right with a dashed velocity arrow pointing right, so the velocity is positive. Below, a block moves to the left with a dashed arrow pointing left, so the velocity is negative.',
      body: [
        arrow(40, 26, 120, 26, 'force'), text(132, 32, 'positive direction', { anchor: 'start', cls: 'small' }),
        ground(20, 300, trackY), block(160, trackY - 17, 52, 34), arrow(160, trackY - 54, 240, trackY - 54, 'velocity'), text(260, trackY - 48, 'v', { anchor: 'start' }), text(30, trackY - 48, 'v is positive', { anchor: 'start', cls: 'small' }),
        ground(20, 300, y2), block(160, y2 - 17, 52, 34), arrow(160, y2 - 54, 80, y2 - 54, 'velocity'), text(60, y2 - 48, 'v', { anchor: 'end' }), text(290, y2 - 48, 'v is negative', { anchor: 'end', cls: 'small' }),
      ].filter(Boolean),
    });
  })(),

  speed: (() => {
    const [trackY, y2] = [96, 176];
    return picture({
      id: 'speed',
      height: 214,
      description: 'Two blocks on separate tracks, one moving right and one moving left. Their dashed velocity arrows point in opposite directions but are exactly the same length, so they have the same speed.',
      body: [
        ground(20, 300, trackY), block(160, trackY - 17, 52, 34), arrow(160, trackY - 52, 250, trackY - 52, 'velocity'), text(270, trackY - 46, 'v', { anchor: 'start' }),
        ground(20, 300, y2), block(160, y2 - 17, 52, 34), arrow(160, y2 - 52, 70, y2 - 52, 'velocity'), text(50, y2 - 46, '\u2212v', { anchor: 'end' }),
        text(160, 14, 'same length of arrow: same speed', { cls: 'small' }),
      ],
    });
  })(),

  acceleration: (() => {
    const g = frame({ tMax: 6.5, widthPx: 220, up: 13.5, originY: 166, scaleY: 9.5 });
    const speed = (t) => 2 + 1.8 * t;
    const [t0, t1] = [2, 5];
    return picture({
      id: 'acceleration',
      height: 206,
      description: 'A velocity-time graph with a straight line sloping upward. Two points on the line are joined by a dashed right-angled triangle: the horizontal side is labelled time taken and the vertical side is labelled change in v. The gradient of the line is the acceleration.',
      body: [
        g.axes(timeAxis, velocityAxis),
        line(g.X(0), g.Y(speed(0)), g.X(6.4), g.Y(speed(6.4)), 'curve'),
        line(g.X(t0), g.Y(speed(t0)), g.X(t1), g.Y(speed(t0)), 'guide'), line(g.X(t1), g.Y(speed(t0)), g.X(t1), g.Y(speed(t1)), 'guide'),
        marker(g.X(t0), g.Y(speed(t0))), marker(g.X(t1), g.Y(speed(t1))),
        text((g.X(t0) + g.X(t1)) / 2, g.Y(speed(t0)) + 22, 'time taken'), text(g.X(t1) + 8, (g.Y(speed(t0)) + g.Y(speed(t1))) / 2 + 12, 'change in v', { anchor: 'start' }),
        text(g.X(0.4), g.Y(11), 'a = gradient', { anchor: 'start' }),
      ],
    });
  })(),

  'constant-acceleration': (() => {
    const g = frame({ tMax: 5, widthPx: 200, up: 13, originY: 166, scaleY: 10 });
    const speed = (t) => 2 + 2 * t;
    const steps = [1, 2, 3, 4].flatMap((k) => [
      line(g.X(k - 1), g.Y(speed(k - 1)), g.X(k), g.Y(speed(k - 1)), 'guide'),
      line(g.X(k), g.Y(speed(k - 1)), g.X(k), g.Y(speed(k)), 'guide'),
      text(g.X(k) + 8, g.Y(speed(k) - 1) + 5, '\u0394v', { anchor: 'start', cls: 'small' }),
    ]);
    return picture({
      id: 'constant-acceleration',
      height: 218,
      description: 'A velocity-time graph with a straight line sloping upward. Four equal steps of one unit of time are drawn under it as a dashed staircase, and each step rises by the same amount, labelled delta v: equal changes in equal times.',
      body: [g.axes(timeAxis, velocityAxis), ...steps, line(g.X(0), g.Y(speed(0)), g.X(5), g.Y(speed(5)), 'curve'), text(160, 210, 'the same \u0394v every second', { cls: 'small' })],
    });
  })(),

  'constant-acceleration-formulae': velocityLine({
    id: 'constant-acceleration-formulae',
    withArea: true,
    description: 'A velocity-time graph: a straight sloping line from the initial velocity u on the vertical axis to the final velocity v after time t. The region under the line is hatched, a trapezium, and labelled as the displacement s. The gradient of the line is the acceleration a.',
    extra: [
      line(250, 166, 250, 50, 'guide'),
      text(42, 124, 'u', { anchor: 'end' }), text(258, 56, 'v', { anchor: 'start' }), text(150, 188, 't'),
      text(150, 150, 's = area', {}), text(60, 66, 'a = gradient', { anchor: 'start' }),
    ],
  }),

  'initial-velocity': velocityLine({
    id: 'initial-velocity',
    description: 'A velocity-time graph with a straight sloping line. The point where the line meets the vertical axis, at time zero, is marked and labelled u, the initial velocity: the velocity at the start.',
    extra: [marker(50, 118), text(42, 124, 'u', { anchor: 'end', cls: 'big' }), text(58, 188, 'start: t = 0', { anchor: 'start' })],
  }),

  'final-velocity': velocityLine({
    id: 'final-velocity',
    description: 'A velocity-time graph with a straight sloping line. The point at the right-hand end of the line, at the end of the time being studied, is marked and labelled v, the final velocity.',
    extra: [line(250, 166, 250, 50, 'guide'), marker(250, 50), text(258, 56, 'v', { anchor: 'start', cls: 'big' }), text(250, 188, 'end', { anchor: 'middle' })],
  }),

  'from-rest': picture({
    id: 'from-rest',
    height: 216,
    description: 'A velocity-time graph with a straight line that starts exactly at the origin, where time is zero and the velocity is zero, and slopes upward. The starting point is marked and labelled u equals 0.',
    body: [
      axes(50, 166, 250, 130, timeAxis, velocityAxis), line(50, 166, 250, 70, 'curve'), marker(50, 166),
      text(54, 192, 'u = 0', { anchor: 'start', cls: 'big' }), text(200, 210, 'starts from rest', { cls: 'small' }),
    ],
  }),

  'velocity-vector': (() => {
    const [originX, originY, scale] = [70, 166, 28];
    const [tipX, tipY] = [originX + 3 * scale, originY - 4 * scale];
    return picture({
      id: 'velocity-vector',
      height: 206,
      description: 'A velocity arrow from a point, dashed, pointing up and to the right. A horizontal dashed guide below it is labelled 3i and a vertical dashed guide beside it is labelled 4j, the two parts of the velocity. The length of the arrow is the speed.',
      body: [
        line(originX, originY, tipX, originY, 'guide'), line(tipX, originY, tipX, tipY, 'guide'),
        arrow(originX, originY, tipX, tipY, 'velocity'), dot(originX, originY, 5.5),
        text((originX + tipX) / 2, originY + 22, '3i'), text(tipX + 10, (originY + tipY) / 2 + 5, '4j', { anchor: 'start' }),
        text(tipX + 12, tipY + 4, 'v = 3i + 4j', { anchor: 'start' }), text(originX + 20, originY - 78, 'length', { anchor: 'end', cls: 'small' }), text(originX + 20, originY - 58, '= speed', { anchor: 'end', cls: 'small' }),
        arrow(240, 186, 268, 186, 'force'), text(274, 191, 'i', { anchor: 'start' }), arrow(240, 186, 240, 158, 'force'), text(246, 158, 'j', { anchor: 'start' }),
      ],
    });
  })(),

  'position-vector-motion': (() => {
    const [originX, originY, particleX, particleY] = [60, 168, 200, 70];
    return picture({
      id: 'position-vector-motion',
      height: 208,
      description: 'A fixed origin O at the bottom left, a particle at a point P up and to the right, and a dashed arrow r drawn from O to the particle. A dotted curve ending at P shows the path the particle followed to get there.',
      body: [
        '<path class="guide-dot" d="M286 156 Q262 56 206 68"/>',
        dot(originX, originY, 5.5), text(originX - 8, originY + 22, 'O', { anchor: 'end' }),
        arrow(originX, originY, particleX - 4, particleY + 4, 'velocity'), text(112, 118, 'r', { anchor: 'end', cls: 'big' }),
        dot(particleX, particleY, 6.5), text(particleX + 12, particleY - 8, 'P', { anchor: 'start' }),
        arrow(240, 188, 268, 188, 'force'), text(274, 193, 'i', { anchor: 'start' }), arrow(240, 188, 240, 160, 'force'), text(246, 160, 'j', { anchor: 'start' }),
      ],
    });
  })(),

  'acceleration-due-to-gravity': (() => {
    const times = [0, 1, 2];
    const heights = times.map((t) => 36 + 26 * t * t);
    return picture({
      id: 'acceleration-due-to-gravity',
      height: 196,
      description: 'A ball dropped from rest, shown at three equal time intervals going down the page, each position further from the last than the one before. Beside each position a dashed velocity arrow points down and gets longer each time. On the right a dotted arrow with a double head, labelled g, points down.',
      body: [
        ...times.map((t, index) => `${dot(80, heights[index], 6)}${text(60, heights[index] + 5, `${t} s`, { anchor: 'end', cls: 'small' })}${t ? arrow(120, heights[index], 120, heights[index] + 18 * t + 4, 'velocity') : ''}`),
        text(120, 18, 'velocity grows', { cls: 'small' }),
        arrow(246, 50, 246, 150, 'acceleration'), text(262, 106, 'g', { anchor: 'start', cls: 'big' }),
      ],
    });
  })(),

  'free-fall': (() => {
    const [upX, downX, peakX] = [96, 224, 160];
    const weight = (x, y, side = 'right') => labelledForce(x, y, 270, 28, 'W', 'force', side);
    const going = (x, y, length, direction) => `${dot(x, y, 6)}${weight(x, y, direction === 'up' ? 'right' : 'left')}${arrow(x + (direction === 'up' ? -26 : 26), y, x + (direction === 'up' ? -26 : 26), y + (direction === 'up' ? -length : length), 'velocity')}`;
    return picture({
      id: 'free-fall',
      height: 238,
      description: 'A ball thrown upwards, drawn on the way up on the left, at the top in the middle and on the way down on the right. At every position the only force is the weight W, a short solid arrow pointing straight down. Dashed velocity arrows point up on the way up and down on the way down.',
      body: [
        text(160, 16, 'only the weight acts', { cls: 'small' }),
        going(upX, 158, 54, 'up'), going(upX, 100, 28, 'up'),
        dot(peakX, 62, 6), weight(peakX, 62), text(peakX, 46, 'top', { cls: 'small' }),
        going(downX, 100, 28, 'down'), going(downX, 158, 54, 'down'),
        text(upX, 226, 'going up', { cls: 'small' }), text(downX, 226, 'coming down', { cls: 'small' }),
      ],
    });
  })(),

  'highest-point': (() => {
    const [x, groundY, topY] = [100, 186, 52];
    return picture({
      id: 'highest-point',
      height: 214,
      description: 'A ball thrown straight up from the ground. A dashed velocity arrow shows it leaving the ground upwards. At the top of its flight it is drawn again, labelled v equals 0 for an instant, with a dotted double-headed arrow g pointing down. A dimension line on the right shows the greatest height.',
      body: [
        ground(40, 300, groundY), dot(x, groundY - 8, 6), arrow(x - 26, groundY - 8, x - 26, groundY - 78, 'velocity'), text(x - 36, groundY - 46, 'u', { anchor: 'end' }),
        line(x, groundY - 16, x, topY + 8, 'guide'),
        dot(x, topY, 6.5), arrow(x + 26, topY + 6, x + 26, topY + 60, 'acceleration'), text(x + 40, topY + 40, 'g', { anchor: 'start', cls: 'big' }),
        text(x, topY - 14, 'v = 0 for an instant'),
        line(x + 12, topY, 270, topY, 'guide'), dimension(262, groundY, 262, topY),
        text(250, 128, 'greatest height', { anchor: 'end', cls: 'small' }),
      ],
    });
  })(),

  'sign-convention': (() => {
    const [axisX, ballX] = [40, 130];
    return picture({
      id: 'sign-convention',
      height: 206,
      description: 'A vertical arrow on the left marked plus at the top, where up is the positive direction, and minus at the bottom. A rising ball has a dashed velocity arrow pointing up, labelled v positive. A falling ball has a dashed arrow pointing down, labelled v negative.',
      body: [
        arrow(axisX, 184, axisX, 22, 'force'), text(axisX + 12, 38, '+ up', { anchor: 'start' }), text(axisX + 12, 182, '\u2212 down', { anchor: 'start' }),
        dot(ballX, 76, 6.5), arrow(ballX, 76, ballX, 22, 'velocity'), text(ballX + 16, 44, 'rising', { anchor: 'start' }), text(ballX + 16, 66, 'v is positive', { anchor: 'start' }),
        dot(ballX, 130, 6.5), arrow(ballX, 130, ballX, 184, 'velocity'), text(ballX + 16, 148, 'falling', { anchor: 'start' }), text(ballX + 16, 170, 'v is negative', { anchor: 'start' }),
      ],
    });
  })(),
};
