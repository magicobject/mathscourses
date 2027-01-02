// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Half of a rectangle',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A triangle sits between two parallel lines, with its base on one of them. Its third corner slides along the other line until the triangle is long and thin. What happens to its area?',
      options: ['It gets smaller', 'It stays the same', 'It gets bigger'],
      payoff: 'It stays the same. The area is half of the base times the perpendicular height. The base has not moved, and the two lines are the same distance apart all the way along, so neither number changes. The perimeter does grow.',
    },
    activity: {
      title: 'six squares exactly',
      kit: 'squared paper',
      steps: [
        'Draw a triangle with an area of exactly 6 squares. Compare it with your partner’s.',
        'Draw another with a different base. Then draw one with no right angle and no equal sides.',
        'Swap books and prove that each of your partner’s triangles has an area of 6.',
      ],
      listen: 'the base times the height must be 12, not 6. Whole-number pairs are 12 and 1, 6 and 2, and 4 and 3.',
    },
    routes: {
      build: [
        { q: 'A rectangle is 16 cm by 7 cm. 2 × 16 = 32 and 2 × 7 = 14. Find its perimeter.', a: '46 cm' },
        { q: 'A rectangle has area 60 cm² and one side 4 cm. The other side is 60 ÷ 4. How long is it?', a: '15 cm' },
        { q: 'A triangle has base 14 cm and height 5 cm. 14 × 5 = 70. Now halve it.', a: '35 cm²' },
      ],
      use: [
        { q: 'Find the area of a triangle with base 9 cm and perpendicular height 7 cm.', a: '31.5 cm²' },
        { q: 'A rectangle has a perimeter of 50 cm and a width of 8 cm. Find its length.', a: '17 cm' },
        { q: 'A triangle has an area of 45 cm² and a base of 15 cm. Find its height.', a: '6 cm' },
      ],
      stretch: [
        { q: 'A 6 cm square and a triangle with base 8 cm have equal areas. Find the triangle’s height.', a: '9 cm' },
        { q: 'A rectangle is twice as long as it is wide. Its perimeter is 48 cm. Area?', a: '128 cm²' },
        { q: 'A right-angled triangle has sides 9, 12 and 15 cm. Find its height on the 15 cm side.', a: '7.2 cm: area 54 cm²' },
      ],
    },
    notes: 'The slip to expect is using a sloping side as the height. Ask "where is the right angle?" before anyone multiplies. The other slip is forgetting the half, so sketch the rectangle round the triangle.',
  },
  {
    title: 'Lean it, slice it, bite it',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Four strips of card are pinned at the corners to make a rectangle. You push it sideways so that it leans. What changes?',
      options: ['Only the perimeter', 'Only the area', 'Both', 'Neither'],
      payoff: 'Only the area. The four strips are as long as before, so the perimeter is the same. But the height drops as it leans. With strips of 10 cm and 6 cm, the area starts at 60 cm². Lean it until the height is 4 cm and the area is 40 cm².',
    },
    activity: {
      title: 'take a bite',
      kit: 'squared paper',
      steps: [
        'Draw an 8 by 6 rectangle. Write down its area and its perimeter.',
        'Draw it again with a 2 by 2 bite out of one corner. Find both again. What surprises you?',
        'Now take the 2 by 2 bite from the middle of one side instead. What changes this time?',
      ],
      listen: 'the area starts at 48 and is 44 after either bite. The perimeter is 28 and stays 28 for the corner bite, because the two new edges replace the two that went. A bite from the middle of a side makes it 32, as two extra edges of 2 appear.',
    },
    routes: {
      build: [
        { q: 'A parallelogram has base 11 cm, height 6 cm and sloping side 7 cm. Work out 11 × 6.', a: '66 cm²' },
        { q: 'A trapezium has parallel sides 7 and 13 cm, height 4 cm. Half of 20 is 10. Now × 4.', a: '40 cm²' },
        { q: 'An 11 cm by 8 cm rectangle loses a 3 cm by 2 cm corner. Work out 88 − 6.', a: '82 cm²' },
      ],
      use: [
        { q: 'A trapezium has parallel sides of 3 cm and 12 cm, and height 8 cm. Find its area.', a: '60 cm²' },
        { q: 'A parallelogram has an area of 91 cm² and a height of 7 cm. Find its base.', a: '13 cm' },
        { q: 'A 12 m by 3 m wall has a 2 m by 1 m door and a 3 m by 1 m window. Find the area of wall.', a: '31 m²' },
      ],
      stretch: [
        { q: 'A 10 cm high trapezium has area 70 cm². One parallel side is 5 cm. Find the other.', a: '9 cm' },
        { q: 'A parallelogram is 6 cm high on its 10 cm base. How high on its 8 cm side?', a: '7.5 cm' },
        { q: 'Cut a whole-number rectangle from a 10 cm by 7 cm one. Leave 58 cm². Which sizes?', a: '2 cm by 6 cm or 3 cm by 4 cm' },
      ],
    },
    notes: 'In a compound shape, students often add only the lengths they are given. Have them mark every side, work out the missing ones, then tick each side as they add it.',
  },
  {
    title: 'Mixed practice: a little more rope',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'A rope fits tightly round a square field with sides of 1 kilometre. You add just 8 metres of rope and pull it out into a bigger square, with the same gap all round. How wide is the gap?',
      options: ['About 1 millimetre', 'About 1 centimetre', '1 metre'],
      payoff: '1 metre. The extra 8 metres is shared by four sides, so each side is 2 metres longer. That is 1 metre more at each end. The size of the field makes no difference. 8 metres of extra rope round a postage stamp also gives a gap of 1 metre.',
    },
    deeper: {
      q: 'A 4 cm by 4 cm square has an area of 16 cm² and a perimeter of 16 cm. Which other rectangle with sides of a whole number of centimetres has the same number for both? How do you know there are no more?',
      a: '3 by 6: both are 18. With a side of 1 or 2 the perimeter is always greater. A side of 3 needs 6, and a side of 4 needs 4. If both sides are 5 or more, the area is at least 5 times the longer side, but the perimeter is at most 4 times it.',
    },
    notes: 'For question 27, a 20 by 1 strip against a 6 by 6 square settles it: 42 beats 24 for perimeter, but 20 loses to 36 for area. In question 29 the four corner slabs are the ones that get missed. Question 30 needs a sketch: put the triangle in a 5 by 6 box and cut off three right-angled corners.',
  },
];
