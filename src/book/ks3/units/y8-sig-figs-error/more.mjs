// "I want to know more" panel for Significant figures and error intervals (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A zero at the end of a decimal can matter. The number 1.5 to 2 {term:significant-figure|significant figures} could have been anything from 1.45 up to, but not including, 1.55. The number 1.50 to 3 significant figures could only have been from 1.495 up to, but not including, 1.505. The extra 0 narrows the {term:error-interval} a lot.</p>
<p>Rounding too early can build up an error. Round {frac:1/3} to 0.33, then multiply by 3. You get 0.99, not 1. A good habit is to keep all the digits on your calculator and round only at the very end.</p>
<p>Be careful about false accuracy. If you measure with a ruler that only shows millimetres, writing an answer with 8 digits from a calculator makes it look far more exact than it is. Give an answer with about the same accuracy as the measurements you started with.</p>`,
  gcse: [
    { id: 'bounds', why: 'the same limits, used to find the biggest and smallest answer a calculation could really have.' },
    { id: 'inequalities', why: 'the inequality notation you use for error intervals describes and solves many other ranges of numbers.' },
  ],
  subjects: [
    { subject: 'Science', note: 'Every measurement has an error interval. Scientists give an answer to a sensible number of significant figures so that it does not claim more accuracy than they have.' },
    { subject: 'Geography', note: 'A report that a city has "about 9 million people" has been rounded, so the real number is somewhere in an interval.' },
    { subject: 'Design and technology', note: 'A part cut to a length of 40 mm, to the nearest millimetre, might be anything from 39.5 mm up to, but not including, 40.5 mm. Makers call the allowed range a {term:tolerance}.' },
  ],
  puzzle: {
    q: 'Rounding twice can give a different answer from rounding once. Take a number with 2 decimal places. Round it to 1 decimal place, then round that to the nearest whole number. Sometimes the answer differs from rounding the number straight to the nearest whole number. Find every number with 2 decimal places, from 0 to 10, where this happens. Count them. Round a half up, as usual.',
    hint: 'Try 2.45 first. Then try 2.44 and 2.46. Look at which numbers get pushed over a halfway point by the first rounding.',
    a: 'Take 2.45. Rounded to 1 decimal place it is 2.5, and 2.5 rounds up to 3. But 2.45 rounded straight to the nearest whole number is 2, because it is below 2.5. So the two methods differ. The same happens for 2.46, 2.47, 2.48 and 2.49, which all round to 2.5 first. It does not happen for 2.44, which rounds to 2.4 and then to 2. The same five numbers, ending in .45 up to .49, work after every whole number. There are 10 whole numbers from 0 to 9, so there are 50 numbers in all, from 0.45 up to 9.49. This is why you round only once, at the very end.',
  },
};
