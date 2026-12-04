// "I want to know more" panel for Column addition (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if the order matters when you add. Take 38 + 27 + 12. You could add 38 and 12 first to make 50, and then add 27 to make 77. You can add numbers in any order and get the same total, so you can choose the order that is easiest.</p>`,
  next: {
    'y3-column-sub': `taking away in columns is the opposite of adding in columns.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will add decimals in columns, with the decimal points lined up.` },
  ],
  everyday: [
    { where: `Shops`, note: `A till adds up everything in your basket to give the total.` },
    { where: `Sport`, note: `The points a team scores over a season are added up to give its total.` },
  ],
  puzzle: {
    q: `<p>A number pyramid has bricks in rows. Each brick in a higher row is made by adding the two bricks under it. The base row has three bricks: 120, 85 and 140. The middle row has two bricks, and the brick at the peak is made by adding the two middle bricks. What number is at the peak? Now start again with a base row of 120, a missing brick and 140, and a peak of 500. What is the missing brick?</p>`,
    hint: `<p>The missing brick helps to make both of the bricks in the middle row. Write each of those two bricks as a sum.</p>`,
    a: `<p>For the first pyramid, the middle row is 120 + 85 = 205 and 85 + 140 = 225. The peak is 205 + 225 = 430. For the second pyramid, the middle row is 120 + ? and ? + 140, and the peak is 500. The two middle bricks use the missing brick twice. 120 + 140 = 260 and 500 &minus; 260 = 240, so two missing bricks make 240. One missing brick is 120. Check: 120 + 120 = 240, 120 + 140 = 260, and 240 + 260 = 500.</p>`,
  },
};
