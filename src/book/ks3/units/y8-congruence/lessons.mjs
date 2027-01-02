// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Exactly the same triangle',
    skills: [1, 2],
    can: [1, 2, 4],
    hook: {
      ask: 'A friend on the phone must draw a triangle exactly like yours. It has three sides and three angles. What is the fewest measurements you can give?',
      options: ['Two', 'Three', 'Four', 'All six'],
      payoff: 'Three, if you choose the right three. Three sides will do it. So will two sides and the angle between them. Only one triangle can then be drawn. Two are not enough: two sides can still open wider, like a pair of scissors.',
    },
    activity: {
      title: 'back to back',
      kit: 'a ruler and a protractor each, and thin paper',
      steps: [
        'Sit back to back. Draw two sides of a triangle, 5 cm and 8 cm, with any angle you like between them. Join the ends.',
        'Tell your partner the two sides and your angle. They draw it without looking.',
        'Put one triangle on the other and hold them up to the light. Do they match? Measure the third sides.',
      ],
      listen: 'nobody gave the third side, but it still matches. Two sides and the angle between them fix everything. One may need turning over, and it is still congruent.',
    },
    routes: {
      build: [
        { q: 'ABC is congruent to RST. B matches S and C matches T. Which side matches BC?', a: 'ST' },
        { q: 'DEF is congruent to UVW. Angle D is 52° and E is 61°. W matches F: 180 − 52 − 61.', a: '67°' },
        { q: 'One triangle has sides 4, 6 and 9 cm. Another has 9, 4 and 6 cm. Which rule fits?', a: 'SSS: all three sides match' },
      ],
      use: [
        { q: 'ABC is congruent to LMN. AB = 11 cm, BC = 8 cm. The perimeter is 25 cm. Find LN.', a: '6 cm' },
        { q: 'Two triangles have sides of 5 cm and 9 cm with 70° between them. Which rule fits?', a: 'SAS' },
        { q: 'KLM is congruent to PQR. Angle L is 90°. Which angle of PQR is 90°?', a: 'Angle Q' },
      ],
      stretch: [
        { q: 'ABC is congruent to PQR. AB = x + 4, PQ = 11 and BC = 2x. How long is QR?', a: '14: x is 7' },
        { q: 'Two triangles have sides 5, 7 and 8 cm. Join them along the 8 cm sides. Perimeter?', a: '24 cm: 5 + 7 + 5 + 7' },
        { q: 'ABC is congruent to PQR and also to QPR. What kind of triangle is ABC?', a: 'Isosceles: BC and AC both match PR' },
      ],
    },
    notes: 'The order of the letters does the matching, so write the two names one under the other and read down. The slip to expect is calling it SAS when the angle is not between the two sides. Put a finger on each side: the angle must be where they meet.',
  },
  {
    title: 'Is that enough to be sure?',
    skills: [3, 4],
    can: [2, 3, 4],
    hook: {
      ask: 'A tree stands straight across a river from you. You cannot cross. Can you find the width of the river with only a stick and your feet?',
      options: ['No', 'Only by guessing', 'Yes, by walking'],
      payoff: 'Yes, by walking. Walk 20 paces along the bank and push in the stick. Walk 20 more. Now walk straight away from the river until the stick is in line with the tree. Your distance from the bank is the width of the river. The two triangles have equal right angles, 20 paces each, and equal angles at the stick. So they are congruent by ASA.',
    },
    activity: {
      title: 'prove it or break it',
      steps: [
        'Two triangles have: (1) the same three angles; (2) two equal sides and the angle between; (3) right angles and equal hypotenuses.',
        'One of you says "they must be congruent". The other tries to sketch two that are different.',
        'Swap each time. Which can never be broken?',
      ],
      listen: 'only (2) stands, by SAS. Equilateral triangles with sides of 3 cm and 5 cm break (1). In (3), one triangle can be thin and the other wide.',
    },
    routes: {
      build: [
        { q: 'Two triangles have a right angle, a 15 cm hypotenuse and a 9 cm side. Which rule?', a: 'RHS' },
        { q: 'Two triangles have 6 cm between 30° and 70°. Angle, side, angle. Which rule?', a: 'ASA' },
        { q: 'Two triangles have angles 45°, 65° and 70°. No sides given. Congruent?', a: 'Not always: one could be bigger' },
      ],
      use: [
        { q: 'Two triangles have 6 cm and 8 cm sides with 90° between. Which rule?', a: 'SAS' },
        { q: 'Two equilateral triangles have 4 cm sides. Which rule?', a: 'SSS (SAS and ASA work too)' },
        { q: 'Angle A = P = 35°, B = Q = 90° and AB = PQ. Which rule?', a: 'ASA' },
      ],
      stretch: [
        { q: 'ABCD is a parallelogram. Why are ABC and CDA congruent?', a: 'For example, SSS: AB = CD, BC = DA, AC is shared' },
        { q: '8 cm is between 50° and 60°. In another triangle, between 50° and 70°. Congruent?', a: 'No: 8 cm is opposite 70°, then 60°' },
        { q: 'AB = AC, and M is the midpoint of BC. Why is AM at 90° to BC?', a: 'ABM and ACM match (SSS), so both angles at M are half of 180°' },
      ],
    },
    notes: 'Ask for the rule and the equal parts every time. "They look the same" is not a reason. The slip to expect is trusting three equal angles. Remind students that a side shared by two triangles counts as a pair of equal sides.',
  },
  {
    title: 'Mixed practice: twins or not?',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'Two triangles have the same perimeter. They also have the same area. Must they be congruent?',
      options: ['Yes, they must', 'No, they can be different'],
      payoff: 'No, they can be different. Triangle 1 has sides of 20, 21 and 29 cm. It has a right angle between the two shorter sides, so its area is ½ × 20 × 21 = 210 cm². Triangle 2 has sides of 17, 25 and 28 cm, and it is 15 cm high on the 28 cm side. Its area is ½ × 28 × 15 = 210 cm² too. Both perimeters are 70 cm. Two matching totals do not make the sides match.',
    },
    deeper: {
      q: 'Draw an equilateral triangle. Cut it into 2 congruent triangles. Start again and cut it into 3, then 4, then 6. How do you know the pieces are congruent? Which other numbers can you reach?',
      a: '2: join a corner to the middle of the opposite side. 3: join the centre to each corner. 4: join the midpoints of the sides. 6: draw all three lines of symmetry. SSS proves each one. Cutting each of the 4 pieces in the same ways gives 8, 12, 16 and 24, and there are more.',
    },
    notes: 'For question 27, draw the 30° angle first, then swing compasses from B and see how many times they cross the line. In question 28, find the third angle of each triangle. In question 30, list all six measurements of P and look for each one in Q. Equal is not enough: they must be in matching places.',
  },
];
