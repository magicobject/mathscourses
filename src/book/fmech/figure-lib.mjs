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
//                                                          (or, with stages, one row per stage of a chain)
//   energyBars({ states, hideValues })                    stacked energy bars at two or three positions
//   conicalPendulum({ variant, angle, forces, ... })      a horizontal circle seen from the side (plain, table, two
//                                                          strings, bead-on-cone, banked), horizontal acceleration to C
//   forceGraph({ against, points, ... })                  force against time, distance or speed, the area hatched (a thin
//                                                          wrapper of motionGraph)
//   momentumTriangle({ mode, before, after, ... })        vectors to scale on a grid: the momentum triangle (momentum before,
//                                                          after and the impulse), one vector with its components and angle,
//                                                          or two velocities with the angle between them (momentum-vectors)
//   obliqueImpact({ kind, approach, rebound, slope, ... }) a ball meeting a smooth surface at an angle (level or sloping),
//                                                          with component legs and angles from the surface, or a ball
//                                                          off two cushions at right angles (oblique-impact-surface)
//
//   referenceCircle({ points, sweep, arrows, ... })        a point going round a circle and its shadow on the diameter, with
//                                                          the angle turned between two points (simple-harmonic-motion)
//   planetLine({ radiusLabel, bodies })                     a planet and a particle on a line through its centre, the
//                                                          pull towards O and the distance from O (gravitation)
//   verticalOutcomes({ panels })                           three panels side by side: a particle on a string oscillates, goes
//                                                          slack or goes all the way round (leaving-the-circle)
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

/**
 * Mark a finished figure so that, on a phone, its text is drawn larger (public/css/book-fmech.css, `.fig-phone-text`).
 * A 720-wide drawing shown 288px wide shrinks 24px labels to about 9px; these figures carry many small labels, so they
 * ask for about 11px. Wider screens are unchanged.
 */
export function largerTextOnPhones(svg) {
  if (!svg.startsWith('<svg class="graph-svg mech-fig"')) throw new Error('largerTextOnPhones: expects a finished figure <svg class="graph-svg mech-fig"');
  return svg.replace('<svg class="graph-svg mech-fig"', '<svg class="graph-svg mech-fig fig-phone-text"');
}

// ---------- collisionLine ----------

const BODY_RADIUS = 26;
const ROW_HEIGHT = 200; // from the top of a row to the top of the next
const TRACK_DROP = 128; // from the top of a row to its track
const STAGE_NAME_BAND = 36; // with stages, the longer row names get a band of their own above the velocity labels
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
function velocitySvg(bodyX, centreY, velocity, bodyLabel, row, length = VELOCITY_LENGTH) {
  const arrowY = centreY - BODY_RADIUS - 20;
  if (velocity === null) {
    return `<text class="svg-t small" data-at-rest="${esc(bodyLabel)}" data-row="${row}" x="${fmt(bodyX)}" y="${fmt(arrowY - 4)}" text-anchor="middle">at rest</text>`;
  }
  const sign = velocity.direction === 'right' ? 1 : -1;
  const tipX = bodyX + sign * length;
  const data = ` data-kind="velocity" data-of="${esc(bodyLabel)}" data-row="${row}" data-velocity="${esc(velocity.label)}" data-direction="${velocity.direction}"`;
  return arrowSvg(bodyX, arrowY, tipX, arrowY, { kind: 'velocity', data })
    + `<text class="svg-t alt" x="${fmt(tipX)}" y="${fmt(arrowY - 14)}" text-anchor="middle">${label(velocity.label)}</text>`;
}

