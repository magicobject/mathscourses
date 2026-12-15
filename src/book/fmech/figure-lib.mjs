// Drawing helpers for the Further Mechanics course's figures (docs/further-mechanics-plan.md, stage E3). The A-level
// Mechanics diagram standard applies in full (docs/alevel-mechanics-plan.md, section 8): every figure is drawn FROM its
// data and carries it in data-* attributes; a title and a desc or it throws; force arrows solid, velocity dashed,
// acceleration dotted with a double head, so nothing relies on colour; output is deterministic.
//
// Reused from the A-level Mechanics library unchanged (the very same functions, re-exported):
//   forceDiagram, inclinedPlane, pulleySystem, beam, motionGraph, motionLine, projectilePath
//
// Added here (each with a sample in test/support/fmech-figure-samples.mjs, a unit test in
// test-unit/fmech-figures.test.mjs and a browser check in test/fmech-figures.spec.ts):
//   collisionLine({ bodies, positive, wall, impulses, relative })   "Before" and "After" rows of a collision on one
//                                                          track, with optional approach and separation brackets
//   energyBars({ states, hideValues })                    stacked energy bars at two or three positions
//   conicalPendulum({ variant, angle, forces, ... })      a horizontal circle seen from the side (plain, table, two
//                                                          strings, bead-on-cone, banked), horizontal acceleration to C
//   forceGraph({ against, points, ... })                  force against time, distance or speed, the area hatched (a thin
//                                                          wrapper of motionGraph)
//
// The other kinds the plan names (circleFromAbove, conicalPendulum, springLine, momentumTriangle,
// obliqueImpact, verticalCircle, referenceCircle, lamina, solidProfile, tiltedBody) are added, each with its sample
// and tests, in the batch whose first page uses it (plan section 9), and reviewed before any page uses them.
// Styles are in public/css/book-mech.css and public/css/book-fmech.css.
import { label } from '../alevel/figure-lib.mjs';
import { DRAWING_HELPERS, motionGraph } from '../mech/figure-lib.mjs';

export { forceDiagram, inclinedPlane, pulleySystem, beam, motionGraph, motionLine, projectilePath } from '../mech/figure-lib.mjs';

const { fmt, num, esc, wrap, arrowSvg, labelBeyond, keySvg, requireMeta, requireNumbers, requireLabel } = DRAWING_HELPERS;

const WIDTH = 720;

// ---------- collisionLine ----------

const BODY_RADIUS = 26;
const ROW_HEIGHT = 168; // from the top of a row to the top of the next
const TRACK_DROP = 128; // from the top of a row to its track
const VELOCITY_LENGTH = 84;
const IMPULSE_LENGTH = 84;
const TOP_BAND = 64; // the positive-direction arrow sits in this band above the first row
const WALL_RIGHT_X = 684;
const WALL_LEFT_X = 36;
const DIRECTIONS = Object.freeze(['right', 'left']);

function requireDirection(what, direction) {
  if (!DIRECTIONS.includes(direction)) throw new Error(`collisionLine: ${what} points right or left, not "${direction}"`);
}

function wallSvg(side, top, bottom) {
  const x = side === 'right' ? WALL_RIGHT_X : WALL_LEFT_X;
  const outward = side === 'right' ? 1 : -1;
  const hatch = [];
  for (let y = top + 12; y <= bottom; y += 22) {
    hatch.push(`<line class="ground-hatch" x1="${fmt(x + outward * 4)}" y1="${fmt(y)}" x2="${fmt(x + outward * 20)}" y2="${fmt(y - 14)}"/>`);
  }
  return `<g class="surface wall" data-wall="${side}"><line class="ground" x1="${x}" y1="${fmt(top)}" x2="${x}" y2="${fmt(bottom)}"/>${hatch.join('')}</g>`;
}

const RELATIVE_ROWS = Object.freeze({ approach: 'before', separation: 'after' });
const hasAfterRow = (bodies) => bodies.some((body) => body.after !== undefined);

/** A bracket along the track between two bodies (or a body and a wall), labelled with a relative speed. */
function relativeSvg(fromX, toX, y, name, speed) {
  const ticks = [fromX, toX].map((x) => `<line class="axis" x1="${fmt(x)}" y1="${fmt(y - 7)}" x2="${fmt(x)}" y2="${fmt(y + 7)}"/>`).join('');
  return `<g class="relative-speed" data-relative="${name}" data-speed="${esc(speed)}"><line class="axis" x1="${fmt(fromX)}" y1="${fmt(y)}" x2="${fmt(toX)}" y2="${fmt(y)}"/>${ticks}`
    + `<text class="svg-t small" x="${fmt((fromX + toX) / 2)}" y="${fmt(y - 12)}" text-anchor="middle">${esc(name)} ${label(speed)}</text></g>`;
}

/** A velocity arrow above a body (dashed), or the words "at rest". `velocity` is null (at rest) or { label, direction }. */
function velocitySvg(bodyX, centreY, velocity, bodyLabel, row) {
  const arrowY = centreY - BODY_RADIUS - 20;
  if (velocity === null) {
    return `<text class="svg-t small" data-at-rest="${esc(bodyLabel)}" data-row="${row}" x="${fmt(bodyX)}" y="${fmt(arrowY - 4)}" text-anchor="middle">at rest</text>`;
  }
  const sign = velocity.direction === 'right' ? 1 : -1;
  const tipX = bodyX + sign * VELOCITY_LENGTH;
  const data = ` data-kind="velocity" data-of="${esc(bodyLabel)}" data-row="${row}" data-velocity="${esc(velocity.label)}" data-direction="${velocity.direction}"`;
  return arrowSvg(bodyX, arrowY, tipX, arrowY, { kind: 'velocity', data })
    + `<text class="svg-t alt" x="${fmt(tipX)}" y="${fmt(arrowY - 14)}" text-anchor="middle">${label(velocity.label)}</text>`;
}

function bodySvg(bodyX, centreY, body, row) {
  return `<g class="track-body" data-body="${esc(body.label)}" data-mass="${esc(body.mass)}" data-row="${row}">`
    + `<circle class="body-block" cx="${fmt(bodyX)}" cy="${fmt(centreY)}" r="${BODY_RADIUS}"/>`
    + `<text class="svg-t" x="${fmt(bodyX)}" y="${fmt(centreY + 9)}" text-anchor="middle">${label(body.label)}</text>`
    + `<text class="svg-t small" x="${fmt(bodyX)}" y="${fmt(centreY + BODY_RADIUS + 30)}" text-anchor="middle">${label(body.mass)}</text></g>`;
}

