// "I want to know more" panel for SATs-style arithmetic practice (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder who first used the equals sign. Many books say it was a Welsh mathematician called Robert Recorde, a long time ago. He is said to have chosen two short parallel lines because no two things could be more alike. Before that, people often wrote out the word.</p>`,
  next: {
    'y6-sats-reasoning': `you will use your arithmetic inside longer word problems.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will make your written methods quicker and more reliable.` },
    { id: 'y7-rounding-estimating', why: `you will check answers by estimating.` },
  ],
  everyday: [
    { where: `Shopping`, note: `Working out the change from a bill is arithmetic that you do in your head.` },
    { where: `Calculators`, note: `A calculator is quick, but you still need to know roughly what the answer should be.` },
  ],
  puzzle: {
    q: `<p>Take the digits 8, 5 and 3. Make the biggest 3-digit number you can and the smallest, and subtract. Now try 7, 2 and 1: subtract, then do the same with the digits of your answer. Keep going. What happens?</p>`,
    hint: `<p>For 7, 2 and 1, the first answer is 721 &minus; 127. Use its digits to make a new biggest and smallest number.</p>`,
    a: `<p>853 &minus; 358 = 495. For 7, 2 and 1: 721 &minus; 127 = 594, then 954 &minus; 459 = 495. Once you reach 495 you stay there, because 954 &minus; 459 = 495 again. Try other digits that are not all the same. You will keep landing on 495.</p>`,
  },
};
