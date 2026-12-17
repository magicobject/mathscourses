// Glossary entries owned by the leaving-the-circle topic (src/pages/courses/further-mechanics/leaving-the-circle.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'complete-circle',
    term: 'Complete circle',
    strand: 'fm-circular',
    def: 'A particle on a vertical circle describes complete circles when it goes all the way round, over the highest point, without leaving the circle. A rod or a bead on a wire needs only a speed above zero at the top. A string, or a track the particle runs inside, also needs the tension or the reaction to stay at least zero there.',
    example: 'On a string of length 0.5 metres, a particle needs a speed at the lowest point of at least the square root of 5 &times; 9.8 &times; 0.5, about 4.95 metres per second, to describe complete circles.',
    watch: 'For a string, reaching the top with zero speed is not enough: the string would have gone slack before the top.',
    see: ['critical-speed', 'slack'],
  },
  {
    id: 'slack',
    term: 'Slack (a string goes slack)',
    strand: 'fm-circular',
    def: 'A string is slack when it is not pulled tight, so its tension is zero. A string can pull but never push, so where the circle would need a negative tension the string goes slack and the particle leaves the circle as a projectile.',
    example: 'A particle on a string of length 0.5 metres launched at 4.2 metres per second from the lowest point goes slack about 122 degrees from the downward vertical, where the tension found from the radial equation reaches zero.',
    watch: 'The slack point is where the tension reaches zero, found from the radial equation and energy. It is not always the top, and never below the level of the centre.',
    see: ['complete-circle', 'leaves-the-surface'],
  },
  {
    id: 'leaves-the-surface',
    term: 'Leaves the surface',
    strand: 'fm-circular',
    def: 'A particle in contact with a smooth surface leaves it at the point where the normal reaction becomes zero. A surface can only push, so the reaction cannot become negative; after that point the particle moves as a projectile.',
    example: 'A particle slipping from rest off the top of a smooth sphere leaves the surface when the radius to it makes an angle with the upward vertical whose cosine is two thirds, about 48.2 degrees.',
    watch: 'On the outside of a sphere the reaction points away from the centre. A cosine of two thirds holds only for a start from rest at the top.',
    see: ['slack'],
  },
  {
    id: 'critical-speed',
    term: 'Critical speed',
    strand: 'fm-circular',
    def: 'The boundary speed between two kinds of motion: for example, the least speed at the lowest point for which a particle on a string describes complete circles, the square root of 5gr, or the least speed at the top of a vertical circle on a string, the square root of gr.',
    example: 'For a light rod of length 0.9 metres, the critical speed at the lowest point is the square root of 4 &times; 9.8 &times; 0.9, about 5.94 metres per second: any faster and the particle goes over the top.',
    watch: 'The critical speed is different for a string and for a rod, because a rod can push.',
    see: ['complete-circle'],
  },
];
