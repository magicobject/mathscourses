// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Run the formula backwards',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'A spy writes A as 1, B as 2 and so on. Then she multiplies each number by 3 and adds 7. She sends 31, 34, 19, 22. What must you do to each number to read the word?',
      options: ['Divide by 3, then take away 7', 'Take away 7, then divide by 3', 'Either, it makes no difference'],
      payoff: 'Take away 7, then divide by 3. Her formula is y = 3x + 7. Make x the subject: y − 7 = 3x, so x = (y − 7)/3. 31 gives 24 ÷ 3 = 8, which is H. The others give 9, 4 and 5, so the word is HIDE. Divide first and 31 gives 3 1/3, which is not a letter at all. The last thing she did must be the first thing you undo.',
      see: { title: 'Secret messages and how to crack them', path: 'big-ideas/secret-messages.html' },
    },
    activity: {
      title: 'pass it along',
      kit: 'a strip of paper each',
      steps: [
        'In threes, each write a two-step formula for y at one end of your strip, such as y = 5x − 8. Pass it on.',
        'Make x the subject of the formula you are given. Fold the strip so that only your line shows. Pass it on.',
        'Make y the subject again. Unfold. Did the first formula come back?',
      ],
      listen: 'x = (y + 8)/5 brings back y = 5x − 8. If a formula comes back changed, hunt for the line that changed it. The bracket is the usual suspect: with x = y + 8/5, only the 8 has been divided.',
    },
    routes: {
      build: [
        { q: 'P = 6s. Divide both sides by 6 to make s the subject.', a: 's = P/6' },
        { q: 'h = k − 7. Add 7 to both sides to make k the subject.', a: 'k = h + 7' },
        { q: 'y = 4x + 1. Take 1 from both sides: y − 1 = 4x. Now divide.', a: 'x = (y − 1)/4' },
      ],
      use: [
        { q: 'Make a the subject of M = a/8.', a: 'a = 8M' },
        { q: 'Make x the subject of y = 7x − 3.', a: 'x = (y + 3)/7' },
        { q: 'Make t the subject of v = 20 + 9t.', a: 't = (v − 20)/9' },
      ],
      stretch: [
        { q: 'm = (T + 11)/3. Make T the subject again.', a: 'T = 3m − 11' },
        { q: 'Make x the subject of y = x/2 + 9.', a: 'x = 2(y − 9)' },
        { q: 'Make x the subject of y = 15 − 2x. Add 2x to both sides first.', a: 'x = (15 − y)/2' },
      ],
    },
    notes: 'The slip to expect is undoing in the wrong order, or dividing only one of the terms. Ask "start with x: what happens to it first, and what happens next?" Write the steps, then read them from the end. Use a long fraction line, so that it is clear the whole of y − 5 is divided.',
  },
  {
    title: 'Drive to the Sun',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Suppose there was a road to the Sun and you could drive along it at 100 km per hour, never stopping. How long would it take?',
      options: ['About 2 years', 'About 17 years', 'About 170 years'],
      payoff: 'About 170 years. The Sun is about 150 million km away. Start with d = vt and make t the subject: t = d/v. That is 150,000,000 ÷ 100 = 1,500,000 hours. Divide by 24 to get 62,500 days, and by 365 to get about 171 years. Now the formula is ready for other trips: change v and you can see how long it takes at any speed.',
    },
    activity: {
      title: 'which ones survive?',
      steps: [
        'On the board: y = 5x + 10. Below it: x = (y − 10)/5, x = y/5 − 10, x = y/5 − 2 and x = (y + 10)/5.',
        'In pairs, choose a number for x and work out y. Put that y into each of the four. Which ones give your x back?',
        'Try another number. Then explain any surprise.',
      ],
      listen: 'two survive: (y − 10)/5 and y/5 − 2. They look different but are equal, because dividing y − 10 by 5 divides both terms. With x = 3, y = 25, and the four give 3, −5, 3 and 7.',
    },
    routes: {
      build: [
        { q: 'd = vt, so t = d/v. A bus goes 120 km at 40 km per hour. Work out 120 ÷ 40.', a: '3 hours' },
        { q: 'C = 9n + 15, so n = (C − 15)/9. Find n when C = 60.', a: 'n = 5' },
        { q: 'y = 3x − 8 turns 6 into 10. Put y = 10 into x = (y + 8)/3. Do you get 6 back?', a: 'Yes: 18 ÷ 3 = 6' },
      ],
      use: [
        { q: 'A square has perimeter P = 4s. Make s the subject. Find s when P = 58.', a: 's = P/4, so s = 14.5' },
        { q: 'A plumber charges C = 30h + 45 pounds for h hours. The bill is £165. Find h.', a: 'h = 4' },
        { q: 'Ben turns y = 8x + 4 into x = y/8 + 4. Test it with x = 1.', a: 'Wrong: y = 12 gives 5.5' },
      ],
      stretch: [
        { q: 'P = 2a + 2b. Make b the subject. Find b when P = 50 and a = 16.', a: 'b = (P − 2a)/2, so b = 9' },
        { q: 'y = 3x − 10. Which number comes out the same as it went in?', a: '5' },
        { q: 'Find a wrong rearrangement of y = 2x that still passes the test x = 3.', a: 'For example, x = y − 3' },
      ],
    },
    notes: 'The slip to expect is putting numbers in before deciding what to find. Ask "which letter do we want?" and make it the subject first. To check, choose x, find y from the first formula, then put that y in the new one. One failed test proves a formula wrong, but one pass does not prove it right.',
  },
  {
    title: 'Mixed practice: two thermometers',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'One thermometer is in Celsius and one is in Fahrenheit. They sit side by side. Is there a temperature where both show exactly the same number?',
      options: ['No, never', 'Yes, at 0', 'Yes, at −40'],
      payoff: 'Yes, at −40. The exact formula is F = 1.8C + 32. If both show the same number, write C in place of F: C = 1.8C + 32. Take C from both sides: 0 = 0.8C + 32, so 0.8C = −32 and C = −40. Check: 1.8 × −40 = −72, and −72 + 32 = −40. Water freezes at 0 in Celsius, but that is 32 in Fahrenheit.',
    },
    deeper: {
      q: 'Make x the subject of ax + b = cx + d. Use your formula to solve 9x + 5 = 4x + 30. When does your formula break down, and what does that mean?',
      a: 'Take cx and b from both sides: ax − cx = d − b. Factorise: x(a − c) = d − b. So x = (d − b)/(a − c). Here x = (30 − 5)/(9 − 4) = 5. It breaks down when a = c, because you cannot divide by 0. Then the x terms cancel. The equation has no solution, or, if b = d as well, every number works.',
    },
    notes: 'In question 28, divide by 3 first, or expand first. Both are right, and it is worth showing that the two answers match. In question 29 the formula gives 5.2, but the van is hired for whole days. In question 30, run the machine with x = 1 and get 3, 7, 15. Then test each choice with z = 15.',
  },
];
