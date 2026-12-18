// Glossary entries owned by the suspended-bodies topic (src/pages/courses/further-mechanics/suspended-bodies.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'freely-suspended',
    term: 'Freely suspended',
    strand: 'fm-centres',
    def: 'Hanging from a single point about which the body is free to turn, and resting there in equilibrium. A freely suspended body settles with its centre of mass vertically below the point it hangs from.',
    example: 'A uniform rectangular lamina hung from one corner swings until the diagonal from that corner is vertical, and then it stays still.',
    watch: 'The pivot is the only point that holds the body up, and it is smooth, so it cannot stop the body turning. That is why the body turns until the weight has no turning effect about the pivot.',
    see: ['centre-of-mass', 'line-of-action'],
  },
  {
    id: 'line-of-action',
    term: 'Line of action of the weight',
    strand: 'fm-centres',
    def: 'The vertical line through the centre of mass of a body, along which its weight acts. The weight can be taken to act at any point on this line, and its moment about a point is zero when the line passes through that point.',
    example: 'A lamina hangs from a pivot with its centre of mass 4 centimetres to one side of the pivot. The line of action of the weight is 4 centimetres from the pivot, so the weight turns the lamina until the line passes through the pivot.',
    watch: 'The line of action is always vertical, whichever way the body is turned. It is the body that turns, not the line.',
    see: ['centre-of-mass', 'freely-suspended'],
  },
  {
    id: 'on-the-point-of-tipping',
    term: 'On the point of tipping',
    strand: 'fm-centres',
    def: 'About to turn over about an edge or corner. For a body resting on a surface, this is when the vertical through its centre of mass passes through the edge or corner it would turn about, so that the contact has moved to that edge or corner.',
    example: 'A rectangular lamina standing on a slope is on the point of tipping when the vertical through its centre of mass passes through the lowest corner of its base.',
    watch: 'On the point of tipping is a limit, not a state of motion. A little less steep and the body stays; a little steeper and it tips.',
    see: ['line-of-action', 'centre-of-mass'],
  },
];
