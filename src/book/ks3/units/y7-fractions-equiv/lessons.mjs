// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Same size, new name',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Take 16/64. Cross out the 6 in the numerator and the 6 in the denominator, and you get 1/4. What has happened?',
      options: ['The answer is wrong', 'The answer and the method are right', 'The answer is right but the method is wrong'],
      payoff: 'The answer is right but the method is wrong. Divide 16 and 64 by 16 and you do get 1/4. Crossing out a digit is not dividing: it turns 13/34 into 1/4 too, and that is not true. 16/64 is just lucky. So are 19/95, 26/65 and 49/98.',
    },
    activity: {
      title: 'find the impostor',
      steps: [
        'In pairs, each of you writes a fraction, such as 2/5.',
        'Under it write three more: two that are equal to it, and one impostor that is not.',
        'Swap papers. Find the impostor and say how you know.',
      ],
      listen: 'a good impostor adds the same number to the numerator and the denominator, such as 2/5 and 4/7. Writing each fraction in its simplest form catches every one.',
    },
    routes: {
      build: [
        { q: '4/9 = □/54: 9 × 6 = 54, so work out 4 × 6.', a: '24' },
        { q: '30/45: divide the numerator and the denominator by 15.', a: '2/3' },
        { q: '16/20: 4 divides into both. What is the simplest form?', a: '4/5' },
      ],
      use: [
        { q: 'Fill in the missing number: 5/6 = 40/□.', a: '48' },
        { q: 'Write 27/63 in its simplest form.', a: '3/7' },
        { q: 'Write 48/120 in its simplest form.', a: '2/5' },
      ],
      stretch: [
        { q: '3/6 = 7/□□ = 29/□□. Use each digit from 1 to 9 once.', a: '7/14 and 29/58' },
        { q: 'A fraction equals 3/4. Its denominator is 7 more than its numerator. What is it?', a: '21/28' },
        { q: 'How many fractions equal to 2/3 have a denominator below 30? Count 2/3 too.', a: 'Nine: the denominators are 3, 6, 9 and on to 27' },
      ],
    },
    notes: 'The slip to expect is adding the same number to the numerator and the denominator. Draw a bar to show that 1/2 and 2/3 are not the same size. When simplifying, any common factor is a start. Keep going until only 1 divides into both. The highest common factor gets there in one step.',
  },
  {
    title: 'Which is bigger?',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Which is bigger: 99/100 or 100/101?',
      options: ['99/100', '100/101', 'They are equal'],
      payoff: '100/101. Each fraction is one piece short of a whole. 99/100 is short by 1/100, and 100/101 is short by 1/101. 1/101 is the smaller piece, so 100/101 is closer to 1.',
    },
    activity: {
      title: 'beat my fraction',
      kit: 'a dice for each pair',
      steps: [
        'In pairs, each of you draws two empty boxes, one above the other, to make a fraction.',
        'Roll the dice. You both write that number in one of your own boxes. Roll again to fill the other.',
        'The bigger fraction wins, and the winner must prove it. If they are equal, nobody wins. Play again.',
      ],
      listen: 'a big numerator and a small denominator. The quickest proof is often to compare with 1: 5/4 is more than 1 and 4/5 is less.',
    },
    routes: {
      build: [
        { q: '19/4: 4 × 4 = 16, with 3 left over. Write it as a mixed number.', a: '4 3/4' },
        { q: '3 2/7: 3 × 7 = 21, then add 2. Write it as an improper fraction.', a: '23/7' },
        { q: '2/3 = 10/15 and 3/5 = 9/15. Which is bigger, 2/3 or 3/5?', a: '2/3' },
      ],
      use: [
        { q: 'Write 41/9 as a mixed number.', a: '4 5/9' },
        { q: 'Write 7 1/6 as an improper fraction.', a: '43/6' },
        { q: 'Put 1/2, 4/9 and 5/12 in order, smallest first.', a: '5/12, 4/9, 1/2' },
      ],
      stretch: [
        { q: 'Find a fraction that is bigger than 3/4 and smaller than 4/5.', a: 'Many, such as 7/9 or 31/40' },
        { q: 'How many ninths are there between 1 and 2, not counting 1 and 2?', a: 'Eight: 10/9 to 17/9' },
        { q: 'Use 2, 3 and 5 once each in a mixed number, with its fraction part less than 1. Find the biggest and the smallest.', a: '5 2/3 and 2 3/5' },
      ],
    },
    notes: 'Students who see 1/8 as bigger than 1/6, because 8 is bigger than 6, need a picture of one bar cut both ways. For mixed numbers, ask how many quarters are in one whole, then in four wholes. The rule "multiply, then add" makes sense after that.',
  },
  {
    title: 'Mixed practice: mind the gap',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'How many fractions are there between 1/3 and 1/2?',
      options: ['None', 'A few', 'More than you could ever count'],
      payoff: 'More than you could ever count. Write them as 2/6 and 3/6 and nothing seems to fit. Write them as 20/60 and 30/60 and there are nine more sixtieths between them. Cut the pieces smaller again and there are more still. It never stops.',
      see: { title: 'Every counting number in one small gap', path: 'big-ideas/every-number-in-a-gap.html' },
    },
    deeper: {
      q: 'Take two fractions, such as 1/2 and 3/4. Add the numerators and add the denominators: 4/6. Is the new fraction always between the two? Try some more.',
      a: 'Yes, whenever the two are different. Think of scores: 1 out of 2, then 3 out of 4, is 4 out of 6 altogether. Your score overall must be between your worst and your best. This is not how to add fractions, though.',
    },
    notes: 'In question 27 the case to find is 5/5, which is equal to 1. In question 30, students may reach for a huge common denominator. Let them, then ask for a smaller one. The "Deeper still" question gives a neat way to find it. "I want to know more" on the unit page gives away the opening question, so keep that closed until the end.',
  },
];
