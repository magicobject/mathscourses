// Figures for the Potential energy and conservation of energy topic page
// (src/pages/courses/further-mechanics/conservation-of-energy.html). Every figure is drawn by forceDiagram(),
// inclinedPlane() (src/book/mech/figure-lib.mjs, re-exported by the Further Mechanics figure library) or energyBars()
// (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot disagree with the working on the page.
// A force is a solid arrow and the way the body moves is a dashed arrow, so the two are never mistaken for each other.
// A figure on a question carries only the question's given values: no title or description gives an answer.
import { forceDiagram, inclinedPlane, energyBars } from '../figure-lib.mjs';

const weight = { label: 'mg', angle: 270 };
const moves = (label, angle, frame = 'page') => ({ label, angle, kind: 'motion', length: 1.1, frame });

export const FIGURES = {
  // ---- lesson 1: the work the weight can do ----
  'conservation-of-energy-box-lift': () => forceDiagram({
    id: 'conservation-of-energy-box-lift',
    title: 'A box lifted at a steady speed by a force equal to its weight',
    desc: 'A block labelled box. An arrow labelled mg points down: the weight. An arrow labelled 19.6 N points up: the lifting force. A dashed arrow labelled 1.5 m points up: the way the box moves.',
    body: 'block',
    bodyLabel: 'box',
    surface: null,
    spreadParallel: true,
    key: true,
    forces: [weight, { label: '19.6 N', angle: 90, length: 0.8 }, moves('1.5 m', 90)],
  }),

  // ---- lesson 2: choosing the zero level ----
  'conservation-of-energy-bars-zero': () => energyBars({
    id: 'conservation-of-energy-bars-zero',
    title: 'The gravitational potential energy of a plant pot with the zero level at two different heights',
    desc: 'Two bars. Left: the zero level at the desk, gravitational potential energy 35.28 joules. Right: the zero level at the floor, gravitational potential energy 58.8 joules, a taller bar.',
    states: [
      { label: 'Zero: desk', parts: [{ kind: 'gravitational', value: 35.28 }] },
      { label: 'Zero: floor', parts: [{ kind: 'gravitational', value: 58.8 }] },
    ],
  }),

  // ---- lesson 3: conservation of mechanical energy ----
  'conservation-of-energy-bars-ball': () => energyBars({
    id: 'conservation-of-energy-bars-ball',
    title: 'A ball thrown upwards: kinetic and gravitational potential energy at three heights, to one scale',
    desc: 'Three bars of the same total height, 12.25 joules. At launch: kinetic energy 12.25 joules. Halfway up: kinetic energy 6.125 joules and gravitational potential energy 6.125 joules. At the highest point: gravitational potential energy 12.25 joules.',
    states: [
      { label: 'Launch', parts: [{ kind: 'kinetic', value: 12.25 }] },
      { label: 'Halfway', parts: [{ kind: 'kinetic', value: 6.125 }, { kind: 'gravitational', value: 6.125 }] },
      { label: 'Highest point', parts: [{ kind: 'gravitational', value: 12.25 }] },
    ],
  }),

  // ---- lesson 4: slopes and curved paths ----
  'conservation-of-energy-slide': () => inclinedPlane({
    id: 'conservation-of-energy-slide',
    title: 'A child sliding down a smooth slide inclined at 30 degrees to the horizontal',
    desc: 'A block labelled child on a slope that rises to the right at 30 degrees. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the slope at a right angle: the normal reaction. A dashed arrow labelled 4 m points down the slope: the way the child moves. A vertical dimension line labelled h runs from the ground, marked as the zero level, up to the top of the slope: the height fallen.',
    angle: 30,
    bodyLabel: 'child',
    heightLabel: 'h',
    zeroLevelLabel: 'zero level',
    spreadParallel: true,
    forces: [weight, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }, moves('4 m', 180, 'slope')],
  }),
  'conservation-of-energy-q-slope': () => inclinedPlane({
    id: 'conservation-of-energy-q-slope',
    title: 'A trolley sliding down a smooth slope inclined at 40 degrees to the horizontal',
    desc: 'A block labelled trolley on a slope that rises to the right at 40 degrees. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the slope at a right angle: the normal reaction. A dashed arrow labelled 6 m points down the slope: the way the trolley moves.',
    angle: 40,
    bodyLabel: 'trolley',
    spreadParallel: true,
    forces: [weight, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }, moves('6 m', 180, 'slope')],
  }),

  // ---- lesson 5: when friction or resistance does work ----
  'conservation-of-energy-bars-rough': () => energyBars({
    id: 'conservation-of-energy-bars-rough',
    title: 'A sledge on a rough slope: where the gravitational potential energy goes',
    desc: 'Two bars of the same total height, 29.4 joules. At the top: gravitational potential energy 29.4 joules. At the bottom: kinetic energy 9.4 joules and work done against friction 20 joules.',
    states: [
      { label: 'At the top', parts: [{ kind: 'gravitational', value: 29.4 }] },
      { label: 'At the bottom', parts: [{ kind: 'kinetic', value: 9.4 }, { kind: 'work', value: 20 }] },
    ],
  }),
  'conservation-of-energy-q-ramp': () => inclinedPlane({
    id: 'conservation-of-energy-q-ramp',
    title: 'A crate sliding down a rough ramp inclined at 30 degrees to the horizontal',
    desc: 'A block labelled crate on a ramp that rises to the right at 30 degrees. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the ramp at a right angle: the normal reaction. An arrow labelled F points up the ramp: the friction. A dashed arrow labelled 5 m points down the ramp: the way the crate moves.',
    angle: 30,
    bodyLabel: 'crate',
    spreadParallel: true,
    forces: [weight, { label: 'R', angle: 90, frame: 'slope', rightAngle: true }, { label: 'F', angle: 0, frame: 'slope' }, moves('5 m', 180, 'slope')],
  }),
};
