// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Who goes first?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Two calculators are given 3 + 5 × 2. A basic one shows 16. A scientific one shows 13. Which one is broken?',
      options: ['The one that shows 16', 'The one that shows 13', 'Neither'],
      payoff: 'Neither. Many basic calculators work out each step as you press it: 3 + 5 = 8, then 8 × 2 = 16. A scientific one follows the order everyone in maths has agreed: 5 × 2 first, then 3 + 10 = 13. So 13 is the right answer, and you need to know your calculator.',
    },
    activity: {
      title: 'four fours',
      steps: [
        'Use exactly four 4s, with +, −, × and ÷, and brackets if you need them.',
        'One to start you off: (4 + 4) ÷ (4 + 4) = 1.',
        'In pairs, make as many of the numbers from 0 to 9 as you can. Another pair checks the order.',
      ],
      listen: 'brackets used only when they change the answer. 4 + 4 ÷ 4 + 4 is 9 with none. All of 0 to 9 can be made, and 3 is (4 + 4 + 4) ÷ 4.',
    },
    routes: {
      build: [
        { q: '20 − 3 × 5: the × comes first. 3 × 5 = 15. Now finish it.', a: '5' },
        { q: '18 ÷ 3 × 2: same rank, so left to right. 18 ÷ 3 = 6, then…?', a: '12' },
        { q: '2(9 − 4) + 1: the bracket is 5. Then × 2, then + 1.', a: '11' },
      ],
      use: [
        { q: 'Work out 30 − 18 ÷ 6 + 4.', a: '31' },
        { q: 'Work out (17 − 5) ÷ (1 + 3).', a: '3' },
        { q: 'Work out 5(2 + (8 − 3)).', a: '35' },
      ],
      stretch: [
        { q: 'Fill the gaps with signs: 8 □ 2 □ 3 = 14.', a: '8 + 2 × 3' },
        { q: 'Work out 100 − (20 − (5 − 2)). Then do it with no brackets.', a: '83, then 73' },
        { q: 'Use each of +, −, × and ÷ once in a calculation that makes 1.', a: 'Many, such as 6 ÷ 2 × 3 + 1 − 9' },
      ],
    },
    notes: 'The slip to expect is treating a memory aid as a strict list, so that adding always beats subtracting. Say "same rank, left to right" and test it on 9 − 4 + 2. Ask students to underline the part they will do first before they write anything else. "I want to know more" on the unit page has answers to four fours, so keep that closed until the pairs have finished.',
  },
  {
    title: 'Powers, roots and the right brackets',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'Which is greater: (3 + 4)² or 3² + 4²?',
      options: ['(3 + 4)²', '3² + 4²', 'They are equal'],
      payoff: '(3 + 4)² is 7², which is 49. 3² + 4² is 9 + 16, which is 25. Draw a 7 by 7 square and put a 3 by 3 and a 4 by 4 inside it, corner to corner. Two rectangles are left, each 3 by 4. That is the missing 24.',
    },
    activity: {
      title: 'bracket hunt',
      kit: 'a scientific calculator for each pair',
      steps: [
        'With no brackets, 20 − 8 ÷ 2 + 2 × 3 is 22. Check that you agree.',
        'In pairs, put in one pair of brackets. Find as many different answers as you can.',
        'Score a point for each answer, and two if no other pair has it.',
      ],
      listen: 'besides 22, the possible answers are 2, 10, 12, 14, 19 and 54. Ask how 54 is made: (20 − 8 ÷ 2 + 2) × 3.',
    },
    routes: {
      build: [
        { q: '3 × 5²: the power first. 5² = 25. Now multiply by 3.', a: '75' },
        { q: '√81 − 2 × 3: √81 = 9 and 2 × 3 = 6. Now subtract.', a: '3' },
        { q: 'Add 14 and 6, then divide by 5. Which should you type: 14 + 6 ÷ 5 or (14 + 6) ÷ 5?', a: '(14 + 6) ÷ 5, which is 4' },
      ],
      use: [
        { q: 'Work out 4² + 2 × 3².', a: '34' },
        { q: 'Work out (√25 + 3)² ÷ 2.', a: '32' },
        { q: 'Write the reciprocal of 4 as a decimal.', a: '0.25' },
      ],
      stretch: [
        { q: 'Put one pair of brackets in 2 + 3² × 2 − 1 to make 11. Then make 21.', a: '2 + 3² × (2 − 1), then (2 + 3²) × 2 − 1' },
        { q: 'Is √(9 + 16) the same as √9 + √16?', a: 'No: 5 and 7' },
        { q: 'Which numbers are their own reciprocal?', a: '1 and −1' },
      ],
    },
    notes: 'In 3 × 5² the power belongs to the 5 alone, so it is 3 × 25. Writing it as 3 × 5 × 5 settles most arguments. If calculators are out, ask for a prediction before the key is pressed. A surprise means a missing bracket.',
  },
  {
    title: 'Mixed practice: make the target',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Make 24 from 1, 3, 4 and 6. Use each number once, with any of +, −, × and ÷ and as many brackets as you like.',
      options: ['Easy: lots of ways', 'Just one way', 'It cannot be done'],
      payoff: 'Just one way: 6 ÷ (1 − 3 ÷ 4). 3 ÷ 4 is 0.75, and 1 − 0.75 is 0.25. There are 24 quarters in 6, so 6 ÷ 0.25 = 24.',
    },
    deeper: {
      q: 'Make 24 from 3, 3, 3 and 3. Then make it from 3, 3, 8 and 8.',
      a: '3 × 3 × 3 − 3 = 24. The second is hard: 8 ÷ (3 − 8 ÷ 3) = 24, because 3 − 8 ÷ 3 is one third, and there are 24 thirds in 8.',
    },
    notes: 'Leave the opening question on the board all lesson and let students come back to it. A good hint is that one of the steps makes a fraction. In Flip it, students should undo the steps in reverse order, which is the first taste of solving equations.',
  },
];
