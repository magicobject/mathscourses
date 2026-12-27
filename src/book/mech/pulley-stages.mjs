// Joined bodies whose string is not a level line, or whose motion has stages (docs/alevel-mechanics-plan.md, section 8):
//
//   hangingChain()   one body hanging below another from a cable
//   tableDrop()      a table, a pulley and a hanging body above a floor: before it lands, or after, with the string slack
//   landingStages()  the same set-up three times, one above another: released, landed, stopped
//   motionPath()     the same set-up with the direction of motion drawn along the string, round the pulley
//
// The one-body force diagrams stay with forceDiagram(), a level line of bodies with bodyLine(), and a pulley with every
// force on both bodies and no floor with pulleySystem(). This is a module of its own, not part of figure-lib.mjs, because the
// Further Mechanics book is built on that file and does not use these. Arrow styles and labels are figure-lib's.
import { label } from '../alevel/figure-lib.mjs';
import { DRAWING_HELPERS } from './figure-lib.mjs';

const { fmt, esc, wrap, arrowSvg, requireNumbers, requireLabel } = DRAWING_HELPERS;

const WIDTH = 720;

const textSvg = (x, y, text, { anchor = 'middle', cls = '' } = {}) => `<text class="svg-t ${cls}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`;
const lineSvg = (cls, x1, y1, x2, y2) => `<line class="${cls}" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`;
const UNIT = Object.freeze({ up: [0, -1, 90], down: [0, 1, 270], right: [1, 0, 0] });

/** One labelled arrow. `at` is where its label goes, measured from its tip. */
function labelledArrow(x, y, direction, length, name, { kind = 'force', on = '', unknown = false, at }) {
  requireLabel('labelledArrow', 'an arrow', name);
  const [dx, dy, angle] = UNIT[direction];
  const [tipX, tipY] = [x + dx * length, y + dy * length];
  const data = ` data-force="${esc(name)}" data-angle="${angle}" data-kind="${kind}"${on ? ` data-on="${esc(on)}"` : ''}${unknown ? ' data-unknown="true"' : ''}`;
  return arrowSvg(x, y, tipX, tipY, { kind, data }) + textSvg(tipX + at.dx, tipY + at.dy, name, { anchor: at.anchor ?? 'start', cls: kind === 'force' ? '' : 'alt' });
}
const BESIDE = Object.freeze({ dx: 14, dy: 8 });
const BESIDE_LEFT = Object.freeze({ dx: -14, dy: 8, anchor: 'end' });

const blockSvg = (x, y, halfWidth, halfHeight, name) => `<g data-body="${esc(name)}"><rect class="body-block" x="${fmt(x - halfWidth)}" y="${fmt(y - halfHeight)}" width="${2 * halfWidth}" height="${2 * halfHeight}"/>${textSvg(x, y + 7, name, { cls: 'small' })}</g>`;

/** A dimension line, level or upright, with a tick at each end. */
function dimensionSvg([x1, y1], [x2, y2], name) {
  const isLevel = y1 === y2;
  const tick = (x, y) => (isLevel ? lineSvg('tick', x, y - 8, x, y + 8) : lineSvg('tick', x - 8, y, x + 8, y));
  const text = isLevel ? textSvg((x1 + x2) / 2, y1 + 32, name, { cls: 'small' }) : textSvg(x1 + 12, (y1 + y2) / 2 + 7, name, { anchor: 'start', cls: 'small' });
  return `<g class="dimension" data-label="${esc(name)}">${lineSvg('axis', x1, y1, x2, y2)}${tick(x1, y1)}${tick(x2, y2)}${text}</g>`;
}

// ---- one body below another -----------------------------------------------------------------------------------------

const CHAIN_X = 330;
const CHAIN_HALF = Object.freeze({ width: 62, height: 32 });
const CHAIN_GAP = 172;

/**
 * A cable, body A, a string and body B below it. `lengths` are in drawing units: { pull, weightA, weightB, tension }. Without
 * `weightA`, `weightB` and `tension` only the given pull is drawn, which is the picture for a question. The tension's length says
 * nothing about its size, but it must agree with the way the bodies accelerate: longer than B's weight going up, shorter going down.
 */
