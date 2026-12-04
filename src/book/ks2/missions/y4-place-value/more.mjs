// "I want to know more" panel for Thousands (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why our numbers go up in tens. Many people think it is because we have ten fingers. Clocks use 12 and 60, which shows that people have counted in other ways too.</p>`,
  next: {
    'y4-roman': `you will see how a number system without place value works.`,
    'y4-rounding': `you will use the places to decide whether to round up or down.`,
    'y4-column-add-sub': `you will line up the places to add and take away.`,
    'y5-place-value': `the same places carry on to bigger numbers.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `the places carry on to the right of the ones, with tenths and hundredths.` },
  ],
  everyday: [
    { where: `Cars`, note: `A car's mileage counter shows a number with thousands, hundreds, tens and ones.` },
    { where: `Sport`, note: `A race of 1500 metres is a number with a thousands place, and each digit is worth a different amount.` },
  ],
  puzzle: {
    q: `<p>Make a 4-digit number with four different digits, where the thousands digit is the biggest and each digit after it is 1 less than the one before, like 5432. How many numbers like this are there? Which is the smallest?</p>`,
    hint: `<p>Choose the ones digit first. What is the smallest digit it can be? What is the biggest?</p>`,
    a: `<p>There are 7 numbers: 3210, 4321, 5432, 6543, 7654, 8765 and 9876. The smallest is 3210. The ones digit can be any digit from 0 to 6. It cannot be 7 or more, because then the thousands digit would be 10 or more.</p>`,
  },
};
