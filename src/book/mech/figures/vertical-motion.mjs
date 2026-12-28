// Figures for the Motion under gravity topic page (src/pages/courses/a-level-mechanics/vertical-motion.html), all drawn by
// src/book/mech/figure-lib.mjs from the numbers they show, so a picture cannot disagree with the working on the page.
// A figure for a question carries only the question's given values: an unknown is written as a letter, never a number.
// Graphs of a fall are drawn from the same formulae as the worked examples (g = 9.8), so the curve and the working agree.
// A motion sketch shows the velocity as a dashed arrow and the acceleration as a dotted double-headed one, which are not forces.
import { DRAWING_HELPERS, motionGraph, forceDiagram } from '../figure-lib.mjs';
import { label } from '../../alevel/figure-lib.mjs';

const { fmt, num, wrap, arrowSvg } = DRAWING_HELPERS;

const GRAVITY = 9.8;

/** A velocity-time graph through `points` (time in seconds, velocity in metres per second), with the given axes. */
const velocityGraph = ({ id, title, desc, points, x, y, shade = null, marks = [] }) => motionGraph({ kind: 'velocity-time', points, x, y, shade, marks, tickHalo: true, id, title, desc });

/** A displacement-time graph of a curve of the time, over `domain`, with the given axes. */
const displacementGraph = ({ id, title, desc, curve, domain, x, y, marks = [] }) => motionGraph({ kind: 'displacement-time', curve, domain, x, y, marks, tickHalo: true, id, title, desc });

/** A particle that moves up: a dashed velocity arrow up, and a dotted double-headed acceleration arrow down, with a key. */
const thrownUpSketch = ({ id, title, desc, velocityLabel, accelerationLabel, bodyLabel = '' }) => forceDiagram({
  body: 'particle', bodyLabel, key: true, id, title, desc,
  forces: [{ label: velocityLabel, angle: 90, kind: 'velocity' }, { label: accelerationLabel, angle: 270, kind: 'acceleration' }],
});

/** The speed, in metres per second, after falling `distance` metres from a speed of `startSpeed`. */
const speedAfterFalling = (startSpeed, distance) => Math.sqrt(startSpeed * startSpeed + 2 * GRAVITY * distance);

const words = (x, y, text, { anchor = 'start', cls = 'small' } = {}) => `<text class="svg-t ${cls}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`;

/** A plain arrow for the positive direction (not a force or a motion), from (x, tail) to (x, tip), with a plus sign beyond its tip. */
function positiveDirection(x, tail, tip) {
  const down = tip > tail ? 1 : -1;
  return `<g class="positive-direction" data-positive="${down > 0 ? 'down' : 'up'}"><line class="axis" x1="${x}" y1="${tail}" x2="${x}" y2="${tip}"/><polygon class="arrowhead" points="${x},${tip + 12 * down} ${x - 8},${tip - 2 * down} ${x + 8},${tip - 2 * down}"/>${words(x, down > 0 ? tip + 40 : tip - 22, '+', { anchor: 'middle', cls: '' })}</g>`;
}

/** The same falling stone twice, side by side: once with up as positive and once with down as positive. */
function twoSignChoices({ id, title, desc }) {
  const panel = (left, positive, velocity, acceleration) => {
    const [stoneX, stoneY] = [left + 170, 130];
    const axis = positive === 'up' ? positiveDirection(left + 60, 270, 120) : positiveDirection(left + 60, 110, 240);
    const arrow = (x, kind, name) => `${arrowSvg(x, stoneY + 11, x, stoneY + 121, { kind, data: ` data-force="${name}" data-angle="270" data-kind="${kind}"` })}${words(x, stoneY + 152, name, { anchor: 'middle', cls: 'alt' })}`;
    return `<g data-panel="${positive}">${words(left + 180, 44, `${positive} is positive`, { anchor: 'middle', cls: '' })}${axis}<circle class="body-particle" cx="${stoneX}" cy="${stoneY}" r="11"/>`
      + `${arrow(stoneX, 'velocity', 'v')}${arrow(stoneX + 90, 'acceleration', 'a')}${words(left + 180, 336, velocity, { anchor: 'middle' })}${words(left + 180, 374, acceleration, { anchor: 'middle' })}</g>`;
  };
  return wrap('twoSignChoices', { id, title, desc }, 720, 396, `${panel(0, 'up', 'v is negative', 'a = \u22129.8 m s^-2')}<line class="guide" x1="360" y1="20" x2="360" y2="380"/>${panel(360, 'down', 'v is positive', 'a = +9.8 m s^-2')}`);
}

