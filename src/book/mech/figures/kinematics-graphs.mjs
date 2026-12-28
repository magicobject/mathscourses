// Figures for the "Motion in a straight line: language and graphs" topic page
// (src/pages/courses/a-level-mechanics/kinematics-graphs.html).
// Every figure is a motion graph drawn by motionGraph() from the points (or the function) written here, so a picture can
// never disagree with its numbers. Each description lists the points that join the straight sections, in words, so a
// reader who cannot see the picture has the same data. A figure on a question carries the given data only: its title and
// description never say the answer (a gradient, an area, a time) and its marks, when it has any, are given points.
import { motionGraph } from '../figure-lib.mjs';
import { insertBefore, placesOn } from '../graph-places.mjs';
import { journey } from '../journey.mjs';

const QUANTITY = {
  'displacement-time': { word: 'displacement', unit: 'metres', abbreviation: 'metres' },
  'velocity-time': { word: 'velocity', unit: 'metres per second', abbreviation: 'metres per second' },
};

/** "(0 s, 0 m), (6 s, 30 m), ..." for a description. */
const listPoints = (kind, points) => points.map(([time, value]) => `(${time} s, ${value} ${QUANTITY[kind].abbreviation})`).join(', ');

/** A graph of straight sections: `shape` says in words what the picture looks like, and the points follow. */
const straight = (kind, id, title, shape, points, x, y, extra = {}) => () => motionGraph({
    tickHalo: true,
  kind, points, x, y, id, title, tickHalo: true,
  desc: `${shape} Straight sections join these points, given as time and ${QUANTITY[kind].word} in ${QUANTITY[kind].unit}: ${listPoints(kind, points)}.`,
  ...extra,
});

const displacement = (id, title, shape, points, x, y, extra) => straight('displacement-time', id, title, shape, points, x, y, extra);
const velocity = (id, title, shape, points, x, y, extra) => straight('velocity-time', id, title, shape, points, x, y, extra);

/** The tram's displacement, worked out from its velocity-time graph: speeding up steadily for 6 s, steady for 10 s, slowing steadily for 4 s. */
const tramDisplacement = (t) => {
  if (t <= 6) return 0.75 * t * t; // acceleration 1.5, so s = 0.75 t^2
  if (t <= 16) return 27 + 9 * (t - 6);
  return 117 + 9 * (t - 16) - 1.125 * (t - 16) ** 2; // deceleration 2.25
};

/** Flat-topped rectangles of equal width under a straight velocity line, each as high as the line is at the middle of its width. */
function thinRectangles({ from, to, count, named, name, ...graph }) {
  const [[startTime, startVelocity], [endTime, endVelocity]] = graph.points;
  const velocityAt = (t) => startVelocity + ((endVelocity - startVelocity) * (t - startTime)) / (endTime - startTime);
  const svg = motionGraph({ kind: 'velocity-time', tickHalo: true, ...graph });
  const at = placesOn(svg, graph);
  const width = (to - from) / count;
  const rectangles = Array.from({ length: count }, (_, i) => {
    const [start, height] = [from + i * width, velocityAt(from + (i + 0.5) * width)];
    const [[left, top], [right, bottom]] = [at(start, height), at(start + width, 0)];
    return `<rect class="body-block" data-start="${start}" data-width="${width}" data-height="${height}" x="${left}" y="${top}" width="${Math.round((right - left) * 100) / 100}" height="${Math.round((bottom - top) * 100) / 100}"/>`;
  });
  const [pointX, pointY] = at(from + (named + 0.5) * width, velocityAt(from + (named + 0.5) * width) / 2);
  const [nameX, nameY] = at(...name.at);
  const pointer = `<line class="guide" x1="${nameX}" y1="${nameY + 12}" x2="${pointX}" y2="${pointY}"/><circle class="pt" cx="${pointX}" cy="${pointY}" r="5"/><text class="svg-t small halo" x="${nameX}" y="${nameY}" text-anchor="middle">${name.text}</text>`;
  return insertBefore(svg, '<polyline class="curve"', rectangles.join('')).replace('</svg>', () => `${pointer}</svg>`);
}

