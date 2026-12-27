// Figures for the Power topic page (src/pages/courses/further-mechanics/power.html). Every figure is drawn by
// forceDiagram() or inclinedPlane() (src/book/mech/figure-lib.mjs, re-exported by the Further Mechanics figure library)
// from the numbers and letters it shows, so a picture cannot disagree with the working on the page. A force is a solid
// arrow and the way the body moves is a dashed arrow, so the two are never mistaken for each other. A figure on a
// question carries only the question's given values: no title or description gives an answer.
import { forceDiagram, forceGraph, inclinedPlane } from '../figure-lib.mjs';
import { angleArc, arrowSvg, fmt, pointAlong, polygonOf, sketch, words } from '../figure-parts.mjs';

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

const weight = { label: 'mg', angle: DOWN };
const reaction = { label: 'R', angle: UP, rightAngle: true };
const moves = (label, angle, frame = 'page') => ({ label, angle, kind: 'motion', length: 1.1, frame });

/** The forces along the slope for one car on one hill at a steady speed, in drawing units: the driving force makes them balance. */
export const HILL_FORCES = Object.freeze({ resistance: 140, weightPart: 78 });

/** The same car going up and then down the same hill: only the forces along the slope, to one scale, laid end to end. */
function upAndDownFigure(meta) {
  const slope = 12; // degrees
  const { resistance, weightPart } = HILL_FORCES;
  const [upSlope, downSlope] = [slope, 180 + slope];
  const panel = (top, heading, isGoingUp) => {
    const foot = [40, top + 205];
    const summit = pointAlong(foot, 645 / Math.cos((slope * Math.PI) / 180), upSlope);
    const onSurface = pointAlong(foot, 335, upSlope);
    const centre = pointAlong(onSurface, 20, upSlope + 90);
    const corner = (along, away) => pointAlong(pointAlong(onSurface, along, upSlope), away, upSlope + 90);
    const uphill = isGoingUp ? [['F', resistance + weightPart]] : [['D', resistance]];
    const downhill = isGoingUp ? [['mg sin \u03b8', weightPart], ['D', resistance]] : [['mg sin \u03b8', weightPart], ['F', resistance - weightPart]];
    const endToEnd = (forces, direction) => {
      let start = pointAlong(centre, 34, direction);
      return forces.map(([name, size]) => {
        const tip = pointAlong(start, size, direction);
        const label = pointAlong([(start[0] + tip[0]) / 2, (start[1] + tip[1]) / 2], name.includes('sin') ? -48 : 24, upSlope + 90);
        const arrow = arrowSvg(...start, ...tip, { data: ` data-kind="force" data-force="${name}" data-size="${size}" data-direction="${direction === upSlope ? 'up' : 'down'}"` }) + words([label[0], label[1] + 4], name, { small: true });
        start = tip;
        return arrow;
      });
    };
    const motion = isGoingUp ? upSlope : downSlope;
    const motionFrom = pointAlong(pointAlong(centre, 66, upSlope + 90), 35, motion + 180);
    const motionTip = pointAlong(motionFrom, 80, motion);
    return [
      words([24, top + 34], heading, { anchor: 'start' }),
      polygonOf([foot, summit, [summit[0], foot[1]]], 'wedge'),
      angleArc(foot, 130, 0, slope, '\u03b8', { labelRadius: 168 }),
      polygonOf([corner(-34, 0), corner(34, 0), corner(34, 40), corner(-34, 40)], 'body-block', 'data-body="car"'),
      endToEnd(uphill, upSlope), endToEnd(downhill, downSlope),
      arrowSvg(...motionFrom, ...motionTip, { kind: 'velocity', data: ` data-kind="velocity" data-direction="${isGoingUp ? 'up' : 'down'}"` }),
      words([motionTip[0] + (isGoingUp ? 14 : -14), motionTip[1] + 4], 'v', { anchor: isGoingUp ? 'start' : 'end', small: true }),
    ];
  };
  return sketch('hillForces', meta, 720, 480, [panel(0, 'Going up', true), panel(245, 'Going down', false)], `data-slope="${fmt(slope)}"`);
}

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

  'power-force-speed': () => forceGraph({
    against: 'speed',
    curve: (speed) => 45000 / speed,
    domain: [8, 60],
    lineLabel: 'F',
    second: { points: [[0, 1500], [60, 1500]], label: 'D' },
    x: [0, 60, 10],
    y: [0, 6000, 1000],
    marks: [{ t: 30, y: 1500, label: 'greatest speed', dx: 4, dy: -16, anchor: 'middle' }],
    id: 'power-force-speed',
    title: 'The driving force against the speed for an engine of constant power, and a constant resistance',
    desc: 'A graph of force in newtons against speed in metres per second. A curve labelled F, the driving force, starts high on the left and falls as the speed rises. A dashed horizontal line labelled D, the resistance, is at 1500 newtons. The curve meets the dashed line at a marked point at a speed of 30 metres per second, the greatest speed. To the left of that point the curve is above the line, so the driving force is greater than the resistance and the vehicle speeds up.',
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
  'power-up-and-down': () => upAndDownFigure({
    id: 'power-up-and-down',
    title: 'The forces along the slope for the same car going up a hill and going down it, at a steady speed',
    desc: 'Two pictures of a car on a slope at an angle theta, one above the other, showing only the forces along the slope, to one scale. Going up: the driving force F points up the slope, and m g sine theta and the resistance D point down it. F is as long as the other two together. Going down: D points up the slope, and m g sine theta and F point down it. D is as long as the other two together, so F is shorter than before. A dashed arrow labelled v shows the way the car moves in each.',
  }),

  // ---- lesson 3: a resistance that grows with speed ----
  'power-growing-resistance': () => forceGraph({
    against: 'speed',
    curve: (speed) => 10000 / speed,
    domain: [8.5, 40],
    lineLabel: 'F',
    second: { points: [[0, 0], [40, 1000]], label: 'D' },
    x: [0, 40, 10],
    y: [0, 1250, 250],
    hideTickLabels: { x: [20], y: [500] },
    marks: [{ t: 20, y: 500, label: 'A', dx: 0, dy: -22, anchor: 'middle' }],
    id: 'power-growing-resistance',
    title: 'The driving force of a boat at its greatest power, and a resistance that grows with the speed',
    desc: 'A graph of force in newtons against speed in metres per second. A curve labelled F, the driving force, starts high on the left and falls as the speed rises. A dashed straight line labelled D, the resistance, starts at zero and rises steadily. They cross at one point, marked A. To the left of A the curve is above the line, and to the right of A the line is above the curve.',
  }),
};
