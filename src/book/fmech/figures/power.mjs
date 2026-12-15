// Figures for the Power topic page (src/pages/courses/further-mechanics/power.html). Every figure is drawn by
// forceDiagram() or inclinedPlane() (src/book/mech/figure-lib.mjs, re-exported by the Further Mechanics figure library)
// from the numbers and letters it shows, so a picture cannot disagree with the working on the page. A force is a solid
// arrow and the way the body moves is a dashed arrow, so the two are never mistaken for each other. A figure on a
// question carries only the question's given values: no title or description gives an answer.
import { forceDiagram, inclinedPlane } from '../figure-lib.mjs';

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

const weight = { label: 'mg', angle: DOWN };
const reaction = { label: 'R', angle: UP, rightAngle: true };
const moves = (label, angle, frame = 'page') => ({ label, angle, kind: 'motion', length: 1.1, frame });

export const FIGURES = {
  // ---- lesson 2: power, driving force and speed ----
  'power-crane': () => forceDiagram({
    id: 'power-crane',
    title: 'A crane lifting a load at a steady speed',
    desc: 'A block labelled load. An arrow labelled mg points down: the weight. An arrow labelled T points up: the tension in the cable, which is the driving force. A dashed arrow labelled v points up: the way the load moves. The two forces are equal in size because the speed is steady.',
    body: 'block',
    bodyLabel: 'load',
    surface: null,
    spreadParallel: true,
    key: true,
    forces: [weight, { label: 'T', angle: UP, length: 0.8 }, moves('v', UP)],
  }),

  // ---- lesson 3: greatest speed on a level road ----
  'power-car-level': () => forceDiagram({
    id: 'power-car-level',
    title: 'A car on a level road: the driving force, the resistance and the way it moves',
    desc: 'A block labelled car on a level road. An arrow labelled mg points down and an arrow labelled R points up. An arrow labelled F points to the right: the driving force. An arrow labelled D points to the left: the resistance. A dashed arrow labelled v points to the right: the way the car moves.',
    body: 'block',
    bodyLabel: 'car',
    surface: 'below',
    spreadParallel: true,
    key: true,
    forces: [weight, reaction, { label: 'F', angle: RIGHT, length: 0.8 }, { label: 'D', angle: LEFT, length: 0.8 }, moves('v', RIGHT)],
  }),

  // ---- lesson 4: hills ----
  'power-lorry-hill': () => inclinedPlane({
    id: 'power-lorry-hill',
    title: 'A lorry climbing a hill inclined at an angle theta to the horizontal',
    desc: 'A block labelled lorry on a slope that rises to the right at an angle theta. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the slope at a right angle: the normal reaction. An arrow labelled F points up the slope: the driving force. An arrow labelled D points down the slope: the resistance. A dashed arrow labelled v points up the slope: the way the lorry moves.',
    angle: 15,
    angleLabel: 'θ',
    bodyLabel: 'lorry',
    spreadParallel: true,
    forces: [weight, { label: 'R', angle: UP, frame: 'slope', rightAngle: true }, { label: 'F', angle: RIGHT, frame: 'slope' }, { label: 'D', angle: LEFT, frame: 'slope' }, moves('v', RIGHT, 'slope')],
  }),
  'power-q-car-hill': () => inclinedPlane({
    id: 'power-q-car-hill',
    title: 'A car climbing a hill inclined at 15 degrees to the horizontal at a steady speed',
    desc: 'A block labelled car on a slope that rises to the right at 15 degrees. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the slope at a right angle: the normal reaction. An arrow labelled F points up the slope: the driving force. An arrow labelled 500 N points down the slope: the resistance. A dashed arrow labelled 10 m s^-1 points up the slope: the way the car moves.',
    angle: 15,
    angleLabel: '15°',
    bodyLabel: 'car',
    spreadParallel: true,
    forces: [weight, { label: 'R', angle: UP, frame: 'slope', rightAngle: true }, { label: 'F', angle: RIGHT, frame: 'slope' }, { label: '500 N', angle: LEFT, frame: 'slope' }, moves('10 m s^-1', RIGHT, 'slope')],
  }),
};
