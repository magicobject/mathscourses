// "I want to know more" panel for Roman numerals to 100 (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what comes after C. The Roman letters go on: D is 500 and M is 1000. You can write MC for 1100 and MM for 2000. With these letters you can write much bigger numbers than C.</p>`,
  next: {
    'y5-roman': `you will read Roman numerals again, with bigger numbers.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `you will see why place value and the digit 0 make big numbers so much easier to write.` },
  ],
  everyday: [
    { where: `Books`, note: `Some books number their first pages or their chapters with Roman numerals.` },
    { where: `Lists`, note: `Some lists use I, II and III instead of 1, 2 and 3 for the main headings.` },
  ],
  puzzle: {
    q: `<p>Use each of the letters I, V, X and L exactly once to write a Roman numeral. Follow the rules in this mission. Which different numbers can you make?</p>`,
    hint: `<p>Under the rules in this mission, I may go before V or X, and X may go before L. Try putting XL or LX at the start, then IV or VI at the end. Can IX be used? Check where the V and the L would have to go.</p>`,
    a: `<p>You can make 4 numbers: XLIV is 44, XLVI is 46, LXIV is 64 and LXVI is 66. In XLIV, XL is 40 and IV is 4. In XLVI, XL is 40 and VI is 6. In LXIV, L is 50, X is 10 and IV is 4. In LXVI, L is 50, X is 10 and VI is 6.</p>`,
  },
};
