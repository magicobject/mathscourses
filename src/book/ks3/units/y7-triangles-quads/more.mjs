// "I want to know more" panel for Triangles and quadrilaterals (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A triangle is rigid. Join three sticks with pins at the corners and the shape cannot wobble: three side lengths make only one triangle shape. Four sticks joined into a {term:quadrilateral} can squash sideways into many different shapes. That is why bridges, roof frames and bicycle frames are built from triangles.</p>
<p>Three lengths do not always make a triangle. Sticks of 2 cm, 3 cm and 7 cm cannot, because the two short sticks are not long enough to reach across the long one. Any two sides of a triangle must together be longer than the third side.</p>
<p>The special quadrilaterals fit inside each other. Every square is a {term:rhombus} and a rectangle, and every rhombus and every rectangle is a {term:parallelogram}.</p>`,
  next: {
    'y7-polygons': 'cut any polygon into triangles and the 180&deg; angle sum of a triangle gives the angle sum of the polygon.',
    'y7-symmetry': 'each special quadrilateral has its own lines of symmetry.',
    'y8-congruence': 'two triangles are the same shape and size when their sides match, because three sides fix a triangle.',
    'y8-3d-shapes': 'the faces of many solid shapes are triangles and quadrilaterals.',
    'y9-pythagoras': 'right-angled triangles are the ones that Pythagoras\' theorem is about.',
  },
  gcse: [
    { id: 'shapes-angles', why: 'the same triangle and quadrilateral facts, used in harder problems.' },
  ],
  subjects: [
    { subject: 'Design and technology', note: 'Roof frames, pylons and bridges use triangles because a triangle does not change shape when it is pushed.' },
    { subject: 'Computing', note: 'A computer game draws a 3D character as a mesh of many small triangles.' },
    { subject: 'Geography', note: 'Surveyors have long measured land by splitting it into triangles.' },
  ],
  puzzle: {
    q: 'You have sticks of 2, 3, 4, 5 and 6 cm. You pick three of them to make the sides of a triangle. How many different choices of three sticks make a triangle? Which choices do not work, and why not?',
    hint: 'Check the two shorter sticks of each choice against the longest one.',
    a: 'There are 10 ways to choose three sticks, and 7 of them make a triangle: 2-3-4, 2-4-5, 2-5-6, 3-4-5, 3-4-6, 3-5-6 and 4-5-6. Three choices fail. With 2-3-5, the two short sticks add up to 5, exactly the length of the long stick, so they would lie flat along it and leave no triangle. With 2-4-6 it is the same: 2 + 4 = 6. With 2-3-6, the short sticks add up to only 5, so they cannot reach across the 6.',
  },
};
