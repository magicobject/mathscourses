// "I want to know more" panel for Long division (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what day of the week it will be in 100 days. The days repeat in a cycle of 7, so a remainder tells you the answer. Remainders help us with clocks and calendars.</p>`,
  next: {
    'y6-decimals': `keep dividing until the remainder is gone and show the answer as a decimal.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will practise written methods with bigger numbers and with decimals.` },
  ],
  everyday: [
    { where: `Clocks`, note: `After 12 o&rsquo;clock the hours start again. A clock hour is a remainder when you divide by 12.` },
    { where: `Sharing`, note: `When 7 children share 30 sweets equally, the remainder tells you how many sweets are left over.` },
  ],
  puzzle: [
    {
      q: `<p>Today is Monday. What day of the week will it be in 1,000 days?</p>`,
      hint: `<p>The days repeat every 7 days. Divide 1,000 by 7. What does the remainder tell you?</p>`,
      a: `<p>1,000 &divide; 7 = 142 remainder 6. After 142 whole weeks it is Monday again, and 6 more days take you to Sunday. It will be a Sunday.</p>`,
    },
    {
      q: `<p>What is the smallest whole number, bigger than 1, that leaves a remainder of 1 when you divide it by 2, by 3, by 4 and by 5?</p>`,
      hint: `<p>Take 1 away from the number. What must be true about the number that is left?</p>`,
      a: `<p>The answer is 61. If you take away 1, you need a number that 2, 3, 4 and 5 all divide into exactly. The smallest is 60, so the number is 61. Check: 61 &divide; 2 = 30 r 1, 61 &divide; 3 = 20 r 1, 61 &divide; 4 = 15 r 1, 61 &divide; 5 = 12 r 1.</p>`,
    },
  ],
};