export function hangingChain({ upper, lower, pull, lengths, moves, id, title, desc }) {
  requireNumbers('hangingChain', { 'the pull': lengths.pull });
  const upperY = 34 + lengths.pull + CHAIN_HALF.height;
  const lowerY = upperY + 2 * CHAIN_HALF.height + CHAIN_GAP;
  const [upperBottom, lowerTop, lowerBottom] = [upperY + CHAIN_HALF.height, lowerY - CHAIN_HALF.height, lowerY + CHAIN_HALF.height];
  const parts = [
    lineSvg('string', CHAIN_X, 6, CHAIN_X, upperY - CHAIN_HALF.height), lineSvg('string', CHAIN_X, upperBottom, CHAIN_X, lowerTop),
    blockSvg(CHAIN_X, upperY, CHAIN_HALF.width, CHAIN_HALF.height, upper), blockSvg(CHAIN_X, lowerY, CHAIN_HALF.width, CHAIN_HALF.height, lower),
    labelledArrow(CHAIN_X, upperY - CHAIN_HALF.height, 'up', lengths.pull, pull, { on: upper, at: { dx: 14, dy: 16 } }),
  ];
  if (lengths.tension) {
    if (2 * lengths.tension + 16 > CHAIN_GAP) throw new Error('hangingChain: the tension arrows do not fit in the gap');
    parts.push(labelledArrow(CHAIN_X, upperBottom, 'down', lengths.tension, 'T', { on: upper, unknown: true, at: { dx: 14, dy: -12 } }));
    parts.push(labelledArrow(CHAIN_X, lowerTop, 'up', lengths.tension, 'T', { on: lower, unknown: true, at: { dx: 14, dy: 26 } }));
    parts.push(labelledArrow(CHAIN_X - 40, upperBottom, 'down', lengths.weightA, 'W_A', { on: upper, at: BESIDE_LEFT }));
    parts.push(labelledArrow(CHAIN_X, lowerBottom, 'down', lengths.weightB, 'W_B', { on: lower, at: BESIDE }));
  }
  const middle = (upperY + lowerY) / 2;
  const [tail, direction] = moves === 'up' ? [middle + 36, 'up'] : [middle - 36, 'down'];
  parts.push(labelledArrow(CHAIN_X + 150, tail, direction, 72, 'a', { kind: 'acceleration', at: BESIDE }));
  return wrap('hangingChain', { id, title, desc }, WIDTH, lowerBottom + (lengths.weightB ?? 0) + 24, parts.join(''));
}

// ---- a table, a pulley at its edge and a hanging body ---------------------------------------------------------------

const TABLE_LEFT = 24;
const TABLE_EDGE = 450;
const PULLEY_RADIUS = 22;
const HALF = Object.freeze({ width: 52, height: 25 }); // wide enough for "A, 6 kg" at a phone's text size
const PULLEY_X = TABLE_EDGE + 34; // far enough out for the hanging block to clear the table
const HANGING_X = PULLEY_X + PULLEY_RADIUS;
const DROP_LINE_X = 620;

/**
 * The table, the pulley, the string and the two bodies, with no forces. `ax` is the middle of A and `by` the middle of B; with
 * a `floorY` the table stands on a floor. `isSlack` lets the string hang loose between the pulley and B, in curves that a bigger
 * `sway` makes wider: the further A has gone on, the more string there is to spare.
 */
function tableSetUp({ ax, by, tableY, floorY = null, a, b, isSlack = false, sway = 22 }) {
  const stringY = tableY - HALF.height;
  const pulleyY = stringY + PULLEY_RADIUS;
  const bTop = by - HALF.height;
  const drop = (bTop - pulleyY) / 4;
  const hanging = isSlack
    ? `q${sway} ${fmt(drop / 2)} 0 ${fmt(drop)} t0 ${fmt(drop)} t0 ${fmt(drop)} t0 ${fmt(drop)}`
    : `L${HANGING_X} ${fmt(bTop)}`;
  const parts = [
    `<rect class="wedge" x="${TABLE_LEFT}" y="${fmt(tableY)}" width="${TABLE_EDGE - TABLE_LEFT}" height="${fmt(floorY === null ? 70 : floorY - tableY)}"/>`,
    floorY === null ? '' : `<g class="floor">${lineSvg('ground', 8, floorY, WIDTH - 8, floorY)}</g>`,
    lineSvg('support', TABLE_EDGE, tableY, PULLEY_X, pulleyY),
    `<circle class="pulley" cx="${PULLEY_X}" cy="${fmt(pulleyY)}" r="${PULLEY_RADIUS}"/><circle class="pulley-axle" cx="${PULLEY_X}" cy="${fmt(pulleyY)}" r="5"/>`,
    `<path class="string" data-slack="${isSlack}" d="M${fmt(ax + HALF.width)} ${fmt(stringY)} L${PULLEY_X} ${fmt(stringY)} A${PULLEY_RADIUS} ${PULLEY_RADIUS} 0 0 1 ${HANGING_X} ${fmt(pulleyY)} ${hanging}"/>`,
    blockSvg(ax, stringY, HALF.width, HALF.height, a), blockSvg(HANGING_X, by, HALF.width, HALF.height, b),
  ];
  return { svg: parts.join(''), stringY, pulleyY };
}

