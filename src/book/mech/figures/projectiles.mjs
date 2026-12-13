// Figures for the Projectiles topic page (src/pages/courses/a-level-mechanics/projectiles.html), all drawn by
// src/book/mech/figure-lib.mjs from the numbers they show, so a picture cannot disagree with the working on the page.
// A path is the true parabola at equal scales (projectilePath), so the angle looks like the angle. A figure for a question
// carries only the question's given values: an unknown is a letter, and the figure's derived data-* (flight time, range,
// greatest height, and the launch height when that is asked for) are taken off, so no figure says an answer, even in its markup.
// A velocity is a solid arrow here only on a path figure (the library's launch arrow); the parts of a velocity are dashed.
import { projectilePath, motionGraph, forceDiagram } from '../figure-lib.mjs';

const GRAVITY = 9.8;
const DEGREE = '°';
const THETA = 'θ';
const BETA = 'β';

const degrees = (radians) => (radians * 180) / Math.PI;
const SPEED_UNIT = 'm s^-1';

/** The same figure with the named derived data-* attributes removed (the figure's own inputs stay). */
const withoutData = (svg, names) => names.reduce((drawn, name) => drawn.replace(new RegExp(` data-${name}="[^"]*"`, 'g'), ''), svg);
const DERIVED = ['flight-time', 'range', 'max-height'];

/**
 * A projectile path. Give the launch as `speed` and `angle`, or as its two parts `across` and `up` (metres per second).
 * `asked` is true on a question figure, which then loses its derived data; `alsoHide` names more data-* to take off.
 */
const flight = ({ id, title, desc, speed, angle, across, up, height = 0, labels = {}, components = null, asked = false, alsoHide = [] }) => {
  const launchSpeed = speed ?? Math.hypot(across, up);
  const launchAngle = angle ?? degrees(Math.atan2(up, across));
  const svg = projectilePath({ speed: launchSpeed, angle: launchAngle, height, g: GRAVITY, labels, components, id, title, desc });
  return asked ? withoutData(svg, [...DERIVED, ...alsoHide]) : svg;
};