/**
 * A collision on one straight track, in a "Before" row and an "After" row (and, with impulses: true, a "During the
 * impact" row between them, where the equal and opposite impulses are drawn as solid force arrows).
 *
 * bodies:   [{ label, mass, before, after }], one to three, left to right. `mass` is text ("2 kg", "3m"). `before`
 *           and `after` are null (at rest) or { label, direction? }: the label is the speed ("4 m s^-1", "v_A");
 *           direction is 'right' or 'left' and defaults to the positive direction, so an unknown is drawn the
 *           positive way (plan section 7). `after` may be left out to draw the Before row only.
 * positive: 'right' or 'left', drawn as an arrow at the top with the words "positive direction".
 * wall:     null, 'right' or 'left': a fixed wall at that end of the track, on every row.
 * impulses: true to add the "During the impact" row. Needs two bodies and no wall, or one body and a wall.
 * impulseLabel: the label on each impulse arrow (default "I").
 * relative: null, or { approach?, separation? }: a bracket on the track between the two bodies (or the body and the
 *           wall), labelled "approach ..." in the Before row and "separation ..." in the After row. Needs two bodies and
 *           no wall, or one body and a wall.
 */
export function collisionLine({ bodies, positive, wall = null, impulses = false, impulseLabel = 'I', relative = null, key = false, id, title, desc }) {
  requireMeta('collisionLine', { id, title, desc });
  if (!Array.isArray(bodies) || bodies.length < 1 || bodies.length > 3) throw new Error('collisionLine: give one to three bodies');
  requireDirection('the positive direction', positive);
  if (wall !== null) requireDirection('the wall', wall);
  const seen = new Set();
  for (const body of bodies) {
    requireLabel('collisionLine', 'a body', body.label);
    requireLabel('collisionLine', `the mass of ${body.label}`, body.mass);
    if (seen.has(body.label)) throw new Error(`collisionLine: two bodies are both labelled "${body.label}"`);
    seen.add(body.label);
    for (const when of ['before', 'after']) {
      const velocity = body[when];
      if (velocity === undefined || velocity === null) continue;
      requireLabel('collisionLine', `the velocity of ${body.label} ${when}`, velocity.label);
      requireDirection(`the velocity of ${body.label} ${when}`, velocity.direction ?? positive);
    }
    if (body.before === undefined) throw new Error(`collisionLine: give ${body.label}'s velocity before (null if at rest)`);
  }
  const hasAfter = bodies.some((body) => body.after !== undefined);
  if (hasAfter && bodies.some((body) => body.after === undefined)) throw new Error('collisionLine: give every body\'s velocity after, or none');
  if (impulses && !((bodies.length === 2 && wall === null) || (bodies.length === 1 && wall !== null))) {
    throw new Error('collisionLine: impulses are drawn for two bodies and no wall, or one body and a wall');
  }

  if (relative !== null) {
    if (!((bodies.length === 2 && wall === null) || (bodies.length === 1 && wall !== null))) {
      throw new Error('collisionLine: relative speeds are drawn for two bodies and no wall, or one body and a wall');
    }
    const named = Object.keys(relative);
    if (named.length === 0 || named.some((name) => !RELATIVE_ROWS[name])) throw new Error('collisionLine: relative takes approach and separation');
    for (const name of named) requireLabel('collisionLine', `the speed of ${name}`, relative[name]);
    if (relative.separation !== undefined && !hasAfterRow(bodies)) throw new Error('collisionLine: a speed of separation needs the After row');
  }

  // Where the bodies sit: spread evenly, clear of a wall and of the picture's edges (with room for an arrow).
  // a left-pointing arrow on the first body needs more room, or its label meets the row name at the left edge
  const firstPointsLeft = ['before', 'after'].some((when) => bodies[0][when] && (bodies[0][when].direction ?? positive) === 'left');
  const left = wall === 'left' ? 200 : firstPointsLeft && wall === null ? 240 : 150;
  const right = wall === 'right' ? 520 : 570;
  const xs = bodies.length === 1 ? [(left + right) / 2] : bodies.map((_, i) => left + (i * (right - left)) / (bodies.length - 1));

  const rows = [['Before', 'before'], ...(impulses ? [['During the impact', 'during']] : []), ...(hasAfter ? [['After', 'after']] : [])];
  const parts = [];
  const arrowY = 30;
  const [from, to] = positive === 'right' ? [40, 150] : [680, 570];
  parts.push(`<g class="positive-direction" data-positive="${positive}"><line class="axis" x1="${from}" y1="${arrowY}" x2="${to}" y2="${arrowY}"/>`
    + `<polygon class="arrowhead" points="${to + (positive === 'right' ? 12 : -12)},${arrowY} ${to + (positive === 'right' ? -2 : 2)},${arrowY - 8} ${to + (positive === 'right' ? -2 : 2)},${arrowY + 8}"/>`
    + `<text class="svg-t small" x="${positive === 'right' ? to + 24 : to - 24}" y="${arrowY + 8}" text-anchor="${positive === 'right' ? 'start' : 'end'}">positive direction</text></g>`);

  rows.forEach(([rowName, row], index) => {
    const top = TOP_BAND + index * ROW_HEIGHT;
    const trackY = top + TRACK_DROP;
    const centreY = trackY - BODY_RADIUS;
    const rowParts = [`<text class="svg-t small row-name" x="${wall === 'left' ? 70 : 20}" y="${fmt(top + 18)}" text-anchor="start">${esc(rowName)}</text>`];
    rowParts.push(`<line class="axis track" x1="${wall === 'left' ? WALL_LEFT_X : 20}" y1="${fmt(trackY)}" x2="${wall === 'right' ? WALL_RIGHT_X : 700}" y2="${fmt(trackY)}"/>`);
    if (wall) rowParts.push(wallSvg(wall, top + 28, trackY));
    if (row === 'during') {
      if (bodies.length === 2) {
        const contactX = (xs[0] + xs[1]) / 2;
        const placed = [contactX - BODY_RADIUS, contactX + BODY_RADIUS];
        bodies.forEach((body, i) => {
          rowParts.push(bodySvg(placed[i], centreY, body, row));
          const sign = i === 0 ? -1 : 1; // each impulse pushes its body away from the other
          const startX = placed[i] + sign * BODY_RADIUS;
          const tipX = startX + sign * IMPULSE_LENGTH;
          const data = ` data-kind="force" data-impulse="${esc(impulseLabel)}" data-of="${esc(body.label)}" data-direction="${sign > 0 ? 'right' : 'left'}"`;
          rowParts.push(arrowSvg(startX, centreY, tipX, centreY, { kind: 'force', data })
            + `<text class="svg-t alt" x="${fmt(tipX)}" y="${fmt(centreY - 18)}" text-anchor="middle">${label(impulseLabel)}</text>`);
        });
      } else {
        const body = bodies[0];
        const sign = wall === 'right' ? -1 : 1; // away from the wall
        const bodyX = wall === 'right' ? WALL_RIGHT_X - BODY_RADIUS : WALL_LEFT_X + BODY_RADIUS;
        rowParts.push(bodySvg(bodyX, centreY, body, row));
        const startX = bodyX + sign * BODY_RADIUS;
        const tipX = startX + sign * IMPULSE_LENGTH;
        const data = ` data-kind="force" data-impulse="${esc(impulseLabel)}" data-of="${esc(body.label)}" data-direction="${sign > 0 ? 'right' : 'left'}"`;
        rowParts.push(arrowSvg(startX, centreY, tipX, centreY, { kind: 'force', data })
          + `<text class="svg-t alt" x="${fmt(tipX)}" y="${fmt(centreY - 18)}" text-anchor="middle">${label(impulseLabel)}</text>`);
      }
    } else {
      bodies.forEach((body, i) => {
        const velocity = body[row];
        rowParts.push(bodySvg(xs[i], centreY, body, row));
        rowParts.push(velocitySvg(xs[i], centreY, velocity === null ? null : { label: velocity.label, direction: velocity.direction ?? positive }, body.label, row));
      });
      const relativeName = Object.keys(RELATIVE_ROWS).find((name) => RELATIVE_ROWS[name] === row);
      if (relative && relativeName && relative[relativeName] !== undefined) {
        const [gapFrom, gapTo] = bodies.length === 2
          ? [xs[0] + BODY_RADIUS + 8, xs[1] - BODY_RADIUS - 8]
          : wall === 'right' ? [xs[0] + BODY_RADIUS + 8, WALL_RIGHT_X - 6] : [WALL_LEFT_X + 6, xs[0] - BODY_RADIUS - 8];
        rowParts.push(relativeSvg(gapFrom, gapTo, centreY, relativeName, relative[relativeName]));
      }
    }
    parts.push(`<g class="collision-row" data-row="${row}">${rowParts.join('')}</g>`);
  });

  const height = TOP_BAND + rows.length * ROW_HEIGHT + (key ? 60 : 0);
  if (key) parts.push(keySvg(impulses ? ['force', 'velocity'] : ['velocity'], height - 24));
  return wrap('collisionLine', { id, title, desc }, WIDTH, height, parts.join(''), ` data-bodies="${bodies.length}" data-rows="${rows.map(([, row]) => row).join(',')}"`);
}

