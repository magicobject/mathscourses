// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>A bracket has a picture. A rectangle that is 5 wide and {nb:x + 2} long can be cut into two rectangles: one that is 5 by x, and one that is 5 by 2. The areas are 5x and 10, so {nb:5(x + 2) = 5x + 10}. That is what {term:expand|expanding} means.</p>
<p>The same rule works for ordinary numbers, and it helps with mental maths. To find {nb:7 &times; 98}, work out {nb:7 &times; 100 &minus; 7 &times; 2}. That is {nb:700 &minus; 14 = 686}.</p>
<p>Simplifying changes how an expression looks, but not its value. You can check by putting in a number. If {nb:x = 2}, then {nb:4(x + 1) + 2(x &minus; 3)} is {nb:12 + (&minus;2) = 10}, and {nb:6x &minus; 2} is {nb:12 &minus; 2 = 10}.</p>`,
  next: {
    'y7-solve-linear': 'you tidy up each side of an equation before you solve it.',
    'y8-expand': 'it expands more brackets, and brackets with a negative number in front.',
    'y8-algebra-indices': 'it simplifies terms with powers, such as x times x.',
    'y9-surds': 'a root such as the square root of 2 can be collected like a letter, so two of them make 2 lots of it.',
  },
  gcse: [
    { id: 'algebra-basics', why: 'GCSE expands two brackets and factorises harder expressions.' },
  ],
  subjects: [
    { subject: 'Mental maths', note: 'Splitting a number, such as {nb:7 &times; 98 = 7 &times; 100 &minus; 7 &times; 2}, uses the same rule as a bracket.' },
    { subject: 'Computing', note: 'A shorter rule means fewer steps for a computer, and algebra shows how to shorten it.' },
    { subject: 'Design and technology', note: 'A frame with sides of different lengths has a perimeter that you can write as one tidy expression.' },
  ],
  puzzle: {
    q: `<p>Try this number trick on a friend. Think of a number. Add 3. Multiply by 2. Take away 4. Halve it. Take away the number you started with. Test it with three different numbers. What happens? Use algebra, starting with the letter n, to explain why.</p>`,
    hint: 'Write each step as an expression in n. After adding 3 you have n + 3. What comes next?',
    a: `The answer is always 1. Using n: add 3 to get {nb:n + 3}. Multiply by 2 to get {nb:2n + 6}. Take away 4 to get {nb:2n + 2}. Halve it to get {nb:n + 1}. Take away n and you have 1. The n disappears, so the answer does not depend on the number you chose.`,
  },
};
