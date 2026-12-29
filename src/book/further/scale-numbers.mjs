// The numbers beside a graph's axes, and the origin's name "O". The numbers are drawn last, so that no grid ring or shading is
// painted over them, each on a halo in the paper colour (public/css/book-further.css). A halo cuts a gap in whatever is under it,
// so a number that a curve runs through goes to the other side of its axis, or is left out: a curve is never broken.

/** A tick mark and, straight after it, the number that plane() writes for it. */
const TICK_AND_NUMBER = /(<line class="tick"[^>]*\/>)(<text [^>]*text-anchor="(?:middle|end)"[^>]*>(?!O<)(?:(?!<\/text>).)+<\/text>)/g;
const ORIGIN_NAME = /<text class="svg-t small"[^>]*text-anchor="end">O<\/text>/;

// Sizes in the picture's own units, at the largest (phone) type size.
const CHARACTER_WIDTH = 18;
const CLEARANCE = 7; // the halo's reach and half a curve's width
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
const holds = (box, [x, y]) => x > box.left - CLEARANCE && x < box.right + CLEARANCE && y > box.top - CLEARANCE && y < box.bottom + CLEARANCE;

const movedTag = (tag, [dx, dy]) => tag.replace(/ x="(-?[\d.]+)" y="(-?[\d.]+)"/, (_, x, y) => ` x="${Math.round((Number(x) + dx) * 100) / 100}" y="${Math.round((Number(y) + dy) * 100) / 100}"`);

/** The label moved to the first of the places that no point lies in; null when there is none. `elsewhere` must be clear of any place but its own. */
function clearOf(points, tag, words, reach, places, elsewhere = []) {
  const box = boxOf(tag, words, reach);
  const isClear = (move) => !(move.some(Boolean) ? [...points, ...elsewhere] : points).some((point) => holds(moved(box, move), point));
  const place = places.find(isClear);
  return place ? movedTag(tag, place) : null;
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

/** A number under the x-axis steps a little to one side, away from 0 first, or goes above the axis. (A phone centres it on its y, so it reaches both ways.) */
const X_NUMBER = { reach: { up: 23, down: 14 }, places: (words, spacing) => {
  const aside = Math.min((words.length * CHARACTER_WIDTH) / 2 + CLEARANCE + 1, SIDE_STEP_LIMIT, spacing / 3) * (words.startsWith('\u2212') ? -1 : 1);
  return [[0, 0], [aside, 0], [-aside, 0], [0, -44], [aside, -44], [-aside, -44]];
} };

/** A number left of the y-axis may go to the right of it. It never steps up or down: it would read as belonging to another tick. */
const Y_NUMBER = { reach: { up: 22, down: 4 }, places: (words) => [[0, 0], [24 + words.length * 14, 0]] };

/** Points filling the space of every label that is not a scale number, so that no number is moved, or left, on top of a word. */
function labelPoints(svg) {
  return [...svg.matchAll(/(<text [^>]*>)((?:(?!<\/text>).)*)<\/text>/g)].flatMap(([, tag, inside]) => {
    const words = inside.replace(/<[^>]*>|\u200b/g, '');
    if (!words) return [];
    const { left, right, top, bottom } = boxOf(tag, words, { up: 16, down: 2 }, 13);
    return along([left, top], [right, top]).flatMap(([x]) => along([x, top], [x, bottom]));
  });
}

/**
 * The finished picture with its scale numbers drawn last, and clear of its curves. A number stays at its own tick: it crosses the
 * axis or, under the x-axis, steps a little to one side, and when a curve or a word is in every such place it is left out, its neighbours
 * still giving the scale. It is marked scale-x (beside the x-axis, which the stylesheet centres on a phone)
 * or scale-y.
 */
export function scaleNumbersOnTop(svg) {
  const points = curvePoints(svg);
  const labels = labelPoints(svg.replace(TICK_AND_NUMBER, '$1'));
  const spacing = xTickSpacing(svg);
  const numbers = [];
  const withoutNumbers = svg.replace(TICK_AND_NUMBER, (_, tick, number) => {
    const isBesideXAxis = number.includes('text-anchor="middle"');
    const { reach, places } = isBesideXAxis ? X_NUMBER : Y_NUMBER;
    const words = number.replace(/<[^>]*>|\u200b/g, '');
    const placed = clearOf(points, number, words, reach, places(words, spacing), labels);
    if (placed) numbers.push(placed.replace(/class="([^"]*)"/, `class="$1 ${isBesideXAxis ? 'scale-x' : 'scale-y'}"`));
    return tick;
  });
  return withoutNumbers.replace(/<\/svg>$/, () => `${numbers.join('')}</svg>`);
}

/** Places for the origin's name, as moves from where plane() writes it, in the order tried. */
const ORIGIN_PLACES = [[0, 0], [-14, 6], [-24, -6], [-4, 18], [-28, 14], [-22, -23], [-22, 22], [-40, -23], [-56, -23], [34, 4], [34, -40], [-6, -40], [-40, 0]];

/**
 * The finished picture with the origin's name moved, if it has to be, to a place that no curve or shaded edge runs through, and
 * drawn last, so that no grid ring is painted over it.
 */
export function originNameClearOfCurves(svg) {
  const points = curvePoints(svg, { withShadeEdges: true });
  const name = ORIGIN_NAME.exec(svg)?.[0];
  if (!name) return svg;
  const placed = clearOf(points, name, 'O', { up: 22, down: 2 }, ORIGIN_PLACES) ?? name;
  return svg.replace(name, '').replace(/<\/svg>$/, () => `${placed}</svg>`);
}
