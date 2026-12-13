// Glossary entries owned by the inclined-planes topic (src/pages/courses/a-level-mechanics/inclined-planes.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'inclined-plane',
    term: 'Inclined plane',
    strand: 'me-statics',
    def: 'A flat surface that is tilted at an angle to the horizontal, such as a ramp or a slope. In this course the angle is the one the slope makes with the horizontal.',
    example: 'A box on a ramp at 30 degrees has a part of its weight, weight times sin 30 degrees, pulling it down the ramp.',
    watch: 'The angle of the slope is also the angle between the weight and the line at right angles to the slope, which is why the parts of the weight use that same angle.',
    see: ['line-of-greatest-slope'],
  },
  {
    id: 'line-of-greatest-slope',
    term: 'Line of greatest slope',
    strand: 'me-statics',
    def: 'The straight line on a slope that goes directly up the slope, at right angles to the horizontal lines on it. A body released from rest on a smooth slope moves along this line.',
    example: 'A rope parallel to the line of greatest slope pulls straight up the slope and has no part across it.',
    watch: 'A force that is horizontal is not along the line of greatest slope, even though it can be in the same vertical plane.',
    see: ['inclined-plane'],
  },
];