/** massSide: 'left' or 'right' puts the mass label to that side of the body's centre, for two bodies touching; null centres it. */
function bodySvg(bodyX, centreY, body, row, massSide = null) {
  const massX = massSide === 'left' ? bodyX + 8 : massSide === 'right' ? bodyX - 8 : bodyX;
  const massAnchor = massSide === 'left' ? 'end' : massSide === 'right' ? 'start' : 'middle';
  return `<g class="track-body" data-body="${esc(body.label)}" data-mass="${esc(body.mass)}" data-row="${row}">`
    + `<circle class="body-block" cx="${fmt(bodyX)}" cy="${fmt(centreY)}" r="${BODY_RADIUS}"/>`
    + `<text class="svg-t" x="${fmt(bodyX)}" y="${fmt(centreY + 9)}" text-anchor="middle">${label(body.label)}</text>`
    + `<text class="svg-t small" x="${fmt(massX)}" y="${fmt(centreY + BODY_RADIUS + 30)}" text-anchor="${massAnchor}">${label(body.mass)}</text></g>`;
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
export function collisionLine({ bodies, positive, wall = null, impulses = false, impulseLabel = 'I', relative = null, stages = null, key = false, id, title, desc }) {
  requireMeta('collisionLine', { id, title, desc });
  if (!Array.isArray(bodies) || bodies.length < 1 || bodies.length > 3) throw new Error('collisionLine: give one to three bodies');
  requireDirection('the positive direction', positive);
  if (wall !== null) requireDirection('the wall', wall);
  if (stages !== null) return stagedCollisionLine({ bodies, positive, wall, impulses, relative, stages, key, id, title, desc });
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
  return drawCollisionRows({ bodies, positive, wall, impulses, impulseLabel, relative, rows, xs, key, id, title, desc });
}

/**
 * A chain of collisions as one row per stage (successive collisions): `stages` names the rows, from the top ("Start",
 * "After A hits B", ...), two to four of them, and each body gives `velocities`, one per stage, each null (at rest) or
 * { label, direction? } as for `before`. No relative-speed brackets and no impulses: each stage is the velocity table's
 * column for that moment. Bodies sit at the same places on every row; the picture is a table, not to scale.
 */
function stagedCollisionLine({ bodies, positive, wall, impulses, relative, stages, key, id, title, desc }) {
  if (!Array.isArray(stages) || stages.length < 2 || stages.length > 4) throw new Error('collisionLine: give two to four stages');
  if (impulses || relative !== null) throw new Error('collisionLine: stages draw no impulses and no relative speeds');
  stages.forEach((name) => requireLabel('collisionLine', 'a stage', name));
  const seen = new Set();
  const drawn = bodies.map((body) => {
    requireLabel('collisionLine', 'a body', body.label);
    requireLabel('collisionLine', `the mass of ${body.label}`, body.mass);
    if (seen.has(body.label)) throw new Error(`collisionLine: two bodies are both labelled "${body.label}"`);
    seen.add(body.label);
    if (body.before !== undefined || body.after !== undefined) throw new Error('collisionLine: with stages, give velocities, not before and after');
    if (!Array.isArray(body.velocities) || body.velocities.length !== stages.length) throw new Error(`collisionLine: give ${body.label} one velocity per stage`);
    const byRow = { label: body.label, mass: body.mass };
    body.velocities.forEach((velocity, i) => {
      if (velocity !== null) {
        requireLabel('collisionLine', `the velocity of ${body.label} at stage ${i + 1}`, velocity.label);
        requireDirection(`the velocity of ${body.label} at stage ${i + 1}`, velocity.direction ?? positive);
      }
      byRow[`stage-${i + 1}`] = velocity;
    });
    return byRow;
  });
  // three bodies sit wider apart, with shorter arrows, so two arrows pointing at each other keep their labels apart
  const left = wall === 'left' ? 200 : drawn.length === 3 ? 120 : 150;
  const right = wall === 'right' ? 520 : drawn.length === 3 ? 600 : 570;
  const xs = drawn.length === 1 ? [(left + right) / 2] : drawn.map((_, i) => left + (i * (right - left)) / (drawn.length - 1));
  const rows = stages.map((name, i) => [name, `stage-${i + 1}`]);
  return drawCollisionRows({ bodies: drawn, positive, wall, impulses: false, impulseLabel: 'I', relative: null, rows, xs, key, id, title, desc, arrowLength: drawn.length === 3 ? 64 : VELOCITY_LENGTH, nameBand: STAGE_NAME_BAND });
}

function drawCollisionRows({ bodies, positive, wall, impulses, impulseLabel, relative, rows, xs, key, id, title, desc, arrowLength = VELOCITY_LENGTH, nameBand = 0 }) {
  const rowHeight = ROW_HEIGHT + nameBand;
  const parts = [];
  const arrowY = 30;
  const [from, to] = positive === 'right' ? [40, 150] : [680, 570];
  parts.push(`<g class="positive-direction" data-positive="${positive}"><line class="axis" x1="${from}" y1="${arrowY}" x2="${to}" y2="${arrowY}"/>`
    + `<polygon class="arrowhead" points="${to + (positive === 'right' ? 12 : -12)},${arrowY} ${to + (positive === 'right' ? -2 : 2)},${arrowY - 8} ${to + (positive === 'right' ? -2 : 2)},${arrowY + 8}"/>`
    + `<text class="svg-t small" x="${positive === 'right' ? to + 24 : to - 24}" y="${arrowY + 8}" text-anchor="${positive === 'right' ? 'start' : 'end'}">positive direction</text></g>`);
  rows.forEach(([rowName, row], index) => {
    const top = TOP_BAND + index * rowHeight;
    const trackY = top + nameBand + TRACK_DROP;
    const centreY = trackY - BODY_RADIUS;
    const rowParts = [`<text class="svg-t small row-name" x="${wall === 'left' ? 70 : 20}" y="${fmt(top + 18)}" text-anchor="start">${esc(rowName)}</text>`];
    rowParts.push(`<line class="axis track" x1="${wall === 'left' ? WALL_LEFT_X : 20}" y1="${fmt(trackY)}" x2="${wall === 'right' ? WALL_RIGHT_X : 700}" y2="${fmt(trackY)}"/>`);
    if (wall) rowParts.push(wallSvg(wall, top + 28, trackY));
    if (row === 'during') {
      if (bodies.length === 2) {
        const contactX = (xs[0] + xs[1]) / 2;
        const placed = [contactX - BODY_RADIUS, contactX + BODY_RADIUS];
        bodies.forEach((body, i) => {
          rowParts.push(bodySvg(placed[i], centreY, body, row, i === 0 ? 'left' : 'right'));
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
        rowParts.push(velocitySvg(xs[i], centreY, velocity === null ? null : { label: velocity.label, direction: velocity.direction ?? positive }, body.label, row, arrowLength));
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

  const height = TOP_BAND + rows.length * rowHeight + (key ? 60 : 0);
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
const BAR_WIDTH = 44; // narrow, so a value beside a bar stops short of the next bar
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
    const barX = 20 + index * columnWidth + 2; // the last bar's label needs the room on the right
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
        + `<text class="svg-t small" x="${fmt(barX + BAR_WIDTH + 8)}" y="${fmt(y + height / 2 + 8)}" text-anchor="start">${label(text)}</text></g>`);
    }
    parts.push(`<g class="energy-state" data-state="${esc(state.label)}"${hideValues ? '' : ` data-total="${num(totals[index])}"`}>${segments.join('')}`
      + `<text class="svg-t small state-name" x="${fmt(index === 0 ? 20 : barX + BAR_WIDTH / 2)}" y="${baseY + 32}" text-anchor="${index === 0 ? 'start' : 'middle'}">${label(state.label)}</text></g>`);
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
 * lines, exactly as motionGraph does). forceName is the letter on the vertical axis (default F; a page about a string's
 * tension passes T). xUnit overrides the unit of the horizontal axis (for example 'ms'); rightMargin (as motionGraph)
 * leaves more room for a longer axis label.
 */
export function forceGraph({ against = 'time', forceName = 'F', xUnit, points, curve, domain, x, y, shade = null, marks = [], lineLabel = '', labelAt = {}, second = null, hideTickLabels = {}, rightMargin, id, title, desc }) {
  if (!(against in FORCE_GRAPH_AXES)) throw new Error(`forceGraph: against is "time", "distance" or "speed", not "${against}"`);
  const axis = FORCE_GRAPH_AXES[against];
  const svg = motionGraph({ kind: 'velocity-time', yName: forceName, yUnit: 'N', xName: axis.xName, xUnit: xUnit ?? axis.xUnit, points, curve, domain, x, y, shade, marks, lineLabel, labelAt, second, hideTickLabels, tickHalo: true, rightMargin: rightMargin ?? (against === 'speed' ? 150 : undefined), id, title, desc });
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
        + (offset === 0 && pull.label.length <= 3
          ? `<text class="svg-t alt" x="${px - 14 - CIRCLE_PULL - 8}" y="${y + 8}" text-anchor="end">${label(pull.label)}</text>`
          : offset <= 0 && pull.label.length > (offset === 0 ? 3 : 7)
          ? `<text class="svg-t alt" x="${px - 16}" y="${y - 16}" text-anchor="end">${label(pull.label)}</text>`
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
    if (depthLabel !== null) {
      const lineX = axisX - 230 * sin - 40;
      for (const y of [particleY, vertexY]) parts.push(`<line class="guide" x1="${axisX}" y1="${fmt(y)}" x2="${fmt(lineX - 8)}" y2="${fmt(y)}"/>`);
      parts.push(`<line class="axis" x1="${fmt(lineX)}" y1="${fmt(particleY)}" x2="${fmt(lineX)}" y2="${fmt(vertexY)}"/><text class="svg-t small" x="${fmt(lineX - 14)}" y="${fmt((vertexY + particleY) / 2 + 8)}" text-anchor="end" data-depth="${esc(depthLabel)}">${label(depthLabel)}</text>`);
    }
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

// ---------- lamina ----------

const LAMINA_STYLES = Object.freeze(['lamina', 'frame']);
const LAMINA_SIDES = Object.freeze(['above', 'below', 'below-right', 'left', 'right']);
const LAMINA_LEFT = 70;
const LAMINA_TOP = 42;
const LAMINA_BOTTOM = 64;
const LAMINA_MAX_WIDTH = 570;
const LAMINA_MAX_HEIGHT = 420;
const LAMINA_MAX_TICKS = 16;

function requirePoint(what, point) {
  if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) throw new Error(`lamina: ${what} is a point [x, y] of two numbers`);
}

/**
 * A plane figure for centres of mass: labelled axes drawn to one scale in both directions, optional uniform shapes (a
 * filled lamina or an outline frame), particles with their labels and masses, and marks (a cross, for a centre of mass
 * G). Every position is in the axes' own units; nothing is placed by hand. Added here for the centre of mass of
 * particles; holes, a strip for integration and a hanging view are added by the topics that need them.
 *
 * axes:      { xmin, xmax, ymin, ymax, step = 1, xLabel = 'x', yLabel = 'y' }: the ranges drawn (they include every point).
 * shapes:    [{ kind: 'rectangle', from: [x, y], to: [x, y], style }], [{ kind: 'triangle', points: [[x, y], ...three], style }] or
 *            [{ kind: 'polygon', points: [[x, y], ...three or more], style }] (a body drawn tilted, as when it hangs or rests on a
 *            slope); style is 'lamina' (filled) or 'frame' (an outline only, the default).
 * lines:     [[[x, y], [x, y]], ...]: dashed guide segments drawn over the shapes (the medians of a triangle, or the vertical
 *            through the pivot of a hanging body); none by default.
 * axes.hidden: true draws no axes, ticks or labels (a hanging or tilted view has no x and y); the scale is still the axes' range.
 * particles: [{ at: [x, y], label, mass, side }]: `mass` is text ("3 kg", optional); the label goes `side` of the dot
 *            ('above', 'below', 'left' or 'right'; default above).
 * marks:     [{ at: [x, y], label, side }]: a cross with a name (G). A figure on a question leaves them out.
 */
export function lamina({ axes, shapes = [], lines = [], particles = [], marks = [], id, title, desc }) {
  requireMeta('lamina', { id, title, desc });
  if (typeof axes !== 'object' || axes === null) throw new Error('lamina: give the axes');
  const { xmin, xmax, ymin, ymax, step = 1, xLabel = 'x', yLabel = 'y', hidden = false } = axes;
  requireNumbers('lamina', { xmin, xmax, ymin, ymax, step });
  if (!(xmax > xmin) || !(ymax > ymin) || !(step > 0)) throw new Error('lamina: each axis must run upwards, with a positive step');
  if (!hidden && ((xmax - xmin) / step > LAMINA_MAX_TICKS || (ymax - ymin) / step > LAMINA_MAX_TICKS)) throw new Error('lamina: too many ticks, raise the step');
  requireLabel('lamina', 'the x axis', xLabel);
  requireLabel('lamina', 'the y axis', yLabel);
  const inside = (what, [x, y]) => {
    if (x < xmin || x > xmax || y < ymin || y > ymax) throw new Error(`lamina: ${what} (${num(x)}, ${num(y)}) is outside the axes`);
  };
  const unit = Math.min(LAMINA_MAX_WIDTH / (xmax - xmin), LAMINA_MAX_HEIGHT / (ymax - ymin));
  const plotWidth = (xmax - xmin) * unit;
  const plotHeight = (ymax - ymin) * unit;
  const originX = LAMINA_LEFT + (LAMINA_MAX_WIDTH - plotWidth) / 2;
  const toX = (x) => originX + (x - xmin) * unit;
  const toY = (y) => LAMINA_TOP + (ymax - y) * unit;
  const axisY = toY(ymin <= 0 && ymax >= 0 ? 0 : ymin);
  const axisX = toX(xmin <= 0 && xmax >= 0 ? 0 : xmin);
  const parts = [];

  for (const shape of shapes) {
    const style = shape.style ?? 'frame';
    if (!LAMINA_STYLES.includes(style)) throw new Error(`lamina: a shape's style is lamina or frame, not "${style}"`);
    let corners;
    if (shape.kind === 'rectangle') {
      requirePoint('a rectangle corner', shape.from);
      requirePoint('a rectangle corner', shape.to);
      inside('a rectangle corner', shape.from);
      inside('a rectangle corner', shape.to);
      if (shape.from[0] === shape.to[0] || shape.from[1] === shape.to[1]) throw new Error('lamina: a rectangle needs a width and a height');
      corners = [[shape.from[0], shape.from[1]], [shape.to[0], shape.from[1]], [shape.to[0], shape.to[1]], [shape.from[0], shape.to[1]]];
    } else if (shape.kind === 'triangle') {
      if (!Array.isArray(shape.points) || shape.points.length !== 3) throw new Error('lamina: a triangle has three points');
      shape.points.forEach((point) => { requirePoint('a triangle point', point); inside('a triangle point', point); });
      corners = shape.points;
    } else if (shape.kind === 'polygon') {
      if (!Array.isArray(shape.points) || shape.points.length < 3) throw new Error('lamina: a polygon has at least three points');
      shape.points.forEach((point) => { requirePoint('a polygon point', point); inside('a polygon point', point); });
      corners = shape.points;
    } else {
      throw new Error(`lamina: a shape is a rectangle or a triangle (or, for a tilted body, a polygon), not "${shape.kind}"`);
    }
    const points = corners.map(([x, y]) => `${fmt(toX(x))},${fmt(toY(y))}`).join(' ');
    parts.push(`<polygon class="${style === 'lamina' ? 'wedge' : 'frame'}" data-shape="${shape.kind}" data-style="${style}" data-points="${corners.map(([x, y]) => `${num(x)},${num(y)}`).join(' ')}" points="${points}"/>`);
  }

  for (const segment of lines) {
    if (!Array.isArray(segment) || segment.length !== 2) throw new Error('lamina: a guide line has two points');
    segment.forEach((point) => { requirePoint('a guide line end', point); inside('a guide line end', point); });
    const [[x1, y1], [x2, y2]] = segment;
    parts.push(`<line class="guide" data-line="${num(x1)},${num(y1)} ${num(x2)},${num(y2)}" x1="${fmt(toX(x1))}" y1="${fmt(toY(y1))}" x2="${fmt(toX(x2))}" y2="${fmt(toY(y2))}"/>`);
  }

  // axes, ticks and tick labels
  const xTicks = [];
  for (let x = Math.ceil(xmin / step) * step; x <= xmax + 1e-9; x += step) xTicks.push(Math.round(x * 1e9) / 1e9);
  const yTicks = [];
  for (let y = Math.ceil(ymin / step) * step; y <= ymax + 1e-9; y += step) yTicks.push(Math.round(y * 1e9) / 1e9);
  // A number under a point or a cross that sits on the x axis is written a little lower, so the cross or dot does not cover it.
  const onXAxis = [...particles, ...marks].map((thing) => thing.at).filter((at) => Array.isArray(at) && Math.abs(toY(at[1]) - axisY) < 1).map((at) => toX(at[0]));
  // Right beside the y axis there is a y number just below, so there the number goes a little left and not so far down.
  const xNumberAt = (x) => {
    const px = toX(x);
    if (!onXAxis.some((other) => Math.abs(other - px) < 18)) return [px, axisY + 28];
    return Math.abs(px - axisX) < 60 ? [px - 10, axisY + 32] : [px, axisY + 36];
  };
  if (!hidden) parts.push(`<g class="lamina-axes" data-xmin="${num(xmin)}" data-xmax="${num(xmax)}" data-ymin="${num(ymin)}" data-ymax="${num(ymax)}">`
    + `<line class="axis" x1="${fmt(toX(xmin))}" y1="${fmt(axisY)}" x2="${fmt(toX(xmax))}" y2="${fmt(axisY)}"/>`
    + `<line class="axis" x1="${fmt(axisX)}" y1="${fmt(toY(ymin))}" x2="${fmt(axisX)}" y2="${fmt(toY(ymax))}"/>`
    + xTicks.map((x) => `<line class="tick" x1="${fmt(toX(x))}" y1="${fmt(axisY - 6)}" x2="${fmt(toX(x))}" y2="${fmt(axisY + 6)}"/>${x === 0 ? '' : `<text class="svg-t small" x="${fmt(xNumberAt(x)[0])}" y="${fmt(xNumberAt(x)[1])}" text-anchor="middle">${label(num(x))}</text>`}`).join('')
    + yTicks.map((y) => `<line class="tick" x1="${fmt(axisX - 6)}" y1="${fmt(toY(y))}" x2="${fmt(axisX + 6)}" y2="${fmt(toY(y))}"/>${y === 0 ? '' : `<text class="svg-t small" x="${fmt(axisX - 12)}" y="${fmt(toY(y) + 6)}" text-anchor="end">${label(num(y))}</text>`}`).join('')
    + `<text class="svg-t small" x="${fmt(toX(xmax) + 14)}" y="${fmt(axisY + 6)}" text-anchor="start">${label(xLabel)}</text>`
    + `<text class="svg-t small" x="${fmt(axisX + 14)}" y="${fmt(toY(ymax) - 10)}" text-anchor="start">${label(yLabel)}</text>`
    + (xmin <= 0 && xmax >= 0 && ymin <= 0 && ymax >= 0 ? `<text class="svg-t small" x="${fmt(axisX - 12)}" y="${fmt(axisY + 28)}" text-anchor="end">O</text>` : '')
    + '</g>');

  const place = (side, x, y, gap) => {
    if (!LAMINA_SIDES.includes(side)) throw new Error(`lamina: a label side is above, below, left or right, not "${side}"`);
    return { above: [x, y - gap, 'middle'], below: [x, y + gap + (Math.abs(y - axisY) < 1 ? 56 : 14), 'middle'], 'below-right': [x + 8, y + gap + 14, 'start'], left: [x - gap, y + 6, 'end'], right: [x + gap, y + 6, 'start'] }[side];
  };
  const seen = new Set();
  for (const particle of particles) {
    requirePoint('a particle', particle.at);
    inside(`particle ${particle.label}`, particle.at);
    requireLabel('lamina', 'a particle', particle.label);
    if (seen.has(particle.label)) throw new Error(`lamina: two particles are both labelled "${particle.label}"`);
    seen.add(particle.label);
    if (particle.mass !== undefined) requireLabel('lamina', `the mass of ${particle.label}`, particle.mass);
    const [x, y] = [toX(particle.at[0]), toY(particle.at[1])];
    const [lx, ly, anchor] = place(particle.side ?? 'above', x, y, 20);
    const text = particle.mass === undefined ? particle.label : `${particle.label}: ${particle.mass}`;
    parts.push(`<g class="lamina-particle" data-particle="${esc(particle.label)}" data-at="${num(particle.at[0])},${num(particle.at[1])}"${particle.mass === undefined ? '' : ` data-mass="${esc(particle.mass)}"`}>`
      + `<circle class="body-particle" cx="${fmt(x)}" cy="${fmt(y)}" r="9"/><text class="svg-t" x="${fmt(lx)}" y="${fmt(ly)}" text-anchor="${anchor}">${label(text)}</text></g>`);
  }
  for (const mark of marks) {
    requirePoint('a mark', mark.at);
    inside(`mark ${mark.label}`, mark.at);
    requireLabel('lamina', 'a mark', mark.label);
    const [x, y] = [toX(mark.at[0]), toY(mark.at[1])];
    const [lx, ly, anchor] = place(mark.side ?? 'right', x, y, 18);
    parts.push(`<g class="lamina-mark" data-mark="${esc(mark.label)}" data-at="${num(mark.at[0])},${num(mark.at[1])}">`
      + `<path class="mark-cross" d="M ${fmt(x - 10)} ${fmt(y - 10)} L ${fmt(x + 10)} ${fmt(y + 10)} M ${fmt(x - 10)} ${fmt(y + 10)} L ${fmt(x + 10)} ${fmt(y - 10)}"/>`
      + `<text class="svg-t" x="${fmt(lx)}" y="${fmt(ly)}" text-anchor="${anchor}">${label(mark.label)}</text></g>`);
  }
  const height = LAMINA_TOP + plotHeight + LAMINA_BOTTOM;
  return wrap('lamina', { id, title, desc }, WIDTH, height, parts.join(''), ` data-particles="${particles.length}" data-shapes="${shapes.length}" data-marks="${marks.length}${lines.length > 0 ? `" data-lines="${lines.length}` : ''}"${hidden ? ' data-axes="hidden"' : ''}`);
}

// ---------- springLine ----------

const SPRING_ORIENTATIONS = Object.freeze(['vertical', 'horizontal']);
const SPRING_KINDS = Object.freeze(['string', 'spring']);
const SPRING_NATURAL_PIXELS = 130; // the drawn length of the natural length
const SPRING_LEAD = 16; // the straight ends of a drawn spring
const SPRING_TURNS = 7;
const SPRING_COIL_WIDTH = 10;
const SPRING_BODY_RADIUS = 14;
const SPRING_MIN_RATIO = 0.5;
const SPRING_MAX_RATIO = 2;
const SPRING_MAX_ROWS = 3;
const SPRING_START = 30; // the fixed end: the ceiling's height (vertical) or the wall's distance across (horizontal) is set below
const SPRING_HORIZONTAL_GAP = 110; // between rows of a horizontal figure

/**
 * One spring or string and the things drawn on it, in the page's own coordinates. `along` runs from the fixed end, `across`
 * is the line it sits on (a column's x for a vertical figure, a row's y for a horizontal one).
 */
function springRowSvg({ orientation, kind, ratio, rowLabel, extensionLabel, bodyLabel, across, firstStart, naturalLabel, isFirst }) {
  const point = (along, offset) => (orientation === 'vertical' ? [across + offset, along] : [along, across + offset]);
  const text = (along, offset, words, { anchor, small = true } = {}) => {
    const [x, y] = point(along, offset);
    return `<text class="svg-t${small ? ' small' : ''}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(words)}</text>`;
  };
  const start = firstStart;
  const naturalEnd = start + SPRING_NATURAL_PIXELS;
  const end = start + SPRING_NATURAL_PIXELS * ratio;
  const pieces = [];

  // the spring or string itself
  const at = (along, offset) => point(along, offset).map(fmt).join(' ');
  let path;
  if (kind === 'spring') {
    const coil = [`M ${at(start, 0)}`, `L ${at(start + SPRING_LEAD, 0)}`];
    const steps = SPRING_TURNS * 2;
    for (let step = 1; step < steps; step += 1) {
      const along = start + SPRING_LEAD + ((end - start - 2 * SPRING_LEAD) * step) / steps;
      coil.push(`L ${at(along, step % 2 === 1 ? SPRING_COIL_WIDTH : -SPRING_COIL_WIDTH)}`);
    }
    coil.push(`L ${at(end - SPRING_LEAD, 0)}`, `L ${at(end, 0)}`);
    path = coil.join(' ');
  } else if (ratio < 1) {
    const sway = 10 + 40 * (1 - ratio); // a slack string is drawn as a wave, so it cannot be mistaken for a taut one
    const third = (end - start) / 3;
    path = `M ${at(start, 0)} C ${at(start + third, sway)} ${at(start + 2 * third, -sway)} ${at(end, 0)}`;
  } else {
    path = `M ${at(start, 0)} L ${at(end, 0)}`;
  }
  pieces.push(`<path class="line spring-path" d="${path}" fill="none"/>`);

  // the particle (or a plain end)
  if (bodyLabel === null) {
    const [x, y] = point(end, 0);
    pieces.push(`<circle class="body-particle" cx="${fmt(x)}" cy="${fmt(y)}" r="5" data-point="end"/>`);
  } else {
    const [x, y] = point(end + SPRING_BODY_RADIUS, 0);
    pieces.push(`<circle class="body-particle" cx="${fmt(x)}" cy="${fmt(y)}" r="${SPRING_BODY_RADIUS}" data-point="particle"/>`);
    pieces.push(orientation === 'vertical' ? text(end + SPRING_BODY_RADIUS + 8, -26, bodyLabel, { anchor: 'end' }) : text(end + SPRING_BODY_RADIUS, -22, bodyLabel, { anchor: 'middle' }));
  }

  // the extension (or compression), as a dimension line between the natural length and the end
  const dimensionOffset = orientation === 'vertical' ? 40 : -36;
  const dimension = (from, to, words, name) => {
    const [x0, y0] = point(from, dimensionOffset);
    const [x1, y1] = point(to, dimensionOffset);
    const ticks = [[x0, y0], [x1, y1]].map(([x, y]) => (orientation === 'vertical'
      ? `<line class="tick" x1="${fmt(x - 7)}" y1="${fmt(y)}" x2="${fmt(x + 7)}" y2="${fmt(y)}"/>`
      : `<line class="tick" x1="${fmt(x)}" y1="${fmt(y - 7)}" x2="${fmt(x)}" y2="${fmt(y + 7)}"/>`)).join('');
    const middle = (from + to) / 2;
    const words16 = orientation === 'vertical' ? text(middle + 8, dimensionOffset + 12, words, { anchor: 'start' }) : text(middle, dimensionOffset - 12, words, { anchor: 'middle' });
    return `<g class="dimension" data-dimension="${name}" data-label="${esc(words)}"><line class="tick" x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(x1)}" y2="${fmt(y1)}"/>${ticks}${words16}</g>`;
  };
  if (extensionLabel !== null) pieces.push(dimension(Math.min(naturalEnd, end), Math.max(naturalEnd, end), extensionLabel, ratio > 1 ? 'extension' : 'compression'));
  if (isFirst && naturalLabel !== null) {
    // for a vertical figure the natural length is drawn at the left of the first column, for a horizontal one just before the extension
    pieces.push(orientation === 'vertical'
      ? `<g class="dimension" data-dimension="natural-length" data-label="${esc(naturalLabel)}"><line class="tick" x1="${fmt(across - 56)}" y1="${fmt(start)}" x2="${fmt(across - 56)}" y2="${fmt(naturalEnd)}"/>`
        + `<line class="tick" x1="${fmt(across - 63)}" y1="${fmt(start)}" x2="${fmt(across - 49)}" y2="${fmt(start)}"/><line class="tick" x1="${fmt(across - 63)}" y1="${fmt(naturalEnd)}" x2="${fmt(across - 49)}" y2="${fmt(naturalEnd)}"/>`
        + `<text class="svg-t small" x="${fmt(across - 70)}" y="${fmt((start + naturalEnd) / 2 + 8)}" text-anchor="end">${label(naturalLabel)}</text></g>`
      : dimension(start, naturalEnd, naturalLabel, 'natural-length'));
  }
  // the row's name
  pieces.push(orientation === 'vertical' ? '' : text(start + 4, 40, rowLabel, { anchor: 'start' }));
  return `<g class="spring-row" data-row="${esc(rowLabel)}" data-length-ratio="${num(ratio)}"${extensionLabel === null ? '' : ` data-extension="${esc(extensionLabel)}"`}>${pieces.join('')}</g>`;
}

/**
 * The same spring or string drawn once for each state it is in, side by side (a vertical figure: the natural length, then
 * hanging with a particle) or one above the other (a horizontal figure), all from one fixed end, so the lengths can be
 * compared by eye. A dashed line marks the natural length across every row, and each row can carry a dimension line for its
 * extension (or compression). A string shorter than its natural length is drawn as a slack wave.
 *
 * kind:         'string' (a plain line; a wave when it is shorter than its natural length) or 'spring' (a coil).
 * orientation:  'vertical' (hanging from a ceiling, one column per row) or 'horizontal' (from a wall on the left, one row each).
 * naturalLabel: text on the natural length ("l", "0.6 m"), drawn once, beside the first row; null to leave it off.
 * rows:         [{ label, length, extensionLabel, bodyLabel }], one to three. `length` is the drawn length as a MULTIPLE of the
 *               natural length (1 is the natural length, 1.4 is stretched by a half again), 0.5 to 2. `label` names the state
 *               ("natural length", "in equilibrium"). `extensionLabel` is the text on the extension or compression ("x",
 *               "0.3 m"), or null for none. `bodyLabel` draws a particle at the end with that label ("m", "A"), or null for a
 *               plain end.
 * zeroLevel:    (vertical figures only) { at, label }: a solid line across the figure at `at` times the natural length
 *               below the fixed end (where the end of a row of that length is), with its label below it at the left ("zero level"),
 *               so an energy page can show the level its heights are measured from. null (the default) draws none.
 */
export function springLine({ kind = 'string', orientation = 'vertical', naturalLabel = null, rows, zeroLevel = null, id, title, desc }) {
  requireMeta('springLine', { id, title, desc });
  if (!SPRING_KINDS.includes(kind)) throw new Error(`springLine: kind is "string" or "spring", not "${kind}"`);
  if (!SPRING_ORIENTATIONS.includes(orientation)) throw new Error(`springLine: orientation is "vertical" or "horizontal", not "${orientation}"`);
  if (naturalLabel !== null) requireLabel('springLine', 'the natural length', naturalLabel);
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > SPRING_MAX_ROWS) throw new Error(`springLine: one to ${SPRING_MAX_ROWS} rows`);
  const checked = rows.map((row) => {
    requireLabel('springLine', 'a row', row.label);
    requireNumbers('springLine', { length: row.length });
    if (row.length < SPRING_MIN_RATIO || row.length > SPRING_MAX_RATIO) throw new Error(`springLine: a length is ${SPRING_MIN_RATIO} to ${SPRING_MAX_RATIO} times the natural length, not ${row.length}`);
    const extensionLabel = row.extensionLabel ?? null;
    if (extensionLabel !== null) requireLabel('springLine', 'an extension', extensionLabel);
    if (extensionLabel !== null && row.length === 1) throw new Error('springLine: a row at the natural length has no extension to label');
    const bodyLabel = row.bodyLabel ?? null;
    if (bodyLabel !== null) requireLabel('springLine', 'a particle', bodyLabel);
    return { rowLabel: row.label, ratio: row.length, extensionLabel, bodyLabel };
  });
  const maxRatio = Math.max(...checked.map((row) => row.ratio));
  if (zeroLevel !== null) {
    if (orientation !== 'vertical') throw new Error('springLine: a zero level is drawn on a vertical figure only');
    requireLabel('springLine', 'the zero level', zeroLevel.label);
    requireNumbers('springLine', { 'zero level': zeroLevel.at });
    if (zeroLevel.at < 0 || zeroLevel.at > maxRatio) throw new Error(`springLine: the zero level is 0 to ${maxRatio} times the natural length below the fixed end, not ${zeroLevel.at}`);
  }
  const parts = [];
  let height;
  if (orientation === 'vertical') {
    const ceilingY = SPRING_START;
    const [left, right] = [70, 710];
    const columnWidth = (right - left) / checked.length;
    const hatch = [];
    for (let x = 18; x <= 702; x += 22) hatch.push(`<line class="ground-hatch" x1="${x}" y1="${ceilingY - 2}" x2="${x + 14}" y2="${ceilingY - 16}"/>`);
    parts.push(`<g class="surface ceiling"><line class="ground" x1="10" y1="${ceilingY}" x2="710" y2="${ceilingY}"/>${hatch.join('')}</g>`);
    const naturalY = ceilingY + SPRING_NATURAL_PIXELS;
    const guideSvg = `<line class="guide" data-line="natural-length" x1="10" y1="${naturalY}" x2="710" y2="${naturalY}"/>`;
    // the zero level is drawn behind the particles (each has a white outline), so it never appears to cut one. When it is at the
    // natural length it is drawn as a wide pale band with the dashed natural-length line on top, so both can be read.
    const zeroOnGuide = zeroLevel !== null && Math.abs(zeroLevel.at - 1) < 1e-9;
    if (!zeroOnGuide) parts.push(guideSvg);
    if (zeroLevel !== null) {
      const zeroY = ceilingY + SPRING_NATURAL_PIXELS * zeroLevel.at;
      parts.push(`<g class="zero-level" data-label="${esc(zeroLevel.label)}" data-at="${num(zeroLevel.at)}"><line class="${zeroOnGuide ? 'zero-band' : 'axis'}" x1="10" y1="${fmt(zeroY)}" x2="710" y2="${fmt(zeroY)}"/>`
        + `<text class="svg-t small" x="14" y="${fmt(zeroY + 24)}" text-anchor="start">${label(zeroLevel.label)}</text></g>`);
    }
    if (zeroOnGuide) parts.push(guideSvg);
    const labelsY = ceilingY + SPRING_NATURAL_PIXELS * maxRatio + SPRING_BODY_RADIUS * 2 + 44;
    checked.forEach((row, index) => {
      const across = left + columnWidth * (index + 0.5) - 20;
      parts.push(springRowSvg({ orientation, kind, ...row, across, firstStart: ceilingY, naturalLabel, isFirst: index === 0 }));
      parts.push(`<text class="svg-t small" x="${fmt(across + 20)}" y="${fmt(labelsY)}" text-anchor="middle">${label(row.rowLabel)}</text>`);
    });
    height = labelsY + 22;
  } else {
    const wallX = 60;
    const rowY = (index) => 90 + SPRING_HORIZONTAL_GAP * index;
    height = rowY(checked.length - 1) + 70;
    const hatch = [];
    for (let y = 40; y <= height - 30; y += 22) hatch.push(`<line class="ground-hatch" x1="${wallX - 2}" y1="${y}" x2="${wallX - 16}" y2="${y + 14}"/>`);
    parts.push(`<g class="surface wall"><line class="ground" x1="${wallX}" y1="30" x2="${wallX}" y2="${height - 20}"/>${hatch.join('')}</g>`);
    const naturalX = wallX + SPRING_NATURAL_PIXELS;
    parts.push(`<line class="guide" data-line="natural-length" x1="${naturalX}" y1="30" x2="${naturalX}" y2="${height - 20}"/>`);
    checked.forEach((row, index) => {
      parts.push(springRowSvg({ orientation, kind, ...row, across: rowY(index), firstStart: wallX, naturalLabel, isFirst: index === 0 }));
    });
  }
  return wrap('springLine', { id, title, desc }, WIDTH, height, parts.join(''), ` data-kind="${kind}" data-orientation="${orientation}" data-rows="${checked.length}"`);
}

// ---------- momentumTriangle ----------

const VECTOR_MODES = Object.freeze(['triangle', 'components', 'turn']);
const VECTOR_MAX_WIDTH = 560;
const VECTOR_MAX_HEIGHT = 320;
const VECTOR_MAX_SCALE = 64; // drawing units per grid unit
const VECTOR_TOP = 36;
const VECTOR_ARC_RADIUS = 46;
const VECTOR_MIN_WIDTH = 460; // the drawing is no narrower than this, so the key and every label fit
const VECTOR_SIDE_ROOM = 280; // room beside the grid for the axis names and the labels

/** The frame of a vector figure: the grid range (whole steps, one step of padding), the scale and where the origin falls. */
function vectorFrame(points, step) {
  const xs = [0, ...points.map((point) => point[0])];
  const ys = [0, ...points.map((point) => point[1])];
  const [xMin, xMax] = [Math.floor(Math.min(...xs) / step) * step - step, Math.ceil(Math.max(...xs) / step) * step + step];
  const [yMin, yMax] = [Math.floor(Math.min(...ys) / step) * step - step, Math.ceil(Math.max(...ys) / step) * step + step];
  const scale = Math.min(VECTOR_MAX_WIDTH / (xMax - xMin), VECTOR_MAX_HEIGHT / (yMax - yMin), VECTOR_MAX_SCALE);
  const plotWidth = scale * (xMax - xMin);
  const width = Math.min(WIDTH, Math.max(VECTOR_MIN_WIDTH, plotWidth + VECTOR_SIDE_ROOM));
  const left = (width - plotWidth) / 2;
  const bottom = VECTOR_TOP + scale * (yMax - yMin);
  return { xMin, xMax, yMin, yMax, scale, width, left, bottom, X: (x) => left + (x - xMin) * scale, Y: (y) => bottom - (y - yMin) * scale };
}

/** Where a vector's label goes: beside the middle of the arrow, on the side away from `awayFrom`. */
function vectorLabelAt([x0, y0], [x1, y1], [awayX, awayY], gap, width) {
  const [midX, midY] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const length = Math.hypot(x1 - x0, y1 - y0);
  let [normalX, normalY] = [-(y1 - y0) / length, (x1 - x0) / length];
  if (normalX * (midX - awayX) + normalY * (midY - awayY) < 0) [normalX, normalY] = [-normalX, -normalY];
  const x = Math.min(Math.max(midX + normalX * gap, 70), width - 70);
  const anchor = normalX > 0.35 ? 'start' : normalX < -0.35 ? 'end' : 'middle';
  return [x, midY + normalY * gap + (normalY > 0.35 ? 18 : normalY < -0.35 ? -4 : 8), anchor];
}

/**
 * Vectors on a square grid, drawn to scale, for the two-dimensional momentum and impulse page.
 *
 * mode 'triangle':   the momentum triangle: the momentum before as a dashed arrow from the origin, the momentum after
 *                    as a dashed arrow from the origin, and the impulse as a solid arrow from the tip of the first to
 *                    the tip of the second (impulse = after - before). `before` and `after` are { x, y, label }: the
 *                    components, in the grid's own units, and the text on the arrow.
 * mode 'components': one vector (`before`), drawn solid from the origin, with its two components as dashed legs along
 *                    the axes and the acute angle it makes with the horizontal axis (`angleLabel`). `legLabels` is
 *                    [horizontal, vertical], the text on each leg.
 * mode 'turn':       two velocities (`before`, `after`) drawn dashed from one point, with the angle between them
 *                    marked (`angleLabel`), for the angle a path turns through.
 * step:              the grid spacing, in the same units as the components.
 * hideTickLabels:    true to leave the numbers off the axes (a figure on a question that must not show a value).
 * axisLabels:        [horizontal, vertical], the names of the axes ("i", "j" by default).
 */
export function momentumTriangle({ mode = 'triangle', before, after = null, impulseLabel = 'I', angleLabel = null, legLabels = null, step = 1, hideTickLabels = false, axisLabels = ['i', 'j'], angleLabelRadius = VECTOR_ARC_RADIUS + 34, angleLabelLeader = false, id, title, desc }) {
  requireMeta('momentumTriangle', { id, title, desc });
  if (!VECTOR_MODES.includes(mode)) throw new Error(`momentumTriangle: mode is ${VECTOR_MODES.join(', ')}, not "${mode}"`);
  if (!(Number.isFinite(step) && step > 0)) throw new Error('momentumTriangle: step must be a positive number');
  const vectors = mode === 'components' ? { before } : { before, after };
  for (const [name, vector] of Object.entries(vectors)) {
    if (!vector) throw new Error(`momentumTriangle: ${mode} needs the vector "${name}"`);
    requireNumbers('momentumTriangle', { [`${name}.x`]: vector.x, [`${name}.y`]: vector.y });
    requireLabel('momentumTriangle', `the label of ${name}`, vector.label);
    if (vector.x === 0 && vector.y === 0) throw new Error(`momentumTriangle: ${name} is the zero vector`);
  }
  if (mode === 'components') {
    if (!Array.isArray(legLabels) || legLabels.length !== 2) throw new Error('momentumTriangle: components needs legLabels [horizontal, vertical]');
    legLabels.forEach((text) => requireLabel('momentumTriangle', 'a leg', text));
    if (before.x === 0 || before.y === 0) throw new Error('momentumTriangle: components needs a vector with two non-zero components');
  }
  if (mode !== 'components' && before.x === after.x && before.y === after.y) throw new Error('momentumTriangle: before and after are the same vector, so there is no change to draw');
  if (mode !== 'triangle' && angleLabel === null) throw new Error(`momentumTriangle: ${mode} marks an angle, so give angleLabel`);
  if (angleLabel !== null) requireLabel('momentumTriangle', 'the angle', angleLabel);
  requireLabel('momentumTriangle', 'the impulse', impulseLabel);
  if (!Array.isArray(axisLabels) || axisLabels.length !== 2) throw new Error('momentumTriangle: axisLabels is [horizontal, vertical]');

  const tips = mode === 'components' ? [[before.x, before.y]] : [[before.x, before.y], [after.x, after.y]];
  const frame = vectorFrame(tips, step);
  const { X, Y } = frame;
  const origin = [X(0), Y(0)];
  const parts = [];
  for (let x = frame.xMin; x <= frame.xMax + 1e-9; x += step) parts.push(`<line class="grid" x1="${fmt(X(x))}" y1="${fmt(Y(frame.yMin))}" x2="${fmt(X(x))}" y2="${fmt(Y(frame.yMax))}"/>`);
  for (let y = frame.yMin; y <= frame.yMax + 1e-9; y += step) parts.push(`<line class="grid" x1="${fmt(X(frame.xMin))}" y1="${fmt(Y(y))}" x2="${fmt(X(frame.xMax))}" y2="${fmt(Y(y))}"/>`);
  parts.push(`<line class="tick" x1="${fmt(X(frame.xMin))}" y1="${fmt(origin[1])}" x2="${fmt(X(frame.xMax))}" y2="${fmt(origin[1])}"/><line class="tick" x1="${fmt(origin[0])}" y1="${fmt(Y(frame.yMin))}" x2="${fmt(origin[0])}" y2="${fmt(Y(frame.yMax))}"/>`);
  parts.push(`<text class="svg-t small" x="${fmt(X(frame.xMax) + 8)}" y="${fmt(origin[1] + 7)}" text-anchor="start">${label(axisLabels[0])}</text><text class="svg-t small" x="${fmt(origin[0] + 10)}" y="${fmt(Y(frame.yMax) - 8)}" text-anchor="start">${label(axisLabels[1])}</text>`);
  if (!hideTickLabels) {
    for (let x = frame.xMin; x <= frame.xMax + 1e-9; x += step) if (Math.abs(x) > 1e-9) parts.push(`<text class="svg-t small" x="${fmt(X(x))}" y="${fmt(frame.bottom + 24)}" text-anchor="middle">${label(String(Math.round(x * 1e6) / 1e6))}</text>`);
    for (let y = frame.yMin + step; y <= frame.yMax + 1e-9; y += step) if (Math.abs(y) > 1e-9) parts.push(`<text class="svg-t small" x="${fmt(X(frame.xMin) - 10)}" y="${fmt(Y(y) + 7)}" text-anchor="end">${label(String(Math.round(y * 1e6) / 1e6))}</text>`);
  }
  const point = (vector) => [X(vector.x), Y(vector.y)];
  const arrow = (from, to, kind, data) => arrowSvg(from[0], from[1], to[0], to[1], { kind, data });
  const dashed = (name, vector) => arrow(origin, point(vector), 'velocity', ` data-kind="momentum" data-of="${name}" data-label="${esc(vector.label)}" data-x="${vector.x}" data-y="${vector.y}"`);
  const arcBetween = (fromDegrees, toDegrees) => {
    const [startX, startY] = pointAt(origin[0], origin[1], VECTOR_ARC_RADIUS, fromDegrees);
    const [endX, endY] = pointAt(origin[0], origin[1], VECTOR_ARC_RADIUS, toDegrees);
    const sweep = toDegrees > fromDegrees ? 0 : 1;
    return { path: `<path class="angle-mark" d="M ${fmt(startX)} ${fmt(startY)} A ${VECTOR_ARC_RADIUS} ${VECTOR_ARC_RADIUS} 0 0 ${sweep} ${fmt(endX)} ${fmt(endY)}"/>`, middle: pointAt(origin[0], origin[1], angleLabelRadius, (fromDegrees + toDegrees) / 2), leader: angleLabelLeader ? [pointAt(origin[0], origin[1], VECTOR_ARC_RADIUS + 6, (fromDegrees + toDegrees) / 2), pointAt(origin[0], origin[1], angleLabelRadius - 30, (fromDegrees + toDegrees) / 2)] : null };
  };
  const bearing = (vector) => (Math.atan2(vector.y, vector.x) * 180) / Math.PI;
  let figureData = '';

  if (mode === 'triangle') {
    const [from, to] = [point(before), point(after)];
    const centroid = [(origin[0] + from[0] + to[0]) / 3, (origin[1] + from[1] + to[1]) / 3];
    parts.push(dashed('before', before), dashed('after', after));
    parts.push(arrow(from, to, 'force', ` data-kind="impulse" data-label="${esc(impulseLabel)}" data-x="${Math.round((after.x - before.x) * 1e6) / 1e6}" data-y="${Math.round((after.y - before.y) * 1e6) / 1e6}"`));
    for (const [text, start, end] of [[before.label, origin, from], [after.label, origin, to], [impulseLabel, from, to]]) {
      const [x, y, anchor] = vectorLabelAt(start, end, centroid, 34, frame.width);
      parts.push(`<text class="svg-t alt" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`);
    }
    figureData = ` data-before="${before.x},${before.y}" data-after="${after.x},${after.y}"`;
  } else if (mode === 'components') {
    const tip = point(before);
    const legCorner = [tip[0], origin[1]];
    parts.push(`<line class="tick" data-leg="horizontal" stroke-dasharray="7 7" x1="${fmt(origin[0])}" y1="${fmt(origin[1])}" x2="${fmt(legCorner[0])}" y2="${fmt(legCorner[1])}"/><line class="tick" data-leg="vertical" stroke-dasharray="7 7" x1="${fmt(legCorner[0])}" y1="${fmt(legCorner[1])}" x2="${fmt(tip[0])}" y2="${fmt(tip[1])}"/>`);
    parts.push(arrow(origin, tip, 'force', ` data-kind="impulse" data-label="${esc(before.label)}" data-x="${before.x}" data-y="${before.y}"`));
    const horizontalSide = before.y >= 0 ? 1 : -1;
    parts.push(`<text class="svg-t small" x="${fmt((origin[0] + legCorner[0]) / 2)}" y="${fmt(origin[1] + (horizontalSide > 0 ? 30 : -14))}" text-anchor="middle">${label(legLabels[0])}</text>`);
    parts.push(`<text class="svg-t small" x="${fmt(legCorner[0] + (before.x >= 0 ? 12 : -12))}" y="${fmt((legCorner[1] + tip[1]) / 2 + 7)}" text-anchor="${before.x >= 0 ? 'start' : 'end'}">${label(legLabels[1])}</text>`);
    const axisDegrees = before.x >= 0 ? 0 : 180;
    const arc = arcBetween(axisDegrees, bearing(before));
    parts.push(arc.path, `<text class="svg-t small" x="${fmt(arc.middle[0])}" y="${fmt(arc.middle[1] + 7)}" text-anchor="middle">${label(angleLabel)}</text>`);
    const [x, y, anchor] = vectorLabelAt(origin, tip, legCorner, 30, frame.width);
    parts.push(`<text class="svg-t alt" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(before.label)}</text>`);
    figureData = ` data-vector="${before.x},${before.y}"`;
  } else {
    const [first, second] = [bearing(before), bearing(after)];
    let [from, to] = first <= second ? [first, second] : [second, first];
    if (to - from > 180) [from, to] = [to, from + 360];
    parts.push(dashed('before', before), dashed('after', after));
    const arc = arcBetween(from, to);
    if (arc.leader) parts.push(`<line class="guide" data-leader="angle" x1="${fmt(arc.leader[0][0])}" y1="${fmt(arc.leader[0][1])}" x2="${fmt(arc.leader[1][0])}" y2="${fmt(arc.leader[1][1])}"/>`);
    parts.push(arc.path, `<text class="svg-t small" x="${fmt(arc.middle[0])}" y="${fmt(arc.middle[1] + 7)}" text-anchor="middle">${label(angleLabel)}</text>`);
    for (const [vector, other, name] of [[before, after, 'before'], [after, before, 'after']]) {
      const [x, y, anchor] = vectorLabelAt(origin, point(vector), point(other), 34, frame.width);
      parts.push(`<text class="svg-t alt" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}" data-label-of="${name}">${label(vector.label)}</text>`);
    }
    figureData = ` data-before="${before.x},${before.y}" data-after="${after.x},${after.y}"`;
  }

  const keyY = frame.bottom + 62;
  const keyItems = mode === 'triangle'
    ? [['velocity', 'momentum'], ['force', 'impulse']]
    : mode === 'components' ? [['force', 'impulse']] : [['velocity', 'velocity']];
  parts.push(`<g class="key">${keyItems.map(([kind, name], index) => `<g class="key-item" data-key="${name}">${arrowSvg(40 + index * 220, keyY - 8, 96 + index * 220, keyY - 8, { kind })}<text class="svg-t small" x="${110 + index * 220}" y="${keyY}" text-anchor="start">${name}</text></g>`).join('')}</g>`);
  const height = keyY + 18;
  return wrap('momentumTriangle', { id, title, desc }, frame.width, height, parts.join(''), ` data-mode="${mode}" data-step="${step}"${figureData}`);
}

// ---------- verticalCircle ----------

const VERTICAL_CENTRE_X = 390;
const VERTICAL_CENTRE_Y = 285;
const VERTICAL_RADIUS = 165;
const VERTICAL_HEIGHT = 610;
const VERTICAL_FORCE = 72; // the length of a force arrow on the particle
const VERTICAL_VELOCITY = 80; // the length of a velocity arrow along the tangent
const VERTICAL_SUPPORTS = Object.freeze(['string', 'rod', 'inside', 'outside']);
/** Which force directions each support can draw: 'centre' (a tension, a rod's pull or the reaction of a track the
 * particle runs inside), 'outward' (a rod's thrust, or the reaction of a surface the particle is on the outside of),
 * and 'weight' (straight down). */
const VERTICAL_ALONG = Object.freeze({
  string: ['centre', 'weight'],
  rod: ['centre', 'outward', 'weight'],
  inside: ['centre', 'weight'],
  outside: ['outward', 'weight'],
});

/**
 * A circle in a VERTICAL plane, seen from the side (docs/further-mechanics-plan.md, section 5 E3), with the particle
 * going round ANTICLOCKWISE (at the lowest point it moves to the right). The centre O is marked, the path is a dashed
 * circle, and the particle is drawn at one to four positions. Each position's angle is measured from the DOWNWARD
 * vertical through O (plan section 7): 0 is the lowest point, 90 level with O on the right, 180 the highest point.
 * Forces are solid arrows, a velocity is a dashed arrow along the tangent, and every label is the text it is given,
 * so a question's figure shows only given values and letters.
 *
 * support:     'string' (a light string from O to the particle), 'rod' (a light rod, drawn thicker), 'inside' (a
 *              smooth circular track drawn solid, the particle on its inside) or 'outside' (the particle on the
 *              outside of a smooth circular surface).
 * radiusLabel: text on the radius, drawn from O to the lower left; or null.
 * positions:   [{ angle, label?, angleLabel?, speedLabel?, forces? }]: angle 0 to 180 degrees; label names the particle
 *              there ("A"); angleLabel marks the angle from the downward vertical at O ("θ", "60°"), and at most one
 *              position may mark it; speedLabel puts a dashed velocity arrow on the tangent; forces is
 *              [{ label, along }], with along as the support allows (VERTICAL_ALONG).
 * levels:      null, or { from, to, label }: two angles from `positions`; dashed horizontal lines through the two
 *              heights, and a dimension line between them on the left labelled `label` (for the energy equation).
 * motion:      'anticlockwise' (the default) or 'clockwise' (the particle moves down the right-hand side, as one
 *              sliding off the outside of a sphere from the top does): which way each velocity arrow points.
 * angleFrom:   'down' (the default) or 'up': the marked angle is measured from the downward or the upward vertical.
 * leaves:      null, or the angle of one of `positions`, above the level of O (90 to 180 degrees): the particle
 *              leaves the circle there with the speed that makes the string's tension, or the surface's reaction,
 *              zero (v squared = -g r cos(angle)), and its true projectile path is drawn dashed from that point,
 *              until it meets the circle again (string, rod, inside) or leaves the drawing (outside).
 */
export function verticalCircle({ support = 'string', radiusLabel = null, positions, levels = null, motion = 'anticlockwise', angleFrom = 'down', leaves = null, id, title, desc }) {
  requireMeta('verticalCircle', { id, title, desc });
  if (!VERTICAL_SUPPORTS.includes(support)) throw new Error(`verticalCircle: support is one of ${VERTICAL_SUPPORTS.join(', ')}, not "${support}"`);
  if (radiusLabel !== null) requireLabel('verticalCircle', 'the radius', radiusLabel);
  if (!Array.isArray(positions) || positions.length < 1 || positions.length > 4) throw new Error('verticalCircle: give one to four positions');
  const angles = new Set();
  for (const position of positions) {
    requireNumbers('verticalCircle', { angle: position.angle });
    if (position.angle < 0 || position.angle > 180) throw new Error('verticalCircle: an angle is 0 to 180 degrees from the downward vertical');
    if (angles.has(position.angle)) throw new Error(`verticalCircle: two positions at ${position.angle} degrees`);
    angles.add(position.angle);
    for (const key of ['label', 'angleLabel', 'speedLabel']) if (position[key] !== undefined) requireLabel('verticalCircle', key, position[key]);
    for (const force of position.forces ?? []) {
      requireLabel('verticalCircle', 'a force', force.label);
      if (!VERTICAL_ALONG[support].includes(force.along)) throw new Error(`verticalCircle: a ${support} draws forces along ${VERTICAL_ALONG[support].join(', ')}, not "${force.along}"`);
    }
  }
  if (positions.filter((position) => position.angleLabel !== undefined).length > 1) throw new Error('verticalCircle: mark the angle at one position only');
  if (levels !== null) {
    if (!angles.has(levels.from) || !angles.has(levels.to) || levels.from === levels.to) throw new Error('verticalCircle: levels joins two different positions');
    requireLabel('verticalCircle', 'the height', levels.label);
  }
  if (motion !== 'anticlockwise' && motion !== 'clockwise') throw new Error('verticalCircle: motion is anticlockwise or clockwise');
  if (angleFrom !== 'down' && angleFrom !== 'up') throw new Error('verticalCircle: angleFrom is down or up');
  if (leaves !== null && (!angles.has(leaves) || !(leaves > 90 && leaves < 180))) throw new Error('verticalCircle: leaves is the angle of a position above the level of O, between 90 and 180 degrees');

  const [cx, cy, r] = [VERTICAL_CENTRE_X, VERTICAL_CENTRE_Y, VERTICAL_RADIUS];
  /** the page angle (anticlockwise from the right) of the radius from O to a position */
  const pageAngle = (angle) => angle - 90;
  const at = (angle) => pointAt(cx, cy, r, pageAngle(angle));
  const parts = [];
  if (support === 'inside' || support === 'outside') {
    parts.push(`<circle class="ground" data-track="${support}" cx="${cx}" cy="${cy}" r="${support === 'inside' ? r + 14 : r - 14}" fill="none"/>`);
  }
  parts.push(`<circle class="angle-mark" cx="${cx}" cy="${cy}" r="${r}" stroke-dasharray="3 9" data-circle="path"/>`);
  parts.push(`<circle class="body-particle" cx="${cx}" cy="${cy}" r="5" data-point="centre"/><text class="svg-t small" x="${positions.some((position) => ((pageAngle(position.angle) % 360) + 360) % 360 < 85) ? cx - 12 : cx + 12}" y="${cy - 10}" text-anchor="${positions.some((position) => ((pageAngle(position.angle) % 360) + 360) % 360 < 85) ? 'end' : 'start'}">O</text>`);
  if (radiusLabel !== null && (support === 'string' || support === 'rod')) {
    // the radius is the string (or rod) of the first position: its label sits beside it, not on a second line
    // on a string whose angle is not marked, on its side away from the angle mark; with one position, on that
    // string, on the side away from its angle mark and its force labels
    const unmarked = positions.length > 1 ? positions.find((position) => position.angleLabel === undefined) : undefined;
    const along = pageAngle((unmarked ?? positions[0]).angle);
    const [mx, my] = pointAt(cx, cy, r * (leaves === null ? 0.3 : 0.65), along);
    const [lx, ly] = pointAt(mx, my, radiusLabel.length > 3 ? 46 : 34, along + (unmarked === undefined || leaves !== null ? 90 : -90));
    parts.push(`<g class="radius" data-radius="${esc(radiusLabel)}"><text class="svg-t small" x="${fmt(lx)}" y="${fmt(ly + 8)}" text-anchor="middle">${label(radiusLabel)}</text></g>`);
  } else if (radiusLabel !== null) {
    const [sx, sy] = pointAt(cx, cy, r, 215);
    // below and right of the radius, or above and left of it where a dashed downward vertical is drawn from O
    const hasVertical = angleFrom !== 'up' && positions.some((position) => position.angleLabel !== undefined);
    const [dx, dy, anchor] = hasVertical ? [-6, -12, 'end'] : [6, 26, 'start'];
    parts.push(`<g class="radius" data-radius="${esc(radiusLabel)}"><line class="axis" x1="${cx}" y1="${cy}" x2="${fmt(sx)}" y2="${fmt(sy)}"/><text class="svg-t small" x="${fmt((cx + sx) / 2 + dx)}" y="${fmt((cy + sy) / 2 + dy)}" text-anchor="${anchor}">${label(radiusLabel)}</text></g>`);
  }
  if (levels !== null) {
    const [, fromY] = at(levels.from);
    const [, toY] = at(levels.to);
    const lineX = cx - r - 46;
    for (const [angle, y] of [[levels.from, fromY], [levels.to, toY]]) {
      const [px] = at(angle);
      parts.push(`<line class="guide" data-level="${angle}" x1="${fmt(lineX - 12)}" y1="${fmt(y)}" x2="${fmt(px)}" y2="${fmt(y)}"/>`);
    }
    const ticks = [fromY, toY].map((y) => `<line class="tick" x1="${fmt(lineX - 8)}" y1="${fmt(y)}" x2="${fmt(lineX + 8)}" y2="${fmt(y)}"/>`).join('');
    parts.push(`<g class="dimension" data-dimension="height" data-label="${esc(levels.label)}"><line class="tick" x1="${fmt(lineX)}" y1="${fmt(fromY)}" x2="${fmt(lineX)}" y2="${fmt(toY)}"/>${ticks}`
      + `<text class="svg-t small" x="${fmt(lineX - 14)}" y="${fmt((fromY + toY) / 2 + 8)}" text-anchor="end">${label(levels.label)}</text></g>`);
  }
  const kinds = new Set();
  for (const position of positions) {
    const radial = pageAngle(position.angle);
    const [px, py] = at(position.angle);
    const group = [];
    if (support === 'string') group.push(`<line class="string" data-support="string" x1="${cx}" y1="${cy}" x2="${fmt(px)}" y2="${fmt(py)}"/>`);
    if (support === 'rod') group.push(`<line class="ground" data-support="rod" x1="${cx}" y1="${cy}" x2="${fmt(px)}" y2="${fmt(py)}"/>`);
    if (position.angleLabel !== undefined) {
      const vertical = angleFrom === 'up' ? 90 : -90;
      const [downX, downY] = pointAt(cx, cy, r * 0.6, vertical);
      group.push(`<line class="guide" data-line="${angleFrom === 'up' ? 'upward' : 'downward'}-vertical" x1="${cx}" y1="${cy}" x2="${fmt(downX)}" y2="${fmt(downY)}"/>`);
      if (support !== 'string' && support !== 'rod') group.push(`<line class="axis" x1="${cx}" y1="${cy}" x2="${fmt(px)}" y2="${fmt(py)}"/>`);
      if (angleFrom === 'up' ? position.angle < 180 : position.angle > 0) group.push(angleFrom === 'up' ? angleMarkSvg(cx, cy, 44, radial, 90, position.angleLabel, 'theta') : angleMarkSvg(cx, cy, 44, -90, radial, position.angleLabel, 'theta'));
    }
    group.push(`<circle class="body-particle" cx="${fmt(px)}" cy="${fmt(py)}" r="10" data-point="particle"/>`);
    if (position.label !== undefined) {
      const [lx, ly] = pointAt(px, py, 36, radial - 40);
      group.push(`<text class="svg-t" x="${fmt(lx)}" y="${fmt(ly + 8)}" text-anchor="middle">${label(position.label)}</text>`);
    }
    if (position.speedLabel !== undefined) {
      const tangent = position.angle + (motion === 'clockwise' ? 180 : 0); // anticlockwise motion: the radius's page angle plus 90
      const [x0, y0] = pointAt(px, py, 14, tangent);
      const [x1, y1] = pointAt(px, py, 14 + VERTICAL_VELOCITY, tangent);
      const [tx, ty] = pointAt(x1, y1, 22, radial);
      group.push(arrowSvg(x0, y0, x1, y1, { kind: 'velocity', data: ` data-kind="velocity" data-direction="tangent" data-velocity="${esc(position.speedLabel)}"` })
        + `<text class="svg-t alt" x="${fmt(tx)}" y="${fmt(ty + 8)}" text-anchor="middle">${label(position.speedLabel)}</text>`);
      kinds.add('velocity');
    }
    const forces = (position.forces ?? []).map((force) => ({ ...force, direction: force.along === 'weight' ? -90 : force.along === 'centre' ? radial + 180 : radial }));
    forces.forEach((force, index) => {
      const near = forces.find((other, otherIndex) => otherIndex !== index && Math.abs(((other.direction - force.direction + 540) % 360) - 180) < 30);
      const side = near === undefined ? 0 : (forces.indexOf(near) > index ? -1 : 1) * 12;
      const [ox, oy] = pointAt(px, py, side, force.direction + 90);
      const [x0, y0] = pointAt(ox, oy, 13, force.direction);
      const [x1, y1] = pointAt(ox, oy, 13 + VERTICAL_FORCE, force.direction);
      // the label sits beside the arrow, two thirds of the way along it (beyond the tip it could land on O)
      const [ax, ay] = pointAt(ox, oy, 13 + VERTICAL_FORCE * 0.65, force.direction);
      const [lx, ly] = pointAt(ax, ay, 30, force.direction + (side < 0 ? -90 : 90));
      // inside a hoop or bowl, upper right, the words beside the weight would sit on the rim: they go below its tip
      const onRim = support === 'inside' && force.along === 'weight' && Math.cos((radial * Math.PI) / 180) > 0.7 && Math.sin((radial * Math.PI) / 180) > 0;
      const [wordsX, wordsY] = onRim ? [x1, y1 + 28] : [lx, ly + 8];
      group.push(arrowSvg(x0, y0, x1, y1, { kind: 'force', data: ` data-kind="force" data-force="${esc(force.label)}" data-along="${force.along}"` })
        + `<text class="svg-t alt" x="${fmt(wordsX)}" y="${fmt(wordsY)}" text-anchor="middle">${label(force.label)}</text>`);
      kinds.add('force');
    });
    const speedData = position.speedLabel === undefined ? '' : ` data-speed="${esc(position.speedLabel)}"`;
    parts.push(`<g class="vertical-position" data-angle="${num(position.angle)}"${position.label === undefined ? '' : ` data-label="${esc(position.label)}"`}${speedData}>${group.join('')}</g>`);
  }
  if (leaves !== null) {
    // In drawing units with g = 1, the speed squared on leaving is -r cos(angle); the path is the projectile from there.
    const [sx, sy] = at(leaves);
    const speed = Math.sqrt(-r * Math.cos((leaves * Math.PI) / 180));
    const direction = ((leaves + (motion === 'clockwise' ? 180 : 0)) * Math.PI) / 180;
    const [vx, vy] = [speed * Math.cos(direction), speed * Math.sin(direction)];
    const points = [[sx, sy]];
    for (let step = 1; step <= 400; step += 1) {
      const time = step * 0.25;
      const [x, y] = [sx + vx * time, sy - (vy * time - 0.5 * time * time)];
      if (x < 20 || x > WIDTH - 20 || y > VERTICAL_HEIGHT - 50) break;
      points.push([x, y]);
      if (support !== 'outside' && step > 4 && Math.hypot(x - cx, y - cy) >= r) break;
    }
    parts.push(`<path class="guide" data-path="after-leaving" stroke-dasharray="8 6" fill="none" d="${points.map(([x, y], i) => `${i ? 'L' : 'M'}${fmt(x)} ${fmt(y)}`).join(' ')}"/>`);
  }
  if (kinds.size > 0) parts.push(keySvg([...kinds], VERTICAL_HEIGHT - 16));
  const levelData = levels === null ? '' : ` data-levels="${num(levels.from)},${num(levels.to)}"`;
  const extraData = `${motion === 'clockwise' ? ' data-motion="clockwise"' : ''}${leaves === null ? '' : ` data-leaves="${num(leaves)}"`}`;
  return wrap('verticalCircle', { id, title, desc }, WIDTH, VERTICAL_HEIGHT, parts.join(''), ` data-support="${support}" data-positions="${positions.map((position) => num(position.angle)).join(',')}"${levelData}${extraData}`);
}

// ---------- verticalOutcomes ----------

const OUTCOME_PANEL_WIDTH = 240;
const OUTCOME_CENTRE_Y = 110;
const OUTCOME_RADIUS = 90;
const OUTCOME_HEIGHT = 292;
const OUTCOMES = Object.freeze(['oscillates', 'slack', 'round']);
const OUTCOME_SWING = 70; // degrees either side of the lowest point reached by the swinging particle
const OUTCOME_SLACK_ANGLE = 122; // degrees from the downward vertical at which the drawn string goes slack

/**
 * The three things that can happen to a particle on a string in a vertical circle, side by side in three panels of
 * ONE picture (lesson 6 of "Complete circles and leaving the circle"): it swings to and fro below the level of O,
 * the string goes slack above that level and the particle follows a projectile path, or it goes all the way round.
 * Each panel is a dashed circle with its centre O and a dashed line through O (the level of O), the path the particle
 * really follows drawn solid, and for 'slack' the projectile path drawn dashed from the leaving point (speed squared
 * is minus r cos(angle) in units where g is 1, the same as verticalCircle). Every label is the text it is given.
 *
 * panels: exactly three, [{ outcome, name, caption }]: outcome is 'oscillates', 'slack' or 'round'; name is the
 *         words under the circle ("Swings to and fro"); caption is the condition on the launch speed ("u^2 <= 2gr").
 */
export function verticalOutcomes({ panels, id, title, desc }) {
  requireMeta('verticalOutcomes', { id, title, desc });
  if (!Array.isArray(panels) || panels.length !== 3) throw new Error('verticalOutcomes: give exactly three panels');
  const seen = new Set();
  for (const panel of panels) {
    if (!OUTCOMES.includes(panel.outcome)) throw new Error(`verticalOutcomes: an outcome is one of ${OUTCOMES.join(', ')}, not "${panel.outcome}"`);
    if (seen.has(panel.outcome)) throw new Error(`verticalOutcomes: two panels are both "${panel.outcome}"`);
    seen.add(panel.outcome);
    requireLabel('verticalOutcomes', 'a name', panel.name);
    requireLabel('verticalOutcomes', 'a caption', panel.caption);
  }
  const [cy, r] = [OUTCOME_CENTRE_Y, OUTCOME_RADIUS];
  const arcPath = (cx, from, to) => {
    const [x0, y0] = pointAt(cx, cy, r, from);
    const [x1, y1] = pointAt(cx, cy, r, to);
    return `M ${fmt(x0)} ${fmt(y0)} A ${r} ${r} 0 0 0 ${fmt(x1)} ${fmt(y1)}`;
  };
  const dot = (cx, angleFromDown) => {
    const [px, py] = pointAt(cx, cy, r, angleFromDown - 90);
    return `<circle class="body-particle" cx="${fmt(px)}" cy="${fmt(py)}" r="7" data-point="particle"/>`;
  };
  const stringTo = (cx, angleFromDown) => {
    const [px, py] = pointAt(cx, cy, r, angleFromDown - 90);
    return `<line class="string" data-support="string" x1="${cx}" y1="${cy}" x2="${fmt(px)}" y2="${fmt(py)}"/>`;
  };
  const parts = panels.map((panel, index) => {
    const cx = OUTCOME_PANEL_WIDTH * index + OUTCOME_PANEL_WIDTH / 2;
    const body = [
      `<line class="guide" data-level="centre" x1="${cx - r - 10}" y1="${cy}" x2="${cx + r + 10}" y2="${cy}"/>`,
      `<circle class="angle-mark" cx="${cx}" cy="${cy}" r="${r}" stroke-dasharray="3 9" data-circle="path"/>`,
      `<circle class="body-particle" cx="${cx}" cy="${cy}" r="4" data-point="centre"/><text class="svg-t small" x="${panel.outcome === 'slack' ? cx - 9 : cx + 9}" y="${cy - 8}" text-anchor="${panel.outcome === 'slack' ? 'end' : 'start'}">O</text>`,
    ];
    if (panel.outcome === 'oscillates') {
      body.push(`<path class="axis" data-path="swing" fill="none" d="${arcPath(cx, -90 - OUTCOME_SWING, -90 + OUTCOME_SWING)}"/>`, stringTo(cx, OUTCOME_SWING), dot(cx, OUTCOME_SWING), dot(cx, -OUTCOME_SWING));
    } else if (panel.outcome === 'round') {
      body.push(`<circle class="axis" data-path="all-the-way-round" cx="${cx}" cy="${cy}" r="${r}" fill="none"/>`, stringTo(cx, 180), dot(cx, 180));
    } else {
      body.push(`<path class="axis" data-path="travelled" fill="none" d="${arcPath(cx, -90, OUTCOME_SLACK_ANGLE - 90)}"/>`);
      const [sx, sy] = pointAt(cx, cy, r, OUTCOME_SLACK_ANGLE - 90);
      const speed = Math.sqrt(-r * Math.cos((OUTCOME_SLACK_ANGLE * Math.PI) / 180));
      const direction = ((OUTCOME_SLACK_ANGLE) * Math.PI) / 180;
      const [vx, vy] = [speed * Math.cos(direction), speed * Math.sin(direction)];
      const points = [[sx, sy]];
      for (let step = 1; step <= 400; step += 1) {
        const time = step * 0.1;
        const [x, y] = [sx + vx * time, sy - (vy * time - 0.5 * time * time)];
        points.push([x, y]);
        if (step > 8 && Math.hypot(x - cx, y - cy) >= r) break;
      }
      body.push(`<path class="guide" data-path="after-leaving" stroke-dasharray="8 6" fill="none" d="${points.map(([x, y], i) => `${i ? 'L' : 'M'}${fmt(x)} ${fmt(y)}`).join(' ')}"/>`, stringTo(cx, OUTCOME_SLACK_ANGLE), dot(cx, OUTCOME_SLACK_ANGLE));
    }
    body.push(`<text class="svg-t small" x="${cx}" y="${cy + r + 30}" text-anchor="middle">${label(panel.name)}</text>`);
    body.push(`<text class="svg-t small" x="${cx}" y="${cy + r + 72}" text-anchor="middle">${label(panel.caption)}</text>`);
    return `<g class="outcome-panel" data-outcome="${panel.outcome}" data-caption="${esc(panel.caption)}">${body.join('')}</g>`;
  });
  return wrap('verticalOutcomes', { id, title, desc }, WIDTH, OUTCOME_HEIGHT, parts.join(''), ` data-outcomes="${panels.map((panel) => panel.outcome).join(',')}"`);
}

// ---------- referenceCircle ----------

const REFERENCE_CENTRE_X = 360;
const REFERENCE_CENTRE_Y = 250;
const REFERENCE_RADIUS = 160;
const REFERENCE_ARROW = 74; // the length of the point's velocity and acceleration arrows
const REFERENCE_HEIGHT_PLAIN = 470;
const REFERENCE_HEIGHT_KEY = 512;

/**
 * A point going round a circle at a steady angular speed and its shadow on the horizontal diameter
 * (docs/further-mechanics-plan.md, section 5 E3), for the simple harmonic motion page. The diameter is the line the
 * shadow moves on, from -a to a, with the centre O; the dashed circle has the amplitude as its radius.
 *
 * points:     one or two points on the circle: [{ angle, label?, shadowLabel? }]. `angle` is in degrees, anticlockwise
 *             from the right-hand end of the diameter (-180 < angle <= 180), so the shadow is at a cos(angle). Each
 *             point has a dotted guide line straight to its shadow; `shadowLabel` names the shadow's position.
 * amplitudeLabel: the label on the radius to the first point (default "a").
 * endLabels:  the labels at the two ends of the diameter, [left, right] (default ["-a", "a"]).
 * angleLabel: marks the angle from the right-hand end of the diameter to the first point (null: not marked).
 * sweep:      null, or { label }: needs two points; an arc from the first point's radius to the second's, the way the
 *             point turns (anticlockwise), with the label: the angle turned between the two shadows' positions.
 * arrows:     null, or { velocity?, acceleration?, shadow? }, labels for arrows at the FIRST point: its velocity along
 *             the tangent (dashed), its acceleration towards O (dotted, double head) and the shadow's acceleration
 *             along the diameter towards O (dotted), drawn in proportion to the cosine of the angle, so its length is
 *             the horizontal part of the point's acceleration. A key names the arrow styles drawn.
 */
export function referenceCircle({ points, amplitudeLabel = 'a', endLabels = ['-a', 'a'], angleLabel = null, sweep = null, arrows = null, id, title, desc }) {
  requireMeta('referenceCircle', { id, title, desc });
  requireLabel('referenceCircle', 'the radius', amplitudeLabel);
  if (!Array.isArray(endLabels) || endLabels.length !== 2) throw new Error('referenceCircle: give endLabels as [left, right]');
  endLabels.forEach((text) => requireLabel('referenceCircle', 'an end of the diameter', text));
  if (angleLabel !== null) requireLabel('referenceCircle', 'the angle', angleLabel);
  if (!Array.isArray(points) || points.length < 1 || points.length > 2) throw new Error('referenceCircle: give one or two points');
  for (const point of points) {
    requireNumbers('referenceCircle', { angle: point.angle });
    if (!(point.angle > -180 && point.angle <= 180)) throw new Error(`referenceCircle: an angle is more than -180 and at most 180 degrees, not ${point.angle}`);
    for (const key of ['label', 'shadowLabel']) if (point[key] !== undefined) requireLabel('referenceCircle', key, point[key]);
  }
  if (points.length === 2 && points[0].angle === points[1].angle) throw new Error('referenceCircle: the two points are at the same angle');
  if (sweep !== null) {
    if (points.length !== 2) throw new Error('referenceCircle: a sweep joins two points');
    requireLabel('referenceCircle', 'the sweep', sweep.label);
  }
  if (arrows !== null) {
    for (const key of Object.keys(arrows)) {
      if (!['velocity', 'acceleration', 'shadow'].includes(key)) throw new Error(`referenceCircle: arrows are velocity, acceleration and shadow, not "${key}"`);
      requireLabel('referenceCircle', `the ${key} arrow`, arrows[key]);
    }
    if (arrows.shadow !== undefined && Math.abs(Math.cos((points[0].angle * Math.PI) / 180)) < 0.35) throw new Error('referenceCircle: the shadow\'s acceleration is too short to draw this near the top or bottom; choose another angle');
  }

  const [cx, cy, r] = [REFERENCE_CENTRE_X, REFERENCE_CENTRE_Y, REFERENCE_RADIUS];
  const at = (angle) => pointAt(cx, cy, r, angle);
  const parts = [
    `<circle class="angle-mark" cx="${cx}" cy="${cy}" r="${r}" stroke-dasharray="3 9" data-circle="reference"/>`,
    `<line class="axis" data-line="diameter" x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}"/>`,
    `<line class="tick" x1="${cx - r}" y1="${cy - 8}" x2="${cx - r}" y2="${cy + 8}"/><line class="tick" x1="${cx + r}" y1="${cy - 8}" x2="${cx + r}" y2="${cy + 8}"/>`,
    `<text class="svg-t small" data-end="left" x="${cx - r - 14}" y="${cy + 8}" text-anchor="end">${label(endLabels[0])}</text>`,
    `<text class="svg-t small" data-end="right" x="${cx + r + 14}" y="${cy + 8}" text-anchor="start">${label(endLabels[1])}</text>`,
    `<circle class="body-particle" cx="${cx}" cy="${cy}" r="4" data-point="centre"/><text class="svg-t small" x="${cx - 10}" y="${points.some((point) => Math.cos((point.angle * Math.PI) / 180) < 0 && Math.sin((point.angle * Math.PI) / 180) < 0) ? cy - 10 : cy + 30}" text-anchor="end">O</text>`,
  ];
  // the radius to the first point, labelled at its middle on the side away from the diameter's nearer half
  const first = points[0];
  const [fx, fy] = at(first.angle);
  const [mx, my] = pointAt(cx, cy, r * 0.8, first.angle);
  const [lx, ly] = pointAt(mx, my, 26, first.angle + (first.angle >= 0 ? 90 : -90));
  // Where that place is on the upright dashed line to the shadow, the radius has no words: the ends of the diameter already
  // give it, and on the other side of the radius, between the two radii, it would read as the angle turned.
  const radiusWords = Math.abs(lx - fx) < 30 ? '' : `<text class="svg-t small" x="${fmt(lx)}" y="${fmt(ly + 8)}" text-anchor="middle">${label(amplitudeLabel)}</text>`;
  parts.push(`<g class="radius" data-radius="${esc(amplitudeLabel)}"><line class="axis" x1="${cx}" y1="${cy}" x2="${fmt(fx)}" y2="${fmt(fy)}"/>${radiusWords}</g>`);
  if (points.length === 2) {
    const [sx, sy] = at(points[1].angle);
    parts.push(`<line class="axis" data-line="second-radius" x1="${cx}" y1="${cy}" x2="${fmt(sx)}" y2="${fmt(sy)}"/>`);
  }
  if (angleLabel !== null) parts.push(angleMarkSvg(cx, cy, 40, Math.min(0, first.angle), Math.max(0, first.angle), angleLabel, 'angle'));
  if (sweep !== null) {
    const from = points[0].angle;
    const to = points[1].angle > from ? points[1].angle : points[1].angle + 360;
    const [x0, y0] = pointAt(cx, cy, 64, from);
    const [x1, y1] = pointAt(cx, cy, 64, to);
    const [tx, ty] = pointAt(cx, cy, r + 34 + 40 * Math.abs(Math.cos(((from + to) / 2) * (Math.PI / 180))), (from + to) / 2); // outside the circle, clear of the radius labels
    parts.push(`<g class="angle" data-angle-mark="sweep" data-sweep="${num(to - from)}"><path class="angle-mark" d="M ${fmt(x0)} ${fmt(y0)} A 64 64 0 ${to - from > 180 ? 1 : 0} 0 ${fmt(x1)} ${fmt(y1)}"/>`
      + `<text class="svg-t small" x="${fmt(tx)}" y="${fmt(ty + 8)}" text-anchor="middle">${label(sweep.label)}</text></g>`);
  }
  points.forEach((point, index) => {
    const [px, py] = at(point.angle);
    const above = py < cy - 1;
    const group = [`<line class="guide" data-line="to-shadow" x1="${fmt(px)}" y1="${fmt(py)}" x2="${fmt(px)}" y2="${cy}"/>`,
      `<circle class="body-particle" cx="${fmt(px)}" cy="${fmt(py)}" r="9" data-point="on-circle"/>`,
      `<circle class="body-particle" cx="${fmt(px)}" cy="${cy}" r="7" data-point="shadow"/>`];
    if (point.label !== undefined) {
      const [tx, ty] = pointAt(px, py, 30, point.angle);
      group.push(`<text class="svg-t" x="${fmt(tx)}" y="${fmt(ty + 8)}" text-anchor="${Math.cos((point.angle * Math.PI) / 180) > 0.3 ? 'start' : Math.cos((point.angle * Math.PI) / 180) < -0.3 ? 'end' : 'middle'}">${label(point.label)}</text>`);
    }
    if (point.shadowLabel !== undefined) {
      // below the diameter for a point above it, and above for a point below, so the guide line never crosses it
      group.push(`<text class="svg-t small" data-shadow-label="${esc(point.shadowLabel)}" x="${fmt(px)}" y="${above ? cy + 32 : cy - 14}" text-anchor="middle">${label(point.shadowLabel)}</text>`);
    }
    parts.push(`<g class="reference-point" data-index="${index}" data-angle="${num(point.angle)}" data-shadow="${num(Math.cos((point.angle * Math.PI) / 180))}">${group.join('')}</g>`);
  });
  const kinds = [];
  if (arrows !== null) {
    const [px, py] = at(first.angle);
    if (arrows.velocity !== undefined) {
      const [x0, y0] = pointAt(px, py, 12, first.angle + 90);
      const [x1, y1] = pointAt(px, py, 12 + REFERENCE_ARROW, first.angle + 90);
      parts.push(arrowSvg(x0, y0, x1, y1, { kind: 'velocity', data: ` data-kind="velocity" data-velocity="${esc(arrows.velocity)}"` }) + labelBeyond(x1, y1, first.angle + 90, arrows.velocity, { cls: 'alt' }));
      kinds.push('velocity');
    }
    if (arrows.acceleration !== undefined) {
      const [x0, y0] = pointAt(px, py, 12, first.angle + 180);
      const [x1, y1] = pointAt(px, py, 12 + REFERENCE_ARROW, first.angle + 180);
      const [tx, ty] = pointAt(x1, y1, 24, first.angle + (first.angle >= 0 ? 90 : -90));
      parts.push(arrowSvg(x0, y0, x1, y1, { kind: 'acceleration', data: ` data-kind="acceleration" data-of="point" data-acceleration="${esc(arrows.acceleration)}"` })
        + `<text class="svg-t alt" x="${fmt(tx)}" y="${fmt(ty + 8)}" text-anchor="middle">${label(arrows.acceleration)}</text>`);
      kinds.push('acceleration');
    }
    if (arrows.shadow !== undefined) {
      const cosine = Math.cos((first.angle * Math.PI) / 180);
      const towards = cosine > 0 ? -1 : 1;
      const length = REFERENCE_ARROW * Math.abs(cosine) + 12;
      const y = first.angle >= 0 ? cy + 66 : cy - 46; // clear of the O label, which is larger on a phone
      parts.push(arrowSvg(px, y, px + towards * length, y, { kind: 'acceleration', data: ` data-kind="acceleration" data-of="shadow" data-acceleration="${esc(arrows.shadow)}"` })
        + `<text class="svg-t alt" x="${fmt(px + towards * length + towards * 12)}" y="${fmt(y + 8)}" text-anchor="${towards < 0 ? 'end' : 'start'}">${label(arrows.shadow)}</text>`);
      if (!kinds.includes('acceleration')) kinds.push('acceleration');
    }
  }
  if (kinds.length > 0) parts.push(keySvg(kinds, REFERENCE_HEIGHT_KEY - 16));
  const sweepData = sweep === null ? '' : ` data-sweep-label="${esc(sweep.label)}"`;
  return wrap('referenceCircle', { id, title, desc }, WIDTH, kinds.length > 0 ? REFERENCE_HEIGHT_KEY : REFERENCE_HEIGHT_PLAIN, parts.join(''), ` data-angles="${points.map((point) => num(point.angle)).join(',')}"${sweepData}`);
}

// ---------- obliqueImpact ----------

const OBLIQUE_KINDS = Object.freeze(['surface', 'corner', 'spheres']);
const OBLIQUE_APPROACH_LENGTH = 230;
const OBLIQUE_REBOUND_LENGTH = 190;
const OBLIQUE_GAP = 30; // the arrows stop this far from the centre of the ball
const OBLIQUE_BALL_RADIUS = 14;
const OBLIQUE_ARC_RADIUS = 46;
const OBLIQUE_MARGIN = 40;

/** Turn a point of the figure's own frame (surface along x, y down) clockwise by `degrees` about `centre`. */
function turnClockwise([x, y], [cx, cy], degrees) {
  const angle = (degrees * Math.PI) / 180;
  const [dx, dy] = [x - cx, y - cy];
  return [cx + dx * Math.cos(angle) - dy * Math.sin(angle), cy + dx * Math.sin(angle) + dy * Math.cos(angle)];
}

/** The box a label at [x, y] with `anchor` fills (drawing units, at its largest on a phone). */
function obliqueLabelBox(x, y, anchor, text) {
  const width = String(text).replace(/[\^_]/g, '').length * 17;
  const left = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
  return [left, y - 26, left + width, y + 8];
}

function requireObliqueAngle(what, angle) {
  requireNumbers('obliqueImpact', { [what]: angle });
  if (!(angle > 0 && angle < 90)) throw new Error(`obliqueImpact: ${what} is between 0 and 90 degrees (measured from the surface), not ${angle}`);
}

/**
 * A ball meeting a smooth surface at an angle (docs/further-mechanics-plan.md, section 5 E3), for the oblique impact
 * page. Velocities are dashed arrows (the A-level Mechanics standard); their DIRECTIONS are drawn from the data, their
 * lengths are not to scale. Every angle is measured from the surface (the page's one convention).
 *
 * kind 'surface': one impact. The surface is a hatched line with the ball on it at the point of impact.
 *   approach:   { angle, label, angleLabel?, components? }: the angle in degrees (0 to 90) between the path before
 *               and the surface, the text on the arrow, the text on the angle (null or left out: not marked) and the
 *               component labels [along, perpendicular] (left out: no components drawn). Components are thin dashed
 *               legs of a right-angled triangle on the arrow; a leg whose label is null is drawn unlabelled.
 *   rebound:    null, or the same for the path after (the angle between it and the surface).
 *   slope:      degrees (0 to 60): the surface falls to the right at this angle to the horizontal, with a dashed
 *               horizontal line at its lower end. 0 (the default) is a level floor.
 *   slopeLabel: the text on the slope's angle (needs a slope), or null.
 * kind 'corner': a ball seen from above, meeting two smooth cushions at right angles: the lower one first, then the
 *   right-hand one. approach is { angle, label, angleLabel? } (the angle with the lower cushion); restitution is
 *   [e1, e2], the coefficient at each cushion (each 0 to 1), from which the two later directions are drawn;
 *   afterLabels is [after the first, after the second].
 * kind 'spheres': two smooth spheres at the moment they touch (oblique-impact-spheres), seen from above, with the line of
 *   centres dashed through both centres, in a "Before" row and (optionally) an "Immediately after" row beneath it.
 *   spheres:    [first, second], each { label, mass, before, after? }. The first is on the left, the second on the
 *               right, and the line of centres runs from the first to the second. before and after are null (at
 *               rest) or { angle, label, angleLabel? }: angle is the direction of the velocity in degrees,
 *               anticlockwise from the line of centres pointing from the first sphere to the second (more than -180,
 *               at most 180); angleLabel marks the angle between the path and the line of centres. Leave after out
 *               on both spheres to draw the Before row only. A velocity before ends at its sphere; a velocity after
 *               starts from it. approach is not used.
 */
export function obliqueImpact({ kind = 'surface', approach, rebound = null, slope = 0, slopeLabel = null, restitution = null, afterLabels = null, spheres = null, slopeLabelBelow = false, id, title, desc }) {
  requireMeta('obliqueImpact', { id, title, desc });
  if (!OBLIQUE_KINDS.includes(kind)) throw new Error(`obliqueImpact: kind is ${OBLIQUE_KINDS.join(', ').replace(/, (?=[^,]*$)/, ' or ')}, not "${kind}"`);
  if (kind === 'spheres') return obliqueSpheres({ spheres, id, title, desc });
  if (!approach) throw new Error('obliqueImpact: needs the approach');
  requireObliqueAngle('the approach angle', approach.angle);
  requireLabel('obliqueImpact', 'the approach', approach.label);
  if (approach.angleLabel != null) requireLabel('obliqueImpact', 'the approach angle', approach.angleLabel);
  return kind === 'surface'
    ? obliqueSurface({ approach, rebound, slope, slopeLabel, slopeLabelBelow, id, title, desc })
    : obliqueCorner({ approach, restitution, afterLabels, id, title, desc });
}

/** The figure's parts, placed in its own frame, then shifted so the whole drawing (labels included) fits with a margin. */
function obliqueFrame(items) {
  const boxes = items.map((item) => item.box);
  const [left, top] = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1]))];
  const [right, bottom] = [Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))];
  const width = Math.max(WIDTH, right - left + 2 * OBLIQUE_MARGIN);
  const dx = (width - (right - left)) / 2 - left;
  const dy = OBLIQUE_MARGIN - top;
  return { width, height: bottom - top + 2 * OBLIQUE_MARGIN, svg: items.map((item) => item.draw(dx, dy)).join('') };
}

