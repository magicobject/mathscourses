// Pictures for the force terms of the A-level Mechanics glossary (forces-equilibrium, friction, newton-second,
// connected-particles and the models). See draw.mjs for the conventions. The aria-label says what is drawn, never what
// a question about the term could ask for.
import {
  picture, text, line, arrow, arrowFrom, ground, ceiling, block, dot, angleArc, rightAngleMark, labelBeyond, labelledForce, polar, round,
} from './draw.mjs';

const GROUND_Y = 146;
const BLOCK_WIDTH = 72;
const BLOCK_HEIGHT = 42;
const BLOCK_CENTRE_Y = GROUND_Y - BLOCK_HEIGHT / 2;
const BLOCK_TOP_Y = GROUND_Y - BLOCK_HEIGHT;
const SCALE = 1.25; // the lengths below are for a 56 wide block; the pictures are drawn a quarter larger so they read large

/** A block on the ground at centre x `cx`, with the forces [{ angle, length, label, kind? }] from its centre. */
function blockOnGround({ id, description, forces, cx = 160, name = '', notes = [], height = 232, top = -10 }) {
  const crossings = forces.filter(({ angle }) => angle > 180 && angle < 360).map(() => cx);
  const arrows = forces.map(({ angle, length, label, kind }) => labelledForce(cx, BLOCK_CENTRE_Y, angle, length * SCALE, label, kind));
  return picture({ id, height, description, top, body: [ground(14, 306, GROUND_Y, crossings), block(cx, BLOCK_CENTRE_Y, BLOCK_WIDTH, BLOCK_HEIGHT, { name, nameInCorner: true }), ...arrows, ...notes] });
}

