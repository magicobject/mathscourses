// Figures for the Motion in a vertical circle topic page (src/pages/courses/further-mechanics/vertical-circles.html).
// Every circle is drawn by verticalCircle() and every energy picture by energyBars() (src/book/fmech/figure-lib.mjs)
// from the values it shows, so a picture cannot disagree with the working on the page. The particle goes round
// anticlockwise, so at the lowest point it moves to the right. Angles are measured from the downward vertical through
// O. A force is a solid arrow and a velocity a dashed arrow along the tangent.
import { verticalCircle, energyBars } from '../figure-lib.mjs';

const weight = { label: 'mg', along: 'weight' };
const tension = { label: 'T', along: 'centre' };

export const FIGURES = {
  // ---- lesson 1: not constant speed ----
  'vertical-circles-bars': () => energyBars({
    id: 'vertical-circles-bars',
    title: 'The energy of a particle on a string at the lowest point, level with the centre and at the highest point, to one scale',
    desc: 'Three bars of the same total height, 2.5 joules. At the lowest point: kinetic energy 2.5 joules. Level with the centre: kinetic energy 1.52 joules and gravitational potential energy 0.98 joules. At the highest point: kinetic energy 0.54 joules and gravitational potential energy 1.96 joules.',
    states: [
      { label: 'Lowest', parts: [{ kind: 'kinetic', value: 2.5 }] },
      { label: 'Side', parts: [{ kind: 'kinetic', value: 1.52 }, { kind: 'gravitational', value: 0.98 }] },
      { label: 'Highest', parts: [{ kind: 'kinetic', value: 0.54 }, { kind: 'gravitational', value: 1.96 }] },
    ],
  }),

  // ---- lesson 2: speed from energy ----
  'vertical-circles-heights': () => verticalCircle({
    id: 'vertical-circles-heights',
    title: 'How high a particle on a vertical circle is above the lowest point',
    desc: 'A circle in a vertical plane with centre O and radius r. A particle on a string is at the lowest point A, moving to the right at speed u, and again at B, at an angle theta from the downward vertical through O, moving at speed v along the tangent. Dashed horizontal lines through A and B are joined by a height marked r times one minus cos theta.',
    support: 'string',
    radiusLabel: 'r',
    positions: [
      { angle: 0, label: 'A', speedLabel: 'u' },
      { angle: 65, label: 'B', angleLabel: 'θ', speedLabel: 'v' },
    ],
    levels: { from: 0, to: 65, label: 'r(1 - cos θ)' },
  }),

  // ---- lesson 3: the lowest point ----
  'vertical-circles-bottom': () => verticalCircle({
    id: 'vertical-circles-bottom',
    title: 'The forces on a particle at the lowest point of a vertical circle',
    desc: 'A circle in a vertical plane with centre O and radius 0.8 metres. A particle on a string is at the lowest point, moving to the right at 6 metres per second. The tension T points up, along the string to O. The weight mg points down.',
    support: 'string',
    radiusLabel: '0.8 m',
    positions: [{ angle: 0, speedLabel: '6 m s^-1', forces: [tension, weight] }],
  }),

  // ---- lesson 4: the highest point ----
  'vertical-circles-top': () => verticalCircle({
    id: 'vertical-circles-top',
    title: 'The forces on a particle at the highest point of a vertical circle',
    desc: 'A circle in a vertical plane with centre O and radius 0.5 metres. A particle on a string is at the highest point, moving to the left at 4 metres per second. The tension T points down, along the string to O, and the weight mg also points down, side by side with it.',
    support: 'string',
    radiusLabel: '0.5 m',
    positions: [{ angle: 180, speedLabel: '4 m s^-1', forces: [tension, weight] }],
  }),

  // ---- lesson 5: level with the centre ----
  'vertical-circles-side': () => verticalCircle({
    id: 'vertical-circles-side',
    title: 'The forces on a particle level with the centre of a vertical circle',
    desc: 'A circle in a vertical plane with centre O and radius r. A particle on a horizontal string is level with O on the right, moving straight up at speed v. The tension T points left, along the string to O. The weight mg points down, along the tangent.',
    support: 'string',
    radiusLabel: 'r',
    positions: [{ angle: 90, speedLabel: 'v', forces: [tension, weight] }],
  }),

  // ---- lesson 6: any angle ----
  'vertical-circles-angle': () => verticalCircle({
    id: 'vertical-circles-angle',
    title: 'The forces on a particle at an angle theta from the downward vertical, in the lower half',
    desc: 'A circle in a vertical plane with centre O and radius r. A particle on a string is at an angle theta from the downward vertical through O, in the lower half of the circle, moving at speed v along the tangent. The tension T points along the string to O. The weight mg points straight down, at the angle theta to the line of the string.',
    support: 'string',
    radiusLabel: 'r',
    positions: [{ angle: 60, angleLabel: 'θ', speedLabel: 'v', forces: [tension, weight] }],
  }),
  'vertical-circles-upper': () => verticalCircle({
    id: 'vertical-circles-upper',
    title: 'The forces on a particle in the upper half of a vertical circle',
    desc: 'A circle in a vertical plane with centre O and radius r. A particle on a string is at an angle theta from the downward vertical, more than 90 degrees, so it is above the level of O, moving at speed v along the tangent. The tension T points along the string to O. The weight mg points straight down, so it has a part towards O.',
    support: 'string',
    radiusLabel: 'r',
    positions: [{ angle: 120, angleLabel: 'θ', speedLabel: 'v', forces: [tension, weight] }],
  }),
  'vertical-circles-hoop': () => verticalCircle({
    id: 'vertical-circles-hoop',
    title: 'A ball running round the inside of a smooth vertical hoop',
    desc: 'A smooth circular hoop in a vertical plane with centre O and radius 1.4 metres. A ball on its inside is at 120 degrees from the downward vertical, moving at speed v along the tangent. The normal reaction R of the hoop points to O. The weight mg points down.',
    support: 'inside',
    radiusLabel: '1.4 m',
    positions: [{ angle: 120, angleLabel: '120°', speedLabel: 'v', forces: [{ label: 'R', along: 'centre' }, weight] }],
  }),
};
