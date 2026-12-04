// "I want to know more" panel for Formulae (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder who first used letters for numbers. Long ago, people wrote their rules out in words. Over a very long time, mathematicians began to use letters instead, because letters are much quicker to write. Now a short formula can say what a whole paragraph used to say.</p>`,
  next: {
    'y6-area-shapes': `you will use formulae to find the area of triangles and parallelograms.`,
    'y6-volume': `a formula helps you find the volume of a box.`,
    'y6-sequences': `a rule with n can give you any term of a pattern.`,
    'y6-equations': `you will find pairs of numbers that fit an equation with two letters.`,
  },
  ks3: [
    { id: 'y7-formulae', why: `you will use and write formulae with more than one letter.` },
    { id: 'y7-algebra-notation', why: `you will learn the short ways to write algebra.` },
  ],
  everyday: [
    { where: `Cooking`, note: `A rule for roasting meat might say: so many minutes for each kilogram, plus some extra minutes. That is a formula.` },
    { where: `Spreadsheets`, note: `A spreadsheet uses letters to name its boxes, and formulae in them to work out totals for you.` },
  ],
  puzzle: {
    q: `<p>Here is a number trick. Think of any number. Double it. Add 10. Halve the answer. Now take away the number you started with. Try it with 4, and then with 9. What do you get? Can you use a letter to show why it happens?</p>`,
    hint: `<p>Call your starting number n. What is double n? What is half of that, once you have added the 10?</p>`,
    a: `<p>You get 5 each time. With 4: double is 8, add 10 is 18, half is 9, and 9 &minus; 4 = 5. With 9: double is 18, add 10 is 28, half is 14, and 14 &minus; 9 = 5.</p><p>A letter shows why. Double n is 2n. Adding 10 gives 2n + 10. Half of that is n + 5, because half of 2n is n and half of 10 is 5. Taking away n leaves 5, whatever n was.</p>`,
  },
};