const FORCES_TABLE_Y = 160;
const FORCES_A_X = 150;
const HANGING_Y = 320;
const DROP_PIXELS = 150; // the height of B above the floor, and so also how far A moves before B lands
const FURTHER_PIXELS = 40; // how far A has gone on since, in the picture of the slack string

/** The height of B above the floor, as a dimension line beside it. */
const heightOfB = (bottom, floorY, name) => lineSvg('guide', HANGING_X + HALF.width, bottom, DROP_LINE_X + 10, bottom) + dimensionSvg([DROP_LINE_X, bottom], [DROP_LINE_X, floorY], name);

/**
 * `stage` 'above': B is `height` above the floor and the string is taut; with `showForces`, every force and both accelerations.
 * `stage` 'landed': B is on the floor, the string is slack, and A moves on at speed v with only its weight and R on it.
 */
export function tableDrop({ a, b, height = null, stage = 'above', showForces = false, id, title, desc }) {
  if (stage !== 'above' && stage !== 'landed') throw new Error(`tableDrop: the stage is "above" or "landed", not "${stage}"`);
  const hasLanded = stage === 'landed';
  const floorY = HANGING_Y + HALF.height + DROP_PIXELS;
  const ax = FORCES_A_X + (hasLanded ? DROP_PIXELS + FURTHER_PIXELS : 0);
  const by = HANGING_Y + (hasLanded ? DROP_PIXELS : 0);
  const { svg, stringY } = tableSetUp({ ax, by, tableY: FORCES_TABLE_Y, floorY, a, b, isSlack: hasLanded });
  const parts = [svg];
  if (!hasLanded) {
    requireLabel('tableDrop', 'the height', height);
    parts.push(heightOfB(by + HALF.height, floorY, height));
  }
  if (hasLanded || showForces) {
    parts.push(labelledArrow(ax, stringY + HALF.height, 'down', 66, 'W_A', { on: a, at: BESIDE_LEFT }));
    parts.push(labelledArrow(ax, stringY - HALF.height, 'up', 66, 'R', { on: a, at: { dx: -14, dy: 18, anchor: 'end' } }));
  }
  if (hasLanded) parts.push(labelledArrow(ax + 40, 74, 'right', 72, 'v', { kind: 'velocity', on: a, at: BESIDE }));
  if (showForces && !hasLanded) {
    parts.push(labelledArrow(ax + HALF.width, stringY, 'right', 88, 'T', { on: a, unknown: true, at: { dx: -8, dy: -16, anchor: 'middle' } }));
    parts.push(labelledArrow(ax + 40, 74, 'right', 72, 'a', { kind: 'acceleration', at: BESIDE }));
    parts.push(labelledArrow(HANGING_X, by - HALF.height, 'up', 88, 'T', { on: b, unknown: true, at: { dx: 14, dy: 24 } }));
    parts.push(labelledArrow(HANGING_X, by + HALF.height, 'down', 110, 'W_B', { on: b, at: BESIDE }));
    parts.push(labelledArrow(HANGING_X + HALF.width + 22, by - 86, 'down', 72, 'a', { kind: 'acceleration', at: { dx: 14, dy: -18 } }));
  }
  const emptyAbove = hasLanded || showForces ? 0 : 90; // no arrows stand on A, so the picture starts just above it
  return wrap('tableDrop', { id, title, desc }, WIDTH, floorY + 16, parts.join(''), ` data-stage="${stage}"`, '', emptyAbove);
}

