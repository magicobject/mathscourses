// More pictures for the force terms: Newton's second law, systems of particles (internal and external forces, connected
// particles, pulleys, strings), the modelling words (smooth, rough, particle), weight, the newton, components of a force
// and the coefficient of friction. See draw.mjs.
import {
  picture, text, line, arrow, ground, ceiling, block, dot, axes, angleArc, rightAngleMark, labelledForce, labelBeyond, polar, round,
} from './draw.mjs';

const GROUND_Y = 150;
const BLOCK_WIDTH = 68;
const BLOCK_HEIGHT = 44;
const BLOCK_CENTRE_Y = GROUND_Y - BLOCK_HEIGHT / 2;

/** Two blocks A and B joined by a string, at centre x positions `leftX` and `rightX`. The names sit in the corners, clear of arrows from the centres. */
const twoBlocks = (leftX, rightX) => [
  ground(14, 306, GROUND_Y),
  line(leftX + BLOCK_WIDTH / 2, BLOCK_CENTRE_Y, rightX - BLOCK_WIDTH / 2, BLOCK_CENTRE_Y, 'string'),
  block(leftX, BLOCK_CENTRE_Y, BLOCK_WIDTH, BLOCK_HEIGHT, { name: 'A', nameInCorner: true }), block(rightX, BLOCK_CENTRE_Y, BLOCK_WIDTH, BLOCK_HEIGHT, { name: 'B', nameInCorner: true }),
];

const pulley = (x, y, radius) => `<circle class="pulley" cx="${x}" cy="${y}" r="${radius}"/><circle class="pulley-axle" cx="${x}" cy="${y}" r="3.5"/>`;

/** An arrow along the string from a block's centre, labelled above its tip, in the gap between the blocks. */
const tensionOn = (x, towards, label) => {
  const length = 50;
  const tipX = x + towards * length;
  return `${arrow(x, BLOCK_CENTRE_Y, tipX, BLOCK_CENTRE_Y, 'force')}${text(tipX, BLOCK_CENTRE_Y - 16, label)}`;
};

