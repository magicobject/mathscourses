// Figures for the Work and kinetic energy topic page (src/pages/courses/further-mechanics/work-kinetic-energy.html).
// Every figure is drawn by forceDiagram() (src/book/mech/figure-lib.mjs, re-exported by the Further Mechanics figure
// library) or energyBars() (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot disagree
// with the working on the page. A force is a solid arrow that starts on the body; the displacement (the way the body
// moves) is a dashed arrow, so a force and a displacement are never mistaken for each other. A figure on a question
// carries only the question's given values: a title or description never gives an answer.
import { forceDiagram, energyBars } from '../figure-lib.mjs';
import { angleArc, arrowSvg, guideLine, namedArrow, pointAlong, polygonOf, sketch, surface, words } from '../figure-parts.mjs';

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

const weight = { label: 'W', angle: DOWN };
const reaction = { label: 'R', angle: UP, rightAngle: true };
const moves = (label) => ({ label, angle: RIGHT, kind: 'motion', length: 1.1 });

const onFloor = ({ id, title, desc, bodyLabel, forces, marks = [] }) => forceDiagram({
  id, title, desc, body: 'block', bodyLabel, surface: 'below', spreadParallel: true, key: true, forces, marks,
});

/** A pull whose angle is given with the vertical: the angle with the movement is what is left of 90 degrees. */
function angleWithVerticalFigure(meta) {
  const angleWithVertical = 70;
  const angleWithMovement = 90 - angleWithVertical;
  const floorY = 330;
  const pullFrom = [180, floorY - 50];
  const movementTip = pointAlong(pullFrom, 400, RIGHT);
  return sketch('angleWithVertical', meta, 720, 370, [
    surface([40, floorY], [690, floorY], [-12, 14]),
    polygonOf([[70, floorY - 100], [180, floorY - 100], [180, floorY], [70, floorY]], 'body-block', 'data-body="block"'), words([125, floorY - 40], 'block', { small: true }),
    guideLine(pullFrom, pointAlong(pullFrom, 235, UP)), words([196, 40], 'vertical', { anchor: 'start', small: true }),
    namedArrow(pullFrom, angleWithMovement, 400, '50 N', [12, 0, 'start']),
    arrowSvg(...pullFrom, ...movementTip, { kind: 'velocity', data: ' data-kind="displacement"' }), words([movementTip[0] + 14, movementTip[1] + 8], '4 m', { anchor: 'start' }),
    angleArc(pullFrom, 90, angleWithMovement, 90, `${angleWithVertical}\u00b0`, { labelRadius: 128 }),
    angleArc(pullFrom, 190, 0, angleWithMovement, `${angleWithMovement}\u00b0`, { labelRadius: 226 }),
  ], `data-angle-with-vertical="${angleWithVertical}" data-angle-with-movement="${angleWithMovement}"`);
}

/** The floor's hatching leaves a gap under the angle's words, as it already does where an arrow crosses it. */
const clearHatching = (svg) => {
  const words = svg.indexOf('<text class="svg-t small"', svg.indexOf('<g class="angle-group"'));
  const labelX = Number(svg.slice(words).match(/x="([\d.]+)"/)[1]);
  return svg.replace(/<line class="ground-hatch" x1="([\d.]+)"[^>]*\/>/g, (tick, x) => (Math.abs(Number(x) - labelX) < 46 ? '' : tick));
};

