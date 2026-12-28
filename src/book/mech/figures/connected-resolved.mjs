// Figures for the Connected particles on slopes and rough surfaces topic page
// (src/pages/courses/a-level-mechanics/connected-resolved.html).
//
// Force diagrams are drawn by forceDiagram(), inclinedPlane() and pulleySystem() in src/book/mech/figure-lib.mjs, from the
// numbers they show. The one picture the library cannot draw is a particle on a slope joined over a pulley at the top of
// the slope to a particle that hangs beside it, so slopePulley() below draws it, from the same stylesheet classes
// (wedge, ground, pulley, string, body-block, angle-mark) and the same label() helper as the library.
//
// Rules the page keeps (docs/alevel-mechanics-plan.md, sections 7a and 8):
//  - a force is a solid arrow that starts on the body; velocity is dashed and acceleration dotted with a double head;
//  - a force whose size is the thing to find (a tension T, a friction F, a normal reaction R that is asked for) is drawn at
//    one neutral length (`unknown`), and the known arrows are lengthened or shortened so that no unknown looks smaller than
//    a force it beats: on a slope R is drawn cos(theta) times as long as W, never as long;
//  - a figure on a question carries the question's given values only: the masses, the angle and the coefficient, never an answer.
// On a slope an angle is measured from the direction UP the slope (frame 'slope'): 0 is up the slope, 90 is the normal
// reaction's direction, 180 is down the slope. Elsewhere directions are degrees anticlockwise from the right.
import { forceDiagram, inclinedPlane, pulleySystem, halfWidthForName } from '../figure-lib.mjs';
import { label } from '../../alevel/figure-lib.mjs';
import { landingStages } from '../pulley-stages.mjs';

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const radians = (degrees) => (degrees * Math.PI) / 180;
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// ---------------------------------------------------------------------------------------------------------------------
// The particle on a slope, joined over a pulley at the top of the slope to a particle that hangs beside it.
// ---------------------------------------------------------------------------------------------------------------------
const MIN_SLOPE_ANGLE = 18; // below this the hanging particle would not fit beside the slope
const MAX_SLOPE_ANGLE = 62;
const PULLEY_RADIUS = 34;
const SLOPE_BLOCK = Object.freeze({ halfWidth: 46, halfHeight: PULLEY_RADIUS }); // as tall as the pulley is wide, so the string is parallel to the slope
const HANGING_HALF = 26;
const HANGING_STRING = 30;
const SLOPE_FOOT_X = 50;
const SLOPE_GROUND_Y = 430;
const SLOPE_HEIGHT = 250;
const SLOPE_RUN = 420;

/**
 * A block A on a slope at `angle` degrees (the foot of the slope on the left, the top on the right), a pulley at the top
 * edge, and a block B hanging beside the slope on the other end of the string. `aLabel` and `bLabel` name the blocks (such as
 * "A, 10 kg"); `angleText` is what the angle mark says ("24°", "θ" or "?"); `surfaceText` is written under the ground
 * ("Slope: smooth", "Slope: rough, μ = 0.3"). No force arrows: the particles' forces are drawn by the force diagrams.
 */
