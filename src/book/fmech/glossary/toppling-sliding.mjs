// Glossary entries owned by the toppling-sliding topic (src/pages/courses/further-mechanics/toppling-sliding.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'toppling',
    term: 'Toppling',
    strand: 'fm-centres',
    def: 'Turning over about an edge of the base. A body resting on a surface topples when the vertical through its centre of mass passes outside its base, because then no position of the normal reaction can balance the turning effect of the weight.',
    example: 'A tall uniform block on a slope topples about its lower edge once the slope is steep enough for the vertical through its centre of mass to fall below that edge.',
    watch: 'Toppling is turning, and sliding is moving along the surface. They are separate questions, and a body does whichever one its limit is reached for first.',
    see: ['pivot-edge', 'on-the-point-of-toppling', 'on-the-point-of-sliding'],
  },
  {
    id: 'on-the-point-of-toppling',
    term: 'On the point of toppling',
    strand: 'fm-centres',
    def: 'About to turn over about an edge of the base. The normal reaction has moved to that edge, the furthest it can go, so any more push, pull or tilt turns the body over.',
    example: 'A crate pushed at its top on a level floor is on the point of toppling when the moment of the push about its front bottom edge equals the moment of its weight about that edge.',
    watch: 'On the point of toppling, the normal reaction acts at the edge, not at the middle of the base. It is the same idea as being on the point of tipping for a lamina.',
    see: ['toppling', 'pivot-edge', 'on-the-point-of-tipping'],
  },
  {
    id: 'pivot-edge',
    term: 'Pivot edge',
    strand: 'fm-centres',
    def: 'The edge of a body&rsquo;s base that it would turn about if it toppled: the lower edge on a slope, or the front edge, in the direction of a push or pull, on a level floor.',
    example: 'A block pushed to the right along a floor would topple about its bottom right-hand edge, so that is the pivot edge, and moments are taken about it.',
    watch: 'On the point of toppling, the normal reaction and the friction both act at the pivot edge, so they have no moment about it. That is why moments are taken there.',
    see: ['toppling', 'on-the-point-of-toppling'],
  },
  {
    id: 'on-the-point-of-sliding',
    term: 'On the point of sliding',
    strand: 'fm-centres',
    def: 'About to move along the surface: the friction needed to hold the body has reached its greatest value, μR, where μ is the coefficient of friction and R the normal reaction.',
    example: 'A block resting on a rough slope with coefficient of friction 0.5 is on the point of sliding when the tangent of the angle of the slope is 0.5, at 26.6 degrees.',
    watch: 'Before the point of sliding, the friction is only as large as it needs to be, and is less than μR.',
    see: ['toppling'],
  },
];