export const FORCE_FIGURES = {
  force: blockOnGround({
    id: 'force',
    description: 'A box on the ground with one arrow pointing to the right, labelled 85 N. The arrow shows the force: its length is the size and its direction is the way it pulls.',
    forces: [{ angle: 0, length: 90, label: '85 N' }],
    cx: 80,
    height: 196,
    top: 84,
    notes: [text(160, 184, 'a force has a size and a direction', { cls: 'small' })],
  }),

  'normal-reaction': blockOnGround({
    id: 'normal-reaction',
    description: 'A box resting on level ground. The weight W points straight down. The normal reaction R points straight up, at right angles to the ground.',
    forces: [{ angle: 90, length: 58, label: 'R' }, { angle: 270, length: 54, label: 'W' }],
    notes: [text(60, 176, 'surface', { cls: 'small', anchor: 'middle' })],
  }),

  tension: picture({
    id: 'tension',
    height: 226,
    description: 'A ceiling with a string hanging from it and a particle on the end of the string. The tension T pulls the particle up along the string. The weight W pulls it straight down.',
    body: [ceiling(80, 240, 30), line(160, 30, 160, 140, 'string'), dot(160, 140, 7), labelledForce(160, 140, 90, 66, 'T', 'force', 'right'), labelledForce(160, 140, 270, 56, 'W', 'force', 'right')],
  }),

  thrust: picture({
    id: 'thrust',
    height: 170,
    description: 'Two particles A and B joined by a short rod. The rod pushes each particle away from the other, so one arrow points left from A and one points right from B. Both are labelled thrust.',
    body: [
      line(110, 80, 210, 80, 'rod'), dot(110, 80, 8), dot(210, 80, 8),
      labelledForce(110, 80, 180, 40, 'thrust'), labelledForce(210, 80, 0, 40, 'thrust'),
      text(110, 116, 'A'), text(210, 116, 'B'), text(160, 142, 'a rod pushing outwards', { cls: 'small' }),
    ],
  }),

  resistance: picture({
    id: 'resistance',
    height: 196,
    description: 'A block on a road, moving to the right, shown by a dashed arrow above it. The driving force P points forwards along the road. The resistance points backwards, against the motion.',
    body: [
      ground(14, 306, GROUND_Y), block(170, BLOCK_CENTRE_Y, 80, BLOCK_HEIGHT),
      arrow(140, BLOCK_TOP_Y - 24, 220, BLOCK_TOP_Y - 24, 'velocity'), text(240, BLOCK_TOP_Y - 18, 'v', { anchor: 'start' }),
      labelledForce(170, BLOCK_CENTRE_Y, 0, 76, 'P'), labelledForce(170, BLOCK_CENTRE_Y, 180, 56, 'resistance'),
      text(160, GROUND_Y + 38, 'P is the driving force', { cls: 'small' }),
    ],
  }),

  'force-diagram': blockOnGround({
    id: 'force-diagram',
    description: 'A force diagram of one box on rough ground: every arrow starts on the box. The weight W points down, the normal reaction R up, a pull P to the right and the friction F to the left.',
    forces: [{ angle: 90, length: 56, label: 'R' }, { angle: 270, length: 54, label: 'W' }, { angle: 0, length: 70, label: 'P' }, { angle: 180, length: 54, label: 'F' }],
    notes: [text(160, 14, 'one body, every force on it', { cls: 'small' })],
  }),

  'resultant-force': (() => {
    const [x, y] = [70, 168];
    const [px, py] = polar(x, y, 78, 0);
    const [qx, qy] = polar(x, y, 70, 60);
    const [rx, ry] = [px + (qx - x), py + (qy - y)];
    return picture({
      id: 'resultant-force',
      height: 196,
      description: 'A particle with two forces, P pointing right and Q pointing up and to the right. Dashed lines complete a parallelogram, and its diagonal from the particle is the single resultant force.',
      body: [
        line(px, py, rx, ry, 'guide'), line(qx, qy, rx, ry, 'guide'), dot(x, y, 6),
        labelledForce(x, y, 0, 78, 'P'), labelledForce(x, y, 60, 70, 'Q'), `<g class="resultant">${arrow(x, y, rx, ry)}</g>`,
        text(rx + 12, ry + 4, 'resultant', { anchor: 'start' }),
      ],
    });
  })(),

  equilibrium: blockOnGround({
    id: 'equilibrium',
    description: 'A box with four arrows from its centre. The two horizontal arrows are the same length and point in opposite directions. The two vertical arrows are the same length and point in opposite directions, so the forces balance.',
    forces: [{ angle: 0, length: 60, label: 'P' }, { angle: 180, length: 60, label: 'P' }, { angle: 90, length: 56, label: 'R' }, { angle: 270, length: 56, label: 'W' }],
    notes: [text(160, 14, 'forces balance: no resultant', { cls: 'small' })],
  }),

  'newtons-first-law': picture({
    id: 'newtons-first-law',
    height: 222,
    description: 'A puck sliding to the right on smooth ice, shown by a dashed velocity arrow above it. Only two forces act: the weight pointing down and the normal reaction pointing up, equal in size. There is no horizontal force.',
    body: [
      ground(14, 306, GROUND_Y, [160]), block(160, BLOCK_CENTRE_Y, BLOCK_WIDTH, BLOCK_HEIGHT),
      arrow(206, BLOCK_CENTRE_Y, 284, BLOCK_CENTRE_Y, 'velocity'), text(296, BLOCK_CENTRE_Y + 5, 'v', { anchor: 'start' }),
      labelledForce(160, BLOCK_CENTRE_Y, 90, 56, 'R'), labelledForce(160, BLOCK_CENTRE_Y, 270, 56, 'W'),
      text(160, 16, 'no horizontal force: v is constant', { cls: 'small' }),
    ],
  }),

  'newtons-third-law': picture({
    id: 'newtons-third-law',
    height: 184,
    description: 'Two boxes, A on the left and B on the right, touching. A pushes B, so the force on B points right. B pushes back on A, so the force on A points left. The two arrows are equal in length, and each starts on a different box.',
    body: [
      ground(14, 306, GROUND_Y), block(124, BLOCK_CENTRE_Y, 72, BLOCK_HEIGHT), block(196, BLOCK_CENTRE_Y, 72, BLOCK_HEIGHT),
      text(124, BLOCK_TOP_Y - 10, 'A'), text(196, BLOCK_TOP_Y - 10, 'B'),
      labelledForce(196, BLOCK_CENTRE_Y, 0, 76, 'F'), labelledForce(124, BLOCK_CENTRE_Y, 180, 76, 'F'),
      text(160, 40, 'equal and opposite, on two bodies', { cls: 'small' }),
    ],
  }),

  friction: blockOnGround({
    id: 'friction',
    description: 'A box on a rough surface pushed to the right by a force P. The friction F points to the left, along the surface and against the way the box would slide.',
    forces: [{ angle: 0, length: 66, label: 'P' }, { angle: 180, length: 66, label: 'F' }],
    notes: [text(160, GROUND_Y + 36, 'rough surface', { cls: 'small' })],
  }),

  'limiting-friction': blockOnGround({
    id: 'limiting-friction',
    description: 'A box on a rough surface on the point of slipping to the right. The push P to the right and the friction to the left are equal in length. The friction is labelled F equals mu R, its greatest value. The weight W points down and the normal reaction R points up.',
    forces: [{ angle: 0, length: 62, label: 'P' }, { angle: 180, length: 62, label: 'F = \u03bcR' }, { angle: 90, length: 52, label: 'R' }, { angle: 270, length: 52, label: 'W' }],
    notes: [text(160, 14, 'on the point of slipping', { cls: 'small' })],
  }),

  'contact-force': (() => {
    const [cx, cy] = [196, BLOCK_CENTRE_Y];
    const friction = 40;
    const reaction = 80;
    const sliding = (Math.atan2(friction, reaction) * 180) / Math.PI;
    const contactLength = Math.hypot(friction, reaction);
    const limit = 36; // the edge of the cone, drawn at a larger angle than the contact force
    const [leftX, leftY] = polar(cx, cy, 104, 90 + limit);
    const [rightX, rightY] = polar(cx, cy, 104, 90 - limit);
    const [tipX, tipY] = polar(cx, cy, contactLength, 90 + sliding);
    return picture({
      id: 'contact-force',
      height: 214,
      description: 'A box on rough ground. The normal reaction R points up and the friction F points left. The contact force S is the single arrow from the box that leans to the left of upright, the diagonal of a dashed rectangle made by R and F. The angle lambda between S and R is marked. A shaded dashed cone around the upright shows the most the contact force can lean.',
      body: [
        ground(14, 306, GROUND_Y), `<polygon class="cone" points="${round(cx)},${round(cy)} ${round(leftX)},${round(leftY)} ${round(rightX)},${round(rightY)}"/>`,
        block(cx, cy, BLOCK_WIDTH, BLOCK_HEIGHT),
        line(cx - friction, cy, cx - friction, cy - reaction, 'guide'), line(cx, cy - reaction, cx - friction, cy - reaction, 'guide'),
        labelledForce(cx, cy, 90, reaction, 'R', 'force', 'right'), labelledForce(cx, cy, 180, friction, 'F', 'force', 'left'),
        arrow(cx, cy, tipX, tipY), labelBeyond(tipX, tipY, 90 + sliding, 'S', { gap: 12 }),
        angleArc(cx, cy, 44, 90, 90 + sliding, '\u03bb', { labelDistance: 12 }),
        text(110, 64, 'S stays inside', { anchor: 'end', cls: 'small' }), text(110, 82, 'the cone', { anchor: 'end', cls: 'small' }), text(110, 104, 'F \u2264 \u03bcR', { anchor: 'end', cls: 'small' }),
      ],
    });
  })(),

  'inclined-plane': (() => {
    const [footX, footY, angle, length] = [34, 170, 28, 236];
    const [topX, topY] = polar(footX, footY, length, angle);
    const blockCentre = polar(footX, footY, length * 0.55, angle);
    const lift = 17;
    return picture({
      id: 'inclined-plane',
      height: 214,
      description: 'A ramp rising to the right from level ground, with a box resting on it. The angle theta between the ramp and the horizontal ground is marked at the bottom of the ramp, and a right angle is marked under the high end.',
      body: [
        ground(14, 306, footY),
        `<polygon class="wedge" points="${footX},${footY} ${round(topX)},${footY} ${round(topX)},${round(topY)}"/>`,
        rightAngleMark(topX, footY, 180, 90, 14),
        block(blockCentre[0] - lift * Math.sin(angle * Math.PI / 180), blockCentre[1] - lift * Math.cos(angle * Math.PI / 180), 44, 34, { tilt: angle }),
        angleArc(footX, footY, 62, 0, angle, '\u03b8', { labelDistance: 16 }), text(footX + 150, footY + 32, 'horizontal', { cls: 'small' }),
      ],
    });
  })(),

  'line-of-greatest-slope': (() => {
    const top = { left: [118, 34], right: [286, 34] };
    const bottom = { left: [44, 154], right: [212, 154] };
    const along = (t, side) => [top[side][0] + (bottom[side][0] - top[side][0]) * t, top[side][1] + (bottom[side][1] - top[side][1]) * t];
    const horizontals = [0.3, 0.55, 0.8].map((t) => line(...along(t, 'left'), ...along(t, 'right'), 'guide')).join('');
    const topPoint = [226, 34];
    const bottomPoint = [topPoint[0] + (bottom.left[0] - top.left[0]), 154];
    return picture({
      id: 'line-of-greatest-slope',
      height: 236,
      description: 'A sloping flat surface drawn from above and to one side, higher at the top. Dashed horizontal lines run across it. One dashed arrow runs straight up the slope, crossing the horizontal lines at right angles: the line of greatest slope.',
      body: [
        `<polygon class="plane" points="${top.left.join(',')} ${top.right.join(',')} ${bottom.right.join(',')} ${bottom.left.join(',')}"/>`,
        horizontals,
        arrow(bottomPoint[0], bottomPoint[1], topPoint[0], topPoint[1], 'velocity'),
        text(top.left[0] - 6, top.left[1] - 8, 'top', { anchor: 'end', cls: 'small' }),
        text(bottom.left[0] + 6, bottom.left[1] + 22, 'line of greatest slope', { anchor: 'start' }), text(bottom.left[0] + 6, bottom.left[1] + 42, 'at right angles to', { anchor: 'start', cls: 'small' }), text(bottom.left[0] + 6, bottom.left[1] + 62, 'the horizontal lines', { anchor: 'start', cls: 'small' }),
        text(88, 117, 'horizontal', { anchor: 'start', cls: 'small' }),
      ],
    });
  })(),
};