function slopePulley({ angle, angleText, aLabel, bLabel, surfaceText, id, title, desc }) {
  if (!(angle >= MIN_SLOPE_ANGLE && angle <= MAX_SLOPE_ANGLE)) throw new Error(`slopePulley: the angle must be between ${MIN_SLOPE_ANGLE} and ${MAX_SLOPE_ANGLE} degrees`);
  for (const [what, text] of Object.entries({ angleText, aLabel, bLabel, surfaceText, title, desc })) {
    if (typeof text !== 'string' || !text.trim()) throw new Error(`slopePulley "${id}": ${what} must not be empty`);
  }
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error('slopePulley: id must be lower-case letters, digits and hyphens');
  const blockHalfWidth = Math.max(SLOPE_BLOCK.halfWidth, halfWidthForName(aLabel)); // the name sits inside, and the string starts at the face
  const [sin, cos] = [Math.sin(radians(angle)), Math.cos(radians(angle))];
  const rise = Math.min(SLOPE_HEIGHT, SLOPE_RUN * Math.tan(radians(angle)));
  const slopeLength = rise / sin;
  const topX = SLOPE_FOOT_X + rise / Math.tan(radians(angle));
  const topY = SLOPE_GROUND_Y - rise;
  // Block A rests on the slope; the string leaves its up-slope face, level with the top of the pulley.
  const along = slopeLength * 0.4;
  const [centreX, centreY] = [SLOPE_FOOT_X + along * cos - SLOPE_BLOCK.halfHeight * sin, SLOPE_GROUND_Y - along * sin - SLOPE_BLOCK.halfHeight * cos];
  const stringStart = [centreX + blockHalfWidth * cos, centreY - blockHalfWidth * sin];
  const tangent = [topX - PULLEY_RADIUS * sin, topY - PULLEY_RADIUS * cos];
  const hangingX = topX + PULLEY_RADIUS;
  const hangingY = topY + PULLEY_RADIUS + HANGING_STRING + HANGING_HALF;
  const hatch = Array.from({ length: Math.floor((topX - SLOPE_FOOT_X + 80) / 26) }, (_, i) => {
    const x = SLOPE_FOOT_X - 30 + i * 26;
    return `<line class="ground-hatch" x1="${fmt(x)}" y1="${SLOPE_GROUND_Y + 4}" x2="${fmt(x - 14)}" y2="${SLOPE_GROUND_Y + 20}"/>`;
  }).join('');
  const arcRadius = angle < 30 ? 150 : 100;
  const arcEnd = [SLOPE_FOOT_X + arcRadius * cos, SLOPE_GROUND_Y - arcRadius * sin];
  const labelAt = [SLOPE_FOOT_X + (arcRadius + 34) * Math.cos(radians(angle / 2)), SLOPE_GROUND_Y - (arcRadius + 34) * Math.sin(radians(angle / 2)) + 7];
  const parts = [
    `<polygon class="wedge" points="${fmt(SLOPE_FOOT_X)},${SLOPE_GROUND_Y} ${fmt(topX)},${SLOPE_GROUND_Y} ${fmt(topX)},${fmt(topY)}"/>`,
    `<line class="ground" x1="${SLOPE_FOOT_X - 40}" y1="${SLOPE_GROUND_Y}" x2="${fmt(topX + 40)}" y2="${SLOPE_GROUND_Y}"/>`,
    hatch,
    `<polyline class="angle-mark" data-corner="right" points="${fmt(topX - 26)},${SLOPE_GROUND_Y} ${fmt(topX - 26)},${SLOPE_GROUND_Y - 26} ${fmt(topX)},${SLOPE_GROUND_Y - 26}"/>`,
    `<g class="angle-group" data-from="0" data-to="${fmt(angle)}" data-label="${esc(angleText)}"><path class="angle-mark" d="M${fmt(SLOPE_FOOT_X + arcRadius)} ${SLOPE_GROUND_Y} A${arcRadius} ${arcRadius} 0 0 0 ${fmt(arcEnd[0])} ${fmt(arcEnd[1])}"/><text class="svg-t small" x="${fmt(labelAt[0])}" y="${fmt(labelAt[1])}" text-anchor="middle">${label(angleText)}</text></g>`,
    `<circle class="pulley" cx="${fmt(topX)}" cy="${fmt(topY)}" r="${PULLEY_RADIUS}"/><circle class="pulley-axle" cx="${fmt(topX)}" cy="${fmt(topY)}" r="5"/>`,
    `<path class="string" d="M${fmt(stringStart[0])} ${fmt(stringStart[1])} L${fmt(tangent[0])} ${fmt(tangent[1])} A${PULLEY_RADIUS} ${PULLEY_RADIUS} 0 0 1 ${fmt(hangingX)} ${fmt(topY)} L${fmt(hangingX)} ${fmt(hangingY - HANGING_HALF)}"/>`,
    `<g data-particle="onSlope"><g transform="rotate(${fmt(-angle)} ${fmt(centreX)} ${fmt(centreY)})"><rect class="body-block" x="${fmt(centreX - blockHalfWidth)}" y="${fmt(centreY - SLOPE_BLOCK.halfHeight)}" width="${blockHalfWidth * 2}" height="${SLOPE_BLOCK.halfHeight * 2}"/><text class="svg-t small" x="${fmt(centreX)}" y="${fmt(centreY + 7)}" text-anchor="middle">${label(aLabel)}</text></g></g>`,
    `<g data-particle="hanging"><rect class="body-block" x="${fmt(hangingX - HANGING_HALF)}" y="${fmt(hangingY - HANGING_HALF)}" width="${HANGING_HALF * 2}" height="${HANGING_HALF * 2}"/><text class="svg-t small" x="${fmt(hangingX + HANGING_HALF + 12)}" y="${fmt(hangingY + 7)}" text-anchor="start">${label(bLabel)}</text></g>`,
    `<text class="svg-t small" x="${SLOPE_FOOT_X}" y="${SLOPE_GROUND_Y + 56}" text-anchor="start">${label(surfaceText)}</text>`,
  ];
  return `<svg class="graph-svg mech-fig" data-figure="slopePulley" data-angle="${fmt(angle)}" viewBox="0 0 720 500" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${parts.join('')}</svg>`;
}

