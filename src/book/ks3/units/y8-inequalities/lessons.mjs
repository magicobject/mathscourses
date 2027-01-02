// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Right up to the edge',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'x is less than 5. What is the biggest number that x can be?',
      options: ['4', '4.99', 'There is no biggest number'],
      payoff: 'There is no biggest number. Whatever number you name below 5, the number halfway between it and 5 is bigger, and it is still less than 5. So x < 5 goes right up to 5 but has no last number, and we draw an empty circle. For x ≤ 5 there is a biggest number: 5 itself. What about 4.999…, with nines for ever? That is another way to write 5, so it is not allowed.',
      see: { title: 'Is 0.999… the same as 1?', path: 'big-ideas/point-nine-recurring.html' },
    },
    activity: {
      title: 'the living number line',
      steps: [
        'Everyone choose a number from −6 to 6. Halves are allowed. Stand in order. If two of you have the same number, stand one behind the other.',
        'Hands up if your number works: x > 2, then x ≥ 2, then x ≤ −1, then −3 < x ≤ 1.',
        'After each one, describe the picture. Where are the circles? Empty or filled? Which way is the line?',
      ],
      listen: 'what people standing at 2 do (if nobody is there, ask someone to move). Their hands stay down for x > 2 and go up for x ≥ 2, and that is the whole difference between an empty and a filled circle. Numbers such as 2.5 count too.',
    },
    routes: {
      build: [
        { q: 'x ≥ 9 allows 9 itself. Which of 7, 8, 9 and 10 make it true?', a: '9 and 10' },
        { q: 'A filled circle at 5 means 5 is included. The arrow points left. Is it x ≤ 5 or x < 5?', a: 'x ≤ 5' },
        { q: 'The circle at −4 is empty. The arrow points right, to bigger numbers. Write it with x.', a: 'x > −4' },
      ],
      use: [
        { q: 'Write with a sign: y is less than or equal to −3.', a: 'y ≤ −3' },
        { q: 'Describe the number line for x < 6.', a: 'An empty circle at 6, arrow pointing left' },
        { q: 'An empty circle at −5 is joined to a filled circle at 1. Write the inequality.', a: '−5 < x ≤ 1' },
      ],
      stretch: [
        { q: 'Which numbers make both x ≤ 3 and x ≥ 3 true?', a: 'Only 3' },
        { q: 'Find a number that makes x > 2 true and x ≥ 3 false.', a: 'For example 2.5: any between 2 and 3' },
        { q: 'Which numbers make 9 < x < 4 true? Why?', a: 'None: x cannot be over 9 and under 4' },
      ],
    },
    notes: 'The slip to expect is mixing up the two circles. Ask one question: "is the end number allowed?" Filled means yes. The arrow is the other trap, above all when x is on the right, as in 4 < x. Read it from the x: "x is greater than 4".',
  },
  {
    title: 'At least, at most, in between',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'A sign at a zoo says: "Under 5s free. Ages 5 to 15, £6. Over 16s, £10." Ages are in whole years. Who has the zoo forgotten?',
      options: ['5-year-olds', '15-year-olds', '16-year-olds', 'Nobody'],
      payoff: '16-year-olds. Let a be the age in whole years. The sign says a < 5, then 5 ≤ a ≤ 15, then a > 16. 5 and 15 both fit the middle price. But 16 > 16 is false, so no price fits 16. People often say "over 16s" when they mean 16 and over. The sign should say that: a ≥ 16.',
    },
    activity: {
      title: 'squeeze the number',
      steps: [
        'Think of a whole number from 1 to 100. Your partner may only ask questions such as "Is n > 50?"',
        'After each answer, your partner writes what they know as one inequality, such as 50 < n ≤ 100.',
        'Count the questions. Swap. What is the smallest number of questions that is always enough?',
      ],
      listen: 'halving what is left each time. 7 questions are always enough: after each one there are at most 50, 25, 13, 7, 4, 2 and then 1 number left. 6 are not always enough, because 6 yes-or-no answers can only sort out 64 numbers. Listen too for the end numbers: if the answer to "Is n > 50?" is no, then 50 is still possible.',
    },
    routes: {
      build: [
        { q: '4 < x ≤ 8: 4 is not allowed and 8 is. List the integers.', a: '5, 6, 7 and 8' },
        { q: '−3 ≤ n < 1: −3 is allowed and 1 is not. List the integers.', a: '−3, −2, −1 and 0' },
        { q: 'A bag can hold at most 15 kg, so 15 is allowed. Write this for a mass of m kg.', a: 'm ≤ 15' },
      ],
      use: [
        { q: 'How many integers satisfy −5 < x ≤ 5?', a: '10' },
        { q: 'Fewer than 30 people came. Write this for the number of people n.', a: 'n < 30' },
        { q: 'What is the largest integer that satisfies x < −6?', a: '−7' },
      ],
      stretch: [
        { q: 'The integers that satisfy 6 ≤ x < □ add up to 30. Which integer is in the box?', a: '10' },
        { q: '20 < n ≤ 40, and n is a multiple of 4 and of 6. What is n?', a: '24 or 36' },
        { q: 'Exactly 5 integers satisfy −4 < x < k. What can k be? It need not be an integer.', a: 'Any number with 1 < k ≤ 2' },
      ],
    },
    notes: 'The slip to expect is reading "at least 10" as less than 10, because of the word "least". Ask "would 10 be allowed? Would 11?" and then choose the sign. For a list, write the two end numbers first and cross out any that is not allowed. Do not forget 0.',
  },
  {
    title: 'Mixed practice: the third stick',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'You have two straight sticks, 5 cm and 8 cm long. You want a third stick, a whole number of centimetres long, to make a triangle. How many different lengths would work?',
      options: ['3', '9', 'As many as you like'],
      payoff: '9. The third stick, x cm, must be shorter than 5 + 8 = 13, or the other two cannot reach its ends. It must be longer than 8 − 5 = 3, or it and the 5 cm stick cannot reach both ends of the 8 cm stick. So 3 < x < 13. The signs leave out 3 and 13, because then the sticks lie flat. That leaves 4, 5, 6, 7, 8, 9, 10, 11 and 12.',
      see: { title: 'Which three sticks make a triangle?', path: 'big-ideas/triangle-inequality.html' },
    },
    deeper: {
      q: 'x and y are integers, with 2 ≤ x ≤ 5 and −3 ≤ y ≤ 4. What are the greatest and least values of x + y, of x − y and of xy?',
      a: 'x + y goes from 2 + −3 = −1 to 5 + 4 = 9. For x − y, the greatest needs the smallest y: 5 − −3 = 8. The least is 2 − 4 = −2. For xy, the greatest is 5 × 4 = 20. The least is 5 × −3 = −15, with the biggest x, because 5 lots of −3 is further below zero than 2 lots.',
    },
    notes: 'Questions 28 and 29 are optional GCSE work. Students can solve them like equations, and should then test the end number. In question 30, try one number from each part of the line: 2, 1/2 and −2. 1 ÷ 1/2 = 2 is the surprise. In question 27, "sometimes" needs two examples: one with a single integer and one with more.',
  },
];
