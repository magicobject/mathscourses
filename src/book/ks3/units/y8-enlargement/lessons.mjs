// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Bigger, but not different',
    skills: [1, 2],
    can: [1, 2, 4],
    hook: {
      ask: 'A tiny lamp shines on a wall. You hold a flat card, facing the wall, exactly halfway between them. How wide is its shadow?',
      options: ['The same as the card', 'Twice as wide', 'Four times as wide'],
      payoff: 'Twice as wide. The light travels in straight lines from the lamp past each corner of the card. The wall is twice as far from the lamp as the card is. So the shadow is an enlargement with scale factor 2, and the lamp is the centre. Put the card a quarter of the way to the wall, and its shadow is 4 times as wide.',
    },
    activity: {
      title: 'same triangle, new centre',
      kit: 'squared paper',
      steps: [
        'Both draw the triangle with corners (1, 1), (3, 1) and (1, 2). Enlarge it by scale factor 2. One of you uses the centre (0, 0) and the other uses (1, 1).',
        'What is the same about your triangles? What is different?',
        'Predict where it goes if the centre is (3, 1). Then check.',
      ],
      listen: 'the size is the same and only the place changes. From (0, 0) the corners are (2, 2), (6, 2) and (2, 4). From (1, 1) they are (1, 1), (5, 1) and (1, 3). From (3, 1) they are (−1, 1), (3, 1) and (−1, 3). The centre never moves.',
    },
    routes: {
      build: [
        { q: 'Enlarge a 7 cm by 2 cm rectangle, scale factor 3. 7 × 3 = 21. New size?', a: '21 cm by 6 cm' },
        { q: 'Scale factor 3, centre the origin. Multiply both numbers in (4, 1) by 3.', a: '(12, 3)' },
        { q: 'Scale factor 2, centre (2, 2). (5, 3) is 3 across, 1 up. Go 6 across, 2 up.', a: '(8, 4)' },
      ],
      use: [
        { q: 'Enlarge a triangle with sides 4, 5 and 6 cm by scale factor 7. Its perimeter?', a: '105 cm' },
        { q: 'Enlarge (3, 5) by scale factor 4, centre the origin.', a: '(12, 20)' },
        { q: 'Enlarge (2, 6) by scale factor 3, centre (1, 4).', a: '(4, 10)' },
      ],
      stretch: [
        { q: 'A 6 cm line is enlarged and becomes 12 cm longer. What is the scale factor?', a: '3: the new line is 18 cm' },
        { q: 'With centre (1, 2), the point (4, 3) goes to (13, 6). What is the scale factor?', a: '4: 3 across becomes 12' },
        { q: 'Scale factor 2 moves (5, 4) to (8, 7). Where is the centre?', a: '(2, 1): 3 left and 3 down from (5, 4)' },
      ],
    },
    notes: 'The slip to expect is adding the scale factor. Try it on a 1 by 5 rectangle: adding 3 gives 4 by 8, a different shape. When the centre is not the origin, always start the count at the centre.',
  },
  {
    title: 'Same shape, new size',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A school planted twice as many trees this year. On its poster, last year is a small tree. This year is the same picture, twice as tall and twice as wide. Is it fair?',
      options: ['Yes, it is twice as tall', 'No, it makes the change look too big', 'No, it makes the change look too small'],
      payoff: 'No, it makes the change look too big. The scale factor is 2, so the picture is twice as tall and also twice as wide. Our eyes notice the area, and that is 4 times as big. It would be fair to draw the small tree once for last year and twice for this year.',
    },
    activity: {
      title: 'count the copies',
      kit: 'squared paper',
      steps: [
        'Draw a shape made of 3, 4 or 5 whole squares, such as an L. Swap with your partner.',
        'Predict the area of your partner’s shape after an enlargement by scale factor 2, and then by 3.',
        'Draw both and count. Does it work for every shape in the room?',
      ],
      listen: 'each square becomes a 2 by 2 block of 4, or a 3 by 3 block of 9. So an L of 3 squares becomes 12, then 27. It works for every shape, because every square in it grows in the same way.',
    },
    routes: {
      build: [
        { q: '5 by 8 and 20 by □ rectangles are similar. The scale factor is 20 ÷ 5 = 4. Find □.', a: '32' },
        { q: 'A 1 by 6 rectangle becomes 5 by 30. The areas are 6 and 150. How many times bigger?', a: '25 times' },
        { q: 'Are 3 by 5 and 9 by 15 rectangles similar? Work out 9 ÷ 3 and 15 ÷ 5.', a: 'Yes: both give 3' },
      ],
      use: [
        { q: 'A triangle has sides 5, 6 and 9 cm. A similar one has longest side 36 cm. Its shortest?', a: '20 cm' },
        { q: 'A shape has area 7 cm². It is enlarged by scale factor 5. What is the new area?', a: '175 cm²' },
        { q: 'Are rectangles 6 cm by 9 cm and 8 cm by 12 cm similar?', a: 'Yes: both are 2 : 3' },
      ],
      stretch: [
        { q: 'A shape is enlarged. Its area goes from 5 to 180 cm². What does a 4 cm side become?', a: '24 cm: scale factor 6' },
        { q: 'A 6 by 4 photo gets a border 1 wide all round. Is the new shape similar?', a: 'No: 8 : 6 is not 6 : 4' },
        { q: 'A 4 by 6 rectangle is enlarged. Its perimeter is now 60. What is its area?', a: '216: it is 12 by 18' },
      ],
    },
    notes: 'Line up the matching sides in a small table first. New ÷ old is the safe order. The slip to expect is multiplying an area by the scale factor only once. Ask "how many directions did it grow in?"',
  },
  {
    title: 'Mixed practice: could a giant stand up?',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'A giant is exactly your shape, but 10 times as tall, 10 times as wide and 10 times as thick. How much must each square centimetre of his leg bones carry, compared with yours?',
      options: ['The same', '10 times as much', '1000 times as much'],
      payoff: '10 times as much. He is 10 × 10 × 10 = 1000 times as heavy as you. But cut across a leg bone and it has only 10 × 10 = 100 times the area. So 1000 shares of weight rest on 100 shares of bone. It would be like you carrying nine people all day. This is why an elephant is not the shape of a big mouse. Its legs are much thicker for its size.',
    },
    deeper: {
      q: 'How many copies of a triangle fit together to make one with sides twice as long? Three times as long? Ten times? Now find a triangle where just two copies make a bigger one of the same shape.',
      a: '4, 9 and 100: the scale factor times itself. For two copies, use a right-angled triangle with two equal sides. Join two along a short side and you get a bigger one of the same shape. The area has doubled, so the scale factor times itself is 2. That makes it √2, about 1.41.',
    },
    notes: 'In question 28, compare the areas first, then ask which number times itself gives that. In question 29, both sides of the drawing grow 20 times, so find the new sides before the area. For question 30, call the short side 1 and sketch the whole and the half. Question 27 has a surprise: ask about a scale factor of 1.',
  },
];
