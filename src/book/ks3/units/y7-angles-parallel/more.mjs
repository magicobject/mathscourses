// "I want to know more" panel for Angles in parallel lines (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
// History: Euclid's Elements (about 300 BC) starts from a few rules, one of which says when two lines must meet (the parallel postulate).
export const MORE = {
  deeper: `<p>Parallel lines show why the angles of a triangle add up to 180&deg;. Draw any triangle. Through one corner, draw a line parallel to the opposite side. The line makes two new angles beside that corner. Each one is an {term:alternate-angles|alternate angle} to one of the triangle's other two angles, so it is equal to it. Now the triangle's three angles sit side by side along a straight line, so they add up to 180&deg;.</p>
<p>More than 2,000 years ago, a Greek mathematician called Euclid wrote a famous book of geometry. He began from a few starting rules. One of them is about parallel lines: it says when two lines must meet.</p>`,
  next: {
    'y8-angle-reasoning': 'you will join several angle facts into one chain, and give a reason for every link.',
    'y9-bearings': 'the north lines on a map are parallel, so alternate and {term:co-interior-angles|co-interior angles} help you find the bearing back to where you started.',
  },
  gcse: [
    { id: 'shapes-angles', why: 'parallel lines come up again, in longer chains of angles.' },
  ],
  subjects: [
    { subject: 'Science', note: 'A ray of light that goes through a flat glass block with parallel sides comes out travelling in a line parallel to the way it went in.' },
    { subject: 'Geography', note: 'Lines of latitude on a globe are called parallels, because they never meet.' },
    { subject: 'Sport', note: 'The two long edges of a football pitch are parallel. A line painted across them makes pairs of equal angles.' },
  ],
  puzzle: {
    q: 'Draw two parallel lines and a third line that crosses both. At the first crossing, bisect one of the angles. At the second crossing, bisect the angle in the matching position (the corresponding angle). What do you notice about the two bisectors? Next, bisect two co-interior angles on the same side of the crossing line. At what angle do those two bisectors meet?',
    hint: 'Call the first angle x. How big is each half? What do two co-interior angles add up to, and what is half of that?',
    a: 'The two bisectors are parallel. Corresponding angles are equal, so their halves are equal too, and equal corresponding angles mean the lines are parallel. For the co-interior angles: they add up to 180&deg;, so their halves add up to 90&deg;. The two bisectors and the crossing line make a triangle, and its third angle is 180&deg; &minus; 90&deg; = 90&deg;. So the two bisectors meet at a right angle.',
  },
};