const pointBox = ([x, y], pad = 0) => [x - pad, y - pad, x + pad, y + pad];

function textItem(x, y, anchor, text, cls = 'small', data = '') {
  return { box: obliqueLabelBox(x, y, anchor, text), draw: (dx, dy) => `<text class="svg-t ${cls}"${data} x="${fmt(x + dx)}" y="${fmt(y + dy)}" text-anchor="${anchor}">${label(text)}</text>` };
}

function obliqueSurface({ approach, rebound, slope, slopeLabel, slopeLabelBelow, id, title, desc }) {
  if (rebound !== null) {
    requireObliqueAngle('the rebound angle', rebound.angle);
    requireLabel('obliqueImpact', 'the rebound', rebound.label);
    if (rebound.angleLabel != null) requireLabel('obliqueImpact', 'the rebound angle', rebound.angleLabel);
  }
  requireNumbers('obliqueImpact', { slope });
  if (slope < 0 || slope > 60) throw new Error(`obliqueImpact: slope is 0 to 60 degrees, not ${slope}`);
  if (slopeLabel !== null && slope === 0) throw new Error('obliqueImpact: a slopeLabel needs a slope');
  for (const [name, path] of [['approach', approach], ['rebound', rebound]]) {
    if (!path?.components) continue;
    if (!Array.isArray(path.components) || path.components.length !== 2) throw new Error(`obliqueImpact: the ${name} components are [along, perpendicular]`);
    for (const text of path.components) if (text !== null) requireLabel('obliqueImpact', `a ${name} component`, text);
  }

  // the figure's own frame: the surface along x through the impact point P, y down, the ball above it
  const P = [360, 300];
  const turn = (point) => turnClockwise(point, P, slope);
  const C = [P[0], P[1] - OBLIQUE_BALL_RADIUS];
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const inward = [Math.cos(rad(approach.angle)), Math.sin(rad(approach.angle))]; // moving right and down
  const tail = [C[0] - (OBLIQUE_APPROACH_LENGTH + OBLIQUE_GAP) * inward[0], C[1] - (OBLIQUE_APPROACH_LENGTH + OBLIQUE_GAP) * inward[1]];
  const tip = [C[0] - OBLIQUE_GAP * inward[0], C[1] - OBLIQUE_GAP * inward[1]];
  const items = [];
  const surfaceEnds = [[P[0] - 300, P[1]], [P[0] + 300, P[1]]].map(turn);
  items.push({
    box: [Math.min(surfaceEnds[0][0], surfaceEnds[1][0]), Math.min(surfaceEnds[0][1], surfaceEnds[1][1]), Math.max(surfaceEnds[0][0], surfaceEnds[1][0]), Math.max(surfaceEnds[0][1], surfaceEnds[1][1]) + 22],
    draw: (dx, dy) => {
      const hatch = [];
      for (let x = P[0] - 290; x <= P[0] + 290; x += 22) {
        const [a, b] = [turn([x, P[1] + 3]), turn([x - 14, P[1] + 17])];
        hatch.push(`<line class="ground-hatch" x1="${fmt(a[0] + dx)}" y1="${fmt(a[1] + dy)}" x2="${fmt(b[0] + dx)}" y2="${fmt(b[1] + dy)}"/>`);
      }
      return `<g class="surface" data-surface="smooth"><line class="ground" x1="${fmt(surfaceEnds[0][0] + dx)}" y1="${fmt(surfaceEnds[0][1] + dy)}" x2="${fmt(surfaceEnds[1][0] + dx)}" y2="${fmt(surfaceEnds[1][1] + dy)}"/>${hatch.join('')}</g>`;
    },
  });
  if (slope > 0) {
    const low = surfaceEnds[1];
    const baseEnd = [low[0] - 260, low[1]];
    items.push({ box: [baseEnd[0], low[1] - 2, low[0], low[1] + 2], draw: (dx, dy) => `<line class="guide" data-horizontal="true" stroke-dasharray="8 8" x1="${fmt(low[0] + dx)}" y1="${fmt(low[1] + dy)}" x2="${fmt(baseEnd[0] + dx)}" y2="${fmt(baseEnd[1] + dy)}"/>` });
    if (slopeLabel !== null) {
      // below the horizontal line when the wedge is too thin to hold the words clear of the surface's hatching
      const [labelX, labelY] = slopeLabelBelow ? [low[0] - 110, low[1] + 24] : pointAt(low[0], low[1], 150, 180 - slope / 2);
      items.push({ box: [low[0] - 110, low[1] - 110, low[0], low[1] + 2], draw: (dx, dy) => `<path class="angle-mark" d="M ${fmt(low[0] - 110 + dx)} ${fmt(low[1] + dy)} A 110 110 0 0 1 ${fmt(pointAt(low[0], low[1], 110, 180 - slope)[0] + dx)} ${fmt(pointAt(low[0], low[1], 110, 180 - slope)[1] + dy)}"/>` });
      items.push(textItem(labelX, labelY + 8, 'middle', slopeLabel, 'small', ' data-label-of="slope"'));
    }
  }
  const ball = turn(C);
  items.push({ box: pointBox(ball, OBLIQUE_BALL_RADIUS), draw: (dx, dy) => `<circle class="body-particle" cx="${fmt(ball[0] + dx)}" cy="${fmt(ball[1] + dy)}" r="${OBLIQUE_BALL_RADIUS}"/>` });

  /** One path (approach or rebound): its arrow, its label beyond the far end, its components and its angle with the surface. */
  const drawPath = (name, path, from, to, far, triangleCorner, legLabelPlaces, arc) => {
    const [a, b] = [turn(from), turn(to)];
    items.push({ box: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])], draw: (dx, dy) => arrowSvg(a[0] + dx, a[1] + dy, b[0] + dx, b[1] + dy, { kind: 'velocity', data: ` data-path="${name}" data-angle="${path.angle}" data-label="${esc(path.label)}"` }) });
    const farPoint = turn(far.point);
    items.push(textItem(farPoint[0], farPoint[1], far.anchor, path.label, 'alt', ` data-label-of="${name}"`));
    if (path.components) {

      const legs = [[turn(triangleCorner.along[0]), turn(triangleCorner.along[1]), 'along', path.components[0], legLabelPlaces.along], [turn(triangleCorner.perpendicular[0]), turn(triangleCorner.perpendicular[1]), 'perpendicular', path.components[1], legLabelPlaces.perpendicular]];
      for (const [start, end, leg, text, place] of legs) {
        items.push({ box: [Math.min(start[0], end[0]), Math.min(start[1], end[1]), Math.max(start[0], end[0]), Math.max(start[1], end[1])], draw: (dx, dy) => `<line class="tick" data-component="${leg}" data-of="${name}" stroke-dasharray="6 6" x1="${fmt(start[0] + dx)}" y1="${fmt(start[1] + dy)}" x2="${fmt(end[0] + dx)}" y2="${fmt(end[1] + dy)}"/>` });
        if (text !== null) {
          const [x, y] = turn(place.point);
          items.push(textItem(x, y, place.anchor, text, 'small', ` data-label-of="${name}-${leg}"`));
        }
      }
    }
    if (path.angleLabel != null) {
      const [from2, to2] = arc.map((angle) => angle - slope);
      const [x0, y0] = pointAt(P[0], P[1], OBLIQUE_ARC_RADIUS, from2);
      const [x1, y1] = pointAt(P[0], P[1], OBLIQUE_ARC_RADIUS, to2);
      // a rebound drawn with its component triangle has a dashed leg along the surface just above the arc, so its angle
      // label sits close in, below that leg, instead of out on the bisector where the leg would run through it
      const labelRadius = name === 'rebound' && path.components ? OBLIQUE_ARC_RADIUS + 16 : OBLIQUE_ARC_RADIUS + 34;
      const [lx, ly] = pointAt(P[0], P[1], labelRadius, (from2 + to2) / 2);
      items.push({ box: pointBox(P, OBLIQUE_ARC_RADIUS), draw: (dx, dy) => `<path class="angle-mark" data-angle-mark="${name}" d="M ${fmt(x0 + dx)} ${fmt(y0 + dy)} A ${OBLIQUE_ARC_RADIUS} ${OBLIQUE_ARC_RADIUS} 0 0 0 ${fmt(x1 + dx)} ${fmt(y1 + dy)}"/>` });
      items.push(textItem(lx, ly + 8, 'middle', path.angleLabel, 'small', ` data-label-of="${name}-angle"`));
    }
  };

  // the approach: the triangle's legs are along the top (the part along the surface) and down the right (the part into it)
  const approachCorner = [tip[0], tail[1]];
  drawPath('approach', approach, tail, tip,
    { point: [tail[0] - 10, tail[1] - 8], anchor: 'end' },
    { point: approachCorner, along: [tail, approachCorner], perpendicular: [approachCorner, tip] },
    { along: { point: [(tail[0] + approachCorner[0]) / 2, tail[1] - 14], anchor: 'middle' }, perpendicular: { point: [approachCorner[0] + 12, (approachCorner[1] + tip[1]) / 2 + 8], anchor: 'start' } },
    [180 - approach.angle, 180]);
  let data = ` data-kind="surface" data-slope="${slope}" data-approach-angle="${approach.angle}"`;
  if (rebound !== null) {
    const outward = [Math.cos(rad(rebound.angle)), -Math.sin(rad(rebound.angle))];
    const start = [C[0] + OBLIQUE_GAP * outward[0], C[1] + OBLIQUE_GAP * outward[1]];
    const end = [C[0] + (OBLIQUE_REBOUND_LENGTH + OBLIQUE_GAP) * outward[0], C[1] + (OBLIQUE_REBOUND_LENGTH + OBLIQUE_GAP) * outward[1]];
    // the rebound: the triangle's legs are along the bottom (along the surface) and up the right (away from it)
    const reboundCorner = [end[0], start[1]];
    drawPath('rebound', rebound, start, end,
      { point: [end[0] + 12, end[1] - 10], anchor: 'start' },
      { point: reboundCorner, along: [start, reboundCorner], perpendicular: [reboundCorner, end] },
      { along: { point: [reboundCorner[0] - 8, start[1] - 10], anchor: 'end' }, perpendicular: { point: [reboundCorner[0] + 12, (start[1] + end[1]) / 2 + 8], anchor: 'start' } },
      [0, rebound.angle]);
    data += ` data-rebound-angle="${rebound.angle}"`;
  }
  const frame = obliqueFrame(items);
  const keyY = frame.height + 10;
  const key = `<g class="key"><g class="key-item" data-key="velocity">${arrowSvg(40, keyY - 8, 96, keyY - 8, { kind: 'velocity' })}<text class="svg-t small" x="110" y="${keyY}" text-anchor="start">velocity</text></g>${(approach.components || rebound?.components) ? `<g class="key-item" data-key="component"><line class="tick" stroke-dasharray="6 6" x1="260" y1="${keyY - 8}" x2="316" y2="${keyY - 8}"/><text class="svg-t small" x="330" y="${keyY}" text-anchor="start">component</text></g>` : ''}</g>`;
  return wrap('obliqueImpact', { id, title, desc }, frame.width, keyY + 22, frame.svg + key, data);
}

