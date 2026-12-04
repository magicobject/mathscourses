// "I want to know more" panel for Compare and order fractions (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many different names one fraction can have. {frac:1/2} is also {frac:2/4}, {frac:3/6}, {frac:4/8} and so on, without end. They all sit at the same place on the number line.</p>`,
  next: {
    'y5-fractions-add-sub': `you will add and take away fractions once they share a denominator.`,
    'y5-percentages': `per cent is a fraction with a denominator of 100.`,
    'y6-fractions-simplify': `you will simplify fractions and compare ones whose denominators do not match.`,
  },
  ks3: [
    { id: 'y7-fractions-equiv', why: `you will use equivalent fractions to compare and to calculate.` },
  ],
  everyday: [
    { where: `Music`, note: `A quaver is {frac:1/8} of a semibreve and a crotchet is {frac:1/4} of it. Two quavers last as long as one crotchet, because {frac:2/8} = {frac:1/4}.` },
  ],
  puzzle: {
    q: `<p>Which is bigger, {frac:7/8} or {frac:8/9}? Try it a different way from using a common denominator: find out how far each fraction is from 1 whole. Then try {frac:11/12} and {frac:12/13}. What do you notice?</p>`,
    hint: `<p>How much would you need to add to each fraction to make 1 whole? Which of those pieces is smaller?</p>`,
    a: `<p>{frac:7/8} is one eighth short of a whole. {frac:8/9} is one ninth short of a whole. A ninth is a smaller piece than an eighth, so {frac:8/9} is closer to 1 and is the bigger fraction. In the same way {frac:11/12} is {frac:1/12} short and {frac:12/13} is {frac:1/13} short, so {frac:12/13} is bigger. In both pairs, the fraction with the bigger denominator is the bigger fraction.</p>`,
  },
};
