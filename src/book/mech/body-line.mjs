// Bodies joined in a line, drawn whole BEFORE they are separated (docs/alevel-mechanics-plan.md, section 8): a car and
// its trailer, a train, two particles on a table, three sledges. The one-body force diagrams stay with forceDiagram();
// this picture shows only what is ALONG the line, so the reader sees which force is on which body, that a string pulls
// both of its ends inwards, and which bodies a "system" holds. It is a module of its own, not part of figure-lib.mjs,
// because the Further Mechanics book is built on that file and does not use this one.
//
//   bodyLine({ bodies, links, acceleration, system })
//
// Arrow styles, labels and the empty title or desc rule are figure-lib's (DRAWING_HELPERS). Output is deterministic.
import { label } from '../alevel/figure-lib.mjs';
import { DRAWING_HELPERS, halfWidthForName } from './figure-lib.mjs';

const { fmt, num, esc, wrap, arrowSvg, requireNumbers, requireLabel } = DRAWING_HELPERS;

const NAME = 'bodyLine';
const WIDTH = 720;
const EDGE = 8; // nothing is drawn nearer than this to the side of the picture
const BLOCK_WIDTH = 104;
const BLOCK_HEIGHT = 112;
const LINK_ABOVE_CENTRE = 28; // the string and the forces to the right are on this line, above the middle of the blocks
const RESISTANCE_BELOW_CENTRE = 38; // the forces to the left are on this lower line, so they never lie on the string
const NEUTRAL_LENGTH = 62; // the one length a tension is drawn at: its two arrows are equal, and its size is not shown
const LABEL_RISE = 13; // a label's baseline is this far above its arrow
const BRACKET_DROP = 16;
const PHONE_CHARACTER = 16; // an estimate of one character of a label at its largest, on a phone, in drawing units

const labelWidth = (text) => String(text).replace(/[\^_]/g, '').length * PHONE_CHARACTER;
const textSvg = (x, y, text, { anchor = 'middle', cls = '' } = {}) => `<text class="svg-t ${cls}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`;

function checkBodies(bodies, links) {
  if (!Array.isArray(bodies) || bodies.length < 2) throw new Error(`${NAME}: give at least two bodies (one body alone is a forceDiagram)`);
  if (!Array.isArray(links) || links.length !== bodies.length - 1) throw new Error(`${NAME}: ${bodies.length} bodies in a line need ${bodies.length - 1} links`);
  const names = new Set();
  for (const body of bodies) {
    requireLabel(NAME, 'a body', body.name);
    if (names.has(body.name) && !body.sameNameAllowed) throw new Error(`${NAME}: two bodies are both named "${body.name}" (say sameNameAllowed if they really are alike)`);
    names.add(body.name);
    for (const force of body.forces ?? []) {
      requireLabel(NAME, `a force on ${body.name}`, force.label);
      if (force.direction !== 'left' && force.direction !== 'right') throw new Error(`${NAME}: a force on ${body.name} points left or right, not "${force.direction}"`);
      requireNumbers(NAME, { [`the length of ${force.label}`]: force.length ?? NEUTRAL_LENGTH });
      if ((force.length ?? NEUTRAL_LENGTH) < 40) throw new Error(`${NAME}: the arrow ${force.label} is too short to read (at least 40)`);
    }
  }
  const tensions = links.map((link) => link.tension).filter(Boolean);
  if (new Set(tensions).size !== tensions.length) throw new Error(`${NAME}: two strings carry the same tension letter`);
}

/** The two arrows of one string: it pulls the body behind it forwards and the body in front of it back, equally. */
function tensionPair(link, fromX, toX, y, behind, inFront) {
  requireLabel(NAME, 'a tension', link.tension);
  const length = link.length ?? NEUTRAL_LENGTH;
  if (toX - fromX < 2 * length + 16) throw new Error(`${NAME}: the gap for ${link.tension} is too narrow for its two arrows`);
  const data = (body, direction) => ` data-force="${esc(link.tension)}" data-angle="${direction === 'right' ? 0 : 180}" data-kind="force" data-on="${esc(body.name)}"`;
  const arrows = arrowSvg(fromX, y, fromX + length, y, { data: data(behind, 'right') }) + arrowSvg(toX, y, toX - length, y, { data: data(inFront, 'left') });
  const labels = textSvg(fromX + length / 2, y - LABEL_RISE, link.tension) + textSvg(toX - length / 2, y - LABEL_RISE, link.tension);
  if (!link.bracket) return arrows + labels;
  const [left, right, top] = [fromX + 6, toX - 6, y + BRACKET_DROP];
  return arrows + labels
    + `<g class="internal-pair" data-label="${esc(link.bracket)}"><polyline class="angle-mark" points="${fmt(left)},${top} ${fmt(left)},${top + 10} ${fmt(right)},${top + 10} ${fmt(right)},${top}"/>${textSvg((left + right) / 2, top + 38, link.bracket, { cls: 'small' })}</g>`;
}

