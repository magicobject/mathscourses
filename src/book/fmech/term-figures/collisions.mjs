// Glossary diagrams for momentum, impulse, collisions on a line (restitution, successive collisions) and oblique impacts.
// Each key is a glossary term id (src/book/fmech/glossary/*.mjs); each picture is drawn with kit.mjs.
import { termFigure, polar } from './kit.mjs';

/** A ball with its name inside: a circle in the strand tint. */
function ball(canvas, x, y, radius, name = '') {
  canvas.circle(x, y, radius, 'tf-body');
  if (name) canvas.text(x, y + 5, name, { cls: 'small' });
}

/** The row label ("before", "after") at the left edge. */
function rowLabel(canvas, y, text) {
  canvas.text(8, y + 5, text, { anchor: 'start', cls: 'small' });
}

/** A ball meeting a flat surface (the line y = 165) at angle alpha, and bouncing off at angle beta; the arrows and angles chosen by `show`. */
function drawBounce(canvas, { components = null, angles = 'alpha', labelArrows = true } = {}) {
  const surfaceY = 165;
  const impact = [160, surfaceY];
  const alpha = 40;
  const beta = (Math.atan(0.6 * Math.tan((alpha * Math.PI) / 180)) * 180) / Math.PI;
  const start = polar(impact[0], impact[1], 108, 180 - alpha);
  const rebound = polar(impact[0], impact[1], 92, beta);
  canvas.ground(20, 300, surfaceY);
  canvas.arrow(start[0], start[1], impact[0] - 3, impact[1] - 2, { kind: 'velocity', at: labelArrows ? [start[0] - 6, start[1] + 4, 'end'] : null, text: labelArrows ? 'u' : null });
  canvas.arrow(impact[0], impact[1], rebound[0], rebound[1], { kind: 'velocity', at: labelArrows ? [rebound[0] + 8, rebound[1] + 4, 'start'] : null, text: labelArrows ? 'v' : null });
  if (components === 'along') {
    canvas.line(start[0], start[1], start[0], surfaceY, 'tf-guide');
    canvas.arrow(start[0], surfaceY - 8, impact[0] - 6, surfaceY - 8, { kind: 'vector', at: [start[0] - 8, surfaceY - 14, 'end'], text: 'u cos {alpha}' });
  } else if (components === 'across') {
    canvas.line(start[0], surfaceY, impact[0], surfaceY, 'tf-guide');
    canvas.arrow(start[0], start[1] + 4, start[0], surfaceY - 4, { kind: 'vector', at: [start[0] - 10, (start[1] + surfaceY) / 2 + 5, 'end'], text: 'u sin {alpha}' });
  }
  if (angles === 'alpha' || angles === 'both') canvas.angle(impact[0], impact[1], 42, 180 - alpha, 180, '{alpha}', { labelRadius: 58 });
  if (angles === 'both') canvas.angle(impact[0], impact[1], 42, 0, beta, '{beta}', { labelRadius: 58 });
}

