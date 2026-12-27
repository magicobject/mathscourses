// Figures for the Elastic potential energy topic page (src/pages/courses/further-mechanics/elastic-energy.html). Every
// figure is drawn by forceGraph(), springLine() or energyBars() (src/book/fmech/figure-lib.mjs) from the numbers and
// letters it shows, so a picture cannot disagree with the working on the page. Every figure here belongs to a lesson's
// teaching, not to a question.
import { energyBars, forceGraph, springLine } from '../figure-lib.mjs';
import { arrowSvg, coil, dimension, dot, fmt, guideLine, hatchedArea, hatchPattern, namedArrow, plainAxes, polygonOf, sketch, solidLine, surface, uprightCoil, words } from '../figure-parts.mjs';

// ---------- pictures put together in this file ----------

/** Lesson 2's worked example: natural length 0.5 m and modulus 20 N, so 40 N for each metre of extension. */
export const STRETCHED_FURTHER = Object.freeze({ stiffness: 20 / 0.5, first: [0, 0.2], last: [0.1, 0.3] });

/** Two graphs of tension against extension, side by side: the work for the first 0.2 m and for the last 0.2 m of the stretch. */
function stretchingFurtherFigure(meta) {
  const { stiffness, first, last } = STRETCHED_FURTHER;
  const [perMetre, perNewton, originY] = [800, 19, 330];
  const energyAt = (extension) => (stiffness * extension ** 2) / 2;
  const panel = (originX, [from, to], name) => {
    const at = (extension) => [originX + extension * perMetre, originY - stiffness * extension * perNewton];
    const work = energyAt(to) - energyAt(from);
    const point = (extension, tension) => [originX + extension * perMetre, originY - tension * perNewton];
    const [labelAt, inside] = from === 0 ? [point(0.075, 6.4), point(0.15, 2.6)] : [point(0.1, 8.6), point(0.18, 3.6)]; // the label clear of the hatching, joined to it
    const marks = [from, to].filter((extension) => extension > 0);
    return [
      plainAxes({ origin: [originX, originY], width: 268, height: 250, xName: '', yName: 'T (N)' }),
      hatchedArea([[at(from)[0], originY], at(from), at(to), [at(to)[0], originY]], meta.id, name, `data-work="${fmt(work)}"`),
      marks.map((extension) => [
        guideLine([originX, at(extension)[1]], at(extension)), solidLine([at(extension)[0], originY], at(extension), 'shade-split'),
        words([at(extension)[0], originY + 28], `${extension}`, { small: true }), words([originX - 12, at(extension)[1] + 8], fmt(stiffness * extension), { anchor: 'end', small: true }),
      ]),
      solidLine(at(0), at(0.32), 'curve'),
      guideLine([labelAt[0] + 8, labelAt[1] + 8], inside), words(labelAt, `${fmt(work)} J`, { small: true }),
      words([originX + 134, originY + 64], 'extension (m)', { small: true, alt: true }),
    ];
  };
  return sketch('stretchingFurther', meta, 720, 410, [panel(70, first, 'first'), panel(420, last, 'last')], '', hatchPattern(meta.id, 'first') + hatchPattern(meta.id, 'last', -45));
}

/** Lesson 3's released particle: natural length and the extension at release, in metres, and half of it later. */
export const RELEASED_STRING = Object.freeze({ natural: 0.6, extensions: [0.2, 0.1, 0], mass: 0.2, modulus: 27 });
export const releasedSpeedAt = (extension) => {
  const { natural, extensions: [start], mass, modulus } = RELEASED_STRING;
  return Math.sqrt((modulus * (start ** 2 - extension ** 2)) / (natural * mass));
};

/** The particle on the table at three moments, to scale: held stretched, part of the way, and at the natural length. */
function releasedStringFigure(meta) {
  const [startX, unit, speedUnit] = [80, 640, 30];
  const { natural, extensions } = RELEASED_STRING;
  const naturalX = startX + natural * unit;
  const row = (extension, index) => {
    const y = 76 + 140 * index;
    const x = naturalX + extension * unit;
    const speed = releasedSpeedAt(extension);
    return [
      dot([startX, y], 7), words([startX - 16, y + 8], 'O', { anchor: 'end', small: true }), solidLine([startX, y], [x, y], 'line'), words([x + 22, y + 8], 'A', { anchor: 'start', small: true }),
      dimension([startX, y], [naturalX, y], 26, `${natural} m`, [0, -12, 'middle']), extension > 0 ? dimension([naturalX, y], [x, y], 26, `${extension} m`, [0, -12, 'middle']) : '', dot([x, y], 13),
      speed > 0 ? namedArrow([x, y + 34], 180, speed * speedUnit, `v_${index}`, [-12, 8, 'end'], { kind: 'velocity', small: true }) : words([x, y + 44], 'at rest', { small: true }),
    ];
  };
  return sketch('releasedString', meta, 720, 412, extensions.map(row), `data-speeds="${extensions.map((extension) => fmt(releasedSpeedAt(extension))).join(',')}"`);
}

