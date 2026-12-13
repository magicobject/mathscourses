// Glossary terms for the smooth inclined planes topic page (src/pages/courses/a-level-mechanics/inclined-planes.html).
//
// GLOSSARY_ENTRIES is empty on purpose: the build refuses a glossary term until the book has a glossary page (phase 3 of
// docs/alevel-mechanics-plan.md), and test-unit/mech.test.mjs pins the glossary as empty until then. The entries are
// written now and kept in PENDING_GLOSSARY_ENTRIES (nothing reads that name), so phase 3 moves them across by renaming the
// export. The page uses no {term:...} link until then.
export const GLOSSARY_ENTRIES = [];

export const PENDING_GLOSSARY_ENTRIES = [
  {
    id: 'inclined-plane',
    term: 'Inclined plane',
    strand: 'me-statics',
    def: 'A flat surface that is tilted at an angle to the horizontal, such as a ramp or a slope. In this book the angle is the one the slope makes with the horizontal.',
    example: 'A box on a ramp at 30 degrees has a part of its weight of weight times sin 30 degrees down the ramp.',
    watch: 'The angle of the slope is also the angle between the weight and the line into the slope, which is why the parts of the weight use that same angle.',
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
