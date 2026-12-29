// The numbers beside a graph's axes, and the origin's name "O". A number that is clear of everything is drawn last, so that no grid
// ring is painted over it, on a halo in the paper colour (public/css/book-further.css). A halo cuts a gap in whatever is under it,
// so a number that a curve runs through is moved beside its own tick instead. When there is no clean place there, or the number is
// under shading, it is left exactly where plane() wrote it, drawn in its first order: a number is never taken out of a picture.

/** A tick mark and, straight after it, the number that plane() writes for it. */
const TICK_AND_NUMBER = /(<line class="tick"[^>]*\/>)(<text [^>]*text-anchor="(?:middle|end)"[^>]*>(?!O<)(?:(?!<\/text>).)+<\/text>)/g;
const ORIGIN_NAME = /<text class="svg-t small"[^>]*text-anchor="end">O<\/text>/;

// Sizes in the picture's own units, at the largest (phone) type size.
const CHARACTER_WIDTH = 18;
const CLEARANCE = 7; // the halo's reach and half a curve's width
const AXIS_CLEARANCE = 2; // a moved label must not sit on an axis, but it may stand close to one
const POINT_SPACING = 3;

const SOLID = '(?:curve|curve-b|curve-c|tangent|line)(?: [^"]*)?';
const attribute = (tag, name) => Number(new RegExp(` ${name}="(-?[\\d.]+)"`).exec(tag)?.[1]);

/** Points every few units along the straight line from one corner to the next. */
function along([x, y], [nextX, nextY]) {
  const steps = Math.ceil(Math.hypot(nextX - x, nextY - y) / POINT_SPACING) || 1;
  return Array.from({ length: steps + 1 }, (_, step) => [x + ((nextX - x) * step) / steps, y + ((nextY - y) * step) / steps]);
}

const outline = (corners) => corners.flatMap((corner, index) => along(corner, corners[index + 1] ?? corner));

/**
 * Points along every curve and straight line of a finished picture that a label must keep off: the solid and dashed curves, the
 * upright guides (asymptotes), and with `withShadeEdges` the edges of shaded regions.
 */
function curvePoints(svg, { withShadeEdges = false } = {}) {
  const points = [];
  for (const [tag] of svg.matchAll(new RegExp(`<line class="${SOLID}"[^>]*>`, 'g'))) points.push(...along([attribute(tag, 'x1'), attribute(tag, 'y1')], [attribute(tag, 'x2'), attribute(tag, 'y2')]));
  for (const [tag] of svg.matchAll(/<line class="guide[^"]*"[^>]*>/g)) {
    if (attribute(tag, 'x1') === attribute(tag, 'x2')) points.push(...along([attribute(tag, 'x1'), attribute(tag, 'y1')], [attribute(tag, 'x2'), attribute(tag, 'y2')]));
  }
  for (const [tag] of svg.matchAll(new RegExp(`<circle class="${SOLID}"[^>]*>`, 'g'))) {
    const [cx, cy, r] = ['cx', 'cy', 'r'].map((name) => attribute(tag, name));
    const steps = Math.ceil((2 * Math.PI * r) / POINT_SPACING);
    points.push(...Array.from({ length: steps }, (_, step) => [cx + r * Math.cos((2 * Math.PI * step) / steps), cy + r * Math.sin((2 * Math.PI * step) / steps)]));
  }
  for (const [, path] of svg.matchAll(new RegExp(`<path class="${SOLID}"[^>]* d="([^"]+)"`, 'g'))) {
    for (const piece of path.split('M').filter(Boolean)) points.push(...outline([...piece.matchAll(/(?:^|L)\s*(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)])));
  }
  const polygons = withShadeEdges ? `(?:shade|${SOLID})[^"]*` : SOLID;
  for (const [, corners] of svg.matchAll(new RegExp(`<polygon class="${polygons}"[^>]* points="([^"]+)"`, 'g'))) {
    const pairs = corners.split(' ').map((pair) => pair.split(',').map(Number));
    points.push(...outline([...pairs, pairs[0]]));
  }
  return points;
}

/** The space a label takes: `up` and `down` are how far it reaches above and below the y it is written at. */
function boxOf(tag, words, { up, down }, characterWidth = CHARACTER_WIDTH) {
  const [x, y] = [attribute(tag, 'x'), attribute(tag, 'y')];
  const width = words.length * characterWidth;
  const anchor = /text-anchor="(\w+)"/.exec(tag)?.[1] ?? 'start';
  const left = x - (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0);
  return { left, right: left + width, top: y - up, bottom: y + down };
}

