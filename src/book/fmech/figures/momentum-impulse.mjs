// Figures for the Momentum and impulse in a straight line topic page (src/pages/courses/further-mechanics/momentum-impulse.html).
// Every figure is drawn by collisionLine() or forceDiagram() (src/book/fmech/figure-lib.mjs) from the
// numbers it shows, so a picture cannot disagree with the working on the page. The positive direction is drawn on every
// collision figure; a velocity is dashed and a force solid. A figure on a question carries only the question's given
// values: a title or description never gives an answer.
import { collisionLine, forceDiagram } from '../figure-lib.mjs';
import { curveThrough, dimension, fmt, guideLine, hatchPattern, hatchedArea, plainAxes, polygonOf, sketch, words } from '../figure-parts.mjs';

const RIGHT = 0;
const UP = 90;
const DOWN = 270;

/** Lesson 4's squash ball: the size of its impulse, in N s, and the two contact times compared, in seconds. */
export const SQUASH_BALL = Object.freeze({ impulse: 6.9, shortContact: 0.02, longContact: 0.04 });

/** The force of a real contact and its average: the hatched area under the curve equals the area of the dashed rectangle. */
function peakedForceFigure(meta) {
  const [originX, originY] = [100, 370];
  const [start, contact, peak] = [originX + 60, 420, 260];
  const forceAt = (fraction) => peak * Math.sin(Math.PI * fraction) ** 2; // its average over the contact is half its peak
  const average = peak / 2;
  const curve = Array.from({ length: 81 }, (_, step) => [start + (contact * step) / 80, originY - forceAt(step / 80)]);
  return sketch('impulseAreas', meta, 720, 440, [
    plainAxes({ origin: [originX, originY], width: 560, height: 300, xName: 'time', yName: 'force' }),
    hatchedArea(curve, meta.id, 'contact'),
    polygonOf([[start, originY], [start, originY - average], [start + contact, originY - average], [start + contact, originY]], 'curve-b', `data-average="${fmt(average)}" data-contact="${fmt(contact)}"`),
    curveThrough(curve, 'curve'),
    words([start + contact + 14, originY - average - 14], 'average', { anchor: 'start', small: true }),
    words([start + contact + 14, originY - average + 16], 'force', { anchor: 'start', small: true }),
  ], `data-peak="${fmt(peak)}"`, hatchPattern(meta.id, 'contact'));
}

/** Two contacts with the same impulse: short with a large average force, and twice as long with half of it. */
function sameImpulseFigure(meta) {
  const { impulse, shortContact, longContact } = SQUASH_BALL;
  const [originX, originY] = [110, 350];
  const [perSecond, perNewton] = [6000, 0.76];
  const contactArea = (left, contact, name) => {
    const [width, height] = [contact * perSecond, (impulse / contact) * perNewton];
    const corners = [[left, originY], [left, originY - height], [left + width, originY - height], [left + width, originY]];
    return [
      guideLine([originX, originY - height], [left, originY - height]),
      hatchedArea(corners, meta.id, name, `data-force="${fmt(impulse / contact)}" data-time="${fmt(contact)}"`), polygonOf(corners, 'frame'),
      words([originX - 14, originY - height + 8], fmt(impulse / contact), { anchor: 'end', small: true }),
      words([left + width / 2, originY - (impulse / longContact) * perNewton / 2 + 8], `${impulse} N s`, { small: true }),
      dimension([left, originY], [left + width, originY], -34, `${contact} s`, [0, 34, 'middle']),
    ];
  };
  return sketch('impulseAreas', meta, 720, 430, [
    plainAxes({ origin: [originX, originY], width: 560, height: 290, xName: 'time', yName: 'average force (N)' }),
    contactArea(originX + 60, shortContact, 'short'), contactArea(originX + 250, longContact, 'long'),
  ], '', hatchPattern(meta.id, 'short') + hatchPattern(meta.id, 'long', -45));
}

