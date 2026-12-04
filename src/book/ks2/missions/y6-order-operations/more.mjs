// "I want to know more" panel for Order of operations (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why everyone agrees on the order of operations. If different people worked out 2 + 3 &times; 4 in different ways, they would get different answers. The rules make sure a calculation means the same thing to everyone.</p>`,
  next: {
    'y6-formulae': `write rules with letters and work them out in the right order.`,
  },
  ks3: [
    { id: 'y7-order-ops', why: `you will use the order of operations with powers and with more brackets.` },
  ],
  everyday: [
    { where: `Spreadsheets`, note: `A spreadsheet follows the same order. Typing =2+3*4 into a cell gives 14.` },
  ],
  puzzle: {
    q: `<p>Use exactly four 4s, and the signs +, &minus;, &times; and &divide;, to make the number 7. You may use brackets. Can you also make 5?</p>`,
    hint: `<p>Think about what two of the 4s can make on their own. Then use the other two 4s to change that number.</p>`,
    a: `<p>One way to make 7 is 4 + 4 &minus; 4 &divide; 4. Divide first: 4 &divide; 4 = 1, then 4 + 4 = 8, and 8 &minus; 1 = 7. One way to make 5 is (4 &times; 4 + 4) &divide; 4. The brackets give 16 + 4 = 20, and 20 &divide; 4 = 5. There are other ways too.</p>`,
  },
};
