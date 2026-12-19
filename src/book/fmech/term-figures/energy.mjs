// Glossary diagrams for work, energy and power, variable forces, and the work and power of a vector force.
// Each key is a glossary term id (src/book/fmech/glossary/*.mjs); each picture is drawn with kit.mjs.
import { termFigure, polar } from './kit.mjs';

// A force-against-distance (or time) curve shared by the three variable-force pictures: F = 0.45 + 0.3 sin(1.1 x) + 0.05 x, for x from 0 to 4.
const variableForce = (x) => 0.45 + 0.3 * Math.sin(1.1 * x) + 0.05 * x;
const forceX = (x) => 50 + 62 * x;
const forceY = (force) => 185 - 110 * force;

/** The axes and curve of a variable force; `against` is the name of the horizontal axis. */
function drawForceCurve(canvas, against) {
  canvas.axes(50, 185, 300, 25, against, 'F');
  canvas.curve(variableForce, 0, 4, forceX, forceY, { steps: 80 });
}

/** The region under the force curve from x = from to x = to, as a hatched polygon with its outline. */
function drawAreaUnderForce(canvas, from, to) {
  const points = [[forceX(from), 185]];
  for (let step = 0; step <= 40; step += 1) {
    const x = from + ((to - from) * step) / 40;
    points.push([forceX(x), forceY(variableForce(x))]);
  }
  points.push([forceX(to), 185]);
  canvas.polygon(points, 'tf-plate');
  canvas.hatch(points);
  canvas.curve(variableForce, 0, 4, forceX, forceY, { steps: 80 });
  canvas.line(forceX(from), 185, forceX(from), forceY(variableForce(from)), 'tf-line');
  canvas.line(forceX(to), 185, forceX(to), forceY(variableForce(to)), 'tf-line');
}

const growth = (time) => 1 - Math.exp(-time);

