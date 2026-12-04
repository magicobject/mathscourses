// "I want to know more" panel for Circles and compound shapes (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Why is the area of a circle &pi; &times; r&sup2;? Cut a {term:circle} into thin slices, like a pizza, and lay them side by side, point up then point down. The shape is nearly a rectangle. Its height is the {term:radius}, r. Its length is half of the {term:circumference}, which is &pi; &times; r. So its area is r &times; &pi; &times; r = &pi; &times; r&sup2;. The thinner the slices, the closer the shape gets to a true rectangle.</p>
<p>The number {term:pi|pi} is the same for every circle: the circumference divided by the {term:diameter} always gives pi. Its decimal digits go on for ever and never settle into a repeating pattern. The fraction {frac:22/7} is close to pi, but it is not equal to it.</p>`,
  next: {
    'y8-volume-prisms': `a cylinder is a prism with a circle for its cross-section, so its volume uses the area of a circle.`,
    'y9-circle-properties': `more parts of a circle to name and use, such as chords, tangents, arcs and sectors.`,
    'y9-surds': `answers can be kept exact, in terms of pi or a root, instead of as a rounded decimal.`,
  },
  gcse: [
    { id: 'circles', why: `the length of an arc and the area of a sector.` },
  ],
  subjects: [
    { subject: `Cycling`, note: `One turn of a wheel moves a bike forward by the circumference of the wheel, if the tyre does not slip.` },
    { subject: `Geography`, note: `The distance round the Earth at the equator is about 40 000 km.` },
    { subject: `Food`, note: `A pizza with twice the diameter has four times the area, not twice the area.` },
  ],
  puzzle: {
    q: `A rope is tied tightly round the middle of a ball. Then a longer rope is used, so that it floats 1 metre away from the ball all the way round. How much longer is the rope? Now do the same with a rope round the whole Earth, treated as a perfect circle. Are the answers different?`,
    hint: `Call the radius of the ball r. What is the radius of the bigger circle? Write both circumferences and subtract.`,
    a: `The first rope has a circumference of 2 &times; &pi; &times; r. The bigger circle has a radius of r + 1, so its circumference is 2 &times; &pi; &times; (r + 1) = 2 &times; &pi; &times; r + 2 &times; &pi;. The difference is 2 &times; &pi;, which is about 6.3 m. The radius r does not appear in the answer, so the extra rope is the same for a small ball and for the Earth: about 6.3 m.`,
  },
};
