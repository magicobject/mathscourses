// "I want to know more" panel for Square and cube numbers (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how fast squares and cubes grow. Make a square with sides of 2 and then with sides of 4. The side is 2 times as long, but the square holds 4 times as many small squares. Do the same with cubes, and the bigger cube holds 8 times as many small cubes.</p>`,
  ks3: [
    { id: 'y7-powers-roots', why: `you will meet square roots and bigger powers.` },
  ],
  everyday: [
    { where: `Games`, note: `A chess board is 8 squares by 8 squares, so it has 8&sup2; squares in all.` },
    { where: `Dice`, note: `A dice is a cube. A cube with sides of 2 cm is made from 2&sup3; small cubes that are 1 cm on each side.` },
    { where: `Floors`, note: `A square floor with 5 tiles along each side needs 5&sup2; tiles.` },
  ],
  puzzle: [
    {
      q: `<p>Find two different square numbers that add up to 65. There are two ways to do it.</p>`,
      hint: `<p>Write out the square numbers up to 64. Then look for two of them that add up to 65. Which squares are too big to use?</p>`,
      a: `<p>The two ways are 1 + 64 and 16 + 49. The square numbers up to 64 are 1, 4, 9, 16, 25, 36, 49 and 64. Taking each in turn and asking what is needed to reach 65 gives 65 &minus; 1 = 64 and 65 &minus; 16 = 49, and both of those are squares. In symbols, 1&sup2; + 8&sup2; = 65 and 4&sup2; + 7&sup2; = 65.</p>`,
    },
    {
      q: `<p>Work out the square numbers from 1 &times; 1 to 10 &times; 10. Look at the last digit of each one. Which digits from 0 to 9 never appear as the last digit of a square number?</p>`,
      hint: `<p>Write the ten square numbers in a list, then circle the last digit of each. The last digit of a square depends only on the last digit of the number you multiply by itself. For example, 12 &times; 12 ends the same way as 2 &times; 2.</p>`,
      a: `<p>The digits 2, 3, 7 and 8 never appear. The squares are 1, 4, 9, 16, 25, 36, 49, 64, 81 and 100, so their last digits are 1, 4, 9, 6, 5, 6, 9, 4, 1 and 0. Any whole number ends in one of the digits 0 to 9, and its square ends the same way as the square of that digit. So no square number, however big, ends in 2, 3, 7 or 8.</p>`,
    },
  ],
};
