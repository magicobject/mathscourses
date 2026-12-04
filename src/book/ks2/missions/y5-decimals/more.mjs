// "I want to know more" panel for Thousandths (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder whether a decimal can ever be too small to write down. A thousandth is 0.001. Cut it into 10 equal pieces and each piece is a ten-thousandth, 0.0001. You can keep cutting for ever, and there is always a smaller piece.</p>`,
  next: {
    'y5-decimals-add-sub': `you will add and take away decimals with up to 3 decimal places.`,
    'y5-percentages': `per cent means hundredths, so your work on decimals and fractions helps here.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `you will order and round decimals of any size.` },
  ],
  everyday: [
    { where: `Sport`, note: `Racing cars are timed to the nearest thousandth of a second, so even a tiny gap between two drivers shows up.` },
    { where: `Measuring`, note: `A millimetre is one thousandth of a metre, so 3 mm is 0.003 m.` },
  ],
  puzzle: {
    q: `<p>Use the digits 1, 2 and 3, each once, to make a decimal that starts with 0 and has 3 decimal places, such as 0.123 or 0.321. There are six different numbers you can make. Write them in order, smallest first. Which two are closest together, and how far apart are they? Is there more than one closest pair?</p>`,
    hint: `<p>Sort the six numbers by their tenths digit first. Numbers with the same tenths digit sit next to each other. Then look at the hundredths digit.</p>`,
    a: `<p>In order they are 0.123, 0.132, 0.213, 0.231, 0.312 and 0.321. The numbers 0.123 and 0.132 are 0.009 apart, which is 9 thousandths. The numbers 0.312 and 0.321 are also 9 thousandths apart, so there are two closest pairs. The numbers 0.213 and 0.231 are 18 thousandths apart. Numbers that start with the same tenths digit sit close together, because only the smaller places are different.</p>`,
  },
};
