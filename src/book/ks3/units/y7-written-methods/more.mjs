// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>Column methods work because of {term:place-value|place value}. To work out 23 &times; 14, split 14 into 10 and 4. Then 23 &times; 10 = 230 and 23 &times; 4 = 92, and 230 + 92 = 322. The column method writes down the same steps.</p>
<p>People have used many written methods for multiplying, in different places and at different times. The grid method and the column method give the same answers because they split the numbers in the same way.</p>
<p>You can check a division by multiplying back. If 756 &divide; 12 = 63, then 63 &times; 12 must make 756. A {term:remainder|remainder} is what is left over: 100 &divide; 7 is 14 remainder 2, because 14 &times; 7 = 98.</p>`,
  next: {
    'y7-averages': `the mean needs adding up and then dividing, often with decimals.`,
    'y7-factors-primes': `a factor is a number that divides exactly, with no remainder.`,
    'y7-order-ops': `longer calculations mix these operations, so they need an agreed order.`,
  },
  gcse: [
    { id: 'four-operations', why: `the same methods in word problems, with bigger numbers and decimals.` },
  ],
  subjects: [
    { subject: `Money`, note: `100 pounds shared between 3 people is 33 pounds and 33 pence each, with 1 penny left over. That is a remainder.` },
    { subject: `Science`, note: `To find the mean of five measurements you add them in a column and divide by 5.` },
    { subject: `Cooking`, note: `Making a recipe for 12 people from one for 4 means multiplying every amount by 3.` },
  ],
  puzzle: {
    q: `Choose a three-digit number whose first and last digits are different, such as 432. Reverse its digits. Subtract the smaller number from the larger. Then add your answer to its own reverse. Write a two-digit answer such as 99 as 099 before you reverse it. Try three different starting numbers. What do you notice?`,
    hint: `Do 432 first. Keep every step in columns so you do not slip.`,
    a: `432 &minus; 234 = 198, and 198 + 891 = 1089. Try 751: 751 &minus; 157 = 594, and 594 + 495 = 1089. Try 524: 524 &minus; 425 = 99, written as 099, and 099 + 990 = 1089. You get 1089 every time, whenever the first and last digits are different. Algebra can show why it works.`,
  },
};
