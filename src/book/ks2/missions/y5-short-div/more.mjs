// "I want to know more" panel for Short division (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why we have two ways to divide. Short division is quick when you know the times table of the number you are dividing by. Long division writes out every step, so it helps when the number you divide by is bigger.</p>`,
  next: {
    'y5-md-problems': `you will choose when to divide in problems with more than one step.`,
    'y6-fdp': `a remainder can become a decimal or a fraction.`,
    'y6-long-div': `you will divide by 2-digit numbers.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will divide with decimals as well as whole numbers.` },
  ],
  everyday: [
    { where: `Sharing`, note: `Splitting a bill or a pile of sweets equally between friends is a division.` },
    { where: `Packing`, note: `A shop works out how many boxes it needs by dividing, then thinks about what to do with the remainder.` },
  ],
  puzzle: {
    q: `<p>There is a quick test, using the digits of a number, that tells you whether it is in the 3 times table. Can you find it? Then use it to find all the digits that can replace the ? so that 5?2 divides exactly by 3.</p>`,
    hint: `<p>Write down some numbers in the 3 times table, such as 12, 27, 45 and 123. Add up the digits of each one. What do you notice about the totals?</p>`,
    a: `<p>The digits are 2, 5 and 8. A number is in the 3 times table when its digits add up to a number in the 3 times table. For 5?2, the digits 5 and 2 make 7, so we need a digit that makes the total 9, 12 or 15. That gives 522, 552 and 582. Check one: 552 &divide; 3 = 184.</p>`,
  },
};