// ---------- energyBars ----------

/** The kinds of energy a bar can hold, in the order they are stacked (bottom first), with their short and long names. */
export const ENERGY_KINDS = Object.freeze({
  kinetic: { short: 'KE', name: 'kinetic energy' },
  gravitational: { short: 'GPE', name: 'gravitational potential energy' },
  elastic: { short: 'EPE', name: 'elastic potential energy' },
  work: { short: 'work done', name: 'work done against resistance' },
});

const BAR_AREA_TOP = 24;
const BAR_AREA_HEIGHT = 260;
const BAR_WIDTH = 64;
const MIN_SEGMENT_HEIGHT = 30; // a segment thinner than this could not hold its label
const KEY_ROW = 34;

/** The fill of a kind: kinetic energy is a solid tint; every other kind has its own hatch, so none relies on colour. */
function hatchPatterns(id) {
  const pattern = (name, transform, lines) => `<pattern id="${id}-${name}" class="energy-hatch" patternUnits="userSpaceOnUse" width="14" height="14"${transform ? ` patternTransform="${transform}"` : ''}><rect width="14" height="14" fill="none"/>${lines}</pattern>`;
  return pattern('gravitational', 'rotate(45)', '<line x1="0" y1="0" x2="0" y2="14"/>')
    + pattern('elastic', '', '<line x1="0" y1="7" x2="14" y2="7"/>')
    + pattern('work', 'rotate(45)', '<line x1="0" y1="0" x2="0" y2="14"/><line x1="0" y1="7" x2="14" y2="7"/>');
}

const segmentFill = (id, kind) => (kind === 'kinetic' ? ' class="energy-bar energy-solid"' : ` class="energy-bar" fill="url(#${id}-${kind})"`);

/**
 * Stacked bars of energy at two or three positions, so a student sees energy move from one form to another.
 * states: [{ label, parts: [{ kind, value }] }], two or three; kind is one of ENERGY_KINDS; value in joules (>= 0).
 *         A kind may appear at most once in a state. Bars are drawn to one scale.
 * hideValues: true for a question figure: no number is written or carried in data-*, and every part is drawn the
 *         same height, so the picture shows which kinds of energy there are at each position and nothing about
 *         their sizes (which a question may ask for).
 * unit: the unit written after each value (default "J").
 */
export function energyBars({ states, hideValues = false, unit = 'J', id, title, desc }) {
  requireMeta('energyBars', { id, title, desc });
  if (!Array.isArray(states) || states.length < 2 || states.length > 3) throw new Error('energyBars: give two or three states');
  for (const state of states) {
    requireLabel('energyBars', 'a state', state.label);
    if (!Array.isArray(state.parts) || state.parts.length === 0) throw new Error(`energyBars: "${state.label}" has no parts`);
    const kinds = new Set();
    for (const part of state.parts) {
      if (!(part.kind in ENERGY_KINDS)) throw new Error(`energyBars: "${part.kind}" is not a kind of energy (${Object.keys(ENERGY_KINDS).join(', ')})`);
      if (kinds.has(part.kind)) throw new Error(`energyBars: "${state.label}" has ${part.kind} twice`);
      kinds.add(part.kind);
      requireNumbers('energyBars', { [`${state.label} ${part.kind}`]: part.value });
      if (part.value < 0) throw new Error(`energyBars: ${state.label} ${part.kind} is negative`);
    }
  }
  const totals = states.map((state) => state.parts.reduce((sum, part) => sum + part.value, 0));
  const largest = Math.max(...totals);
  if (!(largest > 0)) throw new Error('energyBars: every bar is empty');
  const scale = BAR_AREA_HEIGHT / largest;
  const mostParts = Math.max(...states.map((state) => state.parts.filter((part) => part.value > 0).length));
  const heightOf = (value) => (hideValues ? BAR_AREA_HEIGHT / Math.max(mostParts, 2) : value * scale);
  const baseY = BAR_AREA_TOP + BAR_AREA_HEIGHT;
  const columnWidth = (WIDTH - 40) / states.length;
  const order = Object.keys(ENERGY_KINDS);

  const parts = [`<line class="axis" x1="20" y1="${baseY}" x2="${WIDTH - 20}" y2="${baseY}"/>`];
  states.forEach((state, index) => {
    const barX = 20 + index * columnWidth + 24;
    let y = baseY;
    const segments = [];
    for (const part of [...state.parts].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))) {
      if (part.value === 0) continue;
      const height = heightOf(part.value);
      if (height < MIN_SEGMENT_HEIGHT) throw new Error(`energyBars: ${state.label} ${part.kind} (${part.value}) is too small beside the largest bar to label; choose values closer in size`);
      y -= height;
      const text = hideValues ? ENERGY_KINDS[part.kind].short : `${ENERGY_KINDS[part.kind].short} = ${num(part.value)} ${unit}`;
      segments.push(`<g class="energy-part" data-kind="${part.kind}"${hideValues ? '' : ` data-value="${num(part.value)}"`}>`
        + `<rect${segmentFill(id, part.kind)} x="${fmt(barX)}" y="${fmt(y)}" width="${BAR_WIDTH}" height="${fmt(height)}"/>`
        + `<text class="svg-t small" x="${fmt(barX + BAR_WIDTH + 10)}" y="${fmt(y + height / 2 + 8)}" text-anchor="start">${label(text)}</text></g>`);
    }
    parts.push(`<g class="energy-state" data-state="${esc(state.label)}"${hideValues ? '' : ` data-total="${num(totals[index])}"`}>${segments.join('')}`
      + `<text class="svg-t small state-name" x="${fmt(barX + BAR_WIDTH / 2)}" y="${baseY + 32}" text-anchor="middle">${label(state.label)}</text></g>`);
  });

  const present = order.filter((kind) => states.some((state) => state.parts.some((part) => part.kind === kind && part.value > 0)));
  const keyTop = baseY + 56;
  const keyItems = present.map((kind, i) => {
    const y = keyTop + i * KEY_ROW;
    return `<g class="key-item" data-key="${kind}"><rect${segmentFill(id, kind)} x="24" y="${y}" width="36" height="22"/>`
      + `<text class="svg-t small" x="72" y="${y + 18}" text-anchor="start">${ENERGY_KINDS[kind].short}: ${esc(ENERGY_KINDS[kind].name)}</text></g>`;
  });
  parts.push(`<g class="key">${keyItems.join('')}</g>`);
  const height = keyTop + present.length * KEY_ROW + 8;
  return wrap('energyBars', { id, title, desc }, WIDTH, height, parts.join(''), ` data-states="${states.length}"${hideValues ? ' data-hide-values="true"' : ''}`, hatchPatterns(id));
}

