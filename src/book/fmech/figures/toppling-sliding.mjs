// Figures for the Toppling and sliding topic page (src/pages/courses/further-mechanics/toppling-sliding.html).
// A body on a slope is drawn by lamina() (src/book/fmech/figure-lib.mjs) as its cross-section through G, placed on the
// slope by bodyOnSlope below from the numbers the page uses, with the dashed vertical through G drawn down to the slope,
// so the picture cannot disagree with the working. The forces on a body on a level floor, and on a body on a slope, are
// drawn by forceDiagram() and inclinedPlane() (the A-level Mechanics library, re-exported). The plan's tiltedBody kind is
// not built: lamina's polygon option draws every tilted body this page needs (as on the suspended-bodies page).
// A figure on a question carries only the question's given values.
import { forceDiagram, inclinedPlane, lamina } from '../figure-lib.mjs';
import { arrowSvg, cross, curveThrough, dimension, dot, fmt, guideLine, polygonOf, rightAngleMark, sketch, solidLine, surface, words } from '../figure-parts.mjs';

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

/**
 * A body at the point of toppling, drawn to scale on its slope: `outline` is in its own picture with the lower edge at (0, 0),
 * the base up the slope along x and y at right angles to the slope. G is `height` above K, and K is `fromEdge` up the slope from the lower edge.
 */
function topplingPanel({ outline, joins = [], fromEdge, height, edgeName, edgeText = '', heightText = '', isHeightOutside = false, unit, edgeAt }) {
  const slope = Math.atan(fromEdge / height);
  const at = ([along, away]) => [edgeAt[0] + unit * (away * Math.sin(slope) - along * Math.cos(slope)), edgeAt[1] - unit * (along * Math.sin(slope) + away * Math.cos(slope))];
  const [footAt, centreAt] = [[fromEdge, 0], [fromEdge, height]].map(at);
  const baseLength = Math.max(...outline.filter(([, away]) => away === 0).map(([along]) => along));
  const degrees = (slope * 180) / Math.PI;
  const beside = ([x, y], by) => [x - by * Math.cos(slope), y - by * Math.sin(slope)]; // up the slope from the line K G
  const [middleX, middleY] = beside([footAt[0] + (centreAt[0] - footAt[0]) * 0.72, footAt[1] + (centreAt[1] - footAt[1]) * 0.72], 12);
  return [
    polygonOf(outline.map(at), 'wedge', `data-topples-at="${fmt(degrees)}" data-lower-edge="${edgeName}"`), joins.map(([from, to]) => solidLine(at(from), at(to), 'line')),
    surface(at([-46 / unit, 0]), at([baseLength + 30 / unit, 0]), [-12 * Math.sin(slope) - 4, 12 * Math.cos(slope)]),
    guideLine(centreAt, edgeAt), solidLine(centreAt, footAt, 'shade-split'), rightAngleMark(footAt, 180 - degrees - 90, 14),
    edgeText ? dimension(footAt, edgeAt, -34, edgeText, [-10, 30, 'end'], { guideGap: 0 }) : '', 
    heightText && !isHeightOutside ? words([middleX, middleY + 9], heightText, { anchor: 'end', small: true }) : '',
    isHeightOutside ? [guideLine(centreAt, at([baseLength, height])), dimension(at([baseLength, 0]), at([baseLength, height]), 26, heightText, [-14, -8, 'end'])] : '',
    dot(edgeAt, 8), words([edgeAt[0] + 24, edgeAt[1] + 4], edgeName, { anchor: 'start' }), words([at([fromEdge + 26 / unit, -30 / unit])[0], at([fromEdge + 26 / unit, -30 / unit])[1] + 9], 'K'),
    cross(centreAt, 'G'), words([centreAt[0] + 14, centreAt[1] - 12], 'G', { anchor: 'start' }),
  ];
}

/** Lesson 2's packing case, in units of 10 cm: K is 16 cm from A and 44 cm from B, and G is 40 cm above the base. The height is not given, so it is not labelled. */
export const PACKING_CASE = Object.freeze({ width: 6, drawnHeight: 6.6, height: 4, fromA: 1.6, fromB: 4.4 });
function packingCaseFigure(meta) {
  const { width, drawnHeight, height, fromA, fromB } = PACKING_CASE;
  const shared = { outline: [[0, 0], [width, 0], [width, drawnHeight], [0, drawnHeight]], height, unit: 31, heightText: '40 cm' };
  return sketch('unevenCase', meta, 720, 440, [
    words([24, 34], 'A lower', { anchor: 'start' }), words([370, 34], 'B lower', { anchor: 'start' }),
    topplingPanel({ ...shared, fromEdge: fromA, edgeName: 'A', edgeText: '16 cm', edgeAt: [214, 350] }), topplingPanel({ ...shared, fromEdge: fromB, edgeName: 'B', edgeText: '44 cm', isHeightOutside: true, edgeAt: [540, 350] }),
  ]);
}