/**
 * Two or more bodies in a line on level ground, moving to the right, drawn from the back one (left) to the front one.
 *
 * `bodies`: [{ name, mass?, forces?: [{ label, direction: 'left' | 'right', length?, unknown? }], gapAfter? }]. The name is
 * inside the block and the mass above it. A force starts at the block's side. A force to the left, such as a resistance,
 * is on a lower line than the string. `length` is in drawing units: a longer arrow is a bigger force; an unknown force is
 * drawn at `length` too, so give it one that does not look smaller than a force it beats, and set `unknown: true`.
 * `links`: one for each pair of neighbours, back to front: { gap, tension?, length?, bracket? }. With a `tension` letter both
 * its arrows are drawn, equal and opposite. `bracket` ties the two together under the string, with a word such as "internal".
 * `system`: { from, to, label } draws a dashed outline round bodies `from` to `to` (counted from 0 at the back), so it is
 * plain which forces cross it. A force to the left on any other body of the system would lie inside the outline and look
 * internal, so it is refused: draw the resistances in the picture without the outline, or as a total on the back body. `acceleration` is a dotted arrow above the line, to the right.
 *
 * `ground: false` leaves the ground out, for bodies on a string over a pulley drawn as if it were pulled out straight.
 *
 * It draws bodies that are PULLED along and speed up: a link's force is always a tension, never a thrust (a tow-bar that
 * pushes while the bodies brake needs its arrows the other way round, which this picture does not offer), and the
 * acceleration is always forwards. Give a tension a `length` no shorter than a resistance it beats.
 */
