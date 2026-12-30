// Glossary pictures for probability: Venn diagrams, a tree and a two-way table. { '<term id>': '<svg ...>' }.
// The hatched regions are polygons worked out from the two circles, so a shaded overlap is exactly the overlap.
import { canvas, SYM } from '../../fstats/term-figures/draw.mjs';

const BOX = { left: 24, top: 44, right: 296, bottom: 176 };
const RADIUS = 48;
const CIRCLE_A = { x: 132, y: 112 };
const CIRCLE_B = { x: 188, y: 112 };
const CUP = String.fromCodePoint(0x222a);
const CAP = String.fromCodePoint(0x2229);
const PRIME = String.fromCodePoint(0x2032);
const DEGREE = Math.PI / 180;
const arcPoints = ({ x, y }, fromDegrees, toDegrees) => {
  const steps = 60;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (fromDegrees + ((toDegrees - fromDegrees) * i) / steps) * DEGREE;
    return [x + RADIUS * Math.cos(angle), y + RADIUS * Math.sin(angle)];
  });
};
/** The angle, seen from a centre, between the line of centres and a crossing point of the two circles. */
const crossing = Math.acos((CIRCLE_B.x - CIRCLE_A.x) / 2 / RADIUS) / DEGREE;
const REGIONS = {
  a: arcPoints(CIRCLE_A, 0, 360),
  b: arcPoints(CIRCLE_B, 0, 360),
  both: [...arcPoints(CIRCLE_A, -crossing, crossing), ...arcPoints(CIRCLE_B, 180 - crossing, 180 + crossing)],
  either: [...arcPoints(CIRCLE_A, crossing, 360 - crossing), ...arcPoints(CIRCLE_B, crossing - 180, 180 - crossing)],
};
/** The rectangle with circle A cut out: round the box, across to the circle, round it the other way and back. */
const OUTSIDE_A = [
  [BOX.left, CIRCLE_A.y], [BOX.left, BOX.top], [BOX.right, BOX.top], [BOX.right, BOX.bottom], [BOX.left, BOX.bottom], [BOX.left, CIRCLE_A.y],
  ...arcPoints(CIRCLE_A, 180, -180),
];

function venn({ id, caption, below = '', region = null, kind = 'a', circles = [['A', CIRCLE_A], ['B', CIRCLE_B]], decorate = () => {}, ariaLabel }) {
  const c = canvas({ id, height: below ? 206 : 184, x: [0, 1], y: [0, 1] });
  c.raw(`<rect class="tf-box" x="${BOX.left}" y="${BOX.top}" width="${BOX.right - BOX.left}" height="${BOX.bottom - BOX.top}"/>`);
  if (region) c.region(region, kind);
  for (const [name, { x, y }] of circles) {
    c.raw(`<circle class="tf-bar-outline" cx="${x}" cy="${y}" r="${RADIUS}"/>`);
    c.pixelText(x + (circles.length === 1 || x < 160 ? -1 : 1) * 46, y - 38, name, { cls: 'big nv halo' });
  }
  c.raw(`<rect class="tf-bar-outline" x="${BOX.left}" y="${BOX.top}" width="${BOX.right - BOX.left}" height="${BOX.bottom - BOX.top}"/>`);
  c.pixelText(160, 24, caption, { cls: 'nv' });
  if (below) c.pixelText(160, 198, below, { cls: 'small' });
  decorate(c);
  return c.done(ariaLabel);
}
const vennDiagram = venn({
  id: 'tf-venn-diagram', caption: 'a circle for each event', below: 'the rectangle is the whole sample space',
  decorate: (c) => c.pixelText(108, 117, 'only A', { cls: 'small' }).pixelText(160, 117, 'both', { cls: 'small' }).pixelText(212, 117, 'only B', { cls: 'small' }).pixelText(270, 166, 'neither', { cls: 'small' }),
  ariaLabel: 'A Venn diagram: two overlapping circles, A and B, inside a rectangle. The four regions are named: only A, both, only B, and neither, which is outside the circles.',
});
const intersection = venn({
  id: 'tf-intersection', caption: `A ${CAP} B: both happen`, region: REGIONS.both,
  ariaLabel: 'Two overlapping circles, A and B, inside a rectangle. Only the overlap of the circles is hatched: the intersection, where both events happen.',
});
const union = venn({
  id: 'tf-union', caption: `A ${CUP} B: A, or B, or both`, region: REGIONS.either,
  ariaLabel: 'Two overlapping circles, A and B, inside a rectangle. Everything inside either circle is hatched, the overlap included: the union of the events.',
});
const complement = venn({
  id: 'tf-complement', caption: `A${PRIME}: everything not in A`, region: OUTSIDE_A, circles: [['A', CIRCLE_A]],
  ariaLabel: 'One circle, A, inside a rectangle. Everything outside the circle is hatched and the inside of the circle is left clear: the complement of A.',
});
const mutuallyExclusive = venn({
  id: 'tf-mutually-exclusive-events', caption: 'no overlap: they cannot both happen', circles: [['A', { x: 100, y: 112 }], ['B', { x: 220, y: 112 }]],
  ariaLabel: 'Two separate circles, A and B, inside a rectangle. The circles do not touch, because the events cannot both happen.',
});
const conditionalProbability = venn({
  id: 'tf-conditional-probability', caption: 'given B, look only inside circle B', region: REGIONS.both, below: 'the hatched part, as a share of circle B',
  decorate: (c) => c.raw(`<circle class="line-red" cx="${CIRCLE_B.x}" cy="${CIRCLE_B.y}" r="${RADIUS}"/>`),
  ariaLabel: 'Two overlapping circles, A and B, inside a rectangle. Circle B has a thick red outline and its overlap with A is hatched: the probability of A given B compares the hatched part with the whole of circle B.',
});

