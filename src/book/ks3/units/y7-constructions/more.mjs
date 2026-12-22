// "I want to know more" panel for Ruler and compass constructions (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
// History: the ancient Greeks studied constructions with compasses and an unmarked straight edge. Pierre Wantzel proved in 1837 that
// an arbitrary angle cannot be split into three equal parts with those tools (some special angles can).
export const MORE = {
  deeper: `<p>A pair of {term:compasses} copies a length: every point on an {term:arc} is the same distance from the centre. That is why the constructions work. When you {term:bisect} a line, both arcs have the same radius, so the points where they cross are the same distance from both ends of the line.</p>
<p>Try a six-petal flower. Draw a {term:circle}. Keep the compasses at the same width, put the point on the circle and draw an arc that crosses the circle. Move the point to where the arc crosses and do it again. After six steps you are back where you started, and the six crossing points are the corners of a regular hexagon.</p>
<p>The ancient Greeks loved building shapes with only compasses and a straight edge with no marks. Splitting an angle in two can always be done. They also wanted to split any angle into three equal parts with the same tools. Mathematicians later proved that this cannot be done for every angle.</p>`,
  next: {
    'y8-congruence': 'drawing a triangle from its three sides uses the same compass arcs, and shows when two triangles must be {term:congruent}.',
    'y9-constructions-triangles': 'you will build whole triangles from sides and angles, using the skills from this unit.',
  },
  gcse: [
    { id: 'constructions-loci', why: 'the same constructions, then the shapes made by every point that follows a rule, such as being the same distance from a point.' },
  ],
  subjects: [
    { subject: 'Art', note: 'Patterns made with compasses, like the six-petal flower, have been used in decoration for a long time.' },
    { subject: 'Geography', note: 'A fair meeting place for two friends is the same distance from each of them. It lies on the perpendicular bisector of the line between their homes.' },
  ],
  puzzle: {
    q: 'Three villages, A, B and C, are not in a straight line. The council wants to dig one well that is the same distance from all three. Mark three points on paper and find where the well should go. Why does your method work? What goes wrong if the three villages are in a straight line?',
    hint: 'The points that are the same distance from A and from B all lie on one special line. What is it called?',
    a: 'Every point the same distance from A and B is on the {term:perpendicular-bisector|perpendicular bisector} of AB. Every point the same distance from B and C is on the perpendicular bisector of BC. The well must be on both lines, so it goes where they cross. Then it is also the same distance from A and C, so it is the centre of a circle that passes through all three villages. If the villages are in a straight line, the two perpendicular bisectors are parallel, so they never cross and there is no such place.',
  },
};