/** Lesson 3's block and spring: as it touches the spring, and at rest at the greatest compression. */
function blockAndSpringFigure(meta) {
  const [wallX, naturalX, compressedX] = [660, 330, 430];
  const row = (y, springX) => [
    surface([40, y], [wallX, y], [-12, 14]), surface([wallX, y - 76], [wallX, y], [14, -12]),
    polygonOf([[springX - 90, y - 56], [springX, y - 56], [springX, y], [springX - 90, y]], 'body-block', 'data-body="block"'), words([springX - 45, y - 20], '2 kg', { small: true }),
    coil(springX, wallX, y - 28),
  ];
  const [touchingY, stoppedY] = [130, 330];
  return sketch('blockAndSpring', meta, 720, 420, [
    row(touchingY, naturalX), row(stoppedY, compressedX),
    namedArrow([naturalX - 90, touchingY - 78], 0, 90, '3 m s^-1', [12, 8, 'start'], { kind: 'velocity', small: true }),
    words([compressedX - 110, stoppedY - 20], 'at rest', { anchor: 'end', small: true }),
    guideLine([naturalX, touchingY], [naturalX, stoppedY + 44]), guideLine([compressedX, stoppedY], [compressedX, stoppedY + 44]), dimension([naturalX, stoppedY], [compressedX, stoppedY], -44, 'x', [0, 30, 'middle'], { guides: false }),
  ]);
}

/** Lesson 6's dropped ball, in metres: the drop to the top of the spring and the greatest compression the working finds. */
export const DROPPED_ONTO_SPRING = Object.freeze({ drop: 0.6, compression: 0.3 });

/** The ball above the standing spring, touching it, and at its lowest point, with the zero level through the lowest point. */
function ballOntoSpringFigure(meta) {
  const [unit, floorY, springTop, radius] = [210, 430, 240, 13];
  const { drop, compression } = DROPPED_ONTO_SPRING;
  const [startY, lowestY] = [springTop - drop * unit, springTop + compression * unit];
  const column = (x, topOfSpring, ballY) => [uprightCoil(x, topOfSpring, floorY), solidLine([x - 26, topOfSpring], [x + 26, topOfSpring], 'line'), dot([x, ballY - radius], radius)];
  return sketch('ballOntoSpring', meta, 720, 500, [
    surface([30, floorY], [690, floorY], [-12, 14]),
    guideLine([30, lowestY], [690, lowestY]), guideLine([110, startY], [640, startY]), guideLine([140, springTop], [520, springTop]),
    column(110, springTop, startY), column(290, springTop, springTop), column(470, lowestY, lowestY),
    dimension([186, startY], [186, springTop], 0, `${drop} m`, [14, 8, 'start'], { guides: false }), dimension([520, springTop], [520, lowestY], 0, 'x', [14, 8, 'start'], { guides: false }),
    dimension([610, startY], [610, lowestY], 0, `${drop} + x`, [-14, 0, 'end'], { guides: false }),
    words([690, lowestY + 30], 'zero level', { anchor: 'end', small: true }),
    words([110, floorY + 46], 'released', { small: true }), words([290, floorY + 46], 'touching', { small: true }), words([470, floorY + 46], 'lowest point', { small: true }),
  ], `data-falls="${fmt((springTop - startY) / unit)},${fmt((lowestY - springTop) / unit)}"`);
}

