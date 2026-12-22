// "I want to know more" panel for Constructing triangles (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The unit says that SSS, SAS and ASA each fix one exact triangle. It does not mention two sides and an angle that is <em>not</em> between them, and that case can go wrong. Draw the angle, measure one side along one arm, then swing an arc with the compasses for the other side. Depending on the length, the arc can miss the second arm, touch it once or cut it in two places. Cutting it in two places gives two different triangles from the same measurements. This is why &quot;two sides and an angle that is not between them&quot; is not used as a rule for congruent triangles.</p>
<p>A triangle is also special because a frame of three rods joined at the corners cannot change shape. A frame of four rods can lean over, but the three side lengths of a triangle fix its angles.</p>`,
  gcse: [
    { id: 'constructions-loci', why: 'you will use compasses and a ruler to draw perpendicular lines, bisect angles and draw regions that follow a rule.' },
  ],
  subjects: [
    { subject: 'Design and technology', note: 'A part made in a workshop has a tolerance. A shelf bracket that is a little too short or too long still fits if it stays inside the allowed range.' },
    { subject: 'Geography', note: 'Surveyors have long used triangles to fix positions. One measured baseline and two angles are enough to place a faraway point, which is the ASA idea.' },
    { subject: 'Engineering', note: 'Bridges, roof frames and bicycle frames often use triangles because a triangle holds its shape.' },
  ],
  puzzle: {
    q: 'Draw an angle of 40&deg; at a point A. Mark a point C on one arm so that {nb:AC = 6} cm. You want a point B on the other arm with {nb:BC = r} cm. Set your compasses to r, put the point on C and swing an arc across the other arm. Try r = 3 cm, then r = 5 cm, then r = 7 cm. How many different triangles ABC can you make each time? What happens for other lengths of r?',
    hint: 'Make the other arm long. Think about which point on that arm is nearest to C, and what the arc needs to reach.',
    a: 'With r = 3 cm the arc is too short and does not reach the arm, so there is no triangle. With r = 5 cm the arc cuts the arm in two places, at about 1.4 cm and 7.8 cm from A, so there are two different triangles. With r = 7 cm the arc cuts the arm in one place, so there is one triangle. The nearest point of the arm to C is about 3.9 cm away, found by measuring from C to the arm at a right angle. So any r shorter than about 3.9 cm gives no triangle, r of about 3.9 cm gives one right-angled triangle, r between about 3.9 cm and 6 cm gives two triangles, and r of 6 cm or more gives one (at exactly 6 cm the arc also passes through A, but that does not make a triangle). The two triangles at r = 5 cm share the angle at A and the sides AC and BC, so those measurements alone do not fix one triangle.',
  },
};
