// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Last on, first off',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'I think of a number. I square it, then add 15. I get 64. What was my number?',
      options: ['7', '−7', 'It could be either'],
      payoff: 'It could be either. Undo the last step first: 64 − 15 = 49. Then ask what squares to 49. 7 does, and so does −7, because −7 × −7 = 49. So x² = y − 15 gives x = √(y − 15) or x = −√(y − 15). That is why many formulae tell you that the letter is positive, as a length has to be.',
    },
    activity: {
      title: 'the human formula',
      steps: [
        'In threes, stand in a line. The first person squares, the second multiplies by 3 and the third adds 4.',
        'Feed in a positive whole number and pass the answers along. Write the rule as y = …',
        'Now start at the far end with 79. Each person undoes their own job. What went in?',
        'Swap the last two people. How do the rule and its undoing change?',
      ],
      listen: 'the last job is undone first. y = 3x² + 4, and 79 goes back to 75, 25 and 5, so x = √((y − 4)/3). After the swap the rule is y = 3(x² + 4), so you divide by 3 first and then take away 4.',
    },
    routes: {
      build: [
        { q: 'y = x² + 12. Take 12 away: y − 12 = x². Make x the subject. (x is positive.)', a: 'x = √(y − 12)' },
        { q: 'P = 6b². Divide by 6: P/6 = b². Make b the subject. (b is positive.)', a: 'b = √(P/6)' },
        { q: 'M = √n. Square both sides.', a: 'n = M²' },
      ],
      use: [
        { q: 'Make t the subject of s = t² − 15. (t is positive.)', a: 't = √(s + 15)' },
        { q: 'Make a the subject of W = 4√a.', a: 'a = W²/16' },
        { q: 'Make x the subject of y = √(x + 9).', a: 'x = y² − 9' },
      ],
      stretch: [
        { q: 'Make x the subject of y = 3x² + 11. (x is positive.)', a: 'x = √((y − 11)/3)' },
        { q: 'Make x the subject of y = √(2x − 5).', a: 'x = (y² + 5)/2' },
        { q: 'A formula was rearranged to give k = √(T/4) − 1. What was it, with T as the subject?', a: 'T = 4(k + 1)²' },
      ],
    },
    notes: 'The slip to expect is taking the root too soon, so y = x² + 9 becomes x = √y + 9. Ask "what was done to x last?" and undo that first. A number check settles any argument: pick x, work out y, then see whether the new formula gives x back. "I want to know more" on the unit page gives away the opening question, so keep that closed until the end.',
  },
  {
    title: 'Formulae in free fall',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A stone dropped from 5 metres up lands after about 1 second. If nothing slowed it down, how long would it take to fall from 500 metres up?',
      options: ['10 seconds', '50 seconds', '100 seconds'],
      payoff: 'About 10 seconds. Use d = 5t² with d = 500. Then t² = 100, so t = 10. The fall is 100 times as far, but takes only 10 times as long, because the stone keeps getting faster. In real life the air would slow it down, so it would take longer.',
    },
    activity: {
      title: 'one true, two false',
      steps: [
        'Three people made x the subject of 7x − y = 3x + 20. They got x = (20 + y)/4, x = (20 − y)/4 and x = (20 + y)/10.',
        'No rearranging! Find numbers for x and y that fit the formula, then test all three.',
        'In pairs, write a formula with x on both sides, and one true answer and two false ones. Swap with another pair.',
      ],
      listen: 'choosing x first, then finding y. x = 6 gives 42 − y = 38, so y = 4. The three answers give 6, 4 and 2.4, so only the first is right. If a pair picks x = 5, then y = 0 and two answers seem right, so they must try another pair of numbers.',
    },
    routes: {
      build: [
        { q: '8x + y = 3x + 30. Take 3x from both sides: 5x + y = 30. Make x the subject.', a: 'x = (30 − y)/5' },
        { q: '5n − k = 2n + 6. Take 2n from both sides: 3n − k = 6. Make n the subject.', a: 'n = (k + 6)/3' },
        { q: 'd = 5t² and d = 125. Divide by 5: t² = 25. How many seconds is t?', a: '5 seconds' },
      ],
      use: [
        { q: 'Make x the subject of 9x − y = 2x + 10.', a: 'x = (y + 10)/7' },
        { q: 'Make t the subject of 2t + w = 8t − 3.', a: 't = (w + 3)/6' },
        { q: 'v = √(20h). Find h when v = 30.', a: 'h = 45' },
      ],
      stretch: [
        { q: 'Make x the subject of 3(x + y) = x + 12.', a: 'x = (12 − 3y)/2' },
        { q: 'd = 5t². How many times as far does a stone fall in 6 seconds as in 2?', a: '9 times: 180 m and 20 m' },
        { q: 'x = (20 − y)/3 came from a formula with x on both sides. Write one that fits.', a: 'For example, 4x + y = x + 20' },
      ],
    },
    notes: 'The slip to expect is adding the x terms from the two sides. Take the smaller x term from both sides, out loud. In the falling questions, divide before taking the root, and remember that "5t²" squares only the t. Have a calculator ready only for checking: every route answer is exact.',
  },
  {
    title: 'Mixed practice: a very slow swing',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'A weight on a string 1 metre long takes about 2 seconds to swing there and back. You want one that takes 4 seconds. How long must its string be?',
      options: ['2 metres', '4 metres', '8 metres'],
      payoff: 'About 4 metres. A good rule for small swings is T = 2√L, with L in metres and T in seconds. Make L the subject: T/2 = √L, so L = T²/4. For T = 4, L = 16/4 = 4. Twice the time needs four times the string. For a 10 second swing you would need 25 metres, as high as a tall block of flats.',
    },
    deeper: {
      q: 'Take a calculator and any positive number. Add 1, then take the square root. Keep doing those two steps. What happens, and which equation does the last number fit?',
      a: 'It settles at about 1.618, whatever you start with. Once it settles, the two steps give the same number back, so x = √(x + 1). Square both sides: x² = x + 1. Check: 1.618² is about 2.618.',
    },
    notes: 'In question 28, deal with P first, then the square, then the 1. In question 29, put d = 45 in before rearranging: it is easier with numbers. In question 30, try x = 2 and then x = 3. Two numbers are not a proof, so ask a quick finisher to try it with x itself, or with a fraction.',
  },
];