/** Lesson 4's number line: the running block's toppling angle and the sliding angle for a coefficient of friction of 0.5. */
export const SLIDING_ANGLE = (Math.atan(0.5) * 180) / Math.PI; // 26.57 degrees
function numberLineFigure(meta) {
  const [left, perDegree, y] = [50, 6.8, 150];
  const x = (degrees) => left + degrees * perDegree;
  return sketch('angleLine', meta, 720, 290, [
    solidLine([left, y], [x(90), y]), [0, 30, 60, 90].map((degrees) => [solidLine([x(degrees), y - 8], [x(degrees), y + 8], 'tick'), words([x(degrees), y + 38], `${degrees}\u00b0`, { small: true })]),
    curveThrough([[left, y], [x(TOPPLING_ANGLE), y]], 'curve'), words([x(TOPPLING_ANGLE / 2), y - 18], 'at rest', { small: true }),
    guideLine([x(TOPPLING_ANGLE), y], [x(TOPPLING_ANGLE), y - 104]), guideLine([x(SLIDING_ANGLE), y], [x(SLIDING_ANGLE), y - 64]),
    dot([x(TOPPLING_ANGLE), y], 7), dot([x(SLIDING_ANGLE), y], 7),
    words([x(TOPPLING_ANGLE) + 12, y - 88], '24.0\u00b0: would topple', { anchor: 'start', small: true }), words([x(SLIDING_ANGLE) + 12, y - 48], '26.6\u00b0: would slide', { anchor: 'start', small: true }),
    arrowSvg(left, y + 76, left + 200, y + 76, { kind: 'velocity', data: ' data-kind="slope"' }), words([left + 216, y + 85], 'the slope is raised slowly', { anchor: 'start', small: true }),
  ], `data-angles="${fmt(TOPPLING_ANGLE)},${fmt(SLIDING_ANGLE)}"`);
}

/** Lesson 7's solids, in centimetres: a cone on a cylinder of the same material, and the cone of the worked example. */
export const CONE_ON_CYLINDER = Object.freeze({ radius: 5, cylinderHeight: 6, coneHeight: 12 });
export const PLAIN_CONE = Object.freeze({ radius: 5, height: 30 });
export function centreOfConeOnCylinder() {
  const { cylinderHeight, coneHeight } = CONE_ON_CYLINDER;
  const [cylinderShare, coneShare] = [cylinderHeight, coneHeight / 3]; // each volume divided by pi r^2
  const [cylinderCentre, coneCentre] = [cylinderHeight / 2, cylinderHeight + coneHeight / 4];
  return { cylinderCentre, coneCentre, total: (cylinderShare * cylinderCentre + coneShare * coneCentre) / (cylinderShare + coneShare) };
}
const coneOnCylinderOutline = () => {
  const { radius, cylinderHeight, coneHeight } = CONE_ON_CYLINDER;
  return [[0, 0], [2 * radius, 0], [2 * radius, cylinderHeight], [radius, cylinderHeight + coneHeight], [0, cylinderHeight]];
};

