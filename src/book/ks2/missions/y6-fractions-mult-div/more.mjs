// "I want to know more" panel for Multiply and divide fractions (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder whether a fraction can have a partner that multiplies with it to make exactly 1. Let us look for one.</p>`,
  ks3: [
    { id: 'y7-fractions-calc', why: `you will divide by a fraction, and the partners in the puzzle below are how it works.` },
  ],
  everyday: [
    { where: `Cooking`, note: `To make half of a recipe that needs {frac:3/4} of a cup of flour, you work out {frac:1/2} &times; {frac:3/4}.` },
  ],
  puzzle: {
    q: `<p>Work out {frac:2/3} &times; {frac:3/2}. Then work out {frac:5/7} &times; {frac:7/5}. What do you notice about the two fractions each time, and about the answer? Now find the fraction that you multiply by {frac:4/9} to make 1.</p>`,
    hint: `<p>Look at how the numerator and the denominator of the second fraction in each multiplication compare with the first fraction.</p>`,
    a: `<p>{frac:2/3} &times; {frac:3/2} = {frac:6/6} = 1, and {frac:5/7} &times; {frac:7/5} = {frac:35/35} = 1. Each time the second fraction is the first one turned upside down, and the answer is 1. So the partner of {frac:4/9} is {frac:9/4}, which is 2 and {frac:1/4}. Check: {frac:4/9} &times; {frac:9/4} = {frac:36/36} = 1.</p>`,
  },
};
