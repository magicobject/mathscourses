// Figures for the Toppling and sliding topic page (src/pages/courses/further-mechanics/toppling-sliding.html).
// A body on a slope is drawn by lamina() (src/book/fmech/figure-lib.mjs) as its cross-section through G, placed on the
// slope by bodyOnSlope below from the numbers the page uses, with the dashed vertical through G drawn down to the slope,
// so the picture cannot disagree with the working. The forces on a body on a level floor, and on a body on a slope, are
// drawn by forceDiagram() and inclinedPlane() (the A-level Mechanics library, re-exported). The plan's tiltedBody kind is
// not built: lamina's polygon option draws every tilted body this page needs (as on the suspended-bodies page).
// A figure on a question carries only the question's given values.
import { forceDiagram, inclinedPlane, lamina } from '../figure-lib.mjs';

const roundForFigure = (value) => Math.round(value * 1e4) / 1e4;
const UP = 90;
const DOWN = 270;
const RIGHT = 0;
const LEFT = 180;

/** The axes (hidden) that contain every point, with a margin. */
function fitHiddenAxes(points, margin = 1) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return { xmin: Math.floor(Math.min(...xs) - margin), xmax: Math.ceil(Math.max(...xs) + margin), ymin: Math.floor(Math.min(...ys) - margin), ymax: Math.ceil(Math.max(...ys) + margin), hidden: true };
}

/**
 * A body resting on a slope that falls to the right, its base along the slope, the slope at `slopeDegrees`. `body` is in
 * its own picture: the base along the x-axis from the lower edge A at (0, 0) up the slope, y measured at right angles to
 * the slope. Returns the slope wedge, the body's corners, G, A, and the point of the slope straight below G.
 */
export function bodyOnSlope({ body, centre, slopeDegrees, runUpFromBottom = 3, slopeLength = 16 }) {
  const slope = (slopeDegrees * Math.PI) / 180;
  const up = [-Math.cos(slope), Math.sin(slope)];
  const normal = [Math.sin(slope), Math.cos(slope)];
  const bottomEnd = [slopeLength * Math.cos(slope), 0];
  const lowerCorner = [bottomEnd[0] + runUpFromBottom * up[0], bottomEnd[1] + runUpFromBottom * up[1]];
  const placedExactly = ([x, y]) => [lowerCorner[0] + x * up[0] + y * normal[0], lowerCorner[1] + x * up[1] + y * normal[1]];
  const centreExact = placedExactly(centre);
  const alongSlopeBelowCentre = (lowerCorner[0] - centreExact[0]) / Math.cos(slope); // distance up the slope from A to the point below G
  const belowCentre = [lowerCorner[0] + alongSlopeBelowCentre * up[0], lowerCorner[1] + alongSlopeBelowCentre * up[1]];
  const wedge = [[0, 0], [roundForFigure(bottomEnd[0]), 0], [0, roundForFigure(slopeLength * Math.sin(slope))]];
  const corners = body.map((point) => placedExactly(point).map(roundForFigure));
  const centreAt = centreExact.map(roundForFigure);
  const lowerAt = lowerCorner.map(roundForFigure);
  const belowAt = belowCentre.map(roundForFigure);
  return { wedge, corners, centreAt, lowerAt, belowAt, alongSlopeBelowCentre, axes: fitHiddenAxes([...wedge, ...corners, centreAt, lowerAt, belowAt]) };
}

// the running example: a uniform block 40 cm wide and 90 cm high, drawn in units of 10 cm, G at (2, 4.5)
export const RUNNING_BLOCK = Object.freeze({ body: [[0, 0], [4, 0], [4, 9], [0, 9]], centre: [2, 4.5] });
export const TOPPLING_ANGLE = (Math.atan(2 / 4.5) * 180) / Math.PI; // 23.96 degrees
export const SLOPE_STAGES = Object.freeze({ stable: 15, toppling: TOPPLING_ANGLE, past: 32 });

function slopeFigure(stage, title, desc) {
  const resting = bodyOnSlope({ ...RUNNING_BLOCK, slopeDegrees: SLOPE_STAGES[stage] });
  return lamina({
    id: `toppling-sliding-slope-${stage}`,
    title,
    desc,
    axes: resting.axes,
    shapes: [{ kind: 'triangle', points: resting.wedge, style: 'frame' }, { kind: 'polygon', points: resting.corners, style: 'lamina' }],
    lines: [[resting.centreAt, resting.belowAt]],
    particles: [{ at: resting.lowerAt, label: 'A', side: 'below' }],
    marks: [{ at: resting.centreAt, label: 'G', side: 'left' }],
  });
}