function compositeUprightFigure(meta) {
  const { radius, cylinderHeight, coneHeight } = CONE_ON_CYLINDER;
  const [unit, leftX, baseY] = [22, 230, 440];
  const at = ([x, y]) => [leftX + x * unit, baseY - y * unit];
  const { cylinderCentre, coneCentre, total } = centreOfConeOnCylinder();
  const onAxis = (y, name) => [cross(at([radius, y]), name), words([at([radius, y])[0] - 16, at([radius, y])[1] + 9], name, { anchor: 'end' })];
  const rightX = at([2 * radius, 0])[0];
  return sketch('compositeSolid', meta, 720, 520, [
    polygonOf(coneOnCylinderOutline().map(at), 'wedge'), solidLine(at([0, cylinderHeight]), at([2 * radius, cylinderHeight]), 'line'), guideLine(at([radius, 0]), at([radius, cylinderHeight + coneHeight + 1])),
    onAxis(cylinderCentre, '1'), onAxis(coneCentre, '2'), onAxis(total, 'G'),
    dimension(at([0, 0]), at([0, cylinderHeight]), 40, `${cylinderHeight} cm`, [-14, 8, 'end']), dimension([leftX, at([0, cylinderHeight])[1]], [leftX, at([0, cylinderHeight + coneHeight])[1]], 40, `${coneHeight} cm`, [-14, 8, 'end'], { guides: false }), guideLine(at([radius, cylinderHeight + coneHeight]), [leftX - 48, at([0, cylinderHeight + coneHeight])[1]]),
    [[cylinderCentre, 34], [coneCentre, 134]].map(([y, out]) => [guideLine([at([radius, y])[0] + 14, at([0, y])[1]], [rightX + out + 8, at([0, y])[1]]), dimension([rightX + out, baseY], [rightX + out, at([0, y])[1]], 0, `${y} cm`, [12, 8, 'start'], { guides: false })]), guideLine([rightX, baseY], [rightX + 142, baseY]),
    dimension(at([radius, 0]), at([2 * radius, 0]), -34, `${radius} cm`, [0, 32, 'middle']),
  ], `data-centres="${[cylinderCentre, coneCentre, total].map(fmt).join(',')}"`);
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

  // ---- lesson 2: a centre of mass that is not in the middle ----
  'toppling-sliding-uneven': () => packingCaseFigure({
    id: 'toppling-sliding-uneven',
    title: 'The packing case on the point of toppling, with A as the lower edge and then with B as the lower edge',
    desc: 'Two pictures side by side of the same case on a slope that falls to the right, each at its own toppling angle. In both, G is 40 centimetres from the base, K is the foot of the perpendicular from G to the base, and a dashed vertical line runs from G down to the lower edge. On the left the lower edge is A, K is 16 centimetres from it, and the slope is gentle. On the right the lower edge is B, K is 44 centimetres from it, and the slope is much steeper.',
  }),

  // ---- lesson 4: which happens first ----
  'toppling-sliding-number-line': () => numberLineFigure({
    id: 'toppling-sliding-number-line',
    title: 'A number line of the angle of the slope from 0 to 90 degrees, with the toppling angle just before the sliding angle',
    desc: 'A number line from 0 to 90 degrees. The part from 0 to 24.0 degrees is thick and labelled at rest. A mark at 24.0 degrees is labelled would topple, and a mark just after it, at 26.6 degrees, is labelled would slide. An arrow below the line points to the right and is labelled: the slope is raised slowly. The arrow reaches 24.0 first.',
  }),

  // ---- lesson 7: cones, cylinders and composites ----
  'toppling-sliding-composite': () => compositeUprightFigure({
    id: 'toppling-sliding-composite',
    title: 'A cone on a cylinder in section, with the centre of mass of each piece and of the whole on the axis',
    desc: 'A section of a cylinder of radius 5 centimetres and height 6 centimetres with a cone of height 12 centimetres on its upper face. A dashed line is the axis. Three crosses are on it: 1, the centre of the cylinder, 3 centimetres above the base; 2, the centre of the cone, 9 centimetres above the base; and G, the centre of mass of the whole solid, between them and nearer to 1.',
  }),
  'toppling-sliding-composite-slope': () => {
    const { radius } = CONE_ON_CYLINDER;
    return sketch('solidOnSlope', {
      id: 'toppling-sliding-composite-slope',
      title: 'The cone on a cylinder on a slope, on the point of toppling about its lower edge A',
      desc: 'The solid stands on a slope that falls to the right. G is on its axis, and K is the centre of its base. A dashed vertical line runs from G straight down to A, the lowest point of the base. The angle at K between K G and the slope is a right angle. K A is labelled 5 centimetres and G K is labelled 5.4 centimetres.',
    }, 720, 510, topplingPanel({ outline: coneOnCylinderOutline(), joins: [[[0, 6], [10, 6]]], fromEdge: radius, height: centreOfConeOnCylinder().total, edgeName: 'A', edgeText: '5 cm', heightText: '5.4 cm', unit: 24, edgeAt: [340, 420] }));
  },
  'toppling-sliding-cone': () => sketch('solidOnSlope', {
    id: 'toppling-sliding-cone',
    title: 'A solid cone on a slope, on the point of toppling about its lower edge A',
    desc: 'A tall cone stands on a slope that falls to the right. G is on its axis, a quarter of the way up from the base, and K is the centre of the base. A dashed vertical line runs from G straight down to A, the lowest point of the base. The angle at K between K G and the slope is a right angle, and K A is labelled 5 centimetres.',
  }, 720, 480, topplingPanel({ outline: [[0, 0], [2 * PLAIN_CONE.radius, 0], [PLAIN_CONE.radius, PLAIN_CONE.height]], fromEdge: PLAIN_CONE.radius, height: PLAIN_CONE.height / 4, edgeName: 'A', edgeText: '5 cm', unit: 13, edgeAt: [300, 400] })),
};
