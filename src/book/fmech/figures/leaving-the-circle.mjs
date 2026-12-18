// Figures for the Complete circles and leaving the circle topic page (src/pages/courses/further-mechanics/leaving-the-circle.html).
// Every circle is drawn by verticalCircle() (src/book/fmech/figure-lib.mjs) from the values it shows. The particle goes
// round anticlockwise, so at the lowest point it moves to the right, except on the outside of the sphere, where it
// slides clockwise down from the top. Angles are measured from the downward vertical through O, except on the sphere,
// where the angle is from the upward vertical. Where the particle leaves the circle, the dashed curve is its true
// projectile path, worked out from the speed it has there (the tension or the reaction is zero at that point).
import { verticalCircle, verticalOutcomes } from '../figure-lib.mjs';

const weight = { label: 'mg', along: 'weight' };

export const FIGURES = {
  // ---- lesson 1: strings and rods are different ----
  'leaving-the-circle-rod': () => verticalCircle({
    id: 'leaving-the-circle-rod',
    title: 'A particle on a light rod at the highest point, with the rod pushing',
    desc: 'A circle in a vertical plane with centre O and radius 0.4 metres. A particle on the end of a light rod is at the highest point, moving to the left at 1 metre per second. The weight mg points down. The rod pushes the particle up, away from O, with a thrust T.',
    support: 'rod',
    radiusLabel: '0.4 m',
    positions: [{ angle: 180, speedLabel: '1 m s^-1', forces: [{ label: 'T', along: 'outward' }, weight] }],
  }),
  'leaving-the-circle-outside': () => verticalCircle({
    id: 'leaving-the-circle-outside',
    title: 'A particle on the outside of a smooth sphere: the reaction points away from the centre',
    desc: 'A smooth sphere with centre O, seen from the side. A particle on its outside surface is at an angle phi from the upward vertical, sliding down to the right at speed v. The normal reaction R points away from O, out of the surface. The weight mg points down.',
    support: 'outside',
    motion: 'clockwise',
    angleFrom: 'up',
    radiusLabel: 'r',
    positions: [{ angle: 140, angleLabel: 'φ', speedLabel: 'v', forces: [{ label: 'R', along: 'outward' }, weight] }],
  }),

  'leaving-the-circle-inside': () => verticalCircle({
    id: 'leaving-the-circle-inside',
    title: 'A particle on the inside of a smooth track at the highest point: the reaction points to the centre',
    desc: 'A smooth circular track in a vertical plane with centre O and radius r. A particle on its inside is at the highest point, moving to the left at speed w. The normal reaction R of the track points down, towards O, and the weight mg also points down. The track can push the particle in, but it can never pull it out.',
    support: 'inside',
    radiusLabel: 'r',
    positions: [{ angle: 180, speedLabel: 'w', forces: [{ label: 'R', along: 'centre' }, weight] }],
  }),

  // ---- lesson 3: a string at the top ----
  'leaving-the-circle-string-top': () => verticalCircle({
    id: 'leaving-the-circle-string-top',
    title: 'A particle on a string at the highest point: both forces point to the centre',
    desc: 'A circle in a vertical plane with centre O and radius r. A particle on a string is at the highest point, moving to the left at speed w. The tension T points down, along the string to O, and the weight mg also points down.',
    support: 'string',
    radiusLabel: 'r',
    positions: [{ angle: 180, speedLabel: 'w', forces: [{ label: 'T', along: 'centre' }, weight] }],
  }),

  // ---- lesson 5: the slack point ----
  'leaving-the-circle-slack': () => verticalCircle({
    id: 'leaving-the-circle-slack',
    title: 'A particle on a string launched at 4.2 metres per second goes slack above the level of the centre',
    desc: 'A circle in a vertical plane with centre O and radius 0.5 metres. A particle on a string leaves the lowest point moving right at 4.2 metres per second. At an angle theta from the downward vertical, about 122 degrees, above the level of O, the string goes slack. From there a dashed curve shows the particle moving as a projectile, inside the circle, until the string becomes tight again.',
    support: 'string',
    radiusLabel: '0.5 m',
    positions: [{ angle: 0, speedLabel: '4.2 m s^-1' }, { angle: 122.2, angleLabel: 'θ' }],
    leaves: 122.2,
  }),

  // ---- lesson 6: the three outcomes ----
  'leaving-the-circle-oscillates': () => verticalCircle({
    id: 'leaving-the-circle-oscillates',
    title: 'Too slow to rise above the centre: the particle swings to and fro',
    desc: 'A circle in a vertical plane with centre O and radius 0.5 metres. A particle on a string leaves the lowest point at 2.8 metres per second and rises to an angle theta from the downward vertical, below the level of O, where it stops for an instant and swings back.',
    support: 'string',
    radiusLabel: '0.5 m',
    positions: [{ angle: 0, speedLabel: '2.8 m s^-1' }, { angle: 78.5, angleLabel: 'θ' }],
  }),
  'leaving-the-circle-outcomes': () => verticalOutcomes({
    id: 'leaving-the-circle-outcomes',
    title: 'The three outcomes for a particle on a string: swings to and fro, the string goes slack, goes all the way round',
    desc: 'Three circles side by side, each in a vertical plane with centre O and a dashed line through O for its level. In the first, the particle swings to and fro along a solid arc below the level of O. In the second, the particle travels up the right-hand side to above the level of O, where the string goes slack, and a dashed curve shows it moving as a projectile inside the circle. In the third, the whole circle is solid: the particle goes all the way round with the string taut.',
    panels: [
      { outcome: 'oscillates', name: 'Swings to and fro', caption: 'u^2 ≤ 2gr' },
      { outcome: 'slack', name: 'String goes slack', caption: '2gr < u^2 < 5gr' },
      { outcome: 'round', name: 'Goes right round', caption: 'u^2 ≥ 5gr' },
    ],
  }),
  'leaving-the-circle-round': () => verticalCircle({
    id: 'leaving-the-circle-round',
    title: 'Fast enough: the particle goes all the way round with the string taut',
    desc: 'A circle in a vertical plane with centre O and radius 0.5 metres. A particle on a string leaves the lowest point at 5.5 metres per second and passes the highest point moving left at speed w, with the tension T and the weight mg both pointing down to O.',
    support: 'string',
    radiusLabel: '0.5 m',
    positions: [{ angle: 0, speedLabel: '5.5 m s^-1' }, { angle: 180, speedLabel: 'w', forces: [{ label: 'T', along: 'centre' }, weight] }],
  }),

  // ---- lesson 7: the outside of a sphere ----
  'leaving-the-circle-sphere': () => verticalCircle({
    id: 'leaving-the-circle-sphere',
    title: 'A particle slipping from rest off the top of a smooth sphere leaves the surface and falls clear',
    desc: 'A smooth sphere with centre O and radius r. A particle starts at rest at the top, A, and slides down the right-hand side. At B, where the radius makes an angle phi with the upward vertical, about 48 degrees, the reaction becomes zero and the particle leaves the surface. A dashed curve shows its path as a projectile, falling clear of the sphere.',
    support: 'outside',
    motion: 'clockwise',
    angleFrom: 'up',
    radiusLabel: 'r',
    positions: [{ angle: 180, label: 'A' }, { angle: 131.8, label: 'B', angleLabel: 'φ', speedLabel: 'v' }],
    leaves: 131.8,
  }),

  // ---- lesson 8: the projectile after leaving ----
  'leaving-the-circle-projectile': () => verticalCircle({
    id: 'leaving-the-circle-projectile',
    title: 'After the string goes slack, the particle is a projectile, launched along the tangent',
    desc: 'A circle in a vertical plane with centre O and radius 0.5 metres. At the slack point, about 122 degrees from the downward vertical, the particle moves at speed v along the tangent, up and to the left. Dashed lines mark its height above the lowest point, 0.767 metres. A dashed curve shows the parabola it follows from there, rising a little further before it falls back inside the circle.',
    support: 'string',
    radiusLabel: '0.5 m',
    positions: [{ angle: 0 }, { angle: 122.2, speedLabel: 'v' }],
    levels: { from: 0, to: 122.2, label: '0.767 m' },
    leaves: 122.2,
  }),
};