function obliqueCorner({ approach, restitution, afterLabels, id, title, desc }) {
  if (!Array.isArray(restitution) || restitution.length !== 2) throw new Error('obliqueImpact: a corner needs restitution [e1, e2]');
  restitution.forEach((e, index) => {
    requireNumbers('obliqueImpact', { [`e${index + 1}`]: e });
    if (!(e > 0 && e <= 1)) throw new Error(`obliqueImpact: e${index + 1} is more than 0 and at most 1, not ${e}`);
  });
  if (!Array.isArray(afterLabels) || afterLabels.length !== 2) throw new Error('obliqueImpact: a corner needs afterLabels [after the first cushion, after the second]');
  afterLabels.forEach((text) => requireLabel('obliqueImpact', 'a velocity after', text));
  const [e1, e2] = restitution;
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const [c, s] = [Math.cos(rad(approach.angle)), Math.sin(rad(approach.angle))];
  const [lowerY, rightX] = [330, 600];
  const first = [rightX - 220, lowerY];
  const rise = 220 * (e1 * s) / c;
  const second = [rightX, lowerY - rise];
  const start = [first[0] - 230 * c, first[1] - 230 * s];
  const outLength = Math.hypot(e2 * c, e1 * s);
  const leave = [second[0] - 200 * (e2 * c) / outLength, second[1] - 200 * (e1 * s) / outLength];
  const items = [];
  items.push({
    box: [rightX - 420, lowerY - Math.max(rise + 140, 280), rightX + 22, lowerY + 22],
    draw: (dx, dy) => {
      const hatch = [];
      for (let x = rightX - 400; x <= rightX; x += 22) hatch.push(`<line class="ground-hatch" x1="${fmt(x + dx)}" y1="${fmt(lowerY + 3 + dy)}" x2="${fmt(x - 14 + dx)}" y2="${fmt(lowerY + 17 + dy)}"/>`);
      for (let y = lowerY; y >= lowerY - Math.max(rise + 140, 280); y -= 22) hatch.push(`<line class="ground-hatch" x1="${fmt(rightX + 3 + dx)}" y1="${fmt(y + dy)}" x2="${fmt(rightX + 17 + dx)}" y2="${fmt(y - 14 + dy)}"/>`);
      const topY = lowerY - Math.max(rise + 140, 280);
      return `<g class="surface" data-surface="cushions"><line class="ground" data-cushion="first" x1="${fmt(rightX - 410 + dx)}" y1="${fmt(lowerY + dy)}" x2="${fmt(rightX + dx)}" y2="${fmt(lowerY + dy)}"/><line class="ground" data-cushion="second" x1="${fmt(rightX + dx)}" y1="${fmt(lowerY + dy)}" x2="${fmt(rightX + dx)}" y2="${fmt(topY + dy)}"/>${hatch.join('')}</g>`;
    },
  });
  const segments = [[start, first, 'approach', approach.label], [first, second, 'after-first', afterLabels[0]], [second, leave, 'after-second', afterLabels[1]]];
  for (const [from, to, name, text] of segments) {
    items.push({ box: [Math.min(from[0], to[0]), Math.min(from[1], to[1]), Math.max(from[0], to[0]), Math.max(from[1], to[1])], draw: (dx, dy) => arrowSvg(from[0] + dx, from[1] + dy, to[0] + dx, to[1] + dy, { kind: 'velocity', data: ` data-path="${name}"` }) });
  }
  items.push(textItem(start[0] - 10, start[1] - 8, 'end', approach.label, 'alt', ' data-label-of="approach"'));
  items.push(textItem((first[0] + second[0]) / 2 - 14, (first[1] + second[1]) / 2 - 12, 'end', afterLabels[0], 'alt', ' data-label-of="after-first"'));
  items.push(textItem(leave[0] - 10, leave[1] - 8, 'end', afterLabels[1], 'alt', ' data-label-of="after-second"'));
  for (const point of [first, second]) items.push({ box: pointBox(point, 8), draw: (dx, dy) => `<circle class="body-particle" cx="${fmt(point[0] + dx)}" cy="${fmt(point[1] + dy)}" r="7"/>` });
  if (approach.angleLabel != null) {
    const [x0, y0] = pointAt(first[0], first[1], OBLIQUE_ARC_RADIUS, 180 - approach.angle);
    const [lx, ly] = pointAt(first[0], first[1], OBLIQUE_ARC_RADIUS + 34, 180 - approach.angle / 2);
    items.push({ box: pointBox(first, OBLIQUE_ARC_RADIUS), draw: (dx, dy) => `<path class="angle-mark" data-angle-mark="approach" d="M ${fmt(x0 + dx)} ${fmt(y0 + dy)} A ${OBLIQUE_ARC_RADIUS} ${OBLIQUE_ARC_RADIUS} 0 0 0 ${fmt(first[0] - OBLIQUE_ARC_RADIUS + dx)} ${fmt(first[1] + dy)}"/>` });
    items.push(textItem(lx, ly + 8, 'middle', approach.angleLabel, 'small', ' data-label-of="approach-angle"'));
  }
  const frame = obliqueFrame(items);
  const keyY = frame.height + 10;
  const key = `<g class="key"><g class="key-item" data-key="velocity">${arrowSvg(40, keyY - 8, 96, keyY - 8, { kind: 'velocity' })}<text class="svg-t small" x="110" y="${keyY}" text-anchor="start">velocity</text></g></g>`;
  return wrap('obliqueImpact', { id, title, desc }, frame.width, keyY + 22, frame.svg + key, ` data-kind="corner" data-approach-angle="${approach.angle}" data-restitution="${e1},${e2}"`);
}

