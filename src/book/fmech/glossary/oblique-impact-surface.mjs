// Glossary entries owned by the oblique-impact-surface topic (src/pages/courses/further-mechanics/oblique-impact-surface.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'oblique-impact',
    term: 'Oblique impact',
    strand: 'fm-momentum',
    def: 'An impact in which a body meets a surface, or another body, at an angle rather than square on, so its velocity has a part along the surface as well as a part into it. With a smooth surface the two parts are treated separately.',
    example: 'A snooker ball that hits a cushion at 30 degrees to it, rather than straight at it, makes an oblique impact.',
    watch: 'An oblique impact is not a direct impact with a smaller speed: the part along the surface carries on unchanged and only the part into the surface bounces.',
    see: ['direct-impact', 'component-along-the-surface', 'component-perpendicular-to-the-surface'],
  },
  {
    id: 'component-along-the-surface',
    term: 'Component along the surface',
    strand: 'fm-momentum',
    def: 'The part of a velocity in the direction of the surface. A ball at speed u making an angle α (the Greek letter alpha) with the surface has u cos α along it. A smooth surface pushes only at right angles to itself, so this part is the same after the impact as before it.',
    example: 'A ball at 10 metres per second at 30 degrees to a smooth floor has 10 cos 30 degrees, about 8.66 metres per second, along the floor, before and after the bounce.',
    watch: 'The coefficient of restitution does not touch this part. Multiplying it by e is one of the commonest slips.',
    see: ['component-perpendicular-to-the-surface', 'oblique-impact'],
  },
  {
    id: 'component-perpendicular-to-the-surface',
    term: 'Component perpendicular to the surface',
    strand: 'fm-momentum',
    def: 'The part of a velocity at right angles to the surface. A ball at speed u making an angle α (the Greek letter alpha) with the surface has u sin α into it. In the impact this part is reversed and multiplied by the coefficient of restitution e, exactly as in a ball that hits the wall square on.',
    example: 'A ball with 4 metres per second into a smooth wall, where e is 0.5, leaves with 2 metres per second away from the wall.',
    watch: 'Only this part changes, so the impulse and the kinetic energy lost come from this part alone.',
    see: ['component-along-the-surface', 'coefficient-of-restitution'],
  },
  {
    id: 'angle-of-rebound',
    term: 'Angle of rebound',
    strand: 'fm-momentum',
    def: 'The angle between the path of a body after an impact and the surface it bounced off. When the angle before, α (the Greek letter alpha), and the angle after, β (the Greek letter beta), are both measured from a smooth surface, tan β = e tan α.',
    example: 'A ball meets a smooth floor at 45 degrees and e is 0.6. Then tan β is 0.6, so the ball leaves at about 31.0 degrees to the floor.',
    watch: 'The angle in equals the angle out only when e is 1. Some questions measure angles from the normal (the line at right angles to the surface) instead: change them to angles from the surface first.',
    see: ['oblique-impact', 'coefficient-of-restitution'],
  },
];
