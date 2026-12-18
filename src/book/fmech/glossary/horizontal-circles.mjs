// Glossary entries owned by the horizontal-circles topic (src/pages/courses/further-mechanics/horizontal-circles.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'conical-pendulum',
    term: 'Conical pendulum',
    strand: 'fm-circular',
    def: 'A particle on a string from a fixed point, going round a horizontal circle so that the string traces out a cone. The centre of the circle is on the vertical through the fixed point, level with the particle. Vertically the tension balances the weight; horizontally it gives the acceleration towards the centre.',
    example: 'A particle on a string 1 metre long at 60 degrees to the vertical goes round a circle of radius 1 × sin 60°, about 0.866 metres, half a metre below the fixed point.',
    watch: 'The radius is not the string length. It is the string length times the sine of the angle to the vertical.',
    see: ['centripetal'],
  },
  {
    id: 'banked-track',
    term: 'Banked track',
    strand: 'fm-circular',
    def: 'A road or track on a bend that is tilted, sloping down towards the centre of the bend, so that the normal reaction leans towards the centre and helps to turn a vehicle. OCR MEI calls it a cambered track.',
    example: 'A velodrome bend is steeply banked so that cyclists can go round fast without relying on friction.',
    watch: 'On a banked track the normal reaction is not m g cos θ: the vehicle accelerates horizontally, so resolve vertically instead.',
    see: ['design-speed'],
  },
  {
    id: 'design-speed',
    term: 'Design speed',
    strand: 'fm-circular',
    def: 'The speed at which a vehicle can go round a banked bend with no friction needed: the normal reaction alone gives the resultant towards the centre. It satisfies tan θ = v² ÷ (g r).',
    example: 'A bend of radius 50 metres banked at 45 degrees has a design speed with v² = 9.8 × 50 × 1 = 490, about 22.1 metres per second.',
    watch: 'Above the design speed friction acts down the slope; below it, friction acts up the slope.',
    see: ['banked-track'],
  },
];