// ---------- obliqueImpact, kind 'spheres' ----------

const SPHERE_RADIUS = 42;
const SPHERE_ARROW_LENGTH = 110;
const SPHERE_ARROW_GAP = SPHERE_RADIUS + 6; // an arrow stops (or starts) this far from its sphere's centre
const SPHERE_ARC_RADIUS = SPHERE_RADIUS + 20;
const SPHERE_FAR_ARC_RADIUS = 3 * SPHERE_RADIUS + 16; // clear of the other sphere, whose far side is 3 radii away
const SPHERE_ROW_GAP = 24;
const SPHERE_ROWS = Object.freeze([['before', 'Before'], ['after', 'Immediately after']]);

function requireSphereVelocity(what, velocity) {
  if (velocity === null) return;
  if (typeof velocity !== 'object') throw new Error(`obliqueImpact: ${what} is null (at rest) or { angle, label, angleLabel? }`);
  requireNumbers('obliqueImpact', { [`${what} angle`]: velocity.angle });
  if (!(velocity.angle > -180 && velocity.angle <= 180)) throw new Error(`obliqueImpact: ${what} angle is more than -180 and at most 180 degrees, not ${velocity.angle}`);
  requireLabel('obliqueImpact', what, velocity.label);
  if (velocity.angleLabel != null) {
    requireLabel('obliqueImpact', `${what} angle`, velocity.angleLabel);
    if (velocity.angle === 0 || velocity.angle === 180) throw new Error(`obliqueImpact: ${what} is along the line of centres, so it has no angle to mark`);
  }
}