const treeDiagram = (() => {
  const c = canvas({ id: 'tf-tree-diagram', height: 250, x: [0, 1], y: [0, 1] });
  const start = [22, 140];
  const first = [['A', 88], [`A${PRIME}`, 192]];
  c.pixelText(160, 18, 'multiply along a path', { cls: 'nv' });
  c.pixelText(160, 38, 'add the paths you want', { cls: 'nv' });
  for (const [name, y] of first) {
    c.pixelSeg(start[0], start[1], 110, y);
    c.pixelText(124, y + 5, name, { cls: 'big nv' });
    for (const [secondName, shift] of [['B', -26], [`B${PRIME}`, 26]]) {
      const chosen = name === 'A' && secondName === 'B';
      c.pixelSeg(142, y, 232, y + shift, chosen ? 'line-red' : 'line');
      c.pixelText(240, y + shift + 5, `${name} and ${secondName}`, { cls: chosen ? 'small hi' : 'small', anchor: 'start' });
    }
  }
  c.pixelSeg(start[0], start[1], 110, 88, 'line-red');
  return c.done('A tree diagram with two stages. Two branches leave the starting point, for A happening and A not happening, and two more leave each of those for B. One path, A and then B, is drawn in red: multiply along it to find the probability of both.');
})();

const twoWayTable = (() => {
  const c = canvas({ id: 'tf-two-way-table', height: 190, x: [0, 1], y: [0, 1] });
  const rows = [['', 'tea', 'coffee', 'total'], ['adult', '12', '18', '30'], ['child', '9', '1', '10'], ['total', '21', '19', '40']];
  rows.forEach((cells, row) => cells.forEach((text, column) => {
    const isTotal = row > 0 && column > 0 && (row === 3 || column === 3);
    const isHeading = row === 0 || column === 0;
    if (row === 0 && column === 0) return;
    c.raw(`<rect class="${isTotal ? 'tf-box-hi' : 'tf-box'}" x="${20 + column * 70}" y="${36 + row * 36}" width="70" height="36"/>`);
    c.pixelText(55 + column * 70, 59 + row * 36, text, { cls: isHeading ? 'nv' : '' });
  }));
  c.pixelText(160, 20, 'each member is counted in one cell', { cls: 'nv' });
  return c.done('A two-way table with adult and child down the side and tea and coffee across the top. Each cell holds a count, and the shaded cells at the ends hold the totals of the rows and columns.');
})();

const DIE_FACES = [1, 2, 3, 4, 5, 6];
function dieOutcomes({ id, caption, inEvent, ariaLabel, decorate = () => {} }) {
  const c = canvas({ id, height: 140, x: [0, 1], y: [0, 1] });
  c.pixelText(160, 22, caption, { cls: 'nv' });
  c.raw('<rect class="tf-box" x="14" y="40" width="292" height="86" rx="6"/>');
  DIE_FACES.forEach((face, i) => {
    c.raw(`<rect class="${inEvent(face) ? 'tf-box-red' : 'tf-box'}" x="${29 + i * 45}" y="66" width="36" height="36" rx="5"/>`);
    c.pixelText(47 + i * 45, 90, String(face), { cls: 'big' });
  });
  decorate(c);
  return c.done(ariaLabel);
}
const sampleSpace = dieOutcomes({
  id: 'tf-sample-space', caption: 'rolling a dice: every outcome', inEvent: () => false,
  ariaLabel: 'A box holding the six faces of a dice, each in its own square: together they are the sample space, every outcome that can happen.',
});
const event = dieOutcomes({
  id: 'tf-event', caption: 'the event "roll an even number"', inEvent: (face) => face % 2 === 0,
  ariaLabel: 'A box holding the six faces of a dice, each in its own square. The squares of the even faces have a thick red outline and are shaded: together they are the event of rolling an even number.',
});

export const FIGS = {
  'sample-space': sampleSpace,
  event,
  'venn-diagram': vennDiagram,
  complement,
  intersection,
  union,
  'mutually-exclusive-events': mutuallyExclusive,
  'conditional-probability': conditionalProbability,
  'tree-diagram': treeDiagram,
  'two-way-table': twoWayTable,
};
