// "I want to know more" panel for Multiply and divide problems (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how fast numbers grow when you keep multiplying. Start at 1 and double ten times: 1, 2, 4, 8, 16 and so on. After ten doublings you have passed 1000. Small steps of multiplying can make a big number quickly.</p>`,
  next: {
    'y5-short-div': `you will share bigger numbers into equal groups, with short division.`,
  },
  ks3: [
    { id: 'y8-expand', why: `you will multiply out brackets such as 3(x + 4), which works the same way as splitting 3 &times; 14 into 3 &times; 10 + 3 &times; 4.` },
  ],
  everyday: [
    { where: `Parties`, note: `A party planner works out how many packs of food to buy for lots of guests.` },
    { where: `Menus`, note: `A menu with a few starters and a few mains gives you many different meals to choose from.` },
  ],
  puzzle: {
    q: `<p>Work out 12 &times; 15. Then work out 6 &times; 30. What do you notice? Now use the same idea to work out 25 &times; 16 in your head.</p>`,
    hint: `<p>Look at how the numbers changed from the first sum to the second. What happened to the 12? What happened to the 15?</p>`,
    a: `<p>12 &times; 15 = 180 and 6 &times; 30 = 180. The answers match. The 12 was halved to make 6, and the 15 was doubled to make 30. If you halve one number and double the other, the answer stays the same. So 25 &times; 16 = 50 &times; 8 = 100 &times; 4 = 400.</p>`,
  },
};
