// Figures for the Motion under a variable force: resistance and terminal speed topic page
// (src/pages/courses/further-mechanics/resisted-motion.html). The force diagrams are forceDiagram() (A-level Mechanics,
// re-exported by the Further Mechanics figure library): a force is a solid arrow and the way the body moves is a dashed
// arrow. Rising and falling are drawn as SEPARATE diagrams, so the resistance is seen to turn round while the weight
// does not. The graphs are motionGraph() drawn from the formula the worked example finds, so a picture cannot disagree
// with the working. No figure sits on a question.
import { forceDiagram, motionGraph } from '../figure-lib.mjs';

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

const weight = { label: 'mg', angle: DOWN };
const moves = (label, angle) => ({ label, angle, kind: 'motion', length: 1.1 });

/** Lesson 2: the boat, a = -0.35v from 7 metres per second, solved for v in terms of t. */
export const boatSpeed = (t) => 7 * Math.exp(-0.35 * t);
/** Lesson 3: the two resistance laws from 10 metres per second with the same starting slowing down of 8. */
export const linearLawSpeed = (t) => 10 * Math.exp(-0.8 * t);
export const squareLawSpeed = (t) => 10 / (1 + 0.8 * t);
/** Lesson 5: the stone, dv/dt = 9.8 - 0.4v from rest, solved for v in terms of t. */
export const stoneSpeed = (t) => 24.5 * (1 - Math.exp(-0.4 * t));

const falling = (id, title, body = 'stone') => forceDiagram({
  id,
  title,
  desc: `A block labelled ${body}. An arrow labelled mg points down: the weight. An arrow labelled D points up: the resistance, which acts against the motion. A dashed arrow labelled v points down: the way the ${body} moves. The positive direction is downwards.`,
  body: 'block',
  bodyLabel: body,
  spreadParallel: true,
  forces: [weight, { label: 'D', angle: UP, length: 0.8 }, moves('v', DOWN)],
});

const rising = (id, title) => forceDiagram({
  id,
  title,
  desc: 'A block labelled ball. An arrow labelled mg points down: the weight. An arrow labelled D also points down: the resistance, which acts against the motion. A dashed arrow labelled v points up: the way the ball moves. The positive direction is upwards, so both forces act in the negative direction.',
  body: 'block',
  bodyLabel: 'ball',
  spreadParallel: true,
  key: true,
  keyDrop: 24, // the weight's words stand just above the key, and must not read as part of it
  forces: [weight, { label: 'D', angle: DOWN, length: 0.8 }, moves('v', UP)],
});

