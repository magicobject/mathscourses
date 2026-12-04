// "I want to know more" panel for Rounding (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why people round so often. A rounded number is easier to say, to remember and to compare. &ldquo;About 300 people&rdquo; is quicker to say than &ldquo;297 people&rdquo;. The price is that you lose a little of the exact number.</p>`,
  next: {
    'y4-npv-problems': `you will use rounding to solve puzzles.`,
    'y4-decimals-compare-round': `you will round decimals to the nearest whole number.`,
    'y5-rounding': `you will round bigger numbers.`,
  },
  ks3: [
    { id: 'y7-rounding-estimating', why: `you will round in new ways and decide whether an answer makes sense.` },
  ],
  everyday: [
    { where: `Shopping`, note: `Round each price to the nearest pound to estimate what a basket will cost.` },
    { where: `Crowds`, note: `A report may say that about 4000 fans watched a match, rounded to the nearest 1000.` },
  ],
  puzzle: {
    q: `<p>Pip rounds 449 to the nearest 10, and then rounds that answer to the nearest 100. Dot rounds 449 straight to the nearest 100. Who is right? Can you find another number where the two ways give different answers?</p>`,
    hint: `<p>Do Pip's two steps one at a time. Then do Dot's one step. Which answer is nearer to 449?</p>`,
    a: `<p>Pip gets 500 and Dot gets 400, and Dot is right. 449 is nearer to 400 than to 500, because its tens digit is 4. Pip rounded 449 up to 450, and then rounded 450 up to 500, which went too far. Rounding in two steps can give a different answer from rounding in one step. The same thing happens for every number whose last two digits are 45, 46, 47, 48 or 49, such as 145, 346 or 2448. Each one rounds up to a number ending in 50 to the nearest 10, and that rounds up again, but the number itself should round down to the nearest 100.</p>`,
  },
};