// ---------- forceGraph ----------

const FORCE_GRAPH_AXES = Object.freeze({
  time: { xName: 't', xUnit: 's' },
  distance: { xName: 'x', xUnit: 'm' },
  speed: { xName: 'v', xUnit: 'm s^-1' },
});

/**
 * A graph of force (in newtons) against time (in seconds), against distance (in metres) or against speed (in metres per
 * second), with the area under it hatched
 * (the impulse, or the work done). It is motionGraph with a force on the vertical axis, so every option of motionGraph
 * that makes sense here works the same way: points [[x, F], ...] joined by straight lines (the horizontal values must
 * increase), x and y as [min, max, step] with the axes crossing at 0 (a force below the axis is negative), shade
 * { from, to, split? }, marks [{ t, y, label }] and hideTickLabels for a figure that must not show a value.
 * against: 'time' (the default), 'distance' or 'speed' (the driving force P/v falling as the speed rises, with a
 * resistance line to meet: give `curve` and `domain` instead of `points`, and `lineLabel` with `second` to name two
 * lines, exactly as motionGraph does). xUnit overrides the unit of the horizontal axis (for example 'ms').
 */
export function forceGraph({ against = 'time', xUnit, points, curve, domain, x, y, shade = null, marks = [], lineLabel = '', labelAt = {}, second = null, hideTickLabels = {}, id, title, desc }) {
  if (!(against in FORCE_GRAPH_AXES)) throw new Error(`forceGraph: against is "time", "distance" or "speed", not "${against}"`);
  const axis = FORCE_GRAPH_AXES[against];
  const svg = motionGraph({ kind: 'velocity-time', yName: 'F', yUnit: 'N', xName: axis.xName, xUnit: xUnit ?? axis.xUnit, points, curve, domain, x, y, shade, marks, lineLabel, labelAt, second, hideTickLabels, tickHalo: true, rightMargin: against === 'speed' ? 150 : undefined, id, title, desc });
  return svg.replace('data-figure="motionGraph"', 'data-figure="forceGraph"').replaceAll('data-kind="velocity-time"', `data-kind="force-${against}"`);
}

// ---------- circleFromAbove ----------

const CIRCLE_ARROW = 100; // the length of a velocity arrow on a circle
const CIRCLE_PULL = 76; // the length of an arrow that points to the centre
const CIRCLE_HEIGHT = 400;

/** A point `distance` from (x, y) in the direction `angle` degrees (anticlockwise from the right; the page's y runs down). */
const pointAt = (x, y, distance, angle) => [x + distance * Math.cos((angle * Math.PI) / 180), y - distance * Math.sin((angle * Math.PI) / 180)];

/**
 * A horizontal circle seen from above, with the particle going round it ANTICLOCKWISE: the centre O, the circle drawn
 * dashed thin, the radius as a dimension line along a spoke away from the particle, the particle's velocity as a dashed
 * arrow along the tangent, and its acceleration as a dotted double-headed arrow towards the centre. Every arrow is
 * labelled with the text it is given, so a question's figure can show a letter or a question mark and never an answer.
 *
 * radiusLabel:       text on the radius, "r" or "0.8 m".
 * speedLabel:        text on the velocity arrow, "v" or "4 m s^-1".
 * accelerationLabel: text on the acceleration arrow, or null to draw no acceleration.
 * forces:            [{ label }] solid arrows from the particle towards the centre (a string, a friction force), each
 *                    labelled; when an acceleration is drawn too the two sit side by side, so neither hides the other.
 * angleSwept:        null, or a number of degrees (10 to 90): the figure then shows two positions of the particle that
 *                    angle apart with their velocities, and beside it the two velocities from one point and the arrow
 *                    from the end of the first to the end of the second (the change in velocity, which points to the
 *                    centre). `changeLabel` names that arrow and `angleLabel` the angle (default "<angleSwept>°").
 * centreLabel:       the letter on the centre of the circle (default "O"; a page whose side views call the centre C passes "C").
 */
