// "I want to know more" panel for Properties of circles (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The facts in this unit give a way to find the centre of a circle that has already been drawn. Draw two chords that are not parallel. The perpendicular bisector of each chord passes through the centre, so the two bisectors cross at the centre. This works for any circle, even a piece of one.</p>
<p>Tangents have a pattern too. From a point outside a circle you can draw two tangents. The two tangent lengths are equal. To see why, join the outside point to the centre. This makes two right-angled triangles that share a hypotenuse and have equal radii, so their third sides match.</p>`,
  gcse: [
    { id: 'circle-theorems', why: 'the facts you have noticed here, proved and extended into a set of named theorems.' },
    { id: 'circles', why: 'arc length and sector area, and circle problems with several steps.' },
  ],
  subjects: [
    { subject: 'Physics', note: 'A stone whirled round on a string and then let go moves off along a tangent to its circle (ignoring gravity and air).' },
    { subject: 'Archaeology', note: 'Someone studying a curved piece of a broken plate can mark two chords on it and use their perpendicular bisectors to find the centre and the size of the whole plate.' },
    { subject: 'Design and technology', note: 'A belt that runs round two wheels has straight sections that are tangents to both wheels, and the belt meets each wheel at a right angle to its radius.' },
  ],
  puzzle: {
    q: 'Draw a circle with a centre O and a diameter AB. Mark a point C anywhere on the circle, and draw the triangle ABC. Measure the angle ACB. Do this for three different positions of C, including one close to A. What do you notice? Then explain why, using the isosceles triangles formed when you join O to C.',
    hint: 'After measuring, draw the radius OC. Triangles OAC and OBC are both isosceles. Give the two equal base angles in each one a letter, and see which angles make up angle ACB.',
    a: 'Every time, the angle ACB is 90&deg;. To explain it, OA, OB and OC are all radii, so triangles OAC and OBC are isosceles. Call the base angles of OAC both x, and the base angles of OBC both y. Then angle CAB is x, angle CBA is y, and angle ACB is {nb:x + y}. The angles of triangle ABC add up to 180&deg;, so {nb:x + y + (x + y) = 180&deg;}. That gives {nb:2(x + y) = 180&deg;}, so {nb:x + y = 90&deg;}. This works for any position of C on the circle.',
  },
};
