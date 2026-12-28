// Figures for the Mechanics "The path of a projectile" topic page (src/pages/courses/a-level-mechanics/projectile-path.html),
// all drawn by src/book/mech/figure-lib.mjs from the numbers they show, so a picture cannot disagree with the working.
// A launch is the true parabola at equal scales (projectilePath). Several paths on one picture, a target and a graph of
// a path's equation are motionGraph pictures of y against x (not at equal scales on the two axes: the caption says so).
// A wall or fence is drawn with the library's `walls` option on a launch picture. On the graphs of y against x, which have
// no wall, the top of a wall is a labelled point. A figure for a question carries only the question's given values: an
// unknown is a letter, and `hideDerived` takes off the derived data-* (flight time, range, greatest height), so no figure
// says an answer, even in its markup.
import { projectilePath, motionGraph, forceDiagram } from '../figure-lib.mjs';
import { insertBefore, placesOn } from '../graph-places.mjs';

const GRAVITY = 9.8;
const DEGREE = '\u00b0';
const THETA = '\u03b8';
const SPEED_UNIT = 'm s^-1';

const degrees = (radians) => (radians * 180) / Math.PI;
const radians = (angleInDegrees) => (angleInDegrees * Math.PI) / 180;

/** The height of the path at distance x across, for a launch at `speed` with tan(angle) = `tangent` (equation of the path). */
const pathHeight = (speed, tangent) => (x) => x * tangent - (GRAVITY * (1 + tangent * tangent) * x * x) / (2 * speed * speed);
/** The distance across at which a launch from level ground comes back to the launch level. */
const levelRange = (speed, tangent) => (2 * speed * speed * tangent) / (GRAVITY * (1 + tangent * tangent));
/** The two values of tan(angle) that send a launch at `speed` through the point (x, y), smaller first. */
const tangentsThrough = (speed, x, y) => {
  const squareTerm = (GRAVITY * x * x) / (2 * speed * speed);
  const root = Math.sqrt(x * x - 4 * squareTerm * (y + squareTerm));
  return [(x - root) / (2 * squareTerm), (x + root) / (2 * squareTerm)];
};

/** The launch speed at `angleInDegrees` that takes the path exactly through (x, y). */
const speedToClear = (angleInDegrees, x, y) => Math.sqrt((GRAVITY * x * x) / (2 * Math.cos(radians(angleInDegrees)) ** 2 * (x * Math.tan(radians(angleInDegrees)) - y)));

/**
 * A projectile path from level ground or a height. Give the launch as `speed` and `angle`, or as its two parts `across`
 * and `up`. `asked` is true on a question figure, which then hides its derived data. `walls` is [{ x, height, label }].
 */
const flight = ({ id, title, desc, speed, angle, across, up, height = 0, labels = {}, components = null, walls = [], asked = false }) => {
  const launchSpeed = speed ?? Math.hypot(across, up);
  const launchAngle = angle ?? degrees(Math.atan2(up, across));
  return projectilePath({ speed: launchSpeed, angle: launchAngle, height, g: GRAVITY, labels, components, walls, hideDerived: asked, id, title, desc });
};

/** y against x for one or two paths of the same speed (given by tan of the angle), with labelled marks. */
const pathGraph = ({ id, title, desc, speed, tangents, names = ['', ''], x, y, marks = [], labelAt = {}, secondLabelAt = {} }) => {
  const [firstTangent, secondTangent] = tangents;
  const first = { curve: pathHeight(speed, firstTangent), domain: [0, levelRange(speed, firstTangent)] };
  const second = secondTangent === undefined ? null : { curve: pathHeight(speed, secondTangent), domain: [0, levelRange(speed, secondTangent)], label: names[1], labelAt: { dx: -10, dy: -12, anchor: 'end', ...secondLabelAt } };
  return motionGraph({ kind: 'displacement-time', ...first, second, lineLabel: second ? names[0] : '', labelAt, xName: 'x', xUnit: 'm', yName: 'y', yUnit: 'm', x, y, marks, tickHalo: true, id, title, desc });
};

const STEEP_NAME_AT = Object.freeze({ dx: -88, dy: -284, anchor: 'start' }); // beside the top of the steep path, away from the wall

