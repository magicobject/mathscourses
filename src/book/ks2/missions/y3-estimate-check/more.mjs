// "I want to know more" panel for Estimate and check (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why people check their answers, even when they feel sure. Everyone makes a slip now and then. A quick estimate, or a check with the opposite sum, can find a slip before it causes any trouble.</p>`,
  next: {
    'y3-add-sub-problems': `you will use estimating and checking to solve word problems.`,
  },
  ks3: [
    { id: 'y7-rounding-estimating', why: `you will round in more ways, and use rounding to decide if an answer is sensible.` },
  ],
  everyday: [
    { where: `Shops`, note: `If you estimate the cost of your shopping as you go, there is no surprise at the till.` },
    { where: `Cooking`, note: `A quick estimate tells you if you have enough flour before you start to bake.` },
  ],
  puzzle: {
    q: `<p>Here is a quick way to catch a mistake. Look only at the ones digits. In 357 + 285 the ones digits are 7 and 5, and 7 + 5 = 12, so the answer must end in 2. Dot says that 357 + 285 = 643. Does Dot&rsquo;s answer pass the check? Now find a wrong answer to 357 + 285 that does pass the check. What does that tell you about the check?</p>`,
    hint: `<p>Look at the ones digit of Dot&rsquo;s answer first. Then think of other numbers that end in 2.</p>`,
    a: `<p>Dot&rsquo;s answer ends in 3, not 2, so it does not pass the check. The right answer is 642. A wrong answer such as 652 or 632 also ends in 2, so it passes the check, even though it is wrong. The ones check can show that an answer is wrong, but it cannot prove that an answer is right. So use it together with an estimate and with the opposite sum.</p>`,
  },
};