const MU = 'μ';
const THETA = 'θ';
const DEGREES = '°';

/**
 * The slope-and-pulley picture with its title and description written from the labels it carries, so they cannot
 * disagree with it. `angle` is the drawn angle; `angleText` what the mark says; `friction` is null for a smooth slope, or
 * the given coefficient as text such as "0.3" (a question that asks for it passes "?" ).
 */
const slopeSystem = (name, { angle, angleText = `${angle}${DEGREES}`, a, b, friction = null }) => {
  const surface = friction === null ? 'smooth' : friction === '?' ? 'rough, with a coefficient of friction to find' : `rough, with coefficient of friction ${friction}`;
  const angleWords = /^\d/.test(angleText) ? `${angleText.replace(DEGREES, '')} degrees` : angleText === '?' ? 'an angle marked with a question mark' : `an angle marked ${angleText}`;
  return slopePulley({
    angle,
    angleText,
    aLabel: a,
    bLabel: b,
    surfaceText: friction === null ? 'Slope: smooth' : friction === '?' ? 'Slope: rough' : `Slope: rough, ${MU} = ${friction}`,
    id: `connected-resolved-${name}`,
    title: friction === null ? 'A particle on a smooth slope joined over a pulley to a hanging particle' : 'A particle on a rough slope joined over a pulley to a hanging particle',
    desc: `A slope that rises to the right at ${angleWords}, the angle marked at its foot. A block labelled ${a} rests on the slope. A string runs from it up along the slope, over a pulley at the top of the slope, and down to a block labelled ${b} that hangs beside the slope. The slope is ${surface}.`,
  });
};

// ---------------------------------------------------------------------------------------------------------------------
// Force diagrams
// ---------------------------------------------------------------------------------------------------------------------
const weight = { label: 'W_A', angle: DOWN };
const unknownTension = (direction) => ({ label: 'T', angle: direction, unknown: true });
const acceleration = (angle, extra = {}) => ({ label: 'a', angle, kind: 'acceleration', ...extra });
const velocity = (angle, extra = {}) => ({ label: 'v', angle, kind: 'velocity', ...extra });