const ROW_TABLE_Y = 110; // from the top of a row
const ROW_HANGING_Y = ROW_TABLE_Y + 62;
const ROW_DROP = 120;
const ROW_FLOOR_Y = ROW_HANGING_Y + HALF.height + ROW_DROP;
const ROW_HEIGHT = ROW_FLOOR_Y + 60; // with the words between this row and the next
const ROW_A_X = 80;

/**
 * Three moments, one above another, to one scale: released with B `fall` metres above the floor; B landing, A having moved
 * `fall` too; A stopped `slide` metres further on. `between` is what is written between the rows.
 */
export function landingStages({ a, b, fall, slide, moments, between, id, title, desc }) {
  requireNumbers('landingStages', { fall, slide });
  const pixels = ROW_DROP / fall;
  const places = [ROW_A_X, ROW_A_X + ROW_DROP, ROW_A_X + ROW_DROP + slide * pixels];
  if (places[2] + HALF.width > TABLE_EDGE - 10) throw new Error('landingStages: A would reach the pulley');
  const rows = moments.map((moment, index) => {
    const top = index * ROW_HEIGHT;
    const [tableY, floorY] = [top + ROW_TABLE_Y, top + ROW_FLOOR_Y];
    const by = top + ROW_HANGING_Y + (index === 0 ? 0 : ROW_DROP);
    const parts = [textSvg(TABLE_LEFT, top + 34, moment, { anchor: 'start' }), tableSetUp({ ax: places[index], by, tableY, floorY, a, b, isSlack: index === 2, sway: 45 }).svg];
    if (index === 0) parts.push(heightOfB(by + HALF.height, floorY, `${fall} m`));
    else parts.push(lineSvg('guide', places[index - 1], tableY - 30, places[index - 1], tableY + 34), lineSvg('guide', places[index], tableY, places[index], tableY + 34), dimensionSvg([places[index - 1], tableY + 26], [places[index], tableY + 26], index === 1 ? `${fall} m` : 's'));
    if (index === 1) parts.push(labelledArrow(places[1] + HALF.width + 14, tableY - 44, 'right', 72, 'v', { kind: 'velocity', at: BESIDE }));
    if (between[index]) parts.push(textSvg(WIDTH / 2, floorY + 40, between[index], { cls: 'small' }));
    return `<g class="stage" data-a-at="${fmt(places[index])}" data-moment="${esc(moment)}">${parts.join('')}</g>`;
  });
  return wrap('landingStages', { id, title, desc }, WIDTH, 3 * ROW_HEIGHT - 44, rows.join(''), ` data-pixels-per-metre="${fmt(pixels)}"`);
}

const PATH_OFFSET = 30; // the dashed line of the motion runs this far outside the string

/** The table and pulley with the direction of motion drawn along the string, and one force: the weight of the hanging body. */
export function motionPath({ a, b, weight, name = 'direction of motion', id, title, desc }) {
  const [tableY, by] = [130, 268];
  const { svg, stringY, pulleyY } = tableSetUp({ ax: FORCES_A_X, by, tableY, a, b });
  const radius = PULLEY_RADIUS + PATH_OFFSET;
  const [pathY, pathX] = [stringY - PATH_OFFSET, HANGING_X + PATH_OFFSET];
  const path = `<path class="motion-arrow velocity-arrow" data-path="along the string" fill="none" d="M${FORCES_A_X + HALF.width + 20} ${fmt(pathY)} L${PULLEY_X} ${fmt(pathY)} A${radius} ${radius} 0 0 1 ${pathX} ${fmt(pulleyY)} L${pathX} ${fmt(by - 62)}"/>`
    + `<polygon class="arrowhead motion-head" points="${pathX},${fmt(by - 42)} ${pathX - 8},${fmt(by - 62)} ${pathX + 8},${fmt(by - 62)}"/>`;
  return wrap('motionPath', { id, title, desc }, WIDTH, by + HALF.height + 118, [
    svg, path, textSvg(330, pathY - 16, name, { cls: 'alt small' }),
    labelledArrow(HANGING_X, by + HALF.height, 'down', 90, weight, { on: b, at: BESIDE }),
  ].join(''));
}
