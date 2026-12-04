// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>The order of operations is an agreement. Without it, 2 + 3 &times; 4 could mean 20 or 14. Everyone agrees that multiplying comes first, so the answer is 14. {term:brackets|Brackets} let you change the order: (2 + 3) &times; 4 = 20.</p>
<p>In a fraction, the line works like brackets. The whole of the numerator is worked out first, and so is the whole of the denominator.</p>
<p>Some simple calculators do each step as you type it, from left to right. On one of those, 2 + 3 &times; 4 gives 20. Most scientific calculators follow the order of operations. Try yours.</p>`,
  next: {
    'y7-algebra-notation': `letters follow the same order, so 3n + 2 means multiply first, then add.`,
    'y7-powers-roots': `powers are worked out before multiplying, so you need to know what a power means.`,
  },
  gcse: [
    { id: 'order-of-operations', why: `the same rules in longer expressions with powers, roots and fractions.` },
  ],
  subjects: [
    { subject: `Computing`, note: `Spreadsheets and programming languages follow an order of operations too. In a spreadsheet, typing =2+3*4 gives 14.` },
    { subject: `Money`, note: `A taxi charges 3 pounds plus 2 pounds a mile. For 5 miles you work out 3 + 2 &times; 5 = 13 pounds: multiply first, then add.` },
  ],
  puzzle: {
    q: `Use exactly four 4s, with the signs + &minus; &times; &divide; and brackets, to make the numbers 1 to 9. For example, 4 + 4 + 4 + 4 makes 16. Do not join two 4s to make 44. Which numbers can you make?`,
    hint: `Start with 4 &divide; 4. What does it make? Then see what you can do with the other two 4s.`,
    a: `One way for each: 1 = (4 + 4) &divide; (4 + 4). 2 = 4 &divide; 4 + 4 &divide; 4. 3 = (4 + 4 + 4) &divide; 4. 4 = 4 + 4 &times; (4 &minus; 4). 5 = (4 &times; 4 + 4) &divide; 4. 6 = 4 + (4 + 4) &divide; 4. 7 = 4 + 4 &minus; 4 &divide; 4. 8 = 4 + 4 + 4 &minus; 4. 9 = 4 + 4 + 4 &divide; 4. There are other ways too.`,
  },
};
