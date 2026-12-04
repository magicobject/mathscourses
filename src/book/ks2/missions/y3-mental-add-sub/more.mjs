// "I want to know more" panel for Adding and taking away in your head (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if everyone adds in the same way. To work out 38 + 7, one person counts on 2 to reach 40, and then counts on 5 more. Another person adds 7 and 8 to make 15, and then adds the 30. They both get 45. It is good to know a few different ways.</p>`,
  next: {
    'y3-column-add': `when the numbers get harder, you can write them in columns.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will use the same ideas to add and take away with bigger numbers and with decimals.` },
  ],
  everyday: [
    { where: `Shops`, note: `A price that ends in 99p is close to a whole pound. You can add the pound and take 1p away.` },
    { where: `Games`, note: `Scores in a game go up and down by tens and hundreds, so adding in your head keeps the score quickly.` },
  ],
  puzzle: {
    q: `<p>Dot says, &ldquo;To add 99, add 100 and then take away 1.&rdquo; Use Dot&rsquo;s idea to work out 253 + 99. Then use a similar idea to work out 253 + 98, and 253 &minus; 99.</p>`,
    hint: `<p>Is 99 a little more or a little less than 100? After you use 100, which way do you need to fix your answer?</p>`,
    a: `<p>253 + 100 = 353, and 353 &minus; 1 = 352, so 253 + 99 = 352. For 253 + 98, add 100 to make 353 and then take away 2, to get 351. For 253 &minus; 99, take away 100 to make 153. That takes away 1 too many, so put 1 back: 154.</p>`,
  },
};