export const FIGURES = {
  // ---- lesson 1: momentum has a sign ----
  'momentum-impulse-trolleys': () => collisionLine({
    id: 'momentum-impulse-trolleys',
    title: 'Two trolleys on a straight track, one moving right and one moving left',
    desc: 'A track with the positive direction marked to the right. Trolley A, mass 2.5 kilograms, moves to the right at 6 metres per second. Trolley B, mass 4 kilograms, moves to the left at 3 metres per second.',
    bodies: [
      { label: 'A', mass: '2.5 kg', before: { label: '6 m s^-1', direction: 'right' } },
      { label: 'B', mass: '4 kg', before: { label: '3 m s^-1', direction: 'left' } },
    ],
    positive: 'right',
  }),

  // ---- lesson 2: a force acting for a time ----
  'momentum-impulse-sledge-push': () => forceDiagram({
    id: 'momentum-impulse-sledge-push',
    title: 'A sledge on level ice pushed by a horizontal force',
    desc: 'A block labelled sledge on a level surface. An arrow labelled W points down and an arrow labelled R points up. An arrow labelled 35 N points to the right: the push, which acts for 4 seconds.',
    body: 'block',
    bodyLabel: 'sledge',
    surface: 'below',
    forces: [{ label: 'W', angle: DOWN }, { label: 'R', angle: UP, rightAngle: true }, { label: '35 N', angle: RIGHT, length: 0.8 }],
  }),

  // ---- lesson 3: impulse equals the change in momentum ----
  'momentum-impulse-ball-caught': () => collisionLine({
    id: 'momentum-impulse-ball-caught',
    title: 'A ball moving to the right and then at rest after it is caught',
    desc: 'A track with the positive direction marked to the right. In the Before row a ball of mass 0.45 kilograms moves to the right at 18 metres per second. In the After row the ball is at rest.',
    bodies: [{ label: 'ball', mass: '0.45 kg', before: { label: '18 m s^-1', direction: 'right' }, after: null }],
    positive: 'right',
  }),

  // ---- lesson 4: a rebound ----
  'momentum-impulse-squash-ball': () => collisionLine({
    id: 'momentum-impulse-squash-ball',
    title: 'A ball hitting a wall and bouncing back, with the impulse of the wall on the ball',
    desc: 'A track with the positive direction marked to the right and a fixed wall on the right. Before: a ball of mass 0.3 kilograms moves to the right, towards the wall, at 14 metres per second. During the impact: the wall pushes the ball back with an impulse I to the left. After: the ball moves to the left at 9 metres per second.',
    bodies: [{ label: 'ball', mass: '0.3 kg', before: { label: '14 m s^-1', direction: 'right' }, after: { label: '9 m s^-1', direction: 'left' } }],
    positive: 'right',
    wall: 'right',
    impulses: true,
    key: true,
  }),
  'momentum-impulse-q-buffer': () => collisionLine({
    id: 'momentum-impulse-q-buffer',
    title: 'A trolley hitting a buffer and moving away',
    desc: 'A track with the positive direction marked to the right and a fixed buffer on the right. Before: a trolley of mass 6 kilograms moves to the right, towards the buffer, at 2.5 metres per second. After: the trolley moves to the left at 1.5 metres per second.',
    bodies: [{ label: 'T', mass: '6 kg', before: { label: '2.5 m s^-1', direction: 'right' }, after: { label: '1.5 m s^-1', direction: 'left' } }],
    positive: 'right',
    wall: 'right',
  }),

  // ---- lesson 4: the same impulse over a longer time ----
  'momentum-impulse-same-impulse': () => sameImpulseFigure({
    id: 'momentum-impulse-same-impulse',
    title: 'The same impulse from a short contact and from a contact twice as long',
    desc: 'A graph of average force in newtons against time, with two hatched rectangles. The first is tall and narrow: 345 newtons for 0.02 seconds. The second is low and wide: 172.5 newtons for 0.04 seconds. Each has the same area, labelled 6.9 newton seconds.',
  }),

  // ---- modelling assumptions: the average of a real contact force ----
  'momentum-impulse-average-force': () => peakedForceFigure({
    id: 'momentum-impulse-average-force',
    title: 'The force during a real contact, and the average force that gives the same impulse',
    desc: 'A graph of force against time for one contact. A curve starts at zero, rises to a peak and falls back to zero, and the area under it is hatched. A dashed rectangle covers the same length of time, with its top at the average force, below the peak. The area of the rectangle equals the hatched area under the curve.',
  }),
};
