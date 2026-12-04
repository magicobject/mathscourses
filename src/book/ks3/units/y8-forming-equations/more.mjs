// "I want to know more" panel for Forming and solving equations (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>When you form an equation, you choose which quantity to call x. Different choices give different equations, and they can all be right. A book costs &pound;3 more than a magazine, and together they cost &pound;11.</p>
<p>Call the magazine's price x pounds. Then the book is {nb:x + 3}, and {nb:x + (x + 3) = 11}, so {nb:x = 4}. The magazine is &pound;4 and the book is &pound;7.</p>
<p>Or call the book's price x pounds. Then the magazine is {nb:x &minus; 3}, and {nb:x + (x &minus; 3) = 11}, so {nb:x = 7}. This gives the same two prices, from a different equation.</p>
<p>Choosing the smaller quantity often keeps the numbers positive and the working neat, but there is no wrong choice if you say clearly what x stands for.</p>`,
  gcse: [
    { id: 'solving-equations', why: 'building an equation from a problem, and checking the answer against the words.' },
  ],
  subjects: [
    { subject: 'Business studies', note: 'A business forms an equation for its costs and its income, and solves it to find how many it must sell to cover its costs.' },
    { subject: 'Science', note: 'Many science problems give you a formula and some values, and ask you to form and solve an equation to find the missing one.' },
    { subject: 'Everyday life', note: 'If you have 20 pounds saved and add 5 pounds each week, you can write an equation to find the week you reach 75 pounds.' },
  ],
  puzzle: {
    q: 'Add four whole numbers that come one after another, such as {nb:3 + 4 + 5 + 6 = 18}. Can the total be 50? Can it be 100? Find a rule for which totals are possible, and use algebra to explain it.',
    hint: 'Call the smallest of the four numbers n. Write the other three using n, and add all four together. Then try some totals and see which ones you can and cannot make.',
    a: 'With n as the smallest number, the four numbers are n, {nb:n + 1}, {nb:n + 2} and {nb:n + 3}. Their total is {nb:4n + 6}. For a total of 50, {nb:4n + 6 = 50} gives {nb:4n = 44}, so {nb:n = 11}. Check: {nb:11 + 12 + 13 + 14 = 50}. For a total of 100, {nb:4n + 6 = 100} gives {nb:4n = 94}, and {nb:n = 23.5}, which is not a whole number. So 100 is not possible. The rule is that a possible total leaves a {term:remainder} of 2 when divided by 4, because {nb:4n + 6} is {nb:4(n + 1) + 2}. So 100, which leaves a remainder of 0, is not possible. If the first number is 1 or more, the smallest possible total is 10.',
  },
};
