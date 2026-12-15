// Glossary entries owned by the circular-motion topic (src/pages/courses/further-mechanics/circular-motion.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'angular-speed',
    term: 'Angular speed',
    strand: 'fm-circular',
    def: 'The angle a body turns through each second as it goes round a circle, in radians per second, written ω. When it is steady, ω is the angle turned divided by the time taken. Every point of a rigid body turning about one axis has the same angular speed.',
    example: 'A fairground ride turns through a full circle, 2π radians, in 8 seconds, so its angular speed is 2π ÷ 8, about 0.785 radians per second.',
    watch: 'Angular speed is not the speed of a point. A point near the rim and a point near the centre have the same angular speed but different speeds, because v = rω.',
    see: ['radian-per-second', 'period-of-revolution'],
  },
  {
    id: 'radian-per-second',
    term: 'Radian per second (rad s⁻¹)',
    strand: 'fm-circular',
    def: 'The unit of angular speed: an angular speed of one radian per second turns through one radian, about 57.3 degrees, every second. One revolution is 2π radians, so one revolution per second is 2π radians per second.',
    example: 'A wheel turning at 3 revolutions per second has an angular speed of 3 × 2π, about 18.8 radians per second.',
    watch: 'Revolutions per minute is not radians per second. Divide by 60 for revolutions per second, then multiply by 2π.',
    see: ['angular-speed'],
  },
  {
    id: 'period-of-revolution',
    term: 'Period of revolution',
    strand: 'fm-circular',
    def: 'The time a body takes to go once round a circle. For a steady angular speed ω, the period is 2π ÷ ω, because one revolution is an angle of 2π radians.',
    example: 'A lamp turning at 0.5 radians per second has a period of 2π ÷ 0.5, about 12.6 seconds.',
    watch: 'A long period means a small angular speed. The period is a time, in seconds, not an angle.',
    see: ['angular-speed'],
  },
  {
    id: 'centripetal',
    term: 'Centripetal',
    strand: 'fm-circular',
    def: 'A describing word that means directed towards the centre of the circle. A particle going round a circle at constant speed has a centripetal acceleration, and the resultant force on it is directed towards the centre.',
    example: 'A stone whirled on a string at 4 metres per second on a circle of radius 2 metres has a centripetal acceleration of 8 metres per second squared.',
    watch: 'Centripetal is not a new force. It describes the direction of the acceleration, and of the resultant of the real forces such as a tension or a friction force.',
    see: ['angular-speed'],
  },
];
