// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Turn the story into x',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'The three angles of a triangle go up in equal steps, like the numbers 20, 30, 40. That is all you are told. What can you be sure of?',
      options: ['Nothing, it could be any triangle', 'One angle is 60°', 'One angle is 90°'],
      payoff: 'One angle is 60°. Call the middle angle x and the step s. The angles are x − s, x and x + s. They add to 180, so 3x = 180 and x = 60. The s goes, so it makes no difference how big the steps are. 50, 60, 70 works, and so does 1, 60, 119. 30, 60, 90 works too, but a right angle is not certain.',
    },
    activity: {
      title: 'whose story is it?',
      steps: [
        'On the board: 2x + 5 = 34, 2(x + 5) = 34 and x/2 + 5 = 34. Choose one in secret and write a story for it.',
        'Read your story to your partner. They say which equation it is, and solve it.',
        'They put the answer back into your story. Does it work? Swap.',
      ],
      listen: 'the order of the words. "Double it, then add 5" is 2x + 5. "Add 5, then double" needs the bracket, and so does the perimeter of a rectangle that is x by 5. The solutions, in order, are 14.5, 12 and 58.',
    },
    routes: {
      build: [
        { q: 'I multiply a number by 6 and add 7. I get 55. So 6x + 7 = 55. Solve it.', a: 'x = 8' },
        { q: 'I add 5 to a number, then multiply by 4. I get 48. So 4(x + 5) = 48. Solve it.', a: 'x = 7' },
        { q: 'Angles on a straight line are 4x° and (x + 30)°. So 5x + 30 = 180. Solve it.', a: 'x = 30' },
      ],
      use: [
        { q: 'I subtract 6 from a number, then multiply by 5. I get 45. What was it?', a: '15' },
        { q: 'A rectangle is (x + 4) cm by (3x − 2) cm. Its perimeter is 44 cm. Find x.', a: 'x = 5' },
        { q: 'The angles of a triangle are 2x°, 3x° and (x + 30)°. Find x.', a: 'x = 25' },
      ],
      stretch: [
        { q: 'Treble it and add 9, or add 7 and then double: same answer. Which number is it?', a: '5' },
        { q: 'A square of side x + 3 and a regular hexagon of side x + 1 have equal perimeters. Find x.', a: 'x = 3' },
        { q: 'An isosceles triangle has one angle 30° more than another. Give both answers.', a: '50, 50, 80 or 40, 70, 70' },
      ],
    },
    notes: 'The slip to expect is "add 4, then multiply by 3" written as x + 4 × 3. Ask "what does the 3 multiply?" and draw a bag round that part. For shapes, sketch and label every side or angle first, then write the total.',
  },
  {
    title: 'Does that answer make sense?',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A quiz has 20 questions. You gain 5 points for each right answer and lose 2 for each wrong one. Kai answers all 20 and says he scored 50. Could he be right?',
      options: ['Yes, with 12 right', 'Yes, with 13 right', 'No, he has made a mistake'],
      payoff: 'No, he has made a mistake. Let x be the number he got right. Then 20 − x were wrong, so 5x − 2(20 − x) = 50. That is 7x − 40 = 50, so 7x = 90, and x is not a whole number. The equation has a solution, but the story does not. 12 right scores 44 and 13 right scores 51, so no score lands on 50.',
    },
    activity: {
      title: 'sensible or silly?',
      steps: [
        'Solve 4x + 6 = 32.',
        'In pairs, write a story for this equation where the answer makes sense, and one where it cannot be right.',
        'Read one of them to another pair. They call out "sensible" or "silly", and say why.',
      ],
      listen: 'x = 6.5. Four tickets and a £6 programme for £32 is sensible: £6.50 a ticket. Four full buses and 6 more people is silly: no bus holds half a person. Only the story can tell you.',
    },
    routes: {
      build: [
        { q: 'Ivy is x. Her brother is x + 7. Their total is 31. So 2x + 7 = 31. Solve it.', a: 'x = 12' },
        { q: 'A fair costs £6, then £4 a ride. Jon pays £38. So 4r + 6 = 38. Find r.', a: 'r = 8' },
        { q: 'A square of side x + 5 has perimeter 36. So 4(x + 5) = 36. Find x, then the side.', a: 'x = 4, side 9' },
      ],
      use: [
        { q: 'Five pens and a £3 ruler cost £10.50. How much is one pen?', a: '£1.50' },
        { q: 'Ella has 4 times as many cards as Finn. Together they have 65. How many has Finn?', a: '13' },
        { q: 'A garden is 4 m longer than it is wide. Its perimeter is 30 m. How long is it?', a: '9.5 m' },
      ],
      stretch: [
        { q: 'Sam has £50 and spends £4 a week. Tia has £8 and saves £3 a week. When are they equal?', a: 'After 6 weeks' },
        { q: 'A 105 cm plank is cut in 3. Each piece is 8 cm longer than the last. Find the shortest.', a: '27 cm' },
        { q: 'Can three even numbers in a row add up to 100? Use an equation.', a: 'No: 3x + 6 = 100, and x is not whole' },
      ],
    },
    notes: 'The slip to expect is a letter that stands for a thing ("p is pens") and not for a number. Insist on a first line such as "let x be the cost of one pen, in pounds". Then check in the words, not in the equation: a wrong equation still agrees with its own answer.',
  },
  {
    title: 'Mixed practice: choose your x',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Two cyclists start 60 km apart and ride towards each other, each at 15 km per hour. A drone flies at 40 km per hour from one to the other, back again, and so on until they meet. How far does it fly?',
      options: ['60 km', '80 km', 'You cannot work it out'],
      payoff: '80 km. The flights get shorter and shorter, and adding them all up would be hard. So do not make x the distance. Let x be the time in hours until the cyclists meet: 15x + 15x = 60, so x = 2. The drone flies for 2 hours at 40 km per hour, and that is 80 km. Choosing the right x did nearly all the work.',
    },
    deeper: {
      q: 'Ana is 24. She says to Ben, "I am twice as old as you were when I was as old as you are now." How old is Ben?',
      a: '18. Let Ben be b now. Ana was b years old 24 − b years ago. At that time Ben was b − (24 − b) = 2b − 24. Ana is twice that, so 24 = 2(2b − 24). Then 24 = 4b − 48, 4b = 72 and b = 18. Check: 6 years ago Ana was 18 and Ben was 12, and 24 is twice 12.',
    },
    notes: 'In question 28, finding x is not the end: the question asks for an area. In question 29, both people get 9 years older, so make a table of "now" and "in 9 years". In question 30, a number with digits t and u is worth 10t + u, not t + u. Ask "what are you calling x?" before anyone writes an equation.',
  },
];