/** A dotted path at `speed` with tan(angle) = `tangent`. `at` gives the place of (across, up) on the graph it is added to. */
const thirdPath = (at, speed, tangent) => {
  const [height, end] = [pathHeight(speed, tangent), levelRange(speed, tangent)];
  const points = Array.from({ length: 81 }, (_, i) => (end * i) / 80).map((across) => at(across, height(across)).join(','));
  return `<polyline class="curve-c" data-tangent="${tangent}" points="${points.join(' ')}"/>`;
};

/**
 * The same graph with the wall drawn, from the ground to its top at `wall` = { x, height }, and, when `between` is given (tan of
 * a third launch angle), a dotted path between the two. The places come from the graph's own tick marks.
 */
const wallGraph = ({ wall, between = null, ...options }) => {
  const svg = pathGraph(options);
  const at = placesOn(svg, options);
  const [[wallX, footY], [, topY]] = [at(wall.x, 0), at(wall.x, wall.height)];
  let extra = `<line class="support" style="stroke-width:8" data-wall="${wall.x},${wall.height}" x1="${wallX}" y1="${footY}" x2="${wallX}" y2="${topY}"/>`;
  if (between) {
    const [nameX, nameY] = at(between.nameAt.x, between.nameAt.y);
    extra += `${thirdPath(at, options.speed, between.tangent)}<text class="svg-t small halo" x="${nameX}" y="${nameY}" text-anchor="middle">${between.name}</text>`;
  }
  return insertBefore(svg, '<circle class="pt"', extra);
};

/** Three paths at one speed (tan of each launch angle): solid, dashed and dotted. */
const threePaths = ({ tangents: [first, second, third], ...options }) => {
  const svg = pathGraph({ ...options, tangents: [first, second] });
  return insertBefore(svg, '<circle class="pt"', thirdPath(placesOn(svg, options), options.speed, third));
};

/** A sight line from the launch point to a target: the given values only, no path, so no angle is shown. */
const targetSketch = ({ id, title, desc, across, up, targetLabel, x, y }) => motionGraph({
  kind: 'displacement-time', points: [[0, 0], [across, up]], xName: 'x', xUnit: 'm', yName: 'y', yUnit: 'm', x, y,
  marks: [{ t: across, y: up, label: targetLabel, dx: -12, dy: up >= 0 ? -14 : 24, anchor: 'end' }], tickHalo: true, id, title, desc,
});

/** Where the paths with tan(angle) 0.75 and 2 cross at a speed of 20: the two values of k for one target add up to 2u^2/(gx). */
const REACH_CROSSING = (() => { const x = (2 * 20 * 20) / (GRAVITY * (0.75 + 2)); return { x, y: pathHeight(20, 0.75)(x) }; })();