/** Lesson 4's particle projected upwards: at rest in equilibrium, then passing the natural-length level. */
function projectedUpFigure(meta) {
  const [ceilingY, naturalY, startY] = [40, 210, 300];
  const [startX, laterX] = [130, 370];
  const column = (x, y) => [surface([x - 50, ceilingY], [x + 50, ceilingY], [12, -14]), uprightCoil(x, ceilingY, y - 13), dot([x, y], 13), words([x - 20, y + 34], 'A', { anchor: 'end', small: true })];
  return sketch('projectedUp', meta, 720, 392, [
    guideLine([60, naturalY], [700, naturalY]), guideLine([60, startY], [700, startY]),
    column(startX, startY), column(laterX, naturalY),
    namedArrow([startX + 34, startY - 6], 90, 60, '1 m s^-1', [14, 14, 'start'], { kind: 'velocity', small: true }), namedArrow([laterX + 34, naturalY - 6], 90, 50, 'v', [14, 14, 'start'], { kind: 'velocity', small: true }),
    dimension([470, naturalY], [470, startY], 0, '0.05 m', [14, 8, 'start'], { guides: false }),
    words([700, naturalY - 14], 'natural length', { anchor: 'end', small: true }), words([700, startY + 32], 'zero level', { anchor: 'end', small: true }),
    words([startX, startY + 68], 'start', { small: true }), words([laterX, startY + 68], 'later', { small: true }),
  ]);
}

