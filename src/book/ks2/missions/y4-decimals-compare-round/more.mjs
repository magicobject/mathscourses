// "I want to know more" panel for Compare and round decimals (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why we round a half up. A number such as 4.5 sits exactly halfway between 4 and 5, so it is as near to one as to the other. We agree to round it up, so that everybody who rounds it gets the same answer.</p>`,
  next: {
    'y5-decimals': `you will meet thousandths and round decimals to one decimal place.`,
  },
  ks3: [
    { id: 'y7-rounding-estimating', why: `you will round to a number of decimal places and use rounding to check your answers.` },
  ],
  everyday: [
    { where: `Sport`, note: `Race times are compared digit by digit, from the left, so a time of 9.85 seconds beats 9.9 seconds because 85 hundredths is less than 90 hundredths.` },
    { where: `Weather`, note: `A forecast might say 7.6 degrees, and a news report rounds it to 8 degrees.` },
  ],
  puzzle: {
    q: `<p>What number is exactly halfway between 0.3 and 0.4? What number is exactly halfway between 6.7 and 6.8? Look at the last digit of both answers. What do you notice?</p>`,
    hint: `<p>Write each pair with two decimal places, such as 0.30 and 0.40. How many hundredths are there from one to the other? Where is the middle of them?</p>`,
    a: `<p>From 0.30 to 0.40 is 10 hundredths. Half of 10 is 5, so the halfway number is 0.35. From 6.70 to 6.80 is also 10 hundredths, so the halfway number is 6.75. Both answers end in 5 hundredths. Halfway between any two tenths that are next to each other always lands on a number with 5 hundredths.</p>`,
  },
};