/** The ray (degrees) from a sphere's centre that its arrow is drawn along: behind it before the impact, ahead after. */
const sphereArrowRay = (row, angle) => (row === 'before' ? (angle <= 0 ? angle + 180 : angle - 180) : angle);

function obliqueSpheres({ spheres, id, title, desc }) {
  if (!Array.isArray(spheres) || spheres.length !== 2) throw new Error('obliqueImpact: spheres are [first, second]');
  for (const sphere of spheres) {
    requireLabel('obliqueImpact', 'a sphere', sphere?.label);
    requireLabel('obliqueImpact', `the mass of ${sphere.label}`, sphere.mass);
    if (sphere.before === undefined) throw new Error(`obliqueImpact: sphere ${sphere.label} needs before (null if at rest)`);
    requireSphereVelocity(`${sphere.label} before`, sphere.before);
    if (sphere.after !== undefined) requireSphereVelocity(`${sphere.label} after`, sphere.after);
  }
  if (spheres[0].label === spheres[1].label) throw new Error('obliqueImpact: the two spheres need different labels');
  const hasAfter = spheres.map((sphere) => sphere.after !== undefined);
  if (hasAfter[0] !== hasAfter[1]) throw new Error('obliqueImpact: give after for both spheres or for neither');
  const rows = SPHERE_ROWS.filter(([row]) => row === 'before' || hasAfter[0]);

  const parts = [];
  let top = 16;
  for (const [row, heading] of rows) {
    const cy = 0;
    const centres = [[WIDTH / 2 - SPHERE_RADIUS, cy], [WIDTH / 2 + SPHERE_RADIUS, cy]];
    const items = [];
    items.push(textItem(24, -SPHERE_ARROW_GAP - SPHERE_ARROW_LENGTH + 4, 'start', heading, '', ` data-row-name="${row}"`));
    items.push({ box: [60, cy - 2, WIDTH - 60, cy + 2], draw: (dx, dy) => `<line class="guide" data-line-of-centres="${row}" stroke-dasharray="10 8" x1="${fmt(60 + dx)}" y1="${fmt(cy + dy)}" x2="${fmt(WIDTH - 60 + dx)}" y2="${fmt(cy + dy)}"/>` });
    spheres.forEach((sphere, index) => {
      const [x, y] = centres[index];
      items.push({
        box: pointBox([x, y], SPHERE_RADIUS),
        draw: (dx, dy) => `<g class="track-body" data-body="${esc(sphere.label)}" data-mass="${esc(sphere.mass)}" data-row="${row}"><circle class="body-block" cx="${fmt(x + dx)}" cy="${fmt(y + dy)}" r="${SPHERE_RADIUS}"/>`
          + `<text class="svg-t" x="${fmt(x + dx)}" y="${fmt(y + dy - 9)}" text-anchor="middle">${label(sphere.label)}</text>`
          + `<text class="svg-t small" x="${fmt(x + dx)}" y="${fmt(y + dy + 26)}" text-anchor="middle">${label(sphere.mass)}</text></g>`,
      });
    });
    spheres.forEach((sphere, index) => {
      const [x, y] = centres[index];
      const velocity = sphere[row];
      if (velocity === null) {
        items.push(textItem(x, y - SPHERE_RADIUS - 14, 'middle', 'at rest', 'small', ` data-at-rest="${esc(sphere.label)}" data-row="${row}"`));
        return;
      }
      const ray = sphereArrowRay(row, velocity.angle);
      const near = pointAt(x, y, SPHERE_ARROW_GAP, ray);
      const far = pointAt(x, y, SPHERE_ARROW_GAP + SPHERE_ARROW_LENGTH, ray);
      const [from, to] = row === 'before' ? [far, near] : [near, far];
      const data = ` data-path="${row}" data-of="${esc(sphere.label)}" data-angle="${num(velocity.angle)}" data-label="${esc(velocity.label)}"`;
      items.push({ box: [Math.min(from[0], to[0]), Math.min(from[1], to[1]), Math.max(from[0], to[0]), Math.max(from[1], to[1])], draw: (dx, dy) => arrowSvg(from[0] + dx, from[1] + dy, to[0] + dx, to[1] + dy, { kind: 'velocity', data }) });
      // the label sits beyond the far end of the arrow, on the side the arrow points to (above the dashed line of
      // centres when the arrow runs along it)
      const [lx, ly] = pointAt(x, y, SPHERE_ARROW_GAP + SPHERE_ARROW_LENGTH + 16, ray);
      const c = Math.cos((ray * Math.PI) / 180);
      const s = Math.sin((ray * Math.PI) / 180);
      const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
      items.push(textItem(lx, ly + (s > 0.3 ? -4 : s < -0.3 ? 22 : -12), anchor, velocity.label, 'alt', ` data-label-of="${row}-${esc(sphere.label)}"`));
      if (velocity.angleLabel != null) {
        // the angle between the arrow and the nearer half of the line of centres
        const reference = Math.abs(ray) <= 90 ? 0 : ray > 0 ? 180 : -180;
        const [start, end] = [Math.min(reference, ray), Math.max(reference, ray)];
        // an arc towards the other sphere goes round outside it, so the sphere does not hide it
        const towardsOther = (index === 0) === (reference === 0);
        const radius = towardsOther ? SPHERE_FAR_ARC_RADIUS : SPHERE_ARC_RADIUS;
        const [x0, y0] = pointAt(x, y, radius, start);
        const [x1, y1] = pointAt(x, y, radius, end);
        const [ax, ay] = pointAt(x, y, radius + 26, (start + end) / 2);
        items.push({ box: pointBox([x, y], radius), draw: (dx, dy) => `<path class="angle-mark" data-angle-mark="${row}-${esc(sphere.label)}" d="M ${fmt(x0 + dx)} ${fmt(y0 + dy)} A ${radius} ${radius} 0 0 0 ${fmt(x1 + dx)} ${fmt(y1 + dy)}"/>` });
        items.push(textItem(ax, ay + 8, 'middle', velocity.angleLabel, 'small', ` data-label-of="${row}-${esc(sphere.label)}-angle"`));
      }
    });
    const rowTop = Math.min(...items.map((item) => item.box[1]));
    const rowBottom = Math.max(...items.map((item) => item.box[3]));
    const dy = top - rowTop;
    parts.push(`<g class="sphere-row" data-row="${row}">${items.map((item) => item.draw(0, dy)).join('')}</g>`);
    top += rowBottom - rowTop + SPHERE_ROW_GAP;
  }
  const keyY = top + 16;
  const key = `<g class="key"><g class="key-item" data-key="velocity">${arrowSvg(40, keyY - 8, 96, keyY - 8, { kind: 'velocity' })}<text class="svg-t small" x="110" y="${keyY}" text-anchor="start">velocity</text></g>`
    + `<g class="key-item" data-key="line-of-centres"><line class="guide" stroke-dasharray="10 8" x1="260" y1="${keyY - 8}" x2="316" y2="${keyY - 8}"/><text class="svg-t small" x="330" y="${keyY}" text-anchor="start">line of centres</text></g></g>`;
  const angles = (row) => spheres.map((sphere) => (sphere[row] === null ? 'rest' : num(sphere[row].angle))).join(',');
  const data = ` data-kind="spheres" data-before="${angles('before')}"${hasAfter[0] ? ` data-after="${angles('after')}"` : ''}`;
  return wrap('obliqueImpact', { id, title, desc }, WIDTH, keyY + 22, parts.join('') + key, data);
}

