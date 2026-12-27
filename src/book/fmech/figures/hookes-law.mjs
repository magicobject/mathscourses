// Figures for the Hooke's law topic page (src/pages/courses/further-mechanics/hookes-law.html). Every figure is drawn by
// springLine(), forceGraph(), forceDiagram() or inclinedPlane() (src/book/fmech/figure-lib.mjs), or by twoStringsRow() below, from the numbers and
// letters it shows, so a picture cannot disagree with the working on the page. A force is a solid arrow. A figure on a
// question carries only the question's given values: no title or description gives an answer.
import { forceDiagram, forceGraph, inclinedPlane, springLine } from '../figure-lib.mjs';
import { arrowSvg, dimension, dot, fmt, sketch, solidLine, surface, words } from '../figure-parts.mjs';

const RIGHT = 0;
const UP = 90;
const LEFT = 180;
const DOWN = 270;

const weight = { label: 'mg', angle: DOWN };

/** Lesson 6's worked example, in metres: the two natural lengths, the two extensions and the distance between the fixed points. */
export const TWO_STRINGS = Object.freeze({ natural: [0.8, 1.2], extensions: [0.36, 0.24], between: 2.6 });

/** Two taut strings in one line, to scale, with the natural lengths and the extensions adding up to the distance between the fixed points. */
function twoStringsRow(meta) {
  const { natural: [left, right], extensions: [leftStretch, rightStretch], between } = TWO_STRINGS;
  const [startX, y] = [60, 104];
  const at = (metres) => [startX + (600 * metres) / between, y];
  const stops = [0, left, left + leftStretch, left + leftStretch + rightStretch, between].map(at);
  const above = ['l_1', 'x_1', 'x_2', 'l_2'].map((name, index) => dimension(stops[index], stops[index + 1], 40, name, [0, -14, 'middle']));
  return sketch('twoStrings', meta, 720, 210, [
    above, dimension(stops[0], stops[4], -46, 'd', [0, 36, 'middle']),
    solidLine(stops[0], stops[4], 'line'), dot(stops[0], 7), dot(stops[4], 7), dot(stops[2], 14),
  ], `data-stops="${stops.map(([x]) => fmt(x)).join(',')}"`);
}

/** Lesson 3's strings of one material, in metres: the shorter natural length, and the stretch of each such piece under the same pull. */
export const SAME_MATERIAL = Object.freeze({ piece: 1, stretch: 0.05, pull: 10 });

/** One piece stretched; two pieces end to end at their natural length; the two pieces stretched by the same pull. */
function piecesFigure(meta) {
  const { piece, stretch, pull } = SAME_MATERIAL;
  const [startX, unit, stretchDrawn] = [56, 245, 4]; // the stretches are drawn four times as large as the lengths, as the caption says
  const [natural, extra] = [piece * unit, stretch * stretchDrawn * unit];
  const row = (y, pieces, isStretched, heading) => {
    const stops = [startX];
    for (let index = 0; index < pieces; index += 1) stops.push(stops.at(-1) + natural, ...(isStretched ? [stops.at(-1) + natural + extra] : []));
    const end = [stops.at(-1), y];
    const joins = stops.filter((_, index) => index > 0 && index < stops.length - 1 && index % (isStretched ? 2 : 1) === 0);
    return [
      words([24, y - 86], heading, { anchor: 'start', small: true }), surface([startX, y - 30], [startX, y + 30], [-14, 12]), solidLine([startX, y], end, 'line'),
      stops.slice(1).map((x, index) => dimension([stops[index], y], [x, y], 28, `${isStretched && index % 2 === 1 ? stretch : piece}`, [0, -12, 'middle'])),
      [...joins, end[0]].map((x) => dot([x, y], 7)),
      isStretched ? [arrowSvg(end[0] + 8, y, end[0] + 58, y, { data: ` data-force="${pull} N"` }), words([end[0] + 58, y + 36], `${pull} N`, { anchor: 'end', small: true })] : '',
    ];
  };
  return sketch('piecesOfString', meta, 720, 510, [row(120, 1, true, 'the 1 m string, pulled'), row(286, 2, false, 'the 2 m string, not stretched'), row(452, 2, true, 'the 2 m string, pulled')], `data-stretch-drawn="${stretchDrawn}"`);
}

