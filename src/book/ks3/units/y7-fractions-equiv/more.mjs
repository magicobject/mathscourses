// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>Equivalent fractions are different names for the same number. {frac:1/2}, {frac:2/4} and {frac:50/100} all sit at the same point on the number line.</p>
<p>A fraction is a division. {frac:3/4} means 3 &divide; 4, which is 0.75.</p>
<p>There is no "next" fraction after {frac:1/2}. Halfway between {frac:1/2} and {frac:3/4} is {frac:5/8}. Between {frac:1/2} and {frac:5/8} there is another, and so on. Whole numbers are different: 3 comes straight after 2.</p>`,
  next: {
    'y7-fdp': `every fraction can be written as a decimal and as a percentage.`,
    'y7-fractions-calc': `to add fractions you change them to equivalent fractions with the same denominator.`,
    'y7-ratio-intro': `a ratio can be written as fractions of a whole.`,
  },
  gcse: [
    { id: 'fractions', why: `harder fraction calculations, then turning fractions into decimals and back, including recurring decimals.` },
  ],
  subjects: [
    { subject: `Cooking`, note: `A recipe that needs {frac:1/2} cup of milk needs the same amount as {frac:2/4} cup.` },
    { subject: `Music`, note: `A minim is half the length of a semibreve and a crotchet is a quarter. Two crotchets last as long as one minim, because {frac:2/4} = {frac:1/2}.` },
    { subject: `Science`, note: `A mixture of 1 part juice to 3 parts water is {frac:1/4} juice, because there are 4 parts altogether.` },
  ],
  puzzle: {
    q: `A unit fraction has a numerator of 1, such as {frac:1/5}. Can you write {frac:2/3} as the sum of two different unit fractions? Try {frac:5/6} as well.`,
    hint: `Write {frac:2/3} with a denominator of 6. Then split its numerator into two parts.`,
    a: `{frac:2/3} = {frac:4/6} = {frac:3/6} + {frac:1/6} = {frac:1/2} + {frac:1/6}. And {frac:5/6} = {frac:3/6} + {frac:2/6} = {frac:1/2} + {frac:1/3}. Both answers use equivalent fractions to make the numerators easy to split.`,
  },
};
