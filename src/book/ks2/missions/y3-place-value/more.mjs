// "I want to know more" panel for Hundreds, tens and ones (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if there is a biggest number. There is not. Pick any number you like and add 1, and you have a bigger one. The places carry on too. After hundreds come thousands, and there are even bigger places after those.</p>`,
  next: {
    'y3-compare-order': `you will use the places to see which of two numbers is bigger.`,
    'y3-mental-add-sub': `place value helps you add and take away tens and hundreds in your head.`,
  },
  ks3: [
    { id: 'y7-powers-roots', why: `each place is worth ten times the one before, and you will learn a short way to write 10, 100 and 1000 using powers.` },
  ],
  everyday: [
    { where: `Bus numbers`, note: `Bus 303 and bus 330 are different buses. Moving the digits changes the number.` },
    { where: `Scores`, note: `In a game, a score of 205 is more than a score of 25, because the hundreds place counts for a lot.` },
  ],
  puzzle: {
    q: `<p>Pip writes every whole number from 1 to 30 on a long strip of paper. How many times does Pip write the digit 2?</p>`,
    hint: `<p>Sort the 2s into two groups: the 2s in the ones place and the 2s in the tens place.</p>`,
    a: `<p>The numbers with a 2 in the ones place are 2, 12 and 22. That is 3 twos. The numbers with a 2 in the tens place are 20, 21, 22 and so on up to 29. That is 10 twos. The number 22 has two 2s, and each one was counted in its own group. So Pip writes the digit 2 a total of 3 + 10 = 13 times.</p>`,
  },
};
