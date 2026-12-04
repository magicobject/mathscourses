// "I want to know more" panel for Multiply a 2-digit number by a 1-digit number (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many hours there are in a week. A day has 24 hours and a week has 7 days. So you need 7 lots of 24. Partition 24 into 20 and 4: 7 &times; 20 = 140 and 7 &times; 4 = 28, and 140 + 28 = 168 hours.</p>`,
  next: {
    'y3-divide': `dividing is the opposite of multiplying, and your tables help with both.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will multiply bigger numbers, such as a 2-digit number by a 2-digit number.` },
  ],
  everyday: [
    { where: `Shops`, note: `If 3 packs of crayons each hold 24 crayons, multiplying tells you how many crayons you have in all.` },
    { where: `Weeks`, note: `A holiday of 6 weeks lasts 6 &times; 7 = 42 days.` },
  ],
  puzzle: {
    q: `<p>Pip wants to find out which is bigger, 8 &times; 35 or 7 &times; 41. Pip rounds 35 to 40 and 41 to 40, and works out 8 &times; 40 and 7 &times; 40. Which one looks bigger? Now work out both exactly. Was Pip&rsquo;s estimate right about which is bigger?</p>`,
    hint: `<p>To work out 8 &times; 35 exactly, partition 35 into 30 and 5.</p>`,
    a: `<p>Pip&rsquo;s estimate says 8 &times; 40 = 320 and 7 &times; 40 = 280, so 8 &times; 35 looks bigger. Exactly, 8 &times; 35 = 240 + 40 = 280, and 7 &times; 41 = 280 + 7 = 287. So 7 &times; 41 is bigger, by 7. Rounding 35 up to 40 made the first answer look much bigger than it is. An estimate is very good for checking that an answer is sensible, but it can be too rough to tell two close answers apart.</p>`,
  },
};