export function circleFromAbove({ radiusLabel, speedLabel, accelerationLabel = null, forces = [], angleSwept = null, changeLabel = 'v_2 - v_1', angleLabel = null, centreLabel = 'O', id, title, desc }) {
  requireMeta('circleFromAbove', { id, title, desc });
  requireLabel('circleFromAbove', 'the centre', centreLabel);
  requireLabel('circleFromAbove', 'the radius', radiusLabel);
  requireLabel('circleFromAbove', 'the speed', speedLabel);
  if (accelerationLabel !== null) requireLabel('circleFromAbove', 'the acceleration', accelerationLabel);
  if (!Array.isArray(forces)) throw new Error('circleFromAbove: forces is a list');
  for (const force of forces) requireLabel('circleFromAbove', 'a force', force.label);
  if (angleSwept !== null && !(Number.isFinite(angleSwept) && angleSwept >= 10 && angleSwept <= 90)) throw new Error('circleFromAbove: angleSwept is 10 to 90 degrees');
  if (angleSwept !== null && (accelerationLabel !== null || forces.length > 0)) throw new Error('circleFromAbove: the change-in-velocity picture draws no acceleration or force');

  const parts = [];
  if (angleSwept === null) {
    const [cx, cy, radius] = [360, 200, 140];
    const [px, py] = [cx + radius, cy];
    parts.push(`<circle class="angle-mark" cx="${cx}" cy="${cy}" r="${radius}" stroke-dasharray="3 9" data-circle="path"/>`);
    parts.push(`<circle class="body-particle" cx="${cx}" cy="${cy}" r="5" data-point="centre"/><text class="svg-t small" x="${cx - 12}" y="${cy - 12}" text-anchor="end">${label(centreLabel)}</text>`);
    const [sx, sy] = pointAt(cx, cy, radius, 225);
    parts.push(`<g class="radius" data-radius="${esc(radiusLabel)}"><line class="axis" x1="${cx}" y1="${cy}" x2="${fmt(sx)}" y2="${fmt(sy)}"/><text class="svg-t small" x="${fmt((cx + sx) / 2 - 14)}" y="${fmt((cy + sy) / 2 + 26)}" text-anchor="end">${label(radiusLabel)}</text></g>`);
    parts.push(`<circle class="body-particle" cx="${px}" cy="${py}" r="11" data-point="particle"/>`);
    const velocityData = ` data-kind="velocity" data-direction="tangent" data-velocity="${esc(speedLabel)}"`;
    parts.push(arrowSvg(px, py - 14, px, py - 14 - CIRCLE_ARROW, { kind: 'velocity', data: velocityData })
      + `<text class="svg-t alt" x="${px + 14}" y="${py - 14 - CIRCLE_ARROW + 8}" text-anchor="start">${label(speedLabel)}</text>`);
    const pulls = [...forces.map((force) => ({ ...force, kind: 'force' })), ...(accelerationLabel === null ? [] : [{ label: accelerationLabel, kind: 'acceleration' }])];
    if (pulls.length > 2) throw new Error('circleFromAbove: at most two arrows point to the centre');
    pulls.forEach((pull, index) => {
      const offset = pulls.length === 1 ? 0 : (index === 0 ? -17 : 17);
      const y = py + offset;
      const data = ` data-kind="${pull.kind}" data-direction="centre" data-${pull.kind === 'force' ? 'force' : 'acceleration'}="${esc(pull.label)}"`;
      parts.push(arrowSvg(px - 14, y, px - 14 - CIRCLE_PULL, y, { kind: pull.kind, data })
        + (offset === 0
          ? `<text class="svg-t alt" x="${px - 14 - CIRCLE_PULL - 8}" y="${y + 8}" text-anchor="end">${label(pull.label)}</text>`
          : `<text class="svg-t alt" x="${px - 14 - CIRCLE_PULL / 2}" y="${y + (offset < 0 ? -10 : 28)}" text-anchor="middle">${label(pull.label)}</text>`));
    });
    const kinds = ['velocity', ...(forces.length ? ['force'] : []), ...(accelerationLabel === null ? [] : ['acceleration'])];
    parts.push(keySvg(kinds, CIRCLE_HEIGHT - 16));
    return wrap('circleFromAbove', { id, title, desc }, WIDTH, CIRCLE_HEIGHT, parts.join(''), ` data-radius="${esc(radiusLabel)}" data-speed="${esc(speedLabel)}"${accelerationLabel === null ? '' : ` data-acceleration="${esc(accelerationLabel)}"`}`);
  }

  // Two positions a small angle apart, and what the change in velocity looks like.
  const [cx, cy, radius] = [190, 215, 120];
  const first = 90 - angleSwept / 2;
  const second = 90 + angleSwept / 2;
  parts.push(`<circle class="angle-mark" cx="${cx}" cy="${cy}" r="${radius}" stroke-dasharray="3 9" data-circle="path"/>`);
  parts.push(`<circle class="body-particle" cx="${cx}" cy="${cy}" r="5" data-point="centre"/><text class="svg-t small" x="${cx + 12}" y="${cy + 24}" text-anchor="start">${label(centreLabel)}</text>`);
  [['1', first], ['2', second]].forEach(([name, angle]) => {
    const [x, y] = pointAt(cx, cy, radius, angle);
    parts.push(`<line class="axis" x1="${cx}" y1="${cy}" x2="${fmt(x)}" y2="${fmt(y)}"/><circle class="body-particle" cx="${fmt(x)}" cy="${fmt(y)}" r="9" data-point="position-${name}"/>`);
    const [tx, ty] = pointAt(x, y, 56, angle + 90);
    const data = ` data-kind="velocity" data-direction="tangent" data-velocity="${esc(speedLabel)}" data-position="${name}"`;
    parts.push(arrowSvg(x, y, tx, ty, { kind: 'velocity', data }) + `<text class="svg-t alt" x="${fmt(tx + (name === '1' ? 16 : -16))}" y="${fmt(ty - 10)}" text-anchor="${name === '1' ? 'start' : 'end'}">${label(`v_${name}`)}</text>`);
  });
  const [arcFromX, arcFromY] = pointAt(cx, cy, 52, first);
  const [arcToX, arcToY] = pointAt(cx, cy, 52, second);
  parts.push(`<path class="angle-mark" d="M ${fmt(arcFromX)} ${fmt(arcFromY)} A 52 52 0 0 0 ${fmt(arcToX)} ${fmt(arcToY)}" data-swept="${angleSwept}"/>`);
  const [angleX, angleY] = pointAt(cx, cy, 80, 90);
  parts.push(`<text class="svg-t small" x="${fmt(angleX)}" y="${fmt(angleY)}" text-anchor="middle">${label(angleLabel ?? `${angleSwept}°`)}</text>`);
  // The two velocities from one point (drawn the same length: the speed does not change).
  const [tailX, tailY, length] = [600, 160, 130];
  const [firstX, firstY] = pointAt(tailX, tailY, length, first + 90);
  const [secondX, secondY] = pointAt(tailX, tailY, length, second + 90);
  parts.push(arrowSvg(tailX, tailY, firstX, firstY, { kind: 'velocity', data: ' data-kind="velocity" data-position="1" data-from="common-point"' }));
  parts.push(arrowSvg(tailX, tailY, secondX, secondY, { kind: 'velocity', data: ' data-kind="velocity" data-position="2" data-from="common-point"' }));
  parts.push(`<text class="svg-t alt" x="${fmt(firstX - 8)}" y="${fmt(firstY - 12)}" text-anchor="end">${label('v_1')}</text><text class="svg-t alt" x="${fmt(secondX - 8)}" y="${fmt(secondY + 32)}" text-anchor="end">${label('v_2')}</text>`);
  parts.push(arrowSvg(firstX, firstY, secondX, secondY, { kind: 'acceleration', data: ` data-kind="acceleration" data-direction="centre" data-change="${esc(changeLabel)}"` })
    + `<text class="svg-t alt" x="${fmt(firstX - 14)}" y="${fmt((firstY + secondY) / 2 + 8)}" text-anchor="end">${label(changeLabel)}</text>`);
  parts.push(keySvg(['velocity', 'acceleration'], CIRCLE_HEIGHT - 16));
  return wrap('circleFromAbove', { id, title, desc }, WIDTH, CIRCLE_HEIGHT, parts.join(''), ` data-radius="${esc(radiusLabel)}" data-speed="${esc(speedLabel)}" data-angle-swept="${angleSwept}"`);
}