export const FIGURES = {
  'kinematics-graphs-thin-rectangles': () => thinRectangles({
    id: 'kinematics-graphs-thin-rectangles', points: [[0, 2], [8, 10]], x: [0, 9, 1], y: [0, 12, 2],
    from: 0, to: 8, count: 8, named: 4, name: { at: [3.6, 10.6], text: 'area = velocity \u00d7 short time' },
    title: 'The area under a sloping velocity line, made of eight thin rectangles',
    desc: 'A graph with time in seconds across and velocity in metres per second up. A straight line slopes upwards from 2 at time 0 to 10 at 8 seconds. Under it stand eight thin upright rectangles side by side, each 1 second wide and as high as the line is at the middle of that second, so they climb like a staircase. One of them is labelled: area equals velocity times short time.',
  }),
  // ---- lesson 1: position, displacement and distance ----
  'kinematics-graphs-runner-track': () => journey({
    id: 'kinematics-graphs-runner-track', times: [0, 6, 10], position: (t) => (t <= 6 ? 5 * t : 30 - 2.5 * (t - 6)), range: [-5, 35], names: { 30: 'A', 20: 'B' },
    title: 'The runner on the track: out to A, then part of the way back to B',
    desc: 'A straight track measured in metres to the right of O. Two dashed arrows above it, one below the other, show the two parts of the run. The first starts at O at time 0 and runs 30 metres to the right, to A, at 6 seconds. The second runs 10 metres back to the left, from A to B, which is 20 metres from O, at 10 seconds.',
  }),
  'kinematics-graphs-runner': displacement(
    'kinematics-graphs-runner', 'Displacement against time for a runner who goes out along a straight track and then part of the way back',
    'A graph with time in seconds across and displacement from O in metres up. The line rises to the point A and then falls a little to the point B.',
    [[0, 0], [6, 30], [10, 20]], [0, 12, 2], [0, 35, 5],
    { marks: [{ t: 6, y: 30, label: 'A', dy: -14 }, { t: 10, y: 20, label: 'B', dx: 12, dy: -12 }] },
  ),
  'kinematics-graphs-three-legs': displacement(
    'kinematics-graphs-three-legs', 'Position against time for a particle that starts left of O, moves right, then back a little',
    'A graph with time in seconds across and position in metres up. The line starts below the time axis, rises above it, then falls part of the way back.',
    [[0, -3], [2, 5], [5, 1]], [0, 6, 1], [-4, 6, 2],
  ),
  'kinematics-graphs-three-legs-faded': displacement(
    'kinematics-graphs-three-legs-faded', 'Position against time for a particle that starts right of O, crosses to the left, then comes back',
    'A graph with time in seconds across and position in metres up. The line starts above the time axis, falls below it, then rises again.',
    [[0, 4], [3, -3], [7, 2]], [0, 8, 1], [-4, 6, 2],
  ),
  'kinematics-graphs-two-legs': displacement(
    'kinematics-graphs-two-legs', 'Position against time for a particle that moves right and then left across O',
    'A graph with time in seconds across and position in metres up. The line rises to a high point and then falls below the time axis.',
    [[0, 2], [3, 9], [5, -1]], [0, 6, 1], [-2, 10, 2],
  ),
  'kinematics-graphs-four-positions': displacement(
    'kinematics-graphs-four-positions', 'Position against time for a particle that turns round twice',
    'A graph with time in seconds across and position in metres up. The line starts below the time axis, rises, falls, then rises again.',
    [[0, -4], [2, 3], [5, -2], [8, 6]], [0, 9, 1], [-6, 8, 2],
  ),

  // ---- lesson 2: speed, velocity and acceleration ----
  'kinematics-graphs-out-and-back': displacement(
    'kinematics-graphs-out-and-back', 'Displacement against time for a particle that moves in the positive direction and then in the negative direction',
    'A graph with time in seconds across and displacement in metres up. The line rises steeply and then falls, ending below the time axis.',
    [[0, 0], [3, 12], [8, -8]], [0, 9, 1], [-10, 14, 4],
  ),
  'kinematics-graphs-cyclist-speeding-up': velocity(
    'kinematics-graphs-cyclist-speeding-up', 'Velocity against time for a cyclist whose velocity increases steadily',
    'A graph with time in seconds across and velocity in metres per second up. A straight line rises from the left edge to the right.',
    [[0, 3], [4, 11]], [0, 5, 1], [0, 12, 2],
  ),
  'kinematics-graphs-train-slowing': velocity(
    'kinematics-graphs-train-slowing', 'Velocity against time for a train whose velocity decreases steadily but stays positive',
    'A graph with time in seconds across and velocity in metres per second up. A straight line falls from the left edge to the right but stays above the time axis.',
    [[0, 15], [6, 3]], [0, 7, 1], [0, 16, 2],
  ),
  'kinematics-graphs-negative-speeding-up': velocity(
    'kinematics-graphs-negative-speeding-up', 'Velocity against time for a particle moving in the negative direction, with negative velocity getting larger',
    'A graph with time in seconds across and velocity in metres per second up. A straight line starts below the time axis and slopes further down.',
    [[0, -5], [2, -9]], [0, 3, 1], [-10, 2, 2],
  ),
  'kinematics-graphs-changes-sign': velocity(
    'kinematics-graphs-changes-sign', 'Velocity against time for a particle whose velocity goes from positive to negative',
    'A graph with time in seconds across and velocity in metres per second up. A straight line starts above the time axis and slopes down to below it.',
    [[0, 9], [4, -3]], [0, 5, 1], [-4, 10, 2],
  ),

  // ---- lesson 3: displacement-time graphs ----
  'kinematics-graphs-steady-gradient': displacement(
    'kinematics-graphs-steady-gradient', 'Displacement against time for a particle moving at a steady velocity',
    'A graph with time in seconds across and displacement in metres up. A straight line rises from the origin to the point where the time is 4 seconds.',
    [[0, 0], [4, 20]], [0, 5, 1], [0, 25, 5],
  ),
  'kinematics-graphs-three-sections': displacement(
    'kinematics-graphs-three-sections', 'Displacement against time for a particle that moves away from O, rests, then moves back past O',
    'A graph with time in seconds across and displacement in metres up. The line rises, then runs level, then falls below the time axis.',
    [[0, 0], [4, 12], [7, 12], [12, -8]], [0, 13, 1], [-8, 16, 4], { xLabelShift: { 9: -5, 11: 6, 12: 9, 13: 8 } },
  ),
  'kinematics-graphs-curve-speeding-up': () => motionGraph({
    tickHalo: true,
    kind: 'displacement-time', curve: (t) => (t * t) / 2, domain: [0, 6], x: [0, 7, 1], y: [0, 20, 4],
    lineLabel: 'curve', labelAt: { dx: -52, dy: 116, anchor: 'start' }, second: { points: [[2, 2], [6, 18]], label: 'chord', labelAt: { dx: -168, dy: 112, anchor: 'end' } },
    marks: [{ t: 2, y: 2, label: '(2, 2)', dx: 14, dy: 22 }, { t: 6, y: 18, label: '(6, 18)', dx: -14, dy: 6, anchor: 'end' }],
    id: 'kinematics-graphs-curve-speeding-up', title: 'Displacement against time for a particle that moves away from O faster and faster',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin, nearly flat, and gets steeper as time goes on. Two points on it are marked: (2 s, 2 m) and (6 s, 18 m). A dashed straight line, the chord, joins them.',
  }),
  'kinematics-graphs-chord': () => motionGraph({
    kind: 'displacement-time', curve: (t) => (t * t) / 4 + t / 2, domain: [0, 6], x: [0, 7, 1], y: [0, 14, 2], tickHalo: true,
    lineLabel: 'curve', labelAt: { dx: -36, dy: 70, anchor: 'start' }, second: { points: [[1, 0.75], [5, 8.75]], label: 'chord: average velocity', labelAt: { dx: -16, dy: -8, anchor: 'end' } },
    marks: [{ t: 1, y: 0.75 }, { t: 5, y: 8.75 }],
    id: 'kinematics-graphs-chord', title: 'A chord of a displacement curve: its gradient is the average velocity',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin and gets steeper. Two points on it are marked, at 1 second and at 5 seconds, and a dashed straight line, the chord, joins them. It is labelled chord: average velocity.',
  }),
  'kinematics-graphs-tangent': () => motionGraph({
    kind: 'displacement-time', curve: (t) => (t * t) / 4 + t / 2, domain: [0, 6], x: [0, 7, 1], y: [0, 14, 2], tickHalo: true,
    lineLabel: 'curve', labelAt: { dx: -14, dy: 0, anchor: 'end' }, second: { points: [[1.4, 0.55], [5, 7.75]], label: 'tangent: velocity at P', labelAt: { dx: -80, dy: 96, anchor: 'start' } },
    marks: [{ t: 3, y: 3.75, label: 'P', dx: -10, dy: -16, anchor: 'end' }],
    id: 'kinematics-graphs-tangent', title: 'A tangent to the same curve: its gradient is the velocity at that instant',
    desc: 'The same curve, with one point P marked on it at 3 seconds. A dashed straight line, the tangent, touches the curve at P and has the same steepness as the curve there. It is labelled tangent: velocity at P.',
  }),
  'kinematics-graphs-three-sections-faded': displacement(
    'kinematics-graphs-three-sections-faded', 'Displacement against time for a particle that moves towards O and past it, rests, then moves away',
    'A graph with time in seconds across and displacement in metres up. The line falls from a high start to below the time axis, runs level, then rises sharply.',
    [[0, 10], [5, -5], [8, -5], [12, 15]], [0, 14, 2], [-10, 15, 5],
  ),
  'kinematics-graphs-first-section': displacement(
    'kinematics-graphs-first-section', 'Displacement against time for a particle that moves away, rests, then comes back through O',
    'A graph with time in seconds across and displacement in metres up. The line rises steeply, runs level, then falls below the time axis.',
    [[0, 0], [6, 42], [10, 42], [14, -14]], [0, 16, 2], [-14, 42, 14],
  ),
  'kinematics-graphs-speed-in-last-section': displacement(
    'kinematics-graphs-speed-in-last-section', 'Displacement against time for a particle that rests, then moves back through O',
    'A graph with time in seconds across and displacement in metres up. The line starts high and runs level, then falls to below the time axis.',
    [[0, 8], [4, 8], [10, -4]], [0, 12, 2], [-6, 10, 4],
  ),
  'kinematics-graphs-which-story': displacement(
    'kinematics-graphs-which-story', 'Displacement against time: a rise, a level section, then a fall back to the time axis',
    'A graph with time in seconds across and displacement in metres up. The line rises from the origin, runs level, then falls back to the time axis.',
    [[0, 0], [6, 18], [10, 18], [16, 0]], [0, 18, 2], [0, 24, 6],
  ),
  'kinematics-graphs-passes-through-o': displacement(
    'kinematics-graphs-passes-through-o', 'Displacement against time for a particle that starts to the right of O and ends to the left of it',
    'A graph with time in seconds across and displacement in metres up. The line starts high and falls below the time axis, then runs level.',
    [[0, 12], [8, -4], [12, -4]], [0, 14, 4], [-6, 14, 4],
  ),
  'kinematics-graphs-curve-chord': () => motionGraph({
    tickHalo: true,
    kind: 'displacement-time', curve: (t) => (t * t) / 4, domain: [0, 8], x: [0, 9, 1], y: [0, 16, 4],
    marks: [{ t: 4, y: 4, label: 'P', dx: 12, dy: 22 }, { t: 8, y: 16, label: 'Q', dx: -14, dy: 6, anchor: 'end' }],
    id: 'kinematics-graphs-curve-chord', title: 'Displacement against time for a particle, with two points P and Q on the curve',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin, nearly flat, and gets steeper. Point P is on the curve where the time is 4 seconds and point Q where the time is 8 seconds.',
  }),
  'kinematics-graphs-curve-flattening': () => motionGraph({
    tickHalo: true,
    kind: 'displacement-time', curve: (t) => 10 * t - t * t, domain: [0, 5], x: [0, 6, 1], y: [0, 30, 5],
    id: 'kinematics-graphs-curve-flattening', title: 'Displacement against time for a particle, drawn as a curve',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin, rises steeply, and bends over until it is level at the right-hand end.',
  }),
  'kinematics-graphs-two-turns': displacement(
    'kinematics-graphs-two-turns', 'Displacement against time for a particle that moves away from O and then back towards it',
    'A graph with time in seconds across and displacement in metres up. The line starts above the time axis, rises, then falls.',
    [[0, 5], [3, 14], [6, 2]], [0, 7, 1], [0, 16, 2],
  ),

  // ---- lesson 4: velocity-time graphs ----
  'kinematics-graphs-area-rectangle': velocity(
    'kinematics-graphs-area-rectangle', 'Velocity against time for a particle with a steady velocity, with the area under the graph hatched',
    'A graph with time in seconds across and velocity in metres per second up. A level line runs above the time axis for 5 seconds, and the rectangle under it is hatched.',
    [[0, 6], [5, 6]], [0, 6, 1], [0, 8, 2], { shade: { from: 0, to: 5 } },
  ),
  'kinematics-graphs-area-triangle': velocity(
    'kinematics-graphs-area-triangle', 'Velocity against time for a particle whose velocity rises steadily from rest, with the area hatched',
    'A graph with time in seconds across and velocity in metres per second up. A straight line rises from the origin, and the triangle under it is hatched.',
    [[0, 0], [4, 10]], [0, 5, 1], [0, 12, 2], { shade: { from: 0, to: 4 } },
  ),
  'kinematics-graphs-area-below': velocity(
    'kinematics-graphs-area-below', 'Velocity against time for a particle moving at a steady negative velocity, with the rectangle between the line and the axis hatched',
    'A graph with time in seconds across and velocity in metres per second up. A level line runs below the time axis, and the rectangle between it and the axis is hatched.',
    [[0, -3], [4, -3]], [0, 5, 1], [-4, 2, 1], { shade: { from: 0, to: 4 } },
  ),
  'kinematics-graphs-area-trapezium': velocity(
    'kinematics-graphs-area-trapezium', 'Velocity against time for a particle whose velocity rises steadily from a non-zero start, with the area hatched',
    'A graph with time in seconds across and velocity in metres per second up. A straight line rises from a point above the origin, and the trapezium under it is hatched.',
    [[0, 4], [6, 10]], [0, 7, 1], [0, 12, 2], { shade: { from: 0, to: 6 } },
  ),
  'kinematics-graphs-train-journey': velocity(
    'kinematics-graphs-train-journey', 'Velocity against time for a train that speeds up, runs at a steady velocity, then slows to rest',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin, runs level, then falls to the time axis. The whole area under it is hatched.',
    [[0, 0], [6, 12], [14, 12], [18, 0]], [0, 20, 2], [0, 14, 2], { shade: { from: 0, to: 18 } },
  ),
  'kinematics-graphs-turning-round': velocity(
    'kinematics-graphs-turning-round', 'Velocity against time for a particle whose velocity changes from positive to negative, then stays steady',
    'A graph with time in seconds across and velocity in metres per second up. The line starts high, slopes down across the time axis, then runs level below it.',
    [[0, 8], [6, -4], [10, -4]], [0, 12, 2], [-6, 10, 4],
  ),
  'kinematics-graphs-three-pieces-faded': velocity(
    'kinematics-graphs-three-pieces-faded', 'Velocity against time for a particle that speeds up, runs steadily, then slows to rest',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin, runs level, then falls to the time axis.',
    [[0, 0], [3, 9], [8, 9], [12, 0]], [0, 14, 2], [0, 10, 2],
  ),
  'kinematics-graphs-last-section': velocity(
    'kinematics-graphs-last-section', 'Velocity against time for a particle that speeds up, runs steadily, then slows a little',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin, runs level, then falls but stays above the time axis.',
    [[0, 0], [8, 20], [14, 20], [18, 6]], [0, 20, 2], [0, 24, 2],
  ),
  'kinematics-graphs-steady-rise': velocity(
    'kinematics-graphs-steady-rise', 'Velocity against time for a particle whose velocity rises steadily from a non-zero start, with the area hatched',
    'A graph with time in seconds across and velocity in metres per second up. A straight line rises from a point above the origin, and the area under it is hatched.',
    [[0, 3], [10, 13]], [0, 12, 2], [0, 16, 2], { shade: { from: 0, to: 10 } },
  ),
  'kinematics-graphs-below-the-axis': velocity(
    'kinematics-graphs-below-the-axis', 'Velocity against time for a particle whose velocity falls from positive to negative',
    'A graph with time in seconds across and velocity in metres per second up. The line starts high, falls to the time axis, then falls further below it.',
    [[0, 12], [5, 0], [9, -12]], [0, 10, 1], [-12, 16, 4],
  ),
  'kinematics-graphs-distance-travelled': velocity(
    'kinematics-graphs-distance-travelled', 'Velocity against time for a particle that speeds up, runs steadily, then slows to rest, with the area hatched',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin, runs level, then falls to the time axis. The area under it is hatched.',
    [[0, 0], [4, 16], [10, 16], [12, 0]], [0, 14, 2], [0, 18, 2], { shade: { from: 0, to: 12 } },
  ),
  'kinematics-graphs-velocity-zero': velocity(
    'kinematics-graphs-velocity-zero', 'Velocity against time for a particle whose velocity falls steadily from positive to negative',
    'A graph with time in seconds across and velocity in metres per second up. A straight line starts high above the time axis and slopes down to below it.',
    [[0, 16], [12, -8]], [0, 15, 3], [-8, 16, 4],
  ),

  // ---- lesson 5: the graphs side by side ----
  'kinematics-graphs-tram-velocity': velocity(
    'kinematics-graphs-tram-velocity', 'Velocity against time for a tram that speeds up, runs steadily, then slows to rest',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin, runs level, then falls to the time axis. The area under it is hatched.',
    [[0, 0], [6, 9], [16, 9], [20, 0]], [0, 22, 2], [0, 10, 2], { shade: { from: 0, to: 20 } },
  ),
  'kinematics-graphs-tram-displacement': () => motionGraph({
    tickHalo: true,
    kind: 'displacement-time', curve: tramDisplacement, domain: [0, 20], x: [0, 22, 2], y: [0, 140, 20],
    id: 'kinematics-graphs-tram-displacement', title: 'Displacement against time for the same tram: a curve, then a straight line, then a curve',
    desc: 'A graph with time in seconds across and displacement in metres up. A curve starts at the origin, nearly flat, and gets steeper. It then becomes a straight sloping line. At the right it bends over and gets flatter, ending level.',
  }),
  'kinematics-graphs-cyclist-journey': velocity(
    'kinematics-graphs-cyclist-journey', 'Velocity against time for a cyclist that speeds up, rides steadily, then brakes to rest',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin, runs level, then falls to the time axis. The area under it is hatched.',
    [[0, 0], [4, 8], [10, 8], [12, 0]], [0, 14, 2], [0, 10, 2], { shade: { from: 0, to: 12 } },
  ),
  'kinematics-graphs-describe-in-words': displacement(
    'kinematics-graphs-describe-in-words', 'Displacement against time for a cyclist who rides away from O, stops, then rides back',
    'A graph with time in seconds across and displacement in metres up. The line rises, runs level, then falls back to the time axis.',
    [[0, 0], [4, 24], [10, 24], [16, 0]], [0, 18, 2], [0, 28, 4],
  ),
  'kinematics-graphs-turning-faded': velocity(
    'kinematics-graphs-turning-faded', 'Velocity against time for a particle whose velocity falls from positive to negative, then stays steady',
    'A graph with time in seconds across and velocity in metres per second up. The line starts above the time axis, slopes down across it, then runs level below it.',
    [[0, 6], [4, -2], [7, -2]], [0, 8, 1], [-4, 8, 2],
  ),
  'kinematics-graphs-speed-then-steady': velocity(
    'kinematics-graphs-speed-then-steady', 'Velocity against time for a particle that speeds up from rest and then runs at a steady velocity',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin and then runs level.',
    [[0, 0], [5, 12], [8, 12]], [0, 9, 1], [0, 14, 2],
  ),
  'kinematics-graphs-returns': velocity(
    'kinematics-graphs-returns', 'Velocity against time for a particle whose velocity falls steadily from positive to negative',
    'A graph with time in seconds across and velocity in metres per second up. A straight line starts above the time axis and slopes down to below it.',
    [[0, 10], [8, -10]], [0, 10, 2], [-12, 12, 5],
  ),
  'kinematics-graphs-which-velocity-graph': displacement(
    'kinematics-graphs-which-velocity-graph', 'Displacement against time: a rise, a level section, then a fall that does not reach the time axis',
    'A graph with time in seconds across and displacement in metres up. The line rises from the origin, runs level, then falls part of the way back.',
    [[0, 0], [4, 16], [8, 16], [12, 4]], [0, 14, 2], [0, 20, 4],
  ),
  'kinematics-graphs-average-speed': displacement(
    'kinematics-graphs-average-speed', 'Displacement against time for a particle that moves from left of O to the right, then back left',
    'A graph with time in seconds across and displacement in metres up. The line starts below the time axis, rises above it, then falls to just below it.',
    [[0, -8], [4, 12], [10, -4]], [0, 12, 2], [-12, 12, 4],
  ),

  // ---- the flip: from a total back to a velocity or a time ----
  'kinematics-graphs-flip-find-v': velocity(
    'kinematics-graphs-flip-find-v', 'Velocity against time for a car that speeds up from rest and then keeps a steady velocity V',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin to a velocity called V, then runs level. The velocity V is where the line first becomes level.',
    [[0, 0], [5, 12], [15, 12]], [0, 16, 2], [0, 16, 4], {
      shade: { from: 0, to: 15 }, hideTickLabels: { y: [12] }, marks: [{ t: 5, y: 12, label: 'V', style: 'cross', dy: -14 }],
      desc: 'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin to a velocity called V, then runs level until 15 seconds. The area under the line is hatched.',
    },
  ),
  'kinematics-graphs-flip-braking': velocity(
    'kinematics-graphs-flip-braking', 'Velocity against time for a car braking steadily to rest',
    'A graph with time in seconds across and velocity in metres per second up. A straight line falls from a high start on the velocity axis to the time axis, and the triangle under it is hatched.',
    [[0, 20], [5, 0]], [0, 7, 2], [0, 24, 4], {
      shade: { from: 0, to: 5 }, marks: [{ t: 5, y: 0, label: 'T', style: 'cross', dy: -14 }],
      desc: 'A graph with time in seconds across and velocity in metres per second up. A straight line falls from 20 metres per second on the velocity axis to the time axis, at a time called T, and the triangle under it is hatched.',
    },
  ),
  'kinematics-graphs-flip-which-story': velocity(
    'kinematics-graphs-flip-which-story', 'Velocity against time: a rise from the origin, a level section, then a fall to the time axis',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin, runs level, then falls to the time axis.',
    [[0, 0], [3, 12], [8, 12], [11, 0]], [0, 12, 1], [0, 14, 2],
  ),

  // ---- the mixed review ----
  'kinematics-graphs-mixed-average': velocity(
    'kinematics-graphs-mixed-average', 'Velocity against time for a particle that runs steadily, speeds up, then runs steadily again',
    'A graph with time in seconds across and velocity in metres per second up. The line runs level, rises, then runs level again, always above the time axis.',
    [[0, 6], [4, 6], [8, 14], [10, 14]], [0, 12, 2], [0, 16, 2],
  ),
  'kinematics-graphs-mixed-last-two-seconds': displacement(
    'kinematics-graphs-mixed-last-two-seconds', 'Displacement against time for a particle that moves away from O, rests, then moves back',
    'A graph with time in seconds across and displacement in metres up. The line starts below the time axis, rises steeply, runs level, then falls.',
    [[0, -4], [2, 8], [8, 8], [10, -4]], [0, 12, 2], [-6, 10, 4],
  ),
  'kinematics-graphs-mixed-turn': velocity(
    'kinematics-graphs-mixed-turn', 'Velocity against time for a particle whose velocity rises steadily from negative to positive',
    'A graph with time in seconds across and velocity in metres per second up. A straight line starts below the time axis and slopes up across it.',
    [[0, -6], [3, 0], [5, 4]], [0, 6, 1], [-8, 6, 2],
  ),

  // ---- spot the mistake ----
  'kinematics-graphs-spot-level-line': displacement(
    'kinematics-graphs-spot-level-line', 'Displacement against time: a level line above the time axis',
    'A graph with time in seconds across and displacement in metres up. A level line runs above the time axis for 8 seconds.',
    [[0, 12], [8, 12]], [0, 10, 2], [0, 14, 2],
  ),
  'kinematics-graphs-spot-sloping-down': velocity(
    'kinematics-graphs-spot-sloping-down', 'Velocity against time: a rise, then a fall',
    'A graph with time in seconds across and velocity in metres per second up. The line rises, then slopes down.',
    [[0, 2], [3, 10], [7, 4]], [0, 8, 1], [0, 12, 2],
  ),

  // ---- lesson 5: one motion, two graphs with the same time axis ----
  'kinematics-graphs-turn-velocity': velocity(
    'kinematics-graphs-turn-velocity', 'Velocity against time for a particle that turns round at 3 seconds',
    'A graph with time in seconds across and velocity in metres per second up. A straight line starts above the time axis and falls to below it, crossing the axis at 3 seconds, which is marked v = 0.',
    [[0, 6], [6, -6]], [0, 7, 1], [-6, 8, 2], { marks: [{ t: 3, y: 0, label: 'v = 0', dx: 12, dy: -14 }] },
  ),
  'kinematics-graphs-turn-displacement': () => motionGraph({
    kind: 'displacement-time', curve: (t) => 6 * t - t * t, domain: [0, 6], x: [0, 7, 1], y: [0, 12, 3], tickHalo: true,
    marks: [{ t: 3, y: 9, label: 'turns round', dx: 0, dy: -16, anchor: 'middle' }],
    id: 'kinematics-graphs-turn-displacement', title: 'Displacement against time for the same particle, with its peak at 3 seconds',
    desc: 'A graph with the same time axis as the velocity graph, and displacement in metres up. A curve starts at the origin, rises to a peak of 9 metres at 3 seconds, marked turns round, and falls back to the time axis at 6 seconds.',
  }),

  // ---- exam style ----
  'kinematics-graphs-exam-train': velocity(
    'kinematics-graphs-exam-train', 'Velocity against time for a train between two stations',
    'A graph with time in seconds across and velocity in metres per second up. The line rises from the origin, runs level for a long time, then falls to the time axis.',
    [[0, 0], [10, 20], [50, 20], [70, 0]], [0, 80, 10], [0, 24, 4],
  ),
  'kinematics-graphs-exam-cyclist': displacement(
    'kinematics-graphs-exam-cyclist', 'Displacement against time for a cyclist on a straight road',
    'A graph with time in seconds across and displacement in metres up. The line rises from the origin, runs level, then falls below the time axis.',
    [[0, 0], [6, 30], [14, 30], [20, -6]], [0, 22, 2], [-12, 30, 6], { xLabelShift: { 20: 12, 22: 3 } },
  ),
};