/**
 * A set-up in space beside a wall, before any graph: heights in metres, to scale. `wall` is [bottom, top]; `levels` are dashed
 * level lines with their names; `bodies` are dots, each with a name and perhaps a dashed velocity arrow up; `span` is one
 * vertical dimension line. The length of a velocity arrow has nothing to do with the scale of the heights.
 */
function setting({ id, title, desc, wall: [wallBottom, wallTop], levels, bodies, span }) {
  const heights = levels.map((level) => level.at);
  const [lowest, highest] = [Math.min(...heights), Math.max(...heights)];
  const [topY, bottomY] = [70, 450];
  const y = (height) => bottomY - ((height - lowest) / (highest - lowest)) * (bottomY - topY);
  const [wallLeft, wallRight, dimensionX, bodyX, levelRight] = [130, 230, 270, 390, 460];
  const levelSvg = (level) => `<g class="level" data-at="${num(level.at)}" data-label="${level.label}">${level.at === lowest ? '' : `<line class="guide" x1="${wallRight}" y1="${fmt(y(level.at))}" x2="${levelRight}" y2="${fmt(y(level.at))}"/>`}${words(levelRight + 10, y(level.at) + (level.at === lowest ? 34 : 8), level.label)}</g>`;
  const tick = (height) => `<line class="tick" x1="${dimensionX - 8}" y1="${fmt(y(height))}" x2="${dimensionX + 8}" y2="${fmt(y(height))}"/>`;
  const bodySvg = (body) => {
    const centre = y(body.at) - 11;
    const arrow = body.velocity ? arrowSvg(bodyX, centre - 11, bodyX, centre - 11 - body.arrow, { kind: 'velocity', data: ` data-force="${body.velocity}" data-angle="90" data-kind="velocity"` }) + words(bodyX - 16, centre - body.arrow + (body.labelDrop ?? 14), body.velocity, { anchor: 'end', cls: 'small alt' }) : '';
    return `<g data-body-at="${num(body.at)}"><circle class="body-particle" cx="${bodyX}" cy="${fmt(centre)}" r="11"/>${body.name ? words(bodyX + 20, centre - 14, body.name) : ''}${arrow}</g>`;
  };
  return wrap('setting', { id, title, desc }, 720, 500, [
    `<rect class="cliff" x="${wallLeft}" y="${fmt(y(wallTop))}" width="${wallRight - wallLeft}" height="${fmt(y(wallBottom) - y(wallTop))}"/>`,
    `<line class="ground" x1="30" y1="${bottomY}" x2="690" y2="${bottomY}"/>`,
    ...levels.map(levelSvg),
    `<g class="dimension" data-from="${num(span.from)}" data-to="${num(span.to)}" data-label="${span.label}"><line class="axis" x1="${dimensionX}" y1="${fmt(y(span.to))}" x2="${dimensionX}" y2="${fmt(y(span.from))}"/>${tick(span.from)}${tick(span.to)}${words(dimensionX + 14, (y(span.from) + y(span.to)) / 2 + 8, span.label)}</g>`,
    ...bodies.map(bodySvg),
    positiveDirection(70, 330, 190),
  ].join(''));
}

const BEFORE = { dx: -14, dy: -14, anchor: 'end' };