// ---------- conicalPendulum ----------

const PENDULUM_HEIGHT = 460;
const PENDULUM_FORCE = 96; // the length of a force arrow on the particle
const PENDULUM_PULL = 88; // the length of the acceleration arrow towards the centre
const PENDULUM_VARIANTS = Object.freeze(['plain', 'two-strings', 'bead-on-cone', 'banked']);
/** Which force directions each variant can draw (a force is drawn from the particle in that direction). */
const PENDULUM_DIRECTIONS = Object.freeze({
  plain: ['string', 'weight', 'normal'],
  'two-strings': ['string', 'lower-string', 'weight'],
  'bead-on-cone': ['normal', 'weight'],
  banked: ['normal', 'weight', 'up-slope', 'down-slope'],
});

/** The angle (degrees, anticlockwise from the right, the page's y running down) of the direction from (x0, y0) to (x1, y1). */
const directionOf = (x0, y0, x1, y1) => (Math.atan2(y0 - y1, x1 - x0) * 180) / Math.PI;

/** A hatched ceiling (or a rod's end) at height y, from x0 to x1, hatching above it. */
function ceilingSvg(x0, x1, y) {
  const hatch = [];
  for (let x = x0 + 8; x <= x1; x += 22) hatch.push(`<line class="ground-hatch" x1="${fmt(x)}" y1="${fmt(y - 2)}" x2="${fmt(x + 14)}" y2="${fmt(y - 16)}"/>`);
  return `<g class="surface ceiling"><line class="ground" x1="${fmt(x0)}" y1="${fmt(y)}" x2="${fmt(x1)}" y2="${fmt(y)}"/>${hatch.join('')}</g>`;
}

/** An angle mark: an arc of radius `radius` about (x, y) from direction `from` to direction `to` (degrees, from < to), and its label. */
function angleMarkSvg(x, y, radius, from, to, text, name) {
  const [x0, y0] = pointAt(x, y, radius, from);
  const [x1, y1] = pointAt(x, y, radius, to);
  const [lx, ly] = pointAt(x, y, radius + 30, (from + to) / 2);
  return `<g class="angle" data-angle-mark="${esc(name)}"><path class="angle-mark" d="M ${fmt(x0)} ${fmt(y0)} A ${radius} ${radius} 0 0 0 ${fmt(x1)} ${fmt(y1)}"/>`
    + `<text class="svg-t small" x="${fmt(lx)}" y="${fmt(ly + 8)}" text-anchor="middle">${label(text)}</text></g>`;
}

/**
 * A horizontal circle seen from the SIDE (docs/further-mechanics-plan.md, section 5 E3): the circle the particle goes
 * round is a dashed ellipse seen almost edge on, its centre C on the vertical axis is marked, the radius is a dimension
 * line under it, the real forces on the particle are solid arrows and the acceleration is ONE dotted double-headed
 * arrow, horizontal, towards C. Nothing points outwards. Every label is the text it is given, so a question's figure
 * shows only given values and letters.
 *
 * variant:           'plain' (a particle on a string from a fixed point O: a conical pendulum), 'two-strings' (a
 *                    particle tied to two points A and B of a vertical rod), 'bead-on-cone' (a particle on the smooth
 *                    inside of a cone with its vertex V down) or 'banked' (a car on a road banked at an angle, the
 *                    centre of the bend to the left).
 * angle:             degrees, the angle the picture is drawn at: the string to the downward vertical (plain, two
 *                    strings: 25 to 70), the cone's wall to its axis (bead-on-cone) or the road to the horizontal (banked).
 * angleLabel:        the text on that angle ("θ", "30°").
 * lowerAngle:        two-strings only: the lower string's angle to the vertical, at B (30 to 90; 90 is horizontal).
 * lowerAngleLabel:   two-strings only: its text, or null to leave it unmarked.
 * lengthLabel:       text along the string (or the upper string), or null.
 * lowerLengthLabel:  two-strings only: text along the lower string, or null.
 * radiusLabel:       text on the radius, or null (banked draws no radius).
 * depthLabel:        text on the vertical from the fixed point (or the vertex) to C, or null.
 * forces:            [{ label, along }]: `along` is 'string', 'lower-string', 'weight', 'normal', 'up-slope' or
 *                    'down-slope', as the variant allows.
 * accelerationLabel: text on the acceleration arrow, or null to draw none.
 * table:             plain only: true to put the particle on a smooth horizontal table, which pushes up on it (a force
 *                    along 'normal' is then straight up). Without a table, plain has no normal force.
 */