const moved = (box, [dx, dy]) => ({ left: box.left + dx, right: box.right + dx, top: box.top + dy, bottom: box.bottom + dy });
const holds = (box, [x, y], clearance = CLEARANCE) => x > box.left - clearance && x < box.right + clearance && y > box.top - clearance && y < box.bottom + clearance;

/** Points filling a box, close enough together that no other box can lie between them unseen. */
const filling = ({ left, right, top, bottom }) => along([left, top], [right, top]).flatMap(([x]) => along([x, top], [x, bottom]));

/**
 * The shaded regions of a finished picture, each a list of rings of corners. With `opaqueOnly`, not the see-through tints of an
 * Argand locus, which hide nothing: a number stays readable under them.
 */
function shadedRegions(svg, { opaqueOnly = false } = {}) {
  const hides = (tag) => !opaqueOnly || !tag.includes('locus-shade');
  const corners = (text) => [...text.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
  const polygons = [...svg.matchAll(/<polygon class="shade[^"]*"[^>]* points="([^"]+)"/g)].filter(([tag]) => hides(tag)).map(([, points]) => [corners(points)]);
  const paths = [...svg.matchAll(/<path class="shade[^"]*"[^>]* d="([^"]+)"/g)].filter(([tag]) => hides(tag)).map(([, path]) => path.split('M').filter(Boolean).map(corners));
  return [...polygons, ...paths];
}

/** Whether the point is inside the region (even-odd, as SVG fills a picture's shading). */
function isInRegion(rings, [x, y]) {
  let isInside = false;
  for (const ring of rings) {
    ring.forEach(([x1, y1], index) => {
      const [x2, y2] = ring[(index + 1) % ring.length];
      if ((y1 > y) !== (y2 > y) && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) isInside = !isInside;
    });
  }
  return isInside;
}

const isShaded = (regions, box) => regions.some((rings) => filling(box).some((point) => isInRegion(rings, point)));

/** Points along both axes. */
const axisPoints = (svg) => [...svg.matchAll(/<line class="axis"[^>]*>/g)].flatMap(([tag]) => along([attribute(tag, 'x1'), attribute(tag, 'y1')], [attribute(tag, 'x2'), attribute(tag, 'y2')]));

/** Points round every dot, which a halo drawn over it would cut into. */
const dotPoints = (svg) => [...svg.matchAll(/<circle class="pt(?:-open)?"[^>]*>/g)].flatMap(([tag]) => {
  const [cx, cy, r] = ['cx', 'cy', 'r'].map((name) => attribute(tag, name));
  return filling({ left: cx - r / 2, right: cx + r / 2, top: cy - r / 2, bottom: cy + r / 2 });
});

/** Everything in a finished picture that decides where a label may go. `solid` is what no label may be drawn over. */
const obstacles = (svg, options) => ({ solid: [...curvePoints(svg, options), ...dotPoints(svg)], axes: axisPoints(svg), shaded: shadedRegions(svg), hidden: shadedRegions(svg, { opaqueOnly: true }) });

const movedTag = (tag, [dx, dy]) => tag.replace(/ x="(-?[\d.]+)" y="(-?[\d.]+)"/, (_, x, y) => ` x="${Math.round((Number(x) + dx) * 100) / 100}" y="${Math.round((Number(y) + dy) * 100) / 100}"`);

/**
 * Where the label may be drawn on top: the move to the first clean place, [0, 0] being where it was written; null when it has to be
 * left alone, because it is under shading there or no place is clean. A move must also keep off the axes, the shading and `taken`.
 */
function cleanMove({ solid, axes, shaded, hidden }, box, places, words, taken) {
  if (isShaded(hidden, box)) return null;
  const isClear = (move) => {
    const there = moved(box, move);
    if ([...solid, ...words].some((point) => holds(there, point))) return false;
    if (!move.some(Boolean)) return true;
    return !isShaded(shaded, there) && !taken.some((point) => holds(there, point)) && !axes.some((point) => holds(there, point, AXIS_CLEARANCE));
  };
  return places.find(isClear) ?? null;
}

/** How far a number may step off its tick: little enough that it still plainly belongs to that tick. */
const SIDE_STEP_LIMIT = 28;

/** The distance between neighbouring ticks along the x-axis. */
function xTickSpacing(svg) {
  const places = [...svg.matchAll(/<line class="tick"[^>]*>/g)]
    .filter(([tag]) => attribute(tag, 'x1') === attribute(tag, 'x2'))
    .map(([tag]) => attribute(tag, 'x1'))
    .sort((a, b) => a - b);
  return Math.min(Infinity, ...places.slice(1).map((x, index) => x - places[index]).filter((gap) => gap > 0));
}

/** A number under the x-axis only steps a little to one side, away from 0 first: above the axis it would sit on the axis or off its end. (A phone centres it on its y, so it reaches both ways.) */
const X_NUMBER = { reach: { up: 23, down: 14 }, places: (words, spacing) => {
  const aside = Math.min((words.length * CHARACTER_WIDTH) / 2 + CLEARANCE + 1, SIDE_STEP_LIMIT, spacing / 3) * (words.startsWith('\u2212') ? -1 : 1);
  return [[0, 0], [aside, 0], [-aside, 0]];
} };

/** A number left of the y-axis may go to the right of it. It never steps up or down: it would read as belonging to another tick. */
const Y_NUMBER = { reach: { up: 22, down: 4 }, places: (words) => [[0, 0], [24 + words.length * 14, 0]] };

/** Points filling the space of every label in the picture. */
function labelPoints(svg) {
  return [...svg.matchAll(/(<text [^>]*>)((?:(?!<\/text>).)*)<\/text>/g)].flatMap(([, tag, inside]) => {
    const words = inside.replace(/<[^>]*>|\u200b/g, '');
    return words ? filling(boxOf(tag, words, { up: 16, down: 2 }, 13)) : [];
  });
}

/**
 * The finished picture with each scale number that is clear of everything drawn last. A number stays at its own tick: where a curve
 * or a word is in its way it crosses the y-axis or, under the x-axis, steps a little to one side. When there is no clean place, or it
 * is under shading, it is left as it was. A number drawn last is marked scale-x (beside the x-axis, which the stylesheet centres on
 * a phone) or scale-y.
 */
export function scaleNumbersOnTop(svg) {
  const spacing = xTickSpacing(svg);
  const numbers = [...svg.matchAll(TICK_AND_NUMBER)].map(([, tick, tag]) => {
    const isBesideXAxis = tag.includes('text-anchor="middle"');
    const { reach, places } = isBesideXAxis ? X_NUMBER : Y_NUMBER;
    const words = tag.replace(/<[^>]*>|\u200b/g, '');
    return { tick, tag, isBesideXAxis, box: boxOf(tag, words, reach), places: places(words, spacing) };
  });
  const around = obstacles(svg);
  const words = labelPoints(svg.replace(TICK_AND_NUMBER, '$1'));
  const boxes = numbers.map(({ box }) => box);
  const onTop = new Map();
  numbers.forEach(({ tick, tag, isBesideXAxis, box, places }, index) => {
    const move = cleanMove(around, box, places, words, boxes.filter((_, other) => other !== index).flatMap(filling));
    if (!move) return;
    boxes[index] = moved(box, move);
    onTop.set(tick + tag, movedTag(tag, move).replace(/class="([^"]*)"/, `class="$1 ${isBesideXAxis ? 'scale-x' : 'scale-y'}"`));
  });
  const rest = svg.replace(TICK_AND_NUMBER, (both, tick) => (onTop.has(both) ? tick : both));
  return rest.replace(/<\/svg>$/, () => `${[...onTop.values()].join('')}</svg>`);
}

/** Places for the origin's name, as moves from where plane() writes it (below and left of the origin), in the order tried: below and right first. */
const ORIGIN_PLACES = [[0, 0], [42, 0], [42, 4], [-14, 6], [-24, -6], [-4, 18], [-28, 14], [-22, -23], [-22, 22], [-40, -23], [-56, -23], [42, -40], [-6, -40], [-40, 0]];
const ORIGIN_NAME_WIDTH = 24; // "O" is wider than a digit

/**
 * The finished picture with the origin's name moved, if it has to be, to a place that no curve, shaded edge, axis or word is in, and
 * drawn last, so that no grid ring is painted over it. With no such place it is left as it was.
 */
export function originNameClearOfCurves(svg) {
  const name = ORIGIN_NAME.exec(svg)?.[0];
  if (!name) return svg;
  const without = svg.replace(name, '');
  const move = cleanMove(obstacles(svg, { withShadeEdges: true }), boxOf(name, 'O', { up: 22, down: 2 }, ORIGIN_NAME_WIDTH), ORIGIN_PLACES, labelPoints(without), []);
  return move ? without.replace(/<\/svg>$/, () => `${movedTag(name, move)}</svg>`) : svg;
}