export const FIGS = {
  'work-done': termFigure({
    term: 'work-done', height: 200,
    title: 'Work done by a force at an angle',
    desc: 'A block on the ground is pulled by a force F that points up and to the right at an angle theta above the horizontal. A dashed outline shows where the block has moved to, a distance d to the right. The part of the force along the movement, F cos theta, is marked below the ground.',
    draw: (canvas) => {
      canvas.ground(20, 300, 150);
      canvas.block(60, 100, 60, 50);
      canvas.rect(210, 100, 60, 50, 'tf-guide');
      const tip = polar(120, 125, 80, 30);
      canvas.arrow(120, 125, tip[0], tip[1], { kind: 'force', text: 'F' });
      canvas.line(120, 125, tip[0] + 4, 125, 'tf-guide');
      canvas.angle(120, 125, 40, 0, 30, '{theta}', { labelRadius: 56 });
      canvas.line(90, 150, 90, 176, 'tf-guide');
      canvas.line(240, 150, 240, 176, 'tf-guide');
      canvas.dimension(90, 176, 240, 176, 'd', { labelAt: [165, 195] });
    },
  }),

  joule: termFigure({
    term: 'joule', height: 200,
    title: 'One joule of work',
    desc: 'A block on the ground is pushed to the right by a force of 1 newton. A dashed outline shows the block after it has moved 1 metre in the direction of the force, which is dimensioned below. The work done is 1 joule.',
    draw: (canvas) => {
      canvas.ground(20, 300, 120);
      canvas.block(60, 80, 40, 40);
      canvas.rect(200, 80, 40, 40, 'tf-guide');
      canvas.arrow(100, 100, 172, 100, { kind: 'force', at: [140, 88, 'middle'], text: '1 N' });
      canvas.line(80, 120, 80, 146, 'tf-guide');
      canvas.line(220, 120, 220, 146, 'tf-guide');
      canvas.dimension(80, 146, 220, 146, '1 m', { labelAt: [150, 166] });
      canvas.text(160, 190, 'work done = 1 J', { cls: 'alt' });
    },
  }),

  'kinetic-energy': termFigure({
    term: 'kinetic-energy', height: 245,
    title: 'Kinetic energy grows with the square of the speed',
    desc: 'Two moving balls of the same mass. The left ball has a dashed velocity arrow labelled v, and below it is a short bar for its kinetic energy. The right ball has an arrow twice as long, labelled 2v, and below it is a bar four times as tall.',
    draw: (canvas) => {
      canvas.particle(70, 36, 9);
      canvas.arrow(70, 36, 120, 36, { kind: 'velocity', text: 'v' });
      canvas.particle(190, 36, 9);
      canvas.arrow(190, 36, 290, 36, { kind: 'velocity', text: '2v' });
      canvas.line(40, 205, 300, 205, 'tf-ground');
      canvas.rect(70, 175, 50, 30, 'tf-body');
      canvas.rect(210, 85, 50, 120, 'tf-body');
      canvas.text(95, 197, 'KE', { cls: 'small' });
      canvas.text(235, 150, 'KE', { cls: 'small' });
      canvas.text(95, 225, '{half}mv^2', { cls: 'alt' });
      canvas.text(235, 225, '{half}m(2v)^2', { cls: 'alt' });
      canvas.text(235, 78, '4 times', { cls: 'small' });
    },
  }),

  'work-energy-principle': termFigure({
    term: 'work-energy-principle', height: 215,
    title: 'The work-energy principle',
    desc: 'A block on the ground is shown at the start, moving right at speed u, and at the end, moving right faster at speed v, a distance d further on. A force F acts on the block in the direction of motion along the whole distance. A label says the work done by this force equals the change in kinetic energy.',
    draw: (canvas) => {
      canvas.ground(20, 300, 140);
      canvas.block(40, 100, 44, 40);
      canvas.block(210, 100, 44, 40);
      canvas.arrow(62, 80, 98, 80, { kind: 'velocity', text: 'u' });
      canvas.arrow(232, 80, 292, 80, { kind: 'velocity', text: 'v' });
      canvas.arrow(84, 120, 140, 120, { kind: 'force', text: 'F' });
      canvas.line(62, 140, 62, 166, 'tf-guide');
      canvas.line(232, 140, 232, 166, 'tf-guide');
      canvas.dimension(62, 166, 232, 166, 'd', { labelAt: [147, 186] });
      canvas.text(160, 208, 'work done by F = change in kinetic energy', { cls: 'small' });
    },
  }),

  'gravitational-potential-energy': termFigure({
    term: 'gravitational-potential-energy', height: 225,
    title: 'Gravitational potential energy',
    desc: 'A particle of mass m sits at a height h above a dashed horizontal line marked as the zero level. A dimension line shows the height h from the zero level up to the particle, and a weight arrow mg points down from the particle.',
    draw: (canvas) => {
      canvas.line(30, 185, 300, 185, 'tf-curve-dash');
      canvas.text(298, 205, 'zero level', { anchor: 'end', cls: 'small' });
      canvas.particle(190, 70, 9);
      canvas.text(204, 58, 'm', { anchor: 'start' });
      canvas.arrow(190, 70, 190, 130, { kind: 'force', at: [202, 130, 'start'], text: 'mg' });
      canvas.line(105, 70, 190, 70, 'tf-guide');
      canvas.dimension(105, 70, 105, 185, 'h', { labelAt: [92, 132, 'end'] });
      canvas.text(160, 24, 'GPE = m g h', { cls: 'alt' });
    },
  }),

  'mechanical-energy': termFigure({
    term: 'mechanical-energy', height: 245,
    title: 'Mechanical energy stays the same as a ball falls',
    desc: 'On the left a ball is drawn high up and again lower down, with a downward velocity arrow that is longer when it is lower. On the right are two stacked bars of energy for those two positions, hatched for gravitational potential energy and plain for kinetic energy. The first bar is mostly potential energy; the second is mostly kinetic energy; both bars are the same total height.',
    draw: (canvas) => {
      canvas.ground(20, 300, 210);
      canvas.line(60, 40, 60, 210, 'tf-guide');
      canvas.particle(60, 56, 8);
      canvas.arrow(86, 56, 86, 76, { kind: 'velocity' });
      canvas.particle(60, 150, 8);
      canvas.arrow(86, 150, 86, 196, { kind: 'velocity' });
      const barOne = [[140, 210], [190, 210], [190, 140], [140, 140]];
      canvas.polygon(barOne, 'tf-plate');
      canvas.hatch(barOne);
      canvas.rect(140, 100, 50, 40, 'tf-body');
      const barTwo = [[230, 210], [280, 210], [280, 190], [230, 190]];
      canvas.polygon(barTwo, 'tf-plate');
      canvas.hatch(barTwo, { gap: 7 });
      canvas.rect(230, 100, 50, 90, 'tf-body');
      canvas.line(120, 100, 296, 100, 'tf-guide');
      canvas.text(165, 124, 'KE', { cls: 'small' });
      canvas.text(255, 150, 'KE', { cls: 'small' });
      canvas.text(165, 178, 'PE', { cls: 'small' });
      canvas.text(165, 234, 'high up', { cls: 'small' });
      canvas.text(255, 234, 'lower down', { cls: 'small' });
      canvas.text(160, 18, 'hatched = potential energy (PE)', { cls: 'small' });
      canvas.text(160, 88, 'same total', { cls: 'alt' });
    },
  }),

  'conservative-force': (() => {
    const start = [60, 48];
    const finish = [250, 168];
    const wavy = [];
    for (let step = 0; step <= 60; step += 1) {
      const along = step / 60;
      wavy.push([start[0] + (finish[0] - start[0]) * along, start[1] + (finish[1] - start[1]) * along + 22 * Math.sin(3 * Math.PI * along)]);
    }
    return termFigure({
      term: 'conservative-force', height: 225,
      title: 'A conservative force: any path, the same work',
      desc: 'Two different paths join a point A at the upper left to a point B lower down at the right: a straight path, drawn solid, and a longer wavy path, drawn dashed. Dashed horizontal lines through A and B and a dimension line show the same drop in height, h, for both paths. A label says that the work done by the weight is the same on each.',
      draw: (canvas) => {
        canvas.line(start[0], start[1], finish[0], finish[1], 'tf-line');
        canvas.polyline(wavy, 'tf-curve-dash');
        canvas.line(start[0], start[1], 290, start[1], 'tf-guide');
        canvas.line(finish[0], finish[1], 290, finish[1], 'tf-guide');
        canvas.dimension(284, start[1], 284, finish[1], 'h', { labelAt: [272, 112, 'end'] });
        canvas.mark(start[0], start[1], 5);
        canvas.mark(finish[0], finish[1], 5);
        canvas.text(start[0] - 10, start[1] - 8, 'A', { anchor: 'end' });
        canvas.text(finish[0] + 4, finish[1] + 24, 'B', { anchor: 'start' });
        canvas.text(160, 215, 'work by the weight is the same on both', { cls: 'small' });
      },
    });
  })(),

  'zero-level': termFigure({
    term: 'zero-level', height: 240,
    title: 'The zero level for potential energy',
    desc: 'An upward arrow on the left is labelled up is positive. A dashed horizontal line is the zero level. A particle above it has a dimension line labelled h, a positive height. A particle below the line has a dimension line labelled minus h, a negative height.',
    draw: (canvas) => {
      canvas.arrow(36, 200, 36, 30, { kind: 'plain', at: [46, 40, 'start'], text: 'up is positive' });
      canvas.line(60, 120, 300, 120, 'tf-curve-dash');
      canvas.text(300, 140, 'zero level', { anchor: 'end', cls: 'small' });
      canvas.particle(150, 60, 8);
      canvas.dimension(120, 120, 120, 60, 'h', { labelAt: [108, 96, 'end'] });
      canvas.line(120, 60, 150, 60, 'tf-guide');
      canvas.particle(230, 190, 8);
      canvas.line(200, 190, 230, 190, 'tf-guide');
      canvas.dimension(200, 120, 200, 190, '-h', { labelAt: [188, 160, 'end'] });
      canvas.text(160, 232, 'GPE is zero on the line', { cls: 'small' });
    },
  }),

  power: termFigure({
    term: 'power', height: 225,
    title: 'Power is the rate of doing work',
    desc: 'A graph of work done against time: a straight sloping line from the origin. A right-angled triangle drawn under the line, with its horizontal side labelled time taken and its vertical side labelled work done, shows that the gradient of the line is the power.',
    draw: (canvas) => {
      canvas.axes(50, 185, 300, 25, 'time', 'work done');
      canvas.line(50, 185, 270, 65, 'tf-curve');
      const lineY = (x) => 185 - 0.5455 * (x - 50);
      canvas.polyline([[110, lineY(110)], [230, lineY(110)], [230, lineY(230)]], 'tf-line');
      canvas.line(110, lineY(110), 110, 185, 'tf-guide');
      canvas.line(230, lineY(230), 230, 185, 'tf-guide');
      canvas.text(170, lineY(110) + 20, 'time taken', { cls: 'small' });
      canvas.text(238, (lineY(110) + lineY(230)) / 2 + 5, 'work done', { anchor: 'start', cls: 'small' });
      canvas.text(160, 218, 'power = gradient', { cls: 'alt' });
    },
  }),

  'driving-force': termFigure({
    term: 'driving-force', height: 195,
    title: 'The driving force of a vehicle',
    desc: 'A car moving to the right along the ground, with a dashed velocity arrow v above it. A solid arrow F, the driving force, points forward from the front of the car, and a solid arrow D, the resistance, points backwards from the rear.',
    draw: (canvas) => {
      canvas.ground(20, 300, 150);
      canvas.rect(100, 92, 110, 38, 'tf-body');
      canvas.polygon([[122, 92], [136, 70], [184, 70], [198, 92]], 'tf-body');
      canvas.circle(125, 134, 14, 'tf-plate');
      canvas.circle(188, 134, 14, 'tf-plate');
      canvas.arrow(210, 111, 280, 111, { kind: 'force', text: 'F' });
      canvas.arrow(100, 111, 40, 111, { kind: 'force', text: 'D' });
      canvas.arrow(125, 40, 195, 40, { kind: 'velocity', text: 'v' });
      canvas.text(160, 188, 'F pushes it on, D holds it back', { cls: 'small' });
    },
  }),

  'greatest-speed': (() => {
    const graphX = (time) => 50 + 48 * time;
    const graphY = (speed) => 185 - 130 * speed;
    return termFigure({
      term: 'greatest-speed', height: 225,
      title: 'The greatest speed of a vehicle',
      desc: 'A graph of speed against time. The curve starts at the origin, rises quickly and then flattens out, getting closer and closer to a dashed horizontal line labelled greatest speed without crossing it. Along the flat part the acceleration is zero.',
      draw: (canvas) => {
        canvas.axes(50, 185, 300, 25, 'time', 'speed');
        canvas.line(50, graphY(1), 300, graphY(1), 'tf-curve-dash');
        canvas.text(296, graphY(1) - 8, 'greatest speed', { anchor: 'end', cls: 'small' });
        canvas.curve(growth, 0, 5, graphX, graphY, { steps: 80 });
        canvas.text(230, graphY(1) + 30, 'acceleration is zero', { cls: 'small' });
        canvas.text(160, 216, 'F = resistance here', { cls: 'alt' });
      },
    });
  })(),

  'terminal-speed': termFigure({
    term: 'terminal-speed', height: 225,
    title: 'Terminal speed',
    desc: 'A falling body drawn as a dot. A solid arrow W, its weight, points down from it, and a solid arrow R, the resistance, points up from it. The two arrows are the same length. A dashed arrow v beside it points down, showing that it is moving down at a steady speed.',
    draw: (canvas) => {
      canvas.particle(130, 112, 9);
      canvas.arrow(130, 112, 130, 182, { kind: 'force', at: [144, 186, 'start'], text: 'W' });
      canvas.arrow(130, 112, 130, 42, { kind: 'force', at: [144, 46, 'start'], text: 'R' });
      canvas.arrow(220, 80, 220, 150, { kind: 'velocity', at: [232, 120, 'start'], text: 'v' });
      canvas.text(160, 216, 'W = R, so the acceleration is zero', { cls: 'small' });
    },
  }),

  'resisted-motion': termFigure({
    term: 'resisted-motion', height: 180,
    title: 'Resisted motion',
    desc: 'A block moving to the right through air or water, with streaks of fluid drawn on its path. A dashed velocity arrow v points right above it, and a solid arrow R, the resistance, points left from its front face, against the motion.',
    draw: (canvas) => {
      for (const y of [84, 100, 116]) canvas.line(30, y, 110, y, 'tf-thin');
      canvas.block(130, 72, 70, 56);
      canvas.arrow(165, 50, 250, 50, { kind: 'velocity', text: 'v' });
      canvas.arrow(130, 100, 70, 100, { kind: 'force', at: [60, 80, 'end'], text: 'R' });
      canvas.text(160, 170, 'R depends on the speed', { cls: 'small' });
    },
  }),

  'resistance-proportional-to-speed': (() => {
    const graphX = (speed) => 50 + 200 * speed;
    const graphY = (resistance) => 190 - 110 * resistance;
    return termFigure({
      term: 'resistance-proportional-to-speed', height: 225,
      title: 'Resistance against speed',
      desc: 'A graph of resistance against speed. A straight solid line from the origin, labelled kv, shows a resistance proportional to the speed. A dashed curve from the origin, labelled kv squared, starts below the line, crosses it and then rises much more steeply.',
      draw: (canvas) => {
        canvas.axes(50, 190, 300, 25, 'speed v', 'R');
        canvas.curve((speed) => speed, 0, 1.1, graphX, graphY, { steps: 2 });
        canvas.curve((speed) => speed * speed, 0, 1.1, graphX, graphY, { cls: 'tf-curve-dash' });
        canvas.text(graphX(1.1) + 6, graphY(1.1) + 14, 'kv', { anchor: 'start', cls: 'alt' });
        canvas.text(graphX(1.1) + 6, graphY(1.21) - 2, 'kv^2', { anchor: 'start' });
      },
    });
  })(),

  'variable-force': termFigure({
    term: 'variable-force', height: 225,
    title: 'A variable force',
    desc: 'A graph of a force F against the distance x. The curve wobbles up and down rather than staying flat. Two dashed vertical lines at different distances reach the curve at different heights, labelled F one and F two, to show the force has changed.',
    draw: (canvas) => {
      drawForceCurve(canvas, 'x');
      for (const [x, name] of [[0.9, 'F_1'], [3.1, 'F_2']]) {
        canvas.line(forceX(x), 185, forceX(x), forceY(variableForce(x)), 'tf-guide');
        canvas.line(50, forceY(variableForce(x)), forceX(x), forceY(variableForce(x)), 'tf-guide');
        canvas.particle(forceX(x), forceY(variableForce(x)), 4);
        canvas.text(42, forceY(variableForce(x)) + 5, name, { anchor: 'end' });
      }
      canvas.text(160, 218, 'the force is different at different x', { cls: 'small' });
    },
  }),

  'work-done-by-a-variable-force': termFigure({
    term: 'work-done-by-a-variable-force', height: 236,
    title: 'Work done by a variable force',
    desc: 'A graph of a force F against the distance x with a wobbling curve. The region under the curve between two distances, x one and x two, is hatched with diagonal lines and labelled as the work done.',
    draw: (canvas) => {
      drawAreaUnderForce(canvas, 0.7, 3.3);
      drawForceAxes(canvas, 'x');
      canvas.text(forceX(0.7), 204, 'x_1');
      canvas.text(forceX(3.3), 204, 'x_2');
      canvas.text(forceX(2), 150, 'work done', { cls: 'alt' });
      canvas.text(160, 230, 'work = area = {integral}F dx', { cls: 'small' });
    },
  }),

  'impulse-of-a-variable-force': termFigure({
    term: 'impulse-of-a-variable-force', height: 236,
    title: 'Impulse of a variable force',
    desc: 'A graph of a force F against time t with a wobbling curve. The region under the curve between two times, t one and t two, is hatched with diagonal lines and labelled as the impulse.',
    draw: (canvas) => {
      drawAreaUnderForce(canvas, 0.7, 3.3);
      drawForceAxes(canvas, 't');
      canvas.text(forceX(0.7), 204, 't_1');
      canvas.text(forceX(3.3), 204, 't_2');
      canvas.text(forceX(2), 150, 'impulse', { cls: 'alt' });
      canvas.text(160, 230, 'impulse = area = {integral}F dt', { cls: 'small' });
    },
  }),

  'elastic-potential-energy': termFigure({
    term: 'elastic-potential-energy', height: 238,
    title: 'Elastic potential energy',
    desc: 'A graph of the tension in a stretched string against its extension: a straight line through the origin. The triangle under the line from zero extension up to an extension x is hatched, and a label says its area is the energy stored.',
    draw: (canvas) => {
      canvas.axes(50, 185, 300, 25, 'extension', 'tension');
      const triangle = [[50, 185], [210, 185], [210, 85]];
      canvas.polygon(triangle, 'tf-plate');
      canvas.hatch(triangle);
      canvas.line(50, 185, 250, 60, 'tf-curve');
      canvas.line(210, 185, 210, 85, 'tf-line');
      canvas.text(210, 204, 'x');
      canvas.text(202, 135, 'T', { anchor: 'end' });
      canvas.text(160, 232, 'hatched area = energy stored', { cls: 'alt' });
    },
  }),

  'work-as-a-scalar-product': termFigure({
    term: 'work-as-a-scalar-product', height: 215,
    title: 'Work as a scalar product',
    desc: 'Two vectors drawn from the same point: a displacement d pointing right, and a force F pointing up and to the right at an angle theta to it. A dashed line from the tip of F drops to the line of d, and a dimension line below shows the part of F along d, F cos theta.',
    draw: (canvas) => {
      const tip = polar(60, 140, 120, 40);
      canvas.arrow(60, 140, 260, 140, { kind: 'vector', text: 'd' });
      canvas.arrow(60, 140, tip[0], tip[1], { kind: 'force', text: 'F' });
      canvas.angle(60, 140, 40, 0, 40, '{theta}', { labelRadius: 56 });
      canvas.line(tip[0], tip[1], tip[0], 140, 'tf-guide');
      canvas.line(60, 140, 60, 166, 'tf-guide');
      canvas.line(tip[0], 140, tip[0], 166, 'tf-guide');
      canvas.dimension(60, 166, tip[0], 166, 'F cos {theta}', { labelAt: [(60 + tip[0]) / 2, 186] });
      canvas.text(160, 208, 'F{dot}d = F d cos {theta}', { cls: 'alt' });
    },
  }),

  'displacement-vector': termFigure({
    term: 'displacement-vector', height: 215,
    title: 'A displacement vector',
    desc: 'A body travels from a start point A to an end point B along a curved dashed path that bows upwards. A solid arrow drawn straight from A to B is the displacement vector, whatever the path.',
    draw: (canvas) => {
      const a = [60, 150];
      const b = [260, 110];
      canvas.path('M60,150 Q100,20 260,110', 'tf-curve-dash');
      canvas.arrow(a[0], a[1], b[0] - 4, b[1] + 0.8, { kind: 'vector' });
      canvas.mark(a[0], a[1], 5);
      canvas.mark(b[0], b[1], 5);
      canvas.text(a[0], a[1] + 24, 'A');
      canvas.text(b[0], b[1] + 24, 'B');
      canvas.text(150, 66, 'path', { cls: 'small' });
      canvas.text(160, 148, 'displacement', { cls: 'alt' });
      canvas.text(160, 205, 'straight from start to end, whatever the path', { cls: 'small' });
    },
  }),

  'power-as-a-scalar-product': termFigure({
    term: 'power-as-a-scalar-product', height: 215,
    title: 'Power as a scalar product',
    desc: 'A block on the ground moving to the right with a dashed velocity arrow v. A solid force arrow F points up and to the right from the block at an angle theta to the direction of motion, and a dashed vertical line from its tip reaches the line of the velocity.',
    draw: (canvas) => {
      canvas.ground(20, 300, 160);
      canvas.block(60, 112, 60, 48);
      const tip = polar(120, 136, 110, 35);
      canvas.arrow(120, 136, 270, 136, { kind: 'velocity', text: 'v' });
      canvas.arrow(120, 136, tip[0], tip[1], { kind: 'force', text: 'F' });
      canvas.angle(120, 136, 44, 0, 35, '{theta}', { labelRadius: 62 });
      canvas.line(tip[0], tip[1], tip[0], 136, 'tf-guide');
      canvas.text(160, 200, 'P = F{dot}v = F v cos {theta}', { cls: 'alt' });
    },
  }),
};

/** The axes drawn again after a hatched region, so the region's edge never covers them. */
function drawForceAxes(canvas, against) {
  canvas.axes(50, 185, 300, 25, against, 'F');
}