export const FIGURES = {
  // ---- lesson 1: g, signs and weight ----
  'vertical-motion-dropped-ball': () => velocityGraph({
    id: 'vertical-motion-dropped-ball', points: [[0, 0], [3, 3 * GRAVITY]], x: [0, 4, 1], y: [0, 35, 5],
    marks: [{ t: 3, y: 3 * GRAVITY, label: 'v = 29.4', ...BEFORE }],
    title: 'A velocity-time graph: a ball dropped from rest, with down as positive',
    desc: 'A straight line sloping upwards from 0 at time 0 to 29.4 metres per second at 3 seconds. The velocity is measured downwards, because down is the positive direction. The velocity rises by 9.8 metres per second every second.',
  }),
  'vertical-motion-two-sign-choices': () => twoSignChoices({
    id: 'vertical-motion-two-sign-choices', title: 'One falling stone, with up as positive and with down as positive',
    desc: 'The same falling stone is drawn twice, side by side. Each time a dashed arrow for its velocity v and a dotted arrow with a double head for its acceleration a both point down. On the left, an arrow marked plus points up, because up is positive: v is negative and a is minus 9.8. On the right, the arrow marked plus points down, because down is positive: v is positive and a is plus 9.8.',
  }),
  'vertical-motion-apple': () => forceDiagram({
    body: 'particle', bodyLabel: 'apple', forces: [{ label: 'weight', angle: 270 }],
    id: 'vertical-motion-apple', title: 'An apple falling, with its weight',
    desc: 'A dot labelled apple, with one solid arrow pointing straight down for its weight. Air is ignored, so the weight is the only force on the apple.',
  }),
  'vertical-motion-bridge-height': () => displacementGraph({
    id: 'vertical-motion-bridge-height', curve: (t) => -0.5 * GRAVITY * t * t, domain: [0, 2.5], x: [0, 3, 1], y: [-35, 5, 10],
    marks: [{ t: 2.5, y: -0.5 * GRAVITY * 2.5 * 2.5, label: 'water', ...BEFORE }],
    title: 'A displacement-time graph: a stone released from rest, with up as positive',
    desc: 'A curve that starts at the origin and falls more and more steeply, because the stone speeds up downwards. The displacement is measured upwards from the release point, so it is negative. The end of the curve is marked where the stone reaches the water.',
  }),
  'vertical-motion-weight-bag': () => forceDiagram({
    body: 'block', bodyLabel: '6.5 kg', forces: [{ label: 'weight', angle: 270 }],
    id: 'vertical-motion-weight-bag', title: 'A bag of mass 6.5 kilograms, with its weight',
    desc: 'A block labelled 6.5 kilograms, with one solid arrow pointing straight down for its weight. The size of the weight is the unknown.',
  }),
  // ---- lesson 2: thrown or dropped downwards ----
  'vertical-motion-thrown-down': () => velocityGraph({
    id: 'vertical-motion-thrown-down', points: [[0, 5], [(speedAfterFalling(5, 20) - 5) / GRAVITY, speedAfterFalling(5, 20)]], x: [0, 2, 0.5], y: [0, 25, 5],
    marks: [{ t: 0, y: 5, label: 'u = 5', dx: 14, dy: 26 }, { t: (speedAfterFalling(5, 20) - 5) / GRAVITY, y: speedAfterFalling(5, 20), label: 'v', ...BEFORE }],
    title: 'A velocity-time graph: a stone thrown downwards, with down as positive',
    desc: 'A straight line sloping upwards from 5 metres per second at time 0, rising 9.8 metres per second every second until the stone reaches the water 20 metres below. The starting point is labelled u = 5 and the end point v.',
  }),
  'vertical-motion-dropped-45': () => displacementGraph({
    id: 'vertical-motion-dropped-45', curve: (t) => 0.5 * GRAVITY * t * t, domain: [0, Math.sqrt(90 / GRAVITY)], x: [0, 4, 1], y: [0, 50, 10],
    marks: [{ t: Math.sqrt(90 / GRAVITY), y: 45, label: 's = 45', ...BEFORE }],
    title: 'A displacement-time graph: a ball dropped from 45 metres, with down as positive',
    desc: 'A curve that starts at the origin and rises more and more steeply, because the ball speeds up. The end of the curve is marked where the ball has fallen 45 metres, at the ground.',
  }),
  // ---- lesson 3: thrown upwards ----
  'vertical-motion-going-up': () => thrownUpSketch({
    id: 'vertical-motion-going-up', velocityLabel: 'v (up)', accelerationLabel: 'a (down)', bodyLabel: 'ball',
    title: 'A motion sketch of a ball on its way up',
    desc: 'A dot labelled ball, with a dashed arrow pointing up for its velocity and a dotted arrow with a double head pointing down for its acceleration. The ball is slowing down, so the two arrows point opposite ways. These are not forces.',
  }),
  'vertical-motion-up-and-back-velocity': () => velocityGraph({
    id: 'vertical-motion-up-and-back-velocity', points: [[0, 21], [42 / GRAVITY, -21]], x: [0, 5, 1], y: [-25, 25, 10],
    marks: [{ t: 0, y: 21, label: 'u = 21', dx: 14, dy: -8 }, { t: 21 / GRAVITY, y: 0, label: 'top', dx: 12, dy: -14 }, { t: 42 / GRAVITY, y: -21, label: 'v = -21', dx: 18, dy: 24 }],
    title: 'A velocity-time graph: a ball thrown up at 21 metres per second, with up as positive',
    desc: 'A straight line sloping downwards from 21 metres per second at time 0, crossing the time axis at the highest point, and ending at minus 21 metres per second when the ball is back where it started. The gradient is minus 9.8 metres per second squared all the way.',
  }),
  'vertical-motion-up-and-back-height': () => displacementGraph({
    id: 'vertical-motion-up-and-back-height', curve: (t) => 21 * t - 0.5 * GRAVITY * t * t, domain: [0, 42 / GRAVITY], x: [0, 5, 1], y: [0, 25, 5],
    marks: [{ t: 21 / GRAVITY, y: 22.5, label: 'greatest height', dx: 16, dy: -4 }],
    title: 'A displacement-time graph: a ball thrown up and back to where it started',
    desc: 'A curve that starts at the origin, rises to a peak that is marked as the greatest height, and falls back to the time axis. The curve is symmetrical about the peak, because the ball takes as long to rise as to fall back.',
  }),
  // ---- lesson 4: landing below the start ----
  'vertical-motion-balcony-setting': () => setting({
    id: 'vertical-motion-balcony-setting', wall: [-12, 0],
    levels: [{ at: (7 * 7) / (2 * GRAVITY), label: 'highest point' }, { at: 0, label: 'balcony, s = 0' }, { at: -12, label: 'ground, s = \u221212' }],
    bodies: [{ at: 0, velocity: '7 m s^-1', arrow: 28, labelDrop: 6 }], span: { from: -12, to: 0, label: '12 m' },
    title: 'The balcony, the ground 12 metres below it, and the highest point above it',
    desc: 'A building with its top at the balcony. Three levels are named. The balcony is where s = 0. The ground is 12 metres below it, where s = minus 12, and a vertical line marks the 12 metres. The highest point is a little above the balcony. The ball is at the balcony, with a dashed arrow pointing up labelled 7 metres per second. An arrow marked plus points up, the positive direction.',
  }),
  'vertical-motion-balcony': () => displacementGraph({
    id: 'vertical-motion-balcony', curve: (t) => 7 * t - 0.5 * GRAVITY * t * t, domain: [0, (7 + Math.sqrt(49 + 2 * GRAVITY * 12)) / GRAVITY], x: [0, 3, 1], y: [-15, 5, 5],
    marks: [{ t: (7 + Math.sqrt(49 + 2 * GRAVITY * 12)) / GRAVITY, y: -12, label: 'ground, s = -12', ...BEFORE }],
    title: 'A displacement-time graph: a ball thrown up from a balcony and landing below it',
    desc: 'A curve that starts at the origin, rises a little, then falls through the time axis down to minus 12 metres, which is the ground 12 metres below the balcony. The end of the curve is marked ground.',
  }),
  'vertical-motion-two-times': () => displacementGraph({
    id: 'vertical-motion-two-times', curve: (t) => 30 * t - 0.5 * GRAVITY * t * t, domain: [0, 30 / (GRAVITY / 2) ], x: [0, 7, 1], y: [0, 50, 10],
    marks: [
      { t: (30 - Math.sqrt(900 - 4 * 4.9 * 20)) / GRAVITY, y: 20, label: 'rising', dx: 14, dy: 8 },
      { t: (30 + Math.sqrt(900 - 4 * 4.9 * 20)) / GRAVITY, y: 20, label: 'falling', dx: -14, dy: 8, anchor: 'end' },
    ],
    title: 'A displacement-time graph: a ball that is 20 metres above the start twice',
    desc: 'A curve that starts at the origin, rises to a peak and falls back to the time axis. Two points on the curve at the same height, 20 metres, are marked: one on the way up, labelled rising, and one on the way down, labelled falling.',
  }),
  // ---- lesson 5: g as another number, or a letter ----
  'vertical-motion-letters': () => thrownUpSketch({
    id: 'vertical-motion-letters', velocityLabel: 'u', accelerationLabel: 'g', bodyLabel: 'particle',
    title: 'A motion sketch of a particle thrown up with speed u',
    desc: 'A dot labelled particle, with a dashed arrow pointing up for the velocity, u, and a dotted arrow with a double head pointing down for the acceleration, g. The numbers are not given, so the answers are written with these letters.',
  }),
  // ---- lesson 6: two objects ----
  'vertical-motion-tower-setting': () => setting({
    id: 'vertical-motion-tower-setting', wall: [0, 50],
    levels: [{ at: 50, label: 'height 50 m' }, { at: 0, label: 'height 0' }],
    bodies: [{ at: 50, name: 'dropped, u = 0' }, { at: 0, velocity: '25 m s^-1', arrow: 100 }], span: { from: 0, to: 50, label: '50 m' },
    title: 'The tower, with one stone at the top and one at the ground',
    desc: 'A tower 50 metres high, with a vertical line marking the 50 metres. One stone is at the top, at height 50 metres, marked dropped, u = 0. The other is at the ground, at height 0, with a dashed arrow pointing up labelled 25 metres per second. An arrow marked plus points up, the positive direction.',
  }),
  'vertical-motion-meeting': () => motionGraph({
    kind: 'displacement-time', curve: (t) => 50 - 0.5 * GRAVITY * t * t, domain: [0, Math.sqrt(100 / GRAVITY)], lineLabel: 'dropped', labelAt: { dx: -130, dy: -268, anchor: 'start' },
    second: { curve: (t) => 25 * t - 0.5 * GRAVITY * t * t, domain: [0, 25 / 4.9], label: 'thrown up', labelAt: { dx: 6, dy: -44, anchor: 'start' } },
    x: [0, 6, 1], y: [0, 55, 10], yName: 'height',
    marks: [{ t: 2, y: 30.4, label: 'meet', dx: 14, dy: -12 }], tickHalo: true, rightMargin: 190,
    id: 'vertical-motion-meeting', title: 'A graph of the heights of a dropped stone and a stone thrown up from the ground',
    desc: 'Two curves of height above the ground against time. The dropped stone starts at 50 metres and falls, curving downwards. The stone thrown up from the ground at 25 metres per second rises to a peak and falls. The two curves cross at the point marked meet, where the heights are equal.',
  }),
  // ---- flip it ----
  'vertical-motion-flip-speed': () => velocityGraph({
    id: 'vertical-motion-flip-speed', points: [[0, Math.sqrt(2 * GRAVITY * 20)], [Math.sqrt(2 * GRAVITY * 20) / GRAVITY, 0]], x: [0, 3, 1], y: [0, 25, 5],
    shade: { from: 0, to: Math.sqrt(2 * GRAVITY * 20) / GRAVITY },
    marks: [{ t: 0, y: Math.sqrt(2 * GRAVITY * 20), label: 'u', dx: 14, dy: -8 }, { t: Math.sqrt(2 * GRAVITY * 20) / GRAVITY, y: 0, label: 'top', dx: 12, dy: -14 }],
    title: 'A velocity-time graph: a ball thrown up to a highest point 20 metres above the hand',
    desc: 'A straight line sloping downwards from the throw speed, u, at time 0 to 0 at the highest point, which is marked top. The area under the line is the 20 metres the ball rises.',
  }),
  // ---- modelling assumptions ----
  'vertical-motion-air': () => motionGraph({
    kind: 'velocity-time', curve: (t) => 22 * (1 - Math.exp(-t / 2.2)), domain: [0, 10], x: [0, 12, 2], y: [0, 24, 4],
    id: 'vertical-motion-air', title: 'A velocity-time graph of a fall with air resistance',
    desc: 'A curve that starts at 0 and rises steeply at first, then flattens as it nears a fixed speed. The gradient, the acceleration, falls as the speed rises, so the acceleration is not constant. With no air, the graph would be a straight line.',
  }),
  // ---- figures for questions: given values only ----
  'vertical-motion-q-up': () => thrownUpSketch({
    id: 'vertical-motion-q-up', velocityLabel: 'u = 16.5 m s^-1', accelerationLabel: 'g (down)', bodyLabel: 'ball',
    title: 'A motion sketch of a ball thrown straight up',
    desc: 'A dot labelled ball, with a dashed arrow pointing up for the throw velocity, u = 16.5 metres per second, and a dotted arrow with a double head pointing down for the acceleration due to gravity. The greatest height is the unknown.',
  }),
  'vertical-motion-q-balcony': () => thrownUpSketch({
    id: 'vertical-motion-q-balcony', velocityLabel: 'u = 10 m s^-1', accelerationLabel: 'g (down)', bodyLabel: 'ball',
    title: 'A motion sketch of a ball thrown up from a point above the ground',
    desc: 'A dot labelled ball, with a dashed arrow pointing up for the throw velocity, u = 10 metres per second, and a dotted arrow with a double head pointing down for the acceleration due to gravity. The ball is thrown from 15 metres above the ground, and the time it takes to reach the ground is the unknown.',
  }),
  'vertical-motion-q-tennis': () => thrownUpSketch({
    id: 'vertical-motion-q-tennis', velocityLabel: 'u = 16 m s^-1', accelerationLabel: 'g (down)', bodyLabel: 'tennis ball',
    title: 'A motion sketch of a tennis ball hit straight up',
    desc: 'A dot labelled tennis ball, with a dashed arrow pointing up for the velocity it is hit with, u = 16 metres per second, and a dotted arrow with a double head pointing down for the acceleration due to gravity. The ball is hit from 1.2 metres above the ground.',
  }),
};
