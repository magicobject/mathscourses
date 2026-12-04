// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>Not every sequence adds the same number each time. In a {term:geometric-sequence|geometric sequence} you multiply by the same number each time, such as {nb:1, 2, 4, 8, 16&hellip;}. These grow very fast. In the {term:fibonacci-sequence|Fibonacci sequence}, {nb:1, 1, 2, 3, 5, 8&hellip;}, each term is made by adding the two terms before it.</p>
<p>A rule that jumps straight to any term is very useful. To find the 100th term of {nb:3, 7, 11, 15&hellip;}, you do not need to write out 100 terms. The {term:position-to-term-rule|position-to-term rule} goes straight there.</p>
<p>Some patterns of numbers have patterns in their differences. Look at the differences between the square numbers 1, 4, 9, 16, 25&hellip; and a new pattern appears.</p>`,
  next: {
    'y8-sequences-nth': 'it writes the position-to-term rule as a formula, the nth term, so you can reach any term.',
  },
  gcse: [
    { id: 'sequences', why: 'GCSE finds the nth term of sequences that are not arithmetic, such as the square numbers.' },
  ],
  subjects: [
    { subject: 'Computing', note: 'A loop in a program repeats a rule, and a loop that adds 3 each time makes an arithmetic sequence.' },
    { subject: 'Nature', note: 'The number of petals on many flowers is a Fibonacci number, such as 5, 8 or 13, though not every flower follows this.' },
    { subject: 'Money', note: 'Saving the same amount each week makes an arithmetic sequence. Money that doubles each time makes a geometric one.' },
  ],
  puzzle: {
    q: `<p>Write the first six square numbers. Under them, write the differences between neighbours. Under those, write the differences of the differences. What do you see? Use it to predict the seventh square number without squaring 7, then check.</p>`,
    hint: 'The first differences are 3, 5 and 7. What comes after 7?',
    a: `The squares are 1, 4, 9, 16, 25, 36. The differences are 3, 5, 7, 9, 11. The differences of the differences are all 2. The next difference is 13, so the seventh square number is {nb:36 + 13 = 49}, and {nb:7 &times; 7 = 49}. It works for every square number. Going from a square with side n to a square with side {nb:n + 1} adds a row of n, a column of n and one corner square. That is {nb:2n + 1} more, and it goes up by 2 each time.`,
  },
};
