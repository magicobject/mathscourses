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
//   collisionLine({ bodies, positive, wall, impulses })   "Before" and "After" rows of a collision on one track
//   energyBars({ states, hideValues })                    stacked energy bars at two or three positions
//   forceGraph({ against, points, ... })                  force against time (or distance), the area hatched (a thin
//                                                          wrapper of motionGraph)
//
// The other kinds the plan names (circleFromAbove, conicalPendulum, springLine, momentumTriangle,
// obliqueImpact, verticalCircle, referenceCircle, lamina, solidProfile, tiltedBody) are added, each with its sample
// and tests, in the batch whose first page uses it (plan section 9), and reviewed before any page uses them.
// Styles are in public/css/book-mech.css and public/css/book-fmech.css.
import { label } from '../alevel/figure-lib.mjs';
import { DRAWING_HELPERS, motionGraph } from '../mech/figure-lib.mjs';

export { forceDiagram, inclinedPlane, pulleySystem, beam, motionGraph, motionLine, projectilePath } from '../mech/figure-lib.mjs';

const { fmt, num, esc, wrap, arrowSvg, keySvg, requireMeta, requireNumbers, requireLabel } = DRAWING_HELPERS;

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
 */
export function collisionLine({ bodies, positive, wall = null, impulses = false, impulseLabel = 'I', key = false, id, title, desc }) {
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

  // Where the bodies sit: spread evenly, clear of a wall and of the picture's edges (with room for an arrow).
  const left = wall === 'left' ? 200 : 150;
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
});

/**
 * A graph of force (in newtons) against time (in seconds) or against distance (in metres), with the area under it hatched
 * (the impulse, or the work done). It is motionGraph with a force on the vertical axis, so every option of motionGraph
 * that makes sense here works the same way: points [[x, F], ...] joined by straight lines (the horizontal values must
 * increase), x and y as [min, max, step] with the axes crossing at 0 (a force below the axis is negative), shade
 * { from, to, split? }, marks [{ t, y, label }] and hideTickLabels for a figure that must not show a value.
 * against: 'time' (the default) or 'distance'. xUnit overrides the unit of the horizontal axis (for example 'ms').
 */
export function forceGraph({ against = 'time', xUnit, points, x, y, shade = null, marks = [], hideTickLabels = {}, id, title, desc }) {
  if (!(against in FORCE_GRAPH_AXES)) throw new Error(`forceGraph: against is "time" or "distance", not "${against}"`);
  const axis = FORCE_GRAPH_AXES[against];
  const svg = motionGraph({ kind: 'velocity-time', yName: 'F', yUnit: 'N', xName: axis.xName, xUnit: xUnit ?? axis.xUnit, points, x, y, shade, marks, hideTickLabels, tickHalo: true, id, title, desc });
  return svg.replace('data-figure="motionGraph"', 'data-figure="forceGraph"').replaceAll('data-kind="velocity-time"', `data-kind="force-${against}"`);
}