export const FIGURES = {
  // ---- lesson 1 and 2: a body slowing on a level surface ----
  'resisted-motion-boat': () => forceDiagram({
    id: 'resisted-motion-boat',
    title: 'A boat with its engine off: the resistance and the way it moves',
    desc: 'A block labelled boat. An arrow labelled D points to the left: the resistance of the water. A dashed arrow labelled v points to the right: the way the boat moves. The positive direction is to the right. The weight and the upward push of the water balance, so they are left out.',
    body: 'block',
    bodyLabel: 'boat',
    spreadParallel: true,
    key: true,
    forces: [{ label: 'D', angle: LEFT, length: 0.8 }, moves('v', RIGHT)],
  }),
  'resisted-motion-boat-speed': () => motionGraph({
    id: 'resisted-motion-boat-speed',
    title: 'Speed against time for the boat: v = 7e^(−0.35t)',
    desc: 'A graph of speed v in metres per second against time t in seconds. The curve starts at 7 when t is 0 and falls more and more slowly, getting closer to the t axis without ever reaching it.',
    kind: 'velocity-time',
    curve: boatSpeed,
    domain: [0, 12],
    x: [0, 13, 2],
    y: [0, 8, 2],
    marks: [{ t: 0, y: 7, label: '7' }],
    tickHalo: true,
  }),

  // ---- lesson 3: the two resistance laws ----
  'resisted-motion-two-laws': () => motionGraph({
    id: 'resisted-motion-two-laws',
    title: 'Speed against time for resistance proportional to v and to v squared, from the same start',
    desc: 'A graph of speed v in metres per second against time t in seconds. Both lines start at 10 and slope down equally steeply at first. The solid curve, labelled k v, is for resistance proportional to the speed: it falls towards the t axis quickly. The dashed curve, labelled k v squared, is for resistance proportional to the square of the speed: it falls more slowly once the speed is low, because squaring a small speed makes it smaller still.',
    kind: 'velocity-time',
    curve: linearLawSpeed,
    domain: [0, 5],
    x: [0, 5.5, 1],
    y: [0, 11, 2],
    lineLabel: 'k v',
    labelAt: { dx: -6, dy: -10, anchor: 'end' },
    second: { curve: squareLawSpeed, domain: [0, 5], label: 'k v^2', labelAt: { dx: -6, dy: -14, anchor: 'end' } },
    tickHalo: true,
  }),

  'resisted-motion-puck': () => forceDiagram({
    id: 'resisted-motion-puck',
    title: 'A puck sliding on level ice: the resistance and the way it moves',
    desc: 'A block labelled puck. An arrow labelled D points to the left: the resistance. A dashed arrow labelled v points to the right: the way the puck slides. The positive direction is to the right. The weight and the push of the ice balance, so they are left out.',
    body: 'block',
    bodyLabel: 'puck',
    spreadParallel: true,
    key: true,
    forces: [{ label: 'D', angle: LEFT, length: 0.8 }, moves('v', RIGHT)],
  }),

  // ---- lesson 4: falling ----
  'resisted-motion-falling': () => falling('resisted-motion-falling', 'A stone falling: the weight down, the resistance up'),

  // ---- lesson 5: falling, solved ----
  'resisted-motion-terminal': () => motionGraph({
    id: 'resisted-motion-terminal',
    title: 'Speed against time for the stone falling from rest, with its terminal speed dashed',
    desc: 'A graph of speed v in metres per second against time t in seconds. The solid curve starts at 0 and rises steeply, then levels off. A dashed horizontal line at v = 24.5 is the terminal speed: the curve gets closer and closer to it but never reaches it.',
    kind: 'velocity-time',
    curve: stoneSpeed,
    domain: [0, 12],
    x: [0, 13, 2],
    y: [0, 30, 5],
    lineLabel: 'v',
    labelAt: { dx: -10, dy: 26, anchor: 'end' },
    second: { curve: () => 24.5, domain: [0, 12], label: 'terminal' },
    tickHalo: true,
  }),

  // ---- lesson 8: an engine at constant power ----
  'resisted-motion-car': () => forceDiagram({
    id: 'resisted-motion-car',
    title: 'A car on a level road: the driving force, the resistance and the way it moves',
    desc: 'A block labelled car. An arrow labelled F points to the right: the driving force of the engine. A shorter arrow labelled D points to the left: the resistance. A dashed arrow labelled v points to the right: the way the car moves. The positive direction is to the right. The weight and the push of the road balance, so they are left out.',
    body: 'block',
    bodyLabel: 'car',
    spreadParallel: true,
    key: true,
    forces: [{ label: 'F', angle: RIGHT, length: 1.1 }, { label: 'D', angle: LEFT, length: 0.7 }, moves('v', RIGHT)],
  }),

  // ---- lesson 6: rising ----
  'resisted-motion-rising': () => rising('resisted-motion-rising', 'A ball moving upwards: the weight and the resistance both down'),

  // ---- lesson 7: up and down side by side ----
  'resisted-motion-up': () => rising('resisted-motion-up', 'On the way up: the resistance acts down, with the weight'),
  'resisted-motion-down': () => falling('resisted-motion-down', 'On the way down: the resistance acts up, against the weight', 'ball'),
};