export const FIGURES = {
  // ---- lesson 1: where the reaction acts ----
  'toppling-sliding-floor-gentle': () => forceDiagram({
    id: 'toppling-sliding-floor-gentle',
    title: 'A block on a rough level floor pushed gently near its top, with the normal reaction moved towards the front edge',
    desc: 'A block resting on hatched level ground. An arrow labelled 50 N points to the right from near the top of the block: the push. An arrow labelled 300 N points straight down from the middle of the block: the weight. An arrow labelled R points straight up, drawn to the right of the middle, part of the way towards the right-hand bottom edge: the normal reaction. An arrow labelled F points to the left along the bottom of the block: the friction.',
    body: 'block',
    surface: 'below',
    forces: [{ label: '300 N', angle: DOWN }, { label: 'R', angle: UP, offset: -15 }, { label: 'F', angle: LEFT, offset: 20 }, { label: '50 N', angle: RIGHT, offset: 20 }],
  }),
  'toppling-sliding-floor-edge': () => forceDiagram({
    id: 'toppling-sliding-floor-edge',
    title: 'The same block pushed harder, on the point of toppling, with the normal reaction at the front edge',
    desc: 'The block of the previous figure on hatched level ground. An arrow labelled 75 N points to the right from near the top of the block: the push. An arrow labelled 300 N points straight down from the middle: the weight. An arrow labelled R points straight up from the right-hand bottom edge of the block: the normal reaction has moved as far as it can go. An arrow labelled F points to the left along the bottom of the block: the friction.',
    body: 'block',
    surface: 'below',
    forces: [{ label: '300 N', angle: DOWN }, { label: 'R', angle: UP, offset: -38 }, { label: 'F', angle: LEFT, offset: 20 }, { label: '75 N', angle: RIGHT, offset: 20 }],
  }),

  // ---- lesson 2: the vertical through G on a slope ----
  'toppling-sliding-slope-stable': () => slopeFigure('stable',
    'A tall block on a gentle slope, with the vertical through its centre of mass meeting the slope inside the base',
    'A slope that falls to the right, drawn as a triangle outline, at 15 degrees. A tall rectangle, 4 units wide along the slope and 9 units high, stands with its base on the slope. Its centre of mass G, marked with a cross, is at its middle. A dashed vertical line runs from G straight down to the slope, meeting it between the two ends of the base, up the slope from the lower corner A. The block stays where it is.'),
  'toppling-sliding-slope-toppling': () => slopeFigure('toppling',
    'The same block on a steeper slope, on the point of toppling, with the vertical through its centre of mass passing through the lower edge A',
    'The same slope and block, with the slope steeper, at about 24 degrees. The dashed vertical line from the centre of mass G runs straight down to the lower corner A of the base, where the dot is. The block is on the point of toppling about A.'),
  'toppling-sliding-slope-past': () => slopeFigure('past',
    'The same block on a slope steeper still, with the vertical through its centre of mass falling outside the base',
    'The same slope and block, with the slope at 32 degrees. The dashed vertical line from the centre of mass G runs straight down and meets the slope below the lower corner A, outside the base. Nothing at the base can balance the turning effect of the weight, so the block turns over about A.'),

  // ---- lesson 3: sliding on a slope ----
  'toppling-sliding-slide-forces': () => inclinedPlane({
    id: 'toppling-sliding-slide-forces',
    title: 'A block on a rough slope at an angle theta, with its weight, the normal reaction and friction up the slope',
    desc: 'A block on a slope that rises to the right at an angle theta. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the slope at a right angle: the normal reaction. An arrow labelled F points up the slope: the friction, which stops the block sliding down.',
    angle: 26.57,
    angleLabel: 'θ',
    forces: [{ label: 'mg', angle: DOWN }, { label: 'R', angle: UP, frame: 'slope', rightAngle: true }, { label: 'F', angle: RIGHT, frame: 'slope' }],
  }),

  // ---- lesson 6: a pull at an angle ----
  'toppling-sliding-pull': () => forceDiagram({
    id: 'toppling-sliding-pull',
    title: 'A crate on a rough level floor pulled by a rope from its top front corner at an angle alpha above the horizontal',
    desc: 'A block resting on hatched level ground. An arrow labelled T points up and to the right from the top right-hand corner of the block, at an angle alpha above the horizontal: the tension in the rope. An arrow labelled 480 N points straight down from the middle: the weight. An arrow labelled R points straight up from the right-hand bottom edge: the normal reaction when the crate is on the point of toppling. An arrow labelled F points to the left along the bottom: the friction.',
    body: 'block',
    surface: 'below',
    forces: [{ label: '480 N', angle: DOWN }, { label: 'R', angle: UP, offset: -38 }, { label: 'F', angle: LEFT, offset: 20 }, { label: 'T', angle: 36.87 }],
    marks: [{ from: 0, to: 36.87, label: 'α' }],
  }),
};