/** The weight's length on a slope: shorter on a gentle slope, so the ground does not cut the arrow short. */
const slopeWeightLength = (angle) => (angle <= 25 ? 0.9 : 1);
const slopeWeight = (angle) => ({ ...weight, length: slopeWeightLength(angle) });
/** A normal reaction that is known: cos(theta) times the weight's length, because R = W cos(theta) is smaller than W. */
const slopeReaction = (angle) => ({ label: 'R', angle: 90, frame: 'slope', rightAngle: true, length: Number((slopeWeightLength(angle) * Math.cos(radians(angle))).toFixed(3)) });
const unknownSlopeReaction = { label: 'R', angle: 90, frame: 'slope', rightAngle: true, unknown: true };
const alongSlope = (label, direction, extra = {}) => ({ label, angle: direction === 'up' ? 0 : 180, frame: 'slope', ...extra });

/** The forces on the particle on the slope. `friction` is 'up', 'down' or null; `motion` is { kind, direction } or null. */
const onSlope = (name, { title, desc, angle, angleLabel = null, tension = null, friction = null, motion = null, reaction = 'known' }) => inclinedPlane({
  id: `connected-resolved-${name}`,
  title,
  desc,
  angle,
  spreadParallel: true,
  ...(angleLabel ? { angleLabel } : {}),
  forces: [
    slopeWeight(angle),
    reaction === 'known' ? slopeReaction(angle) : unknownSlopeReaction,
    ...(tension ? [alongSlope('T', tension, { unknown: true })] : []),
    ...(friction ? [alongSlope('F', friction, { unknown: true })] : []),
    ...(motion ? [alongSlope(motion.kind === 'acceleration' ? 'a' : 'v', motion.direction, { kind: motion.kind, ...(motion.kind === 'acceleration' ? { length: 0.8 } : {}) })] : []),
  ],
});

/** A particle on a level surface or hanging: a block with its forces. */
const block = (name, { title, desc, bodyLabel, forces, surface = null }) => forceDiagram({
  id: `connected-resolved-${name}`, title, desc, body: 'block', bodyLabel, spreadParallel: true, key: forces.some((force) => force.kind), ...(surface ? { surface } : {}), forces,
});

/**
 * A particle on a table joined over a pulley at the table's edge to a hanging particle (the library's table variant).
 * `friction: true` draws the friction F on the particle on the table; `motion` is 'moving' (an acceleration arrow on each
 * particle), 'rest' (none) .
 */
const tableSystem = (name, { a, b, friction, motion, title, desc }) => pulleySystem({
  variant: 'table',
  onTable: {
    label: a.split(',')[0],
    forces: [
      { label: 'W_A', direction: 'down', length: 0.6 },
      { label: 'R', direction: 'up', length: 0.6 },
      { label: 'T', direction: 'right', unknown: true },
      ...(friction ? [{ label: 'F', direction: 'left', unknown: true }] : []),
    ],
    ...(motion === 'moving' ? { acceleration: { label: 'a', direction: 'right' } } : {}),
  },
  hanging: {
    label: b.split(',')[0],
    // W_B is drawn longer than T only for a worked example that has already shown the particles move; otherwise the two
    // arrows are the same length, so the picture does not say whether the system moves
    forces: [{ label: 'W_B', direction: 'down', length: motion === 'moving' ? 1.0 : 0.8 }, { label: 'T', direction: 'up', unknown: true }],
    ...(motion === 'moving' ? { acceleration: { label: 'a', direction: 'down' } } : {}),
  },
  id: `connected-resolved-${name}`,
  title,
  desc,
});

const tableTitle = (rough) => `A particle on a ${rough ? 'rough' : 'smooth'} table joined over a pulley at the edge to a hanging particle`;
/** The words of a table figure's description, from its labels. */
const tableDesc = (a, b, { friction, motion, surface }) => `A table with a pulley at its edge and a string over the pulley. Particle ${a} rests on the ${surface} table with a weight arrow W_A down, a normal reaction R up, drawn equal because they cancel, an arrow labelled T to the right along the string${friction ? ' and an arrow labelled F to the left, the friction' : ''}. Particle ${b} hangs over the edge with a weight arrow W_B down${motion === 'moving' ? ', longer than the tension arrow,' : ' and'} an arrow labelled T up.${motion === 'moving' ? ' A dotted arrow labelled a points to the right beside A and another points down beside B.' : ' The arrows show directions only.'}`;