// ---------- planetLine ----------

const PLANET_CENTRE_X = 120;
const PLANET_CENTRE_Y = 210;
const PLANET_RADIUS = 76; // drawing units for one planet radius
const PLANET_LINE_END = 690;
const PLANET_MAX_DISTANCE = (PLANET_LINE_END - 40 - PLANET_CENTRE_X) / PLANET_RADIUS;
const PLANET_ARROW = 84;
const PLANET_HEIGHT = 440;

/**
 * A planet and a particle on a straight line through its centre (docs/further-mechanics-plan.md, `gravitation`): the
 * planet is a circle with its centre O marked and its radius labelled, the line runs from O out to the right, and each
 * body sits on it at a distance from O given in planet radii, so the picture's proportions come from the data. The
 * positive direction (away from O) is drawn at the top. The pull of the planet is a solid force arrow towards O; a
 * velocity is a dashed arrow along the line. Each distance from O is a dimension line under the line.
 *
 * radiusLabel: text on the planet's radius ("R", "3.4 × 10^6 m").
 * bodies:      one or two: [{ at, label?, distanceLabel?, force?, velocity? }]. `at` is the distance from O in planet
 *              radii (1 is on the surface, at most about 6.9). distanceLabel names the dimension line from O (null or
 *              left out: none). force is the text on the pull towards O; velocity is { label, direction: 'out' | 'in' }.
 */