export const FIGURES = {
  // ---- lesson 1: stretching in four equal steps; the area under the tension graph ----
  'elastic-energy-steps': () => forceGraph({
    id: 'elastic-energy-steps',
    against: 'distance',
    forceName: 'T',
    points: [[0, 0], [0.4, 80]],
    x: [0, 0.4, 0.1],
    y: [0, 80, 20],
    shade: { from: 0, to: 0.4, split: [0.1, 0.2, 0.3] },
    lineLabel: 'T',
    title: 'The tension in a spring of stiffness 200 newtons per metre against its extension, with the area under the line split into four strips',
    desc: 'A graph of tension in newtons against extension in metres. A straight line labelled T rises from the origin to 80 newtons at an extension of 0.4 metres. The triangle under the line is hatched and split by vertical lines at 0.1, 0.2 and 0.3 metres into four strips, one for each step of the stretch. Each strip is taller than the one before, because the tension grows as the spring stretches.',
  }),

  // ---- lesson 4: vertical, released at the natural length ----
  'elastic-energy-vertical': () => springLine({
    id: 'elastic-energy-vertical',
    kind: 'spring',
    naturalLabel: 'l',
    rows: [
      { label: 'released', length: 1, bodyLabel: 'A' },
      { label: 'lowest point', length: 1.4, extensionLabel: 'x', bodyLabel: 'A' },
    ],
    zeroLevel: { at: 1, label: 'zero level' },
    title: 'A particle on a vertical spring, released at the natural length and at its lowest point',
    desc: 'Two vertical springs hang from a ceiling side by side. On the left the spring has its natural length l and a particle A at its end; a solid line across the picture at that end is labelled zero level. On the right the same spring is longer, with A at its lowest point below the zero level, and the length below the dashed natural-length line is labelled x: the extension, measured from the natural length.',
  }),

  // ---- lesson 5: slack, then taut ----
  'elastic-energy-bungee': () => springLine({
    id: 'elastic-energy-bungee',
    kind: 'string',
    naturalLabel: 'l',
    rows: [
      { label: 'falling: slack', length: 0.6, bodyLabel: 'A' },
      { label: 'natural length', length: 1, bodyLabel: 'A' },
      { label: 'lowest point', length: 2, extensionLabel: 'x', bodyLabel: 'A' },
    ],
    zeroLevel: { at: 2, label: 'zero level' },
    title: 'A particle falling on an elastic string from the fixed point: slack, at the natural length and at the lowest point',
    desc: 'Three strings hang from a ceiling side by side, with a dashed line across the picture at the natural length l. On the left the string is shorter than its natural length and drawn as a wave: it is slack while particle A falls. In the middle the string is straight and has its natural length, so it is about to become taut. On the right A is at its lowest point and the extra length below the dashed line is labelled x: the extension. A solid line across the picture at the lowest point is labelled zero level.',
  }),

  // ---- lesson 7: greatest speed at the equilibrium position ----
  'elastic-energy-three-positions': () => springLine({
    id: 'elastic-energy-three-positions',
    kind: 'spring',
    naturalLabel: '1 m',
    rows: [
      { label: 'released', length: 1, bodyLabel: 'A' },
      { label: 'equilibrium', length: 1.2, extensionLabel: '0.2 m', bodyLabel: 'A' },
      { label: 'lowest point', length: 1.4, extensionLabel: '0.4 m', bodyLabel: 'A' },
    ],
    zeroLevel: { at: 1.4, label: 'zero level' },
    title: 'A 2 kilogram particle on a vertical spring: released at the natural length, at the equilibrium position and at the lowest point',
    desc: 'Three vertical springs hang from a ceiling side by side, with a dashed line across the picture at the natural length, 1 metre. On the left particle A is at the end of the spring at its natural length, where it is released. In the middle A is at the equilibrium position, with an extension of 0.2 metres. On the right A is at its lowest point, with an extension of 0.4 metres. A solid line across the picture at the lowest point is labelled zero level.',
  }),
  'elastic-energy-bars': () => energyBars({
    id: 'elastic-energy-bars',
    states: [
      { label: 'Released', parts: [{ kind: 'gravitational', value: 7.84 }] },
      { label: 'Equilibrium', parts: [{ kind: 'kinetic', value: 1.96 }, { kind: 'gravitational', value: 3.92 }, { kind: 'elastic', value: 1.96 }] },
      { label: 'Lowest point', parts: [{ kind: 'elastic', value: 7.84 }] },
    ],
    title: 'The 2 kilogram particle on the spring: kinetic, gravitational and elastic energy at three positions, to one scale',
    desc: 'Three bars of the same total height, 7.84 joules, with the zero level at the lowest point. Released: gravitational potential energy 7.84 joules. Equilibrium: kinetic energy 1.96 joules, gravitational potential energy 3.92 joules and elastic potential energy 1.96 joules. Lowest point: elastic potential energy 7.84 joules.',
  }),

  // ---- lesson 2: stretching further ----
  'elastic-energy-further': () => stretchingFurtherFigure({
    id: 'elastic-energy-further',
    title: 'The work done in the first 0.2 metres of a stretch, and in stretching from 0.1 metres to 0.3 metres',
    desc: 'Two graphs of tension T in newtons against extension in metres, side by side, with the same line through the origin. On the left the triangle under the line from 0 to 0.2 metres is hatched and labelled 0.8 joules. On the right the strip under the line from 0.1 to 0.3 metres is hatched and labelled 1.6 joules. Both are 0.2 metres wide, and the strip is taller, because the tension there is larger.',
  }),

  // ---- lesson 3: horizontal motion ----
  'elastic-energy-released': () => releasedStringFigure({
    id: 'elastic-energy-released',
    title: 'A particle on an elastic string on a smooth table at three moments after it is held stretched',
    desc: 'Three rows, each a string from the fixed point O to the particle A, drawn to scale with the natural length 0.6 metres marked. First the string is stretched by 0.2 metres and A is at rest. Next the extension is 0.1 metres, and a dashed arrow v 1 points towards O. Last the string is at its natural length and about to go slack, and a longer dashed arrow v 2 points towards O.',
  }),
  'elastic-energy-block': () => blockAndSpringFigure({
    id: 'elastic-energy-block',
    title: 'A block sliding into a spring, and the same block at rest at the greatest compression',
    desc: 'Two rows, each a block of mass 2 kilograms on a smooth floor with a horizontal spring between it and a wall on the right. In the first the block touches the end of the spring, which has its natural length, and a dashed arrow shows the block moving at 3 metres per second towards the wall. In the second the block is at rest and the spring is shorter by a length labelled x.',
  }),

  // ---- lesson 4: projected up from equilibrium ----
  'elastic-energy-projected-up': () => projectedUpFigure({
    id: 'elastic-energy-projected-up',
    title: 'A particle on a hanging spring, projected upwards from its equilibrium position, and passing the natural-length level',
    desc: 'Two vertical springs hang side by side. On the left, labelled start, the particle A hangs at the zero level and a dashed arrow shows it moving up at 1 metre per second. On the right, labelled later, A passes the level where the spring has its natural length, and a dashed arrow v points up. The natural-length level is 0.05 metres above the zero level.',
  }),

  // ---- lesson 6: a ball dropped onto a spring ----
  'elastic-energy-dropped': () => ballOntoSpringFigure({
    id: 'elastic-energy-dropped',
    title: 'A ball released above a spring that stands on the floor, touching the spring, and at its lowest point',
    desc: 'Three stages side by side above a floor. First the ball is released 0.6 metres above the top of the spring. Next it touches the spring, which has its natural length. Last the ball is at its lowest point and the spring is compressed by x. A dashed line through the lowest point is the zero level. One dimension line runs from the release level down to the zero level and is labelled 0.6 plus x.',
  }),
};
