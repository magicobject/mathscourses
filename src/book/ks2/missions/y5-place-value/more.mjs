// "I want to know more" panel for Place value to a million (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why zero matters so much. Without it, 305 and 35 would look almost the same. The 0 holds the empty tens place, so every other digit stays in the right place.</p>`,
  next: {
    'y5-add-sub': `you will line up the places to add and take away big numbers.`,
    'y5-mult-div-10': `digits move along the places when you multiply and divide by 10, 100 and 1000.`,
    'y5-rounding': `you will use the places to round big numbers.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `the places go on to the right of the decimal point, with tenths, hundredths and thousandths.` },
  ],
  everyday: [
    { where: `Money`, note: `The price of a car or a house is a number with many places, and each digit is worth a different amount.` },
    { where: `Sport`, note: `The number of people in a stadium is a number with thousands, and you can read it place by place.` },
  ],
  puzzle: [
    {
      q: `<p>How many 3-digit numbers have digits that add up to 3? One of them is 111. Can you find them all?</p>`,
      hint: `<p>Make a list and keep it in order. First think about which numbers have 1 in the hundreds place, then 2, then 3. A 3-digit number cannot start with 0.</p>`,
      a: `<p>There are 6 of them: 102, 111, 120, 201, 210 and 300. With 1 in the hundreds place, the other two digits must add to 2, which gives 102, 111 and 120. With 2 in the hundreds place, they add to 1, which gives 201 and 210. With 3 in the hundreds place, both other digits are 0, which gives 300.</p>`,
    },
    {
      q: `<p>Take a 2-digit number and swap its two digits. The new number is 27 more than the first one. What could the first number be? Find as many as you can.</p>`,
      hint: `<p>Try some 2-digit numbers and swap them. Look at how much bigger the new number is each time. What do you notice about the digits when the difference is 27?</p>`,
      a: `<p>The first number could be 14, 25, 36, 47, 58 or 69. Check 14: swapping gives 41, and 41 &minus; 14 = 27. In each of these numbers the ones digit is 3 more than the tens digit. Swapping the digits makes the number 9 bigger for every 1 that the ones digit is more than the tens digit, and 27 is 3 nines.</p>`,
    },
  ],
};
