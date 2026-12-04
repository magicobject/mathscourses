// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>A letter in algebra can mean two different things. In {nb:2x + 1 = 7}, the letter x is a number that you do not know yet, and it has one value. In a formula such as {nb:A = l &times; w}, the letters can take many values, because every rectangle has its own length and width. A letter that can change like this is a {term:variable|variable}.</p>
<p>Algebra leaves out the multiplication sign. One reason is that &times; looks like the letter x. So {nb:3 &times; y} is written 3y.</p>
<p>Many books credit the Welsh mathematician Robert Recorde with the first use of the equals sign, in the 1500s. He chose two parallel lines because, he said, no two things could be more alike.</p>
<p>Testing with numbers can show that two expressions are different. But it cannot prove that they are always equal, because a lucky number can make different expressions match.</p>`,
  next: {
    'y7-formulae': 'a formula is algebra with a real meaning, such as the area of a rectangle.',
    'y7-sequences': 'the letter n stands for the position in a sequence, so a rule can reach any term.',
    'y7-simplify': 'it tidies expressions by collecting like terms and removing brackets.',
  },
  gcse: [
    { id: 'algebra-basics', why: 'GCSE uses the same notation for expanding, factorising and rearranging.' },
  ],
  subjects: [
    { subject: 'Computing', note: 'A variable in a program is a named box that holds a value, a lot like a letter in algebra.' },
    { subject: 'Spreadsheets', note: 'A cell name such as B2 stands for a number, and a formula that uses it works for any number put there.' },
    { subject: 'Science', note: 'Speed is distance divided by time, and scientists write it with letters so that it works for any journey.' },
  ],
  puzzle: {
    q: `<p>Zara says that {nb:x + x} and {nb:x &times; x} are the same, because both give 4 when {nb:x = 2}. Find a number that shows she is wrong. Then find all the numbers that make the two expressions equal.</p>`,
    hint: 'Try x = 3, x = 1, x = 0 and x = 10, and make a table of the two answers.',
    a: `When {nb:x = 3}, {nb:x + x = 6} but {nb:x &times; x = 9}, so they are different. The two expressions are equal only when x is 0 or 2. Every other number gives two different answers. Two expressions that match for one or two numbers are not always equal.`,
  },
};