export const FIGURES = {
  // ---- section 1: from two motions to one equation ----
  'projectile-path-intro': () => flight({
    id: 'projectile-path-intro', across: 10, up: 14,
    labels: { speed: 'u', angle: THETA, range: 'X' }, components: { across: '10', up: '14' },
    title: 'A ball launched with parts 10 across and 14 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 10 metres per second across and 14 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked, and the two parts are dashed arrows. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-worked-parts': () => flight({
    id: 'projectile-path-worked-parts', across: 7, up: 10.5,
    labels: { speed: 'u', angle: THETA, range: 'X' }, components: { across: '7', up: '10.5' },
    title: 'A ball launched with parts 7 across and 10.5 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 7 metres per second across and 10.5 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked, and the two parts are dashed arrows. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-worked-angle': () => flight({
    id: 'projectile-path-worked-angle', speed: 18, angle: 40,
    labels: { speed: `18 ${SPEED_UNIT}`, angle: `40${DEGREE}`, range: 'X' },
    title: 'A ball launched at 18 metres per second and 40 degrees',
    desc: 'The path of a ball launched from level ground at 18 metres per second at 40 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the 40 degree angle marked. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-faded-height': () => flight({
    id: 'projectile-path-faded-height', speed: 24, angle: 25, asked: true,
    labels: { speed: `24 ${SPEED_UNIT}`, angle: `25${DEGREE}`, range: 'X' },
    title: 'A ball launched at 24 metres per second and 25 degrees',
    desc: 'The path of a ball launched from level ground at 24 metres per second at 25 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the 25 degree angle marked. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-question-parts': () => flight({
    id: 'projectile-path-question-parts', across: 5, up: 12, asked: true,
    labels: { speed: 'u', range: 'X' }, components: { across: '5', up: '12' },
    title: 'A ball launched with parts 5 across and 12 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 5 metres per second across and 12 metres per second up, drawn to scale. The launch velocity u is marked, and the two parts are dashed arrows. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-question-height': () => flight({
    id: 'projectile-path-question-height', speed: 25, angle: 30, asked: true,
    labels: { speed: `25 ${SPEED_UNIT}`, angle: `30${DEGREE}`, range: 'X' },
    title: 'A ball hit at 25 metres per second and 30 degrees',
    desc: 'The path of a ball hit from level ground at 25 metres per second at 30 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the 30 degree angle marked. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),

  // ---- section 2: the launch angle for a target ----
  'projectile-path-worked-two-angles': () => pathGraph({
    id: 'projectile-path-worked-two-angles', speed: 28, tangents: tangentsThrough(28, 48, 10), names: ['flat', 'steep'],
    x: [0, 80, 10], y: [0, 40, 10], marks: [{ t: 48, y: 10, label: 'target', dx: 12, dy: -14 }],
    title: 'Two paths at 28 metres per second through a target 48 metres across and 10 metres up',
    desc: 'Height y in metres against distance across x in metres, not drawn at equal scales. Two curves leave the launch point at the origin and both pass through the target point 48 metres across and 10 metres up. The solid curve is flat and long, and the dashed curve is steep and shorter. Both come back to the ground.',
  }),
  'projectile-path-worked-level': () => pathGraph({
    id: 'projectile-path-worked-level', speed: 20, tangents: tangentsThrough(20, 35, 0), names: ['flat', 'steep'], labelAt: { dx: -300, dy: -104 }, secondLabelAt: { dx: -90, dy: -150, anchor: 'start' },
    x: [0, 40, 10], y: [0, 20, 5], marks: [{ t: 35, y: 0, label: 'target', dx: 0, dy: -48, anchor: 'middle' }],
    title: 'Two paths at 20 metres per second to a target on the ground 35 metres away',
    desc: 'Height y in metres against distance across x in metres, not drawn at equal scales. Two curves leave the launch point at the origin and both come down at the target on the ground 35 metres away. The solid curve is low and flat, and the dashed curve rises higher and is steep.',
  }),
  'projectile-path-faded-target': () => targetSketch({
    id: 'projectile-path-faded-target', across: 34, up: 5, targetLabel: 'target', x: [0, 40, 10], y: [0, 8, 2],
    title: 'A target 34 metres across and 5 metres up from the launch point',
    desc: 'Height y in metres against distance across x in metres, not drawn at equal scales. A straight line from the launch point at the origin to a point marked target, 34 metres across and 5 metres up. The line is only a guide to where the target is; it is not the path.',
  }),
  'projectile-path-question-target': () => targetSketch({
    id: 'projectile-path-question-target', across: 20, up: 4, targetLabel: 'target', x: [0, 25, 5], y: [0, 6, 2],
    title: 'A target 20 metres across and 4 metres up from the launch point',
    desc: 'Height y in metres against distance across x in metres, not drawn at equal scales. A straight line from the launch point at the origin to a point marked target, 20 metres across and 4 metres up. The line is only a guide to where the target is; it is not the path.',
  }),
  'projectile-path-question-below': () => targetSketch({
    id: 'projectile-path-question-below', across: 20, up: -10, targetLabel: 'target', x: [0, 25, 5], y: [-12, 4, 4],
    title: 'A target 20 metres across and 10 metres below the launch point',
    desc: 'Height y in metres against distance across x in metres, not drawn at equal scales, with the vertical axis running below zero. A straight line from the launch point at the origin to a point marked target, 20 metres across and 10 metres below the launch point. The line is only a guide to where the target is; it is not the path.',
  }),

  // A solution figure, drawn after the answer: the throw below the horizontal, from a height of 10 m, lands 20 m across.
  'projectile-path-below-solution': () => flight({
    id: 'projectile-path-below-solution', speed: 15, angle: degrees(Math.atan(tangentsThrough(15, 20, -10)[0])), height: 10,
    labels: { speed: `15 ${SPEED_UNIT}`, angle: `3.6${DEGREE}`, height: '10 m', range: 'X' },
    title: 'A throw at 15 metres per second, 3.6 degrees below the horizontal, from 10 metres up',
    desc: 'The path of a ball thrown from a point 10 metres above level ground at 15 metres per second, 3.6 degrees below the horizontal, drawn to scale. It curves down and lands 20 metres across. The launch velocity is a dashed arrow pointing slightly downwards. The height is a dimension line labelled 10 m, and the horizontal distance to the landing point is a dimension line labelled X.',
  }),

  // ---- section 3: greatest range and the 45 degree result ----
  'projectile-path-intro-range': () => motionGraph({
    kind: 'displacement-time', curve: (angle) => ((20 * 20) / GRAVITY) * Math.sin(2 * radians(angle)), domain: [0, 90],
    xName: '\u03b8', xUnit: '\u00b0', yName: 'X', yUnit: 'm', x: [0, 90, 15], y: [0, 45, 10], tickHalo: true,
    marks: [{ t: 30, y: ((20 * 20) / GRAVITY) * Math.sin(radians(60)), label: '30\u00b0', dx: -12, dy: -14, anchor: 'end' }, { t: 45, y: (20 * 20) / GRAVITY, label: '45\u00b0', dx: 0, dy: -14, anchor: 'middle' }, { t: 60, y: ((20 * 20) / GRAVITY) * Math.sin(radians(120)), label: '60\u00b0', dx: 12, dy: -14 }],
    id: 'projectile-path-intro-range',
    title: 'The range of a launch at 20 metres per second, for every angle from 0 to 90 degrees',
    desc: 'A curve of the range X in metres against the launch angle theta in degrees, for a launch at 20 metres per second from level ground. It rises from zero at 0 degrees to a peak at 45 degrees, then falls back to zero at 90 degrees, and it is the same height at 30 degrees as at 60 degrees. Three points are marked, at 30, 45 and 60 degrees.',
  }),
  'projectile-path-worked-derive': () => flight({
    id: 'projectile-path-worked-derive', speed: 20, angle: 40,
    labels: { speed: 'u', angle: THETA, maxHeight: 'H', range: 'X' },
    title: 'A launch at speed u and angle theta, with its range X and greatest height H',
    desc: 'The path of a ball launched from level ground at speed u and angle theta above the horizontal, drawn to scale. The launch velocity is a long arrow with the angle marked. The greatest height is a dimension line labelled H, and the horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-worked-greatest': () => flight({
    id: 'projectile-path-worked-greatest', speed: 24, angle: 45,
    labels: { speed: `24 ${SPEED_UNIT}`, angle: `45${DEGREE}`, range: 'X' },
    title: 'A launch at 24 metres per second and 45 degrees',
    desc: 'The path of a ball launched from level ground at 24 metres per second at 45 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the 45 degree angle marked. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-worked-same-range': () => pathGraph({
    id: 'projectile-path-worked-same-range', speed: 18, tangents: [Math.tan(radians(20)), Math.tan(radians(70))], names: ['20\u00b0', '70\u00b0'],
    x: [0, 25, 5], y: [0, 20, 5], marks: [{ t: levelRange(18, Math.tan(radians(20))), y: 0, label: 'lands', dx: 0, dy: -48, anchor: 'middle' }],
    title: 'Two launches at 18 metres per second, at 20 degrees and at 70 degrees, landing in the same place',
    desc: 'Height y in metres against distance across x in metres, not drawn at equal scales. Two curves leave the launch point at the origin and both come down at the same point on the ground. The solid curve is the 20 degree launch, low and flat. The dashed curve is the 70 degree launch, high and steep.',
  }),
  'projectile-path-faded-range': () => flight({
    id: 'projectile-path-faded-range', speed: 25, angle: 32, asked: true,
    labels: { speed: `25 ${SPEED_UNIT}`, angle: `32${DEGREE}`, range: 'X' },
    title: 'A ball hit at 25 metres per second and 32 degrees',
    desc: 'The path of a ball hit from level ground at 25 metres per second at 32 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the 32 degree angle marked. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-question-range': () => flight({
    id: 'projectile-path-question-range', speed: 23, angle: 38, asked: true,
    labels: { speed: `23 ${SPEED_UNIT}`, angle: `38${DEGREE}`, range: 'X' },
    title: 'A ball launched at 23 metres per second and 38 degrees',
    desc: 'The path of a ball launched from level ground at 23 metres per second at 38 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the 38 degree angle marked. The horizontal distance from the launch point to the landing point is a dimension line labelled X, the unknown.',
  }),
  'projectile-path-question-greatest-height': () => flight({
    id: 'projectile-path-question-greatest-height', speed: 26, angle: 50, asked: true,
    labels: { speed: `26 ${SPEED_UNIT}`, angle: `50${DEGREE}`, maxHeight: 'H' },
    title: 'A ball launched at 26 metres per second and 50 degrees',
    desc: 'The path of a ball launched from level ground at 26 metres per second at 50 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the 50 degree angle marked. The greatest height above the ground is a dimension line labelled H, the unknown.',
  }),

  'projectile-path-worked-highest': () => flight({
    id: 'projectile-path-worked-highest', across: 10, up: 14,
    labels: { angle: THETA, maxHeight: 'H', range: 'X' },
    title: 'The path y = 1.4x \u2212 0.049x\u00b2 with its range X and greatest height H',
    desc: 'The path of a ball launched from level ground, drawn to scale, whose equation is y equals 1.4 x minus 0.049 x squared. The greatest height is a dimension line labelled H, half way across, and the horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),

  // ---- section 4: hitting a target and clearing a wall ----
  'projectile-path-worked-wall': () => wallGraph({
    wall: { x: 30, height: 2.5 }, secondLabelAt: STEEP_NAME_AT,
    id: 'projectile-path-worked-wall', speed: 21, tangents: [0.5, 2.5], names: ['flat', 'steep'],
    x: [0, 50, 10], y: [0, 20, 5], marks: [{ t: 30, y: 2.5, label: 'top of wall', dx: 14, dy: -16 }],
    title: 'Two paths at 21 metres per second that touch the top of a wall 30 metres away',
    desc: 'Height y in metres against distance across x in metres, not drawn at equal scales. Two curves leave the launch point at the origin and both pass through the marked point, the top of a wall that stands 30 metres across with its top 2.5 metres up. The solid curve is flat and the dashed curve is steep. The wall is an upright line from the ground to the marked point.',
  }),
  'projectile-path-worked-wall-between': () => wallGraph({
    id: 'projectile-path-worked-wall-between', speed: 21, tangents: [0.5, 2.5], names: ['flat', 'steep'], labelAt: { dx: -200, dy: -16 },
    secondLabelAt: STEEP_NAME_AT, wall: { x: 30, height: 2.5 }, between: { tangent: 1, name: 'between: clears', nameAt: { x: 38, y: 12 } },
    x: [0, 50, 10], y: [0, 20, 5], marks: [{ t: 30, y: 2.5, label: 'wall', dx: 16, dy: -10 }],
    title: 'A path between the two grazing paths, passing well above the wall',
    desc: 'The same two curves and the same wall, 30 metres across and 2.5 metres high. The solid curve is flat, the dashed curve is steep, and both pass through the top of the wall. A third, dotted curve is launched at an angle between the other two. It is labelled between: clears, and it is 10 metres up when it reaches the wall, well above the top.',
  }),
  'projectile-path-worked-speed': () => flight({
    id: 'projectile-path-worked-speed', speed: speedToClear(40, 25, 3), angle: 40,
    labels: { speed: 'u', angle: `40${DEGREE}`, range: 'X' }, walls: [{ x: 25, height: 3, label: '3 m' }],
    title: 'A ball launched at 40 degrees that grazes a wall',
    desc: 'The path of a ball launched from level ground at an angle of 40 degrees above the horizontal, drawn to scale, with the launch speed u unknown. The launch velocity is a long arrow with the 40 degree angle marked. The ball passes exactly through the top of a wall 25 metres across and 3 metres high; the wall is drawn as a post labelled 3 m. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-worked-cliff': () => flight({
    id: 'projectile-path-worked-cliff', speed: 12, angle: 30, height: 20,
    labels: { speed: `12 ${SPEED_UNIT}`, angle: `30${DEGREE}`, height: '20 m', range: 'X', angleAt: [62, 22] }, // the angle's name sits under the path, beside its arc
    title: 'A stone thrown at 12 metres per second and 30 degrees from the top of a cliff 20 metres high',
    desc: 'The path of a stone thrown from the top of a cliff 20 metres above the sea, drawn to scale. It leaves at 12 metres per second at 30 degrees above the horizontal, rises a little, then curves down to the sea. The height of the cliff is a dimension line labelled 20 m, and the horizontal distance from the cliff to the landing point is a dimension line labelled X.',
  }),
  'projectile-path-faded-wall': () => targetSketch({
    id: 'projectile-path-faded-wall', across: 20, up: 1.8, targetLabel: 'top of wall', x: [0, 25, 5], y: [0, 3, 1],
    title: 'The top of a wall 20 metres across and 1.8 metres up from the launch point',
    desc: 'Height y in metres against distance across x in metres, not drawn at equal scales. A straight line from the launch point at the origin to a point marked top of wall, 20 metres across and 1.8 metres up. The line is only a guide to where the top of the wall is; it is not the path. The wall itself is not drawn.',
  }),
  'projectile-path-question-wall': () => targetSketch({
    id: 'projectile-path-question-wall', across: 40, up: 2, targetLabel: 'top of wall', x: [0, 50, 10], y: [0, 4, 1],
    title: 'The top of a wall 40 metres across and 2 metres up from the launch point',
    desc: 'Height y in metres against distance across x in metres, not drawn at equal scales. A straight line from the launch point at the origin to a point marked top of wall, 40 metres across and 2 metres up. The line is only a guide to where the top of the wall is; it is not the path. The wall itself is not drawn.',
  }),
  'projectile-path-question-bridge': () => flight({
    id: 'projectile-path-question-bridge', speed: 16, angle: 25, height: 12, asked: true,
    labels: { speed: `16 ${SPEED_UNIT}`, angle: `25${DEGREE}`, height: '12 m', range: 'X' },
    title: 'A stone thrown at 16 metres per second and 25 degrees from a bridge 12 metres above a river',
    desc: 'The path of a stone thrown from a bridge 12 metres above a river, drawn to scale. It leaves at 16 metres per second at 25 degrees above the horizontal, and curves down to the river. The height of the bridge is a dimension line labelled 12 m, and the horizontal distance from the bridge to the landing point is a dimension line labelled X, the unknown.',
  }),

  // ---- flip it ----
  'projectile-path-flip-worked-equation': () => motionGraph({
    kind: 'displacement-time', curve: (x) => 2 * x - 0.05 * x * x, domain: [0, 40], xName: 'x', xUnit: 'm', yName: 'y', yUnit: 'm',
    x: [0, 45, 5], y: [0, 25, 5], tickHalo: true,
    id: 'projectile-path-flip-worked-equation',
    title: 'The path with equation y = 2x \u2212 0.05x\u00b2',
    desc: 'A curve of the height y in metres against the distance across x in metres, not drawn at equal scales. It rises from the origin to a peak and falls back to the ground at 40 metres across. It is the path whose equation is y equals 2x minus 0.05 x squared.',
  }),
  'projectile-path-flip-worked-points': () => motionGraph({
    kind: 'displacement-time', curve: (x) => 0.9 * x - 0.02 * x * x, domain: [0, 45], xName: 'x', xUnit: 'm', yName: 'y', yUnit: 'm',
    x: [0, 45, 5], y: [0, 12, 2], tickHalo: true,
    marks: [{ t: 10, y: 7, label: '(10, 7)', dx: -12, dy: -14, anchor: 'end' }, { t: 20, y: 10, label: '(20, 10)', dx: 12, dy: -14 }],
    id: 'projectile-path-flip-worked-points',
    title: 'A path through the points (10, 7) and (20, 10)',
    desc: 'A curve of the height y in metres against the distance across x in metres, not drawn at equal scales. It rises from the origin to a peak and falls back to the ground. Two points on it are marked and labelled: 10 metres across and 7 metres up, and 20 metres across and 10 metres up.',
  }),
  'projectile-path-flip-faded-peak': () => motionGraph({
    kind: 'displacement-time', curve: (x) => (4 * 8 * x * (50 - x)) / (50 * 50), domain: [0, 50], xName: 'x', xUnit: 'm', yName: 'y', yUnit: 'm',
    x: [0, 60, 10], y: [0, 10, 2], tickHalo: true,
    marks: [{ t: 25, y: 8, label: 'greatest height 8 m', dx: 0, dy: -14, anchor: 'middle' }, { t: 50, y: 0, label: 'lands', dx: 0, dy: -14, anchor: 'middle' }],
    id: 'projectile-path-flip-faded-peak',
    title: 'A path that reaches 8 metres up and lands 50 metres away',
    desc: 'A curve of the height y in metres against the distance across x in metres, not drawn at equal scales. It rises from the origin to a peak 8 metres up, halfway across, and falls to the ground at 50 metres across. The peak and the landing point are marked and labelled.',
  }),
  'projectile-path-flip-question-peak': () => motionGraph({
    kind: 'displacement-time', curve: (x) => (4 * 7.5 * x * (40 - x)) / (40 * 40), domain: [0, 40], xName: 'x', xUnit: 'm', yName: 'y', yUnit: 'm',
    x: [0, 50, 10], y: [0, 10, 2], tickHalo: true,
    marks: [{ t: 20, y: 7.5, label: 'greatest height 7.5 m', dx: 0, dy: -14, anchor: 'middle' }, { t: 40, y: 0, label: 'lands', dx: 0, dy: -14, anchor: 'middle' }],
    id: 'projectile-path-flip-question-peak',
    title: 'A path that reaches 7.5 metres up and lands 40 metres away',
    desc: 'A curve of the height y in metres against the distance across x in metres, not drawn at equal scales. It rises from the origin to a peak 7.5 metres up, halfway across, and falls to the ground at 40 metres across. The peak and the landing point are marked and labelled.',
  }),

  // ---- modelling assumptions ----
  'projectile-path-model-weight': () => forceDiagram({
    body: 'particle', bodyLabel: 'ball', key: true,
    forces: [{ label: 'W', angle: 270 }, { label: 'v', angle: 50, kind: 'velocity' }],
    id: 'projectile-path-model-weight',
    title: 'The model: a ball in flight with only its weight acting',
    desc: 'A dot labelled ball with one solid arrow straight down for its weight W, the only force in the model. A dashed arrow up and to the right shows its velocity v, which is not a force.',
  }),
  'projectile-path-model-drag': () => forceDiagram({
    body: 'particle', bodyLabel: 'ball', key: true,
    forces: [{ label: 'W', angle: 270 }, { label: 'D', angle: 230, kind: 'force' }, { label: 'v', angle: 50, kind: 'velocity' }],
    id: 'projectile-path-model-drag',
    title: 'A real ball in flight: its weight and the force of air resistance',
    desc: 'A dot labelled ball with two solid force arrows: the weight W straight down, and the air resistance D pointing down and to the left, opposite to the velocity. A dashed arrow up and to the right shows its velocity v. The model leaves out D.',
  }),
  'projectile-path-model-path': () => flight({
    id: 'projectile-path-model-path', speed: 21, angle: 35,
    labels: { speed: `21 ${SPEED_UNIT}`, angle: `35${DEGREE}`, maxHeight: 'H', range: 'X' },
    title: 'The path the model gives for a launch at 21 metres per second and 35 degrees',
    desc: 'The path of a ball launched from level ground at 21 metres per second at 35 degrees above the horizontal, drawn to scale. The path is the same shape on the way up as on the way down. The greatest height is a dimension line labelled H, and the horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),

  // ---- mixed review ----
  'projectile-path-review-fence': () => flight({
    id: 'projectile-path-review-fence', speed: 30, angle: 40, asked: true,
    labels: { speed: `30 ${SPEED_UNIT}`, angle: `40${DEGREE}`, range: 'X' }, walls: [{ x: 45, height: 2.4, label: 'fence 2.4 m' }],
    title: 'A ball hit at 30 metres per second and 40 degrees towards a fence',
    desc: 'The path of a ball hit from level ground at 30 metres per second at 40 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the 40 degree angle marked. A fence 2.4 metres high stands 45 metres across, drawn as a post labelled fence 2.4 m. The horizontal distance from the launch point to the landing point is a dimension line labelled X.',
  }),
  // ---- section 2: how many launch angles a target has ----
  'projectile-path-reach': () => threePaths({
    id: 'projectile-path-reach', speed: 20, tangents: [0.75, 2, 1.2], names: ['flat', 'steep'], labelAt: { dx: -300, dy: -34 }, secondLabelAt: { dx: -110, dy: -260, anchor: 'start' }, x: [0, 50, 10], y: [0, 20, 5],
    marks: [{ t: REACH_CROSSING.x, y: REACH_CROSSING.y, label: 'two paths', dx: -12, dy: 32, anchor: 'end' }, { t: 38, y: 13, label: 'out of reach', dx: 0, dy: -18, anchor: 'middle' }],
    title: 'Three paths at one speed, a target that two of them pass through and a target that is out of reach',
    desc: 'A graph of height in metres against distance in metres. Three curved paths leave the origin at the same speed and different angles: a flat solid one, a steep dashed one and a dotted one between them. The solid and dashed paths cross at a marked point labelled two paths. Another marked point, further to the right and higher up, is labelled out of reach. All three paths pass below it.',
  }),
};