export function conicalPendulum({ variant = 'plain', angle, angleLabel, lowerAngle = null, lowerAngleLabel = null, lengthLabel = null, lowerLengthLabel = null, radiusLabel = null, depthLabel = null, forces = [], accelerationLabel = null, table = false, id, title, desc }) {
  requireMeta('conicalPendulum', { id, title, desc });
  if (!PENDULUM_VARIANTS.includes(variant)) throw new Error(`conicalPendulum: variant is one of ${PENDULUM_VARIANTS.join(', ')}, not "${variant}"`);
  requireNumbers('conicalPendulum', { angle });
  const [low, high] = variant === 'banked' ? [10, 40] : variant === 'bead-on-cone' ? [25, 65] : [25, 70];
  if (angle < low || angle > high) throw new Error(`conicalPendulum: a ${variant} angle is ${low} to ${high} degrees`);
  requireLabel('conicalPendulum', 'the angle', angleLabel);
  if (variant === 'two-strings') {
    requireNumbers('conicalPendulum', { lowerAngle });
    if (lowerAngle < 30 || lowerAngle > 90) throw new Error('conicalPendulum: lowerAngle is 30 to 90 degrees');
  } else if (lowerAngle !== null || lowerAngleLabel !== null || lowerLengthLabel !== null) {
    throw new Error('conicalPendulum: only two-strings has a lower string');
  }
  if (variant === 'banked' && (radiusLabel !== null || depthLabel !== null || lengthLabel !== null)) throw new Error('conicalPendulum: banked draws no string, radius or depth');
  if (variant === 'bead-on-cone' && lengthLabel !== null) throw new Error('conicalPendulum: bead-on-cone has no string');
  for (const [what, text] of Object.entries({ lengthLabel, lowerLengthLabel, radiusLabel, depthLabel, accelerationLabel, lowerAngleLabel })) {
    if (text !== null) requireLabel('conicalPendulum', what, text);
  }
  if (!Array.isArray(forces)) throw new Error('conicalPendulum: forces is a list');
  for (const force of forces) {
    requireLabel('conicalPendulum', 'a force', force.label);
    if (!PENDULUM_DIRECTIONS[variant].includes(force.along)) throw new Error(`conicalPendulum: a ${variant} force is along ${PENDULUM_DIRECTIONS[variant].join(', ')}, not "${force.along}"`);
  }
  if (new Set(forces.map((force) => force.along)).size !== forces.length) throw new Error('conicalPendulum: one force per direction');
  if (table && variant !== 'plain') throw new Error('conicalPendulum: only plain can have a table');
  if (variant === 'plain' && !table && forces.some((force) => force.along === 'normal')) throw new Error('conicalPendulum: a normal force on a plain pendulum needs the table');

  const parts = [];
  const axisX = 300;
  let particleX;
  let particleY;
  const directions = {}; // the direction (degrees) of each force from the particle
  let particleStart = 14; // how far from the particle's centre an arrow starts
  let lowestY = 0; // the lowest point of the strings, so the radius line can go under it

  if (variant === 'plain' || variant === 'two-strings') {
    const topY = 56;
    const length = variant === 'plain' ? 230 : 200;
    particleX = axisX + length * Math.sin((angle * Math.PI) / 180);
    particleY = topY + length * Math.cos((angle * Math.PI) / 180);
    if (variant === 'plain') {
      parts.push(ceilingSvg(axisX - 80, axisX + 80, topY));
    }
    let lowerY = null;
    if (variant === 'two-strings') {
      lowerY = lowerAngle === 90 ? particleY : particleY + (particleX - axisX) / Math.tan((lowerAngle * Math.PI) / 180);
      parts.push(`<line class="support" data-rod="vertical" x1="${axisX}" y1="${topY - 26}" x2="${axisX}" y2="${fmt(lowerY + 40)}"/>`);
      parts.push(`<circle class="body-particle" cx="${axisX}" cy="${fmt(lowerY)}" r="5" data-point="B"/><text class="svg-t small" x="${axisX - 14}" y="${fmt(lowerY + 8)}" text-anchor="end">B</text>`);
      parts.push(`<line class="string" data-string="lower" x1="${axisX}" y1="${fmt(lowerY)}" x2="${fmt(particleX)}" y2="${fmt(particleY)}"/>`);
      if (lowerAngleLabel !== null) {
        const toParticle = directionOf(axisX, lowerY, particleX, particleY);
        parts.push(angleMarkSvg(axisX, lowerY, 48, toParticle, 90, lowerAngleLabel, 'lower'));
      }
      if (lowerLengthLabel !== null) {
        const lowerLength = Math.hypot(particleX - axisX, particleY - lowerY);
        const [unitX, unitY] = [(particleX - axisX) / lowerLength, (particleY - lowerY) / lowerLength];
        parts.push(`<text class="svg-t small" x="${fmt(axisX + 0.12 * (particleX - axisX) - unitY * 30)}" y="${fmt(lowerY + 0.12 * (particleY - lowerY) + unitX * 30 + 8)}" text-anchor="start">${label(lowerLengthLabel)}</text>`);
      }
      directions['lower-string'] = directionOf(particleX, particleY, axisX, lowerY);
      lowestY = lowerY;
    }
    const topName = variant === 'plain' ? 'O' : 'A';
    parts.push(`<circle class="body-particle" cx="${axisX}" cy="${topY}" r="5" data-point="${topName}"/><text class="svg-t small" x="${axisX - 14}" y="${topY + 26}" text-anchor="end">${topName}</text>`);
    parts.push(`<line class="string" data-string="upper" x1="${axisX}" y1="${topY}" x2="${fmt(particleX)}" y2="${fmt(particleY)}"/>`);
    parts.push(`<line class="guide" data-axis="vertical" x1="${axisX}" y1="${topY}" x2="${axisX}" y2="${fmt(particleY)}"/>`);
    parts.push(angleMarkSvg(axisX, topY, 56, -90, directionOf(axisX, topY, particleX, particleY), angleLabel, 'string'));
    if (lengthLabel !== null) {
      const sin = Math.sin((angle * Math.PI) / 180);
      const cos = Math.cos((angle * Math.PI) / 180);
      parts.push(`<text class="svg-t small" x="${fmt(axisX + 0.3 * (particleX - axisX) + 22 * cos)}" y="${fmt(topY + 0.3 * (particleY - topY) - 22 * sin + 8)}" text-anchor="start">${label(lengthLabel)}</text>`);
    }
    if (depthLabel !== null) parts.push(`<text class="svg-t small" x="${axisX - 14}" y="${fmt((topY + particleY) / 2 + 20)}" text-anchor="end" data-depth="${esc(depthLabel)}">${label(depthLabel)}</text>`);
    directions.string = directionOf(particleX, particleY, axisX, topY);
    directions.weight = -90;
    directions.normal = 90;
    if (table) {
      const tableY = particleY + 11;
      const hatch = [];
      for (let x = axisX - 230; x <= axisX + 250; x += 22) hatch.push(`<line class="ground-hatch" x1="${fmt(x)}" y1="${fmt(tableY + 2)}" x2="${fmt(x - 14)}" y2="${fmt(tableY + 16)}"/>`);
      parts.push(`<g class="surface table" data-table="smooth"><line class="ground" x1="${axisX - 240}" y1="${fmt(tableY)}" x2="${axisX + 260}" y2="${fmt(tableY)}"/>${hatch.join('')}</g>`);
    }
  } else if (variant === 'bead-on-cone') {
    const vertexY = 376;
    const sin = Math.sin((angle * Math.PI) / 180);
    const cos = Math.cos((angle * Math.PI) / 180);
    particleX = axisX + 230 * sin;
    particleY = vertexY - 230 * cos;
    for (const side of [1, -1]) {
      parts.push(`<line class="ground" data-wall="${side > 0 ? 'right' : 'left'}" x1="${axisX}" y1="${vertexY}" x2="${fmt(axisX + side * 300 * sin)}" y2="${fmt(vertexY - 300 * cos)}"/>`);
    }
    parts.push(`<circle class="body-particle" cx="${axisX}" cy="${vertexY}" r="5" data-point="V"/><text class="svg-t small" x="${axisX}" y="${vertexY + 34}" text-anchor="middle">V</text>`);
    parts.push(`<line class="guide" data-axis="vertical" x1="${axisX}" y1="${vertexY}" x2="${axisX}" y2="${fmt(Math.min(particleY, vertexY - 300 * cos) - 20)}"/>`);
    parts.push(angleMarkSvg(axisX, vertexY, 64, directionOf(axisX, vertexY, particleX, particleY), 90, angleLabel, 'cone'));
    if (depthLabel !== null) parts.push(`<text class="svg-t small" x="${axisX - 14}" y="${fmt((vertexY + particleY) / 2 + 8)}" text-anchor="end" data-depth="${esc(depthLabel)}">${label(depthLabel)}</text>`);
    directions.normal = directionOf(0, 0, -cos, -sin);
    directions.weight = -90;
  } else {
    // banked: a road rising to the right at `angle`, the centre of the bend to the left
    const tan = Math.tan((angle * Math.PI) / 180);
    const sin = Math.sin((angle * Math.PI) / 180);
    const cos = Math.cos((angle * Math.PI) / 180);
    const [baseX, baseY, endX] = [70, 380, 660];
    parts.push(`<polygon class="wedge" data-bank="${num(angle)}" points="${baseX},${baseY} ${endX},${baseY} ${endX},${fmt(baseY - (endX - baseX) * tan)}"/>`);
    parts.push(angleMarkSvg(baseX, baseY, 70, 0, angle, angleLabel, 'bank'));
    const contactX = 420;
    const contactY = baseY - (contactX - baseX) * tan;
    particleX = contactX - 28 * sin;
    particleY = contactY - 28 * cos;
    parts.push(`<rect class="body-block" data-body="car" x="${fmt(particleX - 46)}" y="${fmt(particleY - 28)}" width="92" height="56" transform="rotate(${fmt(-angle)} ${fmt(particleX)} ${fmt(particleY)})"/>`);
    directions.normal = 90 + angle;
    directions.weight = -90;
    directions['up-slope'] = angle;
    directions['down-slope'] = 180 + angle;
    particleStart = 34;
  }

  // the centre of the circle and the radius
  if (variant !== 'banked') {
    const radius = particleX - axisX;
    parts.push(`<ellipse class="guide" data-circle="path" cx="${axisX}" cy="${fmt(particleY)}" rx="${fmt(radius)}" ry="22"/>`);
    // with a horizontal lower string the centre is B itself, already named
    const centreIsB = variant === 'two-strings' && lowerAngle === 90;
    if (!centreIsB) parts.push(`<circle class="body-particle" cx="${axisX}" cy="${fmt(particleY)}" r="5" data-point="centre"/><text class="svg-t small" x="${axisX - 14}" y="${fmt(particleY - 10)}" text-anchor="end">C</text>`);
    if (radiusLabel !== null) {
      // under the circle; inside a cone (whose wall runs under the particle) above the far half of it
      const inCone = variant === 'bead-on-cone';
      const dimY = inCone ? particleY - 56 : Math.max(particleY, lowestY) + 48;
      const [fromX, toX] = inCone ? [axisX - radius, axisX] : [axisX, particleX];
      const dropX = inCone ? fromX : particleX;
      parts.push(`<g class="radius" data-radius="${esc(radiusLabel)}"><line class="guide" x1="${fmt(dropX)}" y1="${fmt(particleY)}" x2="${fmt(dropX)}" y2="${fmt(dimY)}"/>`
        + `<line class="axis" x1="${fmt(fromX)}" y1="${fmt(dimY)}" x2="${fmt(toX)}" y2="${fmt(dimY)}"/>`
        + `<line class="axis" x1="${fmt(fromX)}" y1="${fmt(dimY - 9)}" x2="${fmt(fromX)}" y2="${fmt(dimY + 9)}"/><line class="axis" x1="${fmt(toX)}" y1="${fmt(dimY - 9)}" x2="${fmt(toX)}" y2="${fmt(dimY + 9)}"/>`
        + `<text class="svg-t small" x="${fmt((fromX + toX) / 2)}" y="${fmt(inCone ? dimY - 12 : dimY + 32)}" text-anchor="middle">${label(radiusLabel)}</text></g>`);
    }
    parts.push(`<circle class="body-particle" cx="${fmt(particleX)}" cy="${fmt(particleY)}" r="11" data-point="particle"/>`);
  }

  for (const force of forces) {
    const direction = directions[force.along];
    const alongRoad = force.along === 'up-slope' || force.along === 'down-slope';
    const start = alongRoad ? 54 : particleStart; // friction starts beyond the end of the car
    const [x0, y0] = pointAt(particleX, particleY, start, direction);
    const arrowLength = variant === 'two-strings' && force.along !== 'weight' ? 72 : PENDULUM_FORCE;
    const [x1, y1] = pointAt(particleX, particleY, start + arrowLength, direction);
    // a horizontal lower string has the acceleration arrow just under it, so its tension is labelled above
    const sides = { string: 'right', 'lower-string': variant === 'two-strings' && lowerAngle === 90 ? 'above' : 'below' };
    const side = sides[force.along] ?? ((variant === 'banked' || variant === 'two-strings') && force.along === 'weight' ? 'right' : null);
    parts.push(arrowSvg(x0, y0, x1, y1, { kind: 'force', data: ` data-kind="force" data-force="${esc(force.label)}" data-along="${force.along}"` })
      + labelBeyond(x1, y1, direction, force.label, { cls: 'alt', side }));
  }
  if (accelerationLabel !== null) {
    const start = particleX - (variant === 'banked' ? 54 : particleStart);
    const pull = variant === 'banked' ? PENDULUM_PULL : Math.min(PENDULUM_PULL, particleX - axisX - 30);
    // with a horizontal lower string the arrow would run along it, so it is drawn just below the string, its label beneath
    const belowString = variant === 'two-strings' && lowerAngle === 90;
    const arrowY = particleY + (belowString ? 26 : 0);
    parts.push(arrowSvg(start, arrowY, start - pull, arrowY, { kind: 'acceleration', data: ' data-kind="acceleration" data-direction="centre" data-horizontal="true"' })
      + `<text class="svg-t alt" x="${fmt(start - pull * (variant === 'two-strings' ? 0.8 : 0.5))}" y="${fmt(belowString ? arrowY + 26 : variant === 'bead-on-cone' ? particleY + 34 : particleY - 16)}" text-anchor="middle">${label(accelerationLabel)}</text>`);
  }
  const kinds = [...(forces.length ? ['force'] : []), ...(accelerationLabel === null ? [] : ['acceleration'])];
  if (kinds.length) parts.push(keySvg(kinds, PENDULUM_HEIGHT - 12));
  return wrap('conicalPendulum', { id, title, desc }, WIDTH, PENDULUM_HEIGHT, parts.join(''), ` data-variant="${variant}" data-angle="${num(angle)}"${table ? ' data-table="smooth"' : ''}`);
}