export const FIGURES = {
  // ---- lesson 1: a force moving its point of application ----
  'work-kinetic-energy-crate-push': () => onFloor({
    id: 'work-kinetic-energy-crate-push',
    title: 'A crate pushed along a level floor by a horizontal force',
    desc: 'A block labelled crate on a level floor. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 45 N points to the right: the push. A dashed arrow labelled 7 m points to the right: the way the crate moves.',
    bodyLabel: 'crate',
    forces: [weight, reaction, { label: '45 N', angle: RIGHT, length: 0.8 }, moves('7 m')],
  }),

  // ---- lesson 2: a force at an angle ----
  'work-kinetic-energy-mower': () => clearHatching(onFloor({
    id: 'work-kinetic-energy-mower',
    title: 'A lawnmower pushed along level ground by a force along its handle, down and forwards',
    desc: 'A block labelled mower on level ground. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 60 N points to the right and downwards, along the handle, at 40 degrees to the ground. A dashed arrow labelled 15 m points to the right along the ground: the way the mower moves.',
    bodyLabel: 'mower',
    forces: [weight, reaction, { label: '60 N', angle: 320, length: 1 }, moves('15 m')],
    marks: [{ from: 320, to: 360, label: '40°', labelOffset: 70 }],
  })),
  'work-kinetic-energy-q-cart': () => onFloor({
    id: 'work-kinetic-energy-q-cart',
    title: 'A cart pulled along level ground by a handle at an angle to the ground',
    desc: 'A block labelled cart on level ground. An arrow labelled 28 N points to the right and upwards, at 55 degrees to the ground. A dashed arrow labelled 12 m points to the right along the ground: the way the cart moves.',
    bodyLabel: 'cart',
    forces: [weight, reaction, { label: '28 N', angle: 55, length: 1 }, moves('12 m')],
    marks: [{ from: 0, to: 55, label: '55°' }],
  }),

  // ---- lesson 3: forces that do no work, and negative work ----
  'work-kinetic-energy-box-level': () => onFloor({
    id: 'work-kinetic-energy-box-level',
    title: 'A box sliding along a level floor, with its weight and the normal reaction at right angles to its motion',
    desc: 'A block labelled box on a level floor. An arrow labelled W points down and an arrow labelled R points up. A dashed arrow labelled 5 m points to the right: the way the box moves. The weight and the reaction are at a right angle to the dashed arrow.',
    bodyLabel: 'box',
    forces: [weight, reaction, moves('5 m')],
  }),
  'work-kinetic-energy-cyclist-brake': () => onFloor({
    id: 'work-kinetic-energy-cyclist-brake',
    title: 'A braking force that acts against the motion of a cyclist',
    desc: 'A block labelled cyclist on level ground. An arrow labelled 150 N points to the left: the braking force. A dashed arrow labelled 20 m points to the right: the way the cyclist moves. The force and the movement are in opposite directions.',
    bodyLabel: 'cyclist',
    forces: [{ label: '150 N', angle: LEFT, length: 0.8 }, moves('20 m')],
  }),

  // ---- lesson 4: kinetic energy ----
  'work-kinetic-energy-bars-cyclist': () => energyBars({
    id: 'work-kinetic-energy-bars-cyclist',
    title: 'Kinetic energy of a cyclist at two speeds, drawn to one scale',
    desc: 'Two bars. Left: kinetic energy 1440 joules at 6 metres per second. Right: kinetic energy 5760 joules at 12 metres per second, four times as tall as the left bar.',
    states: [
      { label: '6 m s^-1', parts: [{ kind: 'kinetic', value: 1440 }] },
      { label: '12 m s^-1', parts: [{ kind: 'kinetic', value: 5760 }] },
    ],
  }),

  // ---- lesson 5: the work-energy principle ----
  'work-kinetic-energy-bars-block': () => energyBars({
    id: 'work-kinetic-energy-bars-block',
    title: 'A block pushed from rest, before and after the force has acted',
    desc: 'Two bars. Left, at the start: no kinetic energy, so no bar. Right, after the push: kinetic energy 270 joules. The kinetic energy gained equals the work done by the 30 newton force over 9 metres.',
    states: [
      { label: 'Start', parts: [{ kind: 'kinetic', value: 0 }] },
      { label: 'After 9 m', parts: [{ kind: 'kinetic', value: 270 }] },
    ],
  }),
  'work-kinetic-energy-handcart': () => onFloor({
    id: 'work-kinetic-energy-handcart',
    title: 'A handcart pulled by a rope at an angle, with friction against the motion',
    desc: 'A block labelled cart, the handcart, on level ground. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 50 N points to the right and upwards, at 30 degrees to the ground. An arrow labelled 20 N points to the left: friction. A dashed arrow labelled 10 m points to the right: the way the handcart moves.',
    bodyLabel: 'cart',
    forces: [weight, reaction, { label: '50 N', angle: 30, length: 1 }, { label: '20 N', angle: LEFT, length: 0.6 }, moves('10 m')],
    marks: [{ from: 0, to: 30, label: '30°' }],
  }),
  'work-kinetic-energy-q-crate': () => onFloor({
    id: 'work-kinetic-energy-q-crate',
    title: 'A crate pushed along rough ground by a horizontal force against friction',
    desc: 'A block labelled 20 kg on rough level ground. An arrow labelled 100 N points to the right: the push. An arrow labelled 40 N points to the left: friction. A dashed arrow labelled 5 m points to the right: the way the crate moves.',
    bodyLabel: '20 kg',
    forces: [{ label: '100 N', angle: RIGHT, length: 1 }, { label: '40 N', angle: LEFT, length: 0.6 }, moves('5 m')],
  }),
  'work-kinetic-energy-q-exam-block': () => onFloor({
    id: 'work-kinetic-energy-q-exam-block',
    title: 'A block pulled along a rough floor by a rope at an angle to the floor',
    desc: 'A block labelled 5 kg on a rough level floor. An arrow labelled 30 N points to the right and upwards, at 20 degrees to the floor: the rope. An arrow labelled 14 N points to the left: friction. A dashed arrow labelled 12 m points to the right: the way the block moves.',
    bodyLabel: '5 kg',
    forces: [{ label: '30 N', angle: 20, length: 1 }, { label: '14 N', angle: LEFT, length: 0.6 }, moves('12 m')],
    marks: [{ from: 0, to: 20, label: '20°', labelOffset: 70 }],
  }),

  // ---- lesson 2: an angle given with the vertical ----
  'work-kinetic-energy-angle-with-vertical': () => angleWithVerticalFigure({
    id: 'work-kinetic-energy-angle-with-vertical',
    title: 'A force at 70 degrees to the upward vertical on a block that moves along the ground',
    desc: 'A block on level ground. A solid arrow labelled 50 N points from the block to the right and a little upwards. A dashed line points straight up from the same point, and the angle between it and the force is marked 70 degrees. A dashed arrow labelled 4 m points to the right along the ground, the way the block moves, and the angle between it and the force is marked 20 degrees. The two angles together make a right angle.',
  }),
};
