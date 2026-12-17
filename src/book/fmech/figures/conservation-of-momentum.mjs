// Figures for the Collisions in a line: conservation of momentum topic page
// (src/pages/courses/further-mechanics/conservation-of-momentum.html). Every figure is drawn by collisionLine()
// (src/book/fmech/figure-lib.mjs) from the numbers it shows, so a picture cannot disagree with the working on the page.
// An unknown velocity after a collision is a letter, drawn in the positive direction. A figure on a question carries
// only the question's given values and a letter for what is asked: no title or description gives an answer.
import { collisionLine } from '../figure-lib.mjs';

const speed = (text, direction) => (direction ? { label: `${text} m s^-1`, direction } : { label: `${text} m s^-1` });

export const FIGURES = {
  // ---- lesson 1: equal and opposite impulses ----
  'conservation-of-momentum-impulses': () => collisionLine({
    id: 'conservation-of-momentum-impulses',
    title: 'Cart A catches cart B on a smooth rail, with the impulse each exerts on the other',
    desc: 'Three rows on one track, with right as the positive direction. Before: cart A, 6 kg, moves right at 5 metres per second; cart B, 4 kg, is at rest. During the impact: a solid arrow of 18 newton seconds pushes B to the right and an equal solid arrow pushes A to the left. After: A moves right at 2 metres per second and B moves right at 4.5 metres per second.',
    positive: 'right',
    impulses: true,
    impulseLabel: '18 N s',
    key: true,
    bodies: [
      { label: 'A', mass: '6 kg', before: speed('5'), after: speed('2') },
      { label: 'B', mass: '4 kg', before: null, after: speed('4.5') },
    ],
  }),

  // ---- lesson 2: total momentum before equals total momentum after ----
  'conservation-of-momentum-dodgems': () => collisionLine({
    id: 'conservation-of-momentum-dodgems',
    title: 'Two dodgem cars before and after a head-on collision',
    desc: 'Two rows on one track, with right as the positive direction. Before: car A, 200 kg, moves right at 5 metres per second; car B, 300 kg, moves left at 2 metres per second. After: A moves left at 1 metre per second and B moves right at 2 metres per second.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '200 kg', before: speed('5'), after: speed('1', 'left') },
      { label: 'B', mass: '300 kg', before: speed('2', 'left'), after: speed('2') },
    ],
  }),
  'conservation-of-momentum-gliders': () => collisionLine({
    id: 'conservation-of-momentum-gliders',
    title: 'Glider A hits glider B, which is at rest, on an air track',
    desc: 'Two rows on one track, with right as the positive direction. Before: glider A, 0.8 kg, moves right at 2 metres per second; glider B, 0.5 kg, is at rest. After: A moves right at 1 metre per second and B moves right at a speed v_B that is not known.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '0.8 kg', before: speed('2'), after: speed('1') },
      { label: 'B', mass: '0.5 kg', before: null, after: { label: 'v_B' } },
    ],
  }),

  // ---- lesson 3: particles that join together ----
  'conservation-of-momentum-clay': () => collisionLine({
    id: 'conservation-of-momentum-clay',
    title: 'A lump of clay hits a stationary trolley and sticks to it',
    desc: 'Two rows on one track, with right as the positive direction. Before: the clay, 5 kg, moves right at 3 metres per second; the trolley, 3 kg, is at rest. After: both move together to the right with the same velocity v.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '5 kg', before: speed('3'), after: { label: 'v' } },
      { label: 'B', mass: '3 kg', before: null, after: { label: 'v' } },
    ],
  }),

  // ---- lesson 4: when the particles separate ----
  'conservation-of-momentum-crate': () => collisionLine({
    id: 'conservation-of-momentum-crate',
    title: 'A rubber ball hits a stationary crate and bounces back',
    desc: 'Two rows on one track, with right as the positive direction. Before: the ball, 1 kg, moves right at 6 metres per second; the crate, 3 kg, is at rest. After: the ball moves left at 1.5 metres per second and the crate moves right at a speed v that is not known.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '1 kg', before: speed('6'), after: speed('1.5', 'left') },
      { label: 'B', mass: '3 kg', before: null, after: { label: 'v' } },
    ],
  }),
  'conservation-of-momentum-q-toboggans': () => collisionLine({
    id: 'conservation-of-momentum-q-toboggans',
    title: 'Two toboggans that collide head-on',
    desc: 'Two rows on one track, with right as the positive direction. Before: toboggan A, 4 kg, moves right at 6 metres per second; toboggan B, 6 kg, moves left at 1 metre per second. After: A moves with a velocity v_A that is not known, drawn to the right, and B moves right at 4 metres per second.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '4 kg', before: speed('6'), after: { label: 'v_A' } },
      { label: 'B', mass: '6 kg', before: speed('1', 'left'), after: speed('4') },
    ],
  }),

  // ---- lesson 5: explosions and recoil ----
  'conservation-of-momentum-spring': () => collisionLine({
    id: 'conservation-of-momentum-spring',
    title: 'Two trolleys at rest with a compressed spring between them, then released',
    desc: 'Two rows on one track, with right as the positive direction. Before: trolley A, 2 kg, and trolley B, 3 kg, are both at rest. After: A moves left at 1.5 metres per second and B moves right at a speed v that is not known.',
    positive: 'right',
    bodies: [
      { label: 'A', mass: '2 kg', before: null, after: speed('1.5', 'left') },
      { label: 'B', mass: '3 kg', before: null, after: { label: 'v' } },
    ],
  }),
  'conservation-of-momentum-q-gun': () => collisionLine({
    id: 'conservation-of-momentum-q-gun',
    title: 'A ball-throwing machine at rest fires a ball horizontally',
    desc: 'Two rows on one track, with right as the positive direction. Before: the machine, 48 kg, and the ball, 0.15 kg, are both at rest. After: the ball moves right at 32 metres per second and the machine moves with a velocity v that is not known, drawn to the right.',
    positive: 'right',
    bodies: [
      { label: 'M', mass: '48 kg', before: null, after: { label: 'v' } },
      { label: 'B', mass: '0.15 kg', before: null, after: speed('32') },
    ],
  }),

  // ---- lesson 6: a string that jerks tight ----
  'conservation-of-momentum-string': () => collisionLine({
    id: 'conservation-of-momentum-string',
    title: 'Two particles joined by a slack string, before and after the string jerks tight',
    desc: 'Two rows on one track, with right as the positive direction. Before: particle A, 2 kg, moves right at 5 metres per second, away from particle B, 3 kg, which is at rest; a slack string joins them. After: the string is taut and both particles move right with the same velocity v.',
    positive: 'right',
    bodies: [
      { label: 'B', mass: '3 kg', before: null, after: { label: 'v' } },
      { label: 'A', mass: '2 kg', before: speed('5'), after: { label: 'v' } },
    ],
  }),
};