export const MORE_FORCE_FIGURES = {
  'newtons-second-law': picture({
    id: 'newtons-second-law',
    height: 206,
    description: 'A box on smooth ground with a long arrow F pointing right from it, the resultant force. Above it a dotted double-headed arrow labelled a points the same way: the acceleration is in the direction of the resultant force. The words F equals m a are written below.',
    body: [
      ground(14, 306, GROUND_Y), block(100, BLOCK_CENTRE_Y, 72, BLOCK_HEIGHT),
      labelledForce(100, BLOCK_CENTRE_Y, 0, 120, 'F'),
      arrow(90, 66, 200, 66, 'acceleration'), text(216, 72, 'a', { anchor: 'start', cls: 'big' }),
      text(160, 196, 'F = ma', { cls: 'big' }),
    ],
  }),

  'internal-force': picture({
    id: 'internal-force',
    height: 214,
    description: 'Two boxes A and B joined by a string, with a dashed outline drawn round both as one system. Inside the outline the string pulls A towards B and B towards A with equal tensions T, drawn as two equal arrows pointing at each other. Both arrows are inside the outline: internal forces.',
    body: [
      '<rect class="boundary" x="50" y="82" width="220" height="86" rx="10"/>', ...twoBlocks(96, 224),
      tensionOn(96, 1, 'T'), tensionOn(224, -1, 'T'),
      text(160, 48, 'forces inside the dashed line', { cls: 'small' }), text(160, 202, 'internal: they cancel out', { cls: 'small' }),
    ],
  }),

  'external-force': picture({
    id: 'external-force',
    height: 232,
    description: 'The same two boxes A and B joined by a string, inside a dashed outline. Arrows that start on the boxes and cross the outline are the external forces: a pull P to the right on B, a resistance F to the left on A, the weights W pointing down and the reactions R pointing up.',
    body: [
      '<rect class="boundary" x="62" y="70" width="196" height="100" rx="10"/>', ...twoBlocks(100, 220),
      labelledForce(220, BLOCK_CENTRE_Y, 0, 62, 'P'), labelledForce(100, BLOCK_CENTRE_Y, 180, 62, 'F'),
      labelledForce(100, BLOCK_CENTRE_Y, 90, 72, 'R', 'force', 'right'), labelledForce(220, BLOCK_CENTRE_Y, 90, 72, 'R', 'force', 'right'),
      labelledForce(100, BLOCK_CENTRE_Y, 270, 50, 'W', 'force', 'right'), labelledForce(220, BLOCK_CENTRE_Y, 270, 50, 'W', 'force', 'right'),
      text(160, 30, 'forces from outside the dashed line', { cls: 'small' }),
    ],
  }),

  'connected-particles': (() => {
    const [tableY, pulleyX, pulleyY, radius] = [120, 224, 108, 13];
    const stringY = pulleyY - radius;
    const hangingX = pulleyX + radius;
    return picture({
      id: 'connected-particles',
      height: 232,
      description: 'A block A on a table joined by a taut string over a pulley at the table edge to a block B hanging below. Both blocks have a dotted double-headed arrow labelled a, the same size: A accelerates along the table and B accelerates downwards at the same rate.',
      body: [
        ground(14, 214, tableY), block(118, tableY - 20, 68, 40, { name: 'A' }),
        line(152, stringY, pulleyX, stringY, 'string'), line(214, tableY, pulleyX, pulleyY, 'support'), pulley(pulleyX, pulleyY, radius),
        line(hangingX, pulleyY, hangingX, 156, 'string'), block(hangingX, 178, 44, 44, { name: 'B' }),
        arrow(86, 58, 166, 58, 'acceleration'), text(182, 64, 'a', { anchor: 'start', cls: 'big' }),
        arrow(296, 130, 296, 212, 'acceleration'), text(284, 176, 'a', { anchor: 'end', cls: 'big' }),
        text(110, 214, 'one string: the same a', { cls: 'small' }),
      ],
    });
  })(),

  'smooth-pulley': picture({
    id: 'smooth-pulley',
    height: 240,
    description: 'A pulley hanging from a ceiling with a string over it and two boxes of different mass, 4 kg and 3 kg, hanging from the two ends. An upward arrow on each box is labelled T: the tension is the same size on both sides of a smooth pulley.',
    body: [
      ceiling(110, 210, 14), line(160, 14, 160, 62, 'support'),
      `<circle class="pulley" cx="160" cy="62" r="36"/><circle class="pulley-axle" cx="160" cy="62" r="4"/>`,
      line(124, 62, 124, 136, 'string'), line(196, 62, 196, 116, 'string'),
      block(124, 156, 48, 40), block(196, 136, 48, 40),
      labelledForce(124, 156, 90, 52, 'T', 'force', 'left'), labelledForce(196, 136, 90, 52, 'T', 'force', 'right'),
      text(124, 194, '4 kg', { cls: 'small' }), text(196, 174, '3 kg', { cls: 'small' }),
      text(160, 228, 'the same T on both sides', { cls: 'small' }),
    ],
  }),

  'taut-string': picture({
    id: 'taut-string',
    height: 200,
    description: 'Two boxes A and B on the ground joined by a straight string. Two arrows labelled T lie along the string, one on each box pointing towards the other box: a taut string pulls on both.',
    body: [
      ...twoBlocks(76, 244),
      tensionOn(76, 1, 'T'), tensionOn(244, -1, 'T'),
      text(160, 70, 'taut: straight, so T is greater than 0', { cls: 'small' }),
    ],
  }),

  'slack-string': picture({
    id: 'slack-string',
    height: 200,
    description: 'Two boxes A and B on the ground, close together, joined by a string that is not straight: it droops and wiggles because its length is more than the gap. There are no tension arrows, and the label says T equals 0.',
    body: [
      ground(14, 306, GROUND_Y), block(96, BLOCK_CENTRE_Y, BLOCK_WIDTH, BLOCK_HEIGHT, { name: 'A', nameInCorner: true }), block(224, BLOCK_CENTRE_Y, BLOCK_WIDTH, BLOCK_HEIGHT, { name: 'B', nameInCorner: true }),
      `<path class="string" d="M130 ${BLOCK_CENTRE_Y} C148 ${BLOCK_CENTRE_Y - 36} 172 ${BLOCK_CENTRE_Y + 30} 190 ${BLOCK_CENTRE_Y}"/>`,
      text(160, 70, 'slack: loose, so T = 0', { cls: 'small' }), text(160, 188, 'the string has no pull', { cls: 'small' }),
    ],
  }),

  inextensible: picture({
    id: 'inextensible',
    height: 200,
    description: 'Two boxes A and B on the ground joined by a straight string, both moving to the right. Their dashed velocity arrows are exactly the same length, because the string cannot stretch and so both have the same speed.',
    body: [
      ...twoBlocks(84, 204),
      arrow(84, 76, 154, 76, 'velocity'), text(168, 82, 'v', { anchor: 'start' }), arrow(204, 76, 274, 76, 'velocity'), text(288, 82, 'v', { anchor: 'start' }),
      text(160, 188, 'the string cannot stretch: same speed', { cls: 'small' }),
    ],
  }),

  smooth: picture({
    id: 'smooth',
    height: 214,
    description: 'A box resting on a smooth, frictionless surface. Only two arrows act on it: the weight W straight down and the normal reaction R at right angles to the surface, straight up. There is no friction arrow.',
    body: [
      ground(14, 306, GROUND_Y, [160]), block(160, BLOCK_CENTRE_Y, 72, BLOCK_HEIGHT),
      labelledForce(160, BLOCK_CENTRE_Y, 90, 70, 'R', 'force', 'right'), labelledForce(160, BLOCK_CENTRE_Y, 270, 56, 'W', 'force', 'right'),
      text(70, GROUND_Y + 36, 'smooth surface', { cls: 'small' }), text(258, 80, 'no friction', { cls: 'small' }),
    ],
  }),

  rough: picture({
    id: 'rough',
    height: 214,
    description: 'A box being pushed to the right on a rough surface. As well as the weight W down and the normal reaction R up, there is a third force on it, the friction F, pointing left along the surface against the push P.',
    body: [
      ground(14, 306, GROUND_Y, [160]), block(160, BLOCK_CENTRE_Y, 72, BLOCK_HEIGHT),
      labelledForce(160, BLOCK_CENTRE_Y, 90, 70, 'R', 'force', 'right'), labelledForce(160, BLOCK_CENTRE_Y, 270, 56, 'W', 'force', 'right'),
      labelledForce(160, BLOCK_CENTRE_Y, 0, 90, 'P'), labelledForce(160, BLOCK_CENTRE_Y, 180, 90, 'F'),
      text(160, 36, 'rough surface: friction F as well', { cls: 'small' }),
    ],
  }),

  particle: picture({
    id: 'particle',
    height: 190,
    description: 'On the left, a real object, a box with a handle, which has a size and a shape. An arrow labelled model as points to a single dot on the right, a particle, with just its weight W drawn as an arrow straight down.',
    body: [
      '<rect class="body-block" x="30" y="76" width="74" height="50"/>', line(46, 76, 50, 58, 'support'), line(88, 76, 84, 58, 'support'), line(50, 58, 84, 58, 'support'),
      text(67, 156, 'real object', { cls: 'small' }),
      text(146, 92, 'model as', { cls: 'small' }), arrow(118, 104, 176, 104, 'force'),
      dot(244, 90, 8), labelledForce(244, 90, 270, 46, 'W', 'force', 'right'),
      text(244, 168, 'particle: a point', { cls: 'small' }),
    ],
  }),

  weight: picture({
    id: 'weight',
    height: 200,
    description: 'A box of mass m held in the air with one arrow, the weight, pointing straight down from it, labelled W equals mg.',
    body: [
      block(160, 66, 72, 48, { name: 'm', nameInCorner: true }), labelledForce(160, 66, 270, 80, 'W = mg', 'force', 'right'),
      text(160, 188, 'weight: the pull of gravity, always down', { cls: 'small' }),
    ],
  }),

  newton: picture({
    id: 'newton',
    height: 206,
    description: 'A box of mass 1 kilogram on smooth ground with an arrow labelled 1 N pointing right and a dotted double-headed arrow above it labelled 1 metre per second squared. One newton gives a mass of one kilogram an acceleration of one metre per second squared.',
    body: [
      ground(14, 306, GROUND_Y), block(80, BLOCK_CENTRE_Y, 72, BLOCK_HEIGHT, { name: '1 kg', nameInCorner: true }),
      labelledForce(80, BLOCK_CENTRE_Y, 0, 130, '1 N'),
      arrow(70, 66, 160, 66, 'acceleration'), text(176, 72, '1 m s^-2', { anchor: 'start' }),
    ],
  }),

  'component-of-a-force': (() => {
    const [originX, originY, length, angle] = [116, 160, 150, 35];
    const [tipX, tipY] = polar(originX, originY, length, angle);
    return picture({
      id: 'component-of-a-force',
      height: 212,
      description: 'A force F acting at a point and pointing up and to the right. Two dashed arrows from the same point, one horizontal and one vertical and at right angles to each other, are its components. Together they have the same effect as F. Dotted guides complete the rectangle.',
      body: [
        line(originX, tipY, tipX, tipY, 'guide'), line(tipX, originY, tipX, tipY, 'guide'),
        arrow(originX, originY, tipX, originY, 'velocity'), arrow(originX, originY, originX, tipY, 'velocity'),
        arrow(originX, originY, tipX, tipY, 'force'), dot(originX, originY, 5.5), rightAngleMark(tipX, originY, 180, 90, 11),
        labelBeyond(tipX, tipY, angle, 'F'),
        text((originX + tipX) / 2, originY + 26, 'horizontal component'), text(originX - 10, (originY + tipY) / 2 - 2, 'vertical', { anchor: 'end' }), text(originX - 10, (originY + tipY) / 2 + 24, 'component', { anchor: 'end' }),
      ],
    });
  })(),

  'resolving-a-force': (() => {
    const [originX, originY, length, angle] = [104, 160, 150, 50];
    const [tipX, tipY] = polar(originX, originY, length, angle);
    return picture({
      id: 'resolving-a-force',
      height: 212,
      description: 'A force F at an angle theta above the horizontal, with the angle marked. It is replaced by two dashed arrows at right angles: a horizontal one labelled F cos theta and a vertical one labelled F sin theta. Dotted guides complete the rectangle.',
      body: [
        line(originX, tipY, tipX, tipY, 'guide'), line(tipX, originY, tipX, tipY, 'guide'),
        arrow(originX, originY, tipX, originY, 'velocity'), arrow(originX, originY, originX, tipY, 'velocity'),
        arrow(originX, originY, tipX, tipY, 'force'), dot(originX, originY, 5.5), rightAngleMark(tipX, originY, 180, 90, 11),
        angleArc(originX, originY, 40, 0, angle, '\u03b8', { labelDistance: 15 }), labelBeyond(tipX, tipY, angle, 'F'),
        text((originX + tipX) / 2, originY + 26, 'F cos \u03b8'), text(originX - 10, (originY + tipY) / 2 + 5, 'F sin \u03b8', { anchor: 'end' }),
      ],
    });
  })(),

  'coefficient-of-friction': (() => {
    const [originX, originY, slope] = [56, 168, 0.55];
    const limitY = (x) => originY - (x - originX) * slope;
    const [x1, x2] = [originX + 80, originX + 170];
    return picture({
      id: 'coefficient-of-friction',
      height: 212,
      description: 'A graph of friction F upwards against normal reaction R across, with a straight line through the origin: the greatest friction, F equals mu R. A dashed right-angled triangle on the line has its horizontal side labelled R and its vertical side F, showing that the gradient is mu. Below the line is marked F less than or equal to mu R, and above it not possible.',
      body: [
        axes(originX, originY, 250, 140, 'R (N)', 'F (N)'),
        line(originX, originY, originX + 218, limitY(originX + 218), 'curve'),
        line(x1, limitY(x1), x2, limitY(x1), 'guide'), line(x2, limitY(x1), x2, limitY(x2), 'guide'),
        text((x1 + x2) / 2, limitY(x1) + 20, 'R'), text(x2 + 10, (limitY(x1) + limitY(x2)) / 2 + 5, 'F', { anchor: 'start' }),
        text(originX + 218, limitY(originX + 218) - 14, 'F = \u03bcR', { anchor: 'end', cls: 'big' }),
        text(originX + 8, 70, 'not possible', { anchor: 'start', cls: 'small' }),
        text(originX + 234, originY - 14, 'F \u2264 \u03bcR', { anchor: 'end', cls: 'small' }),
        text(160, 202, 'gradient = \u03bc = F \u00f7 R'),
      ],
    });
  })(),
};