export function bodyLine({ bodies, links, acceleration = null, system = null, ground = true, id, title, desc }) {
  checkBodies(bodies, links);
  const widths = bodies.map((body) => Math.max(BLOCK_WIDTH, 2 * halfWidthForName(body.name) - 16)); // every name sits inside its block
  const labelInset = system ? 20 : 0; // a label starts outside the dashed outline, not on it
  const reach = (body, direction) => Math.max(0, ...(body.forces ?? []).filter((force) => force.direction === direction).map((force) => Math.max(force.length ?? NEUTRAL_LENGTH, labelWidth(force.label) + 8 + labelInset)));
  const [leftReach, rightReach] = [reach(bodies[0], 'left'), reach(bodies.at(-1), 'right')];
  const lineWidth = widths.reduce((total, each) => total + each, 0) + links.reduce((total, link) => total + link.gap, 0);
  const drawnWidth = leftReach + lineWidth + rightReach;
  if (drawnWidth > WIDTH - 2 * EDGE) throw new Error(`${NAME} "${id}": the bodies, gaps and arrows are ${Math.ceil(drawnWidth)} wide, more than ${WIDTH - 2 * EDGE}`);
  const outlinePad = system ? 16 : 0;
  const hasMass = bodies.some((body) => body.mass);
  const accelerationY = acceleration ? 34 : 0;
  const systemLabelY = system ? accelerationY + 42 : accelerationY;
  const outlineTop = system ? systemLabelY + 14 : accelerationY + 6;
  const blockTop = outlineTop + (hasMass ? 44 : 18);
  const centreY = blockTop + BLOCK_HEIGHT / 2;
  const groundY = blockTop + BLOCK_HEIGHT;
  const linkY = centreY - LINK_ABOVE_CENTRE;
  const resistanceY = centreY + RESISTANCE_BELOW_CENTRE;
  const firstLeft = (WIDTH - drawnWidth) / 2 + leftReach;
  const lefts = bodies.map((_, index) => firstLeft + widths.slice(0, index).reduce((total, each) => total + each, 0) + links.slice(0, index).reduce((total, link) => total + link.gap, 0));

  const parts = [];
  if (ground) parts.push(`<line class="ground" x1="${EDGE}" y1="${fmt(groundY)}" x2="${WIDTH - EDGE}" y2="${fmt(groundY)}"/>`);
  if (ground) parts.push(Array.from({ length: 27 }, (_, i) => `<line class="ground-hatch" x1="${EDGE + 16 + i * 26}" y1="${fmt(groundY + 4)}" x2="${EDGE + 2 + i * 26}" y2="${fmt(groundY + 20)}"/>`).join(''));
  if (system) {
    if (!(Number.isInteger(system.from) && Number.isInteger(system.to) && system.from >= 0 && system.to > system.from && system.to < bodies.length)) throw new Error(`${NAME}: the system runs from one body to a later one`);
    requireLabel(NAME, 'the system', system.label);
    for (const body of bodies.slice(system.from + 1, system.to + 1)) if (body.forces?.some((force) => force.direction === 'left')) throw new Error(`${NAME}: a force to the left on ${body.name} would lie inside the system outline and look internal`);
    const [x, right] = [lefts[system.from] - outlinePad, lefts[system.to] + widths[system.to] + outlinePad];
    parts.push(`<g class="system-outline" data-from="${system.from}" data-to="${system.to}" data-label="${esc(system.label)}"><rect class="guide" x="${fmt(x)}" y="${fmt(outlineTop)}" width="${fmt(right - x)}" height="${fmt(groundY - outlineTop - 5)}" rx="10"/>${textSvg((x + right) / 2, systemLabelY, system.label, { cls: 'small' })}</g>`);
  }
  links.forEach((link, index) => {
    requireNumbers(NAME, { 'a gap': link.gap });
    const [fromX, toX] = [lefts[index] + widths[index], lefts[index + 1]];
    parts.push(`<line class="string" data-link="${index}" x1="${fmt(fromX)}" y1="${fmt(linkY)}" x2="${fmt(toX)}" y2="${fmt(linkY)}"/>`);
    const roomForLabel = bodies[index + 1].forces?.some((force) => force.direction === 'left');
    if (link.bracket && roomForLabel) throw new Error(`${NAME}: there is no room for a bracket and a force to the left in one gap`);
    if (link.tension) parts.push(tensionPair(link, fromX, toX, linkY, bodies[index], bodies[index + 1]));
  });
  bodies.forEach((body, index) => {
    const left = lefts[index];
    parts.push(`<g data-body="${esc(body.name)}"${body.mass ? ` data-mass="${esc(body.mass)}"` : ''}><rect class="body-block" x="${fmt(left)}" y="${fmt(blockTop)}" width="${widths[index]}" height="${BLOCK_HEIGHT}"/>${textSvg(left + widths[index] / 2, centreY + 8, body.name, { cls: 'small' })}${body.mass ? textSvg(left + widths[index] / 2, blockTop - 12, body.mass, { cls: 'small' }) : ''}</g>`);
    for (const force of body.forces ?? []) {
      const toRight = force.direction === 'right';
      const room = toRight ? (index === bodies.length - 1 ? Infinity : 0) : (index === 0 ? Infinity : links[index - 1].gap);
      const length = force.length ?? NEUTRAL_LENGTH;
      if (Math.max(length, labelWidth(force.label)) > room) throw new Error(`${NAME}: there is no room for ${force.label} on ${body.name}`);
      const startX = toRight ? left + widths[index] : left;
      const y = toRight ? linkY : resistanceY;
      const data = ` data-force="${esc(force.label)}" data-angle="${toRight ? 0 : 180}" data-kind="force" data-on="${esc(body.name)}"${force.unknown ? ' data-unknown="true"' : ''}`;
      parts.push(arrowSvg(startX, y, startX + (toRight ? length : -length), y, { data }));
      // The label is over the arrow, held clear of the block when it is wider than the arrow.
      const inset = index === 0 || index === bodies.length - 1 ? labelInset : 0;
      const centre = Math.max(length + inset, labelWidth(force.label) + 8 + 2 * inset) / 2;
      parts.push(textSvg(startX + (toRight ? centre : -centre), y - LABEL_RISE, force.label));
    }
  });
  if (acceleration) {
    requireLabel(NAME, 'the acceleration', acceleration);
    const middle = firstLeft + lineWidth / 2;
    parts.push(arrowSvg(middle - 50, accelerationY - 10, middle + 40, accelerationY - 10, { kind: 'acceleration', data: ` data-force="${esc(acceleration)}" data-angle="0" data-kind="acceleration"` }));
    parts.push(textSvg(middle + 54, accelerationY - 2, acceleration, { anchor: 'start', cls: 'alt' }));
  }
  return wrap(NAME, { id, title, desc }, WIDTH, groundY + 26, parts.join(''), ` data-bodies="${num(bodies.length)}"`);
}
