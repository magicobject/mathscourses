// Glossary diagrams for elastic strings and springs (Hooke's law), oscillating springs and pendulums, and simple harmonic motion.
// Each key is a glossary term id (src/book/fmech/glossary/*.mjs); each picture is drawn with kit.mjs.
import { termFigure, polar } from './kit.mjs';

const FLOOR_Y = 130;
const WALL_X = 40;
const NATURAL_END_X = 160;

/** A spring along a floor from the wall at x = 40 to a block whose left face is at `blockX`. */
function drawSpringOnFloor(canvas, blockX, { ghost = true } = {}) {
  canvas.wall(WALL_X, 80, FLOOR_Y, 'left');
  canvas.ground(WALL_X, 300, FLOOR_Y);
  if (ghost && blockX !== NATURAL_END_X) canvas.rect(NATURAL_END_X, 90, 40, 40, 'tf-guide');
  canvas.spring(WALL_X, 110, blockX, 110, { coils: 6, amplitude: 9, lead: 8 });
  canvas.block(blockX, 90, 40, 40);
}

/** Axes for a tension-against-extension graph. */
function drawTensionAxes(canvas) {
  canvas.axes(50, 185, 300, 25, 'extension', 'tension');
}

export const FIGS = {
  'natural-length': termFigure({
    term: 'natural-length', height: 185,
    title: 'The natural length of a spring',
    desc: 'A spring joins a wall on the left to a block resting on the floor. The spring is neither stretched nor squashed, and a dimension line above it, labelled l, shows its length.',
    draw: (canvas) => {
      drawSpringOnFloor(canvas, NATURAL_END_X);
      canvas.line(WALL_X, 80, WALL_X, 66, 'tf-guide');
      canvas.line(NATURAL_END_X, 90, NATURAL_END_X, 66, 'tf-guide');
      canvas.dimension(WALL_X, 66, NATURAL_END_X, 66, 'l', { labelAt: [100, 52] });
      canvas.text(160, 170, 'no tension and no thrust', { cls: 'small' });
    },
  }),

  extension: termFigure({
    term: 'extension', height: 190,
    title: 'The extension of a spring',
    desc: 'A spring joins a wall on the left to a block on the floor and has been stretched. A dashed outline shows where the block was when the spring was at its natural length, and a dimension line labelled x shows how far the block has moved beyond it, which is the extension.',
    draw: (canvas) => {
      drawSpringOnFloor(canvas, 220);
      canvas.line(WALL_X, 80, WALL_X, 66, 'tf-guide');
      canvas.line(NATURAL_END_X, 90, NATURAL_END_X, 66, 'tf-guide');
      canvas.line(220, 90, 220, 66, 'tf-guide');
      canvas.dimension(WALL_X, 66, NATURAL_END_X, 66, 'l', { labelAt: [100, 52] });
      canvas.dimension(NATURAL_END_X, 66, 220, 66, 'x', { labelAt: [190, 52] });
      canvas.text(190, 172, 'extension x', { cls: 'alt' });
    },
  }),

  compression: termFigure({
    term: 'compression', height: 190,
    title: 'The compression of a spring',
    desc: 'A spring joins a wall on the left to a block on the floor and has been squashed. A dashed outline shows where the block was at the natural length, and a dimension line labelled x shows how far the block has moved back from it, which is the compression.',
    draw: (canvas) => {
      drawSpringOnFloor(canvas, 110);
      canvas.line(110, 90, 110, 66, 'tf-guide');
      canvas.line(NATURAL_END_X, 90, NATURAL_END_X, 66, 'tf-guide');
      canvas.dimension(110, 66, NATURAL_END_X, 66, 'x', { labelAt: [135, 52] });
      canvas.text(190, 172, 'compression x: the spring pushes out', { cls: 'small' });
    },
  }),

  'modulus-of-elasticity': termFigure({
    term: 'modulus-of-elasticity', height: 215,
    title: 'The modulus of elasticity',
    desc: 'Two copies of the same string. The upper one is at its natural length l. The lower one has been stretched to twice its natural length, 2l, by a force pulling outwards at each end, labelled lambda. The extension is then l, equal to the natural length.',
    draw: (canvas) => {
      canvas.particle(70, 45, 5);
      canvas.particle(170, 45, 5);
      canvas.line(70, 45, 170, 45, 'tf-line');
      canvas.dimension(70, 68, 170, 68, 'l', { labelAt: [120, 90] });
      canvas.text(190, 50, 'natural length', { anchor: 'start', cls: 'small' });
      canvas.particle(70, 135, 5);
      canvas.particle(270, 135, 5);
      canvas.line(70, 135, 270, 135, 'tf-line');
      canvas.arrow(70, 135, 30, 135, { kind: 'force', at: [30, 120, 'middle'], text: '{lambda}' });
      canvas.arrow(270, 135, 310, 135, { kind: 'force', at: [304, 120, 'middle'], text: '{lambda}' });
      canvas.line(170, 128, 170, 142, 'tf-thin');
      canvas.dimension(70, 158, 270, 158, '2l', { labelAt: [170, 180] });
      canvas.text(160, 207, 'extension l, so the tension is {lambda}', { cls: 'small' });
    },
  }),

  stiffness: termFigure({
    term: 'stiffness', height: 236,
    title: 'Stiffness is the gradient of tension against extension',
    desc: 'A graph of the tension in a spring against its extension: a straight line through the origin. A small right-angled triangle on the line has a horizontal side of one metre of extension and a vertical side labelled k, so the gradient of the line is the stiffness k.',
    draw: (canvas) => {
      drawTensionAxes(canvas);
      canvas.line(50, 185, 270, 55, 'tf-curve');
      const lineY = (x) => 185 - 0.5909 * (x - 50);
      canvas.polyline([[120, lineY(120)], [220, lineY(120)], [220, lineY(220)]], 'tf-line');
      canvas.text(170, lineY(120) + 20, '1 m', { cls: 'small' });
      canvas.text(228, (lineY(120) + lineY(220)) / 2 + 5, 'k newtons', { anchor: 'start', cls: 'small' });
      canvas.text(160, 230, 'stiffness k = gradient', { cls: 'alt' });
    },
  }),

  'hookes-law': termFigure({
    term: 'hookes-law', height: 236,
    title: 'Hooke\u2019s law',
    desc: 'A graph of the tension in a spring against its extension: a straight line through the origin. At an extension x the tension is T, and at double the extension, 2x, dashed guide lines show the tension is doubled, 2T. Tension is proportional to extension.',
    draw: (canvas) => {
      drawTensionAxes(canvas);
      canvas.line(50, 185, 270, 45, 'tf-curve');
      const lineY = (x) => 185 - (140 / 220) * (x - 50);
      for (const [x, extensionName, tensionName] of [[110, 'x', 'T'], [170, '2x', '2T']]) {
        canvas.line(x, 185, x, lineY(x), 'tf-guide');
        canvas.line(50, lineY(x), x, lineY(x), 'tf-guide');
        canvas.particle(x, lineY(x), 4);
        canvas.text(x, 204, extensionName);
        canvas.text(42, lineY(x) + 5, tensionName, { anchor: 'end' });
      }
      canvas.text(160, 230, 'T = kx: a straight line through O', { cls: 'alt' });
    },
  }),

  'elastic-limit': (() => {
    const graphX = (x) => 50 + 80 * x;
    const graphY = (tension) => 185 - 50 * tension;
    return termFigure({
      term: 'elastic-limit', height: 225,
      title: 'The elastic limit',
      desc: 'A graph of tension against extension. The curve starts as a straight line through the origin, drawn solid, up to a ringed point labelled elastic limit. Beyond that point the curve, drawn dashed, bends and flattens, showing the straight-line law no longer holds.',
      draw: (canvas) => {
        drawTensionAxes(canvas);
        canvas.line(graphX(0), graphY(0), graphX(2), graphY(2), 'tf-curve');
        canvas.curve((x) => 2 + 0.6 * (x - 2) - 0.2 * (x - 2) ** 2, 2, 3.05, graphX, graphY, { cls: 'tf-curve-dash' });
        canvas.circle(graphX(2), graphY(2), 6, 'tf-mark');
        canvas.text(graphX(2) - 12, graphY(2) - 12, 'elastic limit', { anchor: 'end' });
        canvas.text(110, 176, 'Hooke\u2019s law holds', { anchor: 'start', cls: 'small' });
        canvas.text(292, 112, 'law no longer', { anchor: 'end', cls: 'small' });
        canvas.text(292, 134, 'holds', { anchor: 'end', cls: 'small' });
      },
    });
  })(),

  'equilibrium-position': termFigure({
    term: 'equilibrium-position', height: 235,
    title: 'The equilibrium position',
    desc: 'A block hangs at rest from a spring fixed to a ceiling. A dashed horizontal line through the block is marked as the equilibrium position. Two equal solid arrows beside the block show the tension upwards and the weight downwards balancing.',
    draw: (canvas) => {
      canvas.ceiling(110, 210, 24);
      canvas.line(40, 132, 290, 132, 'tf-curve-dash');
      canvas.spring(160, 24, 160, 110, { coils: 6, amplitude: 9, lead: 8 });
      canvas.block(135, 110, 50, 44, 'm');
      canvas.text(40, 120, 'equilibrium', { anchor: 'start', cls: 'small' });
      canvas.text(40, 150, 'position', { anchor: 'start', cls: 'small' });
      canvas.arrow(215, 132, 215, 74, { kind: 'force', at: [227, 82, 'start'], text: 'T' });
      canvas.arrow(215, 132, 215, 190, { kind: 'force', at: [227, 194, 'start'], text: 'mg' });
      canvas.text(160, 226, 'the forces balance here', { cls: 'small' });
    },
  }),

  'small-angle-approximation': (() => {
    const graphX = (angle) => 50 + 130 * angle;
    const graphY = (value) => 185 - 100 * value;
    return termFigure({
      term: 'small-angle-approximation', height: 225,
      title: 'The small-angle approximation',
      desc: 'A graph against the angle theta in radians. A dashed straight line y equals theta and a solid curve y equals sine theta both start at the origin and lie on top of each other for small angles, then the curve falls below the line as the angle gets bigger. A dashed ring marks the small angles near the origin.',
      draw: (canvas) => {
        canvas.axes(50, 185, 300, 25, '{theta} (radians)', 'y');
        canvas.curve((angle) => angle, 0, 1.45, graphX, graphY, { steps: 2, cls: 'tf-curve-dash' });
        canvas.curve(Math.sin, 0, 1.45, graphX, graphY, { steps: 60 });
        canvas.circle(graphX(0.12), graphY(0.12), 26, 'tf-guide');
        canvas.text(graphX(1.45) + 6, graphY(1.45) + 4, 'y = {theta}', { anchor: 'start' });
        canvas.text(graphX(1.45) + 6, graphY(Math.sin(1.45)) + 22, 'y = sin {theta}', { anchor: 'start', cls: 'alt' });
        canvas.text(214, 158, 'the same when {theta} is small', { cls: 'small' });
      },
    });
  })(),

  'simple-pendulum': (() => {
    const pivot = [160, 28];
    const length = 130;
    const swingDegrees = 30;
    const bob = polar(pivot[0], pivot[1], length, 270 + swingDegrees);
    return termFigure({
      term: 'simple-pendulum', height: 225,
      title: 'A simple pendulum',
      desc: 'A small bob hangs from a fixed point on a ceiling by a light string of length l and has been pulled aside by an angle theta from the downward vertical, drawn dashed. Two forces act on the bob: the tension T along the string towards the pivot and the weight mg straight down. A hollow dot shows the lowest point of its swing.',
      draw: (canvas) => {
        canvas.ceiling(110, 210, pivot[1]);
        canvas.line(pivot[0], pivot[1], pivot[0], 190, 'tf-guide');
        canvas.line(pivot[0], pivot[1], bob[0], bob[1], 'tf-line');
        canvas.arc(pivot[0], pivot[1], length, 270 - swingDegrees, 270 + swingDegrees, 'tf-guide');
        canvas.angle(pivot[0], pivot[1], 44, 270, 270 + swingDegrees, '{theta}', { labelRadius: 60 });
        canvas.mark(pivot[0], pivot[1] + length, 5);
        canvas.particle(bob[0], bob[1], 9);
        const towardsPivot = polar(bob[0], bob[1], 52, 90 + swingDegrees);
        canvas.arrow(bob[0], bob[1], towardsPivot[0], towardsPivot[1], { kind: 'force', at: [towardsPivot[0] + 8, towardsPivot[1] - 4, 'start'], text: 'T' });
        canvas.arrow(bob[0], bob[1], bob[0], bob[1] + 50, { kind: 'force', at: [bob[0] + 10, bob[1] + 56, 'start'], text: 'mg' });
        canvas.text(pivot[0] + 28, 62, 'l', { anchor: 'start', cls: 'alt' });
      },
    });
  })(),

  'simple-harmonic-motion': termFigure({
    term: 'simple-harmonic-motion', height: 235,
    title: 'Simple harmonic motion: acceleration towards the centre',
    desc: 'Two rows, each a line with the fixed point O marked at the middle. In the top row a particle is far to the right of O and has a long dotted acceleration arrow pointing left, towards O. In the bottom row a particle is nearer to O on the left and has a shorter dotted acceleration arrow pointing right, towards O. The acceleration is always towards O and bigger when the particle is further away.',
    draw: (canvas) => {
      for (const [y, particleX, arrowLength] of [[70, 250, 60], [150, 112, 36]]) {
        canvas.line(30, y, 290, y, 'tf-thin');
        canvas.line(165, y - 8, 165, y + 8, 'tf-line');
        canvas.text(165, y + 24, 'O');
        canvas.particle(particleX, y, 7);
        const direction = particleX > 165 ? -1 : 1;
        canvas.arrow(particleX, y - 16, particleX + direction * arrowLength, y - 16, { kind: 'acceleration', text: 'a' });
      }
      canvas.text(160, 226, 'bigger acceleration, further from O', { cls: 'small' });
    },
  }),

  amplitude: (() => {
    const graphX = (time) => 50 + 120 * time;
    const graphY = (displacement) => 115 - 60 * displacement;
    return termFigure({
      term: 'amplitude', height: 225,
      title: 'The amplitude of an oscillation',
      desc: 'A graph of displacement x against time t: a smooth wave that rises and falls evenly about a horizontal time axis through the centre. Dashed lines mark the highest and lowest displacements, and a dimension line labelled a shows the greatest distance from the centre, the amplitude.',
      draw: (canvas) => {
        canvas.arrow(50, 115, 300, 115, { kind: 'plain' });
        canvas.arrow(50, 195, 50, 25, { kind: 'plain' });
        canvas.text(298, 135, 't', { anchor: 'end' });
        canvas.text(60, 32, 'x', { anchor: 'start' });
        canvas.line(50, graphY(1), 290, graphY(1), 'tf-guide');
        canvas.line(50, graphY(-1), 290, graphY(-1), 'tf-guide');
        canvas.curve((time) => Math.cos(2 * Math.PI * time), 0, 2, graphX, graphY, { steps: 120 });
        canvas.dimension(70, 115, 70, graphY(1), 'a', { labelAt: [84, 90, 'start'] });
        canvas.text(160, 220, 'a = greatest distance from the centre', { cls: 'small' });
      },
    });
  })(),

  'centre-of-oscillation': termFigure({
    term: 'centre-of-oscillation', height: 225,
    title: 'The centre of oscillation',
    desc: 'A horizontal line along which a particle oscillates. Hollow dots at the two ends are labelled speed zero. A solid dot at the middle is the centre O, labelled speed greatest and acceleration zero, with a long dashed velocity arrow. A dimension line labelled a runs from O to the right-hand end.',
    draw: (canvas) => {
      canvas.line(40, 110, 280, 110, 'tf-line');
      canvas.mark(40, 110, 6);
      canvas.mark(280, 110, 6);
      canvas.particle(160, 110, 8);
      canvas.text(160, 135, 'O', { cls: 'alt' });
      canvas.arrow(160, 80, 250, 80, { kind: 'velocity', at: [160, 66, 'middle'], text: 'v greatest' });
      canvas.text(40, 140, 'speed zero', { anchor: 'start', cls: 'small' });
      canvas.text(280, 140, 'speed zero', { anchor: 'end', cls: 'small' });
      canvas.dimension(160, 168, 280, 168, 'a', { labelAt: [220, 190] });
      canvas.line(160, 146, 160, 174, 'tf-guide');
      canvas.line(280, 146, 280, 174, 'tf-guide');
      canvas.text(160, 212, 'acceleration zero at O', { cls: 'small' });
    },
  }),

  'period-of-oscillation': (() => {
    const graphX = (time) => 50 + 120 * time;
    const graphY = (displacement) => 125 - 55 * displacement;
    return termFigure({
      term: 'period-of-oscillation', height: 225,
      title: 'The period of an oscillation',
      desc: 'A graph of displacement against time: a smooth repeating wave. A dimension line above the wave runs from one peak to the next peak and is labelled T, the time for one complete oscillation.',
      draw: (canvas) => {
        canvas.arrow(50, 125, 300, 125, { kind: 'plain' });
        canvas.arrow(50, 195, 50, 25, { kind: 'plain' });
        canvas.text(298, 145, 't', { anchor: 'end' });
        canvas.text(60, 32, 'x', { anchor: 'start' });
        canvas.curve((time) => Math.cos(2 * Math.PI * time), 0, 2, graphX, graphY, { steps: 120 });
        canvas.line(graphX(0), graphY(1), graphX(0), 46, 'tf-guide');
        canvas.line(graphX(1), graphY(1), graphX(1), 46, 'tf-guide');
        canvas.line(graphX(2), graphY(1), graphX(2), 46, 'tf-guide');
        canvas.dimension(graphX(0), 50, graphX(1), 50, 'T', { labelAt: [graphX(0.5), 36] });
        canvas.dimension(graphX(1), 50, graphX(2), 50, 'T', { labelAt: [graphX(1.5), 36] });
        canvas.particle(graphX(0), graphY(1), 4);
        canvas.particle(graphX(1), graphY(1), 4);
        canvas.text(160, 220, 'one complete oscillation takes T', { cls: 'small' });
      },
    });
  })(),

  frequency: (() => {
    const graphX = (time) => 50 + 240 * time;
    const graphY = (displacement) => 115 - 55 * displacement;
    return termFigure({
      term: 'frequency', height: 225,
      title: 'Frequency: oscillations each second',
      desc: 'A graph of displacement against time showing three complete oscillations. A dimension line along the time axis is labelled one second and spans exactly those three oscillations, so the frequency is three oscillations each second.',
      draw: (canvas) => {
        canvas.arrow(50, 115, 304, 115, { kind: 'plain' });
        canvas.arrow(50, 190, 50, 25, { kind: 'plain' });
        canvas.text(60, 32, 'x', { anchor: 'start' });
        canvas.curve((time) => Math.cos(6 * Math.PI * time), 0, 1, graphX, graphY, { steps: 160 });
        canvas.line(graphX(0), 183, graphX(0), 196, 'tf-guide');
        canvas.line(graphX(1), 183, graphX(1), 196, 'tf-guide');
        canvas.dimension(graphX(0), 190, graphX(1), 190, '1 second', { labelAt: [graphX(0.5), 212] });
        canvas.text(160, 30, '3 complete oscillations', { cls: 'alt' });
      },
    });
  })(),

  'angular-frequency': termFigure({
    term: 'angular-frequency', height: 235,
    title: 'Angular frequency and the reference circle',
    desc: 'A circle with a horizontal diameter through its centre O. A point goes round the circle anticlockwise at angular speed omega, shown by a curved arrow, and has turned through the angle omega t from the right-hand end of the diameter. A dashed vertical line drops from the point to its shadow on the diameter, which is where the oscillating particle is.',
    draw: (canvas) => {
      const centre = [160, 112];
      canvas.circle(centre[0], centre[1], 76, 'tf-ring');
      canvas.line(centre[0] - 90, centre[1], centre[0] + 90, centre[1], 'tf-thin');
      const point = polar(centre[0], centre[1], 76, 50);
      canvas.line(centre[0], centre[1], point[0], point[1], 'tf-line');
      canvas.line(point[0], point[1], point[0], centre[1], 'tf-guide');
      canvas.angle(centre[0], centre[1], 28, 0, 50, '{omega}t', { labelRadius: 46 });
      canvas.turn(centre[0], centre[1], 92, 8, 46);
      canvas.text(centre[0] + 100, 62, '{omega}', { anchor: 'start', cls: 'alt' });
      canvas.particle(point[0], point[1], 6);
      canvas.mark(point[0], centre[1], 5);
      canvas.mark(centre[0], centre[1], 3);
      canvas.text(centre[0] - 10, centre[1] + 20, 'O', { anchor: 'end' });
      canvas.text(point[0], centre[1] + 24, 'shadow', { cls: 'small' });
      canvas.text(160, 224, 'the shadow oscillates; the point turns at {omega}', { cls: 'small' });
    },
  }),
};