/** "A, 11 kg" as "A (11 kg)", for a description that is read aloud. */
const inWords = (label) => label.replace(/^(\w), ([^\n]*)$/, '$1 ($2)');

const table = (name, { a, b, rough = true, motion = 'moving' }) => tableSystem(name, {
  a,
  b,
  friction: rough,
  motion,
  title: tableTitle(rough),
  desc: tableDesc(inWords(a), inWords(b), { friction: rough, motion, surface: rough ? 'rough' : 'smooth' }),
});

/** The worked example of lesson 4: how far A slides after B lands, from the masses, the coefficient of friction and the height. */
export const LANDING_EXAMPLE = Object.freeze((() => {
  const [massA, massB, mu, height, g] = [3.5, 2, 0.25, 0.9, 9.8];
  const speedSquared = 2 * (((massB - mu * massA) * g) / (massA + massB)) * height;
  return { height, slide: speedSquared / (2 * mu * g) };
})());

export const FIGURES = {
  // ---- lesson 1: a smooth slope, a pulley at the top, a hanging particle ----
  'connected-resolved-s1-w1-system': () => slopeSystem('s1-w1-system', { angle: 24, a: 'A, 10 kg', b: 'B, 7 kg' }),
  'connected-resolved-s1-w1-a': () => onSlope('s1-w1-a', {
    title: 'The forces on A, pulled up a smooth slope by the string',
    desc: 'A block labelled A on a slope at 24 degrees to the horizontal, the angle marked at the foot. An arrow labelled W_A points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled T points up the slope along the string. A dotted arrow labelled a points up the slope.',
    angle: 24, tension: 'up', motion: { kind: 'acceleration', direction: 'up' },
  }),
  'connected-resolved-s1-w1-b': () => block('s1-w1-b', {
    title: 'The forces on B, hanging from the string',
    desc: 'A block labelled B. A weight arrow W_B points down, longer than the arrow labelled T that points up. A dotted arrow labelled a points down.',
    bodyLabel: 'B, 7 kg',
    forces: [{ ...weight, label: 'W_B', length: 1.0, labelSide: 'left' }, unknownTension(UP), acceleration(DOWN)],
  }),
  'connected-resolved-s1-w2-system': () => slopeSystem('s1-w2-system', { angle: 50, a: 'A, 8 kg', b: 'B, 3 kg' }),
  'connected-resolved-s1-w2-a': () => onSlope('s1-w2-a', {
    title: 'The forces on A, sliding down a smooth slope against the pull of the string',
    desc: 'A block labelled A on a slope at 50 degrees to the horizontal, the angle marked at the foot. An arrow labelled W_A points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled T points up the slope along the string. A dotted arrow labelled a points down the slope.',
    angle: 50, tension: 'up', motion: { kind: 'acceleration', direction: 'down' },
  }),
  'connected-resolved-s1-f1-system': () => slopeSystem('s1-f1-system', { angle: 36.87, angleText: THETA, a: 'A, 20 kg', b: 'B, 5 kg' }),
  'connected-resolved-s1-f2-system': () => slopeSystem('s1-f2-system', { angle: 53.13, angleText: THETA, a: 'A, 5 kg', b: 'B, 15 kg' }),
  'connected-resolved-s1-q1-system': () => slopeSystem('s1-q1-system', { angle: 44, a: 'A, 12 kg', b: 'B, 15 kg' }),
  'connected-resolved-s1-q2-system': () => slopeSystem('s1-q2-system', { angle: 48, a: 'A, 3 kg', b: 'B, 2 kg' }),
  'connected-resolved-s1-q3-system': () => slopeSystem('s1-q3-system', { angle: 18, a: 'A, 5.5 kg', b: 'B, 6 kg' }),
  'connected-resolved-s1-q5-system': () => slopeSystem('s1-q5-system', { angle: 22.62, angleText: THETA, a: 'A, 13 kg', b: 'B, 9 kg' }),

  // ---- lesson 2: a rough table, a pulley at the edge, a hanging particle ----
  'connected-resolved-s2-w1-system': () => table('s2-w1-system', { a: 'A, 11 kg', b: 'B, 7 kg', motion: 'moving' }),
  'connected-resolved-s2-w2-system': () => table('s2-w2-system', { a: 'A, 14 kg', b: 'B, 3 kg', motion: 'plain' }),
  'connected-resolved-s2-f1-system': () => table('s2-f1-system', { a: 'A, 15 kg', b: 'B, 5 kg', motion: 'plain' }),
  'connected-resolved-s2-f2-system': () => table('s2-f2-system', { a: 'A, 12 kg', b: 'B, 6 kg', motion: 'plain' }),
  'connected-resolved-s2-q1-system': () => table('s2-q1-system', { a: 'A, 13 kg', b: 'B, 8 kg', motion: 'plain' }),
  'connected-resolved-s2-q2-system': () => table('s2-q2-system', { a: 'A, 6.5 kg', b: 'B, 3.5 kg', motion: 'plain' }),
  'connected-resolved-s2-q3-system': () => table('s2-q3-system', { a: 'A, 10 kg', b: 'B, 2.5 kg', motion: 'plain' }),
  'connected-resolved-s2-q4-system': () => table('s2-q4-system', { a: 'A, 7.5 kg', b: 'B, 5 kg', motion: 'plain' }),
  'connected-resolved-s2-q5-system': () => table('s2-q5-system', { a: 'A, 4 kg', b: 'B, 3 kg', motion: 'plain' }),
  // ---- lesson 3: a rough slope, a pulley at the top, a hanging particle ----
  'connected-resolved-s3-w1-system': () => slopeSystem('s3-w1-system', { angle: 26, a: 'A, 12 kg', b: 'B, 10 kg', friction: '0.3' }),
  'connected-resolved-s3-w1-a': () => onSlope('s3-w1-a', {
    title: 'The forces on A, pulled up a rough slope by the string',
    desc: 'A block labelled A on a slope at 26 degrees to the horizontal, the angle marked at the foot. An arrow labelled W_A points straight down, an arrow labelled R points away from the slope at a right angle to it, an arrow labelled T points up the slope along the string and an arrow labelled F, the friction, points down the slope. A dotted arrow labelled a points up the slope.',
    angle: 26, tension: 'up', friction: 'down', motion: { kind: 'acceleration', direction: 'up' },
  }),
  'connected-resolved-s3-w2-system': () => slopeSystem('s3-w2-system', { angle: 48, a: 'A, 15 kg', b: 'B, 4 kg', friction: '0.2' }),
  'connected-resolved-s3-w2-a': () => onSlope('s3-w2-a', {
    title: 'The forces on A, sliding down a rough slope against the pull of the string',
    desc: 'A block labelled A on a slope at 48 degrees to the horizontal, the angle marked at the foot. An arrow labelled W_A points straight down, an arrow labelled R points away from the slope at a right angle to it, an arrow labelled T points up the slope along the string and an arrow labelled F, the friction, points up the slope too. A dotted arrow labelled a points down the slope.',
    angle: 48, tension: 'up', friction: 'up', motion: { kind: 'acceleration', direction: 'down' },
  }),
  'connected-resolved-s3-w3-system': () => slopeSystem('s3-w3-system', { angle: 21, a: 'A, 10 kg', b: 'B, 2 kg', friction: '0.4' }),
  'connected-resolved-s3-w3-a': () => onSlope('s3-w3-a', {
    title: 'The forces on A, at rest on a rough slope held by the string',
    desc: 'A block labelled A on a slope at 21 degrees to the horizontal, the angle marked at the foot. An arrow labelled W_A points straight down, an arrow labelled R points away from the slope at a right angle to it, an arrow labelled T points up the slope along the string and an arrow labelled F, the friction, points up the slope too. There is no acceleration arrow, because A is at rest.',
    angle: 21, tension: 'up', friction: 'up',
  }),
  'connected-resolved-s3-f1-system': () => slopeSystem('s3-f1-system', { angle: 36.87, angleText: THETA, a: 'A, 15 kg', b: 'B, 25 kg', friction: '0.5' }),
  'connected-resolved-s3-f2-system': () => slopeSystem('s3-f2-system', { angle: 53.13, angleText: THETA, a: 'A, 10 kg', b: 'B, 2 kg', friction: '0.25' }),
  'connected-resolved-s3-q1-system': () => slopeSystem('s3-q1-system', { angle: 33, a: 'A, 7 kg', b: 'B, 9 kg', friction: '0.15' }),
  'connected-resolved-s3-q2-system': () => slopeSystem('s3-q2-system', { angle: 54, a: 'A, 9 kg', b: 'B, 3 kg', friction: '0.3' }),
  'connected-resolved-s3-q3-system': () => slopeSystem('s3-q3-system', { angle: 19, a: 'A, 10 kg', b: 'B, 4.5 kg', friction: '0.5' }),
  'connected-resolved-s3-q5-system': () => slopeSystem('s3-q5-system', { angle: 52, a: 'A, 5 kg', b: 'B, 8 kg', friction: '0.1' }),

  // ---- lesson 4: the hanging particle reaches the floor and the string goes slack ----
  'connected-resolved-s4-w1-system': () => table('s4-w1-system', { a: 'A, 3.5 kg', b: 'B, 2 kg', motion: 'moving' }),
  'connected-resolved-s4-w1-stages': () => landingStages({
    a: 'A', b: 'B', fall: 0.9, slide: LANDING_EXAMPLE.slide,
    moments: ['released from rest', 'B lands: both have speed v', 'A stops'],
    between: ['then stage 1: the string is taut', 'then stage 2: the string is slack', ''],
    id: 'connected-resolved-s4-w1-stages',
    title: 'The two stages in three pictures: released, B landing, and A stopping',
    desc: 'Three pictures of the same table and pulley, one above another. In the first, A is at the left of the table and B hangs 0.9 metres above the floor. In the second, B has just reached the floor and A has moved 0.9 metres to the right, with a dashed arrow labelled v. In the third, A has moved a further distance s to the right and stopped short of the pulley, B is still on the floor and the string hangs loose. Between the first two is written: then stage 1, the string is taut. Between the last two is written: then stage 2, the string is slack.',
  }),
  'connected-resolved-s4-w1-after': () => block('s4-w1-after', {
    title: 'The forces on A after B has reached the floor',
    desc: 'A block labelled A on a level table. A weight arrow W_A points down and a normal reaction R points up. An arrow labelled F, the friction, points to the left. A dashed arrow labelled v points to the right. There is no arrow for the tension, because the string is slack.',
    bodyLabel: 'A, 3.5 kg',
    surface: 'below',
    forces: [{ ...weight, length: 0.6 }, { label: 'R', angle: UP, length: 0.6, rightAngle: true }, { label: 'F', angle: LEFT, unknown: true }, velocity(RIGHT)],
  }),
  'connected-resolved-s4-w2-system': () => slopeSystem('s4-w2-system', { angle: 46, a: 'A, 4 kg', b: 'B, 5 kg', friction: '0.2' }),
  'connected-resolved-s4-w2-after': () => onSlope('s4-w2-after', {
    title: 'The forces on A after B has reached the floor',
    desc: 'A block labelled A on a slope at 46 degrees to the horizontal, the angle marked at the foot. An arrow labelled W_A points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points down the slope. A dashed arrow labelled v points up the slope. There is no arrow for the tension, because the string is slack.',
    angle: 46, friction: 'down', motion: { kind: 'velocity', direction: 'up' },
  }),
  'connected-resolved-s4-f1-system': () => table('s4-f1-system', { a: 'A, 3 kg', b: 'B, 2 kg', motion: 'plain' }),
  'connected-resolved-s4-f2-system': () => table('s4-f2-system', { a: 'A, 9 kg', b: 'B, 1 kg', rough: false, motion: 'plain' }),
  'connected-resolved-s4-q1-system': () => table('s4-q1-system', { a: 'A, 5.5 kg', b: 'B, 2.5 kg', motion: 'plain' }),
  'connected-resolved-s4-q2-system': () => table('s4-q2-system', { a: 'A, 4.5 kg', b: 'B, 1.5 kg', rough: false, motion: 'plain' }),
  'connected-resolved-s4-q3-system': () => slopeSystem('s4-q3-system', { angle: 57, a: 'A, 2 kg', b: 'B, 3 kg', friction: '0.3' }),

  // ---- flip it: from the motion back to a mass or a coefficient ----
  'connected-resolved-flip-w-system': () => slopeSystem('flip-w-system', { angle: 37, a: 'A, 8 kg', b: 'B, M kg', friction: '0.45' }),
  'connected-resolved-flip-f-system': () => slopeSystem('flip-f-system', { angle: 36.87, angleText: THETA, a: 'A, 10 kg', b: 'B, M kg', friction: '0.3' }),
  'connected-resolved-flip-q1-system': () => table('flip-q1-system', { a: 'A, 7 kg', b: 'B, 5 kg', motion: 'plain' }),
  'connected-resolved-flip-q2-system': () => slopeSystem('flip-q2-system', { angle: 58, a: 'A, 4 kg', b: 'B, M kg', friction: '0.2' }),
  'connected-resolved-flip-q3-system': () => slopeSystem('flip-q3-system', { angle: 42, a: 'A, 5 kg', b: 'B, M kg', friction: '0.3' }),

  // ---- mixed review ----
  'connected-resolved-mix-q1-system': () => table('mix-q1-system', { a: 'A, 9 kg', b: 'B, 4 kg', motion: 'plain' }),
  'connected-resolved-mix-q2-system': () => slopeSystem('mix-q2-system', { angle: 29, a: 'A, 9 kg', b: 'B, 3.5 kg' }),
  'connected-resolved-mix-q4-after': () => onSlope('mix-q4-after', {
    title: 'A particle sliding up a rough slope with a slack string',
    desc: 'A block labelled A on a slope at 41 degrees to the horizontal, the angle marked at the foot. An arrow labelled W_A points straight down, an arrow labelled R points away from the slope at a right angle to it and an arrow labelled F, the friction, points down the slope. A dashed arrow labelled v points up the slope. There is no arrow for the tension, because the string is slack.',
    angle: 41, friction: 'down', motion: { kind: 'velocity', direction: 'up' },
  }),

  // ---- exam style ----
  'connected-resolved-ex1-system': () => slopeSystem('ex1-system', { angle: 27, a: 'A, 7 kg', b: 'B, 6 kg', friction: '0.2' }),
  'connected-resolved-ex2-system': () => table('ex2-system', { a: 'A, 5 kg', b: 'B, 3 kg', motion: 'plain' }),

  // ---- modelling assumptions ----
  'connected-resolved-model-smooth': () => slopeSystem('model-smooth', { angle: 30, a: 'A, 6 kg', b: 'B, 4 kg' }),
  'connected-resolved-model-rough': () => table('model-rough', { a: 'A, 5 kg', b: 'B, 3 kg', motion: 'moving' }),
  'connected-resolved-model-slack': () => block('model-slack', {
    title: 'A particle sliding along a rough table with a slack string',
    desc: 'A block labelled A on a level table. A weight arrow W_A points down and a normal reaction R points up. An arrow labelled F, the friction, points to the left. A dashed arrow labelled v points to the right. There is no arrow for the tension, because the string is slack.',
    bodyLabel: 'A',
    surface: 'below',
    forces: [{ ...weight, length: 0.6 }, { label: 'R', angle: UP, length: 0.6, rightAngle: true }, { label: 'F', angle: LEFT, unknown: true }, velocity(RIGHT)],
  }),
};