export function planetLine({ radiusLabel = 'R', bodies, id, title, desc }) {
  requireMeta('planetLine', { id, title, desc });
  requireLabel('planetLine', 'the radius', radiusLabel);
  if (!Array.isArray(bodies) || bodies.length < 1 || bodies.length > 2) throw new Error('planetLine: give one or two bodies');
  for (const body of bodies) {
    requireNumbers('planetLine', { at: body.at });
    if (!(body.at >= 1 && body.at <= PLANET_MAX_DISTANCE)) throw new Error(`planetLine: a body is 1 to ${PLANET_MAX_DISTANCE.toFixed(1)} planet radii from O (on or outside the surface), not ${body.at}`);
    for (const key of ['label', 'distanceLabel', 'force']) if (body[key] !== undefined && body[key] !== null) requireLabel('planetLine', key, body[key]);
    if (body.velocity !== undefined && body.velocity !== null) {
      requireLabel('planetLine', 'a velocity', body.velocity.label);
      if (!['out', 'in'].includes(body.velocity.direction)) throw new Error(`planetLine: a velocity points "out" or "in", not "${body.velocity.direction}"`);
    }
  }
  if (bodies.length === 2 && Math.abs(bodies[0].at - bodies[1].at) < 2.2) throw new Error('planetLine: two bodies need at least 2.2 planet radii between them, so their arrows do not overlap');

  const [cx, cy, r] = [PLANET_CENTRE_X, PLANET_CENTRE_Y, PLANET_RADIUS];
  const parts = [];
  // the positive direction, away from O
  parts.push(`<g class="positive-direction" data-positive="out"><line class="axis" x1="300" y1="34" x2="410" y2="34"/>`
    + `<polygon class="arrowhead" points="422,34 408,26 408,42"/><text class="svg-t small" x="434" y="42" text-anchor="start">positive direction</text></g>`);
  parts.push(`<circle class="body-block" cx="${cx}" cy="${cy}" r="${r}" data-planet="planet"/>`);
  parts.push(`<line class="axis" data-line="through-centre" x1="${cx}" y1="${cy}" x2="${PLANET_LINE_END}" y2="${cy}"/>`);
  parts.push(`<circle class="body-particle" cx="${cx}" cy="${cy}" r="5" data-point="centre"/><text class="svg-t small" x="${cx - 12}" y="${cy + 30}" text-anchor="end">O</text>`);
  const [rx, ry] = pointAt(cx, cy, r, 125);
  const [lx, ly] = pointAt(cx, cy, r * 0.55, 160);
  parts.push(`<g class="radius" data-radius="${esc(radiusLabel)}"><line class="axis" x1="${cx}" y1="${cy}" x2="${fmt(rx)}" y2="${fmt(ry)}"/><text class="svg-t small" x="${fmt(lx)}" y="${fmt(ly)}" text-anchor="middle">${label(radiusLabel)}</text></g>`);
  const kinds = [];
  bodies.forEach((body, index) => {
    const px = cx + body.at * r;
    const group = [`<circle class="body-particle" cx="${fmt(px)}" cy="${cy}" r="10" data-point="particle"/>`];
    if (body.label !== undefined && body.label !== null) group.push(`<text class="svg-t" x="${fmt(px)}" y="${cy - 22}" text-anchor="middle">${label(body.label)}</text>`);
    if (body.force !== undefined && body.force !== null) {
      const tip = Math.max(px - 14 - PLANET_ARROW, cx + r + 6);
      group.push(arrowSvg(px - 14, cy, tip, cy, { kind: 'force', data: ` data-kind="force" data-direction="centre" data-force="${esc(body.force)}"` })
        + `<text class="svg-t alt" x="${fmt((px - 14 + tip) / 2)}" y="${cy + 34}" text-anchor="middle">${label(body.force)}</text>`);
      if (!kinds.includes('force')) kinds.push('force');
    }
    if (body.velocity !== undefined && body.velocity !== null) {
      const y = cy - 60;
      const [from, to] = body.velocity.direction === 'out' ? [px, px + PLANET_ARROW] : [px, px - PLANET_ARROW];
      group.push(arrowSvg(from, y, to, y, { kind: 'velocity', data: ` data-kind="velocity" data-direction="${body.velocity.direction}" data-velocity="${esc(body.velocity.label)}"` })
        + `<text class="svg-t alt" x="${fmt(to + (body.velocity.direction === 'out' ? 12 : -12))}" y="${y + 8}" text-anchor="${body.velocity.direction === 'out' ? 'start' : 'end'}">${label(body.velocity.label)}</text>`);
      if (!kinds.includes('velocity')) kinds.push('velocity');
    }
    if (body.distanceLabel !== undefined && body.distanceLabel !== null) {
      const y = cy + 116 + index * 48;
      group.push(`<g class="dimension" data-distance="${esc(body.distanceLabel)}"><line class="axis" x1="${cx}" y1="${y}" x2="${fmt(px)}" y2="${y}"/>`
        + `<line class="tick" x1="${cx}" y1="${y - 8}" x2="${cx}" y2="${y + 8}"/><line class="tick" x1="${fmt(px)}" y1="${y - 8}" x2="${fmt(px)}" y2="${y + 8}"/>`
        + `<text class="svg-t small" x="${fmt((cx + px) / 2)}" y="${y - 10}" text-anchor="middle">${label(body.distanceLabel)}</text></g>`);
    }
    parts.push(`<g class="planet-body" data-index="${index}" data-at="${num(body.at)}">${group.join('')}</g>`);
  });
  if (kinds.length > 0) parts.push(keySvg(kinds, PLANET_HEIGHT - 16));
  return wrap('planetLine', { id, title, desc }, WIDTH, PLANET_HEIGHT, parts.join(''), ` data-bodies="${bodies.map((body) => num(body.at)).join(',')}"`);
}
