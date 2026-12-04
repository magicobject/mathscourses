// "I want to know more" panel for More sequences (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Compare how an arithmetic and a geometric sequence grow. Start both at 1. Adding 2 each time gives 1, 3, 5, 7, 9, 11. Doubling each time gives 1, 2, 4, 8, 16, 32. The doubling sequence starts slower but overtakes quickly, and the gap then widens fast. That is why a geometric sequence suits things that multiply, such as a rumour passed on or money with interest.</p>
<p>In a {term:fibonacci-sequence}, each term is the sum of the two before. Divide a term by the one before: 8 &divide; 5 = 1.6, then 13 &divide; 8 = 1.625, then 21 &divide; 13 is about 1.615. The answers settle near 1.618, a number often called the golden ratio. Spirals in some sunflowers and pine cones are often said to follow Fibonacci numbers, though real plants vary.</p>`,
  gcse: [
    { id: 'sequences', why: `the nth term of a quadratic sequence in full, and sequences in a wider range of problems.` },
  ],
  subjects: [
    { subject: `Computing`, note: `Each time a file is copied to every user who then copies it again, the number of copies can follow a geometric pattern.` },
    { subject: `Biology`, note: `A population of bacteria that doubles at every step follows a geometric sequence. A rabbit-breeding puzzle is the traditional story behind the Fibonacci numbers.` },
    { subject: `Music`, note: `On a modern keyboard, each semitone has a frequency about 1.06 times that of the note below it, so the frequencies form a geometric pattern.` },
  ],
  puzzle: {
    q: `The triangular numbers are 1, 3, 6, 10, 15, &hellip; Add each pair of neighbouring triangular numbers: 1 + 3, then 3 + 6, then 6 + 10, then 10 + 15. What do you notice? Does it carry on?`,
    hint: `Write the four answers in a list. Do you recognise them from the numbers earlier in this unit?`,
    a: `The sums are 4, 9, 16 and 25, which are the square numbers. It does carry on. The pattern can be shown for every pair with algebra: the nth triangular number is {nb:n(n + 1) &divide; 2} and the next is {nb:(n + 1)(n + 2) &divide; 2}. Their sum is {nb:(n + 1)(n + (n + 2)) &divide; 2 = (n + 1)(2n + 2) &divide; 2 = (n + 1)&sup2;}. A picture also shows it: two staircases of dots fit together to make a square.`,
  },
};
