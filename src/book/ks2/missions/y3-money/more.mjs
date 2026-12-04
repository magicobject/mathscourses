// "I want to know more" panel for Pounds and pence (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why so many prices end in 99p. A price of &pound;4.99 is only 1p less than &pound;5. It may look smaller because the first number is 4. Look at the prices the next time you are in a shop.</p>`,
  ks3: [
    { id: 'y8-money-interest', why: `you will find out how money in a savings account can grow over time.` },
  ],
  everyday: [
    { where: `Shops`, note: `Change is the money the shop gives back when you pay more than the price.` },
    { where: `Saving`, note: `If you save 50p each week, you can count up how much you have after a few weeks.` },
  ],
  puzzle: {
    q: `<p>Pip buys a toy for 37p and pays with a &pound;1 coin. The shop gives back the change using as few coins as it can. The coins are 1p, 2p, 5p, 10p, 20p and 50p. How many coins does Pip get back, and which ones are they?</p>`,
    hint: `<p>Start with the biggest coin that is not more than the change. Then do the same with what is left.</p>`,
    a: `<p>The change is 100 &minus; 37 = 63p. The fewest coins are a 50p, a 10p, a 2p and a 1p: 50 + 10 + 2 + 1 = 63. That is 4 coins. You could use 20p coins instead, but 20 + 20 + 20 = 60, and the last 3p needs a 2p and a 1p, so that takes 5 coins.</p>`,
  },
};