export const FIGURES = {
  // ---- lesson 1: the launch velocity and its two parts ----
  'projectiles-intro-kick': () => flight({
    id: 'projectiles-intro-kick', across: 6, up: 8,
    labels: { speed: 'u', angle: THETA, range: 'x' }, components: { across: '6', up: '8' },
    title: 'A ball kicked from level ground, with the two parts of its launch velocity',
    desc: 'The curved path of a ball kicked from level ground, drawn to scale. A long arrow at the launch point is the launch velocity u, with its angle theta above the horizontal marked by an arc. Two dashed arrows are its parts: 6 metres per second across and 8 metres per second up. The ball lands on the ground at the right. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-worked-resolve': () => flight({
    id: 'projectiles-worked-resolve', speed: 18, angle: 50,
    labels: { speed: `18 ${SPEED_UNIT}`, angle: `50${DEGREE}`, range: 'x' }, components: { across: '18 cos 50' + DEGREE, up: '18 sin 50' + DEGREE },
    title: 'A launch at 18 metres per second and 50 degrees, with its two parts',
    desc: 'The path of a ball launched at 18 metres per second at 50 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the 50 degree angle marked. Its two parts are dashed arrows: the across part, labelled 18 cos 50 degrees, and the up part, labelled 18 sin 50 degrees. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-worked-components': () => flight({
    id: 'projectiles-worked-components', across: 8, up: 15,
    labels: { speed: 'u', angle: THETA , range: 'x' }, components: { across: '8', up: '15' },
    title: 'A launch velocity given by its two parts, 8 across and 15 up',
    desc: 'The path of a ball launched with a velocity whose parts are 8 metres per second across and 15 metres per second up, drawn to scale. The launch velocity is a long arrow labelled u, with the angle theta above the horizontal marked by an arc. The two parts are dashed arrows with their sizes. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-faded-resolve': () => flight({
    id: 'projectiles-faded-resolve', speed: 30, angle: 20,
    labels: { speed: `30 ${SPEED_UNIT}`, angle: `20${DEGREE}`, range: 'x' }, components: { across: 'p', up: 'q' },
    title: 'A launch at 30 metres per second and 20 degrees, with its two parts as letters',
    desc: 'The path of a ball launched at 30 metres per second at 20 degrees above the horizontal, drawn to scale, with the angle marked. The launch velocity is a long arrow. Its two parts are dashed arrows labelled p across and q up, which are the unknowns. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-question-javelin': () => flight({
    id: 'projectiles-question-javelin', speed: 28, angle: 32, asked: true,
    labels: { speed: `28 ${SPEED_UNIT}`, angle: `32${DEGREE}`, range: 'x' }, components: { across: 'p', up: 'q' },
    title: 'A javelin leaving the hand at 28 metres per second and 32 degrees',
    desc: 'The path of a javelin launched at 28 metres per second at 32 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the angle marked. Its two parts are dashed arrows labelled p across and q up. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-question-hose': () => flight({
    id: 'projectiles-question-hose', speed: 9.5, angle: 55, asked: true,
    labels: { speed: `9.5 ${SPEED_UNIT}`, angle: `55${DEGREE}` },
    title: 'Water leaving a hose at 9.5 metres per second and 55 degrees',
    desc: 'The path of a jet of water launched at 9.5 metres per second at 55 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the angle marked. The up part of the launch velocity, q, is the unknown.',
  }),

  // ---- lesson 2: level ground ----
  'projectiles-two-lines': () => motionGraph({
    kind: 'velocity-time', points: [[0, 24.5], [5, -24.5]], lineLabel: 'up', second: { points: [[0, 14], [5, 14]], label: 'across' },
    x: [0, 6, 1], y: [-30, 30, 10], tickHalo: true,
    marks: [{ t: 2.5, y: 0, label: 'top' }],
    id: 'projectiles-two-lines',
    title: 'Velocity-time graphs of the two parts of a flight: 14 across and 24.5 up at the start',
    desc: 'Two lines on one velocity-time graph for a ball launched from level ground. The across velocity is a flat dashed line at 14 metres per second, because nothing changes it. The up velocity is a solid line that starts at 24.5 metres per second and falls steadily, crossing zero at the top of the flight at 2.5 seconds and reaching minus 24.5 metres per second at 5 seconds.',
  }),
  'projectiles-worked-level': () => flight({
    id: 'projectiles-worked-level', across: 14, up: 24.5,
    labels: { speed: 'u', angle: THETA, maxHeight: 'h', range: 'x' }, components: { across: '14', up: '24.5' },
    title: 'A ball kicked from level ground with parts 14 across and 24.5 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 14 metres per second across and 24.5 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The greatest height is a dimension line labelled h, and the horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-worked-angle': () => flight({
    id: 'projectiles-worked-angle', speed: 22, angle: 35,
    labels: { speed: `22 ${SPEED_UNIT}`, angle: `35${DEGREE}`, range: 'x' }, components: { across: 'p', up: 'q' },
    title: 'A cricket ball hit from the ground at 22 metres per second and 35 degrees',
    desc: 'The path of a cricket ball launched from level ground at 22 metres per second at 35 degrees above the horizontal, drawn to scale. Its two parts are dashed arrows labelled p across and q up. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-faded-level': () => flight({
    id: 'projectiles-faded-level', asked: true, across: 16, up: 19.6,
    labels: { speed: 'u', angle: THETA, range: 'x' }, components: { across: '16', up: '19.6' },
    title: 'A stone thrown from level ground with parts 16 across and 19.6 up',
    desc: 'The path of a stone launched from level ground with a velocity whose parts are 16 metres per second across and 19.6 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-question-range': () => flight({
    id: 'projectiles-question-range', across: 20, up: 12.25, asked: true,
    labels: { speed: 'u', angle: THETA, range: 'x' }, components: { across: '20', up: '12.25' },
    title: 'A golf ball launched with parts 20 across and 12.25 up',
    desc: 'The path of a golf ball launched from level ground with a velocity whose parts are 20 metres per second across and 12.25 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The horizontal distance from the launch point to the landing point is a dimension line labelled x, the unknown.',
  }),
  'projectiles-question-height': () => flight({
    id: 'projectiles-question-height', across: 9, up: 15, asked: true,
    labels: { speed: 'u', angle: THETA, maxHeight: 'h' , range: 'x' }, components: { across: '9', up: '15' },
    title: 'A ball launched with parts 9 across and 15 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 9 metres per second across and 15 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The greatest height above the ground is a dimension line labelled h, the unknown. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-question-time': () => flight({
    id: 'projectiles-question-time', speed: 18, angle: 55, asked: true,
    labels: { speed: `18 ${SPEED_UNIT}`, angle: `55${DEGREE}` },
    title: 'A football kicked from level ground at 18 metres per second and 55 degrees',
    desc: 'The path of a football launched from level ground at 18 metres per second at 55 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the angle marked.',
  }),
  'projectiles-question-long': () => flight({
    id: 'projectiles-question-long', speed: 27, angle: 20, asked: true,
    labels: { speed: `27 ${SPEED_UNIT}`, angle: `20${DEGREE}`, range: 'x' },
    title: 'A ball struck from the ground at 27 metres per second and 20 degrees',
    desc: 'The path of a ball launched from level ground at 27 metres per second at 20 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the angle marked. The horizontal distance from the launch point to the landing point is a dimension line labelled x, the unknown.',
  }),

  // ---- lesson 3: launched from a height ----
  'projectiles-worked-horizontal': () => flight({
    id: 'projectiles-worked-horizontal', speed: 35, angle: 0, height: 122.5,
    labels: { speed: `35 ${SPEED_UNIT}`, height: 'h', range: 'x' },
    title: 'A rescue pack released horizontally at 35 metres per second from 122.5 metres up',
    desc: 'The path of a pack released from a point 122.5 metres above flat ground, drawn to scale. It leaves with a horizontal velocity of 35 metres per second, shown as an arrow, and then curves downwards to the ground. The height, 122.5 metres, is a dimension line labelled h, and the horizontal distance from the release point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-worked-shot': () => flight({
    id: 'projectiles-worked-shot', speed: 13, angle: 38, height: 2,
    labels: { speed: `13 ${SPEED_UNIT}`, angle: `38${DEGREE}`, height: '2 m', range: 'x' }, components: { across: 'p', up: 'q' },
    title: 'A shot released 2 metres above the ground at 13 metres per second and 38 degrees',
    desc: 'The path of a shot released from a point 2 metres above level ground at 13 metres per second at 38 degrees above the horizontal, drawn to scale. Its two parts are dashed arrows labelled p across and q up. The release height is a dimension line labelled 2 m, and the horizontal distance to the landing point is a dimension line labelled x.',
  }),
  'projectiles-faded-diver': () => flight({
    id: 'projectiles-faded-diver', asked: true, speed: 3, angle: 0, height: 10,
    labels: { speed: `3 ${SPEED_UNIT}`, height: '10 m', range: 'x' },
    title: 'A diver leaving a 10 metre board horizontally at 3 metres per second',
    desc: 'The path of a diver who leaves the end of a board 10 metres above the water with a horizontal velocity of 3 metres per second, drawn to scale. The path curves steeply down to the water. The height is a dimension line labelled 10 m, and the horizontal distance from the board to the landing point is a dimension line labelled x.',
  }),
  'projectiles-question-castle': () => flight({
    id: 'projectiles-question-castle', speed: 7, angle: 0, height: 32, asked: true,
    labels: { speed: `7 ${SPEED_UNIT}`, height: '32 m', range: 'x' },
    title: 'A ball thrown horizontally at 7 metres per second from a wall 32 metres high',
    desc: 'The path of a ball thrown from the top of a wall 32 metres above flat ground, drawn to scale, with a horizontal launch velocity of 7 metres per second shown as an arrow. The height is a dimension line labelled 32 m, and the horizontal distance from the foot of the wall to the landing point is a dimension line labelled x, the unknown.',
  }),
  'projectiles-question-arrow': () => flight({
    id: 'projectiles-question-arrow', speed: 20, angle: 25, height: 4, asked: true,
    labels: { speed: `20 ${SPEED_UNIT}`, angle: `25${DEGREE}`, height: '4 m' },
    title: 'An arrow shot from a platform 4 metres high at 20 metres per second and 25 degrees',
    desc: 'The path of an arrow launched from a platform 4 metres above level ground at 20 metres per second at 25 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the angle marked. The height of the platform is a dimension line labelled 4 m.',
  }),
  'projectiles-question-below': () => forceDiagram({
    body: 'particle', key: true,
    forces: [{ label: `16 ${SPEED_UNIT}`, angle: 340, kind: 'velocity' }, { label: 'g', angle: 270, kind: 'acceleration' }],
    marks: [{ from: 340, to: 360, label: `20${DEGREE}` }],
    id: 'projectiles-question-below',
    title: 'A ball thrown from a bank at 16 metres per second, 20 degrees below the horizontal',
    desc: 'A dot with a dashed velocity arrow of 16 metres per second pointing down and to the right, and an arc marking an angle of 20 degrees between that arrow and the horizontal. A dotted, double-headed arrow pointing straight down is the acceleration g. The ball starts 5 metres above the water.',
  }),

  'projectiles-worked-below': () => forceDiagram({
    body: 'particle', key: true,
    forces: [{ label: `10 ${SPEED_UNIT}`, angle: 330, kind: 'velocity' }, { label: 'g', angle: 270, kind: 'acceleration' }],
    marks: [{ from: 330, to: 360, label: `30${DEGREE}` }],
    id: 'projectiles-worked-below',
    title: 'A stone thrown from a platform at 10 metres per second, 30 degrees below the horizontal',
    desc: 'A dot with a dashed velocity arrow of 10 metres per second pointing down and to the right, and an arc marking an angle of 30 degrees between that arrow and the horizontal. A dotted, double-headed arrow pointing straight down is the acceleration g. The stone starts 12 metres above the ground.',
  }),

  // ---- lesson 4: where is it at a given moment ----
  'projectiles-worked-wall': () => flight({
    id: 'projectiles-worked-wall', across: 18, up: 8,
    labels: { speed: 'u', angle: THETA, range: 'range' }, components: { across: '18', up: '8' },
    title: 'A ball kicked from level ground with parts 18 across and 8 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 18 metres per second across and 8 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The wall in the question stands between the launch point and the landing point, and is not drawn.',
  }),
  'projectiles-worked-twice': () => motionGraph({
    kind: 'displacement-time', curve: (t) => 14 * t - 0.5 * GRAVITY * t * t, domain: [0, 28 / GRAVITY], lineLabel: 'height', second: { points: [[0, 3], [3, 3]], label: '3 m' },
    x: [0, 3, 1], y: [0, 12, 2], yName: 'y', yUnit: 'm', tickHalo: true,
    id: 'projectiles-worked-twice',
    title: 'Height against time for a ball launched with 14 metres per second upwards',
    desc: 'A curve of the height y in metres against the time t in seconds, rising from the ground to a peak and falling back to the ground. A flat dashed line at the height of 3 metres crosses the curve twice: once on the way up and once on the way down.',
  }),
  'projectiles-faded-crossbar': () => flight({
    id: 'projectiles-faded-crossbar', across: 20, up: 9,
    labels: { speed: 'u', angle: THETA, range: 'range' }, components: { across: '20', up: '9' },
    title: 'A rugby ball kicked from level ground with parts 20 across and 9 up',
    desc: 'The path of a rugby ball launched from level ground with a velocity whose parts are 20 metres per second across and 9 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The crossbar in the question is 25 metres from the kick, and is not drawn.',
  }),
  'projectiles-question-fence': () => flight({
    id: 'projectiles-question-fence', across: 24, up: 10, asked: true,
    labels: { speed: 'u', angle: THETA , range: 'range' }, components: { across: '24', up: '10' },
    title: 'A ball hit from level ground with parts 24 across and 10 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 24 metres per second across and 10 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The fence in the question stands between the launch point and the landing point, and is not drawn.',
  }),
  'projectiles-question-twice': () => motionGraph({
    kind: 'displacement-time', curve: (t) => 11 * t - 0.5 * GRAVITY * t * t, domain: [0, 22 / GRAVITY], lineLabel: 'height', second: { points: [[0, 2], [3, 2]], label: '2 m' },
    x: [0, 3, 1], y: [0, 8, 2], yName: 'y', yUnit: 'm', tickHalo: true,
    id: 'projectiles-question-twice',
    title: 'Height against time for a ball launched with 11 metres per second upwards',
    desc: 'A curve of the height y in metres against the time t in seconds, rising from the ground to a peak and falling back to the ground. A flat dashed line at the height of 2 metres crosses the curve twice.',
  }),
  'projectiles-question-top': () => flight({
    id: 'projectiles-question-top', across: 14, up: 11.76, asked: true,
    labels: { speed: 'u', angle: THETA, maxHeight: 'h' , range: 'range' }, components: { across: '14', up: '11.76' },
    title: 'A ball launched with parts 14 across and 11.76 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 14 metres per second across and 11.76 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The greatest height is a dimension line labelled h, drawn at the highest point of the path.',
  }),

  // ---- lesson 5: the velocity at a given moment ----
  'projectiles-worked-velocity': () => forceDiagram({
    body: 'particle',
    forces: [
      { label: '13', angle: 0, kind: 'velocity', length: 1 },
      { label: '9.4', angle: 270, kind: 'velocity', length: 0.723 },
      { label: 'velocity', angle: 360 - degrees(Math.atan(9.4 / 13)), kind: 'velocity', length: 1.234 },
    ],
    marks: [{ from: 360 - degrees(Math.atan(9.4 / 13)), to: 360, label: `35.9${DEGREE}` }],
    id: 'projectiles-worked-velocity',
    title: 'The velocity of a ball 3 seconds after launch, with its two parts',
    desc: 'A dot with three dashed velocity arrows drawn to the same scale. One points right and is labelled 13, the across part. One points straight down and is a little shorter, labelled 9.4, the downward part. The third, labelled velocity, points down and to the right between them, and an arc marks its angle below the horizontal, labelled 35.9 degrees.',
  }),
  'projectiles-worked-landing': () => flight({
    id: 'projectiles-worked-landing', across: 8, up: 14.7,
    labels: { speed: 'u', angle: THETA, range: 'x' }, components: { across: '8', up: '14.7' },
    title: 'A ball launched from level ground with parts 8 across and 14.7 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 8 metres per second across and 14.7 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The horizontal distance from the launch point to the landing point is a dimension line labelled x. The ball lands on the same level it started from.',
  }),
  'projectiles-worked-ledge': () => flight({
    id: 'projectiles-worked-ledge', across: 4, up: 5, height: 3,
    labels: { speed: 'u', height: '3 m', range: 'x' }, components: { across: '4', up: '5' },
    title: 'A ball leaving a ledge 3 metres above the ground with parts 4 across and 5 up',
    desc: 'The path of a ball launched from a ledge 3 metres above level ground with a velocity whose parts are 4 metres per second across and 5 metres per second up, drawn to scale. The launch velocity u is a long arrow, and its two parts are dashed arrows. The ledge height is a dimension line labelled 3 m, and the horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-faded-velocity': () => flight({
    id: 'projectiles-faded-velocity', across: 7, up: 16,
    labels: { speed: 'u', range: 'x' }, components: { across: '7', up: '16' },
    title: 'A ball launched with parts 7 across and 16 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 7 metres per second across and 16 metres per second up, drawn to scale. The launch velocity u is marked, with the angle above the horizontal shown by an arc. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-question-speed': () => flight({
    id: 'projectiles-question-speed', across: 10, up: 22, asked: true,
    labels: { speed: 'u', range: 'x' }, components: { across: '10', up: '22' },
    title: 'A ball launched with parts 10 across and 22 up',
    desc: 'The path of a ball launched from level ground with a velocity whose parts are 10 metres per second across and 22 metres per second up, drawn to scale. The launch velocity u is marked, with the angle above the horizontal shown by an arc. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
  'projectiles-question-landing-angle': () => flight({
    id: 'projectiles-question-landing-angle', speed: 9, angle: 0, height: 12, asked: true,
    labels: { speed: `9 ${SPEED_UNIT}`, height: '12 m' },
    title: 'A ball thrown horizontally at 9 metres per second from 12 metres up',
    desc: 'The path of a ball thrown from a point 12 metres above flat ground, drawn to scale, with a horizontal launch velocity of 9 metres per second shown as an arrow. The path curves down to the ground. The height is a dimension line labelled 12 m.',
  }),

  // ---- flip it ----
  'projectiles-flip-lands': () => flight({
    id: 'projectiles-flip-lands', across: 18, up: 7.35,
    labels: { speed: 'u', angle: THETA, range: '27 m' }, components: { across: 'p', up: 'q' },
    title: 'A ball that lands 27 metres away after 1.5 seconds, with its launch velocity as letters',
    desc: 'The path of a ball launched from level ground that lands 27 metres away, drawn to scale. The launch velocity u and its angle theta are marked, and its two parts are dashed arrows labelled p across and q up. The horizontal distance from the launch point to the landing point is a dimension line labelled 27 m.',
  }),
  'projectiles-flip-forty-five': () => flight({
    id: 'projectiles-flip-forty-five', speed: Math.hypot(10.5, 10.5), angle: 45,
    labels: { speed: 'u', angle: `45${DEGREE}`, range: '22.5 m' },
    title: 'A ball launched at 45 degrees that lands 22.5 metres away',
    desc: 'The path of a ball launched from level ground at 45 degrees above the horizontal, drawn to scale. The launch velocity u is a long arrow with the 45 degree angle marked. The horizontal distance from the launch point to the landing point is a dimension line labelled 22.5 m.',
  }),
  'projectiles-flip-faded-tower': () => flight({
    id: 'projectiles-flip-faded-tower', speed: 10, angle: 0, height: 4.9 * 2.2 * 2.2, asked: true, alsoHide: ['launch-height'],
    labels: { speed: `10 ${SPEED_UNIT}`, height: 'h', range: '22 m' },
    title: 'A ball thrown horizontally at 10 metres per second that lands 22 metres from the foot of a tower',
    desc: 'The path of a ball thrown horizontally from the top of a tower, drawn to scale, with a horizontal launch velocity of 10 metres per second shown as an arrow. The height of the tower is a dimension line labelled h, and the horizontal distance from its foot to the landing point is a dimension line labelled 22 m.',
  }),
  'projectiles-flip-table': () => flight({
    id: 'projectiles-flip-table', speed: 2.5, angle: 0, height: 4.9 * 0.44 * 0.44, asked: true, alsoHide: ['launch-height'],
    labels: { speed: `2.5 ${SPEED_UNIT}`, height: 'h', range: '1.1 m' },
    title: 'A marble rolling off a table at 2.5 metres per second and landing 1.1 metres from it',
    desc: 'The path of a marble that leaves the edge of a table horizontally at 2.5 metres per second, shown as an arrow, and curves down to the floor. The height of the table is a dimension line labelled h, the unknown, and the horizontal distance from the table to the landing point is a dimension line labelled 1.1 m.',
  }),

  // ---- mixed review and exam style ----
  'projectiles-review-javelin': () => flight({
    id: 'projectiles-review-javelin', speed: 24, angle: 30, height: 1.8, asked: true,
    labels: { speed: `24 ${SPEED_UNIT}`, angle: `30${DEGREE}`, height: '1.8 m' },
    title: 'A javelin released 1.8 metres above the ground at 24 metres per second and 30 degrees',
    desc: 'The path of a javelin released from a point 1.8 metres above level ground at 24 metres per second at 30 degrees above the horizontal, drawn to scale. The launch velocity is a long arrow with the angle marked. The release height is a dimension line labelled 1.8 m.',
  }),
  'projectiles-review-window': () => flight({
    id: 'projectiles-review-window', across: 11, up: 6, height: 1.2, asked: true,
    labels: { speed: 'u', angle: THETA, height: '1.2 m', range: 'x' }, components: { across: '11', up: '6' },
    title: 'A ball thrown from 1.2 metres above the ground with parts 11 across and 6 up',
    desc: 'The path of a ball launched from a point 1.2 metres above level ground with a velocity whose parts are 11 metres per second across and 6 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked. The launch height is a dimension line labelled 1.2 m, and the horizontal distance from the launch point to the landing point is a dimension line labelled x, the unknown.',
  }),
  'projectiles-exam-kick': () => flight({
    id: 'projectiles-exam-kick', speed: 25, angle: degrees(Math.atan(3 / 4)), asked: true,
    labels: { speed: `25 ${SPEED_UNIT}`, angle: BETA },
    title: 'A ball kicked from the point O at 25 metres per second at an angle beta',
    desc: 'The path of a ball kicked from the point O on level ground at 25 metres per second, drawn to scale. The angle beta above the horizontal is marked by an arc, and tan beta is 3 over 4.',
  }),
  'projectiles-exam-height': () => flight({
    id: 'projectiles-exam-height', across: 12.5, up: 9, height: 3.5, asked: true,
    labels: { speed: 'u', angle: THETA, height: '3.5 m' , range: 'x' }, components: { across: '12.5', up: '9' },
    title: 'A ball projected from a point 3.5 metres above the ground with parts 12.5 across and 9 up',
    desc: 'The path of a ball launched from a point 3.5 metres above level ground with a velocity whose parts are 12.5 metres per second across and 9 metres per second up, drawn to scale. The launch velocity u and its angle theta are marked, and the launch height is a dimension line labelled 3.5 m. The horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),

  // ---- modelling assumptions ----
  'projectiles-model-weight': () => forceDiagram({
    body: 'particle', bodyLabel: 'ball', key: true,
    forces: [{ label: 'W', angle: 270 }, { label: 'v', angle: 60, kind: 'velocity' }],
    id: 'projectiles-model-weight',
    title: 'The model: a ball in flight with only its weight acting',
    desc: 'A dot labelled ball with one solid arrow straight down for its weight W, which is the only force in the model. A dashed arrow up and to the right shows its velocity v. The velocity is not a force.',
  }),
  'projectiles-model-drag': () => forceDiagram({
    body: 'particle', bodyLabel: 'ball', key: true,
    forces: [{ label: 'W', angle: 270 }, { label: 'D', angle: 240 }, { label: 'v', angle: 60, kind: 'velocity' }],
    id: 'projectiles-model-drag',
    title: 'A real ball in flight: its weight and the force of air resistance',
    desc: 'A dot labelled ball with two solid force arrows: the weight W straight down, and the air resistance D pointing down and to the left, opposite to the velocity. A dashed arrow up and to the right shows its velocity v. The model leaves out D.',
  }),
  'projectiles-model-path': () => flight({
    id: 'projectiles-model-path', speed: 20, angle: 45,
    labels: { speed: `20 ${SPEED_UNIT}`, angle: `45${DEGREE}`, maxHeight: 'h', range: 'x' },
    title: 'The path the model gives for a ball launched at 20 metres per second and 45 degrees',
    desc: 'The path of a ball launched from level ground at 20 metres per second at 45 degrees above the horizontal, drawn to scale. The path is the same shape on the way up as on the way down. The greatest height is a dimension line labelled h, and the horizontal distance from the launch point to the landing point is a dimension line labelled x.',
  }),
};
