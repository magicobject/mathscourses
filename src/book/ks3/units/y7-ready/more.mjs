// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>Our number system uses ten digits. Each {term:place-value|place} is worth ten times the place on its right. Other systems are possible. Computers use only two digits, 0 and 1. In that system each place is worth double the place on its right: 1, 2, 4, 8 and so on.</p>
<p>Operations can surprise you. Divide a positive number by a number between 0 and 1 and the answer is bigger. 6 &divide; 0.5 asks how many halves fit into 6, and the answer is 12.</p>
<p>Area and perimeter are different jobs. Area counts the squares inside a shape. Perimeter measures the way round the edge. Keep the two apart and a lot of mistakes disappear.</p>`,
  next: {
    'y7-place-value-decimals': `you meet bigger numbers, smaller numbers and negative numbers on one number line.`,
  },
  gcse: [
    { id: 'place-value', why: `the same ideas about place and decimals, with harder numbers.` },
    { id: 'four-operations', why: `the written methods you recap here, used in longer real-life problems.` },
  ],
  subjects: [
    { subject: `Computing`, note: `Computers store everything as 0s and 1s. In that system 1011 stands for 8 + 2 + 1, which is 11.` },
    { subject: `Science`, note: `A measurement such as 2.35 grams needs place value to read it correctly: the 5 is worth five hundredths.` },
    { subject: `Design and technology`, note: `Before you buy flooring or paint you find the area of a rectangle.` },
  ],
  puzzle: {
    q: `Imagine a number system with only two digits, 0 and 1. Counting goes 1, 10, 11, 100. Each place is worth double the place on its right. Write the ordinary numbers 1 to 10 in this system. What do you notice about the even numbers?`,
    hint: `The places are worth 1, 2, 4 and 8, starting from the right. Count on one at a time.`,
    a: `1, 10, 11, 100, 101, 110, 111, 1000, 1001, 1010. Every even number ends in 0. The last place is worth 1, and an even number has no 1 left over to put there. For example, 6 = 4 + 2 is written 110.`,
  },
};