export const FIGS = {
  momentum: termFigure({
    term: 'momentum', height: 200,
    title: 'Momentum has a direction',
    desc: 'A positive direction arrow points right at the top. A ball in the upper row moves right with a dashed velocity arrow v, and its momentum m v is positive. A ball in the lower row moves left with a dashed velocity arrow v, and its momentum is negative.',
    draw: (canvas) => {
      canvas.arrow(30, 26, 100, 26, { kind: 'plain', at: [110, 31, 'start'], text: 'positive' });
      ball(canvas, 70, 84, 14, 'm');
      canvas.arrow(84, 84, 154, 84, { kind: 'velocity', text: 'v' });
      canvas.text(196, 89, 'momentum m v', { anchor: 'start' });
      ball(canvas, 250, 154, 14, 'm');
      canvas.arrow(236, 154, 166, 154, { kind: 'velocity', at: [158, 159, 'end'], text: 'v' });
      canvas.text(8, 189, 'moving left: the momentum is negative', { anchor: 'start', cls: 'small' });
    },
  }),

  impulse: termFigure({
    term: 'impulse', height: 225,
    title: 'Impulse of a constant force',
    desc: 'A graph of a constant force F against time. The force is a horizontal line, so the region under it from time zero to time t is a rectangle, hatched with diagonal lines. Its height is F and its width is t, so its area, the impulse, is F times t.',
    draw: (canvas) => {
      canvas.axes(50, 185, 300, 25, 'time', 'force');
      const rectangle = [[50, 185], [220, 185], [220, 85], [50, 85]];
      canvas.polygon(rectangle, 'tf-plate');
      canvas.hatch(rectangle);
      canvas.line(50, 85, 220, 85, 'tf-curve');
      canvas.line(220, 85, 220, 185, 'tf-line');
      canvas.text(42, 90, 'F', { anchor: 'end' });
      canvas.text(220, 204, 't');
      canvas.text(160, 222, 'impulse = F t = area', { cls: 'alt' });
    },
  }),

  'impulse-momentum-principle': termFigure({
    term: 'impulse-momentum-principle', height: 235,
    title: 'The impulse-momentum principle',
    desc: 'Three rows of arrows along one line. The top row has a ball and an arrow for its momentum before, m u. The middle row has an arrow for the impulse I that starts where the first arrow ends. The bottom row has a ball and a longer arrow for its momentum after, m v, which is as long as the other two put end to end.',
    draw: (canvas) => {
      canvas.text(8, 27, 'before', { anchor: 'start', cls: 'small' });
      ball(canvas, 70, 50, 11);
      canvas.arrow(70, 50, 150, 50, { kind: 'vector', at: [160, 55, 'start'], text: 'm u' });
      canvas.text(8, 102, 'impulse', { anchor: 'start', cls: 'small' });
      canvas.arrow(150, 120, 220, 120, { kind: 'force', at: [230, 125, 'start'], text: 'I' });
      canvas.text(8, 162, 'after', { anchor: 'start', cls: 'small' });
      ball(canvas, 70, 190, 11);
      canvas.arrow(70, 190, 220, 190, { kind: 'vector', at: [230, 195, 'start'], text: 'm v' });
      canvas.line(150, 50, 150, 120, 'tf-guide');
      canvas.line(220, 120, 220, 190, 'tf-guide');
      canvas.text(160, 229, 'I = m v - m u', { cls: 'alt' });
    },
  }),

  'vector-impulse': termFigure({
    term: 'vector-impulse', height: 225,
    title: 'Vector impulse: a momentum triangle',
    desc: 'A triangle of vectors. A momentum arrow m u runs from the lower left. From its tip the impulse arrow I runs up and to the right. Together they reach the same point as the momentum arrow m v drawn straight from the start, so m u plus I equals m v.',
    draw: (canvas) => {
      const start = [50, 190];
      const first = [170, 150];
      const last = [200, 70];
      canvas.arrow(start[0], start[1], first[0], first[1], { kind: 'vector', at: [110, 190, 'middle'], text: 'm u' });
      canvas.arrow(first[0], first[1], last[0], last[1], { kind: 'force', at: [first[0] + 18, 118, 'start'], text: 'I' });
      canvas.arrow(start[0], start[1], last[0] - 3, last[1] + 8, { kind: 'vector', at: [102, 106, 'end'], text: 'm v' });
      canvas.text(160, 220, 'm u + I = m v', { cls: 'alt' });
    },
  }),

  'component-form': termFigure({
    term: 'component-form', height: 232,
    title: 'A vector in component form',
    desc: 'Two axes from an origin, with unit vectors i pointing right and j pointing up, each one box long. A vector is drawn from the origin up and to the right. Dimension lines show that it goes three units in the i direction and two in the j direction, so it is three i plus two j.',
    draw: (canvas) => {
      const origin = [50, 150];
      canvas.arrow(origin[0], origin[1], origin[0] + 40, origin[1], { kind: 'plain', at: [origin[0] + 20, origin[1] + 20, 'middle'], text: 'i' });
      canvas.arrow(origin[0], origin[1], origin[0], origin[1] - 40, { kind: 'plain', at: [origin[0] - 12, origin[1] - 30, 'end'], text: 'j' });
      const tip = [origin[0] + 120, origin[1] - 80];
      canvas.arrow(origin[0], origin[1], tip[0], tip[1], { kind: 'vector' });
      canvas.line(tip[0], tip[1], tip[0], origin[1], 'tf-guide');
      canvas.line(origin[0], tip[1], tip[0], tip[1], 'tf-guide');
      canvas.dimension(origin[0], origin[1] + 40, tip[0], origin[1] + 40, '3i', { labelAt: [(origin[0] + tip[0]) / 2, origin[1] + 62] });
      canvas.dimension(tip[0] + 26, origin[1], tip[0] + 26, tip[1], '2j', { labelAt: [tip[0] + 40, (origin[1] + tip[1]) / 2 + 5, 'start'] });
      canvas.text(tip[0] + 10, tip[1] - 8, '3i + 2j', { anchor: 'start', cls: 'alt' });
    },
  }),

  'angle-turned-through': termFigure({
    term: 'angle-turned-through', height: 215,
    title: 'The angle turned through',
    desc: 'Two dashed velocity arrows drawn from the same point: the velocity before, u, pointing to the right and slightly up, and the velocity after, v, pointing up and to the left. An arc between them is labelled theta, the angle the direction turned through.',
    draw: (canvas) => {
      const origin = [110, 170];
      const before = polar(origin[0], origin[1], 150, 15);
      const after = polar(origin[0], origin[1], 125, 110);
      canvas.arrow(origin[0], origin[1], before[0], before[1], { kind: 'velocity', text: 'u' });
      canvas.arrow(origin[0], origin[1], after[0], after[1], { kind: 'velocity', text: 'v' });
      canvas.angle(origin[0], origin[1], 50, 15, 110, '{theta}', { labelRadius: 70 });
      canvas.text(160, 208, 'the angle between the two directions', { cls: 'small' });
    },
  }),

  'conservation-of-momentum': termFigure({
    term: 'conservation-of-momentum', height: 235,
    title: 'Conservation of momentum in a collision',
    desc: 'Two rows. In the before row, ball A moves right with velocity u one and ball B moves left with velocity u two. In the after row they have bounced apart, A moving left with velocity v one and B moving right with velocity v two. A positive direction arrow points right at the top.',
    draw: (canvas) => {
      canvas.arrow(120, 22, 190, 22, { kind: 'plain', at: [198, 27, 'start'], text: 'positive' });
      rowLabel(canvas, 62, 'before');
      ball(canvas, 100, 90, 18, 'A');
      canvas.arrow(118, 90, 168, 90, { kind: 'velocity', at: [143, 72, 'middle'], text: 'u_1' });
      ball(canvas, 250, 90, 14, 'B');
      canvas.arrow(236, 90, 196, 90, { kind: 'velocity', at: [216, 72, 'middle'], text: 'u_2' });
      rowLabel(canvas, 134, 'after');
      ball(canvas, 100, 160, 18, 'A');
      canvas.arrow(82, 160, 40, 160, { kind: 'velocity', at: [61, 142, 'middle'], text: 'v_1' });
      ball(canvas, 220, 160, 14, 'B');
      canvas.arrow(234, 160, 294, 160, { kind: 'velocity', at: [264, 142, 'middle'], text: 'v_2' });
      canvas.text(160, 220, 'm_1 u_1 + m_2 u_2 = m_1 v_1 + m_2 v_2', { cls: 'small' });
    },
  }),

  coalesce: termFigure({
    term: 'coalesce', height: 215,
    title: 'Two particles coalesce',
    desc: 'Two rows. In the before row two particles of masses m one and m two move towards each other with velocities u one and u two. In the after row they have joined into one larger ball of mass m one plus m two, moving right with one velocity v.',
    draw: (canvas) => {
      rowLabel(canvas, 52, 'before');
      ball(canvas, 90, 80, 18, 'm_1');
      canvas.arrow(108, 80, 158, 80, { kind: 'velocity', at: [133, 62, 'middle'], text: 'u_1' });
      ball(canvas, 250, 80, 14, 'm_2');
      canvas.arrow(236, 80, 196, 80, { kind: 'velocity', at: [216, 62, 'middle'], text: 'u_2' });
      rowLabel(canvas, 134, 'after');
      canvas.circle(120, 160, 30, 'tf-body');
      canvas.text(120, 165, 'm_1 + m_2', { cls: 'small' });
      canvas.arrow(150, 160, 230, 160, { kind: 'velocity', at: [190, 142, 'middle'], text: 'v' });
      canvas.text(160, 207, 'they move on together', { cls: 'small' });
    },
  }),

  recoil: termFigure({
    term: 'recoil', height: 225,
    title: 'Recoil of a gun',
    desc: 'Two rows. In the before row a gun and its shell are together at rest. In the after row the shell flies off to the right with a long dashed velocity arrow v, and the gun moves left with a short dashed arrow V, because the total momentum was zero.',
    draw: (canvas) => {
      rowLabel(canvas, 50, 'before');
      canvas.block(120, 60, 70, 34, 'gun');
      canvas.circle(194, 77, 6, 'tf-particle');
      canvas.text(215, 82, 'at rest', { anchor: 'start', cls: 'small' });
      rowLabel(canvas, 134, 'after');
      canvas.block(120, 150, 70, 34, 'gun');
      canvas.arrow(120, 167, 70, 167, { kind: 'velocity', at: [95, 150, 'middle'], text: 'V' });
      canvas.circle(214, 167, 6, 'tf-particle');
      canvas.arrow(222, 167, 296, 167, { kind: 'velocity', at: [259, 150, 'middle'], text: 'v' });
      canvas.text(160, 216, 'momentum before = 0, so after = 0', { cls: 'small' });
    },
  }),

  'impulsive-tension': termFigure({
    term: 'impulsive-tension', height: 230,
    title: 'An impulsive tension',
    desc: 'Two rows. In the upper row two particles are joined by a loose, sagging string, and the right-hand particle moves away with a dashed velocity arrow. In the lower row the string has just jerked tight and is straight. Two equal solid arrows labelled J, one on each particle, point towards each other along the string.',
    draw: (canvas) => {
      rowLabel(canvas, 30, 'string slack');
      canvas.particle(80, 70, 8);
      canvas.particle(200, 70, 8);
      canvas.path('M88,70 Q140,112 192,70', 'tf-thin');
      canvas.arrow(200, 70, 270, 70, { kind: 'velocity', at: [276, 75, 'start'], text: 'v' });
      rowLabel(canvas, 120, 'jerked tight');
      canvas.particle(80, 170, 8);
      canvas.particle(240, 170, 8);
      canvas.line(88, 170, 232, 170, 'tf-line');
      canvas.arrow(80, 170, 136, 170, { kind: 'force', at: [112, 156, 'middle'], text: 'J' });
      canvas.arrow(240, 170, 184, 170, { kind: 'force', at: [208, 156, 'middle'], text: 'J' });
      canvas.text(160, 222, 'equal and opposite, along the string', { cls: 'small' });
    },
  }),

  'line-of-centres': (() => {
    const a = [112, 130];
    const directionDegrees = 22;
    const radiusA = 46;
    const radiusB = 34;
    const b = polar(a[0], a[1], radiusA + radiusB, directionDegrees);
    const contact = polar(a[0], a[1], radiusA, directionDegrees);
    const lineStart = polar(a[0], a[1], 64, directionDegrees + 180);
    const lineEnd = polar(b[0], b[1], 56, directionDegrees);
    const tangentEnds = [polar(contact[0], contact[1], 62, directionDegrees + 90), polar(contact[0], contact[1], 62, directionDegrees - 90)];
    return termFigure({
      term: 'line-of-centres', height: 240,
      title: 'The line of centres of two spheres',
      desc: 'Two smooth spheres touching, drawn from the side. A highlighted straight line passes through both centres and the point where they touch: the line of centres. A dashed line at right angles to it through the point of contact is the common tangent.',
      draw: (canvas) => {
        canvas.circle(a[0], a[1], radiusA, 'tf-body');
        canvas.circle(b[0], b[1], radiusB, 'tf-body');
        canvas.line(tangentEnds[0][0], tangentEnds[0][1], tangentEnds[1][0], tangentEnds[1][1], 'tf-guide');
        canvas.line(lineStart[0], lineStart[1], lineEnd[0], lineEnd[1], 'tf-curve');
        canvas.mark(a[0], a[1], 3.5);
        canvas.mark(b[0], b[1], 3.5);
        canvas.particle(contact[0], contact[1], 4);
        canvas.text(lineStart[0] - 6, lineStart[1] + 24, 'line of centres', { anchor: 'start', cls: 'alt' });
        canvas.text(tangentEnds[1][0] + 8, tangentEnds[1][1] + 16, 'common tangent', { anchor: 'start', cls: 'small' });
        canvas.text(160, 214, 'a smooth push acts only', { cls: 'small' });
        canvas.text(160, 232, 'along the line of centres', { cls: 'small' });
      },
    });
  })(),

  'angle-of-deflection': (() => {
    const impact = [150, 130];
    const before = polar(impact[0], impact[1], 120, 200);
    const straightOn = polar(impact[0], impact[1], 110, 20);
    const after = polar(impact[0], impact[1], 118, 70);
    return termFigure({
      term: 'angle-of-deflection', height: 215,
      title: 'The angle of deflection',
      desc: 'A body arrives along a dashed velocity arrow from the lower left to an impact point, and leaves along a second dashed velocity arrow turned upwards. A dotted line continues the first direction straight on past the impact point, and an arc between that line and the new direction is labelled theta, the angle of deflection.',
      draw: (canvas) => {
        canvas.arrow(before[0], before[1], impact[0] - 2, impact[1] + 1, { kind: 'velocity', at: [before[0] + 4, before[1] - 14, 'start'], text: 'before' });
        canvas.line(impact[0], impact[1], straightOn[0], straightOn[1], 'tf-guide');
        canvas.arrow(impact[0], impact[1], after[0], after[1], { kind: 'velocity', at: [after[0] + 8, after[1] + 6, 'start'], text: 'after' });
        canvas.angle(impact[0], impact[1], 56, 20, 70, '{theta}', { labelRadius: 76 });
        canvas.particle(impact[0], impact[1], 6);
      },
    });
  })(),

  'oblique-impact': termFigure({
    term: 'oblique-impact', height: 205,
    title: 'An oblique impact with a surface',
    desc: 'A ball arrives at a flat surface at an angle alpha to it, along a dashed velocity arrow from the upper left, and leaves at a smaller angle beta along a second dashed arrow towards the upper right. It does not meet the surface square on.',
    draw: (canvas) => { drawBounce(canvas, { angles: 'both' }); },
  }),

  'component-along-the-surface': termFigure({
    term: 'component-along-the-surface', height: 205,
    title: 'The component along the surface',
    desc: 'A ball arrives at a flat surface at an angle alpha along a dashed velocity arrow. A dashed vertical line drops from the start of the arrow to the surface, and a highlighted arrow along the surface, from that foot to the impact point, is the part of the velocity along the surface, u cos alpha.',
    draw: (canvas) => { drawBounce(canvas, { components: 'along' }); },
  }),

  'component-perpendicular-to-the-surface': termFigure({
    term: 'component-perpendicular-to-the-surface', height: 205,
    title: 'The component perpendicular to the surface',
    desc: 'A ball arrives at a flat surface at an angle alpha along a dashed velocity arrow. A dashed horizontal line runs along the surface from below the start of the arrow to the impact point, and a highlighted vertical arrow from the start of the arrow down to the surface is the part of the velocity into the surface, u sin alpha.',
    draw: (canvas) => { drawBounce(canvas, { components: 'across' }); },
  }),

  'angle-of-rebound': termFigure({
    term: 'angle-of-rebound', height: 205,
    title: 'The angle of rebound',
    desc: 'A ball arrives at a flat surface along a dashed velocity arrow at an angle alpha to the surface, and leaves along a second dashed arrow at a smaller angle beta to the surface. Both angles are measured from the surface.',
    draw: (canvas) => { drawBounce(canvas, { angles: 'both' }); },
  }),

  'direct-impact': termFigure({
    term: 'direct-impact', height: 245,
    title: 'A direct impact',
    desc: 'Two rows of motion along a single straight horizontal line that runs through the centres of everything. In the upper row two balls move towards each other on the line. In the lower row a ball moves along the line towards a wall and hits it square on.',
    draw: (canvas) => {
      canvas.line(20, 62, 300, 62, 'tf-thin');
      ball(canvas, 90, 62, 16, 'A');
      canvas.arrow(106, 62, 156, 62, { kind: 'velocity', at: [130, 36, 'middle'], text: 'u_1' });
      ball(canvas, 240, 62, 16, 'B');
      canvas.arrow(224, 62, 184, 62, { kind: 'velocity', at: [204, 36, 'middle'], text: 'u_2' });
      canvas.text(160, 100, 'both move along the line joining their centres', { cls: 'small' });
      canvas.line(20, 168, 280, 168, 'tf-thin');
      ball(canvas, 130, 168, 16, 'P');
      canvas.arrow(146, 168, 206, 168, { kind: 'velocity', at: [178, 142, 'middle'], text: 'u' });
      canvas.wall(280, 130, 208, 'right');
      canvas.text(160, 232, 'a wall hit square on is a direct impact too', { cls: 'small' });
    },
  }),

  'speed-of-approach': termFigure({
    term: 'speed-of-approach', height: 215,
    title: 'Speed of approach',
    desc: 'Two balls move to the right along a line. The rear ball A has a long dashed velocity arrow u one and the front ball B has a shorter one, u two, so the gap between them, shown by a dimension line, is closing.',
    draw: (canvas) => {
      ball(canvas, 70, 80, 18, 'A');
      canvas.arrow(88, 80, 168, 80, { kind: 'velocity', at: [128, 52, 'middle'], text: 'u_1' });
      ball(canvas, 200, 80, 18, 'B');
      canvas.arrow(218, 80, 262, 80, { kind: 'velocity', at: [244, 52, 'middle'], text: 'u_2' });
      canvas.line(88, 100, 88, 128, 'tf-guide');
      canvas.line(182, 100, 182, 128, 'tf-guide');
      canvas.dimension(88, 128, 182, 128, 'gap', { labelAt: [135, 150] });
      canvas.text(160, 200, 'the gap closes at u_1 - u_2', { cls: 'alt' });
    },
  }),

  'speed-of-separation': termFigure({
    term: 'speed-of-separation', height: 215,
    title: 'Speed of separation',
    desc: 'After a collision two balls move to the right along a line. The rear ball A has a short dashed velocity arrow v one and the front ball B has a longer one, v two, so the gap between them, shown by a dimension line, is opening.',
    draw: (canvas) => {
      ball(canvas, 70, 80, 18, 'A');
      canvas.arrow(88, 80, 128, 80, { kind: 'velocity', at: [108, 52, 'middle'], text: 'v_1' });
      ball(canvas, 160, 80, 18, 'B');
      canvas.arrow(178, 80, 268, 80, { kind: 'velocity', at: [226, 52, 'middle'], text: 'v_2' });
      canvas.line(88, 100, 88, 128, 'tf-guide');
      canvas.line(142, 100, 142, 128, 'tf-guide');
      canvas.dimension(88, 128, 142, 128, 'gap', { labelAt: [115, 150] });
      canvas.text(160, 200, 'the gap opens at v_2 - v_1', { cls: 'alt' });
    },
  }),

  'coefficient-of-restitution': termFigure({
    term: 'coefficient-of-restitution', height: 225,
    title: 'The coefficient of restitution',
    desc: 'Two rows with a wall on the right. In the before row a ball moves towards the wall with a long dashed arrow u. In the after row the ball moves away from the wall with a shorter dashed arrow, e u. The ratio of the two speeds is e.',
    draw: (canvas) => {
      canvas.wall(290, 20, 190, 'right');
      rowLabel(canvas, 40, 'before');
      ball(canvas, 70, 70, 14);
      canvas.arrow(84, 70, 262, 70, { kind: 'velocity', at: [176, 46, 'middle'], text: 'u' });
      rowLabel(canvas, 118, 'after');
      ball(canvas, 262, 150, 14);
      canvas.arrow(248, 150, 140, 150, { kind: 'velocity', at: [194, 126, 'middle'], text: 'e u' });
      canvas.text(150, 214, 'e = speed away / speed towards', { cls: 'alt' });
    },
  }),

  'perfectly-elastic': termFigure({
    term: 'perfectly-elastic', height: 235,
    title: 'A perfectly elastic collision',
    desc: 'A ball is dropped from a height, shown by a dashed line, and falls to the floor along a dashed arrow. It bounces back up along an arrow of the same length and returns to exactly the height it started from, marked by a hollow dot on the dashed line.',
    draw: (canvas) => {
      canvas.ground(20, 300, 200);
      canvas.line(40, 40, 290, 40, 'tf-guide');
      canvas.text(292, 32, 'start height', { anchor: 'end', cls: 'small' });
      canvas.particle(100, 40, 8);
      canvas.arrow(100, 48, 100, 188, { kind: 'velocity' });
      canvas.arrow(190, 192, 190, 52, { kind: 'velocity' });
      canvas.mark(190, 40, 8);
      canvas.text(160, 226, 'e = 1: it rises back to the same height', { cls: 'small' });
    },
  }),

  inelastic: termFigure({
    term: 'inelastic', height: 240,
    title: 'An inelastic collision',
    desc: 'A ball is dropped from a height, shown by a dashed line, falls to the floor along a long dashed arrow and bounces up along a much shorter arrow, reaching only a low height marked by a hollow dot. A second ball on the right rests on the floor and does not bounce at all.',
    draw: (canvas) => {
      canvas.ground(20, 300, 200);
      canvas.line(30, 40, 230, 40, 'tf-guide');
      canvas.text(232, 32, 'start height', { anchor: 'end', cls: 'small' });
      canvas.particle(80, 40, 8);
      canvas.arrow(80, 48, 80, 188, { kind: 'velocity' });
      canvas.arrow(150, 192, 150, 136, { kind: 'velocity' });
      canvas.mark(150, 124, 8);
      canvas.text(150, 114, 'lower', { cls: 'small' });
      canvas.circle(256, 188, 12, 'tf-body');
      canvas.text(256, 148, 'e = 0:', { cls: 'small' });
      canvas.text(256, 170, 'no bounce', { cls: 'small' });
      canvas.text(160, 232, 'e < 1: kinetic energy is lost', { cls: 'small' });
    },
  }),

  'successive-collisions': termFigure({
    term: 'successive-collisions', height: 205,
    title: 'Successive collisions in a line',
    desc: 'Three balls A, B and C in a line on the ground, with a wall on the right. A moves right with a dashed velocity arrow. Numbered markers one, two and three above the gaps show the order of the collisions: A with B, then B with C, then C with the wall.',
    draw: (canvas) => {
      canvas.wall(300, 40, 150, 'right');
      canvas.ground(20, 300, 150);
      ball(canvas, 50, 130, 18, 'A');
      canvas.arrow(68, 130, 108, 130, { kind: 'velocity', at: [90, 100, 'middle'], text: 'u' });
      ball(canvas, 150, 134, 14, 'B');
      ball(canvas, 232, 138, 10, 'C');
      for (const [x, name] of [[110, '1'], [194, '2'], [272, '3']]) {
        canvas.circle(x, 60, 11, 'tf-plate');
        canvas.text(x, 65, name, { cls: 'small' });
        canvas.line(x, 71, x, 112, 'tf-guide');
      }
      canvas.text(160, 190, 'each collision is worked out in turn', { cls: 'small' });
    },
  }),

  'further-collision': termFigure({
    term: 'further-collision', height: 205,
    title: 'A further collision',
    desc: 'After a first collision two balls move to the right along a line. The rear ball A has a longer dashed velocity arrow than the front ball B, so the gap between them, shown by a dimension line, is closing and they will collide again.',
    draw: (canvas) => {
      ball(canvas, 70, 80, 18, 'A');
      canvas.arrow(88, 80, 188, 80, { kind: 'velocity', at: [138, 52, 'middle'], text: 'v_A' });
      ball(canvas, 220, 80, 18, 'B');
      canvas.arrow(238, 80, 286, 80, { kind: 'velocity', at: [262, 52, 'middle'], text: 'v_B' });
      canvas.line(88, 100, 88, 128, 'tf-guide');
      canvas.line(202, 100, 202, 128, 'tf-guide');
      canvas.dimension(88, 128, 202, 128, 'gap', { labelAt: [145, 150] });
      canvas.text(160, 196, 'v_A > v_B: A catches B up', { cls: 'alt' });
    },
  }),
};