export const FIGURES = {
  // ---- lesson 1: natural length and extension ----
  'hookes-law-natural-length': () => springLine({
    id: 'hookes-law-natural-length',
    kind: 'string',
    naturalLabel: 'l',
    rows: [
      { label: 'natural length', length: 1 },
      { label: 'hanging at rest', length: 1.4, extensionLabel: 'x', bodyLabel: 'particle' },
    ],
    title: 'A string at its natural length, and the same string with a particle hanging from it',
    desc: 'Two vertical strings hang from a ceiling, side by side. On the left the string has its natural length, labelled l, and a dashed line across the picture marks where its end is. On the right the same string has a particle hanging from its end, and the string is longer. The extra length below the dashed line is labelled x: the extension. The stretched length is the natural length l plus the extension x.',
  }),

  // ---- lesson 2: Hooke's law ----
  'hookes-law-graph': () => forceGraph({
    id: 'hookes-law-graph',
    against: 'distance',
    forceName: 'T',
    points: [[0, 0], [0.4, 48]],
    x: [0, 0.4, 0.1],
    y: [0, 48, 12],
    lineLabel: 'T',
    title: 'The tension in a string against its extension, up to its elastic limit',
    desc: 'A graph of tension in newtons against extension in metres. A straight line labelled T starts at the origin and rises steadily to the right, up to the elastic limit of the string. Equal steps of extension give equal steps of tension.',
  }),

  // ---- lesson 4: springs can push; strings go slack ----
  'hookes-law-spring-states': () => springLine({
    id: 'hookes-law-spring-states',
    kind: 'spring',
    naturalLabel: 'l',
    rows: [
      { label: 'natural length', length: 1 },
      { label: 'stretched', length: 1.5, extensionLabel: 'x', bodyLabel: 'A' },
      { label: 'compressed', length: 0.7, extensionLabel: 'x', bodyLabel: 'A' },
    ],
    title: 'A spring at its natural length, stretched and compressed',
    desc: 'Three vertical springs hang from a ceiling side by side, with a dashed line across the picture at the natural length l. The first has its natural length. The second is longer, with a particle A at its end below the dashed line, and the extra length is labelled x: the extension. The third is shorter, with a particle A at its end above the dashed line, and the missing length is labelled x: the compression.',
  }),
  'hookes-law-string-slack': () => springLine({
    id: 'hookes-law-string-slack',
    kind: 'string',
    orientation: 'horizontal',
    naturalLabel: 'l',
    rows: [
      { label: 'taut', length: 1.4, extensionLabel: 'x', bodyLabel: 'A' },
      { label: 'slack', length: 0.7, bodyLabel: 'A' },
    ],
    title: 'The same string taut and slack',
    desc: 'Two horizontal strings run from a wall on the left, with a dashed vertical line at the natural length l. The upper string is straight and reaches past the dashed line to a particle A; the extra length is labelled x: the extension. The lower string is shorter than its natural length, so it is drawn as a wave: it is slack.',
  }),

  // ---- lesson 5: hanging in equilibrium ----
  'hookes-law-hanging': () => forceDiagram({
    id: 'hookes-law-hanging',
    title: 'A particle hanging at rest from an elastic string',
    desc: 'A particle labelled A, hanging from a string that is not drawn. An arrow labelled T points up: the tension in the string. An arrow labelled mg points down: the weight. The two arrows are the same length because the particle is at rest.',
    body: 'particle',
    bodyLabel: 'A',
    surface: null,
    forces: [weight, { label: 'T', angle: UP }],
  }),

  // ---- lesson 6: two strings, and a slope ----
  'hookes-law-two-lengths': () => twoStringsRow({
    id: 'hookes-law-two-lengths',
    title: 'A particle between two stretched strings, with every length marked along one line',
    desc: 'Two fixed points with a particle between them on a straight line, a string from each point to the particle. Above the line four lengths are marked end to end: l 1, the natural length of the left string; x 1, its extension, which reaches the particle; x 2, the extension of the right string; and l 2, its natural length. Below the line one length d runs from one fixed point to the other, so the four lengths add up to d.',
  }),
  'hookes-law-two-strings': () => forceDiagram({
    id: 'hookes-law-two-strings',
    title: 'A particle at rest on a smooth table between two elastic strings',
    desc: 'A block labelled A on a horizontal table. An arrow labelled mg points down and an arrow labelled R points up. An arrow labelled T1 points to the left and an arrow labelled T2 points to the right: the tensions in the two strings. The two arrows are the same length because the particle is at rest and the table is smooth.',
    body: 'block',
    bodyLabel: 'A',
    surface: 'below',
    forces: [weight, { label: 'R', angle: UP, rightAngle: true }, { label: 'T_1', angle: LEFT }, { label: 'T_2', angle: RIGHT }],
  }),
  'hookes-law-slope': () => inclinedPlane({
    id: 'hookes-law-slope',
    title: 'A particle held at rest on a smooth slope by an elastic string up the slope',
    desc: 'A block labelled A on a slope that rises to the right at an angle theta. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the slope at a right angle: the normal reaction. An arrow labelled T points up the slope: the tension in the string.',
    angle: 30,
    angleLabel: 'θ',
    bodyLabel: 'A',
    forces: [weight, { label: 'R', angle: UP, frame: 'slope', rightAngle: true }, { label: 'T', angle: RIGHT, frame: 'slope' }],
  }),
  'hookes-law-q-slope': () => inclinedPlane({
    id: 'hookes-law-q-slope',
    title: 'A particle of mass 4 kilograms held on a smooth slope at 30 degrees by a string up the slope',
    desc: 'A block labelled 4 kg on a slope that rises to the right at 30 degrees. An arrow labelled mg points straight down: the weight. An arrow labelled R points away from the slope at a right angle: the normal reaction. An arrow labelled T points up the slope: the tension in the string.',
    angle: 30,
    angleLabel: '30°',
    bodyLabel: '4 kg',
    forces: [weight, { label: 'R', angle: UP, frame: 'slope', rightAngle: true }, { label: 'T', angle: RIGHT, frame: 'slope' }],
  }),

  // ---- lesson 3: the longer string is two shorter ones joined ----
  'hookes-law-two-pieces': () => piecesFigure({
    id: 'hookes-law-two-pieces',
    title: 'A 1 metre string and a 2 metre string of the same material, each pulled with 10 newtons',
    desc: 'Three rows, with lengths in metres. In the first the 1 metre string is pulled with 10 newtons and its length is marked as 1 and then 0.05, its extension. In the second the 2 metre string is not stretched, and a dot at its middle marks it as two pieces of 1 metre each. In the third the 2 metre string is pulled with 10 newtons, and each of its two pieces is marked as 1 and then 0.05, so its end has moved by two extensions.',
  }),
};
