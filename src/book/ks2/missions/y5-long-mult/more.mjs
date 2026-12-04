// "I want to know more" panel for Long multiplication (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many seconds there are in one day. There are 24 hours in a day, 60 minutes in an hour and 60 seconds in a minute. So 24 &times; 60 &times; 60 makes 86,400 seconds. Long multiplication does the hard work for you.</p>`,
  next: {
    'y5-md-problems': `you will use multiplying as one step in bigger problems.`,
    'y5-perimeter-area': `you will multiply to find the area of a rectangle.`,
    'y6-long-div': `dividing undoes multiplying, and long division needs the same careful setting out.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will use written methods with decimals as well as whole numbers.` },
  ],
  everyday: [
    { where: `Building`, note: `A builder multiplies the number of rows by the number of tiles in a row to order enough tiles.` },
    { where: `Pay`, note: `To find a month&rsquo;s pay, you multiply the pay for one week by the number of weeks.` },
  ],
  puzzle: [
    {
      q: `<p>Which is bigger, 39 &times; 41 or 40 &times; 40? Do not work out both in full. Can you find a quick way to see the answer? Then try 29 &times; 31 and 30 &times; 30.</p>`,
      hint: `<p>Picture 40 &times; 40 as a square of dots, 40 rows with 40 dots in each. Think about which dots you must take away and which you must add to turn it into 39 rows of 41.</p>`,
      a: `<p>40 &times; 40 is bigger. 40 &times; 40 = 1600 and 39 &times; 41 = 1599, so it is 1 less. The same happens with 29 &times; 31 = 899 and 30 &times; 30 = 900. Here is why. Start with the square of dots, 40 rows of 40. Take away one row of 40 dots to leave 39 rows. Now add a new column of 39 dots, and you have 39 rows of 41. You took away 40 dots and added only 39, so you end up with 1 dot fewer. This happens whenever the two numbers are 1 below and 1 above the same middle number.</p>`,
    },
    {
      q: `<p>Use the digits 1, 2, 3, 4 and 5 once each to make a 3-digit number and a 2-digit number. Multiply them together. What is the biggest answer you can make?</p>`,
      hint: `<p>Try a few different ways of placing the digits, and compare the products. Does the biggest digit do more work as a hundreds digit or as a tens digit?</p>`,
      a: `<p>The biggest answer is 431 &times; 52 = 22,412. Other tries give less: 521 &times; 43 = 22,403, 421 &times; 53 = 22,313 and 531 &times; 42 = 22,302. The best answer does not put the biggest digit, 5, in the hundreds place. The 5 does more work as the tens digit of the 2-digit number, because that digit is multiplied by the whole 3-digit number.</p>`,
    },
  ],
};
